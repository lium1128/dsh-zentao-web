import test from 'node:test'
import assert from 'node:assert/strict'
import { WebSession, md5Hex, verifyRandFromHtml, ZentaoWebError } from '../lib/web.mjs'
import { listMyWork } from '../lib/work.mjs'
import { parseLegacyToolbar, loadItemCapabilities } from '../lib/capabilities.mjs'
import { loadWorkspace } from '../lib/workspace.mjs'
import { loadForm } from '../lib/forms.mjs'

const SITE = { origin: 'https://legacy.test', webRoot: '/zentao', baseUrl: 'https://legacy.test/zentao' }

test('verifyRandFromHtml reads the hidden 11.x input and ignores non-numeric values', () => {
  assert.equal(verifyRandFromHtml("<input type='hidden' name='verifyRand' id='verifyRand' value='1000151121' />"), '1000151121')
  assert.equal(verifyRandFromHtml('<input value="12345" name="verifyRand">'), '12345')
  assert.equal(verifyRandFromHtml("<input name='other' value='123'>"), '')
  assert.equal(verifyRandFromHtml("<input name='verifyRand' value='abc'>"), '')
})

test('WebSession falls back to the 11.x hidden verifyRand and HTML login success', async () => {
  const calls = []
  const fetchImpl = async (url, opts = {}) => {
    const method = opts.method || 'GET'
    calls.push({ url, method, body: String(opts.body || '') })
    if (url.endsWith('/user-login.html') && method === 'GET') {
      return new Response("<input type='hidden' name='verifyRand' value='1000151121'/>", { status: 200 })
    }
    if (url.endsWith('/user-refreshRandom.html')) {
      return new Response("<script>self.location='/zentao/user-login-L3plbnRhby91c2VyLWxvZ2luLmh0bWw=.html';</script>", { status: 200 })
    }
    if (url.endsWith('/user-login.html') && method === 'POST') {
      const headers = new Headers()
      headers.append('set-cookie', 'za=one; Path=/')
      headers.append('set-cookie', 'zp=two; Path=/')
      return new Response("<script>parent.location='/zentao/index.html'; </script>", { status: 200, headers })
    }
    throw new Error('unexpected request: ' + url)
  }
  const session = new WebSession(SITE, { fetchImpl })
  const result = await session.login('lium', 'pw')
  assert.equal(result.keepLogin, true)
  assert.equal(session.protocol, 'legacy')
  assert.equal(session.loggedIn, true)
  const post = calls.find((call) => call.method === 'POST')
  const form = new URLSearchParams(post.body)
  assert.equal(form.get('verifyRand'), '1000151121')
  assert.equal(form.get('password'), md5Hex(md5Hex('pw') + '1000151121'))
})

test('WebSession keeps the 13.x numeric refresh and JSON login path', async () => {
  const fetchImpl = async (url, opts = {}) => {
    if (url.endsWith('/user-login.html') && !opts.body) return new Response('<form></form>', { status: 200 })
    if (url.endsWith('/user-refreshRandom.html')) return new Response('1234567890', { status: 200 })
    if (url.endsWith('/user-login.html') && opts.body) {
      return new Response(JSON.stringify({ result: 'success' }), { status: 200, headers: { 'content-type': 'application/json' } })
    }
    throw new Error('unexpected request: ' + url)
  }
  const session = new WebSession(SITE, { fetchImpl })
  await session.login('lium', 'pw')
  assert.equal(session.protocol, 'modern')
  assert.equal(session.loggedIn, true)
})

test('getJson turns a 11.x user-deny redirect body into a forbidden error', async () => {
  const body = "<script>self.location='/zentao/user-deny-my-work.json';</script>"
  const session = new WebSession(SITE, { fetchImpl: async () => new Response(body, { status: 200 }) })
  await assert.rejects(() => session.getJson('/my-work-bug-assignedTo-0-id_desc-0-20-1.json'), (error) => error.code === 'zentao/forbidden')
})

