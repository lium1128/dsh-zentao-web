# dsh-zentao-web — 观止（Vantage）

一套核心，多个宿主：**DSH 插件**（面板 + 3 个 Agent 工具）、**MCP server**（Codex、WorkBuddy 等）、**CLI**（任意能跑命令行的 agent 或脚本）。

它不用禅道 REST v2，而是走**禅道自己的网页会话**：从登录页读取 `webRoot`（能自动识别 `/biz`、`/zentao` 这类子路径），按版本选择 verifyRand 登录方式，用 cookie 会话，再调用禅道 Web UI 的 JSON 接口。这条路线已在 **禅道 biz13.0 与 11.2** 上实测可用，而 REST v2 的 `/my/*` 会 403。

## 界面

![我的工作概览（演示数据）](docs/screenshots/overview.png)

![搜索「登录」：同时覆盖我的工作与我的贡献（演示数据）](docs/screenshots/search.png)

![需求「由我关闭」已完成范围（演示数据）](docs/screenshots/story-closed.png)

![缺陷详情与操作条（演示数据）](docs/screenshots/detail.png)

![备注确认弹窗（演示数据）](docs/screenshots/dialog.png)

![新建菜单：当前账号有权限的记录类型（演示数据）](docs/screenshots/create-menu.png)

![产品与项目工作区（演示数据）](docs/screenshots/workspace.png)

![动态新建表单：字段与上传方式来自禅道（演示数据）](docs/screenshots/create-form.png)

![编辑缺陷（演示数据）](docs/screenshots/edit-form.png)

![禅道账号管理：保存多个账号并随时切换（演示数据）](docs/screenshots/settings.png)

![切换账号后，新建入口按新账号权限刷新（演示数据）](docs/screenshots/account-permissions.png)

> 以上为 1440px 演示数据。全部 24 张界面图见 [`docs/screenshots/`](docs/screenshots/README.md)，用户提供的参考设计图（已脱敏）见 [`docs/design/`](docs/design/README.md)。面板使用 DSH 宿主设计令牌并保留 fallback，已按明暗两套主题核对。布局用容器查询随宿主宽度自适应：顶部品牌栏 + 左侧工作区导航，侧栏在 1200px 以下收成图标导航、820px 以下转为顶部横向标签；容器宽于 1000px 时列表与详情左右并排、详情独立滚动；窄于 1000px 时回到单页详情并保留返回列表；760px 以下统计卡、详情与表单继续折行。

## 能力

| 能力 | 说明 |
| --- | --- |
| 登录 | 禅道地址可只填域名；自动识别 webRoot；13.x 走 AJAX verifyRand，11.x 回退登录页 hidden `verifyRand`，均为 `md5(md5(pw)+verifyRand)` 网页登录 |
| 版本兼容 | 按响应探测并在 13.x / 11.x 协议间回退：登录、`my-*` 列表、详情 `.main-actions` 工具栏、旧式产品/项目表与动态表单 |
| 我的工作 | 禅道 13「我的地盘」的原生范围：缺陷/任务只有指派给我（assignedTo）；需求是指派给我（assignedTo）与待我评审（reviewBy）；列表按最后更新时间倒序，最新在前 |
| 已完成 | 「我的贡献」中的完成类范围（`scope=contribute`）：缺陷 `resolvedBy` / `closedBy`、需求 `closedBy` / `reviewedBy`、任务 `finishedBy` / `closedBy`；同样按最后更新时间倒序 |
| 搜索 | 按标题关键词或编号（如 `#12345`）搜索该类型的「我的工作 + 我的贡献」；每个范围最多扫描 500 条，界面显示已扫描/总数/是否截断；结果按最后更新时间倒序 |
| 概览 | 汇总四个原生桶：指派给我、待我评审、已逾期、3 天内到期、高优 P1–P2；按 逾期 → 优先级 → 截止日 排出优先队列（最多 12 条） |
| 详情 | 描述、状态、负责人、时间、最近 40 条动态（actions）；宽屏主从左右分栏，选中项高亮，窄屏保留返回列表 |
| 写 | 基础五种：备注（bug/story/task）、指派、解决 Bug、关闭 Bug、重新激活 Bug；v0.9.0 按详情工具栏与禅道真实动作表单补齐 Bug 确认、需求评审/变更/关闭/激活、任务开始/完成/暂停/继续/取消/关闭/激活/记录工时 |
| 快捷操作 | 列表卡片按该条目的服务端能力直接 备注 / 指派 / 解决（仅显示有权且当前状态可用的动作），`/` 聚焦搜索框 |
| 工作区 | 右上「产品与项目」列出产品/项目摘要与统计；新建入口和从产品卡提需求/提 Bug 均按权限显示，或外链打开禅道页面 |
| 新建与编辑 | 右上「新建」菜单只列出禅道允许当前账号新建的类型（缺陷、需求、任务、反馈、产品、项目六类）；详情内可编辑。字段、必填、选项和上传字段从禅道当前表单 HTML 解析；下拉选项显示禅道给出的业务名称，而不是数值 ID；新建时切换产品会重读该产品的联动字段，11.x 任务会补加载模块/需求选项 |
| 附件 | 表单内可选择或拖放文件，最多 8 个、单文件 ≤20 MB、总量 ≤40 MB；以 multipart 提交给禅道 |
| 账号管理 | 保存多个禅道账号（显示名称、地址、账号、密码），随时切换、编辑或删除；切换会重置会话缓存，并按当前账号的权限重新读取新建入口、列表与概览 |
| 权限 | 不按角色入口；启动时探测六类创建页，列表/详情按该条目的服务端工具栏（hasPriv + 状态）与备注表单探测结果渲染操作，无可用操作时明确提示 |
| 确认 | UI 弹窗确认；Agent 工具必须 `user_confirmed=true` 才执行 |
| 多宿主 | DSH 面板 + 工具；MCP stdio server；CLI |

