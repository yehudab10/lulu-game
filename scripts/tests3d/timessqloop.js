// 🚕 TIMES SQUARE-ISH: ALWAYS A WAY THROUGH (ci/timessq2). A driver goes all the way round the bow-tie with everything on (the stream, the vans, the bus,
// the people crossing), and on every frame nobody is under her car and no two cars are in each other. Here with the stream; timessqloop2: against it.
const tsq = require("../lib/tsq.js"), q0 = tsq({});
module.exports = Object.assign({ name: "timessqloop", query: q0.Q + ",cityhall,law,banter", async run(t) {
  const g = t.game, q = tsq(t); if (!await q.there(-78.25, 214, 0)) return;
  await g(`(window.ctx = ctx, window.L3 = L3, window.TR = ctx.timessq.debug.traffic, true)`);
  if (!await t.until(`TR.cars.length > 15 && TR.vans.length === 3`, "the stream is there", 30000)) return;
  const DIRS = t.LOOP || [1];
  // ── every step of every frame: does a car touch a person, a car touch a car? ──
  await g(`(() => { const o = ctx.manhattan.origin, W = window.__w = { inside: 0, worst: 9, cars: 0, n: 0, maxStand: 0 }; const f = () => { requestAnimationFrame(f); if (!ctx.timessq.in(20)) return; W.n++;
    const sets = null, all = window.__people || []; const car = ctx.car, s = Math.sin(car.h), c = Math.cos(car.h);
    for (const p of all) { const dx = p.x - (car.pos.x - o.x), dz = p.z - (car.pos.z - o.z), F = dx * s + dz * c, l = dx * c - dz * s; if (Math.abs(F) < 2.15 && Math.abs(l) < 0.92) { W.inside++; W.who = [p.x, p.z, F, l]; } }
    for (const S of TR.cars) if (!S.gone) for (const Q of TR.cars) if (Q !== S && !Q.gone && Math.hypot(S.x - Q.x, S.z - Q.z) < 1.7) { W.cars++; W.pair = [S.p, S.j, Q.p, Q.j, S.side, Q.side]; } }; requestAnimationFrame(f); return true; })()`);
  await g(`(ctx.timessq.debug.crowd.watch = window.__people = [], true)`);
  // ── round the loop, both ways, with everything on: a driver who steers at points and brakes for what's ahead of her ──
  const K = 66 / 130, ax = z => -80 + (z - 330) * K, SEC = Math.hypot(1, K);
  const way = dir => { const r = [], bw = (z, d) => [-80 - d, z], av = (z, d) => [ax(z) - d * SEC, z]; // d = metres right of the middle, going north
    if (dir > 0) { for (let z = 222; z <= 428; z += 6) r.push(bw(z, 1.9)); r.push([-74, 441.7], [-40, 441.7], [-30, 440]); for (let z = 428; z >= 214; z -= 6) r.push(av(z, -1.9)); r.push([-138, 202], [-110, 201.8], [-90, 201.8], [-82, 208]); }
    else { r.push([-90, 198.2], [-125, 198.2], [-135, 198.4], [-140.5, 201.5], [-141.5, 206]); for (let z = 212; z <= 428; z += 6) r.push(av(z, 1.9)); r.push([-28.6, 434], [-31.5, 438], [-38, 438.2], [-44, 438.2], [-70, 438.2], [-77, 432]); for (let z = 424; z >= 214; z -= 6) r.push(bw(z, -1.9)); r.push([-80, 200]); } return r; };
  await g(`(() => { const D = window.__drv = { on: false, pts: [], i: 0, t: 0, dodge: 0 }, o = ctx.manhattan.origin, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    const block = (x, z) => { for (const v of TR.vans) if (!v.gone && Math.hypot(v.v.x - x, v.v.z - z) < 1.95) return 1; for (const S of TR.cars) if (!S.gone) for (const k of [-0.6, 0, 0.6]) if (Math.hypot(S.x + Math.sin(S.h) * S.half * k * 1.4 - x, S.z + Math.cos(S.h) * S.half * k * 1.4 - z) < 2.05) return 2; return 0; };
    ctx.debugDrive = () => { if (!D.on) return; const car = ctx.car, x = car.pos.x - o.x, z = car.pos.z - o.z; while (D.i < D.pts.length - 1 && Math.hypot(D.pts[D.i][0] - x, D.pts[D.i][1] - z) < 4.6) D.i++;
      const p = D.pts[D.i], q = D.pts[Math.min(D.i + 1, D.pts.length - 1)]; if (D.i === D.pts.length - 1 && Math.hypot(p[0] - x, p[1] - z) < 8) { D.on = false; D.done = true; return; }
      // round what stands there: toward the middle of the road, as far as it takes; behind a car that's moving she waits, for a while
      const h0 = Math.atan2(p[0] - x, p[1] - z); let h = h0, v = 7, side = 0; const s = Math.sin(h), c = Math.cos(h); let hit = 0; for (let m = 3; m <= 9 && !hit; m += 1.5) hit = block(x + s * m, z + c * m); 
      if (hit) { for (const k of [1.6, 2.4, 3.2, 4, -1.6, -2.4]) { let ok = true; for (let m = 2.5; m <= 10 && ok; m += 1.5) { const lx = x + s * m + c * k, lz = z + c * m - s * k; if (block(lx, lz)) ok = false; } if (ok) { side = k; break; } } if (side) h = Math.atan2(s * 7 + c * side, c * 7 - s * side), v = 4; else v = 0; }
      // (nose to nose with somebody who won't: back up a little, like anybody)
      // (held against something she can't see from here — a parked car's corner — counts as standing too)
      if ((D.k = (D.k || 0) + 1) % 240 === 0) { if (D.lx != null && Math.hypot(D.lx - x, D.lz - z) < 0.6) D.still = 999; D.lx = x; D.lz = z; }
      if (D.still > 240) { D.back = 70; D.still = 0; } if (D.back > 0) { D.back--; car.h += Math.max(-0.02, Math.min(0.02, wrap(h0 - car.h) * 0.1)); car.vx = -Math.sin(car.h) * 2; car.vz = -Math.cos(car.h) * 2; car.vF = -2; return; }
      const e = wrap(h - car.h); car.h += Math.max(-0.07, Math.min(0.07, e * 0.25)); if (Math.abs(e) > 0.7) v = Math.min(v, 3); const sp = Math.min(v, Math.hypot(car.vx, car.vz) + 0.3); car.vx = Math.sin(car.h) * sp; car.vz = Math.cos(car.h) * sp; car.vF = sp; D.still = sp < 0.3 ? (D.still || 0) + 1 : 0; D.maxStill = Math.max(D.maxStill || 0, D.still); };
    ctx.hookDrive = true; return true; })()`);
  await t.L(`import("./js/core/ctx.js").then(m => { m.hook("controls", () => { ctx.debugDrive && ctx.debugDrive(); }, 1); return true; })`);
  for (const dir of DIRS) {
    await t.until(`!TR.cars.some(S => Math.hypot(S.x + 80, S.z - 212) < 16)`, "a gap to start in", 60000);
    await g(`(ctx.manhattan.debug.go({ x: ${dir > 0 ? -81.9 : -78}, z: ${dir > 0 ? 214 : 206}, h: ${dir > 0 ? 0 : Math.PI} }, 0), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`); await t.frames(6);
    await g(`(Object.assign(__drv, { on: true, done: false, i: 0, still: 0, maxStill: 0, pts: ${JSON.stringify(way(dir))}, t0: TR.t }), __w.inside = 0, __w.cars = 0, true)`);
    const ok = await t.until(`__drv.done`, `round the loop ${dir > 0 ? "with" : "against"} the stream`, 240000), r = await g(`({ i: __drv.i, n: __drv.pts.length, x: ctx.car.pos.x - ctx.manhattan.origin.x, z: ctx.car.pos.z - ctx.manhattan.origin.z, s: TR.t - __drv.t0, w: __w, hearts: ctx.G.lives, stats: TR.stats, dodged: ctx.timessq.debug.crowd.dodged, still: __drv.maxStill, near: __drv.done ? 0 : [...L3.ctx.traffic.cars].filter(c => Math.hypot(c.x - ctx.car.pos.x, c.z - ctx.car.pos.z) < 26).map(c => [c.kind, +(c.x - ctx.manhattan.origin.x).toFixed(1), +(c.z - ctx.manhattan.origin.z).toFixed(1), +c.h.toFixed(2), +c.speed.toFixed(1), c.data.tsq ? [+c.data.tsq.lag.toFixed(1), +c.data.tsq.stood.toFixed(1), !!c.data.tsq.pass, c.data.tsq.waited] : c.data.town ? c.data.town.mode : ""]) })`);
    t.check(`she gets all the way round ${dir > 0 ? "with the stream" : "the other way"}`, ok, JSON.stringify(r)); t.check(`…and nobody was ever under her car, and no two cars in each other`, !r.w.inside && !r.w.cars && r.w.n > 50, JSON.stringify(r.w));
  }
  t.check("nothing threw", !(await q.err()), await q.err());
} }, q0.save("medium"));
