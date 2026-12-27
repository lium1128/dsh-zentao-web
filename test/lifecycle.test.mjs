import test from 'node:test'
import assert from 'node:assert/strict'
import { loadForm, saveRecord } from '../lib/forms.mjs'
import { loadWorkspace } from '../lib/workspace.mjs'

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const pickerAttrs = (type, cfg) => 'zui-create zui-create-' + type + '="' + esc(JSON.stringify(cfg)) + '"'

const PROJECT_PICKER = pickerAttrs('picker', { name: 'module', required: true, multiple: false, defaultValue: '0', items: [{ value: '0', text: '/' }, { value: '5', text: '登录' }] })
const COLOR_PICKER = pickerAttrs('colorPicker', { name: 'color', required: true, multiple: false, defaultValue: '' })

const FORM_HTML = [
  '<!doctype html><html><body>',
  '<form id="bug-form" action="/biz/bug-create-11.html" method="post">',
  '<input type="hidden" name="fromBug" value="7">',
  '<input type="hidden" name="id" value="0">',
  '<input type="hidden" name="uid" value="secret-uid">',
  '<input type="hidden" name="fileList" value="[]">',
  '<div data-name="title"><label><span class="text">Bug标题</span></label><input id="title" name="title" type="text" required></div>',
  '<div data-name="product"><label><span class="text">所属产品</span></label><select id="product" name="product" required><option value="11" selected>资产安全</option><option value="12">另一个产品</option></select></div>',
  '<div data-name="openedBuild"><label><span class="text">影响版本</span></label><select id="openedBuild" name="openedBuild[]" multiple required><option value="trunk" selected>主干</option><option value="v1">v1.0</option></select></div>',
  '<div data-name="notify"><label><input type="checkbox" name="notify" value="1" checked>通知</label></div>',
  '<div data-name="steps"><label><span class="text">重现步骤</span></label><textarea name="steps" required>步骤 &amp; &lt;x&gt;</textarea></div>',
  '<div data-name="module"><label><span class="text">模块</span></label><div ' + PROJECT_PICKER + '></div></div>',
  '<div data-name="color"><label><span class="text">颜色标记</span></label><div ' + COLOR_PICKER + '></div></div>',
  '<input class="form-control hidden" type="text" name="hiddenByClass" value="x">',
  '<input type="text" name="disabledField" disabled>',
  '<input type="file" name="files[]" multiple>',
  '<input type="reset" value="reset"><button type="submit">提交</button>',
  '</form>',
  '</body></html>',
].join('\n')

function offline(html, options = {}) {
  const calls = []
  const { status = 200, location = '' } = options
  return {
    calls, site: { origin: 'https://zentao.test' },
    url: (path) => 'https://zentao.test/biz' + path,
    async raw(path, opts = {}) {
      calls.push({ path, opts })
      if (location) return new Response(null, { status, headers: { location } })
      return new Response(html, { status })
    },
  }
}

test('loadForm maps the real create-form controls to a shareable schema', async () => {
  const session = offline(FORM_HTML)
  const loaded = await loadForm(session, { kind: 'bug', productId: '11' })
  assert.equal(session.calls[0].path, '/bug-create-11.html')
  assert.equal(session.calls[0].opts.headers['x-requested-with'], '')
  assert.equal(loaded.action, '/biz/bug-create-11.html')
  assert.equal(loaded.schema.kind, 'bug')
  assert.equal(loaded.schema.mode, 'create')
  assert.equal(loaded.schema.label, '创建缺陷')
  assert.equal(loaded.schema.uploadName, 'files[]')
  assert.equal(loaded.schema.limits.maxFiles, 8)
  assert.deepEqual(loaded.hidden, [['fromBug', '7'], ['id', '0']])
  const fields = Object.fromEntries(loaded.schema.fields.map((field) => [field.name, field]))
  assert.deepEqual(Object.keys(fields).sort(), ['color', 'module', 'notify', 'openedBuild[]', 'product', 'steps', 'title'])
  assert.equal(fields.title.label, 'Bug标题')
  assert.equal(fields.title.required, true)
  assert.equal(fields.product.value, '11')
  assert.deepEqual(fields.product.choices, [{ value: '11', label: '资产安全' }, { value: '12', label: '另一个产品' }])
  assert.deepEqual(fields['openedBuild[]'].value, ['trunk'])
  assert.equal(fields['openedBuild[]'].type, 'multi')
  assert.equal(fields.steps.value, '步骤 & <x>')
  assert.deepEqual(fields.notify, { name: 'notify', type: 'boolean', required: false, value: true, checkedValue: '1', control: 'input:checkbox', label: '通知' })
  assert.equal(fields.module.value, '0')
  assert.equal(fields.module.choices.length, 2)
  assert.deepEqual(fields.module.choices.map((choice) => choice.label), ['/', '登录'])
  assert.deepEqual(fields.color.choices, [])
})

