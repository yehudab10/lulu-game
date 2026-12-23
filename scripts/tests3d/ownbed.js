// 🛏️ HER OWN BED (ci/polish-connect part 7): in a house of her own she lies ON what is there, the mattress on the floor of the first night or a
// race car (she and her blanket floated 40 cm over the mattress), the blanket down on it, her face in the picture, nobody talking over it.
module.exports = {
  name: "ownbed", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,foot,town,interiors,realestate,decor,houseitems,cars,garage,phone,homes,perks,law&randomCalls=0",
  save2d: { totalCoins: 90000 }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = `window.__interiors.room`;
    await g(`(L3.startRun({ mode: "cruise", quick: true }), ctx.town.load("lakewood"), true)`);
    if (!await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) return;
    await g(`(ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.realestate.listings().length > 0`, "houses for sale", 60000)) return;
    const id = await g(`(() => { for (const r of ctx.realestate.listings()) if (ctx.realestate.debug.buyNow(r.id)) return r.id; return null; })()`); if (!t.check("she buys a house", !!id)) return;
    await g(`(ctx.foot.start("droveOff"), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 30000);
    for (const [bed, lo, hi] of [["", 0.2, 0.34], ["racecar", 0.62, 0.76], ["canopy", 0.55, 0.7]]) {
      const name = bed || "the mattress on the floor";
      if (bed) await g(`(() => { const S = ctx.realestate.debug.S; ctx.decor.buy("bed", "${bed}"); (S.decor[${JSON.stringify(id)}] = S.decor[${JSON.stringify(id)}] || {}).bed = "${bed}"; return true; })()`);
      await g(`ctx.realestate.goIn(${JSON.stringify(id)}, "owner")`);
      if (!await t.until(`__lulu3d.state === "interior" && ${R} && ${R}.ready`, "in her house", 60000)) return;
      await t.frames(10); await g(`(() => { const r = ${R}, h = r.hots.find(q => q.id === "perks:bed"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return true; })()`);
      if (!await t.until(`${R}.lulu.obj.rotation.x < -1.4`, `${name}: she lies down`, 9000)) return;
      await t.frames(20);
      const face = () => g(`(() => { const r = ${R}, c = r.set.camera, o = r.lulu.obj.position; c.updateMatrixWorld(); const v = c.position.clone().set(o.x, o.y + 0.15, o.z - 1.5).project(c); return { x: +v.x.toFixed(2), y: +v.y.toFixed(2) }; })()`);
      const s = await g(`(() => { const r = ${R}; let q = null; r.set.scene.traverse(o => { if (o.name === "PerksBlanket") q = o; }); return { y: +r.lulu.obj.position.y.toFixed(3), quilt: q && +q.position.y.toFixed(3) }; })()`);
      t.check(`${name}: she lies on it, not over it`, s.y > lo && s.y < hi, JSON.stringify(s)); t.check(`${name}: …under her blanket, down on the bed`, s.quilt != null && Math.abs(s.quilt - s.y) < 0.02, JSON.stringify(s));
      const a = await face(); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3); const b = await face(); await t.page.setViewportSize({ width: 390, height: 844 });
      t.check(`${name}: her face is in the picture, upright and sideways`, [a, b].every(p => Math.abs(p.x) < 0.7 && Math.abs(p.y) < 0.8), JSON.stringify([a, b]));
      await t.until(`${R}.lulu.obj.rotation.x === 0 && !${R}.busy`, "up again", 12000);
      await g(`(${R}.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "outside", 30000); await t.frames(6);
    }
  },
};
