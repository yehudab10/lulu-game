// 🚁 Hoch Air at JFK (features/chopper, ctx.airport.spot): from Midwood's roof to the "private terminal" on the airport's lawn, on her feet inside the
// fence, and from there he offers both towns; driving past, the stand is there and goes with the airport; cut short in the air she stands by the rope.
module.exports = {
  name: "chopperjfk", query: "&enable=chopper,foot,town,world,atmos,law,airport,manhattan&randomCalls=0",
  save2d: { totalCoins: 3000 }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = `__lulu3d.ctx.chopper.debug.R.on`, coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), phase = (p, ms = 60000) => t.until(`${R} && ${R}.phase === "${p}"`, p, ms), shot = n => t.shot ? t.shot("jfk-" + n) : null;
    await g(`(L3.startRun({ mode: "cruise", quick: true }), ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
    await g(`(ctx.G.invT = 9999, ctx.law && ctx.law.hold && ctx.law.hold(3600), ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear", 0, true), ctx.chopper.debug.C.force.shut = false, ctx.chopper.debug.C.force.storm = false, true)`);
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport is planned", 30000)) return;
    await g(`(ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood", 100), speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in", 60000); await g(`(ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.phase === "walk" && !!__lulu3d.ctx.chopper.site()`, "on foot, Hoch Air stands", 30000)) return;
    const O = await g(`ctx.chopper.offers()`); if (!t.check("from Midwood he goes to JFK too", O.map(o => o.id).join() === "far,jfk,manhattan,round,hall" && O[1].to === "jfk", JSON.stringify(O))) return;
    const c0 = await coins(); t.check("she books it", await g(`ctx.chopper.book("jfk").then(r => r === "")`)); if (!await phase("fly")) return;
    const len = await g(`ctx.chopper.debug.R.on.path.len`); t.check(`the way there is the road between (${Math.round(len)} m)`, len > 3500 && len < 7500);
    await g(`(ctx.chopper.debug.R.on.said.add("ask"), true)`); await t.until(`${R}.press`, "close your eyes too", 60000); await t.key("KeyE"); let waits = 0, low = 99; for (let i = 0; i < 200 && await g(`ctx.chopper.debug.R.on && ctx.chopper.debug.R.on.phase === "fly"`); i++) { const q = await g(`(r => r ? { w: r.wait, y: r.heli.obj.position.y } : { w: false, y: 99 })(ctx.chopper.debug.R.on)`); if (q.w) waits++; low = Math.min(low, q.y); await t.frames(8); }
    if (!await phase("land", 60000)) return; const A = await g(`({ ready: ctx.airport.ready, site: ctx.chopper.site() && ctx.chopper.site().town, inside: ctx.airport.inside, town: ctx.town.active })`); t.check(`the airport stands before she is over it, and his stand in it (${waits} waits, never under ${Math.round(low)} m)`, A.ready && A.site === "jfk" && A.inside && !A.town && low > 5, JSON.stringify(A));
    await t.frames(30); await shot("land"); await phase("down", 30000); await t.frames(16); await shot("down"); await t.until(`!${R}`, "off", 60000); await t.frames(14); await shot("off");
    const E = await g(`(() => { const T = ctx.chopper.site(), p = ctx.foot.person.obj.position; return { st: ctx.state, ph: ctx.foot.debug.F.phase, y: p.y, vis: ctx.foot.person.obj.visible, d: Math.hypot(p.x - T.at.x, p.z - T.at.z), inside: ctx.airport.inside, heli: ctx.scene.children.filter(o => o.name === "Chopper").length, hoch: ctx.scene.children.filter(o => o.name === "chopper_Captain").length, crew: !!T.crew, walls: T.walls.length }; })()`);
    t.check("on her feet inside the airport's fence, one helicopter, one Hoch, Perl by her chair", E.st === "footRun" && E.ph === "walk" && Math.abs(E.y) < 0.12 && E.vis && E.d < 22 && E.inside && E.heli === 1 && E.hoch === 1 && E.crew, JSON.stringify(E));
    t.check("two hundred and ten, once", await coins() === c0 - 210);
    t.check("the chair and the rope are really there (in the road's own colliders)", await g(`(() => { const T = ctx.chopper.site(), all = [...ctx.world.chunks.values()].flatMap(c => c.colliders); return T.walls.every(c => all.filter(q => q === c).length === 1); })()`));
    // she walks out of it, to the terminal
    const go = await g(`(() => { const T = ctx.chopper.site(), F = ctx.foot.debug.F, w = T.w(1.6, 0, 19); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return ctx.airport.inside; })()`); await t.frames(20); t.check("past the end of the carpet she walks on by herself", go && await g(`(() => { const T = ctx.chopper.site(), p = ctx.foot.pos, w = T.w(1.6, 0, 19); return Math.hypot(p.x - w.x, p.z - w.z) < 1.5; })()`));
    const B = await g(`ctx.chopper.offers()`); t.check("from here he goes to both towns", B.map(o => o.id + ":" + o.to).join() === "far:midwood,lake:lakewood", JSON.stringify(B));
    // cut short over the lawn
    t.check("on to Lakewood", await g(`ctx.chopper.book("lake").then(r => r === "")`)); await phase("fly", 60000); await t.frames(20); await g(`(ctx.foot.debug.F.script.abort("test"), ctx.foot.debug.F.script = null, ctx.foot.debug.F.phase = "walk", true)`); await t.frames(20);
    const X = await g(`(() => { const T = ctx.chopper.site(), p = ctx.foot.pos, q = T.w(1.2, 0, 9.2); return { d: Math.hypot(p.x - q.x, p.z - q.z), fly: ctx.chopper.flying, on: T.heli.obj.position.y, heli: ctx.scene.children.filter(o => o.name === "Chopper").length }; })()`); t.check("cut short in the air she stands by the rope, the helicopter on its slab", X.d < 2 && !X.fly && X.on < 0.3 && X.heli === 1, JSON.stringify(X));
    // far down the road it's gone with the airport
    await g(`(ctx.foot.end("test"), L3.setState("playing"), true)`); await g(`(() => { const s = ctx.airport.planned.s + 5200; ctx.car.s = s; const p = ctx.world.highway.point(s, 3.5, {}); ctx.car.place ? ctx.car.place(p.x, p.z, p.h) : ctx.car.pos.set(p.x, 0, p.z); return true; })()`); await t.frames(50);
    t.check("down the road it is gone, nothing left behind", await g(`(!ctx.chopper.site() || ctx.chopper.site().town !== "jfk") && ctx.scene.children.filter(o => o.name === "HochStand").length === 0`));
  },
};