### ZenTao 版本兼容（v0.8.0）

插件不复用固定版本号判断界面结构，而是按禅道返回的页面自动选择协议：13.x 的 `user-refreshRandom.html` 数字 verifyRand、`my-work-*` 列表、`toolbar-item` 工具栏、`zui-create-dtable` 工作区与带 `action` 的 `dataform`；11.x 的登录页 hidden `verifyRand` 与 HTML 跳转登录结果、`my-<kind>-<filter>-...json` 列表（`productTitle`）、详情 `.main-actions` 链接、`/project-all.html` 的 `productList` / `projectList` 普通表，以及没有 `action` 属性的旧式 `dataform`。协议标记在当前会话内缓存；未识别的页面结构会明确报错，不静默返回错误数据。当前只在 **biz13.0 与 11.2** 两个真实实例上验证，不代表已逐一覆盖禅道全部历史版本。

### 列表排序与选项名称（v0.8.2）

- 「我的工作」「我的贡献」列表请求排序改为 `lastEditedDate_desc`；回包后再按 `lastEditedDate`（缺失时退回 `openedDate` / `assignedDate` 等）降序排一次，同时间按 id 倒序，分页也按此顺序。搜索沿用同一比较器。
- 修复下拉框只读取 `choice.text` 而忽略后端 `choice.label` 的问题：普通 select 与多选都显示禅道选项名称，不再出现 0、12、17 之类的裸 ID。JSDOM 预览也改用真实 `label` 契约并断言选项文本。

### 流程动作补齐（v0.9.0）

v0.9.0 把详情页里禅道已经允许的动作变成可提交的动作：Bug 支持 `confirm` / `confirmBug`（确认缺陷），需求支持 `review`（评审）、`change`（变更）、`close`、`activate`，任务支持 `start`、`finish`、`pause`、`restart`、`cancel`、`close`、`activate`、`recordEstimate`。点击后读取该动作在禅道当前状态/权限下给出的**真实表单**，沿用动态表单组件渲染并提交；成功后会清缓存并刷新详情和列表。

v0.9.1 增加任务的 `recordEstimate`（记录工时）：支持 `dates[n]`、`consumed[n]`、`left[n]`、`work[n]` 以及隐藏 `id[n]` 的重复行提交。

### 动态字段联动（v0.10.0）

- Bug/需求新建表单切换 `product` 时，会用新 productId 重新读取禅道表单并刷新该产品的模块等选项；按字段名保留用户已填内容，仅丢弃已不对应新选项的旧选项值。
- 11.x 新建任务加载后，服务端按执行/项目 ID 调禅道自己的 AJAX 接口补齐模块菜单和相关需求选择；失败的联动不会影响原表单。只执行已知联动，不执行任意页面 JS，其他条件字段的显隐和 13.x 的 JS 数据加载仍未覆盖。

动作链接只接受当前站点 webRoot 内的地址，并且必须来自详情页 hasPriv/状态过滤后的工具栏；删除、批量、转发、关联等动作没有进入白名单。`zentao_web_act` 仍只有原来的五个 Agent 动作。字段仍由禅道当前表单决定，不执行页面 JS 联动。

### 列表页内筛选与工作区搜索（v0.11.0）

- 列表在统计卡上方增加「全部 / 未完成 / 已结束 / 已逾期 / 高优」快速筛选；只筛选当前页，切换类型、范围、搜索词或页码会回到「全部」。
- 产品与项目工作区增加搜索框，按名称、描述、代号、PM、PO 过滤已经加载的条目；切换 tab 会清空搜索。仍未做服务端翻页，完整列表请回禅道。

### 批量操作（v0.12.0）

- 列表卡片新增勾选框和「全选本页 / 清空选择」；选中后显示批量操作条，只展示所有选中条目都拥有的动作：Bug 支持备注、指派、解决、关闭、重新激活，需求/任务支持备注、指派。
- 批量动作复用各单条动作弹窗的字段，按当前选中顺序逐条调用现有写接口。某一条失败就停止后续并显示已完成数量；成功后清空选择并刷新列表。不会跨页保留选择。

### 工作区服务端翻页（v0.13.0）

- 11.x 产品/项目列表读取禅道自身的 pager 元数据（data-rec-total / data-rec-per-page / data-page / data-link-creator），由 `data-link-creator` 的 `{recPerPage}`、`{page}` 生成同站点翻页 URL；`loadWorkspace(session, { productPage, projectPage })` 返回 page / pageTotal。
- 工作区对话框按产品/项目 tab 维护页码，复用现有分页器；翻页时清空工作区搜索词。13.x 的 dtable 暂无可用的翻页链接，仍只显示第一页。

### 删除操作（v0.14.0）

- 详情页在 `capabilities.actions` 含 `delete` 时显示「删除」按钮；点击后弹窗会显示「删除后不可恢复，请再次确认。」。删除成功后返回列表并刷新，不保留已删除详情。
- 11.x 使用禅道 `?confirm=yes` 路径，任务带 `projectID-taskID`；13.x Bug/任务不带 confirm、需求仍要 `confirm=yes`。API 路径为 `zentao_web_act` 之外的面板 Host `/api/zentao-web/act`，Agent 工具仍未开放 delete。

### DSH 0.4 兼容修复（v0.14.1）

