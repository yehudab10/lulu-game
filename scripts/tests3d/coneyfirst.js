// 🚇 CONEY ISLAND WITHOUT A WAIT (ci/ipad-smooth): counted, not timed. While she sits in the Q the whole place goes to the graphics card, a little a frame (core/ahead.js):
// from the end of the ride on, no shader is built and none is drawn for the first time.  PLAYFIRST=print: every frame that asks for something
const { HOOK, line, busy } = require("../lib/frameprobe.js"), { WHO, look } = require("../lib/whofirst.js");
module.exports = {
  name: "coneyfirst", fast: false, viewport: { width: 597, height: 417 },
  save2d: { totalCoins: 500 }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const p = t.page, g = t.game, origin = new URL(p.url()).origin; await p.addInitScript(HOOK); await p.goto(origin + "/3d/index.html?test&shaderlog=0&enable=all,adspend,animals,broadway,campus,coney,farm,gallery,ilstreet,manhattan,market,qtrain,route,stocks,subway,timessq&pets=1&worldkit=1");
    if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.frames > 10`, "the title", 120000)) return;
    await p.evaluate(async () => { window.__ah = await import("/3d/js/core/ahead.js"); window.__fp.tag = () => __lulu3d.state + (__lulu3d.ctx.coney && __lulu3d.ctx.coney.in() ? " coney" : ""); window.__fp.on = true; }); await p.evaluate(WHO);
    // (the title has done its part, as it has for whoever reads it: else the street's own first draws fall into the ride)
    await p.evaluate(async () => { window.__wk = await import("/3d/js/features/interiors/worldkit.js"); }); if (!await t.until(`__lulu3d.ctx.town.standing.some(b => b.ready) && window.__ah.aheadLeft() === 0 && window.__wk.WORLD.scene > 0`, "the title's part is done", 240000)) return;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), Object.assign(ctx.coney.debug.C.force, { shut: false, open: true, month: 6 }), true)`);
    await g(`(window.__up = false, ctx.town.load("midwood").then(() => { const h = ctx.town.home, sp = ctx.town.spotOf("midwood", "luluHome", h.exitS); if (ctx.foot.active) ctx.foot.end("test"); ctx.town.warp({ town: "midwood", exitS: h.exitS, at: { x: sp.x, z: sp.z, h: 0 }, quiet: true }); ctx.foot.start("droveOff", { noIntro: true, drivable: true }); window.__up = true; }).catch(e => { window.__up = String(e); }), true)`);
    if (!await t.until(`window.__up === true && __lulu3d.state === "footRun"`, "on foot in Midwood", 120000)) return; await t.frames(30);
    await g(`(ctx.coney.debug.find(), ctx.coney.debug.board("coney", "test"), true)`);
    if (!await t.until(`__lulu3d.ctx.coney.debug.CAR.rt && __lulu3d.ctx.coney.debug.CAR.rt.data.riders && __lulu3d.state === "interior"`, "she's in the train car", 60000)) return;
    // (the ride's half a minute; a slow machine draws fewer frames in it than an iPad does: so what matters is how many FRAMES it took)
    const f0 = await t.L("__lulu3d.frames"); if (!await t.until(`(C => C.sent && !C.steps && window.__ah.aheadLeft() === 0)(__lulu3d.ctx.coney.debug.C)`, "all of it has gone over", 300000)) return; const took = await t.L("__lulu3d.frames") - f0;
    const up = await g(`(() => { const C = ctx.coney.debug.C, n = [...C.built.values()].filter(e => e.ready).length; return { ahead: C.ahead, left: C.steps ? C.steps.length : 0, parts: C.parts.length, ready: n, of: C.defs.length, far: ctx.town.far(), to: ctx.coney.debug.Q.to, seen: !!ctx.coney.root() }; })()`);
    t.check("the whole place stands beside its ground, and nobody is told yet", up.ahead && !up.left && up.ready === up.of && up.of > 5 && !up.seen, JSON.stringify(up));
    const at = await p.evaluate(() => { window.__press = __lulu3d.frames; const d = __lulu3d.ctx.coney.debug.CAR.rt.data; d.t = Math.max(d.t, 30); return window.__fp.frames.length; });
    if (!await t.until(`__lulu3d.ctx.coney.in() && __lulu3d.state === "footRun" && !__lulu3d.ctx.coney.debug.Q.to`, "out at the last stop", 120000)) return; await t.frames(120);
    const F = await p.evaluate(() => window.__fp.frames), after = F.slice(at), sum = k => after.reduce((n, f) => n + f[k], 0), base = F[at].f, q = await look(p);
    if (process.env.PLAYFIRST === "print") { for (const f of after) if (busy(f)) console.log("    " + line(f, base), f.names.join(", ").slice(0, 300)); for (const w of q.all) console.log("    " + w); }
    console.log("    pieces (ms, longest stretch, which, of): " + (await t.L("__lulu3d.ctx.coney.debug.C.log")).map(a => a.join(" ")).join(" · "));
    console.log(`    the ride: ready after ${took} frames · from its end: built ${sum("prog")} first ${sum("first")} wait ${sum("wait").toFixed(0)} ms · worst frame ${Math.max(...after.map(f => f.ms))} ms · most sent in one ${Math.max(...after.map(f => f.tex + f.buf)).toFixed(1)} MB`, JSON.stringify(await t.L("window.__ah.AHEAD")));
    const slow = (await t.L("__lulu3d.ctx.coney.debug.C.log")).filter(a => a[2] > 60 && a[0] !== "shore"); t.check("no piece of it holds the ride up (the longest slice ≤ 60 ms on a machine that draws in software)", !slow.length, JSON.stringify(slow));
    t.check(`it had all gone over in ${took} frames of the ride`, took < 1500, took);
    t.check(`at the end of the ride no shader is built for what she sees (${q.kit} by the rooms' list, beside it)`, q.built.length === 0, q.say(q.built));
    t.check("…and none is drawn for the first time", q.first.length === 0, q.say(q.first));
    await t.shot("coneyfirst");
  },
};
