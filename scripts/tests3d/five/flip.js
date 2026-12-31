// Story Mode, chapter 2.3: she goes over the edge, and nothing stands still (features/fivemin/otherside.js): what the other side needs is on the graphics card before, a little a frame.
// Counted frame by frame from the water to ten seconds after (scripts/lib/frameprobe.js).  FLIP=print: every frame that asks for something, too
const { HOOK, line, busy } = require("../../lib/frameprobe.js");
module.exports = (name, look, view) => ({
  name, fast: false, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: look } }, viewport: view,
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin; await p.addInitScript(HOOK); await p.goto(origin + "/3d/storymode.html?test&storymode=1&shaderlog=0" + (look === "high" ? "&enable=bloom" : "")); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    await p.evaluate(async () => {
      window.__pd = await import("/3d/js/features/fivemin/puddle.js"); window.__sd = await import("/3d/js/features/fivemin/otherside.js"); const m = await import("/3d/js/core/ctx.js");
      m.hook("controls", ctl => { const q = window.__pd.now(); if (!q || !window.__go || m.ctx.state !== "playing") return; const w = q.w_, o = window.__sd.now(); if (o.side === "today" && !q.dry) ctl.steer = Math.max(-1, Math.min(1, -((1.2 - w.z) * 0.12 - w.a) * -2)); ctl.throttle = m.ctx.car.speed < 11 && !q.dry ? 0.8 : 0; }, 600);
      window.__fp.tag = () => { const o = window.__sd.now(), q = window.__pd.now(); return o ? `${o.side}${o.go ? "*" : ""} x${q.w_.x.toFixed(0)}` : "-"; };
    });
    await t.game(`(ctx.five.begin(2), ctx.five.play("puddle"))`); if (!await t.until("window.__pd.now() && window.__pd.now().t > 1", "the water", 180000)) return; await p.evaluate(() => { __fp.on = true; __go = 1; });
    if (!await t.until("window.__sd.now().go", "over the edge", 240000)) return; await t.until("window.__sd.now().th > 1.5", "halfway", 30000); await t.shot("half"); if (!await t.until("window.__sd.now().side === 'old' && window.__sd.now().t > 1", "over there", 90000)) return; await t.shot("there");
    t.check("today is in the puddles there, and people are on the street", await t.L("(() => { const o = window.__sd.now(); return o.T.cost.draws > 15 && o.over_ && o.two && o.folk.all.length === 20 && o.folk.all.some(q => q.p.obj.visible); })()"), JSON.stringify(await t.L("window.__sd.now().T.cost")));
    if (!await t.until("window.__sd.now().side === 'old' && window.__sd.now().t > 10", "ten seconds over there", 90000)) return; await t.shot("later"); if (!await t.until("window.__sd.now().over", "and back again", 240000)) return; await t.until("window.__pd.now().dry && window.__pd.now().dry.t > 8", "the sun", 90000); await t.shot("back");
    const F = await p.evaluate(() => __fp.frames), at = F.findIndex(f => /^today\*/.test(f.tag)), home = F.findIndex((f, i) => i > at + 100 && /\*/.test(f.tag)), base = F[at].f, most = (a, b, k) => F.slice(Math.max(0, a), b).reduce((m, f) => f[k] > m[k] ? f : m); for (const f of F) f.mb = +(f.tex + f.buf).toFixed(2);
    for (const f of F) if (busy(f)) console.log("    " + line(f, base), f.names.slice(0, 6).join(", ").slice(0, 200)); const q = await t.L("(() => { const q = window.__sd.now().q; return q && q.count; })()"); console.log("    ahead:", JSON.stringify(q));
    const PARTS = [["the drive", 30, at], ["the edge", at, at + 400], ["over there", at + 400, home], ["back", home, F.length]]; for (const [w, a, b] of PARTS) console.log(`    ${look} ${view.width}x${view.height} ${w}: ` + ["prog", "first", "mb", "rt", "wait", "ms"].map(k => `${k} ${most(a, b, k)[k]} (${most(a, b, k).f - base})`).join(" · "));
    const sum = (a, b, k) => F.slice(a, b).reduce((n, f) => n + f[k], 0), k = q => most(at, at + 400, q); t.check("over the edge no shader is built", sum(at, at + 400, "prog") === 0, line(k("prog"), base)); t.check("…none is drawn for the first time", sum(at, at + 400, "first") === 0, line(k("first"), base) + " " + k("first").names.join(", ").slice(0, 200)); t.check("…hardly anything is sent", k("mb").mb <= 1.2, line(k("mb"), base)); t.check("…and no room made for a picture", k("rt").rt <= 1, line(k("rt"), base));
    t.check("on the way there never two shaders in one frame", most(30, at, "prog").prog <= 1, line(most(30, at, "prog"), base)); t.check("back in today nothing of it is kept", await t.L("(() => { const o = window.__sd.now(); return !o.rt && !o.folk && !o.over_; })()"));
  },
});
