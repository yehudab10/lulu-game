// 🛸 What the law sees of it (features/roadster/law.js): a warning, then a chase; papers a cop believes or doesn't; three meters on the honest one; a toll from above; silly charges in court.
module.exports = {
  name: "roadsterlaw", viewport: { width: 844, height: 390 }, query: "&enable=roadster,dealers,moves,play,foot,cars,law,garage,cityhall,impound,town,atmos",
  save2d: { totalCoins: 5000, ownedSkins: ["pink", "tushla_luft"], selectedSkin: "tushla_luft" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, W = "ctx.roadster.debug.law", S = "ctx.roadster.debug.S"; await g(`(L3.startRun({ mode: "cruise", quick: true, s: 5200 }), true)`); await t.frames(10); await g(`(() => { if (ctx.foot.active) ctx.foot.drive({ own: true, x: 0, z: 0, h: 0 }); const p = ctx.world.highway.point(5200, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = 5200; ctx.car.d = 1.75; ctx.traffic.clear(); ctx.traffic.config.enabled = false; ctx.G.invT = 9999; return true; })()`); await t.until(`__lulu3d.state === "playing"`, "driving", 20000);
    const clean = () => g(`(ctx.law.standDown && ctx.law.standDown(), ctx.law._dbg.L.sus = 0, ctx.law._dbg.L.hold = 0, ctx.law._dbg.L.grace = 0, ctx.law._dbg.L.bolo = null, ${W}.W.noticeUntil = 0, ctx.play.jump.y = 0, ctx.play.jump.pilot = null, ctx.play.jump.air = false, ctx.roadster.debug.fly.F.over = 0, true)`);
    // the papers, as numbers
    const D = await g(`(() => { const d = ${W}.doubt, o = (k, c) => d(k, Object.assign({ wet: 0, up: 0, mph: 40, used: 0 }, c)); return { boatDry: o("boat", {}), boatWet: o("boat", { wet: 1 }), copterUp: o("copter", { up: 3 }), copterDown: o("copter", {}), mowerSlow: o("mower", { mph: 12 }), mowerFast: o("mower", {}), mowerUp: o("mower", { up: 3 }), worn: o("boat", { used: 5 }) }; })()`);
    t.check("a boat is likelier in the rain, a helicopter in the air, a lawnmower when it crawls", D.boatWet < D.boatDry && D.copterUp < D.copterDown && D.mowerSlow < D.mowerFast && D.mowerUp > 0.7, JSON.stringify(D)); t.check("every crooked paper wears out", D.worn > D.boatDry + 0.5);
    // no paper: a warning, then a chase
    await clean(); const a = await g(`${W}.looked(true)`), b = await g(`(${W}.W.noticeUntil = 0, ${W}.looked(true))`); t.check("seen in the air: a warning, then a chase", a === "warn" && b === "chase" && await g(`ctx.law.chasing`), `${a} ${b}`); t.check("the charge has a name", await g(`/UPWARD/.test(ctx.law._dbg.L.chase.reason)`)); t.check("tickets come by mail", await g(`${S}.tickets >= 1`));
    // the honest one
    await clean(); const p = await g(`(${S}.permit = 3, [${W}.looked(false), (ctx.play.jump.y = 2, ${W}.looked(true)), (ctx.play.jump.y = 5, ${W}.looked(true))])`); t.check("three stamps: fine on the road, fine at two meters, not at five", p[0] === "permit" && p[1] === "permit" && p[2] !== "permit", p.join());
    // the other ones
    await clean(); const q = await g(`(${S}.permit = 0, ${S}.paper = { kind: "boat", used: 0 }, ${W}.W.force.roll = 0.99, ${W}.looked(false))`); t.check("a paper he believes", q === "paper" && await g(`${S}.paper.used === 1`), q); await clean(); const r = await g(`(${W}.W.force.roll = 0, ${W}.looked(false))`); t.check("a paper he doesn't: it's gone, and he's after her", r === "chase" && await g(`${S}.paper === null`), r); await g(`(${W}.W.force.roll = null, true)`);
    // a real cop with real eyes
    await clean(); await g(`(${W}.W.log.length = 0, ctx.roadster.debug.fly.F.T.air = 1, ctx.law._dbg.spawnPatrol({ fast: true, oncoming: false }), true)`); await t.frames(20); await t.hold(7, 1); await t.hold(5, 1); await t.until(`__lulu3d.ctx.roadster.debug.law.W.log.length > 0`, "somebody saw it", 15000); await t.hold(5, 0); await t.hold(7, 0); t.check("a cop on the road notices it in the air", await g(`${W}.W.log.length > 0 && ${W}.W.log[0].air`));
    // every charge has a cop, a Lulu and a lawyer; nothing holy, nobody real
    const C = await t.L(`import("./js/features/roadster/data.js").then(m => ({ n: Object.values(m.CHARGES).every(c => c.cop.length && c.lulu.length && c.defense && c.court.length && c.weight), all: JSON.stringify([m.L, m.CHARGES, m.COP, m.HALL, m.CAR]).toLowerCase() }))`); t.check("each charge comes with a cop, an answer and a lawyer", C.n); t.check("no real name, brand or holy thing", !/tesla|elon|musk|spacex|shul|torah|rebbe|sefer|mikva|president/.test(C.all));
    // the switch and Dina
    t.check("nothing of it in Dina's mode", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const r = ctx.roadster.debug.fly.lift(); ctx.G.mode = m; return r === false; })()`));
  },
};
