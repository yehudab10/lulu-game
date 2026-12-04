// 🚗 TOWN TRAFFIC NEVER POPS IN OR DRIVES THROUGH THINGS (the owner, 2026-12-04: "there seems to be a random spot in town
// where cars just come out of nowhere and drive through other obstacles") — offline, both towns.
//   THE BUS WAITS   Midwood's city bus (offline it rides its loop on the device's clock) with her car stopped in its lane
//                   just ahead: it waits behind instead of driving through her (towntraffic.js › blockedAhead holds its
//                   clock), and goes on once she's out of the way
//   SWEEP           standing at the crossings of each town, the camera turning: no car is first drawn in view within 60 m
//                   (outside the moment the camera itself turns), and no car overlaps another car or a parked car
const BD = "ctx.useit.debug.bus";
module.exports = {
  name: "towntraffic",
  query: "&enable=foot,town,law,world,homes,life,useit,openworld,cars,repairs,atmos",
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.invT = 9999, ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.freeze(true)), true)`);
    const into = async id => {
      await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active ? ctx.town.leave("reset") : 0, L3.setState("playing"), ctx.town.load("${id}"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("${id}")`, `${id}'s models`, 120000)) return false;
      await g(`(ctx.town.enter({ town: "${id}", exitS: ctx.town.exitOf("${id}"), speed: 0 }), true)`);
      return t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}"`, `in ${id}`, 60000);
    };

    // ── 🚌 the bus waits behind her car ──
    if (!await into("midwood")) return;
    if (t.check("Midwood offline: the city bus rides its loop", await t.until(`!!(__lulu3d.ctx.openworld && __lulu3d.ctx.openworld.soloBus && __lulu3d.ctx.openworld.soloBus()) && !!__lulu3d.ctx.useit.debug.bus.busNow()`, "the solo bus", 30000))) {
      // wait until it's driving (not at a stop), then stop her car 7 m ahead of it, in its lane
      await t.until(`(() => { const b = __lulu3d.ctx.useit.debug.bus.busNow(); return !!b && b.stop < 0 && b.c.speed > 1; })()`, "the bus driving", 60000);
      // (7 m on along the bus's own loop — round a corner if it's turning)
      const put = await t.L(`import("./js/features/openworld/towntraffic.js").then(M => { const c = __lulu3d.ctx, D = c.useit.debug.bus, b = D.busNow(), bl = b.bl, L = bl.L, u = M.loopAt(L, bl.car.phase, bl.car.v, D.clockS(), {}).u;
          const p = M.loopPoint(L, u + 7, {}), w = c.town.plan.world(p.x, p.z, {}), h = c.town.plan.wh(p.h); c.car.place(w.x, w.z, h); c.car.vx = c.car.vz = 0; c.car.vF = 0; c.car.speed = 0; return { x: w.x, z: w.z, h }; })`);
      const bs = await g(`(() => { const b = ${BD}.busNow(); return [b.c.x, b.c.z]; })()`);
      let minD = 1e9, busMoved = 0, carMoved = 0;
      for (let k = 0; k < 12; k++) {
        await t.frames(10);
        const r = await g(`(() => { const b = ${BD}.busNow(); ctx.car.place(${put.x}, ${put.z}, ${put.h}); ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return [Math.hypot(b.c.x - ${put.x}, b.c.z - ${put.z}), Math.hypot(b.c.x - ${bs[0]}, b.c.z - ${bs[1]})]; })()`);
        minD = Math.min(minD, r[0]); busMoved = Math.max(busMoved, r[1]);
        console.log("HD", JSON.stringify(await t.L(`import(\"./js/features/openworld/towntraffic.js\").then(M => { const b = __lulu3d.ctx.useit.debug.bus.busNow(), d = M.holdDebug(b.c); return { b: d.blocked, pts: d.pts, bus: d.car.map(v => +v.toFixed(1)), me: [+__lulu3d.ctx.car.pos.x.toFixed(1), +__lulu3d.ctx.car.pos.z.toFixed(1)], stop: b.stop, wait: +b.wait.toFixed(1), hold: Math.round(M.TT.holdMs) }; })`)));
      }
      await g(`(() => { const b = ${BD}.busNow(), c = b.c; if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
      await t.shot("towntraffic-bus-waits");
      console.log("CLR", JSON.stringify(await t.L(`import(\"./js/features/openworld/towntraffic.js\").then(M => ({ clears: M.TT.clears, last: M.TT.lastClear, solo: M.TT.solo, hold: M.TT.holdMs, zone: __lulu3d.ctx.openworld.zone, solob: __lulu3d.ctx.openworld.soloBus() }))`)));
      t.check(`🚌 with her car stopped in its lane, the bus waits behind it (closest ${minD.toFixed(1)} m, it crept ${busMoved.toFixed(1)} m), never through it`, minD > 3.5 && busMoved < 3, JSON.stringify({ minD, busMoved, put }));
      const b0 = await g(`(() => { const b = ${BD}.busNow(); return [b.c.x, b.c.z]; })()`);
      // she drives off: the bus goes on
      await g(`(() => { const b = ${BD}.busNow(), c = b.c; ctx.car.place(c.x - Math.cos(c.h) * 40, c.z + Math.sin(c.h) * 40, c.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
      await t.frames(90);
      const moved = await g(`(() => { const b = ${BD}.busNow(); return Math.hypot(b.c.x - ${b0[0]}, b.c.z - ${b0[1]}); })()`);
      t.check(`…and once she's out of the way it drives on (${moved.toFixed(1)} m)`, moved > 2, String(moved));
    }

    // ── the sweep: pop-ins + overlaps, standing at the crossings ──
    await t.L(`import("three").then(THREE => { const W = window.__tw = { pops: [], over: [], frames: 0, seen: new Map(), on: false };
      const fr = new THREE.Frustum(), m = new THREE.Matrix4(), v = new THREE.Vector3(); let uid = 0;
      const tick = () => { requestAnimationFrame(tick); const c = __lulu3d.ctx; if (!W.on || !c.town || !c.town.active) return; W.frames++;
        const cam = c.camera; m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(m);
        const T = c.town.debug.S.T, turned = (W.frames % 60) < 4;
        for (const car of c.traffic.cars) {
          const id = car.__twid || (car.__twid = ++uid);
          const drawn = !!(car.obj.visible || (car.data && car.data.town && car.data.town.lod));
          const d = Math.hypot(car.x - cam.position.x, car.z - cam.position.z), inView = fr.containsPoint(v.set(car.x, 1, car.z)), was = W.seen.get(id);
          if (drawn && inView && d < 60 && W.frames > 20 && !turned && was !== true && W.pops.length < 20) { const l = c.town.plan.local(car.x, car.z, {}); W.pops.push({ kind: car.kind, d: +d.toFixed(1), first: was === undefined, at: [Math.round(l.x), Math.round(l.z)] }); }
          W.seen.set(id, drawn);
          const fx = Math.sin(car.h), fz = Math.cos(car.h);
          for (const k of [-1.3, 1.3]) { const px = car.x + fx * k, pz = car.z + fz * k;
            for (const co of T.near(px, pz)) { if (co.off || co.kind !== "car") continue; const dd = Math.hypot(co.x - px, co.z - pz);
              if (dd < (co.r || 1) + 0.6 && W.over.length < 20) { const l = c.town.plan.local(car.x, car.z, {}); W.over.push({ kind: car.kind, with: "parked", dd: +dd.toFixed(2), at: [Math.round(l.x), Math.round(l.z)] }); } } }
        }
        const L = c.traffic.cars; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j];
          if (a.hit || b.hit) continue; const dd = Math.hypot(a.x - b.x, a.z - b.z);
          if (dd < 2.0 && W.over.length < 20) { const l = c.town.plan.local(a.x, a.z, {}); W.over.push({ kind: a.kind, with: b.kind, dd: +dd.toFixed(2), at: [Math.round(l.x), Math.round(l.z)] }); } }
      }; tick(); return true; })`);
    for (const id of ["midwood", "lakewood"]) {
      if (!await into(id)) continue;
      await g(`(ctx.foot.start("droveOff"), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
      await t.frames(60);
      const nodes = await g(`(() => { const PL = ctx.town.plan; return PL.NODES.filter(n => !n.circle).map(n => PL.world(n.x, n.z, {})).map(p => [+p.x.toFixed(1), +p.z.toFixed(1)]); })()`);
      await t.L(`(window.__tw.pops = [], window.__tw.over = [], window.__tw.seen.clear(), window.__tw.frames = 0, window.__tw.on = true, true)`);
      const step = Math.max(1, Math.floor(nodes.length / 10));
      for (let i = 0; i < nodes.length; i += step) {
        const [x, z] = nodes[i];
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x} + 4, 0.05, ${z} + 4); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
        await t.L(`(window.__tw.seen.clear(), window.__tw.frames = 0, true)`);
        for (let k = 0; k < 4; k++) { await g(`(ctx.cam.free && (ctx.cam.free.yaw += Math.PI / 2, ctx.cam.free.idle = 0), ctx.foot.debug.F.camFree = true, true)`); await t.frames(60); }
      }
      const r = await t.L(`(window.__tw.on = false, { pops: window.__tw.pops, over: window.__tw.over })`);
      t.check(`${id}: no car pops into view within 60 m at the crossings`, r.pops.length === 0, JSON.stringify(r.pops).slice(0, 400));
      t.check(`${id}: no car drives through another car or a parked car`, r.over.length === 0, JSON.stringify(r.over).slice(0, 400));
    }
    await t.shot("towntraffic-end");
  },
};
