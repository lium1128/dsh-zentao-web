/**
 * Host-neutral engine: cached web session + one dispatch for every write
 * action. DSH, the CLI and the MCP server all call this same core.
 */
import { resolveSite, WebSession, ZentaoWebError } from './web.mjs'
import { listMyWork, searchMyWork, fetchDetail } from './work.mjs'
import { addComment, assignTicket, resolveBug, closeBug, activateBug, deleteItem } from './actions.mjs'
import { loadForm, saveRecord } from './forms.mjs'
import { loadActionForm, saveActionForm } from './action-forms.mjs'
import { loadWorkspace, probePermissions } from './workspace.mjs'
import { attachListCapabilities, invalidateItemCapabilities } from './capabilities.mjs'

export async function performAction(session, args) {
  const action = String(args?.action ?? '').trim()
  switch (action) {
    case 'comment': return addComment(session, args)
    case 'assign': return assignTicket(session, args)
    case 'resolve': return resolveBug(session, args)
    case 'close': return closeBug(session, args)
    case 'activate': return activateBug(session, args)
    case 'delete': return deleteItem(session, args)
    default: throw new ZentaoWebError('zentao/bad-request', '未知操作：' + (action || '(空)'))
  }
}

/**
 * @param {{resolveConfig: () => Promise<{baseUrl:string, account:string, password:string}>, fetchImpl?: typeof fetch}} options
 */
export function createEngine({ resolveConfig, fetchImpl = globalThis.fetch }) {
  let cache = null
  const siteCache = new Map()

  async function siteFor(baseUrl) {
    if (siteCache.has(baseUrl)) return siteCache.get(baseUrl)
    const site = await resolveSite(baseUrl, { fetchImpl })
    siteCache.set(baseUrl, site)
    return site
  }

  async function getSession(force = false) {
    const cfg = await resolveConfig()
    const baseUrl = String(cfg?.baseUrl ?? '').trim()
    const account = String(cfg?.account ?? '').trim()
    const password = String(cfg?.password ?? '')
    if (!baseUrl) throw new ZentaoWebError('zentao/missing-url', '请先配置禅道地址（在观止设置里填写）')
    if (!account || !password) throw new ZentaoWebError('zentao/missing-credentials', '请先配置禅道账号和密码')
    const key = baseUrl + '|' + account + '|' + password
    if (!force && cache && cache.key === key) return cache.session
    const site = await siteFor(baseUrl)
    const session = new WebSession(site, { fetchImpl })
    await session.login(account, password)
    cache = { key, session }
    return session
  }

  async function withSession(fn) {
    const session = await getSession()
    try {
      return await fn(session)
    } catch (error) {
      if (error instanceof ZentaoWebError && error.code === 'zentao/session-expired') {
        const fresh = await getSession(true)
        return await fn(fresh)
      }
      throw error
    }
  }

  return {
    async list(options = {}) {
      const query = typeof options.query === 'string' ? options.query.trim() : ''
      return withSession(async (s) => {
        const result = query ? await searchMyWork(s, { ...options, query }) : await listMyWork(s, options)
        return options.withCapabilities ? attachListCapabilities(s, result) : result
      })
    },
    async detail(kind, id) { return withSession((s) => fetchDetail(s, kind, id)) },
    async act(args) {
      return withSession(async (s) => {
        const result = await performAction(s, args)
        invalidateItemCapabilities(s, args.kind, args.id)
        return result
      })
    },
    async form(args) { return withSession((s) => loadForm(s, args)) },
    async save(args) {
      return withSession(async (s) => {
        const result = await saveRecord(s, args)
        if (result && result.id) invalidateItemCapabilities(s, result.kind, result.id)
        return result
      })
    },
    async actionForm(args) { return withSession((s) => loadActionForm(s, args)) },
    async actionSave(args) {
      return withSession(async (s) => {
        const result = await saveActionForm(s, args)
        if (result && result.id) invalidateItemCapabilities(s, result.kind, result.id)
        return result
      })
    },
    async workspace(options = {}) { return withSession((s) => loadWorkspace(s, options)) },
    async permissions() { return withSession((s) => probePermissions(s)) },
    async test() {
      const session = await getSession(true)
      const first = await listMyWork(session, { kind: 'bug', filter: 'assignedTo', pageSize: 1 })
      return { site: session.site, account: session.account, ok: true, sampleTotal: first.total }
    },
    reset() { cache = null; siteCache.clear() },
  }
}
