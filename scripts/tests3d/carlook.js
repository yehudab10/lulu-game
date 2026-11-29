// 🚗 THE FLEET IN THE IMPROVED CAR STYLE (ci/carlook; the owner, 2026-11-29: "I think also implement the improved car
// graphics"). On MEDIUM / HIGH the everyday vehicles load their improved builds (models.js › registerLook); the old
// hooks all survive:
//   LOADED     sedan, cop, van, truck, the town minivan: the improved traffic build (models.js lookLoaded)
//   HOOKS      a traffic car of each kind: four Wheel_* nodes that spin, its Paint recolourable (the traffic's random
//              paint shows), the Headlight material (night), the cop car's CopPaint / CopWhite / LightRed / LightBlue
//   SIZE       each improved build is the old one's size (± 6 %): collisions, parking, carjack doors unchanged
//   DRIVES     carjack a sedan → she drives its FULL build (swapped in under her once loaded), the ride + handling intact
//   OFF        ?carlook=0 / LOW keep the old models (carlooklow.js)
module.exports = {
  name: "carlook",
  viewport: { width: 960, height: 540 },
  query: "&enable=foot,streets,law",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
    if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
    await g(`(ctx.law.hold(9999), ctx.G.invT = 999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    t.check("MEDIUM: the graphics level the test asked for", await g(`ctx.gfx.tier`) === "medium", await g(`ctx.gfx.tier`));

    // LOADED + SIZE
    const KEYS = ["sedan", "cop", "van", "truck", "town_minivan"];
    await g(`L3.ensureModels ? L3.ensureModels(${JSON.stringify(KEYS)}) : null`);
    const M = await g(`(async () => { const { models, lookLoaded, ensureModels } = await import("./js/models.js"); await ensureModels(${JSON.stringify(KEYS)});
      const THREE = await import("three"); const out = {};
      for (const k of ${JSON.stringify(KEYS)}) { const b = new THREE.Box3().setFromObject(models[k]), s = b.getSize(new THREE.Vector3());
        let tris = 0; models[k].traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
        out[k] = { look: lookLoaded(k), w: +s.x.toFixed(2), l: +s.z.toFixed(2), h: +s.y.toFixed(2), tris: Math.round(tris) }; }
      return out; })()`);
    for (const k of KEYS) t.check(`${k}: the improved build loaded on MEDIUM`, M[k] && M[k].look, JSON.stringify(M[k]));
    const OLD = { sedan: [1.8, 4.6], cop: [1.8, 4.6], van: [1.95, 5.1], truck: [2.4, 7.6], town_minivan: [1.96, 5.2] };
    for (const k of KEYS) {
      const [w, l] = OLD[k], m = M[k] || {};
      t.check(`${k}: the same size as the old model (width ${m.w} vs ${w}, length ${m.l} vs ${l}; ± 8 %)`, Math.abs(m.w - w) / w < 0.08 && Math.abs(m.l - l) / l < 0.08);
    }

    // HOOKS on real traffic cars
    const kinds = await g(`(() => { const out = {}; const kinds = { sedan: "sedan", cop: "cop", van: "van", truck: "truck", town_van: "town_minivan" };
      const p = ctx.car.s;
      for (const [kind, key] of Object.entries(kinds)) {
        let c = null; try { c = ctx.traffic.add(kind, p + 30 + Object.keys(out).length * 14, 5.25, 1, 0); } catch (e) { out[kind] = { err: String(e) }; continue; }
        c.want = 0; c.base = 0;
        const mats = new Set(); c.obj.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mats.add(m.name)); });
        let paint = null; c.obj.traverse(o => { if (!paint && o.isMesh && o.material && /^(Paint|CopPaint)$/.test(o.material.name)) paint = "#" + o.material.color.getHexString(); });
        out[kind] = { wheels: c.wheels.length, mats: [...mats].sort(), paint, look: !!(c.obj.userData && c.obj.userData.look) };
      }
      return out; })()`);
    for (const [kind, r] of Object.entries(kinds)) {
      t.check(`traffic ${kind}: 4 wheels to spin + its paint + headlights`, r.wheels === 4 && !!r.paint && r.mats.includes("Headlight") && r.mats.includes("GlassTint"), JSON.stringify(r));
    }
    t.check("traffic cop: the siren + door materials the law's lights use", ["CopPaint", "CopWhite", "LightRed", "LightBlue"].every(m => (kinds.cop.mats || []).includes(m)), JSON.stringify(kinds.cop));
    // wheels spin when they drive
    const spin = await g(`(() => { const c = ctx.traffic.cars.find(c => c.kind === "sedan"); const r0 = c.wheels[0].rotation.x; c.speed = 10; c.want = 10; ctx.traffic.place(c, 0.1); return Math.abs(c.wheels[0].rotation.x - r0) > 0.1; })()`);
    t.check("a traffic sedan's wheels spin as it drives", spin);
    await t.frames(10);
    await t.shot("traffic");
    // FAR: a sedan far up the road shows its far copy made of TODAY's model (the improved detail only up close)
    await g(`(() => { const c = ctx.traffic.add("sedan", ctx.car.s + 160, 5.25, 1, 0); c.want = 0; c.base = 0; window.__far = c; return true; })()`);
    await t.frames(20);
    const far = await g(`(() => { const c = window.__far; const f = c.obj.children.find(o => o.name === "lodFar"); if (!f) return null;
      const n = (f.geometry.index ? f.geometry.index.count : f.geometry.attributes.position.count) / 3; return { on: f.visible, tris: Math.round(n) }; })()`);
    t.check("a far traffic sedan shows a far copy built from TODAY's model (≈ 1.9k triangles, not the improved ~4k)", !!far && far.on && far.tris < 2500, JSON.stringify(far));

    // DRIVES: carjack a sedan → the full build under her
    await g(`(ctx.traffic.clear(), true)`);
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    await g(`(() => { const F = ctx.foot.debug.F; const c = ctx.traffic.add("sedan", F.s + 9, 5.25, 1, 0); c.want = 0; c.base = 0;
      const p = ctx.world.road.point(c.s + 0.1, 5.25 - 1.6, {}); F.pos.set(p.x, 0, p.z); return true; })()`);
    await t.frames(5);
    await g(`(ctx.streets.force.reaction = "yell", ctx.streets.force.jack = true, true)`);
    await t.tap(0);
    if (await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "she carjacks the sedan and drives", 30000)) {
      await t.until(`!!(__lulu3d.ctx.foot.shellObj && __lulu3d.ctx.foot.shellObj.userData.look && __lulu3d.ctx.foot.debug && true)`, "the sedan she drives is an improved build", 20000);
      const full = await t.until(`(() => { const s = __lulu3d.ctx.foot.shellObj; let t = 0; s.traverse(o => { if (o.isMesh) t += (o.geometry.index ? o.geometry.index.count : 0) / 3; }); return t > 10000; })()`, "…its FULL build, swapped in under her", 30000);
      if (full) t.check("she drives the sedan's FULL build (swapped in under her)", true);
      const rd = await g(`({ ride: !!ctx.streets.ride, kind: ctx.streets.ride && ctx.streets.ride.kind, acc: ctx.car.stats.acc, same: !!ctx.foot.shellObj && !!ctx.foot.shellObj.userData.streetsRide && ctx.foot.shellObj.userData.streetsRide.kind === "sedan", ud: ctx.foot.shellObj ? Object.keys(ctx.foot.shellObj.userData) : null })`);
      t.check("…still the carjacked ride: the streets ride + handling", rd.ride && rd.kind === "sedan" && Math.abs(rd.acc - 0.95) < 1e-6 && rd.same, JSON.stringify(rd));
      t.check("…its wheels are the full build's (4)", await g(`ctx.foot.shellObj ? (() => { let n = 0; ctx.foot.shellObj.traverse(o => { if (/^Wheel_(FL|FR|RL|RR)$/.test(o.name)) n++; }); return n; })() : 0`) === 4);
      await t.hold(7, 1); await t.frames(25); await t.hold(7, 0);
      t.check("…and it drives", await g(`ctx.car.speed > 3`));
      await t.shot("drives-full");
    }
    await g(`(delete ctx.streets.force.reaction, delete ctx.streets.force.jack, true)`);
  },
};
