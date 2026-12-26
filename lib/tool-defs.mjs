/**
 * The three model-facing tools, shared verbatim by the DSH plugin and the
 * MCP server. Schemas are plain JSON Schema (no DSH type imports needed).
 */
export const KIND_VALUES = ['bug', 'story', 'task']
export const FILTER_VALUES = ['assignedTo', 'reviewBy', 'resolvedBy', 'closedBy', 'reviewedBy', 'finishedBy']
export const SCOPE_VALUES = ['work', 'contribute']
export const ACT_VALUES = ['comment', 'assign', 'resolve', 'close', 'activate']

const LIST_INPUT = {
  type: 'object',
  additionalProperties: false,
  properties: {
    kind: { type: 'string', enum: KIND_VALUES, description: 'Work item kind: bug (default), story or task.' },
    filter: { type: 'string', enum: FILTER_VALUES, description: 'work: assignedTo (all kinds), reviewBy (story only). contribute: resolvedBy/closedBy (bug), closedBy/reviewedBy (story), finishedBy/closedBy (task). Ignored when query is set.' },
    scope: { type: 'string', enum: SCOPE_VALUES, description: 'work (default) reads my-work buckets; contribute reads my contribution (completed) buckets.' },
    query: { type: 'string', description: 'Keyword search: matches title substring or exact id, scanning my work plus completion scopes for the kind (bounded; result.search.truncated says when partial). Sent as query, not with filter.' },
    page: { type: 'integer', minimum: 1, description: 'Page number starting at 1.' },
    pageSize: { type: 'integer', minimum: 1, maximum: 100, description: 'Items per page (default 20).' },
  },
}

const GET_INPUT = {
  type: 'object',
  additionalProperties: false,
  required: ['kind', 'id'],
  properties: {
    kind: { type: 'string', enum: KIND_VALUES },
    id: { type: 'integer', description: 'ZenTao item ID.' },
  },
}

const ACT_INPUT = {
  type: 'object',
  additionalProperties: false,
  required: ['action', 'user_confirmed'],
  properties: {
    action: { type: 'string', enum: ACT_VALUES, description: 'comment, assign, resolve (bug), close (bug), activate (bug).' },
    kind: { type: 'string', enum: KIND_VALUES, description: 'Item kind (for comment/assign; bug for resolve/close/activate).' },
    id: { type: 'integer', description: 'ZenTao item ID.' },
    comment: { type: 'string', description: 'Comment text (also sent with assign/resolve/close).' },
    assignedTo: { type: 'string', description: 'Assignee account for assign/activate.' },
    resolution: { type: 'string', description: 'Bug resolution value for resolve, e.g. fixed, bydesign, duplicate, notrepro.' },
    resolvedBuild: { type: 'string', description: 'Resolved build for resolve (default trunk).' },
    duplicateBug: { type: 'integer', description: 'Original bug ID when resolution is duplicate.' },
    status: { type: 'string', description: 'Current story status for assigning a story.' },
    executionId: { type: 'integer', description: 'Execution ID for assigning a task.' },
    left: { type: 'number', description: 'Remaining hours for assigning a task.' },
    openedBuild: { type: 'array', items: { type: 'string' }, description: 'Build IDs or names for activate.' },
    user_confirmed: { type: 'boolean', description: 'MUST be true only after the human explicitly confirmed this exact write.' },
  },
}

export const TOOL_DEFS = [
  {
    name: 'zentao_web_list',
    description: 'List 禅道/ZenTao bugs, stories or tasks from my-work buckets (assignedTo, story reviewBy) and my-contribution completion buckets (resolvedBy/closedBy/reviewedBy/finishedBy). Pass query for a bounded keyword search over all of them for the kind. Returns id, title, status, assignee and dates; call zentao_web_get for detail.',
    inputSchema: LIST_INPUT,
  },
  {
    name: 'zentao_web_get',
    description: 'Read one 禅道/ZenTao bug, story or task: its normalized fields, description text and recent action history.',
    inputSchema: GET_INPUT,
  },
  {
    name: 'zentao_web_act',
    description: 'Write to 禅道/ZenTao through the web session: comment on a bug/story/task, assign it, resolve a bug, close a bug or re-activate a bug. Set user_confirmed=true ONLY after the user explicitly confirmed this exact write; never infer consent from a general request.',
    inputSchema: ACT_INPUT,
  },
]

export function validateActArgs(args) {
  if (!args || args.user_confirmed !== true) {
    throw Object.assign(new Error('写操作需要用户明确确认：先向用户说明要改的单据和改动，得到同意后才可传 user_confirmed=true。'), { code: 'zentao/needs-confirmation' })
  }
  if (!ACT_VALUES.includes(args.action)) throw Object.assign(new Error('未知操作：' + args.action), { code: 'zentao/bad-request' })
  if (args.id === undefined) throw Object.assign(new Error('缺少 id'), { code: 'zentao/bad-request' })
  if (!['resolve', 'close', 'activate'].includes(args.action) && !args.kind) {
    throw Object.assign(new Error(args.action + ' 需要 kind（bug/story/task）'), { code: 'zentao/bad-request' })
  }
  return args
}

/** One-line human summary for tool results. */
export function summarizeList(value) {
  const range = value.query ? '搜索“' + value.query + '”' : value.filter
  const lines = ['禅道 ' + value.kind + ' · ' + range + ' · 共 ' + value.total + ' 条（第 ' + value.page + '/' + Math.max(1, value.pageTotal) + ' 页）']
  if (value.search?.truncated) lines.push('（已扫描 ' + value.search.scanned + ' / 范围共 ' + value.search.totalInScope + ' 条，结果可能不全）')
  for (const it of value.items ?? []) lines.push('#' + it.id + ' [' + it.status + '] ' + it.title + ' — ' + (it.assignedTo || '-'))
  if (!value.items?.length) lines.push('（没有匹配的条目）')
  return lines.join('\n')
}

export function summarizeDetail(value) {
  const it = value.item
  const lines = ['禅道 ' + it.kind + ' #' + it.id + ' · ' + it.title, '状态 ' + it.status + ' · 负责人 ' + (it.assignedTo || '-') + ' · 更新 ' + (it.lastEditedDate || '-')]
  if (value.description) lines.push('', value.description.slice(0, 8000))
  for (const h of (value.history ?? []).slice(0, 10)) lines.push('[' + h.date + '] ' + h.actor + ' ' + h.action + (h.comment ? '：' + h.comment.replace(/\n/g, ' ').slice(0, 120) : ''))
  return lines.join('\n')
}

export function summarizeAction(value) {
  return '已提交：' + (value.message || '成功') + ' · ' + value.kind + ' #' + value.id + ' · ' + value.action
}
