# 设计与实现说明

产品显示名：**观止**（Vantage）。安装 ID 仍为 `dsh-zentao-web`，已安装链接、MCP 工具名和配置路径保持不变。

## 为什么走网页会话

禅道不同版本的 REST v2 能力不一致：`POST /api.php/v2/users/login` 能登录，但 `/my/bugs`、`/my/tasks`、`/users/me` 都是 403。禅道自己的 Web UI 用的是 cookie 会话 + `*-browse` / `my-work-*` 等 JSON 端点。biz13.0 与 11.2 的入口/字段有差异，v0.8.0 用协议探测和回退兼容两代（见「版本兼容层」）。

登录流程：

1. `GET {webRoot}/user-login.html` 拿 `zentaosid`，并从页面内嵌 JS 的 `"webRoot":"/biz/"` 得到真实子路径；
2. `GET {webRoot}/user-refreshRandom.html` → verifyRand（13.x 纯数字）；11.x 回退读取登录页 hidden `verifyRand`；
3. `POST {webRoot}/user-login.html`：`account`、`password=md5(md5(pw)+verifyRand)`、`passwordStrength=1`、`referer=/`、`verifyRand`、`keepLogin=1`、`captcha=`；
4. 用 cookie jar 保留 `zentaosid`、`za`、`zp` 等会话 cookie。13.x 以 JSON `result=success` 判成功，11.x 以 HTML `parent.location=...index.html` 或 `za`/`zp` cookie 且无 alert 判成功。

## 接口

| 用途 | 请求 |
| --- | --- |
| 我的工作列表 | `GET {webRoot}/my-work-{kind}-{filter}-0-lastEditedDate_desc-0-{pageSize}-{page}.json` |
| 我的贡献（已完成）列表 | `GET {webRoot}/my-contribute-{kind}-{filter}-0-lastEditedDate_desc-0-{pageSize}-{page}.json` |
| 详情 | `GET {webRoot}/{kind}-view-{id}.json` |
| 备注 | `POST {webRoot}/action-comment-{kind}-{id}.html`，`actioncomment`、`comment`、`uid` |
| 指派 | `POST {webRoot}/{kind}-assignTo-{id}.html`（任务为 `task-assignTo-{executionId}-{id}.html`） |
| 解决 | `POST {webRoot}/bug-resolve-{id}.html` |
| 关闭 | `POST {webRoot}/bug-close-{id}.html` |
| 重新激活 | `POST {webRoot}/bug-activate-{id}.html`，`openedBuild[]` |

写入的 `uid` 是任意 13 位 hex（CSRF 辅助字段，和 ZenPilot 的做法一致）。响应判成功：2xx 且 JSON `result/status=success`，或带 `locate`；`fail/failed/error` 一律视为失败（禅道业务失败常以 HTTP 200 返回）。401 / 302→user-login 视为会话失效（`zentao/session-expired`），engine 会强制重登一次再重试。

列表按 `lastEditedDate_desc` 向禅道请求（`id_desc` 是旧的默认值）；`listMyWork` 回包后还以 `compareNewestFirst` 排序一次，避免某版本忽略 orderBy。`listActivityTime` 依次取 `lastEditedDate`、`openedDate`、`assignedDate`、`resolvedDate`，同时用 id 倒序打破平局。`searchMyWork` 用同一个比较器。

## 模块

- `lib/web.mjs` — 无依赖；`resolveSite` 用任意入口 URL 都行（origin 或 /biz 或深层链接）；登录协议探测与 11.x verifyRand 回退
- `lib/work.mjs` — 归一化 list 项与详情（`stripHtml`）、我的贡献范围、受限关键词搜索、11.x 列表回退与 `productTitle` 兼容、最新时间倒序比较器
- `lib/overview.mjs` — 概览：聚合四个原生桶、去重、逾期/到期/高优、优先队列与采样标记
- `lib/actions.mjs` — 参数校验 + 五个原生动作 POST，统一响应判定
- `lib/action-forms.mjs` — 从详情工具栏链接读取并提交禅道真实流程动作表单（v0.9.0）
- `lib/forms.mjs` — 动态表单读取（create/edit）、主表单候选评分、字段白名单、保存与 multipart 上传
- `lib/workspace.mjs` — 产品/项目 dtable 或 11.x 旧表列表、六类创建权限探测（5 分钟缓存）与单侧读取失败降级
- `lib/capabilities.mjs` — 13.x toolbar / 11.x `.main-actions` 与备注表单解析出的逐条能力（2 分钟缓存、失效、失败降级）
- `lib/engine.mjs` — 会话缓存 key=baseUrl|account|password；session-expired 自动重登一次；账号变更后 reset 会话与站点缓存
- `lib/store.mjs` — 多账号配置（0600 原子写）、旧单账号配置迁移、账号增删改切换与密码回退
- `index.js` — DSH Host 路由 `/api/zentao-web/{state,settings,accounts/save,accounts/switch,accounts/delete,test,overview,list,detail,act,form,save,workspace,permissions}` + 三个工具
- `client/client.js` — 主面板 `main` slot + 侧栏 `sidebar.panellist`

## 面板界面（v0.4.0 基线，v0.5.0 见下）

- 颜色、圆角、阴影都使用宿主的 `--dsw-alias-*` 变量并带 fallback，`--ztw-*` 别名负责映射到设计令牌，因此能跟随 DSH 的浅色/深色主题。
- 导航：Hero（连接状态 / 当前账号 / 刷新 / 设置）→ 概览 / 缺陷 / 需求 / 任务 tabs；设置页（v0.7.0）可保存多个账号并切换。
- 概览（默认）：5 张统计卡（指派给我、待我评审、已逾期、3 天内到期、高优 P1–P2）→ 优先队列（已逾期 → 优先级 → 截止时间，最多 12 条，来源含「待我评审」徽标）。数据来自 `/api/zentao-web/overview`；按 kind+id 去重，已完成状态不进队列。
- 列表：类型 tabs → 范围胶囊（我的工作 + 我的贡献完成类）→ 搜索框（`/` 聚焦）→ 分页 → 四张统计卡（当前结果、本页待处理、逾期、P1–P2 高优）→ 条目卡（类型、状态、优先级、严重度、负责人、截止日期）。卡片底部的快捷操作由该条目的 capabilities 决定（v0.6.0；常见为 备注 / 指派 / 解决，已完成条目不再有静态特例）。
- 搜索：标题或编号搜索，结果顶部显示「我的工作 + 我的贡献 · 已扫描 x / y」，`search.truncated` 时显示提示；搜索结果可继续进入详情。
- 详情：渐变 hero 卡 + 事实网格 → 操作条只渲染 capabilities 允许的按钮（如 备注 / 指派 / 编辑 / 解决 / 关闭 / 重新激活；没有可用操作时显示说明）→ 描述与最近动态双栏。
- 写操作弹窗：遮罩 + 590px 卡片，危险提示、字段校验、提交中禁用；Escape 或点遮罩取消；成功后清掉弹窗并重读详情。
- 响应式：`.ztw-root` 设 `container-type: inline-size`，760px 容器断点把统计卡/详情/表单折成 2 列或 1 列；另有 880px 视口断点兜底；`prefers-reduced-motion` 时关闭动画。

