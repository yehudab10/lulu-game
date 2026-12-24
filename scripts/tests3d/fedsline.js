// 🪧 The state line (ci/feds): a gantry and a stripe, twice a lap. A chase that reaches it is over for the locals (they brake at the paint and argue across it);
// drive back while they stand there and they have her again. Petty over the line = nobody writes; serious = a file is opened. FEDSLINE_PART=place,chase,small
const PART = (process.env.FEDSLINE_PART || "place,chase,small").split(",");
module.exports = {
  name: "fedsline", viewport: { width: 844, height: 390 }, query: "&enable=law,streets,town,atmos,foot,fedprison,highwaylook,landmarks,feds",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.feds.debug";
    const start = async (s, dir = 1, v = 30, hour = "noon") => { await g(`(L3.startRun({ mode: "cruise", quick: true, s: ${s} }), true)`); await t.until(`__lulu3d.state === "playing"`, "driving", 60000);
      await g(`(() => { ctx.atmos.debug.time("${hour}"); ctx.atmos.debug.weather("clear"); ctx.law.hold(999); ctx.traffic.config.enabled = false; ctx.traffic.clear(); const c = ctx.car, p = ctx.world.road.point(${s}, ${dir} * 1.75, {}); c.place(p.x, p.z, p.h + ${dir < 0 ? "Math.PI" : 0}); c.s = ${s}; c.d = ${dir * 1.75}; c.vx = Math.sin(c.h) * ${v}; c.vz = Math.cos(c.h) * ${v}; ctx.cam.snap(); return true; })()`); };
    if (PART.includes("place")) {
      await start(10548, 1, 0); await t.until(`!!__lulu3d.ctx.feds.debug.line.P.L`, "the line is built", 20000); await t.frames(8); await t.shot("line-up");
      const a = await g(`({ n: ${D}.line.nearest(10548).s, st: ctx.feds.state })`); t.check("in New York, the line just ahead", a.n === 10590 && a.st === "NY", JSON.stringify(a));
      await start(10632, -1, 0); await t.frames(8); await t.shot("line-down"); t.check("on the far side she is in New Jersey", await g(`ctx.feds.state`) === "NJ");
      await start(15365, 1, 0, "night"); await t.frames(12); await t.shot("line-b-night");
      await start(10590, -1, 0); await g(`(() => { const c = ctx.car, p = ctx.world.road.point(10590, -7.6, {}); c.place(p.x, p.z, p.h + Math.PI); c.s = 10590; c.d = -7.6; c.vx = c.vz = 0; ctx.foot.start("parked", { noIntro: true, drivable: true }); return true; })()`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && !!__lulu3d.ctx.feds.debug.line.P.men`, "Murray and Irv", 40000);
      await g(`(() => { const F = ctx.foot.debug.F, T = ${D}.line.P.L.table, q = ctx.world.road.point(10588.4, -11.6, {}); F.pos.x = q.x; F.pos.z = q.z; F.lulu.obj.rotation.y = Math.atan2(T.x - q.x, T.z - q.z); ctx.cam.snap(); ${D}.line.P.sayT = 0; return true; })()`); await t.frames(20); await t.shot("men");
      const lab = await g(`(() => { const s = ctx.foot.debug.spots().find(q => typeof q.label === "function" && /The two at the table/.test(q.label())), p = s && s.pos(), f = ctx.foot.pos; return p ? { l: s.label(), d: +Math.hypot(p.x - f.x, p.z - f.z).toFixed(1), r: s.r } : null; })()`); t.check("the two at the table can be talked to", !!lab && lab.d < lab.r, JSON.stringify(lab));
    }
    if (PART.includes("chase")) {
      await g(`(${D}.reset(), true)`); await start(10380, 1, 34);
      await g(`(ctx.law.hold(0), ctx.law.startChase("BANK HEIST", { heat: 3, charges: ["BANK HEIST"] }), true)`); await t.hold(7, 1);
      await t.until(`!!__lulu3d.ctx.feds.debug.hand.H.scene`, "the line, with cops behind her", 30000); await t.frames(20); await t.shot("glance"); await t.frames(16); await t.shot("glance2"); await t.hold(7, 0);
      const r = await g(`({ chasing: ctx.law.chasing, file: ctx.feds.file, n: ${D}.hand.H.scene && ${D}.hand.H.scene.units.length, inv: ctx.G.invT, st: ctx.feds.state })`);
      t.check(`the chase is over at the stripe, ${r.n} cruisers stop there`, !r.chasing && r.n >= 1 && r.st === "NJ", JSON.stringify(r));
      t.check("a bank job carried over opens a file: one fact, somebody will ask around", r.file.stage === 1 && r.file.facts.length === 1 && r.file.facts[0].from === "NY" && r.file.next > 100, JSON.stringify(r.file));
      await t.frames(120);
      const u = await g(`${D}.hand.H.scene ? { u: ${D}.hand.H.scene.units.filter(u => u.car).map(u => +(10590 - u.car.s).toFixed(1)), a: !!${D}.hand.H.scene.a, b: !!${D}.hand.H.scene.b } : { gone: 1 }`);
      t.check("they stand with their noses at the paint, on their own side, two officers out", !!u.u && u.u.every(x => x > 1.5 && x < 26) && u.a && u.b, JSON.stringify(u));
      await g(`(() => { const c = ctx.car, p = ctx.world.road.point(10604, 7.4, {}); c.place(p.x, p.z, p.h + Math.PI); c.vx = c.vz = 0; ctx.cam.snap(); return true; })()`); await t.frames(40); await t.shot("argue"); await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "she gets out to watch", 30000);
      await g(`(() => { const F = ctx.foot.debug.F, q = ctx.world.road.point(10596, 11.2, {}), o = ${D}.hand.H.scene.b.obj.position; F.pos.x = q.x; F.pos.z = q.z; F.lulu.obj.rotation.y = Math.atan2(o.x - q.x, o.z - q.z); ctx.cam.snap(); return true; })()`); await t.frames(75); await t.shot("argue2");
      await g(`(L3.startRun({ mode: "cruise", quick: true, s: 10500 }), true)`); await t.frames(5); await g(`(() => { const c = ctx.car, p = ctx.world.road.point(10560, 1.75, {}); ctx.law.hold(0); ctx.law.startChase("BANK HEIST", { heat: 3, charges: ["BANK HEIST"] }); c.place(p.x, p.z, p.h); c.s = 10560; c.vx = Math.sin(c.h) * 30; c.vz = Math.cos(c.h) * 30; return true; })()`);
      await t.hold(7, 1); await t.until(`!!__lulu3d.ctx.feds.debug.hand.H.scene`, "over it again", 20000); await t.hold(7, 0); await t.frames(110);
      // back over it: they have her again
      await g(`(() => { const c = ctx.car, p = ctx.world.road.point(10600, -5.25, {}); c.place(p.x, p.z, p.h + Math.PI); c.vx = Math.sin(c.h) * 12; c.vz = Math.cos(c.h) * 12; return true; })()`); await t.hold(7, 0.6);
      await t.until(`__lulu3d.ctx.law.chasing`, "back over the stripe: they have her again", 15000); await t.hold(7, 0); await g(`(ctx.law.standDown(), true)`);
    }
    if (PART.includes("small")) {
      await g(`(${D}.reset(), true)`); await start(15440, -1, 32); await g(`(ctx.law.hold(0), ctx.law.startChase("SPEEDING", { heat: 1 }), true)`); await t.hold(7, 1);
      await t.until(`!!__lulu3d.ctx.feds.debug.hand.H.scene`, "down the lap over the other line", 30000); await t.hold(7, 0);
      const q = await g(`({ chasing: ctx.law.chasing, f: ctx.feds.file, st: ctx.feds.state })`); t.check("speeding over the line: they stop, and nobody opens a file", !q.chasing && q.st === "NJ" && q.f.stage === 0 && q.f.sure < 1, JSON.stringify(q));
      await g(`(${D}.reset(), true)`); await start(10560, 1, 20); await t.until(`__lulu3d.ctx.feds.state === "NJ"`, "an honest drive over the line", 20000); await t.frames(3);
      const h = await g(`({ f: ctx.feds.file, sc: !!${D}.hand.H.scene, log: ${D}.LOG.map(x => x.ev) })`); t.check("an honest drive over it is nothing at all", h.f.stage === 0 && h.f.sure === 0 && !h.f.facts.length && !h.sc, JSON.stringify(h));
    }
  } };
