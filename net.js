/* net.js: 함께 걷기(실시간 멀티플레이). 서버가 없으면 혼자 하기 그대로.
   서버 주소: ?server=wss://.../ws, 또는 config.js 의 window.UOS_SERVER. 서버 코드는 server/(Cloudflare Durable Object 또는 Node).
   보내는 것: 이름(12자), 역할, 위치(움직일 때 초당 최대 5번), 정해진 이모트. 자유 채팅은 없다.
   보이는 아바타는 가까운 순으로 최대 MAXV 명(휴대폰은 적게). 저장: uos.name, uos.net.auto
   API: KRPG.net {status(), connect(), disconnect(), emote(e), peers} 이벤트: KRPG.on("netStatus") */
(function () {
  "use strict";
  const K = window.KRPG, L = (a, b) => I18N.L(a, b), $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const QS = new URLSearchParams(location.search);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const URL0 = QS.get("server") === "off" ? "" : (QS.get("server") || window.UOS_SERVER || "");
  const ROLEC = { fresh: "#1a5fb4", grad: "#5b3f8c", staff: "#2f6f4f", hiker: "#c0562b", "": "#5a6b80" };

  K.onBuilt(function () {
    const T = K.T, P = K.player, peers = new Map(), MAXV = K.tier === "low" ? 10 : 24;
    let ws = null, state = "offline", me = 0, ch = 0, emotes = ["👋", "🎉", "👍", "😂", "🍚", "📚", "🥾", "❤️"], retry = 0, retryT = 0, pingT = 0, sendT = 0, last = "", wanted = false;

    const status = () => ({ state, ch, count: state === "online" ? peers.size + 1 : 0, server: !!URL0 });
    const setState = s => { state = s; paintBtn(); K.emit("netStatus", status()); if (!$("card").hidden && $("card").dataset.net) openPanel(); };

    function label(text, big) {
      const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
      g.font = big ? "44px sans-serif" : "bold 26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      if (!big) { const w = Math.min(250, g.measureText(text).width + 24); g.fillStyle = "#14213dcc"; g.beginPath(); g.roundRect(128 - w / 2, 12, w, 40, 18); g.fill(); g.fillStyle = "#fff"; }
      g.fillText(text, 128, 33);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
      const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthWrite: false, transparent: true })); s.scale.set(big ? 2.2 : 3.2, big ? .55 : .8, 1); return s;
    }
    function ensureMesh(p) {
      if (p.mesh) return;
      p.mesh = K.makeStudent(ROLEC[p.role] || ROLEC[""]); p.tag = label(p.name); p.tag.position.y = 2.35; p.mesh.add(p.tag);
      p.mesh.position.set(p.x, K.hAt(p.x, p.z), p.z); K.scene.add(p.mesh);
    }
    function dropMesh(p) {
      if (!p.mesh) return;
      K.scene.remove(p.mesh);
      p.mesh.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
      p.mesh = null; p.emo = null;
    }
    function addPeer(id, name, role, x, z, yaw) { if (id === me) return; const p = peers.get(id) || { id, x, z, yaw, tx: x, tz: z, tyaw: yaw, m: 0 }; Object.assign(p, { name, role }); peers.set(id, p); }

    function connect() {
      if (!URL0) { K.toast(L("아직 함께하기 서버가 연결되지 않았어요. 지금은 혼자 걷기만 돼요.", "No multiplayer server is set up yet. Solo walking for now.")); return; }
      if (ws) return;
      wanted = true; put("uos.net.auto", "1"); setState("connecting");
      try { ws = new WebSocket(URL0); } catch (e) { ws = null; return fail(); }
      ws.onopen = () => {
        retry = 0;
        ws.send(JSON.stringify({ t: "hello", name: get("uos.name") || "", role: (K.role && K.role.state.role) || "", x: P.pos.x, z: P.pos.z }));
      };
      ws.onmessage = e => {
        if (e.data === "pong") return;
        let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.t === "welcome") {
          me = m.id; ch = m.ch; if (m.emotes) emotes = m.emotes; for (const p of peers.values()) dropMesh(p); peers.clear();
          for (const q of m.peers) addPeer(...q);
          setState("online"); K.toast(L(`함께하기 ${ch}번 채널, ${peers.size + 1}명`, `Joined channel ${ch}, ${peers.size + 1} online`));
        } else if (m.t === "join") { addPeer(m.id, m.name, m.role, 0, 0, 0); peers.get(m.id).far = 1; setState(state); }
        else if (m.t === "leave") { const p = peers.get(m.id); if (p) { dropMesh(p); peers.delete(m.id); setState(state); } }
        else if (m.t === "role") { const p = peers.get(m.id); if (p) { p.role = m.role; dropMesh(p); } }
        else if (m.t === "ps") for (const [id, x, z, yaw, mv] of m.ps) { const p = peers.get(id); if (!p) continue; if (p.far) { p.x = x; p.z = z; p.far = 0; } p.tx = x; p.tz = z; p.tyaw = yaw; p.m = mv; p.seen = performance.now(); }
        else if (m.t === "emo") { const p = peers.get(m.id); if (p) showEmo(p, m.e); }
      };
      ws.onclose = () => { ws = null; me = 0; for (const p of peers.values()) dropMesh(p); peers.clear(); if (wanted) fail(); else setState("offline"); };
      ws.onerror = () => {};
    }
    function fail() {
      setState("retry"); clearTimeout(retryT);
      const wait = Math.min(30, 2 ** retry++) * 1000; retryT = setTimeout(() => { if (wanted) connect(); }, wait);
    }
    function disconnect() { wanted = false; put("uos.net.auto", null); clearTimeout(retryT); if (ws) ws.close(); else setState("offline"); }
    function emote(e) {
      if (state !== "online") return;
      ws.send(JSON.stringify({ t: "emo", e })); showEmo({ mesh: P.mesh, self: 1 }, e);
    }
    function showEmo(p, e) {
      if (!p.mesh) return;
      const s = label(e, true); s.position.y = 2.95; p.mesh.add(s);
      setTimeout(() => { if (s.parent) s.parent.remove(s); s.material.map.dispose(); s.material.dispose(); }, 3000);
    }
    K.on("role", r => { if (state === "online") ws.send(JSON.stringify({ t: "role", role: r.id })); });

    /* 단추와 창 */
    const btn = document.createElement("button"); btn.id = "b-net"; btn.setAttribute("aria-label", L("함께하기", "Play together"));
    $("menu").prepend(btn); btn.onclick = openPanel;
    function paintBtn() { btn.textContent = "👥"; btn.style.boxShadow = state === "online" ? "0 0 0 3px #2fb36b" : state === "connecting" || state === "retry" ? "0 0 0 3px #e2a33c" : ""; }
    function openPanel() {
      const st = { offline: L("혼자 걷는 중", "Walking solo"), connecting: L("연결하는 중", "Connecting"), retry: L("다시 연결하는 중", "Reconnecting"), online: L(`${ch}번 채널, ${peers.size + 1}명 접속`, `Channel ${ch}, ${peers.size + 1} online`) }[state];
      $("card").dataset.net = 1;
      $("card").innerHTML = `<h2>${esc(L("함께 걷기", "Walk together"))}</h2><div class="sub">${esc(st)}</div>` +
        (URL0 ? `<label class="netname">${esc(L("이름(12자, 다른 사람에게 보여요)", "Name (12 chars, shown to others)"))}<input id="n-name" maxlength="12" value="${esc(get("uos.name") || "")}" placeholder="${esc(L("새내기", "Newbie"))}"></label>`
          : `<div class="fact">${esc(L("아직 함께하기 서버가 연결되지 않았어요. 서버가 열리면 여기서 같은 캠퍼스를 걷는 사람들을 볼 수 있어요.", "The multiplayer server is not set up yet. Once it opens you'll see other people walking the same campus here."))}</div>`) +
        (state === "online" ? `<div class="emos">${emotes.map(e => `<button class="emo" data-e="${esc(e)}">${esc(e)}</button>`).join("")}</div>` : "") +
        `<div class="note">${esc(L("실명이나 연락처는 이름에 쓰지 마세요. 채팅은 없고 이모트만 있어요.", "Don't use your real name or contact info. There is no chat, only emotes."))}</div>` +
        `<div class="row"><button class="ghost" id="c-close">${esc(L("닫기", "Close"))}</button>${URL0 ? `<button id="n-go">${esc(state === "offline" ? L("함께하기", "Join") : L("나가기", "Leave"))}</button>` : ""}</div>`;
      $("card").hidden = false;
      $("c-close").onclick = () => { delete $("card").dataset.net; K.closeCard(); };
      const go = $("n-go"); if (go) go.onclick = () => { const n = $("n-name"); if (n) put("uos.name", n.value.trim().slice(0, 12)); state === "offline" ? connect() : disconnect(); };
      for (const b of $("card").querySelectorAll(".emo")) b.onclick = () => emote(b.dataset.e);
    }
    K.on("close", () => delete $("card").dataset.net);
    paintBtn();

    /* 매 프레임: 내 위치 보내기, 다른 사람 따라 그리기(가까운 MAXV 명만) */
    let vis = 0;
    K.onFrame(dt => {
      if (state !== "online") return;
      sendT += dt; pingT += dt;
      if (sendT > .2) {
        sendT = 0;
        const s = `${P.pos.x.toFixed(1)},${P.pos.z.toFixed(1)},${P.yaw.toFixed(1)}`;
        if (s !== last) { last = s; ws.send(JSON.stringify({ t: "p", x: +P.pos.x.toFixed(1), z: +P.pos.z.toFixed(1), yaw: +P.yaw.toFixed(2), m: P.speed > 0 ? 1 : 0 })); pingT = 0; }
      }
      if (pingT > 30) { pingT = 0; ws.send("ping"); }
      if ((vis = (vis + 1) % 15) === 0) { // 보일 사람 고르기
        const arr = [...peers.values()].filter(p => !p.far).sort((a, b) => Math.hypot(a.x - P.pos.x, a.z - P.pos.z) - Math.hypot(b.x - P.pos.x, b.z - P.pos.z));
        arr.forEach((p, i) => { const show = i < MAXV && Math.hypot(p.x - P.pos.x, p.z - P.pos.z) < 300; if (show) ensureMesh(p); else dropMesh(p); });
      }
      const k = Math.min(1, dt * 8);
      for (const p of peers.values()) {
        p.x += (p.tx - p.x) * k; p.z += (p.tz - p.z) * k; let d = p.tyaw - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * k;
        if (!p.mesh) continue;
        p.mesh.position.set(p.x, K.hAt(p.x, p.z), p.z); p.mesh.rotation.y = p.yaw;
        const u = p.mesh.userData; if (u.legL) { p.w = (p.w || 0) + (p.m ? dt * 9 : 0); const a = p.m ? Math.sin(p.w) * .6 : 0; u.legL.rotation.x = a; u.legR.rotation.x = -a; }
      }
    });
    // KAIST 판 차량, 전투 모듈이 부르는 함수들. 시립대 서버는 아직 차량, 주먹을 나누지 않으므로 혼자 하기처럼 동작한다.
    const noop = () => {};
    K.net = { status, connect, disconnect, emote, peers, online: false, isHost: false, id: null,
      swing: noop, hurt: noop, respawn: noop, punchPeer: noop, hurtPeer: noop, hurtCar: noop, pushCar: noop,
      claimVehicle: (key, done) => done && done(true), releaseVehicle: noop };
    if (URL0 && get("uos.net.auto") === "1" && !navigator.webdriver) setTimeout(connect, 1500);
  });
})();