test('listMyWork uses the 11.x my route and maps productTitle', async () => {
  const calls = []
  const session = {
    protocol: 'legacy', site: { baseUrl: SITE.baseUrl },
    async getJson(path) {
      calls.push(path)
      return { status: 'success', data: JSON.stringify({
        stories: { 7: { id: 7, title: '旧版需求', status: 'draft', product: 20, productTitle: '安妮花APP' } },
        pager: { pageID: 1, pageTotal: 1, recTotal: 1 }, users: {},
      }) }
    },
  }
  const list = await listMyWork(session, { kind: 'story', filter: 'reviewBy', page: 1, pageSize: 20 })
  assert.deepEqual(calls, ['/my-story-reviewBy-lastEditedDate_desc-0-20-1.json'])
  assert.equal(list.total, 1)
  assert.equal(list.items[0].productName, '安妮花APP')
  assert.equal(list.page, 1)
})

test('listMyWork falls back to the legacy route when a modern route is denied', async () => {
  const calls = []
  const session = {
    site: { baseUrl: SITE.baseUrl },
    async getJson(path) {
      calls.push(path)
      if (path.startsWith('/my-work-')) throw new ZentaoWebError('zentao/forbidden', 'denied')
      return { status: 'success', data: JSON.stringify({
        bugs: { 1: { id: 1, title: '还是能列出' } }, pager: { recTotal: 1, pageID: 1, pageTotal: 1 }, users: {},
      }) }
    },
  }
  const list = await listMyWork(session, { kind: 'bug', filter: 'assignedTo' })
  assert.equal(calls.length, 2)
  assert.match(calls[0], /^\/my-work-/)
  assert.equal(calls[1], '/my-bug-assignedTo-lastEditedDate_desc-0-20-1.json')
  assert.equal(list.total, 1)
  assert.equal(list.items[0].id, '1')
})

const LEGACY_DETAIL = [
  '<div class="main-actions" id="mainActions"><div class="btn-toolbar">',
  '<a href="/zentao/product-browse-1-0-88.html" id="back" class="btn" title="返回"><i class="icon-goback"></i> 返回</a>',
  '<div class="divider"></div>',
  '<a href="/zentao/story-change-6.html" class="btn btn-link" title="变更"><i class="icon-common-change"></i> 变更</a>',
  '<a href="/zentao/index.php?m=story&amp;f=review&amp;storyID=6" class="btn btn-link" title="评审">评审</a>',
  '<a href="/zentao/story-edit-6.html" class="btn btn-link" title="编辑">编辑</a>',
  '<a href="/zentao/story-close-6.html" class="btn btn-link disabled" title="关闭">关闭</a>',
  '</div><div id="after">after</div></div>',
  '<div id="outside"><a href="/zentao/story-delete-6.html">不应命中</a></div>',
].join('\n')

test('parseLegacyToolbar reads 11.x main-actions anchors and skips back or disabled links', () => {
  const actions = parseLegacyToolbar(LEGACY_DETAIL)
  assert.deepEqual(actions.map((item) => item.name), ['change', 'review', 'edit'])
  const backOnly = parseLegacyToolbar("<div class='main-actions'><a href='/zentao/story-view-6.html' id='back' class='btn'>返回</a></div>")
  assert.deepEqual(backOnly, [])
})

test('loadItemCapabilities merges the 11.x main-actions parser with the comment probe', async () => {
  const bugDetail = "<div class='main-actions'><div class='btn-toolbar'><a href='/zentao/bug-assignTo-11.html' class='btn' title='指派'>指派</a><a href='/zentao/bug-resolve-11.html' class='btn' title='解决'>解决</a></div></div>"
  const session = {
    async raw(path) {
      if (path === '/bug-view-11.html') return new Response(bugDetail, { status: 200 })
      if (path === '/action-comment-bug-11.html') return new Response('<form action="/zentao/action-comment-bug-11.html"></form>', { status: 200 })
      return new Response('', { status: 404 })
    },
  }
  const caps = await loadItemCapabilities(session, 'bug', '11')
  assert.deepEqual(caps, { actions: ['assignTo', 'resolve'], comment: true })
})

