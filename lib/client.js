window.__ModuleLoader__.load({ id: 'dsh-pin-turn', factory: (require) => { var module = { exports: {} }; var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);

// src/client/pin.tsx
var import_react = require("react");

// src/client/store.ts
var KEY = "dsh-pin-turn:v1";
var listeners = /* @__PURE__ */ new Set();
function empty() {
  return { turns: {} };
}
function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return empty();
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return empty();
    const turns = parsed.turns;
    if (typeof turns !== "object" || turns === null) return empty();
    const clean = {};
    for (const [session, value] of Object.entries(turns)) {
      if (!Array.isArray(value)) continue;
      const nums = value.filter((n) => typeof n === "number" && Number.isSafeInteger(n) && n >= 0);
      if (nums.length > 0) clean[session] = [...new Set(nums)].sort((a, b) => a - b);
    }
    return { turns: clean };
  } catch {
    return empty();
  }
}
function write(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
  }
  for (const listener of listeners) listener();
}
function turnsOf(sessionId) {
  return read().turns[sessionId] ?? [];
}
function isPinned(sessionId, turn) {
  return turnsOf(sessionId).includes(turn);
}
function toggle(sessionId, turn) {
  const state = read();
  const current = state.turns[sessionId] ?? [];
  const present = current.includes(turn);
  const next = present ? current.filter((n) => n !== turn) : [...current, turn].sort((a, b) => a - b);
  if (next.length === 0) delete state.turns[sessionId];
  else state.turns[sessionId] = next;
  write(state);
  return !present;
}
function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
var railFocus = { sessionId: null, turns: [] };
function reportRailFocus(sessionId) {
  const turns = turnsOf(sessionId);
  railFocus.sessionId = sessionId;
  railFocus.turns = turns;
  for (const listener of listeners) listener();
}

// src/client/pin.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function findTurn(snapshot, messageId) {
  const nodes = snapshot?.nodes;
  if (nodes === void 0 || nodes === null || typeof nodes.values !== "function") return void 0;
  const list = nodes.values();
  if (!Array.isArray(list)) return void 0;
  for (const node of list) {
    const data = node?.data;
    if (data?.closing?.finalNode?.messageId !== messageId) continue;
    const turn = data?.turn;
    if (typeof turn === "number" && Number.isSafeInteger(turn) && turn >= 0) return turn;
  }
  return void 0;
}
function isLastTurn(snapshot, turn) {
  const order = snapshot?.timeline?.turnOrder;
  return Array.isArray(order) && order[order.length - 1] === turn;
}
function MarkIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "path",
    {
      d: "M4.6 2.6h6.8a.9.9 0 0 1 .9.9v9.7l-4.3-2.8-4.3 2.8V3.5a.9.9 0 0 1 .9-.9z",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1",
      strokeLinejoin: "round"
    }
  ) });
}
function TrashIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.8 4.4h10.4M6.2 4.4V3a.8.8 0 0 1 .8-.8h2a.8.8 0 0 1 .8.8v1.4", fill: "none", stroke: "currentColor", strokeWidth: "1", strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4.2 4.4l.6 8.8a1 1 0 0 0 1 .9h5.4a1 1 0 0 0 1-.9l.6-8.8", fill: "none", stroke: "currentColor", strokeWidth: "1", strokeLinecap: "round", strokeLinejoin: "round" })
  ] });
}
function createPinAction(t) {
  return function PinAction({ messageId, sessionId, useChat }) {
    const turn = typeof useChat === "function" ? useChat((snapshot) => findTurn(snapshot, messageId)) : void 0;
    const last = typeof useChat === "function" ? useChat((snapshot) => turn === void 0 ? false : isLastTurn(snapshot, turn)) : false;
    const [pinned, setPinned] = (0, import_react.useState)(false);
    const [busy, setBusy] = (0, import_react.useState)(false);
    (0, import_react.useLayoutEffect)(() => {
      setPinned(turn === void 0 ? false : isPinned(sessionId, turn));
    }, [sessionId, turn]);
    (0, import_react.useEffect)(() => subscribe(() => {
      if (turn !== void 0) setPinned(isPinned(sessionId, turn));
    }), [sessionId, turn]);
    (0, import_react.useLayoutEffect)(() => {
      if (turn !== void 0) reportRailFocus(sessionId);
    }, [sessionId, turn, pinned]);
    const markable = turn !== void 0;
    const markLabel = markable ? pinned ? t("unmark") : t("mark") : t("unavailable");
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          className: "dsh-pin-btn",
          "data-marked": pinned ? "true" : "false",
          "aria-pressed": markable ? pinned : void 0,
          "aria-disabled": markable ? void 0 : true,
          disabled: !markable,
          title: markLabel,
          "aria-label": markLabel,
          onClick: () => {
            if (turn === void 0) return;
            const now = toggle(sessionId, turn);
            setPinned(now);
            reportRailFocus(sessionId);
          },
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkIcon, {})
        }
      ),
      last && turn !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          className: "dsh-pin-btn dsh-pin-btn-danger",
          disabled: busy,
          title: t("remove"),
          "aria-label": t("remove"),
          onClick: () => {
            if (busy) return;
            if (!window.confirm(t("removeConfirm"))) return;
            setBusy(true);
            void fetch("/dsh-pin-turn/delete", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ sessionId, turn })
            }).then(async (response) => {
              const payload = await response.json().catch(() => ({}));
              if (!response.ok || payload?.ok !== true) {
                throw new Error(String(payload?.error ?? response.status));
              }
            }).catch((error) => {
              window.alert(`${t("removeFailed")}
${String(error instanceof Error ? error.message : error)}`);
            }).finally(() => {
              setBusy(false);
            });
          },
          children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrashIcon, {})
        }
      )
    ] });
  };
}