DSH 升级到 0.4.0-rc.1 后插件被拒载，原因是 `engines.dsh` 仍是 `^0.3.0-rc.5`，不是插件功能坏掉。对照 0.4.0 升级指南，插件使用的 `ctx.tools`、`ctx.slots`、`ctx.locale`、`connection`、`credentials` 等面上没有需要迁移的变更，因此只把 `engines.dsh` 改为 `^0.4.0-rc.1`；重新启用后 bundle 无兼容错误，`zentao_web_list` 可正常读取。

### 错误提示优化（v0.14.2）

- 禅道登录页 404/401/403/502/503/504 等 HTTP 错误不再只显示“登录页返回 HTTP 502”：提示会说明可能原因（地址子路径、访问权限、站点暂时不可用），并提示确认浏览器能打开、在设置里切换其他禅道账号后重试。
- 请求超时/网络失败也补充检查网络/VPN/站点地址的提示；底层错误码仍保留。网络超时提示补充“检查网络或 VPN 后重试”和站点地址检查。

### 插件更新（v0.15.0）

- 设置页新增「插件更新」区：自动检查并显示当前版本；有新 tag 时显示「发现新版本 vX / 立即更新 / 暂不更新」，不会自动更新。
- 检查使用 `git ls-remote --tags --refs origin refs/tags/v*` 并按语义化版本取最高 tag。
- 点「立即更新」后先拒绝脏工作区，再 `git fetch --tags --force origin`、`git merge --ff-only refs/tags/vX`，核对 package.json 版本；成功后通过 DSH pluginManager 禁用/启用插件自动重载。只支持当前 git link 安装。
- Host 路由：`/api/zentao-web/update/check`、`/api/zentao-web/update/apply`。

### 详情历史附件（v0.15.1）

- 禅道动作 JSON 的每个 action 除 `comment` 外还带 `files`；此前 `fetchDetail` 只取 comment/extra，导致“解决/修改备注”下的附件不显示。现在历史项新增 `files`（id、name、extension、size、url）。
- 详情页“最近动态”会在备注下显示附件名链接（新窗口打开；优先用禅道给的 file.url，缺失时用 `/file-download-{id}.html`）。即使动作没有 comment，也会显示附件。

### 顶部账号快捷切换（v0.15.2）

- 顶部连接胶囊从显示原始 `host · account` 改为显示当前账号的**显示名称 + 账号**（例如「ultra · liumiao」），host 留在悬停提示和账号菜单第二行。
- 点击胶囊直接展开账号菜单（当前账号标记 + 其余账号及地址），点选即可切换；不用再进入设置页。切换会沿用原本的会话/权限/列表/详情重置逻辑。

### 浏览位置、类型标签与完成时间（v0.15.3）

- 面板把当前页签、范围筛选、搜索词、页码、当前页筛选和打开的详情保存到 `localStorage`（`dsh-zentao-web:view:v1`）；下次打开面板时恢复这些位置，并重新拉取详情数据。切换账号仍会清空详情、列表和缓存，不会串账号。
- 首页和列表卡片类型标签从 `BUG / STORY / TASK` 改为中文「缺陷 / 需求 / 任务」（英文界面为 `Bug / Story / Task`），首页混排可直接区分类型。
- 列表卡片显示「完成于 YYYY-MM-DD」，优先级为 `closedDate` → `finishedDate` → `resolvedDate`；详情事实栏新增「完成时间」。`normalizeItem` 补齐透传 `closedDate` 和 `finishedDate`。

### 宽屏主从分栏与窄屏回退（v0.16.0）

- 宽屏（容器 ≥ 1000px）下，列表/概览留在左侧，详情在右侧面板打开；点击另一条记录原地替换详情，不跳转整页，当前卡片高亮（`aria-current`）。
- 详情面板独立滚动并吸顶，支持「关闭详情」；切换页签、范围筛选、搜索或页码时自动收起详情。
- 窄屏（容器 < 1000px）下详情占满主区，显示「返回列表」按钮，保持原来的列表 ↔ 详情浏览节奏。
- 列表和概览在详情打开时保持挂载（不再整页替换），详情加载失败只在详情面板里提示并支持重试；快速连续点选通过请求序号防串台。

### 主内容再向左移（v0.17.6）

- 导航列宽 160px → **108px**，导航与内容间距 12px → **10px**，页面横向内边距上限 24px → **16px**，顶部布局间距 16px → 14px。
- 1440px 预览中主内容左边缘由 x=196 移到 x≈134，整体左移约 **62px**，内容区宽度同步增加；导航项仍保持整列宽度的选中高亮（108px）与 36px 行高。
- 整体容器上限 1680px 及左右分栏规则保持不变，820px 以下仍是横向标签导航。
### 导航占满整列（v0.17.5）

- 原因：全局 `.ztw-tabs` 为横向标签栏设置了 `align-self: flex-start`，侧栏沿用后标签容器被内容撑开，只占约 70px；导航列虽然有 160px，但选中高亮和点击区只到文字末尾，视觉上在导航和主内容之间留下了一大块空白。
- 修复：侧栏 `.ztw-side .ztw-tabs` 显式设置 `width: 100%; align-self: stretch`，让四个导航项与选中高亮占满 160px 导航列，导航与主内容之间的视觉间距回到 12px；820px 以下横向标签栏恢复原有的 `width: auto; align-self: flex-start`。右侧内容区尺寸未变。
### 只放宽导航，不动右侧内容（v0.17.4）

- v0.17.3 同时放宽了导航列、栏距、整体容器上限、横向内边距和分栏间距；本次回退右侧内容区域的所有尺寸调整，仅保留导航区域的改动。
- 左侧导航列保持 **160px**，导航项 36px 高、13px 字号、更宽松的图标/内边距；`.ztw-shell` 回到 **1680px 居中上限**、`clamp(12px, 1.5vw, 24px)` 横向内边距，`.ztw-body` 栏距回到 **12px**，分栏主/详情内边距回到 **18px**。
### 导航与内容放宽（v0.17.3）