function legacyWorkspaceHtml() {
  const products = [
    "<table id='productList'><tbody id='productTableList'>",
    "<tr data-id='20' data-order='YTHPC'><td class='c-id'>020</td><td class=\"c-name\" title='一体化'><a href='/zentao/product-view-20.html'>一体化</a></td><td title=''></td><td class='text-center'>3</td><td>0</td><td>1</td><td>0</td><td>2</td><td>4</td><td>165</td><td>6</td><td>0</td></tr>",
    '</tbody></table>',
    "<a href='/zentao/product-all-1-0-noclosed-id_asc-17-10-1.html'>1</a>",
  ].join('\n')
  const projects = [
    "<table id='projectList'><tbody id='projectTableList'>",
    '<tr data-id=\'37\' data-order=\'185\'><td class=\'c-id\'>037</td><td class=\'text-left\' title=\'一体化运营PC端\'><span class=\'label label-danger label-badge\'>已延期</span> <a href=\'/zentao/project-view-37.html\'>一体化运营PC端</a></td><td class=\'text-left\'>YTHpc</td><td></td><td>2025-06-22</td><td class=\'c-status\' title=\'未开始\'><span class="status-project status-wait">未开始</span></td><td>0</td><td>0</td><td>0</td><td class="c-progress"><div class="progress"><div class="progress-bar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"><span class="progress-text">0%</span></div></div></td><td id=\'spark-37\' class=\'sparkline\' values=\'\'></td></tr>',
    '</tbody></table>',
    "<a href='/zentao/project-all-0-all-wait-id_asc-10-20-1.html'>1</a>",
  ].join('\n')
  return { products, projects }
}

test('loadWorkspace accepts 11.x plain product/project tables and uses /project-all.html', async () => {
  const html = legacyWorkspaceHtml()
  const calls = []
  const session = {
    protocol: 'legacy', site: SITE, url: (path) => SITE.baseUrl + path,
    async raw(path) {
      calls.push(path)
      if (path === '/product-all.html') return new Response(html.products, { status: 200 })
      if (path === '/project-all.html') return new Response(html.projects, { status: 200 })
      if (path === '/bug-create-0.html') return new Response('<form></form>', { status: 200 })
      if (path === '/feedback-create-moduleID=0,productID=all.html') return new Response('ERROR: control file not found', { status: 200 })
      if (path.endsWith('-create.html') || path.endsWith('-create-0.html')) return new Response(null, { status: 302, headers: { location: '/zentao/user-deny.html' } })
      return new Response('', { status: 404 })
    },
  }
  const data = await loadWorkspace(session)
  assert.equal(calls[0], '/product-all.html')
  assert.equal(calls[1], '/project-all.html')
  assert.equal(calls.includes('/project-browse.html'), false)
  assert.equal(data.products.total, 17)
  assert.equal(data.products.items[0].name, '一体化')
  assert.equal(data.products.items[0].activeStories, 3)
  assert.equal(data.products.items[0].draftStories, 1)
  assert.equal(data.products.items[0].totalBugs, 165)
  assert.equal(data.products.items[0].unresolvedBugs, 6)
  assert.equal(data.products.items[0].url, SITE.baseUrl + '/product-view-20.html')
  assert.equal(data.projects.total, 10)
  assert.equal(data.projects.items[0].name, '一体化运营PC端')
  assert.equal(data.projects.items[0].status, 'wait')
  assert.equal(data.projects.items[0].end, '2025-06-22')
  assert.equal(data.projects.items[0].progress, 0)
  assert.equal(data.projects.items[0].percent, '0%')
  assert.equal(data.projects.items[0].url, 'https://legacy.test/zentao/project-view-37.html')
  assert.deepEqual(data.permissions, { productCreate: false, projectCreate: false, storyCreate: false, taskCreate: false, bugCreate: true, feedbackCreate: false })
})

