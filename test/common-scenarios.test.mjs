import test from 'node:test'
import assert from 'node:assert/strict'
import { createEngine, performAction } from '../lib/engine.mjs'
import { WebSession, makeSite, resolveSite } from '../lib/web.mjs'
import { renderList, renderDetail, renderAction, renderJson } from '../lib/render.mjs'
import { summarizeList, summarizeDetail, summarizeAction } from '../lib/tool-defs.mjs'

const ORIGIN = 'https://engine.test'
const LOGIN = '<html><script>var config = {"webRoot":"/biz/"};</script></html>'
const CAP_HTML = "<div class='main-actions'><a class='toolbar-item btn' name='assignTo' href='/biz/bug-assignTo-1.html'>指派</a><a class='toolbar-item btn' name='edit' href='/biz/bug-edit-1.html'>编辑</a></div>"
const COMMENT_HTML = "<form action='/biz/action-comment-bug-1.html' method='post'><textarea name='comment'></textarea></form>"
const LIST_DATA = { pager: { recTotal: 1, pageID: 1, pageTotal: 1 }, bugs: { 1: { id: 1, title: '登录失败', status: 'active', pri: 1, severity: 2, assignedTo: 'zhangsan', lastEditedDate: '2026-01-02 10:00:00', productTitle: '产品A' } }, users: { zhangsan: '张三' } }
const DETAIL_DATA = { bug: { id: 1, title: '登录失败', status: 'active', pri: 1, severity: 2, assignedTo: 'zhangsan', openedBy: 'lisi', openedDate: '2026-01-01 09:00:00', lastEditedDate: '2026-01-02 10:00:00', steps: '<p>复现步骤</p>', productName: '产品A' }, users: { zhangsan: '张三', lisi: '李四' }, actions: { 1: { id: 1, actor: 'lisi', action: 'opened', date: '2026-01-01 09:00:00', comment: '' }, 2: { id: 2, actor: 'zhangsan', action: 'commented', date: '2026-01-02 10:00:00', comment: '<b>已复现</b>', files: { 9: { id: 9, title: '现场截图.png', extension: 'png', size: 2048, url: '/biz/file-download-9.html' } } } } }

function json(payload) { return new Response(JSON.stringify(payload), { status: 200, headers: { 'content-type': 'application/json' } }) }
function envelope(data) { return json({ status: 'success', data: JSON.stringify(data) }) }

function makeHarness(options = {}) {
  const config = { baseUrl: ORIGIN, account: 'zhangsan', password: 'pw' }
  const calls = []
  let listCalls = 0
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(String(url)); const path = u.pathname; const method = init.method || 'GET'
    calls.push({ url: String(url), path, method, body: typeof init.body === 'string' ? init.body : '' })
    if (path === '/user-login.html' && method === 'GET') return new Response(LOGIN, { status: 200 })
    if (path === '/biz/user-login.html' && method === 'GET') return new Response('<form>login</form>', { status: 200 })
    if (path === '/biz/user-refreshRandom.html') return new Response('987654', { status: 200 })
    if (path === '/biz/user-login.html' && method === 'POST') return json({ result: 'success' })
    if (path.startsWith('/biz/my-work-bug-assignedTo-')) {
      listCalls++
      if (options.firstListExpired && listCalls === 1) return new Response('', { status: 302, headers: { location: '/biz/user-login.html' } })
      return envelope(LIST_DATA)
    }
    if (path === '/biz/bug-view-1.json') return envelope(DETAIL_DATA)
    if (path === '/biz/bug-view-1.html') return new Response(CAP_HTML, { status: 200 })
    if (path === '/biz/action-comment-bug-1.html') return new Response(COMMENT_HTML, { status: 200 })
    if (path === '/biz/bug-assignTo-1.html' && method === 'POST') return json({ result: 'success' })
    return new Response('unhandled ' + path, { status: 500 })
  }
  const engine = createEngine({ resolveConfig: async () => ({ ...config }), fetchImpl })
  const loginPosts = () => calls.filter((call) => call.method === 'POST' && call.path === '/biz/user-login.html')
  return { engine, config, calls, loginPosts }
}

