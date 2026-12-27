import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { normalizeBaseInput, ZentaoWebError } from './web.mjs'

const emptyConfig = () => ({ baseUrl: '', account: '', password: '', accounts: [], activeAccountId: '' })

export function configDir() {
  return process.env.ZENTAO_WEB_CONFIG_DIR || path.join(homedir(), '.zentao-web')
}

export function configFile() {
  return path.join(configDir(), 'config.json')
}

const trim = (value) => (typeof value === 'string' ? value.trim() : '')
const secret = (value) => (typeof value === 'string' ? value : '')
const identityOf = (baseUrl, account) => baseUrl + '\0' + account

export function accountIdFor(baseUrl, account) {
  return 'acc_' + createHash('sha256').update(identityOf(baseUrl, account)).digest('hex').slice(0, 16)
}

function uniqueAccountId(accounts, baseUrl, account) {
  const base = accountIdFor(baseUrl, account)
  if (!accounts.some((item) => item.id === base)) return base
  let n = 2
  while (accounts.some((item) => item.id === base + '-' + n)) n++
  return base + '-' + n
}

function safeBase(value) {
  const text = trim(value)
  if (!text) return ''
  try {
    return normalizeBaseInput(text)
  } catch {
    // A hand-edited file should still load so the account manager can surface it.
    return text
  }
}

export function normalizeConfig(raw) {
  const input = raw && typeof raw === 'object' ? raw : {}
  const accounts = []
  const byIdentity = new Map()
  const byId = new Map()
  const add = (entry) => {
    const baseUrl = safeBase(entry.baseUrl)
    const account = trim(entry.account)
    if (!baseUrl || !account) return null
    const identity = identityOf(baseUrl, account)
    if (byIdentity.has(identity)) return byIdentity.get(identity)
    let id = trim(entry.id) || accountIdFor(baseUrl, account)
    if (byId.has(id)) {
      let n = 2
      while (byId.has(id + '-' + n)) n++
      id = id + '-' + n
    }
    const item = { id, label: trim(entry.label), baseUrl, account, password: secret(entry.password) }
    accounts.push(item)
    byIdentity.set(identity, item)
    byId.set(id, item)
    return item
  }

  if (Array.isArray(input.accounts)) {
    for (const entry of input.accounts) if (entry && typeof entry === 'object') add(entry)
  }

  const legacyBase = safeBase(input.baseUrl)
  const legacyAccount = trim(input.account)
  let legacyEntry = null
  if (legacyBase && legacyAccount) {
    const identity = identityOf(legacyBase, legacyAccount)
    legacyEntry = byIdentity.get(identity) || add({ baseUrl: legacyBase, account: legacyAccount, password: input.password })
  }

  if (!accounts.length) return emptyConfig()
  const requested = accounts.find((item) => item.id === trim(input.activeAccountId))
  const active = requested || legacyEntry || accounts[0]
  return {
    baseUrl: active.baseUrl,
    account: active.account,
    password: active.password,
    accounts,
    activeAccountId: active.id,
  }
}

export async function loadConfig() {
  try {
    const text = await fs.readFile(configFile(), 'utf8')
    return normalizeConfig(JSON.parse(text))
  } catch (error) {
    if (error?.code === 'ENOENT' || error instanceof SyntaxError) return emptyConfig()
    throw error
  }
}

async function writeConfig(config) {
  await fs.mkdir(configDir(), { recursive: true, mode: 0o700 })
  const temp = configFile() + '.' + process.pid + '.' + Date.now() + '.' + Math.random().toString(36).slice(2) + '.tmp'
  await fs.writeFile(temp, JSON.stringify(config, null, 2) + '\n', { mode: 0o600 })
  await fs.rename(temp, configFile())
  await fs.chmod(configFile(), 0o600)
}

let chain = Promise.resolve()

function mutateConfig(mutate) {
  const run = chain.then(async () => {
    const current = await loadConfig()
    const next = normalizeConfig(await mutate(current))
    await writeConfig(next)
    return next
  })
  chain = run.catch(() => {})
  return run
}

const withActive = (accounts, activeAccountId) => normalizeConfig({ accounts, activeAccountId })

