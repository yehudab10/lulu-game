// A FILM OF A SCENE, FOR LOOKING AT (athome=<id>): a picture every so many seconds, upright and sideways, with a finger on every ✋ as soon as it's there. GitHub keeps them (shots-*); it only checks that the scene gets to its end without an error. FILMS: [id, seconds between pictures]
const FILMS = [["stuck", 0.8], ["forwhat", 1.6]], SIZES = [["up", 390, 844], ["wide", 844, 390]];
module.exports = {
  name: "homefilm", hasTouch: true, save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin; for (const [id, every] of FILMS) for (const [n, w, h] of SIZES) {
      await p.setViewportSize({ width: w, height: h }); await p.goto(`${origin}/3d/storymode.html?test&storymode=1&athome=${id}`); if (!await t.until("window.__lulu3d && __lulu3d.state === 'smHere' && !!(__lulu3d.ctx.athome.now || {}).u", `${id} ${n}: it opens`, 90000)) continue; await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight * 0.7) || {}).id === 'scene'", "the loading picture is gone", 60000);
      await t.game("(() => { const N = window.__F = ctx.athome.now; N.o.end = () => {}; N.byHand = N.step; N.step = () => {}; if (N.done) N.done = false; return 1; })()"); let s = { t: 0 }; const cuts = []; for (let i = 0; i < 130 && !s.end; i++) {
        s = await p.evaluate(async every => { const N = window.__F, k = Math.round(every * 30); for (let i = 0; i < k && !(N.said_ || []).includes("end"); i++) { if (N.asks && i % 12 === 0) N.asks.hit = true; N.byHand(1 / 30, {}); for (let q = 0; q < 8; q++) await 0; } const R = window.__lulu3d.ctx.renderer, was = R.info.autoReset; R.info.autoReset = false; R.info.reset(); R.render(N.set.scene, N.set.camera); const d = [R.info.render.calls, R.info.render.triangles]; R.info.autoReset = was; return { t: N.t, shot: N.shot, d, end: (N.said_ || []).includes("end") }; }, i ? every : 0.1);
        cuts.push([+s.t.toFixed(1), s.shot, ...s.d]); await t.frames(2); await t.shot(`${id}-${n}-${s.t.toFixed(1).padStart(5, "0")}-${s.shot}`); }
      console.log(`    ${id} ${n}: ${JSON.stringify(cuts)}`); t.check(`${id} ${n}: to its end`, s.end, String(s.t));
    }
    t.check("no errors", !t.errors.length, t.errors.slice(0, 4).join(" | "));
  },
};
