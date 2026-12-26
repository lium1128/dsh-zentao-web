#!/usr/bin/env node
/**
 * zentao-web — host-neutral ZenTao web-session CLI.
 * Works with any agent that can run a shell command; DSH uses its native
 * plugin wrapper around the same core library.
 */
import { createEngine } from '../lib/engine.mjs'
import { loadConfig, saveConfig, passwordFromConfig } from '../lib/store.mjs'
import { renderList, renderDetail, renderAction, renderJson } from '../lib/render.mjs'

const HELP = `zentao-web — 禅道网页会话命令行

用法:
  zentao-web config --base-url http://host/biz --account 账号 --password 密码
      （也可以用 --password-stdin 从标准输入读密码；不传密码则沿用当前配置）
  zentao-web test
  zentao-web list [--kind bug|story|task] [--filter ...] [--scope work|contribute] [--query 关键词] [--page N] [--page-size N] [--json]
      work：assignedTo 所有类型、reviewBy 仅 story；contribute：由我解决/关闭/评审/完成（bug: resolvedBy,closedBy；story: closedBy,reviewedBy；task: finishedBy,closedBy）。
      --query 按标题或编号搜索该类型我的全部工作+完成范围（有扫描上限，结果标明是否截断）。
  zentao-web get <kind> <id> [--json]
  zentao-web comment <kind> <id> --message "..."
  zentao-web assign <kind> <id> --to account [--comment ...] [--status ...] [--execution ID] [--left 0]
  zentao-web resolve <id> --resolution fixed [--build trunk] [--comment ...] [--duplicate ID]
  zentao-web close <id> [--comment ...]
  zentao-web activate <id> --builds trunk[,buildid] [--assigned-to account] [--comment ...]

环境变量: ZENTAO_WEB_PASSWORD / ZENTAO_PASSWORD 可代替配置里的密码。
所有命令成功时退出码 0，失败时打印错误并返回 1。`

function parseArgv(argv) {
  const positional = []
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--') { positional.push(...argv.slice(i + 1)); break }
    if (arg.startsWith('--')) {
      const eq = arg.indexOf('=')
      if (eq > 0) flags[arg.slice(2, eq)] = arg.slice(eq + 1)
      else {
        const next = argv[i + 1]
        if (next === undefined || next.startsWith('--')) flags[arg.slice(2)] = true
        else { flags[arg.slice(2)] = next; i++ }
      }
    } else positional.push(arg)
  }
  return { positional, flags }
}

async function readStdin() {
  const chunks = []
  for await (const chunk of process.stdin) chunks.push(chunk)
  return Buffer.concat(chunks).toString('utf8').trim()
}

function multi(value) {
  if (value === undefined || value === true) return []
  return String(value).split(',').map((s) => s.trim()).filter(Boolean)
}

const { positional, flags } = parseArgv(process.argv.slice(2))
const command = positional[0] || (flags.help || flags.h ? 'help' : '')

async function main() {
  if (!command || command === 'help') { console.log(HELP); return }
  const current = await loadConfig()
  const runtime = async () => ({ ...current, password: passwordFromConfig(current) })
  const engine = createEngine({ resolveConfig: runtime })

  if (command === 'config' || command === 'login') {
    const baseUrl = flags['base-url'] || flags.url || current.baseUrl
    const account = flags.account || current.account
    let password = flags.password === true ? '' : (flags.password || '')
    if (flags['password-stdin'] === true) password = await readStdin()
    if (!password) password = current.password || process.env.ZENTAO_WEB_PASSWORD || process.env.ZENTAO_PASSWORD || ''
    if (!baseUrl || !account || !password) throw Object.assign(new Error('config 需要 --base-url、--account 和 --password（或 --password-stdin）'), { code: 'zentao/bad-request' })
    const saved = await saveConfig({ baseUrl, account, password })
    console.log('已保存配置：' + saved.baseUrl + ' · ' + saved.account + ' → ' + (await import('../lib/store.mjs')).configFile())
    try { const check = await engine.test(); console.log('连接成功：' + check.site.baseUrl + ' · 账号 ' + check.account) } catch (error) { console.error('配置已保存，但连接测试失败：' + (error.message || error)); process.exitCode = 1 }
    return
  }

  if (command === 'test') {
    console.log(JSON.stringify(await engine.test(), null, 2)); return
  }

  if (command === 'list') {
    const value = await engine.list({
      kind: flags.kind || 'bug', filter: flags.filter || 'assignedTo', scope: flags.scope || 'work', query: flags.query || '',
      page: Number(flags.page) || 1, pageSize: Number(flags['page-size'] || flags.pageSize) || 20,
    })
    console.log(flags.json ? renderJson(value) : renderList(value)); return
  }

  if (command === 'get') {
    const [kind, id] = positional.slice(1)
    if (!kind || !id) throw new Error('用法：zentao-web get <kind> <id>')
    const value = await engine.detail(kind, id)
    console.log(flags.json ? renderJson(value) : renderDetail(value)); return
  }

  if (command === 'comment') {
    const [kind, id] = positional.slice(1)
    const out = await engine.act({ kind, id, action: 'comment', comment: flags.message || flags.comment || '' })
    console.log(renderAction(out)); return
  }

  if (command === 'assign') {
    const [kind, id] = positional.slice(1)
    const out = await engine.act({
      kind, id, action: 'assign', assignedTo: flags.to, comment: flags.comment || '',
      status: flags.status || '', executionId: flags.execution || '', left: flags.left ?? '',
    })
    console.log(renderAction(out)); return
  }

  if (command === 'resolve') {
    const out = await engine.act({ id: positional[1], action: 'resolve', resolution: flags.resolution, resolvedBuild: flags.build || 'trunk',
      comment: flags.comment || '', duplicateBug: flags.duplicate || '', assignedTo: flags['assigned-to'] || '' })
    console.log(renderAction(out)); return
  }

  if (command === 'close') {
    const out = await engine.act({ id: positional[1], action: 'close', comment: flags.comment || '' })
    console.log(renderAction(out)); return
  }

  if (command === 'activate') {
    const out = await engine.act({ id: positional[1], action: 'activate', openedBuild: multi(flags.builds),
      assignedTo: flags['assigned-to'] || '', comment: flags.comment || '' })
    console.log(renderAction(out)); return
  }

  throw new Error('未知命令：' + command + '（zentao-web --help 查看用法）')
}

main().catch((error) => {
  console.error((error?.code ? '[' + error.code + '] ' : '') + (error?.message || String(error)))
  process.exitCode = 1
})
