# 界面图集（演示数据）

这些截图来自 `client/client.js` 在 JSDOM 独立渲染、再由无头 Chrome 截取，所有账号、编号、标题和动态均为演示数据，不代表真实禅道条目。桌面截图宽度为 1440px，另附深色概览 1 张与 600px 移动端概览 1 张，共 24 张。演示里的权限仅用于展示权限驱动：主账号可新建缺陷/需求/反馈；切换到「测试账号」后变为缺陷/任务/产品；「客户环境」没有新建权限。

## 概览与列表

- [我的工作概览](overview.png) — 5 张统计卡、来源徽标与优先队列
- [深色主题概览](overview-dark.png) — 同一套 DSH 令牌在深色主题下的效果
- [移动端概览](overview-mobile.png) — 600px 宽度：顶部横向标签、两列统计与紧凑列表
- [缺陷列表](list.png) — 工作/贡献范围胶囊、四张统计卡、按条目 capabilities 显示的行内快捷动作
- [需求「待我评审」](story-review.png) — 禅道原生 reviewBy 范围
- [需求「指派给我」](story-assigned.png) — 需求工作范围

## 已完成与搜索

- [需求「由我关闭」](story-closed.png) — 我的贡献完成范围
- [全类型搜索](search.png) — 标题/编号搜索，显示扫描进度与来源
- [行内快捷备注](quick-action.png) — 从列表卡片直接打开动作弹窗
- [搜索结果详情](search-detail.png) — 搜索后可继续查看详情

## 新建、编辑与工作区（v0.6.0）

- [新建菜单](create-menu.png) — 按当前账号权限过滤后的新建入口（演示账号为 缺陷 / 需求 / 反馈）
- [动态新建表单](create-form.png) — 字段、必填、选项来自禅道当前表单，支持附件
- [更多字段](create-more.png) — 非必填字段收进可展开区域
- [新建成功](created-list.png) — 保存提示与新条目回到列表
- [产品与项目工作区](workspace.png) — 产品/项目卡片、统计；无新建产品/项目权限时隐藏按钮并显示权限说明
- [从产品卡提需求](story-form.png) — 上下文带入 productId
- [编辑缺陷](edit-form.png) — 重新读取当前编辑表单
- [编辑成功](edit-success.png) — 回到详情并显示已更新标题

## 详情与操作

- [缺陷详情](detail.png) — 事实网格、按条目 capabilities 渲染的操作条、描述与动态时间线
- [备注确认弹窗](dialog.png) — 写入前确认与必填校验
- [备注提交成功](detail-success.png) — 成功后重读详情并提示

## 账号管理与切换（v0.7.0）

- [禅道账号管理](settings.png) — 已保存账号列表、当前标记、切换/编辑/删除，以及添加账号表单
- [切换账号成功](account-switched.png) — 切到演示的「测试账号」后连接测试成功
- [切换后的新建入口](account-permissions.png) — 新账号下的可见类型变为缺陷 / 任务 / 产品

> 设计参考图在 [`docs/design/`](../design/README.md)。
