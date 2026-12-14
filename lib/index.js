// src/index.ts
var name = "pin-turn";
var inject = ["sessions", "webServer"];
var BUILD_STAMP = "0.2.0";
var ROUTE = "/dsh-pin-turn/delete";
var PLACEHOLDER = "\uFF08\u5DF2\u5220\u9664\u4E00\u8F6E\u5BF9\u8BDD\uFF09";
function sendJson(res, status, body) {
  const text = JSON.stringify(body);
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(text);
}
async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const raw = Buffer.concat(chunks).toString("utf8");
  if (raw.length === 0) return {};
  const parsed = JSON.parse(raw);
  if (typeof parsed !== "object" || parsed === null) throw new Error("body must be a JSON object");
  return parsed;
}
function resolveTailRange(session, turn) {
  const events = session.snapshotEvents();
  let startSeq;
  let endSeq;
  for (const event of events) {
    if (event.type === "turn/start" && event.data["turn"] === turn) startSeq = event.seq;
    if (event.type === "turn/end" && event.data["turn"] === turn) endSeq = event.seq;
  }
  if (startSeq === void 0) throw new Error(`turn ${turn} has no turn/start`);
  if (endSeq === void 0) throw new Error(`turn ${turn} has not finished`);
  const nodes = session.surface.nodes;
  const shadowed = nodes.filter((seq) => seq > startSeq && seq <= endSeq);
  if (shadowed.length === 0) throw new Error(`turn ${turn} has no surface nodes`);
  const last = nodes[nodes.length - 1];
  if (last !== endSeq && shadowed[shadowed.length - 1] !== last) {
    throw new Error("only the last surface segment can be deleted");
  }
  const firstIndex = nodes.indexOf(shadowed[0]);
  if (firstIndex + shadowed.length !== nodes.length) throw new Error("only the last surface segment can be deleted");
  return { shadowed, startSeq: shadowed[0], endSeq: shadowed[shadowed.length - 1] };
}
function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: "exact",
    auth: "required",
    path: ROUTE,
    handler: async (req, res, peer) => {
      if (peer?.principal?.kind !== "owner") {
        sendJson(res, 403, { ok: false, error: "owner access required" });
        return;
      }
      if (req.method !== "POST") {
        sendJson(res, 405, { ok: false, error: "POST only" });
        return;
      }
      let body;
      try {
        body = await readJson(req);
      } catch (error) {
        sendJson(res, 400, { ok: false, error: `bad body: ${String(error)}` });
        return;
      }
      const sessionId = typeof body["sessionId"] === "string" ? body["sessionId"] : "";
      const turn = typeof body["turn"] === "number" ? body["turn"] : -1;
      if (sessionId === "" || !Number.isSafeInteger(turn) || turn < 0) {
        sendJson(res, 400, { ok: false, error: "sessionId and turn are required" });
        return;
      }
      const session = ctx.sessions.get(sessionId);
      if (session === void 0) {
        sendJson(res, 404, { ok: false, error: `session ${sessionId} is not live` });
        return;
      }
      try {
        const range = resolveTailRange(session, turn);
        session.append("user/message", {
          role: "user",
          id: crypto.randomUUID(),
          content: [{ type: "text", text: PLACEHOLDER }],
          source: { kind: "user" }
        }, {
          surfaceOp: { op: "replace", startSeq: range.startSeq, endSeq: range.endSeq },
          sourceEventSeqs: range.shadowed
        });
        sendJson(res, 200, { ok: true, turn, shadowed: range.shadowed.length, placeholder: PLACEHOLDER });
      } catch (error) {
        sendJson(res, 400, { ok: false, error: String(error instanceof Error ? error.message : error) });
      }
    }
  }), `pin-turn: POST ${ROUTE}`);
  ctx.logger?.info?.(`pin-turn: host half mounted (build ${BUILD_STAMP})`);
}
export {
  BUILD_STAMP,
  apply,
  inject,
  name
};
//# sourceMappingURL=index.js.map
