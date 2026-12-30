/**
 * dsh-zentao-web — DSH Host plugin.
 *
 * It wraps the host-neutral ZenTao web-session engine:
 *  - POST routes under /api/zentao-web/* for the Web UI panel;
 *  - three agent tools sharing the same input schemas as the MCP server.
 *
* The DSH host keeps the password in ctx.credentials (ZENTAO_WEB_PASSWORD).
* A copy is also written to ~/.zentao-web/config.json (0600) so the CLI and
* the MCP server can share the same login across agents.
*/
import { readFileSync } from 'node:fs'
import { createEngine } from './lib/engine.mjs'
import { loadConfig, saveConfig, passwordFromConfig, saveAccount, switchAccount, deleteAccount } from './lib/store.mjs'
import { TOOL_DEFS, validateActArgs, summarizeList, summarizeDetail, summarizeAction } from './lib/tool-defs.mjs'
import { renderJson } from './lib/render.mjs'
import { normalizeBaseInput } from './lib/web.mjs'
import { collectOverview } from './lib/overview.mjs'
import { checkForUpdate, applyUpdate } from './lib/updater.mjs'

export const name = 'dsh-zentao-web'
export const inject = ['tools', 'pluginManager']

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
const PASSWORD_REF = 'ZENTAO_WEB_PASSWORD'
const LEGACY_PASSWORD_REF = 'ZENTAO_PASSWORD'
const NO_STORE = { 'cache-control': 'no-store' }

function credentialsOf(ctx) {
  try { return ctx.get('credentials') ?? null } catch { return null }
}

async function readHostPassword(ctx) {
  const credentials = credentialsOf(ctx)
  if (!credentials?.resolve) return ''
  for (const ref of [PASSWORD_REF, LEGACY_PASSWORD_REF]) {
    try {
      const record = await credentials.resolve(ref)
      if (record?.value) return String(record.value)
    } catch { /* try the next ref */ }
  }
  return ''
}

async function writeHostPassword(ctx, value) {
  const credentials = credentialsOf(ctx)
  if (!credentials?.set) return false
  try {
    await credentials.set(PASSWORD_REF, value)
    return true
  } catch {
    return false
  }
}

async function resolveEngineConfig(ctx) {
  const config = await loadConfig()
  const hostPassword = await readHostPassword(ctx)
  return {
    baseUrl: config.baseUrl,
    account: config.account,
    // Each saved account carries its own password; the host credential and
    // environment variables remain fallbacks for the active account only.
    password: config.password || hostPassword || passwordFromConfig(config),
  }
}

async function stateOf(ctx) {
  const [config, hostPassword] = await Promise.all([loadConfig(), readHostPassword(ctx)])
  const environmentPassword = process.env.ZENTAO_WEB_PASSWORD || process.env.ZENTAO_PASSWORD || ''
  const fallbackPassword = hostPassword || environmentPassword
  return {
    version: pkg.version,
    settings: { baseUrl: config.baseUrl, account: config.account },
    passwordConfigured: Boolean(config.password || fallbackPassword),
    activeAccountId: config.activeAccountId,
    accounts: config.accounts.map((account) => ({
      id: account.id,
      label: account.label,
      baseUrl: account.baseUrl,
      account: account.account,
      passwordConfigured: Boolean(account.password || (account.id === config.activeAccountId && fallbackPassword)),
      passwordStored: Boolean(account.password),
    })),
    configFile: '~/.zentao-web/config.json',
  }
}

async function rememberActivePassword(ctx, config) {
  if (config.password) await writeHostPassword(ctx, config.password)
}

function errorStatus(code) {
  if (code === 'zentao/auth-failed' || code === 'zentao/session-expired') return 401
  if (code === 'zentao/forbidden') return 403
  if (code === 'zentao/not-found' || code === 'zentao/account-not-found') return 404
  if (code === 'zentao/account-duplicate') return 409
  if (typeof code === 'string' && (code.includes('missing') || code.includes('bad-request') || code.includes('invalid') || code === 'zentao/needs-confirmation')) return 400
  return 500
}

function fail(error) {
  const code = typeof error?.code === 'string' ? error.code : 'zentao/unknown'
  return Response.json(
    { ok: false, error: { code, message: error?.message || String(error) } },
    { status: errorStatus(code), headers: NO_STORE },
  )
}

function ok(value) {
  return Response.json({ ok: true, value }, { headers: NO_STORE })
}

function bodyOf(arg) {
  return arg && typeof arg === 'object' && !Array.isArray(arg) ? arg : {}
}

