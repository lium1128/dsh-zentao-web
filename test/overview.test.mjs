import test from 'node:test'
import assert from 'node:assert/strict'
import { listMyWork, filtersForKind, compareNewestFirst } from '../lib/work.mjs'
import { summarizeOverview, collectOverview, overviewDay, isOverdue, isDueSoon } from '../lib/overview.mjs'

test('native my-work filters are per kind (story reviewBy, others assignedTo only)', async () => {
  assert.deepEqual(filtersForKind('bug'), ['assignedTo'])
  assert.deepEqual(filtersForKind('story'), ['assignedTo', 'reviewBy'])
  assert.deepEqual(filtersForKind('task'), ['assignedTo'])
  assert.deepEqual(filtersForKind('unknown'), [])

  let called = false
  const forbidden = { site: { baseUrl: 'http://x/biz' }, getJson() { called = true; throw new Error('should not fetch') } }
  await assert.rejects(
    () => listMyWork(forbidden, { kind: 'story', filter: 'openedBy' }),
    (error) => error.code === 'zentao/bad-request' && /reviewBy/.test(error.message),
  )
  assert.equal(called, false, 'an invalid bucket must be rejected before any request')

  const paths = []
  const accepted = {
    site: { baseUrl: 'http://x/biz' },
    async getJson(path) {
      paths.push(path)
      return { status: 'success', data: JSON.stringify({ pager: { recTotal: 0, pageID: 1, pageTotal: 1 }, stories: {}, users: {} }) }
    },
  }
  const result = await listMyWork(accepted, { kind: 'story', filter: 'reviewBy', pageSize: 10 })
  assert.equal(result.filter, 'reviewBy')
  assert.match(paths[0], /my-work-story-reviewBy-0-lastEditedDate_desc-0-10-1\.json$/)
})

test('list rows sort by displayed activity time newest-first even if a server response is out of order', async () => {
  const rows = [
    { id: 2, title: '二', lastEditedDate: '2019-08-03 14:33:00' },
    { id: 5, title: '五', lastEditedDate: '2019-08-03 14:16:22' },
    { id: 4, title: '四', lastEditedDate: '2019-08-03 14:33:20' },
    { id: 3, title: '三', lastEditedDate: '2019-11-26 14:23:31' },
    { id: 6, title: '六', lastEditedDate: '2019-11-26 14:23:04' },
  ]
  const paths = []
  const session = {
    site: { baseUrl: 'http://x/biz' },
    async getJson(path) {
      paths.push(path)
      return { status: 'success', data: JSON.stringify({ pager: { recTotal: 5, pageID: 1, pageTotal: 1 }, stories: rows, users: {} }) }
    },
  }
  const list = await listMyWork(session, { kind: 'story', filter: 'reviewBy', page: 1, pageSize: 20 })
  assert.match(paths[0], /lastEditedDate_desc/)
  assert.deepEqual(list.items.map((item) => item.id), ['3', '6', '4', '2', '5'])
  assert.deepEqual(rows.slice().sort(compareNewestFirst).map((row) => String(row.id)), ['3', '6', '4', '2', '5'])
  const missingUpdated = [{ id: '1', openedDate: '2026-01-01 10:00:00' }, { id: '2', lastEditedDate: '' }]
  assert.equal(missingUpdated.slice().sort(compareNewestFirst)[0].id, '1', 'falls back to opened date instead of the empty update date')
})

