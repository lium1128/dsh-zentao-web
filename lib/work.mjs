/**
 * ZenTao "my work" list and detail endpoints (the JSON the web UI itself uses).
 */
import { ZentaoWebError } from './web.mjs'
import { loadItemCapabilities } from './capabilities.mjs'

export const KINDS = ['bug', 'story', 'task']
/**
 * The my-work buckets ZenTao 13 itself exposes. Bug/task only have
 * "assigned to me"; a story additionally has "waiting for my review".
 * The old openedBy/assignedBy/resolvedBy query names are not native my-work
 * buckets for a story on this version and returned unrelated rows.
 */
export const FILTERS_BY_KIND = {
  bug: ['assignedTo'],
  story: ['assignedTo', 'reviewBy'],
  task: ['assignedTo'],
}
export const FILTERS = [...new Set(Object.values(FILTERS_BY_KIND).flat())]
/**
 * “我的贡献”里的完成类范围。它们使用 my-contribute-... 而不是 my-work-...，
 * 是真实实例上验证过的路由（由我解决 / 由我关闭 / 我评审过 / 由我完成）。
 */
export const CONTRIBUTE_FILTERS_BY_KIND = {
  bug: ['resolvedBy', 'closedBy'],
  story: ['closedBy', 'reviewedBy'],
  task: ['finishedBy', 'closedBy'],
}
export const CONTRIBUTE_FILTERS = [...new Set(Object.values(CONTRIBUTE_FILTERS_BY_KIND).flat())]
export function filtersForKind(kind, scope = 'work') {
  if (scope === 'contribute') return CONTRIBUTE_FILTERS_BY_KIND[kind] ?? []
  if (scope === 'work') return FILTERS_BY_KIND[kind] ?? []
  return []
}

/** All list-backed scopes a keyword search covers for one kind (no duplicates). */
export const SEARCH_SCOPES_BY_KIND = {
  bug: [
    { scope: 'work', filter: 'assignedTo' },
    { scope: 'contribute', filter: 'resolvedBy' },
    { scope: 'contribute', filter: 'closedBy' },
  ],
  story: [
    { scope: 'work', filter: 'assignedTo' },
    { scope: 'work', filter: 'reviewBy' },
    { scope: 'contribute', filter: 'closedBy' },
    { scope: 'contribute', filter: 'reviewedBy' },
  ],
  task: [
    { scope: 'work', filter: 'assignedTo' },
    { scope: 'contribute', filter: 'finishedBy' },
    { scope: 'contribute', filter: 'closedBy' },
  ],
}
/** Search scans at most this many rows per scope; the response says when it is partial. */
export const SEARCH_SCAN_LIMIT = 500
const SEARCH_PAGE_SIZE = 100
const COLLECTIONS = { bug: 'bugs', story: 'stories', task: 'tasks' }
/** Every list uses the activity time shown on its cards, newest first. */
export const LIST_ORDER = 'lastEditedDate_desc'
export function listActivityTime(item) {
  return String(item?.lastEditedDate || item?.openedDate || item?.assignedDate || item?.resolvedDate || '')
}
export function compareNewestFirst(left, right) {
  const byTime = listActivityTime(right).localeCompare(listActivityTime(left))
  if (byTime !== 0) return byTime
  return String(right?.id ?? '').localeCompare(String(left?.id ?? ''), undefined, { numeric: true })
}

function collectionRows(data, kind) {
  const collection = data[COLLECTIONS[kind]] ?? data[kind]
  if (Array.isArray(collection)) return collection
  if (collection && typeof collection === 'object') return Object.values(collection)
  return []
}

export function decodeData(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new ZentaoWebError('zentao/unexpected-response', '禅道返回了无法识别的响应')
  }
  if (payload.status === 'fail' || payload.status === 'failed' || payload.status === 'error') {
    throw new ZentaoWebError('zentao/api-failed', '禅道返回失败：' + (payload.message ?? payload.reason ?? '未知错误'))
  }
  let data = payload.data
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch {
      throw new ZentaoWebError('zentao/unexpected-response', '禅道 data 字段不是 JSON')
    }
  }
  if (data === undefined) data = payload
  return data
}

export function normalizeUsers(users) {
  if (!users) return []
  if (Array.isArray(users)) {
    return users.map((u) => ({ account: String(u.account ?? u.id ?? ''), name: String(u.realname ?? u.name ?? '') })).filter((u) => u.account)
  }
  return Object.entries(users).map(([account, value]) => ({
    account,
    name: typeof value === 'string' ? value : String(value?.realname ?? value?.name ?? account),
  })).filter((u) => u.account)
}

function textOr(value, fallback = '') {
  return value === undefined || value === null ? fallback : String(value)
}

