/**
 * 客户端半：把「标记」与「删除本轮」挂进助手消息动作行
 * （`conversation.chat.assistant-actions`，list / additive / replaceRisk none），
 * 并启动轮次导航条的高亮同步。
 *
 * 删除不走分支：客户端 POST 到宿主端点，由宿主做原位 replace（见 src/index.ts）。
 */
import type { Context } from './faces.ts';
export declare const name = "pin-turn";
export declare const inject: string[];
export declare function apply(ctx: Context): void;
