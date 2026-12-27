/**
 * Lifecycle forms: read the real ZenTao create/edit offer page, map its
 * controls to a small schema, and submit the same form the browser would.
 * This works for built-in fields and instance-specific custom fields alike.
 */
import { File } from 'node:buffer'
import { ZentaoWebError } from './web.mjs'
import { interpret } from './actions.mjs'

export const WORK_KINDS = ['bug', 'story', 'task', 'feedback', 'product', 'project']
export const KIND_LABEL = { bug: '缺陷', story: '需求', task: '任务', feedback: '反馈', product: '产品', project: '项目' }
export const UPLOAD_LIMITS = { maxFileBytes: 20 * 1024 * 1024, maxTotalBytes: 40 * 1024 * 1024, maxFiles: 8 }
const HTML_HEADERS = { accept: 'text/html', 'x-requested-with': '' }
const NON_EDITABLE = new Set(['uid', 'fileList', 'allBuilds', 'allUsers', 'fromCase', 'caseVersion'])
const LABELS = {
  title: '标题', name: '标题', steps: '重现步骤', desc: '描述', spec: '需求描述', verify: '验收标准',
  product: '产品', module: '模块', project: '项目', execution: '执行', branch: '分支', type: '类型',
  severity: '严重程度', pri: '优先级', assignedTo: '指派给', deadline: '截止日期', openedBuild: '影响版本',
  resolvedBuild: '解决版本', duplicateBug: '重复 Bug', estimate: '预计工时', consumed: '已消耗',
  start: '开始', today: '开始日期', end: '结束', story: '需求', task: '任务', plan: '计划',
  source: '来源', category: '分类', keywords: '关键词', public: '公开', notify: '通知', comment: '备注',
  realStarted: '实际开始', consumed: '已消耗工时', left: '剩余工时', finishedDate: '完成日期',
  reviewedDate: '评审日期', reviewedBy: '评审人', closedReason: '关闭原因', duplicateStory: '重复需求',
  childStories: '子需求', result: '评审结果', dates: '日期', work: '工作内容',
}

export function decodeHtml(value) {
  return String(value ?? '').replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (all, hex, dec, name) => {
    if (hex) return String.fromCodePoint(parseInt(hex, 16))
    if (dec) return String.fromCodePoint(Number(dec))
    const map = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
    return map[String(name).toLowerCase()] ?? all
  })
}

export function stripHtml(html) {
  return decodeHtml(String(html ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(?:p|div|li|h[1-6]|tr|article)>/gi, '\n').replace(/<[^>]*>/g, ' '))
    .replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

function tagEnd(text, start) {
  let quote = ''
  for (let i = start + 1; i < text.length; i++) {
    const ch = text[i]
    if (quote) { if (ch === quote) quote = '' }
    else if (ch === '"' || ch === "'") quote = ch
    else if (ch === '>') return i
  }
  return -1
}

export function readTags(html) {
  const out = []
  const text = String(html ?? '')
  let i = 0
  while (i < text.length) {
    const lt = text.indexOf('<', i)
    if (lt < 0) break
    if (text.startsWith('<!--', lt)) { const end = text.indexOf('-->', lt + 4); i = end < 0 ? text.length : end + 3; continue }
    if (!/[a-zA-Z]/.test(text[lt + 1] || '')) { i = lt + 1; continue }
    const end = tagEnd(text, lt)
    if (end < 0) break
    const raw = text.slice(lt, end + 1)
    const m = /^<\s*([a-zA-Z][\w:-]*)/.exec(raw)
    if (m) out.push({ name: m[1].toLowerCase(), raw, start: lt, end })
    i = end + 1
  }
  return out
}

export function attrsOf(rawTag) {
  const attrs = {}
  const m = /^<\s*[a-zA-Z][\w:-]*([\s\S]*?)\/?\s*>$/.exec(rawTag)
  const part = m ? m[1] : rawTag
  const re = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g
  let x
  while ((x = re.exec(part))) {
    const key = x[1].toLowerCase()
    if (!key || key === '/') continue
    attrs[key] = decodeHtml(x[2] ?? x[3] ?? x[4] ?? '')
  }
  return attrs
}

function cleanLabel(value) {
  return stripHtml(value).replace(/\s+/g, ' ').trim().slice(0, 40)
}

function blockLabel(inner, name) {
  const key = name.replace(/\[\]$/, '')
  for (const quote of ['"', "'"]) {
    const marker = 'data-name=' + quote + key + quote
    const pos = inner.indexOf(marker)
    if (pos < 0) continue
    const block = inner.slice(pos, pos + 5000)
    const m = /<label[^>]*>([\s\S]*?)<\/label>/i.exec(block)
    if (!m) continue
    const sp = /<span[^>]*class="[^"]*\btext\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i.exec(m[1])
    const text = cleanLabel(sp ? sp[1] : m[1])
    if (text) return text
  }
  return ''
}