- 左侧导航列由 120px 放宽到 **160px**，导航项高度 34→36px、字号 12.5→13px、内边距与图标间距同步放大，恢复左侧呼吸感。
- 导航与内容的栏间距由 12px 回到 **20px**，横向内边距恢复为 `clamp(16px, 2vw, 28px)`。
- 整体容器上限由 1680px 放宽到 **1800px**，宽屏下主内容区更宽；左右分栏的主/详情内边距 18→22px。导航仍保持紧凑，主内容比 v0.17.0 更靠左。
### 主内容左移修正（v0.17.2）

- v0.17.1 把整体容器从 1680px 收窄到 1320px 并居中，实际效果是右侧主内容在 1440px 视口下反而进一步右移，理解有误。
- v0.17.2 恢复 `.ztw-shell` 的 **1680px 居中上限**，真正收紧左侧「工作区」导航：导航列 **188px → 120px**、栏间距 **24px → 12px**、横向内边距上限 **28px → 24px**。
- 右侧主内容因此比 v0.17.0 向左移动约 **84–86px**（1440px 预览与 1680px+ 宽屏一致），同时保留居中容器与宽屏下的左右平衡。
### 宽度收敛（v0.17.1）

- `.ztw-shell` 最大宽度由 1680px 收至 **1320px** 并居中，宽屏下不再把统计带和列表行拉到整屏宽度。
- 工作区侧栏列由 188px 收至 **172px**，栏间距由 24px 收至 20px；侧栏标签仍保持 34px 行高与 24px 可点击区域。

### 整体视觉重构（v0.17.0）

- 采用 Swiss / minimal 企业风格：去掉顶部与卡片的渐变、光斑和装饰性圆点，面板、卡片和弹窗统一为细边框、6–10px 小圆角，阴影只保留在浮层和弹窗。
- 布局改为「顶部品牌栏 + 左侧工作区导航 + 主内容」的 app shell：侧栏在容器 < 1200px 收成图标导航，< 820px 转为顶部横向标签；列表与详情仍在 ≥ 1000px 并排。
- 首页统计从 5 张独立浮起卡片改为单条分段统计带，左右分栏时自动改为 2 列；列表改为紧凑行式卡片，活跃项用左侧 accent 细线标识。
- 详情、设置、新建/编辑表单、备注/流程动作弹窗、产品与项目工作区、账号菜单统一使用同一套按钮、输入框、分段控件、徽标和弹窗结构；长表单弹窗头部/底部吸顶。所有颜色继续映射 DSH 令牌，已检查明暗两套主题。
- 验证：`test/unit.test.mjs` 新增 v0.17.0 静态回归断言覆盖 app shell、断点、图标导航可访问名称、对比度 fallback 和去除装饰渐变；JSDOM 预览新增 600/900px 与深色主题截图，控制台错误 0；全量 80 项（79 通过、1 项 live skip）。文档截图 22 → 24 张（新增深色/移动端概览）。

## 安装

### DSH 插件

在 DSH 的 **插件** 页用「添加插件」选择本目录（本地链接安装），或让 DSH Agent 执行 `plugin_manager` 的 `action: install_bundle`、`target` 指向本目录。

装好后：侧边栏出现 **观止** → 打开面板 → 右上 **设置** → 在 **禅道账号** 里填 **禅道地址**、**账号**、**密码**（显示名称可选）→ **保存并切换**。可以在已保存账号列表里随时 **切换** / 编辑 / 删除；切换会清空旧会话并按新账号权限重新读取。旧版只有一份账号的 `config.json` 会自动迁移成一个账号。默认先到 **概览**：5 张卡显示指派给我、待我评审、已逾期、3 天内到期、高优 P1–P2，下面按「逾期 → 高优 → 更早截止」排优先队列。上方 **概览 / 缺陷 / 需求 / 任务** tabs 可切换；右上角 **新建** 只列出禅道允许当前账号新建的类型，**产品与项目** 打开工作区卡片（新建产品/项目入口同样按权限显示）。

缺陷 / 需求 / 任务页先列「我的工作」范围胶囊（缺陷/任务：指派给我；需求：指派给我、待我评审），再接「我的贡献」的完成类范围（缺陷：由我解决、由我关闭；需求：由我关闭、我评审过；任务：由我完成、由我关闭）。顶部搜索框支持按标题或编号搜索，也可以按 `/` 聚焦；一次搜索覆盖该类型的「我的工作 + 我的贡献」，并显示扫描进度（每个范围最多 500 条，超出会提示截断）。

列表卡片底部和详情页只显示该条目当前可执行的 **备注 / 指派 / 解决 / 关闭 / 重新激活 / 编辑**。这些能力来自禅道自己渲染的详情工具栏（已按 hasPriv 与条目状态筛选）和备注表单探测；若当前账号没有可用操作，会明确提示。操作弹窗提交即写回，**编辑** 会重新读取真实编辑表单。

界面不按角色划分入口：新建菜单、工作区新建按钮与每条记录的快捷操作，都由当前禅道账号在该处的实际权限决定（切换账号后自动刷新）。动态表单主区只展示必填项和核心字段，其余收进 **更多字段**（带数量），支持多选、单选、复选框、富文本/文本域和附件。新建任务需要输入执行 ID（禅道创建任务的第一参数）；提交成功后回到相应列表、详情或工作区，并显示「已保存到禅道 · #编号」提示。新建/编辑最终是否成功以禅道服务端的权限和校验为准。

### MCP server（Codex / WorkBuddy）

先用 CLI 配一次（见下），然后：

Codex：

