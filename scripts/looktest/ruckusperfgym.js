// 🥊 LOW's speed: a bout in the gym against the same room with nobody in the ring, and ONE street fight against the same street quiet. Alternated pairs, the
// camera pinned to the same picture in both halves. ms a frame (whole frame, software GL: compare the halves, not the number), draw calls, triangles.
//   node scripts/looktest/ruckusperfgym.js gym|fight [pairs]
const L = require("./lib.js");
(async () => {
  const [what = "gym", pairs = "4"] = process.argv.slice(2);
  const s = await L.open({ quality: "low", query: ",houseitems,moves,ruckus,crime,law,react&ruckus=1", viewport: { width: 390, height: 220 }, scale: 1 });
  await L.toMidwood(s, ["Avenue J", 150, 1.75]); await L.timeOfDay(s, "noon"); await s.g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.foot.start("droveOff"), true)`);
  await s.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await s.frames(20);
  await s.g(`(ctx.ruckus.debug.FORCE.day = false, ctx.ruckus.debug.R.force.place = "", true)`);
  if (what === "gym") { await s.g(`(ctx.interiors.ruckusgym.enter({ exit() { } }), true)`); await s.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "in the gym", 60000); await s.frames(20); }
  else { const c = await s.g(`(() => { const f = ctx.foot.pos, h = ctx.foot.facing; return { pos: [f.x - Math.sin(h) * 7, 3, f.z - Math.cos(h) * 7], look: [f.x, 1, f.z] }; })()`); await L.pinCamera(s, { pos: c.pos, look: c.look, fov: 58, world: true }); }
  const set = on => s.g(what === "gym" ? `(() => { const Y = ctx.ruckus.gym, rt = window.__interiors.room; if (${on}) { if (!Y.bout.on) Y.start(rt, Y.FOES[0], () => { }); } else if (Y.bout.on) Y.end("left"); return Y.bout.on; })()`
    : `(() => { const D = ctx.ruckus.debug, f = ctx.foot.pos; D.clear(); ctx.G.hearts = 3; ctx.G.invT = 0; if (${on}) { const p = D.offers(f.x, f.z, 400)[0].p; p.x = f.x + 1; p.z = f.z + 1; D.join(p, Object.assign({}, D.NATURES.bubbe, { hits: 99 })); } return D.ACT.length; })()`);
  const sum = { true: [], false: [] };
  for (let i = 0; i < +pairs; i++) for (const on of i % 2 ? [true, false] : [false, true]) {
    const st = await set(on); await s.frames(what === "gym" ? 25 : 8);
    const r = await s.g(`new Promise(res => { const I = L3.renderer.info, t = [], c = [], tr = []; let last = L3.frames, k = 0, t0 = performance.now(); const step = () => { const f = L3.frames; if (f !== last) { last = f; t.push(performance.now() - t0); c.push(I.render.calls); tr.push(I.render.triangles); t0 = performance.now(); k++; } if (k < 60) requestAnimationFrame(step); else { t.sort((a, b) => a - b); res({ med: t[30], p90: t[54], calls: Math.max(...c), tris: Math.max(...tr) }); } }; requestAnimationFrame(step); })`);
    sum[on].push(r.med); console.log(on ? "FIGHT" : "quiet", st, JSON.stringify(r, (k, v) => typeof v === "number" ? +v.toFixed(1) : v));
  }
  const m = a => a.reduce((x, y) => x + y, 0) / a.length; console.log(what, "mean of medians: quiet", m(sum.false).toFixed(1), "fight", m(sum.true).toFixed(1), "errors", s.errors.slice(0, 3)); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
