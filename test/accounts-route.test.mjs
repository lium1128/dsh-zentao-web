import test from 'node:test'
import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { apply } from '../index.js'
import { accountIdFor, loadConfig } from '../lib/store.mjs'

const BASE = 'https://zentao.example.com/biz'

async function withTempConfig(fn) {
  const dir = await fs.mkdtemp(path.join(tmpdir(), 'ztw-account-route-'))
  const saved = { config: process.env.ZENTAO_WEB_CONFIG_DIR, web: process.env.ZENTAO_WEB_PASSWORD, legacy: process.env.ZENTAO_PASSWORD }
  process.env.ZENTAO_WEB_CONFIG_DIR = dir
  delete process.env.ZENTAO_WEB_PASSWORD
  delete process.env.ZENTAO_PASSWORD
  try { await fn({ dir }) }
  finally {
    if (saved.config === undefined) delete process.env.ZENTAO_WEB_CONFIG_DIR
    else process.env.ZENTAO_WEB_CONFIG_DIR = saved.config
    if (saved.web === undefined) delete process.env.ZENTAO_WEB_PASSWORD
    else process.env.ZENTAO_WEB_PASSWORD = saved.web
    if (saved.legacy === undefined) delete process.env.ZENTAO_PASSWORD
    else process.env.ZENTAO_PASSWORD = saved.legacy
    await fs.rm(dir, { recursive: true, force: true })
  }
}

function installPlugin(hostPassword = '') {
  const routes = new Map()
  const tools = []
  const credentialWrites = []
  let storedHostPassword = hostPassword
  const credentials = {
    async resolve(ref) {
      if (!storedHostPassword) return undefined
      return ref === 'ZENTAO_WEB_PASSWORD' || ref === 'ZENTAO_PASSWORD' ? { value: storedHostPassword } : undefined
    },
    async set(ref, value) {
      if (ref === 'ZENTAO_WEB_PASSWORD') storedHostPassword = value
      credentialWrites.push([ref, value])
    },
  }
  const connection = {
    fetch: {
      register({ path: routePath, fetch }) {
        routes.set(routePath, fetch)
        return () => {}
      },
    },
  }
  const scoped = {
    get(name) { return name === 'connection' ? connection : undefined },
    effect(fn) { return fn() },
  }
  const ctx = {
    get(name) { return name === 'credentials' ? credentials : undefined },
    inject(deps, callback) { if (deps.includes('connection')) callback(scoped) },
    tools: { register(tool) { tools.push(tool) } },
  }
  apply(ctx)
  return { routes, tools, credentialWrites, hostPassword: () => storedHostPassword }
}

async function call(routes, name, body = {}) {
  const handler = routes.get('/api/zentao-web/' + name)
  assert.ok(handler, 'missing route: ' + name)
  const response = await handler({ json: async () => body })
  return { status: response.status, payload: await response.json() }
}

test('account routes expose safe state and reset the active selection through save, switch and delete', async () => {
  await withTempConfig(async () => {
    const { routes, tools, credentialWrites, hostPassword } = installPlugin()
    assert.equal(tools.length, 3)
    for (const name of ['accounts/save', 'accounts/switch', 'accounts/delete']) assert.ok(routes.has('/api/zentao-web/' + name))

    const initial = await call(routes, 'state')
    assert.equal(initial.status, 200)
    assert.equal(initial.payload.value.accounts.length, 0)
    assert.equal(initial.payload.value.activeAccountId, '')

    const saved = await call(routes, 'accounts/save', { label: '主账号', baseUrl: BASE, account: 'zhangsan', password: 'secret-zhangsan' })
    assert.equal(saved.status, 200)
    const first = saved.payload.value
    assert.equal(first.activeAccountId, accountIdFor(BASE, 'zhangsan'))
    assert.equal(first.settings.account, 'zhangsan')
    assert.equal(first.passwordConfigured, true)
    assert.equal(first.accounts[0].passwordStored, true)
    assert.ok(!JSON.stringify(saved.payload).includes('secret-zhangsan'))
    assert.equal(hostPassword(), 'secret-zhangsan')
    assert.deepEqual(credentialWrites.at(-1), ['ZENTAO_WEB_PASSWORD', 'secret-zhangsan'])

    const added = await call(routes, 'accounts/save', { label: '测试账号', baseUrl: BASE, account: 'lisi', password: 'secret-lisi' })
    assert.equal(added.status, 200)
    const second = added.payload.value
    assert.equal(second.accounts.length, 2)
    assert.equal(second.activeAccountId, accountIdFor(BASE, 'lisi'))
    assert.equal(second.settings.account, 'lisi')
    assert.equal(hostPassword(), 'secret-lisi')
    assert.ok(!JSON.stringify(added.payload).includes('secret'))

    const switched = await call(routes, 'accounts/switch', { id: first.activeAccountId })
    assert.equal(switched.status, 200)
    assert.equal(switched.payload.value.activeAccountId, first.activeAccountId)
    assert.equal(switched.payload.value.settings.account, 'zhangsan')
    assert.equal(hostPassword(), 'secret-zhangsan')

    const removed = await call(routes, 'accounts/delete', { id: first.activeAccountId })
    assert.equal(removed.status, 200)
    const afterDelete = removed.payload.value
    assert.equal(afterDelete.accounts.length, 1)
    assert.equal(afterDelete.activeAccountId, accountIdFor(BASE, 'lisi'))
    assert.equal(afterDelete.settings.account, 'lisi')
    assert.equal(afterDelete.passwordConfigured, true)
    assert.equal(hostPassword(), 'secret-lisi')
    assert.equal((await loadConfig()).accounts.length, 1)
  })
})

test('account routes reject duplicates and unknown ids with explicit status codes', async () => {
  await withTempConfig(async () => {
    const { routes } = installPlugin()
    await call(routes, 'accounts/save', { baseUrl: BASE, account: 'zhangsan', password: 'secret-1' })

    const duplicate = await call(routes, 'accounts/save', { baseUrl: BASE + '/', account: 'zhangsan', password: 'secret-2' })
    assert.equal(duplicate.status, 409)
    assert.equal(duplicate.payload.error.code, 'zentao/account-duplicate')
    assert.ok(!JSON.stringify(duplicate.payload).includes('secret'))

    const unknown = await call(routes, 'accounts/switch', { id: 'acc_missing' })
    assert.equal(unknown.status, 404)
    assert.equal(unknown.payload.error.code, 'zentao/account-not-found')
    const loaded = await loadConfig()
    assert.equal(loaded.accounts.length, 1)
    assert.equal(loaded.password, 'secret-1')
  })
})

test('state exposes a valid account for a legacy flat config and tracks host fallback only on the active account', async () => {
  await withTempConfig(async ({ dir }) => {
    const file = path.join(dir, 'config.json')
    await fs.writeFile(file, JSON.stringify({ baseUrl: BASE, account: 'zhangsan', password: 'secret-legacy' }))
    const { routes } = installPlugin('host-fallback')
    const state = await call(routes, 'state')
    assert.equal(state.status, 200)
    assert.equal(state.payload.value.accounts.length, 1)
    assert.equal(state.payload.value.activeAccountId, accountIdFor(BASE, 'zhangsan'))
    assert.equal(state.payload.value.passwordConfigured, true)
    assert.ok(!JSON.stringify(state.payload).includes('secret-legacy'))
    assert.ok(!JSON.stringify(state.payload).includes('host-fallback'))
  })
})
