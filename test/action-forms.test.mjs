import test from 'node:test'
import assert from 'node:assert/strict'
import { loadActionForm, saveActionForm, supportedWorkflowActions } from '../lib/action-forms.mjs'

const DETAIL = "<div class='main-actions'><div class='btn-toolbar'><a id='back' class='btn' href='/zentao/task-view-7.html'>返回</a><a class='btn' title='开始' href='/zentao/task-start-7.html'>开始</a><a class='btn' title='暂停' href='/zentao/task-pause-7.html'>暂停</a></div></div>"
const ACTION_FORM = [
  "<form method='post' target='hiddenwin'>",
  "<input type='hidden' name='formHash' value='h1'>",
  "<table class='table table-form'>",
  "<tr><th>实际开始</th><td><input name='realStarted' value='2026-12-27'></td></tr>",
  "<tr><th>已消耗</th><td><input name='consumed' value='0'></td></tr>",
  "<tr><th>剩余工时</th><td><input name='left' value='4'></td></tr>",
  "<tr><th>我的工时</th><td><input name='spent' value='1.5'></td></tr>",
  "<tr><th>备注</th><td><textarea name='comment'></textarea></td></tr>",
  "</table></form>",
].join('\n')

function taskSession({ detail = DETAIL, form = ACTION_FORM } = {}) {
  const calls = []
  const session = {
    calls,
    site: { origin: 'https://zentao.test', webRoot: '/zentao', baseUrl: 'https://zentao.test/zentao' },
    url(path) { return /^https?:/.test(path) ? path : 'https://zentao.test/zentao' + (path.startsWith('/') ? path : '/' + path) },
    async raw(path, opts = {}) {
      const method = opts.method || 'GET'
      calls.push({ path, method, form: opts.form })
      if (path === '/task-view-7.html') return new Response(detail, { status: 200 })
      if (path === 'https://zentao.test/zentao/task-start-7.html' && method === 'GET') return new Response(form, { status: 200 })
      if (path === 'https://zentao.test/zentao/task-start-7.html' && method === 'POST') {
        return new Response(JSON.stringify({ result: 'success', locate: '/zentao/task-view-7.html' }), { status: 200, headers: { 'content-type': 'application/json' } })
      }
      return new Response('not found', { status: 404 })
    },
  }
  return session
}

test('loadActionForm reads the server-rendered current-state action and its real fields', async () => {
  assert.ok(supportedWorkflowActions('task').includes('finish'))
  const session = taskSession()
  const loaded = await loadActionForm(session, { kind: 'task', id: '7', action: 'start' })
  assert.deepEqual(session.calls.map((call) => call.path), ['/task-view-7.html', 'https://zentao.test/zentao/task-start-7.html'])
  assert.equal(loaded.schema.mode, 'action')
  assert.equal(loaded.schema.action, 'start')
  assert.equal(loaded.schema.label, '开始任务')
  assert.equal(loaded.path, 'https://zentao.test/zentao/task-start-7.html')
  assert.deepEqual(loaded.hidden, [['formHash', 'h1']])
  const fields = Object.fromEntries(loaded.schema.fields.map((field) => [field.name, field]))
  assert.deepEqual(Object.keys(fields).sort(), ['comment', 'consumed', 'left', 'realStarted', 'spent'])
  assert.equal(fields.realStarted.value, '2026-12-27')
  assert.equal(fields.consumed.value, '0')
  assert.equal(fields.left.value, '4')
  assert.equal(fields.spent.label, '我的工时')
  assert.equal(fields.comment.type, 'textarea')
})

test('saveActionForm posts the action form values as a standard form and returns action mode', async () => {
  const session = taskSession()
  const result = await saveActionForm(session, {
    kind: 'task', id: '7', action: 'start',
    values: { realStarted: '2026-12-27 09:30:00', consumed: '2', left: '2', spent: '1', comment: '开始 <x>', unknown: 'ignored' },
  })
  const post = session.calls.find((call) => call.method === 'POST')
  assert.ok(post.form instanceof URLSearchParams)
  assert.equal(post.path, 'https://zentao.test/zentao/task-start-7.html')
  assert.equal(post.form.get('realStarted'), '2026-12-27 09:30:00')
  assert.equal(post.form.get('consumed'), '2')
  assert.equal(post.form.get('left'), '2')
  assert.equal(post.form.get('formHash'), 'h1')
  assert.equal(post.form.get('comment'), '开始 <x>')
  assert.equal(post.form.get('unknown'), null)
  assert.equal(result.ok, true)
  assert.equal(result.kind, 'task')
  assert.equal(result.id, 7)
  assert.equal(result.mode, 'action')
  assert.equal(result.action, 'start')
})