/** One normalized card the list, detail view and agent tools all share. */
export function normalizeItem(kind, raw, site) {
  const id = textOr(raw?.id)
  return {
    kind,
    id,
    title: textOr(raw?.title),
    status: textOr(raw?.status),
    subStatus: textOr(raw?.subStatus),
    pri: raw?.pri ?? null,
    severity: kind === 'bug' ? (raw?.severity ?? null) : null,
    type: textOr(raw?.type),
    stage: textOr(raw?.stage),
    assignedTo: textOr(raw?.assignedTo),
    openedBy: textOr(raw?.openedBy),
    resolvedBy: textOr(raw?.resolvedBy),
    closedBy: textOr(raw?.closedBy),
    openedDate: textOr(raw?.openedDate),
    assignedDate: textOr(raw?.assignedDate),
    lastEditedDate: textOr(raw?.lastEditedDate),
    deadline: textOr(raw?.deadline),
    resolvedDate: textOr(raw?.resolvedDate),
    closedDate: textOr(raw?.closedDate),
    finishedDate: textOr(raw?.finishedDate),
    productId: textOr(raw?.product),
    productName: textOr(raw?.productName ?? raw?.productTitle),
    executionId: textOr(raw?.execution),
    projectId: textOr(raw?.project),
    url: site ? site.baseUrl + '/' + kind + '-view-' + id + '.html' : '',
  }
}

export async function listMyWork(session, { kind = 'bug', filter = 'assignedTo', scope = 'work', page = 1, pageSize = 20 } = {}) {
  if (!KINDS.includes(kind)) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + kind)
  if (scope !== 'work' && scope !== 'contribute') throw new ZentaoWebError('zentao/bad-request', '未知范围来源：' + scope)
  const allowed = filtersForKind(kind, scope)
  if (!allowed.includes(filter)) {
    throw new ZentaoWebError('zentao/bad-request', kind + ' 没有 ' + filter + ' 这个范围；可选：' + allowed.join(' / '))
  }
  const p = Math.max(1, Math.floor(Number(page) || 1))
  const size = Math.min(100, Math.max(1, Math.floor(Number(pageSize) || 20)))
  const referer = session.site.baseUrl + (scope === 'contribute' ? '/my-contribute-' + kind + '.html' : '/my.html')
  const modernPath = (scope === 'contribute' ? '/my-contribute-' : '/my-work-') + kind + '-' + filter + '-0-' + LIST_ORDER + '-0-' + size + '-' + p + '.json'
  // ZenTao 11.x has no my-work/my-contribute routes; its `my` module takes
  // the kind and filter directly. The extra leading `-0-` is the 13.x order offset.
  const legacyPath = '/my-' + kind + '-' + filter + '-' + LIST_ORDER + '-0-' + size + '-' + p + '.json'
  const paths = session.protocol === 'legacy' ? [legacyPath, modernPath] : [modernPath, legacyPath]
  let payload = null
  let firstError = null
  for (const path of paths) {
    try {
      payload = await session.getJson(path, { referer })
      break
    } catch (error) {
      if (!firstError) firstError = error
      const canFallback = error instanceof ZentaoWebError &&
        ['zentao/forbidden', 'zentao/unexpected-response', 'zentao/not-found'].includes(error.code)
      if (!canFallback) throw error
    }
  }
  if (!payload) throw firstError
  const data = decodeData(payload)
  const rows = collectionRows(data, kind)
  const pager = data.pager ?? {}
  const items = rows.map((row) => normalizeItem(kind, row, session.site)).sort(compareNewestFirst)
  return {
    kind,
    filter,
    scope,
    page: Number(pager.pageID ?? p),
    pageSize: size,
    total: Number(pager.recTotal ?? rows.length),
    pageTotal: Number(pager.pageTotal ?? 1),
    items,
    users: normalizeUsers(data.users).slice(0, 500),
  }
}

/**
 * Keyword search over the list endpoints we already use: ZenTao 13's my-work
 * bysearch builder returned an empty response for bug/task on the real site,
 * so this walks their normal JSON pages (bounded per scope) and filters title
 * and exact id locally. It covers all work + completion scopes for the kind.
 */
