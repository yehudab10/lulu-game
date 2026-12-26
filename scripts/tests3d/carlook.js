// 🚗 THE FLEET IN THE IMPROVED CAR STYLE (ci/carlook; the owner, 2026-11-29: "I think also implement the improved car
// graphics"). On MEDIUM / HIGH the everyday vehicles load their improved builds (models.js › registerLook); the old
// hooks all survive:
//   LOADED     sedan, cop, van, truck, the town minivan: the improved traffic build (models.js lookLoaded)
//   HOOKS      a traffic car of each kind: four Wheel_* nodes that spin, its Paint recolourable (the traffic's random
//              paint shows), the Headlight material (night), the cop car's CopPaint / CopWhite / LightRed / LightBlue
//   SIZE       each improved build is the old one's size (± 6 %): collisions, parking, carjack doors unchanged
//   DRIVES     carjack a sedan → she drives its FULL build (swapped in under her once loaded), the ride + handling intact
//   BATCH (b)  the taxi, the city bus, the ambulance, the school bus, the sweeper, the sports car, the airport's taxi +
//              shuttle: loaded on MEDIUM, today's size, their hooks (the school bus's StopArm, the shuttle's Anchor_sign) +
//              the bus doors (Door_F / Door_R: separate nodes, hinged at their front edge, for ctx.anim.hinge)
//   OFF        ?carlook=0 / LOW keep the old models (carlooklow.js)
module.exports = {
  name: "carlook",
  viewport: { width: 960, height: 540 },
  query: "&enable=foot,streets,law",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    // TAILLIGHTS AT THE BACK, on the body (the van, the town minivan and Chaverim's van had them in the middle, a red plate out of each side: ci/bugs-israel; a very round tail, Avigail's, has them at 75 %)
    { const fs = require("fs"), dir = require("path").join(__dirname, "../../3d/assets"), bad = [], files = fs.readdirSync(dir).filter(f => /^carlook_.*\.glb$/.test(f)); let n = 0;
      for (const f of files) { const b = fs.readFileSync(require("path").join(dir, f)), j = JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12))); let back = 0, lamp = -Infinity;
        for (const m of j.meshes) for (const p of m.primitives) { const a = j.accessors[p.attributes.POSITION]; back = Math.min(back, a.min[2]); if (/Taillight/.test((j.materials[p.material] || {}).name)) { n++; lamp = Math.max(lamp, a.max[2]); } }
        if (lamp !== -Infinity && lamp > back * 0.7) bad.push(`${f}: lamps at ${lamp.toFixed(2)}, the back at ${back.toFixed(2)}`); }
      t.check("every car's taillights are at its back", n >= 30 && !bad.length, `${n} looked at ${bad.join(" · ")}`); }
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

    // BATCH (b): loaded, today's size, the hooks + the bus doors
    const KB = ["rides_taxi", "foot_bus", "foot_ambulance", "roadevents_school_bus", "town_mw_sweeper", "streets_sports", "airport_taxi", "airport_shuttle"];
    // (the airport's taxi + shuttle: the kerb's instanced copies keep today's model — the improved build is only the one
    //  she drives, its FULL build; models.js › lite: false)
    const DRIVEN = ["airport_taxi", "airport_shuttle"];
    const MB = await g(`(async () => { const { models, lookLoaded, ensureModels, fullOf } = await import("./js/models.js"); await ensureModels(${JSON.stringify(KB)});
      const D = ${JSON.stringify(DRIVEN)}; await ensureModels(D.map(fullOf));
      const THREE = await import("three"); const out = {};
      for (const k of ${JSON.stringify(KB)}) { const mk = D.includes(k) ? fullOf(k) : k; const m = models[mk]; const b = new THREE.Box3(), s = new THREE.Vector3();
        m.updateMatrixWorld(true); m.traverse(o => { if (o.isMesh && !/^Wheel_/.test(o.name) && !(o.parent && /^Wheel_/.test(o.parent.name))) b.expandByObject(o); }); b.getSize(s);
        const names = []; m.traverse(o => names.push(o.name)); let tris = 0; m.traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
        const door = m.getObjectByName("Door_F");
        out[k] = { mk, kerbLook: lookLoaded(k), look: lookLoaded(mk), w: +s.x.toFixed(2), l: +s.z.toFixed(2), tris: Math.round(tris),
          wheels: names.filter(n => /^Wheel_(FL|FR|RL|RR)$/.test(n)).length, arm: !!m.getObjectByName("StopArm"), anchor: !!m.getObjectByName("Anchor_sign"),
          doorF: !!door, doorR: !!m.getObjectByName("Door_R"), doorSep: !!door && door.children.length + (door.isMesh ? 1 : 0) > 0 };
      } return out; })()`);
    // (the bodies' sizes: today's models without their wheels — the old airport taxi + shuttle had wheels poking out)
    const OLDB = { rides_taxi: [1.9, 4.6], foot_bus: [2.57, 10.48], foot_ambulance: [2.18, 6.12], roadevents_school_bus: [2.69, 10.92],
      town_mw_sweeper: [3.2, 5.45], streets_sports: [1.98, 4.51], airport_taxi: [1.9, 4.9], airport_shuttle: [2.54, 9.3] };
    for (const k of KB) {
      const m = MB[k] || {}, [w, l] = OLDB[k];
      t.check(`${k}: the improved build loaded on MEDIUM, 4 wheels`, m.look && m.wheels === 4, JSON.stringify(m));
      t.check(`${k}: about today's size (width ${m.w} vs ${w}, length ${m.l} vs ${l}; ± 10 %)`, Math.abs(m.w - w) / w < 0.1 && Math.abs(m.l - l) / l < 0.1, JSON.stringify(m));
      if (DRIVEN.includes(k)) t.check(`${k}: the kerb's copies keep today's model; she drives its full build (${m.mk})`, !m.kerbLook && /__full$/.test(m.mk), JSON.stringify(m));
      else t.check(`${k}: a traffic build (≤ 6.5k triangles)`, m.tris <= 6500, JSON.stringify(m));
    }
    t.check("the school bus keeps its STOP arm (its own node — roadevents swings it, town's depot leaves it out)", MB.roadevents_school_bus.arm, JSON.stringify(MB.roadevents_school_bus));
    t.check("the airport shuttle keeps its sign anchor", MB.airport_shuttle.anchor, JSON.stringify(MB.airport_shuttle));
    t.check("the bus doors: the city bus Door_F + Door_R, the school bus + the shuttle Door_F (separate, hinge-ready nodes)",
      MB.foot_bus.doorF && MB.foot_bus.doorR && MB.roadevents_school_bus.doorF && MB.airport_shuttle.doorF && MB.foot_bus.doorSep, JSON.stringify([MB.foot_bus, MB.roadevents_school_bus, MB.airport_shuttle]));
    const hinge = await g(`(async () => { const { models } = await import("./js/models.js"); const THREE = await import("three"); const d = models.foot_bus.getObjectByName("Door_F");
      const b = new THREE.Box3().setFromObject(d), p = new THREE.Vector3(); d.getWorldPosition(p);
      return { pz: +p.z.toFixed(2), z0: +b.min.z.toFixed(2), z1: +b.max.z.toFixed(2) }; })()`);
    t.check("…a bus door's pivot is on its hinge line (one end of the door, not its middle)", Math.min(Math.abs(hinge.pz - hinge.z0), Math.abs(hinge.pz - hinge.z1)) < 0.1, JSON.stringify(hinge));

    // BATCH (c): loaded, today's size, their own hooks (the community bars' light materials, Avigail at the wheel)
    const KC = ["uw_rager", "uw_gangcar", "community_shomrim", "community_chaverim", "community_hatzalah", "journey_icecream", "cameos_avigailCar"];
    const MC = await g(`(async () => { const { models, lookLoaded, ensureModels } = await import("./js/models.js"); const out = {};
      const THREE = await import("three");
      for (const k of ${JSON.stringify(KC)}) { try { await ensureModels([k]); } catch (e) { out[k] = { err: String(e) }; continue; }
        const m = models[k]; const b = new THREE.Box3(), s = new THREE.Vector3(); m.updateMatrixWorld(true);
        m.traverse(o => { if (o.isMesh && !/^(Wheel_|Driver)/.test(o.name) && !(o.parent && /^(Wheel_|Driver)/.test(o.parent.name))) b.expandByObject(o); }); b.getSize(s);
        const mats = new Set(); let tris = 0; m.traverse(o => { if (o.isMesh) { mats.add(o.material.name); tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
        const names = []; m.traverse(o => names.push(o.name));
        out[k] = { look: lookLoaded(k), w: +s.x.toFixed(2), l: +s.z.toFixed(2), tris: Math.round(tris), mats: [...mats].sort(),
          wheels: names.filter(n => /^Wheel_(FL|FR|RL|RR)$/.test(n)).length, driver: names.includes("Driver") }; }
      return out; })()`);
    const OLDC = { uw_rager: [2.46, 5.48], uw_gangcar: [2.06, 5.1], community_shomrim: [2.18, 5.7], community_chaverim: [2.06, 5.45],
      community_hatzalah: [2.26, 6.01], journey_icecream: [2.64, 6.2], cameos_avigailCar: [1.92, 4.54] };
    for (const k of KC) {
      const m = MC[k] || {}, [w, l] = OLDC[k];
      t.check(`${k}: the improved build loaded on MEDIUM, 4 wheels, a traffic build (≤ 6.5k triangles)`, m.look && m.wheels === 4 && m.tris <= 6500, JSON.stringify(m));
      t.check(`${k}: about today's size (width ${m.w} vs ${w}, length ${m.l} vs ${l}; ± 12 %)`, Math.abs(m.w - w) / w < 0.12 && Math.abs(m.l - l) / l < 0.12, JSON.stringify(m));
    }
    const has = (k, list) => list.every(n => (MC[k].mats || []).includes(n));
    t.check("the community cars keep the light materials their bars flash by (LightBlue / LightAmber / LightRed / LightWhite)",
      has("community_shomrim", ["LightBlue", "LightAmber", "Livery"]) && has("community_chaverim", ["LightAmber", "Livery", "LiveryB"]) && has("community_hatzalah", ["LightRed", "LightWhite", "Livery"]),
      JSON.stringify([MC.community_shomrim.mats, MC.community_chaverim.mats, MC.community_hatzalah.mats]));
    t.check("Avigail's car keeps Avigail at the wheel (the Driver node she steps out of)", MC.cameos_avigailCar.driver, JSON.stringify(MC.cameos_avigailCar));
    t.check("the underworld's cars keep the Paint they're repainted by", has("uw_rager", ["Paint", "NeonRager"]) && has("uw_gangcar", ["Paint", "NeonGang", "Gold"]));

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
