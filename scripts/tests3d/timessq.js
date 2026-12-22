// 🌃 TIMES SQUARE-ISH, the place (ci/timessq): the bow-tie's streets are the town's own, nothing stands on a road, a car gets through and stays
// off the plaza, the screens' contract (ctx.timessq.screens / show / release), Shabbos, the budget, off = as before.
const tsq = require("../lib/tsq.js"), q0 = tsq({});
module.exports = Object.assign({ name: "timessq", query: q0.Q, async run(t) {
  const g = t.game, q = tsq(t);
  if (!await q.there()) return;
  await t.until(`__lulu3d.ctx.timessq.debug.T.X && __lulu3d.ctx.timessq.debug.T.X.ready()`, "the screens are painted", 20000);
  // ── the ground ──
  const G = await t.L(`Promise.all([import("./js/features/town/plan.js"), import("./js/features/timessq/layout.js")]).then(([P, L]) => { const av = P.street(L.AVE), bw = P.street("Broadway"), top = P.street(L.TOP), n = (a, b) => { const x = P.nodeOf(a, b); return x ? [+x.x.toFixed(1), +x.z.toFixed(1)] : null; };
    const T = __lulu3d.ctx.timessq.debug.T, bad = []; for (const [x, z, r] of T.P.cols) for (const st of P.PL.STREETS) { const c = P.streetCoords(st, x, z, {}); if (Math.abs(c.d) < st.curb + 0.1 - 0 && c.along > st.a0 && c.along < st.a1 && Math.abs(c.d) - r < 3.6 * st.lanes) bad.push([st.name, +x.toFixed(1), +z.toFixed(1)]); }
    return { av: !!av && av.axis, bw: bw.a1, nodes: [n("Broadway", L.AVE), n("Canal St", L.AVE), n("Broadway", L.TOP), n(L.TOP, L.AVE)], bad, moves: P.PL.NODES.filter(k => k.z > 300).map(k => P.movesFrom(k).filter(m => m.node).length) }; })`);
  t.check("the slanted avenue + the north street are streets of the town, crossing where they should", G.av === "diag" && G.nodes.every(Boolean) && JSON.stringify(G.nodes[0]) === "[-80,330]", JSON.stringify(G));
  t.check("nothing solid stands in a lane", !G.bad.length, JSON.stringify(G.bad.slice(0, 8)));
  t.check("no dead end up there: every crossing has a way on", G.moves.length === 3 && G.moves.every(n => n >= 2), JSON.stringify(G.moves));
  // ── the contract ──
  const S = await g(`ctx.timessq.screens()`), ids = new Set(S.map(s => s.id));
  t.check("screens(): ≥ 6 giant, ≥ 10 big, the rest small, each with its metres + what it shows", S.filter(s => s.size === "giant").length >= 6 && S.filter(s => s.size === "big").length >= 10 && S.every(s => ["giant", "big", "small"].includes(s.size) && s.w > 2 && s.h > 2 && s.ad) && ids.size === S.length, JSON.stringify(S.slice(0, 3)));
  t.check("many companies at once, none of them about betting", new Set(S.map(s => s.ad)).size >= 10 && (await g(`ctx.timessq.ads().every(a => !/casino|bet\\b|lotter|poker|jackpot/i.test(a.name + a.line))`)));
  const show = await g(`(() => { const T = ctx.timessq, r = [T.show("waist-west", "kvetch"), T.show("nowhere", "kvetch"), T.show("tower-1", null), T.show("tower-2", { id: "mine", art: "heart", name: "LULU'S SHOP", line: "COME IN", c1: "#112233", c2: "#445566", ink: "#ffffff", pat: 2 })]; return r; })()`); await t.frames(90);
  const now = async () => Object.fromEntries((await g(`ctx.timessq.screens()`)).map(s => [s.id, s.ad]));
  let N = await now(); t.check("show(): an ad by its id, one of somebody's own, dark; a screen that isn't there says no", show.join() === "true,false,true,true" && N["waist-west"] === "kvetch" && N["tower-1"] === null && N["tower-2"] === "mine", JSON.stringify([show, N["waist-west"], N["tower-1"], N["tower-2"]]));
  await g(`(ctx.timessq.debug.T.rota = -1, true)`); await t.frames(60); N = await now(); t.check("the rota leaves a taken screen alone", N["waist-west"] === "kvetch" && N["tower-2"] === "mine");
  await g(`(ctx.timessq.debug.T.force.shut = true, true)`); await t.frames(60); N = await now(); t.check("Shabbos: every screen says only that", Object.values(N).every(a => a === "goodshabbos" || a === "goodyomtov"), JSON.stringify(N));
  await g(`(ctx.timessq.debug.T.force.shut = false, true)`); await t.frames(60); N = await now(); t.check("…and what was shown is back after it", N["waist-west"] === "kvetch" && N["tower-2"] === "mine");
  await g(`(["waist-west", "tower-1", "tower-2"].forEach(i => ctx.timessq.release(i)), true)`); await t.frames(10); N = await now(); t.check("release(): back to the rota", N["tower-1"] && N["tower-2"] !== "mine");
  const th = await g(`ctx.timessq.theater`); t.check("the theater's front has a door for ci/broadway", th.x > -70 && th.x < -64 && th.nx === -1, JSON.stringify(th));
  // ── the people: near ones with arms and knees, far ones cheap, both there ──
  await t.frames(20); const cr = await t.L(`import("./js/features/timessq/crowd.js").then(m => { const s = m.CROWD.sets(), im = Object.values(s).flatMap(R => (R.skinned ? [R.im, R.mid && R.mid.im] : R.list.map(p => p.im))).filter(Boolean); return Object.assign({ shown: im.reduce((a, i) => a + (i.visible ? i.count : 0), 0) }, m.CROWD.stats); })`);
  t.check("the square is full: real figures near her, cheap ones far off", cr.shown >= 10 && cr.near + cr.mid >= 10 && cr.far >= 25, JSON.stringify(cr));
  // ── a car: up Broadway past the crossing, round the top, down the avenue; the plaza keeps it out ──
  const push = (x, z, h, secs, v = 9) => g(`(() => { const o = ctx.manhattan.origin; ctx.car.place(o.x + ${x}, o.z + ${z}, ${h}); ctx.car.vx = ctx.car.vz = 0; window.__v = ${v}; return true; })()`);
  await t.L(`import("./js/core/ctx.js").then(m => { m.hook("controls", ctl => { if (window.__v) Object.assign(ctl, { steer: 0, throttle: m.ctx.car.speed < window.__v ? 0.7 : 0, brake: 0, handbrake: false, analog: true }); }, 1001); m.hook("damage", () => false, 9999); return true; })`);
  const at = () => g(`(() => { const p = ctx.manhattan.toLocal(ctx.car.pos.x, ctx.car.pos.z); return { x: +p.x.toFixed(1), z: +p.z.toFixed(1) }; })()`);
  await g(`(ctx.traffic && ctx.traffic.clear && ctx.traffic.clear(), true)`);
  await push(-96, 215, 0); await t.frames(2); await push(-110, 200, 0); await t.frames(150); const pl = await at(); t.check("the bollards keep a car off the plaza", pl.z < 208, JSON.stringify(pl));
  await push(-81.75, 236, 0); await t.frames(330); const up = await at(); t.check("up Broadway, through the crossing", up.z > 280 && Math.abs(up.x + 81.75) < 4, JSON.stringify(up));
  await g(`(window.__v = 0, true)`);
  // ── what it costs ──
  const B = await g(`(() => { let d = 0, tris = 0; ctx.timessq.debug.T.root.traverse(o => { if (!o.isMesh && !o.isPoints) return; let n = o; while (n && !/^TimesSq/.test(n.name)) n = n.parent; if (!n) return; let v = true; for (let a = o; a; a = a.parent) v = v && a.visible; if (!v) return; d++; const G = o.geometry; tris += (G.index ? G.index.count : G.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); }); return { d, tris: Math.round(tris), stat: ctx.timessq.debug.T.P.tris, ms: Math.round(ctx.timessq.debug.T.ms) }; })()`);
  t.check("the whole square, its traffic + its people at work: ≤ 48 draws, its walls ≤ 32k triangles", B.d <= 48 && B.stat <= 32000, JSON.stringify(B)); console.log("   budget " + JSON.stringify(B));
  t.check("nothing threw", !(await q.err()), await q.err());
} }, q0.save("medium"));