// src/client/rail.ts
var ATTR = "data-dsh-pin";
function turnOfLabel(label) {
  const matches = label.match(/\d+/g);
  if (matches === null || matches.length === 0) return void 0;
  const value = Number(matches[matches.length - 1]);
  return Number.isSafeInteger(value) && value >= 0 ? value : void 0;
}
function syncMarks() {
  const buttons = document.querySelectorAll("nav button[data-index]");
  const pinned = new Set(railFocus.turns);
  let marked = 0;
  for (const button of buttons) {
    const turn = turnOfLabel(button.getAttribute("aria-label") ?? "");
    const on = turn !== void 0 && pinned.has(turn);
    if (on) {
      if (button.getAttribute(ATTR) !== "1") button.setAttribute(ATTR, "1");
      marked += 1;
    } else if (button.hasAttribute(ATTR)) {
      button.removeAttribute(ATTR);
    }
  }
  ;
  window.__dshPinRail = { sessionId: railFocus.sessionId, turns: railFocus.turns.length, marks: buttons.length, marked };
}
function startRailSync(global = window) {
  let timer;
  const schedule = () => {
    if (timer !== void 0) return;
    timer = setTimeout(() => {
      timer = void 0;
      syncMarks();
    }, 150);
  };
  const observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-label"] });
  const unsubscribe = subscribe(schedule);
  schedule();
  global.__dshPinRail = { sessionId: null, turns: 0, marks: 0, marked: 0 };
  return () => {
    observer.disconnect();
    unsubscribe();
    if (timer !== void 0) clearTimeout(timer);
  };
}

