// 🚇 INSIDE THE CAR, BETWEEN MIDWOOD'S STATIONS (roadmap 87 step 1, ci/subway): ✋ at a station → the car, on the real train, the living
// town drawn in its windows; the stick stands her up; the look button and back, the choice kept; stay on; out at the right door; the ride
// takes the train's own time; with the law behind her the doors close without her; ?subway=0 = the ride as it was.
const trip = require("../lib/subway.js");
module.exports = {
  name: "subway", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,law,qtrain,interiors,pins,subway",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), R = `__lulu3d.ctx.subway.debug.RIDING`;
    if (!await q.midwood()) return;
    await q.station("KINGS HWY"); t.check("a Q to Avenue M", await q.train("KINGS HWY", 1) >= 0 && /AVENUE M/.test(await q.label()), await q.label());
    await q.use(); if (!await q.car()) return t.check("in the car", false, await q.err());
    await t.frames(20);
    let r = await q.ride();
    t.check("she sits in the car, riders with her", r.from === "KINGS HWY" && r.to === "AVENUE M" && !r.up && r.riders >= 1, JSON.stringify(r));
    const px = await t.L(`import("three").then(T => { const c = __lulu3d.ctx, rt = ${R}.rt, rr = c.renderer, w = 240, h = 110, tg = new T.WebGLRenderTarget(w, h), buf = new Uint8Array(4), at = [];
      const old = rr.getRenderTarget(); rt.set.view.frame(0); rr.setRenderTarget(tg); rr.render(rt.set.scene, rt.set.camera);
      const cam = rt.set.camera, v = new T.Vector3();
      for (const [x, y, z] of [[1.42, 1.5, -1.2], [1.42, 0.7, -1.9], [1.2, 2.3, 0]]) { v.set(x, y, z).project(cam); rr.readRenderTargetPixels(tg, Math.round((v.x + 1) / 2 * w), Math.round((v.y + 1) / 2 * h), 1, 1, buf); at.push([...buf]); }
      rr.setRenderTarget(old); tg.dispose(); return { at, calls: rt.data.win.calls, tris: rt.data.win.tris }; })`);
    t.check("the living town is behind the glass", px.calls > 20 && px.tris > 5000, JSON.stringify(px));
    const p0 = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`); await q.at(0.25); const p1 = await g(`({ x: ctx.foot.pos.x, z: ctx.foot.pos.z })`);
    t.check("the car goes with the train", Math.hypot(p1.x - p0.x, p1.z - p0.z) > 15, JSON.stringify([p0, p1]));
    await q.back(0.3); await t.frames(25); t.check("the doors are shut on the way", (await g(`ctx.subway.debug.RIDING.rt.data.car.open`)) < 0.05);
    r = await q.ride(); t.check("the town is drawn where the windows are, not behind the walls", r.rect && (r.rect[2] - r.rect[0]) * (r.rect[3] - r.rect[1]) < 0.62, JSON.stringify(r.rect));
    // the look button
    await q.back(0.3); await t.tap(3); await t.frames(6); r = await q.ride(); t.check("△: the train from outside", r.out === true && await g(`ctx.view.scene === ctx.scene && ctx.subway.debug.S3.outside === true`), JSON.stringify(r));
    const d = await g(`(() => { const c = ctx.camera.position, tr = ctx.subway.debug.RIDING.now.tr.obj, v = c.clone(); tr.worldToLocal(v); return [v.x, v.y, v.z, tr.visible]; })()`);
    t.check("…it flies beside it", d[3] && Math.abs(d[0]) > 8 && Math.abs(d[2]) < 40, JSON.stringify(d));
    await t.tap(3); await t.frames(6); t.check("△ again: back inside", (await q.ride()).out === false && await g(`ctx.view.scene !== ctx.scene`));
    // the stick stands her up; ✋ sits her down
    await q.back(0.3); await t.stick(0, -1); await t.frames(16); await t.stick(0, 0); r = await q.ride(); t.check("the stick: she's up and walking", r && r.up === true, JSON.stringify(r));
    await t.frames(4);
    const a = await q.ride(); if (a) await q.at(0.6); await t.frames(3);
    // stay on → Avenue J
    const lab = await g(`(() => { const h = ctx.subway.debug.RIDING.rt.hots.find(h => h.id === "seat"); return h.label(); })()`); t.check("near the stop: STAY ON → AVENUE J", /STAY ON → AVENUE J/.test(lab), lab);
    await g(`(ctx.subway.debug.RIDING.rt.hots.find(h => h.id === "seat").action(), true)`);
    await q.at(0.999); if (!await t.until(`${R}.now && ${R}.now.to.name === "AVENUE J"`, "she stays on past Avenue M", 30000)) return;
    t.check("the strip says Avenue J next", (await q.ride()).to === "AVENUE J");
    await q.at(0.98); if (!await q.street("out at Avenue J")) return t.check("off", false, await q.err());
    const o = await g(`(() => { const s = ctx.useit.debug.station.ST.list.find(s => s.name === "AVENUE J"), P = ctx.foot.pos; return { d: Math.hypot(P.x - s.door.x, P.z - s.door.z), vis: ctx.foot.obj.visible, view: !!ctx.view, riding: !!ctx.useit.debug.station.ST.riding, sv: !!ctx.streetView, fov: ctx.camera.fov, town: ctx.town.id }; })()`);
    t.check("she stands by the station's door, seen, the street's own camera back", o.d < 2 && o.vis && !o.view && !o.riding && !o.sv && o.town === "midwood", JSON.stringify(o));
    // a plain ride: the train's own time
    await q.train("AVENUE J", -1); const eta = await t.L(`import("./js/features/town/rail.js").then(m => { const S = __lulu3d.ctx.useit.debug.station, n = window.__t0 = m.railNow(), tr = S.trains().find(x => x.cfg.local && x.cfg.dir === -1); return m.railEta(tr, S.ST.list.find(s => s.name === "AVENUE M").zc, n); })`);
    await q.use(); if (!await q.car("in the car again")) return; if (!await q.street("out at Avenue M")) return;
    const took = await t.L(`import("./js/features/town/rail.js").then(m => m.railNow() - window.__t0)`); t.check("a ride takes the train's own time (+ the doors)", (await g(`ctx.subway.debug.RIDING.last`)) === "AVENUE M" && took < eta + 4, `${took.toFixed(1)} s, the train ${(+eta).toFixed(1)}`);
    // the wait: two Qs each way, so nobody stands on a platform longer than about a minute; and no two departures that way have one name
    const W = await t.L(`import("./js/features/town/rail.js").then(m => { const S = __lulu3d.ctx.useit.debug.station, TR = S.trains(), n = m.railNow(); let most = 0, twice = 0; for (const s of S.ST.list) for (const d of [1, -1]) for (let k = 0; k < 300; k += 2) { const b = m.railNext(TR, d, s.zc, n + k); most = Math.max(most, m.railEta(b, s.zc, n + k)); const r = TR.filter(x => x.cfg.local && x.cfg.dir === d).map(x => m.railRun(x, n + k)); if (new Set(r).size !== r.length || r.length !== 2) twice++; } let near = 1e9; for (const s of S.ST.list) for (let k = 0; k < 140; k++) { const a = m.railEta(m.railNext(TR, 1, s.zc, n + k), s.zc, n + k), b = m.railEta(m.railNext(TR, -1, s.zc, n + k), s.zc, n + k); if (!a) near = Math.min(near, b); if (!b) near = Math.min(near, a); } return { most: Math.round(most), twice, near: Math.round(near) }; })`);
    t.check("the next Q is never much more than a minute away, and every departure has its own name", W.most > 20 && W.most <= 70 && !W.twice, JSON.stringify(W));
    t.check("the two ways never stand in one station at once (the ✋ could offer only one of them)", W.near >= 8, JSON.stringify(W));
    // the law right behind her
    await t.frames(6); await q.station("AVENUE J"); await q.train("AVENUE J", -1);
    await g(`(Object.defineProperty(ctx.foot, "chasing", { configurable: true, get: () => true }), true)`); await q.use(); await t.frames(20);
    t.check("with a cop behind her the doors close without her", await g(`!ctx.subway.debug.RIDING.now && ctx.state === "footRun"`));
    await g(`(Object.defineProperty(ctx.foot, "chasing", { configurable: true, get: () => false }), true)`);
    // the switch
    await g(`(ctx.subway.debug.SWITCH.on = false, true)`); await q.train("AVENUE J", -1); await q.use(); await t.frames(30);
    t.check("?subway=0: the ride as it was", await g(`ctx.state === "footRun" && !!ctx.useit.debug.station.ST.riding && !ctx.subway.riding`));
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
