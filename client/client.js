window.__ModuleLoader__.load({
  id: 'dsh-zentao-web',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback } = React

    const NS = 'dsh-zentao-web'
    const PANEL_ID = 'dsh-zentao-web'

    const zh = {
      nav: '禅道网页',
      title: '禅道网页工作台',
      subtitle: '用禅道网页会话读取我的 Bug / 需求 / 任务，并直接写回状态与备注',
      refresh: '刷新', settings: '设置', close: '关闭', cancel: '取消', back: '← 返回列表',
      save: '保存并测试连接', saving: '正在保存…', loading: '正在读取…',
      noConfig: '还没有配置禅道地址和账号。', configure: '打开设置',
      filterLabel: '范围', kindBug: '缺陷', kindStory: '需求', kindTask: '任务',
      fAssignedTo: '指派给我', fOpenedBy: '我创建的', fAssignedBy: '我指派的', fResolvedBy: '我解决的',
      total: '共', page: '第', of: '页', prev: '上一页', next: '下一页',
      empty: '没有匹配的条目', loadFailed: '读取失败', listFailed: '列表读取失败',
      dTitle: '标题', dStatus: '状态', dAssignee: '负责人', dOpenedBy: '创建人', dOpenedDate: '创建时间',
      dUpdated: '最后更新', dDeadline: '截止', dProduct: '产品', dType: '类型', dSeverity: '严重度', dPriority: '优先级',
      description: '描述', history: '最近动态', actions: '操作', noDescription: '（没有描述）',
      actComment: '备注', actAssign: '指派', actAssignee: '接收人', actResolve: '解决', actClose: '关闭', actActivate: '重新激活',
      commentPh: '写一条备注…', assignToPh: '接收人账号（如 zhangsan）', senderComment: '备注（可选）',
      resolution: '解决方案', resolvedBuild: '解决版本', duplicateBug: '重复 Bug 号', date: '解决日期',
      openedBuild: '影响版本（逗号分隔）', left: '剩余工时', status: '当前状态',
      submit: '确认提交', submitting: '提交中…', confirmHint: '这一步会真的修改禅道里的单据。',
      actDone: '已提交', actFailed: '提交失败', connOk: '连接成功', connFailed: '连接失败',
      baseUrl: '禅道地址', account: '账号', password: '密码', passwordSaved: '已配置（留空保持不变）',
      urlHint: '只填域名也行：会自动从登录页的 webRoot 识别 /biz 这样的子路径。',
      saveHint: '保存后会立即测试一次登录和读取。',
      configuredHint: '查看设置', passwordMissing: '还没有配置密码：请进设置填写，或用环境变量 ZENTAO_WEB_PASSWORD。',
      backToSettings: '修改配置', noUsers: '没有可选的用户', unknownError: '未知错误',
      actMenu: '选择一个操作', none: '没有可执行的操作',
      assignStatus: '当前状态（指派需求时必填）', execId: '执行 ID（指派任务必填）',
    }

    const en = {
      nav: 'ZenTao Web',
      title: 'ZenTao web workbench',
      subtitle: 'Read my bugs, stories and tasks through the ZenTao web session and write back status and comments',
      refresh: 'Refresh', settings: 'Settings', close: 'Close', cancel: 'Cancel', back: '← Back to list',
      save: 'Save and test connection', saving: 'Saving…', loading: 'Loading…',
      noConfig: 'No ZenTao URL and account configured yet.', configure: 'Open settings',
      filterLabel: 'Bucket', kindBug: 'Bugs', kindStory: 'Stories', kindTask: 'Tasks',
      fAssignedTo: 'Assigned to me', fOpenedBy: 'Opened by me', fAssignedBy: 'Assigned by me', fResolvedBy: 'Resolved by me',
      total: 'Total', page: 'Page', of: 'of', prev: 'Previous', next: 'Next',
      empty: 'No matching items', loadFailed: 'Load failed', listFailed: 'Failed to load the list',
      dTitle: 'Title', dStatus: 'Status', dAssignee: 'Assignee', dOpenedBy: 'Opened by', dOpenedDate: 'Opened',
      dUpdated: 'Last updated', dDeadline: 'Deadline', dProduct: 'Product', dType: 'Type', dSeverity: 'Severity', dPriority: 'Priority',
      description: 'Description', history: 'Recent activity', actions: 'Actions', noDescription: '(no description)',
      actComment: 'Comment', actAssign: 'Assign', actAssignee: 'Assignee', actResolve: 'Resolve', actClose: 'Close', actActivate: 'Reactivate',
      commentPh: 'Write a comment…', assignToPh: 'Assignee account (e.g. zhangsan)', senderComment: 'Comment (optional)',
      resolution: 'Resolution', resolvedBuild: 'Resolved build', duplicateBug: 'Duplicate bug ID', date: 'Resolved date',
      openedBuild: 'Affected builds (comma separated)', left: 'Remaining hours', status: 'Current status',
      submit: 'Confirm', submitting: 'Submitting…', confirmHint: 'This really changes the ZenTao item.',
      actDone: 'Submitted', actFailed: 'Submit failed', connOk: 'Connected', connFailed: 'Connection failed',
      baseUrl: 'ZenTao URL', account: 'Account', password: 'Password', passwordSaved: 'Configured (leave empty to keep)',
      urlHint: 'An origin is enough: the /biz-style web root is detected from the login page webRoot.',
      saveHint: 'Saving immediately tests login and a read request.',
      configuredHint: 'Settings', passwordMissing: 'No password configured: fill it in Settings, or set ZENTAO_WEB_PASSWORD.',
      backToSettings: 'Edit configuration', noUsers: 'No users available', unknownError: 'Unknown error',
      actMenu: 'Pick an action', none: 'No action available',
      assignStatus: 'Current status (required when assigning a story)', execId: 'Execution ID (required when assigning a task)',
    }

    const CSS = `
.ztw-root { box-sizing:border-box; height:100%; overflow:auto; padding:20px clamp(12px,1vw,20px) 24px;
  background:var(--dsw-alias-bg-base,#f5f5f7); color:var(--dsw-alias-label-primary,#1d1d1f);
  font:13px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
.ztw-shell { max-width:1100px; margin:0 auto; display:flex; flex-direction:column; gap:14px; }
.ztw-head { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
.ztw-title { margin:0; font-size:24px; line-height:1.2; font-weight:650; letter-spacing:-.02em; }
.ztw-sub { margin-top:2px; font-size:12px; color:var(--dsw-alias-label-secondary,#62626a); }
.ztw-grow { flex:1 1 auto; min-width:0; }
.ztw-btn { appearance:none; border:1px solid color-mix(in srgb, var(--dsw-alias-label-primary,#1d1d1f) 18%, transparent);
  background:var(--dsw-alias-bg-layer-1,#fff); color:inherit; border-radius:8px; min-height:32px; padding:5px 12px; font-size:13px; cursor:pointer; }
.ztw-btn:hover:not(:disabled) { background:color-mix(in srgb, currentColor 7%, transparent); }
.ztw-btn:disabled { opacity:.55; cursor:default; }
.ztw-btn-primary { background:#0066d6; border-color:transparent; color:#fff; }
.ztw-btn-primary:hover:not(:disabled) { background:#0058be; }
.ztw-btn-danger { color:#b42318; border-color:color-mix(in srgb,#b42318 35%, transparent); }
.ztw-tabs { display:flex; gap:6px; flex-wrap:wrap; }
.ztw-tab { border:1px solid transparent; background:transparent; padding:6px 12px; border-radius:8px; cursor:pointer; color:inherit; font-size:13px; }
.ztw-tab[aria-selected="true"] { background:color-mix(in srgb,#0066d6 12%, transparent); color:#0066d6; font-weight:600; }
.ztw-bar { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.ztw-select, .ztw-input, .ztw-textarea { font:inherit; color:inherit; background:var(--dsw-alias-bg-layer-1,#fff);
  border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1d1d1f) 18%, transparent); border-radius:8px; padding:6px 9px; box-sizing:border-box; }
.ztw-textarea { width:100%; min-height:80px; resize:vertical; font-family:inherit; }
.ztw-input { width:100%; }
.ztw-field { display:flex; flex-direction:column; gap:4px; margin-bottom:10px; }
.ztw-label { font-size:12px; color:var(--dsw-alias-label-secondary,#62626a); }
.ztw-list { display:flex; flex-direction:column; gap:8px; }
.ztw-card { display:block; width:100%; text-align:left; border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1d1d1f) 10%, transparent);
  background:var(--dsw-alias-bg-layer-1,#fff); border-radius:10px; padding:10px 12px; cursor:pointer; color:inherit; font:inherit; }
.ztw-card:hover { border-color:color-mix(in srgb,#0066d6 45%, transparent); }
.ztw-card-top { display:flex; gap:8px; align-items:center; flex-wrap:wrap; font-size:12px; color:var(--dsw-alias-label-secondary,#62626a); }
.ztw-card-title { font-size:14px; font-weight:600; margin:3px 0 2px; overflow-wrap:anywhere; }
.ztw-chip { display:inline-block; border-radius:999px; padding:1px 8px; font-size:11px;
  background:color-mix(in srgb,#0066d6 10%, transparent); color:#1663b5; }
.ztw-note { padding:8px 10px; border-radius:8px; font-size:12px; border:1px solid color-mix(in srgb,#0066d6 28%, transparent);
  background:color-mix(in srgb,#0066d6 7%, transparent); }
.ztw-error { color:#b42318; white-space:pre-wrap; overflow-wrap:anywhere; }
.ztw-ok { color:#087443; white-space:pre-wrap; }
.ztw-overlay { position:fixed; inset:0; z-index:50; display:flex; align-items:flex-start; justify-content:center;
  background:rgb(0 0 0 / 35%); padding:48px 16px; overflow:auto; }
.ztw-dialog { box-sizing:border-box; width:min(560px,100%); background:var(--dsw-alias-bg-layer-1,#fff); color:var(--dsw-alias-label-primary,#1d1d1f);
  border-radius:14px; padding:18px; box-shadow:0 12px 48px rgb(0 0 0 / 28%); }
.ztw-dialog h2 { margin:0 0 10px; font-size:17px; }
.ztw-dlg-actions { display:flex; gap:8px; justify-content:flex-end; margin-top:12px; }
.ztw-desc { white-space:pre-wrap; overflow-wrap:anywhere; font:inherit; margin:.4em 0 0; max-height:260px; overflow:auto;
  padding:8px 10px; border-radius:8px; background:color-mix(in srgb, currentColor 4%, transparent); }
.ztw-meta { display:grid; grid-template-columns:repeat(auto-fill,minmax(160px,1fr)); gap:6px 14px; font-size:12px; }
.ztw-meta div { min-width:0; overflow-wrap:anywhere; }
.ztw-meta b { color:var(--dsw-alias-label-secondary,#62626a); font-weight:normal; }
.ztw-hist { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:6px; }
.ztw-hist li { border-left:2px solid color-mix(in srgb,#0066d6 30%, transparent); padding:2px 0 2px 8px; font-size:12px; }
.ztw-hstat { display:flex; gap:8px; flex-wrap:wrap; margin:6px 0; }
.ztw-detail-head { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.ztw-pagers { display:flex; gap:8px; align-items:center; font-size:12px; }
.ztw-pg-btn { padding:3px 9px; border:1px solid currentColor; border-radius:6px; background:transparent; cursor:pointer; color:inherit; }
.ztw-mono { font-family:ui-monospace, Menlo, monospace; font-size:12px; overflow-wrap:anywhere; }
`

    function ensureStyles() {
      if (typeof document === 'undefined') return () => {}
      const id = 'dsh-zentao-web-style'
      let element = document.getElementById(id)
      if (!element) {
        element = document.createElement('style')
        element.id = id
        element.textContent = CSS
        document.head.appendChild(element)
      }
      return () => { if (element?.parentNode) element.parentNode.removeChild(element) }
    }

    async function api(path, body) {
      const relative = ('api/zentao-web/' + path).replace(/^\/+/, '')
      const url = typeof document === 'undefined' ? '/' + relative : new URL(relative, document.baseURI).pathname
      const response = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body ?? {}), cache: 'no-store', credentials: 'same-origin',
      })
      const payload = await response.json().catch(() => null)
      if (!payload || payload.ok !== true) {
        const error = new Error(payload?.error?.message || 'HTTP ' + response.status)
        error.code = payload?.error?.code || 'zentao/unknown'
        throw error
      }
      return payload.value
    }

    const RESOLUTIONS = [
      ['fixed', '已解决'], ['bydesign', '设计如此'], ['duplicate', '重复 Bug'], ['external', '外部原因'],
      ['notrepro', '无法重现'], ['tostory', '转需求'], ['willnotfix', '不予解决'], ['postponed', '延期处理'],
    ]

    function today() {
      const d = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
    }

    function Btn(props) {
      return h('button', { type: 'button', disabled: props.disabled, className: 'ztw-btn' + (props.kind ? ' ztw-btn-' + props.kind : ''), onClick: props.onClick, title: props.title }, props.children)
    }

    function SettingsForm(props) {
      const t = props.t
      const initial = props.state?.settings ?? { baseUrl: '', account: '' }
      const [baseUrl, setBaseUrl] = useState(initial.baseUrl || '')
      const [account, setAccount] = useState(initial.account || '')
      const [password, setPassword] = useState('')
      const [busy, setBusy] = useState(false)
      const [message, setMessage] = useState(null)

      const submit = async () => {
        setBusy(true); setMessage(null)
        try {
          const next = await api('settings', { baseUrl, account, password: password || undefined })
          props.onState(next)
          setPassword('')
          const result = await api('test')
          setMessage({ ok: true, text: t('connOk') + ': ' + result.site.baseUrl + ' · ' + result.account })
        } catch (error) {
          setMessage({ ok: false, text: (error.code ? '[' + error.code + '] ' : '') + (error.message || t('unknownError')) })
        } finally {
          setBusy(false)
        }
      }

      return h('div', null,
        h('div', { className: 'ztw-field' },
          h('label', { className: 'ztw-label' }, t('baseUrl')),
          h('input', { className: 'ztw-input', value: baseUrl, placeholder: 'https://zentao.example.com/biz', onChange: (e) => setBaseUrl(e.target.value) }),
          h('div', { className: 'ztw-label' }, t('urlHint'))),
        h('div', { className: 'ztw-field' },
          h('label', { className: 'ztw-label' }, t('account')),
          h('input', { className: 'ztw-input', value: account, autoComplete: 'off', onChange: (e) => setAccount(e.target.value) })),
        h('div', { className: 'ztw-field' },
          h('label', { className: 'ztw-label' }, t('password')),
          h('input', { className: 'ztw-input', type: 'password', value: password, autoComplete: 'current-password',
            placeholder: props.state?.passwordConfigured ? t('passwordSaved') : '', onChange: (e) => setPassword(e.target.value) })),
        h('div', { className: 'ztw-label' }, t('saveHint')),
        h('div', { className: 'ztw-bar', style: { marginTop: 10 } },
          h(Btn, { kind: 'primary', disabled: busy || !baseUrl.trim() || !account.trim(), onClick: submit }, busy ? t('saving') : t('save')),
          props.onClose ? h(Btn, { onClick: props.onClose }, t('close')) : null),
        message ? h('div', { className: message.ok ? 'ztw-ok' : 'ztw-error', style: { marginTop: 10 } }, message.text) : null)
    }

    function ActionDialog(props) {
      const t = props.t
      const { kind, item, action, users, busy, error } = props
      const [comment, setComment] = useState('')
      const [assignedTo, setAssignedTo] = useState('')
      const [resolution, setResolution] = useState('fixed')
      const [resolvedBuild, setResolvedBuild] = useState('trunk')
      const [resolvedDate, setResolvedDate] = useState(today())
      const [duplicateBug, setDuplicateBug] = useState('')
      const [openedBuild, setOpenedBuild] = useState('trunk')
      const [left, setLeft] = useState('0')

      const label = action === 'comment' ? t('actComment') : action === 'assign' ? t('actAssign') : action === 'resolve' ? t('actResolve') : action === 'close' ? t('actClose') : t('actActivate')

      const submit = () => {
        const payload = { action, kind: kind || 'bug', id: item.id }
        if (action === 'comment') payload.comment = comment
        if (action === 'assign') {
          payload.assignedTo = assignedTo.trim(); payload.comment = comment
          if (kind === 'story') payload.status = item.status
          if (kind === 'task') { payload.executionId = item.executionId; payload.left = Number(left) }
        }
        if (action === 'resolve') {
          payload.resolution = resolution; payload.resolvedBuild = resolvedBuild.trim() || 'trunk'
          payload.resolvedDate = resolvedDate; payload.comment = comment
          if (resolution === 'duplicate') payload.duplicateBug = Number(duplicateBug)
        }
        if (action === 'close') payload.comment = comment
        if (action === 'activate') {
          payload.openedBuild = openedBuild.split(',').map((s) => s.trim()).filter(Boolean)
          payload.assignedTo = assignedTo.trim(); payload.comment = comment
        }
        props.onSubmit(payload)
      }

      const field = (text, input) => h('div', { className: 'ztw-field' }, h('label', { className: 'ztw-label' }, text), input)

      return h('div', { className: 'ztw-overlay', role: 'presentation' },
        h('div', { className: 'ztw-dialog', role: 'dialog', 'aria-label': label },
          h('h2', null, label + ' · ' + (kind === 'bug' ? 'Bug' : kind === 'story' ? '需求' : '任务') + ' #' + item.id),
          h('div', { className: 'ztw-label' }, item.title),
          h('div', { className: 'ztw-note', style: { margin: '10px 0' } }, t('confirmHint')),
          (action === 'assign' || action === 'activate') ? h('div', null,
            field(t('actAssignee'), h('input', { className: 'ztw-input', list: 'ztw-users-' + item.id, value: assignedTo, placeholder: t('assignToPh'), onChange: (e) => setAssignedTo(e.target.value) })),
            users?.length ? h('datalist', { id: 'ztw-users-' + item.id }, users.slice(0, 500).map((u) => h('option', { key: u.account, value: u.account }, u.name))) : null,
            kind === 'task' ? h('div', null,
              field(t('left'), h('input', { className: 'ztw-input', type: 'number', min: 0, step: '0.5', value: left, onChange: (e) => setLeft(e.target.value) })),
              item.executionId ? null : h('div', { className: 'ztw-label', style: { marginBottom: 8 } }, t('execId'))) : null) : null,
          action === 'resolve' ? h('div', null,
            field(t('resolution'), h('select', { className: 'ztw-select', value: resolution, onChange: (e) => setResolution(e.target.value) },
              RESOLUTIONS.map(([value, text]) => h('option', { key: value, value }, text + ' (' + value + ')')))),
            field(t('resolvedBuild'), h('input', { className: 'ztw-input', value: resolvedBuild, onChange: (e) => setResolvedBuild(e.target.value) })),
            field(t('date'), h('input', { className: 'ztw-input', value: resolvedDate, onChange: (e) => setResolvedDate(e.target.value) })),
            resolution === 'duplicate' ? field(t('duplicateBug'), h('input', { className: 'ztw-input', inputMode: 'numeric', value: duplicateBug, onChange: (e) => setDuplicateBug(e.target.value) })) : null) : null,
          action === 'activate' ? field(t('openedBuild'), h('input', { className: 'ztw-input', value: openedBuild, onChange: (e) => setOpenedBuild(e.target.value) })) : null,
          action !== 'resolve' && action !== 'activate' ? field(t('senderComment'), h('textarea', { className: 'ztw-textarea', value: comment, placeholder: t('commentPh'), onChange: (e) => setComment(e.target.value) })) : null,
          action === 'resolve' || action === 'activate' ? field(t('senderComment'), h('textarea', { className: 'ztw-textarea', value: comment, placeholder: t('commentPh'), onChange: (e) => setComment(e.target.value) })) : null,
          error ? h('div', { className: 'ztw-error' }, error) : null,
          h('div', { className: 'ztw-dlg-actions' },
            h(Btn, { disabled: busy, onClick: props.onCancel }, t('cancel')),
            h(Btn, { kind: 'primary', disabled: busy, onClick: submit }, busy ? t('submitting') : t('submit')))))
    }

    function Panel(props) {
      const t = props.t
      const [boot, setBoot] = useState(null)
      const [bootError, setBootError] = useState('')
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [kind, setKind] = useState('bug')
      const [filter, setFilter] = useState('assignedTo')
      const [page, setPage] = useState(1)
      const [list, setList] = useState(null)
      const [loading, setLoading] = useState(false)
      const [listError, setListError] = useState('')
      const [detail, setDetail] = useState(null)
      const [detailError, setDetailError] = useState('')
      const [detailLoading, setDetailLoading] = useState(false)
      const [actionDialog, setActionDialog] = useState(null)
      const [actionBusy, setActionBusy] = useState(false)
      const [actionError, setActionError] = useState('')
      const [notice, setNotice] = useState('')
      const [tick, setTick] = useState(0)

      const loadState = useCallback(async () => {
        try { const value = await api('state'); setBoot(value); setBootError('') } catch (error) { setBootError(error.message) }
      }, [])

      useEffect(() => { void loadState() }, [loadState])

      useEffect(() => {
        if (!boot?.settings?.baseUrl || !boot.passwordConfigured) return
        let alive = true
        setLoading(true); setListError('')
        api('list', { kind, filter, page, pageSize: 20 })
          .then((value) => { if (alive) setList(value) })
          .catch((error) => { if (alive) setListError((error.code ? '[' + error.code + '] ' : '') + error.message) })
          .finally(() => { if (alive) setLoading(false) })
        return () => { alive = false }
      }, [boot?.settings?.baseUrl, boot?.passwordConfigured, kind, filter, page, tick])

      const openDetail = async (item) => {
        setDetail(null); setDetailError(''); setDetailLoading(true); setNotice('')
        try { setDetail(await api('detail', { kind: item.kind, id: item.id })) }
        catch (error) { setDetailError((error.code ? '[' + error.code + '] ' : '') + error.message) }
        finally { setDetailLoading(false) }
      }

      const reloadDetail = async () => {
        if (!detail) return
        try { setDetail(await api('detail', { kind: detail.item.kind, id: detail.item.id })) } catch { /* keep the stale detail */ }
      }

      const runAction = async (payload) => {
        setActionBusy(true); setActionError('')
        try {
          const result = await api('act', payload)
          setActionDialog(null)
          setNotice(t('actDone') + ': ' + (result.message || result.action))
          await reloadDetail()
          setTick((n) => n + 1)
        } catch (error) {
          setActionError((error.code ? '[' + error.code + '] ' : '') + error.message)
        } finally { setActionBusy(false) }
      }

      if (bootError) return h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-error' }, t('loadFailed') + ': ' + bootError), h(Btn, { onClick: loadState }, t('refresh')))

      const configured = Boolean(boot?.settings?.baseUrl)
      const header = h('div', { className: 'ztw-head' },
        h('div', { className: 'ztw-grow' }, h('h1', { className: 'ztw-title' }, t('title')), h('div', { className: 'ztw-sub' }, t('subtitle'))),
        configured ? h(Btn, { onClick: () => setTick((n) => n + 1), disabled: loading }, t('refresh')) : null,
        h(Btn, { onClick: () => setSettingsOpen(true) }, t('settings')))

      if (!boot) return h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-shell' }, header, h('div', { className: 'ztw-note' }, t('loading'))))
      if (!configured) return h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-shell' }, header,
        h('div', { className: 'ztw-note' }, t('noConfig')),
        h(SettingsForm, { t, state: boot, onState: setBoot })))

      if (settingsOpen) return h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-shell' }, header,
        h(SettingsForm, { t, state: boot, onState: setBoot, onClose: () => setSettingsOpen(false) })))

      if (!boot.passwordConfigured) return h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-shell' }, header,
        h('div', { className: 'ztw-note' }, t('passwordMissing'))))

      const tabs = h('div', { className: 'ztw-tabs', role: 'tablist' },
        [['bug', t('kindBug')], ['story', t('kindStory')], ['task', t('kindTask')]].map(([value, text]) =>
          h('button', { key: value, type: 'button', role: 'tab', className: 'ztw-tab', 'aria-selected': kind === value,
            onClick: () => { setKind(value); setPage(1); setDetail(null); setNotice('') } }, text)))

      const filters = h('select', { className: 'ztw-select', value: filter,
        onChange: (e) => { setFilter(e.target.value); setPage(1); setDetail(null) } },
        [['assignedTo', t('fAssignedTo')], ['openedBy', t('fOpenedBy')], ['assignedBy', t('fAssignedBy')], ['resolvedBy', t('fResolvedBy')]].map(([value, text]) =>
          h('option', { key: value, value }, text)))

      if (detailLoading) return h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-shell' }, header, h('div', { className: 'ztw-note' }, t('loading'))))

      if (detail) {
        const item = detail.item
        const showAction = (name, text) => h(Btn, { onClick: () => { setActionError(''); setActionDialog(name) } }, text)
        return h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-shell' },
          header,
          h('div', null, h(Btn, { onClick: () => { setDetail(null); setNotice('') } }, t('back'))),
          notice ? h('div', { className: 'ztw-note ztw-ok' }, notice) : null,
          h('div', { className: 'ztw-detail-head' },
            h('span', { className: 'ztw-chip' }, (item.kind === 'bug' ? 'Bug' : item.kind === 'story' ? '需求' : '任务') + ' #' + item.id),
            h('span', { className: 'ztw-chip' }, item.status),
            item.severity ? h('span', { className: 'ztw-chip' }, 'S' + item.severity) : null,
            h('span', { className: 'ztw-chip' }, 'P' + (item.pri ?? '-'))),
          h('h2', { style: { margin: '4px 0 8px', fontSize: 20, lineHeight: 1.3 } }, item.title),
          h('div', { className: 'ztw-meta' },
            h('div', null, h('b', null, t('dAssignee') + ': '), item.assignedTo || '-'),
            h('div', null, h('b', null, t('dOpenedBy') + ': '), item.openedBy || '-'),
            h('div', null, h('b', null, t('dOpenedDate') + ': '), item.openedDate || '-'),
            h('div', null, h('b', null, t('dUpdated') + ': '), item.lastEditedDate || '-'),
            item.deadline ? h('div', null, h('b', null, t('dDeadline') + ': '), item.deadline) : null,
            item.productName ? h('div', null, h('b', null, t('dProduct') + ': '), item.productName) : null,
            item.type ? h('div', null, h('b', null, t('dType') + ': '), item.type) : null,
            item.stage ? h('div', null, h('b', null, t('dStatus') + ': '), item.stage) : null),
          h('div', { className: 'ztw-bar' },
            showAction('comment', t('actComment')),
            showAction('assign', t('actAssign')),
            item.kind === 'bug' ? showAction('resolve', t('actResolve')) : null,
            item.kind === 'bug' ? showAction('close', t('actClose')) : null,
            item.kind === 'bug' ? showAction('activate', t('actActivate')) : null),
          h('h3', { style: { margin: '6px 0 0' } }, t('description')),
          h('pre', { className: 'ztw-desc' }, detail.description || t('noDescription')),
          h('h3', { style: { margin: '6px 0 0' } }, t('history')),
          h('ul', { className: 'ztw-hist' }, (detail.history ?? []).slice(0, 12).map((entry) =>
            h('li', { key: entry.id },
              h('span', { className: 'ztw-mono' }, entry.date + ' '),
              h('strong', null, entry.actorName || entry.actor || '?'), ' ', entry.action,
              entry.comment ? h('div', { style: { whiteSpace: 'pre-wrap' } }, entry.comment.slice(0, 400)) : null))),
          actionDialog ? h(ActionDialog, { t, kind: item.kind, item, action: actionDialog, users: detail.users, busy: actionBusy, error: actionError,
            onCancel: () => setActionDialog(null), onSubmit: runAction }) : null))
      }

      return h('div', { className: 'ztw-root' }, h('div', { className: 'ztw-shell' },
        header,
        h('div', { className: 'ztw-bar' }, tabs, filters,
          h('span', { className: 'ztw-label' }, loading ? t('loading') : '') ),
        notice ? h('div', { className: 'ztw-note ztw-ok' }, notice) : null,
        listError ? h('div', { className: 'ztw-error' }, t('listFailed') + ': ' + listError) : null,
        list ? h('div', null,
          h('div', { className: 'ztw-bar' },
            h('span', { className: 'ztw-label' }, t('total') + ' ' + list.total + ' · ' + t('page') + ' ' + list.page + ' / ' + Math.max(1, list.pageTotal)),
            h('div', { className: 'ztw-pagers' },
              h('button', { type: 'button', className: 'ztw-pg-btn', disabled: list.page <= 1, onClick: () => setPage(list.page - 1) }, t('prev')),
              h('button', { type: 'button', className: 'ztw-pg-btn', disabled: list.page >= list.pageTotal, onClick: () => setPage(list.page + 1) }, t('next')))),
          list.items.length === 0 ? h('div', { className: 'ztw-note', style: { marginTop: 8 } }, t('empty')) : null,
          h('div', { className: 'ztw-list', style: { marginTop: 8 } }, list.items.map((item) =>
            h('button', { key: item.id, type: 'button', className: 'ztw-card', onClick: () => void openDetail(item) },
              h('div', { className: 'ztw-card-top' },
                h('span', null, '#' + item.id),
                h('span', { className: 'ztw-chip' }, item.status),
                item.severity ? h('span', null, 'S' + item.severity) : null,
                h('span', null, 'P' + (item.pri ?? '-')),
                item.assignedTo ? h('span', null, '→ ' + item.assignedTo) : null,
                item.lastEditedDate ? h('span', null, item.lastEditedDate) : null),
              h('div', { className: 'ztw-card-title' }, item.title))))) : null,
        detailError ? h('div', { className: 'ztw-error' }, detailError) : null))
    }

    function SidebarIcon(props) {
      const size = props.size || 16
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 3 }),
        h('path', { d: 'M7 9h10M7 13h6M7 17h4' }))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ensureStyles(), 'dsh-zentao-web: styles')
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-zentao-web: dictionaries')
        const t = ctx.locale.bind(NS)

        ctx.slots.inject('main', () => ctx.slots.register(
          { name: 'main', key: PANEL_ID, locale: NS, inject: () => ({ t }) },
          Panel,
        ))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register(
          { name: 'sidebar.panellist', id: PANEL_ID, order: 26, label: () => t('nav'), locale: NS },
          (owner = {}) => h('span', { style: { display: 'inline-flex', alignItems: 'center' } }, h(SidebarIcon, { size: owner.size || 16 })),
        ))
      },
    }
  },
})
