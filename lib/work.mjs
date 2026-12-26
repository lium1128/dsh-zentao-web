/**
 * ZenTao "my work" list and detail endpoints (the JSON the web UI itself uses).
 */
import { ZentaoWebError } from './web.mjs'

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
export function filtersForKind(kind) {
  return FILTERS_BY_KIND[kind] ?? []
}
const COLLECTIONS = { bug: 'bugs', story: 'stories', task: 'tasks' }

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
    productId: textOr(raw?.product),
    productName: textOr(raw?.productName),
    executionId: textOr(raw?.execution),
    url: site ? site.baseUrl + '/' + kind + '-view-' + id + '.html' : '',
  }
}

export async function listMyWork(session, { kind = 'bug', filter = 'assignedTo', page = 1, pageSize = 20 } = {}) {
  if (!KINDS.includes(kind)) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + kind)
  const allowed = filtersForKind(kind)
  if (!allowed.includes(filter)) {
    throw new ZentaoWebError('zentao/bad-request', kind + ' 没有 ' + filter + ' 这个范围；可选：' + allowed.join(' / '))
  }
  const p = Math.max(1, Math.floor(Number(page) || 1))
  const size = Math.min(100, Math.max(1, Math.floor(Number(pageSize) || 20)))
  const path = '/my-work-' + kind + '-' + filter + '-0-id_desc-0-' + size + '-' + p + '.json'
  const payload = await session.getJson(path, { referer: session.site.baseUrl + '/my.html' })
  const data = decodeData(payload)
  const collection = data[COLLECTIONS[kind]] ?? data[kind]
  let rows = []
  if (Array.isArray(collection)) rows = collection
  else if (collection && typeof collection === 'object') rows = Object.values(collection)
  const pager = data.pager ?? {}
  return {
    kind,
    filter,
    page: Number(pager.pageID ?? p),
    pageSize: size,
    total: Number(pager.recTotal ?? rows.length),
    pageTotal: Number(pager.pageTotal ?? 1),
    items: rows.map((row) => normalizeItem(kind, row, session.site)),
    users: normalizeUsers(data.users).slice(0, 500),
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
  const history = actionMap.map((a) => ({
    id: a?.id !== undefined ? String(a.id) : '',
    actor: textOr(a?.actor),
    action: textOr(a?.action),
    date: textOr(a?.date),
    comment: stripHtml(a?.comment ?? ''),
    extra: stripHtml(a?.extra ?? '').slice(0, 500),
  })).sort((left, right) => String(right.date).localeCompare(String(left.date))).slice(0, 40)

  const description = stripHtml(entity.steps ?? entity.spec ?? entity.desc ?? entity.content ?? '')
  return {
    item: normalizeItem(kind, entity, session.site),
    description: description.slice(0, 40000),
    history,
    users: users.slice(0, 500),
  }
}
