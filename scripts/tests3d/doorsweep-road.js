// 🚪 ci/doors — THE DOOR SWEEP: the places off the highway (the airport's terminal + its hotel + the casino, the farm,
// the campus, a rest area): she stops there, gets out, and every door the engine's ✋ registry has within reach is
// gone through — in, out by the room's own exit → on foot at that door, never put somewhere else on the road
// (runner: scripts/lib/doorsweep.js). Doors that say no are listed, not failed.
const S = require("../lib/doorsweep.js");
module.exports = {
  name: "doorsweep-road",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=" + S.ENABLE + "&randomCalls=0",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000)) return;
    await g(S.CALM);
    if (await g(`ctx.town.active`)) { if (await g(`ctx.foot.active`)) await g(`(ctx.foot.end("test"), true)`); await g(`(L3.setState("playing"), ctx.town.leave("reset"), true)`); await t.frames(20); }
    await t.frames(30);
    let E = null; for (let i = 0; i < 20 && E == null; i++) { E = await g(`ctx.airport && ctx.airport.planned ? ctx.airport.planned.s : null`); if (E == null) await t.frames(15); }
    if (E == null) console.log("  · NOT REACHED: the airport (ctx.airport.planned is null in this run)");
    const rests = await g(`ctx.exits ? ctx.exits.rests.map(r => r.s) : []`);
    const places = [];
    if (E != null) places.push({ name: "the airport", where: `(() => { const p = ctx.airport.debug.world(-126, 110); const n = ctx.world.highway.nearest(p.x, p.z, ${E}, {}); return { x: p.x, z: p.z, s: n.s, d: n.d }; })()` });
    places.push({ name: "the campus", s: 16000 + 2745 - 60, d: 5.25 });
    // (the farm + the rest areas have no walk-in door — their rooms open from a ✋ menu / pulling in: the farm's sweep is its own test)
    const all = { done: 0, wrong: 0, unreached: 0 };
    for (const P of places) {
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
      if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
      const at = P.where ? await g(P.where) : await g(`(() => { const p = ctx.world.road.point(${P.s}, ${P.d}, {}); return { x: p.x, z: p.z, s: ${P.s}, d: ${P.d} }; })()`);
      await g(`(() => { const h = ctx.world.highway.point(${at.s}, 0, {}).h; ctx.car.place(${at.x}, ${at.z}, h); ctx.car.s = ${at.s}; ctx.car.d = ${at.d}; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild && ctx.world.prebuild(${at.s}); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(90);
      if (!await S.onFoot(t)) continue;
      console.log("  · at " + P.name + ": " + JSON.stringify(await g(`({ st: L3.state, town: ctx.town.active && ctx.town.id, s: Math.round(ctx.car.s), d: ctx.car.d, F: [Math.round(ctx.foot.pos.x), Math.round(ctx.foot.pos.z)], at: [${Math.round(at.x)}, ${Math.round(at.z)}], campus: ctx.campus && ctx.campus.debug && ctx.campus.debug.C.spots.map(s => Math.round(s.s) + (s.obj ? "*" : "")), on: ctx.campus && ctx.campus.on, ap: !!(ctx.airport && ctx.airport.on) })`)));
      // (the place streams in round her: wait until some door of the registry answers there)
      for (let i = 0; i < 40; i++) { const n = (await S.findDoors(t, { probes: [{ x: at.x, z: at.z }], radius: 300 })).length; if (n) break; await t.frames(30); }
      // (a probe grid round where she stands: places off the road keep their doors 100 m+ from the asphalt)
      const probes = [];
      for (let a = -420; a <= 420; a += 20) for (let b = -420; b <= 420; b += 20) probes.push({ x: at.x + a, z: at.z + b });
      const R = await S.sweep(t, { world: P.name, probes, radius: 60 });
      all.done += R.done.length; all.wrong += R.wrong.length; all.unreached += R.unreached.length;
    }
    t.check(`the road's places: doors found and gone through (${all.done} right, ${all.wrong} wrong, ${all.unreached} listed)`, all.done + all.wrong >= 1);
  },
};
