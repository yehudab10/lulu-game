// 🧹 IN AND OUT OF THIRTEEN ROOMS, three times round: the third round keeps what the first one did (ci/leak — see leaks.js;
// draws + triangles a visit: roomperf.js).
const probe = require("../lib/leakprobe.js"), { LEAK, wheel, cruise } = require("../lib/leaktrips.js");
const ROOMS = (process.env.LEAKS_ROOMS || "bar,bank,police,hospital,cityhall,shul,casino,terminal,school,shopsPizza,wallstFundFloor,wallstRegulator,petShow").split(",");
module.exports = Object.assign({ name: "leaksrooms", async run(t) {
  const P = await probe(t), g = t.game;
  await wheel(t);
  if (!await cruise(t)) return;
  await g(`(window.__pd = 0, true)`);
  const S = [];
  for (let round = 1; round <= 3; round++) {
    for (const r of ROOMS) {
      await g(`(ctx.interiors[${JSON.stringify(r)}].enter({ exit: () => L3.setState("title") }), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, `inside ${r}`, 60000)) return;
      await t.frames(40);
      await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`);
      if (!await t.until(`__lulu3d.state === "title"`, `out of ${r}`, 30000)) return;
      await t.frames(6);
    }
    S.push(await P.snap()); console.log(`   round ${round}: ` + P.line(S[round - 1]));
  }
  probe.judge(t, S[2], "after 39 visits");
  probe.flat(t, S[0], S[2], "rounds 1 → 3", { geo: 6, tex: 2 });
} }, LEAK);
