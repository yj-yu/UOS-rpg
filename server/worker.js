/* Cloudflare Worker + Durable Object. 캠퍼스 하나 = Durable Object 하나("uos").
   wss://<worker>/ws 접속, /health 상태. WebSocket Hibernation 으로 아무도 없을 때 비용이 붙지 않게 한다.
   연결마다 필요한 값(id, 채널, 이름, 위치)은 serializeAttachment 로 남겼다가 깨어나면 되살린다. */
import { DurableObject } from "cloudflare:workers";
import { Room } from "./room.js";

export class Campus extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.room = new Room();
    this.ws = new Map();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    for (const ws of ctx.getWebSockets()) this.adopt(ws, ws.deserializeAttachment() || {});
  }
  adopt(ws, kept) {
    const conn = { send: s => { try { ws.send(s); } catch (e) {} }, close: c => { try { ws.close(c || 1000); } catch (e) {} }, keep: o => { try { ws.serializeAttachment(o); } catch (e) {} } };
    this.ws.set(ws, conn); this.room.open(conn, kept); return conn;
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/health") return Response.json({ ok: true, ...this.room.stats() }, { headers: { "access-control-allow-origin": "*" } });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
    if (this.room.stats().players >= 600) return new Response("full", { status: 503 });
    const pair = new WebSocketPair(); this.ctx.acceptWebSocket(pair[1]); this.adopt(pair[1], {});
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  webSocketMessage(ws, msg) { const c = this.ws.get(ws) || this.adopt(ws, ws.deserializeAttachment() || {}); if (typeof msg === "string" && msg.length < 2000) this.room.msg(c, msg); }
  webSocketClose(ws) { const c = this.ws.get(ws); if (c) { this.room.close(c); this.ws.delete(ws); } }
  webSocketError(ws) { this.webSocketClose(ws); }
}

const allowed = (origin, env) => {
  const list = String(env.ALLOWED_ORIGINS || "*").split(",").map(s => s.trim()).filter(Boolean);
  return !origin || list.some(p => p === "*" || new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$").test(origin));
};
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== "/ws" && url.pathname !== "/health") return new Response("UOS RPG world server", { status: 200 });
    if (url.pathname === "/ws" && !allowed(req.headers.get("Origin"), env)) return new Response("origin not allowed", { status: 403 });
    return env.CAMPUS.get(env.CAMPUS.idFromName("uos")).fetch(req);
  }
};
