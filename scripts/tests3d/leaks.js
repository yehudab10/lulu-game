// 🧹 A LONG DRIVE GETS NO HEAVIER (ci/leak, 2026-12-22). A run three times as long may keep no more on the graphics card than
// the short one plus a small margin, whatever stays has a cache's name on it with a ceiling, and nothing is ever lost (out of
// everybody's hands and never disposed). Measured with scripts/lib/leakprobe.js: every row, not the biggest ones.
//   leaks       the highway, 40 s → 120 s (LEAKS_DRIVE=<s> for a longer one)      leakstown    town ↔ highway, and Midwood's streets
//   leaksrooms  in and out of ten rooms
const probe = require("../lib/leakprobe.js"), { LEAK, wheel, cruise, drive } = require("../lib/leaktrips.js");
const LONG = +(process.env.LEAKS_DRIVE || 120);
module.exports = Object.assign({ name: "leaks", async run(t) {
  const P = await probe(t);
  await wheel(t);
  if (!await cruise(t)) return;
  await drive(t, 40);
  const a = await P.snap(); console.log("   40 s: " + P.line(a));
  await drive(t, LONG - 40);
  const b = await P.snap(); console.log(`   ${LONG} s: ` + P.line(b));
  probe.judge(t, b, `${LONG} s`);
  probe.flat(t, a, b, `40 → ${LONG} s`, { geo: 30, tex: 24 });     // (a longer road meets more of the features: each brings its ONE kit)
} }, LEAK);
