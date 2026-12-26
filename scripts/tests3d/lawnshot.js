// 🪧 THE PICTURE AT A FOR SALE SIGN (ci/bugs-touch): one fixed camera for every house: at 141 Forest Ave a fir filled the screen, at half the houses the
// realtor stood right before Lulu, and on a phone held upright Lulu was outside the picture at most of them. Every house for sale is looked at here.
module.exports = {
  name: "lawnshot", viewport: { width: 390, height: 844 }, query: "&enable=town,foot,homes,realestate", save2d: { totalCoins: 90000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run")) return; await t.frames(10);
    await g(`(ctx.town.load("lakewood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "the town's models", 90000)) return;
    await g(`(ctx.town.active && ctx.town.leave("reset"), ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), ctx.town.enter({ town: "lakewood", speed: 0 }), true)`); if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.realestate.homes().length > 20`, "in town", 30000)) return;
    await g(`(ctx.foot.active || ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 9000); await t.frames(20);
    const L = await g(`ctx.realestate.listings().map(r => ({ a: r.address, x: r.sign.x + r.nx, z: r.sign.z + r.nz, nx: r.nx, nz: r.nz }))`); t.check("houses for sale", L.length >= 4, String(L.length));
    const bad = [], seen = [];
    for (let i = 0; i < L.length; i++) { const r = L[i]; const wide = i % 3 === 2; await t.page.setViewportSize(wide ? { width: 844, height: 390 } : { width: 390, height: 844 });
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${r.x}, 0.05, ${r.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(${-r.nx}, ${-r.nz}); ctx.cam.snap(); return true; })()`); await t.frames(10); await t.tap(0);
      if (!await t.until(`__lulu3d.ctx.dialogOpen`, `${r.a}: the realtor talks`, 12000)) return; await t.frames(110);
      // (where the two heads and pairs of shoes stand in the picture, and how much of the way from the lens to her is a tree — cut or not)
      const q = await g(`(() => { const T = ctx.foot.obj.position.constructor, c = ctx.camera, h = ctx.foot.obj.position; let o = null, bd = 9; ctx.scene.children.forEach(k => { if (k === ctx.foot.obj || !k.visible || !k.position) return; let skin = false; k.traverse(n => { if (/^Npc/.test(n.name || "")) skin = true; }); const d = Math.hypot(k.position.x - h.x, k.position.z - h.z); if (skin && d < bd) { bd = d; o = k; } }); if (!o) return null; const P = (v, y) => { const p = new T(v.x, y, v.z).project(c); return [+p.x.toFixed(2), +p.y.toFixed(2)]; }; return { her: P(h, 1.4), feet: P(h, 0.1), him: P(o.position, 1.4), d: +bd.toFixed(1), asp: +c.aspect.toFixed(2) }; })()`);
      const ok = !!q && [q.her, q.feet, q.him].every(([x, y]) => Math.abs(x) < 0.93 && Math.abs(y) < 0.95) && Math.abs(q.her[0] - q.him[0]) * Math.max(1, q.asp) > 0.28; seen.push(1); if (!ok) bad.push([r.a, q]);
      for (let k = 0; k < 14 && await g(`ctx.dialogOpen || ctx.realestate.debug && !ctx.foot.phase`); k++) { await t.L(`(() => { const o = [...document.querySelectorAll("#dialog.open .opt")]; const n = o.find(b => /Not today/.test(b.textContent)); if (n) n.click(); else document.querySelector("#dialog").click(); return true; })()`); await t.frames(8); } await t.frames(20); }
    t.check(`both of them whole in the picture, side by side, at every one of ${L.length} houses`, seen.length === L.length && !bad.length, JSON.stringify(bad));
  },
};
