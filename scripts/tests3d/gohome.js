// 🏠 GOING HOME IS NEVER REFUSED BECAUSE OF WHICH CAR SHE HAS (ci/fixes6 — the owner, 2026-12-06: "teleporting to one's
// home or a place and it says to return a car she borrowed first when that seems practically impossible").
// features/foot/teleport.js is the one rule every teleport uses (realestate's 🏠 Go there, the hotel's cab, friends' JOIN):
//   • on foot beside a borrowed car → she goes home; the borrowed car is left standing where it was (an ordinary parked
//     car, not hers), no borrowed car at her kerb, no borrowed shell under her
//   • driving a borrowed car → the same (it stops where it is)
//   • her own car wrecked → she goes home; the wreck goes where features/cars says (its record), and she has a car at home
//   • her own car fine → unchanged (it comes to the kerb)
//   • chased / wanted / on a job → still refused
module.exports = {
  name: "gohome",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,foot,day,town,decor,cars",
  save2d: { totalCoins: 60000 },
  async run(t) {
    const g = t.game;
    if (!(await g(`!!(ctx.realestate && ctx.realestate.goTo && ctx.town.exitOf && ctx.foot.leaveRide)`))) { t.check("(no Go there / leaveRide on this build)", false); return; }
    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    t.check("▶ PLAY: on foot at home", await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "home", 60000));
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000);
    await g(`(ctx.foot.end("test"), L3.setState("playing"), true)`);
    await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood", 0), speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.id === "lakewood" && __lulu3d.ctx.realestate.listings().length > 0`, "in Lakewood", 20000)) return;
    const rec = await g(`(() => { for (const r of ctx.realestate.listings()) if (ctx.realestate.debug.buyNow(r.id)) return { id: r.id }; return null; })()`);
    t.check("she owns a house in Lakewood", !!rec, JSON.stringify(rec));
    if (!rec) return;
    const ID = JSON.stringify(rec.id);
    // every leaveRide: was the car left standing in the traffic list, where it was?
    await t.L(`import("./js/core/ctx.js").then(m => { window.__left = []; m.on("foot:leftRide", e => { const c = __lulu3d.ctx.traffic.cars.find(c => Math.hypot(c.x - e.x, c.z - e.z) < 0.2 && !c.keep); window.__left.push(Object.assign({ standing: !!c, kind: c && c.kind }, e)); }); return true; })`);
    const free = () => g(`(ctx.realestate.debug.GO.last = -1e9, true)`);
    // a spot on a Lakewood street (a kerb by a listing), driving her own car, then the scenario's setup
    const street = async () => {
      await free();
      await g(`(() => { if (ctx.foot.active) ctx.foot.end("test"); ctx.foot.dropRide(); if (ctx.town.id !== "lakewood") ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood", 0), speed: 0 }); L3.setState("playing");
        const r = ctx.realestate.homes().find(h => h.id === ${ID}); const k = ctx.town.curbSpot({ near: { x: r.ap.x + 120, z: r.ap.z }, minD: 0, maxD: 120, len: 6 });
        if (k) { ctx.car.place(k.x, k.z, k.h); ctx.car.s = k.s; ctx.car.d = k.d; } ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.car.obj.visible = true; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(10);
    };
    const borrow = () => g(`(() => { const c = ctx.car; ctx.foot.drive({ vtype: "car", key: "sedan", colors: { Paint: "#2E7D32" }, x: c.pos.x + Math.cos(c.h) * 3, z: c.pos.z - Math.sin(c.h) * 3, h: c.h, how: "car" }); return !!ctx.foot.vehicle; })()`);
    const getOut = () => g(`(() => { ctx.foot.start("droveOff", { noIntro: true }); return ctx.state === "footRun"; })()`);
    const arrived = async label => {
      const ok = await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.id === "lakewood" && (() => { const r = __lulu3d.ctx.realestate.homes().find(h => h.id === ${ID}); return !!r && Math.hypot(__lulu3d.ctx.foot.pos.x - r.ap.x, __lulu3d.ctx.foot.pos.z - r.ap.z) < 3; })()`, label, 30000);
      const d = await g(`(() => { const c = ctx.foot.parkedCar, p = ctx.foot.pos, F = ctx.foot.debug.F; return { st: L3.state, veh: ctx.foot.vehicle, own: ctx.foot.ownCar, kerb: c && { key: c.key, d: +Math.hypot(c.x - p.x, c.z - p.z).toFixed(1), drivable: c.drivable }, kind: F && F.car && F.car.stub && F.car.stub.kind }; })()`);
      d.tp = await t.L(`import("./js/features/foot/teleport.js").then(m => m.TP.last)`);
      t.check(`${label}: home, at the front door, on foot`, ok, JSON.stringify(d));
      return d;
    };

    // ── 1. on foot beside a borrowed car ──
    await street();
    await getOut();                     // (as in the game: out of her own car, then into somebody else's)
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "walking", 8000);
    await t.until(`!!__lulu3d.ctx.cars.debug.S.last`, "features/cars sees her parked car", 8000);      // (she walks a moment before she borrows one)
    t.check("1. borrowed a car", await borrow());
    await t.frames(20);
    t.check("…got out of it: on foot beside it", await getOut());
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "walking", 8000);
    const b1 = await g(`(() => { const c = ctx.foot.parkedCar; return c && { key: c.key, x: c.x, z: c.z }; })()`);
    t.check("…the car beside her is the borrowed one", !!b1 && b1.key === "sedan", JSON.stringify(b1));
    const w1 = await g(`ctx.realestate.goBlock(${ID})`);
    t.check("on foot beside a borrowed car: NOT refused (was: \"Give back the car you borrowed first.\")", w1 === "", w1);
    await g(`(window.__left = [], true)`);
    t.check("…on her way", (await g(`ctx.realestate.goTo(${ID})`)) === "");
    const d1 = await arrived("1. on foot beside a borrowed car");
    const l1 = await g(`window.__left[0] || null`);
    t.check("…the borrowed car was left standing where it was (a parked car, not hers)", !!l1 && l1.standing && b1 && Math.hypot(l1.x - b1.x, l1.z - b1.z) < 0.2 && /sedan/.test(l1.kind || ""), JSON.stringify({ l1, b1 }));
    t.check("…no borrowed car at her kerb, none under her", !d1.veh && !(d1.kerb && d1.kerb.key === "sedan") && !/sedan/.test(d1.kind || ""), JSON.stringify(d1));
    t.check("…she has a car at home to drive (the pick a new day makes: hers at home, or Ima's minivan)", !!d1.kerb && d1.kerb.drivable && d1.kerb.d < 45 && /picked|minivan/.test((d1.tp && d1.tp.pick) || ""), JSON.stringify(d1));
    await t.shot("gohome-borrowed-foot");

    // ── 2. driving a borrowed car ──
    await street();
    await getOut();
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "walking", 8000);
    await t.until(`!!__lulu3d.ctx.cars.debug.S.last`, "features/cars sees her parked car", 8000);
    t.check("2. borrowed a car (her own parked)", await borrow());
    await t.frames(20);
    const b2 = await g(`({ x: ctx.car.pos.x, z: ctx.car.pos.z, block: ctx.realestate.goBlock(${ID}) })`);
    t.check("driving a borrowed car: not refused", b2.block === "", b2.block);
    await g(`(window.__left = [], true)`);
    t.check("…on her way", (await g(`ctx.realestate.goTo(${ID})`)) === "");
    const d2 = await arrived("2. driving a borrowed car");
    const l2 = await g(`window.__left[0] || null`);
    t.check("…the borrowed car stopped where it was, a parked car", !!l2 && l2.standing && Math.hypot(l2.x - b2.x, l2.z - b2.z) < 1.5, JSON.stringify({ l2, b2 }));
    t.check("…not placed at her kerb as if it were hers (was: ctx.car.place'd the borrowed shell)", !d2.veh && !(d2.kerb && d2.kerb.key === "sedan") && !/sedan/.test(d2.kind || ""), JSON.stringify(d2));
    const w2 = await g(`({ where: ctx.cars.where(ctx.car.skinKey), log: ctx.cars.debug.S.log.filter(e => e.ev === "left").slice(-1)[0] || null })`);
    t.check("…her own car (left for the borrowed one) stays where features/cars says; at home: the pick a new day makes", !!w2.log && /ride|teleport/.test(w2.log.why) && d2.tp && /picked|minivan/.test(d2.tp.pick) && (d2.tp.pick === "picked" || (w2.where && w2.where.kind === "left")), JSON.stringify({ w2, tp: d2.tp }));

    // ── 3. her own car wrecked ──
    await street();
    const key = await g(`ctx.car.skinKey`);
    await g(`(ctx.foot.start("carWreck", { noIntro: true }), true)`);
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "walking", 8000);
    t.check("3. her own car is a wreck", (await g(`ctx.foot.ownCar`)) === "wrecked");
    await t.frames(30);
    const w3 = await g(`ctx.realestate.goBlock(${ID})`);
    t.check("own car wrecked: NOT refused (was: \"Your car isn't in one piece.\")", w3 === "", w3);
    t.check("…on her way", (await g(`ctx.realestate.goTo(${ID})`)) === "");
    const d3 = await arrived("3. own car wrecked");
    const log3 = await g(`ctx.cars.debug.S.log.filter(e => e.ev === "left" && e.why === "teleport").slice(-1)[0] || null`);
    t.check("…the wreck is recorded where features/cars puts a wreck (its record, as a new day would)", !!log3 && log3.key === key, JSON.stringify(log3));
    t.check("…at home she has a car to drive (the pick a new day makes)", !!d3.kerb && d3.kerb.drivable && /picked|minivan|with/.test((d3.tp && d3.tp.pick) || ""), JSON.stringify(d3));

    // ── 4. her own car fine: unchanged ──
    await street();
    await getOut();
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "walking", 8000);
    t.check("4. own car parked, fine: not refused", (await g(`ctx.realestate.goBlock(${ID})`)) === "");
    await g(`ctx.realestate.goTo(${ID})`);
    const d4 = await arrived("4. own car fine");
    t.check("…her own car came to the kerb, as before", !!d4.kerb && d4.kerb.key === "lulu" && d4.kerb.drivable && d4.kerb.d < 45 && d4.tp && d4.tp.car && !d4.tp.left && !d4.tp.pick, JSON.stringify(d4));

    // ── 5. never a way out of trouble ──
    await street();
    await borrow();
    await t.frames(5);
    const law = await g(`(() => { const d = Object.getOwnPropertyDescriptor(ctx.law, "wanted"); Object.defineProperty(ctx.law, "wanted", { get: () => 2, configurable: true }); const w = ctx.realestate.goBlock(${ID}); Object.defineProperty(ctx.law, "wanted", d); return w; })()`);
    t.check("5. wanted (in a borrowed car): still refused", /cops/i.test(law), law);
    const ch = await g(`(() => { const d = Object.getOwnPropertyDescriptor(ctx.law, "chasing"); Object.defineProperty(ctx.law, "chasing", { get: () => true, configurable: true }); const w = ctx.realestate.goBlock(${ID}); Object.defineProperty(ctx.law, "chasing", d); return w; })()`);
    t.check("…chased: still refused", /cops/i.test(ch), ch);
    const job = await g(`(() => { if (!ctx.hustle) return "no hustle"; const d = Object.getOwnPropertyDescriptor(ctx.hustle, "job"); Object.defineProperty(ctx.hustle, "job", { get: () => ({ id: "x" }), configurable: true }); const w = ctx.realestate.goBlock(${ID}); if (d) Object.defineProperty(ctx.hustle, "job", d); else delete ctx.hustle.job; return w; })()`);
    t.check("…on a job: still refused", /job/i.test(job), job);
    await g(`(ctx.foot.dropRide(), true)`);
  },
};
