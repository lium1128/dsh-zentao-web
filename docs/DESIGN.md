# 设计与实现说明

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
| 列表 | `GET {webRoot}/my-work-{kind}-{filter}-0-id_desc-0-{pageSize}-{page}.json` |
| 详情 | `GET {webRoot}/{kind}-view-{id}.json` |
| 备注 | `POST {webRoot}/action-comment-{kind}-{id}.html`，`actioncomment`、`comment`、`uid` |
| 指派 | `POST {webRoot}/{kind}-assignTo-{id}.html`（任务为 `task-assignTo-{executionId}-{id}.html`） |
| 解决 | `POST {webRoot}/bug-resolve-{id}.html` |
| 关闭 | `POST {webRoot}/bug-close-{id}.html` |
| 重新激活 | `POST {webRoot}/bug-activate-{id}.html`，`openedBuild[]` |

写入的 `uid` 是任意 13 位 hex（CSRF 辅助字段，和 ZenPilot 的做法一致）。响应判成功：2xx 且 JSON `result/status=success`，或带 `locate`；`fail/failed/error` 一律视为失败（禅道业务失败常以 HTTP 200 返回）。401 / 302→user-login 视为会话失效（`zentao/session-expired`），engine 会强制重登一次再重试。

## 模块

- `lib/web.mjs` — 无依赖；`resolveSite` 用任意入口 URL 都行（origin 或 /biz 或深层链接）
- `lib/work.mjs` — 归一化 list 项与详情（`stripHtml`）
- `lib/actions.mjs` — 参数校验 + 动作 POST
- `lib/engine.mjs` — 会话缓存 key=baseUrl|account|password；session-expired 自动重登一次
- `lib/store.mjs` — 共享配置（0600 原子写）
- `index.js` — DSH Host 路由 `/api/zentao-web/{state,settings,test,list,detail,act}` + 三个工具
- `client/client.js` — 主面板 `main` slot + 侧栏 `sidebar.panellist`

## 面板界面（v0.2.0）

- 颜色、圆角、阴影都使用宿主的 `--dsw-alias-*` 变量并带 fallback，`--ztw-*` 别名负责映射到设计令牌，因此能跟随 DSH 的浅色/深色主题。
- 列表：Hero（连接状态 / 账号 / 刷新 / 设置）→ 类型 tabs → 四个范围胶囊 → 分页 → 四张统计卡（当前结果、本页待处理、逾期、P1–P2 高优）→ 条目卡（类型、状态、优先级、严重度、负责人、截止日期）。
- 详情：渐变 hero 卡 + 事实网格 → 操作条（备注 / 指派 / 解决 / 关闭 / 重新激活；需求与任务只有前两个）→ 描述与最近动态双栏。
- 写操作弹窗：遮罩 + 590px 卡片，危险提示、字段校验、提交中禁用；Escape 或点遮罩取消；成功后清掉弹窗并重读详情。
- 响应式：`.ztw-root` 设 `container-type: inline-size`，760px 容器断点把统计卡/详情/表单折成 2 列或 1 列；另有 880px 视口断点兜底；`prefers-reduced-motion` 时关闭动画。

## 安全

- 密码只存在 `~/.zentao-web/config.json`（0600，目录 0700）与 DSH credentials（`ZENTAO_WEB_PASSWORD`），日志与工具输出里不打印。
- 写操作：UI 有确认对话框；Agent 工具要求 `user_confirmed===true`，否则 `zentao/needs-confirmation`。
- 请求只发往用户填写的禅道站点；没有遥测。
