// features/chopper/path.js — 🚁 THE WAY THROUGH THE AIR (pure: the pads, the highway and the numbers in, a curve with its times out — the same
// on every screen). Between the towns it follows the real highway, softened: the road she knows is under her the whole time.
//   between(H, A, B, FLY)   from pad A to pad B ({ x, y, z } world, y = the roof) along highway H
//   around(A, pts, FLY)     once around over pts ({ x, z } world) and home
//   → { len, dur, at(s, out) → { x, y, z, h, bank }, sAt(t), tAt(s) }
const N = 6;                                             // (a point every ~N meters)
const cat = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
export const smooth = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

/** The corners laid out evenly, `gap` m apart, and rubbed soft `n` times (the ends stay): a curve through uneven points swings out before it turns. */
function even(G, gap, n) {
    let L = 0; const S = [0]; for (let i = 1; i < G.length; i++) S.push(L += Math.hypot(G[i].x - G[i - 1].x, G[i].z - G[i - 1].z)); const m = Math.max(4, Math.round(L / gap)), P = [];
    for (let i = 0, k = 0; i <= m; i++) { const s = L * i / m; while (k < S.length - 2 && S[k + 1] < s) k++; const u = (s - S[k]) / Math.max(1e-6, S[k + 1] - S[k]); P.push({ x: G[k].x + (G[k + 1].x - G[k].x) * u, z: G[k].z + (G[k + 1].z - G[k].z) * u }); }
    for (let q = 0; q < n; q++) { let a = P[0]; for (let i = 1; i < m; i++) { const b = P[i], c = P[i + 1]; P[i] = { x: b.x * 0.5 + (a.x + c.x) * 0.25, z: b.z * 0.5 + (a.z + c.z) * 0.25 }; a = b; } }
    return P;
}
/** A soft curve through ground points, then a height and a time for every meter of it. */
function make(G, yOf, v, F) {
    const P = [];
    for (let i = 0; i < G.length - 1; i++) {
        const a = G[Math.max(0, i - 1)], b = G[i], c = G[i + 1], d = G[Math.min(G.length - 1, i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c.x - b.x, c.z - b.z) / N));
        for (let k = 0; k < n; k++) P.push([cat(a.x, b.x, c.x, d.x, k / n), 0, cat(a.z, b.z, c.z, d.z, k / n), 0, 0]);
    }
    const e = G[G.length - 1]; P.push([e.x, 0, e.z, 0, 0]);
    const S = new Float64Array(P.length), T = new Float64Array(P.length); for (let i = 1; i < P.length; i++) S[i] = S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]);
    const len = S[P.length - 1], vAt = s => Math.max(3, Math.min(v, Math.sqrt(9 + 2 * F.up * s), Math.sqrt(9 + 2 * F.down * (len - s))));
    for (let i = 0; i < P.length; i++) {
        P[i][1] = yOf(S[i], len); const a = P[Math.max(0, i - 3)], b = P[Math.min(P.length - 1, i + 3)]; P[i][3] = Math.atan2(b[0] - a[0], b[2] - a[2]);
        if (i) T[i] = T[i - 1] + (S[i] - S[i - 1]) / vAt((S[i] + S[i - 1]) / 2);
    }
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    for (let i = 0; i < P.length; i++) { const a = Math.max(0, i - 6), b = Math.min(P.length - 1, i + 6), k = wrap(P[b][3] - P[a][3]) / Math.max(1, S[b] - S[a]), w = vAt(S[i]); P[i][4] = Math.max(-0.42, Math.min(0.42, -k * w * w / 14));  }
    const find = (A, x) => { let lo = 0, hi = P.length - 1; if (x <= A[0]) return 0; if (x >= A[hi]) return hi; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (A[m] <= x) lo = m; else hi = m; } return lo + (x - A[lo]) / Math.max(1e-6, A[hi] - A[lo]); };
    return {
        len, dur: T[P.length - 1], points: P, vAt,
        at(s, o = {}) { const f = find(S, s), i = Math.min(P.length - 2, Math.floor(f)), u = f - i, a = P[i], b = P[i + 1]; o.x = a[0] + (b[0] - a[0]) * u; o.y = a[1] + (b[1] - a[1]) * u; o.z = a[2] + (b[2] - a[2]) * u; o.h = a[3] + wrap(b[3] - a[3]) * u; o.bank = a[4] + (b[4] - a[4]) * u; return o; },
        /** How far along the point nearest (x, z) is, looked for round s0. */
        near(x, z, s0) { const c = Math.floor(find(S, s0)); let best = s0, bd = Infinity; for (let i = Math.max(0, c - 130); i < Math.min(P.length, c + 130); i++) { const d = Math.hypot(P[i][0] - x, P[i][2] - z); if (d < bd) { bd = d; best = S[i]; } } return best; },
        sAt(t) { const f = find(T, t), i = Math.min(P.length - 2, Math.floor(f)); return S[i] + (S[i + 1] - S[i]) * (f - i); },
        tAt(s) { const f = find(S, s), i = Math.min(P.length - 2, Math.floor(f)); return T[i] + (T[i + 1] - T[i]) * (f - i); },
    };
}
export function between(H, A, B, F) {
    const o = {}, sA = H.nearest(A.x, A.z, A.s, {}).s, sB = H.nearest(B.x, B.z, B.s, {}).s, dir = sB > sA ? 1 : -1, G = [{ x: A.x, z: A.z }];
    // the road's middle, averaged over 600 m: a helicopter doesn't take the bends
    const mid = s => { let x = 0, z = 0, n = 0; for (let k = -5; k <= 5; k++) { H.at(s + k * 60, o); x += o.x; z += o.z; n++; } return { x: x / n, z: z / n }; };
    for (let s = sA + dir * 640; dir * (sB - s) > 640; s += dir * 150) G.push(mid(s));
    G.push({ x: B.x, z: B.z });
    return make(even(G, 60, 22), (s, len) => { const up = smooth(s / 420), dn = smooth((len - s) / 520), y = F.cruise + F.swell * Math.sin(s / 610); return A.y + F.lift + (y - A.y - F.lift) * up + (B.y + F.hover - y) * (1 - dn); }, F.v, F);
}
/** Over pts, but down on another roof of the same town. */
export function hop(A, pts, B, F) {
    return make(even([{ x: A.x, z: A.z }, ...pts, { x: B.x, z: B.z }], 26, 5), (s, len) => { const up = smooth(s / 170), dn = smooth((len - s) / 190), y = F.round + 4 * Math.sin(s / 160); return A.y + F.lift + (y - A.y - F.lift) * up + (B.y + F.hover - y) * (1 - dn); }, F.vRound, F);
}
/** Up into the cloud over pts, or (`down`) out of it over pts to pad A. */
export function sky(A, pts, down, F) {
    const p = [{ x: A.x, z: A.z }, ...pts]; if (down) p.reverse();
    return make(even(p, 26, 5), (s, len) => (down ? A.y + F.hover + (F.cloud - A.y - F.hover) * smooth((len - s) / 420) : A.y + F.lift + (F.cloud - A.y - F.lift) * smooth(s / (len - 160))), F.vSky, F);
}
export function around(A, pts, F) {
    const G = [{ x: A.x, z: A.z }, ...pts, { x: A.x, z: A.z }];
    return make(even(G, 26, 5), (s, len) => { const up = smooth(s / 170), dn = smooth((len - s) / 190), y = F.round + 4 * Math.sin(s / 160); return A.y + F.lift + (y - A.y - F.lift) * up + (A.y + F.hover - y) * (1 - dn); }, F.vRound, F);
}
