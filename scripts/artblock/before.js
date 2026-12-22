// One block of Avenue J (roadmap 91): photographs the block from fixed cameras — the same spot, hour and seed for every run.
//   NODE_PATH=/opt/node-tools/node_modules node scripts/artblock/before.js <outdir> [query] [tier] [cams] [times]
const path = require("path"), fs = require("fs");
const L = require("../looktest/lib.js");
const CAMS = require("./cams.js");
(async () => {
  const [out, q = "", tier = "medium", cams = "", times = "noon"] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const s = await L.open({ query: q, quality: tier, viewport: { width: 844, height: 390 }, scale: 2 });
  await L.toMidwood(s, ["Avenue J", CAMS.CAR[0], CAMS.CAR[1]]);
  await L.clean(s);
  if (q.includes("artblock=1")) await s.until("__lulu3d.ctx.artblock && __lulu3d.ctx.artblock.ready", "artblock", 240000);
  await s.L(require("./pop.js").pop(16)); await s.frames(12);
  for (const t of times.split(",")) {
    const rain = t === "rain";
    await L.timeOfDay(s, rain ? "noon" : t);
    if (rain) { await s.g(`(ctx.atmos.debug.weather("rain", 1, true), true)`); await s.frames(60); }
    for (const [c, cam] of Object.entries(CAMS.VIEWS)) {
      if (cams && !cams.split(",").includes(c)) continue;
      const O = await s.g(`(() => { const o = ctx.town.debug.PL.town ? 0 : 0; return o; })()`);
      const w = await s.L(`import("/3d/js/features/town/plan.js").then(m => { const f = (x, z) => { const o = {}; const r = m.toWorld(x, z, o) || o; return [r.x, r.z]; }; return [f(${cam.pos[0]}, ${cam.pos[2]}), f(${cam.look[0]}, ${cam.look[2]})]; })`);
      await L.pinCamera(s, { pos: [w[0][0], cam.pos[1], w[0][1]], look: [w[1][0], cam.look[1], w[1][1]], fov: cam.fov || 55, world: true });
      await s.frames(6);
      await L.shot(s, path.join(out, `${tier}-${t}-${c}.png`));
      console.log(c, JSON.stringify(await L.info(s)));
    }
  }
  if (s.errors.length) console.log("ERRORS", s.errors.slice(0, 4));
  await s.close();
})().catch(e => { console.error(e); process.exit(1); });
