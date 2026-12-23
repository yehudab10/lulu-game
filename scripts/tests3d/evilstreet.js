// 🕳️🛋️ WHAT HER HANDS DO OUTSIDE (features/evil/dig.js, couch.js): nine shovelfuls at night, stopping for headlights; a couch with the man still on it, kept level to the van.
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base(), {
  name: "evilstreet",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D, H = `${D}.scenes.holes`, L = `${D}.scenes.loans`; await K.boot();
    const go = async e => { await g(`(() => { const q = ${e}, p = ctx.foot.pos; p.set(q.x, 0.05, q.z); ctx.foot.obj.position.copy(p); return 1; })()`); await t.frames(40); };
    // ── the shovel ──
    await K.open("holes", "r.stock = 0"); await K.enter("holes"); await g(`(${D}.EV.force.night = true, 1)`); await K.hot("evilWork"); t.check("Kalman has a shovel", await K.answer(/shovel/)); await K.over(`__interiors.room.busy`); await K.leave();
    t.check("…and a smooth piece of road, on her Map", await g(`${D}.S.task.id === "holes" && !!ctx.pins.get("midwood:evil_task")`));
    await go(`(p => ({ x: p.x + p.cx * 2 - p.dx, z: p.z + p.cz * 2 - p.dz }))(${H}.place())`); await t.shot("chalk"); t.check("a chalk X on the road, ✋ DIG", await g(`!!${H}.G.mark && !!${H}.spot.pos() && ${H}.spot.label() === "🕳️ DIG HERE"`));
    t.check("she digs", await g(`${H}.spot.act()`)); await t.frames(20);
    await t.stick(0.9, 0); await t.until(`!__lulu3d.ctx.evil.debug.scenes.holes.G.sc`, "off she goes", 8000); await t.stick(0, 0); await t.frames(6); t.check("a push of the stick and she walks off; the X is still there", await g(`!!${D}.S.task && ctx.foot.phase === "walk"`)); await go(`(p => ({ x: p.x + p.cx * 1.6, z: p.z + p.cz * 1.6 }))(${H}.place())`); await g(`${H}.spot.act()`); await t.frames(20);
    for (let i = 0; i < 4; i++) { await g(`(${H}.G.sc.car = 9, 1)`); await t.tap(0); await t.frames(16); }
    t.check("four presses, four shovelfuls", await g(`${H}.G.sc.n`) === 4); await t.shot("dig");
    await g(`(${H}.G.sc.car = 0, 1)`); await t.until(`__lulu3d.ctx.evil.debug.scenes.holes.G.sc.lit`, "headlights", 10000); await t.frames(14); await t.shot("lights");
    t.check("still, she's a lady admiring the asphalt", await g(`${H}.G.sc.seen`) === 0); await t.tap(0); await t.frames(3); t.check("digging in the headlights: seen", await g(`${H}.G.sc.seen`) === 1);
    await K.open("cure"); await g(`(${D}.finish("cure", "mob"), 1)`); t.check("a shop of hers ending while she digs: told, not staged over the shovel", await g(`!${D}.S.runs.cure && !!${H}.G.sc && !${D}.front.F.march.length && !${D}.front.F.finale`));
    await t.until(`!__lulu3d.ctx.evil.debug.scenes.holes.G.sc.lit`, "dark again", 10000); const h0 = (await K.run("holes")).heat;
    for (let i = 0; i < 9 && await g(`!!${H}.G.sc && !${H}.G.sc.over`); i++) { await g(`(${H}.G.sc.ph < 0 && (${H}.G.sc.car = 9), 1)`); await t.tap(0); await t.frames(16); }
    t.check("nine, and it's a hole", await t.until(`!__lulu3d.ctx.evil.debug.scenes.holes.G.sc && __lulu3d.state === "footRun"`, "dug", 15000)); await t.frames(20); await t.shot("hole");
    const r = await K.run("holes"); t.check("business again; whoever drove by remembers; the hole is really in the road", r.stock === 12 && r.heat === h0 + 4 && await g(`${D}.S.holes.length === 1 && !!${D}.front.F.holes && !${D}.S.task`));
    // ── the couch ──
    await K.open("loans", "r.stock = 0"); await K.enter("loans"); await K.hot("evilWork"); await K.answer(/address/); await K.over(`__interiors.room.busy`); await K.leave();
    const R = `${L}.route(${D}.S.task.home)`; t.check("an address, a way to the van", await g(`(q => !!q && q.len > 4 && q.len < 20)(${R})`)); await go(`(q => ({ x: q.x0 - q.ux * 3 + q.nx, z: q.z0 - q.uz * 3 + q.nz }))(${R})`);
    t.check("a couch on the sidewalk, somebody on it, Big Mottel, a van", await t.until(`(s => !!s && !!s.man && !!s.mottel && !!s.van.parent)(__lulu3d.ctx.evil.debug.scenes.loans.C.set)`, "the couch", 20000)); await t.frames(30); await t.shot("couchwait");
    t.check("she takes the other end", await g(`${L}.spot.act()`)); await t.frames(80); await t.shot("couch");
    t.check("left alone it tips over, he shouts, it stops", await t.until(`(__lulu3d.ctx.evil.debug.scenes.loans.C.set || {}).spill >= 1`, "a spill", 20000)); await t.frames(4); await t.shot("spill");
    // (somebody who pushes against it keeps it level: a stick would)
    await g(`(${L}.C.force.stick = s => Math.max(-1, Math.min(1, -(s.a * 2.4 + s.v))), 1)`); const sp = await g(`${L}.C.set.spill`); t.check("…pushed against, it stays level all the way", await t.until(`(c => !c || c.ph === "load")(__lulu3d.ctx.evil.debug.scenes.loans.C.sc)`, "at the van", 40000) && await g(`(${L}.C.set || { spill: ${sp} }).spill`) === sp); await t.frames(20); await t.shot("van");
    t.check("delivered", await t.until(`!__lulu3d.ctx.evil.debug.scenes.loans.C.sc && __lulu3d.state === "footRun"`, "done", 20000)); const q = await K.run("loans");
    t.check(`something to lend against again (${q.stock}), he minded the tea (${q.anger}), nothing left to carry`, q.stock === 16 - sp && q.anger === 3 * sp && await g(`!${D}.S.task && !ctx.pins.get("midwood:evil_task")`));
  },
});
