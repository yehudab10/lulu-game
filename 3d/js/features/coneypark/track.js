// features/coneypark/track.js — THE KRECHTZER's track, pure numbers (no three.js: scripts/tests3d/coneypark.js checks it in
// Node too). A closed curve through hand-placed points, sampled every STEP metres, and the ride worked out ONCE from real
// energy (what the hill gives, friction takes): a table of where the train is at every moment since it left. So the ride is
// a pure function of the clock: every screen shows the same train at the same place, with nothing sent.
//
// Local frame: x along the boardwalk, +z = the front (the boardwalk + the sea), y up. The station is the front straight.
export const STEP = 0.5, G = 9.81;
/** [x, y, z]: the station → the far turn → the clicking hill (backwards along the rear) → the top turn, the sea in front of
 *  her → THE DROP along the front → camelback → the high turn → the rabbit hops → the low turn → the brakes. */
export const POINTS = [
    [-8, 1.3, 11], [4, 1.3, 11], [16, 1.3, 11], [28, 1.3, 10.2], [36, 1.35, 5], [38, 1.5, -2], [34, 2.0, -9], [26, 3.6, -11],
    [16, 7.0, -11.2], [4, 11.1, -11.2], [-8, 15.2, -11.2], [-19, 18.6, -11], [-28, 20, -9.5], [-34, 20.2, -3.6], [-33, 19.6, 2.8], [-27, 17.4, 5.6],
    [-19, 9.6, 6], [-12, 3.8, 6], [-5, 2.4, 6], [2.5, 5.6, 6], [10, 8.0, 6], [17, 5.9, 6], [23.5, 3.6, 5.7], [29, 4.4, 4.2], [32.5, 6.2, 0],
    [29, 6.6, -4.6], [22, 4.8, -5.4], [14.5, 2.6, -5.4], [7.5, 3.9, -5.4], [1, 4.9, -5.4], [-6, 3.6, -5.4], [-13, 2.4, -5.4], [-20, 3.2, -5.4], [-27, 4.0, -4.6],
    [-32.5, 3.8, -0.6], [-33.5, 3.0, 5], [-29.5, 2.0, 9.8], [-22, 1.4, 11], [-15, 1.3, 11],
];
export const RIDE = {
    dwell: 20, bars: 4,                          // seconds in the station · the bars come down this long before it leaves
    launch: 3.0, chain: 3.1, floor: 3.2,         // m/s: rolling out · the lift chain · never slower than this on the hills
    mu: 0.06, drag: 0.0042,                      // rolling friction · air
    brakeIn: 26, brakeTo: 1.6,                   // the brakes bite this many metres before the station; creeping in
    gap: 2.45, cars: 4, trains: 2,
};

function catmull(p0, p1, p2, p3, t, k) {
    const a = p0[k], b = p1[k], c = p2[k], d = p3[k];
    return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
}
const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

