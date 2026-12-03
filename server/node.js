/* 로컬, 자체 서버용: 게임 파일과 /ws 를 같은 주소에서 제공한다.
   npm ci --prefix server && npm start --prefix server  → http://localhost:8788/?server=ws://localhost:8788/ws */
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws"; import { Room } from "./room.js";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), PORT = +process.env.PORT || 8788;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg" };
const room = new Room();
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (u === "/health") { s.writeHead(200, { "content-type": "application/json" }); return s.end(JSON.stringify({ ok: true, ...room.stats() })); }
  const f = path.join(ROOT, u.replace(/\/$/, "/index.html"));
  if (!f.startsWith(ROOT) || f.includes(`${path.sep}server${path.sep}`) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s);
});
const wss = new WebSocketServer({ server: srv, path: "/ws", maxPayload: 4096 });
wss.on("connection", ws => {
  const conn = { send: s => ws.readyState === 1 && ws.send(s), close: c => ws.close(c || 1000), keep: () => {} };
  room.open(conn, {});
  ws.on("message", d => { const s = String(d); if (s === "ping") return ws.send("pong"); room.msg(conn, s); });
  ws.on("close", () => room.close(conn));
});
srv.listen(PORT, () => console.log(`UOS RPG server http://localhost:${PORT}/`));
