// 🚀 SCHLEP-X in the real game, looked at from where a player stands: node scripts/space/site.js game <outdir> <shots.json | shots as JSON> [quality] [WxH]
//   shots: [{ n: name, t: seconds of the flight (or null: idle), end: "go" | "tip" | "scrub", hour: "noon", cam: [x,y,z], look: [x,y,z] (the site's metres), at: [u, d] (the car on the road) , town: "midwood", own: true (the game's camera) }]
const L = require("../looktest/lib.js"), fs = require("fs"), path = require("path"), [, , , out = "shots", spec = "[]", quality = "medium", size = "1280x720"] = process.argv, list = JSON.parse(fs.existsSync(spec) ? fs.readFileSync(spec, "utf8") : spec), [w, h] = size.split("x").map(Number);
(async () => {
  fs.mkdirSync(out, { recursive: true }); const s = await L.open({ query: "&space=1", quality, viewport: { width: w, height: h }, scale: 1, touch: h > w || w < 1000, enable: "space,roadster,atmos,town,world,homes,life,feel,foot,interiors,bloom,pins,roadevents,highwaylook,banter" });
  const LAP0 = 10305, C = "ctx.space.debug.clock", R = "ctx.space.debug.Site.siteDebug.R"; let town = null; await s.g(`(L3.startRun({ mode: "cruise", quick: true, s: 10100 }), ctx.G.invT = 1e9, ctx.law && ctx.law.hold && ctx.law.hold(36000), ctx.traffic && ctx.traffic.config && 0, true)`); await s.frames(6);
  const road = async (u, d) => { await s.g(`(() => { if (ctx.foot.active) ctx.foot.drive({ own: true, x: 0, z: 0, h: 0 }); const S0 = ${LAP0} + ${u}, p = ctx.world.highway.point(S0, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = S0; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild && ctx.world.prebuild(S0); return true; })()`); }; let here = null, hour = null, clean = false;
  for (const q of list) {
    if (q.town && town !== q.town) { town = q.town; await L.toMidwood(s, q.street || ["Avenue J", 120, 1.75]); }
    if (!q.town) { const at = q.at || [-60, -5.2], k = at.join(); if (k !== here) { here = k; await road(...at); await s.frames(4); await s.until(`${"__lulu3d.ctx.space.debug.Site.siteDebug.R"}.S || ${Math.abs((q.at || [0])[0])} > 700`, "the site", 240000); } }
    if ((q.hour || "noon") !== hour) { hour = q.hour || "noon"; await L.timeOfDay(s, hour); }
    await s.g(`(${C}.force.end = ${JSON.stringify(q.end || "go")}, ${C}.force.rest = ${!!q.rest}, ${C}.force.t = 900 * 1000 + ${q.t == null ? 330 : q.t}, true)`); await s.L(`window.__lookPin && (window.__lookPin.off = true), true`);
    if (q.cam) { const P = await s.g(`(() => { const f = ctx.space.frame(), a = f.w(${q.cam}), b = f.w(${q.look}); return [[a.x, a.y, a.z], [b.x, b.y, b.z]]; })()`); await L.pinCamera(s, { pos: P[0], look: P[1], fov: q.fov || 55, world: true }); if (!clean) { clean = true; await L.clean(s); } }
    else if (q.pin) await L.pinCamera(s, q.pin); await s.frames(q.frames || 5); await L.shot(s, path.join(out, q.n + ".jpg")); const i = await L.info(s); console.log(q.n, JSON.stringify(i), JSON.stringify(await s.g(`({ D: Math.round(${R}.D), longest: +${R}.longest.toFixed(1), phase: ${R}.phase, loud: +(${R}.loud || 0).toFixed(2), sky: !!${R}.sky })`)));
  }
  if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 6).join("\n")); await s.close();
})().catch(e => { console.error(String(e && e.stack || e)); process.exit(1); });