let T = null;
/** The table: N samples each STEP' apart: P (position), F (forward), U (up, banked), R (right), len, and the timetable. */
export function track() {
    if (T) return T;
    const n = POINTS.length, dense = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < 40; j++) {
        const q = [-1, 0, 1, 2].map(o => POINTS[(i + o + n) % n]);
        dense.push([0, 1, 2].map(k => catmull(q[0], q[1], q[2], q[3], j / 40, k)));
    }
    const cum = [0];
    for (let i = 1; i <= dense.length; i++) { const a = dense[i - 1], b = dense[i % dense.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
    const len = cum[dense.length], N = Math.round(len / STEP), ds = len / N;
    // (s = 0 is the middle of the station: x = 1 on the front straight)
    let s0 = 0; for (let i = 0; i < dense.length; i++) if (dense[i][2] > 10.9 && dense[i][0] >= 1 && dense[i][0] < 8) { s0 = cum[i]; break; }
    const P = [];
    for (let i = 0, k = 0; i < N; i++) {
        const s = (s0 + i * ds) % len;
        if (i && s < cum[k]) k = 0;
        while (cum[k + 1] < s) k++;
        const a = dense[k], b = dense[(k + 1) % dense.length], u = (s - cum[k]) / (cum[k + 1] - cum[k]);
        P.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
    }
    const at = i => P[((i % N) + N) % N];
    const F = P.map((_, i) => { const a = at(i - 1), b = at(i + 1); return norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); });
    // the ride's speed by place: out of the station, the chain, then energy; the brakes at the end
    let top = 0; for (let i = 0; i < N; i++) if (P[i][1] > P[top][1]) top = i;
    const liftIn = P.findIndex((p, i) => i > 20 && F[i][1] > 0.1), V = new Float64Array(N);
    const brakeAt = N - Math.round(RIDE.brakeIn / ds), H = i => { let h = 0; for (let k = -7; k <= 7; k++) h += at(i + k)[1]; return h / 15; };
    let v = 0.3;
    for (let i = 0; i < N; i++) {
        if (i < liftIn) v = Math.min(RIDE.launch + i * ds * 0.03, v + 0.3);
        else if (i <= top) v += (RIDE.chain - v) * 0.08;
        else {
            v = Math.sqrt(Math.max(RIDE.floor * RIDE.floor, v * v - 2 * G * (H(i) - H(i - 1)) - 2 * ds * (RIDE.mu * G + RIDE.drag * v * v)));
            if (i >= brakeAt) { const left = (N - i) * ds, want = Math.sqrt(RIDE.brakeTo ** 2 + 2 * 4.2 * Math.max(0, left - 4)); v = Math.min(v, want); if (left < 4) v = Math.min(v, Math.max(0.35, Math.sqrt(2 * 0.45 * left))); }
        }
        V[i] = v;
    }
    // the timetable: time at each sample
    const TT = new Float64Array(N + 1);
    for (let i = 0; i < N; i++) TT[i + 1] = TT[i] + ds / Math.max(0.3, (V[i] + V[(i + 1) % N] * (i < N - 1 ? 1 : 0)) / (i < N - 1 ? 2 : 1));
    // the bank: what the turn throws at her, smoothed (a wooden coaster: never past ~38°)
    const raw = F.map((f, i) => { const a = at(i - 4), b = at(i + 4), A = Math.atan2(F[(i - 4 + N) % N][0], F[(i - 4 + N) % N][2]), B = Math.atan2(F[(i + 4) % N][0], F[(i + 4) % N][2]); let d = B - A; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return Math.max(-0.66, Math.min(0.66, Math.atan(V[i] * V[i] * (d / l) / G) * 0.75)); });
    const bank = raw.map((_, i) => { let s = 0, w = 0; for (let k = -14; k <= 14; k++) { const q = 15 - Math.abs(k); s += raw[(i + k + N) % N] * q; w += q; } return s / w; });
    for (let i = 0; i < 16; i++) { bank[i] *= i / 16; bank[N - 1 - i] *= i / 16; }
    const U = [], R = [];
    for (let i = 0; i < N; i++) {
        const f = F[i], r0 = norm([-f[2], 0, f[0]]);                                      // right, level (forward +z → right −x: three.js, y up)
        const u0 = [r0[1] * f[2] - r0[2] * f[1], r0[2] * f[0] - r0[0] * f[2], r0[0] * f[1] - r0[1] * f[0]];
        const c = Math.cos(bank[i]), s = Math.sin(bank[i]);                               // (a left turn — yaw growing — leans the up vector left)
        const u = [0, 1, 2].map(k => u0[k] * c - r0[k] * s);
        U.push(u); R.push([0, 1, 2].map(k => r0[k] * c + u0[k] * s));
    }
    // the moments that matter (seconds since it left)
    let drop = top; while (F[drop % N][1] > -0.55) drop++;
    let low = drop; while (at(low + 1)[1] < at(low)[1]) low++;
    T = { N, ds, len, P, F, U, R, V, TT, bank, top, liftIn, drop, low, brakeAt, time: TT[N], tLift: TT[liftIn], tTop: TT[top], tDrop: TT[drop], tLow: TT[low], tBrake: TT[brakeAt], period: TT[N] + RIDE.dwell };
    return T;
}

/** Seconds since it left → metres along (0 … len). */
export function sAt(t) {
    const K = track();
    if (t <= 0) return 0;
    if (t >= K.time) return K.len;
    let lo = 0, hi = K.N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (K.TT[m] <= t) lo = m; else hi = m; }
    return (lo + (t - K.TT[lo]) / (K.TT[lo + 1] - K.TT[lo])) * K.ds;
}
/** A place along the track → out = { p, f, u, r } (arrays, filled in place: nothing made per frame). */
export function placeAt(s, out) {
    const K = track(), x = ((s / K.ds) % K.N + K.N) % K.N, i = Math.floor(x) % K.N, j = (i + 1) % K.N, k = x - Math.floor(x);
    for (let q = 0; q < 3; q++) {
        out.p[q] = K.P[i][q] + (K.P[j][q] - K.P[i][q]) * k; out.f[q] = K.F[i][q] + (K.F[j][q] - K.F[i][q]) * k;
        out.u[q] = K.U[i][q] + (K.U[j][q] - K.U[i][q]) * k; out.r[q] = K.R[i][q] + (K.R[j][q] - K.R[i][q]) * k;
    }
    return out;
}
export const place = () => ({ p: [0, 0, 0], f: [0, 0, 1], u: [0, 1, 0], r: [-1, 0, 0] });
/** Train `k` at clock `now` (seconds) → { in: seconds left in the station (0 = out), t: seconds since it left, trip: its number }. */
export function trainAt(k, now, out) {
    const K = track(), x = now + k * K.period / RIDE.trains, trip = Math.floor(x / K.period), ph = x - trip * K.period;
    out.trip = trip * RIDE.trains + k; out.in = ph < RIDE.dwell ? RIDE.dwell - ph : 0; out.t = ph < RIDE.dwell ? 0 : ph - RIDE.dwell;
    return out;
}
