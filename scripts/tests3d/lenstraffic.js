// 🎥 redsweep5 — THE CHASE CAM NEVER SITS INSIDE A VEHICLE. Full suite #4's sweeproad3 lap showed the whole picture in one
// flat colour on the highway (after a spin, a truck / a car right behind her filled the lens), and a lap log had the lens
// inside a tailgating gang car for ~5 s. core/camera.js › trafficClip brings the lens in to her side of any traffic vehicle
// on the line from the car to the camera. Here: a box truck, a sedan, a bus and a gang car stopped right behind her
// stopped car → the camera is outside each of them and the picture isn't one flat colour.
const W = require("../lib/qawatch.js");

module.exports = {
  name: "lenstraffic",
  viewport: { width: 1280, height: 720 },
  query: "&enable=all",
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await W.install(t);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "a cruise starts", 180000)) return;
    await g(`(ctx.law.hold && ctx.law.hold(99999), ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), true)`);
    const kinds = ["truck", "sedan", "roadevents_bus", "van"];
    for (const kind of kinds) {
      const r = await g(`(() => { const hw = ctx.world.highway, s = 3000, p = hw.point(s, 5.25, {}); ctx.traffic.clear();
        ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; ctx.world.prebuild(s);
        let c = null; try { c = ctx.traffic.add(${JSON.stringify(kind)}, 0, 5.25, 1, 0, { keep: true, immune: true }); } catch (e) { return { err: String(e) }; }
        if (!c || !c.spec) return { err: "no " + ${JSON.stringify(kind)} };
        c.s = s - (2.3 + c.spec.len / 2 + 0.6); c.want = c.base = c.speed = 0;     // (its front bumper ~0.6 m behind hers)
        ctx.cam.snap && ctx.cam.snap(); return { len: c.spec.len }; })()`);
      if (r.err) { console.log("    · skip " + kind + ": " + r.err); continue; }
      await t.frames(24);
      const o = await g(`(() => { const cp = ctx.camera.position, c = ctx.traffic.cars.find(x => x.kind === ${JSON.stringify(kind)}); if (!c) return { gone: true };
        const h = Number.isFinite(c.h) ? c.h : c.obj.rotation.y, ox = cp.x - c.obj.position.x, oz = cp.z - c.obj.position.z;
        const al = ox * Math.sin(h) + oz * Math.cos(h), lat = ox * Math.cos(h) - oz * Math.sin(h);
        const top = (c.spec.mass || 1) >= 2.5 || c.spec.len > 6.5 ? 3.6 : 1.9;
        const inside = Math.abs(al) < c.spec.len / 2 && Math.abs(lat) < c.spec.halfW && cp.y < top;
        return { inside, al: +al.toFixed(2), lat: +lat.toFixed(2), y: +cp.y.toFixed(2), toCar: +Math.hypot(cp.x - ctx.car.pos.x, cp.z - ctx.car.pos.z).toFixed(2), flat: window.__qa.flatFrame() }; })()`);
      t.check(`a ${kind} stopped right behind her: the chase cam is outside it`, !o.gone && !o.inside, JSON.stringify(o));
      t.check(`a ${kind} right behind her: the picture isn't one flat colour`, !o.gone && o.flat && o.flat.sd >= 6, JSON.stringify(o.flat));
      await t.shot("behind-" + kind);
    }
    // (nothing behind her: the lens goes back out to its usual distance)
    await g(`(ctx.traffic.clear(), true)`);
    await t.frames(60);
    const d = await g(`+Math.hypot(ctx.camera.position.x - ctx.car.pos.x, ctx.camera.position.z - ctx.car.pos.z).toFixed(2)`);
    t.check("clear road again: the chase cam eases back out (≥ 4.5 m behind)", d >= 4.5, String(d));
    // another car of hers stands on the very spot the run starts from: it isn't behind her (upright the lens sat in her hair through the countdown)
    await t.page.setViewportSize({ width: 390, height: 844 }); await g(`(() => { const c = ctx.traffic.add("truck", ctx.car.s, ctx.car.d, 1, 0, { keep: true, immune: true, noNearMiss: true, ai: (dt, c) => { c.speed = 0; c.x = ctx.car.pos.x; c.z = ctx.car.pos.z; c.h = ctx.car.h; } }); c.free = true; c.x = ctx.car.pos.x; c.z = ctx.car.pos.z; return true; })()`);
    await t.frames(50); const on = await g(`+Math.hypot(ctx.camera.position.x - ctx.car.pos.x, ctx.camera.position.z - ctx.car.pos.z).toFixed(2)`); t.check("something on her own spot isn't a truck behind her: the lens stays out", on >= 4.5, String(on));
  },
};
