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
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "drives")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.lulu`, "on foot", 30000)) return;
    await t.frames(40);
    t.check("on foot she's the skinned Lulu", await g(`!!ctx.foot.debug.F.lulu.look`));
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
        const ok = !!p.look && b.max.y - b.min.y > 1.3 && b.max.y - b.min.y < 2.6 && isFinite(b.max.y) && vis && n >= 8;
        c.scene.remove(p.obj); return { k, look: !!p.look, h: +(b.max.y - b.min.y).toFixed(2), n, ok };
      });
      // a coat + a bag: their shapes hang on the sockets, which ride bones
      const d = P.spawnPerson("luluPerson", { outfit: { outer: "mw_camel", acc: "mw_itbag" } }); at(d, 4);
      const outfit = []; d.obj.traverse(o => { if (o.userData.outfit) { let a = o.parent, bone = false; while (a) { if (a.isBone) bone = true; a = a.parent; } outfit.push({ name: o.name, bone }); } });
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
      const many = []; for (let i = 0; i < 6; i++) { const p = P.spawnPerson("luluPerson", { outfit: false }); c.scene.add(p.obj); many.push(p); }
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
    t.check("LOW: the budget keeps the rest as today's Lulu (2 others + her)", r.lowSkinned <= 2, String(r.lowSkinned));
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
  },
};
