// 서버 논리 단위 검사: 입장, 채널 나누기, AOI 위치 묶음, 이모트, 퇴장
import assert from "node:assert/strict"; import { Room, CH_MAX } from "./room.js";
let t = 0; const timers = []; const room = new Room({ now: () => t, later: f => timers.push(f) });
const mk = () => { const c = { got: [], send: s => c.got.push(JSON.parse(s)), close() {}, keep() {} }; room.open(c, {}); return c; };
const a = mk(), b = mk(), far = mk();
room.msg(a, JSON.stringify({ t: "hello", name: "가<b>나다라마바사아자차카타파하", role: "fresh", x: 0, z: 0 }));
room.msg(b, JSON.stringify({ t: "hello", name: "B", x: 10, z: 0 }));
room.msg(far, JSON.stringify({ t: "hello", name: "F", x: 900, z: 0 }));
assert.equal(a.got[0].t, "welcome"); assert.equal(a.got[0].id, 1); assert.ok(!/[<>]/.test(b.got[0].peers[0][1]) && b.got[0].peers[0][1].length <= 12);
assert.equal(a.got.filter(m => m.t === "join").length, 2);
t = 1000; room.msg(a, JSON.stringify({ t: "p", x: 5, z: 1, yaw: 1, m: 1 })); room.msg(far, JSON.stringify({ t: "p", x: 900, z: 0 }));
room.msg(a, JSON.stringify({ t: "p", x: 99, z: 1 })); // 너무 잦은 위치는 버린다
timers.shift()();
const psB = b.got.filter(m => m.t === "ps").pop(); assert.deepEqual(psB.ps.map(p => p[0]).sort(), [1]); assert.equal(psB.ps[0][1], 5);
assert.ok(!far.got.some(m => m.t === "ps" && m.ps.some(p => p[0] === 1)), "AOI 밖에는 안 보낸다");
room.msg(a, JSON.stringify({ t: "emo", e: "👋" })); room.msg(a, JSON.stringify({ t: "emo", e: "<script>" }));
assert.equal(b.got.filter(m => m.t === "emo").length, 1);
// 채널: CH_MAX 넘으면 2번 채널
const many = []; for (let i = 0; i < CH_MAX; i++) { const c = mk(); room.msg(c, JSON.stringify({ t: "hello", name: "n" + i })); many.push(c); }
assert.equal(many.at(-1).got[0].ch, 2);
room.close(b); assert.ok(a.got.some(m => m.t === "leave" && m.id === 2));
console.log("room tests ok", room.stats());
