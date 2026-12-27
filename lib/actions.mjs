/**
 * ZenTao web action endpoints: comment, assign, resolve, close, activate.
 * Every function POSTs the same form fields the ZenTao web page does; a
 * successful call is confirmed by the response (not by HTTP 200 alone:
 * ZenTao answers business failures with 200 and a result/message body).
 */
import { randomBytes } from 'node:crypto'
import { ZentaoWebError } from './web.mjs'

export const BUG_RESOLUTIONS = [
  ['fixed', '已解决'],
  ['bydesign', '设计如此'],
  ['duplicate', '重复Bug'],
  ['external', '外部原因'],
  ['notrepro', '无法重现'],
  ['tostory', '转需求'],
  ['willnotfix', '不予解决'],
  ['postponed', '延期处理'],
]

export function makeUid() {
  return randomBytes(7).toString('hex').slice(0, 13)
}

export function commentHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r\n/g, '\n')
    .replace(/\n/g, '<br>')
}

function checkId(id) {
  const value = String(id ?? '').trim()
  if (!/^\d+$/.test(value)) throw new ZentaoWebError('zentao/bad-request', '无效的禅道条目 ID')
  return value
}

function checkKind(kind) {
  if (!['bug', 'story', 'task'].includes(kind)) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + kind)
  return kind
}

function checkAccount(who, field) {
  const value = String(who ?? '').trim()
  if (!value || value.toLowerCase() === 'closed' || !/^[A-Za-z0-9_.-]{1,64}$/.test(value)) {
    throw new ZentaoWebError('zentao/bad-request', '无效的' + (field ?? '指派人账号'))
  }
  return value
}

function failureMessage(body, text) {
  if (body && typeof body === 'object') {
    const m = body.message ?? body.reason ?? body.error
    return typeof m === 'string' ? m.replace(/<[^>]+>/g, '').trim() : ''
  }
  return String(text ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200)
}

/** Turn a ZenTao web action response into success or a typed failure. */
export function interpret(res, text, label) {
  if (res.status === 401) {
    throw new ZentaoWebError('zentao/session-expired', '禅道会话已失效，请重新登录')
  }
  if (res.status === 403) {
    throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label)
  }
  if (res.status >= 300 && res.status < 400) {
    const location = res.headers.get('location') ?? ''
    if (/user-login/i.test(location)) throw new ZentaoWebError('zentao/session-expired', '禅道会话已失效，请重新登录')
    if (/user-deny/i.test(location)) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label)
    return { ok: true, locate: location, message: '已提交' }
  }
  if (/user-deny/i.test(text ?? '')) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label)

  let body = null
  try { body = JSON.parse(text) } catch { /* HTML or plain text */ }
  if (body && typeof body === 'object') {
    const result = String(body.result ?? body.status ?? '').toLowerCase()
    const details = {}
    const location = typeof body.locate === 'string' ? body.locate : (typeof body.load === 'string' ? body.load : '')
    if (location) details.locate = location
    if (body.id != null && /^\d+$/.test(String(body.id))) details.id = Number(body.id)
    if (body.closeModal) details.closeModal = true
    if (result === 'success' || result === 'ok') {
      return { ok: true, ...details, message: (typeof body.message === 'string' ? body.message.replace(/<[^>]+>/g, '') : '') || '成功' }
    }
    if (result === 'fail' || result === 'failed' || result === 'error') {
      throw new ZentaoWebError('zentao/action-failed', label + '失败：' + (failureMessage(body, text) || '禅道拒绝了该操作'))
    }
    if (details.locate && result !== 'fail') return { ok: true, ...details, message: '成功' }
    if (details.closeModal && result !== 'fail') return { ok: true, ...details, message: '成功' }
    if (body.error) throw new ZentaoWebError('zentao/action-failed', label + '失败：' + failureMessage(body, text))
  }
  if (!res.ok) {
    throw new ZentaoWebError('zentao/http-error', label + '失败：禅道返回 HTTP ' + res.status)
  }
  // ZenTao answers some successful writes with a tiny HTML fragment that tells
  // the modal's parent window to reload, e.g.
  // <style>body{background:white}</style><script>if(parent !== window) parent.location.reload(true);</script>
  if (res.ok && /parent\.location\.(reload|href)/i.test(text ?? '')) {
    return { ok: true, message: '成功' }
  }
  if (/失败|错误|无权|不能为空|请选择|user-deny/.test(text ?? '') && !/成功/.test(text ?? '')) {
    throw new ZentaoWebError('zentao/action-failed', label + '失败：' + failureMessage(null, text))
  }
  if (/成功|success/i.test(text ?? '')) return { ok: true, message: '成功' }
  throw new ZentaoWebError('zentao/action-unconfirmed', label + '未被禅道确认成功（响应：' + failureMessage(null, text).slice(0, 120) + '）')
}

export async function addComment(session, { kind, id, comment }) {
  const k = checkKind(kind)
  const itemId = checkId(id)
  const text = String(comment ?? '').trim()
  if (!text) throw new ZentaoWebError('zentao/bad-request', '请填写备注内容')
  const html = commentHtml(text)
  const form = new URLSearchParams({ actioncomment: html, comment: html, uid: makeUid() })
  const res = await session.raw('/action-comment-' + k + '-' + itemId + '.html', {
    method: 'POST', form,
    referer: session.site.baseUrl + '/' + k + '-view-' + itemId + '.html',
  })
  const body = await res.text()
  const out = interpret(res, body, '添加备注')
  return { ok: true, kind: k, id: itemId, action: 'comment', ...out }
}

