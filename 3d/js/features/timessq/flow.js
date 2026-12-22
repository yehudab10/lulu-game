// features/timessq/flow.js — 🚕 THE TRAFFIC'S TIMETABLE (pure numbers, no three.js: the tests read it in Node). One stream of cabs crawls round
// the bow-tie: up Broadway, through the crossing, along Forty-Nu St, down the avenue, through the crossing again, along Canal St and round.
// The other half of every street stays open: that's her way through, whatever the stream does.
//
// EVERYTHING REPEATS EVERY `CYCLE` s OF THE WORLD'S CLOCK (0 messages, the same on every phone). A PLATOON of cars is worked out once, from
// standing at Broadway's red light until it stands there again `LAPS` cycles later; the platoons are that same journey, one cycle apart. So where
// car (platoon, slot) is at time t is one look-up: `uAt`. What makes it annoying is inside the journey: the light, the vans standing in the lane,
// the slow thing in the middle of the platoon (the tour bus, the pedicabs) that everybody behind it waits for, and where it stops for pictures.
// The gaps the stream leaves at a crossing are when people walk there: `CROSSINGS[].win`.
import { BX, NORTH, CANAL, CROSS, SEC, aveX } from "./layout.js";

const K = 66 / 130, LN = 1.75;
export const CYCLE = 60, LAPS = 3, SLOTS = 7, PERIOD = CYCLE * LAPS;
/** The light at the crossing, seconds into the cycle: Broadway's green · the avenue's green (amber = the 3 s after each). */
export const LIGHT = { broadway: [0, 21], avenue: [27, 47], amber: 3 };
/** What drives in each slot of a platoon; slot 3 is the slow one: which platoon has the bus, which the pedicabs. */
export const KIND = ["cab", "cab", "cab", "slow", "cab", "cab", "cab"], SLOW = ["bus", "pedicab", "pedicab"];
export const V = { cab: 6.6, slow: 4.4, acc: 1.9, brake: 2.6, gap: 1.7 }, HALF = { cab: 2.45, slow: 5.3 };
export const TOUR = { z: 284, dwell: 9 };          // (where the slow one stops for a picture: on the avenue, the plaza at its right hand)
const half = j => HALF[KIND[j]];

// ── the way round: points every metre ──
const PATH = (() => {
    const xL = BX - LN, zT = NORTH + LN, zB = CANAL + LN, ave = z => aveX(z) + LN * SEC, raw = [];
    const line = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5); for (let i = 0; i < n; i++) raw.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n]); };
    const bend = (a, c, b) => { for (let i = 0; i < 24; i++) { const t = i / 24, u = 1 - t; raw.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } };
    const nw = [xL, zT], ne = [ave(zT), zT], sw = [ave(zB), zB], se = [xL, zB], R = 8, ux = K / SEC, uz = 1 / SEC;
    line(xL, zB + R, xL, zT - R); bend([xL, zT - R], nw, [xL + R, zT]);
    line(xL + R, zT, ne[0] - R, zT); bend([ne[0] - R, zT], ne, [ne[0] - ux * R, zT - uz * R]);
    line(ne[0] - ux * R, zT - uz * R, sw[0] + ux * (R + 3), zB + uz * (R + 3)); bend([sw[0] + ux * (R + 3), zB + uz * (R + 3)], sw, [sw[0] + R, zB]);
    line(sw[0] + R, zB, se[0] - R, zB); bend([se[0] - R, zB], se, [xL, zB + R]);
    let L = 0; const at = [0]; for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1], b = raw[i % raw.length]; at.push(L += Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const n = Math.round(L), out = []; let k = 0;
    for (let i = 0; i < n; i++) { const u = i * L / n; while (at[k + 1] < u) k++; const a = raw[k], b = raw[(k + 1) % raw.length], f = (u - at[k]) / (at[k + 1] - at[k] || 1); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
    return { pts: out, n, len: L, step: L / n };
})();
export const LEN = PATH.len;
const mod = (a, n) => ((a % n) + n) % n;
/** The way at u metres, `side` metres to the driver's left → { x, z, h } (town-local). */
export function wayAt(u, side = 0, o = {}) {
    const f = mod(u, LEN) / PATH.step, i = Math.floor(f), k = f - i, P = PATH.pts, n = PATH.n, a = P[i % n], b = P[(i + 1) % n], c = P[(i + 2) % n];
    const x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k, dx = (b[0] - a[0]) * (1 - k) + (c[0] - b[0]) * k, dz = (b[1] - a[1]) * (1 - k) + (c[1] - b[1]) * k, L = Math.hypot(dx, dz) || 1;
    o.x = x + dz / L * side; o.z = z - dx / L * side; o.h = Math.atan2(dx, dz); return o;
}
/** How far along the way (x, z) is, and how far off it → { u, d } (nearest point; `near` = look only `span` m round there). */
export function wayOf(x, z, near = null, span = 40) {
    let best = 1e18, bi = 0; const P = PATH.pts, n = PATH.n, i0 = near == null ? 0 : Math.floor(mod(near, LEN) / PATH.step) - span, m = near == null ? n : span * 2;
    for (let j = 0; j < m; j++) { const i = mod(i0 + j, n), d = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2; if (d < best) { best = d; bi = i; } }
    return { u: bi * PATH.step, d: Math.sqrt(best) };
}
/** Broadway / the avenue at height z on the way (u). */
export const uBroadway = z => wayOf(BX - LN, z).u, uAvenue = z => wayOf(aveX(z) + LN * SEC, z).u;

