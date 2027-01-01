// ▶ PLAY WITHOUT A WAIT (ci/ipad-smooth): counted, not timed. What the first seconds of the game need is on the graphics card while the title stands there
// (features/interiors/worldkit.js, core/ahead.js): from the press on, no shader is built and none is drawn for the first time.  PLAYFIRST=print: every frame that asks for something
const { HOOK, line, busy } = require("../lib/frameprobe.js");
const { WHO, look } = require("../lib/whofirst.js");
module.exports = {
  name: "playfirst", fast: false, viewport: { width: 597, height: 417 },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin; await p.addInitScript(HOOK); await p.goto(origin + "/3d/index.html?test&shaderlog=0&enable=all,adspend,animals,broadway,campus,coney,farm,gallery,ilstreet,manhattan,market,qtrain,route,stocks,subway,timessq&pets=1&worldkit=1");
    if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.frames > 10`, "the title", 120000)) return;
    await p.evaluate(async () => { window.__ah = await import("/3d/js/core/ahead.js"); window.__wk = await import("/3d/js/features/interiors/worldkit.js"); window.__fp.tag = () => __lulu3d.state; window.__fp.on = true; }); await p.evaluate(WHO);
    // (the hardest moment there is: a rocket is on its way up over her street. By the clock one is in the sky in every third or fourth start; else this test would know it only now and then)
    await t.L(`(C => { const at = 903610; C.force.rest = false; C.force.end = "go"; C.force.t = () => (__lulu3d.state === "title" ? at : at + (__lulu3d.frames - window.__press) / 60); })(__lulu3d.ctx.space.clock)`);
    if (!await t.until(`__lulu3d.ctx.town.standing.some(b => b.ready) && window.__ah.aheadLeft() === 0 && window.__wk.WORLD.scene > 0`, "all of it has gone over", 240000)) return;
    const w = await t.L(`({ W: window.__wk.WORLD, A: window.__ah.AHEAD })`); await t.frames(20); const U = await p.evaluate(() => window.__undrawn());
    const at = await p.evaluate(() => { const n = window.__fp.frames.length; window.__press = __lulu3d.frames; document.querySelector("#screenCard #play").click(); return n; }); await t.frames(150);
    const F = await p.evaluate(() => window.__fp.frames), after = F.slice(at), sum = k => after.reduce((n, f) => n + f[k], 0), base = F[at].f, title = F.slice(0, at);
    for (const f of F) if (process.env.PLAYFIRST === "print" && busy(f)) console.log("    " + line(f, base), f.names.join(", ").slice(0, 400));
    console.log(`    the title: ${title.length} frames, built ${title.reduce((n, f) => n + f.prog, 0)}, most in one ${Math.max(...title.map(f => f.prog))} · after the press: built ${sum("prog")} first ${sum("first")} wait ${sum("wait").toFixed(0)} ms · worst frame ${Math.max(...after.map(f => f.ms))} ms · most sent in one ${Math.max(...after.map(f => f.tex + f.buf)).toFixed(1)} MB`, JSON.stringify(w));
    const q = await look(p); if (q.first.length) console.log("    built but not drawn at the press:\n      " + U.join("\n      ")); if (q.first.length || process.env.PLAYFIRST === "print") for (const w of q.all) console.log("    " + w);
    t.check(`from ▶ PLAY on no shader is built for what she sees (${q.kit} by the rooms' list, beside it)`, q.built.length === 0, q.say(q.built));
    t.check("…and none is drawn for the first time", q.first.length === 0, q.say(q.first));
    await t.shot("playfirst");
  },
};
