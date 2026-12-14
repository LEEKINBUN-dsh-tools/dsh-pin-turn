/**
 * 宿主半：一个只做「原位删除本轮」的端点。
 *
 * 机制：session.append('user/message', 占位消息, { surfaceOp: replace, sourceEventSeqs })
 * —— 把该轮在 surface 上的节点整段遮掉，换成一条极短的占位消息。
 * 日志只追加、不删改；模型与界面都不再看到那一轮。
 *
 * 安全闸：
 *   - 只接受「最后一轮且整段位于 surface 尾部」的范围；
 *   - 被遮蔽节点必须逐个列进 sourceEventSeqs（宿主校验会兜底拒绝）；
 *   - 端点要求已认证（auth: 'required'），仅接受 POST；
 *   - 任何校验失败都在 append 处抛错，日志不会半截写入。
 */
export declare const name = "pin-turn";
/** 服务缺席时插件停在 pending 比带病运行更安全。 */
export declare const inject: string[];
export declare const BUILD_STAMP = "0.2.0";
export declare function apply(ctx: any): void;
