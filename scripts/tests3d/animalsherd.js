// 🐑 HERDING, AS NUMBERS (features/animals/herding.js, pure, in Node): a player who walks round behind them gets all six up the ramp in a
// minute or so; one who just stands there gets none; nobody runs off; a cow only ever follows grass; whose screen moves whom.
module.exports = {
  name: "animalsherd", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), HD = await import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", "animals", "herding.js")).href);
    const { wish, owns, bits, H } = HD;
    const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const START = r => [0, 1, 2].map(i => ({ sp: "sheep", x: -1.5 + (i % 2) * 1.6, z: 11 + r() * 2 + i * 1.5 })).concat([0, 1, 2].map(i => ({ sp: "chicken", x: 3 + (i % 2) * 0.8, z: 9 + i * 1.4 + r() })));
    const G = { gate: { x: 0, z: 0 }, home: { x: 0, z: 12 } };
    /** bot(p, rest, T) → where she wants to go */
    function play(seed, bot, secs = 240, n = 1, start = START) {
      const r = rng(seed), M = start(r).map(m => Object.assign({ v: 0, h: 0, in: false }, m)), P = []; for (let i = 0; i < n; i++) P.push({ x: 4 - i * 8, z: 4, speed: 0, grass: false }); let far = 0, T = 0;
      for (; T < secs && M.some(m => !m.in); T += 1 / 30) {
        const rest = M.filter(m => !m.in);
        P.forEach((p, i) => { const w = bot(p, rest, T, i); const dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz), v = d < 0.15 ? 0 : w.v || 3.2; p.speed = v; p.grass = !!w.grass; if (v) { p.x += dx / d * v / 30; p.z += dz / d * v / 30; } });
        for (const m of rest) { const q = wish(m, P, G, rest.filter(o => o !== m && o.sp === "sheep")); m.v += (q.v - m.v) * Math.min(1, (q.v > m.v ? 6 : 4) / 30); if (q.v > 0) { const a = Math.atan2(q.vx, q.vz); m.h += Math.atan2(Math.sin(a - m.h), Math.cos(a - m.h)) * Math.min(1, (m.sp === "chicken" ? 11 : 6) / 30); } m.x += Math.sin(m.h) * m.v / 30; m.z += Math.cos(m.h) * m.v / 30; if (Math.hypot(m.x, m.z) < H.gate) m.in = true; far = Math.max(far, Math.hypot(m.x, m.z - 12)); if (!Number.isFinite(m.x + m.z)) throw new Error("NaN"); }
      }
      return { T: Math.round(T), home: M.filter(m => m.in).length, far };
    }
    // the sensible one: goes round behind the farthest one (never through them), then walks at it toward the ramp
    const herder = v => (p, rest) => { const m = rest.reduce((a, b) => (Math.hypot(b.x, b.z) > Math.hypot(a.x, a.z) ? b : a)), d = Math.hypot(m.x, m.z) || 1, bx = m.x + m.x / d * 2.3, bz = m.z + m.z / d * 2.3; const side = (p.x * m.x + p.z * m.z) / d < d + 0.6; if (side && Math.hypot(p.x - bx, p.z - bz) > 2) { const s = (p.x * m.z - p.z * m.x) > 0 ? 1 : -1; if (Math.abs((p.x * m.z - p.z * m.x) / d) < 5.4) return { x: p.x + m.z / d * s * 4 + m.x / d * 1.2, z: p.z - m.x / d * s * 4 + m.z / d * 1.2, v }; return { x: bx + m.z / d * s * 5.6, z: bz - m.x / d * s * 5.6, v }; } return { x: bx, z: bz, v }; };
    const S = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], walk = S.map(s => play(s, herder(3.2))), T = walk.map(x => x.T).sort((a, b) => a - b);
    t.check("walking round behind them brings all six home, every time", walk.every(x => x.home === 6), JSON.stringify(walk));
    t.check(`…in a minute or so, not in ten seconds (median ${T[6]} s, longest ${T[11]} s)`, T[6] >= 14 && T[6] <= 120 && T[11] <= 200, T.join(" "));
    const two = S.map(s => play(s, herder(3.2), 240, 2)); const T2 = two.map(x => x.T).sort((a, b) => a - b); t.check(`two players work too (median ${T2[6]} s)`, two.every(x => x.home === 6), JSON.stringify(two));
    const idle = S.map(s => play(s, p => ({ x: p.x, z: p.z }), 120)); t.check("standing about brings nobody home", idle.every(x => x.home === 0), JSON.stringify(idle.map(x => x.home)));
    const wild = S.map(s => { const r = rng(s + 99); let w = { x: 0, z: 10 }, n = 0; return play(s, () => { if (++n % 40 === 0) w = { x: (r() - 0.5) * 24, z: r() * 24, v: 6.4 }; return w; }, 120); }); t.check(`charging about: nobody ever gets further than ${H.roam + 8} m from where they got out`, wild.every(x => x.far < H.roam + 8), JSON.stringify(wild.map(x => +x.far.toFixed(1))));
    // the cow
    const cow = () => [{ sp: "cow", x: 0, z: 13 }];
    t.check("a cow can't be pushed, chased or honked at", S.slice(0, 4).every(s => { const r = play(s, (p, rest, T) => ({ x: Math.sin(T) * 2, z: 13 + Math.cos(T), v: 6 }), 60, 1, cow); return r.home === 0 && r.far < 1.2; }));
    const led = play(3, (p, rest) => ({ x: 0, z: -1.2, v: p.z > rest[0].z - 3 ? 3.2 : 1.6, grass: true }), 60, 1, cow); t.check(`…but walk ahead of her with grass and she goes up the ramp (${led.T} s)`, led.home === 1, JSON.stringify(led));
    t.check("stand still with the grass and she eats it", wish({ sp: "cow", x: 0, z: 20 }, [{ x: 0.8, z: 20, grass: true }], G).why === "bite");
    // whose screen
    t.check("the nearest player's screen moves it; it doesn't flicker between two", owns(3, null, false) && !owns(20, null, false) && !owns(5, 4.2, false) && owns(5, 4.2, true) && !owns(9, 3, true) && !(owns(4, 4.4, false)) && owns(4, 8, false));
    t.check("bits", bits(0) === 0 && bits(63) === 6 && bits(5) === 2);
  },
};
