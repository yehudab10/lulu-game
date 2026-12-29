// 🪧 THE FOR SALE SIGN AND THE DOOR BESIDE IT (features/realestate signSpot · features/homes doorSpot): the family's door reaches over the sign 2.4 m from its step, so at every
// house the ✋ said KNOCK where she stood before the sign and the realtor never came. Every home of both towns is put up for sale here, one after the other:
// round the sign = the sign, on the step = the door.
module.exports = {
  name: "signdoor", query: "&enable=town,foot,homes,realestate", save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run")) return; await t.frames(10);
    for (const town of ["lakewood", "midwood"]) {
      await g(`(ctx.town.load("${town}"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("${town}")`, "the town's models", 90000)) return;
      await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), L3.setState("playing"), ctx.town.enter({ town: "${town}", speed: 0 }), true)`); if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.realestate.homes().length > 20`, "in town", 30000)) return;
      await g(`(ctx.foot.active || ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 9000); await t.frames(30);
      const r = await g(`(() => { const F = ctx.foot.debug.F, W = ctx.realestate.debug.W, was = W.listed, key = F.pos.clone(), sign = [], door = []; let n = 0; const who = (x, z) => { F.pos.set(x, 0.05, z); const b = ctx.foot.debug.interactables(); return b ? b.label : ""; };
        for (const r of ctx.realestate.homes()) { if (r.family || ctx.realestate.ownerOf(r.id)) continue; n++; W.listed = [r];
          for (const [u, v] of [[0, 1], [0, 0.6], [0.7, 0.7], [-0.7, 0.7], [0, 1.5]]) { const l = who(r.sign.x + r.nx * v + r.ux * u, r.sign.z + r.nz * v + r.uz * u); if (!/FOR SALE/.test(l)) sign.push([r.address, u, v, l]); }
          const l = who(r.ap.x, r.ap.z); if (/FOR SALE/.test(l)) door.push([r.address, l]); }
        W.listed = was; F.pos.copy(key); return { n, k: sign.length, sign: sign.slice(0, 6), door: door.slice(0, 6) }; })()`);
      t.check(`${town}: before the sign of every home the ✋ is the sign's`, r.n > 100 && !r.k, JSON.stringify(r)); t.check(`${town}: …and on the step it's the door's`, !r.door.length, JSON.stringify(r.door));
    }
  },
};
