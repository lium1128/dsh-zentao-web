import test from 'node:test'
import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { accountIdFor, deleteAccount, loadConfig, normalizeConfig, passwordFromConfig, saveAccount, saveConfig, switchAccount } from '../lib/store.mjs'

const BASE = 'https://zentao.example.com/biz'

async function withTempConfig(fn) {
  const dir = await fs.mkdtemp(path.join(tmpdir(), 'ztw-store-'))
  const previous = process.env.ZENTAO_WEB_CONFIG_DIR
  process.env.ZENTAO_WEB_CONFIG_DIR = dir
  try { await fn({ dir, file: path.join(dir, 'config.json') }) }
  finally {
    if (previous === undefined) delete process.env.ZENTAO_WEB_CONFIG_DIR
    else process.env.ZENTAO_WEB_CONFIG_DIR = previous
    await fs.rm(dir, { recursive: true, force: true })
  }
}

test('normalizeConfig migrates legacy flat config to a stable, deduplicated account list', () => {
  const legacy = { baseUrl: BASE + '/', account: ' zhangsan ', password: 'p0' }
  const loaded = normalizeConfig(legacy)
  assert.equal(loaded.accounts.length, 1)
  assert.equal(loaded.accounts[0].id, accountIdFor(BASE, 'zhangsan'))
  assert.equal(loaded.activeAccountId, loaded.accounts[0].id)
  assert.equal(loaded.baseUrl, BASE)
  assert.equal(loaded.account, 'zhangsan')
  assert.equal(loaded.password, 'p0')
  assert.equal(normalizeConfig(loaded).activeAccountId, loaded.activeAccountId)

  const duplicate = normalizeConfig({
    accounts: [
      { id: 'first', baseUrl: BASE, account: 'zhangsan', password: 'a' },
      { id: 'second', baseUrl: BASE + '/', account: 'zhangsan', password: 'b' },
    ],
    activeAccountId: 'second',
  })
  assert.equal(duplicate.accounts.length, 1)
  assert.equal(duplicate.activeAccountId, 'first')
  assert.equal(duplicate.password, 'a')
})

test('saveAccount adds, edits, switches and deletes accounts while mirroring the active one', async () => {
  await withTempConfig(async ({ file }) => {
    const first = await saveAccount({ label: ' 主账号 ', baseUrl: BASE + '/', account: ' zhangsan ', password: 'p-zhangsan' })
    assert.equal(first.accounts.length, 1)
    assert.equal(first.accounts[0].label, '主账号')
    assert.equal(first.baseUrl, BASE)
    assert.equal(first.password, 'p-zhangsan')
    const stored = JSON.parse(await fs.readFile(file, 'utf8'))
    assert.equal(stored.baseUrl, BASE)
    assert.equal(stored.accounts.length, 1)
    assert.equal((await fs.stat(file)).mode & 0o777, 0o600)

    const second = await saveAccount({ label: '测试账号', baseUrl: BASE, account: 'lisi', password: 'p-lisi', activate: false })
    assert.equal(second.accounts.length, 2)
    assert.equal(second.activeAccountId, first.activeAccountId)
    assert.equal(second.account, 'zhangsan')
    const lisiId = second.accounts[1].id
    assert.equal(lisiId, accountIdFor(BASE, 'lisi'))

    const edited = await saveAccount({ id: lisiId, label: ' 李四 ', baseUrl: BASE, account: 'lisi', password: '', activate: false })
    const editedRow = edited.accounts.find((item) => item.id === lisiId)
    assert.equal(editedRow.label, '李四')
    assert.equal(editedRow.password, 'p-lisi')
    assert.equal(edited.activeAccountId, first.activeAccountId)

    const switched = await switchAccount(lisiId)
    assert.equal(switched.activeAccountId, lisiId)
    assert.equal(switched.account, 'lisi')
    assert.equal(switched.password, 'p-lisi')

    const afterDelete = await deleteAccount(lisiId)
    assert.equal(afterDelete.accounts.length, 1)
    assert.equal(afterDelete.activeAccountId, first.activeAccountId)
    assert.equal(afterDelete.password, 'p-zhangsan')

    const empty = await deleteAccount(first.activeAccountId)
    assert.deepEqual(empty.accounts, [])
    assert.equal(empty.activeAccountId, '')
    assert.equal(empty.baseUrl, '')
  })
})

