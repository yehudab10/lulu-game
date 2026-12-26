// 🚗 TOWN TRAFFIC NEVER POPS IN OR DRIVES THROUGH THINGS (the owner, 2026-12-04: "there seems to be a random spot in town
// where cars just come out of nowhere and drive through other obstacles") — offline, both towns.
//   THE BUS WAITS   Midwood's city bus (offline it rides its loop on the device's clock) with her car stopped in its lane
//                   just ahead: it waits behind instead of driving through her (towntraffic.js › blockedAhead holds its
//                   clock), and goes on once she's out of the way
//   THE CLOCK       (ci/reds2) online every loop + through-traffic car is a pure function of the shared clock: an hour of it,
//                   every 0.1 s, has no two cars through each other
//   10 MINUTES      the town's own traffic stepped by hand (no drawing), three seeds: nobody drives through anybody, and it
//                   still flows (a driver who looks before crossing must not stop for good)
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

    // (TT_PART=flow: only the ten minutes a seed — a minute instead of four, for whoever tunes the drivers)
    const FLOW = process.env.TT_PART === "flow", TOWNS = FLOW ? [] : ["midwood", "lakewood"];
    // ── 🚌 the bus waits behind her car ──
    if (!await into("midwood")) return;
    if (!FLOW && t.check("Midwood offline: the city bus rides its loop", await t.until(`!!(__lulu3d.ctx.openworld && __lulu3d.ctx.openworld.soloBus && __lulu3d.ctx.openworld.soloBus()) && !!__lulu3d.ctx.useit.debug.bus.busNow()`, "the solo bus", 30000))) {
      // wait until it's driving (not at a stop), then stop her car 7 m ahead of it, in its lane
      await t.until(`(() => { const b = __lulu3d.ctx.useit.debug.bus.busNow(); return !!b && b.stop < 0 && b.c.speed > 1; })()`, "the bus driving", 60000);
      // (7 m on along the bus's own loop — round a corner if it's turning)
      const put = await t.L(`import("./js/features/openworld/towntraffic.js").then(M => { const c = __lulu3d.ctx, D = c.useit.debug.bus, b = D.busNow(), bl = b.bl, L = bl.L, u = M.loopAt(L, bl.car.phase, bl.car.v, D.clockS(), {}).u;
          const p = M.loopPoint(L, u + 7, {}), w = c.town.plan.world(p.x, p.z, {}), h = c.town.plan.wh(p.h);
          c.car.place(w.x, w.z, h); c.car.vx = c.car.vz = 0; c.car.vF = 0; c.car.speed = 0; return { x: w.x, z: w.z, h }; })`);
      const bs = await g(`(() => { const b = ${BD}.busNow(); return [b.c.x, b.c.z]; })()`);
      let minD = 1e9, busMoved = 0, carMoved = 0;
      for (let k = 0; k < 12; k++) {
        await t.frames(10);
        const r = await g(`(() => { const b = ${BD}.busNow(); ctx.car.place(${put.x}, ${put.z}, ${put.h}); ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return [Math.hypot(b.c.x - ${put.x}, b.c.z - ${put.z}), Math.hypot(b.c.x - ${bs[0]}, b.c.z - ${bs[1]})]; })()`);
        minD = Math.min(minD, r[0]); busMoved = Math.max(busMoved, r[1]);
      }
      await g(`(() => { const b = ${BD}.busNow(), c = b.c; if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
      await t.shot("towntraffic-bus-waits");
      t.check(`🚌 with her car stopped in its lane, the bus waits behind it (closest ${minD.toFixed(1)} m, it crept ${busMoved.toFixed(1)} m), never through it`, minD > 3.5 && busMoved < 3, JSON.stringify({ minD, busMoved, put }));
      const b0 = await g(`(() => { const b = ${BD}.busNow(); return [b.c.x, b.c.z]; })()`);
      // she drives off: the bus goes on
      await g(`(() => { const b = ${BD}.busNow(), c = b.c; ctx.car.place(c.x - Math.cos(c.h) * 40, c.z + Math.sin(c.h) * 40, c.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
      // (up to 15 s: it may first wait for a gap in the through traffic, or stand at a stop — it says which)
      const why = []; let moved = 0;
      for (let k = 0; k < 15 && moved <= 2; k++) {
        await t.frames(30);
        moved = await g(`(() => { const b = ${BD}.busNow(); return Math.hypot(b.c.x - ${b0[0]}, b.c.z - ${b0[1]}); })()`);
        why.push(await t.L(`import("./js/features/openworld/towntraffic.js").then(M => { const b = __lulu3d.ctx.useit.debug.bus.busNow(), h = M.holdDebug(b.c); return [b.stop, h.why]; })`));
      }
      t.check(`…and once she's out of the way it drives on (${moved.toFixed(1)} m after ${why.length} s)`, moved > 2, JSON.stringify(why));
    }

    if (process.env.TT_PART === "bus") return;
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
    for (const id of TOWNS) {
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
    // ── the block loops are fitted between the avenues' slots by a quick search: exactly what the full one finds (every screen works it out for itself), free the second time ──
    if (await into("midwood")) { const r = await t.L(`import("./js/features/openworld/towntraffic.js").then(M => { const p = __lulu3d.ctx.town.plan; return [[1, null], [0x51A7E, { town_van: 3, town_citybus: 1 }], [987654, { town_carsvc: 2, town_citybus: 2, town_van: 4 }], [42, { town_citybus: 1 }]].map(([s, x]) => M.tuneCheck(p, s, "midwood", x)); })`);
      t.check("midwood: the quick search for the loops' starts = the full one, four seeds", r.every(x => x.same && x.tuned > 3), JSON.stringify(r)); t.check("…and it is remembered", r.every(x => x.kept)); }
    // ── the shared clock: an hour of it, both towns ──
    for (const id of TOWNS) {
      if (!await into(id)) continue;
      const r = await t.L(`import("./js/features/openworld/towntraffic.js").then(M => { const c = __lulu3d.ctx, TT = M.TT, ex = {}; for (const [k, n] of Object.entries(c.town.def.traffic)) if (k !== "cop") ex[k] = n;
        const was = TT.loops, bad = {}; let cars = 0; TT.loops = M.planLoops(c.town.plan, 0x51A7E, "${id}", ex); const T0 = Math.floor(Date.now() / 3600e3) * 3600e3;
        try { for (let ms = 0; ms < 3600e3; ms += 100) { const A = [...M.townCarsAt(T0 + ms), ...M.flowCarsAt(T0 + ms)]; cars = Math.max(cars, A.length);
          for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j]; if (Math.abs(a.x - b.x) >= 2 || Math.abs(a.z - b.z) >= 2) continue; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < 2) { const k = a.key + " x " + b.key; bad[k] = bad[k] || [T0 + ms, +d.toFixed(2)]; } } } } finally { TT.loops = was; }
        return { cars, bad: Object.entries(bad) }; })`);
      t.check(`${id} online: an hour of the shared clock, ${r.cars} cars — none drives through another`, r.cars > 8 && r.bad.length === 0, `${r.bad.length} pairs: ` + JSON.stringify(r.bad.slice(0, 5)));
    }
    // ── the town's own traffic, ten minutes a seed ──
    if (await into("midwood")) {
      await g(`(ctx.foot.start("droveOff"), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
      // (once she's WALKING: the getting-out scene puts her back beside her car, in the lane, and the drivers rightly wait for her)
      if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "walking", 30000)) return;
      await g(`(() => { const p = ctx.town.plan.world(-205, -20, {}), F = ctx.foot.debug.F; F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); return true; })()`);
      await t.frames(6);
      const off = await g(`(() => { const l = ctx.town.plan.local(ctx.foot.pos.x, ctx.foot.pos.z, {}); return Math.hypot(l.x + 205, l.z + 20); })()`);
      if (!t.check(`she stands on a kerb, off every lane (${off.toFixed(1)} m from the spot)`, off < 3)) return;
      // 🚌 a driver on Ocean Pkwy turns left across the city bus, 240 times at every moment (4 in 200 stood nose to nose with it in the crossing, for good)
      const jam = await t.L(`Promise.all([import("./js/core/ctx.js"), import("./js/features/town/cars.js"), import("./js/features/town/plan.js"), import("./js/features/openworld/towntraffic.js")]).then(([m, C, P, M]) => {
        const c = m.ctx, PL = c.town.plan, rnd = P.rng(77), st = PL.STREETS.find(s => s.name === "Ocean Pkwy"), at = st.cross.find(x => Math.abs(x.a - 45) < 4).a, bus = () => { const b = c.useit.debug.bus.busNow(); return b && b.c; }, far = []; let n = 0;
        const step = () => { c.frames++; c.time += 1 / 30; c.traffic.update(1 / 30, c.car, c.car.s, c.car.d, 0, false, c.time); m.runHooks("update", 1 / 30, {}, false); };
        for (let k = 0; k < 240 && bus(); k++) {
          for (const o of [...C.C.cars]) if (!o.data.town.hazard) { c.traffic.remove(o); C.C.cars.splice(C.C.cars.indexOf(o), 1); } C.C.patrol = null;
          const D = bus().data, now = M.TT.clock(); let ms = 0; for (; ms < 6e5; ms += 100) { const p = M.loopPoint(D.loop, M.loopAt(D.loop, D.phase, D.v, (now + ms) / 1000, {}).u, {}); if (Math.hypot(p.x + 215, p.z - 43) < 1.2) break; }
          M.TT.holdMs -= ms - rnd() * 9000; step(); step();
          const car = C.spawnDriver("town_carsvc", st.id, at - 27 - rnd() * 50, 1, { speed: rnd() * 8 }); let cur = 0, max = 0;
          for (let i = 0; i < 960; i++) { step(); const b = bus(); cur = b && b.speed < 0.1 ? cur + 1 : 0; max = Math.max(max, cur); }
          n++; if (max > 400) { const l = PL.local(car.x, car.z, {}); far.push([car.data.town.mode, Math.round(l.x), Math.round(l.z), Math.round(max / 30)]); } }
        return { n, far }; })`);
      t.check(`🚌 a driver turning left across the bus: they never stand nose to nose in the crossing (${jam.n} tries)`, jam.n === 240 && !jam.far.length, JSON.stringify(jam.far.slice(0, 6)));
      for (const seed of (process.env.TT_SEEDS || "10,20,30").split(",").map(Number)) {
        const r = await t.L(`Promise.all([import("./js/core/ctx.js"), import("./js/features/town/cars.js"), import("./js/features/town/plan.js"), import("./js/features/openworld/towntraffic.js")]).then(([m, C, P, M]) => { const c = m.ctx, bad = [], last = new Map(); C.C.rnd = P.rng(${seed}); let moved = 0, of = 0; const stood = {}, bus = { n: 0, max: 0, why: '', at: '', total: 0 };
          for (const o of c.traffic.cars.filter(o => /^foot_wreck_/.test(o.kind))) c.traffic.remove(o);
          const who = o => { const D = o.data || {}, l = c.town.plan.local(o.x, o.z, {}); return (D.flowCar ? "through " : D.loop ? "loop " : D.town ? "own " + D.town.mode + " " : "") + o.kind + " at " + Math.round(l.x) + "," + Math.round(l.z); };
          for (let i = 0; i < 18000; i++) { c.frames++; c.time += 1 / 30; c.traffic.update(1 / 30, c.car, c.car.s, c.car.d, 0, false, c.time); m.runHooks("update", 1 / 30, {}, false); const L = c.traffic.cars;
            { const b = c.useit.debug.bus.busNow(); if (b && b.stop < 0 && b.c.speed < 0.1) { bus.n++; bus.total++; if (bus.n > bus.max) { bus.max = bus.n; if (bus.n % 30 === 0) { bus.why = M.holdDebug(b.c).why; bus.at = who(b.c); } } } else bus.n = 0; }
            for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const p = L[a], q = L[b]; if (Math.abs(p.x - q.x) >= 2 || Math.abs(p.z - q.z) >= 2 || p.hit || q.hit) continue; const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < 2 && bad.length < 8) bad.push([d.toFixed(2), who(p), who(q)]); }
            if (i % 1800 === 1799) for (const o of L) { const w = last.get(o), D = o.data || {}; if (w && (D.town ? D.town.mode !== "park" : D.flowCar)) { of++; if (Math.hypot(w[0] - o.x, w[1] - o.z) > 5) moved++; else { const k = who(o); stood[k] = (stood[k] || 0) + 1; } } last.set(o, [o.x, o.z]); } }
          return { bad, moved, of, bus: { longest: Math.round(bus.max / 30), all: Math.round(bus.total / 30), why: bus.why, at: bus.at }, still: c.traffic.cars.filter(o => o.speed < 0.2 && !(o.data && (o.data.flowCar || o.data.town && o.data.town.mode !== 'park'))).map(o => who(o) + (o.data ? ' {' + Object.keys(o.data).join() + '}' : '')), her: [who({ kind: 'her car', x: c.car.pos.x, z: c.car.pos.z }), who({ kind: 'she', x: c.foot.pos.x, z: c.foot.pos.z }), c.foot.active], stood: Object.entries(stood).sort((a, b) => b[1] - a[1]).slice(0, 12) }; })`);
        t.check(`midwood: ten minutes of traffic (seed ${seed}) — nobody drives through anybody`, r.bad.length === 0, JSON.stringify(r.bad));
        t.check(`…the city bus never stands longer than 10 s between two stops (${r.bus.longest} s at most, ${r.bus.all} s in the ten minutes)`, r.bus.longest <= 10, JSON.stringify(r.bus));
        t.check(`…and it flows (${r.moved} of ${r.of} looks a minute apart: the car had moved on)`, r.of > 100 && r.moved > r.of * 0.85, JSON.stringify({ stood: r.stood, still: r.still, her: r.her }));
      }
    }
    await t.shot("towntraffic-end");
  },
};
