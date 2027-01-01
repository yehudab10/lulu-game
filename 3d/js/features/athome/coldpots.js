// features/athome/coldpots.js — HER POTS COME HOME (season 2, chapter 7: 7.6, coldsoup.js): down the road on their sides, slower and slower, once round, and they lie down in front of Ima's shoes. Only numbers, nothing drawn: the picture (coldsoup.js) and the sounds (docs/story/sound/make/cold-pots.py) are made out of the same ones.
//     const P = pot(k)       P.at(t, o) → o: { x, z, y (its middle), way: the way it rolls, roll: how far round, lie: 1 on its side … 0 standing, tilt, turn: which side of its rim touches, over } · P.knocks: [[seconds, how hard 0 … 1, "roll" | "rim" | "still"], …] · P.rolls: so long it's rolling · P.secs: then it lies there
// Meters: coldsoup.js' own (0 / 0: the curb in front of the awning, x along the street, z out into it).
/** Its radius, how high it is. It has two handles: that's what clanks, twice a turn */
export const R = 0.153, H = 0.19;
/** What comes, one after another. from: how far up the street · lane: how far out · bow: so far before the end it begins to swing over to the curb · to: where it lies in the end · v: how fast at first, how fast when it begins to circle · ring: how big the circle is · size */
export const POTS = [          // (the first one goes farthest, the others stop short of it: none of them rolls through one that's already there)
    { from: -14.6, lane: 3.0, to: [0.47, 1.04], v: [5.6, 1.35], ring: 0.30, size: 1 }, { from: -14, lane: 2.7, to: [-0.05, 0.97], v: [5.4, 1.25], ring: 0.22, size: 0.94 },
    { from: -14.9, lane: 2.5, to: [-0.56, 0.88], v: [5.4, 1.25], ring: 0.21, size: 0.88 }, { from: -15.4, lane: 3.3, to: [-1.02, 1.19], v: [5.6, 1.25], ring: 0.20, size: 0.97 },          // (these two together)
    { from: -11.0, lane: 2.5, bow: 8.4, to: [-0.24, 1.47], v: [3.3, 1.0], ring: 0.17, size: 0.56 },          // (the smallest one, a good while after: it lies in front, where one sees it from everywhere)
];
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
/** The wobble at the end: how long, how many turns of the rim a second at first and at the end, how askew at first */
const WOB = { secs: 1.75, first: 2.1, most: 15, tilt: 0.95 };
export function pot(k) {
    const o = POTS[k], r = R * o.size, [v0, v1] = o.v, q = o.ring, [ex, ez] = o.to, bow = o.bow || 5.2;
    // the way: along the lane, over to the curb in one long bow, then once round, and there it is. A point every 2 cm, with the length so far
    const P = [], put = (x, z) => { const l = P[P.length - 1]; P.push([x, z, l ? l[2] + Math.hypot(x - l[0], z - l[1]) : 0]); };
    for (let x = o.from; x < ex; x += 0.02) put(x, lerp(o.lane, ez, ease((x - (ex - bow)) / bow))); const ring0 = P[P.length - 1][2]; for (let a = 0.05; a <= 2 * PI; a += 0.05) { const w = q * (1 - 0.35 * a / (2 * PI)); put(ex + w * Math.sin(a), ez + w * (1 - Math.cos(a)) * 0.9); } const L = P[P.length - 1][2];
    // how fast: v0 at the top, v1 where the circle begins, next to nothing at the end of it
    const speed = s => s < ring0 ? Math.sqrt(lerp(v0 * v0, v1 * v1, s / ring0)) : lerp(v1, 0.42, (s - ring0) / (L - ring0)), T = [[0, 0]]; { let s = 0, t = 0; const dt = 1 / 240; while (s < L) { s += speed(s) * dt; t += dt; T.push([t, Math.min(s, L)]); } } const tr = T[T.length - 1][0], secs = tr + WOB.secs;
    const along = t => { const i = cl(t * 240, 0, T.length - 1), a = Math.floor(i), b = Math.min(T.length - 1, a + 1); return lerp(T[a][1], T[b][1], i - a); }; let hint = 0;
    const where = s => { if (P[hint][2] > s) hint = 0; while (hint < P.length - 2 && P[hint + 1][2] < s) hint++; const a = P[hint], b = P[hint + 1], u = cl((s - a[2]) / (b[2] - a[2] || 1)); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[0] - a[0], b[1] - a[1])]; };
    // the rim runs round: so many turns, u seconds after it has begun
    const turns = u => { const g = WOB.most / WOB.first; return WOB.first * WOB.secs * (Math.pow(g, u / WOB.secs) - 1) / Math.log(g); }, tilt = u => WOB.tilt * Math.pow(1 - cl(u / WOB.secs), 0.62), knocks = [];
    { let n = 0; for (const [t, s] of T) { const m = Math.floor(s / (PI * r)); if (m !== n) { n = m; knocks.push([+t.toFixed(4), +cl(0.25 + 0.16 * speed(s) + 0.12 * ((n * 7) % 3 - 1), 0.15, 1).toFixed(3), "roll"]); } } n = 0; for (let u = 0; u < WOB.secs; u += 1 / 480) { const m = Math.floor(turns(u)); if (m !== n) { n = m; knocks.push([+(tr + u).toFixed(4), +cl(0.15 + 0.75 * tilt(u) / WOB.tilt).toFixed(3), "rim"]); } } knocks.push([+secs.toFixed(4), 0.5, "still"]); }
    return { ...o, r, secs, rolls: tr, knocks, at(t, a = {}) {
        const s = along(Math.min(t, tr)), [x, z, way] = where(s), u = Math.max(0, t - tr), fall = ease(u / 0.34); a.x = x; a.z = z; a.way = way; a.roll = s / r; a.v = t < tr ? speed(s) : 0; a.over = t >= secs; a.lie = 1 - fall; a.tilt = tilt(u) * fall; a.turn = turns(Math.min(u, WOB.secs)) * 2 * PI; a.lean = s > ring0 && t < tr ? 0.35 * Math.sin(PI * cl((s - ring0) / (L - ring0))) : 0;
        // (on its side its middle is as high as it's wide, and its handles lift it a little, twice a turn)
        a.y = lerp(H * o.size / 2 + r * Math.sin(a.tilt) * 0.9, r + 0.012 * Math.abs(Math.sin(a.roll)) * cl(a.v), a.lie); return a;
    } };
}
/** the closest any of them comes to one that's lying there already: middle to middle, less both of their radii (m) */
export function closest() { let m = 9, who = null; const P = POTS.map((_, k) => pot(k)), a = {}, b = {}; for (let k = 1; k < P.length; k++) for (let j = 0; j < k; j++) { if (k === 3 && j === 2) continue; P[j].at(99, b); const x = b.x, z = b.z; for (let t = 0; t < P[k].secs; t += 0.02) { P[k].at(t, a); const d = Math.hypot(a.x - x, a.z - z) - P[k].r - P[j].r; if (d < m) { m = d; who = [k, j, +t.toFixed(2)]; } } } return [+m.toFixed(3), who]; }