function registerRoutes(ctx, engine) {
  ctx.inject(['connection'], (scoped) => {
    const connection = scoped.get('connection')
    if (!connection?.fetch?.register) return

    const route = (path, handler) =>
      scoped.effect(
        () => connection.fetch.register({
          path: '/api/zentao-web/' + path,
          methods: ['POST'],
          requestBody: 'buffered',
          fetch: async (request) => {
            try {
              const body = bodyOf(await request.json().catch(() => null))
              return ok(await handler(body))
            } catch (error) {
              return fail(error)
            }
          },
        }),
        'dsh-zentao-web: ' + path,
      )

    route('state', () => stateOf(ctx))

    route('settings', async (body) => {
      const current = await loadConfig()
      const baseUrl = typeof body.baseUrl === 'string' ? body.baseUrl.trim() : current.baseUrl
      const account = typeof body.account === 'string' ? body.account.trim() : current.account
      if (!baseUrl) throw Object.assign(new Error('请填写禅道地址'), { code: 'zentao/missing-url' })
      if (!account) throw Object.assign(new Error('请填写禅道账号'), { code: 'zentao/missing-credentials' })
      normalizeBaseInput(baseUrl)
      const patch = { baseUrl, account }
      if (typeof body.password === 'string' && body.password.length > 0) {
        patch.password = body.password
      }
      const config = await saveConfig(patch)
      await rememberActivePassword(ctx, config)
      engine.reset()
      return stateOf(ctx)
    })

    route('accounts/save', async (body) => {
      const config = await saveAccount(body)
      await rememberActivePassword(ctx, config)
      engine.reset()
      return stateOf(ctx)
    })

    route('accounts/switch', async (body) => {
      const config = await switchAccount(body.id)
      await rememberActivePassword(ctx, config)
      engine.reset()
      return stateOf(ctx)
    })

    route('accounts/delete', async (body) => {
      const config = await deleteAccount(body.id)
      await rememberActivePassword(ctx, config)
      engine.reset()
      return stateOf(ctx)
    })

    route('test', async () => engine.test())

    route('overview', () => collectOverview(engine))

    route('list', (body) => {
      const kind = ['bug', 'story', 'task'].includes(body.kind) ? body.kind : 'bug'
      // Let engine.list reject a non-native bucket instead of quietly
      // substituting assignedTo (the old route used to hide that mistake).
      const filter = typeof body.filter === 'string' && body.filter ? body.filter : 'assignedTo'
      const scope = typeof body.scope === 'string' && body.scope ? body.scope : 'work'
      const query = typeof body.query === 'string' ? body.query : ''
      return engine.list({
        kind, filter, scope, query,
        page: Math.max(1, Number(body.page) || 1),
        pageSize: Math.min(100, Math.max(1, Number(body.pageSize) || 20)),
        withCapabilities: body.withCapabilities === true,
      })
    })

    route('detail', (body) => engine.detail(body.kind, body.id))

    route('act', async (body) => {
      // The UI dialog already confirms; the call itself is the confirmation.
      return engine.act(body)
    })

    route('form', (body) => engine.form({
      kind: String(body.kind || ''),
      id: body.id ?? '',
      productId: body.productId ?? '',
      executionId: body.executionId ?? '',
    }))

    route('save', (body) => engine.save(body))

    route('actionForm', (body) => engine.actionForm({
      kind: String(body.kind || ''),
      id: body.id ?? '',
      action: body.action ?? '',
    }))

    route('actionSave', (body) => engine.actionSave(body))

    route('workspace', (body) => engine.workspace({ productPage: body.productPage, projectPage: body.projectPage }))

    route('permissions', () => engine.permissions())

    route('update/check', () => checkForUpdate())
    route('update/apply', async (body) => {
      const result = await applyUpdate({ version: body.version })
      // Reload after the response has been sent. The file watcher alone is not
      // guaranteed to observe a git merge in every DSH profile.
      try {
        const manager = ctx.get('pluginManager')
        if (manager?.setBundleEnabled) {
          const timer = setTimeout(async () => {
            try {
              await manager.setBundleEnabled('dsh-zentao-web', false)
              await manager.setBundleEnabled('dsh-zentao-web', true)
            } catch (error) { console.error('[dsh-zentao-web] reload after update failed:', error?.message ?? error) }
          }, 800)
          if (typeof timer.unref === 'function') timer.unref()
          return { ...result, reloading: true }
        }
      } catch (error) { console.error('[dsh-zentao-web] could not schedule reload:', error?.message ?? error) }
      return { ...result, reloading: false }
    })
  })
}

function registerTools(ctx, engine) {
  const definitions = new Map(TOOL_DEFS.map((def) => [def.name, def]))
  const make = (name, execute, format) => ({
    name,
    description: definitions.get(name).description,
    parameters: definitions.get(name).inputSchema,
    output: { schema: { type: 'object' }, render: (_args, value) => [{ type: 'text', text: format(value) }] },
    async execute(args) {
      return execute(args ?? {})
    },
  })

  const listTool = make('zentao_web_list', (args) => engine.list({
    kind: args.kind ?? 'bug',
    filter: args.filter ?? 'assignedTo',
    scope: args.scope ?? 'work',
    query: args.query ?? '',
    page: Number(args.page) || 1,
    pageSize: Number(args.pageSize) || 20,
  }), (value) => summarizeList(value) + '\n\n' + renderJson(value))

  const getTool = make('zentao_web_get', (args) => engine.detail(args.kind, args.id),
    (value) => summarizeDetail(value))

  const actTool = make('zentao_web_act', (args) => {
    validateActArgs(args)
    return engine.act(args)
  }, (value) => summarizeAction(value) + '\n\n' + renderJson(value))

  for (const tool of [listTool, getTool, actTool]) {
    try {
      ctx.tools.register(tool)
    } catch (error) {
      console.error('[dsh-zentao-web] failed to register ' + tool.name + ': ' + (error?.message ?? error))
    }
  }
}

export function apply(ctx) {
  const engine = createEngine({ resolveConfig: () => resolveEngineConfig(ctx) })
  registerRoutes(ctx, engine)
  registerTools(ctx, engine)
}
