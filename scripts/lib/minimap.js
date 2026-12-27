// Shared by the mini-map's tests (scripts/tests3d/minimap*.js): is the map TRUE where she stands?
const D = "ctx.minimap.debug";
/** Put her (at the wheel) into town `id`, standing. */
async function into(t, id) {
  const g = t.game;
  if (await g(`ctx.foot.active`)) await g(`(ctx.foot.end("test"), true)`);
  if (await g(`L3.state !== "playing"`)) await g(`(L3.setState("playing"), true)`);
  if (await g(`ctx.town.active && ctx.town.id === ${JSON.stringify(id)}`)) return true;
  await g(`(ctx.town.active && ctx.town.leave("reset"), ctx.town.load(${JSON.stringify(id)}), true)`);
  if (!await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, `${id}'s models load`, 90000)) return false;
  await g(`(ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0, quiet: true }), true)`);
  await t.frames(20);
  return g(`ctx.town.active && ctx.town.id === ${JSON.stringify(id)}`);
}
/** Ten known spots of the town she's in: on ten streets (round and round when there are fewer), away from the crossings, in a lane. */
const SPOTS = `(() => { const P = ctx.town.plan, out = [], L = P.STREETS; for (let i = 0; out.length < 10 && i < 60; i++) { const st = L[i % L.length], f = [0.22, 0.41, 0.63, 0.81, 0.33, 0.55][Math.floor(i / L.length) % 6], a = st.a0 + (st.a1 - st.a0) * f;
  if (st.cross.some(c => Math.abs(c.a - a) < 16) || (ctx.town.def.water || []).some(w => 0)) continue; out.push({ name: st.name, s: st.base + a, d: st.data.oneway ? 0.6 : 1.9 }); } return out; })()`;
/** She stands at each: the street under her arrow is a street on the map, the right one, and beside it is none. → [problems], count */
async function spots(t) {
  const g = t.game, list = await g(SPOTS), bad = [];
  if (!await t.until(`(v => v.shown && !v.folded && v.ground)(__lulu3d.${D}.view())`, "the map is there", 15000)) return { bad: ["no map"], n: 0 };
  for (const q of list) {
    await g(`(() => { const p = ctx.world.road.point(${q.s}, ${q.d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.car.s = ${q.s}; ctx.car.d = ${q.d}; return true; })()`);
    await t.frames(24);
    const r = await g(`(() => { const D = ${D}, v = D.view(), T = ctx.town, n = ctx.world.road.nearest(v.x, v.z, null, {}), st = n.street, R = (d) => { const p = ctx.world.road.point(n.s, d, {}); return D.pixel(p.x, p.z); };
      // (what the CSS really shows in the middle of her arrow: the picture's own point under it)
      const f = D.M.front, m = new DOMMatrix(getComputedStyle(f.c).transform).inverse().transformPoint(new DOMPoint(D.M.fx, D.M.fy)), wx = f.cx - (m.x - f.S / 2) / f.k, wz = f.cz - (m.y - f.S / 2) / f.k;
      return { shown: v.shown && !v.folded && v.ground, here: D.pixel(v.x, v.z), street: st && st.name, off: Math.hypot(wx - v.x, wz - v.z), beside: R(st.outer + 1.6), beside2: R(-st.outer - 1.6) }; })()`);
    const pal = await t.L(`import("./js/features/world/mapkit.js").then(m => ({ day: m.PAL.day.street, night: m.PAL.night.street }))`), rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), on = c => !!c && [pal.day, pal.night].some(q => rgb(q).every((v, i) => Math.abs(v - rgb(c)[i]) < 34));        // (the tram's rails run down the middle of Yaffo St)
    if (!r.shown || !on(r.here) || r.street !== q.name || !(r.off < 1.5) || (on(r.beside) && on(r.beside2))) bad.push(`${q.name}: ${JSON.stringify(r)}`);
  }
  return { bad, n: list.length };
}
/** The way to every place of this town from three of those spots: along the streets (never through a house), from her to the door's own street. */
async function routes(t) {
  return t.L(`(async () => {
    const R = await import("./js/features/minimap/route.js"), K = await import("./js/features/world/mapkit.js"), ctx = __lulu3d.ctx, T = ctx.town, P = T.plan, B = T.built, boxes = B.walls.all.filter(b => (b.W.x1 - b.W.x0) * b.k > 3.5 && (b.W.z1 - b.W.z0) * b.k > 3.5), bad = []; let n = 0, long = 0;
    const inBox = (x, z) => boxes.some(b => { const dx = x - b.x, dz = z - b.z, mx = (dx * b.c - dz * b.s) / b.k, mz = (dx * b.s + dz * b.c) / b.k; return mx > b.W.x0 + 0.3 && mx < b.W.x1 - 0.3 && mz > b.W.z0 + 0.3 && mz < b.W.z1 - 0.3; });
    const S = ${SPOTS}; const old = { s: ctx.car.s, x: ctx.car.pos.x, z: ctx.car.pos.z };
    for (const wheel of [false, true]) for (const q of [S[0], S[Math.floor(S.length / 2)], S[S.length - 1]]) { const a = ctx.world.road.point(q.s, q.d, {}); ctx.car.s = q.s;
      // (her places, and the doors and corners the town itself has a name for)
      const goals = ctx.pins.list().filter(p => p.town === T.id).map(p => [p.id, ctx.pins.target(p.id)]).concat(Object.keys(T.spots || {}).slice(0, 25).map(k => { const w = T.spot(k); return ["spot " + k, w && Number.isFinite(w.x) ? { kind: "at", x: w.x, z: w.z } : null]; }));
      for (const [id, g] of goals) { if (!g || g.kind !== "at") continue; const p = { id, town: T.id };
        const gl = P.local(g.x, g.z, {}); let near = 1e9; for (const st of P.STREETS) { const al = (gl.x - st.px) * st.ux + (gl.z - st.pz) * st.uz, c = Math.max(st.a0, Math.min(st.a1, al)); near = Math.min(near, Math.hypot(gl.x - st.px - st.ux * c, gl.z - st.pz - st.uz * c)); } R.RT.key = ""; R.RT.n = 0; R.follow(Object.assign(g, { town: p.town }), a.x, a.z, a.h, wheel, 420, 9); n++; 
        const L = R.RT.pts.slice(0, R.RT.n); if (L.length < 1) { bad.push(p.id + ": no way"); continue; }
        let hit = null, len = 0; for (let i = 0; i + 1 < L.length; i++) { const d = Math.hypot(L[i + 1].x - L[i].x, L[i + 1].z - L[i].z); len += d; for (let u = 0; u <= d; u += 1.5) { const l = P.local(L[i].x + (L[i + 1].x - L[i].x) * u / (d || 1), L[i].z + (L[i + 1].z - L[i].z) * u / (d || 1), {}); if (inBox(l.x, l.z)) hit = hit || l; } }
        const e = L[L.length - 1], gap = Math.hypot(e.x - g.x, e.z - g.z), first = Math.hypot(L[0].x - a.x, L[0].z - a.z); long = Math.max(long, gap);
        if (hit) bad.push(p.id + " through a house at " + Math.round(hit.x) + "," + Math.round(hit.z)); if (first > 12) bad.push(p.id + " starts " + Math.round(first) + " m from her"); if (gap > near + 3) bad.push(p.id + " ends " + Math.round(gap) + " m short"); } }
    ctx.car.s = old.s; R.RT.key = ""; R.RT.n = 0; return { n, bad: bad.slice(0, 8), nb: bad.length, long: Math.round(long) }; })()`);
}
module.exports = { D, into, spots, routes, SPOTS };