## 「已完成」与搜索（v0.4.0）

「已完成」不是「我的地盘」上的一个原生 tab；真实实例提供的是「我的贡献」（my-contribute）下的完成类范围。`scope=work` 与 `scope=contribute` 共用 `listMyWork`，只换路径前缀与 referer，每类范围都有严格白名单：

| 类型 | work（我的工作） | contribute（我的贡献 / 已完成） |
| --- | --- | --- |
| bug | assignedTo | resolvedBy、closedBy |
| story | assignedTo、reviewBy | closedBy、reviewedBy |
| task | assignedTo | finishedBy、closedBy |

不在 `filtersForKind(kind, scope)` 白名单内的组合会抛 `zentao/bad-request`。`scope=contribute` 的每桶同样使用服务端分页总数和 pageSize 上限 100。

搜索没有依赖禅道搜索构建器：实测 biz13.0 的 bysearch 在 bug/task 上返回 200 但空结果，因此 `searchMyWork` 只在已确认可用的普通列表 JSON 上做本地筛选。一次搜索并发扫描该类型的全部 work + contribute 范围，每范围最多 `SEARCH_SCAN_LIMIT=500` 条（每页 100），按 kind+id 去重；匹配规则是编号完全相等（可带 `#`）或标题小写包含关键词，结果按 `lastEditedDate` 倒序、再按 id 倒序。返回值带 `search: { query, scanned, totalInScope, truncated, limit }`；`truncated` 为任一范围「已扫描 < 服务端 total」。

## 「我的地盘」范围修正（v0.3.0）

从禅道自己的 `/my-work-{kind}.html` 抓取 `data-id` / `title` 确认 biz13.0 的原生范围：**bug 只有 assignedTo，story 是 assignedTo + reviewBy，task 只有 assignedTo**。

旧版的 `my-work-story-openedBy/assignedBy/resolvedBy` 虽然被服务端返回 200，但不是 story 的原生桶：实测 assignedTo 0、assignedBy 51、openedBy 0、resolvedBy 13006 条全量需求；这正是「不是我的 / 评审中的也能看到」的来源。现在由 `FILTERS_BY_KIND` 白名单约束，非原生范围抛 `zentao/bad-request`，不再把别人的条目混进来。

`lib/overview.mjs` 只聚合四个原生桶；每桶每页 100 条，最多 300 条，超出时 `sampled: true`。`attention`（逾期、3 天内到期、高优）与优先队列基于已加载行；`totals` 仍用服务端分页的准确总数，概览会在采样时明确提示。

## 生命周期、动态表单与工作区（v0.5.0）

### 目标与入口

面板不新增顶层 tab，而是在既有「概览 / 缺陷 / 需求 / 任务」上补入口：右上「新建」菜单覆盖缺陷、需求、任务、反馈、产品、项目六类（按权限过滤，见 v0.6.0），「产品与项目」打开工作区弹窗；从产品卡能带 productId 直接提需求/提 Bug；缺陷、需求、任务详情操作条有「编辑」。v0.5.0 的「按角色开始」入口已在 v0.6.0 删除，改为按当前禅道账号的权限渲染。

### Host 路由与请求

| 路由 | 输入 | 说明 |
| --- | --- | --- |
| **POST /api/zentao-web/form** | { kind, id?, productId?, executionId? } | 读取真实创建/编辑表单并返回 schema；id 存在即编辑 |
| **POST /api/zentao-web/save** | { kind, id?, values, files? } | 先重新读取当前表单以取得字段白名单/hidden/action，再 POST 保存 |
| **POST /api/zentao-web/workspace** | — | 产品/项目摘要、总数与六类创建权限探测 |
| **POST /api/zentao-web/permissions** | — | 六类创建权限探测（5 分钟缓存） |
| **POST /api/zentao-web/list** | { ..., withCapabilities? } | `withCapabilities:true` 时为当前页每条附加 `capabilities`（面板使用；CLI/Agent 默认不带） |

表单页路径：bug/story 为 **/{kind}-create-{productId|0}.html**，task 为 **/task-create-{executionId|0}.html**，feedback 为 **/feedback-create-moduleID=0,productID={productId|all}.html**，product 为 **/product-create.html**，project 为 **/project-create.html**，编辑为 **/{kind}-edit-{id}.html**。productId/executionId 只接受纯数字，否则按 0 处理；kind 限定六种；id 必须纯数字。读取用 **redirect: 'manual'**：302 到 user-login → zentao/session-expired，到 user-deny → zentao/forbidden（消息里带类型名）；403/404、HTML user-deny、找不到 form 都有明确错误码。

### 从真实表单生成 schema

lib/forms.mjs 解析 HTML 的 **<form>**：hidden 输入作为不可覆盖的 hidden 状态保留；disabled、隐藏类（class 含 hidden）、提交按钮和不可编辑元字段（uid、fileList、allBuilds、allUsers、fromCase、caseVersion 等）不进入 schema；有 multiple 的 select 转多选，普通 select 带 choices/default，checkbox 转 boolean + checkedValue；textarea 解码 HTML 实体后原样保留文字（不二次剥标签，否则用户输入里的尖括号会丢失）；zui-create-picker / priPicker / severityPicker / datePicker / colorPicker 等控件从 JSON 配置取 name、required、multiple、items、defaultValue。选择器没有条目时 choices 为空，客户端退化为文本输入，不把必填项卡在前端，让禅道服务端给出真实校验。

表单 schema 返回 **{ schema: { kind, id, mode, label, fields, uploadName, limits }, action, hidden, path }**；字段包括 name、label、type（text/textarea/select/multi/boolean 等）、required、value、choices、checkedValue。上传上限：8 个文件、单文件 20 MB、总量 40 MB。

### 保存与附件

saveRecord 重新 loadForm 后只接受 schema 中存在的字段名（值必须是基本类型或字符串数组），hidden 值由服务端原始表单带入（不提交 id）；无文件时用 URLSearchParams，有文件时用 FormData：文件转成 File 发送到表单的 uploadName（如 files[]），同时附 labels[] 文件名。文件名清掉路径/控制字符并截到 180 字；单文件/总量/数量均在 POST 前检查。POST 带原表单页 Referer、origin 和会话 cookie。结果交给 interpret()；成功时保留 id、load、locate、closeModal，新 id 依次取响应 id、响应 locate、kind 对应的 …-view-{id} 链接，避免把 bug-browse URL 里的 productID 误当新 id。返回值 **{ ok, kind, id, mode, action:'save', attached, ... }**。

