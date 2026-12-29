// 🧱 WHAT IS PUT UP FOR A WHILE IS SOLID WHILE IT STANDS (features/town/props.js › out, solidProps): the crime job's cart, the people on the beach towels, her chairs on the sand, the board
// a LOST GOAT poster is on. She walks into each of them from two sides and comes to a stop before it; the towel itself is walked on; one that appears where she stands doesn't take her.
// SOLID_PART=town | beach runs one half (`solidbeach` is the beach by itself).
function make(part) {
  const beach = part === "beach";
  return {
    name: beach ? "solidbeach" : "solidthings", query: beach ? "&enable=town,foot,abroad,telaviv,ilbeach,atmos,unstuck&abroad=il&town=telaviv" : "&enable=world,town,foot,homes,interiors,crime,pets,farm,animals,unstuck",
    save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) {
      const g = t.game, J = JSON.stringify; await g(`L3.startRun({ mode: "cruise", quick: true })`);
      // (walks from `from` m before (x, z) straight at it for 3 s of game time: how near did she get, is she past it?)
      const walk = async (x, z, a, from = 1.6) => { await g(`(() => { const F = ctx.foot.debug.F; window.__w = { x: ${x}, z: ${z}, a: ${a}, near: 9 }; F.phase = "walk"; F.pos.set(${x} - Math.sin(${a}) * ${from}, 0, ${z} - Math.cos(${a}) * ${from}); F.vel.set(0, 0, 0); return true; })()`); await t.frames(3);
        for (let i = 0; i < 30; i++) { await g(`(() => { const F = ctx.foot.debug.F, w = window.__w; F.pos.x += Math.sin(w.a) * 0.12; F.pos.z += Math.cos(w.a) * 0.12; return true; })()`); await t.frames(1); await g(`(() => { const F = ctx.foot.debug.F, w = window.__w; w.near = Math.min(w.near, Math.hypot(F.pos.x - w.x, F.pos.z - w.z)); return true; })()`); } return g(`window.__w.near`); };
      if (!beach) {
        await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run"); await t.frames(10); await g(`(ctx.town.load("lakewood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood", 90000)) return;
        await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), L3.setState("playing"), ctx.town.enter({ town: "lakewood", speed: 0 }), ctx.foot.start("parked", { noIntro: true }), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); if (!await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000)) return; await t.frames(40);
        const c = await g(`(() => { const o = ctx.scene.getObjectByName("crimeCart"); return o ? { x: o.position.x, z: o.position.z, h: o.rotation.y } : null; })()`); if (!t.check("the shop's cart stands there", !!c)) return;
        for (const a of [c.h, c.h + Math.PI / 2]) { const near = await walk(c.x, c.z, a); t.check("🛒 she walks into the cart and stops before it", near > 0.5, String(near)); }
        // it comes home right onto her: she isn't held, and it is solid again when she has stepped aside
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${c.x} + 6, 0, ${c.z}); const o = ctx.scene.getObjectByName("crimeCart"); o.position.x += 9; return true; })()`); await t.frames(4); await g(`(() => { const F = ctx.foot.debug.F, o = ctx.scene.getObjectByName("crimeCart"); F.pos.set(${c.x} + 0.1, 0, ${c.z}); o.position.x = ${c.x}; return true; })()`); await t.frames(20);
        const held = await g(`Math.hypot(ctx.foot.debug.F.pos.x - ${c.x} - 0.1, ctx.foot.debug.F.pos.z - ${c.z})`); t.check("🛒 put down where she stands: it doesn't push or hold her", held < 0.3, String(held)); await g(`(ctx.foot.debug.F.pos.set(${c.x} + 4, 0, ${c.z}), true)`); await t.frames(8); t.check("🛒 …and solid again once she's aside", await walk(c.x, c.z, c.h) > 0.5);
        const ps = await t.L(`import("./js/features/animals/paper.js").then(m => m.posters().map(p => ({ x: p.x, z: p.z, nx: p.nx, nz: p.nz })))`); const bad = []; for (const p of ps) { const near = await walk(p.x, p.z, Math.atan2(-p.nx, -p.nz), 1.4); const past = await g(`(ctx.foot.debug.F.pos.x - ${p.x}) * ${p.nx} + (ctx.foot.debug.F.pos.z - ${p.z}) * ${p.nz}`); if (past < 0.1) bad.push([Math.round(p.x), Math.round(p.z), +past.toFixed(2), +near.toFixed(2)]); }
        t.check(`🐐 ${ps.length} LOST GOAT posters: she stops before the board they're on`, ps.length > 5 && !bad.length, J(bad)); return;
      }
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "in Tel Aviv", 60000)) return; await g(`(ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.freeze(true), true)`); await t.frames(20);
      const w = (x, z) => t.L(`import("./js/features/town/plan.js").then(m => { const q = m.toWorld(${x}, ${z}, {}); return [q.x, q.z]; })`), i = 10, tx = -230 + i * 10.2 + ((i * 53) % 7), tz = 113 + ((i * 29) % 5), [px, pz] = await w(tx, tz);
      for (const a of [0, Math.PI / 2]) { const near = await walk(px, pz, a, 2.2); t.check("🏖️ whoever lies on the towel is walked round", near > 0.3, String(near)); }
      const edge = await walk(...await w(tx + 0.85, tz - 1.2), 0, 1.2); t.check("🏖️ …the towel's edge is walked on", edge < 0.25, String(edge));
      await g(`(ctx.atmos.debug.time("night"), true)`); await t.frames(60); t.check("🌙 the day's people have gone home: nothing invisible stands there", await walk(px, pz, Math.PI / 2, 2.2) < 0.25);
      await g(`(ctx.atmos.debug.time("noon"), true)`); await t.frames(30); const sx = 21 + 3 * 2.55, sz = 105.5, [cx, cz] = await w(sx, sz); await g(`(ctx.foot.debug.F.pos.set(${cx}, 0, ${cz} - 5), true)`); await t.frames(20);          // (her chairs are packed up when she walks away from them)
      await t.L(`import("./js/features/ilbeach/state.js").then(m => { window.__V = m.V; m.V.slots[3] = { towel: 0, who: null }; m.V.dirty = true; return true; })`); await t.frames(10);
      t.check("🪑 her chair on the sand is solid", await walk(cx, cz, 0) > 0.4); await t.L(`(window.__V.slots[3] = null, window.__V.dirty = true, true)`); await t.frames(10); t.check("🪑 …taken away: gone for her feet too", await walk(cx, cz, 0) < 0.25);
    },
  };
}
module.exports = make("town"); module.exports.make = make;
