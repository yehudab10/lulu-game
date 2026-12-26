// 🚗 THE CAR THIEF AT THE TKA LOT (features/heist/snatch.js — the owner, 2026-12-07: "I parked it in the tka parking lot and
// walked into the casino … someone stole my car … after they abandoned the car it was just stuck there with no way to
// interact with it"):
//   • her car parked in the TKA hotel's self-park lot (far off the highway's line), she walks to the casino, a thief takes
//     the car; she goes in, stays a while, comes out → wherever he leaves it, she can walk to it and ✋ GET BACK IN
//   • after the ditch she can still find it (the beacon until she's there)
//   • luxury cars are protected (heist/data.js › TUNE.theft.guard): the tier comes from the car's price; an alarmed car's
//     thief bolts at the handle — the theft never completes
const PROBE = process.env.PROBE;
module.exports = {
  name: "carthief", viewport: { width: 844, height: 390 }, query: "&enable=airport,foot,atmos,casino,hotel,law",
  save2d: { totalCoins: 2000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, HD = `ctx.heist.debug`;
    // ── the tiers (pure rules) ──
    if (!PROBE) {
    const tiers = await g(`(() => { const T = ${HD}.guardOf; return { pink: T("pink"), cheap: T("${"pink"}"), all: ${HD}.guardTable() }; })()`);
    const tb = tiers.all || [];
    const lo = tb.filter(r => r.tier === "none"), mid = tb.filter(r => r.tier === "lock"), hi = tb.filter(r => r.tier === "alarm");
    t.check(`every car has a protection tier from its price (${lo.length} none · ${mid.length} lock · ${hi.length} alarm)`, tb.length > 5 && lo.length && mid.length && hi.length && tb.every(r => r.tier), JSON.stringify(tb.slice(0, 6)));
    t.check("the tier only rises with the price", tb.every(a => tb.every(b => !(a.price < b.price && rank(a.tier) > rank(b.tier)))), JSON.stringify(tb));
    t.check(`her starter car is unprotected (${tiers.pink})`, tiers.pink === "none");
    }

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug ? (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)) : 0, true)`);
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
    const E = await g(`ctx.airport.planned.s`);
    await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(10);
    await g(`ctx.airport.debug.buildNow()`);
    if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
    if (!await t.until(`__lulu3d.ctx.hotel.ready && !!__lulu3d.ctx.casino.debug.doorAt()`, "the hotel + the casino stand", 30000)) return;

    // she drives into the self-park lot and gets out there (the way a player parks: stops, ✋ out)
    const park = async () => {
      await g(`(() => { if (ctx.foot.active) ctx.foot.debug.getIn && 0; const p = ctx.hotel.at(-45, -45), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.cam.snap(); return true; })()`);
      await t.until(`__lulu3d.ctx.airport.inside`, "in the landside", 20000);
      if (PROBE) console.log("   car@", JSON.stringify(await g(`ctx.hotel.debug.local(ctx.car.pos.x, ctx.car.pos.z)`)));
      await g(`(ctx.law.clearHeat(), ctx.foot.start("droveOff"), true)`);
      return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "parked in the TKA lot, out walking", 20000);
    };
    const toDoor = () => g(`(() => { const d = ctx.casino.debug.doorAt(), F = ctx.foot.debug.F; F.pos.set(d.x + d.nx * 1.5, 0.05, d.z + d.nz * 1.5); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
    const carInfo = () => g(`(() => { const pc = ctx.foot.parkedCar, F = ctx.foot.debug.F, c = F && F.car && F.car.stub, ev = ctx.heist.thief, n = c ? ctx.world.highway.nearest(c.x, c.z, c.s, {}) : null;
      return { state: L3.state, own: ctx.foot.ownCar, pc: pc ? { drivable: pc.drivable, wrecked: pc.wrecked } : null, ev: ev ? ev.phase : null,
        at: c ? ctx.hotel.debug.local(c.x, c.z) : null, d: n ? +n.d.toFixed(1) : null, inside: c ? !!ctx.airport.at && ctx.airport.debug.local && ctx.airport.debug.local(c.x, c.z) : null }; })()`);
    const casinoVisit = async (frames) => {
      await toDoor(); await t.frames(4);
      await g(`ctx.casino.enter()`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside the casino", 60000)) return false;
      await t.frames(frames);
      await g(`(window.__interiors.room.leave(), true)`);
      return t.until(`__lulu3d.state === "footRun"`, "back out of the casino", 30000);
    };
    const walkUp = async () => {
      await g(`(() => { const c = ctx.foot.debug.F.car.stub, F = ctx.foot.debug.F; F.pos.set(c.x + Math.cos(c.h) * 1.9, 0.05, c.z - Math.sin(c.h) * 1.9); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
      await t.frames(30);
      return g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
    };
    const tryTheft = async () => { for (let i = 0; i < 40; i++) { if (await g(`${HD}.carTheft()`)) return true; await t.frames(15); } return false; };
    const reach = () => g(`(() => { const c = ctx.foot.debug.F.car.stub; return ctx.foot.debug.reachable ? ctx.foot.debug.reachable(c.x, c.z) : null; })()`);

    // ════ 1. the owner's sequence: lot → the casino door → a thief takes it → in, a while, out → the ditched car ════
    if (!await park()) return;
    const at0 = await carInfo();
    if (PROBE) console.log("   parked", JSON.stringify(at0));
    await toDoor(); await t.frames(6);
    t.check("a thief tries her car in the lot while she's at the casino door", await tryTheft());
    await t.until(`__lulu3d.ctx.heist.thief && __lulu3d.ctx.heist.thief.phase === "drive"`, "he drives off in it", 10000);
    await t.frames(20);
    const drv = await carInfo();
    if (PROBE) console.log("   driving", JSON.stringify(drv));
    t.check("while he's at the wheel it stays in the lot (he can't find the way out)", !!drv.at && drv.at.x > -59 && drv.at.x < -31 && drv.at.z > -66 && drv.at.z < -23, JSON.stringify(drv.at));
    await t.page.setViewportSize({ width: 390, height: 844 });
    if (!await casinoVisit(PROBE ? 900 : 300)) return;
    await t.frames(20);
    // (2026-12-26, on an upright phone: a palm's trunk stood right at the lens and was the whole picture until she moved)
    const wall = await t.L(`(async () => { const T = await import("three"), c = __lulu3d.ctx, r = new T.Raycaster(), v = new T.Vector3(); const p = c.foot.pos, o = c.camera.position; v.set(p.x, 1.2, p.z).sub(o); const D = v.length(); r.set(o, v.normalize()); r.camera = c.camera; r.far = D - 0.6;
      const out = []; c.scene.traverse(m => { if (m.name === "CasinoBuilding") for (const h of r.intersectObject(m, true)) if (![].concat(h.object.material)[0].userData.seeThrough) out.push(h.object.name + "@" + h.distance.toFixed(1)); }); return out; })()`);
    t.check("out of the casino's door nothing solid of it stands between the lens and her", !wall.length, wall.join(", "));
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3);
    if (PROBE) console.log("   out", JSON.stringify(await carInfo()));
    await t.frames(60);
    await g(`(ctx.heist.thief && (ctx.heist.thief.t = 1e3), true)`);       // (nobody caught him: he ditches it)
    await t.until(`!__lulu3d.ctx.heist.thief`, "he ditches it and walks off", 10000);
    const ditched = await carInfo();
    t.check("the ditched car is still her parked car, in one piece", !!ditched.pc && ditched.own === "parked" && ditched.pc.drivable && !ditched.pc.wrecked, JSON.stringify(ditched));
    const inLot = q => !!q && q.x > -53 - 6 && q.x < -37 + 6 && q.z > -60 - 6 && q.z < -29 + 6;
    t.check(`…and it's still in the TKA lot she parked in, where she can walk to it (hotel-local ${ditched.at && ditched.at.x.toFixed(0)}, ${ditched.at && ditched.at.z.toFixed(0)}) — not 200 m off through the fence on the highway's shoulder`, inLot(ditched.at), JSON.stringify(ditched.at));
    const bc = await g(`(() => { const b = ${HD}.beacon && ${HD}.beacon(); const c = ctx.foot.debug.F.car.stub; return b ? Math.hypot(b.x - c.x, b.z - c.z) : null; })()`);
    t.check("…and the beacon still shows where he left it", bc != null && bc < 2, String(bc));
    const lb = await walkUp();
    t.check(`beside it: ✋ GET BACK IN (${lb})`, /GET BACK IN|GET IN/.test(lb || ""), String(lb));
    await t.shot("ditched-car");
    t.check("…and once she's there the beacon is gone", await g(`!(${HD}.beacon && ${HD}.beacon())`));
    await t.tap(0);
    if (!await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "✋ GET BACK IN — she drives it away", 8000)) return;

    // ════ 2. the thief starts while she's INSIDE the casino's walk (sneak frozen indoors), she comes out late ════
    if (!await park()) return;
    await toDoor(); await t.frames(4);
    t.check("a thief tries the car (she's at the door)", await tryTheft());
    if (!await casinoVisit(200)) return;
    await t.until(`!__lulu3d.ctx.heist.thief || __lulu3d.ctx.heist.thief.phase === "drive"`, "the warning runs out", 10000);
    await g(`(ctx.heist.thief && (ctx.heist.thief.t = 1e3), true)`);
    await t.until(`!__lulu3d.ctx.heist.thief`, "ditched", 10000);
    const lb2 = await walkUp();
    t.check(`2: ✋ GET BACK IN by the ditched car (${lb2})`, /GET BACK IN|GET IN/.test(lb2 || ""), String(lb2));
    await t.tap(0);
    if (!await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "drives it away", 8000)) return;

    if (PROBE) return;
    // ════ 3. a luxury car: the alarm whoops, he bolts, the car stays ════
    const lux = await g(`(${HD}.guardTable().filter(r => r.tier === "alarm")[0] || {}).key`);
    await g(`(${HD}.CT.guardFor = ${JSON.stringify(lux)}, true)`);
    if (!await park()) return;
    await toDoor(); await t.frames(4);
    const ev = [];
    await t.L(`import("./js/core/ctx.js").then(m => { window.__thEv = []; m.on("heist:theft", e => window.__thEv.push(e.phase)); })`);
    t.check(`a thief tries her ${lux}`, await tryTheft());
    await t.until(`window.__thEv.includes("alarm")`, "the alarm goes off", 8000);
    await g(`(() => { const c = ctx.foot.debug.F.car.stub, F = ctx.foot.debug.F; const a = { x: c.x + Math.cos(c.h) * 7, z: c.z - Math.sin(c.h) * 7 }; F.pos.set(a.x, 0.05, a.z); ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(c.x - a.x, c.z - a.z); ctx.cam.free.yaw = ctx.foot.obj.rotation.y; ctx.cam.snap(); return true; })()`);
    await t.frames(8);
    await t.shot("alarm");
    await t.until(`!__lulu3d.ctx.heist.thief`, "he's gone", 10000);
    const evs = await g(`window.__thEv`);
    t.check(`🔒 the alarm: he bolts, the car is never driven off (${evs.join(" → ")})`, evs.includes("alarm") && !evs.includes("stolen"), JSON.stringify(evs));
    t.check("…and it's still parked, hers", await g(`!!ctx.foot.parkedCar && ctx.foot.ownCar === "parked"`));
    await g(`(${HD}.CT.guardFor = null, true)`);
    function rank(x) { return x === "alarm" ? 2 : x === "lock" ? 1 : 0; }
    void ev; void reach;
  },
};
