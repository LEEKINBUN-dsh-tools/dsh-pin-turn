/** 本地化字典。 */
export const NS = 'dsh-pin-turn'

export const zh = {
  mark: '标记本轮会话',
  unmark: '取消标记本轮',
  unavailable: '这一轮还没有加载，暂时不能标记',
  remove: '删除本轮',
  removeConfirm: '删除最后一轮？\n\n这一轮会从模型上下文和界面上一起移除（日志保留），并留下一条「（已删除一轮对话）」的占位提示。',
  edit: '编辑这条消息',
  removeFailed: '删除失败',
} as const

export const en = {
  mark: 'Mark this turn',
  unmark: 'Unmark this turn',
  unavailable: 'This turn is not loaded yet',
  remove: 'Delete this turn',
  removeConfirm: 'Delete the last turn?\n\nIt is removed from the model context and the transcript (the log keeps it) and replaced by a short "deleted" placeholder.',
  edit: 'Edit this message',
  removeFailed: 'Delete failed',
} as const