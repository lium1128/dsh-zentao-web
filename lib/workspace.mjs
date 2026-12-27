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

function htmlText(value) {
  return decodeHtml(String(value ?? '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ').trim()
}

function legacyRows(html, tableId) {
  const table = readTags(html).find((tag) => tag.name === 'table' && attrsOf(tag.raw).id === tableId)
  if (!table) return null
  const close = html.toLowerCase().indexOf('</table>', table.end)
  const body = html.slice(table.end + 1, close < 0 ? undefined : close)
  const rows = []
  for (const match of body.matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)) {
    const idMatch = /\bdata-id\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(match[1])
    if (!idMatch) continue
    const cells = [...match[2].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => cell[1])
    rows.push({ id: String(idMatch[1] ?? idMatch[2] ?? idMatch[3] ?? ''), cells })
  }
  return rows
}

function legacyTotal(html, fallback) {
  let total = fallback
  for (const match of String(html).matchAll(/-[a-z]+_(?:asc|desc)-(\d+)-\d+-\d+\.html/gi)) {
    const value = Number(match[1]); if (Number.isFinite(value)) total = Math.max(total, value)
  }
  return total
}

function firstLink(cellHtml) {
  for (const tag of readTags(cellHtml)) {
    if (tag.name !== 'a') continue
    const rest = cellHtml.slice(tag.end + 1)
    return { text: htmlText(rest.split(/<\/a\s*>/i)[0]), href: attrsOf(tag.raw).href || '' }
  }
  return null
}

/** ZenTao 11.x renders the product list as a plain HTML table instead of a dtable config. */
export function parseLegacyProducts(html) {
  const rows = legacyRows(html, 'productList')
  if (!rows) return null
  const items = rows.map((row) => {
    const id = pickNumber(row.id); if (!id) return null
    const text = row.cells.map(htmlText)
    return {
      id, name: firstLink(row.cells[1] || '')?.text || text[1] || '', status: 'normal', type: '',
      activeStories: pickNumber(text[3]), draftStories: pickNumber(text[5]), reviewingStories: null,
      closedStories: pickNumber(text[6]), unresolvedBugs: pickNumber(text[10]), totalBugs: pickNumber(text[9]),
      createdDate: '', closedDate: '', desc: '',
    }
  }).filter(Boolean)
  return { total: legacyTotal(html, items.length), items }
}

