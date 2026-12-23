// 🧱 NO WALL IS MISSING FROM AFAR (features/town/detail.js + features/artblock/cut.js): both change the same buildings' triangle lists. detail.js leaves
// small pieces out by numbers of ITS list; the new block on Avenue J puts another, shorter list in its place, and the numbers cut that one at the wrong
// spots: walls were gone from 35 m on, and out of the sun's shadow. Since the cells (ci/polish-home) a list detail.js didn't make is put in order again; until
// then it's drawn whole. Checked on the walls themselves: every triangle of 3 m² or more the new block left standing is drawn from 90 and from 120 m, and in the sun.
module.exports = {
  name: "farwalls", query: "&enable=foot,town,homes,life,storefronts,atmos,lulu&artblock=1&artblockview=0&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.town.load("midwood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models", 120000)) return; await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000)) return;
    await g(`(ctx.town.debug.place("Avenue J", -69, 1.75, 0, 1), true)`); if (!await t.until(`__lulu3d.ctx.artblock && __lulu3d.ctx.artblock.ready`, "the block is up", 90000)) return;
    await t.L(`import("./js/features/town/detail.js").then(m => { window.__dt = m; })`); if (!await t.until(`!__dt.debug.busy`, "every building is sorted", 90000)) return;
    const look = `(() => { const cs = ctx.artblock.cuts.filter(c => !c.empty), out = { cut: cs.length, sorted: 0, own: 0, walls: 0, missing: { 90: 0, 120: 0, sun: 0 }, took: cs.reduce((n, c) => n + c.took, 0), back: 0 };
      for (const c of cs) { const G = c.mesh.geometry, D = c.mesh.userData.detail, p = G.attributes.position.array.slice(), I = G.index.array, want = ctx.artblock.now ? c.now.array : c.was.array, end = G.userData.real || I.length; for (const q of c.mesh.userData.lifted || []) p.set(q.saved, q.start * 3);
        const area = (a, b, d) => { const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], vx = p[d * 3] - p[a * 3], vy = p[d * 3 + 1] - p[a * 3 + 1], vz = p[d * 3 + 2] - p[a * 3 + 2]; return Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; }, key = (L, k) => L[k] + "," + L[k + 1] + "," + L[k + 2];
        if (end !== want.length) out.back++; if (!D) continue; out.sorted++; if (D.list === G.index) out.own++;
        const big = []; for (let k = 0; k < want.length; k += 3) if (area(want[k], want[k + 1], want[k + 2]) >= 3) big.push(key(want, k)); out.walls += big.length;
        for (const at of c.mesh.castShadow ? [90, 120, "sun"] : [90, 120]) { const R = __dt.rangesAt(c.mesh, at), have = new Set(); for (let q = 0; q < R.length; q += 2) for (let k = R[q]; k < Math.min(R[q + 1], I.length); k += 3) have.add(key(I, k)); out.missing[at] += big.filter(k => !have.has(k)).length; } } return out; })()`;
    for (const on of [true, false, true]) {
      await g(`(ctx.artblock.flip(${on}), true)`); await t.frames(4); if (!await t.until(`!__dt.debug.busy`, "in order again", 60000)) return; const A = await g(look), s = JSON.stringify(A), w = on ? "NEW" : "TODAY";
      t.check(`${w}: the new block takes pieces out of some of the town's buildings, and each has exactly the triangles it should`, A.cut > 0 && A.took > 0 && A.back === 0, s);
      t.check(`${w}: …their numbers are of their own list`, A.sorted > 0 && A.own === A.sorted, s);
      t.check(`${w}: …no wall is missing from 90 m, nor from 120 m`, A.walls > 20 && A.missing[90] === 0 && A.missing[120] === 0, s); t.check(`${w}: …nor from the sun's shadow`, A.missing.sun === 0, s);
    }
    const n = await t.L(`(() => { let far = 0, all = 0; for (const m of __dt.debug.LIVE) { const d = m.userData.detail; if (!d || m.geometry.index !== d.list) continue; all++; const R = __dt.rangesAt(m, 200); let k = 0; for (let q = 0; q < R.length; q += 2) k += R[q + 1] - R[q]; if (k < d.all) far++; } return [far, all]; })()`);
    t.check("every other building still leaves its small pieces out from afar", n[1] > 0 && n[0] > 0, `${n[0]} of ${n[1]}`);
  },
};
