// Story Mode, chapter 2.3: she goes over the edge, and nothing stands still (features/fivemin/otherside.js): what the other side needs is on the graphics card before, a little a frame.
// Counted frame by frame from the water to ten seconds after (scripts/lib/frameprobe.js).  FLIP=print: every frame that asks for something, too
const { HOOK, line, busy } = require("../../lib/frameprobe.js");
module.exports = (name, look, view) => ({
  name, fast: false, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: look } }, viewport: view,
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin; await p.addInitScript(HOOK); await p.goto(origin + "/3d/storymode.html?test&storymode=1&shaderlog=0"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    await p.evaluate(async () => {
      window.__pd = await import("/3d/js/features/fivemin/puddle.js"); window.__sd = await import("/3d/js/features/fivemin/otherside.js"); const m = await import("/3d/js/core/ctx.js");
      m.hook("controls", ctl => { const q = window.__pd.now(); if (!q || !window.__go || m.ctx.state !== "playing") return; const w = q.w_, o = window.__sd.now(); if (o.side === "today" && !q.dry) ctl.steer = Math.max(-1, Math.min(1, -((1.2 - w.z) * 0.12 - w.a) * -2)); ctl.throttle = m.ctx.car.speed < 11 && !q.dry ? 0.8 : 0; }, 600);
      window.__fp.tag = () => { const o = window.__sd.now(), q = window.__pd.now(); return o ? `${o.side}${o.go ? "*" : ""} x${q.w_.x.toFixed(0)}` : "-"; };
    });
    await t.game(`(ctx.five.begin(2), ctx.five.play("puddle"))`); if (!await t.until("window.__pd.now() && window.__pd.now().t > 1", "the water", 180000)) return; await p.evaluate(() => { __fp.on = true; __go = 1; });
    if (!await t.until("window.__sd.now().go", "over the edge", 240000)) return; if (!await t.until("window.__sd.now().side === 'old' && window.__sd.now().t > 10", "ten seconds over there", 90000)) return;
    const F = await p.evaluate(() => __fp.frames), at = F.findIndex(f => /\*/.test(f.tag)), base = F[at].f, most = (a, b, k) => F.slice(Math.max(0, a), b).reduce((m, f) => f[k] > m[k] ? f : m), mb = f => f.tex + f.buf;
    for (const [i, f] of F.entries()) if (i > at - 400 && busy(f)) console.log("    " + line(f, base), f.names.slice(0, 5).join(", ").slice(0, 200)); for (const f of F) f.mb = +mb(f).toFixed(2);
    for (const [w, a, b] of [["in the water", 30, at], ["from the edge on", at, F.length]]) console.log(`    ${look} ${view.width}x${view.height} ${w}: ` + ["prog", "first", "mb", "rt", "wait", "ms"].map(k => `${k} ${most(a, b, k)[k]} (${most(a, b, k).f - base})`).join(" · "));
    const k = q => most(at - 2, F.length, q); t.check("over the edge hardly a shader is built inside a frame", k("prog").prog <= 3, line(k("prog"), base)); t.check("…or drawn for the first time", k("first").first <= 6, line(k("first"), base)); t.check("…and hardly anything is sent", k("mb").mb <= 1.5, line(k("mb"), base)); t.check("…or made room for", k("rt").rt <= 1, line(k("rt"), base));
  },
});
