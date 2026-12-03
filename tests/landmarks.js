// 랜드마크 사진: 경농관, 자작마루 지붕과 정문, 하늘못을 가까이와 중간 거리에서 찍는다
module.exports = async ({ browser, base, out }) => {
  const page = await browser.newPage({ viewport: { width: 1100, height: 700 } }), errs = [];
  page.on("pageerror", e => errs.push(e.message));
  await page.goto(base + "index.html?gfx=mid", { waitUntil: "commit" });
  await page.waitForFunction(() => window.__g && window.__g.landmarks && window.__g.role, null, { timeout: 90000 });
  await page.evaluate(() => { const K = window.__g; K.role.setRole("fresh"); K.closeCard(); });
  const shots = [["gyeongnong-near", -190, 125, 0.35, 0.3, 22], ["gyeongnong-mid", -150, 170, 0.6, 0.35, 60], ["jajak-near", -98, 135, 0, 0.3, 24], ["gate", -372, 24, -1.9, 0.18, 13], ["pond", 244, 30, 0, 0.5, 40]];
  for (const [n, x, z, yaw, pitch, dist] of shots) {
    await page.evaluate(([x, z, yaw, pitch, dist]) => { const K = window.__g; K.closeCard(); K.player.pos.x = x; K.player.pos.z = z; K.player.cam.yaw = yaw; K.player.cam.pitch = pitch; K.player.cam.dist = dist; }, [x, z, yaw, pitch, dist]);
    await page.waitForTimeout(1500); await page.evaluate(() => window.__g.closeCard()); await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/lm-${n}.png` });
  }
  console.log("calls", await page.evaluate(() => window.__g.renderer.info.render.calls));
  if (errs.length) throw Error(errs.join(" | "));
};
