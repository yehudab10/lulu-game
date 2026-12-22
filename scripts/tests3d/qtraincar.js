// 🚗 HER CAR AND THE Q (ci/qtrain): she drove into Manhattan, parks on Broadway, takes the Q home → the car waits there; she goes back
// for it on the Q and drives it away. A borrowed car stays where it stands. And getting on at KINGS HWY's side: "stay on" past Avenue J.
const trip = require("../lib/qtrip.js");
module.exports = {
  name: "qtraincar", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,manhattan,wallst,qtrain,interiors,pins,law",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), KERB = [-75.6, -34];
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.time("noon"), ctx.law.hold(900), window.__in = null, ctx.manhattan.debug.go({ x: ${KERB[0]}, z: ${KERB[1]}, h: Math.PI }).then(r => (window.__in = r)), true)`);
    if (!await t.until(`window.__in === true`, "she drove into Manhattan", 120000)) return;
    await t.frames(20); await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "out of her car", 20000)) return;
    await t.frames(40);
    const P = await g(`(() => { const c = ctx.foot.debug.F.car.stub, p = ctx.manhattan.toLocal(c.x, c.z); return [p.x, p.z]; })()`);
    t.check("her car is by her", (await g(`ctx.foot.ownCar`)) === "parked" && Math.hypot(P[0] - KERB[0], P[1] - KERB[1]) < 14, JSON.stringify(P));
    await g(`(() => { const F = ctx.foot.debug.F, w = ctx.manhattan.toWorld(-73.1, -55.4); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(6);
    t.check("✋ home", /HOME/.test(await q.label()), await q.label()); await q.use();
    if (!await q.car("home")) return t.check("ride", false, await q.err());
    await q.skip(); if (!await q.home()) return t.check("home", false, await q.err());
    await t.frames(40);
    const c = await q.where(); t.check("her car waits in Manhattan, where she parked it", c.kind === "left" && c.town === "manhattan" && Math.hypot(c.lx - P[0], c.lz - P[1]) < 2, JSON.stringify(c));
    // back for it: from Avenue M on the Q that leaves town, staying on past Avenue J
    await q.station("AVENUE M"); const n = await q.train("AVENUE M", 1); t.check("the Q to Avenue J stands at Avenue M", n >= 0 && /AVENUE J/.test(await q.label()), await q.label());
    await q.use();
    if (!await t.until(`!!__lulu3d.ctx.useit.debug.station.ST.riding && /STAY ON → MANHATTAN/.test((document.querySelector("#prompt") || document.body).textContent)`, "✋ stay on → Manhattan", 30000)) return;
    await t.frames(30); await t.tap(0);
    if (!await q.car("manhattan", "she stayed on past Avenue J")) return t.check("stay on", false, await q.err());
    await q.skip(); if (!await q.there()) return;
    await g(`(() => { const F = ctx.foot.debug.F, w = ctx.manhattan.toWorld(${P[0]} + 2.2, ${P[1]}); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); return true; })()`);
    t.check("her car is there, and hers to get into", await t.until(`/GET IN/.test((__lulu3d.ctx.foot.debug.interactables() || {}).label || "")`, "✋ GET IN", 20000), await q.label());
    await q.use(); t.check("she drives off in it", await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.cars.where("pink").kind === "with" && __lulu3d.ctx.manhattan.in()`, "driving in Manhattan", 30000), JSON.stringify(await q.where()));
    // a borrowed ride: she leaves it on the street and goes home on the Q all the same; her own stays where it is
    await t.frames(20); await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot again", 20000); await t.frames(20);
    await g(`(() => { const w = ctx.manhattan.toWorld(-75.6, 10); ctx.foot.drive({ vtype: "car", key: "sedan", colors: { Paint: "#1E3A5F" }, x: w.x, z: w.z, h: 0 }); return true; })()`);
    await t.until(`__lulu3d.state === "playing" && !!__lulu3d.ctx.foot.vehicle`, "in a borrowed car", 20000); await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "out of it", 20000); await t.frames(20);
    await q.board("home", "b"); if (!await q.car("home")) return; await q.skip(); if (!await q.home()) return t.check("home", false, await q.err());
    await t.frames(40); const e = await g(`({ v: ctx.foot.vehicle, own: ctx.foot.ownCar, w: ctx.cars.where("pink") })`);
    t.check("the borrowed car stayed behind; her own still waits in Manhattan", !e.v && e.w.kind === "left" && e.w.town === "manhattan", JSON.stringify(e));
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