/** ZenTao 11.x exposes the full project table at /project-all.html. */
export function parseLegacyProjects(html) {
  const rows = legacyRows(html, 'projectList')
  if (!rows) return null
  const items = rows.map((row) => {
    const id = pickNumber(row.id); if (!id) return null
    const text = row.cells.map(htmlText)
    const link = firstLink(row.cells[1] || '')
    const statuses = [...String(row.cells[5] || '').matchAll(/\bstatus-([a-z0-9_-]+)/gi)]
      .map((match) => match[1]).filter((value) => value !== 'project')
    const progressHtml = String(row.cells[9] || '')
    const aria = /\baria-valuenow\s*=\s*['"]?([\d.]+)/i.exec(progressHtml)
    const percent = /([\d.]+)%/.exec(text[9] || '')
    return {
      id, name: link?.text || text[1] || '', status: statuses[0] || '', model: '', begin: '', end: text[4] || '',
      progress: aria ? pickNumber(aria[1]) : percent ? pickNumber(percent[1]) : null,
      percent: percent ? percent[1] + '%' : '', teamCount: null, PM: text[3] || '', PO: '',
      openedDate: '', closedDate: '', desc: '', href: link?.href || '',
    }
  }).filter(Boolean)
  return { total: legacyTotal(html, items.length), items }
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

function findTable(html) {
  const cfgs = dtableConfigs(html)
  return cfgs.find((c) => Array.isArray(c.data)) || cfgs[0] || null
}

function legacyPager(html) {
  const match = /<ul\b[^>]*class\s*=\s*["'][^"']*\bpager\b[^"']*["'][^>]*>/i.exec(String(html))
  if (!match) return null
  const attrs = attrsOf(match[0])
  const perPage = pickNumber(attrs['data-rec-per-page'])
  const recTotal = pickNumber(attrs['data-rec-total'])
  const page = pickNumber(attrs['data-page'])
  const creator = String(attrs['data-link-creator'] || '')
  if (!perPage || !recTotal || !creator) return null
  return { page: page || 1, pageTotal: Math.max(1, Math.ceil(recTotal / perPage)), recTotal, perPage, creator }
}

function legacyPagedHref(session, meta, page) {
  const text = meta.creator.replace(/\{recPerPage\}/g, String(meta.perPage)).replace(/\{page\}/g, String(page)).replace(/\{recTotal\}/g, String(meta.recTotal))
  const url = new URL(text, session.url('/'))
  const root = new URL(session.url('/'))
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return ''
  return url.href
}

async function loadWorkspaceList(session, basePath, requestedPage) {
  let res = await session.raw(basePath, { headers: HTML_HEADERS })
  if (!res.ok) return { res, html: '', pager: null }
  let html = await res.text()
  const meta = legacyPager(html)
  let pager = meta ? { page: meta.page, pageTotal: meta.pageTotal } : null
  const wanted = Math.min(Math.max(1, Math.floor(Number(requestedPage) || 1)), meta?.pageTotal || 1)
  if (meta && wanted > 1 && wanted !== meta.page) {
    const href = legacyPagedHref(session, meta, wanted)
    if (href) {
      const next = await session.raw(href, { headers: HTML_HEADERS })
      if (next.ok) { res = next; html = await next.text(); pager = { page: wanted, pageTotal: meta.pageTotal } }
    }
  }
  return { res, html, pager }
}

export async function loadWorkspace(session, options = {}) {
  const opts = { headers: HTML_HEADERS }
  const projectPath = session.protocol === 'legacy' ? '/project-all.html' : '/project-browse.html'
  const [productData, projectData] = await Promise.all([
    loadWorkspaceList(session, '/product-all.html', options.productPage),
    loadWorkspaceList(session, projectPath, options.projectPage),
  ])
  const productRes = productData.res
  const projectRes = projectData.res
  for (const [res, what] of [[productRes, '产品'], [projectRes, '项目']]) {
    if (!res.ok) {
      const location = res.headers.get('location') || ''
      if (res.status === 401 || /user-login/i.test(location)) throw new ZentaoWebError('zentao/session-expired', '禅道会话已失效，请重新登录')
    }
  }
  const productHtml = productData.html
  const projectHtml = projectData.html
  const pcfg = productRes.ok ? findTable(productHtml) : null
  const qcfg = projectRes.ok ? findTable(projectHtml) : null
  const plegacy = productRes.ok && !pcfg ? parseLegacyProducts(productHtml) : null
  const qlegacy = projectRes.ok && !qcfg ? parseLegacyProjects(projectHtml) : null
  if (productRes.ok && !pcfg && !plegacy) throw new ZentaoWebError('zentao/unexpected-response', '禅道 产品 页面中没有找到列表配置（页面结构可能已变化）')
  if (projectRes.ok && !qcfg && !qlegacy) throw new ZentaoWebError('zentao/unexpected-response', '禅道 项目 页面中没有找到列表配置（页面结构可能已变化）')
  const products = plegacy
    ? plegacy.items.map((x) => ({ ...x, url: session.url('/product-view-' + x.id + '.html') }))
    : (pcfg?.data || []).map(productRow).filter(Boolean).map((x) => ({ ...x, url: session.url('/product-view-' + x.id + '.html') }))
  const projects = qlegacy
    ? qlegacy.items.map(({ href, ...x }) => ({ ...x, url: href ? new URL(href, session.url('/')).href : session.url('/project-view-' + x.id + '.html') }))
    : (qcfg?.data || []).map(projectRow).filter(Boolean).map((x) => ({ ...x, url: session.url('/project-index-' + x.id + '.html') }))
  const permissions = await probePermissions(session)
  return {
    products: { total: plegacy ? plegacy.total : (pickNumber(pcfg?.footPager?.recTotal) ?? products.length), items: products, page: productData.pager?.page ?? 1, pageTotal: productData.pager?.pageTotal ?? 1 },
    projects: { total: qlegacy ? qlegacy.total : (pickNumber(qcfg?.footPager?.recTotal) ?? projects.length), items: projects, page: projectData.pager?.page ?? 1, pageTotal: projectData.pager?.pageTotal ?? 1 },
    permissions,
    warnings: [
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