### 工作区与权限

loadWorkspace 并发请求 /product-all.html 与 /project-browse.html，取 zui-create-dtable 属性里的配置 JSON（HTML entity 解码后在 node:vm 中求值，1.2 秒超时、禁止字符串/wasm 代码生成；$、jQuery、zui、moment 为 no-op stub）。只取 data 数组和 footPager.recTotal，归一出产品（名称、状态、活跃需求、未解决/总 Bug、描述等）与项目（进度、团队数、起止、模型、PM/PO）的摘要和禅道外链。产品/项目列表单侧 403 不再让整次 workspace 失败：该侧为空并在 warnings 中说明；401 或跳 user-login 才抛 session-expired。创建权限探测 GET 六类创建页（见 v0.6.0），302 user-deny / user-login 记 false、200 且有 form 记 true、其他异常记 null，5 分钟 WeakMap 缓存；返回 permissions 与 warnings（仅列表读取失败时产生），界面只显示读取失败警告。这里只读取默认第一页，暂不做翻页。

### 客户端体验

- 「新建」菜单按 permissions 隐藏明确无权的类型（权限未读到时只显示加载/错误，不闪现菜单）；任务在无 executionId 上下文时先要求输入执行 ID 再加载表单。
- 表单主区展示必填项 + 核心字段 + 文本域，其余进「更多字段 (N)」的 details；有 choices 的用 select/多选，选项文本取后端 `choice.label`（兼容旧 `text`），不直接显示 `value`；条目多时退为 input 提示；boolean 为复选框；文件区域支持点击与拖拽，列出文件名/大小/移除按钮。提交前提示缺失必填项，提交后关闭弹窗、显示「已保存到禅道 · #编号」提示并按类型刷新列表/详情/工作区。
- 产品/项目工作区弹窗以卡片展示摘要与操作（提需求、提 Bug、外链）；产品/项目的新建按钮与产品卡的提需求/提 Bug 都按 permissions 过滤；权限说明常显。v0.8.1 起不再为无创建权限堆叠「无权新建产品/项目」警告——入口已隐藏，说明已覆盖，只保留列表读取失败的 warning。
- 附件内容和输入只在本机与配置的禅道站点之间传输；表单 schema 与保存响应不写进 localStorage。
- 响应式：新建菜单 3→2 列，工作区/动态表单在 760px 容器或视口断点折为 1 列；应用外壳在 1199px 收成图标导航、820px 转为顶部横向标签（v0.17.0）。

### 尚未实现与验证边界

- v0.5 初始只做了创建、编辑、读取工作区与附件上传。v0.9.0 已补上详情工具栏驱动的 Bug 确认、需求评审/变更、任务开始/完成/暂停/继续/取消等表单动作；转发、删除、批量操作仍未实现。zentao_web_act 的 5 个 Agent 动作没有变化（面板的流程动作走 Host 专属路由）。
- 当前真实账号对 story/task/project/product 的创建被禅道 user-deny 拒绝；bug、feedback 的新建表单能读取，但真实提交/编辑/附件上传未执行。已用保存的真实 HTML 离线验证解析和保存行为，并用 JSDOM 预览走通 UI。
- v0.10.0 起支持部分动态联动（见下节），仍不执行任意页面 JS：未覆盖的条件字段显隐/联动仍由禅道服务端校验，初始无 choices 的字段退化为文本输入；工作区只含第一页。

## 权限与可执行操作（v0.6.0）

### 去掉角色入口，改读禅道的权限结果

同一账号在不同产品、项目和条目上的权限可以不同，按角色的固定入口不能代表 `common::hasPriv`。v0.6.0 删除了 `RoleStrip` 及相关文案/CSS；保留常用入口，但由当前账号在禅道的真实权限决定是否渲染。没有权限的入口与操作不显示；没有可执行操作时显示说明。本地不推断权限、不做绕过，最终仍以禅道服务端为准。

服务端权限来源只有两类，都是禅道自己按 `hasPriv` 渲染或响应的页面：

1. **创建权限（六个布尔值）**：`probePermissions` 对 bug/story/task/feedback/product/project 的创建页发 `GET`（`redirect:'manual'`）。302 到 `user-deny` 或 `user-login` → `false`，200 且含 `<form>` → `true`（HTML 含 user-deny 或没有 form 也记 `false`），其余异常 → `null`。结果为 `{bugCreate, storyCreate, taskCreate, feedbackCreate, productCreate, projectCreate}`，`POST /api/zentao-web/permissions` 可直接读取，5 分钟 WeakMap 缓存（按会话对象）。当前账号实测为 bug/feedback `true`，其余四项 `false`。
2. **逐条能力**：`lib/capabilities.mjs` 并发请求 `/{kind}-view-{id}.html` 与 `/action-comment-{kind}-{id}.html`。前者解析 `class` 含 `toolbar-item` 且有 `name` 的 `<a>`/`<button>` 取 `name`（这就是禅道 `buildOperateMenu` 经过 `hasPriv`、`isClickable`/对象状态、workflow 过滤后的工具栏）；后者只判断是否含 `<form>`，有则 `comment:true`。返回 `{actions, comment}`。**不能用 `commentEditable` 判断能否备注**——那是编辑已有评论（`action/editComment`）的字段。

### 接口与缓存

- `POST /api/zentao-web/list` 新参数 `withCapabilities:true`（面板的 list 请求会带）× `attachListCapabilities` 以最多 5 个并发为当前页每条附加 `capabilities`。单条失败降级 `{actions:[], comment:false, unavailable:true}`；`user-login`/401 向上抛出让 engine 重登。不传该参数（CLI、MCP/Agent 列表）不产生额外请求。
- `POST /api/zentao-web/detail` / `fetchDetail` 也返回同结构的 `capabilities`，用 `fresh` 重新读取，普通失败降级 unavailable，`session-expired` 继续抛。
- 逐条能力按 session 的 WeakMap + `kind:id` 缓存 2 分钟。`act` 成功和 `save` 成功（知道 id 时）调用 `invalidateItemCapabilities` 失效该条。缓存用于避免翻页/刷新时的重复 HTML 请求，不是权限判决本身。
- 权限信号来自 HTML 页面结构，不是稳定公开 API。禅道升级或页面结构漂移时解析为空，列表就退化为无按钮（严格不显示），不会误显示操作。

### 客户端门控

