/**
 * Extra lifecycle actions rendered from ZenTao's own hasPriv-filtered action
 * form. The link comes from the detail toolbar, so permissions and legal
 * current-state actions are decided by ZenTao, not by a local role table.
 */
import { ZentaoWebError } from './web.mjs'
import { parseToolbar, parseLegacyToolbar } from './capabilities.mjs'
import { extract, validateValues, appendField, decodeFiles, UPLOAD_LIMITS, KIND_LABEL } from './forms.mjs'
import { interpret } from './actions.mjs'

const HTML_HEADERS = { accept: 'text/html', 'x-requested-with': '' }
const WORKFLOW_ACTIONS = {
  bug: ['confirm', 'confirmBug'],
  story: ['review', 'change', 'close', 'activate'],
  task: ['start', 'finish', 'pause', 'restart', 'cancel', 'close', 'activate', 'recordEstimate'],
}
const ACTION_LABEL = {
  confirm: '确认缺陷', confirmBug: '确认缺陷',
  review: '评审需求', change: '变更需求',
  start: '开始任务', finish: '完成任务', pause: '暂停任务', restart: '继续任务', cancel: '取消任务', recordEstimate: '记录工时',
  close: '关闭', activate: '重新激活',
}

export function supportedWorkflowActions(kind) { return WORKFLOW_ACTIONS[kind] ? WORKFLOW_ACTIONS[kind].slice() : [] }

function checkKind(kind) {
  if (!WORKFLOW_ACTIONS[kind]) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + kind)
  return kind
}

function checkId(id) {
  const value = String(id ?? '').trim()
  if (!/^\d+$/.test(value)) throw new ZentaoWebError('zentao/bad-request', '无效的禅道条目 ID')
  return value
}

function checkAction(kind, action) {
  const value = String(action ?? '').trim()
  if (!WORKFLOW_ACTIONS[kind].includes(value)) throw new ZentaoWebError('zentao/bad-request', '未知流程动作：' + value)
  return value
}

function actionLabel(kind, action) {
  if (action === 'close' || action === 'activate') return ACTION_LABEL[action] + ' ' + KIND_LABEL[kind]
  return ACTION_LABEL[action] || action
}

function assertHtml(res, label) {
  const location = res.headers.get('location') || ''
  if (res.status === 401 || /user-login/i.test(location)) throw new ZentaoWebError('zentao/session-expired', '禅道会话已失效，请重新登录')
  if (res.status === 403 || /user-deny/i.test(location)) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label)
  return null
}

function sameSite(session, href, base) {
  const url = new URL(href, base)
  const root = new URL(session.url('/'))
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) {
    throw new ZentaoWebError('zentao/unexpected-response', '禅道返回了站点外的动作地址')
  }
  return url.href
}

export async function loadActionForm(session, args = {}) {
  const kind = checkKind(String(args.kind ?? ''))
  const id = checkId(args.id)
  const action = checkAction(kind, args.action)
  const label = actionLabel(kind, action)
  const detailPath = '/' + kind + '-view-' + id + '.html'
  const detailRes = await session.raw(detailPath, { redirect: 'manual', headers: HTML_HEADERS })
  const denied = assertHtml(detailRes, label)
  if (denied) throw denied
  const detailHtml = await detailRes.text()
  if (/user-deny/i.test(detailHtml)) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label)
  if (!detailRes.ok) throw new ZentaoWebError('zentao/http-error', '禅道条目返回 HTTP ' + detailRes.status)
  const links = [...parseToolbar(detailHtml), ...parseLegacyToolbar(detailHtml)]
  const match = links.find((item) => item.name === action && item.href)
  if (!match) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号在当前状态下无权' + label)
  const target = sameSite(session, match.href, session.url(detailPath))
  const res = await session.raw(target, { redirect: 'manual', headers: HTML_HEADERS })
  assertHtml(res, label)
  const html = await res.text()
  if (/user-deny/i.test(html)) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label)
  if (!res.ok) throw new ZentaoWebError('zentao/http-error', '禅道动作表单返回 HTTP ' + res.status)
  const form = extract(html, kind)
  return {
    schema: { kind, id, mode: 'action', action, label, fields: form.fields, uploadName: form.uploadName, limits: UPLOAD_LIMITS },
    action: form.action, hidden: form.hidden, path: target,
  }
}

export async function saveActionForm(session, args = {}) {
  const loaded = await loadActionForm(session, args)
  const { schema } = loaded
  const values = validateValues(args.values ?? {}, schema.fields)
  const files = decodeFiles(args.files)
  const body = files.length > 0 ? new FormData() : new URLSearchParams()
  for (const [name, value] of loaded.hidden) {
    if (name === 'id' || !/^[A-Za-z][\w-]*(?:\[[\w-]*\])?$/.test(name)) continue
    body.append(name, String(value))
  }
  for (const field of schema.fields) appendField(body, field, values[field.name])
  for (const file of files) {
    body.append(schema.uploadName || 'files[]', file)
    body.append('labels[]', file.name)
  }
  const action = sameSite(session, loaded.action || loaded.path, loaded.path)
  const res = await session.raw(action, {
    method: 'POST', form: body, referer: loaded.path, headers: { origin: session.site.origin },
  })
  const text = await res.text()
  const out = interpret(res, text, schema.label)
  const id = Number(schema.id) || schema.id
  return { ...out, ok: true, kind: schema.kind, id, mode: 'action', action: schema.action, attached: files.length }
}
