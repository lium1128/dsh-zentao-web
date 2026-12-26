/**
 * Portfolio read model: products/projects from ZenTao's own dtable config,
 * plus a small capability probe for the create forms those cards link to.
 */
import vm from 'node:vm'
import { ZentaoWebError } from './web.mjs'
import { decodeHtml, readTags, attrsOf } from './forms.mjs'

const HTML_HEADERS = { accept: 'text/html', 'x-requested-with': '' }
const PERM_TTL = 5 * 60 * 1000
const permissionCache = new WeakMap()

function evaluateDtable(source) {
  const src = decodeHtml(source).trim()
  if (!/^[\[{(]/.test(src)) return null
  const sandbox = Object.create(null)
  const stub = new Proxy(function () {}, { get: () => stub, apply: () => stub, construct: () => stub, has: () => true })
  const timer = setTimeout(() => {}, 0); clearTimeout(timer)
  sandbox.window = sandbox
  sandbox.self = sandbox
  sandbox.globalThis = sandbox
  sandbox.console = { log() {}, warn() {}, error() {} }
  sandbox.document = {}
  sandbox.location = { href: '' }
  sandbox.navigator = { userAgent: '' }
  sandbox.$ = stub
  sandbox.jQuery = stub
  sandbox.zui = stub
  sandbox.moment = stub
  const ctx = vm.createContext(sandbox, { codeGeneration: { strings: false, wasm: false } })
  try { return vm.runInContext('(' + (src.startsWith('(') ? src : src) + ')', ctx, { timeout: 1200 }) } catch { return null }
}

function dtableConfigs(html) {
  const out = []
  for (const tag of readTags(html)) {
    const attrs = attrsOf(tag.raw)
    const source = attrs['zui-create-dtable']
    if (!source) continue
    const cfg = evaluateDtable(source)
    if (cfg && typeof cfg === 'object') out.push(cfg)
  }
  return out
}

function pickString(value) {
  if (value == null) return ''
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (typeof value === 'object') {
    if (typeof value.text === 'string') return value.text
    if (typeof value.title === 'string') return value.title
    if (typeof value.name === 'string') return value.name
  }
  return ''
}

function pickNumber(value) {
  if (value == null || value === '') return null
  const n = Number(value); return Number.isFinite(n) ? n : null
}

function productRow(row) {
  const id = pickNumber(row?.id); if (!id) return null
  return {
    id, name: pickString(row.name), status: pickString(row.status), type: pickString(row.type),
    activeStories: pickNumber(row.activeStories), draftStories: pickNumber(row.draftStories),
    reviewingStories: pickNumber(row.reviewingStories), closedStories: pickNumber(row.closedStories),
    unresolvedBugs: pickNumber(row.unresolvedBugs), totalBugs: pickNumber(row.totalBugs),
    createdDate: pickString(row.createdDate), closedDate: pickString(row.closedDate),
    desc: pickString(row.desc).slice(0, 300),
  }
}

function projectRow(row) {
  const id = pickNumber(row?.id); if (!id) return null
  return {
    id, name: pickString(row.name), status: pickString(row.status), model: pickString(row.model),
    begin: pickString(row.begin), end: pickString(row.end),
    progress: pickNumber(row.progress), percent: pickString(row.percent),
    teamCount: pickNumber(row.teamCount), PM: pickString(row.PM), PO: pickString(row.PO),
    openedDate: pickString(row.openedDate), closedDate: pickString(row.closedDate),
    desc: pickString(row.desc).slice(0, 300),
  }
}

function readTable(html, what) {
  const cfgs = dtableConfigs(html)
  const cfg = cfgs.find((c) => Array.isArray(c.data)) || cfgs[0]
  if (!cfg) throw new ZentaoWebError('zentao/unexpected-response', '禅道 ' + what + ' 页面中没有找到列表配置（页面结构可能已变化）')
  return cfg
}

export async function loadWorkspace(session) {
  const opts = { headers: HTML_HEADERS }
  const [productRes, projectRes] = await Promise.all([
    session.raw('/product-all.html', opts),
    session.raw('/project-browse.html', opts),
  ])
  for (const [res, what] of [[productRes, '产品'], [projectRes, '项目']]) {
    if (!res.ok) {
      const location = res.headers.get('location') || ''
      if (res.status === 401 || /user-login/i.test(location)) throw new ZentaoWebError('zentao/session-expired', '禅道会话已失效，请重新登录')
    }
  }
  const productHtml = productRes.ok ? await productRes.text() : ''
  const projectHtml = projectRes.ok ? await projectRes.text() : ''
  const pcfg = productRes.ok ? readTable(productHtml, '产品') : null
  const qcfg = projectRes.ok ? readTable(projectHtml, '项目') : null
  const products = (pcfg?.data || []).map(productRow).filter(Boolean).map((x) => ({ ...x, url: session.url('/product-view-' + x.id + '.html') }))
  const projects = (qcfg?.data || []).map(projectRow).filter(Boolean).map((x) => ({ ...x, url: session.url('/project-index-' + x.id + '.html') }))
  const totalOf = (cfg, rows) => pickNumber(cfg?.footPager?.recTotal) ?? rows.length
  const permissions = await probePermissions(session)
  return {
    products: { total: totalOf(pcfg, products), items: products },
    projects: { total: totalOf(qcfg, projects), items: projects },
    permissions,
    warnings: [
      ...(permissions.productCreate === false ? ['当前禅道账号无权新建产品（禅道 user-deny，以实际权限为准）'] : []),
      ...(permissions.projectCreate === false ? ['当前禅道账号无权新建项目（禅道 user-deny，以实际权限为准）'] : []),
      ...(!productRes.ok ? ['未能读取产品列表（HTTP ' + productRes.status + '）'] : []),
      ...(!projectRes.ok ? ['未能读取项目列表（HTTP ' + projectRes.status + '）'] : []),
    ],
  }
}

async function canOpenCreateForm(session, path) {
  try {
    const res = await session.raw(path, { redirect: 'manual', headers: HTML_HEADERS })
    const location = res.headers.get('location') || ''
    if (res.status >= 300 && res.status < 400) {
      await res.text()
      if (/user-login/i.test(location)) return false
      if (/user-deny/i.test(location)) return false
      return null
    }
    const html = res.ok ? await res.text() : ''
    if (!res.ok) return null
    if (/user-deny/i.test(html)) return false
    return readTags(html).some((tag) => tag.name === 'form')
  } catch { return null }
}

export async function probePermissions(session) {
  const now = Date.now()
  const hit = permissionCache.get(session)
  if (hit && now - hit.at < PERM_TTL) return hit.value
  const [productCreate, projectCreate, storyCreate, taskCreate, bugCreate, feedbackCreate] = await Promise.all([
    canOpenCreateForm(session, '/product-create.html'),
    canOpenCreateForm(session, '/project-create.html'),
    canOpenCreateForm(session, '/story-create-0.html'),
    canOpenCreateForm(session, '/task-create-0.html'),
    canOpenCreateForm(session, '/bug-create-0.html'),
    canOpenCreateForm(session, '/feedback-create-moduleID=0,productID=all.html'),
  ])
  const value = { productCreate, projectCreate, storyCreate, taskCreate, bugCreate, feedbackCreate }
  permissionCache.set(session, { at: now, value })
  return value
}
