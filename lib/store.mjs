/** Shared configuration for every host (DSH plugin, CLI, MCP server). */
import { promises as fs } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'

const DEFAULT_CONFIG = { baseUrl: '', account: '', password: '' }

export function configDir() {
  return process.env.ZENTAO_WEB_CONFIG_DIR || path.join(homedir(), '.zentao-web')
}

export function configFile() {
  return path.join(configDir(), 'config.json')
}

export function normalizeConfig(raw) {
  const input = raw && typeof raw === 'object' ? raw : {}
  const str = (v) => typeof v === 'string' ? v.trim() : ''
  return {
    baseUrl: str(input.baseUrl),
    account: str(input.account),
    password: typeof input.password === 'string' ? input.password : '',
  }
}

export async function loadConfig() {
  try {
    const text = await fs.readFile(configFile(), 'utf8')
    return normalizeConfig(JSON.parse(text))
  } catch (error) {
    if (error?.code === 'ENOENT') return { ...DEFAULT_CONFIG }
    if (error instanceof SyntaxError) return { ...DEFAULT_CONFIG }
    throw error
  }
}

let chain = Promise.resolve()

export function saveConfig(patch) {
  const run = chain.then(async () => {
    const current = await loadConfig()
    const next = normalizeConfig({ ...current, ...(patch ?? {}) })
    await fs.mkdir(configDir(), { recursive: true, mode: 0o700 })
    const temp = configFile() + '.' + process.pid + '.' + Date.now() + '.tmp'
    await fs.writeFile(temp, JSON.stringify(next, null, 2) + '\n', { mode: 0o600 })
    await fs.rename(temp, configFile())
    await fs.chmod(configFile(), 0o600)
    return next
  })
  chain = run.catch(() => {})
  return run
}

/** Password from the shared config, falling back to the conventional env var. */
export function passwordFromConfig(config) {
  if (config?.password) return config.password
  return process.env.ZENTAO_WEB_PASSWORD || process.env.ZENTAO_PASSWORD || ''
}
