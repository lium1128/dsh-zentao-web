import test from 'node:test'
import assert from 'node:assert/strict'
import { parseToolbar, loadItemCapabilities, invalidateItemCapabilities, attachListCapabilities } from '../lib/capabilities.mjs'

function toolbarHtml(names) {
  return '<header><div class="toolbar">' +
    '<a class="toolbar-item ghost" title="测试" href="/biz/qa.html"><span>测试</span></a>' +
    names.map((name) => '<a class="toolbar-item btn ghost" name="' + name + '" title="' + name + '" href="/biz/' + name + '-1.html">' + name + '</a>').join('') +
    '</div></header>'
}

test('parseToolbar keeps only named toolbar-item anchors exactly as ZenTao renders them', () => {
  const html = toolbarHtml(['assignTo', 'edit']) +
    '<a class="btn" name="notoolbar">x</a>' +
    '<a class="toolbar-item" name="assignTo" href="/dup">dup</a>' +
    '<a class="toolbar-item" title="no name">x</a>'
  const actions = parseToolbar(html)
  assert.deepEqual(actions.map((item) => item.name), ['assignTo', 'edit'])
  assert.equal(actions[0].title, 'assignTo')
  assert.equal(actions[0].href, '/biz/assignTo-1.html')
})

function fakeSession(routes) {
  const calls = []
  return {
    calls,
    async raw(path, options = {}) {
      calls.push({ path, options })
      const route = routes(path)
      if (route instanceof Error) throw route
      return new Response(route.body || '', { status: route.status || 200, headers: route.headers || {} })
    },
  }
}

test('loadItemCapabilities reads the hasPriv-filtered toolbar and the comment form', async () => {
  const session = fakeSession((path) => {
    if (path === '/bug-view-11.html') return { body: toolbarHtml(['assignTo', 'edit']) }
    if (path === '/action-comment-bug-11.html') return { body: '<form action="/biz/action-comment-bug-11.html"></form>' }
    return { status: 404, body: '' }
  })
  const value = await loadItemCapabilities(session, 'bug', '11')
  assert.deepEqual(value, { actions: ['assignTo', 'edit'], comment: true })
  assert.equal(session.calls.length, 2)
  assert.equal(session.calls[0].options.redirect, 'manual')
  assert.equal(session.calls[0].options.headers['x-requested-with'], '')
  assert.equal(session.calls[1].path, '/action-comment-bug-11.html')

  const again = await loadItemCapabilities(session, 'bug', '11')
  assert.deepEqual(again, value)
  assert.equal(session.calls.length, 2)

  invalidateItemCapabilities(session, 'bug', '11')
  await loadItemCapabilities(session, 'bug', '11')
  assert.equal(session.calls.length, 4)
})

test('loadItemCapabilities treats a denied comment form as no comment and bubbles session expiry', async () => {
  const session = fakeSession((path) => {
    if (path.endsWith('-view-12.html')) return { body: toolbarHtml(['edit']) }
    if (path.includes('action-comment')) return { status: 302, headers: { location: '/biz/user-deny-action-comment.html' } }
    return { status: 404, body: '' }
  })
  const value = await loadItemCapabilities(session, 'story', 12)
  assert.deepEqual(value, { actions: ['edit'], comment: false })

  const expired = fakeSession(() => ({ status: 302, headers: { location: '/biz/user-login.html' } }))
  await assert.rejects(() => loadItemCapabilities(expired, 'task', 13), (error) => error.code === 'zentao/session-expired')

  const forbidden = fakeSession(() => ({ status: 302, headers: { location: '/biz/user-deny.html' } }))
  await assert.rejects(() => loadItemCapabilities(forbidden, 'task', 14), (error) => error.code === 'zentao/forbidden')
})

test('attachListCapabilities adds per-item capabilities and hides buttons on per-item errors', async () => {
  const session = fakeSession((path) => {
    if (path === '/bug-view-1.html') return { body: toolbarHtml(['assignTo', 'resolve']) }
    if (path === '/action-comment-bug-1.html') return { body: '<form action="/biz/action-comment-bug-1.html"></form>' }
    if (path === '/story-view-2.html') return { body: toolbarHtml(['edit']) }
    if (path === '/action-comment-story-2.html') return { status: 302, headers: { location: '/biz/user-deny.html' } }
    if (path === '/task-view-3.html') return { status: 500, body: '' }
    if (path === '/action-comment-task-3.html') return { status: 500, body: '' }
    return { status: 404, body: '' }
  })
  const input = { items: [{ kind: 'bug', id: '1', title: 'one' }, { kind: 'story', id: '2', title: 'two' }, { kind: 'task', id: '3', title: 'three' }], total: 3 }
  const result = await attachListCapabilities(session, input)
  assert.equal(result.items[0].title, 'one')
  assert.deepEqual(result.items[0].capabilities, { actions: ['assignTo', 'resolve'], comment: true })
  assert.deepEqual(result.items[1].capabilities, { actions: ['edit'], comment: false })
  assert.deepEqual(result.items[2].capabilities, { actions: [], comment: false, unavailable: true })
  assert.equal(input.items[0].capabilities, undefined)
})
