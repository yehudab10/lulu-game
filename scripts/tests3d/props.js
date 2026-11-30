// 🎞️ Props that move (features/props + ctx.anim, ci/animate — 3d/docs/qa/animate-audit.md › "Still static after
// ci/roomuse + ci/useit"): things that used to pop or stand still get a short motion.
//   • toll arms: an OPEN lane's arm is down until she drives up, then lifts (mid-way after a few frames, all the way
//     after 0.5 s); a CLOSED lane's stays down (it's smashed, as ever); a toll far ahead keeps its arms down
module.exports = {
  name: "props",
  query: "&enable=roadevents,atmos,streets,useit,foot",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { best: 1000, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "drives")) return;
    await t.frames(20);
    await g(`(ctx.car.vx = ctx.car.vz = ctx.car.vF = 0, true)`);
    // a toll well ahead: every arm down
    const s0 = await g(`ctx.car.s`);
    await g(`ctx.roadevents.spawn("toll", { s: ${s0 + 260}, open: [0, 1] }).then(T => (window.__far = T, true))`);
    await t.until(`!!window.__far`, "a far toll", 10000);
    await t.frames(10);
    const far = await g(`__far.booths.map(b => +b.arm.rotation.z.toFixed(2))`);
    t.check("a toll far ahead: every arm down", far.every(z => Math.abs(z) < 0.01), JSON.stringify(far));
    // a toll right ahead: the open lanes' arms lift (animated), the closed one stays down
    await g(`ctx.roadevents.spawn("toll", { s: ${s0 + 40}, open: [0, 1] }).then(T => (window.__near = T, true))`);
    await t.until(`!!window.__near`, "a near toll", 10000);
    await t.frames(4);
    const mid = await g(`__near.booths.map(b => +b.arm.rotation.z.toFixed(2))`);
    await t.frames(30);
    const end = await g(`__near.booths.map(b => +b.arm.rotation.z.toFixed(2))`);
    t.check("driving up: an open lane's arm is on its way up (animated, not popped)", mid[0] < -0.05 && mid[0] > -1.3, JSON.stringify({ mid, end }));
    t.check("…then all the way up; the closed lane's arm stays down", Math.abs(end[0] + 1.35) < 0.02 && Math.abs(end[1] + 1.35) < 0.02 && Math.abs(end[2]) < 0.01, JSON.stringify({ mid, end }));
    // ctx.anim.pulseAt: one instance of an InstancedMesh pops (a meter head) + its colour eases across
    await t.L(`import("three").then(T => { const c = __lulu3d.ctx, im = new T.InstancedMesh(new T.BoxGeometry(0.3, 0.3, 0.3), new T.MeshStandardMaterial(), 3), m = new T.Matrix4();
      const p = c.camera.position.clone().add(new T.Vector3(0, 0, -4).applyQuaternion(c.camera.quaternion));
      for (let j = 0; j < 3; j++) { im.setMatrixAt(j, m.makeTranslation(p.x + j, p.y, p.z)); im.setColorAt(j, new T.Color("#7D8790")); }
      c.scene.add(im); window.__im = im; c.anim.pulseAt(im, 1, { amount: 0.3, dur: 0.4, from: "#7D8790", to: "#43A047" }); return true; })`);
    await t.frames(5);
    const sc = () => t.L(`import("three").then(T => { const m = new T.Matrix4(), s = new T.Vector3(), c = new T.Color(); __im.getMatrixAt(1, m); s.setFromMatrixScale(m); __im.getColorAt(1, c); return [+s.x.toFixed(3), c.getHexString()]; })`);
    const pm = await sc();
    await t.frames(20);
    const pe = await sc();
    t.check("ctx.anim.pulseAt: the instance pops (mid-way bigger) and settles at its own size, its colour now the new one", pm[0] > 1.05 && Math.abs(pe[0] - 1) < 1e-3 && pe[1] === "43a047", JSON.stringify({ pm, pe }));
    // a standing street prop's wobble (useit's ✋: the mailbox, the newsbox, the bin, the payphone): it moves, then exactly back
    await t.L(`import("./js/features/streets/props.js").then(m => (window.__SP = m, true))`);
    await g(`(() => { const c = ctx.car, q = { x: c.pos.x + Math.sin(c.h) * 8 + Math.cos(c.h) * 4, z: c.pos.z + Math.cos(c.h) * 8 - Math.sin(c.h) * 4 }; ctx.streets.debug.addLooseProp("mailbox", q.x, q.z, c.h); return true; })()`);
    await t.until(`window.__SP && __SP.PROPS.all.some(p => p.state === "idle" && p.slot >= 0)`, "a standing street prop", 30000);
    const jg = await t.L(`import("./js/features/streets/props.js").then(async m => {
      const c = __lulu3d.ctx, pr = m.PROPS.all.find(p => p.state === "idle" && p.slot >= 0);
      if (!pr) return { none: true };
      const rz0 = pr.rz, sc0 = pr.sc, ok = c.streets.jiggle(pr.key);
      await new Promise(r => { const f0 = __lulu3d.frames; const k = () => __lulu3d.frames - f0 >= 4 ? r() : setTimeout(k, 20); k(); });
      const mid = { rz: pr.rz, sc: pr.sc };
      await new Promise(r => { const f0 = __lulu3d.frames; const k = () => __lulu3d.frames - f0 >= 30 ? r() : setTimeout(k, 20); k(); });
      return { ok, kind: pr.kind, moved: Math.abs(mid.rz - rz0) > 1e-4 || Math.abs(mid.sc - sc0) > 1e-4, back: Math.abs(pr.rz - rz0) < 1e-9 && Math.abs(pr.sc - sc0) < 1e-9 };
    })`);
    t.check("a standing street prop wobbles when used (ctx.streets.jiggle) and ends exactly where it stood", !jg.none && jg.ok && jg.moved && jg.back, JSON.stringify(jg));
    // the springs take her weight as she hops in: the car dips (ctx.car.settle) and comes back
    await t.L(`import("./js/core/ctx.js").then(m => { window.__settle = 0; m.hook("prerender", () => { window.__settle = Math.min(window.__settle, __lulu3d.ctx.car.settle || 0); }); return true; })`);
    await g(`ctx.foot.start("droveOff")`);
    if (await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.lulu`, "on foot", 30000)) {
      await t.frames(30);
      await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub; F.pos.x = c.x + Math.cos(c.h) * 1.6; F.pos.z = c.z - Math.sin(c.h) * 1.6; F.lulu.obj.position.set(F.pos.x, 0, F.pos.z); window.__settle = 0; return true; })()`);
      await t.frames(4);
      await t.page.keyboard.press("KeyE");
      await t.until(`__lulu3d.state === "playing"`, "back in the car", 10000);
      await t.frames(20);
      const st = await g(`({ min: window.__settle, now: ctx.car.settle })`);
      t.check("hopping in: the car dips under her (springs) and settles back", st.min < -0.03 && Math.abs(st.now) < 1e-6, JSON.stringify(st));
    }
    // a car with a real door (ci/carlook's full builds): its driver's door shuts behind her as she gets in
    await t.L(`import("./js/models.js").then(m => m.ensureModels(["sedan__full", "sedan"]).then(() => true))`).catch(() => false);
    await g(`ctx.foot.start("droveOff")`);
    if (await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.lulu`, "on foot (door)", 30000)) {
      await t.frames(20);
      await g(`(() => { const F = ctx.foot.debug.F, h = F.lulu.obj.rotation.y; ctx.foot.hopInto({ vtype: "car", key: "sedan", colors: null, x: F.pos.x + Math.sin(h) * 2, z: F.pos.z + Math.cos(h) * 2, h, how: "car" }); return true; })()`);
      await t.until(`__lulu3d.state === "playing"`, "in the sedan", 10000);
      const dr = async () => g(`(() => { let d = null; ctx.car.tilt.traverse(o => { if (o.name === "Door_FL") d = o; }); return d ? +d.rotation.y.toFixed(2) : null; })()`);
      const d0 = await dr(); await t.frames(30); const d1 = await dr();
      t.check("getting into a car with a door: the driver's door is swinging shut, then shut", d0 !== null && d0 < -0.05 && Math.abs(d1) < 0.01, JSON.stringify({ d0, d1 }));
    }
    t.check("ctx.anim.door exists (the wall-door overlay — off in features/props until the town kit keeps real doors)", await g(`typeof ctx.anim.door === "function" && ctx.props && ctx.props.doorSwing === false`));
  },
};
