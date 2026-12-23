// 👀 The people right next to her (homes/aside.js; ci/polish-home, 2026-12-23): they walked through her and never turned a head.
//   • somebody walking straight at her goes round her and back to her own way · somebody standing takes a step back
//   • heads turn to her as she comes by, and back; the skinned figure's head really turns, its shoulders don't
//   • where everybody is by the clock doesn't change (golden rule 11 a): the offset is gone when she is
module.exports = {
  name: "aside",
  query: "&enable=homes,town,atmos,foot,storefronts",
  save2d: { totalCoins: 50 },
  async run(t) {
    const g = t.game;
    await t.L(`Promise.all([import("./js/features/homes/aside.js"), import("./js/features/homes/crowd.js"), import("./js/features/homes/skinrig.js")]).then(([a, c, s]) => { window.__as = a; window.__cr = c; window.__sk = s; })`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.freeze(true), ctx.atmos.debug.time(ctx.daytime.clockFor(17.5)), ctx.town.load("midwood"), 1)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "models", 90000); await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.homes.crowd().on`, "in town", 60000)) return;
    await g(`ctx.foot.start("droveOff", { noIntro: true })`); if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000)) return;
    // the rule itself, step by step: a walker comes at her at 1.3 m/s, in the middle of the road where nothing is in the way
    const sim = off => t.L(`(() => { const C = __lulu3d.ctx, L = C.foot.pos, p = { kind: "walker", id: 7, h: 0, speed: 1.3, x: 0, z: 0, y: 0 }; let min = 9, jump = 0, end = 0, look = 0, px = null; C.foot.vel.set(0, 0, 0);
      for (let k = 0; k < 600; k++) { const z = -8 + k * 1.3 / 60; if (px != null) { p.x -= p.sdx || 0; p.z -= p.sdz || 0; } p.x = L.x + ${off}; p.z = L.z + z; __as.stepAside(p, 1 / 60, L, true); __as.glance(p, 1 / 60, L, true);
        const d = Math.hypot(p.x - L.x, p.z - L.z); min = Math.min(min, d); if (px != null) jump = Math.max(jump, Math.abs(p.x - px)); px = p.x; look = Math.max(look, Math.abs(p.hy || 0)); end = Math.hypot(p.sdx || 0, p.sdz || 0); }
      return { min, jump, end, look }; })()`);
    for (const off of [0, 0.3, -0.5]) { const r = await sim(off); t.check(`somebody walking at her (${off} m off) goes round her, smoothly, and back to her own way`, r.min > 0.6 && r.jump < 0.08 && r.end < 0.02, JSON.stringify(r)); }
    // (her way turns right beside Lulu: on the way back to it she used to slide straight through)
    const lane = await t.L(`(() => { const C = __lulu3d.ctx, L = C.foot.pos; let min = 9; for (let o = -1.4; o <= 1.4; o += 0.2) for (const turn of [-0.7, 0.7]) { const p = { kind: "walker", id: 8, h: 0, speed: 1.6, x: 0, z: 0, y: 0 }; let bx = o, bz = -4;
      for (let k = 0; k < 420; k++) { const want = bz > -1.6 && bz < 0.8 ? turn : 0; p.h += (want - p.h) * 0.11; bx += Math.sin(want) * 1.6 / 60; bz += Math.cos(want) * 1.6 / 60; p.x = L.x + bx; p.z = L.z + bz; __as.stepAside(p, 1 / 60, L, true); min = Math.min(min, Math.hypot(p.x - L.x, p.z - L.z)); } } return min; })()`);
    t.check("…also when her way turns right beside Lulu", lane > 0.5, lane.toFixed(2));
    const st = await t.L(`(() => { const L = __lulu3d.ctx.foot.pos, p = { kind: "porch", stand: true, id: 3, h: 1, speed: 0, x: 0, z: 0, y: 0 }; for (let k = 0; k < 90; k++) { p.x = L.x + 0.2; p.z = L.z + 0.1; __as.stepAside(p, 1 / 60, L, true); } const near = Math.hypot(p.x - L.x, p.z - L.z); p.sit = true; for (let k = 0; k < 90; k++) { p.x = L.x + 0.2; p.z = L.z + 0.1; __as.stepAside(p, 1 / 60, L, true); } return { near, sitting: Math.hypot(p.sdx || 0, p.sdz || 0) }; })()`);
    t.check("somebody standing where she walks takes a step back; somebody sitting stays where she sits", st.near > 0.55 && st.sitting < 0.05, JSON.stringify(st));
    // the real street: she stands in the middle of the busiest pavement for a while
    await t.L(`import("./js/features/homes/avenue.js").then(m => { const T = __lulu3d.ctx.town, r = m.rowsOf().sort((a, b) => b.doors.length - a.doors.length)[0], w = T.debug.world(r.x + r.ux * r.len / 2 + r.nx * r.pave * 0.5, r.z + r.uz * r.len / 2 + r.nz * r.pave * 0.5), f = __lulu3d.ctx.foot.pos; f.set(w.x, f.y, w.z); })`);
    await g(`(() => { window.__w = { min: 9, turned: new Set(), aside: new Set(), n: 0 }; return 1; })()`);
    for (let k = 0; k < 90; k++) { await t.frames(5); await t.L(`(() => { const f = __lulu3d.ctx.foot.pos; for (const p of __cr.C.peds) { if (!p.wasNear || !p.out || p.sit || p.stunt) continue; const d = Math.hypot(p.x - f.x, p.z - f.z); __w.n++; if (d < 0.5) (__w.close || (__w.close = [])).push([${k}, p.id, p.type, +d.toFixed(2), +p.speed.toFixed(1), +(p.sdx || 0).toFixed(2), +(p.sdz || 0).toFixed(2), +p.h.toFixed(1), p.sside | 0]); if (d < __w.min) __w.min = d; if (d < 5 && Math.abs(p.hy || 0) > 0.3) __w.turned.add(p.id); if (p.sdx || p.sdz) __w.aside.add(p.id); } return 1; })()`); }
    const w = await t.L(`({ min: __w.min, turned: __w.turned.size, aside: __w.aside.size, n: __w.n, close: (__w.close || []).slice(0, 6) })`);
    t.check("on Avenue J nobody walks through her, and heads turn", w.n > 100 && w.min > 0.4 && w.turned >= 2, JSON.stringify(w));
    const e = await t.L(`(() => { const T = __lulu3d.ctx.town.debug.S.T, E = T.entries || []; let bad = 0; for (const l of T.lamps) { const k = 2 / 1.6, x = l.x - (l.gx - l.x) * k, z = l.z - (l.gz - l.z) * k; if (E.some(q => Math.hypot(q.x - x, q.z - z) < 2.5)) bad++; } return { doors: E.length, lamps: T.lamps.length, bad }; })()`);
    t.check("a walk to every public building's door, and no lamppost in it", e.doors >= 3 && e.lamps > 10 && e.bad === 0, JSON.stringify(e));
    // the figure: a turned head moves the nose, not the shoulders
    const f = await t.L(`(() => { const r = __cr.C.rigs.woman; if (!r || !r.skinned) return { skip: true }; const S = r.geo.attributes.sp, P = r.geo.attributes.position; let head = 0, low = 0, top = -9, att = 0; for (let i = 0; i < S.count; i++) if (Math.round(S.getY(i)) === 0) { top = Math.max(top, P.getY(i)); } for (let i = 0; i < S.count; i++) if (Math.round(S.getY(i)) === 0) { if (P.getY(i) > top - 0.2) head = Math.max(head, 1 - S.getZ(i)); if (P.getY(i) < top - 0.75) low = Math.max(low, S.getZ(i)); } for (const k in r.geo.attributes) att++; return { head, low, slots: att + 4, w: r.geo.attributes.iHair.itemSize }; })()`);
    t.check("the whole head turns and nothing below the shoulders; no more than the sixteen attributes a card promises", f.skip || (f.head < 0.01 && f.low < 0.01 && f.slots <= 16 && f.w === 4), JSON.stringify(f));
  },
};