// ── the vans "for two minutes": where one may stand (beside the kerb's parked cars, half in the lane) ──
//   d = metres right of the street's middle, going its `dir`; on the stream's own side the stream swings round it, on the other side SHE does.
const van = (id, street, z, dir) => ({ id, street, z, dir, x: street === "bw" ? BX - dir * 2.65 : aveX(z) - dir * 2.65 * SEC, h: (street === "bw" ? 0 : Math.atan2(K, 1)) + (dir < 0 ? Math.PI : 0), stream: street === "bw" ? dir > 0 : dir < 0 });
export const VANS = [van("bw-s", "bw", 228, 1), van("bw-mid", "bw", 264, -1), van("bw-n", "bw", 392, 1), van("av-n", "av", 404, -1), van("av-mid", "av", 250, -1), van("av-s", "av", 232, 1)];
/** Which three stand there in round n of the world's clock (every VAN_T s). Never two on one stretch side by side. */
export const VAN_T = 1200;
export function vansAt(n) { const k = mod(n * 7 + 3, 6), a = [k, (k + 2) % 6, (k + 4) % 6]; return VANS.filter((v, i) => a.includes(i)); }
const SWING = 1.6;                                   // (how far left the stream goes round one)
/** How far left the stream runs at u with these vans standing. */
export function swingAt(u, vans) { let s = 0; for (const v of vans) if (v.stream) { if (v.u == null) v.u = wayOf(v.x, v.z).u; const d = Math.abs(mod(u - v.u + LEN / 2, LEN) - LEN / 2); if (d < 22) { const k = d < 8 ? 1 : 1 - (d - 8) / 14; s = Math.max(s, SWING * k * k * (3 - 2 * k)); } } return s; }

// ── the crossing's four zebras (square to the street, by their middle's z; traffic.js paints them), and Canal St's two (the town's own) ──
export const ZEBRA = { bwS: 299.5, bwN: 358, avS: 301, avN: 360, wide: 3.4, canal: 211.2 };

// ── the lights' stop lines (u of a nose standing at one) and what lies between them ──
export const LINES = { broadway: uBroadway(ZEBRA.bwS - 3.6), avenue: uAvenue(ZEBRA.avN + 4.6) };
/** The crossing's own stretch of each street: nobody of the one stream is in it while the other is. */
export const BOX = { broadway: [LINES.broadway, uBroadway(340)], avenue: [LINES.avenue, uAvenue(312)] };
export const lightAt = t => { const c = mod(t, CYCLE), of = ([a, b]) => (c >= a && c < b ? "green" : c >= b && c < b + LIGHT.amber ? "amber" : "red"); return { broadway: of(LIGHT.broadway), avenue: of(LIGHT.avenue) }; };

