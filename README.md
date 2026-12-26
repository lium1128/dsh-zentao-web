# dsh-zentao-web — 禅道网页工作台

一套核心，多个宿主：**DSH 插件**（面板 + 3 个 Agent 工具）、**MCP server**（Codex、WorkBuddy 等）、**CLI**（任意能跑命令行的 agent 或脚本）。

它不用禅道 REST v2，而是走**禅道自己的网页会话**：从登录页读取 `webRoot`（能自动识别 `/biz` 这类子路径），用 verifyRand 登录、cookie 会话，再调用禅道 Web UI 的 JSON 接口。正是这条路在 **禅道 biz13.0** 上实测可用，而 REST v2 的 `/my/*` 会 403。

## 界面

![我的工作概览（演示数据）](docs/screenshots/overview.png)

![禅道工作台列表（演示数据）](docs/screenshots/list.png)

![缺陷详情（演示数据）](docs/screenshots/detail.png)

![备注确认弹窗（演示数据）](docs/screenshots/dialog.png)

![需求「待我评审」范围（演示数据）](docs/screenshots/story-review.png)

> 截图是 1440px 宽度下的演示数据；面板使用宿主设计令牌，并随容器宽度自适应（宽 < 760px 时表单/详情/统计卡自动折叠）。

## 能力

| 能力 | 说明 |
| --- | --- |
| 登录 | 禅道地址可只填域名；自动识别 webRoot；`md5(md5(pw)+verifyRand)` 网页登录 |
| 读 | 禅道 13「我的地盘」的原生范围：缺陷/任务只有指派给我（assignedTo）；需求是指派给我（assignedTo）与待我评审（reviewBy） |
| 概览 | 汇总四个原生桶：指派给我、待我评审、已逾期、3 天内到期、高优 P1–P2；按 逾期 → 优先级 → 截止日 排出优先队列（最多 12 条） |
| 详情 | 描述、状态、负责人、时间、最近动态（actions） |
| 写 | 备注（bug/story/task）、指派、解决 Bug、关闭 Bug、重新激活 Bug |
| 确认 | UI 弹窗确认；Agent 工具必须 `user_confirmed=true` 才执行 |
| 多宿主 | DSH 面板 + 工具；MCP stdio server；CLI |

## 安装

### DSH 插件

在 DSH 的 **插件** 页用「添加插件」选择本目录（本地链接安装），或让 DSH Agent 执行 `plugin_manager` 的 `action: install_bundle`、`target` 指向本目录。

