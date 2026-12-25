// 🚶 WHERE A SIDE STREET ENDS THE SIDEWALK ACROSS FROM IT GOES ON (ci/glowup6; town/build.js › goesOn): a square of lawn as wide as the side street lay in the middle of Avenue J's sidewalk.
// Asked of the ground itself, straight down: at every T there is sidewalk over the grass; at every crossing each road that does go on is still asphalt, never paved over. Midwood, Tel Aviv, Coney Island.
module.exports = {
  name: "towncorners", viewport: { width: 320, height: 200 }, query: "&enable=town,world,telaviv,coney,jerusalem,abroad", save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "driving", 60000)) return;
    for (const [id, least] of [["midwood", 12], ["telaviv", 6], ["coney", 3]]) {
      if (!await g(`!!ctx.town.towns["${id}"]`)) { t.check(`${id} is there`, false); continue; }
      await g(`(ctx.town.load("${id}"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("${id}")`, id + " models", 120000)) return;
      await g(`(ctx.town.enter({ town: "${id}", speed: 0 }), true)`); if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in " + id, 90000)) return; await t.frames(6);
      const r = await g(`(() => { const T = ctx.THREE, P = ctx.town.debug.PL, S = ctx.town.debug.S.T, rc = new T.Raycaster(), D = new T.Vector3(0, -1, 0), G = (S.ground || []).filter(m => m.visible !== false), W = ctx.town.plan.world;
        const top = (x, z) => { const w = W(x, z); rc.set(new T.Vector3(w.x, 1.2, w.z), D); const h = rc.intersectObjects(G, true)[0]; return h ? +h.point.y.toFixed(3) : null; };
        const on = (o, x, z, m) => { const q = o.axis === "ns" ? [z, o.c - x] : o.axis === "ew" ? [x, z - o.c] : [(x - o.px) * o.ux + (z - o.pz) * o.uz, (x - o.px) * o.rx + (z - o.pz) * o.rz]; return Math.abs(q[1]) < m && q[0] > o.a0 + 1 && q[0] < o.a1 - 1; };
        const spot = (st, a, d) => st.axis === "ns" ? [st.c - d, a] : st.axis === "ew" ? [a, st.c + d] : [st.px + st.ux * a + st.rx * d, st.pz + st.uz * a + st.rz * d];
        const holes = [], paved = []; let tees = 0, roads = 0;
        for (const st of P.STREETS) if (!st.boulevard) for (const c of st.cross) { const o = P.STREETS[c.node.ns === st.id ? c.node.ew : c.node.ns]; if (o.boulevard) continue;
          for (const side of [-1, 1]) { const [x, z] = spot(st, c.a, side * (st.outer + 0.9)), [x2, z2] = spot(st, c.a, side * (st.outer + 4)), y = top(x, z), road = P.STREETS.some(q => q !== st && on(q, x2, z2, q.curb - 0.5));
            if (road) { roads++; if (y != null && y > 0.043 && y < 0.05) paved.push([st.name, Math.round(c.a), side, y]); } else if ((S.tees || []).some(k => k.st === st.id && k.a === c.a && k.side === side)) { tees++; if (!(y > 0.04)) holes.push([st.name, Math.round(c.a), side, y]); } } }
        return { tees, roads, holes, paved, ground: G.length }; })()`);
      t.check(`${id}: sidewalk across from every street that ends (${r.tees})`, r.tees >= least && !r.holes.length, JSON.stringify(r)); t.check(`${id}: every road that goes on is still a road (${r.roads})`, r.roads > 0 && !r.paved.length, JSON.stringify(r.paved));
      await g(`(ctx.town.leave("reset"), true)`); await t.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "out", 30000); await t.frames(6);
    }
  },
};