```bash
codex mcp add zentao-web -- node /绝对路径/dsh-zentao-web/bin/zentao-web-mcp.mjs
codex mcp list
```

WorkBuddy：**专家·技能·连接器 → 连接器 → 右上角「自定义连接器」**，新增一个 stdio MCP 服务：命令 `node`，参数 `/绝对路径/dsh-zentao-web/bin/zentao-web-mcp.mjs`。

MCP 暴露的工具与 DSH 工具同名同参：`zentao_web_list`、`zentao_web_get`、`zentao_web_act`。

### CLI

```bash
# 在仓库目录里直接跑，或者 npm link 后全局用 zentao-web
node bin/zentao-web.mjs config --base-url http://zentao.example.com/biz --account zhangsan --password '***'
node bin/zentao-web.mjs test
node bin/zentao-web.mjs list --kind story --filter reviewBy --page-size 5
node bin/zentao-web.mjs list --kind bug --scope contribute --filter resolvedBy --page-size 5
node bin/zentao-web.mjs list --kind bug --query 登录 --page-size 5
# filter 与 scope 要匹配：
#   work：bug/task 只有 assignedTo；story 是 assignedTo / reviewBy
#   contribute：bug 是 resolvedBy / closedBy；story 是 closedBy / reviewedBy；task 是 finishedBy / closedBy
node bin/zentao-web.mjs get bug 12345
node bin/zentao-web.mjs comment bug 12345 --message "已定位，处理中"
node bin/zentao-web.mjs assign bug 12345 --to zhangsan --comment "转给你"
node bin/zentao-web.mjs resolve 12345 --resolution fixed --build trunk --comment "已修复"
node bin/zentao-web.mjs close 12345 --comment "验证通过"
node bin/zentao-web.mjs activate 12345 --builds trunk --comment "问题复现"
```

`--json` 输出结构化 JSON。密码也可以走环境变量 `ZENTAO_WEB_PASSWORD` 或 `--password-stdin`。

## 配置与凭据

- 共享配置：`~/.zentao-web/config.json`，权限 `0600`：`accounts[]` 每项 `{ id, label, baseUrl, account, password }`，`activeAccountId` 是当前账号；顶层 `baseUrl / account / password` 保留为当前账号的镜像，兼容 CLI 与 MCP。可用 `ZENTAO_WEB_CONFIG_DIR` 改目录。
- 多账号：按「归一化后的禅道地址 + 账号」识别，同一个地址与账号只保存一份。旧版只有顶层 `baseUrl / account / password` 的配置会自动迁移成一个账号，不需要手工改文件。切换、修改或删除账号后立即清空会话与权限缓存，界面重新读取；删除当前账号会自动切到相邻账号，删除最后一个账号则回到空配置。接口不会返回任何账号密码。
- 密码优先级（当前账号）：config.json 里该账号的 `password` → DSH 的凭据服务 `ZENTAO_WEB_PASSWORD`（兼容 `ZENTAO_PASSWORD`） → 环境变量 `ZENTAO_WEB_PASSWORD` / `ZENTAO_PASSWORD`。DSH 凭据与环境变量只有一个值，仅作为当前账号的回退。
- 在面板保存或切换账号时，当前账号已存的密码会同步写入 `ctx.credentials`（写入失败不影响 config.json 里的账号使用），方便 CLI / MCP 共用同一个当前登录。
- DSH 凭据与环境变量只作为当前账号的回退，不按账号分开；各账号的密码各自保存在本机 config.json（0600）。没有跨设备同步。
- 没有任何数据发往外部：请求只发到你配置的禅道站点。

## Agent 工具

| 工具 | 作用 |
| --- | --- |
| `zentao_web_list` | 列表：`kind`(bug/story/task)、`scope`(work/contribute)、`filter`、`query`、`page`、`pageSize`。`query` 非空时搜索该类型的「我的工作 + 我的贡献」（与 `filter` 互斥），返回 `search.scanned` / `totalInScope` / `truncated` |
| `zentao_web_get` | 详情：`kind`、`id` → 字段 + 描述 + 最近 40 条动态 |
| `zentao_web_act` | 写：`action` ∈ comment/assign/resolve/close/activate，**必须** `user_confirmed: true`；并带对应参数（`comment`、`assignedTo`、`resolution`、`resolvedBuild`、`duplicateBug`、`status`、`executionId`、`left`、`openedBuild`） |

写操作只应在用户明确同意之后执行；工具在没有 `user_confirmed: true` 时会直接拒绝。

## 已知限制

