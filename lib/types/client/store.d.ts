export interface PinState {
    /** sessionId → 被固定的轮次号（升序）。 */
    turns: Record<string, number[]>;
}
export declare function read(): PinState;
export declare function turnsOf(sessionId: string): number[];
export declare function isPinned(sessionId: string, turn: number): boolean;
/** 切换并返回新状态（true = 现在是固定的）。 */
export declare function toggle(sessionId: string, turn: number): boolean;
export declare function subscribe(listener: () => void): () => void;
/**
 * 当前应高亮的轮次集合：由每个 PinAction 渲染时上报（它手里有 sessionId），
 * 轮次导航条在 React 之外，只能通过这里拿到"当前会话 + 它的 pin"。
 */
export declare const railFocus: {
    sessionId: string | null;
    turns: number[];
};
export declare function reportRailFocus(sessionId: string): void;
