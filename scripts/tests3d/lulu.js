// 🎞️ The animated Lulu (features/lulu): by DEFAULT every Lulu on foot is the skinned one — walk / run / idle blend by
// speed; all three salon hairstyles have a skinned model; an outfit's coat + bag hang on her sockets and follow her bones;
// a gesture (act) moves her arm; a feature turning a limb socket (a cutscene's post()) moves the real bone; sit bends her
// knees; the budget on a weak phone keeps the rest as today's Lulu; and ?look=0 puts today's Lulu back everywhere.
module.exports = {
  name: "lulu",
  query: "&enable=atmos,foot",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { best: 1000, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    t.check("on by default", await g(`ctx.lulu && ctx.lulu.on && ctx.lulu.live`));
    t.check("ctx.carBuild.pick: HIGH → full for every copy", await g(`ctx.carBuild.pick(true) === "full" && ctx.carBuild.pick(false) === "full"`));
    t.check("…MEDIUM → full driven, lite copies · LOW → lite driven, base copies", await g(`(() => { const G = L3.gfx, t0 = G.tier; G.tier = "medium"; const m = [ctx.carBuild.pick(true), ctx.carBuild.pick(false)]; G.tier = "low"; const l = [ctx.carBuild.pick(true), ctx.carBuild.pick(false)]; G.tier = t0; return m.join() === "full,lite" && l.join() === "lite,base"; })()`));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "drives")) return;
    await t.frames(10);
    const car = await g(`(() => { const c = ctx.car, m = c.model; let body = false, tris = 0;
      m.traverse(o => { if (o.isMesh) { tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; if (o.material.name === "Body" && /LuluCar_body/.test(o.parent.name + o.name)) body = true; } });
      return { w: c.wheels.length, f: c.wheels.filter(w => w.front).length, sw: !!c.steeringWheel, tl: c.taillights.length, a: Object.keys(c.anchors).length, d: !!c.driver, ws: !!m.getObjectByName("ws"), body, tris }; })()`);
    t.check("her improved car by default, every hook there", car.tris > 20000 && car.w === 4 && car.f === 2 && car.sw && car.tl >= 1 && car.a === 9 && car.d && car.ws && car.body, JSON.stringify(car));
    t.check("ctx.carBuild.extraTris(): what the town tests allow for her car (HIGH: the full build's ~17.5k over today's)", (n => n > 15000 && n < 20000)(await g(`ctx.carBuild.extraTris()`)), String(await g(`ctx.carBuild.extraTris()`)));
    await g(`(ctx.car.setSkin("red"), true)`);
    t.check("…a repaint recolours it", await g(`(() => { let c = null; ctx.car.model.traverse(o => { if (o.isMesh && o.material.name === "Body") c = o.material.color.getHexString(); }); return c === "f44336"; })()`));
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.lulu`, "on foot", 30000)) return;
    await t.frames(40);
    t.check("on foot she's the skinned Lulu", await g(`!!ctx.foot.debug.F.lulu.look`));
    const NEW = await g(`!!ctx.foot.debug.F.lulu.isNew`);          // (?newlulu=1: one mesh that throws its own shadow, clothes in it instead of on her sockets)
    // her shadow: the merged shadow-only mesh is drawn in the shadow pass, never by the camera (a missing shadow was a bug)
    await g(`(() => { const s = ctx.foot.debug.F.lulu.shadow; window.__shad = { sh: 0, cam: 0 }; s.onBeforeShadow = () => __shad.sh++; s.onBeforeRender = () => __shad.cam++; return true; })()`);
    await t.frames(10);
    const sh = await g(`__shad`);
    t.check("she casts a shadow (one shadow-only draw), the camera never draws it", sh.sh > 0 && (NEW || sh.cam === 0), JSON.stringify(sh));
    await t.page.keyboard.down("KeyW"); await t.frames(45);
    t.check("walking → Walk", (await g(`ctx.foot.debug.F.lulu.w.walk`)) > 0.8);
    await t.page.keyboard.down("ShiftLeft"); await t.frames(45);
    t.check("running → Run", (await g(`ctx.foot.debug.F.lulu.w.run`)) > 0.8);
    await t.page.keyboard.up("ShiftLeft"); await t.page.keyboard.up("KeyW"); await t.frames(45);
    t.check("stopping → Idle", (await g(`ctx.foot.debug.F.lulu.w.idle`)) > 0.8);

    // ── spawned beside her: every hairstyle, an outfit, gestures, a cutscene's limb turn, sit ──
    const r = await t.L(`(async () => {
      const P = await import("./js/core/people.js"), M = await import("./js/models.js"), THREE = await import("three");
      const c = __lulu3d.ctx, F = c.foot.debug.F, out = {};
      await M.ensureModels(["luluRig", "luluRigBouncy", "luluRigAvigail"]);
      const at = (p, i) => { p.obj.position.set(F.pos.x + 2 + i, 0.05, F.pos.z + 2); c.scene.add(p.obj); p.update(1 / 30, { walk: 0 }); p.obj.updateMatrixWorld(true); };
      const box = p => new THREE.Box3().setFromObject(p.obj);
      const bonedeg = (b) => { const q = new THREE.Quaternion(); b.getWorldQuaternion(q); return q; };
      out.styles = ["luluPerson", "luluPerson_bouncy", "luluPerson_avigail"].map((k, i) => {
        const p = P.spawnPerson(k, { outfit: false }); at(p, i);
        const b = box(p); let vis = true, n = 0; p.obj.traverse(o => { if (o.isMesh && o.name !== "LookShadow") { n++; if (!o.visible) vis = false; } });
        const ok = !!p.look && b.max.y - b.min.y > 1.3 && b.max.y - b.min.y < 2.6 && isFinite(b.max.y) && vis && (p.isNew ? n === 1 : n >= 8);
        c.scene.remove(p.obj); return { k, look: !!p.look, h: +(b.max.y - b.min.y).toFixed(2), n, ok };
      });
      // a coat + a bag: their shapes hang on the sockets, which ride bones
      const d = P.spawnPerson("luluPerson", { outfit: { outer: "mw_camel", acc: "mw_itbag" } }); at(d, 4);
      const outfit = []; d.obj.traverse(o => { if (o.userData.outfit) { let a = o.parent, bone = false; while (a) { if (a.isBone) bone = true; a = a.parent; } outfit.push({ name: o.name, bone }); } });
      if (d.isNew) { for (let i = 0; i < 300 && !d.doll.look.parts.some(q => q[0] === "camel"); i++) await new Promise(r => setTimeout(r, 30)); for (const q of d.doll.look.parts) if (q[0] === "camel" || q[0].startsWith("bag")) outfit.push({ name: q[0], bone: true }); }
      out.outfit = outfit;
      // a gesture moves her right upper arm
      const ua = d.bones.UpperArmR, q0 = bonedeg(ua).clone();
      d.act("swing"); for (let i = 0; i < 6; i++) d.update(1 / 30, { walk: 0 });
      d.obj.updateMatrixWorld(true); out.gesture = 1 - Math.abs(q0.dot(bonedeg(ua)));
      for (let i = 0; i < 30; i++) d.update(1 / 30, { walk: 0 });
      // a cutscene's post(): limbs.Arm_R turned after update() → the real bone turns at handOff
      d.update(1 / 30, { walk: 0 }); d.obj.updateMatrixWorld(true);
      const q1 = bonedeg(ua).clone();
      d.limbs.Arm_R.rotateX(-1.6); d.handOff(); d.obj.updateMatrixWorld(true);
      out.post = 1 - Math.abs(q1.dot(bonedeg(ua)));
      out.socketBack = d.limbs.Arm_R.quaternion.equals(d.limbs.Arm_R.userData.base);
      // sit bends her knees
      for (let i = 0; i < 20; i++) d.update(1 / 30, { sit: true });
      out.knee = 1 - Math.abs(d.bones.ShinL.quaternion.dot(d.bones.ShinL.userData.rest));
      c.scene.remove(d.obj);
      // the budget on a weak phone: her + 2 others skinned, the rest today's Lulu
      const tier0 = __lulu3d.gfx.tier; __lulu3d.gfx.tier = "low";
      const many = []; for (let i = 0; i < 9; i++) { const p = P.spawnPerson("luluPerson", { outfit: false }); c.scene.add(p.obj); many.push(p); }
      out.lowSkinned = many.filter(p => p.look).length;
      for (const p of many) c.scene.remove(p.obj);
      __lulu3d.gfx.tier = tier0;
      return out;
    })()`);
    for (const s of r.styles) t.check(`${s.k}: skinned, whole, the right size`, s.ok, JSON.stringify(s));
    t.check("a coat + a bag hang on her sockets (on bones)", r.outfit.length >= 1 && r.outfit.every(o => o.bone), JSON.stringify(r.outfit));
    t.check("a gesture (swing) moves her arm", r.gesture > 0.05, String(r.gesture));
    t.check("a cutscene's limb turn moves the real bone", r.post > 0.1 && r.socketBack, JSON.stringify({ post: r.post, back: r.socketBack }));
    t.check("sit bends her knees", r.knee > 0.1, String(r.knee));
    t.check("LOW: her + the 6 other players the game draws are animated, the rest today's Lulu", r.lowSkinned >= 1 && r.lowSkinned <= 6, String(r.lowSkinned));
    // ── the far tier (MEDIUM): a copy of her car past ~40 m swaps its shapes for lulu_car_far's, its paint and parts stay ──
    const far = await t.L(`(async () => {
      const M = await import("./js/models.js"), C = await import("./js/features/lulu/car.js"), THREE = await import("three"), c = __lulu3d.ctx;
      await M.ensureModels(["luluCarLite", "luluCarFar"]);
      const G = __lulu3d.gfx, t0 = G.tier; G.tier = "medium";
      const o = M.cloneWithColors(M.models.lulu, { Body: "#00ff00" });
      const tris = () => { let n = 0; o.traverse(m => { if (m.isMesh) n += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return n; };
      const green = () => { let ok = false; o.traverse(m => { if (m.isMesh && m.material.name === "Body") ok = m.material.color.getHexString() === "00ff00"; }); return ok; };
      const wheels = () => { let n = 0; o.traverse(m => { if (/^Wheel_(FL|FR|RL|RR)$/.test(m.name.replace(/\d{3}$/, ""))) n++; }); return n; };
      const cam = c.camera, dir = new THREE.Vector3(); cam.getWorldDirection(dir);
      const at = d => { o.position.copy(cam.position).addScaledVector(dir, d); o.position.y = 0; };
      const wait = () => new Promise(r => { const f0 = __lulu3d.frames; const k = () => __lulu3d.frames - f0 >= 25 ? r() : setTimeout(k, 30); k(); });
      at(10); c.scene.add(o); await wait(); const near = tris();
      at(80); await wait(); const farT = tris(), farGreen = green(), farWheels = wheels(), tracked = C.FARTIER.copies.has(o);
      at(10); await wait(); const back = tris();
      c.scene.remove(o); G.tier = t0;
      const light = (await import("/3d/js/features/lulu/index.js")).NEW.on ? 1700 : 0;          // (the new Lulu in its seat is that much lighter than the little old one: 12,484 in all, 8,358 far)
      return { near, far: farT, back, farGreen, farWheels, tracked, copyOfLite: near > 13000 - light && near < 16000 - light, light };
    })()`);
    t.check("MEDIUM: a far copy of her car swaps to the far build (fewer triangles), keeps its paint + wheels, and swaps back near", far.tracked && far.copyOfLite && far.far < far.near - 2500 && far.far > 9500 - far.light && far.back === far.near && far.farGreen && far.farWheels === 4, JSON.stringify(far));
    // ── ctx.anim (core/anim.js on core/tween.js): a hinge really turns over time and ends where it should ──
    await t.L(`import("three").then(THREE => { const c = __lulu3d.ctx, d = new THREE.Object3D(); d.position.copy(c.foot.debug.F.pos); c.scene.add(d); window.__door = d; c.anim.hinge(d, "y", -1.5, { dur: 0.5 }); })`);
    await t.frames(6);
    const mid = await t.L(`__door.rotation.y`);
    await t.frames(20);
    const end = await t.L(`__door.rotation.y`);
    t.check("ctx.anim.hinge animates (mid-way, then at -1.5)", mid < -0.05 && mid > -1.45 && Math.abs(end + 1.5) < 1e-3, JSON.stringify({ mid, end }));
    await t.L(`(__lulu3d.ctx.anim.hinge(__door, "y", 0, { dur: 0.3 }), true)`); await t.frames(15);
    t.check("…and back to its rest", Math.abs(await t.L(`__door.rotation.y`)) < 1e-3);
    await t.shot("lulu-default");

    // ── the kill switch ──
    if (!await t.boot("&enable=atmos,foot&look=0")) return;
    t.check("?look=0 → off", await g(`ctx.lulu.on === false`));
    t.check("…no skinned model loaded", await t.L(`import("./js/models.js").then(m => !m.models.luluRig)`));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "drives")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.lulu`, "on foot", 30000)) return;
    t.check("…today's Lulu on foot", await g(`!ctx.foot.debug.F.lulu.look`));
    t.check("…and today's car (lulu_car: < 20k triangles in the scene)", await g(`(() => { let n = 0; ctx.car.model.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return n < 20000 && ctx.carBuild.pick(true) === "base" && ctx.carBuild.extraTris() === 0; })()`));
  },
};
