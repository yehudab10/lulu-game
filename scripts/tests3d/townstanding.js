// 🚏 What stands on a sidewalk stops her on foot (town/walls.js › Posts, town/standing.js), and only her: the obstacles the cars, the crowd and the camera
// ask know nothing of it. 🎥 …and beside a house front, looking along it, no wall comes between the lens and her (town/walls.js › Walls): fixed looks in
// Midwood that had one, against the town's own triangles. No building stands in a street of any town she walks here.
const S = require("../lib/doorsweep.js");
const LOOKS = [[-174.6, 21.1, 2], [-66.3, 28.5, 18], [14.6, 6.3, 29], [15.2, 76.7, 19], [15.2, 76.7, 29], [15.2, 76.7, 30], [74.8, 110, 2], [74.8, 110, 3], [74.8, 110, 13], [75.1, 76.7, 3]];          // [x, z] in the town's frame, the look k × π/16 + 0.05
module.exports = {
  name: "townstanding", viewport: { width: 390, height: 844 }, query: "&enable=world,town,foot,homes,interiors,atmos,useit,tamper", save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await S.waitFor(t, `L3.state === "playing" || L3.state === "footRun"`, 900)) return void t.check("a run", false);
    for (const town of ["midwood", "lakewood"]) {
      if (!t.check(`on foot in ${town}`, await S.intoTown(t, town))) continue;
      await g(`(ctx.G.invT = 1e6, ctx.law.hold(1e6), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
      await S.waitFor(t, `ctx.town.postsCut.idle`, 900);
      const n = await g(`({ town: ctx.town.built.posts.list.length, others: ctx.town.postsCut.n })`); t.check(`${town}: its small standing things are known (${n.town}, ${n.others} of other features)`, n.town > 1500 && n.others > 8, JSON.stringify(n));
      // she walks at a thing that stands by itself (a pole, a sign, a bin): she never gets past its middle. (put a step off it, on a side with room, six of them all over town)
      const walk = await g(`(() => { const T = ctx.town.built, L = T.posts.list, free = (x, z) => !T.near(x, z).some(c => !c.off && Math.hypot(c.x - x, c.z - z) < c.r + 0.5), out = [];
        for (let i = 0; i < L.length && out.length < 6; i += 5) { const b = L[i]; if (b.off || b.top < 0.9 || L.some(p => p !== b && Math.abs(p.x - b.x) < 2.2 && Math.abs(p.z - b.z) < 2.2)) continue;
          for (let a = 0; a < 6.28; a += 0.52) { const x = b.x + Math.sin(a) * 1.5, z = b.z + Math.cos(a) * 1.5; if (free(x, z) && free(b.x, b.z) && free(b.x - Math.sin(a), b.z - Math.cos(a))) { out.push({ x, z, dx: -Math.sin(a), dz: -Math.cos(a) }); break; } } }
        return out; })()`);
      const went = []; for (const w of walk) { await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${w.x}, 0, ${w.z}); return true; })()`); await t.frames(2); let min = 9; for (let i = 0; i < 8; i++) { await g(`(() => { const F = ctx.foot.debug.F; F.pos.x += ${w.dx} * 0.17; F.pos.z += ${w.dz} * 0.17; return true; })()`); await t.frames(1); min = Math.min(min, await g(`(() => { const F = ctx.foot.debug.F, x = ${w.x} + ${w.dx} * 1.5, z = ${w.z} + ${w.dz} * 1.5; return Math.hypot(F.pos.x - x, F.pos.z - z); })()`)); } went.push(+min.toFixed(2)); }
      t.check(`${town}: she can't walk through a pole, a sign, a bin`, went.length >= 4 && went.every(d => d > 0.28), JSON.stringify(went));
      const inStreet = await g(`(() => { const T = ctx.town.built, all = new Set([...T.walls.grid.values()].flat()), bad = []; for (const b of all) { if (b.W.x1 - b.W.x0 < 9 || b.W.z1 - b.W.z0 < 5) continue; for (const s of ctx.town.plan.STREETS) { const ex = b.x - s.px, ez = b.z - s.pz, u = ex * s.ux + ez * s.uz, v = ex * s.rx + ez * s.rz; if (u > s.a0 && u < s.a1 && Math.abs(v) < s.curb) bad.push(s.name + " " + b.x.toFixed(0) + "," + b.z.toFixed(0)); } } return { n: all.size, bad }; })()`);
      t.check(`${town}: no building stands in a street`, inStreet.n > 60 && inStreet.bad.length === 0, JSON.stringify(inStreet));
      if (town !== "midwood") continue;
      const hid = []; for (const [lx, lz, k] of LOOKS) {
        await g(`(() => { const w = ctx.town.debug.world(${lx}, ${lz}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); return true; })()`); await t.frames(3);
        const r = await t.L(`Promise.all([import("three"), import("./js/features/foot/jump.js")]).then(([T3, J]) => { const ctx = __lulu3d.ctx, F = ctx.foot.debug.F, w = ctx.town.debug.world(${lx}, ${lz}), a = ${k} * Math.PI / 16 + 0.05 + ctx.town.plan.ROT, cp = Math.cos(0.29), sp = Math.sin(0.29), dx = -Math.sin(a) * cp, dz = -Math.cos(a) * cp, tg = new T3.Vector3(w.x, 1.2, w.z);
          const c = J.camClip(F, tg, dx, sp, dz, 6.6), d = typeof c === "number" ? c : c.d, eye = new T3.Vector3(w.x + dx * d, 1.2 + sp * d, w.z + dz * d), root = ctx.town.built.root, rc = new T3.Raycaster(); rc.camera = ctx.camera; let n = 0;
          for (const q of [0, 0.25, -0.25]) { const at = new T3.Vector3(w.x + Math.cos(a) * q, 1.1, w.z - Math.sin(a) * q), v = at.clone().sub(eye), L = v.length(); rc.set(eye, v.normalize()); rc.near = 0.02; rc.far = L - 0.02;
            const hit = root.children.filter(m => m.isMesh && m.geometry.attributes.color).flatMap(m => { const o = []; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); m.raycast(rc, o); return o; }).filter(h => h.face && h.object.geometry.attributes.color.getX(h.face.a) < 3.5); if (hit.length) n++; }
          return { d: +d.toFixed(2), n }; })`); if (r.n >= 2) hid.push([lx, lz, k, r.d]); }
      t.check("beside a house front no wall comes between the lens and her", hid.length === 0, JSON.stringify(hid));
    }
  },
};
