/* npc.js: 캠퍼스 길을 걷는 사람들. 몸과 머리 InstancedMesh 둘(그리기 호출 2번). 가까이 가서 E로 이야기.
   길은 campus.json 의 보행로와 서비스 도로 중 캠퍼스 안을 지나는 것. 자동 테스트(navigator.webdriver)에서도 돌지만 수는 적게.
   자료: content/npcs.json (모두 지어낸 인물). API: KRPG.npcs {list, near()} */
(function () {
  "use strict";
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let rnd = 12345; const rand = () => (rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

  K.onBuilt(function () {
    fetch("content/npcs.json").then(r => r.json()).then(j => start(I18N.data(j))).catch(e => console.warn("npcs", e));
  });

  function start(J) {
    const T = K.T, D = K.D, hAt = K.hAt;
    const inC = (x, z) => { if (!D.campus) return true; for (const r of D.campus) { let ins = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ins = !ins; } if (ins) return true; } return false; };
    // 걸을 길: 캠퍼스 안 점이 대부분인 보행로, 서비스 도로, 길이 30m 이상
    const paths = D.r.filter(r => /footway|pedestrian|service|path|steps/.test(r.t) && !r.tu && r.p.length >= 2).map(r => {
      const p = r.p.filter(q => inC(q[0], q[1]) && !K.buildingAt(q[0], q[1])); let len = 0; for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      return { p, len };
    }).filter(r => r.p.length >= 2 && r.len > 30);
    if (!paths.length) return;
    const N = K.tier === "low" ? 14 : 26, types = [];
    for (const t of J.types) for (let i = 0; i < t.w; i++) types.push(t);
    const list = [];
    for (let i = 0; i < N; i++) {
      const path = paths[Math.floor(rand() * paths.length)], t = types[Math.floor(rand() * types.length)];
      list.push({ t, path, seg: 0, f: rand(), dir: rand() < .5 ? 1 : -1, speed: 1.1 + rand() * .5, x: 0, z: 0, yaw: 0, pause: 0, line: Math.floor(rand() * 10), talk: 0 });
    }
    const body = new T.InstancedMesh(new T.CapsuleGeometry(.3, 1.0, 3, 8), new T.MeshStandardMaterial({ roughness: .8 }), N);
    const head = new T.InstancedMesh(new T.SphereGeometry(.23, 10, 8), new T.MeshStandardMaterial({ color: "#efc9a6", roughness: .8 }), N);
    const c = new T.Color();
    list.forEach((n, i) => { c.set(n.t.color); c.offsetHSL(0, 0, (rand() - .5) * .12); body.setColorAt(i, c); });
    body.castShadow = K.renderer.shadowMap.enabled; body.frustumCulled = head.frustumCulled = false;
    body.name = "npc-bodies"; head.name = "npc-heads"; K.scene.add(body, head);
    const m = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(1, 1, 1), v = new T.Vector3(), up = new T.Vector3(0, 1, 0);

    function step(n, dt) {
      if (n.talk > 0) { n.talk -= dt; return; }
      if (n.pause > 0) { n.pause -= dt; return; }
      const p = n.path.p; let a = p[n.seg], b = p[n.seg + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      n.f += n.dir * n.speed * dt / len;
      if (n.f > 1 || n.f < 0) {
        n.seg += n.dir; n.f = n.dir > 0 ? 0 : 1;
        if (n.seg < 0 || n.seg > p.length - 2) { n.dir = -n.dir; n.seg = Math.max(0, Math.min(p.length - 2, n.seg)); n.f = n.dir > 0 ? 0 : 1; n.pause = 1 + rand() * 4; }
        a = p[n.seg]; b = p[n.seg + 1];
      }
      n.x = a[0] + (b[0] - a[0]) * n.f; n.z = a[1] + (b[1] - a[1]) * n.f;
      n.yaw = Math.atan2((b[0] - a[0]) * n.dir, (b[1] - a[1]) * n.dir);
      n.walk = (n.walk || 0) + dt * 6;
    }
    list.forEach(n => step(n, 0));
    let near = null, cardWasOpen = false, fr = 0;
    K.onFrame(dt => {
      const P = K.player; dt = Math.min(dt, .1);
      fr++;
      list.forEach((n, i) => {
        const d = Math.hypot(n.x - P.pos.x, n.z - P.pos.z);
        if (d < 250 || (fr & 15) === (i & 15)) step(n, d < 250 ? dt : dt * 16); // 먼 사람은 16프레임에 한 번만
        const y = hAt(n.x, n.z), bob = n.talk > 0 || n.pause > 0 ? 0 : Math.abs(Math.sin(n.walk || 0)) * .05;
        q.setFromAxisAngle(up, n.talk > 0 ? Math.atan2(P.pos.x - n.x, P.pos.z - n.z) : n.yaw);
        m.compose(v.set(n.x, y + .82 + bob, n.z), q, s); body.setMatrixAt(i, m);
        m.compose(v.set(n.x, y + 1.72 + bob, n.z), q, s); head.setMatrixAt(i, m);
      });
      body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
      // 가까운 사람(건물 카드보다 뒤 순위: 건물이 가까우면 ui.js 가 먼저 쓴다)
      if ((fr & 7) === 0) {
        let best = null, bd = 3.2; for (const n of list) { const d = Math.hypot(n.x - P.pos.x, n.z - P.pos.z); if (d < bd) { bd = d; best = n; } }
        near = best; const h = $("hint");
        if (near && h.hidden) { h.textContent = (K.mobile ? "" : "E  ") + L(`${near.t.n}과 이야기`, `Talk to ${near.t.n}`); h.hidden = false; h.dataset.npc = h.textContent; }
        else if (!near && h.dataset.npc) { if (h.textContent === h.dataset.npc) h.hidden = true; delete h.dataset.npc; }
      }
      cardWasOpen = !$("card").hidden;
    });
    K.on("act", () => {
      if (cardWasOpen || !near || !$("card").hidden) return; // 카드를 닫는 E 이거나 ui.js 가 건물 카드를 열었으면 양보
      const n = near, say = n.t.say[n.line++ % n.t.say.length];
      n.talk = 6;
      $("card").innerHTML = `<h2>${esc(n.t.n)}</h2><div class="fact">${esc(say.t)}</div><div class="row"><button id="c-close">${esc(L("고마워요", "Thanks"))}</button></div>`;
      $("card").hidden = false; $("c-close").onclick = K.closeCard;
      if (!n.met) { n.met = 1; K.rpg.addXP(5, n.t.n); }
      K.emit("npc", n);
    });
    K.npcs = { list, near: () => near };
  }
})();
