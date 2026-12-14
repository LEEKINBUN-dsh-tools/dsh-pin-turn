/**
 * 样式注入。守约见 PITFALLS #10 / RULES A1：
 *   - factory 顶层（物化期）调用；
 *   - 标签同时带 id 与 data-plugin；
 *   - 防重复守卫只认自家 id。
 *
 * 颜色 token 前缀是 `--dsw-`（本机主题实测，与官方 client-ui-agent-team 同源）。
 */
export const PLUGIN_ID = 'dsh-pin-turn'
export const STYLE_ID = 'dsh-pin-turn-style'

const cssText = `
/* 尺寸与原生 .action 逐项对齐（MessageIconActions.module.css:63-87）：
   28px 命中区、6px padding、var(--dsw-radius-sm) 圆角、assistant 尾部 17px 图标。 */
.dsh-pin-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 6px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
  line-height: 0;
}
.dsh-pin-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.14));
  color: var(--dsw-alias-label-secondary);
}
.dsh-pin-btn[data-marked="true"] {
  color: var(--dsw-alias-state-business-primary, #4d6bfe);
}
.dsh-pin-btn:disabled {
  cursor: default;
  opacity: 0.4;
}
.dsh-pin-btn-danger:hover {
  color: var(--dsw-alias-state-error-primary, #d92d20);
}
.dsh-pin-btn svg {
  width: 17px;
  height: 17px;
  display: block;
}

/* 轮次导航条：宿主那根可见的横线是 .mark::before（20px 宽 / 2px 高 / scaleX 0.6），
   button 本身是 28×10 的透明命中区。所以只能改 ::before，给 button 上背景会变成"胶囊套条"。
   0.2.3 起宿主把条改成左对齐（left:0 / transform-origin:left），圆点也跟着放条右侧。 */
nav button[data-dsh-pin="1"]::before {
  width: 22px !important;
  height: 4px !important;
  border-radius: 2px !important;
  background: var(--dsw-alias-state-business-primary, #4d6bfe) !important;
  transform: translateY(-50%) scaleX(1) !important;
  transform-origin: left center !important;
  transition: none !important;
}
nav button[data-dsh-pin="1"]:hover::before,
nav button[data-dsh-pin="1"]:focus-visible::before {
  background: var(--dsw-alias-state-business-primary, #4d6bfe) !important;
}
/* 圆点住进 28px 的命中区里（条左对齐后右侧空约 6px），不越出 frame 被裁。 */
nav button[data-dsh-pin="1"]:not(:focus-visible)::after {
  content: "";
  position: absolute;
  right: auto;
  left: 24px;
  top: 50%;
  width: 4px;
  height: 4px;
  margin-top: -2px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary, #4d6bfe);
}
`

export function adoptStyles(): void {
  if (document.getElementById(STYLE_ID) !== null) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.dataset.plugin = PLUGIN_ID
  style.textContent = cssText
  document.head.appendChild(style)
}