/** ZenTao 11.x action pages put the label in a <th> beside the field's <td>. */
function tableFieldLabels(html) {
  const labels = {}
  for (const row of String(html ?? '').matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const th = /<th\b[^>]*>([\s\S]*?)<\/th>/i.exec(row[1])
    if (!th) continue
    const label = cleanLabel(th[1])
    if (!label) continue
    for (const tag of readTags(row[1])) {
      if (!['input', 'select', 'textarea'].includes(tag.name)) continue
      const name = attrsOf(tag.raw).name
      if (name && !labels[name]) labels[name] = label
    }
  }
  return labels
}

function normaliseChoices(items) {
  if (!items) return []
  let list = []
  if (Array.isArray(items)) list = items
  else if (typeof items === 'object') list = Object.entries(items).map(([value, text]) => ({ value, text }))
  return list.map((item) => {
    if (item && typeof item === 'object') {
      const value = item.value ?? item.key ?? item.id ?? ''
      let label = item.text ?? item.label ?? item.name ?? item.title ?? String(value)
      if (item.title && typeof item.title === 'object') label = item.title.text ?? item.title.title ?? value
      if (label && typeof label === 'object') label = label.text ?? label.title ?? value
      return { value: String(value), label: cleanLabel(label) || String(value) }
    }
    return { value: String(item ?? ''), label: String(item ?? '') }
  }).filter((item) => item.value !== '')
}

function fillChoices(items, current) {
  if (items.length <= 300) return { choices: items, truncated: false }
  const have = new Set(current || [])
  const out = items.slice(0, 300)
  for (const item of items.slice(300)) if (have.has(item.value) && !out.some((x) => x.value === item.value)) out.push(item)
  return { choices: out, truncated: true }
}

function oneValue(value) {
  if (Array.isArray(value)) return value[0] == null ? '' : String(value[0])
  return value == null ? '' : String(value)
}

function pickerValue(value, multiple, choices) {
  if (multiple) {
    const initial = Array.isArray(value) ? value.map(String) : String(value ?? '').split(/[,，]/).map((v) => v.trim()).filter(Boolean)
    let valid = new Set(choices.map((c) => String(c.value)))
    let out = initial.filter((v) => valid.has(v))
    if (out.length === 0 && choices.length === 1) out = [String(choices[0].value)]
    return out
  }
  let current = oneValue(value)
  let valueSet = choices.map((c) => String(c.value))
  if (!valueSet.includes(current) && choices.length === 1) return String(choices[0].value)
  return current
}

