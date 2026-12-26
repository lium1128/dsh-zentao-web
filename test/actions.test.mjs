import test from 'node:test'
import assert from 'node:assert/strict'
import { interpret, addComment, assignTicket, resolveBug, closeBug, activateBug, commentHtml, makeUid } from '../lib/actions.mjs'

const OK_JSON = () => new Response(JSON.stringify({ result: 'success', message: '保存成功' }), { status: 200 })
const RELOAD_FRAGMENT = () => new Response('<style>body{background:white}</style><script>if(parent !== window) parent.location.reload(true);</script>', { status: 200 })

function fakeSession(makeResponse, seen = []) {
  return {
    site: { baseUrl: 'http://x/biz' },
    raw: async (path, opts) => { seen.push({ path, opts }); return makeResponse() },
  }
}

test('interpret accepts ZenTao success JSON, reload fragment and rejects business failures', () => {
  assert.equal(interpret(new Response('', { status: 200 }), JSON.stringify({ result: 'success' }), 'x').ok, true)
  assert.equal(interpret(new Response('', { status: 200 }), '<style>body{background:white}</style><script>if(parent !== window) parent.location.reload(true);</script>', 'x').ok, true)
  assert.throws(() => interpret(new Response('', { status: 200 }), JSON.stringify({ result: 'fail', message: '没有权限' }), 'x'), /没有权限/)
  assert.throws(() => interpret(new Response('', { status: 302, headers: { location: '/biz/user-login-L2Jpei8=.html' } }), '', 'x'), /会话已失效/)
  assert.throws(() => interpret(new Response('', { status: 200 }), '<div class="alert">失败：不能为空</div>', 'x'), /不能为空/)
})

test('commentHtml escapes markup and turns newlines into <br>', () => {
  assert.equal(commentHtml('a < b & c\nd'), 'a &lt; b &amp; c<br>d')
  assert.match(makeUid(), /^[0-9a-f]{13}$/)
})

test('addComment posts to action-comment with escaped comment', async () => {
  const seen = []
  const out = await addComment(fakeSession(OK_JSON, seen), { kind: 'bug', id: 5, comment: 'a < b\nc' })
  assert.equal(out.ok, true)
  assert.equal(seen[0].path, '/action-comment-bug-5.html')
  assert.equal(seen[0].opts.method, 'POST')
  assert.equal(seen[0].opts.form.get('comment'), 'a &lt; b<br>c')
  assert.match(seen[0].opts.form.get('uid'), /^[0-9a-f]{13}$/)
  await assert.rejects(addComment(fakeSession(OK_JSON), { kind: 'bug', id: 5, comment: '  ' }), /备注/)
})

test('addComment accepts the reload-fragment success response', async () => {
  const out = await addComment(fakeSession(RELOAD_FRAGMENT), { kind: 'task', id: 7, comment: 'ok' })
  assert.equal(out.ok, true)
})

test('assignTicket builds bug / story / task routes with the required fields', async () => {
  let seen = []
  await assignTicket(fakeSession(OK_JSON, seen), { kind: 'bug', id: 3, assignedTo: 'zhangsan', comment: '转给你' })
  assert.equal(seen[0].path, '/bug-assignTo-3.html')
  assert.equal(seen[0].opts.form.get('assignedTo'), 'zhangsan')
  seen = []
  await assignTicket(fakeSession(OK_JSON, seen), { kind: 'story', id: 2, assignedTo: 'zhangsan', status: 'active' })
  assert.equal(seen[0].path, '/story-assignTo-2.html')
  assert.equal(seen[0].opts.form.get('status'), 'active')
  await assert.rejects(assignTicket(fakeSession(OK_JSON), { kind: 'story', id: 2, assignedTo: 'zhangsan' }), /status/)
  seen = []
  await assignTicket(fakeSession(OK_JSON, seen), { kind: 'task', id: 1, assignedTo: 'zhangsan', executionId: 8, left: 2 })
  assert.equal(seen[0].path, '/task-assignTo-8-1.html')
  assert.equal(seen[0].opts.form.get('left'), '2')
  await assert.rejects(assignTicket(fakeSession(OK_JSON), { kind: 'task', id: 1, assignedTo: 'zhangsan' }), /executionId/)
})

test('resolveBug needs a resolution and a numeric duplicate id', async () => {
  await assert.rejects(resolveBug(fakeSession(OK_JSON), { id: 5 }), /解决方案/)
  await assert.rejects(resolveBug(fakeSession(OK_JSON), { id: 5, resolution: 'duplicate' }), /重复 Bug/)
  const seen = []
  const out = await resolveBug(fakeSession(OK_JSON, seen), { id: 5, resolution: 'fixed', resolvedBuild: 'trunk', comment: '已修复' })
  assert.equal(out.ok, true)
  assert.equal(seen[0].path, '/bug-resolve-5.html')
  assert.equal(seen[0].opts.form.get('resolution'), 'fixed')
  assert.equal(seen[0].opts.form.get('resolvedBuild'), 'trunk')
})

test('closeBug and activateBug post the expected forms', async () => {
  let seen = []
  await closeBug(fakeSession(OK_JSON, seen), { id: 5, comment: '验证通过' })
  assert.equal(seen[0].path, '/bug-close-5.html')
  await assert.rejects(activateBug(fakeSession(OK_JSON), { id: 5 }), /影响版本/)
  seen = []
  await activateBug(fakeSession(OK_JSON, seen), { id: 5, openedBuild: ['trunk', 'v1'], comment: '复发' })
  assert.equal(seen[0].path, '/bug-activate-5.html')
  assert.deepEqual(seen[0].opts.form.getAll('openedBuild[]'), ['trunk', 'v1'])
})
