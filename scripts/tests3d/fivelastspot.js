// Story Mode 3.2 (features/fivemin/drive.js): a spot, for whoever gets there late. FIVE=<part> plays one part.
//   nowhere: half a minute of doing something that leads nowhere, and then the car drives by itself. Seen with fiveodd53: another car left its spot at 56 s, she drove past it, and because a spot was open somewhere the last one before the Parkway never left; she went round and round at the end of the way, for good.
//   again:   the same, and she's still far from the last one when at 70 s there's a foot on the gas and a hand for the ✋: until then nobody leaves, from then on they do again, and she has one
//   missed:  the last one has left and she's gone past, another one has left and she's gone past that, too; then nobody's hands: she still has a spot in the end
//   gas:     a foot on the gas from the first moment to the last, and never the ✋
//   right:   somebody who drives and takes the first spot there is, on each of the three
const go = require("./five/stubborn.js");
/** Runs in the page: `T` is the scene's own clock, `n` drive.js, `gas(on)` the pedal of whatever she plays with, `put(x, z, h, v)` the car, in the town's metres. */
const play = (dev, code) => `Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/features/fivemin/drive.js"), import("/3d/js/features/fivemin/parking.js")]).then(([{ ctx, hook }, D, K]) => {
  let was = {}, on = false, spots = [], S = null; window.__left = spots; const key = (code, on) => { if (!!was[code] !== on) { was[code] = on; dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code, key: code, bubbles: true })); } };
  const pedal = (id, k, b, want) => { if ("${dev}" === "keys") return key(k, want); if ("${dev}" === "pad") return __btn(b, want ? 1 : 0); const e = document.getElementById(id); if (!e || !!was[id] === want) return; was[id] = want; e.dispatchEvent(new PointerEvent(want ? "pointerdown" : "pointerup", { bubbles: true, cancelable: true, pointerType: "touch", pointerId: 5, buttons: want ? 1 : 0 })); };
  const gas = want => pedal("tGas", "ArrowUp", 7, want), brake = want => pedal("tBrake", "ArrowDown", 6, want), st = {}, once = (k, f) => { if (!st[k]) { st[k] = true; f(); } };
  const put = (x, z, h, v) => { const c = ctx.car, a = K.V(x, 0, z), b = K.V(x + Math.sin(h), 0, z + Math.cos(h)); c.place(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z)); c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; ctx.cam.snap(); };
  hook("tick", () => { const q = window.__odd && __odd.cur, n = D.now(); if (!q || q.id !== "spot" || !n || n.phase !== "look") { if (on) { on = false; gas(false); brake(false); } return; } on = true; if (n.spot !== S) { S = n.spot; if (S && S.o) spots.push([+q.t.toFixed(1), S.main ? "main" : "other", n.self ? "self" : "hers"]); } const T = q.t; ${code} }, 949);
});`;
// (the brake, and only while she's still moving: on the brake for longer she'd back away from there)
const NOWHERE = `if (T < 26) { gas(T > 4 && T % 6 < 5 && ctx.car.speed < 0.05 && T % 0.5 < 0.04); brake(ctx.car.vF > 0.1); } else brake(false);`;
// (never put her further than 95 m from a car that's pulling out: it's taken away then, drrows.js, and its spot never counts as free. In the game she can't get that far in the five seconds that takes)
const PARTS = {
  nowhere: ["nobody", "keys", NOWHERE, 122], again: ["hand", "keys", `${NOWHERE} if (T > 62) once("back", () => put(-190, 146.75, Math.PI / 2, 6)); if (T > 26) gas(T > 70);`, 150],
  missed: ["nobody", "keys", `const l = n.rows.last; if (T < 1) gas(true); if (T > 1.5) once("a", () => put(l.x + 40, 43.25, -Math.PI / 2, 6)); if (l.off && n.spot && n.spot.main && n.spot.o && n.spot.o.t > 3.2) once("b", () => { put(-233.5, 118, 0, 6); n.next = n.t; }); if (st.b && n.spot && !n.spot.main && n.spot.o && n.spot.o.t > 3.2) once("c", () => { const s = n.spot; put(s.x + Math.sin(s.h) * 20 + Math.cos(s.h) * 2.9, s.z + Math.cos(s.h) * 20 - Math.sin(s.h) * 2.9, s.h, 6); }); if (T > 1 && !st.c) gas(true); if (st.c) gas(false);`, 200],
  gas: ["nobody", "keys", "gas(true);", 122],
  right1: ["hand", "pad", "gas(true);", 122], right2: ["hand", "touch", "gas(true);", 122], right3: ["hand", "keys", "gas(true);", 122],
};
module.exports = { ...go("fivelastspot", "nobody", 3, {}), async run(t) {
  const only = process.env.FIVE || "", cap = process.env.FIVE_CAP;
  for (const [k, [who, dev, code, most]] of Object.entries(PARTS)) {
    if (only && !only.split(",").includes(k)) continue; console.log(`  — ${k}`); process.env.FIVE_CAP = String(cap || most); try { await go("fivelastspot", who, 3, { dev, from: "spot", to: "spot", page: play(dev, code), stands: code.startsWith(NOWHERE) }).run(t); } finally { if (cap) process.env.FIVE_CAP = cap; else delete process.env.FIVE_CAP; }
    const q = JSON.parse(await t.L("(() => { const i = __odd.rows.findIndex(r => r.id === \"spot\"); return JSON.stringify([i < 0 ? 999 : __odd.rows[i].t, i >= 0 && __odd.rows.length > i + 1, window.__left || []]); })()")), s = JSON.stringify(q[2]); console.log(`    LEFT ${k}: ${s}`); t.check(`${k}: she has a spot`, q[1] && q[0] < most, `${q[0].toFixed(0)} s`);
    if (k === "nowhere") t.check("nowhere: for a car that drives by itself the last one leaves, and no other", q[2].length === 1 && q[2][0][1] === "main", s);
    if (k === "again") t.check("again: nobody before there's a hand on the wheel, and then somebody leaves for her", q[2].length >= 1 && q[2][0][0] > 70 && q[2][0][0] < 76 && q[2][0][1] === "other", s);
    if (k === "missed") t.check("missed: both had left before", q[2].length >= 2 && q[2][0][1] === "main" && q[2][1][1] === "other", s);
  }
} };
