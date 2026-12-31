// Story Mode 1.7 and 1.8: every way of stopping for Mirel on the road at night. She gets in, soon, and also when the foot stays on the brake (seen on GitHub with fiveodd17 and here with the keyboard: the car backed away from her, and the story went on without her for good).
// FIVESTOP=<part of a line> only those. How it's done: five/stubborn.js › stops.
const go = require("./five/stubborn.js"), WAYS = [
  // [how, brakes so many metres before her, and then, what comes of it]
  ["stops beside her, holds the brake", 9, "hold", "touch"], ["stops beside her, holds the brake", 9, "hold", "keys"], ["stops beside her, holds the brake", 9, "hold", "pad"],
  ["stops too far on, holds the brake", -7, "hold", "touch"], ["stops too far on, holds the brake", -7, "hold", "keys"], ["stops too early, holds the brake", 45, "hold", "touch"], ["stops too early, holds the brake", 45, "hold", "pad"],
  ["stops too early, lets go", 45, "go", "touch"], ["drives past, stops, lets go", -25, "go", "touch"], ["drives past, backs up to her", -30, "back", "touch"], ["drives past, backs up to her", -30, "back", "keys"], ["drives past, backs up to her", -30, "back", "pad"],
  ["drives past at full speed, lets go there", -95, "on", "touch", "alone"],
];
module.exports = { ...go("fivestops", "stops", 1, {}), async run(t) {
  for (const [how, brake, then, dev, end] of WAYS) {
    const what = `${how} (${dev})`; if (process.env.FIVESTOP && !what.includes(process.env.FIVESTOP)) continue; console.log("  — " + what);
    await go("fivestops", "stops", 1, { dev, from: "road", to: end || "hitch", page: `window.__stop = ${JSON.stringify({ brake, then })}; Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/features/fivemin/stage.js")]).then(([{ ctx, hook }, m]) => { Object.defineProperty(window.__stop, "world", { value: m.world }); hook("tick", () => { const s = window.__stop; if (s.in == null && ctx.five.facts().mirel === "car") { s.in = s.t; s.lane = ctx.car.d; s.face = Math.cos(ctx.car.h - ctx.world.highway.at(ctx.car.s, {}).h); } }); });` }).run(t);
    const s = await t.L("Object.assign({ mirel: __lulu3d.ctx.five.facts().mirel }, __stop)"), n = v => (v == null ? "?" : v.toFixed(1)); console.log(`    STOP | ${what} | from 60 m before her until she's in: ${n(s.in - s.from)} s | across the road ${n(s.lane)} | along it ${n(s.face)} | ${s.mirel}`);
    if (end) { t.check(what + ": the story goes on without her", s.mirel === "passed", s.mirel); continue; }
    t.check(what + ": she gets in", s.mirel === "car", String(s.mirel)); t.check(what + ": within 45 seconds", s.in - s.from < 45, n(s.in - s.from) + " s"); await t.shot("stop-" + how.replace(/[ ,]+/g, "-") + "-" + dev);
  }
} };
