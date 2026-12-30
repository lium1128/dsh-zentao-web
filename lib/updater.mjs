/** Update checking and local-git updates for the DSH plugin. */
import { readFileSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { ZentaoWebError } from './web.mjs'

const execFileAsync = promisify(execFile)
const ROOT = fileURLToPath(new URL('..', import.meta.url))

export function readCurrentVersion(root = ROOT) {
  return JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).version
}

export function parseVersion(value) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(String(value ?? '').trim())
  if (!m) return null
  return { version: m[1] + '.' + m[2] + '.' + m[3] + (m[4] ? '-' + m[4] : ''), numbers: [Number(m[1]), Number(m[2]), Number(m[3])], pre: m[4] || '' }
}

export function compareVersions(left, right) {
  const a = parseVersion(left), b = parseVersion(right)
  if (!a || !b) throw new ZentaoWebError('zentao/bad-request', '无效的插件版本：' + (a ? right : left))
  for (let i = 0; i < 3; i++) if (a.numbers[i] !== b.numbers[i]) return a.numbers[i] > b.numbers[i] ? 1 : -1
  if (!a.pre && !b.pre) return 0
  if (!a.pre) return 1
  if (!b.pre) return -1
  const ap = a.pre.split('.'), bp = b.pre.split('.')
  for (let i = 0; i < Math.max(ap.length, bp.length); i++) {
    const x = ap[i], y = bp[i]
    if (x === undefined) return -1
    if (y === undefined) return 1
    if (x === y) continue
    const xn = /^\d+$/.test(x), yn = /^\d+$/.test(y)
    if (xn && yn) return Number(x) > Number(y) ? 1 : -1
    if (xn !== yn) return xn ? -1 : 1
    return x > y ? 1 : -1
  }
  return 0
}

export function latestTagFromRefs(output) {
  let latest = ''
  for (const line of String(output ?? '').split(/\r?\n/)) {
    const ref = line.trim().split(/\s+/)[1] || ''
    if (!ref.startsWith('refs/tags/')) continue
    const tag = ref.slice('refs/tags/'.length)
    if (!parseVersion(tag)) continue
    if (!latest || compareVersions(tag, latest) > 0) latest = tag
  }
  return latest ? latest.replace(/^v/, '') : ''
}

async function git(args, { root = ROOT, timeout = 30000 } = {}) {
  try {
    const { stdout } = await execFileAsync('git', args, { cwd: root, encoding: 'utf8', timeout, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })
    return String(stdout)
  } catch (error) {
    const detail = String(error?.stderr || error?.message || error).trim().split(/\r?\n/).pop()
    throw new ZentaoWebError('zentao/update-failed', '更新 DSH 插件失败：' + detail)
  }
}

export async function checkForUpdate({ run = git, current = readCurrentVersion(), root = ROOT } = {}) {
  const refs = await run(['ls-remote', '--tags', '--refs', 'origin', 'refs/tags/v*'], { root })
  const latest = latestTagFromRefs(refs)
  return { current, latest: latest || current, hasUpdate: Boolean(latest) && compareVersions(latest, current) > 0, source: 'git' }
}

export async function applyUpdate({ version, run = git, root = ROOT, current = readCurrentVersion(root) } = {}) {
  const target = parseVersion(version)
  if (!target) throw new ZentaoWebError('zentao/bad-request', '无效的插件版本')
  if (compareVersions(target.version, current) <= 0) throw new ZentaoWebError('zentao/bad-request', '目标版本必须高于当前版本')
  const status = await run(['status', '--porcelain'], { root })
  if (String(status).trim()) throw new ZentaoWebError('zentao/update-dirty', '插件目录有未提交修改，无法自动更新；请先处理本地改动。')
  await run(['fetch', '--tags', '--force', 'origin'], { root, timeout: 60000 })
  const tag = 'refs/tags/v' + target.version
  await run(['rev-parse', '--verify', tag + '^{commit}'], { root })
  await run(['merge', '--ff-only', tag], { root })
  const actual = readCurrentVersion(root)
  if (actual !== target.version) throw new ZentaoWebError('zentao/update-failed', '更新后 package.json 版本为 ' + actual + '，不是目标 ' + target.version + '。')
  return { ok: true, from: current, to: actual, version: actual }
}
