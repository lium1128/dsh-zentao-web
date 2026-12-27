import test from 'node:test'
import assert from 'node:assert/strict'
import { filtersForKind, listMyWork, searchMyWork, SEARCH_SCOPES_BY_KIND } from '../lib/work.mjs'

test('contribution filters validate and use the my-contribute list endpoint', async () => {
  assert.deepEqual(filtersForKind('bug', 'contribute'), ['resolvedBy', 'closedBy'])
  assert.deepEqual(filtersForKind('story', 'contribute'), ['closedBy', 'reviewedBy'])
  assert.deepEqual(filtersForKind('task', 'contribute'), ['finishedBy', 'closedBy'])
  assert.deepEqual(filtersForKind('bug'), ['assignedTo'])
  assert.deepEqual(filtersForKind('bug', 'bogus'), [])
  assert.deepEqual(SEARCH_SCOPES_BY_KIND.bug.map((s) => s.scope + ':' + s.filter), ['work:assignedTo', 'contribute:resolvedBy', 'contribute:closedBy'])

  const calls = []
  const session = {
    site: { baseUrl: 'http://x/biz' },
    async getJson(path, options) {
      calls.push({ path, referer: options?.referer })
      return { status: 'success', data: JSON.stringify({ pager: { recTotal: 3, pageID: 2, pageTotal: 1 }, bugs: { 3: { id: 3, title: 'fixed', status: 'resolved' } }, users: {} }) }
    },
  }
  const result = await listMyWork(session, { kind: 'bug', filter: 'resolvedBy', scope: 'contribute', page: 2, pageSize: 10 })
  assert.equal(result.scope, 'contribute')
  assert.equal(result.items[0].id, '3')
  assert.match(calls[0].path, /^\/my-contribute-bug-resolvedBy-0-lastEditedDate_desc-0-10-2\.json$/)
  assert.match(calls[0].referer, /my-contribute-bug\.html$/)
  await assert.rejects(() => listMyWork(session, { kind: 'bug', filter: 'assignedTo', scope: 'bogus' }), (error) => error.code === 'zentao/bad-request')
  await assert.rejects(() => listMyWork(session, { kind: 'bug', filter: 'resolvedBy' }), (error) => error.code === 'zentao/bad-request')
})

function searchSession(rowsByScope) {
  const calls = []
  const session = {
    site: { baseUrl: 'http://x/biz' },
    async getJson(path) {
      calls.push(path)
      const match = path.match(/^\/my-(work|contribute)-bug-(\w+)-0-lastEditedDate_desc-0-(\d+)-(\d+)\.json$/)
      assert.ok(match, 'unexpected path ' + path)
      const all = rowsByScope[match[1] + ':' + match[2]] ?? []
      const size = Number(match[3]); const page = Number(match[4])
      return { status: 'success', data: JSON.stringify({ pager: { recTotal: all.length, pageID: page, pageTotal: Math.max(1, Math.ceil(all.length / size)) }, bugs: all.slice((page - 1) * size, page * size), users: { zhangsan: '张三' } }) }
    },
  }
  return { session, calls }
}

test('searchMyWork scans work and completion scopes, dedupes and paginates by title or id', async () => {
  const { session, calls } = searchSession({
    'work:assignedTo': [{ id: 1, title: '登录崩溃', lastEditedDate: '2026-01-01' }, { id: 2, title: '其他', lastEditedDate: '2026-01-05' }],
    'contribute:resolvedBy': [{ id: 3, title: '登录白屏', lastEditedDate: '2026-01-03' }],
    'contribute:closedBy': [{ id: 1, title: '登录崩溃', lastEditedDate: '2026-01-01' }],
  })
  const first = await searchMyWork(session, { kind: 'bug', query: '登录', pageSize: 1 })
  assert.equal(first.total, 2)
  assert.equal(first.pageTotal, 2)
  assert.equal(first.items[0].id, '3')
  assert.deepEqual(first.search, { query: '登录', scanned: 4, totalInScope: 4, truncated: false, limit: 500 })
  assert.equal(calls.length, 3, 'one page per scope is enough for tiny fixtures')
  const second = await searchMyWork(session, { kind: 'bug', query: '登录', page: 2, pageSize: 1 })
  assert.equal(second.items[0].id, '1')
  const byId = await searchMyWork(session, { kind: 'bug', query: '#3' })
  assert.deepEqual(byId.items.map((it) => it.id), ['3'])
})

test('searchMyWork reports a partial scan when the per-scope cap is reached', async () => {
  const { session } = searchSession({
    'work:assignedTo': [{ id: 1, title: '超时' }, { id: 2, title: '超时2' }],
    'contribute:resolvedBy': [],
    'contribute:closedBy': [],
  })
  const result = await searchMyWork(session, { kind: 'bug', query: '超时', limit: 1, pageSize: 20 })
  assert.equal(result.total, 1)
  assert.equal(result.search.scanned, 1)
  assert.equal(result.search.totalInScope, 2)
  assert.equal(result.search.truncated, true)
  assert.equal(result.search.limit, 1)
  await assert.rejects(() => searchMyWork(session, { kind: 'bug', query: '   ' }), (error) => error.code === 'zentao/bad-request')
})
