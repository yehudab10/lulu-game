// 🧹 IN AND OUT OF TIMES SQUARE-ISH, over and over (ci/timessq): nothing it made — a screen's sheet, the glow, the crowd, the ball, the confetti — stays on
// the graphics card once she has left Manhattan (scripts/lib/leakprobe.js). TS_TRIPS=n for a longer run.
const probe = require("../lib/leakprobe.js"), { LEAK, cruise } = require("../lib/leaktrips.js"), tsq = require("../lib/tsq.js");
const TRIPS = +(process.env.TS_TRIPS || 4);
module.exports = Object.assign({ name: "timessqleaks", async run(t) {
  const g = t.game, P = await probe(t), q = tsq(t);
  if (!await cruise(t)) return; await g(`(window.__pd = 0, true)`);
  const go = async i => {
    if (!await q.there()) return false; await t.until(`__lulu3d.ctx.timessq.debug.T.X.ready()`, "painted", 90000); await q.sky(i % 2 ? "night" : "noon", i % 2 ? 0.8 : 0);
    if (!await q.foot(-100, 246, 0)) return false; await q.clock(i % 2 ? 5 : -30); await t.frames(60); await t.L(`(__lulu3d.ctx.timessq.debug.ball.at(null), __lulu3d.ctx.foot.end("test"), true)`); await t.frames(5);
    await g(`(ctx.town.leave("warp"), true)`); await t.frames(40); return t.check(`trip ${i + 1}: gone with Manhattan`, await g(`!ctx.timessq.debug.T.P && !ctx.timessq.debug.T.X && !ctx.scene.getObjectByName("TimesSqPlace")`)) !== false;
  };
  for (let i = 0; i < 2; i++) if (!await go(i)) return;
  const a = await P.snap(); console.log("   trip 2: " + P.line(a));
  for (let i = 2; i < TRIPS; i++) if (!await go(i)) return;
  const b = await P.snap(); console.log(`   trip ${TRIPS}: ` + P.line(b));
  probe.flat(t, a, b, `${TRIPS - 2} more trips`, { geo: 4, tex: 3 });
  const own = s => ["geo", "tex", "mat"].flatMap(k => s[k].rows.filter(r => /timessq/i.test(r[3].split(" < ")[0]) || (/TimesSq/.test(r[2]) && !/crowdMaterial|nearMaterial/.test(r[3]))).map(r => `${r[0]}× ${k} ${r[1]} ${r[2]} ← ${r[3].split(" < ")[0]}`));
  // (homes' one crowd material is kept for good: every crowd in the game shares it; so is the kerb cars' one paint: town/carshape.js)
  t.check("none of the square's own things are left behind", own(b).length === 0, own(b).join(" ;; "));
  t.check("nothing threw", !(await q.err()), await q.err());
} }, LEAK, { query: "&enable=all&manhattan=1&timessq=1&adspend=1" });
