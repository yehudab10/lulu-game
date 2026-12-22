// What the subway tests share (ci/subway): a run, her on foot in Midwood, the timetable moved on to a train / a place on the way.
module.exports = t => {
  const g = t.game, R = `__lulu3d.ctx.subway.debug.RIDING`, base = require("./qtrip.js")(t);
  const q = Object.assign({}, base, {
    err: () => g(`ctx.subway.debug.RIDING.err`),
    time: w => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${w}"), ctx.atmos.debug.freeze(true), true)`),
    /** In the car, seated, the picture on. */
    car: (what = "in the car") => t.until(`${R}.rt && ${R}.rt.ready && __lulu3d.state === "interior"`, what, 25000),
    /** Run the timetable on till her train is `u` of the way to its next stop. */
    at: async u => { const n = await t.L(`import("./js/features/town/rail.js").then(m => { const N = ${R}.now; if (!N) return -1; const span = N.to.zc - N.from.zc; for (let i = 0; i < 900; i++) { const r = m.railAt(N.tr, m.railNow(), {}); if (!r.on || (r.z - N.from.zc) / span >= ${u}) return i; m.railSkip(0.1); } return -2; })`); await t.frames(4); return n; },
    street: (what = "off at the next station") => t.until(`__lulu3d.state === "footRun" && !${R}.now && __lulu3d.ctx.foot.phase === "walk"`, what, 25000),
    ride: () => g(`(() => { const N = ctx.subway.debug.RIDING.now, rt = ctx.subway.debug.RIDING.rt; return N ? { from: N.from.name, to: N.to.name, key: N.key, u: rt && rt.data.u, v: rt && rt.data.v, up: rt && rt.data.up, out: rt && rt.data.win && rt.data.win.out, calls: rt && rt.data.win && rt.data.win.calls, tris: rt && rt.data.win && rt.data.win.tris, rect: rt && rt.data.win && rt.data.win.rect, riders: rt && rt.data.riders.length } : null; })()`),
  });
  return q;
};
