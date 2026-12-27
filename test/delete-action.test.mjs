import test from 'node:test'
import assert from 'node:assert/strict'
import { deleteItem } from '../lib/actions.mjs'

function deleteSession(protocol) {
  const calls = []
  return {
    calls, protocol, site: { baseUrl: 'https://zentao.test/biz' },
    async raw(path, options = {}) {
      calls.push({ path, method: options.method || 'GET' })
      return new Response('<script>parent.location.reload(true);</script>', { status: 200 })
    },
  }
}

test('deleteItem uses legacy confirm URLs and the task project route', async () => {
  const session = deleteSession('legacy')
  const task = await deleteItem(session, { kind: 'task', id: '9', projectId: '3' })
  assert.equal(session.calls[0].path, '/task-delete-3-9.html?confirm=yes')
  assert.equal(session.calls[0].method, 'GET')
  assert.equal(task.ok, true)
  assert.equal(task.action, 'delete')
  const bug = await deleteItem(session, { kind: 'bug', id: '4' })
  assert.equal(session.calls[1].path, '/bug-delete-4.html?confirm=yes')
  assert.equal(bug.kind, 'bug')
  await assert.rejects(() => deleteItem(session, { kind: 'task', id: '9', projectId: '' }), (error) => error.code === 'zentao/bad-request')
})

test('deleteItem uses modern URLs and adds confirm only for story delete', async () => {
  const session = deleteSession('modern')
  const bug = await deleteItem(session, { kind: 'bug', id: '4' })
  assert.equal(session.calls[0].path, '/bug-delete-4.html')
  const story = await deleteItem(session, { kind: 'story', id: '5' })
  assert.equal(session.calls[1].path, '/story-delete-5.html?confirm=yes')
  const task = await deleteItem(session, { kind: 'task', id: '6' })
  assert.equal(session.calls[2].path, '/task-delete-6.html')
  assert.equal(bug.ok, true)
  assert.equal(story.kind, 'story')
  assert.equal(task.kind, 'task')
})