test('loadForm validates ids, selects the right create route, and maps deny/login redirects', async () => {
  const routes = [
    ['bug', { productId: '11' }, '/bug-create-11.html'],
    ['story', { productId: '11' }, '/story-create-11.html'],
    ['task', { executionId: '21' }, '/task-create-21.html'],
    ['feedback', { productId: '11' }, '/feedback-create-moduleID=0,productID=11.html'],
    ['feedback', {}, '/feedback-create-moduleID=0,productID=all.html'],
    ['product', {}, '/product-create.html'],
    ['project', {}, '/project-create.html'],
  ]
  for (const [kind, args, path] of routes) {
    const session = offline(FORM_HTML)
    await loadForm(session, { kind, ...args })
    assert.equal(session.calls[0].path, path)
  }
  const unsafe = offline(FORM_HTML)
  await loadForm(unsafe, { kind: 'bug', productId: '../../x' })
  assert.equal(unsafe.calls[0].path, '/bug-create-0.html')
  const invalid = offline(FORM_HTML)
  await assert.rejects(() => loadForm(invalid, { kind: 'wiki' }), (error) => error.code === 'zentao/bad-request')
  await assert.rejects(() => loadForm(invalid, { kind: 'bug', id: '9 OR 1=1' }), (error) => error.code === 'zentao/bad-request')
  assert.equal(invalid.calls.length, 0)
  await assert.rejects(() => loadForm(offline('', { status: 302, location: '/biz/user-deny.html' }), { kind: 'project' }), (error) => error.code === 'zentao/forbidden' && /无权创建项目/.test(error.message))
  await assert.rejects(() => loadForm(offline('', { status: 302, location: '/biz/user-login-L2Jp.html' }), { kind: 'bug' }), (error) => error.code === 'zentao/session-expired')
  await assert.rejects(() => loadForm(offline('<div>user-deny</div>'), { kind: 'story' }), (error) => error.code === 'zentao/forbidden')
  await assert.rejects(() => loadForm(offline('<p>no form here</p>'), { kind: 'story' }), (error) => error.code === 'zentao/unexpected-response')
})

test('saveRecord posts only schema fields, preserves hidden values and reads the created id', async () => {
  const session = offline(FORM_HTML)
  session.raw = async (path, opts = {}) => {
    session.calls.push({ path, opts })
    if (opts.method === 'POST') return new Response(JSON.stringify({ result: 'success', message: '保存成功', load: '/biz/bug-view-9001.html' }), { status: 200 })
    return new Response(FORM_HTML, { status: 200 })
  }
  const result = await saveRecord(session, {
    kind: 'bug', productId: '11',
    values: { title: '登录崩溃', product: '11', 'openedBuild[]': ['v1'], module: '5', color: 'red', notify: false, unknownField: 'ignored' },
  })
  assert.equal(session.calls.length, 2)
  assert.equal(session.calls[1].path, 'https://zentao.test/biz/bug-create-11.html')
  assert.equal(session.calls[1].opts.method, 'POST')
  assert.equal(session.calls[1].opts.referer, 'https://zentao.test/biz/bug-create-11.html')
  assert.equal(session.calls[1].opts.headers.origin, 'https://zentao.test')
  const body = session.calls[1].opts.form
  assert.ok(body instanceof URLSearchParams)
  assert.equal(body.get('fromBug'), '7')
  assert.equal(body.has('id'), false)
  assert.equal(body.has('uid'), false)
  assert.equal(body.has('fileList'), false)
  assert.equal(body.get('title'), '登录崩溃')
  assert.equal(body.get('module'), '5')
  assert.deepEqual(body.getAll('openedBuild[]'), ['v1'])
  assert.equal(body.has('notify'), false)
  assert.equal(body.get('steps'), '步骤 & <x>')
  assert.equal(body.has('unknownField'), false)
  assert.equal(result.ok, true)
  assert.equal(result.kind, 'bug')
  assert.equal(result.mode, 'create')
  assert.equal(result.id, 9001)
  assert.equal(result.attached, 0)
})

