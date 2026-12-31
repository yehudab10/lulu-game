// (for one run, not to stay: where the car is, second by second)
const go = require("./five/stubborn.js");
const PLAYS = [
  ["held", 2, { dev: "keys", from: "puddledry", to: "puddledry" }, 1, `({ drying: n }) => n && ["leg", n.leg, "legT", n.legT, "self", n.self, "s", n.home.s, "end", n.home.line && n.home.line.end, "da", n.home.da, "stuck", n.home.stuck, "back", n.home.back, "way", (n.home.way || []).map(q => [Math.round(q.x), Math.round(q.z)]).join(" "), "me", (q => [q.x, q.z])((P => P)(n.home.__p || { x: 0, z: 0 })), "solid", ((ctx.town.debug.S.T || {}).colliders || []).filter(q => !q.off && Math.hypot(q.x - ctx.car.pos.x, q.z - ctx.car.pos.z) < 3.2).length, "near", ctx.traffic.cars.map(o => [o.kind, Math.hypot(o.x - ctx.car.pos.x, o.z - ctx.car.pos.z), o.speed]).filter(o => o[1] < 10)]`],
  ["wrong", 6, { dev: "touch", from: "bigwater", to: "bigwater" }, 5, `({ bigwater: n }) => n && [n.phase, "ht", n.ht, "idle", n.idle, "z", n.me.z, "v", n.me.v, "fast", n.fast, "hello", n.hello]`],
  ["held", 2, { dev: "pad", from: "puddledry", to: "puddledry" }, 3, `({ drying: n }) => n && ["leg", n.leg, "legT", n.legT, "s", n.home.s, "end", n.home.line && n.home.line.end, "way", (n.home.way || []).map(q => [Math.round(q.x), Math.round(q.z)]).join(" ")]`],
];
module.exports = { ...go("fivetrace", "nobody", 2, {}), byname: true, async run(t) { for (const [who, ch, o, sec, look] of PLAYS) { process.env.FIVE_TRACE = String(sec); process.env.FIVE_LOOK = look; console.log(`  — ${who} ${ch} ${o.dev}`); await go("fivetrace", who, ch, o).run(t); } } };