// ── one platoon's journey, worked out once ──
const DT = 0.05, KEEP = 5, TAB = (() => {
    const u0 = LINES.broadway, U = []; let p = u0 - 0.2;
    for (let j = 0; j < SLOTS; j++) { p -= half(j); U.push(p); p -= half(j) + V.gap; }
    const v = U.map(() => 0), tab = U.map(u => [u]), N = Math.round(PERIOD / DT), end = U.map(u => u + LEN), stop = uAvenue(TOUR.z); let dwell = TOUR.dwell;
    const corner = [uBroadway(434), LEN - 0, wayOf(-30, NORTH + LN).u, wayOf(aveX(208) + 2, 208).u, wayOf(BX - 9, CANAL + LN).u];
    for (let i = 1; i <= N; i++) {
        const t = i * DT, L = lightAt(t);
        for (let j = 0; j < SLOTS; j++) {
            let vmax = KIND[j] === "slow" ? V.slow : V.cab, room = end[j] - U[j];
            for (const c of corner) { const d = mod(U[j] - c + 30, LEN) - 30; if (d > -9 && d < 11) vmax = Math.min(vmax, 4); }
            const hold = (line, green) => { const d = line - half(j) - U[j]; if (d > -0.3 && !(green === "green")) room = Math.min(room, Math.max(0, d)); };
            hold(LINES.avenue, L.avenue); hold(LINES.broadway + LEN, "red");
            if (j) room = Math.min(room, U[j - 1] - half(j - 1) - V.gap - half(j) - U[j]);
            if (KIND[j] === "slow" && dwell > 0) { const d = stop - U[j]; room = Math.min(room, Math.max(0, d)); if (d < 0.3) dwell -= DT; }
            const want = Math.min(vmax, Math.sqrt(2 * V.brake * Math.max(0, room)));
            v[j] += Math.max(-6 * DT, Math.min(V.acc * DT, want - v[j])); v[j] = Math.max(0, v[j]);
            U[j] += Math.min(v[j] * DT, Math.max(0, room));
            if (i % KEEP === 0) tab[j].push(U[j]);
        }
    }
    // (home again: what's left of a centimetre is spread over the last stand)
    return { tab: tab.map((a, j) => { a[a.length - 1] = end[j]; return Float32Array.from(a); }), left: U.map((u, j) => end[j] - u), dt: DT * KEEP };
})();
export const LEFT = TAB.left;
/** Where car (platoon, slot) is at time t (s of the world's clock): metres along the way, growing for ever (never backwards). */
export function uAt(platoon, slot, t) {
    const tt = t - platoon * CYCLE, n = Math.floor(tt / PERIOD), f = (tt - n * PERIOD) / TAB.dt, i = Math.floor(f), a = TAB.tab[slot];
    return n * LEN + a[i] + (a[Math.min(a.length - 1, i + 1)] - a[i]) * (f - i);
}

// ── when people cross ──
//   a crossing: from a to b (town-local; both ends on a pavement / the plaza), wide = how far apart they walk, at = its u on the way, win = [from, how long] s into the cycle
//   (street: never while that street has its green, so a stream that has fallen behind can use all of it and catch up)
const crossing = (id, a, b, at, wide = 3.4, street = null) => {
    const busy = new Uint8Array(CYCLE * 4), pad = wide / 2 + 1.3;
    if (street) for (let i = 0; i < CYCLE * 4; i++) if (lightAt(i / 4 - 0.5)[street] !== "red" || lightAt(i / 4 + 0.5)[street] === "green") busy[i] = 1;
    for (let i = 0; i < CYCLE * 4; i++) for (let p = 0; p < LAPS && !busy[i]; p++) for (let j = 0; j < SLOTS; j++) { const d = mod(uAt(p, j, i / 4) - at + LEN / 2, LEN) - LEN / 2; if (Math.abs(d) < half(j) + pad) { busy[i] = 1; break; } }
    let best = [0, 0]; const n = busy.length; for (let i = 0; i < n; i++) { let k = 0; while (k < n && !busy[(i + k) % n]) k++; if (k > best[1]) best = [i, k]; }
    return { id, a, b, at, wide, len: Math.hypot(b[0] - a[0], b[1] - a[1]), win: [best[0] / 4 + 0.4, best[1] / 4 - 0.8] };
};
const bw = (id, z, wide, street) => crossing(id, [BX + 6.7, z], [BX - 6.7, z], uBroadway(z), wide, street), av = (id, z, wide, street) => { const x = aveX(z), nx = 6.7 / SEC, nz = -6.7 * K / SEC; return crossing(id, [x + nx, z + nz], [x - nx, z - nz], wayOf(x + LN / SEC, z - LN * K / SEC).u, wide, street); };
const flat = (id, z, wide) => { const w = 6.7 * SEC; return crossing(id, [aveX(z) + w, z], [aveX(z) - w, z], uAvenue(z), wide); };
export const CROSSINGS = [bw("canal-bw", ZEBRA.canal, 2.4), flat("canal-av", ZEBRA.canal, 2.4), bw("bw-tip", ZEBRA.bwS, ZEBRA.wide, "broadway"), av("av-tip", ZEBRA.avS, ZEBRA.wide, "avenue"), bw("bw-isle", ZEBRA.bwN, ZEBRA.wide, "broadway"), av("av-isle", ZEBRA.avN, ZEBRA.wide, "avenue"), bw("bw-mid", 246, 2.4)];
/** Is it these people's turn at time t? (crossing c) */
export const walkOn = (c, t) => mod(t - c.win[0], CYCLE) < c.win[1];
export const HALF_OF = half;
