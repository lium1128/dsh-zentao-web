# 设计与实现说明

产品显示名：**禅道领航**（ZenTao Navigator）。安装 ID 仍为 `dsh-zentao-web`，已安装链接、MCP 工具名和配置路径保持不变。

## 为什么走网页会话

禅道不同版本（本机 `biz13.0`）的 REST v2 能力不一致：`POST /api.php/v2/users/login` 能登录，但 `/my/bugs`、`/my/tasks`、`/users/me` 都是 403。禅道自己的 Web UI 用的是 cookie 会话 + `*-browse` / `my-work-*` 等 JSON 端点，这些端点在旧版本一样存在。

登录流程：

1. `GET {webRoot}/user-login.html` 拿 `zentaosid`，并从页面内嵌 JS 的 `"webRoot":"/biz/"` 得到真实子路径；
2. `GET {webRoot}/user-refreshRandom.html` → verifyRand（必须纯数字）；
3. `POST {webRoot}/user-login.html`：`account`、`password=md5(md5(pw)+verifyRand)`、`passwordStrength=1`、`referer=/`、`verifyRand`、`keepLogin=1`、`captcha=`；
4. 用 cookie jar 保留 `zentaosid`、`za`、`zp` 等会话 cookie。

## 接口

| 用途 | 请求 |
| --- | --- |
| 我的工作列表 | `GET {webRoot}/my-work-{kind}-{filter}-0-id_desc-0-{pageSize}-{page}.json` |
| 我的贡献（已完成）列表 | `GET {webRoot}/my-contribute-{kind}-{filter}-0-id_desc-0-{pageSize}-{page}.json` |
| 详情 | `GET {webRoot}/{kind}-view-{id}.json` |
| 备注 | `POST {webRoot}/action-comment-{kind}-{id}.html`，`actioncomment`、`comment`、`uid` |
| 指派 | `POST {webRoot}/{kind}-assignTo-{id}.html`（任务为 `task-assignTo-{executionId}-{id}.html`） |
| 解决 | `POST {webRoot}/bug-resolve-{id}.html` |
| 关闭 | `POST {webRoot}/bug-close-{id}.html` |
| 重新激活 | `POST {webRoot}/bug-activate-{id}.html`，`openedBuild[]` |

写入的 `uid` 是任意 13 位 hex（CSRF 辅助字段，和 ZenPilot 的做法一致）。响应判成功：2xx 且 JSON `result/status=success`，或带 `locate`；`fail/failed/error` 一律视为失败（禅道业务失败常以 HTTP 200 返回）。401 / 302→user-login 视为会话失效（`zentao/session-expired`），engine 会强制重登一次再重试。

## 模块

- `lib/web.mjs` — 无依赖；`resolveSite` 用任意入口 URL 都行（origin 或 /biz 或深层链接）
- `lib/work.mjs` — 归一化 list 项与详情（`stripHtml`）、我的贡献范围、受限关键词搜索
- `lib/overview.mjs` — 概览：聚合四个原生桶、去重、逾期/到期/高优、优先队列与采样标记
- `lib/actions.mjs` — 参数校验 + 动作 POST
- `lib/engine.mjs` — 会话缓存 key=baseUrl|account|password；session-expired 自动重登一次
- `lib/store.mjs` — 共享配置（0600 原子写）
- `index.js` — DSH Host 路由 `/api/zentao-web/{state,settings,test,overview,list,detail,act}` + 三个工具
- `client/client.js` — 主面板 `main` slot + 侧栏 `sidebar.panellist`

## 面板界面（v0.4.0）

- 颜色、圆角、阴影都使用宿主的 `--dsw-alias-*` 变量并带 fallback，`--ztw-*` 别名负责映射到设计令牌，因此能跟随 DSH 的浅色/深色主题。
- 导航：Hero（连接状态 / 账号 / 刷新 / 设置）→ 概览 / 缺陷 / 需求 / 任务 tabs。
- 概览（默认）：5 张统计卡（指派给我、待我评审、已逾期、3 天内到期、高优 P1–P2）→ 优先队列（已逾期 → 优先级 → 截止时间，最多 12 条，来源含「待我评审」徽标）。数据来自 `/api/zentao-web/overview`；按 kind+id 去重，已完成状态不进队列。
- 列表：类型 tabs → 范围胶囊（我的工作 + 我的贡献完成类）→ 搜索框（`/` 聚焦）→ 分页 → 四张统计卡（当前结果、本页待处理、逾期、P1–P2 高优）→ 条目卡（类型、状态、优先级、严重度、负责人、截止日期）。卡片底部有行内快捷 备注 / 指派 / 解决；已完成条目只保留 备注。
- 搜索：标题或编号搜索，结果顶部显示「我的工作 + 我的贡献 · 已扫描 x / y」，`search.truncated` 时显示提示；搜索结果可继续进入详情。
- 详情：渐变 hero 卡 + 事实网格 → 操作条（备注 / 指派 / 解决 / 关闭 / 重新激活；需求与任务只有前两个）→ 描述与最近动态双栏。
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

## 设计参考

- 用户提供的 ZenPilot「禅道领航」工作台设计图（1910×985）可作为设计来源，但原图包含内网地址和用户名，不能入库。脱敏版保存在 `docs/design/reference-zenpilot.png`（敏感区域以不透明色块覆盖），保留要点见 `docs/design/README.md`。
- 采纳：顶部 KPI 卡、类型 tab + 范围胶囊、`/` 搜索、列表行内快捷操作、主从式详情、逾期/高优/截断状态提示。图标全部是内联 SVG，未引入第三方图标或字体资源；所有颜色均映射 DSH 设计令牌并带 fallback。
- 全部 12 张演示截图见 `docs/screenshots/README.md`。

## 安全

- 密码只存在 `~/.zentao-web/config.json`（0600，目录 0700）与 DSH credentials（`ZENTAO_WEB_PASSWORD`），日志与工具输出里不打印。
- 写操作：UI 有确认对话框；Agent 工具要求 `user_confirmed===true`，否则 `zentao/needs-confirmation`。
- 请求只发往用户填写的禅道站点；没有遥测。