test('loadActionForm accepts 13.x toolbar-item links and the confirm alias for Bug', async () => {
  const detail = '<a class="toolbar-item btn" name="confirm" title="确认" href="/biz/bug-confirm-5.html">确认</a>'
  const form = "<form method='post'><select name='type'><option value='codeerror' selected>代码错误</option></select><textarea name='comment'></textarea></form>"
  const session = {
    site: { origin: 'https://zentao.test', webRoot: '/biz', baseUrl: 'https://zentao.test/biz' },
    url(path) { return /^https?:/.test(path) ? path : 'https://zentao.test/biz' + (path.startsWith('/') ? path : '/' + path) },
    async raw(path) {
      if (path === '/bug-view-5.html') return new Response(detail, { status: 200 })
      if (path === 'https://zentao.test/biz/bug-confirm-5.html') return new Response(form, { status: 200 })
      return new Response('not found', { status: 404 })
    },
  }
  const loaded = await loadActionForm(session, { kind: 'bug', id: '5', action: 'confirm' })
  assert.equal(loaded.schema.label, '确认缺陷')
  assert.deepEqual(loaded.schema.fields.map((field) => field.name), ['type', 'comment'])
})

test('loadActionForm rejects actions the current detail toolbar did not offer or unsafe actions', async () => {
  const session = taskSession({ detail: "<div class='main-actions'><a class='btn' href='/zentao/task-start-7.html'>开始</a></div>" })
  await assert.rejects(() => loadActionForm(session, { kind: 'task', id: '7', action: 'pause' }), (error) => error.code === 'zentao/forbidden')
  await assert.rejects(() => loadActionForm(session, { kind: 'task', id: '7', action: 'delete' }), (error) => error.code === 'zentao/bad-request')
  await assert.rejects(() => loadActionForm(session, { kind: 'task', id: 'abc', action: 'start' }), (error) => error.code === 'zentao/bad-request')
})

test('task recordEstimate keeps indexed effort fields and readable labels', async () => {
  const detail = "<div class='main-actions'><a class='btn' href='/zentao/task-recordEstimate-7.html'>记录工时</a></div>"
  const form = [
    "<form id='recordForm' method='post'>",
    "<input type='hidden' name='id[1]' value='1'>",
    "<table><tbody><tr>",
    "<td><input name='dates[1]' value='2026-12-27'></td>",
    "<td><input name='consumed[1]' value=''></td>",
    "<td><input name='left[1]' value=''></td>",
    "<td><textarea name='work[1]'></textarea></td>",
    "</tr></tbody></table></form>",
  ].join('\n')
  let posted = null
  const session = {
    site: { origin: 'https://zentao.test', webRoot: '/zentao', baseUrl: 'https://zentao.test/zentao' },
    url(path) { return /^https?:/.test(path) ? path : 'https://zentao.test/zentao' + (path.startsWith('/') ? path : '/' + path) },
    async raw(path, opts = {}) {
      if (path === '/task-view-7.html') return new Response(detail, { status: 200 })
      if (path === 'https://zentao.test/zentao/task-recordEstimate-7.html' && (opts.method || 'GET') === 'GET') return new Response(form, { status: 200 })
      if (path === 'https://zentao.test/zentao/task-recordEstimate-7.html' && opts.method === 'POST') {
        posted = opts.form
        return new Response(JSON.stringify({ result: 'success' }), { status: 200, headers: { 'content-type': 'application/json' } })
      }
      return new Response('not found', { status: 404 })
    },
  }
  const loaded = await loadActionForm(session, { kind: 'task', id: '7', action: 'recordEstimate' })
  assert.equal(loaded.schema.label, '记录工时')
  assert.deepEqual(loaded.schema.fields.map((field) => field.name), ['dates[1]', 'consumed[1]', 'left[1]', 'work[1]'])
  assert.equal(loaded.schema.fields[0].label, '日期')
  assert.equal(loaded.schema.fields[2].label, '剩余工时')
  assert.equal(loaded.schema.fields[3].label, '工作内容')
  const result = await saveActionForm(session, {
    kind: 'task', id: '7', action: 'recordEstimate',
    values: { 'dates[1]': '2026-12-27', 'consumed[1]': '1.5', 'left[1]': '2', 'work[1]': '实现流程动作' },
  })
  assert.equal(posted.get('id[1]'), '1')
  assert.equal(posted.get('dates[1]'), '2026-12-27')
  assert.equal(posted.get('consumed[1]'), '1.5')
  assert.equal(posted.get('work[1]'), '实现流程动作')
  assert.equal(result.mode, 'action')
  assert.equal(result.action, 'recordEstimate')
})
