// 🏀 THE BALL'S RULES (features/ball/rules.js + folk.js), no browser: the meter's odds by distance, the same six numbers = the same flight at any frame rate,
// 21 (2 + 1, exactly 21, back to 13), one-on-one's score, and how good the locals really are.
const path = require("path"), at = f => "file://" + path.join(__dirname, "..", "..", "3d", "js", "features", "ball", f);
module.exports = {
  name: "ballrules", node: true,
  async run(t) {
    const R = await import(at("rules.js")), { FOLK } = await import(at("folk.js"));
    const S = { h: 3.05, off: 0.32, bw: 1.8, bh: 1.05, by: 3.35, ax: 5.8, z0: -0.7, z1: 12.4 };
    let sd = 7; const rnd = () => (sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0) / 4294967296;
    const rate = (d, e, o, n = 160) => { let k = 0; for (let i = 0; i < n; i++) { const a = (i % 5 - 2) * 0.35; if (R.goesIn(R.launch(Math.sin(a) * d, 2.1, Math.cos(a) * d, S.h, R.errors(d, e, o, rnd(), rnd())), S)) k++; } return k / n; };
    const G = [1, 3, 5, 6.5, 8].map(d => rate(d, 0)), L = [1, 3, 5, 6.5, 8].map(d => rate(d, 2.2)), E = [3, 5, 6.5].map(d => rate(d, -4));
    t.check(`the green is a good shot, a little less so from far (${G.map(v => Math.round(v * 100)).join(" · ")} %)`, G[0] > 0.97 && G[2] > 0.78 && G[4] > 0.35 && G[4] < G[2]);
    t.check(`just past the green is a gamble (${L.map(v => Math.round(v * 100)).join(" · ")} %), much too early is a miss (${E.map(v => Math.round(v * 100)).join(" · ")} %)`, L[2] < G[2] * 0.75 && L[3] < G[3] && E.every(v => v < 0.2));
    t.check("a shot on the run, and one with somebody in her face, is harder", rate(5, 0, { side: 5 }) < G[2] - 0.15 && rate(5, 0, { guard: 1 }) < G[2] - 0.15 && R.green(5, 5) < R.green(5) && R.green(5, 0, 1) < R.green(5) && R.green(8) < R.green(2));
    const l = R.launch(1.2, 2.1, 4.8, S.h, { pow: 0.03, aim: 0.02 }), fly = dt => { const b = R.flight(l); for (let t2 = 0; t2 < 14; t2 += dt) R.fly(b, dt, S); return [b.x, b.y, b.z, b.made]; }, a = fly(1 / 60), b = fly(1 / 20);
    t.check("the same six numbers are the same ball at 60 and at 20 frames a second", Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.05 && a[3] === b[3], JSON.stringify([a, b]));
    let bad = 0; for (let i = 0; i < 300; i++) { const q = R.flight(R.launch((rnd() - 0.5) * 9, 2.1, 1 + rnd() * 9, S.h, { pow: (rnd() - 0.5) * 0.3, aim: (rnd() - 0.5) * 0.4 })); for (let k = 0; k < 240 * 12; k++) R.step(q, S); if (!q.still || Math.abs(q.x) > S.ax + 0.01 || q.z < S.z0 - 0.01 || q.z > S.z1 + 0.01 || !Number.isFinite(q.y)) bad++; }
    t.check("300 wild shots: every ball comes to rest on the court", bad === 0, String(bad));
    { const C = Object.assign({}, S, { car: { x: 0, z: 2.6, c: Math.cos(0.1), s: Math.sin(0.1), w: 0.92, l: 2.1, h: 1.38 } }); let on = 0, roof = 0; for (let i = 0; i < 200; i++) { const q = R.flight(R.launch((rnd() - 0.5) * 6, 2.1, 1 + rnd() * 6, S.h, { pow: (rnd() - 0.5) * 0.3, aim: (rnd() - 0.5) * 0.3 })); for (let k = 0; k < 240 * 14; k++) { R.step(q, C); if (q.ev.includes("roof")) roof++; q.ev.length = 0; } const u = Math.abs(q.x * C.car.c - (q.z - 2.6) * C.car.s), w = Math.abs(q.x * C.car.s + (q.z - 2.6) * C.car.c); if (q.y > 0.13 || (u < 0.92 && w < 2.1)) on++; }
      t.check(`a car in the driveway: the ball bounces off it (${roof}) and never stays on it or in it`, roof > 100 && on === 0, String(on)); }
    const g = R.new21(["a", "b"], ["A", "B"]); const seq = [R.shot21(g, true), R.shot21(g, true), R.shot21(g, false), R.shot21(g, false)];
    t.check("21: in (2), put back (1), a miss = go get it, a miss = the other one's turn", seq.join() === "in,in,back,next" && g.s[0] === 3 && g.i === 1, seq.join() + JSON.stringify(g));
    g.i = 0; g.ph = 0; g.s[0] = 20; const bust = R.shot21(g, true); g.ph = 1; g.s[0] = 20; const won = R.shot21(g, true); t.check("21: over = back to 13, on the nose = won", bust === "bust" && won === "won" && g.w === 0 && g.s[0] === 21);
    const h = R.new21(["a", "b", "c"], ["A", "B", "C"]); h.i = 2; R.leave21(h, "a"); t.check("21: somebody leaves, the turn stays whose it was", h.p.join() === "b,c" && h.i === 1);
    const o = R.new1("perel"); R.basket1(o, 0, true); const no = R.basket1(o, 1, false); o.c = 1; const yes = R.basket1(o, 1, false); t.check("one-on-one: 2 from behind the arc, the ball goes over, it has to go out first", o.s[0] === 2 && no === "nothing" && yes === "in" && o.s[1] === 1 && o.b === 0);
    // the locals: open and guarded, from where they like to shoot
    const n3 = () => (rnd() + rnd() + rnd() - 1.5) * 1.15, pct = (f, guard) => { let k = 0, n = 600; for (let i = 0; i < n; i++) { const p = f.spots[i % f.spots.length], d = Math.hypot(p[0], p[1]), sg = f.sig * (0.45 + d / 7.2) + 0.022 * guard; if (R.goesIn(R.launch(p[0] * 0.96, 2.35, p[1] * 0.96, S.h, { pow: n3() * sg, aim: n3() * sg * 0.6 }), S)) k++; } return k / n; };
    const T = Object.entries(FOLK).map(([k, f]) => [k, pct(f, 0), pct(f, 0.9)]); t.check(`the locals make most open shots, fewer with her in their face (${T.map(q => `${q[0]} ${Math.round(q[1] * 100)} / ${Math.round(q[2] * 100)} %`).join(" · ")})`, T.every(q => q[1] > 0.45 && q[1] < 0.97 && q[2] < q[1] - 0.05));
  },
};