function fieldsOfTag(tag, inner, map, state) {
  const attrs = attrsOf(tag.raw)
  const addField = (field) => {
    if (!field || !field.name || map.has(field.name)) return
    if (NON_EDITABLE.has(field.name)) return
    const baseName = field.name.replace(/\[.*\]$/, '')
    field.label = blockLabel(inner, field.name) || blockLabel(inner, baseName) || LABELS[baseName] || field.name
    map.set(field.name, field)
  }
  if (tag.name === 'input') {
    const type = (attrs.type || 'text').toLowerCase()
    const name = attrs.name || ''
    if (type === 'hidden') { if (name && !NON_EDITABLE.has(name)) state.hidden.push([name, attrs.value ?? '']); return }
    if (['submit', 'button', 'reset', 'image'].includes(type)) return
    if (!name) return
    if (type === 'file') { state.uploadName = state.uploadName || name; return }
    if (attrs.disabled !== undefined) return
    if (/\bhidden\b/.test(attrs.class || '')) return
    if (type === 'checkbox' || type === 'radio') {
      if (NON_EDITABLE.has(name)) return
      const existing = map.get(name)
      if (existing && existing.type === 'boxgroup') {
        existing.choices.push({ value: attrs.value ?? '1', label: cleanLabel(attrs.title || attrs.value || name) })
        if (attrs.checked !== undefined) existing.value.push(attrs.value ?? '1')
        return
      }
      if (type === 'radio') return
      addField({ name, type: 'boolean', required: attrs.required !== undefined, value: attrs.checked !== undefined, checkedValue: attrs.value ?? '1', control: 'input:checkbox' })
      return
    }
    addField({ name, type: 'text', required: attrs.required !== undefined, value: attrs.value ?? '', control: 'input' })
    return
  }
  if (tag.name === 'textarea') {
    const name = attrs.name || ''
    if (!name || attrs.disabled !== undefined || NON_EDITABLE.has(name)) return
    const close = inner.toLowerCase().indexOf('</textarea', tag.end)
    const text = close < 0 ? '' : decodeHtml(inner.slice(tag.end + 1, close))
    addField({ name, type: 'textarea', required: attrs.required !== undefined, value: text.trim(), control: 'textarea' })
    return
  }
  if (tag.name === 'select') {
    const name = attrs.name || ''
    if (!name || attrs.disabled !== undefined || NON_EDITABLE.has(name)) return
    const close = inner.toLowerCase().indexOf('</select>', tag.end)
    const body = inner.slice(tag.end + 1, close < 0 ? undefined : close)
    const rawOpts = [...body.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)].map((m) => {
      const a = attrsOf('<option ' + m[1] + '>')
      const text = stripHtml(m[2])
      return { a, value: a.value ?? text, label: text || a.value || '', selected: a.selected !== undefined }
    })
    const opts = rawOpts.map(({ value, label }) => ({ value, label }))
    const multiple = attrs.multiple !== undefined
    let value = ''
    if (multiple) value = rawOpts.filter((o) => o.selected).map((o) => o.value)
    else value = rawOpts.find((o) => o.selected)?.value ?? ''
    addField({ name, type: multiple ? 'multi' : 'select', required: attrs.required !== undefined, value, choices: opts, multiple, control: 'select' })
    return
  }
  if (tag.name === 'zen-editor') {
    const name = attrs.name || ''
    if (!name || map.has(name)) return
    const close = inner.toLowerCase().indexOf('</zen-editor>', tag.end)
    const body = close < 0 ? '' : inner.slice(tag.end + 1, close)
    const art = /<article\b[^>]*\bslot\s*=\s*["']content["'][^>]*>([\s\S]*?)<\/article>/i.exec(body)
    const initial = art ? art[1] : decodeHtml(attrs['initial-content'] || '')
    addField({ name, type: 'textarea', required: attrs.required !== undefined, value: stripHtml(initial), html: true, control: 'zen-editor' })
    return
  }
  const zkey = Object.keys(attrs).find((key) => key.startsWith('zui-create-'))
  if (!zkey) return
  const ztype = zkey.slice('zui-create-'.length).toLowerCase()
  if (ztype.includes('file')) {
    const nameMatch = /"?name"?\s*:\s*["']([^"']+)["']/.exec(attrs[zkey] || '')
    state.uploadName = state.uploadName || (nameMatch ? nameMatch[1] : 'files[]')
    return
  }
  if (!ztype.includes('picker')) return
  let cfg
  try { cfg = JSON.parse(attrs[zkey]) } catch { cfg = null }
  if (!cfg) return
  const name = cfg.name
  if (!name || map.has(name) || NON_EDITABLE.has(name)) return
  const choicesRaw = normaliseChoices(cfg.items ?? cfg.options)
  const multiple = cfg.multiple === true || /\[\]$/.test(name)
  const current = pickerValue(cfg.defaultValue, multiple, choicesRaw)
  const capped = fillChoices(choicesRaw, multiple ? current : [String(current)])
  addField({ name, type: multiple ? 'multi' : 'select', required: cfg.required === true, value: current,
    choices: capped.choices, choicesTruncated: capped.truncated, multiple, control: 'zui:' + ztype })
}