- 还没有：关联/解除关联、转发、「派发 Agent」工作流（删除已在 v0.14.0 通过面板开放）；`zentao_web_act` 仍只有 comment/assign/resolve/close/activate 五个动作。
- 动态字段联动只覆盖已实测部分：新建 Bug/需求切换产品时按 productId 重读表单（保留仍有效字段），11.x 新建任务补加载模块/需求 AJAX 选项。仍不执行任意页面 JS，其他条件字段的显隐/联动、13.x 的 JS 数据加载未做；初始无 choices 的字段仍退化为文本输入。
- 工作区在 11.x 支持按禅道 pager 链接翻页（v0.13.0），13.x 的 dtable 仍只显示第一页；v0.11.0 增加已加载页内搜索，完整列表仍需回禅道。
- 逐条能力会在列表请求带 `withCapabilities` 时，对当前页每条记录并发请求详情 HTML 与备注表单（最多 5 并发，2 分钟缓存）；单个失败只隐藏该条操作。能力解析同时识别 13.x 的 `toolbar-item` 与 11.x 的 `.main-actions` 链接；遇到未识别的页面结构会退化为「无可用操作」。
- biz13.0 的真实账号对 story/task/project/product 的创建被禅道 `user-deny` 拒绝；bug 与 feedback 的新建表单能读取。真实提交、编辑与附件上传未在禅道执行，只有离线解析/保存测试和 JSDOM 预览覆盖。
- 数据口径：`work` 是禅道 13「我的地盘」原生桶（缺陷/任务的 assignedTo，需求的 assignedTo + reviewBy）；`contribute` 是「我的贡献」的完成类范围（见上）。旧版会静默回退全量的 `my-work-*-openedBy/assignedBy/resolvedBy` 已被移除。
- 搜索是受限的标题/编号筛选，不是禅道全文搜索：不支持搜索正文、评论或附件；每个范围最多扫描 500 条（每页 100 条，并发扫描该类型的 work + contribute 全部范围），结果按最近编辑时间倒序；超出时 `search.truncated` 为 true。
- 列表的「全部 / 未完成 / 已结束 / 已逾期 / 高优」筛选是当前页的客户端筛选，不会回源到全量结果；切换页码或范围会回到「全部」。
- 概览每桶最多加载 300 条，未全载时界面会标注为样本统计。
- 任务指派需要提供 `executionId` 与 `left`（剩余工时）——禅道网页表单要求这两项。
- 需求指派需要带当前 `status`（调用方或面板会自动带上）。
- 「重新激活」需要至少一个影响版本（`openedBuild`）。
- 走的是禅道网页 JSON 接口而非承诺稳定的开放 API：升级禅道后字段或接口可能变。
- DSH 的 `engines.dsh` 是 `^0.4.0-rc.1`（本机实测版本）。

## 开发

```bash
node --test                       # 纯函数与协议单元测试
ZENTAO_WEB_CONNECTION_TEST=1 node --test test/live.test.mjs   # 可选：对真实禅道做只读联调
```

目录：

- `lib/web.mjs` — 网页会话客户端（cookie、登录、webRoot 探测、11.x / 13.x 登录协议回退）
- `lib/work.mjs` — 「我的地盘」原生桶、我的贡献、搜索与详情（含 11.x 列表路径回退、字段兼容与最新时间倒序）
- `lib/overview.mjs` — 个人工作概览：四桶聚合、去重、风险排序、采样标记
- `lib/actions.mjs` — comment/assign/resolve/close/activate 五个写操作与响应判定
- `lib/action-forms.mjs` — 从详情工具栏链接读取并提交禅道真实流程动作表单（v0.9.0）
- `lib/forms.mjs` — 解析禅道真实创建/编辑表单，按候选评分选取主表单，字段白名单保存与 multipart 上传
- `lib/workspace.mjs` — 产品/项目 dtable 或 11.x 旧表列表与六类创建权限探测
- `lib/capabilities.mjs` — 从详情工具栏（13.x `toolbar-item` / 11.x `.main-actions`）与备注表单解析逐条权限能力（缓存、失效、失败降级）
- `lib/engine.mjs` — 会话缓存、重试、统一入口
- `lib/store.mjs` — `~/.zentao-web/config.json` 的多账号存储、旧配置迁移、串行原子写（0600）与密码回退
- `lib/tool-defs.mjs` — DSH 与 MCP 共用的工具 schema
- `index.js` — DSH Host（路由 + 工具）
- `client/client.js` — DSH Web 面板
- `bin/` — CLI 与 MCP server

## 验证记录

环境：DSH 0.4.0-rc.1、Node v24.15.0、禅道 biz13.0 与 11.2（网页会话接口）。

已通过：