test('engine reuses a logged-in session, re-logins after account changes, and reset clears caches', async () => {
  const h = makeHarness()
  const first = await h.engine.list({ kind: 'bug', filter: 'assignedTo', pageSize: 1 })
  assert.equal(first.total, 1)
  assert.equal(first.items[0].id, '1')
  assert.equal(first.items[0].productName, '产品A')
  assert.equal(h.loginPosts().length, 1)
  await h.engine.list({ kind: 'bug', filter: 'assignedTo', pageSize: 1 })
  assert.equal(h.loginPosts().length, 1, 'cached session is reused')
  h.config.account = 'lisi'
  await h.engine.list({ kind: 'bug', filter: 'assignedTo', pageSize: 1 })
  assert.equal(h.loginPosts().length, 2, 'account change creates a new session')
  assert.equal(new URLSearchParams(h.loginPosts().at(-1).body).get('account'), 'lisi')
  h.engine.reset()
  await h.engine.list({ kind: 'bug', filter: 'assignedTo', pageSize: 1 })
  assert.equal(h.loginPosts().length, 3, 'reset clears the session cache')
  const testResult = await h.engine.test()
  assert.equal(testResult.ok, true)
  assert.equal(testResult.account, 'lisi')
  assert.equal(testResult.sampleTotal, 1)
  assert.equal(testResult.site.webRoot, '/biz')
  assert.equal(h.loginPosts().length, 4, 'connection test forces one fresh login')
})

test('engine logs in again once and retries when a list request redirects to the login page', async () => {
  const h = makeHarness({ firstListExpired: true })
  const result = await h.engine.list({ kind: 'bug', filter: 'assignedTo', pageSize: 1 })
  assert.equal(result.total, 1)
  assert.equal(h.calls.filter((call) => call.path.startsWith('/biz/my-work-bug-assignedTo-')).length, 2)
  assert.equal(h.loginPosts().length, 2)
})

test('engine list capabilities, detail normalization and assign action work through one session', async () => {
  const h = makeHarness()
  const listed = await h.engine.list({ kind: 'bug', filter: 'assignedTo', pageSize: 1, withCapabilities: true })
  assert.deepEqual(listed.items[0].capabilities, { actions: ['assignTo', 'edit'], comment: true })
  const detail = await h.engine.detail('bug', '1')
  assert.equal(detail.item.title, '登录失败')
  assert.equal(detail.description, '复现步骤')
  assert.deepEqual(detail.history.map((entry) => entry.action), ['commented', 'opened'])
  assert.equal(detail.history[0].comment, '已复现')
  assert.deepEqual(detail.history[0].files, [{ id: '9', name: '现场截图.png', extension: 'png', size: 2048, url: 'https://engine.test/biz/file-download-9.html' }])
  assert.deepEqual(detail.history[1].files, [])
  assert.deepEqual(detail.capabilities, { actions: ['assignTo', 'edit'], comment: true })
  const assigned = await h.engine.act({ action: 'assign', kind: 'bug', id: '1', assignedTo: 'lisi', comment: '转派给李四' })
  assert.equal(assigned.ok, true)
  assert.equal(assigned.action, 'assign')
  assert.equal(assigned.assignedTo, 'lisi')
  const post = h.calls.find((call) => call.method === 'POST' && call.path === '/biz/bug-assignTo-1.html')
  const body = new URLSearchParams(post.body)
  assert.equal(body.get('assignedTo'), 'lisi')
  assert.equal(body.get('comment'), '转派给李四')
  assert.match(body.get('uid'), /^[0-9a-f]{13}$/)
  assert.equal(h.loginPosts().length, 1)
})

test('common configuration errors and unknown action return typed errors without crashing', async () => {
  const missingUrl = createEngine({ resolveConfig: async () => ({ baseUrl: '', account: '', password: '' }), fetchImpl: async () => { throw new Error('should not fetch') } })
  await assert.rejects(() => missingUrl.list(), (error) => error.code === 'zentao/missing-url')
  const missingCreds = createEngine({ resolveConfig: async () => ({ baseUrl: ORIGIN, account: '', password: '' }), fetchImpl: async () => { throw new Error('should not fetch') } })
  await assert.rejects(() => missingCreds.list(), (error) => /请先配置禅道账号和密码/.test(error.message))
  await assert.rejects(() => performAction(null, { action: 'does-not-exist' }), (error) => error.code === 'zentao/bad-request')
})