export async function searchMyWork(session, { kind = 'bug', query = '', page = 1, pageSize = 20, limit = SEARCH_SCAN_LIMIT } = {}) {
  if (!KINDS.includes(kind)) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + kind)
  const term = String(query ?? '').trim()
  if (!term) throw new ZentaoWebError('zentao/bad-request', '请输入搜索关键词（标题或编号）')
  const p = Math.max(1, Math.floor(Number(page) || 1))
  const size = Math.min(100, Math.max(1, Math.floor(Number(pageSize) || 20)))
  const max = Math.max(1, Math.min(2000, Math.floor(Number(limit) || SEARCH_SCAN_LIMIT)))
  const definitions = SEARCH_SCOPES_BY_KIND[kind] ?? []

  const scopes = await Promise.all(definitions.map(async ({ scope, filter }) => {
    const collected = []
    const seen = new Set()
    const users = new Map()
    let total = 0
    const maxPages = Math.ceil(max / SEARCH_PAGE_SIZE)
    for (let sp = 1; sp <= maxPages; sp++) {
      const result = await listMyWork(session, { kind, scope, filter, page: sp, pageSize: SEARCH_PAGE_SIZE })
      total = result.total
      for (const user of result.users ?? []) users.set(user.account, user)
      for (const item of result.items) {
        if (seen.has(item.id)) continue
        seen.add(item.id)
        collected.push(item)
        if (collected.length >= max) break
      }
      if (collected.length >= max || result.items.length < SEARCH_PAGE_SIZE || collected.length >= total) break
    }
    const rows = collected.slice(0, max)
    return { scope, filter, total, rows, scanned: rows.length, users: [...users.values()] }
  }))

  const users = new Map()
  const merged = new Map()
  for (const result of scopes) {
    for (const user of result.users) users.set(user.account, user)
    for (const item of result.rows) if (!merged.has(item.id)) merged.set(item.id, item)
  }
  const needle = term.toLowerCase()
  const idNeedle = needle.startsWith('#') ? needle.slice(1) : needle
  const hits = [...merged.values()].filter((item) => item.id === idNeedle || item.title.toLowerCase().includes(needle))
  hits.sort(compareNewestFirst)
  const total = hits.length
  const pageTotal = Math.max(1, Math.ceil(total / size))
  const start = (p - 1) * size
  return {
    kind,
    filter: 'search',
    scope: 'search',
    query: term,
    page: p,
    pageSize: size,
    total,
    pageTotal,
    items: hits.slice(start, start + size),
    users: [...users.values()].slice(0, 500),
    search: {
      query: term,
      scanned: scopes.reduce((sum, result) => sum + result.scanned, 0),
      totalInScope: scopes.reduce((sum, result) => sum + result.total, 0),
      truncated: scopes.some((result) => result.scanned < result.total),
      limit: max,
    },
  }
}

export function stripHtml(html) {
  return String(html ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export async function fetchDetail(session, kind, id) {
  if (!KINDS.includes(kind)) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + kind)
  const sid = String(id ?? '').trim()
  if (!/^\d+$/.test(sid)) throw new ZentaoWebError('zentao/bad-request', '无效的禅道条目 ID')
  const payload = await session.getJson('/' + kind + '-view-' + sid + '.json', {
    referer: session.site.baseUrl + '/' + kind + '-view-' + sid + '.html',
  })
  const data = decodeData(payload)
  const entity = data[kind] ?? (kind === 'bug' ? data.bug : kind === 'story' ? data.story : data.task)
  if (!entity || typeof entity !== 'object') {
    throw new ZentaoWebError('zentao/not-found', '找不到该禅道条目（' + kind + ' #' + sid + '）')
  }
  const users = normalizeUsers(data.users)
  const actionMap = data.actions && typeof data.actions === 'object' ? Object.values(data.actions) : []
  const actionFiles = (files) => {
    const list = Array.isArray(files) ? files : (files && typeof files === 'object' ? Object.values(files) : [])
    return list.filter(Boolean).map((file) => {
      const id = textOr(file.id)
      const name = stripHtml(file.title ?? file.name ?? file.oldName ?? file.fileName ?? '') || ('附件 ' + (id || '?'))
      let url = ''
      if (file.url) { try { url = new URL(String(file.url), session.url('/')).href } catch { /* use a constructed download URL */ } }
      if (!url && id) url = session.url('/file-download-' + id + '.html')
      return { id, name, extension: textOr(file.extension), size: Number(file.size) || 0, url }
    }).filter((file) => file.id || file.url)
  }
  const history = actionMap.map((a) => ({
    id: a?.id !== undefined ? String(a.id) : '',
    actor: textOr(a?.actor),
    action: textOr(a?.action),
    date: textOr(a?.date),
    comment: stripHtml(a?.comment ?? ''),
    extra: stripHtml(a?.extra ?? '').slice(0, 500),
    files: actionFiles(a?.files),
  })).sort((left, right) => String(right.date).localeCompare(String(left.date))).slice(0, 40)

  const description = stripHtml(entity.steps ?? entity.spec ?? entity.desc ?? entity.content ?? '')
  let capabilities
  try {
    capabilities = await loadItemCapabilities(session, kind, sid, { fresh: true })
  } catch (error) {
    if (error instanceof ZentaoWebError && error.code === 'zentao/session-expired') throw error
    capabilities = { actions: [], comment: false, unavailable: true }
  }
  return {
    item: normalizeItem(kind, entity, session.site),
    description: description.slice(0, 40000),
    history,
    users: users.slice(0, 500),
    capabilities,
  }
}