- `node --test`：78 项（77 通过、0 失败、1 项 live 默认 skip）。
- 真实禅道只读联调：网页登录、`story reviewBy`、`bug assignedTo`、详情调通；概览四桶聚合可运行（当前账号四桶均为 0 条）；旧 `my-work` 桶由引擎明确拒绝为 `zentao/bad-request`。
- 已完成与搜索（真实禅道只读）：缺陷「由我解决」343 条、按编号 92482 搜索命中 1 条（扫描 343 条）；当时账号下需求「由我关闭」与任务「由我完成」为 0 条。
- 真实禅道写：在已关闭 Bug #75084 上添加一条测试备注，回读详情确认历史里出现该备注；该次返回的 `parent.location.reload` 片段已纳入成功判定并有单元测试。
- DSH：`plugin_manager` 本地安装成功（applied）；3 个工具已注册，`zentao_web_list` 实测返回列表。
- CLI：`config` / `test` / `list` / `get` 调通。
- MCP：`initialize`、`tools/list`、`tools/call zentao_web_list` 调通。
- 界面独立预览（JSDOM + 无头 Chrome，演示数据）：概览 → 详情 → 备注弹窗 → 提交成功 → 缺陷列表 → 需求待评审 → 需求「由我关闭」→ 搜索 → 行内快捷备注 → 概览 → 权限过滤后的新建菜单 → 动态表单 → 更多字段 → 新建成功 → 产品与项目 → 从产品提需求 → 编辑缺陷 → 编辑成功 → 设置；`/` 聚焦搜索、扫描进度、截断提示均有断言，演示账号权限只显示「缺陷 / 需求 / 反馈」三张新建卡；控制台错误为 0；900 / 760 / 600px 宽度的概览与列表无溢出。演示数据截图见 `docs/screenshots/`。
- 生命周期离线测试（7 项）：用真实禅道保存的 HTML 验证隐藏字段、多选、textarea 尖括号内容、零选项 picker/colorPicker 回退；六类创建路由、user-deny/session-expired/无表单处理；保存字段白名单、URLSearchParams 与 multipart 上传、`labels[]` 文件名清洗、20MB 限制、新 id 提取；dtable 工作区解析、权限探测与 5 分钟缓存。
- 解析器修复：`interpret()` 保留 `id` / `load` / `locate` / `closeModal` 供新建后定位；`idFromLocate` 按 kind 提取 id，避免把 bug-browse 的 `productID` 误判为新缺陷 id；textarea 解码 HTML 实体后不再二次剥标签。
- 权限驱动（v0.6.0）：4 项 capabilities 单测覆盖工具栏解析、2 分钟缓存/失效、user-login/user-deny 处理、列表并发附加与单条失败降级；工作区用例已更新为六类创建权限探测。真实只读探测当前账号 bugCreate/feedbackCreate=true，story/task/project/productCreate=false；bug 详情工具栏解析出 assignTo/edit/activate 等（随状态变化）并结合评论表单探测。
- 多账号管理（v0.7.0）：`test/store.test.mjs` 6 项覆盖旧配置迁移、identity 去重、增改切换删除、校验失败不改动已保存选择、旧 `saveConfig` 兼容、并发串行写、0600 与密码回退顺序；`test/accounts-route.test.mjs` 3 项覆盖 `state` 不返回密码、账号路由的保存/切换/删除与状态同步、重复账号 409、未知 id 404。
- 账号管理预览：3 个演示账号 → 切到测试账号后新建入口变为缺陷/任务/产品 → 新增临时账号 → 删除当前账号自动切到相邻账号 → 编辑当前账号名称；`accounts/*` 与权限重新读取有断言，控制台错误 0。
- 版本兼容（v0.8.0）：`test/legacy.test.mjs` 12 项覆盖 11.x hidden verifyRand 与 HTML 登录回退、13.x 登录回归、user-deny 归一为 forbidden、旧 `my-*` 列表路径/字段与回退、旧 `.main-actions` 工具栏、产品/项目旧表与权限探测、11.x `dataform` 表单选择。
- 列表排序与选项名称（v0.8.2）：`test/overview.test.mjs` 新增乱序回包按 `lastEditedDate` 排序与缺省日期回退用例；`test/lifecycle.test.mjs` 断言 select/picker 的 choices 带业务 label；`test/unit.test.mjs` 锁定客户端读取 `choice.label`。真实 11.2 的 `story reviewBy` 现按 `lastEditedDate` 返回 `#3 → #6 → #4 → #2 → #5`；JSDOM 预览显示「代码错误」「资产安全管理系统」等选项名，断言通过且控制台错误 0。
- 流程动作表单（v0.9.0—v0.9.1）：`test/action-forms.test.mjs` 5 项覆盖 task start 动作表单读取（字段值、表头 label、hidden）、保存 URLSearchParams、13.x toolbar-item 的 Bug confirm 链接、未在详情工具栏出现的动作与白名单外动作被拒，以及 task recordEstimate 的索引字段（dates[n] 等）与隐藏 id[n] 提交。 JSDOM 预览新增确认动作：从带 `confirm` 能力的缺陷详情按钮打开动作表单，断言「指派给 / 类型 / 备注」字段，再取消；控制台错误 0，5 张含确认按钮的截图同步更新。
- 动态字段联动（v0.10.0）：`test/legacy.test.mjs` 新增 11.x 任务模块/需求 AJAX 选项合并用例（含请求路径、choice 文本和字段插入位置）；JSDOM 预览把产品从 11 切到 12 后再切回，断言「安全基线模块」出现且已填标题保留，控制台错误 0。
- 常用场景回归（v0.10.1）：新增 `test/common-scenarios.test.mjs` 6 项，覆盖 engine 会话复用/账号变更/重置/强制重登、列表重定向后的登录重试、列表 capabilities + 详情归一化 + 指派写回、缺地址/缺凭据/未知动作错误、resolveSite HTTP 失败与登录失败，以及 render/summarize 输出。`node --test --experimental-test-coverage` 行覆盖 87.57% → 93.60%，函数覆盖 78.00% → 84.59%；全量 77 项（76 通过、1 项 live skip）。
- 本页筛选 / 工作区搜索（v0.11.0）：JSDOM 预览在 5 条缺陷页切「未完成」剩 3 条、切回「全部」恢复 5 条；工作区搜索「基线」剩 1 张产品卡、清空恢复 3 张，控制台错误 0；9 张相关截图同步更新。
- 工作区翻页（v0.13.0）：`test/legacy.test.mjs` 新增 11.x pager data-link-creator 用例，验证 page/pageTotal 和 page-2 URL；全量 77 项（76 通过、1 项 live skip），JSDOM 预览控制台错误 0。
- 删除操作（v0.14.0）：`test/delete-action.test.mjs` 2 项覆盖 11.x confirm URL、任务 projectID-taskID 路由、13.x 确认差异与缺 projectId 拒绝；全量 77 项（76 通过、1 项 live skip）。
- 批量操作（v0.12.0）：JSDOM 预览勾选两条缺陷并批量备注，断言两条 `act:comment` 请求的 id 与注释一致，成功后弹窗关闭并显示「批量操作完成」；未选择条目时无批量操作条。
- 插件更新（v0.15.0）：`test/updater.test.mjs` 4 项覆盖 semver 比较/tag 选择、只检查不修改、脏工作区拒绝、fetch+ff-only 更新；设置页自动检查并显示版本，新版本由用户选择「立即更新 / 暂不更新」。
 - 浏览位置、类型标签与完成时间（v0.15.3）：`test/unit.test.mjs` 新增静态回归断言覆盖 localStorage 视图快照、中文类型标签和完成时间字段，并验证 `normalizeItem` 透传 `closedDate` / `finishedDate`；JSDOM 预览断言刷新后恢复打开的详情、恢复「需求 → 未完成」列表位置、概览显示「缺陷 / 需求」、已关闭需求卡片显示「完成于」且详情含完成时间，控制台错误 0。
