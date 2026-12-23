// 🧹 THE STATIONS PAST MIDWOOD, over and over (ci/subway): nothing of a hall or a platform (mosaics, posters, neon, the train) stays on the
// graphics card once she's out (scripts/lib/leakprobe.js).
const probe = require("../lib/leakprobe.js"), { LEAK, cruise } = require("../lib/leaktrips.js"), trip = require("../lib/subway.js");
module.exports = Object.assign({ name: "subwayfarleaks", async run(t) {
  const P = await probe(t), q = trip(t), g = t.game;
  if (!await cruise(t) || !await q.midwood() || !await q.far("timessq")) return;
  const go = async id => {
    await g(`(ctx.subway.far.enter("${id}"), true)`); if (!await q.hall()) return false; await t.frames(12);
    await g(`(ctx.subway.debug.station.HERE.rt.data.in = true, ctx.subway.debug.station.up(ctx.subway.debug.station.HERE.rt, 0), true)`); if (!await q.track()) return false; await t.frames(12);
    await g(`(ctx.subway.debug.TRACK.rt.askLeave(), true)`); if (!await q.hall("the hall again")) return false; await g(`(ctx.subway.debug.station.HERE.rt.leave(), true)`);
    return await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "out", 40000) && (await t.frames(16), true);
  };
  for (const id of ["timessq", "manhattan"]) if (!await go(id)) return t.check("visit", false, await q.err());
  const a = await P.snap(); console.log("   first: " + P.line(a));
  for (const id of ["timessq", "manhattan"]) if (!await go(id)) return t.check("visit", false, await q.err());
  const b = await P.snap(); console.log("   later: " + P.line(b));
  const own = s => ["geo", "tex", "mat"].flatMap(k => s[k].rows.filter(r => /subway/.test(r[3].split(" < ")[0])).map(r => `${r[0]}× ${k} ${r[2]} ← ${r[3].split(" < ")[0]}`));
  t.check("none of the stations' own things are left behind", own(b).length === 0, own(b).join(" ;; "));
  t.check("nothing of it is lost", b.geo.lost === 0 && b.tex.lost === 0, JSON.stringify([b.geo.lost, b.tex.lost]));
} }, LEAK, { query: "&enable=town,useit,foot,atmos,cars,manhattan,timessq,adspend,qtrain,interiors,subway", fast: false });
