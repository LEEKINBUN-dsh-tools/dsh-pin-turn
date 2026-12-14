/**
 * 样式注入。守约见 PITFALLS #10 / RULES A1：
 *   - factory 顶层（物化期）调用；
 *   - 标签同时带 id 与 data-plugin；
 *   - 防重复守卫只认自家 id。
 *
 * 颜色 token 前缀是 `--dsw-`（本机主题实测，与官方 client-ui-agent-team 同源）。
 */
export declare const PLUGIN_ID = "dsh-pin-turn";
export declare const STYLE_ID = "dsh-pin-turn-style";
export declare function adoptStyles(): void;
