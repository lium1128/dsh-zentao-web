/**
 * Per-item capability signals taken from ZenTao's own hasPriv-filtered UI.
 * The detail toolbar is built by ZenTao after hasPriv + object state checks,
 * so it is the closest thing to a "what may this account do here" answer.
 */
import { ZentaoWebError } from './web.mjs'
import { readTags, attrsOf } from './forms.mjs'

const HTML_HEADERS = { accept: 'text/html', 'x-requested-with': '' }
const CAP_TTL = 2 * 60 * 1000
const cache = new WeakMap()

export function parseToolbar(html) {
  const actions = []
  const seen = new Set()
  for (const tag of readTags(html)) {
    if (tag.name !== 'a' && tag.name !== 'button') continue
    const attrs = attrsOf(tag.raw)
    const classes = String(attrs.class || '').split(/\s+/)
    if (!classes.includes('toolbar-item')) continue
    const name = String(attrs.name || '').trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    actions.push({ name, title: String(attrs.title || name), href: String(attrs.href || '') })
  }
  return actions
}

async function readPage(session, path) {
  const res = await session.raw(path, { redirect: 'manual', headers: HTML_HEADERS })
  const location = res.headers.get('location') || ''
  const html = await res.text()
  return { status: res.status, ok: res.ok, location, html }
}

function isExpired(page) {
  return page.status === 401 || /user-login/i.test(page.location)
}

function isDenied(page) {
  return page.status === 403 || /user-deny/i.test(page.location) || /user-deny/i.test(page.html)
}

/**
 * Fetch the detail page's server-rendered toolbar and probe the add-comment
 * form for one item. Results are cached per session for a short time; action
 * responses invalidate a single item.
 */
export async function loadItemCapabilities(session, kind, id, options = {}) {
  if (!['bug', 'story', 'task'].includes(kind)) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + kind)
  const sid = String(id ?? '').trim()
  if (!/^\d+$/.test(sid)) throw new ZentaoWebError('zentao/bad-request', '无效的禅道条目 ID')
  const key = kind + ':' + sid
  let map = cache.get(session)
  if (!map) { map = new Map(); cache.set(session, map) }
  const hit = map.get(key)
  if (!options.fresh && hit && Date.now() - hit.at < CAP_TTL) return hit.value

  const [detailPage, commentPage] = await Promise.all([
    readPage(session, '/' + kind + '-view-' + sid + '.html'),
    readPage(session, '/action-comment-' + kind + '-' + sid + '.html'),
  ])
  if (isExpired(detailPage) || isExpired(commentPage)) {
    throw new ZentaoWebError('zentao/session-expired', '禅道会话已失效，请重新登录')
  }
  if (isDenied(detailPage)) {
    throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权查看该条目')
  }
  if (!detailPage.ok) {
    throw new ZentaoWebError('zentao/http-error', '禅道条目权限页返回 HTTP ' + detailPage.status)
  }
  const actions = parseToolbar(detailPage.html).map((item) => item.name)
  const comment = commentPage.ok && !isDenied(commentPage) && /<form\b/i.test(commentPage.html)
  const value = { actions, comment }
  map.set(key, { at: Date.now(), value })
  return value
}

export function invalidateItemCapabilities(session, kind, id) {
  const map = cache.get(session)
  if (map) map.delete(String(kind) + ':' + String(id))
}

/**
 * Attach capabilities to a list page (20 items max). Fetches run with a small
 * concurrency limit; a per-item failure only removes that item's buttons.
 */
export async function attachListCapabilities(session, list) {
  if (!list || !Array.isArray(list.items) || list.items.length === 0) return list
  const items = list.items.slice()
  const values = new Array(items.length)
  let next = 0
  async function worker() {
    while (true) {
      const index = next++
      if (index >= items.length) return
      try {
        values[index] = await loadItemCapabilities(session, items[index].kind, items[index].id)
      } catch (error) {
        if (error instanceof ZentaoWebError && error.code === 'zentao/session-expired') throw error
        values[index] = { actions: [], comment: false, unavailable: true }
      }
    }
  }
  const workers = []
  for (let index = 0; index < Math.min(5, items.length); index++) workers.push(worker())
  await Promise.all(workers)
  return { ...list, items: items.map((item, index) => ({ ...item, capabilities: values[index] })) }
}