- 全量 `node --test`：80 项（79 通过、1 项 live 默认 skip）。
- 主从分栏（v0.16.0）：`test/unit.test.mjs` 新增静态回归断言覆盖 `ztw-workspace` / `ztw-detailpane` / 选中高亮、1000px/999px 容器查询和详情请求序号；JSDOM 预览断言宽屏同时存在列表与详情、当前卡片高亮、关闭详情后详情面板移除，并输出 900px 窄屏截图验证单页详情与「返回列表」；全量 79 项（78 通过、1 项 live skip），控制台错误 0，22 张文档截图同步更新。
- 整体视觉重构（v0.17.0）：`test/unit.test.mjs` 新增静态回归断言覆盖 app shell（`ztw-body` / `ztw-side`）、1199px 图标导航与 820px 顶部标签断点、左右分栏主列 620px 统计折行、图标导航的 `title`/`aria-label`、对比度 fallback 及去除装饰渐变；JSDOM 预览断言四个侧栏标签和 app shell 区域，输出 600/900px 与深色主题截图；全量 80 项（79 通过、1 项 live skip），控制台错误 0，24 张文档截图同步更新（含深色/移动端概览）。
- 宽度收敛（v0.17.1）：Swiss-minimal 回归断言追加 `.ztw-shell` 1320px 上限与 `.ztw-body` 172px 侧栏/20px 栏距；重跑全量 80 项（79 通过、1 项 live skip）与 JSDOM 预览（控制台错误 0），24 张截图同步更新。
- 主内容左移（v0.17.2）：回归断言改为 `.ztw-shell` 1680px 居中上限、`clamp(12px, 1.5vw, 24px)` 横向内边距，以及 `.ztw-body` 120px 侧栏 / 12px 栏距；JSDOM 预览控制台错误 0，全量 80 项（79 通过、1 项 live skip），24 张截图同步更新。
- 导航与内容放宽（v0.17.3）：回归断言更新为 `.ztw-shell` 1800px 居中上限、`clamp(16px, 2vw, 28px)` 内边距，以及 `.ztw-body` 160px 导航列 / 20px 栏距；JSDOM 预览控制台错误 0，全量 80 项（79 通过、1 项 live skip），24 张截图同步更新。
- 仅放宽导航（v0.17.4）：回归断言改为 `.ztw-shell` 1680px 居中上限 / `clamp(12px, 1.5vw, 24px)` 内边距，以及 `.ztw-body` 160px 导航列 / 12px 栏距；JSDOM 预览控制台错误 0，全量 80 项（79 通过、1 项 live skip），24 张截图同步更新。
- 导航占满整列（v0.17.5）：Swiss-minimal 回归断言追加 `.ztw-side .ztw-tabs` 的 `width: 100%; align-self: stretch`；JSDOM 预览控制台错误 0，全量 80 项（79 通过、1 项 live skip），24 张截图同步更新。
- 主内容再左移（v0.17.6）：回归断言更新为 `.ztw-shell` 内边距 `clamp(12px, 1.5vw, 16px)`、`.ztw-body` 108px 导航列 / 10px 栏距 / 14px 顶部间距；JSDOM 预览控制台错误 0，全量 80 项（79 通过、1 项 live skip），23 张截图同步更新。
- 真实禅道 11.2 只读联调：登录得到 `protocol=legacy`；`story reviewBy` 当前页 5 条且 `productTitle` 映射为产品名；story #6 详情与能力探测；`/product-all.html` 与 `/project-all.html` 得到产品 total 17 / 项目 total 10（当前页各 10 行）；六类创建权限中只有 `bugCreate=true`；bug 创建页正确选到 `dataform` 并解析 18 个字段。该实例未执行真实写操作。
- DSH 宿主重载（v0.8.0）：`plugin_manager` 禁用/启用 `dsh-zentao-web` 均返回 `applied`；随后 `zentao_web_list` 对 11.2 当前账号的 `story reviewBy` 返回 total 5、5 条数据且 `productName` 正常，`bug assignedTo` 返回 total 0；`zentao_web_get` story #6 成功并返回空能力（`actions: []`、`comment: false`）。

尚未验证：

- 指派、解决、关闭、重新激活 4 个写操作只在单元测试里覆盖了路由与表单，尚未在真实单据上执行（备注曾在真实已关闭 Bug #75084 上写过一条测试备注）。
- 新建、编辑、上传只在离线测试与 JSDOM 预览中跑通，未在真实禅道提交。`plugin_manager` 重载后应再打开面板确认新 Host 路由。
- DSH 宿主内的最终视觉确认尚未做：截图来自 JSDOM 独立渲染 + 无头 Chrome 的演示数据，请在 DSH 里打开「观止」查看真实数据效果。
- `permissions` 与 `list.withCapabilities` 新 Host 路由只有离线测试与 JSDOM 预览覆盖，尚未经 DSH 认证链路对真实禅道验证。
- 多账号的账号切换与跨账号权限隔离只在临时配置、Host 路由单测与 JSDOM 预览验证，尚未在真实禅道的多个账号间切换；`plugin_manager` 重载后应在面板设置里确认已保存账号列表与切换效果。
- ZenTao 11.2 只做了只读路径实测；新建、编辑、备注/指派/解决等写操作没有在 11.2 真实执行。除 11.2 与 13.0 外，其他历史版本没有真实实例验证。
- v0.9.0 / v0.9.1 的流程动作只做了离线 HTML 单元测试与 JSDOM 预览（演示数据），尚未在真实禅道提交；当前 11.2 账号没有这些动作权限。

## License

MIT