test('loadForm prefers the 11.x dataform over the custom-fields modal form', async () => {
  const html = [
    '<form id="formSettingForm" class="with-padding load-indicator" action="/zentao/custom-ajaxSaveCustomFields-bug-custom-createFields.html" method="post">',
    '<input type="checkbox" name="fields[]" value="project">',
    '</form>',
    '<form id="dataform" class="load-indicator main-form form-ajax" method="post">',
    '<input type="hidden" name="uid" value="u1">',
    '<input name="title" type="text" value="">',
    '<select name="product"><option value="20">一体化</option></select>',
    '<textarea name="steps"></textarea>',
    '</form>',
  ].join('\n')
  const session = {
    site: { origin: 'https://legacy.test' }, url: (path) => 'https://legacy.test/zentao' + path,
    async raw() { return new Response(html, { status: 200 }) },
  }
  const loaded = await loadForm(session, { kind: 'bug' })
  assert.equal(loaded.action, '')
  assert.equal(loaded.path, '/bug-create-0.html')
  assert.deepEqual(loaded.schema.fields.map((field) => field.name), ['title', 'product', 'steps'])
  assert.equal(loaded.schema.fields.some((field) => field.name === 'fields[]'), false)
})

test('11.x task create hydrates its module and story selectors from ZenTao AJAX endpoints', async () => {
  const calls = []
  const form = "<form method='post'><select name='project'><option value='9' selected>项目九</option></select><select name='module'><option value='0'>/</option></select><input name='name'></form>"
  const session = {
    protocol: 'legacy', site: SITE, url: (path) => SITE.baseUrl + path,
    async raw(path) {
      calls.push(path)
      if (path === '/task-create-9.html') return new Response(form, { status: 200 })
      if (path === '/tree-ajaxGetOptionMenu-9-task.html') return new Response("<select name='module'><option value='0'>/</option><option value='4'>研发/平台</option></select>", { status: 200 })
      if (path === '/story-ajaxGetProjectStories-9-0-0-0.html') return new Response("<select name='story'><option value=''>-</option><option value='12'>任务详情展示优化</option></select>", { status: 200 })
      return new Response('', { status: 404 })
    },
  }
  const loaded = await loadForm(session, { kind: 'task', executionId: '9' })
  assert.deepEqual(calls, ['/task-create-9.html', '/tree-ajaxGetOptionMenu-9-task.html', '/story-ajaxGetProjectStories-9-0-0-0.html'])
  const fields = Object.fromEntries(loaded.schema.fields.map((field) => [field.name, field]))
  assert.deepEqual(fields.module.choices, [{ value: '0', label: '/' }, { value: '4', label: '研发/平台' }])
  assert.deepEqual(fields.story.choices.map((choice) => choice.label), ['-', '任务详情展示优化'])
  assert.equal(fields.story.label, '需求')
  assert.equal(loaded.schema.fields.findIndex((field) => field.name === 'story'),
    loaded.schema.fields.findIndex((field) => field.name === 'module') + 1)
})

test('loadWorkspace follows the 11.x pager data-link-creator and reports page metadata', async () => {
  const base = legacyWorkspaceHtml()
  const pager = "<ul class='pager' data-rec-total='17' data-rec-per-page='10' data-page='1' data-link-creator='/zentao/product-all-0-0-noclosed-order_desc-17-{recPerPage}-{page}.html'></ul>"
  const productPage = base.products + '\n' + pager
  const calls = []
  const session = {
    protocol: 'legacy', site: SITE, url: (path) => SITE.baseUrl + path,
    async raw(path) {
      calls.push(String(path))
      if (path === '/product-all.html') return new Response(productPage, { status: 200 })
      if (String(path).endsWith('/zentao/product-all-0-0-noclosed-order_desc-17-10-2.html')) return new Response(productPage.replace("data-page='1'", "data-page='2'"), { status: 200 })
      if (path === '/project-all.html') return new Response(base.projects, { status: 200 })
      return new Response('', { status: 404 })
    },
  }
  const first = await loadWorkspace(session)
  assert.equal(first.products.page, 1)
  assert.equal(first.products.pageTotal, 2)
  const second = await loadWorkspace(session, { productPage: 2 })
  assert.equal(second.products.page, 2)
  assert.equal(second.products.pageTotal, 2)
  assert.equal(second.products.total, 17)
  assert.equal(second.projects.page, 1)
  assert.ok(calls.includes('https://legacy.test/zentao/product-all-0-0-noclosed-order_desc-17-10-2.html'))
  assert.equal(calls.includes('/product-all.html'), true)
})