test('saveRecord sends real multipart files with sanitized names and labels and keeps a JSON id', async () => {
  const session = offline(FORM_HTML)
  session.raw = async (path, opts = {}) => {
    session.calls.push({ path, opts })
    if (opts.method === 'POST') return new Response(JSON.stringify({ result: 'success', message: '成功', id: 9002 }), { status: 200 })
    return new Response(FORM_HTML, { status: 200 })
  }
  const data = Buffer.from('PNGDATA').toString('base64')
  const result = await saveRecord(session, {
    kind: 'bug', productId: '11', values: { title: '带附件' },
    files: [{ name: '屏幕?截图.png', type: 'image/png', size: 7, data }],
  })
  const body = session.calls[1].opts.form
  assert.ok(body instanceof FormData)
  const attached = body.get('files[]')
  assert.equal(attached.name, '屏幕_截图.png')
  assert.equal(attached.type, 'image/png')
  assert.equal(await attached.text(), 'PNGDATA')
  assert.deepEqual(body.getAll('labels[]'), ['屏幕_截图.png'])
  assert.equal(body.get('title'), '带附件')
  assert.equal(result.id, 9002)
  assert.equal(result.attached, 1)
})

test('saveRecord rejects invalid upload sizes before posting', async () => {
  const session = offline(FORM_HTML)
  await assert.rejects(() => saveRecord(session, {
    kind: 'bug', productId: '11', values: { title: '大文件' },
    files: [{ name: 'big.bin', size: 20 * 1024 * 1024 + 1, data: '' }],
  }), (error) => error.code === 'zentao/bad-request' && /20MB/.test(error.message))
  assert.equal(session.calls.length, 1)
  const before = session.calls.length
  await assert.rejects(() => saveRecord(session, { kind: 'wiki' }), (error) => error.code === 'zentao/bad-request')
  assert.equal(session.calls.length, before)
})

function dtablePage(config) {
  return '<div zui-create-dtable="' + esc(JSON.stringify(config)) + '"></div>'
}

test('loadWorkspace reads dtable configs, row summaries, and permission probes', async () => {
  const productCfg = { data: [{ id: 11, name: '资产安全', status: 'normal', type: 'normal', activeStories: 12, unresolvedBugs: 45, totalBugs: 50, desc: '统一安全工作台' }], footPager: { recTotal: 18 } }
  const projectCfg = { data: [{ id: 1168, name: '安全数据中枢', status: 'doing', model: 'scrum', begin: '2026-01-01', end: '2026-06-30', progress: 40, teamCount: 5, PM: '张三', PO: '李四', desc: '项目描述' }], footPager: { recTotal: 18 } }
  const calls = []
  const session = {
    site: { origin: 'https://zentao.test' },
    url: (path) => 'https://zentao.test/biz' + path,
    async raw(path) {
      calls.push(path)
      if (path === '/product-all.html') return new Response(dtablePage(productCfg), { status: 200 })
      if (path === '/project-browse.html') return new Response(dtablePage(projectCfg), { status: 200 })
      if (path === '/product-create.html') return new Response('<form action="/product-create.html"></form>', { status: 200 })
      if (path === '/project-create.html') return new Response(null, { status: 302, headers: { location: '/biz/user-deny.html' } })
      if (path === '/story-create-0.html') return new Response('<p>no form</p>', { status: 200 })
      if (path === '/task-create-0.html') return new Response('', { status: 500 })
      return new Response('', { status: 404 })
    },
  }
  const data = await loadWorkspace(session)
  assert.deepEqual(calls.slice(0, 2), ['/product-all.html', '/project-browse.html'])
  assert.equal(data.products.total, 18)
  assert.equal(data.products.items.length, 1)
  assert.equal(data.products.items[0].name, '资产安全')
  assert.equal(data.products.items[0].unresolvedBugs, 45)
  assert.equal(data.products.items[0].url, 'https://zentao.test/biz/product-view-11.html')
  assert.equal(data.projects.total, 18)
  assert.equal(data.projects.items[0].name, '安全数据中枢')
  assert.equal(data.projects.items[0].teamCount, 5)
  assert.equal(data.projects.items[0].url, 'https://zentao.test/biz/project-index-1168.html')
  assert.deepEqual(data.permissions, { productCreate: true, projectCreate: false, storyCreate: false, taskCreate: null, bugCreate: null, feedbackCreate: null })
  assert.deepEqual(data.warnings, [])
  const again = await loadWorkspace(session)
  assert.deepEqual(again.permissions, data.permissions)
  assert.equal(calls.length, 10)
})

test('loadWorkspace reports a useful error when the dtable markup is missing', async () => {
  const session = {
    site: { origin: 'https://zentao.test' }, url: (path) => 'https://zentao.test/biz' + path,
    async raw() { return new Response('<p>changed markup</p>', { status: 200 }) },
  }
  await assert.rejects(() => loadWorkspace(session), (error) => error.code === 'zentao/unexpected-response')
})