- `CREATE_PERMISSION_KEY` 把 kind 映射到权限键；`canCreateKind(permissions, kind)` 只在对应值明确为 `false` 时隐藏，`true` 和 `null`（探测异常、未能确认）都显示，点击后仍由禅道服务端拒绝并报错。`permissions` 尚未加载时没有可选项（`CreateMenu` 显示加载）；加载失败显示错误。`CreateMenu` 与 `WorkspaceDialog` 的「新建 / 提需求 / 提 Bug」共用这一规则。
- `ItemCard` 的快捷按钮 = 该 kind 的常见动作（bug: comment/assign/resolve；story/task: comment/assign）∩ 条目的 `capabilities`；`DetailView` 的「备注 / 指派 / 编辑 / 解决 / 关闭 / 重新激活」逐个用 `canUseCapability` 判定（`assign` ↔ `assignTo`，`comment` ↔ `capabilities.comment`，其余同名）。`openDetail` 拿回 fresh 的能力后，只有 `initialAction` 仍被允许才打开对应弹窗。没有可用操作时渲染 `noActions` 说明；v0.4 的「已完成只留备注」静态规则已移除（工具栏已按状态处理）。
- 创建卡片的描述去掉了「测试 / 研发」「产品」等角色化前缀；保留「新建菜单」「产品与项目」等通用入口和搜索/范围胶囊，不因权限化删减常用功能。

### 验证边界

- 4 项 `test/capabilities.test.mjs` 单测覆盖 toolbar 解析、缓存/失效、comment 页 user-deny 降级、user-login 会话过期、列表并发附加与单条失败隔离。`test/lifecycle.test.mjs` 更新为六类创建权限键与 10 次探测请求。
- 当前真实账号只验证了六类创建探测（bug/feedback true）、bug 详情 toolbar（实际为 testing 状态的 92482：assignTo/activate/edit/copy 等）与备注表单可读；没有对权限边界的写操作发真实 POST。
- 这次改造不动数据范围：列表/搜索/概览仍走 v0.4/v0.5 的禅道原生范围。v0.6.0 的写动作只有 comment/assign/resolve/close/activate；v0.9.0 另通过通用动作表单补齐确认、评审、变更和任务流程等，详见后文。

## 多账号管理（v0.7.0）

### 存储、迁移与边界

- `~/.zentao-web/config.json`（0600，目录 0700）扩展为 `accounts: [{ id, label, baseUrl, account, password }]` + `activeAccountId`；顶层 `baseUrl / account / password` 继续是当前账号的镜像，CLI、MCP 与旧调用方不用改。
- 账号 identity 是 `normalizeBaseInput(baseUrl) + '\0' + account`，同一 identity 只保留一份；重复保存返回 `zentao/account-duplicate`（409）。id 默认取 identity 的 sha256 前 16 位并加 `acc_` 前缀，编辑保留 id。
- `normalizeConfig` 把只有顶层三字段的旧配置在内存中迁移成一个账号并稳定 `activeAccountId`，下一次写入才落成新 schema。旧 `saveConfig` 仍按 identity upsert，缺省沿用已有/当前密码并激活该账号，因此现有 `zentao-web config` 也能新增或切换账号。
- `saveAccount` 新建必须带密码，编辑空密码保留已存密码；`switchAccount` 只切换 active；`deleteAccount` 删除 active 时按被删位置夹取相邻账号，删空则回到空配置。写入沿用进程内 Promise 串行化、临时文件 rename、chmod 0600，并发保存不会丢账号。
- 全局 DSH credential / 环境变量只有一个密码值，只作为当前账号没有已存密码时的回退，不按账号分份。账号各自密码只在本机 config.json；没有跨设备同步。

### Host 路由与切换

- `POST /api/zentao-web/state` 新增 `activeAccountId` 与 `accounts[]`（id/label/baseUrl/account/passwordConfigured/passwordStored），保留 `settings` 与 `passwordConfigured` 兼容旧客户端。
- 新增 `accounts/save`（`id?`, `label?`, `baseUrl`, `account`, `password?`, `activate?`）、`accounts/switch`（`id`）、`accounts/delete`（`id`）。保存/切换/删除后都调用 `engine.reset()` 清掉会话与站点/权限缓存，再返回最新 state；`zentao/account-not-found` 映射 404，`zentao/account-duplicate` 映射 409。
- 凭据优先级（当前账号）：账号自己的 config 密码 → DSH `ZENTAO_WEB_PASSWORD` → 环境变量。保存当前账号或切换成功后，已存密码会同步写入 `ctx.credentials`，供 CLI / MCP 复用同一 active 账号；写 credential 失败不影响 config 里的账号使用。
- 切换账号沿用设置保存的状态重置：detail/list/overview/permissions/tick 全部清空，list 与 overview 依赖整个 boot，permissions effect 增加 `activeAccountId` 依赖——不会沿用上一个账号的列表、权限或逐条能力。

### 账号管理界面

- 原单账号 SettingsForm 改为两栏管理器：左列已保存账号（显示名称或 account、账号 · host、当前 badge、切换/编辑/删除），右列添加或编辑表单（显示名称可选、禅道地址、账号、密码）。新账号与无已存密码的编辑必须填密码；删除需二次确认，删除当前账号提示会自动切换。
- 新增和编辑非当前账号的主按钮是「保存并切换」，编辑当前账号是「保存修改」。切换后自动请求 `test` 显示连接测试结果，但测试失败不回滚切换（与设置保存一致）。顶部 hero 显示当前账号的 host · account。
- 权限入口没有变成按账号配置的独立前端授权：切换只换会话身份；六类创建权限与逐条 capabilities 仍由禅道的页面响应重新探测，规则同 v0.6.0。

### 验证

- `test/store.test.mjs` 覆盖 legacy 迁移、identity 去重、增改切换删除、重复/缺密码/不存在校验、旧 saveConfig 兼容、并发串行写、0600 权限与密码回退顺序。
- JSDOM 预览的账号管理器流程：3 个演示账号 → 切到测试账号（新建入口变为缺陷/任务/产品）→ 新增临时账号（4 行、当前为临时账号）→ 删除当前临时账号（自动切到相邻账号）→ 编辑当前账号名称；`accounts/*`、`test`、permissions 重新读取均有断言，控制台错误为 0。
- 只做了离线存储、Host 路由/状态与 JSDOM 预览验证；没有在真实禅道的多个账号间验证切换或权限差异。

## 版本兼容层（v0.8.0）

### 策略

