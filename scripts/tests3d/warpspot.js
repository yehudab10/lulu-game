// 🚀 WHERE A WARP PUTS HER DOWN (openworld/index.js › townSpot): beside her friend wherever the friend stands on a town's streets — every street, both ways, every 2 m, the way in and the
// ramp mouths too. (A friend just inside Lakewood's line used to be joined 50 – 100 m up the road: the spot was folded back into town by as much as it was short.)
module.exports = {
  name: "warpspot", query: "&enable=party,foot,town,atmos,openworld,homes,places,law", save2d: { totalCoins: 500 }, save3d: { settings: { quality: "low" } },
  async run(t) {
    await t.game(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.ctx.state)`, "her run starts", 120000);
    for (const id of ["lakewood", "midwood"]) {
      await t.game(`(ctx.town.active && ctx.town.leave("reset"), ctx.town.load("${id}"), true)`); await t.until(`__lulu3d.ctx.town.loaded("${id}")`, `${id}: its models`, 120000);
      await t.game(`(ctx.town.enter({ town: "${id}", exitS: ctx.town.exitOf("${id}"), speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active`, `in ${id}`, 60000);
      const r = await t.game(`(() => { const T = ctx.town, PL = T.plan, road = ctx.world.road, spot = ctx.openworld.debug.townSpot, near = {}, face = [], out = [], slots = []; let tot = 0, was = 0, wasMax = 0, max = 0, min = 1e9;
        const old = (P, h) => { const n = road.nearest(P.x, P.z, null, {}), S = n.street, D = Math.cos(h - S.h) >= 0 ? 1 : -1; let al = n.s - S.base - D * 14, lo = S.a0 + 6, hi = S.a1 - 6; for (const e of PL.def.exits || []) if (e.street === S.name) { if (e.dir < 0) lo = Math.max(lo, e.at + 14); else hi = Math.min(hi, e.at - 14); } if (al < lo) al = Math.min(hi, lo + (lo - al)); if (al > hi) al = Math.max(lo, hi - (al - hi)); return road.point(S.base + al, D * 1.75, {}); };
        for (const st of PL.STREETS.concat(PL.APPROACH || [])) for (let a = Math.ceil(st.a0); a <= st.a1; a += 2) for (const dir of [1, -1]) {
          const P = road.point(st.base + a, dir * 1.75, {}), h = st.h + PL.ROT + (dir > 0 ? 0 : Math.PI), q = spot({ uid: "x", x: P.x, z: P.z, h }, 14), m = Math.hypot(q.x - P.x, q.z - P.z), o = old(P, h), w = Math.hypot(o.x - P.x, o.z - P.z), key = st.name + (st.approach ? " (way in)" : ""); tot++; if (w > 30) was++; wasMax = Math.max(wasMax, w); max = Math.max(max, m); min = Math.min(min, m); if (m > 30) near[key] = Math.max(near[key] || 0, Math.round(m));
          const n = road.nearest(P.x, P.z, null, {}); if (n.street === st && Math.cos(q.h - h) < 0.99) face.push([key, a, dir]);
          const e = road.nearest(q.x, q.z, q.s, {}), al = q.s - e.street.base; if (al < e.street.a0 + 5.9 || al > e.street.a1 - 5.9) out.push([key, a, dir]);
          const L = [9, 18, 27, 36].map(b => spot({ x: P.x, z: P.z, h }, b)); for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) if (Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z) < 7) slots.push([key, a, dir, i, j]);
        }
        return { attached: T.attached, rot: +PL.ROT.toFixed(2), tot, was, wasMax: Math.round(wasMax), max: +max.toFixed(1), min: +min.toFixed(1), near, face: face.slice(0, 4), nFace: face.length, out: out.slice(0, 4), slots: slots.slice(0, 4), nSlots: slots.length }; })()`);
      console.log("   " + id, JSON.stringify(r));
      t.check(`${id}: a friend anywhere on its streets is joined within 30 m`, r.tot > 300 && !Object.keys(r.near).length, JSON.stringify([r.tot, r.max, r.near]));
      t.check("…never on top of them", r.min >= 7.5, r.min); t.check("…facing the way they face", !r.nFace, JSON.stringify([r.nFace, r.face])); t.check("…on the street, not past its end", !r.out.length, JSON.stringify(r.out)); t.check("…and four cars lining up for a game each have their own place", !r.nSlots, JSON.stringify([r.nSlots, r.slots]));
      // …and put down there she is still in town a moment later (never over the line, never on a ramp)
      const N = await t.game(`(() => { const T = ctx.town, PL = T.plan, road = ctx.world.road, l = window.__ws = []; for (const st of PL.STREETS.concat(PL.APPROACH || [])) if (st.approach || (PL.def.exits || []).some(e => e.street === st.name)) for (const [a, dir] of [[st.a0, 1], [st.a0, -1], [st.a0 + 12, 1], [st.a0 + 24, -1], [st.a1, 1]]) { const P = road.point(st.base + a, dir * 1.75, {}); l.push([st.name + (st.approach ? " (way in)" : ""), Math.round(a), dir, { uid: "x", x: P.x, z: P.z, h: st.h + PL.ROT + (dir > 0 ? 0 : Math.PI) }]); } return l.length; })()`), left = [];
      for (let i = 0; i < N; i++) { await t.game(`(() => { const q = ctx.openworld.debug.townSpot(__ws[${i}][3], 14), c = ctx.car; if (c.obj && ctx.state === "playing") { c.place(q.x, q.z, q.h); c.s = q.s; c.d = q.d; c.vx = c.vz = c.vF = 0; } return true; })()`); await t.frames(8); if (!await t.game(`ctx.town.active && ctx.state === "playing" && Math.hypot(ctx.car.pos.x - ctx.openworld.debug.townSpot(__ws[${i}][3], 14).x, ctx.car.pos.z - ctx.openworld.debug.townSpot(__ws[${i}][3], 14).z) < 3`)) { left.push(await t.game(`JSON.stringify([__ws[${i}].slice(0, 3), ctx.town.active, ctx.state])`)); break; } }
      t.check(`${id}: put down by the line or a ramp, she stays in town (${N} spots)`, N >= 5 && !left.length, left.join());
    }
  },
};
