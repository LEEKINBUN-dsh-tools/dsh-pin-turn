/**
 * 助手消息动作行里的两个按钮：
 *   - 标记（席位 `conversation.chat.assistant-actions`，list / additive）
 *   - 删除本轮（只在最后一个 Turn 出现；调宿主端点做原位 replace）
 *
 * 该席位只递 `messageId`，pin 的粒度是"轮"，所以用标准 props 里的
 * `useChat` 从 chat 快照反查这条消息所属的 turn。
 */
import { useEffect, useLayoutEffect, useState } from 'react'
import { isPinned, reportRailFocus, subscribe, toggle } from './store.ts'

type UseChat = (<T>(selector: (snapshot: any) => T) => T) | undefined

export interface PinActionProps {
  readonly messageId: string
  readonly sessionId: string
  readonly useChat?: UseChat
}

export type Translate = (key: 'mark' | 'unmark' | 'unavailable' | 'remove' | 'removeConfirm' | 'removeFailed') => string

/** 从 chat 快照里找 messageId 所在的 turn；快照形态变化时安静返回 undefined。 */
function findTurn(snapshot: any, messageId: string): number | undefined {
  const nodes = snapshot?.nodes
  if (nodes === undefined || nodes === null || typeof nodes.values !== 'function') return undefined
  const list: unknown = nodes.values()
  if (!Array.isArray(list)) return undefined
  for (const node of list as any[]) {
    const data = node?.data
    // turn-tail 节点的 payload 同时带着 turn 与 closing.finalNode.messageId，
    // 这是 assistant-actions 席位能反查轮次的唯一稳定路径（owner 只给 messageId）。
    if (data?.closing?.finalNode?.messageId !== messageId) continue
    const turn = data?.turn
    if (typeof turn === 'number' && Number.isSafeInteger(turn) && turn >= 0) return turn
  }
  return undefined
}

/** 这个 turn 是不是最后一个；只有最后一轮才允许原位删除。 */
function isLastTurn(snapshot: any, turn: number): boolean {
  const order: unknown = snapshot?.timeline?.turnOrder
  return Array.isArray(order) && order[order.length - 1] === turn
}

function MarkIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M4.6 2.6h6.8a.9.9 0 0 1 .9.9v9.7l-4.3-2.8-4.3 2.8V3.5a.9.9 0 0 1 .9-.9z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M2.8 4.4h10.4M6.2 4.4V3a.8.8 0 0 1 .8-.8h2a.8.8 0 0 1 .8.8v1.4" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.2 4.4l.6 8.8a1 1 0 0 0 1 .9h5.4a1 1 0 0 0 1-.9l.6-8.8" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function createPinAction(t: Translate) {
  return function PinAction({ messageId, sessionId, useChat }: PinActionProps): JSX.Element {
    const turn = typeof useChat === 'function'
      ? useChat(snapshot => findTurn(snapshot, messageId))
      : undefined
    const last = typeof useChat === 'function'
      ? useChat(snapshot => (turn === undefined ? false : isLastTurn(snapshot, turn)))
      : false
    const [pinned, setPinned] = useState(false)
    const [busy, setBusy] = useState(false)

    useLayoutEffect(() => {
      setPinned(turn === undefined ? false : isPinned(sessionId, turn))
    }, [sessionId, turn])

    useEffect(() => subscribe(() => {
      if (turn !== undefined) setPinned(isPinned(sessionId, turn))
    }), [sessionId, turn])

    // 上报给轮次导航条：它没有插件席位，只能读这个方向的状态。
    useLayoutEffect(() => {
      if (turn !== undefined) reportRailFocus(sessionId)
    }, [sessionId, turn, pinned])

    const markable = turn !== undefined
    const markLabel = markable ? (pinned ? t('unmark') : t('mark')) : t('unavailable')

    return (
      <>
        <button
          type="button"
          className="dsh-pin-btn"
          data-marked={pinned ? 'true' : 'false'}
          aria-pressed={markable ? pinned : undefined}
          aria-disabled={markable ? undefined : true}
          disabled={!markable}
          title={markLabel}
          aria-label={markLabel}
          onClick={() => {
            if (turn === undefined) return
            const now = toggle(sessionId, turn)
            setPinned(now)
            reportRailFocus(sessionId)
          }}
        >
          <MarkIcon />
        </button>
        {last && turn !== undefined && (
          <button
            type="button"
            className="dsh-pin-btn dsh-pin-btn-danger"
            disabled={busy}
            title={t('remove')}
            aria-label={t('remove')}
            onClick={() => {
              if (busy) return
              if (!window.confirm(t('removeConfirm'))) return
              setBusy(true)
              void fetch('/dsh-pin-turn/delete', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ sessionId, turn }),
              })
                .then(async (response) => {
                  const payload = await response.json().catch(() => ({}))
                  if (!response.ok || payload?.ok !== true) {
                    throw new Error(String(payload?.error ?? response.status))
                  }
                })
                .catch((error: unknown) => {
                  window.alert(`${t('removeFailed')}\n${String(error instanceof Error ? error.message : error)}`)
                })
                .finally(() => { setBusy(false) })
            }}
          >
            <TrashIcon />
          </button>
        )}
      </>
    )
  }
}