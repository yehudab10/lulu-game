// 🍏 AUTO graphics on an iPad (core/quality.js, ci/ipad-smooth). An iPad draws three to four times a phone's pixels. When its chip needs 17…33 ms a picture,
// the display shows every second one: a steady 33 ms with little work of the game's, which AUTO took for a display held at 30 (Low Power Mode) — and left
// the iPad at 30 fps for good. Now a smaller picture is tried once: quicker → it was the chip; not quicker → the system, and the full picture is back.
// And what a device held is remembered on it: no stuttering its way down again at every start.
module.exports = {
  name: "gfxpad", viewport: { width: 1180, height: 820 }, hasTouch: true, deviceScaleFactor: 2,
  userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)",
  query: "&enable=atmos",
  save3d: { best: 1000, settings: { quality: "auto", vibration: true, steerSens: 1, calm: false, tv: "off", hud: 1, hudMode: "full", chatter: "normal" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    t.check("an iPad gets MEDIUM, at one and a half dots a point", await g(`L3.gfx.tier === "medium" && L3.gfx.prCap === 1.5 && L3.gfx.pixelRatio === 1.5`), JSON.stringify(await g(`L3.gfx.info()`)));
    // a made-up device: `per` ms of its chip for a million dots, `js` ms of ours; held = a display that shows 30 a second whatever we do
    const SIM = `const Q = await import("./js/core/quality.js"), G = Q.gfx, c = __lulu3d.ctx, was = c.state; c.state = "playing"; G.setting = "auto"; G.tier = "medium"; G.T = Q.TIERS.medium; G.prCap = 1.5; G.demoted = null; G.pixelRatio = 1.5; Q.adaptReset();
      const play = (per, secs, { js = 5, held = false } = {}) => { let T = 0, under = 0, tier = false; const at = []; while (T < secs * 1000) { const chip = per * 1180 * 820 * G.pixelRatio ** 2 / 1e6, iv = Math.max(Math.ceil(Math.max(js, chip) / 16.67), held ? 2 : 1) * 16.67; T += iv; if (iv > 20) under += iv; const r = Q.adaptFrame(iv, js); if (r) at.push([Math.round(T / 1000), +G.pixelRatio.toFixed(2)]); if (r === "tier") { tier = true; break; } } return { pr: +G.pixelRatio.toFixed(2), under: Math.round(under / 1000), n: at.length, at, capped: G.capped30, tier }; };
      const again = () => { G.pixelRatio = 1.5; Q.adaptReset(); };`;
    const sim = body => t.L(`(async () => { ${SIM} const out = await (async () => { ${body} })(); c.state = was; Q.adaptReset(); G.pixelRatio = G.prCap; return out; })()`);
    const free = await sim(`return play(5, 120);`); t.check("an iPad that manages 60 keeps its full picture", free.n === 0 && free.under === 0 && free.pr === 1.5, JSON.stringify(free));
    const slow = await sim(`return [10, 14].map(per => { again(); return play(per, 120); });`);
    t.check("a chip that misses every second picture isn't taken for a display held at 30: the resolution comes down until it runs at 60", slow.every(r => r.under < 16 && r.pr < 1.5 && r.pr >= 1 && !r.capped && !r.tier), JSON.stringify(slow));
    const low = await sim(`return [3, 6, 9].map(per => { again(); return play(per, 600, { held: true }); });`);
    t.check("Low Power Mode (a display held at 30): one try, the full picture back within five seconds, and never again", low.every(r => r.pr === 1.5 && r.capped && !r.tier && r.n === 2 && r.at[1][0] - r.at[0][0] <= 5), JSON.stringify(low));
    const later = await sim(`const a = play(10, 60), b = play(10, 60, { held: true }), n = play(10, 300, { held: true }).n; return { a, b, n };`);
    t.check("Low Power Mode switched on while she plays: the picture is as good as it was or better, no level is lost, and one more try in five minutes at the most", later.b.pr >= later.a.pr - 0.01 && !later.b.tier && later.b.n <= 4 && later.n <= 3, JSON.stringify(later));
    const over = await sim(`const a = play(3, 30, { held: true }); play(3, 10); const b = play(14, 60); return { a, b, tries: (() => { let n = 0; for (let i = 0; i < 6; i++) { play(3, 20); n += play(3, 20, { held: true }).n; } return n; })() };`);
    t.check("Low Power Mode is over (a light moment ran quicker than 30): a slow chip gets its smaller picture again; switched on and off all day, a few tries at the most", over.a.pr === 1.5 && over.b.pr < 1.2 && !over.b.tier && over.tries <= 8, JSON.stringify(over));
    // quality first on the big screen (owner: "without ruining the quality"): a steady 30 looks for more down to ONE dot a point, no further; not there, and the sharp 30 is back
    const soft = await sim(`return [18, 20, 25].map(per => { again(); const a = play(per, 60), b = play(per, 60); return { pr: b.pr, before: a.at[0][1], low: Math.min(...a.at.concat(b.at).map(x => x[1])), later: b.n, capped: b.capped, tier: a.tier || b.tier }; });`);
    t.check("an iPad that can't do better at one dot a point keeps the sharp picture at 30: never softer than that, and no going up and down", soft.every(r => r.low >= 1 && r.pr >= 1.1 && r.later === 0 && r.capped && !r.tier), JSON.stringify(soft));
    const heavy = await sim(`play(12, 60); const a = G.pixelRatio, b = play(22, 5), c2 = play(12, 30); again(); play(12, 60); const long = play(20, 40), after = play(12, 200), end = play(12, 20); return { a, b, c: c2, long, after, end };`);
    t.check("a heavy corner for five seconds doesn't change what it holds", heavy.a >= 1 && heavy.b.pr >= 1 && heavy.b.pr <= 1.2 && heavy.c.under < 6, JSON.stringify([heavy.a, heavy.b, heavy.c]));
    t.check("a heavy place for long: the sharp 30; and out of it again she's back at 60 within a few minutes", heavy.long.pr >= 1 && !heavy.long.tier && heavy.end.under === 0 && heavy.end.pr >= 1, JSON.stringify([heavy.long, heavy.after, heavy.end]));
    // each climb that fails waits twice as long before the next one
    const climb = await sim(`const a = play(11, 60), b = play(11, 540); return { a, b };`); t.check("it doesn't try the higher resolution over and over", climb.b.n <= 8, JSON.stringify(climb));
    // the title at full sharpness, play at what it held — in one change, as the picture changes anyway
    const back = await sim(`play(14, 60); const held = G.pixelRatio; c.state = "title"; Q.adaptFrame(16.7, 5); const title = G.pixelRatio; c.state = "playing"; const r = Q.adaptFrame(16.7, 5); return { held, title, r, play: G.pixelRatio };`);
    t.check("the title is sharp, and back in the world she has what the device held", back.title === 1.5 && back.held < 1.4 && back.r === "res" && Math.abs(back.play - back.held) < 0.01, JSON.stringify(back));
    // …and at the next start
    await sim(`window.__heldTest = true; play(14, 60); await new Promise(r => setTimeout(r, 10)); return 1;`); await t.until(`localStorage.getItem("lulu3dPicture")`, "remembered", 20000);
    const kept = await t.L(`JSON.parse(localStorage.getItem("lulu3dPicture"))`); t.check("remembered on this device", kept && kept.pr > 0.6 && kept.pr < 1.4 && kept.on === "medium", JSON.stringify(kept));
    await t.page.addInitScript(() => { window.__heldTest = true; }); await t.page.reload(); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "the game again", 240000);
    const next = await t.L(`import("./js/core/quality.js").then(Q => { const c = __lulu3d.ctx, G = Q.gfx, a = G.pixelRatio, was = c.state; Q.adaptFrame(16.7, 5); c.state = "playing"; const r = Q.adaptFrame(16.7, 5); c.state = was; return { a, r, b: G.pixelRatio, tier: G.tier }; })`);
    t.check("the next start: a sharp title, and play begins where this device was the last time", next.a === 1.5 && next.r === "res" && Math.abs(next.b - kept.pr) < 0.01, JSON.stringify([next, kept]));
    // words and buttons are the page's own, not the picture's: they don't get softer with it
    t.check("the words and buttons over the picture are HTML, not part of it", await t.L(`(() => { const c = document.getElementById("scene"); return !!c && !c.querySelector("*") && [...document.querySelectorAll("button")].some(b => b.offsetParent && b.innerText.trim()); })()`));
  },
};