export function extract(html, kind) {
  const forms = readTags(html).filter((tag) => tag.name === 'form')
  const candidates = []
  for (const tag of forms) {
    const attrs = attrsOf(tag.raw)
    const end = html.toLowerCase().indexOf('</form>', tag.end)
    if (end < 0) continue
    candidates.push({ action: attrs.action || '', attrs, inner: html.slice(tag.end + 1, end), start: tag.start, end })
  }
  if (candidates.length === 0) throw new ZentaoWebError('zentao/unexpected-response', '禅道没有返回可填写的表单（可能需要登录或页面结构已变化）')
  const score = (candidate) => {
    const classes = String(candidate.attrs.class || '').split(/\s+/)
    let value = readTags(candidate.inner).filter((tag) => ['input', 'select', 'textarea'].includes(tag.name)).length
    if (candidate.attrs.id === 'dataform') value += 40
    if (classes.includes('main-form')) value += 40
    if (candidate.action.includes('/' + kind + '-') && !/custom/i.test(candidate.action)) value += 20
    if (/custom-ajax/i.test(candidate.action) || candidate.attrs.id === 'formSettingForm') value -= 100
    if (/search/i.test(candidate.action) || classes.includes('search-form')) value -= 30
    return value
  }
  const form = candidates.map((candidate) => ({ candidate, score: score(candidate) }))
    .reduce((best, item) => item.score > best.score ? item : best).candidate
  const fields = new Map()
  const state = { hidden: [], uploadName: '' }
  for (const tag of readTags(form.inner)) fieldsOfTag(tag, form.inner, fields, state)
  const tableLabels = tableFieldLabels(form.inner)
  for (const field of fields.values()) {
    if ((!field.label || field.label === field.name) && tableLabels[field.name]) field.label = tableLabels[field.name]
  }
  return { action: form.action, fields: [...fields.values()], hidden: state.hidden, uploadName: state.uploadName || 'files[]' }
}

function createPath(kind, options = {}) {
  const product = /^\d+$/.test(String(options.productId ?? '')) ? String(options.productId) : '0'
  const execution = /^\d+$/.test(String(options.executionId ?? '')) ? String(options.executionId) : '0'
  switch (kind) {
    case 'bug': return '/bug-create-' + product + '.html'
    case 'story': return '/story-create-' + product + '.html'
    case 'task': return '/task-create-' + execution + '.html'
    case 'feedback': return '/feedback-create-moduleID=0,productID=' + (product === '0' ? 'all' : product) + '.html'
    case 'product': return '/product-create.html'
    case 'project': return '/project-create.html'
    default: throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + kind)
  }
}

function editPath(kind, id) {
  if (!/^\d+$/.test(String(id ?? ''))) throw new ZentaoWebError('zentao/bad-request', '无效的禅道条目 ID')
  return '/' + kind + '-edit-' + id + '.html'
}

function denialError(status, location, label) {
  if (status >= 300 && status < 400) {
    if (/user-login/i.test(location)) return new ZentaoWebError('zentao/session-expired', '禅道会话已失效，请重新登录')
    if (/user-deny/i.test(location)) return new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label + '（禅道 user-deny）')
  }
  if (status === 403) return new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label)
  if (status === 404) return new ZentaoWebError('zentao/not-found', '找不到禅道表单（' + label + '）')
  return null
}

