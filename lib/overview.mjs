/**
 * Personal-work overview. It aggregates only the two buckets the ZenTao 13
 * "my work" page itself exposes: assignedTo (bug/story/task) and reviewBy
 * (story). The other old filters were not native buckets and could return
 * unrelated rows on some kinds, so they are deliberately not part of this view.
 */

export const OVERVIEW_SCOPES = [
  { kind: 'bug', filter: 'assignedTo' },
  { kind: 'story', filter: 'assignedTo' },
  { kind: 'story', filter: 'reviewBy' },
  { kind: 'task', filter: 'assignedTo' },
]

const FINISHED = new Set(['closed', 'done', 'cancel', 'cancelled', 'rejected', 'resolved', 'duplicate'])

export function isFinishedOverview(item) {
  return FINISHED.has(String(item?.status ?? '').toLowerCase())
}

function pad(n) { return String(n).padStart(2, '0') }

/** Local YYYY-MM-DD; deadlines are date-only strings in the user's timezone. */
export function overviewDay(now = new Date()) {
  return now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate())
}

function shiftDay(day, delta) {
  const parts = String(day).split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return day
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + delta))
  return date.toISOString().slice(0, 10)
}

export function isOverdue(item, day) {
  const deadline = String(item?.deadline ?? '').slice(0, 10)
  return !isFinishedOverview(item) && /^\d{4}-\d{2}-\d{2}$/.test(deadline) && deadline < String(day)
}

export function isDueSoon(item, day) {
  if (isFinishedOverview(item)) return false
  const deadline = String(item?.deadline ?? '').slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(deadline) && deadline >= String(day) && deadline <= shiftDay(day, 3)
}

function priorityNumber(item) {
  const n = Number(item?.pri)
  return Number.isFinite(n) && n > 0 ? n : 99
}

function deadlineNumber(item) {
  const day = String(item?.deadline ?? '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return Infinity
  const value = Date.parse(day + 'T00:00:00Z')
  return Number.isFinite(value) ? value : Infinity
}

function compareFocus(a, b, day) {
  const ao = isOverdue(a, day) ? 0 : 1
  const bo = isOverdue(b, day) ? 0 : 1
  if (ao !== bo) return ao - bo
  const ap = priorityNumber(a)
  const bp = priorityNumber(b)
  if (ap !== bp) return ap - bp
  const ad = deadlineNumber(a)
  const bd = deadlineNumber(b)
  if (ad !== bd) return ad - bd
  return String(a.lastEditedDate ?? '').localeCompare(String(b.lastEditedDate ?? '')) || String(a.id).localeCompare(String(b.id))
}

/**
 * Turn four my-work list payloads into the overview payload consumed by the
 * Web panel. `total` is the server's record count; attention/items only use
 * the loaded rows. `sampled` says whether some buckets could not be loaded in
 * full, so the UI can be honest about the scope of those numbers.
 */
export function summarizeOverview(buckets, { now = new Date(), limit = 12 } = {}) {
  const day = overviewDay(now)
  let assigned = 0
  let review = 0
  let loaded = 0
  let sampled = false
  const merged = new Map()
  const summaryBuckets = []
  for (const bucket of buckets ?? []) {
    const kind = String(bucket.kind ?? '')
    const filter = String(bucket.filter ?? '')
    const total = Math.max(0, Number(bucket.total) || 0)
    const rows = Array.isArray(bucket.items) ? bucket.items : []
    const count = Math.max(0, Number(bucket.loaded) || rows.length)
    if (filter === 'assignedTo') assigned += total
    if (filter === 'reviewBy') review += total
    loaded += count
    if (count < total) sampled = true
    summaryBuckets.push({ kind, filter, total, loaded: count })
    for (const item of rows) {
      if (!item || item.id === undefined || item.id === null) continue
      const key = kind + ':' + String(item.id)
      let entry = merged.get(key)
      if (!entry) {
        entry = { item: { ...item, kind: item.kind || kind }, sources: new Set() }
        merged.set(key, entry)
      }
      if (filter) entry.sources.add(filter)
    }
  }

  const open = [...merged.values()].filter((entry) => !isFinishedOverview(entry.item))
  let overdue = 0
  let dueSoon = 0
  let high = 0
  for (const entry of open) {
    if (isOverdue(entry.item, day)) overdue += 1
    if (isDueSoon(entry.item, day)) dueSoon += 1
    if (priorityNumber(entry.item) <= 2) high += 1
  }
  const items = open
    .slice()
    .sort((a, b) => compareFocus(a.item, b.item, day))
    .slice(0, Math.max(0, Number(limit) || 12))
    .map((entry) => ({ ...entry.item, sources: [...entry.sources] }))

  return {
    generatedAt: now.toISOString(),
    buckets: summaryBuckets,
    totals: { assigned, review, loaded },
    attention: { overdue, dueSoon, high },
    sampled,
    items,
  }
}

/**
 * Fetch the four overview buckets through the shared engine. Each bucket is
 * read up to `maxItems` rows (100 per request); exceeded buckets are marked
 * sampled by summarizeOverview instead of reporting an exact-looking count.
 */
export async function collectOverview(engine, { now = new Date(), maxItems = 300 } = {}) {
  const pageSize = 100
  const buckets = await Promise.all(OVERVIEW_SCOPES.map(async (scope) => {
    const first = await engine.list({ ...scope, page: 1, pageSize })
    const total = Math.max(0, Number(first.total) || 0)
    const pageTotal = Math.max(1, Number(first.pageTotal) || Math.ceil(total / pageSize) || 1)
    const pages = Math.min(pageTotal, Math.max(1, Math.ceil(Math.max(0, Number(maxItems) || 300) / pageSize)))
    const rows = new Map()
    const users = new Map()
    for (const item of first.items ?? []) rows.set(String(item.id), item)
    for (const user of first.users ?? []) if (user?.account) users.set(user.account, user)
    if (pages > 1) {
      const more = await Promise.all(Array.from({ length: pages - 1 }, (_, index) =>
        engine.list({ ...scope, page: index + 2, pageSize })))
      for (const page of more) {
        for (const item of page.items ?? []) rows.set(String(item.id), item)
        for (const user of page.users ?? []) if (user?.account) users.set(user.account, user)
      }
    }
    const items = [...rows.values()]
    return { ...scope, total, items, loaded: items.length, users: [...users.values()] }
  }))
  const summary = summarizeOverview(buckets, { now })
  const users = new Map()
  for (const bucket of buckets) for (const user of bucket.users ?? []) if (user?.account) users.set(user.account, user)
  return { ...summary, users: [...users.values()].slice(0, 500) }
}
