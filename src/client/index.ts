/**
 * 客户端半：把「标记」与「删除本轮」挂进助手消息动作行
 * （`conversation.chat.assistant-actions`，list / additive / replaceRisk none），
 * 并启动轮次导航条的高亮同步。
 *
 * 删除不走分支：客户端 POST 到宿主端点，由宿主做原位 replace（见 src/index.ts）。
 */
import type { Context } from './faces.ts'
import { createPinAction, type Translate } from './pin.tsx'
import { startRailSync } from './rail.ts'
import { NS, en, zh } from './locales.ts'
import { adoptStyles } from './styles.ts'

export const name = 'pin-turn'

export const inject = ['slots', 'locale']

/** Loader 在物化期执行 factory 顶层代码，样式注入必须在这一层（PITFALLS #10 / RULES A1）。 */
adoptStyles()

export function apply(ctx: Context): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'pin-turn: dictionaries')
  const t = ctx.locale.bind(NS) as Translate
  const PinAction = createPinAction(t)

  ctx.slots.inject('conversation.chat.assistant-actions', () => ctx.slots.register(
    { name: 'conversation.chat.assistant-actions', id: 'pin-turn', order: 0, label: () => t('mark') },
    PinAction,
  ))

  ctx.effect(() => startRailSync(), 'pin-turn: turn-rail markers')
}