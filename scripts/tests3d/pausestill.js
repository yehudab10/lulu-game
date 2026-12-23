// ⏸️ PAUSED, the picture behind the menu stands still and isn't drawn over and over (app.js › STILL; ci/polish-engine): a phone in her
// hand was as hot in a pause as in a chase. Real time, real draws (no ?test: that's where a player pauses).
//   • the menu and the 📱: after a second no draw at all, however long she reads; the moment she goes on, all of them again
//   • a button in the menu, a turned phone, another graphics level: one new picture (what stands behind may look different)
//   • with other players about nothing changes: they go on, so she sees them go on
module.exports = { name: "pausestill", async run(t) {
  const base = new URL(t.page.url()).origin, c = await t.page.context().browser().newContext({ viewport: { width: 480, height: 230 } }), errors = [];
  await c.addInitScript(() => { if (!localStorage.getItem("lulu3dSave")) localStorage.setItem("lulu3dSave", JSON.stringify({ best: 1000, settings: { quality: "low" }, f: { meta: { tutorialDone: true } } })); });
  await c.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort()); await c.routeWebSocket(/workers\.dev/, w => w.close());
  const p = await c.newPage(); p.on("pageerror", e => errors.push(String(e && e.stack || e).slice(0, 240)));
  const is = (code, ms = 60000) => p.waitForFunction(code, null, { timeout: ms, polling: 60 }).then(() => true, () => false);
  // (draws of the world, and the browser's own frames beside them, over ~1.5 s)
  const count = () => p.evaluate(() => new Promise(r => { const R = __lulu3d.renderer.info.render, a = R.frame, t0 = performance.now(); let n = 0; const f = () => { n++; if (performance.now() - t0 > 1500 && n > 8) r({ draws: R.frame - a, frames: n }); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  const still = () => is(`__lulu3d.ctx.paused && __lulu3d.ctx.stillInfo.on && !__lulu3d.ctx.stillInfo.due`, 20000);
  try {
    await p.goto(`${base}/3d/?src=1`);
    if (!t.check("the title, her street ready", await is(`window.__lulu3d && __lulu3d.ctx.playGateInfo && __lulu3d.ctx.playGateInfo().ready`, 90000), errors[0])) return;
    await p.evaluate(() => { document.querySelector("#screenCard #play").click(); });
    if (!t.check("on foot at home", await is(`__lulu3d.ctx.foot && __lulu3d.ctx.foot.phase === "walk"`), errors[0])) return;
    const go = await count(); t.check("she walks: every frame is drawn", go.draws >= go.frames - 2, JSON.stringify(go));
    for (const how of ["the menu", "the phone"]) {
      if (how === "the phone") await p.evaluate(() => { __lulu3d.ctx.phone.openPhone(); }); else await p.keyboard.press("Escape", { delay: 250 });
      if (!t.check(`${how}: the picture comes to rest`, await still(), await p.evaluate(() => JSON.stringify([__lulu3d.ctx.paused, __lulu3d.ctx.stillInfo])))) continue;
      const s = await count(); t.check("…no draw at all while she reads", s.draws === 0 && s.frames > 5, JSON.stringify(s));
      const w = await p.evaluate(() => { const L = __lulu3d, a = L.ctx.stillInfo.draws; document.body.click(); return a; });
      t.check("…a press: one new picture", await is(`__lulu3d.ctx.stillInfo.draws > ${w}`, 5000));
      await p.evaluate(() => { __lulu3d.ctx.mp = Object.create(__lulu3d.ctx.mp, { connected: { value: true, configurable: true }, riders: { value: 2, configurable: true } }); });
      const m = await count(); t.check("…with somebody else about it's drawn as ever", m.draws >= m.frames - 3, JSON.stringify(m));
      await p.evaluate(() => { __lulu3d.ctx.mp = Object.getPrototypeOf(__lulu3d.ctx.mp); });
      if (how === "the phone") await p.evaluate(() => { __lulu3d.ctx.phone.closePhone(); }); else await p.keyboard.press("Escape", { delay: 250 });
      t.check(`${how} closes`, await is(`!__lulu3d.ctx.paused`, 10000));
      const g = await count(); t.check(`${how} closed: it goes on, every frame`, g.draws >= g.frames - 2, JSON.stringify(g));
    }
    t.check("no error", !errors.length, errors.slice(0, 2).join(" | "));
  } finally { await c.close(); }
} };