装好后：侧边栏出现 **禅道网页** → 打开面板 → 右上 **设置** → 填 **禅道地址** 和 **账号**、**密码** → **保存并测试连接**。默认先到 **概览**：5 张卡显示指派给我、待我评审、已逾期、3 天内到期、高优 P1–P2，下面按「逾期 → 高优 → 更早截止」排优先队列。上方 **概览 / 缺陷 / 需求 / 任务** tabs 可切换；范围胶囊按禅道原生语义显示——缺陷和任务只有 **指派给我**，需求是 **指派给我 / 待我评审**。列表顶部四张统计卡显示当前结果数、本页待处理、逾期与 P1–P2 高优。点列表项看详情；详情页的 **备注 / 指派 / 解决 / 关闭 / 重新激活** 会弹确认框，提交即写回。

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
# filter 按类型：bug/task 只有 assignedTo；story 是 assignedTo 或 reviewBy（待我评审）
node bin/zentao-web.mjs get bug 12345
node bin/zentao-web.mjs comment bug 12345 --message "已定位，处理中"
node bin/zentao-web.mjs assign bug 12345 --to zhangsan --comment "转给你"
node bin/zentao-web.mjs resolve 12345 --resolution fixed --build trunk --comment "已修复"
node bin/zentao-web.mjs close 12345 --comment "验证通过"
node bin/zentao-web.mjs activate 12345 --builds trunk --comment "问题复现"
```

`--json` 输出结构化 JSON。密码也可以走环境变量 `ZENTAO_WEB_PASSWORD` 或 `--password-stdin`。

## 配置与凭据

- 共享配置：`~/.zentao-web/config.json`，权限 `0600`：`{ baseUrl, account, password }`。可用 `ZENTAO_WEB_CONFIG_DIR` 改目录。
- 密码优先级：DSH 的凭据服务 `ZENTAO_WEB_PASSWORD`（兼容 `ZENTAO_PASSWORD`） → config.json → 环境变量 `ZENTAO_WEB_PASSWORD` / `ZENTAO_PASSWORD`。
- 在 DSH 设置里保存密码时会写入 `ctx.credentials`，并同步一份到 config.json，方便 CLI / MCP 共用同一个登录。
- 没有任何数据发往外部：请求只发到你配置的禅道站点。

## Agent 工具

| 工具 | 作用 |
| --- | --- |
| `zentao_web_list` | 列表：`kind`(bug/story/task)、`filter`(assignedTo；story 还支持 reviewBy)、`page`、`pageSize` |
| `zentao_web_get` | 详情：`kind`、`id` → 字段 + 描述 + 最近动态 |
| `zentao_web_act` | 写：`action` ∈ comment/assign/resolve/close/activate，**必须** `user_confirmed: true`；并带对应参数（`comment`、`assignedTo`、`resolution`、`resolvedBuild`、`duplicateBug`、`status`、`executionId`、`left`、`openedBuild`） |

写操作只应在用户明确同意之后执行；工具在没有 `user_confirmed: true` 时会直接拒绝。

## 已知限制

- 还没有：附件上传、新建 Bug/需求、批量操作、「派发 Agent」工作流。
- 数据口径：只使用禅道 13「我的地盘」原生桶（缺陷/任务的 assignedTo，需求的 assignedTo + reviewBy）。`openedBy` / `assignedBy` / `resolvedBy` 不是这一版需求页的原生桶，已移除；每个桶最多加载 300 条，未全载时界面会标注为样本统计。
- 任务指派需要提供 `executionId` 与 `left`（剩余工时）——禅道网页表单要求这两项。
- 需求指派需要带当前 `status`（调用方或面板会自动带上）。
- 「重新激活」需要至少一个影响版本（`openedBuild`）。
- 走的是禅道网页 JSON 接口而非承诺稳定的开放 API：升级禅道后字段或接口可能变。
- DSH 的 `engines.dsh` 是 `^0.3.0-rc.5`（本机实测版本）。

## 开发

```bash
node --test                       # 纯函数与协议单元测试
ZENTAO_WEB_CONNECTION_TEST=1 node --test test/live.test.mjs   # 可选：对真实禅道做只读联调
```

目录：

- `lib/web.mjs` — 网页会话客户端（cookie、登录、webRoot 探测）
- `lib/work.mjs` — 「我的地盘」原生桶与详情
- `lib/overview.mjs` — 个人工作概览：四桶聚合、去重、风险排序、采样标记
- `lib/actions.mjs` — 5 个写操作
- `lib/engine.mjs` — 会话缓存、重试、统一入口
- `lib/store.mjs` — `~/.zentao-web/config.json`
- `lib/tool-defs.mjs` — DSH 与 MCP 共用的工具 schema
- `index.js` — DSH Host（路由 + 工具）
- `client/client.js` — DSH Web 面板
- `bin/` — CLI 与 MCP server

## 验证记录

环境：DSH 0.3.0-rc.5、Node v24.15.0、禅道 biz13.0（网页会话接口）。

已通过：

- `node --test`：23 项（22 通过、0 失败、1 项 live 默认 skip）。单独跑 live 只读联调 1 项通过。
- 真实禅道只读联调（`ZENTAO_WEB_CONNECTION_TEST=1`）：网页登录、`story reviewBy`、`bug assignedTo`、详情调通。`collectOverview` 对真实账号四桶聚合可运行（当前账号四桶均为 0 条）；`story openedBy` 这类旧桶由引擎明确拒绝为 `zentao/bad-request`。
- 真实禅道写：在已关闭 Bug #75084 上添加一条测试备注，回读详情确认历史里出现该备注；该次返回的 `parent.location.reload` 片段已纳入成功判定并有单元测试。
- DSH：`plugin_manager` 本地安装成功（applied）；3 个工具已注册，`zentao_web_list` 实测返回列表。
- CLI：`config` / `test` / `list` / `get` 调通。
- MCP：`initialize`、`tools/list`、`tools/call zentao_web_list` 调通。
- 界面独立预览：JSDOM + 无头 Chrome 跑通 概览 → 详情 → 备注弹窗 → 提交成功 → 缺陷列表 → 需求 `待我评审` → 设置；控制台错误为 0；900 / 760 / 600px 宽度下概览无溢出。演示数据截图见 `docs/screenshots/`。

尚未验证：

- 指派、解决、关闭、重新激活 4 个写操作只在单元测试里覆盖了路由与表单，尚未在真实单据上执行。
- DSH 宿主内的最终视觉确认尚未做：截图来自 JSDOM 独立渲染 + 无头 Chrome 的演示数据，请在 DSH 里打开「禅道网页」查看真实数据效果。

## License

MIT
