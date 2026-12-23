// 🧱 NO WALL IS MISSING FROM AFAR (features/town/detail.js + features/artblock/cut.js): both change the same buildings' triangle lists. detail.js leaves
// small pieces out by numbers of ITS list; the new block on Avenue J puts another, shorter list in its place, and the numbers cut that one at the wrong
// spots: walls were gone from 35 m on, and out of the sun's shadow. A list detail.js didn't make is drawn whole.
module.exports = {
  name: "farwalls", query: "&enable=foot,town,homes,life,storefronts,atmos,lulu&artblock=1&artblockview=0&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.town.load("midwood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models", 120000)) return; await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000)) return;
    await g(`(ctx.town.debug.place("Avenue J", -69, 1.75, 0, 1), true)`); if (!await t.until(`__lulu3d.ctx.artblock && __lulu3d.ctx.artblock.ready`, "the block is up", 90000)) return;
    await t.L(`import("./js/features/town/detail.js").then(m => { window.__dt = m; })`); if (!await t.until(`!__dt.debug.busy`, "every building is sorted", 90000)) return;
    const look = `(() => { const cs = ctx.artblock.cuts.filter(c => !c.empty), bad = [], sun = []; for (const c of cs) { const G = c.mesh.geometry, n = G.index.count; if (!c.mesh.userData.detail) continue; __dt.cutAt(c.mesh, 120); const R = G.drawRange, own = c.mesh.userData.detail.list === G.index;
      if (!own && (R.start > 0 || R.count < n)) bad.push([R.start, R.count, n]); if (!own && c.mesh.onBeforeShadow && c.mesh.castShadow) { __dt.cutAt(c.mesh, 1); c.mesh.onBeforeShadow(); if (R.start > 0 || R.count < n) sun.push([R.start, R.count, n]); c.mesh.onAfterShadow(); } } return { cut: cs.length, sorted: cs.filter(c => c.mesh.userData.detail).length, swapped: cs.filter(c => c.mesh.geometry.index === c.now).length, bad, sun }; })()`;
    const A = await g(look); t.check("the new block took pieces out of some of the town's buildings", A.cut > 0 && A.swapped === A.cut, JSON.stringify(A));
    t.check("…and from 120 m away those are drawn whole", A.bad.length === 0, JSON.stringify(A.bad)); t.check("…and throw their whole shadow", A.sun.length === 0, JSON.stringify(A.sun));
    const n = await t.L(`(() => { let far = 0, all = 0; for (const m of __dt.debug.LIVE) { if (!m.userData.detail || m.geometry.index !== m.userData.detail.list) continue; all++; __dt.cutAt(m, 200); if (m.geometry.drawRange.start > 0 || m.geometry.drawRange.count < m.userData.detail.all) far++; } return [far, all]; })()`);
    t.check("every other building still leaves its small pieces out from afar", n[1] > 0 && n[0] > 0, `${n[0]} of ${n[1]}`);
  },
};
