import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { md5Hex, webRootFromHtml, normalizeBaseInput, CookieJar, isLoginRedirect } from '../lib/web.mjs'
import { decodeData, normalizeItem, stripHtml, normalizeUsers } from '../lib/work.mjs'
import { validateActArgs, TOOL_DEFS } from '../lib/tool-defs.mjs'

test('md5Hex matches the ZenTao login formula inputs', () => {
  assert.equal(md5Hex('hello'), '5d41402abc4b2a76b9719d911017c592')
  assert.equal(md5Hex(md5Hex('secret') + '1234567890'), md5Hex(md5Hex('secret') + '1234567890'))
})

test('webRootFromHtml decodes escaped slashes and trailing slash', () => {
  assert.equal(webRootFromHtml('var x = {"webRoot":"\\/biz\\/"}'), '/biz')
  assert.equal(webRootFromHtml('"webRoot":"/"'), '')
  assert.equal(webRootFromHtml('nothing here'), '')
})

test('normalizeBaseInput accepts origin, sub path and deep links', () => {
  assert.equal(normalizeBaseInput('192.0.2.10'), 'http://192.0.2.10')
  assert.equal(normalizeBaseInput('http://192.0.2.10/biz'), 'http://192.0.2.10/biz')
  assert.equal(normalizeBaseInput('http://192.0.2.10/biz/my.html?x=1#a'), 'http://192.0.2.10/biz')
  assert.equal(normalizeBaseInput('https://example.com/index.php'), 'https://example.com')
})

test('CookieJar absorbs and serializes set-cookie headers', () => {
  const jar = new CookieJar()
  const response = new Response('ok', { headers: { 'set-cookie': 'zentaosid=abc; Path=/; HttpOnly' } })
  jar.absorb(response)
  assert.equal(jar.header(), 'zentaosid=abc')
  jar.absorb(new Response('ok', { headers: { 'set-cookie': 'zentaosid=; Max-Age=0' } }))
  assert.equal(jar.has('zentaosid'), false)
})

test('isLoginRedirect only treats user-login redirects as session expiry', () => {
  const mk = (location) => new Response(null, { status: 302, headers: location ? { location } : {} })
  assert.equal(isLoginRedirect(mk('/biz/user-login-L2Jpei8=.html')), true)
  assert.equal(isLoginRedirect(mk('/biz/bug-view-1.html')), false)
})

test('decodeData unwraps the JSON string ZenTao sends', () => {
  const data = decodeData({ status: 'success', data: JSON.stringify({ bugs: { 1: { id: 1, title: 'x' } } }) })
  assert.equal(data.bugs['1'].title, 'x')
  assert.throws(() => decodeData({ status: 'fail', message: 'no' }), /禅道返回失败|no/)
})

test('normalizeItem keeps the fields the UI reads', () => {
  const item = normalizeItem('bug', { id: 5, title: 'T', status: 'active', severity: 3, pri: 2, assignedTo: 'zhangsan', productName: 'P' }, { baseUrl: 'http://x/biz' })
  assert.equal(item.id, '5')
  assert.equal(item.kind, 'bug')
  assert.equal(item.severity, 3)
  assert.equal(item.url, 'http://x/biz/bug-view-5.html')
  assert.equal(item.closedDate, '')
  assert.equal(item.finishedDate, '')
  const done = normalizeItem('task', { id: 6, closedDate: '2026-12-01 10:00:00', finishedDate: '2026-12-02 11:00:00' }, { baseUrl: 'http://x/biz' })
  assert.equal(done.closedDate, '2026-12-01 10:00:00')
  assert.equal(done.finishedDate, '2026-12-02 11:00:00')
})

test('form selects render the parser-provided label, never only the numeric value', () => {
  const source = readFileSync(new URL('../client/client.js', import.meta.url), 'utf8')
  assert.match(source, /choice\.label \?\? choice\.text/)
  assert.doesNotMatch(source, /choice\.text \|\| String\(choice\.value\)/)
  assert.match(source, /choiceText\(choice\)\)\)/)
})

