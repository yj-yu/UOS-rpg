/* room.js: 시립대 RPG 실시간 캠퍼스(서버 논리). Cloudflare Durable Object(worker.js)와 Node(node.js)가 같이 쓴다.
   - 채널: 한 채널 최대 CH_MAX명, 들어오는 순서대로 빈 채널에 넣는다.
   - 위치: 클라이언트가 최대 초당 5번 보내고, 서버는 FLUSH ms마다 채널별로 묶어 관심 반경(AOI) 안 사람만 보낸다.
   - 자유 채팅은 없다(검열 부담). 이름(12자)과 정해진 이모트만.
   conn = { send(str), close(code), keep(obj) }  keep 은 휴면에서 깨어날 때 되살릴 값. */
export const CH_MAX = 30, AOI = 220, FLUSH = 200, MIN_GAP = 180;
export const EMOTES = ["👋", "🎉", "👍", "😂", "🍚", "📚", "🥾", "❤️"];
const clean = s => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 12);
const ROLES = ["fresh", "grad", "staff", "hiker", ""];

export class Room {
  constructor(opt = {}) {
    this.conns = new Map(); this.seq = 1; this.timer = null;
    this.later = opt.later || ((f, ms) => setTimeout(f, ms));
    this.now = opt.now || (() => Date.now());
  }
  channelOf() {
    const n = new Map(); for (const c of this.conns.values()) if (c.ch) n.set(c.ch, (n.get(c.ch) || 0) + 1);
    for (let ch = 1; ; ch++) if ((n.get(ch) || 0) < CH_MAX) return ch;
  }
  open(conn, kept) {
    const c = Object.assign({ id: 0, ch: 0, name: "", role: "", x: 0, z: 0, yaw: 0, m: 0, t: 0, dirty: 0 }, kept || {}, { conn });
    this.conns.set(conn, c);
    if (c.id) this.seq = Math.max(this.seq, c.id + 1);
    return c;
  }
  keep(c) { c.conn.keep({ id: c.id, ch: c.ch, name: c.name, role: c.role, x: c.x, z: c.z, yaw: c.yaw }); }
  peers(c) { const out = []; for (const o of this.conns.values()) if (o !== c && o.id && o.ch === c.ch) out.push(o); return out; }
  msg(conn, raw) {
    const c = this.conns.get(conn); if (!c) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== "object") return;
    if (m.t === "hello" && !c.id) {
      c.id = this.seq++; c.name = clean(m.name) || "익명" + c.id; c.role = ROLES.includes(m.role) ? m.role : "";
      c.ch = this.channelOf(); c.x = +m.x || 0; c.z = +m.z || 0;
      const others = this.peers(c);
      conn.send(JSON.stringify({ t: "welcome", id: c.id, ch: c.ch, max: CH_MAX, emotes: EMOTES, peers: others.map(o => [o.id, o.name, o.role, Math.round(o.x), Math.round(o.z), +o.yaw.toFixed(2)]) }));
      const j = JSON.stringify({ t: "join", id: c.id, name: c.name, role: c.role });
      for (const o of others) o.conn.send(j);
      this.keep(c); return;
    }
    if (!c.id) return;
    if (m.t === "p") {
      const t = this.now(); if (t - c.t < MIN_GAP) return; c.t = t;
      const x = +m.x, z = +m.z; if (!isFinite(x) || !isFinite(z) || Math.abs(x) > 5000 || Math.abs(z) > 5000) return;
      c.x = x; c.z = z; c.yaw = +m.yaw || 0; c.m = m.m ? 1 : 0; c.dirty = 1;
      if (!this.timer) this.timer = this.later(() => { this.timer = null; this.flush(); }, FLUSH);
    } else if (m.t === "role") { c.role = ROLES.includes(m.role) ? m.role : ""; const j = JSON.stringify({ t: "role", id: c.id, role: c.role }); for (const o of this.peers(c)) o.conn.send(j); this.keep(c); }
    else if (m.t === "emo" && EMOTES.includes(m.e)) {
      const t = this.now(); if (t - (c.et ?? -1e9) < 1500) return; c.et = t;
      const j = JSON.stringify({ t: "emo", id: c.id, e: m.e });
      for (const o of this.peers(c)) if (Math.hypot(o.x - c.x, o.z - c.z) < AOI) o.conn.send(j);
    }
  }
  flush() {
    const byCh = new Map();
    for (const c of this.conns.values()) if (c.id) { if (!byCh.has(c.ch)) byCh.set(c.ch, []); byCh.get(c.ch).push(c); }
    for (const list of byCh.values()) {
      const moved = list.filter(c => c.dirty); if (!moved.length) continue;
      for (const r of list) {
        const ps = moved.filter(c => c !== r && Math.abs(c.x - r.x) < AOI && Math.abs(c.z - r.z) < AOI).map(c => [c.id, Math.round(c.x * 10) / 10, Math.round(c.z * 10) / 10, +c.yaw.toFixed(2), c.m]);
        if (ps.length) r.conn.send(JSON.stringify({ t: "ps", ps }));
      }
      for (const c of moved) { c.dirty = 0; this.keep(c); }
    }
  }
  close(conn) {
    const c = this.conns.get(conn); if (!c) return; this.conns.delete(conn);
    if (c.id) { const j = JSON.stringify({ t: "leave", id: c.id }); for (const o of this.peers(c)) o.conn.send(j); }
  }
  stats() { const ch = {}; for (const c of this.conns.values()) if (c.id) ch[c.ch] = (ch[c.ch] || 0) + 1; return { players: Object.values(ch).reduce((a, b) => a + b, 0), channels: ch }; }
}