- 不比较版本号硬编码开关：先用 13.x 的现代路径，按响应的 `user-deny`、非 JSON 或结构缺失再回退；登录的 `WebSession.protocol` 标记当前会话为 `modern` 或 `legacy`，后续列表与工作区优先用对应路径。
- `WebSession.login` 保存登录页 HTML：若 `/user-refreshRandom.html` 不是纯数字，就用 `verifyRandFromHtml` 读取 hidden `verifyRand`；POST 成功后，13.x JSON `result=success` 记为 `modern`，11.x 的 `parent.location='...index.html'` 或 `za`/`zp` cookie（且无 alert）记为 `legacy`。
- `getJson` 把 HTTP 200 的 `user-deny` JS 跳转或 `body.load` 归一为 `zentao/forbidden`，避免把权限拒绝误报成「非 JSON」。

### 列表、能力与工作区

- 11.x 没有 `my-work-*` / `my-contribute-*`：`listMyWork` 回退到 `/my-{kind}-{filter}-lastEditedDate_desc-0-{pageSize}-{page}.json`（比 13.x 少一层 offset）。只对 `forbidden`、`unexpected-response`、`not-found` 回退；总数取 `data.pager.recTotal`，行字段 `productTitle` 回退到 `productName`。
- 11.x 没有 `toolbar-item`：`parseLegacyToolbar` 在 `.main-actions` 区域内读 `<a>` 的 href，方法名取 `?m=&f=` 的 `f` 或 `{module}-{method}-{id}.html` 的 `{method}`；跳过 `id=back` 与 `disabled`。`loadItemCapabilities` 把新旧两种按钮名字合并去重，备注仍以 `action-comment-*.html` 的表单探测为准。
- 11.x 产品页有 `productList` 普通表，项目页用 `/project-all.html` 的 `projectList` 表。`parseLegacyProducts` / `parseLegacyProjects` 从 `data-id` 取 id、名字取单元格链接、统计取列索引；项目状态取 `status-*` class（排除 `status-project`），进度取 `aria-valuenow` 或百分比文本，total 取排序链接里的 recTotal；没有旧表时保留原来的 `unexpected-response`。项目 url 用旧表链接生成 `/project-view-{id}.html`。
- `probePermissions` 不变：11.x 无 feedback 模块的 PHP fatal 页没有表单，所以 feedbackCreate 为 false；11.x `/project-browse.html` 会 302，旧路径直接取 `/project-all.html`。

### 表单候选

- 11.x bug 创建页同时有 `formSettingForm`（自定义字段弹窗）和无 action 的 `dataform`；原 `extract` 看 action 里含 `/bug-` 先命中弹窗。现在按候选打分：控件数量为基础分，`id=dataform` 与 `main-form` 各 +40，action 含 `/{kind}-` 且非 custom +20，`custom-ajax`/`formSettingForm` −100，search 表单 −30，取最高分。单表单 fixture 不受影响。

### 验证与边界

- `test/legacy.test.mjs` 12 项覆盖 verifyRand 回退、两种登录成功判定、user-deny 归一、旧列表路径与字段、旧工具栏、旧工作区表与权限、dataform 选择；全量 `node --test` 77 项（76 通过、1 项 live 默认 skip）。
- 真实 11.2 只读联调（另用 `protocol=legacy` 的登录会话）：story reviewBy 5 条、story #6 详情及空能力、产品/项目旧表（total 17 / 10、当前页各 10 行）、六类权限仅 bugCreate=true、bug 创建页 18 字段并选到 dataform，均已核对。
- DSH 宿主重载 v0.8.0 后，用 `zentao_web_list` / `zentao_web_get` 对 11.2 当前账号复验成功（reviewBy 5 条、bug assignedTo 0、story #6 可读且能力为空）；未执行写操作。
- 尚未在该 11.2 实例执行新建、编辑、评论、指派等真实写操作；只有 biz13.0 与 11.2 两个真实实例的验证证据，未逐一覆盖全部历史版本。未知页面结构会明确报错或退化为无能力，不会猜权限。

## 列表时间顺序与选项 label（v0.8.2）

- 列表请求的 orderBy 从 `id_desc` 改为 `lastEditedDate_desc`，`listMyWork` 归一化后再用 `compareNewestFirst` 排一次；`searchMyWork` 复用同一比较器。真实 11.2 的 `story reviewBy` 返回顺序由旧的 6/5/4/3/2 变为 `3 → 6 → 4 → 2 → 5`（`lastEditedDate` 从新到旧）。旧的 `openedDate_desc` 等参数实测不生效，只能用 ZenTao 支持的 `lastEditedDate_desc`。
- 表单后端 choices 一直是 `{ value, label }`（来自 option 文本或 picker `item.label`），但 v0.8.1 客户端的 FormField 只读 `choice.text`，导致页面所有下拉框退回显示 `value`（如 0、12、17）。v0.8.2 的 `choiceText` 优先 `choice.label`、兼容旧 `text`；普通 select 和多选共用它；预览 mock 从 `text` 改为 `label`，并断言「代码错误」「资产安全管理系统」等名称。

## 动态字段联动（v0.10.0）

- 新建 Bug/需求切换 `product` 后，FormDialog 用新 productId 重读 `form`，用序号防较早回包覆盖；按字段名保留已填值，select/multi 只保留仍在新 choices 里的旧值（新产品的默认值落在缺失项）。只对 Bug/需求新建生效；编辑表单和流程动作表单不受影响。
- 11.x 新建任务 `loadForm` 调用 `hydrateLegacyTaskForm`：优先取 `executionId`，没有时取表单 `project` 字段值；并行请求 `tree-ajaxGetOptionMenu-{id}-task.html` 和 `story-ajaxGetProjectStories-{id}-0-0-0.html`，把返回的选择项包成 `<form>` 交给 `extract()`。替换原 module choices，有多个选项的 story 字段插到 module 后；AJAX 失败或不是 legacy 不影响原表单。
- 实测：11.2 项目 33/32/28/27/22 的模块 AJAX 分别有 5/6/17/24/6 个选项，项目 37 仅 `/`；所测项目 story 响应均只有空选项（不添加字段）。界面不执行 JS，仅执行这些已知联动。
- 验证：`test/legacy.test.mjs` 新增该 AJAX hydration 用例（现在 11 项）；全量 77 项（76 通过、1 项 live 默认 skip）；JSDOM 预览从产品 11 切到 12 后再切回，断言「安全基线模块」出现、标题已填值保留、控制台错误 0。

## 通用流程动作表单（v0.9.0 / v0.9.1）