// src/client/locales.ts
var NS = "dsh-pin-turn";
var zh = {
  mark: "\u6807\u8BB0\u672C\u8F6E\u4F1A\u8BDD",
  unmark: "\u53D6\u6D88\u6807\u8BB0\u672C\u8F6E",
  unavailable: "\u8FD9\u4E00\u8F6E\u8FD8\u6CA1\u6709\u52A0\u8F7D\uFF0C\u6682\u65F6\u4E0D\u80FD\u6807\u8BB0",
  remove: "\u5220\u9664\u672C\u8F6E",
  removeConfirm: "\u5220\u9664\u6700\u540E\u4E00\u8F6E\uFF1F\n\n\u8FD9\u4E00\u8F6E\u4F1A\u4ECE\u6A21\u578B\u4E0A\u4E0B\u6587\u548C\u754C\u9762\u4E0A\u4E00\u8D77\u79FB\u9664\uFF08\u65E5\u5FD7\u4FDD\u7559\uFF09\uFF0C\u5E76\u7559\u4E0B\u4E00\u6761\u300C\uFF08\u5DF2\u5220\u9664\u4E00\u8F6E\u5BF9\u8BDD\uFF09\u300D\u7684\u5360\u4F4D\u63D0\u793A\u3002",
  edit: "\u7F16\u8F91\u8FD9\u6761\u6D88\u606F",
  removeFailed: "\u5220\u9664\u5931\u8D25"
};
var en = {
  mark: "Mark this turn",
  unmark: "Unmark this turn",
  unavailable: "This turn is not loaded yet",
  remove: "Delete this turn",
  removeConfirm: 'Delete the last turn?\n\nIt is removed from the model context and the transcript (the log keeps it) and replaced by a short "deleted" placeholder.',
  edit: "Edit this message",
  removeFailed: "Delete failed"
};

// src/client/styles.ts
var PLUGIN_ID = "dsh-pin-turn";
var STYLE_ID = "dsh-pin-turn-style";
var cssText = `
/* \u5C3A\u5BF8\u4E0E\u539F\u751F .action \u9010\u9879\u5BF9\u9F50\uFF08MessageIconActions.module.css:63-87\uFF09\uFF1A
   28px \u547D\u4E2D\u533A\u30016px padding\u3001var(--dsw-radius-sm) \u5706\u89D2\u3001assistant \u5C3E\u90E8 17px \u56FE\u6807\u3002 */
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

/* \u8F6E\u6B21\u5BFC\u822A\u6761\uFF1A\u5BBF\u4E3B\u90A3\u6839\u53EF\u89C1\u7684\u6A2A\u7EBF\u662F .mark::before\uFF0820px \u5BBD / 2px \u9AD8 / scaleX 0.6\uFF09\uFF0C
   button \u672C\u8EAB\u662F 28\xD710 \u7684\u900F\u660E\u547D\u4E2D\u533A\u3002\u6240\u4EE5\u53EA\u80FD\u6539 ::before\uFF0C\u7ED9 button \u4E0A\u80CC\u666F\u4F1A\u53D8\u6210"\u80F6\u56CA\u5957\u6761"\u3002
   0.2.3 \u8D77\u5BBF\u4E3B\u628A\u6761\u6539\u6210\u5DE6\u5BF9\u9F50\uFF08left:0 / transform-origin:left\uFF09\uFF0C\u5706\u70B9\u4E5F\u8DDF\u7740\u653E\u6761\u53F3\u4FA7\u3002 */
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
/* \u5706\u70B9\u4F4F\u8FDB 28px \u7684\u547D\u4E2D\u533A\u91CC\uFF08\u6761\u5DE6\u5BF9\u9F50\u540E\u53F3\u4FA7\u7A7A\u7EA6 6px\uFF09\uFF0C\u4E0D\u8D8A\u51FA frame \u88AB\u88C1\u3002 */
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
`;
function adoptStyles() {
  if (document.getElementById(STYLE_ID) !== null) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.dataset.plugin = PLUGIN_ID;
  style.textContent = cssText;
  document.head.appendChild(style);
}

// src/client/index.ts
var name = "pin-turn";
var inject = ["slots", "locale"];
adoptStyles();
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "pin-turn: dictionaries");
  const t = ctx.locale.bind(NS);
  const PinAction = createPinAction(t);
  ctx.slots.inject("conversation.chat.assistant-actions", () => ctx.slots.register(
    { name: "conversation.chat.assistant-actions", id: "pin-turn", order: 0, label: () => t("mark") },
    PinAction
  ));
  ctx.effect(() => startRailSync(), "pin-turn: turn-rail markers");
}
return module.exports; } });
//# sourceMappingURL=client.js.map
