// ⏱️ TIMES SQUARE-ISH AGAINST GELT STREET (ci/timessq; the plan's bar: no slower on LOW and MEDIUM): she stands on the plaza, then on Gelt St, four
// times each by turns; the same page, the same sky, every frame timed by itself (update + draw + gl.finish). TS_TIER=low|medium, TS_WHEN=noon|night|rain,
// TS_PAIRS=4. In software WebGL the pixels cost far more than on a phone and the draws far less: read the draws + triangles beside the times.
// TS_ADS=0: without the companies' ads + Mordy (ci/adspend).
// Without TS_SPEED=1 it only checks the counts (a timing on a shared machine is no verdict).
const tsq = require("../lib/tsq.js"), q0 = tsq({}), RUN = !!process.env.TS_SPEED, TIER = process.env.TS_TIER || "low", WHEN = process.env.TS_WHEN || "noon", PAIRS = RUN ? +(process.env.TS_PAIRS || 4) : 1;
module.exports = Object.assign({ name: "timessqspeed", fast: false, viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, query: q0.Q + (process.env.TS_ADS === "0" ? "" : ",adspend"), async run(t) {
  const g = t.game, q = tsq(t);
  if (!await q.there() || !await q.foot(-100, 246, 0)) return;
  await q.sky(WHEN === "rain" ? "night" : WHEN, WHEN === "rain" ? 0.9 : 0); await t.until(`__lulu3d.ctx.timessq.debug.T.X.ready()`, "painted", 20000);
  const PLACES = { square: [[-100, 246, 0], [-73, 262, 0], [-96, 214, 0.2]], gelt: [[-40, -106.5, 1.5708], [20, -106.5, 1.5708], [60, -93, -1.5708]] };
  const measure = n => t.L(`new Promise(res => { const c = __lulu3d.ctx, r = c.renderer, gl = r.getContext(), px = new Uint8Array(4), out = [], info = { calls: 0, tris: 0 }; let k = 0; const o = r.render, R0 = c.rawRender || o; let cost = 0;
    r.render = function (s, cam) { const a = performance.now(); o.call(r, s, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (s === c.scene) { cost = performance.now() - a; info.calls = r.info.render.calls; info.tris = r.info.render.triangles; if (k++ > 1) out.push(cost); } if (out.length >= ${n}) { delete r.render; if (r.render !== o) r.render = o; out.sort((x, y) => x - y); res({ ms: +out[out.length >> 1].toFixed(1), calls: info.calls, tris: info.tris }); } }; })`);
  // TS_PROF=1: the plaza with one thing at a time taken out, by turns — where the time goes
  if (process.env.TS_PROF) { const OFF = { all: "", screens: "TimesSqScreens", crowd: "TimesSqCrowd", walls: "TimesSqPlace", glow: "TimesSqGlow", ball: "TimesSqBall", halo: "TimesSqGlow_halo", sheet: "TimesSqGlow_ground", windows: "TimesSq_nightWindows", town: "Town:manhattan" }, out = {}; for (let i = 0; i < 3; i++) for (const [k, n] of Object.entries(OFF)) {
      await g(`(() => { const o = ${JSON.stringify(n)} && ctx.scene.getObjectByName(${JSON.stringify(n)}); window.__hid = o; if (o) o.layers.set(5), o.traverse(c => c.layers.set(5)); return true; })()`); const m = await measure(5); (out[k] = out[k] || []).push(m); await g(`(window.__hid && window.__hid.traverse(c => c.layers.set(0)), true)`); }
    for (const [k, v] of Object.entries(out)) { const s = v.map(x => x.ms).sort((a, b) => a - b); if (k === "all") console.log("   crowd without " + await t.L(`import("./js/features/timessq/crowd.js").then(m => JSON.stringify([m.CROWD.stats, ...Object.values(m.CROWD.sets()).map(R => [R.tris, R.midTris, R.n, R.nMid])]))`)); console.log(`   ${TIER} ${WHEN} without ${k}: ${s[1]} ms  (${s.join(" ")})  ${v[0].calls} draws ${v[0].tris} tris`); } return; }
  const res = { square: [], gelt: [] };
  for (let p = 0; p < PAIRS; p++) for (const w of p % 2 ? ["gelt", "square"] : ["square", "gelt"]) for (const at of PLACES[w].slice(0, RUN ? 2 : 1)) { await q.put(...at); await t.frames(RUN ? 7 : 20); res[w].push(await measure(RUN ? 7 : 3)); }
  const med = (a, k) => { const v = a.map(x => x[k]).sort((x, y) => x - y); return v[v.length >> 1]; }, line = w => `${w}: ${med(res[w], "ms")} ms · ${med(res[w], "calls")} draws · ${med(res[w], "tris")} triangles`;
  console.log(`   ${TIER} ${WHEN}   ${line("square")}   |   ${line("gelt")}   ${RUN ? JSON.stringify(res.square.map(x => x.ms)) + JSON.stringify(res.gelt.map(x => x.ms)) : ""}`);
  t.check("no more draws or triangles than Gelt Street has", med(res.square, "calls") <= med(res.gelt, "calls") * 1.1 && med(res.square, "tris") <= med(res.gelt, "tris") * 1.15, line("square") + " | " + line("gelt"));
  if (RUN) t.check("no slower than Gelt Street", med(res.square, "ms") <= med(res.gelt, "ms") * 1.05, line("square") + " | " + line("gelt"));
  t.check("nothing threw", !(await q.err()), await q.err());
} }, q0.save(TIER));