async function readOptionField(session, path) {
  try {
    const res = await session.raw(path, { headers: HTML_HEADERS })
    if (!res.ok) return null
    const html = await res.text()
    if (/user-login|user-deny|Fatal error|ERROR:/i.test(html)) return null
    const parsed = extract('<form>' + html + '</form>', 'task')
    return parsed.fields.find((field) => field.choices && field.choices.length > 1) || null
  } catch {
    return null
  }
}

/** 11.x populates task module/story selects with follow-up AJAX calls. Load
 * those options server-side once (not the browser's JS) for the requested
 * project/execution; failed lookups leave the server-rendered fields intact. */
async function hydrateLegacyTaskForm(session, form, executionId) {
  if (session.protocol !== 'legacy') return
  let projectId = String(executionId ?? '').trim()
  if (!/^\d+$/.test(projectId) || projectId === '0') projectId = String(form.fields.find((f) => f.name === 'project')?.value ?? '').trim()
  if (!/^\d+$/.test(projectId) || projectId === '0') return
  const [moduleField, storyField] = await Promise.all([
    readOptionField(session, '/tree-ajaxGetOptionMenu-' + projectId + '-task.html'),
    readOptionField(session, '/story-ajaxGetProjectStories-' + projectId + '-0-0-0.html'),
  ])
  if (moduleField) {
    const current = form.fields.find((f) => f.name === 'module')
    if (current) { current.choices = moduleField.choices; current.value = moduleField.value }
    else form.fields.push(moduleField)
  }
  if (storyField) {
    const existing = form.fields.find((f) => f.name === 'story')
    if (existing) { existing.choices = storyField.choices; existing.value = storyField.value }
    else {
      const at = form.fields.findIndex((f) => f.name === 'module')
      form.fields.splice(at >= 0 ? at + 1 : form.fields.length, 0, storyField)
    }
  }
}

export async function loadForm(session, args = {}) {
  const kind = String(args.kind ?? '')
  if (!WORK_KINDS.includes(kind)) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + (kind || '(空)'))
  const id = args.id != null && args.id !== '' ? String(args.id) : ''
  const mode = id ? 'edit' : 'create'
  const label = (mode === 'create' ? '创建' : '编辑') + KIND_LABEL[kind]
  const path = id ? editPath(kind, id) : createPath(kind, args)
  const res = await session.raw(path, { redirect: 'manual', headers: HTML_HEADERS })
  const location = res.headers.get('location') || ''
  const denied = denialError(res.status, location, label)
  if (denied) throw denied
  const html = await res.text()
  if (!res.ok) throw new ZentaoWebError('zentao/http-error', '禅道表单返回 HTTP ' + res.status)
  if (/user-deny/i.test(html)) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权' + label + '（禅道 user-deny）')
  let form = extract(html, kind)
  if (!id) await hydrateLegacyTaskForm(session, form, args.executionId)
  return { schema: { kind, id: id || null, mode, label, fields: form.fields, uploadName: form.uploadName, limits: UPLOAD_LIMITS }, action: form.action, hidden: form.hidden, path }
}

function validateValues(values, fields) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) return {}
  const allowed = new Set(fields.map((f) => f.name))
  const out = {}
  for (const [name, raw] of Object.entries(values)) {
    if (!allowed.has(name)) continue
    if (Array.isArray(raw)) out[name] = raw.map((v) => String(v))
    else if (typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean' || raw == null) out[name] = raw
    else throw new ZentaoWebError('zentao/bad-request', '字段 ' + name + ' 的值格式不受支持')
  }
  return out
}

