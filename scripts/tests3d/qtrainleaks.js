// 🧹 THE Q TO MANHATTAN AND BACK, over and over (ci/qtrain): the entrance, the train's window, the town — nothing of a round trip stays on
// the graphics card once she's back in Midwood (scripts/lib/leakprobe.js). QTRAIN_TRIPS=n for a longer run.
const probe = require("../lib/leakprobe.js"), { LEAK, cruise } = require("../lib/leaktrips.js"), trip = require("../lib/qtrip.js");
const TRIPS = +(process.env.QTRAIN_TRIPS || 4);
// (a small picture: what is counted is the same, and at 960 × 540 the software renderer took 14 minutes on one machine, over 20 on GitHub's: cut off)
module.exports = Object.assign({ name: "qtrainleaks", async run(t) {
  const P = await probe(t), q = trip(t);
  if (!await cruise(t) || !await q.midwood()) return;
  const go = async i => {
    for (const to of ["manhattan", "home"]) { await q.board(to, to + i); if (!await q.car(to)) return false; await t.frames(20); await q.skip(); if (!await (to === "home" ? q.home() : q.there())) return false; await t.frames(30); }
    return true;
  };
  if (!await go(0) || !await go(1)) return;
  const a = await P.snap(); console.log("   trip 2: " + P.line(a));
  for (let i = 2; i < TRIPS; i++) if (!await go(i)) return;
  const b = await P.snap(); console.log(`   trip ${TRIPS}: ` + P.line(b));
  probe.flat(t, a, b, `${TRIPS - 2} more trips`, { geo: 4, tex: 3 });
  t.check("nothing of it is lost", b.geo.lost === 0 && b.tex.lost === 0, JSON.stringify([b.geo.lost, b.tex.lost]));
  t.check("materials stay flat", b.mat.held + b.mat.lost <= a.mat.held + a.mat.lost + 6, `${a.mat.held} → ${b.mat.held}`);
  // (made by features/qtrain itself; the riders' tinted clothes are the people library's: counted above)
  const own = s => ["geo", "tex", "mat"].flatMap(k => s[k].rows.filter(r => /qtrain/.test(r[3].split(" < ")[0])).map(r => `${r[0]}× ${k} ${r[2]} ← ${r[3].split(" < ")[0]}`));
  t.check("none of the Q's own things are left behind", own(b).length === 0, own(b).join(" ;; "));
} }, LEAK, { query: "&enable=all&qtrain=1", fast: false, viewport: { width: 480, height: 270 } });