test('resolveSite reports missing URL / HTTP failures and bad login returns auth-failed', async () => {
  await assert.rejects(() => resolveSite('', { fetchImpl: async () => new Response('', { status: 200 }) }), (error) => error.code === 'zentao/missing-url')
  await assert.rejects(() => resolveSite(ORIGIN, { fetchImpl: async () => new Response('', { status: 503 }) }), (error) => error.code === 'zentao/http-error' && error.details.status === 503)
  await assert.rejects(() => resolveSite(ORIGIN, { fetchImpl: async () => new Response('', { status: 502 }) }), (error) => error.code === 'zentao/http-error' && /暂时不可用/.test(error.message) && /HTTP 502/.test(error.message))
  await assert.rejects(() => resolveSite(ORIGIN, { fetchImpl: async () => new Response('', { status: 404 }) }), (error) => error.code === 'zentao/http-error' && /\/zentao|地址/.test(error.message))
  const site = makeSite(ORIGIN, '/biz')
  const session = new WebSession(site, { fetchImpl: async (url, init = {}) => {
    const path = new URL(String(url)).pathname
    if (path === '/biz/user-login.html' && init.method === 'POST') return json({ result: 'fail', message: '密码错误' })
    if (path === '/biz/user-refreshRandom.html') return new Response('1234', { status: 200 })
    return new Response('<form>login</form>', { status: 200 })
  } })
  await assert.rejects(() => session.login('zhangsan', 'wrong'), (error) => error.code === 'zentao/auth-failed' && /密码错误/.test(error.message))
})

test('renderList/renderDetail/renderAction and Agent-tool summaries cover common success and empty/truncated cases', () => {
  const list = { kind: 'bug', filter: 'assignedTo', query: '登录', page: 2, pageTotal: 3, total: 42, search: { truncated: true, scanned: 500, totalInScope: 1200 }, items: [{ id: '1', status: 'active', title: '登录失败', assignedTo: 'zhangsan', lastEditedDate: '2026-01-02 10:00:00' }] }
  const text = renderList(list)
  assert.match(text, /禅道Bug · 搜索“登录” · 共 42 条（第 2\/3 页）/)
  assert.match(text, /已扫描 500 \/ 范围共 1200 条，结果可能不全/)
  assert.match(text, /#1 \[active\] 登录失败 — 负责人 zhangsan/)
  assert.match(renderList({ kind: 'task', filter: 'assignedTo', total: 0, page: 1, pageTotal: 0, items: [] }), /没有匹配的条目/)
  assert.match(summarizeList(list), /搜索“登录”/)
  assert.match(summarizeList({ ...list, search: { truncated: true, scanned: 2, totalInScope: 4 } }), /结果可能不全/)

  const history = Array.from({ length: 12 }, (_, index) => ({ date: '2026-01-' + String(index + 1).padStart(2, '0'), actor: 'a', action: 'commented', comment: 'line1\\nline2' }))
  const detail = { item: { kind: 'story', id: '7', title: '需求标题', status: 'active', assignedTo: 'zhangsan', openedBy: 'lisi', lastEditedDate: '2026-01-02 10:00:00' }, description: '这是描述', history }
  assert.match(renderDetail(detail), /需求 #7 · 需求标题/)
  assert.match(renderDetail(detail), /这是描述/)
  assert.equal((renderDetail(detail).match(/^\[/gm) || []).length, 10)
  assert.match(summarizeDetail(detail), /这是描述/)
  assert.equal((summarizeDetail(detail).match(/^\[/gm) || []).length, 10)
  assert.match(renderAction({ kind: 'bug', id: '1', action: 'assign', message: '成功' }), /已成功 · Bug #1 · assign/)
  assert.match(summarizeAction({ kind: 'bug', id: '1', action: 'assign', message: '成功' }), /已提交：成功 · bug #1 · assign/)
  assert.deepEqual(JSON.parse(renderJson({ ok: true, n: 1 })), { ok: true, n: 1 })
})
