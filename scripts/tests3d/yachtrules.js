// 🛥️ THE YACHT's rules in plain Node (ci/yacht): the decks (every one can be walked to on every ship, nobody falls off by walking at a rail from a
// thousand places), the money (it only costs; a bigger one never pays), the sea (the captain gets each ship all the way round and home, the calm
// man is never touched, nothing gets through the pier or up the beach). Written for players: 30 frames a second and a slow phone's 12.
module.exports = {
  name: "yachtrules", node: true, viewport: { width: 400, height: 300 }, query: "",
  async run(t) {
    const path = require("path"), dir = path.join(__dirname, "../../3d/js/features/yacht/"), I = f => import("file://" + dir + f + ".js");
    const D = await I("decks"), A = await I("data"), R = await I("rules"), W = await I("sea");
    for (const S of D.SHIPS) {
      const Rg = D.regionsOf(S); let u = -11, v = 0, y = 0.08, bad = "";
      const path1 = [[0, 0], [1.6, -5.2], [7, -5.2], [14, -3.5], [14.6, 3.85], [21, 3.85], [21, -3.85], [27.5, -3.85], [31, 0], [32.8, 2.35], [38, 2.35], [46, 0], [50.5, -2.5], [46, 0], [38, 2.35], [32.8, 2.35], [31, 0], [27.4, -3.85], [21, -3.85], [21, 3.85], [14.6, 3.85], [16, 5.7], [S.L - 14, 5.7], [S.L - 10, 0]];
      for (const [a, b] of path1) for (let i = 0; i < 9000 && Math.hypot(a - u, b - v) > 0.12; i++) { const l = Math.hypot(a - u, b - v), q = D.walk(Rg, u, v, u + (a - u) / l * 0.09, v + (b - v) / l * 0.09, y); if (Math.hypot(q.u - u, q.v - v) < 1e-7) { bad = `stuck at ${u.toFixed(1)}, ${v.toFixed(1)} → ${a}, ${b}`; break; } u = q.u; v = q.v; const n = D.floorAt(Rg, u, v, y); if (n == null || Math.abs(n - y) > 0.5) { bad = `a drop at ${u.toFixed(1)}, ${v.toFixed(1)}`; break; } y = n; }
      t.check(`${S.name}: from the pier to the top and to the bow on foot`, !bad, bad);
      let out = 0, seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 400; k++) { let p = null; for (let i = 0; i < 60 && !p; i++) { const uu = rnd() * S.L, vv = (rnd() - 0.5) * 16, yy = [0.6, 2.4, 5.2, 8][Math.floor(rnd() * 4)]; if (D.ok(Rg, uu, vv, yy)) p = { u: uu, v: vv, y: D.floorAt(Rg, uu, vv, yy) }; } if (!p) continue; const a = rnd() * 6.28; for (let i = 0; i < 160; i++) { const q = D.walk(Rg, p.u, p.v, p.u + Math.cos(a) * 0.3, p.v + Math.sin(a) * 0.3, p.y), n = D.floorAt(Rg, q.u, q.v, p.y); if (n == null || n < p.y - 0.8) { out++; break; } p = { u: q.u, v: q.v, y: n }; } }
      t.check(`${S.name}: 400 runs at the rails, nobody in the sea`, out === 0, out);
    }
    // money
    const L = A.L.bill; let ok = true; for (let i = 0; i < 3; i++) { const wk = R.lines({ own: i, nights: 7, trips: 3 }, L).reduce((n, l) => n + l[1], 0); if (!(wk > 0) || R.sellFor(i) >= A.PRICE[i] || R.sellFor(i, 500) >= R.sellFor(i) || R.auction(i, 1e9).back !== 0) ok = false; if (i && (R.lines({ own: i, nights: 7 }, L)[0][1] <= R.lines({ own: i - 1, nights: 7 }, L)[0][1] || R.priceOf(i, i - 1) + R.priceOf(i - 1) <= A.PRICE[i])) ok = false; }
    t.check("it only costs: every week, every sale, every step up", ok); t.check("nothing owned, nothing owed", R.lines({ own: null, nights: 5, trips: 2 }, L).length === 0);
    t.check("letter, crew, tow, auction", [0, 1, 2, 3, 4].map(R.act).join() === ",letter,crew,tow,auction");
    // the sea
    for (const fps of [30, 12]) for (const S of D.SHIPS) {
      const K = W.begin(S.id), M = { x: 165, z: 306, a: 1.1 }; let home = 0, hit = 0, touched = 0, secs = 0; for (let i = 0; i < 400 * fps && !home; i++) { const e = W.step(K, 1 / fps, W.pilot(K)); W.calm(M, K, 1 / fps); const p = W.inShip(K, M.x, M.z); if (p.u > 0 && p.u < S.L && Math.abs(p.v) < D.halfAt(S, p.u)) touched++; for (const q of e) { if (q.id === "hit") hit++; if (q.id === "home") home = 1; } secs = K.t; }
      t.check(`${S.name} at ${fps} frames: the captain takes her round and home`, home && K.through >= 6 && secs < 260, JSON.stringify({ secs: Math.round(secs), through: K.through, hit, x: Math.round(K.x), z: Math.round(K.z), gate: K.gate })); t.check("…and never touches the man in the sailboat", touched === 0, touched);
    }
    // with Mr. Langer anchored behind her (neighbor.js: his wall): the captain still gets every ship round without touching him
    for (const S of D.SHIPS) { const N = A.NEIGHBOR_AT[S.id], L = S.L + 2.75, wall = [{ id: "neighbor", line: [N.x + 8, N.z, N.x + L - 16, N.z, S.w * 0.92] }], K = W.begin(S.id); let hit = [], home = 0; for (let i = 0; i < 9000 && !home; i++) for (const q of W.step(K, 1 / 30, W.pilot(K), wall)) { if (q.id === "hit") hit.push(q.what); if (q.id === "home") home = 1; } t.check(`${S.name} with the neighbor there: round and home, no scratch`, home && !hit.length, JSON.stringify({ hit, x: Math.round(K.x), z: Math.round(K.z) })); }
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let deep = 0, nan = 0; for (let k = 0; k < 40; k++) { const K = W.begin(k % 3); let st = { x: 0, y: -1 }; for (let i = 0; i < 90 * 20; i++) { if (i % 60 === 0) st = { x: rnd() * 2 - 1, y: rnd() * 2 - 1.4 }; W.step(K, 0.05, st); if (!isFinite(K.x + K.z + K.a + K.v)) nan++; const b = W.at(K, D.SHIPS[K.tier].L * 0.96); for (const p of [b, { x: K.x, z: K.z }]) if (p.z < 158 || (p.x > -62 && p.x < -58 && p.z < 205)) deep++; } }
    t.check("forty wild drives: never through the pier, never up the beach", deep === 0 && nan === 0, JSON.stringify({ deep, nan }));
  },
};
