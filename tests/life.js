// 학식과 NPC 스모크: 학생회관 카드에 메뉴와 먹기 단추가 붙고, 먹으면 빨라지고, 사람 옆에서 E로 대화가 열리는지
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.goto(base + "index.html?gfx=low", { waitUntil: "commit" });
  await page.waitForFunction(() => window.__g && window.__g.npcs && window.__g.role, null, { timeout: 90000 });
  await page.evaluate(() => { const K = window.__g; K.role.setRole("grad"); K.closeCard(); });
  // 학생회관 옆으로
  await page.evaluate(() => { const K = window.__g, B = K.buildings.find(B => B.b.n === "학생회관");
    for (let a = 0; a < 64; a++) { const x = B.c[0] + Math.cos(a / 10) * 40, z = B.c[1] + Math.sin(a / 10) * 40; let lo = 0, hi = 1; for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (K.buildingAt(B.c[0] + (x - B.c[0]) * m, B.c[1] + (z - B.c[1]) * m)) lo = m; else hi = m; } const px = B.c[0] + (x - B.c[0]) * (hi + .04), pz = B.c[1] + (z - B.c[1]) * (hi + .04); if (!K.buildingAt(px, pz)) { K.player.pos.x = px; K.player.pos.z = pz; break; } } });
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.__g.emit("act"));
  await page.waitForTimeout(400);
  const food = await page.evaluate(() => document.querySelectorAll("#card .fp").length);
  console.log("food places on card", food); await page.screenshot({ path: out + "/life-food.png" });
  if (food < 2) throw Error("menu not shown");
  await page.evaluate(() => document.querySelector("#card .fp button").click());
  const sp = await page.evaluate(() => window.__g.speedMul); console.log("speedMul", sp); if (sp !== 1.2) throw Error("no buff");
  // 사람 옆으로
  await page.evaluate(() => { const K = window.__g; K.closeCard(); const n = K.npcs.list[0]; K.player.pos.x = n.x + 1.2; K.player.pos.z = n.z; });
  await page.waitForTimeout(800);
  await page.evaluate(() => window.__g.closeCard());
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__g.emit("act"));
  await page.waitForTimeout(400);
  const talk = await page.evaluate(() => !document.getElementById("card").hidden && document.getElementById("card").innerText);
  console.log("talk", JSON.stringify(talk)); await page.screenshot({ path: out + "/life-npc.png" });
  if (!talk) throw Error("npc talk did not open");
  console.log("calls", await page.evaluate(() => window.__g.renderer.info.render.calls), "npcs", await page.evaluate(() => window.__g.npcs.list.length));
  if (errs.length) throw Error(errs.join(" | "));
};
