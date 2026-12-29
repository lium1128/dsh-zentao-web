/**
 * ZenTao web-session client — a small, dependency-free client for the login
 * flow and JSON endpoints used by ZenTao's own web UI.
 *
 * Why the web session: older ZenTao editions (biz13.0 in our test instance)
 * only expose part of the REST v2 API. The browser UI's cookie session works
 * across versions and supports the same actions the UI offers.
 */
import { createHash } from 'node:crypto'

const DEFAULT_TIMEOUT_MS = 20_000
const JSON_ACCEPT = 'application/json, text/javascript, */*; q=0.01'

export class ZentaoWebError extends Error {
  constructor(code, message, details) {
    super(message)
    this.name = 'ZentaoWebError'
    this.code = code
    this.details = details
  }
}

export function md5Hex(value) {
  return createHash('md5').update(String(value), 'utf8').digest('hex')
}

/** Pull the site web root out of a ZenTao HTML page ("webRoot":"/biz/"). */
export function webRootFromHtml(html) {
  const match = /"webRoot"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(String(html ?? ''))
  if (!match) return ''
  let value = match[1]
  try {
    value = JSON.parse('"' + value.replace(/"/g, '\"') + '"')
  } catch { /* keep the raw capture */ }
  value = String(value ?? '').replace(/\/+$/, '')
  return value.startsWith('/') ? value : ''
}

/**
 * Accept the many shapes of a ZenTao address a user may paste (origin,
 * /biz, a deep link like /biz/my.html) and keep just origin + site path.
 */
export function normalizeBaseInput(raw) {
  let text = String(raw ?? '').trim()
  if (!text) return ''
  if (!/^https?:\/\//i.test(text)) text = 'http://' + text
  let url
  try {
    url = new URL(text)
  } catch {
    throw new ZentaoWebError('zentao/invalid-url', '无法解析禅道地址：' + text)
  }
  url.search = ''
  url.hash = ''
  let pathname = url.pathname.replace(/\/+$/, '')
  pathname = pathname.replace(/\/(?:index|api)\.php(?:\/.*)?$/i, '')
  pathname = pathname.replace(/\/[^/]+\.(?:html|json)$/i, '')
  pathname = pathname.replace(/\/+$/, '')
  return url.origin + pathname
}

export function makeSite(origin, webRoot) {
  const root = !webRoot || webRoot === '/' ? '' : String(webRoot).replace(/\/+$/, '')
  return { origin, webRoot: root, baseUrl: origin + root }
}

/**
 * Discover the site root. Any page works: the login page itself carries the
 * authoritative "webRoot" value in its embedded config JS. That is the trick
 * that lets a user paste just an origin and still reach a sub-path install.
 */
/** Actionable text for HTTP failures from the ZenTao site. */
export function httpFailureMessage(status, what = '禅道登录页') {
  const code = Number(status)
  if (code === 404) return '找不到' + what + '（HTTP 404）。请检查地址是否缺少 /zentao 或 /biz 子路径。'
  if (code === 502 || code === 503 || code === 504) return what + '暂时不可用（HTTP ' + code + '）。请确认浏览器能打开该站点；如果当前账号打不开，可在设置里切换到其他禅道账号后重试。'
  if (code === 401 || code === 403) return '当前禅道账号无权访问' + what + '（HTTP ' + code + '）。请检查该账号是否有站点访问权限。'
  return what + '返回 HTTP ' + code + '，请确认地址正确、网络可用后重试。'
}

export async function resolveSite(input, { fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const root = normalizeBaseInput(input)
  if (!root) throw new ZentaoWebError('zentao/missing-url', '请先填写禅道网页地址')
  let res
  try {
    res = await fetchImpl(root + '/user-login.html', {
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: 'text/html,application/xhtml+xml' },
    })
  } catch (error) {
    throw new ZentaoWebError('zentao/network', '无法连接禅道：' + (error?.message ?? error))
  }
  let text = ''
  try { text = await res.text() } catch { /* an unreadable body still reveals the URL */ }
  if (!res.ok) {
    throw new ZentaoWebError('zentao/http-error', httpFailureMessage(res.status), { status: res.status })
  }
  const fromHtml = webRootFromHtml(text)
  if (fromHtml) return makeSite(new URL(root).origin, fromHtml)
  // Fallback: derive the directory of the page we actually landed on.
  let landed = root
  try { landed = res.url || root } catch { /* ignore */ }
  const pathname = new URL(landed).pathname.replace(/\/[^/]+\.(?:html|php)$/i, '').replace(/\/+$/, '')
  return makeSite(new URL(root).origin, pathname === '/' ? '' : pathname)
}

export class CookieJar {
  constructor() {
    this.store = new Map()
  }

  absorb(response) {
    const list = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : []
    for (const line of list) {
      const pair = String(line).split(';', 1)[0]
      const eq = pair.indexOf('=')
      if (eq <= 0) continue
      const name = pair.slice(0, eq).trim()
      const value = pair.slice(eq + 1).trim()
      if (!name) continue
      if (/;\s*max-age\s*=\s*0\b/i.test(line)) {
        this.store.delete(name)
        continue
      }
      this.store.set(name, value)
    }
    return this
  }

  header() {
    return [...this.store].map(([name, value]) => name + '=' + value).join('; ')
  }

  has(name) {
    return this.store.has(name)
  }

  clear() {
    this.store.clear()
  }
}

export function isLoginRedirect(response) {
  if (!(response.status >= 300 && response.status < 400)) return false
  return /user-login/i.test(response.headers.get('location') ?? '')
}

/** ZenTao 11.x renders verifyRand as a hidden field instead of a numeric AJAX endpoint. */
export function verifyRandFromHtml(html) {
  for (const match of String(html ?? '').matchAll(/<input\b[^>]*>/gi)) {
    const raw = match[0]
    if (!/\bname\s*=\s*(?:"verifyRand"|'verifyRand'|verifyRand)(?=[\s/>])/i.test(raw)) continue
    const value = /\bvalue\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(raw)
    const rand = String(value?.[1] ?? value?.[2] ?? value?.[3] ?? '').trim()
    if (/^\d+$/.test(rand)) return rand
  }
  return ''
}

function sessionExpired() {
  return new ZentaoWebError('zentao/session-expired', '禅道会话已失效，请重新登录')
}

export class WebSession {
  constructor(site, { fetchImpl = globalThis.fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
    this.site = site
    this.fetchImpl = fetchImpl
    this.timeoutMs = timeoutMs
    this.jar = new CookieJar()
    this.loggedIn = false
    this.account = ''
    this.protocol = ''
  }

  get baseUrl() {
    return this.site.baseUrl
  }

  url(path) {
    if (/^https?:\/\//i.test(path)) return path
    return this.site.origin + this.site.webRoot + (path.startsWith('/') ? path : '/' + path)
  }

  async raw(path, opts = {}) {
    const { method = 'GET', form, json, headers = {}, referer, redirect = 'manual', timeoutMs = this.timeoutMs } = opts
    const h = { accept: JSON_ACCEPT, 'x-requested-with': 'XMLHttpRequest', ...headers }
    const cookie = this.jar.header()
    if (cookie) h.cookie = cookie
    let body
    if (form !== undefined) {
      if (typeof FormData !== 'undefined' && form instanceof FormData) {
        body = form
      } else {
        body = (form instanceof URLSearchParams ? form : new URLSearchParams(form)).toString()
        if (!h['content-type']) h['content-type'] = 'application/x-www-form-urlencoded; charset=UTF-8'
      }
    } else if (json !== undefined) {
      body = JSON.stringify(json)
      h['content-type'] = 'application/json'
    }
    if (referer) h.referer = referer
    let response
    try {
      response = await this.fetchImpl(this.url(path), {
        method, headers: h, body, redirect, signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (error) {
      const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError'
      throw new ZentaoWebError(timedOut ? 'zentao/timeout' : 'zentao/network',
        timedOut ? '禅道请求超时。请检查网络或 VPN 后重试。' : '无法连接禅道：' + (error?.message ?? error) + '。请检查网络或站点地址。')
    }
    this.jar.absorb(response)
    return response
  }

  /**
   * Web login. ZenTao's form posts md5(md5(password) + verifyRand), which is
   * what the browser's own login page does.
   */
  async login(account, password) {
    const acct = String(account ?? '').trim()
    if (!acct) throw new ZentaoWebError('zentao/missing-credentials', '请填写禅道账号')
    if (!password) throw new ZentaoWebError('zentao/missing-credentials', '请填写禅道密码')
    this.loggedIn = false
    this.protocol = ''
    this.jar.clear()

    let resp = await this.raw('/user-login.html', { redirect: 'follow', headers: { accept: 'text/html' } })
    if (!resp.ok) throw new ZentaoWebError('zentao/http-error', httpFailureMessage(resp.status), { status: resp.status })
    const loginHtml = await resp.text()

    resp = await this.raw('/user-refreshRandom.html')
    const randomText = (await resp.text()).trim()
    let rand = resp.ok && /^\d+$/.test(randomText) ? randomText : ''
    if (!rand) rand = verifyRandFromHtml(loginHtml)
    if (!rand) {
      throw new ZentaoWebError('zentao/login-failed', '获取 verifyRand 失败（禅道返回的不是数字）')
    }

    const form = new URLSearchParams({
      account: acct,
      password: md5Hex(md5Hex(password) + rand),
      passwordStrength: '1',
      referer: '/',
      verifyRand: rand,
      keepLogin: '1',
      captcha: '',
    })
    resp = await this.raw('/user-login.html', {
      method: 'POST', form, referer: this.url('/user-login.html'), headers: { origin: this.site.origin },
    })
    const text = await resp.text()
    let body = null
    try { body = JSON.parse(text) } catch { /* not JSON */ }
    if (body && body.result === 'success') {
      this.protocol = 'modern'
      this.loggedIn = true
      this.account = acct
      return { keepLogin: this.jar.has('za') && this.jar.has('zp') }
    }
    const hasLoginCookie = this.jar.has('za') && this.jar.has('zp')
    const htmlSuccess = !body && resp.ok && (hasLoginCookie || /parent\.location\s*=\s*['"][^'"]*index\.html/i.test(text)) && !/\balert\s*\(/i.test(text)
    if (htmlSuccess) {
      this.protocol = 'legacy'
      this.loggedIn = true
      this.account = acct
      return { keepLogin: hasLoginCookie }
    }
    const message = body?.message ?? (/user-login|用户登录/.test(text) ? '登录被拒（返回登录页）' : '登录失败')
    throw new ZentaoWebError('zentao/auth-failed', '禅道登录失败：' + message)
  }

  /** GET a ZenTao web JSON endpoint and give back the parsed envelope. */
  async getJson(path, { referer } = {}) {
    const resp = await this.raw(path, { referer })
    if (isLoginRedirect(resp)) throw sessionExpired()
    if (resp.status === 401 || resp.status === 403) {
      throw new ZentaoWebError('zentao/auth-failed', '禅道认证失败：当前账号无权访问该内容（HTTP ' + resp.status + '）')
    }
    const text = await resp.text()
    let body
    try { body = JSON.parse(text) } catch {
      if (/user-login/i.test(text)) throw sessionExpired()
      if (/user-deny/i.test(text)) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权访问该内容')
      if (!resp.ok) throw new ZentaoWebError('zentao/http-error', httpFailureMessage(resp.status, '禅道接口'))
      throw new ZentaoWebError('zentao/unexpected-response', '禅道返回了非 JSON 内容')
    }
    if (body && typeof body.load === 'string' && /user-login/i.test(body.load)) throw sessionExpired()
    if (body && typeof body.load === 'string' && /user-deny/i.test(body.load)) throw new ZentaoWebError('zentao/forbidden', '当前禅道账号无权访问该内容')
    if (!resp.ok) throw new ZentaoWebError('zentao/http-error', httpFailureMessage(resp.status, '禅道接口'))
    return body
  }
}
