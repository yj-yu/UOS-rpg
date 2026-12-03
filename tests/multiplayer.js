// 함께하기 스모크: server/node.js 를 띄운 뒤 두 창이 같은 채널에서 서로를 보는지, 이모트가 오가는지
// node tests/multiplayer.js <출력폴더>   (tests/run.js 가 아니라 직접 실행: 서버가 게임 파일을 같이 준다)
const { spawn } = require("child_process"), path = require("path"), fs = require("fs");
const out = process.argv[2] || "/tmp/uos-mp", PORT = 8790 + Math.floor(Math.random() * 100);
fs.mkdirSync(out, { recursive: true });
const srv = spawn("node", [path.join(__dirname, "../server/node.js")], { env: { ...process.env, PORT }, stdio: "inherit" });
(async () => {
  let code = 0; await new Promise(r => setTimeout(r, 800));
  const { chromium } = require("playwright");
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  try {
    const url = `http://localhost:${PORT}/index.html?gfx=low&server=ws://localhost:${PORT}/ws`, pages = [];
    for (const name of ["가나", "Bob"]) {
      const pg = await browser.newPage({ viewport: { width: 900, height: 640 } }); pg.on("pageerror", e => { console.error(name, e.message); code = 1; });
      await pg.goto(url, { waitUntil: "commit" }); await pg.waitForFunction(() => window.__g && window.__g.net, null, { timeout: 90000 });
      await pg.evaluate(n => { localStorage.setItem("uos.name", n); const K = window.__g; K.closeCard(); K.net.connect(); }, name);
      pages.push(pg);
    }
    await pages[0].waitForFunction(() => window.__g.net.status().count === 2, null, { timeout: 20000 });
    await pages[1].evaluate(() => { const K = window.__g; K.player.pos.x += 4; });
    await pages[0].waitForFunction(() => [...window.__g.net.peers.values()].some(p => p.mesh), null, { timeout: 20000 });
    await pages[1].evaluate(() => window.__g.net.emote("👋"));
    await pages[0].evaluate(() => { const K = window.__g, p = [...K.net.peers.values()][0]; K.player.cam.yaw = Math.atan2(K.player.pos.x - p.x, K.player.pos.z - p.z); K.player.cam.dist = 9; });
    await pages[0].waitForTimeout(1200);
    await pages[0].screenshot({ path: out + "/mp-peer.png" });
    console.log("A sees", JSON.stringify([...(await pages[0].evaluate(() => [...window.__g.net.peers.values()].map(p => [p.name, Math.round(p.x), Math.round(p.z), !!p.mesh])))]));
    console.log("PASS multiplayer");
  } catch (e) { console.error("FAIL multiplayer", e); code = 1; }
  await browser.close(); srv.kill(); process.exit(code);
})();
