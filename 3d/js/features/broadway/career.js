// features/broadway/career.js — 🌟 THE LADDER AND THE FAME (pure: Node's test `broadwayrules` plays whole careers with it). From a radiator costume on the
// corner to her name in the bulbs. FAME = how known she is, 0 … 100: it grows with every time she's seen, less the nearer she is to what a rung can give,
// and fades slowly when nobody has seen her for a while (never under 60 % of the most it ever was: people don't forget a radiator).
//
// THE SAVE (store "broadway" › car): { r: rung, good: good nights on this rung, f: fame, top: the most it was, at: the last time anybody saw her (ms), n: times on, flops }
export const DAY = 86400000;
/** need = good nights (okay counts) before the next rung is offered · cap = the fame this rung can bring · pay = coins for a perfect one (careers' payroll
 *  thins it: engine.js › payCareer) · gain = fame of a perfect one from nothing. */
export const RUNGS = [
    { id: "corner", name: "The radiator on the corner", need: 1, cap: 14, pay: 21, gain: 4 },
    { id: "hat", name: "Dancer with a hat", need: 2, cap: 26, pay: 21, gain: 5 },
    { id: "row", name: "In the back row", need: 2, cap: 44, pay: 38, gain: 8 },
    { id: "words", name: "A part with words", need: 2, cap: 62, pay: 38, gain: 10 },
    { id: "under", name: "The understudy", need: 2, cap: 80, pay: 38, gain: 12 },
    { id: "lead", name: "The lead", need: Infinity, cap: 100, pay: 38, gain: 14 },
];
export const TUNE = { real: { pay: 2.3, fame: 1.7 }, fadeFrom: 3, fade: 1, floor: 0.6, hook: 0.05, okay: 0.45, good: 0.66, great: 0.86, up: 0.6 };
export const fresh = () => ({ r: 0, good: 0, f: 0, top: 0, at: 0, n: 0, flops: 0 });
export function clean(c) { const d = fresh(); if (!c || typeof c !== "object") return d; for (const k in d) if (typeof c[k] === "number" && isFinite(c[k])) d[k] = Math.max(0, c[k]); d.r = Math.min(RUNGS.length - 1, d.r | 0); d.f = Math.min(100, d.f); d.top = Math.min(100, Math.max(d.top, d.f)); return d; }
/** Her fame now. */
export function fameNow(c, now) { const away = c.at ? Math.max(0, (now - c.at) / DAY - TUNE.fadeFrom) : 0; return away ? Math.min(c.f, Math.max(c.top * TUNE.floor, c.f - away * TUNE.fade)) : c.f; }
/** Somebody saw her: k = how much of it (a perfect one = the rung's gain). Always a little, never a loss. */
export function seen(c, gain, cap, now) { const f = fameNow(c, now), room = Math.max(0, 1 - f / cap); c.f = Math.min(100, f + gain * Math.max(room, f < 100 ? 0.02 : 0)); c.top = Math.max(c.top, c.f); c.at = now; return c.f - f; }
/** How it went, by the house's mood at the end + how much she got right (both 0 … 1). hooked = the big hook came. */
export function verdict({ mood, acc, hooked }) { if (hooked) return { q: "flop", k: 0.25 }; const k = Math.max(0, Math.min(1, 0.55 * acc + 0.45 * mood)); return { q: k >= TUNE.great ? "great" : k >= TUNE.good ? "good" : k >= TUNE.okay ? "okay" : "poor", k }; }
/** One time on: what it's worth. o: { rung, mood, acc, hooked, real } → { q, k, want (coins before the payroll), fame, up (a rung is open) } */
export function played(c, o, now) {
    const R = RUNGS[o.rung], v = verdict(o), re = o.real ? TUNE.real : { pay: 1, fame: 1 }; c.n++; if (v.q === "flop") c.flops++;
    const fame = seen(c, R.gain * re.fame * (v.q === "flop" ? 0.2 : v.k), R.cap, now), want = Math.round(R.pay * re.pay * (v.q === "flop" ? 0.3 : 0.4 + 0.6 * v.k));
    let up = false; if (o.rung === c.r && (v.q === "okay" || v.q === "good" || v.q === "great")) { c.good++; if (c.good >= R.need && c.r < RUNGS.length - 1) { c.r++; c.good = 0; up = true; } }
    return { q: v.q, k: v.k, want, fame, up };
}
export const goodLeft = c => Math.max(0, RUNGS[c.r].need - c.good);

// ── the chart: what she has to do, from the score itself ──
/** Which of the three (0 arms ◄ · 1 turn · 2 legs ►) a step is. */
export const LANE = { hands: 0, jazz: 0, fan: 0, steam: 0, gasp: 0, notme: 0, shiver: 0, grand: 0, point: 0, smile: 0, bow: 0, wring: 0, ball: 0, sway: 1, half: 1, spin: 1, bounce: 1, row: 1, still: 1, sleep: 1, kick: 2, tap: 2, step: 2, march: 2, broadway: 2, conga: 2 };
const PAT = [[0, 0, 1, 0], [0, 2, 0, 1], [0, 0, 2, 1], [0, 1, 0, 2]];
/** dances → notes every `every` beats, the lane by the step, one in four somewhere else. beat(t) = the score's beat. */
export function notesOf(dances, beat, every, seed, segs) {
    const out = []; let bar = 0, last = -9;
    for (const d of [...dances].sort((a, b) => a.t0 - b.t0)) {
        const L = LANE[d.move]; if (L == null || d.move === "still" || d.move === "sleep") continue; const b0 = beat(d.t0 + 0.03), b1 = beat(d.t1 - 0.05); if (b0 == null || b1 == null) continue;
        for (let b = Math.ceil(b0 / every) * every; b < b1; b += every) { let lo = d.t0, hi = d.t1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (beat(m) < b) lo = m; else hi = m; } const t = (lo + hi) / 2; if (t - last < 0.5 || (segs && !segs.some(s => t > s[0] + 1.6 && t < s[1] - 0.2))) continue; last = t; const p = PAT[(Math.floor(bar / 4) + seed) % PAT.length][bar % 4]; bar++; out.push({ k: "note", t, lane: (L + p) % 3 }); }
    }
    return out;
}
/** Notes make way for everything with words in it. */
export function clear(notes, big) { return notes.filter(n => !big.some(b => n.t > b.t0 - 0.7 && n.t < b.t + 0.6)); }