- `lib/action-forms.mjs` 的白名单：bug `confirm` / `confirmBug`，story `review` / `change` / `close` / `activate`，task `start` / `finish` / `pause` / `restart` / `cancel` / `close` / `activate` / `recordEstimate`。先读取 `/{kind}-view-{id}.html`，用 `parseToolbar`（13.x）或 `parseLegacyToolbar`（11.x）找到与 action 同名的 href；href 必须同源且在当前站点 webRoot 内。详情页没给的 action 返回 `zentao/forbidden`，白名单之外一律 `zentao/bad-request`。
- v0.9.1 增加 task `recordEstimate`（记录工时）：表单的 3 行重复项使用 `dates[n]`、`consumed[n]`、`left[n]`、`work[n]` 和隐藏 `id[n]`；保存时允许带索引的 hidden 名，标签回退按去掉 `[n]` 后的字段名映射（日期 / 已消耗工时 / 剩余工时 / 工作内容）。
- `loadActionForm` 以 `redirect: manual` GET 这个 href，检查 user-login / user-deny / HTTP，再把页面交给 `extract()`：字段名、默认值、选项、hidden、uploadName 全部沿用现有表单解析，返回 `schema.mode="action"`、`schema.action`、`path=href`。11.2 动作表单的字段标签在 `<th>` 中，`tableFieldLabels` 会为控件补上中文名（如“我的工时”）。
- `saveActionForm` 重新读表单取最新 hidden/default；`validateValues` 只保留 schema 字段，hidden 原样带回（不提交 id），`appendField` 处理多选/复选框，附件仍用 base64 → File / files[] multipart；提交到 form.action（或读到的 href）后走统一 `interpret()`，返回 `{ ok, kind, id, mode:"action", action }`。engine 成功后清除该条 capability 缓存。
- UI 在 `DetailView` 中按 `capabilities.actions` 增加 confirm / confirmBug / review / change / start / finish / pause / restart / cancel 及需求/任务的 close / activate 按钮（白名单与后端一致），点击后同一 `FormDialog` 走 `actionForm` / `actionSave` Host 路由，保存后重读详情并刷新列表；原五个专用动作仍走 `ActionDialog`。`zentao_web_act` 未扩充，仍只有五个 Agent 动作。
- 验证：`test/action-forms.test.mjs` 5 项覆盖 task start 真实结构表单读取（值、表头 label、hidden）、保存 URLSearchParams、13.x toolbar-item 的 Bug confirm 链接、界面未提供或白名单外动作被拒，以及 recordEstimate 的多行 dates[n]/consumed[n]/left[n]/work[n] 字段和隐藏 id[n]；全量 `node --test` 77 项（76 通过、1 项 live 默认 skip）。当前 11.2 账号没有这些动作权限，未做真实写入；动态 JS 联动仍未执行；删除、批量、转发等不在白名单。 JSDOM 预览新增确认动作：从带 `confirm` 能力的缺陷详情按钮打开动作表单，断言「指派给 / 类型 / 备注」字段，再取消；控制台错误 0，5 张含确认按钮的截图同步更新。

## 常用场景回归（v0.10.1）

- `test/common-scenarios.test.mjs` 6 项，用一条可重复的内存 `fetchImpl` 串联：首次登录、会话复用、`resolveConfig` 账号变化后重新登录、`reset()` 清站点与 session、`engine.test()` 强制新鲜登录、列表 302 user-login 后自动重登重试一次、`withCapabilities` + 详情归一化 + `engine.act(assign)` 写回。另覆盖缺 URL/凭据、未知 action、resolveSite 认证/HTTP 错误、登录被拒，以及 `render.mjs` 与 `tool-defs` 的列表/详情/动作/搜索截断文本。
- 结果：全量 `node --test` 77 项（76 通过、1 项 live 默认 skip）；带 coverage 为 lines 93.60%（前 87.57%）、funcs 84.59%（前 78.00%）、branch 69.46%（前 69.92%，分母随新增分支变化）。

## 列表页内筛选与工作区搜索（v0.11.0）

- `Panel` 新增 `pageFilter` 状态（all/open/done/overdue/high），在 `list.items` 上按 `FINISHED`、`isOverdue` 和 `pri<=2` 做派生过滤；`useEffect` 在 kind/filter/searchQuery/page 变化时重置为 all。它不改变服务端分页与统计卡，筛选结果是当前页的展示子集。
- `WorkspaceDialog` 新增搜索框，按 name/desc/code/PM/PO 过滤已加载的 items；切换产品/项目 tab 时清空 query；v0.13.0 起 11.x 可通过 pager 翻页，搜索仍只筛已加载页。
- 验证：JSDOM 预览切「未完成」后 5 条变 3 条，切「全部」恢复；工作区搜索「基线」后 3 张产品卡变 1 张，清空后恢复，控制台错误 0。全量测试数不变（70 项，69 通过、1 项 live skip）。

## 当前页批量操作（v0.12.0）

- `ItemCard` 增加 `ztw-item-check` 复选框和全选/清空控制；选择状态是 `Set<kind:id>`，kind/filter/searchQuery/page/pageFilter 变化时清空。初始「全选本页」只选当前 `filteredItems`。批量操作条仅显示所有选中条目 `capabilities` 都允许的动作：Bug 为 comment/assign/resolve/close/activate，需求/任务为 comment/assign。
- `runBatchAction` 复用 `ActionDialog` 的字段，按选中顺序依次调用 `api("act")`。指派时每条需求补自己的 status、每条任务补自己的 executionId；任意一条失败立即停止，成功 N 条会清空选择并刷新列表，部分成功在 notice 显示 N/M 和首个错误。没有新增服务端批量接口。
- 验证：JSDOM 预览勾选 52031/52018 两条缺陷打开「备注 · 缺陷 ×2」，提交「批量回归测试备注」后产生两条 action=comment 请求，弹窗关闭并出现「批量操作完成」；控制台错误 0。

## 工作区服务端翻页（v0.13.0）

- 11.x 页面底部有 `<ul class="pager" data-rec-total data-rec-per-page data-page data-link-creator>`；`legacyPager` 解析这些属性，`legacyPagedHref` 将 `{recPerPage}` / `{page}` 替换后转为同站点 URL。`loadWorkspace(session,{productPage,projectPage})` 先取第一页读模板，再请求目标页；返回各项 `page` / `pageTotal`。
- engine.workspace(options) 与 Host 的 workspace 路由接收 productPage/projectPage；`WorkspaceDialog` 维护按 tab 的页码并复用 Pager，翻页时清空搜索词。13.x dtable 不返回此 pager 元数据，保持 page 1 / pageTotal 1。
- 验证：`test/legacy.test.mjs` 新增翻页用例（现在 12 项），断言 page=2/pageTotal=2/call URL；全量 77 项（76 通过、1 项 live 默认 skip）；JSDOM 预览无错误，workspace 截图更新。

## 删除操作（v0.14.0）

