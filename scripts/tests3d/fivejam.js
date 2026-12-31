// Story Mode 4.7: the car drives by itself, and runs into somebody who is turning; he stands across its way. Seen on GitHub with fiveodd20: from then on it pushed against him for good. It backs up, he drives on, she gets to Bubbe's.
// (he's held in his place until the car has backed up: before, he was sometimes only pushed aside, and the test showed nothing)
const PAGE = `import("/3d/js/core/ctx.js").then(({ ctx, hook }) => { let c = null; window.__jam = { put: 0, stood: 0, off: 0 };
  let at = null; hook("tick", dt => { const T = ctx.traffic, k = ctx.car; if (c && c.hit) { [c.x, c.z, c.h] = at; c.vx = c.vz = c.spinV = 0; if (Math.hypot(c.x - k.pos.x, c.z - k.pos.z) < 5 && k.speed < 0.5) __jam.stood += dt; } if (c || !ctx.five || ctx.five.S.beat !== "sheresting" || ctx.state !== "playing" || !T || k.speed < 6) return;
    c = T.add((T.cars[0] || {}).kind || "sedan", k.s || 0, 0, 1, 0, { keep: true, data: { own: true }, ai: (dt, o) => { const far = Math.hypot(o.x - k.pos.x, o.z - k.pos.z); if (far > 4.6 || o.speed > 0) { o.speed = 3; o.x += Math.sin(o.h) * 3 * dt; o.z += Math.cos(o.h) * 3 * dt; window.__jam.off = 1; } } });
    c.free = true; c.h = k.h + Math.PI / 2; c.x = k.pos.x + Math.sin(k.h) * 13; c.z = k.pos.z + Math.cos(k.h) * 13; c.hit = true; c.vx = c.vz = c.spinV = 0; at = [c.x, c.z, c.h]; window.__jam.put = 1; }); });`;
// FIVEJAM=off: as it was before (nobody backs up): that's how one sees it red
const OFF = process.env.FIVEJAM === "off" ? `import("/3d/js/features/fivemin/headway.js").then(m => { m.HEAD.jam = 1e9; });` : "";
const play = require("./five/stubborn.js")("fivejam", "nobody", 4, { from: "sheresting", to: "sheresting", page: OFF + PAGE });
module.exports = { ...play, async run(t) { await play.run(t); const j = await t.L("__jam"); t.check("somebody stood across the way and she stood in front of him", j.put === 1 && j.stood > 1, JSON.stringify(j)); t.check("he drove on", j.off === 1, JSON.stringify(j)); } };
