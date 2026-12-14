/**
 * pin 状态的唯一存放处：浏览器 localStorage。
 *
 * 刻意不进 session log：日志是模型历史的真相源（RULES D1），而 pin 只是
 * 纯展示状态，进去只会污染投影与缓存。代价是换机器/清站点数据会丢。
 */
const KEY = 'dsh-pin-turn:v1'

export interface PinState {
  /** sessionId → 被固定的轮次号（升序）。 */
  turns: Record<string, number[]>
}

const listeners = new Set<() => void>()

function empty(): PinState {
  return { turns: {} }
}

export function read(): PinState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === null) return empty()
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return empty()
    const turns = (parsed as { turns?: unknown }).turns
    if (typeof turns !== 'object' || turns === null) return empty()
    const clean: Record<string, number[]> = {}
    for (const [session, value] of Object.entries(turns as Record<string, unknown>)) {
      if (!Array.isArray(value)) continue
      const nums = value.filter((n): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0)
      if (nums.length > 0) clean[session] = [...new Set(nums)].sort((a, b) => a - b)
    }
    return { turns: clean }
  } catch {
    return empty()
  }
}

function write(state: PinState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* 存储不可用（隐私模式/配额满）时保持内存态：功能降级为本次会话有效。 */
  }
  for (const listener of listeners) listener()
}

export function turnsOf(sessionId: string): number[] {
  return read().turns[sessionId] ?? []
}

export function isPinned(sessionId: string, turn: number): boolean {
  return turnsOf(sessionId).includes(turn)
}

/** 切换并返回新状态（true = 现在是固定的）。 */
export function toggle(sessionId: string, turn: number): boolean {
  const state = read()
  const current = state.turns[sessionId] ?? []
  const present = current.includes(turn)
  const next = present ? current.filter(n => n !== turn) : [...current, turn].sort((a, b) => a - b)
  if (next.length === 0) delete state.turns[sessionId]
  else state.turns[sessionId] = next
  write(state)
  return !present
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/**
 * 当前应高亮的轮次集合：由每个 PinAction 渲染时上报（它手里有 sessionId），
 * 轮次导航条在 React 之外，只能通过这里拿到"当前会话 + 它的 pin"。
 */
export const railFocus: { sessionId: string | null; turns: number[] } = { sessionId: null, turns: [] }

export function reportRailFocus(sessionId: string): void {
  const turns = turnsOf(sessionId)
  railFocus.sessionId = sessionId
  railFocus.turns = turns
  // 通知一次：初次渲染时 DOM 可能已经画完，MutationObserver 不会再触发。
  for (const listener of listeners) listener()
}