test('client remembers the last view, uses readable kind labels, and shows completion time', () => {
  const source = readFileSync(new URL('../client/client.js', import.meta.url), 'utf8')
  assert.match(source, /VIEW_STORAGE_KEY = 'dsh-zentao-web:view:v1'/)
  assert.match(source, /function readViewSnapshot\(\)/)
  assert.match(source, /function writeViewSnapshot\(snapshot\)/)
  assert.match(source, /window\.localStorage/)
  assert.match(source, /typeCodeBug: '缺陷', typeCodeStory: '需求', typeCodeTask: '任务'/)
  assert.match(source, /const completionDate = item\.closedDate \|\| item\.finishedDate \|\| item\.resolvedDate/)
  assert.match(source, /completedAt: '完成于'/)
  assert.match(source, /dCompleted: '完成时间'/)
})

test('client keeps list and detail in a wide split pane with a narrow back fallback', () => {
  const source = readFileSync(new URL('../client/client.js', import.meta.url), 'utf8')
  assert.match(source, /className: 'ztw-workspace' \+ \(detailNode \? ' ztw-has-detail' : ''\)/)
  assert.match(source, /className: 'ztw-detailpane'/)
  assert.match(source, /className: 'ztw-detailback'/)
  assert.match(source, /className: 'ztw-detailclose'/)
  assert.match(source, /ztw-item-active/)
  assert.match(source, /@container ztw-panel \(min-width: 1000px\)/)
  assert.match(source, /@container ztw-panel \(max-width: 999px\)/)
  assert.match(source, /\.ztw-workspace\.ztw-has-detail \.ztw-master \{ display: none; \}/)
  assert.match(source, /detailRequestRef/)
  assert.doesNotMatch(source, /hasDetail/)
})

test('client uses a Swiss-minimal app shell across every layout', () => {
  const source = readFileSync(new URL('../client/client.js', import.meta.url), 'utf8')
  assert.match(source, /className: 'ztw-body'/)
  assert.match(source, /\.ztw-shell \{ width: 100%; max-width: 1680px; margin: 0 auto; padding: 0 clamp\(12px, 1\.5vw, 16px\) 36px;/)
  assert.match(source, /\.ztw-body \{ display: grid; grid-template-columns: 108px minmax\(0, 1fr\); gap: 10px; align-items: start; padding-top: 14px;/)
  assert.match(source, /\.ztw-side \.ztw-tabs \{[^}]*width: 100%; align-self: stretch;/)
  assert.match(source, /className: 'ztw-side'/)
  assert.match(source, /title: t\(meta\.label\), 'aria-label': t\(meta\.label\)/)
  assert.match(source, /@container ztw-panel \(max-width: 1199px\)/)
  assert.match(source, /@container ztw-panel \(max-width: 820px\)/)
  assert.match(source, /@container ztw-master \(max-width: 620px\)/)
  assert.match(source, /ztw-accountpop/)
  assert.match(source, /--ztw-text-3: var\(--dsw-alias-label-tertiary, #6b7280\)/)
  assert.doesNotMatch(source, /radial-gradient/)
  assert.doesNotMatch(source, /\.ztw-mark \{[^}]*linear-gradient/)
  assert.doesNotMatch(source, /\.ztw-herocard \{[^}]*linear-gradient/)
})

test('stripHtml turns block tags and breaks into newlines', () => {
  assert.equal(stripHtml('<p>a</p><p>b<br>c</p>'), 'a\nb\nc')
  assert.equal(stripHtml('a &amp; b &lt;c&gt;'), 'a & b <c>')
})

test('normalizeUsers accepts both array and account-keyed maps', () => {
  assert.deepEqual(normalizeUsers({ zhangsan: '张三' })[0], { account: 'zhangsan', name: '张三' })
  assert.deepEqual(normalizeUsers([{ account: 'a', name: 'A' }])[0], { account: 'a', name: 'A' })
})

test('validateActArgs requires user_confirmed and a known action', () => {
  assert.throws(() => validateActArgs({ action: 'comment', id: 1, kind: 'bug' }), /user_confirmed|确认/)
  assert.doesNotThrow(() => validateActArgs({ action: 'comment', id: 1, kind: 'bug', user_confirmed: true }))
  assert.throws(() => validateActArgs({ action: 'nope', id: 1, user_confirmed: true }), /未知操作/)
  assert.throws(() => validateActArgs({ action: 'comment', id: 1, user_confirmed: true }), /kind/)
})

test('tool definitions expose the three shared tools', () => {
  assert.deepEqual(TOOL_DEFS.map((d) => d.name), ['zentao_web_list', 'zentao_web_get', 'zentao_web_act'])
  assert.deepEqual(TOOL_DEFS[2].inputSchema.required, ['action', 'user_confirmed'])
})