test('summarizeOverview dedupes, excludes finished rows and ranks the focus queue', () => {
  const now = new Date(2026, 11, 26, 12, 0, 0)
  const buckets = [
    { kind: 'bug', filter: 'assignedTo', total: 3, items: [
      { kind: 'bug', id: '1', status: 'active', pri: 1, deadline: '2026-12-25', assignedTo: 'zhangsan', lastEditedDate: '2026-12-24' },
      { kind: 'bug', id: '3', status: 'closed', pri: 1 },
      { kind: 'bug', id: '6', status: 'active', pri: 2, assignedTo: 'zhangsan' },
    ] },
    { kind: 'story', filter: 'assignedTo', total: 2, items: [
      { kind: 'story', id: '2', status: 'reviewing', pri: 2, deadline: '2026-12-27', assignedTo: 'zhangsan' },
      { kind: 'story', id: '5', status: 'active', pri: 3, deadline: '2026-12-28', assignedTo: 'zhangsan' },
    ] },
    { kind: 'story', filter: 'reviewBy', total: 2, items: [
      { kind: 'story', id: '2', status: 'reviewing', pri: 2, deadline: '2026-12-27', assignedTo: 'zhangsan' },
      { kind: 'story', id: '7', status: 'active', pri: 3, deadline: '2026-12-27', assignedTo: 'zhangsan' },
    ] },
    { kind: 'task', filter: 'assignedTo', total: 1, items: [
      { kind: 'task', id: '4', status: 'doing', pri: 1, assignedTo: 'zhangsan' },
    ] },
  ]
  const result = summarizeOverview(buckets, { now })
  assert.deepEqual(result.totals, { assigned: 6, review: 2, loaded: 8 })
  assert.deepEqual(result.attention, { overdue: 1, dueSoon: 3, high: 4 })
  assert.equal(result.sampled, false)
  assert.deepEqual(result.items.map((item) => item.id), ['1', '4', '2', '6', '7', '5'])
  assert.equal(result.items.some((item) => item.status === 'closed'), false, 'finished rows are not in the action queue')
  assert.deepEqual(result.items.find((item) => item.id === '2').sources, ['assignedTo', 'reviewBy'])
  assert.deepEqual(result.items.find((item) => item.id === '1').sources, ['assignedTo'])
  assert.equal(result.items.length, 6)

  const limited = summarizeOverview(buckets, { now, limit: 2 })
  assert.deepEqual(limited.items.map((item) => item.id), ['1', '4'])
  assert.equal(limited.totals.assigned, 6, 'totals remain server-side counts even when the queue is limited')

  const partial = summarizeOverview([
    { kind: 'bug', filter: 'assignedTo', total: 10, loaded: 1, items: [{ kind: 'bug', id: '11', status: 'active', pri: 1 }] },
  ], { now })
  assert.equal(partial.sampled, true)
  assert.equal(partial.totals.assigned, 10)
})

test('overview dates use a local day and a three-day due-soon window', () => {
  assert.equal(overviewDay(new Date(2026, 0, 5, 23, 59)), '2026-01-05')
  assert.equal(isOverdue({ status: 'active', deadline: '2026-12-25' }, '2026-12-26'), true)
  assert.equal(isOverdue({ status: 'closed', deadline: '2026-12-25' }, '2026-12-26'), false)
  assert.equal(isDueSoon({ status: 'active', deadline: '2026-12-29' }, '2026-12-26'), true)
  assert.equal(isDueSoon({ status: 'active', deadline: '2026-12-30' }, '2026-12-26'), false)
  assert.equal(isDueSoon({ status: 'active', deadline: '2026-12-25' }, '2026-12-26'), false)
})

test('collectOverview reads the four native buckets, caps pages and merges users', async () => {
  const calls = []
  const user = (account) => ({ account, name: account + '-name' })
  const engine = {
    async list(params) {
      calls.push({ ...params })
      const { kind, filter, page } = params
      if (kind === 'bug' && page === 1) return { kind, filter, page, pageSize: 100, total: 250, pageTotal: 3, items: [{ kind, id: '1', status: 'active', pri: 1 }], users: [user('zhangsan')] }
      if (kind === 'bug' && page === 2) return { kind, filter, page, pageSize: 100, total: 250, pageTotal: 3, items: [{ kind, id: '2', status: 'active', pri: 2 }], users: [] }
      if (kind === 'bug' && page === 3) return { kind, filter, page, pageSize: 100, total: 250, pageTotal: 3, items: [{ kind, id: '3', status: 'active', pri: 3 }], users: [user('lisi')] }
      if (kind === 'story' && filter === 'assignedTo') return { kind, filter, page, pageSize: 100, total: 1, pageTotal: 1, items: [{ kind, id: '10', status: 'reviewing', pri: 2 }], users: [user('zhangsan')] }
      if (kind === 'story' && filter === 'reviewBy') return { kind, filter, page, pageSize: 100, total: 1, pageTotal: 1, items: [{ kind, id: '10', status: 'reviewing', pri: 2 }], users: [user('lisi')] }
      if (kind === 'task') return { kind, filter, page, pageSize: 100, total: 0, pageTotal: 1, items: [], users: [] }
      throw new Error('unexpected list call ' + JSON.stringify(params))
    },
  }
  const result = await collectOverview(engine, { now: new Date(2026, 11, 26, 12, 0, 0) })
  assert.deepEqual(calls.map((call) => call.kind + ':' + call.filter + ':' + call.page).sort(), [
    'bug:assignedTo:1', 'bug:assignedTo:2', 'bug:assignedTo:3',
    'story:assignedTo:1', 'story:reviewBy:1', 'task:assignedTo:1',
  ])
  assert.equal(calls.every((call) => call.pageSize === 100), true)
  assert.equal(result.totals.assigned, 251)
  assert.equal(result.totals.review, 1)
  assert.equal(result.sampled, true, 'the bug bucket is only sampled up to 300 rows')
  assert.equal(result.items.filter((item) => item.kind === 'story' && item.id === '10').length, 1, 'same story is deduped')
  assert.deepEqual(result.users.map((u) => u.account), ['zhangsan', 'lisi'])
})
