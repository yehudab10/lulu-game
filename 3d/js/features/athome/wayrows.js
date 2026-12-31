// features/athome/wayrows.js — A ROW OF PARKED CARS THAT MOVES UP (season 2, chapter 3: 3.4, docs/next/home/up.md). No three.js in here and no page: a sim can play it.
//   const R = row({ side, x0, x1, seed })      between two crossings, along x. R.cars: { x (its middle), L (half its length), shape, paint }, from x0 to x1
//   const M = R.opens(x, g)      one points at a door at x: a gap of g meters right there → { a, b: the gap · secs · moves: [{ car, from, to, t0, t1, hits, last, k }] } in the order they arrive.      R.tick(dt): the cars are where they are at that moment
// THE FREE SPACE IN A ROW IS ALWAYS THE SAME: it only collects in front of the door one points at. The farthest close up first and it runs TOWARD the door: each has farther to go than the one before, so it gets faster and bigger by itself, and the last one, right at the door, goes the whole length of the pink car.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Half as long as they are (../town/carshape.js › SHAPES) */
export const HALF = { sedan: 2.36, minivan: 2.50, suv: 2.40, wagon: 2.44 };
/** Seconds. lead: from the finger to the first click (the row coughs meanwhile) · first, less, least: from one click to the next, each so much shorter, down to this · breath: before the last one · go: how long a car takes, for its first meter and for each one after it · bump: what stays between two bumpers (m) · spare: what a row has left over besides one pink car, to have the gap exactly at the door · snap: so far beside the middle of the door is still in front of it, if half the row can stay where it is */
export const RULE = { lead: 0.34, first: 0.150, less: 0.88, least: 0.052, breath: 0.075, go: [0.17, 0.045], bump: 0.05, spare: 2.6, snap: 0.9 };
const PAINT = ["#7E93A8", "#C9BFA8", "#8C3A33", "#3C4A5A", "#D8D3C6", "#5F7A66", "#B98A4C", "#8A8F96", "#4A5C7A", "#2C2F36", "#E4E2DA", "#6B7F8C"], KIND = ["sedan", "minivan", "suv", "sedan", "wagon", "minivan", "sedan", "suv"];
/** Cars that only stand there, between two things: as many as fit */
export const FULL = { ...RULE, spare: 0.02 };
/** THE WAY HOME: both curbs full, one car every PITCH meters, the right one half a car further than the left, like the teeth of a zipper. → rows as below, only they can't be opened: the wave does that (way.js) */
export const PITCH = 5.3;
export function teeth(blocks) { return blocks.flatMap(([x0, x1], b) => [-1, 1].map(side => { const all = []; for (let x = x0 + 2.6 + (side > 0 ? PITCH / 2 : 0), i = 0; x < x1 - 2.4; x += PITCH, i++) { const k = (b * 5 + i * 7 + (side > 0 ? 3 : 0)), shape = KIND[k % KIND.length]; all.push({ x, L: HALF[shape], shape, paint: PAINT[(i * 5 + b * 3 + (side > 0 ? 7 : 0)) % PAINT.length], jolt: 0, v: 0, hop: 0, o: 0, on: false }); } return { side, x0, x1, cars: all, all, tick() {}, kind: "teeth" }; })); }
export function row({ side = 1, x0, x1, seed = 1, g = 5, rule = RULE }) {
    const R = rng(seed * 7919 + 13), cars = []; let len = 0; for (;;) { const room = L => len + 2 * L + rule.bump * (cars.length + 2) <= x1 - x0 - g - rule.spare; let shape = KIND[Math.floor(R() * KIND.length)]; if (!room(HALF[shape])) { if (cars.length || !room(HALF.sedan)) break; shape = "sedan"; } const L = HALF[shape]; cars.push({ x: 0, L, shape, paint: PAINT[Math.floor(R() * PAINT.length)], i: cars.length, jolt: 0, v: 0, hop: 0 }); len += 2 * L; }
    // they stand as people park: a little here, a little there
    const free = x1 - x0 - len, w = cars.map(() => 0.5 + R()), all = w.reduce((s, q) => s + q, 0.6); let x = x0; cars.forEach((c, i) => { x += free * w[i] / all; c.x = x + c.L; x += 2 * c.L; });
    const O = {
        rule, side, x0, x1, cars, /* every one, also those that have gone up onto the sidewalk */ all: [...cars], move: null, t: 0, gap: null,
        /** How it would stand with the gap at x: k: so many cars below it */
        plan(x, g) {
            let best = null; for (let k = 0; k <= cars.length; k++) { let lo = x0, hi = x1; for (let i = 0; i < k; i++) lo += 2 * cars[i].L + rule.bump; for (let i = k; i < cars.length; i++) hi -= 2 * cars[i].L + rule.bump; if (hi - lo < g) continue; let a = cl(x - g / 2, lo, hi - g); const up = cars[k] && cars[k].x - cars[k].L - rule.bump - g, dn = k && cars[k - 1].x + cars[k - 1].L + rule.bump; for (const q of [up, dn]) if (q && O.gap && Math.abs(q - (x - g / 2)) < rule.snap && q >= lo - 0.01 && q <= hi - g + 0.01) { a = q; break; }          /* (those who stand right already stay where they are) */ const off = Math.abs(a + g / 2 - x); let far = 0; const to = []; let p = a; for (let i = k - 1; i >= 0; i--) { p -= rule.bump + cars[i].L; to[i] = p; p -= cars[i].L; } p = a + g; for (let i = k; i < cars.length; i++) { p += rule.bump + cars[i].L; to[i] = p; p += cars[i].L; } for (let i = 0; i < cars.length; i++) far += Math.abs(to[i] - cars[i].x); const cost = (off > rule.snap ? off * 30 : 0) + far; if (!best || cost < best.cost) best = { cost, a, b: a + g, k, to, off }; }
            return best;
        },
        opens(x, g, lead = rule.lead) {
            const P = O.plan(x, g); if (!P) return null; O.move = null;          /* (pointed somewhere else in the middle of it: from where they are) */
            const left = new Set(cars.filter((c, i) => Math.abs(P.to[i] - c.x) > 0.02)), at = cars.map(c => c.x), order = [], blocked = c => { const i = c.i, q = P.to[i], l = cars[i - 1], r = cars[i + 1]; return l && left.has(l) && at[i - 1] + l.L > q - c.L + 0.01 || r && left.has(r) && at[i + 1] - r.L < q + c.L - 0.01; }, d = c => Math.abs(P.to[c.i] - (P.a + P.b) / 2), out = c => (P.to[c.i] - c.x) * (c.i >= P.k ? 1 : -1) > 0;
            while (left.size) { let L = [...left].filter(c => !blocked(c)); if (!L.length) L = [...left]; const c = L.sort((a, b) => out(a) - out(b) || d(b) - d(a))[0]; left.delete(c); at[c.i] = P.to[c.i]; order.push(c); }
            let t = lead, step = rule.first; const n = order.length, moves = order.map((car, k) => { const last = k === n - 1; if (k) { t += step + (last && n > 3 ? rule.breath : 0); step = Math.max(rule.least, step * rule.less); } const far = Math.abs(P.to[car.i] - car.x), go = Math.min(Math.max(0.05, t - 0.02), rule.go[0] + rule.go[1] * far + (last ? 0.05 : 0)), up = car.i >= P.k; return { car, from: car.x, to: P.to[car.i], t0: t - go, t1: t, hits: cars[car.i + (up ? 1 : -1)] || null, last, k, up, did: false }; });
            O.t = 0; O.gap = { a: P.a, b: P.b, x: (P.a + P.b) / 2, off: P.off }; return O.move = { ...O.gap, moves, secs: n ? t : 0, n };
        },
        /** The other way: whoever stands at that door goes up onto the sidewalk sideways, like crabs, one step in front, one behind. steps: how many → like opens() */
        aside(x, g, lead = rule.lead, most = 2.2, steps = 6) {
            O.move = null; const n = cars.length; let best = null; for (let i = 0; i < n; i++) for (let j = i; j < Math.min(n, i + 3); j++) { const lo = i ? cars[i - 1].x + cars[i - 1].L + rule.bump : x0, hi = j < n - 1 ? cars[j + 1].x - cars[j + 1].L - rule.bump : x1; if (hi - lo < g) continue; const a = cl(x - g / 2, lo, hi - g), cost = Math.abs(a + g / 2 - x) * 6 + (j - i) * 5; if (!best || cost < best.cost) best = { cost, a, i, j, off: Math.abs(a + g / 2 - x) }; } if (!best || best.off > most) return null;
            const G = cars.splice(best.i, best.j - best.i + 1); cars.forEach((c, i) => { c.i = i; }); let t = lead, s = 0.17; const moves = Array.from({ length: steps }, (_, k) => { if (k) { t += s + (k === steps - 1 ? 0.06 : 0); s *= 0.88; } return { group: G, to: x, from: x, t0: t - 0.13, t1: t, last: k === steps - 1, k, n: steps, crab: true, did: false }; }); for (const c of G) c.crab = 0; O.t = 0; O.gap = { a: best.a, b: best.a + g, x: best.a + g / 2, off: best.off }; return O.move = { ...O.gap, moves, secs: t, n: steps, crab: true };
        },
        /** at once: where they are when it's over */
        ends() { const M = O.move; O.move = null; if (M) for (const m of M.moves) if (m.crab) for (const c of m.group) c.crab = 1; else m.car.x = m.to; },
        /** on(m): one has arrived */
        tick(dt, on = null) {
            for (const c of O.all) { const a = -c.jolt * 520 - c.v * 17; c.v += a * dt; c.jolt += c.v * dt; c.dv = a; if (c.hop > 0) c.hop = Math.max(0, c.hop - dt); }
            const M = O.move; if (!M) return; O.t += dt; let busy = false; for (const m of M.moves) { const k = cl((O.t - m.t0) / (m.t1 - m.t0)); if (m.crab) { if (k < 1) busy = true; else if (!m.did) { m.did = true; if (on) on(m); } if (k > 0) for (const c of m.group) { c.crab = (m.k + k) / m.n; c.step = k < 1 ? (m.k % 2 ? -1 : 1) * Math.sin(Math.PI * k) : 0; } continue; } if (k < 1) busy = true; else if (!m.did) { m.did = true; const v = Math.sign(m.to - m.from) * Math.min(1, 0.45 + 0.14 * Math.abs(m.to - m.from)); m.car.v += v * 0.9; if (m.hits) m.hits.v += v * 0.7; if (on) on(m); } m.car.x = m.from + (m.to - m.from) * (k < 1 ? k ** 1.7 * (1.12 - 0.12 * k) : 1); }          // (it sets off quickly, gets faster all the way, and stops at the next bumper)
            if (!busy) O.move = null;
        },
    }; return O;
}
