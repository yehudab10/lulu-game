// 🍏 AUTO graphics on an iPad (core/quality.js, ci/ipad-smooth). An iPad draws three to four times a phone's pixels. When its chip needs 17…33 ms a picture,
// the display shows every second one: a steady 33 ms with little work of the game's, which AUTO took for a display held at 30 (Low Power Mode) — and left
// the iPad at 30 fps for good. Now the chip is timed. And what a device held is remembered on it: no stuttering its way down again at every start.
module.exports = {
  name: "gfxpad", viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 2,
  userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)",
  query: "&enable=atmos",
  save3d: { best: 1000, settings: { quality: "auto", vibration: true, steerSens: 1, calm: false, tv: "off", hud: 1, hudMode: "full", chatter: "normal" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    t.check("an iPad gets MEDIUM, at one and a half dots a point at the most", await g(`L3.gfx.tier === "medium" && L3.gfx.prCap === 1.5`), JSON.stringify(await g(`L3.gfx.info()`)));
    // a made-up device: `per` ms of its chip for a million dots, `js` ms of ours; held = a display that shows 30 a second whatever we do
    const SIM = `const Q = await import("./js/core/quality.js"), G = Q.gfx, c = __lulu3d.ctx, was = c.state; c.state = "playing"; G.setting = "auto"; G.tier = "medium"; G.T = Q.TIERS.medium; G.prCap = 1.5; G.demoted = null; G.pixelRatio = 1.5; Q.adaptReset();
      const play = (per, secs, { js = 5, held = false, timed = true } = {}) => { let T = 0, under = 0, n = 0; while (T < secs * 1000) { const chip = per * 1180 * 820 * G.pixelRatio ** 2 / 1e6, iv = Math.max(Math.ceil(Math.max(js, chip) / 16.67), held ? 2 : 1) * 16.67; T += iv; if (iv > 20) under += iv; if (G.ask && timed) Q.chipTime(chip); const r = Q.adaptFrame(iv, js); if (r) n++; if (r === "tier") break; } return { pr: +G.pixelRatio.toFixed(2), under: Math.round(under / 1000), n, capped: G.capped30, tier: G.demoted }; };`;
    const sim = body => t.L(`(async () => { ${SIM} const out = await (async () => { ${body} })(); c.state = was; Q.adaptReset(); G.pixelRatio = G.prCap; return out; })()`);
    const slow = await sim(`return [10, 14].map(per => { G.pixelRatio = 1.5; Q.adaptReset(); return play(per, 120); });`);
    t.check("a chip that misses every second picture isn't taken for a display held at 30: the resolution comes down until it runs at 60", slow.every(r => r.under < 25 && r.pr < 1.5 && r.pr >= 0.8 && !r.capped && !r.tier), JSON.stringify(slow));
    const low = await sim(`return [3, 6, 9].map(per => { G.pixelRatio = 1.5; Q.adaptReset(); return play(per, 120, { held: true }); });`);
    t.check("Low Power Mode (a display held at 30): the picture stays, or is back, at its full sharpness", low.every(r => r.pr === 1.5 && r.capped && !r.tier), JSON.stringify(low));
    const free = await sim(`return play(5, 60);`); t.check("a chip that is quick enough: nothing changes", free.n === 0 && free.under === 0, JSON.stringify(free));
    // each climb that fails waits twice as long before the next one
    const climb = await sim(`G.pixelRatio = 1.5; const a = play(11, 60), b = play(11, 540); return { a, b };`); t.check("it doesn't try the higher resolution over and over", climb.b.n <= 12, JSON.stringify(climb));
    // the clock behind it: a fence behind the frame's last draw
    await t.L(`(__lulu3d.gfx.chipMs = null, __lulu3d.ctx.gfxDebug.timeChip(), true)`); t.check("the chip can be timed here", await t.until(`__lulu3d.gfx.chipMs > 0`, "the fence", 20000), await g(`L3.gfx.chipMs`));
    // the title at full sharpness, play at what it held — in one change, as the picture changes anyway
    const back = await sim(`G.pixelRatio = 1.5; play(14, 60); const held = G.pixelRatio; c.state = "title"; Q.adaptFrame(16.7, 5); const title = G.pixelRatio; c.state = "playing"; const r = Q.adaptFrame(16.7, 5); return { held, title, r, play: G.pixelRatio };`);
    t.check("the title is sharp, and back in the world she has what the device held", back.title === 1.5 && back.held < 1.4 && back.r === "res" && Math.abs(back.play - back.held) < 0.01, JSON.stringify(back));
    // …and at the next start
    await sim(`window.__heldTest = true; G.pixelRatio = 1.5; play(14, 60); await new Promise(r => setTimeout(r, 10)); return 1;`); await t.until(`localStorage.getItem("lulu3dPicture")`, "remembered", 20000);
    const kept = await t.L(`JSON.parse(localStorage.getItem("lulu3dPicture"))`); t.check("remembered on this device", kept && kept.pr < 1.4 && kept.on === "medium", JSON.stringify(kept));
    await t.page.addInitScript(() => { window.__heldTest = true; }); await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "the game again", 240000);
    const next = await t.L(`import("./js/core/quality.js").then(Q => { const c = __lulu3d.ctx, G = Q.gfx, a = G.pixelRatio, was = c.state; Q.adaptFrame(16.7, 5); c.state = "playing"; const r = Q.adaptFrame(16.7, 5); c.state = was; return { a, r, b: G.pixelRatio, tier: G.tier }; })`);
    t.check("the next start: a sharp title, and play begins where this device was the last time", next.a === 1.5 && next.r === "res" && Math.abs(next.b - kept.pr) < 0.01, JSON.stringify([next, kept]));
  },
};
