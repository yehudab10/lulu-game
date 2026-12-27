// 🌆 MANHATTAN — THE GROUND (features/manhattan + towns/manhattan.js, ci/tunnel): lower Manhattan on the town engine.
//   • built ahead in slices (no long frame), entered at a point with her speed; the streets are the town's road
//   • the lots stand empty where data.js › LOTS says (the engine's own lot spots agree)
//   • the look budget at a busy corner; pictures (MH_SHOTS=1 [MH_UPRIGHT=1]): 3d/docs/qa/manhattan-*.png
const path = require("path");
const SHOTS = !!process.env.MH_SHOTS, UPRIGHT = !!process.env.MH_UPRIGHT;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const tag = UPRIGHT ? "upright" : "side";
module.exports = {
  name: "manhattanground",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=world,foot,town,homes,atmos,manhattan" + (SHOTS ? ",horizon" : ""),
  save2d: { totalCoins: 300, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!SHOTS) return; await t.frames(40); await t.page.screenshot({ path: path.join(QA, `manhattan-${name}-${tag}.png`) }); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(window.__mhGo = ctx.manhattan.debug.go("a", 12).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) { t.check("entered", false, JSON.stringify(await g(`ctx.town.far && ctx.town.far()`))); return; }
    // (two rows of towers stood on the wrong side of their streets, inside the blocks: one of them right across Broke St)
    const inStreet = await g(`(() => { const all = new Set([...ctx.town.built.walls.grid.values()].flat()), bad = []; for (const b of all) { if (b.W.x1 - b.W.x0 < 9 || b.W.z1 - b.W.z0 < 5) continue; for (const s of ctx.town.plan.STREETS) { if (/Tunnel/.test(s.name)) continue; const ex = b.x - s.px, ez = b.z - s.pz, u = ex * s.ux + ez * s.uz, v = ex * s.rx + ez * s.rz; if (u > s.a0 && u < s.a1 && Math.abs(v) < s.curb + 4) bad.push(s.name + " " + b.x.toFixed(0) + "," + b.z.toFixed(0)); } } return { n: all.size, bad }; })()`);
    t.check("no building stands in a street", inStreet.n > 100 && inStreet.bad.length === 0, JSON.stringify(inStreet));
    const F = await g(`({ far: ctx.town.far(), in: ctx.manhattan.in(), id: ctx.town.id, street: ctx.town.street, v: Math.round(ctx.car.speed), road: ctx.world.road === ctx.world.highway })`);
    t.check("built ahead in slices, entered at the tunnel with her speed; the town's road under her", F.in && !F.road && F.v >= 10, JSON.stringify(F));
    const bd = await g(`(() => { const all = [], bad = []; ctx.scene.traverse(o => { if (o.name === "MhBoard") { all.push(1); if (!o.material.readsBoth) bad.push(1); } }); return { all: all.length, bad: bad.length }; })()`);
    t.check("the boards in the tunnel and on the streets read right from both sides (TIMIL DEEPS)", bd.all > 4 && !bd.bad, JSON.stringify(bd));
    const S = await g(`(() => { const sp = ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T && ctx.town.debug.S.T.spots || {}, bad = [];
      for (const P of ctx.manhattan.plots()) { const L = ctx.manhattan.debug.LOTS.find(l => l.id === P.id); if (!L.spot) continue; const s = sp[L.spot];
        if (!s) { bad.push(P.id + ": no spot"); continue; } const ex = Math.abs(s.rot % Math.PI) > 1 ? [s.d, s.w] : [s.w, s.d];
        if (Math.abs(s.x - P.x) > 1.2 || Math.abs(s.z - P.z) > 1.2 || Math.abs(ex[0] - P.w) > 1 || Math.abs(ex[1] - P.d) > 1) bad.push(P.id + ": engine " + [Math.round(s.x), Math.round(s.z), ex].join(" ") + " vs " + [P.x, P.z, P.w, P.d].join(" ")); }
      return bad; })()`);
    t.check("the lots stand empty exactly where ctx.manhattan.plots() says (the engine's own lot spots)", S.length === 0, JSON.stringify(S));
    // (a tower of the far bank, its hedge and its trees stood across the road INSIDE the Hollandaise Tunnel)
    const inWay = await t.L(`Promise.all([import("three"), import("./js/features/manhattan/data.js")]).then(([T, D]) => { const root = __lulu3d.ctx.town.debug.S.T.root, L = [], o = D.ORIGIN, bad = []; root.updateMatrixWorld(true); root.traverse(m => { if (m.isMesh && !m.isInstancedMesh) L.push(m); });
      for (const k of ["a", "b"]) { const q = D.GRID.tunnels[k], len = q.portal - q.swap; for (const off of [-3.6, 3.6]) for (const y of [1.2, 2.6]) { const p = q.axis === "ns" ? [q.c + off, q.portal - 4] : [q.portal - 4, q.c + off], d = q.axis === "ns" ? [0, -1] : [-1, 0];
        const h = new T.Raycaster(new T.Vector3(o.x + p[0], y, o.z + p[1]), new T.Vector3(d[0], 0, d[1]), 0, len).intersectObjects(L, false)[0]; if (h) bad.push(k + " " + off + "/" + y + ": " + Math.round(h.distance) + " m in"); } } return bad; })`);
    t.check("nothing of the town stands on the road inside either tunnel, from the portal to where the highway takes over", inWay.length === 0, inWay.join(" · "));
    // (she walked out over the river and the harbour, into the grass bank over the tunnels, and through the houses past the end of the hedge)
    const open = await g(`(() => { const T = ctx.town.debug.S.T, P = ctx.town.plan, w = {}, bad = [], solid = (x, z, pad) => { P.world(x, z, w); return T.near(w.x, w.z).some(c => !c.off && Math.hypot(c.x - w.x, c.z - w.z) < c.r + pad); }, tun = (a, b) => Math.abs(a - b) < 20;
      const [H, R] = P.def.water; for (let z = R.z0; z < R.z1; z += 0.7) if (!tun(z, 130) && !solid(R.x1 + 3, z, 0.3)) bad.push("river " + Math.round(z)); for (let x = R.x1 + 4; x < H.x1; x += 0.7) if (!tun(x, -160) && !solid(x, H.z1 - 1, 0.3)) bad.push("harbour " + Math.round(x));
      for (const side of [-1, 1]) for (let t = 2; t < 50; t += 0.7) if (!solid(-160 + side * 21.5, -340 - t, 0.3)) bad.push("bank " + Math.round(t));
      const walls = T.colliders.filter(c => c.kind === "wall" && Math.abs(c.r - 3) < 0.01).length; return { bad: bad.length, first: bad.slice(0, 5), walls }; })()`);
    t.check("the river, the harbour, the bank over the tunnels and the houses past the hedge stop her", open.bad === 0 && open.walls > 100, JSON.stringify(open));
    // (it rained in the tunnel, and the river flickered through its roadway: the two lie a centimetre apart)
    await g(`(ctx.atmos.debug.weather("rain", 1, true), true)`); await t.frames(60);
    const tube = await t.L(`Promise.all([import("three"), import("./js/features/atmos/common.js")]).then(([T, A]) => { const c = __lulu3d.ctx, S = c.town.debug.S.T, o = c.car.pos, hit = d => new T.Raycaster(new T.Vector3(o.x, 3, o.z - d), new T.Vector3(0, -1, 0), 0, 6).intersectObjects(S.waters, false).length; return { dry: +A.S.dry.toFixed(2), water: [-60, 0, 60, 120, 300].filter(d => hit(d)).length, river: new T.Raycaster(new T.Vector3(o.x + 40, 3, o.z), new T.Vector3(0, -1, 0), 0, 6).intersectObjects(S.waters, false).length }; })`);
    t.check("no rain in the tunnel, no river under its road (and the river still beside it)", tube.dry > 0.9 && tube.water === 0 && tube.river > 0, JSON.stringify(tube));
    await g(`(ctx.atmos.debug.weather("clear", 0, true), true)`);
    await shot("tunnel");
    for (const [name, at] of [["gelt", "gelt"], ["broke", { x: 75, z: -60, h: Math.PI }], ["battery", { x: -161.75, z: -300, h: Math.PI }], ["river", { x: -236, z: 100, h: -Math.PI / 2 }], ["bway", { x: -84, z: 150, h: 0 }]]) {
      await g(`(window.__mhIn = null, ctx.manhattan.debug.go(${JSON.stringify(at)}, 0).then(r => (window.__mhIn = r)), true)`);
      await t.until(`window.__mhIn === true`, name, 60000);
      await t.frames(20);
      const pass = await g(`(() => { const r = ctx.renderer; r.info.autoReset = false; r.info.reset(); r.render(ctx.scene, ctx.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`);
      t.check(`${name}: the look budget (≤ 420 draws, ≤ 900 k triangles)`, pass.calls <= 420 && pass.tris <= 900000, JSON.stringify(pass));
      await shot(name);
    }
  },
};
