// Story Mode 4.7: the car drives by itself, and runs into somebody who is turning; he stands across its way. Seen on GitHub with fiveodd20: from then on it pushed against him for good. It backs up, he drives on, she gets to Bubbe's.
// OPEN: with the longest step a slow phone takes (FIVE_DT=0.05) she gets through as well (73 s), but the last check is red: he isn't seen to drive off. Whether he was put there at all, or was only pushed aside, hasn't been looked into.
const PAGE = `import("/3d/js/core/ctx.js").then(({ ctx, hook }) => { let c = null; window.__jam = { put: 0, off: 0 };
  hook("tick", dt => { const T = ctx.traffic, k = ctx.car; if (c || !ctx.five || ctx.five.S.beat !== "sheresting" || ctx.state !== "playing" || !T || k.speed < 6) return;
    c = T.add((T.cars[0] || {}).kind || "sedan", k.s || 0, 0, 1, 0, { keep: true, data: { own: true }, ai: (dt, o) => { const far = Math.hypot(o.x - k.pos.x, o.z - k.pos.z); if (far > 4.6 || o.speed > 0) { o.speed = 3; o.x += Math.sin(o.h) * 3 * dt; o.z += Math.cos(o.h) * 3 * dt; window.__jam.off = 1; } } });
    c.free = true; c.h = k.h + Math.PI / 2; c.x = k.pos.x + Math.sin(k.h) * 13; c.z = k.pos.z + Math.cos(k.h) * 13; c.hit = true; c.vx = c.vz = c.spinV = 0; window.__jam.put = 1; }); });`;
// FIVEJAM=off: as it was before (nobody backs up): that's how one sees it red
const OFF = process.env.FIVEJAM === "off" ? `import("/3d/js/features/fivemin/headway.js").then(m => { m.HEAD.jam = 1e9; });` : "";
const play = require("./five/stubborn.js")("fivejam", "nobody", 4, { from: "sheresting", to: "sheresting", page: OFF + PAGE });
module.exports = { ...play, async run(t) { await play.run(t); t.check("somebody stood across the way, and drove on", await t.L("__jam.put && __jam.off") === 1); } };