function appendField(body, field, raw) {
  const value = raw === undefined ? field.value : raw
  if (field.type === 'boolean') {
    const on = value === true || value === 1 || value === '1' || value === 'true' || value === 'on'
    if (on) body.append(field.name, field.checkedValue || '1')
    return
  }
  if (field.multiple || field.type === 'multi') {
    const list = Array.isArray(value) ? value : (value == null || value === '' ? [] : String(value).split(/[,，]/))
    for (const v of list) if (String(v) !== '') body.append(field.name, String(v))
    return
  }
  body.append(field.name, oneValue(value))
}

function safeFileName(name) { return String(name || 'file').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 180) || 'file' }
function bytesOfFile(b64) { return Math.floor(String(b64 || '').length * 3 / 4) }

function decodeFiles(files) {
  if (!Array.isArray(files) || files.length === 0) return []
  if (files.length > UPLOAD_LIMITS.maxFiles) throw new ZentaoWebError('zentao/bad-request', '附件最多 ' + UPLOAD_LIMITS.maxFiles + ' 个')
  let total = 0
  return files.map((file) => {
    if (!file || typeof file.data !== 'string' || typeof file.name !== 'string') throw new ZentaoWebError('zentao/bad-request', '附件数据不完整')
    const size = Number(file.size) || bytesOfFile(file.data)
    total += size
    if (size > UPLOAD_LIMITS.maxFileBytes) throw new ZentaoWebError('zentao/bad-request', '单个附件不能超过 20MB：' + safeFileName(file.name))
    if (total > UPLOAD_LIMITS.maxTotalBytes) throw new ZentaoWebError('zentao/bad-request', '附件总大小不能超过 40MB')
    const buf = Buffer.from(file.data, 'base64')
    return new File([buf], safeFileName(file.name), { type: String(file.type || 'application/octet-stream') })
  })
}

function idFromLocate(locate, kind) {
  const s = String(locate || '')
  const param = { bug: 'bugID', story: 'storyID', task: 'taskID', feedback: 'feedbackID', product: 'productID', project: 'projectID' }[kind]
  if (!param) return null
  const byQuery = new RegExp('[?&]' + param + '=(\\d+)', 'i').exec(s)
  if (byQuery) return Number(byQuery[1])
  const byPath = new RegExp('[-/]' + kind + '-(?:view|index)-(\\d+)', 'i').exec(s)
  return byPath ? Number(byPath[1]) : null
}

export async function saveRecord(session, args = {}) {
  const values = args.values ?? {}
  const kind = String(args.kind ?? '')
  if (!WORK_KINDS.includes(kind)) throw new ZentaoWebError('zentao/bad-request', '未知条目类型：' + (kind || '(空)'))
  const loaded = await loadForm(session, args)
  const { schema } = loaded
  const clean = validateValues(values, schema.fields)
  const files = decodeFiles(args.files)
  const useFiles = files.length > 0
  const body = useFiles ? new FormData() : new URLSearchParams()
  for (const [name, value] of loaded.hidden) {
    if (name === 'id' || !/^[A-Za-z][\w-]*(?:\[\])?$/.test(name)) continue
    body.append(name, String(value))
  }
  for (const field of schema.fields) appendField(body, field, clean[field.name])
  for (const file of files) {
    body.append(schema.uploadName || 'files[]', file)
    body.append('labels[]', file.name)
  }
  const action = new URL(loaded.action || loaded.path, session.url(loaded.path)).href
  const res = await session.raw(action, { method: 'POST', form: body, referer: session.url(loaded.path), headers: { origin: session.site.origin } })
  const text = await res.text()
  const label = (schema.mode === 'create' ? '创建' : '编辑') + KIND_LABEL[kind]
  const out = interpret(res, text, label)
  const outId = out.id != null && /^\d+$/.test(String(out.id)) ? Number(out.id) : null
  const newId = schema.id ? Number(schema.id) : (outId || idFromLocate(out.locate, kind))
  return { ...out, ok: true, kind, id: newId || null, mode: schema.mode, action: 'save', attached: files.length }
}

export { validateValues, appendField, decodeFiles }