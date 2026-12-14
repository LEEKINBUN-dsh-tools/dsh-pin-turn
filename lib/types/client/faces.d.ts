/**
 * 本包用到的宿主面（结构声明，不 import 宿主类型包）：
 * 席位服务与文案服务，形状与 dsh-team-lead-marker 的实测一致。
 */
export interface SlotsFace {
    inject(name: string, register: () => unknown): unknown;
    register(options: Record<string, unknown>, component: unknown): unknown;
}
export interface LocaleFace {
    register(ns: string, dictionaries: Record<string, unknown>): unknown;
    bind(ns: string): (key: string) => string;
}
export interface Context {
    slots: SlotsFace;
    locale: LocaleFace;
    effect(fn: () => unknown, label?: string): void;
    /** cordis 的依赖注入：服务就绪后回调，回调里的 ctx 已注入这些服务。 */
    inject(names: string[], callback: (ctx: any) => void): unknown;
}
