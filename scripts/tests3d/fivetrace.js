// (for one run, not to stay: where the car is, second by second)
const go = require("./five/stubborn.js");
const PLAYS = [
  ["held", 2, { dev: "pad", from: "puddledry", to: "puddledry" }, 2, `({ drying: n }) => n && ["leg", n.leg, "s", n.home.s, "end", n.home.line && n.home.line.end, "vanOn", n.vanOn, "near", n.near, "seen", n.pool && n.pool.seen, n.pool && n.pool.d, "halling", n.halling, n.hallT, "jam", n.jam && n.jam.t, "near", ctx.traffic.cars.map(o => [o.kind, Math.hypot(o.x - ctx.car.pos.x, o.z - ctx.car.pos.z), (o.x - ctx.car.pos.x) * Math.sin(ctx.car.h) + (o.z - ctx.car.pos.z) * Math.cos(ctx.car.h), o.speed]).filter(o => o[1] < 16)]`],
];
module.exports = { ...go("fivetrace", "nobody", 2, {}), byname: true, async run(t) { for (const [who, ch, o, sec, look] of PLAYS) { process.env.FIVE_TRACE = String(sec); process.env.FIVE_LOOK = look; console.log(`  — ${who} ${ch} ${o.dev}`); await go("fivetrace", who, ch, o).run(t); } } };