export function saveConfig(patch) {
  const input = patch && typeof patch === 'object' ? patch : {}
  return mutateConfig((current) => {
    const rawBase = input.baseUrl !== undefined ? input.baseUrl : current.baseUrl
    const account = trim(input.account !== undefined ? input.account : current.account)
    if (!trim(rawBase)) throw new ZentaoWebError('zentao/missing-url', '请填写禅道地址')
    if (!account) throw new ZentaoWebError('zentao/missing-credentials', '请填写禅道账号')
    const baseUrl = normalizeBaseInput(rawBase)
    const identity = identityOf(baseUrl, account)
    const existing = current.accounts.find((item) => identityOf(item.baseUrl, item.account) === identity)
    const password = typeof input.password === 'string' ? input.password : (existing ? existing.password : current.password)
    const label = typeof input.label === 'string' ? input.label.trim() : (existing?.label || '')
    let id = existing?.id
    let accounts
    if (existing) {
      accounts = current.accounts.map((item) => item.id === existing.id ? { ...item, label, password } : item)
    } else {
      id = uniqueAccountId(current.accounts, baseUrl, account)
      accounts = [...current.accounts, { id, label, baseUrl, account, password }]
    }
    return withActive(accounts, id)
  })
}

export function saveAccount(input) {
  const value = input && typeof input === 'object' ? input : {}
  return mutateConfig((current) => {
    const id = trim(value.id)
    const existing = id ? current.accounts.find((item) => item.id === id) : null
    if (id && !existing) throw new ZentaoWebError('zentao/account-not-found', '找不到要编辑的账号')
    const rawBase = value.baseUrl !== undefined ? value.baseUrl : existing?.baseUrl
    const account = trim(value.account !== undefined ? value.account : existing?.account)
    if (!trim(rawBase)) throw new ZentaoWebError('zentao/missing-url', '请填写禅道地址')
    if (!account) throw new ZentaoWebError('zentao/missing-credentials', '请填写禅道账号')
    const baseUrl = normalizeBaseInput(rawBase)
    const identity = identityOf(baseUrl, account)
    if (current.accounts.some((item) => item.id !== existing?.id && identityOf(item.baseUrl, item.account) === identity)) {
      throw new ZentaoWebError('zentao/account-duplicate', '该禅道账号已存在')
    }
    let password = existing?.password || ''
    if (typeof value.password === 'string' && value.password.length > 0) password = value.password
    if (!password) throw new ZentaoWebError('zentao/missing-credentials', '请填写禅道密码')
    const label = typeof value.label === 'string' ? value.label.trim() : (existing?.label || '')
    const accountEntry = existing
      ? { ...existing, label, baseUrl, account, password }
      : { id: uniqueAccountId(current.accounts, baseUrl, account), label, baseUrl, account, password }
    const accounts = existing
      ? current.accounts.map((item) => item.id === existing.id ? accountEntry : item)
      : [...current.accounts, accountEntry]
    const activeAccountId = value.activate === false ? (current.activeAccountId || accountEntry.id) : accountEntry.id
    return withActive(accounts, activeAccountId)
  })
}

export function switchAccount(id) {
  const accountId = trim(id)
  return mutateConfig((current) => {
    const target = current.accounts.find((item) => item.id === accountId)
    if (!target) throw new ZentaoWebError('zentao/account-not-found', '找不到要切换的账号')
    return withActive(current.accounts, target.id)
  })
}

export function deleteAccount(id) {
  const accountId = trim(id)
  return mutateConfig((current) => {
    const index = current.accounts.findIndex((item) => item.id === accountId)
    if (index < 0) throw new ZentaoWebError('zentao/account-not-found', '找不到要删除的账号')
    const accounts = current.accounts.filter((item) => item.id !== accountId)
    if (!accounts.length) return emptyConfig()
    let activeAccountId = current.activeAccountId
    if (activeAccountId === accountId) activeAccountId = accounts[Math.min(index, accounts.length - 1)].id
    if (!accounts.some((item) => item.id === activeAccountId)) activeAccountId = accounts[0].id
    return withActive(accounts, activeAccountId)
  })
}

export function passwordFromConfig(config) {
  return config?.password || process.env.ZENTAO_WEB_PASSWORD || process.env.ZENTAO_PASSWORD || ''
}
