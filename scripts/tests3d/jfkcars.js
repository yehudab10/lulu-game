// 🚗 JFK'S CARS DRIVE LIKE ANY OTHER CARS (ci/jfkcars; the owner, 2026-11-29: "jfk cars should be drivable just as any
// other cars"). features/airport/borrow.js hands the airport's vehicles to the SAME code paths the towns use:
//   • a LOT car: walk up → foot's ✋ 🚗 HOTWIRE CAR (ctx.foot.addParked) → the minigame → she drives it; it's gone from
//     the lot (its colliders off) and nobody saw (the back of the lot) → no chase
//   • …and one by the lot's booth → AIRPORT SECURITY saw it → law's chase (+ Officer Segal comes for a wanted Lulu)
//   • a KERB taxi standing at the rank → a real traffic car → streets' ✋ 🚕 JACK THE TAXI → she drives the taxi; it's gone
//     from the kerb loop; the rank is by the doors → security saw it
//   • a moving shuttle → ✋ 🚌 HAIL SHUTTLE → it pulls up beside her → she hops in (foot's hail beat)
//   • a taken car drives out by the on-ramp to the highway like any car
//   • her OWN car left in the JFK lot (she drove off in a borrowed one): ctx.cars knows where (📱 🗺️ Map › Your cars), legal
//   • phone (the ✋ HAND button says it) + controller (✕ starts the hotwire)
//   • nothing left behind: walking away hands the kerb vehicles back to their loop (no airport cars in the traffic)
module.exports = {
  name: "jfkcars",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=airport,foot,streets,law,cars",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
    if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
    await g(`(ctx.law.hold(9999), true)`);
    const E = await g(`ctx.airport.debug.placeAt(ctx.car.s + 1700)`);
    t.check("the airport is planned", E != null, String(E));
    if (!await t.until(`__lulu3d.ctx.airport.debug.buildNow()`, "the airport is built", 60000)) return;

    // helpers ─────────────────────────────────────────────────────────────
    const prompt = () => t.L(`((document.querySelector("#slot-bottom .prompt") || {}).textContent || "") + " | " + ((document.getElementById("tx_foot_hand") || {}).textContent || "")`);
    const tapHand = async () => {
      await t.L(`(() => { const e = document.getElementById("tx_foot_hand"); e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch", pointerId: 7 })); return 0; })()`);
      await t.frames(3);
      await t.L(`(() => { const e = document.getElementById("tx_foot_hand"); e.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerType: "touch", pointerId: 7 })); return 0; })()`);
      await t.frames(2);
    };
    /** Her car at world (x, z) facing h, stopped (+ the highway s/d it's on). */
    const carTo = (x, z, h, hint = null) => g(`(() => { const c = ctx.car, n = ctx.world.road.nearest(${x}, ${z}, ${hint == null ? "ctx.airport.debug.S.E + ctx.airport.debug.LY.UA" : hint}, {}); c.place(${x}, ${z}, ${h}); c.s = n.s; c.d = n.d; c.vx = c.vz = c.vF = 0; return true; })()`);
    /** On foot at world (x, z) (her car stays where it is). */
    const footAt = async (x, z) => {
      if (!await g(`ctx.foot.active`)) {
        await g(`(ctx.foot.start("droveOff", { noIntro: true }), true)`);       // (stop + get out: the car stays where it is)
        await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
      }
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; F.lulu.obj.position.set(${x}, 0.05, ${z}); return true; })()`);
      await t.frames(16);
    };
    const backInCar = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(4); } if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const clearLaw = () => g(`(() => { const l = ctx.law; if (l.chasing && l.standDown) l.standDown("test"); if (l.clearHeat) l.clearHeat(); return true; })()`);
    const lot = await g(`ctx.airport.debug.lotCars()`);
    const SEE = await g(`ctx.airport.debug.SEE`);
    const sees = (x, z) => g(`ctx.airport.debug.borrow.sees(${x}, ${z})`);

    // 1. a lot car at the back of the lot, nobody watching: ✋ HOTWIRE (phone) → she drives it ───────────────────────
    let quiet = null;
    for (const c of lot.filter(c => c.low !== false)) { if (!await sees(c.x, c.z)) { quiet = c; break; } }
    t.check("there's a lot car nobody's watching (the back of the lot)", !!quiet);
    if (!quiet) return;
    {
      const sx = quiet.x + Math.cos(quiet.h) * 2.0, sz = quiet.z - Math.sin(quiet.h) * 2.0;
      await carTo(quiet.x + Math.cos(quiet.h) * 6, quiet.z - Math.sin(quiet.h) * 6, quiet.h);
      await footAt(sx, sz);
      const p = await prompt();
      t.check("phone: beside a JFK lot car the ✋ HAND button offers the hotwire (the town's prompt)", /HOTWIRE/.test(p), p);
      t.check("the lot car lifted out of the merge into foot's parked cars", await g(`ctx.airport.debug.lotCars()[${quiet.i}].live && ctx.foot.debug.F.parked.some(pc => pc.ext && pc.ext.taken)`));
      await t.shot("lot-hotwire-prompt");
      await g(`(ctx.foot.force.hotwire = true, true)`);
      await tapHand();
      if (await t.until(`__lulu3d.ctx.foot.phase === "hotwire"`, "the hotwire minigame starts", 20000)) {
        for (let i = 0; i < 8 && await g(`ctx.foot.phase === "hotwire"`); i++) await tapHand();
      }
      await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "she drives the lot car away", 30000);
      await t.frames(20);
      const after = await g(`({ gone: ctx.airport.debug.lotCars()[${quiet.i}].gone, cols: ctx.airport.debug.G().cars[${quiet.i}].cols.every(c => c.off), chasing: ctx.law.chasing, key: (ctx.foot.debug.F && ctx.foot.debug.F.car && ctx.foot.debug.F.car.key) || null, taken: ctx.airport.debug.borrow.stats.taken })`);
      t.check("the lot car is gone from the lot (its colliders off)", after.gone && after.cols, JSON.stringify(after));
      t.check("…and nobody saw (the back of the lot: no chase)", !after.chasing, JSON.stringify(after));
      // 🌍 online: one small event says which lot car is gone (the lot is seeded — car i is the same on every screen)…
      const note = await g(`({ r: ctx.roomMemory.recall("jfk:${E}", "l${quiet.i}"), n: ctx.airport.debug.borrow.stats.notes })`);
      t.check("🌍 taking it leaves ONE room note (jfk:<exit> › l<i>: everyone at JFK now + whoever comes later, for a while)", !!note.r && note.r.mine && note.n === 1 && note.r.until - note.r.since >= 60000, JSON.stringify(note));
      // …and another player's event takes that car off MY lot (here: a car she hasn't touched)
      const other = lot.find(c => c.i !== quiet.i && !c.gone && c.low !== false);
      await g(`(L3.emit("mp:note", { k: ctx.mp.memKey("rm", "jfk:${E}" + "_" + "l${other.i}"), d: { rm: ["jfk:${E}", "l${other.i}"], v: { g: 1 }, a: Date.now(), b: Date.now() + 600000 }, mine: false }), true)`);
      t.check("🌍 another player took a lot car (their room note) → it's gone from the lot here too (colliders off)", await g(`ctx.airport.debug.lotCars()[${other.i}].gone && ctx.airport.debug.G().cars[${other.i}].cols.every(c => c.off)`));
      const third = lot.find(c => c.i !== quiet.i && c.i !== other.i);
      await g(`(L3.emit("mp:note", { k: ctx.mp.memKey("rm", "jfk:${E + 1}" + "_" + "l${third.i}"), d: { rm: ["jfk:${E + 1}", "l${third.i}"], v: { g: 1 }, a: Date.now(), b: Date.now() + 600000 }, mine: false }), true)`);
      t.check("🌍 …a note for another airport spot is ignored", !await g(`ctx.airport.debug.lotCars()[${third.i}].gone`));
      lot.forEach(c => { if (c.i === other.i) c.gone = true; });
      await t.shot("lot-driving");
      // her OWN car: she got out in the lot and drove off in another — ctx.cars knows it's at JFK (📱 🗺️ Map › Your cars)
      const w = await g(`ctx.cars.where("pink")`), rows = await g(`ctx.cars.list().map(r => r.key + ": " + r.where)`);
      t.check("her own car left in the JFK lot: ctx.cars has it there (off the highway, legal — not towed)", !!w && w.kind === "left" && w.legal === true && w.hw && Math.abs(w.hw.d) > 12, JSON.stringify(w));
      t.check("…📱 Map › Your cars says so", rows.some(r => /^pink: .*off the highway/.test(r)), JSON.stringify(rows));
    }

    // 2. drive out: the on-ramp to the highway like any car ────────────────────────────────────────────────────────
    {
      const LY = await g(`(() => { const L = ctx.airport.debug.LY; return { ON0: L.ON0, ON1: L.ON1, ACC1: L.ACC1 }; })()`);
      const r = await g(`(() => { const L = ctx.airport.debug.LY, E = ${E}, hw = ctx.world.highway, a = hw.point(E + L.ON0 + 8, L.onD(L.ON0 + 8), {}), b = hw.point(E + L.ON0 + 11, L.onD(L.ON0 + 11), {}); return { x: a.x, z: a.z, h: Math.atan2(b.x - a.x, b.z - a.z) }; })()`);
      await carTo(r.x, r.z, r.h, E + LY.ON0 + 8);
      await t.frames(3);
      // gas (RT) + steer along the ramp like a player would (the stick toward a point 14 m on; then the accel lane)
      await t.hold(7, 0.7);
      let made = false, maxOff = 0;
      for (let i = 0; i < 80 && !made; i++) {
        const st = await g(`(() => { const L = ctx.airport.debug.LY, E = ${E}, c = ctx.car, u = c.s - E, hw = ctx.world.highway;
          const u2 = u + 14, d2 = u2 <= L.ON1 ? L.onD(u2) : 5.4, p = hw.point(E + u2, d2, {});
          let e = Math.atan2(p.x - c.pos.x, p.z - c.pos.z) - c.h; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI;
          const want = u <= L.ON1 ? L.onD(Math.max(L.ON0, u)) : 5.4;
          return { u, d: c.d, e, off: Math.abs(c.d - want) }; })()`);
        maxOff = Math.max(maxOff, st.off);
        await t.stick(Math.max(-1, Math.min(1, -st.e * 3)), 0);
        await t.frames(4);
        made = st.u > LY.ON1 + 10 && Math.abs(st.d) < 7.4;
      }
      await t.stick(0, 0); await t.hold(7, 0);
      t.check("the borrowed car drives up the on-ramp onto the highway (stays on the ramp)", made && maxOff < 4, JSON.stringify({ made, maxOff: +maxOff.toFixed(2), crashes: await g(`ctx.G.hearts`) }));
      t.check("…in the car she took (not her own)", await g(`!!(ctx.foot.debug.F && ctx.foot.debug.F.car && ctx.foot.debug.F.car.key !== "lulu")`) || await g(`!!ctx.car.model && ctx.car.model.name !== "lulu"`));
      await g(`(ctx.car.vx = ctx.car.vz = ctx.car.vF = 0, true)`);
    }

    // 3. a lot car by the booth: AIRPORT SECURITY saw it → the chase ─────────────────────────────────────────────────
    await clearLaw();
    let watched = null;
    for (const c of lot.filter(c => c.low !== false && !c.gone && c.i !== quiet.i)) { if (await sees(c.x, c.z) === "booth") { watched = c; break; } }
    t.check("there's a lot car by the booth (security can see it)", !!watched);
    if (watched) {
      await backInCar();
      await carTo(watched.x + Math.cos(watched.h) * 6, watched.z - Math.sin(watched.h) * 6, watched.h);
      await footAt(watched.x + Math.cos(watched.h) * 2.0, watched.z - Math.sin(watched.h) * 2.0);
      await tapHand();
      if (await t.until(`__lulu3d.ctx.foot.phase === "hotwire"`, "the hotwire minigame starts (by the booth)", 20000)) {
        for (let i = 0; i < 8 && await g(`ctx.foot.phase === "hotwire"`); i++) await tapHand();
      }
      await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "she drives off in it", 30000);
      await t.until(`__lulu3d.ctx.law.chasing`, "security saw it → the cops chase her (GRAND THEFT AUTO)", 8000);
      t.check("…security's line, not a town cop's", await g(`ctx.airport.debug.borrow.stats.seen >= 1`));
      await t.shot("lot-security-saw");
      await clearLaw();
    }

    // 4. the taxi rank: a standing taxi becomes a real traffic car → streets' JACK THE TAXI ──────────────────────────
    await backInCar();
    {
      let v = await g(`ctx.airport.debug.vehicles()`);
      const tx = v.find(c => c.kind === "taxi" && c.speed < 0.3 && !c.gone && !c.lifted);
      t.check("a taxi stands at the rank", !!tx, JSON.stringify(v.map(c => [c.kind, +c.speed.toFixed(1)])));
      if (tx) {
        await carTo(tx.x - Math.sin(tx.h) * 14 + Math.cos(tx.h) * 3.6, tx.z - Math.cos(tx.h) * 14 - Math.sin(tx.h) * 3.6, tx.h);
        // stand by its door (streets' doorSpot: half + 0.62 to its left, a little forward)
        await footAt(tx.x + Math.cos(tx.h) * 1.7 + Math.sin(tx.h) * 0.1, tx.z - Math.sin(tx.h) * 1.7 + Math.cos(tx.h) * 0.1);
        const st = await g(`ctx.traffic.cars.filter(c => c.data && c.data.jackParked).map(c => c.kind)`);
        t.check("the standing taxi is handed to the traffic as a real car (+ hidden on the loop)", st.includes("airport_taxi") && await g(`ctx.airport.debug.vehicles().some(c => c.i === ${tx.i} && c.kind === "taxi" && c.lifted)`), JSON.stringify(st));
        let p = await prompt();
        if (!/STEAL/.test(p)) { await footAt(tx.x - Math.cos(tx.h) * 1.7, tx.z + Math.sin(tx.h) * 1.7); p = await prompt(); }
        t.check("phone: ✋ JACK THE TAXI (streets' carjack prompt)", /STEAL THE TAXI/.test(p), p);
        await t.shot("taxi-jack-prompt");
        await tapHand();
        await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "the carjack: she's at the wheel of the taxi", 20000);
        await t.frames(12);
        const r = await g(`({ shell: ctx.foot.debug.F && ctx.foot.debug.F.car ? ctx.foot.debug.F.car.key : null, gone: ctx.airport.debug.vehicles().some(c => c.i === ${tx.i} && c.kind === "taxi" && c.gone), jacked: ctx.airport.debug.borrow.stats.jacked, chasing: ctx.law.chasing })`);
        t.check("the taxi is gone from the kerb loop (she took it)", r.gone && r.jacked >= 1, JSON.stringify(r));
        t.check("the rank's by the terminal doors → security saw the carjacking → a chase", r.chasing, JSON.stringify(r));
        await t.shot("taxi-jacked");
        await clearLaw();
      }
    }

    // 5. a moving shuttle: ✋ HAIL → it pulls up → she hops in ─────────────────────────────────────────────────────────
    await backInCar();
    {
      await g(`(ctx.foot.force.hail = true, true)`);
      // wait for a shuttle on the move, then stand a little ahead of it at the side
      await t.until(`__lulu3d.ctx.airport.debug.vehicles().some(c => c.kind === "shuttle" && c.speed > 2 && !c.gone)`, "a shuttle on the move", 30000);
      const sh = (await g(`ctx.airport.debug.vehicles()`)).find(c => c.kind === "shuttle" && c.speed > 2 && !c.gone);
      if (sh) {
        await carTo(sh.x + Math.cos(sh.h) * 30, sh.z - Math.sin(sh.h) * 30, sh.h);
        const ax = sh.x + Math.sin(sh.h) * 12 + Math.cos(sh.h) * 3.2, az = sh.z + Math.cos(sh.h) * 12 - Math.sin(sh.h) * 3.2;
        await footAt(ax, az);
        const p = await prompt();
        t.check("✋ HAIL SHUTTLE when one's coming", /HAIL SHUTTLE/.test(p), p);
        await tapHand();
        await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "the shuttle pulled up and she hopped in", 20000);
        const r = await g(`({ hailed: ctx.airport.debug.borrow.stats.hailed, key: ctx.foot.debug.F && ctx.foot.debug.F.car ? ctx.foot.debug.F.car.key : null })`);
        t.check("she's driving the shuttle (hailed, no crime)", r.hailed >= 1 && !await g(`ctx.law.chasing`), JSON.stringify(r));
        await t.frames(45);
        const cam = await g(`(() => { const c = ctx.car, sh = ctx.foot.shellObj, cp = ctx.camera.position; let vis = !!sh; for (let o = sh; o; o = o.parent) if (!o.visible) vis = false; return { shell: !!sh, vis, camD: +Math.hypot(cp.x - c.pos.x, cp.z - c.pos.z).toFixed(1), camY: +cp.y.toFixed(1), kind: ctx.foot.vehicle && ctx.foot.vehicle.kind }; })()`);
        t.check("the shuttle's body is on her car and the camera sits behind it (a bus's chase cam)", cam.vis && cam.kind === "airport_shuttle" && cam.camD > 6, JSON.stringify(cam));
        await t.shot("shuttle-hailed");
      }
      await g(`(ctx.foot.force.hail = null, true)`);
    }

    // 6. controller: ✕ at a lot car starts the hotwire ───────────────────────────────────────────────────────────────
    {
      await t.page.setViewportSize({ width: 1280, height: 720 });
      const c = lot.find(c => c.low !== false && c.i !== quiet.i && (!watched || c.i !== watched.i) && !c.gone);
      if (c) {
        await footAt(c.x + Math.cos(c.h) * 2.0, c.z - Math.sin(c.h) * 2.0);
        await t.stick(0.01, 0); await t.frames(2); await t.stick(0, 0);
        await t.frames(6);
        const p = await prompt();
        t.check("controller: the prompt offers the hotwire", /HOTWIRE/.test(p), p);
        await t.tap(0);
        t.check("controller: ✕ starts it (her walk up to the door / the minigame)", await t.until(`["approach", "hotwire"].includes(__lulu3d.ctx.foot.phase)`, "✕ → the hotwire", 8000));
        await t.shot("pad-hotwire");
        await g(`(() => { const F = ctx.foot.debug.F; F.hotwire = null; F.approach = null; F.phase = "walk"; document.getElementById("hotwire") && document.getElementById("hotwire").classList.add("hidden"); return true; })()`);
      }
    }

    // 7. walking away: the kerb vehicles go back on their loop, nothing left in the traffic ─────────────────────────
    {
      const far = await g(`ctx.airport.debug.world(0, 90)`);
      await footAt(far.x, far.z);
      await t.frames(30);
      const n = await g(`ctx.traffic.cars.filter(c => c.data && c.data.jackParked).length`);
      t.check("walked away: no airport stand-ins left in the traffic", n === 0, String(n));
      t.check("…and the loop still runs its vehicles (taxis + shuttles drawn as before)", await g(`ctx.airport.debug.vehicles().filter(c => !c.lifted).length >= 5`));
    }
  },
};
