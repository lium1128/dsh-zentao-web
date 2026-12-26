export const KIND_NAMES = { bug: 'Bug', story: '需求', task: '任务' }
export const FILTER_NAMES = {
  assignedTo: '指派给我',
  reviewBy: '待我评审',
  resolvedBy: '由我解决',
  closedBy: '由我关闭',
  reviewedBy: '我评审过',
  finishedBy: '由我完成',
}

export function renderList(value) {
  const lines = [
    '禅道' + (KIND_NAMES[value.kind] ?? value.kind) + ' · ' +
    (value.query ? '搜索“' + value.query + '”' : (FILTER_NAMES[value.filter] ?? value.filter)) +
    ' · 共 ' + value.total + ' 条（第 ' + value.page + '/' + Math.max(1, value.pageTotal) + ' 页）',
  ]
  if (value.search?.truncated) lines.push('（已扫描 ' + value.search.scanned + ' / 范围共 ' + value.search.totalInScope + ' 条，结果可能不全）')
  if (!value.items?.length) lines.push('（没有匹配的条目）')
  for (const it of value.items ?? []) {
    lines.push('#' + it.id + ' [' + it.status + '] ' + it.title +
      ' — 负责人 ' + (it.assignedTo || '-') + ' · 更新 ' + (it.lastEditedDate || '-'))
  }
  return lines.join('\n')
}

export function renderDetail(value) {
  const it = value.item
  const lines = [
    KIND_NAMES[it.kind] + ' #' + it.id + ' · ' + it.title,
    '状态 ' + it.status + (it.subStatus ? ' / ' + it.subStatus : '') +
      ' · 负责人 ' + (it.assignedTo || '-') + ' · 创建 ' + (it.openedBy || '-') +
      ' · 更新 ' + (it.lastEditedDate || '-'),
  ]
  if (value.description) lines.push('', value.description)
  if (value.history?.length) {
    lines.push('', '— 最近动态 —')
    for (const h of value.history.slice(0, 10)) {
      lines.push('[' + h.date + '] ' + h.actor + ' ' + h.action + (h.comment ? '：' + h.comment.replace(/\n/g, ' ').slice(0, 160) : ''))
    }
  }
  return lines.join('\n')
}

export function renderAction(value) {
  return '已' + (value.message || '完成') + ' · ' + (KIND_NAMES[value.kind] ?? value.kind) + ' #' + value.id +
    ' · ' + (value.action ?? '')
}

export function renderJson(value) {
  return JSON.stringify(value, null, 2)
}
