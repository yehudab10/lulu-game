// 💥 a brawl of ten on LOW against the same street quiet: 4 alternated pairs — the frame's own work (ms of JS, draw calls, triangles).
//   NODE_PATH=/opt/node-tools/node_modules node scripts/looktest/ruckusperf.js
const L = require("./lib.js");
(async () => {
  const s = await L.open({ quality: "low", query: ",houseitems,moves,ruckus,crime,law,react&ruckus=1", viewport: { width: 390, height: 220 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await L.timeOfDay(s, "noon");
  await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await s.frames(20);
  // (the engine's own tick, timed: what the brawl adds to a frame's JS; draws from the renderer)
  await s.g(`(() => { const D = ctx.ruckus.debug; D.FORCE.day = false; D.R.force.place = ""; return true; })()`);
  // (the same picture in both halves — the fight's own camera step shows more or less of the street: `free` measures with it)
  if (process.argv[2] !== "free") { const c = await s.g(`(() => { const f = ctx.foot.pos, h = ctx.foot.facing; return { pos: [f.x - Math.sin(h) * 7, 3, f.z - Math.cos(h) * 7], look: [f.x, 1, f.z] }; })()`); await L.pinCamera(s, { pos: c.pos, look: c.look, fov: 58, world: true }); }
  const run = async on => {
    const n = await s.g(`(() => { const D = ctx.ruckus.debug, f = ctx.foot.debug.F; D.clear(); ctx.G.hearts = 3; ctx.G.invT = 99;
      const near = D.offers(f.pos.x, f.pos.z, 400).slice(0, 10).map(o => o.p);
      near.forEach((p, i) => { const a = i / 10 * 6.283, r = 3 + i % 3; p.x = f.pos.x + Math.sin(a) * r; p.z = f.pos.z + Math.cos(a) * r; p.chatT = 60; });
      if (${on}) near.forEach((p, i) => i % 2 ? D.join(p, D.NATURES.bubbe) : D.hitPed(p, D.WEAPONS.pan, 0.9, f.pos)); return D.ACT.length; })()`);
    await s.frames(6);
    const r = await s.g(`new Promise(res => { const i = L3.renderer.info; const t = [], c = [], tr = []; let last = L3.frames, k = 0, t0 = performance.now();
      const step = () => { const f = L3.frames; if (f !== last) { last = f; t.push(performance.now() - t0); c.push(i.render.calls); tr.push(i.render.triangles); t0 = performance.now(); k++; } if (k < 40) requestAnimationFrame(step); else { t.sort((a, b) => a - b); res({ med: t[20], p90: t[36], calls: Math.max(...c), tris: Math.max(...tr), n: ctx.ruckus.debug.ACT.length }); } }; requestAnimationFrame(step); })`);
    return Object.assign(r, { started: n });
  };
  for (let i = 0; i < 4; i++) for (const on of i % 2 ? [true, false] : [false, true]) { const r = await run(on); console.log(on ? "BRAWL" : "quiet", JSON.stringify(r, (k, v) => typeof v === "number" ? +v.toFixed(1) : v)); }
  console.log("errors", s.errors.slice(0, 3)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