test('saveAccount rejects invalid changes and leaves the saved selection untouched', async () => {
  await withTempConfig(async () => {
    const first = await saveAccount({ label: '主账号', baseUrl: BASE, account: 'zhangsan', password: 'p1' })
    await assert.rejects(() => saveAccount({ baseUrl: BASE, account: 'zhangsan', password: 'other' }), (error) => error.code === 'zentao/account-duplicate')
    await assert.rejects(() => saveAccount({ baseUrl: BASE, account: 'lisi' }), (error) => error.code === 'zentao/missing-credentials')
    await assert.rejects(() => saveAccount({ baseUrl: '', account: 'lisi', password: 'p2' }), (error) => error.code === 'zentao/missing-url')
    await assert.rejects(() => saveAccount({ id: 'acc_not_found', baseUrl: BASE, account: 'lisi', password: 'p2' }), (error) => error.code === 'zentao/account-not-found')
    await assert.rejects(() => switchAccount('acc_not_found'), (error) => error.code === 'zentao/account-not-found')
    await assert.rejects(() => deleteAccount('acc_not_found'), (error) => error.code === 'zentao/account-not-found')
    const loaded = await loadConfig()
    assert.equal(loaded.accounts.length, 1)
    assert.equal(loaded.activeAccountId, first.activeAccountId)
    assert.equal(loaded.password, 'p1')
  })
})

test('legacy saveConfig upserts by normalized identity and reads legacy flat files', async () => {
  await withTempConfig(async ({ file }) => {
    await fs.writeFile(file, JSON.stringify({ baseUrl: BASE, account: 'zhangsan', password: 'p0' }))
    const migrated = await loadConfig()
    assert.equal(migrated.accounts.length, 1)

    const again = await saveConfig({ baseUrl: BASE + '/', account: 'zhangsan', password: 'p1' })
    assert.equal(again.accounts.length, 1)
    assert.equal(again.accounts[0].password, 'p1')
    assert.equal(again.activeAccountId, migrated.activeAccountId)

    const added = await saveConfig({ baseUrl: BASE, account: 'lisi', password: 'p2' })
    assert.equal(added.accounts.length, 2)
    assert.equal(added.activeAccountId, accountIdFor(BASE, 'lisi'))
    assert.equal(added.password, 'p2')
    assert.equal(added.accounts[0].password, 'p1')
  })
})

test('concurrent account writes serialize without losing either account', async () => {
  await withTempConfig(async () => {
    const first = await saveAccount({ label: '主账号', baseUrl: BASE, account: 'zhangsan', password: 'p1' })
    await Promise.all([
      saveAccount({ baseUrl: BASE, account: 'lisi', password: 'p2', activate: false }),
      saveAccount({ baseUrl: BASE, account: 'wangwu', password: 'p3', activate: false }),
    ])
    const loaded = await loadConfig()
    assert.deepEqual(loaded.accounts.map((item) => item.account).sort(), ['lisi', 'wangwu', 'zhangsan'])
    assert.equal(loaded.activeAccountId, first.activeAccountId)
  })
})

test('passwordFromConfig prefers the active account password, then environment fallback', () => {
  const prevWeb = process.env.ZENTAO_WEB_PASSWORD
  const prevLegacy = process.env.ZENTAO_PASSWORD
  try {
    process.env.ZENTAO_WEB_PASSWORD = 'env-current'
    process.env.ZENTAO_PASSWORD = 'env-legacy'
    assert.equal(passwordFromConfig({ password: 'config' }), 'config')
    assert.equal(passwordFromConfig({ password: '' }), 'env-current')
    delete process.env.ZENTAO_WEB_PASSWORD
    assert.equal(passwordFromConfig({ password: '' }), 'env-legacy')
  } finally {
    if (prevWeb === undefined) delete process.env.ZENTAO_WEB_PASSWORD
    else process.env.ZENTAO_WEB_PASSWORD = prevWeb
    if (prevLegacy === undefined) delete process.env.ZENTAO_PASSWORD
    else process.env.ZENTAO_PASSWORD = prevLegacy
  }
})
