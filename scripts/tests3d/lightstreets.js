// 🔎 Small pieces far off (features/town/detail.js) + the faces nobody can see (jerusalem/geo.js), ci/polish-away: the street keeps
// every wall and every shadow one would miss, all of it stands when she's near, and the busy streets of Israel stay under their budget.
// (checked: the STREET — buildings, props, their shadows —, which is the same every time: 95k in Tel Aviv, 66k in Jerusalem since only the cells in view are drawn (190–206k before that, about 290k at first). The whole picture
//  swings by ± 20k with who walks by: printed only. Its goal is 300k; 2026-12-23: 324–365k, and 257–273k with ci/polish-home's lighter people)
const STREET = 130000;
module.exports = {
  name: "lightstreets",
  query: "&enable=town,foot,homes,atmos,cars,abroad,jerusalem,telaviv",
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.L(`Promise.all([import("./js/features/town/detail.js"), import("./js/models.js"), import("./js/features/telaviv/apts.js"), import("./js/features/jerusalem/apts.js"), import("three"), import("./js/features/jerusalem/geo.js")]).then(([D, M, T, J, H, G]) => { window.D = D; window.X = { M, T, J, H, G }; })`);
    // ── no hole in a house: every block still has its whole front wall and its sides ──
    const holes = await t.L(`(() => { const out = [], { M, T, J } = window.X;
      for (const [k, s] of [...Object.entries(T.BLOCKS), ...Object.entries(J.APTS)]) { const w = M.models[k].children.find(m => /Walls$/.test(m.name)), P = w.geometry.attributes.position.array, N = w.geometry.attributes.normal.array, A = { front: 0, back: 0, left: 0, right: 0 };
        for (let i = 0; i < P.length; i += 9) { const ax = P[i + 3] - P[i], ay = P[i + 4] - P[i + 1], az = P[i + 5] - P[i + 2], bx = P[i + 6] - P[i], by = P[i + 7] - P[i + 1], bz = P[i + 8] - P[i + 2], a = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) / 2;
          if (Math.abs(P[i + 2] - s.d / 2) < 0.01 && N[i + 2] > 0.9) A.front += a; if (Math.abs(P[i + 2] + s.d / 2) < 0.01 && N[i + 2] < -0.9) A.back += a; if (Math.abs(P[i] - s.w / 2) < 0.01 && N[i] > 0.9) A.right += a; if (Math.abs(P[i] + s.w / 2) < 0.01 && N[i] < -0.9) A.left += a; }
        const h = s.floors * 3; if (A.front < s.w * h * 0.95 || A.back < s.w * h * 0.95 || A.left < s.d * h * 0.95 || A.right < s.d * h * 0.95) out.push(k + JSON.stringify(A)); }
      return out; })()`);
    t.check("every house in Israel has its four outer walls", holes.length === 0, holes.join(" "));

    // ── a street corner by hand: a house, a lamp post, a rail, somebody at a table ──
    const own = await t.L(`(() => { const { G, H } = window.X, P = new G.Parts(), grp = new H.Group();
      P.box(20, 12, 12, 0, 6, 0, "#fff"); P.box(0.12, 6, 0.12, 14, 3, 0, "#222"); for (let i = 0; i < 80; i++) P.box(0.04, 0.9, 0.04, -9 + i * 0.2, 5, 7, "#333"); for (let i = 0; i < 6; i++) G.person(P, 12 + i, 8, 0, { seed: i });
      const [m] = P.build(grp, G.mats()), g = m.geometry, k0 = g.attributes.position.count, key = (I, k) => [I ? I[k] : k, I ? I[k + 1] : k + 1, I ? I[k + 2] : k + 2].join(), n = g.attributes.position.count, before = new Set(); for (let k = 0; k < n; k += 3) before.add(key(null, k));
      const d = window.D.sortDetail(m), I = g.index.array, after = new Set(); let AT = 10; for (let k = 0; k < (g.userData.real || I.length); k += 3) after.add(key(I, k));
      const drawn = () => { const R = window.D.rangesAt(m, AT), P = g.attributes.position.array, box = { person: 0, head: 0, post: 0, rail: 0 }; for (let q = 0; q < R.length; q += 2) for (let k = R[q]; k < R[q + 1]; k += 3) { const v = I[k] * 3, x = P[v], y = P[v + 1], z = P[v + 2]; if (z > 7.4 && x > 11) { box.person++; if (y > 1.55) box.head++; } else if (Math.abs(x - 14) < 0.1 && Math.abs(z) < 0.1) box.post++; else if (z > 6.9 && z < 7.1) box.rail++; } return box; };
      const out = { same: before.size === after.size && [...before].every(k => after.has(k)) }; out.near = drawn(); AT = 90; out.far = drawn(); AT = 150; out.farther = drawn(); AT = "sun"; out.sun = drawn(); out.back = [g.drawRange.start, g.drawRange.count, k0]; g.dispose(); return out; })()`);
    t.check("putting the pieces in order loses none and doubles none", own.same);
    t.check("near: all of it is drawn", own.near.rail > 0 && own.near.person > 0 && own.near.post > 0, JSON.stringify(own.near));
    t.check("90 m off: the rail's bars go; the lamp post and the people stay, with their heads", own.far.rail === 0 && own.far.post === own.near.post && own.far.person > own.near.person * 0.6 && own.far.head === own.near.head, JSON.stringify(own.far));
    t.check("in the sun's shadow: people and the post, not the bars of a rail up on a wall", own.sun.rail === 0 && own.sun.post > 0 && own.sun.person > own.near.person * 0.6, JSON.stringify(own.sun));
    t.check("150 m off, from its lighter list: the post and all six people still stand, with fewer triangles", own.farther.post > 0 && own.farther.head > 0 && own.farther.person > 0 && own.farther.person < own.far.person, JSON.stringify([own.far, own.farther]));
    t.check("…and whoever else looks at the mesh sees all of it", own.back[0] === 0 && own.back[1] === own.back[2], JSON.stringify(own.back));

    // ── the real streets, every triangle of a picture counted (the shadow pass too; per picture: the fast clock doesn't draw every frame) ──
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "a run", 60000);
    await g(`(() => { const r = L3.renderer, o = r.renderBufferDirect; window.__by = {}; window.__st = {}; r.renderBufferDirect = function (c, s, q, m, ob, gr) { if (ob.isMesh) { const f = r.info.render.frame; const all = q.index ? q.index.count : q.attributes.position.count; const n = (gr ? gr.count : Math.min(all - q.drawRange.start, q.drawRange.count)) / 3 * (ob.isInstancedMesh ? ob.count : 1); window.__by[f] = (window.__by[f] || 0) + n; if (/^Jlm_/.test(ob.name) || (!ob.name && ob.parent && /^Town:/.test(ob.parent.name))) window.__st[f] = (window.__st[f] || 0) + n; } return o.apply(this, arguments); }; return true; })()`);
    for (const [id, name, st] of [["telaviv", "Tel Aviv", "Rothschild Blvd"], ["jerusalem", "Jerusalem", "Strauss St"]]) {
      await g(`(ctx.town.load("${id}"), true)`); await t.until(`__lulu3d.ctx.town.loaded("${id}")`, id, 180000);
      await g(`(ctx.town.active && ctx.town.leave("warp"), ctx.town.enter({ town: "${id}", speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}" && !__lulu3d.ctx.town.transitioning`, "in " + id, 90000);
      await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
      t.check(`${name}: its pieces are in order soon after she's there`, await t.until(`!window.D.debug.busy && [...window.D.debug.LIVE].some(m => m.userData.detail)`, "sorted", 60000));
      let worst = 0, all = 0; for (const dir of [1, -1]) { await g(`(ctx.town.debug.place("${st}", (() => { const q = ctx.town.towns["${id}"].streets.find(q => q.name === "${st}"); return (q.a0 + q.a1) / 2; })(), 1.75, 0, ${dir}), true)`); await t.frames(16);
        const n = await g(`(window.__by = {}, window.__st = {}, true)`) && (await t.until(`Object.keys(window.__by).length > 2`, "three pictures", 20000), await g(`[Math.max(...Object.values(window.__st)), Math.max(...Object.values(window.__by))]`)); worst = Math.max(worst, n[0]); all = Math.max(all, n[1]); }
      t.check(`${name}, ${st}, MEDIUM: the street itself under ${STREET / 1000}k triangles a picture, shadows and all`, worst > 50000 && worst < STREET, `${Math.round(worst / 1000)}k; with the people and the cars ${Math.round(all / 1000)}k`);
    }
    const n0 = await t.L(`window.D.debug.LIVE.size`); await g(`(ctx.town.leave("warp"), true)`); await t.frames(30);
    t.check("a place that's gone is let go of", await t.L(`[...window.D.debug.LIVE].every(m => m.parent)`), n0 + " meshes");
  },
};