export async function assignTicket(session, { kind, id, assignedTo, comment = '', status = '', executionId = '', left = '' }) {
  const k = checkKind(kind)
  const itemId = checkId(id)
  const who = checkAccount(assignedTo)
  const form = new URLSearchParams()
  form.set('assignedTo', who)
  form.set('comment', commentHtml(comment))
  form.set('uid', makeUid())
  let path
  if (k === 'task') {
    const ex = String(executionId ?? '').trim()
    if (!/^\d+$/.test(ex) || ex === '0') throw new ZentaoWebError('zentao/bad-request', '任务指派需要执行 ID（executionId）')
    const leftNumber = Number(left ?? 0)
    if (!Number.isFinite(leftNumber) || leftNumber < 0) throw new ZentaoWebError('zentao/bad-request', '任务剩余工时必须是不小于 0 的数字')
    form.set('left', String(leftNumber))
    path = '/task-assignTo-' + ex + '-' + itemId + '.html'
  } else if (k === 'story') {
    const current = String(status ?? '').trim()
    if (!current) throw new ZentaoWebError('zentao/bad-request', '需求指派需要传 status（该需求当前状态）')
    form.set('status', current)
    path = '/story-assignTo-' + itemId + '.html'
  } else {
    path = '/bug-assignTo-' + itemId + '.html'
  }
  const res = await session.raw(path, { method: 'POST', form, referer: session.site.baseUrl + path })
  const text = await res.text()
  const out = interpret(res, text, '指派')
  return { ok: true, kind: k, id: itemId, action: 'assign', assignedTo: who, ...out }
}

function localDate() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
}

export async function resolveBug(session, { id, resolution, resolvedBuild = 'trunk', resolvedDate = '', assignedTo = '', comment = '', duplicateBug = '' }) {
  const itemId = checkId(id)
  const res = String(resolution ?? '').trim()
  if (!res) throw new ZentaoWebError('zentao/bad-request', '请选择解决方案（resolution）')
  if (res === 'duplicate' && !/^\d+$/.test(String(duplicateBug ?? '').trim())) {
    throw new ZentaoWebError('zentao/bad-request', '解决方案为「重复Bug」时必须填写纯数字的重复 Bug 编号')
  }
  const form = new URLSearchParams()
  form.set('resolution', res)
  if (res === 'duplicate') form.set('duplicateBug', String(duplicateBug).trim())
  if (resolvedBuild) form.set('resolvedBuild', String(resolvedBuild).trim())
  form.set('resolvedDate', String(resolvedDate).trim() || localDate())
  if (assignedTo) form.set('assignedTo', checkAccount(assignedTo, '指派接收人账号'))
  form.set('comment', commentHtml(comment))
  form.set('uid', makeUid())
  const path = '/bug-resolve-' + itemId + '.html'
  const response = await session.raw(path, { method: 'POST', form, referer: session.site.baseUrl + path })
  const text = await response.text()
  const out = interpret(response, text, '解决 Bug')
  return { ok: true, kind: 'bug', id: itemId, action: 'resolve', resolution: res, ...out }
}

export async function closeBug(session, { id, comment = '' }) {
  const itemId = checkId(id)
  const form = new URLSearchParams({ comment: commentHtml(comment), uid: makeUid() })
  const path = '/bug-close-' + itemId + '.html'
  const res = await session.raw(path, { method: 'POST', form, referer: session.site.baseUrl + path })
  const text = await res.text()
  const out = interpret(res, text, '关闭 Bug')
  return { ok: true, kind: 'bug', id: itemId, action: 'close', ...out }
}

export async function activateBug(session, { id, assignedTo = '', openedBuild = [], comment = '' }) {
  const itemId = checkId(id)
  const builds = (Array.isArray(openedBuild) ? openedBuild : String(openedBuild ?? '').split(','))
    .map((value) => String(value ?? '').trim()).filter((value) => value && value !== '0')
  if (builds.length === 0) throw new ZentaoWebError('zentao/bad-request', '重新激活 Bug 需要至少一个影响版本（openedBuild）')
  const form = new URLSearchParams()
  if (assignedTo) form.set('assignedTo', checkAccount(assignedTo, '指派接收人账号'))
  for (const build of builds) form.append('openedBuild[]', build)
  form.set('comment', commentHtml(comment))
  form.set('uid', makeUid())
  const path = '/bug-activate-' + itemId + '.html'
  const res = await session.raw(path, { method: 'POST', form, referer: session.site.baseUrl + path })
  const text = await res.text()
  const out = interpret(res, text, '重新激活 Bug')
  return { ok: true, kind: 'bug', id: itemId, action: 'activate', ...out }
}


export async function deleteItem(session, { kind, id, projectId = '', executionId = '' }) {
  const k = checkKind(kind)
  const itemId = checkId(id)
  let path
  if (k === 'task' && session.protocol === 'legacy') {
    const project = String(projectId || executionId || '').trim()
    if (!/^\d+$/.test(project) || project === '0') throw new ZentaoWebError('zentao/bad-request', '删除任务需要项目 ID（projectId）')
    path = '/task-delete-' + project + '-' + itemId + '.html'
  } else {
    path = '/' + k + '-delete-' + itemId + '.html'
  }
  if (session.protocol === 'legacy' || k === 'story') path += '?confirm=yes'
  const res = await session.raw(path, { method: 'GET', referer: session.site.baseUrl + '/' + k + '-view-' + itemId + '.html' })
  const text = await res.text()
  const out = interpret(res, text, '删除' + KIND_LABEL_FOR_DELETE[k])
  return { ok: true, kind: k, id: itemId, action: 'delete', ...out }
}

const KIND_LABEL_FOR_DELETE = { bug: ' Bug', story: '需求', task: '任务' }
