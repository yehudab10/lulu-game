// 🧱 HANDBALL'S RULES (features/handball/rules.js), no browser: a hit comes back off the wall, the same flight at any frame rate, who wins the point,
// and the local's level against three players (careless, decent, good) with rallies that end.
const path = require("path"), at = "file://" + path.join(__dirname, "..", "..", "3d", "js", "features", "handball", "rules.js");
module.exports = {
  name: "handballrules", node: true,
  async run(t) {
    const R = await import(at); let sd = 11; const rnd = () => (sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0) / 4294967296;
    const end = l => { const b = R.flight(l); while (!b.dead && b.t < 9) R.step(b); return b; };
    let good = 0, N = 400; for (let i = 0; i < N; i++) { const b = { x: (rnd() - 0.5) * 6, y: 0.6 + rnd(), z: 2 + rnd() * 7 }; if (end(R.aimed(b, rnd() * 2 - 1, 0.5 + rnd() * 0.5, Math.floor(rnd() * 12), rnd(), rnd())).dead === "twice") good++; }
    t.check(`most hits come back off the wall in the lines (${Math.round(good / N * 100)} %)`, good / N > 0.75);
    const d = (...a) => end(R.hitAt(...a)).dead; t.check("over the wall · on the ground first · nobody got it", d(0, 1, 6, 0, 6, 12) === "past" && d(0, 1, 9, 0, -2, 5) === "down" && d(0, 1, 6, 0, 1.6, 11) === "twice", [d(0, 1, 6, 0, 6, 12), d(0, 1, 9, 0, -2, 5), d(0, 1, 6, 0, 1.6, 11)].join());
    const l = R.hitAt(1, 1, 7, -1, 1.5, 12), f = dt => { const b = R.flight(l); for (let k = 0; k < 1.2 / dt - 1e-6; k++) R.fly(b, dt); return [b.x, b.y, b.z]; }, a = f(1 / 60), b = f(1 / 20); t.check("the same ball at 60 and at 20 frames a second", Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.1, JSON.stringify([a, b]));
    const g = R.game(["a", "b"], ["A", "B"]); R.struck(g); const r1 = R.point(g, "twice"); const s1 = g.s.join(); R.struck(g); R.point(g, "past"); t.check("nobody got A's hit: A's point · A hits it over: B's point", r1 === "point" && s1 === "1,0" && g.s.join() === "1,1" && g.sv === 1); g.s[1] = R.C.to - 1; R.struck(g); t.check(`first to ${R.C.to}`, R.point(g, "twice") === "won" && g.w === 1);
    const solo = R.game(["a"], ["A"]); R.struck(solo); t.check("alone it's her turn again and again", solo.i === 0 && R.point(solo, "twice") === "over");
    const side = (P, l, x, z) => { const m = R.meet(l); if (!m) return null; const far = Math.max(0, Math.hypot(m.x - x, m.z - z) - R.C.reach * 0.7); return far / P.spd <= m.t - P.react && rnd() > P.miss ? m : null; };
    const match = P => { const g = R.game(["a", "b"], ["a", "b"]), pos = [[1, 6], [-1, 6]]; let hits = 0, n = 0; while (g.w < 0) { let l = R.hitAt(pos[g.i][0], 1, 6, (rnd() - 0.5) * 3, 1.8, R.pace(0)); R.struck(g); for (;;) { const i = g.i, m = side(P[i], l, ...pos[i]), b = R.flight(l); if (!m) { while (!b.dead) R.step(b); hits += g.n; n++; R.point(g, b.dead); g.n = 0; break; } while (b.t < m.t) R.step(b); pos[i] = [m.x, m.z]; l = R.aimed(b, rnd() * 2 - 1, P[i].skill * (0.7 + 0.3 * rnd()), g.n, rnd(), rnd()); R.struck(g); } } return [g.w, hits / n]; };
    const res = Object.entries({ careless: { spd: 3.8, skill: 0.4, miss: 0.25, react: 0.4 }, decent: { spd: 4.8, skill: 0.6, miss: 0.1, react: 0.3 }, good: { spd: 6, skill: 0.85, miss: 0.04, react: 0.2 } }).map(([k, P]) => { let w = 0, h = 0; for (let i = 0; i < 200; i++) { const r = match([P, R.LOCAL]); w += r[0] === 0 ? 1 : 0; h += r[1]; } return [k, w / 200, h / 200]; });
    t.check(`the local is somebody: ${res.map(q => `${q[0]} wins ${Math.round(q[1] * 100)} % (${q[2].toFixed(1)} hits a rally)`).join(" · ")}`, res[0][1] < 0.4 && res[1][1] > 0.35 && res[1][1] < 0.8 && res[2][1] > 0.75 && res.every(q => q[2] > 2.5 && q[2] < 14));
  },
};
