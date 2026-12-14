/** 本地化字典。 */
export declare const NS = "dsh-pin-turn";
export declare const zh: {
    readonly mark: "标记本轮会话";
    readonly unmark: "取消标记本轮";
    readonly unavailable: "这一轮还没有加载，暂时不能标记";
    readonly remove: "删除本轮";
    readonly removeConfirm: "删除最后一轮？\n\n这一轮会从模型上下文和界面上一起移除（日志保留），并留下一条「（已删除一轮对话）」的占位提示。";
    readonly edit: "编辑这条消息";
    readonly removeFailed: "删除失败";
};
export declare const en: {
    readonly mark: "Mark this turn";
    readonly unmark: "Unmark this turn";
    readonly unavailable: "This turn is not loaded yet";
    readonly remove: "Delete this turn";
    readonly removeConfirm: "Delete the last turn?\n\nIt is removed from the model context and the transcript (the log keeps it) and replaced by a short \"deleted\" placeholder.";
    readonly edit: "Edit this message";
    readonly removeFailed: "Delete failed";
};
