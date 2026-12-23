// 🎥 No camera sits inside a big thing (ci/polish-road; core/bigthings.js). The case that was sweeproad3's "flat picture": the freight
// train at the crossing hits her, spins her car round to face back down the road, and the chase lens follows round to the car's
// tail: into a boxcar. Replayed here (train rolling, her car beside it, nose down the road), for every camera that can look
// that way: the chase cam, the far one, the look-behind button, a scene's shot, on foot. + her car sideways in the tunnel.
module.exports = {
  name: "lensbig",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,law,roadevents,landmarks,foot,highwaylook",
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.frames(10);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "driving", 60000)) return;
    // is the lens inside a car of the train (its real boxes, read off the scene)? how much of the picture is within 3 m?
    await t.L(`(async () => {
      const C = __lulu3d.ctx, T3 = await import("three"), R = window.__lens = { inside: 0, n: 0, near: 0, back: 9, trace: [] };
      const rc = new T3.Raycaster(), v2 = new T3.Vector2(), v = new T3.Vector3(), cars = [];
      window.__findTrain = () => { cars.length = 0; C.scene.traverse(o => { if (/^(TrainBox|TrainTank|TrainLoco|TrainCaboose)$/.test(o.name)) { o.updateWorldMatrix(true, true); const b = new T3.Box3(); o.traverse(m => { if (m.isMesh) { m.geometry.computeBoundingBox(); const q = m.geometry.boundingBox.clone().applyMatrix4(new T3.Matrix4().copy(o.matrixWorld).invert().multiply(m.matrixWorld)); b.union(q); } }); cars.push([o, b]); } }); return cars.length; };
      window.__look = () => { const cam = C.camera; let hit = false; cam.updateMatrixWorld(true);
        for (const [o, b] of cars) { o.updateWorldMatrix(true, false); v.copy(cam.position); o.worldToLocal(v); let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false; if (vis && b.containsPoint(v)) hit = true; }
        let k = 0; rc.near = cam.near; rc.far = 2.4; for (const y of [-0.4, 0.15, 0.7]) for (const x of [-0.7, 0, 0.7]) { v2.set(x, y); rc.setFromCamera(v2, cam); if (cars.some(([o]) => rc.intersectObject(o, true).length)) k++; }
        R.n++; if (hit) R.inside++; if (k >= 8) R.near++; const c = C.foot && C.foot.active && C.foot.pos ? C.foot.pos : C.car.pos; R.back = Math.min(R.back, Math.hypot(cam.position.x - c.x, cam.position.z - c.z)); return { hit, k }; };
      return true; })()`);
    const reset = () => t.L(`(Object.assign(__lens, { inside: 0, n: 0, near: 0, back: 9 }), true)`);
    // the event as recorded (2026-12-23, s 3 671 / 7 471 / 6 872 / 12 071): beside the rolling train, nose ~180° from the road, ~1 m/s
    const stage = async (foot = false) => {
      await g(`(() => { ctx.traffic.clear(); const s = 3000, p = ctx.world.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = Math.sin(p.h) * 12; ctx.car.vz = Math.cos(p.h) * 12; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
      await t.frames(3);
      await g(`(ctx.roadevents.spawn("train", { s: 3060, cars: 7, now: true, rand: () => 0.3, dir: 1 }).then(T => (window.__train = T, true)), true)`);
      await t.until(`!!window.__train`, "the train is laid", 30000); await t.frames(2);
      await g(`(() => { const T = __train; T.front = 24; T.arrive = T.t; ctx.traffic.clear(); const R = ctx.world.road, p = R.point(3060 - 3.6, 1.75, {}); ctx.car.place(p.x, p.z, p.h + Math.PI * 0.99); ctx.car.s = 3056; ctx.car.d = 1.75; ctx.car.vx = Math.sin(ctx.car.h) * 1.1; ctx.car.vz = Math.cos(ctx.car.h) * 1.1; ctx.G.hearts = ctx.G.maxHearts; ctx.G.invT = 6; return true; })()`);
      await t.L(`__findTrain()`);
    };
    const hold = `(() => { const R = ctx.world.road, p = R.point(3060 - 3.6, 1.75, {}); ctx.car.pos.x = p.x; ctx.car.pos.z = p.z; ctx.car.h = p.h + Math.PI * 0.99; ctx.car.vx = Math.sin(ctx.car.h) * 0.9; ctx.car.vz = Math.cos(ctx.car.h) * 0.9; ctx.car.spin = 0; return true; })()`;
    const watch = async (frames, each = null) => { await reset(); let f = null; for (let i = 0; i < frames; i++) { if (each) await g(each); await t.frames(1); const r = await t.L(`__look()`); if (r.hit && !f) f = i; } const L = await t.L(`Object.assign({}, __lens)`); return `${L.inside} of ${L.n} frames inside the train, ${L.near} filled by it, the lens ≥ ${L.back.toFixed(1)} m off`; };
    const ok = s => /^0 of/.test(s) && /, 0 filled/.test(s);

    for (const [mode, name] of [[0, "chase cam"], [1, "far chase"]]) {
      await stage(); await g(`(ctx.cam.set ? ctx.cam.set(${mode}) : 0, true)`);
      const r = await watch(40, hold);
      t.check(`spun round by the train, the ${name}: never inside it`, ok(r), r);
      if (!mode) await t.shot("train-chase");
      await g(`(window.__train = null, ctx.roadevents.clear ? ctx.roadevents.clear() : 0, true)`);
    }
    // looking behind her (V / the button) with the train crossing in front of her nose
    await stage();
    await t.L(`(window.__pad ? 0 : 0, true)`);
    const fwd = hold.replace("p.h + Math.PI * 0.99", "p.h");
    await t.page.keyboard.down("KeyV");
    const lb = await watch(30, fwd);
    await t.page.keyboard.up("KeyV");
    t.check("the look-behind button at the gates: never inside it", ok(lb), lb);
    // a scene's shot from the far side of the train
    const cine = await (async () => { await reset(); for (let i = 0; i < 20; i++) { await g(hold); await t.frames(1); await g(`(() => { const c = ctx.car.pos, T = ctx.camera.position.constructor, h = ctx.world.road.at(3056, {}).h; ctx.cam.cinematic(new T(c.x + Math.sin(h) * 6, 2.6, c.z + Math.cos(h) * 6), new T(c.x, 1.2, c.z), 1 / 30, 60); return true; })()`); await t.L(`__look()`); } const L = await t.L(`Object.assign({}, __lens)`); return `${L.inside} of ${L.n} frames inside the train, ${L.near} filled by it`; })();
    t.check("a scene's shot from the train's far side comes in to this side", /^0 of/.test(cine) && /, 0 filled/.test(cine), cine);
    // on foot at the gates, looking back down the road
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    const feet = `(() => { const F = ctx.foot.debug.F, p = ctx.world.road.point(3060 - 3.4, 4.6, {}); F.phase = "walk"; F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); ctx.cam.free.yaw = p.h + Math.PI; __train.front = Math.min(__train.front, 90); return true; })()`;
    await g(feet); await g(`(ctx.cam.snap(), true)`);
    const ft = await watch(24, feet);
    t.check("on foot beside it, looking back: never inside it", ok(ft), ft);
    await t.shot("train-foot");
    // the tunnel: sideways in it, the lens stays in it
    await g(`(ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(3);
    const s0 = 6480;
    for (const [nm, dh] of [["across it", 1.57], ["backwards", 3.1]]) {
      await g(`(() => { ctx.traffic.clear(); const p = ctx.world.road.point(${s0}, 5.25, {}); ctx.car.place(p.x, p.z, p.h + ${dh}); ctx.car.s = ${s0}; ctx.car.d = 5.25; ctx.world.prebuild(${s0}); ctx.cam.snap(); return true; })()`);
      await t.until(`!!__lulu3d.ctx.landmarks`, "", 1000); await t.frames(30);
      const q = await g(`(() => { const c = ctx.camera.position, n = ctx.world.highway.nearest(c.x, c.z, ${s0}, {}); return { d: +n.d.toFixed(1), y: +c.y.toFixed(1) }; })()`);
      t.check(`in the tunnel, ${nm}: the lens stays in the tube`, Math.abs(q.d) < 9.6, JSON.stringify(q));
      await t.shot("tunnel-" + dh);
    }
  },
};
