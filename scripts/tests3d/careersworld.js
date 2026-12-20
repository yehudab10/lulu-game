// 💼 CAREERS OUT IN THE WORLD (ci/careers-world; plan 3d/docs/next/ci-careers.md §13 stage 1b): ON DUTY, ON WHEELS —
//   • an Officer's cruiser waits at the precinct's kerb (in the parking lane, not on the walk) → ✋ TAKE YOUR CRUISER →
//     she drives the rides' cop car, on duty (no impostor checks); a Probie's is out there too — ✋ BORROW: the radio's
//     line + a strike (golden rule 14: the world says no, not the game)
//   • driving up to a call, the caller is already out front (the scene builds from the car, not as she steps out)
//   • out of the car at the call: the cruiser waits where she left it (foot's parked car) and other players are shown it
//     (showMine "career_cruiser": a puppet on her update)
//   • the traffic stop's car stands at a MEASURED kerb: the street's parking lane, heading with the traffic, the driver
//     on the walk beside it
//   • a Charge Nurse's ambulance is a borrow; a Paramedic's waits out front of the hospital, hers
//   • clocking out takes the waiting car away; nothing here pays (the career ledger is untouched by the ride)
// --shots: the cruiser at the kerb, the drive up, the stop (upright + sideways).
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,rides,streets";
module.exports = {
  name: "careersworld",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, FL = `ctx.careers.debug.fleet`;
    const shots = async name => {
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, true)`);
    const st = () => g(`ctx.state`);
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const at = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; return true; })()`);
    const startAs = async (role, rank, seed = 7) => {
      await g(`(() => { ${D}.end("walked"); if (!${C}.has(${JSON.stringify(role)})) ${D}.hire(${JSON.stringify(role)}); const rec = ${D}.S().roles[${JSON.stringify(role)}]; rec.rank = ${rank}; ${D}.ledger().by = {}; return ${D}.start(${JSON.stringify(role)}, ${seed}); })()`);
      await t.frames(4);
      return g(`${C}.onShift()`);
    };
    const nearHome = async spot => {
      const sp = await g(`(() => { const s = ctx.town.spot(${JSON.stringify(spot)}); return s && { x: s.x, z: s.z, nx: s.nx || 0, nz: s.nz || 0 }; })()`);
      if (sp) await at(sp.x + sp.nx * 4, sp.z + sp.nz * 4);
      return sp;
    };
    // a point's distance from the road's centre line (the parking lane ≈ the street's park offset)
    const laneOf = (x, z) => g(`(() => { const n = ctx.world.road.nearest(${x}, ${z}, ctx.car.s, {}); return { d: Math.abs(n.d), park: (n.street && n.street.parkLane && n.street.park) || 4.7 }; })()`);

    await step("a probie borrows it (golden rule 14: the world says no, not the game)", async () => {
      await onFoot();
      t.check("👮 on shift as a Probie", await startAs("cop", 1) === "cop");
      await nearHome("precinct");
      const out = await t.until(`!!__lulu3d.ctx.careers.debug.fleet.FL.car`, "the cruiser is out for a Probie too", 30000);
      t.check("🚓 a Probie's shift: the cruiser is out there all the same", out);
      if (!out) return;
      const c = await g(`({ x: ${FL}.FL.car.x, z: ${FL}.FL.car.z, h: ${FL}.FL.car.h })`);
      await at(c.x + Math.cos(c.h) * 2.2, c.z - Math.sin(c.h) * 2.2);
      await t.frames(6);
      t.check("✋ …offered as a BORROW (no keys yet)", await g(`/BORROW/.test(${FL}.spot.label() || "")`));
      const s0 = await g(`(${D}.S().roles.cop.strikes || []).length`);
      const ev = await t.L(`import("./js/core/ctx.js").then(m => { window.__bor = 0; m.on("careers:borrowed", () => { window.__bor++; }); return true; })`);
      await g(`${FL}.take()`);
      await t.until(`__lulu3d.state === "playing" && (__lulu3d.ctx.foot.vehicle || {}).kind === "cop"`, "she drives off in it", 15000);
      const s1 = await g(`(${D}.S().roles.cop.strikes || []).length`);
      t.check("📻 the world answers: the radio's line + a strike on her record", ev && (await t.L(`window.__bor`)) === 1 && s1 === s0 + 1, JSON.stringify({ s0, s1 }));
      t.check("🚓 …she's still a cop on duty (no impostor chase)", await g(`${C}.onDuty("cop")`));
      await g(`(ctx.foot.start("droveOff", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "out of it", 10000);
      await g(`(${D}.end("walked"), ${D}.S().roles.cop.strikes = [], true)`);
    });

    await step("the cruiser", async () => {
      await onFoot();
      t.check("👮 on shift as an Officer", await startAs("cop", 2) === "cop");
      t.check("🚓 her shift comes with the cruiser", await g(`(${FL}.shiftVehicle() || {}).key === "cop"`));
      const sp = await nearHome("precinct");
      const built = await t.until(`!!__lulu3d.ctx.careers.debug.fleet.FL.car`, "the cruiser is out at the kerb", 30000);
      if (!built) return;
      const car = await g(`(() => { const c = ${FL}.FL.car; return { x: c.x, z: c.z, h: c.h, inScene: !!c.obj.parent }; })()`);
      const ln = await laneOf(car.x, car.z);
      t.check("🚓 the cruiser stands in the parking lane (not on the walk)", Math.abs(ln.d - ln.park) < 0.8, JSON.stringify({ car, ln }));
      t.check("🚓 …near the precinct's door", Math.hypot(car.x - sp.x, car.z - sp.z) < 26, JSON.stringify({ car, sp }));
      t.check("🚓 …in a gap: clear of the street's parked cars", await g(`ctx.careers.debug.scene.kerbClear({ x: ${car.x}, z: ${car.z} }, ${car.h})`));
      t.check("👀 other players are shown the waiting cruiser", (await g(`(${FL}.shown("cop") || []).length`)) === 1);
      const ledger0 = await g(`${D}.ledger().coins`);
      await at(car.x + Math.cos(car.h) * 2.2, car.z - Math.sin(car.h) * 2.2);
      await t.frames(6);
      t.check("✋ TAKE YOUR CRUISER is offered beside it", await g(`!!${FL}.spot.pos() && /CRUISER/.test(${FL}.spot.label())`));
      await shots("cruiser-kerb");
      await g(`${FL}.take()`);
      const inIt = await t.until(`__lulu3d.state === "playing" && (__lulu3d.ctx.foot.vehicle || {}).kind === "cop"`, "she's driving the cruiser", 15000);
      t.check("🚓 she drives the rides' cop car", inIt);
      t.check("🚓 on duty: the rides' impostor checks stand down", await g(`${C}.onDuty("cop") === true && ${C}.onDuty("ambulance") === false`));
      t.check("🚓 the waiting copy left the street", await g(`!${FL}.FL.car`));
      await t.frames(20);
      t.check("🚓 …and isn't built again while she has it", await g(`!${FL}.FL.car`));
      // drive up to the first call: the caller is out front before she gets there
      const tg = await g(`(() => { const t = ${D}.target(); return t && { x: t.x, z: t.z }; })()`);
      await g(`(() => { const rd = ctx.world.road, n = rd.nearest(${tg.x}, ${tg.z}, ctx.car.s, {}), p = rd.point(n.s - 26, Math.sign(n.d || 1) * 1.8, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = n.s - 26; ctx.car.d = Math.sign(n.d || 1) * 1.8; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; return true; })()`);
      const out = await t.until(`!!__lulu3d.ctx.careers.debug.scene.SC.cur && __lulu3d.state === "playing"`, "the caller is out while she drives up", 20000);
      t.check("👋 driving up, the caller is already out front", out);
      await t.frames(30);
      await shots("cruiser-drive");
      // out of the car: the cruiser waits where she left it
      await g(`(ctx.foot.start("droveOff", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "out of the cruiser", 10000);
      await t.frames(20);
      t.check("🅿️ the cruiser is parked where she got out", await g(`(ctx.foot.parkedCar || {}).key === "cop"`));
      t.check("👀 other players are shown the parked cruiser", (await g(`(${FL}.shown("cop") || []).length`)) === 1);
      t.check("🚓 no second cruiser at the precinct", await g(`!${FL}.FL.car`));
      t.check("💰 the ride paid nothing", await g(`${D}.ledger().coins`) === ledger0);
      await g(`(${D}.end("walked"), true)`);
      await t.frames(4);
      t.check("🕒 clocked out: nothing is shown any more", await g(`!${FL}.shown("cop") && !${FL}.FL.car && ${C}.onDuty("cop") === false`));
    });

    await step("the traffic stop at the kerb", async () => {
      await onFoot();
      if (await startAs("cop", 2, 11) !== "cop") { t.check("on shift for the stop", false); return; }
      await g(`(() => { const s = ${D}.S().shift; s.calls[0].id = "stop"; s.calls[0].stance = "kind"; ${D}.K.tgt = null; ${D}.K.away = false; return true; })()`);
      const tg = await g(`(() => { const t = ${D}.target(); return t && { x: t.x, z: t.z }; })()`);
      await at(tg.x + 9, tg.z + 6);
      if (!await t.until(`!!(__lulu3d.ctx.careers.debug.scene.SC.cur && __lulu3d.ctx.careers.debug.scene.SC.cur.car && __lulu3d.ctx.careers.debug.scene.SC.cur.settled)`, "the stopped car is out", 20000)) {
        // (settled happens once she's within 34 m: walk a little closer)
        await at(tg.x + 3, tg.z + 3); await t.frames(20);
      }
      const sc = await g(`(() => { const s = ${D}.scene.SC.cur; return s && s.car && { x: s.car.position.x, z: s.car.position.z, h: s.car.rotation.y, px: s.p.obj.position.x, pz: s.p.obj.position.z }; })()`);
      if (!sc) { t.check("the stopped car", false); return; }
      const lc = await laneOf(sc.x, sc.z), lp = await laneOf(sc.px, sc.pz);
      t.check("🚗 …in a gap: clear of the street's parked cars", await g(`ctx.careers.debug.scene.kerbClear({ x: ${sc.x}, z: ${sc.z} }, ${sc.h})`));
      t.check("🚗 the stopped car stands in the parking lane", Math.abs(lc.d - lc.park) < 0.8, JSON.stringify({ sc, lc }));
      const rh = await g(`(() => { const n = ctx.world.road.nearest(${sc.x}, ${sc.z}, ctx.car.s, {}); const p = ctx.world.road.point(n.s, n.d, {}); return p.h; })()`);
      const dh = Math.abs(((sc.h - rh) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2);
      t.check("🚗 …along the street", dh < 0.2, JSON.stringify({ h: sc.h, rh }));
      t.check("🧍 the driver stands on the walk beside it", lp.d > lc.d + 0.8 && Math.hypot(sc.px - sc.x, sc.pz - sc.z) < 3, JSON.stringify({ lc, lp }));
      const aim = await g(`(() => { const a = ${D}.aim(); return a && { x: a.x, z: a.z }; })()`);
      if (aim) {
        await at(aim.x, aim.z);
        const asked = await t.until(`!!__lulu3d.ctx.dialogOpen || !!__lulu3d.ctx.careers.debug.K.busy`, "the driver talks", 12000);
        t.check("🗣️ at the stop she's asked (the driver's line)", asked);
        { await t.frames(30); await shots("stop-ask"); }
      }
      await g(`(${D}.end("walked"), true)`);
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); }
    });

    await step("the ambulance", async () => {
      await onFoot();
      await g(`(${D}.K.force.cert = true, true)`);
      const ok3 = await startAs("nurse", 3);
      if (ok3 !== "nurse") { t.check("🩺 on shift as a nurse", false, await g(`${D}.blocked("nurse")`)); return; }
      await nearHome("hospital");
      await t.frames(30);
      t.check("🩺 a Charge Nurse: the ambulance is out there, a BORROW", (await t.until(`!!__lulu3d.ctx.careers.debug.fleet.FL.car`, "the ambulance", 20000)) && await g(`${FL}.early() && /BORROW/.test(${FL}.FL.car.v.labelEarly)`));
      await g(`(${D}.end("walked"), true)`);
      t.check("🚑 on shift as a Paramedic", await startAs("nurse", 4) === "nurse");
      await nearHome("hospital");
      const b = await t.until(`!!__lulu3d.ctx.careers.debug.fleet.FL.car`, "the ambulance is out front", 30000);
      t.check("🚑 a Paramedic's ambulance waits out front", b && await g(`${FL}.FL.car.v.key === "foot_ambulance"`));
      if (b) { const c = await g(`({ x: ${FL}.FL.car.x, z: ${FL}.FL.car.z })`); const ln = await laneOf(c.x, c.z); t.check("🚑 …in the parking lane", Math.abs(ln.d - ln.park) < 0.8, JSON.stringify(ln)); }
      await g(`(${D}.end("walked"), true)`);
      await t.frames(4);
      t.check("🚑 clocked out: the ambulance is gone", await g(`!${FL}.FL.car`));
    });
  },
};
