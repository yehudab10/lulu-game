// 3D smoke: features/pets/store — 🐾 KVETCH & FETCH, THE PET STORE (ci/petstore)  (WIP: the front)
const Q = "&enable=town,world,foot,storefronts,interiors,phone,pins,law,cars,shops,garage,journey,atmos,pets&pets=1";
module.exports = {
  name: "petstore",
  viewport: { width: 1280, height: 720 },
  query: Q,
  fast: false,
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = c => t.game(c);
    const TAG = process.env.PETSTORE_TAG || "";
    const pic = async label => { await t.shot(label); if (TAG) await t.page.screenshot({ path: `3d/docs/qa/petstore-${label}.png` }); };
    const D = `ctx.petstore.debug`;
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const hour = async h => { await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(${h})), ctx.atmos.debug.freeze(true), true)`); await t.frames(12); };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await setDate("2026-11-24T12:00");
    for (const town of (process.env.PETSTORE_TOWNS || "midwood,lakewood").split(",")) {
      if (!await g(`ctx.town.active && ctx.town.id === "${town}"`)) {
        if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
        await g(`(ctx.town.load("${town}"), true)`);
        if (!await t.until(`__lulu3d.ctx.town.loaded("${town}")`, town + " loads", 90000)) return;
        await g(`ctx.town.enter({ town: "${town}", speed: 0 })`);
      }
      await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${town}" && __lulu3d.ctx.storefronts.fronts().length > 0`, "into " + town, 30000);
      if (await g(`__lulu3d.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); }
      await g(`(ctx.law.hold(9999), ctx.traffic && ctx.traffic.config && (ctx.traffic.config.enabled = false), true)`);
      if (process.env.PETSTORE_DEBUG) console.log(await g(`JSON.stringify({ town: ctx.town.id, on: ctx.petstore.on, live: ctx.petstore.live, soon: ctx.storefronts.debug.F.list.filter(f => f.st && (f.st.state === "soon" || f.st.reserved)).map(f => [f.i, f.list, Math.round(f.x), Math.round(f.z), Math.round(f.dlx), Math.round(f.dlz), f.st.state, f.st.reserved]) })`));
      await t.until(`!!__lulu3d.ctx.petstore.debug.FS.f`, "the front is claimed in " + town, 8000);
      const front = await g(`(() => { const f = ${D}.frontHere(); return f ? { id: f.id, name: f.name, key: f.key, state: ctx.storefronts.stateOf(f.id), door: f.door, facade: f.facade, nx: f.nx, nz: f.nz, ux: f.ux, uz: f.uz } : null; })()`);
      console.log("FRONT", JSON.stringify(front), await g(`${D}.FS.tris`));
      t.check(town + ": the papered front is the pet store's", !!front && front.state === "claimed", JSON.stringify(front));
      if (!front) continue;
      for (const [h, lab] of [[12, "day"], [22, "night"]]) {
        await hour(h);
        for (const [dist, side, tag] of [[8, 0, "street"], [3.2, -2.5, "pups"], [3.2, 2.5, "tank"]]) {
          await g(`(() => { const F = ctx.foot.debug.F, f = ${JSON.stringify(front)}; F.pos.set(f.facade.x + f.nx * ${dist} - f.ux * ${side}, 0.05, f.facade.z + f.nz * ${dist} - f.uz * ${side}); F.phase = "walk"; if (ctx.foot.face) ctx.foot.face(Math.atan2(-f.nx, -f.nz)); if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = Math.atan2(-f.nx, -f.nz); } return true; })()`);
          await t.frames(40);
          await pic(`${town}-${tag}-${lab}`);
        }
      }
    }
  },
};
