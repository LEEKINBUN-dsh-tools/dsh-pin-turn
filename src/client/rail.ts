/**
 * 轮次导航条（Turn Navigator）的高亮。
 *
 * 它没有插件席位：`TurnNavigator` 的数据只来自 `turnOutline` 投影 + 已加载窗口，
 * 官方没给 additive 位。这里在 React 之外观察 `nav button[data-index]`，
 * 按 aria-label 里的轮次号给被 pin 的 mark 打 `data-dsh-pin`，颜色由全局样式接管。
 * 依赖宿主 DOM 形状，宿主改版会失效——失效时静默不标，不影响 pin 按钮本身。
 */
import { railFocus, subscribe } from './store.ts'

const ATTR = 'data-dsh-pin'

/** 取 aria-label 里最后一个数字（模板是「跳到第 N 轮」/「Jump to turn N」）。 */
function turnOfLabel(label: string): number | undefined {
  const matches = label.match(/\d+/g)
  if (matches === null || matches.length === 0) return undefined
  const value = Number(matches[matches.length - 1])
  return Number.isSafeInteger(value) && value >= 0 ? value : undefined
}

function syncMarks(): void {
  const buttons = document.querySelectorAll<HTMLElement>('nav button[data-index]')
  const pinned = new Set(railFocus.turns)
  let marked = 0
  for (const button of buttons) {
    const turn = turnOfLabel(button.getAttribute('aria-label') ?? '')
    const on = turn !== undefined && pinned.has(turn)
    if (on) {
      if (button.getAttribute(ATTR) !== '1') button.setAttribute(ATTR, '1')
      marked += 1
    } else if (button.hasAttribute(ATTR)) {
      button.removeAttribute(ATTR)
    }
  }
  ;(window as any).__dshPinRail = { sessionId: railFocus.sessionId, turns: railFocus.turns.length, marks: buttons.length, marked }
}

export function startRailSync(global: { __dshPinRail?: unknown } = window as any): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  const schedule = (): void => {
    if (timer !== undefined) return
    timer = setTimeout(() => {
      timer = undefined
      syncMarks()
    }, 150)
  }

  const observer = new MutationObserver(schedule)
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] })
  const unsubscribe = subscribe(schedule)
  schedule()
  global.__dshPinRail = { sessionId: null, turns: 0, marks: 0, marked: 0 }

  return () => {
    observer.disconnect()
    unsubscribe()
    if (timer !== undefined) clearTimeout(timer)
  }
}