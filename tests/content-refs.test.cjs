/* 콘텐츠가 가리키는 건물, 면, 점 이름이 campus.json에 실제로 있는지 본다. 브라우저 없이: node tests/content-refs.test.cjs
   엔진은 짝이 없는 항목을 조용히 건너뛰므로(퀘스트는 목록에서 빠지고, 이달의 행사는 안 뜨고, 대사는 안 나온다) 눈으로는 놓치기 쉽다.
   맞춰 보는 규칙은 엔진과 같다: rpg.js(퀘스트), campus-season.js(seasons), campus-lore.js(near), campus-tales.js(at), roles.js(b, spot).
   학교 데이터만 읽으므로 어느 *-rpg 저장소에서나 돈다. 없는 파일은 건너뛴다. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const has = f => fs.existsSync(path.join(ROOT, f));
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const window = {};
new Function("window", fs.readFileSync(path.join(ROOT, "school.js"), "utf8"))(window);
const S = window.SCHOOL, D = J("campus.json"), B = D.b;
const fail = [], warn = [];
const rx = (s, where) => { try { return new RegExp(s); } catch (e) { fail.push(`${where}: 정규식 오류 ${s}`); return null; } };
const inside = B.filter(b => b.in && (b.n || b.d));
const anyB = re => re && B.some(b => b.n && re.test(b.n));
const inB = re => re && B.some(b => b.in && re.test(b.n || ""));
const offOnly = re => re && anyB(re) && !inB(re);

// rpg.js: 목표보다 맞는 건물이 적은 퀘스트는 목록에서 빠진다
for (const q of S.quests || []) {
  const list = q.kind ? inside.filter(b => b.k === q.kind) : inside.filter(b => { const re = rx(q.rx, `quest ${q.id}`); return re && re.test(b.n || ""); });
  if (list.length < q.goal) fail.push(`quest ${q.id}: 목표 ${q.goal}, 맞는 캠퍼스 건물 ${list.length} → 퀘스트가 빠짐`);
}
if (S.testBuilding && !B.some(b => b.n === S.testBuilding)) fail.push(`testBuilding "${S.testBuilding}" 없음`);
for (const st of (S.shuttle && S.shuttle.stops) || []) if (st[3] && !B.some(b => b.n === st[3]) && !st[4]) fail.push(`셔틀 정류장 ${st[0]}: 건물 "${st[3]}" 없고 대체 좌표도 없음`);

if (has("content/lore.json")) {
  const lore = J("content/lore.json");
  // campus-lore.js: 120m 안 건물 이름만 본다(면, 점 이름은 안 본다)
  for (const o of lore.near || []) {
    const re = rx(o.rx, "lore.near");
    if (!anyB(re)) fail.push(`lore.near "${o.rx}": 그런 이름의 건물이 없어 대사가 안 나옴`);
    else if (offOnly(re)) warn.push(`lore.near "${o.rx}": 캠퍼스 밖 건물에만 맞음`);
  }
  // campus-season.js: 맞는 캠퍼스 건물이 없는 행사는 통째로 빠진다
  for (const s of lore.seasons || []) {
    const ok = s.kind ? B.some(b => b.in && b.k === s.kind) : inB(rx(s.rx, `season ${s.id}`));
    if (!ok) fail.push(`season ${s.id}(${(s.months || []).join(",")}월) ${s.kind ? "kind " + s.kind : '"' + s.rx + '"'}: 맞는 캠퍼스 건물이 없어 행사가 안 뜸`);
  }
}

const spots = has("content/roles.json") ? J("content/roles.json") : null;
const spotIds = new Set(spots ? spots.spots.map(s => s.id) : []);
if (has("content/tales.json")) {
  const tales = J("content/tales.json");
  // campus-tales.js place(): near → area → poi → spot → c → any 순서
  const place = (at, w) => {
    if (!at) return false;
    if (at.near && anyB(rx(at.near, w))) return true;
    if (at.area) { const re = rx(at.area, w); if (re && (D.a || []).some(a => a.n && re.test(a.n))) return true; }
    if (at.poi) { const re = rx(at.poi, w); if (re && (D.poi || []).some(p => p.n && re.test(p.n))) return true; }
    if (at.spot && spotIds.has(at.spot)) return true;
    if (Array.isArray(at.c)) return true;
    if (Array.isArray(at.any)) return at.any.some(a => place(a, w));
    return false;
  };
  for (const t of tales.trails || []) for (const st of t.steps || []) if (!place(st.at, `tales ${t.id}`)) fail.push(`tales ${t.id} "${st.n}" ${JSON.stringify(st.at)}: 자리를 못 찾아 이 걸음이 빠짐`);
  for (const k of ["finds", "folks"]) for (const f of tales[k] || []) if (f && f.at && !place(f.at, `tales ${k}`)) fail.push(`tales ${k} ${f.id || f.n} ${JSON.stringify(f.at)}: 자리를 못 찾음`);
}

if (spots) {
  for (const s of spots.spots) if (s.area && !(D.a || []).some(a => a.n === s.area)) warn.push(`roles spot ${s.id}: 면 "${s.area}" 없음, c 좌표를 씀`);
  for (const r of spots.roles) for (const st of r.steps || []) {
    if (st.b && !B.some(b => b.n === st.b)) fail.push(`roles ${r.id} "${st.t}": 건물 "${st.b}" 없음 → 이야기 길이 여기서 멈춤`);
    if (st.spot && !spotIds.has(st.spot)) fail.push(`roles ${r.id} "${st.t}": 명소 "${st.spot}" 없음`);
  }
}
if (has("content/food.json")) for (const p of J("content/food.json").places || []) if (p.b && !B.some(b => b.n === p.b)) fail.push(`food "${p.n}": 건물 "${p.b}" 없음`);

for (const w of warn) console.log("참고:", w);
if (fail.length) { for (const f of fail) console.error("FAIL", f); process.exit(1); }
console.log(`PASS content-refs (퀘스트 ${(S.quests || []).length}, 캠퍼스 건물 ${inside.length})`);
