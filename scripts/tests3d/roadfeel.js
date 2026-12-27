// 🚗 How driving feels (ci/polish-road): the stick's whole reach steers at every speed · the body dives, leans and settles
// (the wheels stay on the road) · a crash never makes the car vanish · rain is on the road (longer braking) · every car has
// its own engine and the gearbox doesn't hunt · traffic shows what it does (brake lamps, the blinker BEFORE it moves over,
// an S across the lane) · a driver stuck behind her honks · the chase lens rises over a cruiser on her bumper.
module.exports = {
  name: "roadfeel",
  query: "&enable=law",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const G = c => t.game(c);
    await G(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.state === "playing"`, "the drive starts")) return;
    await G(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.weather("clear"), true)`);
    const place = (s, d, v) => G(`(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.G.hearts = 3; ctx.G.invT = 0; ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s};
      ctx.car.vx = Math.sin(p.h) * ${v}; ctx.car.vz = Math.cos(p.h) * ${v}; ctx.car.vF = ${v}; ctx.cam.snap(); return true; })()`);

    // ── the stick ──
    const lat = await G(`(() => { const c = ctx.car, keep = [c.pos.x, c.pos.z, c.h, c.s], out = {};
      for (const v of [15, 30, 40]) out[v] = [0.1, 0.3, 0.5, 0.75, 1].map(st => { c.place(0, 0, 0); c.vz = v;
        for (let i = 0; i < 60; i++) c.step(1 / 120, { steer: st, throttle: 0.6, brake: 0, analog: true, fine: true }, { offroad: 0 }); return +Math.abs(c.latAcc).toFixed(2); });
      c.place(keep[0], keep[1], keep[2]); c.s = keep[3]; return out; })()`);
    for (const v of [15, 30, 40]) t.check(`at ${v} m/s every bit of the stick turns her a bit more`, lat[v].every((x, i) => !i || x > lat[v][i - 1] * 1.08), JSON.stringify(lat[v]));
    t.check("…a tenth of the stick is a nudge at 67 mph, all of it is everything the tires have", lat[30][0] < lat[30][4] * 0.2 && lat[30][4] > 12, JSON.stringify(lat[30]));

    // ── whoever ELSE takes the wheel works in wheel angles (car.js › fine): the self-driving car's pilot, a drift, a pull ──
    const pilots = await t.L(`(async () => { const { autoDrive } = await import("/3d/js/core/driving.js"); const C = __lulu3d.ctx, car = C.car, hw = C.world.highway, n = {}, keep = [car.pos.x, car.pos.z, car.h, car.s];
      const p = hw.point(4200, 1.75, {}); car.place(p.x, p.z, p.h); car.s = 4200; car.vx = Math.sin(p.h) * 28; car.vz = Math.cos(p.h) * 28; let worst = 0;
      for (let i = 0; i < 900; i++) { hw.nearest(car.pos.x, car.pos.z, car.s, n); car.s = n.s; car.d = n.d; if (i > 60) worst = Math.max(worst, Math.abs(n.d - 1.75)); const ctl = Object.assign({ fine: true, steer: 0 }, autoDrive(1 / 30, 1.75, 30)); for (let k = 0; k < 4; k++) car.step(1 / 120, ctl, { offroad: 0 }); }
      const pull = fine => { car.place(0, 0, 0); car.vz = 25; for (let i = 0; i < 60; i++) car.step(1 / 120, { steer: 0, pull: 0.13, throttle: 0.5, brake: 0, analog: true, fine }, { offroad: 0 }); return +car.latAcc.toFixed(2); };
      const out = { worst: +worst.toFixed(2), pull: [pull(true), pull(false)] }; car.place(keep[0], keep[1], keep[2]); car.s = keep[3]; return out; })()`);
    t.check("a self-driving car holds its lane at 63 mph round every bend", pilots.worst < 0.9, JSON.stringify(pilots));
    t.check("a flat tyre pulls a person's wheel as hard as it always did", pilots.pull[0] > 5 && Math.abs(pilots.pull[0] - pilots.pull[1]) < 0.6, JSON.stringify(pilots.pull));

    // ── rain ──
    const stop = await G(`(() => { const c = ctx.car, keep = [c.pos.x, c.pos.z, c.h, c.s], out = [];
      for (const wet of [0, 1]) { c.place(0, 0, 0); c.vz = 30; let n = 0; while (c.speed > 1 && n++ < 2000) c.step(1 / 120, { steer: 0, throttle: 0, brake: 1, hold: true, analog: true, fine: true }, { offroad: 0, wet }); out.push(+c.pos.z.toFixed(1)); }
      c.place(keep[0], keep[1], keep[2]); c.s = keep[3]; return out; })()`);
    t.check("braking takes longer in the rain (by a tenth to a third)", stop[1] > stop[0] * 1.1 && stop[1] < stop[0] * 1.34, JSON.stringify(stop));

    // ── the springs ──
    await place(600, 1.75, 26);
    await t.hold(6, 1);
    let dive = 0, gap = 0;
    for (let i = 0; i < 10; i++) { await t.frames(3); const r = await G(`(() => { ctx.car.obj.updateMatrixWorld(true); const V = ctx.car.pos.clone(); return [ctx.car.pitch, Math.max(...ctx.car.wheels.map(w => Math.abs(w.obj.getWorldPosition(V).y - w.y)))]; })()`); dive = Math.max(dive, r[0]); gap = Math.max(gap, r[1]); }
    t.check("hard on the brakes: the nose goes down", dive > 0.045, "pitch " + dive.toFixed(3));
    t.check("…and her wheels stay on the road", gap < 0.03, "wheel off by " + gap.toFixed(3) + " m");
    let up = 0;
    for (let i = 0; i < 12; i++) { await t.frames(2); up = Math.min(up, await G(`ctx.car.pitch`)); }
    t.check("…stopped, it comes back up past level and settles", up < -0.003, up.toFixed(4));
    await t.hold(6, 0);

    // ── a crash: the car is there the whole time, its hazards going ──
    await place(900, 1.75, 28);
    await G(`(ctx.traffic.add("sedan", 916, 1.75, 1, 4), true)`);
    await t.hold(7, 1);
    let gone = 0, hurt = false, lo = 9, hi = 0;
    for (let i = 0; i < 30; i++) { await t.frames(2); const r = await G(`[ctx.car.obj.visible, ctx.G.hearts, ctx.G.invT, ctx.car.taillights[0].emissiveIntensity]`); if (!r[0]) gone++; if (r[1] < 3) { hurt = true; if (r[2] > 0) { lo = Math.min(lo, r[3]); hi = Math.max(hi, r[3]); } } }
    await t.hold(7, 0);
    t.check("a crash costs a heart", hurt);
    t.check("…and the car never vanishes", gone === 0, gone + " of 30 looks");
    t.check("…its hazard lights blink instead", hi > 3 && lo < 1.5, lo.toFixed(1) + " … " + hi.toFixed(1));

    // ── engines ──
    const au = await t.L(`(async () => { const A = await import("/3d/js/audio.js"); const B = A.newBox(); let ch = 0, g = 1;
      for (let i = 0; i < 600; i++) { A.stepBox(B, 17 + Math.sin(i / 9) * 0.8, 0.5, 1 / 30); if (B.g !== g) { if (i > 60) ch++; g = B.g; } }
      const sick = A.newBox(); A.stepBox(sick, NaN, NaN, 1 / 30); A.stepBox(sick, 10, 0.5, 1 / 30); const up = A.newBox(); let dips = 0, was = 0; for (let i = 0; i < 400; i++) { A.stepBox(up, i / 10, 1, 1 / 30); if (up.rpm < was - 0.02) dips++; was = up.rpm; }
      return { well: Number.isFinite(sick.rpm + sick.load), ch, top: up.g, dips, bus: A.voiceFor({ top: 0.7, acc: 0.5 }, 5).pitch, pink: A.voiceFor({ top: 1, acc: 1 }).pitch, red: A.voiceFor({ top: 1.25, acc: 1.15 }).pitch, ev: A.voiceFor({ ev: true }).ev, evBus: A.voiceFor({ ev: true }, 5, true).ev }; })()`);
    t.check("the gearbox doesn't hunt at the edge of a gear, and the revs drop on every change", au.ch === 0 && au.top === 5 && au.dips >= 4, JSON.stringify(au));
    t.check("one bad number does not stay in the engine's sound", au.well);
    t.check("a bus growls lower than her pink car, a fast one sings higher, an electric one has no engine", au.bus < au.pink && au.red > au.pink && au.ev && !au.evBus, JSON.stringify(au));

    // ── traffic ──
    await place(2000, 5.25, 16);
    await G(`(ctx.traffic.clear(), window.V1 = ctx.traffic.add("van", 2062, 1.75, 1, 7), window.C1 = ctx.traffic.add("sedan", 2034, 1.75, 1, 20), true)`);
    let first = null, brk = false, over = 0, latMax = 0, moved = false, crossed = false;
    for (let i = 0; i < 90; i++) {
      await t.frames(3);
      await G(`(() => { const p = ctx.world.road.point(Math.min(C1.s, V1.s) - 30, 5.25, {}), c = ctx.car; c.place(p.x, p.z, p.h); c.s = C1.s - 30; return true; })()`);
      const r = await G(`({ sig: C1.sig, brk: C1.brk, d: C1.d, to: C1.dTarget, v: C1.latV, gap: V1.s - C1.s })`);
      if (r.sig && first == null) first = Math.abs(r.d - 1.75);
      if (r.brk > 0.6) brk = true;
      if (r.d > 1.9) moved = true;
      latMax = Math.max(latMax, Math.abs(r.v)); over = Math.max(over, r.d - 5.25);
      if (Math.abs(r.d - 5.25) < 0.02) { crossed = true; break; }
    }
    t.check("a car that comes up on a slow van brakes (its lamps light)", brk);
    t.check("…blinks before it starts to move over", first != null && first < 0.05, "blinker at " + (first == null ? "never" : first.toFixed(2) + " m off its line"));
    t.check("…and goes across in one smooth S, into its lane, not past it", moved && crossed && latMax < 2.2 && over < 0.15, JSON.stringify({ latMax, over, crossed }));
    // stuck behind her
    await place(3000, 5.25, 4);
    await G(`(ctx.traffic.clear(), window.HK = 0, ctx.traffic.add("sedan", 2975, 5.25, 1, 9), window.D1 = ctx.traffic.add("sedan", 2985, 1.75, 1, 4), D1.want = D1.base = 4, true)`);
    await t.L(`(async () => { const m = await import("/3d/js/core/ctx.js"); m.on("behindHonk", () => { window.HK++; }); })()`);
    await G(`(ctx.traffic.__u = ctx.traffic.__u || ctx.traffic.update.bind(ctx.traffic), ctx.traffic.update = (...a) => { const e = ctx.traffic.__u(...a); if (e.some(x => x.type === "behindHonk")) window.HK++; return e; }, true)`);
    for (let i = 0; i < 12 && !await t.L(`window.HK`); i++) { await t.frames(20); await G(`(() => { const c = ctx.car, h = ctx.world.road.at(c.s, {}).h; c.vx = Math.sin(h) * 4; c.vz = Math.cos(h) * 4; D1.s = c.s - 8; return true; })()`); }
    t.check("a driver stuck behind her crawling along honks", await t.L(`window.HK`) > 0);
    await G(`(ctx.traffic.update = ctx.traffic.__u, true)`);

    // ── the chase lens ──
    await place(2000, 1.75, 24);
    await G(`(ctx.traffic.clear(), window.K1 = ctx.traffic.add("sedan", 1992.6, 1.75, 1, 24, { noNearMiss: true, ai: (dt, c) => { const n = ctx.car; c.s = n.s - 5.2; c.d = c.dTarget = n.d; c.speed = n.vF; } }), true)`);
    await t.hold(7, 0.5);
    await t.frames(75);
    const cam = await G(`({ back: Math.hypot(ctx.camera.position.x - ctx.car.pos.x, ctx.camera.position.z - ctx.car.pos.z), y: ctx.camera.position.y, gap: ctx.car.s - K1.s, hit: K1.hit })`);
    await t.hold(7, 0);
    t.check("a car right on her bumper: the lens looks over it (it used to be squeezed in onto her head)", cam.back > 7 && cam.y > 2.9 && cam.y < 5, JSON.stringify(cam));
    await t.shot("bumper");
    // a truck knocked sideways between them, right in front of the lens: in at once, not after a third of a second of flat colour
    await place(2600, 1.75, 0);
    await G(`(ctx.traffic.clear(), true)`); await t.frames(20);
    await G(`(() => { const p = ctx.world.road.point(2595.1, 1.75, {}); ctx.traffic.add("truck", 2595.1, 1.75, 1, 0, { noNearMiss: true, ai: (dt, c) => { c.free = true; c.x = p.x; c.z = p.z; c.h = p.h + Math.PI / 2; c.speed = 0; } }); return true; })()`);
    await t.frames(4);
    const side = await G(`({ back: +Math.hypot(ctx.camera.position.x - ctx.car.pos.x, ctx.camera.position.z - ctx.car.pos.z).toFixed(2) })`);
    t.check("a truck sideways between her and the lens: the lens is on her side of it within 4 frames", side.back < 3.6, JSON.stringify(side));
  },
};
