// 🌟 THE LADDER, IN NUMBERS (ci/broadway; Node only, features/broadway/career.js + hershow.js are pure): a career from the corner to the lead, fame that never drops for
// doing more, and no coin faucet (golden rule 5: an honest hour is about 951 coins).
const path = require("path"), { pathToFileURL } = require("url"), F = p => import(pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", ...p.split("/"))).href);
const HOUR = 951;
module.exports = {
  name: "broadwayrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const C = await F("broadway/career.js"), R = await F("careers/rules.js"), D = C.DAY;
    // a good player's whole climb
    const c = C.fresh(); let now = 1e12, n = 0, fell = 0, zero = 0; while (c.r < 5 && n < 60) { const f0 = C.fameNow(c, now), r = C.played(c, { rung: c.r, mood: 0.8, acc: 0.8 }, now); if (C.fameNow(c, now) < f0) fell++; if (!(r.fame > 0)) zero++; n++; now += 3 * 60000; } t.check("a good player is the lead after about nine nights", c.r === 5 && n >= 8 && n <= 12, `${n} nights, fame ${c.f.toFixed(1)}`);
    for (let i = 0; i < 120; i++) { const f0 = C.fameNow(c, now), r = C.played(c, { rung: i % 6, mood: Math.random(), acc: Math.random(), hooked: i % 9 === 0, real: i % 4 === 0 }, now); if (C.fameNow(c, now) < f0 - 1e-9) fell++; if (f0 < 99.9 && !(r.fame > 0)) zero++; now += 3 * 60000; } t.check("being seen never makes her less known, and always a little more", fell === 0 && zero === 0 && c.f <= 100, `fame ${c.f.toFixed(1)}`);
    const top = c.top, a = C.fameNow(c, now + 2 * D), b = C.fameNow(c, now + 20 * D), z = C.fameNow(c, now + 900 * D); t.check("away for a day or two: nothing; for weeks: it fades; for years: they still remember the radiator", a === c.f && b < a && z >= top * 0.6 - 1e-9 && z < b, [a, b, z].map(v => v.toFixed(1)).join(" "));
    // the best that can be earned: perfect, one straight after another, the time each really takes (street 70 s, a short show 125 s, a real one 330 s with the wait)
    const rate = (rung, secs, real) => { let w = 0, paid = 0; const q = C.fresh(); q.r = rung; const N = Math.floor(3600 / secs); for (let i = 0; i < N; i++) { const p = C.played(q, { rung, mood: 1, acc: 1, real }, now); paid += R.capPay(p.want, w); w += p.want; } let paid2 = 0; for (let i = 0; i < N; i++) { const p = C.played(q, { rung, mood: 1, acc: 1, real }, now); paid2 += R.capPay(p.want, w); w += p.want; } return [paid, paid2]; };
    const H = { corner: rate(0, 70), hat: rate(1, 70), row: rate(2, 125), words: rate(3, 125), lead: rate(5, 125), real: rate(5, 330, true) }; t.check("perfect, without a breath, an hour of it stays under an honest hour, and the second hour is thinner", Object.values(H).every(([x, y]) => x < HOUR && y < x), JSON.stringify(H));
    if (module.exports.more) await module.exports.more(t, F, HOUR);
  },
};