- `deleteItem`（actions.mjs）沿用统一 `interpret`：legacy 的 URL 加 `?confirm=yes`；task legacy 为 `/task-delete-{projectId}-{id}.html`；13.x bug/task 为 `/{kind}-delete-{id}.html`，story 仍带 confirm。成功由真实响应判定，失败抛 typed error。
- detail `capabilities.actions` 含 delete 才显示按钮；ActionDialog 隐藏备注框、显示不可恢复警告，任务 payload 带 normalized `projectId`（normalizeItem 新增字段）和 executionId。engine.performAction 增加 delete case 并清缓存；UI 成功后回列表刷新。Agent tool 的 ACT_VALUES 未改。
- 验证：`test/delete-action.test.mjs` 2 项，全量 77 项（76 通过、1 项 live 默认 skip）。未在真实禅道执行删除。

## DSH 0.4 兼容（v0.14.1）

- DSH 运行版本 0.4.0-rc.1 拒载了旧声明 `^0.3.0-rc.5`。按 0.4.0 的升级指南检查插件使用面（工具注册、slots、locale、connection、credentials）后判断为 stale declaration，只更新 `engines.dsh` 为 `^0.4.0-rc.1`，未申请版本豁免。
- 重新启用后 list_bundles 的 error 消失；工具注册回来，`zentao_web_list` 对当前 11.2 账号返回 total 5。

## 错误提示可操作化（v0.14.2）

- `lib/web.mjs` 新增 `httpFailureMessage(status, what)`：404 提示检查 `/zentao` 或 `/biz` 子路径；401/403 提示检查站点访问权限；502/503/504 提示站点暂时不可用并可在设置切换禅道账号；其他 HTTP 状态给出检查地址/网络的通用说明。`resolveSite`、`WebSession.login` 与 `getJson` 改用该说明；`raw` 的超时/网络错误附检查网络/VPN/地址的文字，原 `zentao/http-error`/details.status 不变。
- `test/common-scenarios.test.mjs` 增加 502 与 404 友好文字断言；全量 77 项（76 通过、1 项 live skip）。

## 插件自更新（v0.15.0）

- `lib/updater.mjs`：`parseVersion`/`compareVersions` 处理 semver 与预发布版；`latestTagFromRefs` 解析 `git ls-remote --tags --refs origin refs/tags/v*`；`checkForUpdate` 只读比较当前 `package.json` 版本与最新 tag。
- `applyUpdate(version)`：目标必须更新于当前版本；`git status --porcelain` 非空则拒绝（update-dirty）；`git fetch --tags --force origin` → 校验 tag → `git merge --ff-only refs/tags/vX` → 核对 package.json 版本。它只适用于当前 `link:` git 检出安装。
- `index.js` 的 Host 路由 `update/check`/`update/apply` 在 apply 后延迟调用 `pluginManager.setBundleEnabled` 禁用/启用实现重载，并返回 `reloading`；`inject` 增加 `pluginManager`。
- 设置页 `SettingsForm` 自动检查更新，显示当前版本；有更新时提供「立即更新 / 暂不更新」，apply 后 1.6s 刷新页面。`state.version` 来自 host state。
- 验证：`test/updater.test.mjs` 4 项；全量 77 项（76 通过、1 项 live 默认 skip）。JSDOM 预览设置页在无新版本时显示「已是最新版本」，控制台错误 0。

## 详情历史附件（v0.15.1）

- 13.x `actionModel->getList` 会为每个 action 挂 `files`（`file->groupByObjectID("comment", actionIDs)`），11.x 同; 原 `fetchDetail` 丢弃了它。现在异常/普通 action 的 `files` 统一为 `{id,name,extension,size,url}` 并随 history 返回（兼容数组/对象 map、字段 title/name/oldName）。
- 客户端 Timeline 在每条 comment 下渲染 `.ztw-tl-files a.ztw-tl-file` 链接，target blank，使用 file.url 或 `/file-download-{id}.html`；comment 为空时附件仍显示。
- 验证：`test/common-scenarios.test.mjs` 详情 fixture 增加 file map，断言 history[0].files；JSDOM 预览给 HISTORY 添加「现场截图.png」并断言 `HISTORY_ATTACHMENT`，控制台错误 0。全量 77 项（76 通过、1 项 live skip）。

## 顶部账号快捷切换（v0.15.2）

- Panel 顶部 `.ztw-conn` 改为 `ztw-accountmenu` 内的 button：主文本用 `accounts` 里当前项的 `label || account`，再拼账号；完整 baseUrl 放进 title。下拉菜单列出 `boot.accounts`，含当前标记及 `account · host` 次要文字。
- 点选账号调用 `accounts/switch` 后复用 `resetForAccountChange` 清空详情/列表/概览/权限等状态，并显示切换提示；点击菜单外部会关闭。`SettingsForm` 原有切换逻辑不变。
- 验证：JSDOM 预览断言顶部显示「主账号」而非原始 host、点开菜单有 3 个账号项，切到测试账号并切回主账号后 overview 重新加载，控制台错误 0。全量 77 项（76 通过、1 项 live skip）。

## 浏览位置、类型标签与完成时间（v0.15.3）

- `client/client.js` 用 `dsh-zentao-web:view:v1` 保存 `{ kind, filter, searchQuery, page, pageFilter, detail: { kind, id } }`；通过 `window.localStorage`（不可用时安全降级）读写，首次挂载用快照初始化 state，并只在 `boot.passwordConfigured` 后允许保存。
- 原有的「页签/范围/搜索/页码变化时重置当前页筛选和批量选择」effect 由 `scopeResetRef` 跳过首次运行，避免恢复的 `pageFilter` 被立刻清空；之后的变化仍按原行为重置。`resumedDetailRef` 确保快照里的详情只自动打开一次，详情请求失败时显示错误而不阻塞列表。
- 切换账号沿用 `resetForAccountChange`，清空详情、列表和权限缓存，下一次快照不会带上旧账号的详情。
- `ItemCard`（概览与列表共用）优先取 `closedDate || finishedDate || resolvedDate` 显示「完成于」（日期），详情事实栏新增「完成时间」并显示到秒；`lib/work.mjs` 的 `normalizeItem` 透传 `closedDate` / `finishedDate`。类型标签使用中文「缺陷/需求/任务」。
- 验证：`test/unit.test.mjs` 断言字段透传与客户端关键源码；JSDOM 预览用 `root.unmount()` 后重新挂载模拟刷新，断言详情自动恢复到 #52031、列表恢复「需求 → 未完成」、概览类型为「缺陷/需求」、关闭需求卡片含「完成于 2026-12-19」且详情含完成时间，控制台错误 0。全量 78 项（77 通过、1 项 live skip）。

## 宽屏主从分栏与窄屏回退（v0.16.0）

