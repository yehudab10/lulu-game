// 🚇 CONEY ISLAND's train (ci/coney, features/coney/ride.js): ✋ at KINGS HWY while the outbound Q stands there → the car →
// the terminal's doors on Surf Ave → ✋ home → KINGS HWY's station house, her own car still parked where she left it.
module.exports = {
  name: "coneyride",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,atmos,cars,coney,interiors,pins",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const err = () => g(`ctx.coney.debug.C.err || ctx.coney.debug.Q.err`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    await g(`(window.__up = false, ctx.town.load("midwood").then(() => { const h = ctx.town.home, sp = ctx.town.spotOf("midwood", "luluHome", h.exitS); if (ctx.foot.active) ctx.foot.end("test"); ctx.town.warp({ town: "midwood", exitS: h.exitS, at: { x: sp.x, z: sp.z, h: 0 }, quiet: true }); ctx.foot.start("droveOff", { noIntro: true, drivable: true }); window.__up = true; }).catch(e => { window.__up = String(e); }), true)`);
    if (!await t.until(`window.__up === true && ctx.state === "footRun"`.replace("ctx", "__lulu3d.ctx"), "on foot in Midwood", 120000)) return;
    await t.frames(30);
    const car0 = await g(`(() => { const s = ctx.foot.debug.F.car && ctx.foot.debug.F.car.stub; return s ? { x: s.x, z: s.z } : null; })()`);
    // to Kings Hwy's door, and the timetable run on to the outbound Q standing there
    const door = await g(`(() => { const S = ctx.useit.debug.station; S.ensure(); const s = S.ST.list.find(q => q.name === "KINGS HWY"), F = ctx.foot.debug.F, x = s.door.x + 0.6, z = s.door.z; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return { x, z }; })()`);
    // (a train can pull out between the jump and the look: then the next one)
    let seen = -1, lab = "";
    for (let n = 0; n < 6 && !/CONEY/.test(lab); n++) {
    seen = await t.L(`import("./js/features/town/rail.js").then(m => { const c = __lulu3d.ctx, S = c.useit.debug.station, s = S.ST.list.find(q => q.name === "KINGS HWY"); for (let i = 0; i < 900; i++) { if (S.trains().some(tr => tr.cfg.local && !S.nextStop(tr, s) && [0.2, 3, 6].every(a => { const r = m.railAt(tr, m.railNow() + a, {}); return r.on && r.dwell && Math.abs(r.z - s.zc) < 1; }))) return i; m.railSkip(1); } return -1; })`);
    const kh = await t.L(`import("./js/features/town/plan.js").then(m => { const q = m.toLocal(${door.x} - 0.6, ${door.z}, {}); return [+q.x.toFixed(1), +q.z.toFixed(1)]; })`), pin = await g(`(ctx.pins && ctx.pins.get("midwood:coneyQ") || {}).local`);
    t.check("the Map's pin is at that door", !pin || Math.hypot(pin[0] - kh[0], pin[1] - kh[1]) < 4, JSON.stringify([pin, kh]));
    await t.frames(6);
    lab = await g(`(() => { const s = ctx.foot.debug.interactables(); return s ? s.label : ""; })()`);
    }
    t.check("the outbound Q stops at Kings Hwy", seen >= 0, seen);
    t.check("✋ RIDE THE Q → CONEY ISLAND at the station door", /CONEY ISLAND/.test(lab), lab);
    if (process.argv.includes("--shots")) await t.shot("kings");
    // the law right behind her: the Q isn't a way out — she's told so, and stays on the street (the way home is the same rule)
    const chase = on => g(on ? `(window.__ch = Object.getOwnPropertyDescriptor(ctx.foot, "chasing"), Object.defineProperty(ctx.foot, "chasing", { get: () => true, configurable: true }), true)` : `(Object.defineProperty(ctx.foot, "chasing", window.__ch), true)`);
    const press = () => g(`(() => { const s = ctx.foot.debug.interactables(); if (s && s.ent && s.ent.act) s.ent.act(); return s ? s.label : ""; })()`);
    await chase(true); const pc = await press(); await t.frames(10);
    t.check("chased: no ride to Coney Island", /CONEY/.test(pc) && await g(`ctx.state === "footRun" && !ctx.coney.debug.Q.to`), pc); await chase(false);
    await g(`(() => { const c = ctx.coney.debug; c.find(); c.board("coney", "test"); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.coney.debug.CAR.rt && __lulu3d.ctx.coney.debug.CAR.rt.data.riders && __lulu3d.state === "interior"`, "she's in the train car", 60000)) return t.check("ride", false, await err());
    await t.frames(60);
    if (process.argv.includes("--shots")) { await t.shot("car"); await g(`(ctx.coney.debug.CAR.rt.data.t = 27, true)`); await t.frames(30); await t.shot("car-sea"); }
    const far = await g(`(() => { const r = ctx.coney.debug.CAR.rt.data; return { t: r.t, ready: r.ready }; })()`);
    await g(`(ctx.coney.debug.CAR.rt.data.t = Math.max(ctx.coney.debug.CAR.rt.data.t, 30), true)`);
    if (!await t.until(`__lulu3d.ctx.coney.in() && __lulu3d.state === "footRun" && !__lulu3d.ctx.coney.debug.Q.to`, "out at the last stop", 120000)) return t.check("arrived", false, JSON.stringify(far) + " " + await err());
    await t.frames(20);
    const at = await g(`(() => { const p = ctx.coney.toLocal(ctx.foot.pos.x, ctx.foot.pos.z); return { x: p.x, z: p.z, own: ctx.foot.ownCar }; })()`);
    t.check("at the terminal's doors, on foot, her car not here", Math.hypot(at.x, at.z + 4.5) < 4 && at.own === "gone", JSON.stringify(at));
    if (process.argv.includes("--shots")) await t.shot("arrive");
    await g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + 1, 0, o.z - 10); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(6);
    const l2 = await g(`(() => { const s = ctx.foot.debug.interactables(); return s ? s.label : ""; })()`);
    t.check("✋ RIDE THE Q HOME at the same doors", /HOME/.test(l2), l2);
    await chase(true); const ph = await press(); await t.frames(10);
    t.check("chased: no ride home either", /HOME/.test(ph) && await g(`ctx.state === "footRun" && !ctx.coney.debug.Q.to`), ph); await chase(false);
    await g(`(ctx.coney.debug.find(), ctx.coney.debug.board("home", "test2"), true)`);
    if (!await t.until(`__lulu3d.ctx.coney.debug.CAR.rt && __lulu3d.ctx.coney.debug.CAR.rt.data.riders && __lulu3d.ctx.coney.debug.CAR.rt.data.to === "home"`, "in the car home", 60000)) return;
    await t.frames(30);
    await g(`(ctx.coney.debug.CAR.rt.data.t = 30, true)`);
    if (!await t.until(`__lulu3d.ctx.town.id === "midwood" && __lulu3d.state === "footRun" && !__lulu3d.ctx.coney.debug.Q.to`, "back in Midwood", 120000)) return t.check("home", false, await err());
    await t.frames(60);
    const back = await g(`(() => { const p = ctx.foot.pos; return { d: Math.hypot(p.x - ${door.x}, p.z - ${door.z}), root: !!ctx.coney.root(), cars: ctx.cars.debug && ctx.cars.where ? ctx.cars.where("pink") : null, own: ctx.foot.ownCar }; })()`);
    t.check("she walks out of KINGS HWY's station house", back.d < 6, JSON.stringify(back));
    t.check("Coney Island is gone (nothing of it kept in the scene)", !back.root);
    t.check("her car is still parked where she left it, in Midwood", !!back.cars && /left|home/.test(back.cars.kind) && back.cars.town === "midwood", JSON.stringify(back.cars) + " car0 " + JSON.stringify(car0));
    if (process.argv.includes("--shots")) await t.shot("home");
    t.check("nothing threw", !(await err()), await err());
  },
};
