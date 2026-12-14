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
export const name = 'pin-turn'

/** 服务缺席时插件停在 pending 比带病运行更安全。 */
export const inject = ['sessions', 'webServer']

export const BUILD_STAMP = '0.2.0'

const ROUTE = '/dsh-pin-turn/delete'

const PLACEHOLDER = '（已删除一轮对话）'

interface EventLike {
  readonly seq: number
  readonly type: string
  readonly data: Record<string, unknown>
}

interface SessionLike {
  readonly surface: { readonly nodes: readonly number[] }
  readonly seq: number
  snapshotEvents(): readonly EventLike[]
  append(type: string, data: unknown, opts: {
    surfaceOp: { op: 'replace'; startSeq: number; endSeq: number }
    sourceEventSeqs: readonly number[]
  }): unknown
}

function sendJson(res: any, status: number, body: unknown): void {
  const text = JSON.stringify(body)
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(text)
}

async function readJson(req: any): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(Buffer.from(chunk))
  const raw = Buffer.concat(chunks).toString('utf8')
  if (raw.length === 0) return {}
  const parsed: unknown = JSON.parse(raw)
  if (typeof parsed !== 'object' || parsed === null) throw new Error('body must be a JSON object')
  return parsed as Record<string, unknown>
}

/** 找 turn 在日志里的边界，并确认它正好是 surface 的尾段。 */
function resolveTailRange(session: SessionLike, turn: number): { shadowed: number[]; startSeq: number; endSeq: number } {
  const events = session.snapshotEvents()
  let startSeq: number | undefined
  let endSeq: number | undefined
  for (const event of events) {
    if (event.type === 'turn/start' && event.data['turn'] === turn) startSeq = event.seq
    if (event.type === 'turn/end' && event.data['turn'] === turn) endSeq = event.seq
  }
  if (startSeq === undefined) throw new Error(`turn ${turn} has no turn/start`)
  if (endSeq === undefined) throw new Error(`turn ${turn} has not finished`)

  const nodes = session.surface.nodes
  const shadowed = nodes.filter(seq => seq > startSeq! && seq <= endSeq!)
  if (shadowed.length === 0) throw new Error(`turn ${turn} has no surface nodes`)
  const last = nodes[nodes.length - 1]
  if (last !== endSeq && shadowed[shadowed.length - 1] !== last) {
    throw new Error('only the last surface segment can be deleted')
  }
  // 必须是连续的尾段：中间夹着别的轮次就拒绝。
  const firstIndex = nodes.indexOf(shadowed[0]!)
  if (firstIndex + shadowed.length !== nodes.length) throw new Error('only the last surface segment can be deleted')
  return { shadowed, startSeq: shadowed[0]!, endSeq: shadowed[shadowed.length - 1]! }
}

export function apply(ctx: any): void {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: ROUTE,
    handler: async (req: any, res: any, peer: any) => {
      if (peer?.principal?.kind !== 'owner') {
        sendJson(res, 403, { ok: false, error: 'owner access required' })
        return
      }
      if (req.method !== 'POST') {
        sendJson(res, 405, { ok: false, error: 'POST only' })
        return
      }
      let body: Record<string, unknown>
      try {
        body = await readJson(req)
      } catch (error) {
        sendJson(res, 400, { ok: false, error: `bad body: ${String(error)}` })
        return
      }
      const sessionId = typeof body['sessionId'] === 'string' ? body['sessionId'] : ''
      const turn = typeof body['turn'] === 'number' ? body['turn'] : -1
      if (sessionId === '' || !Number.isSafeInteger(turn) || turn < 0) {
        sendJson(res, 400, { ok: false, error: 'sessionId and turn are required' })
        return
      }

      const session = ctx.sessions.get(sessionId) as SessionLike | undefined
      if (session === undefined) {
        sendJson(res, 404, { ok: false, error: `session ${sessionId} is not live` })
        return
      }

      try {
        const range = resolveTailRange(session, turn)
        session.append('user/message', {
          role: 'user',
          id: crypto.randomUUID(),
          content: [{ type: 'text', text: PLACEHOLDER }],
          source: { kind: 'user' },
        }, {
          surfaceOp: { op: 'replace', startSeq: range.startSeq, endSeq: range.endSeq },
          sourceEventSeqs: range.shadowed,
        })
        sendJson(res, 200, { ok: true, turn, shadowed: range.shadowed.length, placeholder: PLACEHOLDER })
      } catch (error) {
        sendJson(res, 400, { ok: false, error: String(error instanceof Error ? error.message : error) })
      }
    },
  }), `pin-turn: POST ${ROUTE}`)

  ctx.logger?.info?.(`pin-turn: host half mounted (build ${BUILD_STAMP})`)
}