- `Panel` 不再在 `detail` / `detailLoading` 时提前 `return frame(DetailView…)`，而是始终渲染 `.ztw-workspace`：左侧 `.ztw-master` 保留工具栏、概览/列表内容，右侧 `.ztw-detailpane` 承载 `DetailView`、加载态或错误态（带重试）。
- `detailTarget` 记录当前选中项，驱动 `ItemCard` 的 `active` / `.ztw-item-active` / `aria-current`；`detailRequestRef` 作为请求序号丢弃过期响应，避免快速点选或关闭后旧响应覆盖新状态。
- `.ztw-shell` 最大宽度从 1160px 放宽到 1480px；`.ztw-root` 仍是命名容器 `ztw-panel`。`@container ztw-panel (min-width: 1000px)` 时 `.ztw-workspace.ztw-has-detail` 使用 `0.95fr / 1.25fr` 双列，详情 `.ztw-detailpane` `position: sticky; top: 0; max-height: var(--ztw-detail-height); overflow: auto`；`--ztw-detail-height` 由 `ResizeObserver` 按根容器高度写入。
- `@container ztw-panel (max-width: 999px)` 时隐藏 `.ztw-master`，显示详情栏里的 `.ztw-detailback`（返回列表）并隐藏 `.ztw-detailclose`；错误/加载态同样带返回/关闭按钮。宽屏默认显示「关闭详情」并隐藏返回按钮。
- 切换页签、筛选、搜索、页码或切换账号时立即 `closeDetail()`，并通过 `scopeResetRef` effect 兜底清理；详情 pane 自身在切换条目时滚回顶部。
- 验证：`test/unit.test.mjs` 增加静态回归；JSDOM 预览断言 `.ztw-workspace.ztw-has-detail` 同时含 `.ztw-master` 与 `.ztw-detailpane`、当前卡片 `.ztw-item-active` 含 #52031、关闭后详情面板消失，并生成 `/tmp/ztw-preview/split-detail-narrow.png`（900px）人工确认窄屏回退；全量 79 项（78 通过、1 项 live skip），控制台错误 0。

## 整体视觉系统与应用外壳（v0.17.0）

- 视觉基线：按 `/ui-ux-pro-max` 检索到的 Swiss / minimal 企业风格与 Productivity Tool 方向重构全部界面，而不是只改当前页。移除了 `.ztw-root` 的径向渐变背景、品牌标与卡片渐变、`herocard` 光斑和统计卡装饰性圆/after 伪元素；表面统一细边框、6–10px 小圆角，`--ztw-shadow` 只用于账号浮层和弹窗，卡片/面板以边框建立层级。
- 应用外壳：`.ztw-shell` 最大宽度 **1680px** 并居中、横向 padding 为 `clamp(12px, 1.5vw, 16px)`（v0.17.6 进一步收紧左右留白）。v0.17.5 修复全局 `.ztw-tabs { align-self: flex-start }` 泄漏到侧栏导致标签只占约 70px 的问题：`.ztw-side .ztw-tabs` 现在 `width: 100%; align-self: stretch`，选中背景与点击区铺满整列（v0.17.6 该列收窄为 108px），视觉上消除导航与主内容之间的空白；820px 以下横向标签栏仍为 `width: auto; align-self: flex-start`。`.ztw-body` 侧栏列 **108px**、栏距 **10px**、顶部间距 14px；导航项高 36px、字号 12.5px、padding 0 8px。v0.17.6 将 1440px 预览的主内容左边缘从 x=196 移到约 x=134（左移 62px），内容区因此获得更多宽度。左右分栏的 master/detail 内边距保持 18px；内容从 `<hero><children>` 改为 `<hero><ztw-body><ztw-side><ztw-main>`；侧栏标签来自 `TAB_VALUES`（概览/缺陷/需求/任务），高亮用 2px accent 内嵌线。`@container ztw-panel (max-width: 1199px)` 将侧栏收为 54px 图标轨并隐藏文字，标签按钮带 `title`/`aria-label`；`@container ztw-panel (max-width: 820px)` 改为顶部横向滚动标签。工具栏只保留范围筛选、搜索与分页。
- 统计与列表：`ztw-stats` 从多张独立卡片改为单条分段统计带，`ztw-ovstats` 5 列；`.ztw-master` 设为命名容器，`@container ztw-master (max-width: 620px)` 在左右分栏时把统计改为 2 列、最后一个奇数卡跨两列；列表改为一个带边框的紧凑行容器，条目用类型图标色块 + 细分割线，活跃项用 accent 左侧线；快捷动作改为 inline-flex 小按钮。
- 详情、表单与弹窗：详情事实网格、操作条、描述/时间线面板、设置账号区、新建/编辑表单、动作弹窗、产品/项目工作区、账号菜单全部换成同一套按钮/输入框/分段控件/徽标语言；弹窗头部与底部 sticky，长表单保持提交按钮可见；下拉、文件区域与更多字段区域统一为 6–8px 圆角与细虚线边框。
- 主题与可访问性：颜色全部继续取 DSH 令牌并带 fallback；小号三级文字 fallback 从 #868d99 调整为 #6b7280（白底对比度 > 4.5:1），深浅两套主题在预览中分别核对；按钮最小高度 34px、快捷动作 24px，focus-visible 2px accent ring，保留 44px 行高节奏与 `prefers-reduced-motion` 停机动画。
- 验证：`test/unit.test.mjs` 增加 v0.17.0 静态回归，覆盖 app shell、图标导航与顶部标签断点、主列统计折行、可访问标签、对比度 fallback、无 `radial-gradient`；JSDOM 预览断言 `.ztw-body`/`.ztw-side`/`.ztw-main` 与四个标签存在且带标题，输出 600px/900px、深色概览与深色详情、账号菜单截图，控制台错误 0；全量 80 项（79 通过、1 项 live skip）。

## 设计参考

- 用户提供的 ZenPilot「禅道领航」工作台设计图（1910×985）可作为设计来源，但原图包含内网地址和用户名，不能入库。脱敏版保存在 `docs/design/reference-zenpilot.png`（敏感区域以不透明色块覆盖），保留要点见 `docs/design/README.md`。
- 采纳：顶部 KPI 卡、类型 tab + 范围胶囊、`/` 搜索、列表行内快捷操作、主从式详情、逾期/高优/截断状态提示。图标全部是内联 SVG，未引入第三方图标或字体资源；所有颜色均映射 DSH 设计令牌并带 fallback。
- 全部 24 张演示截图见 `docs/screenshots/README.md`（新增深色/移动端概览）。

## 安全

- 密码只存在 `~/.zentao-web/config.json`（0600，目录 0700）与 DSH credentials（`ZENTAO_WEB_PASSWORD`），日志与工具输出里不打印；`state` 只暴露 `passwordConfigured` / `passwordStored` 布尔值，不返回密码。
- 写操作：UI 有确认对话框；Agent 工具要求 `user_confirmed===true`，否则 `zentao/needs-confirmation`。
- 请求只发往用户填写的禅道站点；没有遥测。
