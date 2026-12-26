// What the subway tests share (ci/subway): a run, her on foot in Midwood, the timetable moved on to a train / a place on the way.
module.exports = t => {
  const g = t.game, R = `__lulu3d.ctx.subway.debug.RIDING`, base = require("./qtrip.js")(t);
  const q = Object.assign({}, base, {
    err: () => g(`ctx.subway.debug.RIDING.err`),
    time: w => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${w}"), ctx.atmos.debug.freeze(true), true)`),
    /** In the car, seated, the picture on. */
    car: (what = "in the car") => t.until(`${R}.rt && ${R}.rt.ready && __lulu3d.state === "interior"`, what, 25000),
    /** Run the timetable on till her train is `u` of the way to its next stop. */
    /** …and back to there, when a busy machine let the train run on (the checks ahead take seconds: it had arrived, the car was gone). */
    back: async u => { await t.L(`import("./js/features/town/rail.js").then(m => { const N = ${R}.now; if (!N) return -1; const span = N.to.zc - N.from.zc; for (let i = 0; i < 900; i++) { const r = m.railAt(N.tr, m.railNow(), {}); if (!r.on || (r.z - N.from.zc) / span <= ${u}) return i; m.railSkip(-0.1); } return -2; })`); await t.frames(2); },
    at: async u => { const n = await t.L(`import("./js/features/town/rail.js").then(m => { const N = ${R}.now; if (!N) return -1; const span = N.to.zc - N.from.zc; for (let i = 0; i < 900; i++) { const r = m.railAt(N.tr, m.railNow(), {}); if (!r.on || (r.z - N.from.zc) / span >= ${u}) return i; m.railSkip(0.1); } return -2; })`); await t.frames(4); return n; },
    /** Run the timetable on till no Q stands in that station and none comes for a while (✋ GO IN). */
    gap: async name => { const n = await t.L(`import("./js/features/town/rail.js").then(m => { const S = __lulu3d.ctx.useit.debug.station; S.ensure(); const s = S.ST.list.find(q => q.name === "${name}"); for (let i = 0; i < 1200; i++) { const n = m.railNow(); if (S.trains().filter(tr => tr.cfg.local).every(tr => { const e = m.railEta(tr, s.zc, n); return e > 14; })) return true; m.railSkip(1); } return false; })`); await t.frames(4); return n; },
    /** Press the answer that matches. */
    answer: async rx => { const J = `[...document.querySelectorAll("#dialog.open .opt")].filter(b => b.style.visibility !== "hidden")`; if (!await t.until(`${J}.some(b => ${rx}.test(b.textContent))`, "an answer like " + rx, 25000)) return false; await t.frames(12); await t.L(`(${J}.find(b => ${rx}.test(b.textContent)).click(), true)`); await t.frames(6); return true; },
    /** Read on until `code` is true. */
    talkOn: async code => { for (let i = 0; i < 60; i++) { if (await t.L(code + " ? true : false")) return true; if (await t.L(`!!document.querySelector("#dialog.open") && !document.querySelector("#dialog.open .opt")`)) await t.page.keyboard.press("Enter"); await t.frames(5); } return false; },
    street: (what = "off at the next station") => t.until(`__lulu3d.state === "footRun" && !${R}.now && __lulu3d.ctx.foot.phase === "walk"`, what, 90000),
    /** On foot at a stop past Midwood ("manhattan" | "timessq" | "coney"). */
    far: async (id, line = id === "coney" ? "coney" : "qtrain") => { await g(`(window.__far = null, ctx.${line}.go(undefined, "${id}").then(v => { window.__far = v; }), true)`); return t.until(`window.__far === true && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at " + id, 150000); },
    car2: () => t.until(`__lulu3d.ctx.qtrain.debug.CAR.rt && __lulu3d.ctx.qtrain.debug.CAR.rt.data.riders && __lulu3d.state === "interior"`, "in the train", 60000),
    hall: (what = "in the hall") => t.until(`__lulu3d.ctx.subway.debug.station.HERE.rt && __lulu3d.ctx.subway.debug.station.HERE.rt.ready && __lulu3d.state === "interior"`, what, 60000),
    track: (what = "on the platform") => t.until(`__lulu3d.ctx.subway.debug.TRACK.rt && __lulu3d.ctx.subway.debug.TRACK.rt.ready && __lulu3d.state === "interior"`, what, 60000),
    /** Run the clock on till a train going \`dir\` has just come to stand at far stop id (gap: … till none comes for that many seconds). */
    farTrain: async (id, dir, gap = 0) => { const n = await t.L(`import("./js/features/town/rail.js").then(m => { const f = __lulu3d.ctx.subway.debug.farAt; for (let i = 0; i < 900; i++) { const a = f("${id}", ${dir}, m.railNow()), b = f("${id}", ${dir}, m.railNow() + 9); if (${gap} ? !a.here && a.eta > ${gap} && !a.on : a.here && b.here) return i; m.railSkip(0.25); } return -1; })`); await t.frames(3); return n; },
    ride: () => g(`(() => { const N = ctx.subway.debug.RIDING.now, rt = ctx.subway.debug.RIDING.rt; return N ? { from: N.from.name, to: N.to.name, key: N.key, u: rt && rt.data.u, v: rt && rt.data.v, up: rt && rt.data.up, out: rt && rt.data.win && rt.data.win.out, calls: rt && rt.data.win && rt.data.win.calls, tris: rt && rt.data.win && rt.data.win.tris, rect: rt && rt.data.win && rt.data.win.rect, riders: rt && rt.data.riders.length } : null; })()`),
  });
  return q;
};
