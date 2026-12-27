// features/space/moon/ground-form.js: ⛰️ the shape of the ground: soft old hills, a few thousand craters with real rims, boulders, and the shadow all of it throws in a sun that stands low. Pure numbers, no picture
// (tests make it in node), made on the spot a slice at a time: nothing to download. ONE moon for everybody: all of it comes out of GROUND.seed, by whole numbers; no Math.random, no clock, and nothing that depends on the
//  device may move a hill, a rim or a boulder (`tier` only decides how fine the shadows are drawn).
//
//  form = all(formSteps({ tier })) → { h(x, z), slope(x, z, out), lit(x, y, z) 0..1 how much of the sun gets there, near(x, z, r) the boulders round a place, H0, H1 the heights, … }
//  H0: 512 × 512, half a metre apart, round the ship. H1: 256 × 256, eight metres apart, to the horizon and beyond it. The ball's own bend is in both.
import { GROUND, RING, SPOT } from "./moon-data.js";
import { BALL, SKY } from "./ground-data.js";

export const N0 = 512, D0 = 0.5, W0 = N0 * D0 / 2, N1 = 256, D1 = 8, W1 = N1 * D1 / 2, IN = 112, OUT = 124;      // (from IN to OUT metres the fine heights go over into the wide ones)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
export const rnd = s => () => { s = Math.imul(s ^ (s >>> 15), 1 | s); s ^= s + Math.imul(s ^ (s >>> 7), 61 | s); return ((s ^ (s >>> 14)) >>> 0) / 4294967296; };
// ── soft noise, -0.7 … 0.7 ──
const PERM = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256); { const R = rnd(GROUND.seed); for (let i = 0; i < 256; i++) { PERM[i] = i; const a = R() * Math.PI * 2; GX[i] = Math.cos(a); GY[i] = Math.sin(a); } for (let i = 255; i > 0; i--) { const j = R() * (i + 1) | 0, t = PERM[i]; PERM[i] = PERM[j]; PERM[j] = t; } for (let i = 0; i < 256; i++) PERM[i + 256] = PERM[i]; }
/** wrap: the noise repeats after so many cells (0 = after 256) */
export function noise(x, y, wrap = 0) {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * a * (a * (a * 6 - 15) + 10), v = b * b * b * (b * (b * 6 - 15) + 10), w = wrap || 256, m = n => ((n % w) + w) % w & 255, i0 = m(i), i1 = m(i + 1), j0 = m(j), j1 = m(j + 1);
    const g = (p, q, dx, dy) => { const k = PERM[PERM[p] + q]; return GX[k] * dx + GY[k] * dy; }; return mix(mix(g(i0, j0, a, b), g(i1, j0, a - 1, b), u), mix(g(i0, j1, a, b - 1), g(i1, j1, a - 1, b - 1), u), v);
}

// ── the big shapes ──
const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), R0 = Math.PI / 180;
/** Hills behind the horizon: which way, how far, how high (from where she stands, the bend taken off), how wide */
const MASSIF = [[-86, 450, 74, 170], [-116, 640, 112, 230], [-20, 560, 84, 200], [6, 740, 128, 250], [40, 480, 54, 170], [96, 580, 60, 240], [142, 450, 64, 170], [178, 640, 108, 240], [-150, 430, 58, 180], [-55, 830, 92, 200]].map(([az, d, h, r]) => ({ x: Math.sin(az * R0) * d, z: Math.cos(az * R0) * d, h, r }));
/** The bowl the rim of which she looks over at Earth */
export const BOWL = { x: -59.4, z: 78.2, r: 31, f: 0.85 };
const PLAIN = [[SPOT.pod.x, SPOT.pod.z, 9], [SPOT.out.x, SPOT.out.z, 5], [SPOT.picnic.x, SPOT.picnic.z, 5], [SPOT.flag.x, SPOT.flag.z, 3], [SPOT.view.x, SPOT.view.z, 3], [SPOT.chicken.x, SPOT.chicken.z, 3]];
/** Craters put there by hand, so that the walk has something to go round, over and into: x, z, radius, how young (0 soft … 1 sharp) */
const SET = [[-39, 11, 6.2, 0.75], [31, -22, 9.5, 0.35], [36, 13, 7.0, 0.62], [-34, -30, 13, 0.18], [27, 47, 11.5, 0.30], [8, 51, 4.6, 0.95], [-16, 47, 3.4, 0.7], [-6, -52, 15, 0.22], [60, -6, 12, 0.5], [-66, 18, 14, 0.28], [58, 38, 8, 0.85], [18, -36, 3.8, 0.9], [-12, 14.5, 2.3, 0.8], [17, 12, 2.0, 0.7], [1.5, 41, 2.6, 0.55]];
function big(x, z) {
    const d = Math.hypot(x, z), az = Math.atan2(x, z), bend = BALL - Math.sqrt(BALL * BALL - Math.min(d, 1500) ** 2), k = mix(0.18, 1, sm(20, 48, d));
    let y = k * (2.7 * noise(x / 88 + 3.1, z / 88) + 1.25 * noise(x / 41, z / 41 + 7.7) + 0.42 * noise(x / 17 + 9, z / 17)) - bend;
    // the old crater all of it lies in: a broken rim round the walk, high here, nearly gone there
    const cut = 1 - 0.86 * Math.exp(-((turn(az, SKY.earth.az * R0) / 0.52) ** 2)) - 0.35 * Math.exp(-((turn(az, 1.35) / 0.5) ** 2)), at = 106 + 9 * noise(Math.sin(az) * 1.7 + 5, Math.cos(az) * 1.7), hi = Math.max(0.8, (9.5 + 8 * noise(Math.sin(az) * 2.6, Math.cos(az) * 2.6 + 11)) * cut), u = d < at ? sm(72, at, d) ** 1.25 : Math.exp(-((d - at) / 52)); y += hi * u * (1 + 0.35 * noise(x / 13, z / 13));
    if (d > 150) for (const m of MASSIF) { const wx = 38 * noise(x / 120, z / 120 + 3), wz = 38 * noise(x / 120 + 20, z / 120), q = ((x + wx - m.x) ** 2 + (z + wz - m.z) ** 2) / (m.r * m.r); if (q < 6) y += m.h * 1.24 * (1 - Math.exp(-1.65 * Math.exp(-q * 1.5))) * (1 + 0.30 * noise(x / 92, z / 92) + 0.10 * noise(x / 40, z / 40)) * sm(150, 260, d); }
    return y;
}
/** What one crater does to the height at u radii from its middle. f = how young. In heights of its own radius. */
export function bowl(u, f) {
    const D = 0.10 + 0.29 * f, up = 0.022 + 0.072 * f, a = -D + (D + up) * Math.pow(u, 2.3 + 0.7 * (1 - f)), b = up * Math.pow(Math.max(u, 0.35), -3.1), k = up * mix(1.5, 0.35, f), h = clamp(0.5 + 0.5 * (b - a) / k); return (mix(b, a, h) - k * h * (1 - h)) * (1 - sm(1.9, 2.7, u));
}
/** (the wide bowls pause every 40 rows) */
function* dig(A, G, n, d, w, c) {
    const R = c.r * 2.7, i0 = Math.max(0, Math.ceil((c.x - R + w) / d)), i1 = Math.min(n - 1, Math.floor((c.x + R + w) / d)), j0 = Math.max(0, Math.ceil((c.z - R + w) / d)), j1 = Math.min(n - 1, Math.floor((c.z + R + w) / d)), s = c.x * 0.37 + c.z * 0.11, ray = c.f > 0.55 ? (c.f - 0.55) / 0.45 : 0;
    for (let j = j0; j <= j1; j++) { if (j > j0 && (j - j0) % 40 === 0) yield; for (let i = i0; i <= i1; i++) {
        const x = i * d - w - c.x, z = j * d - w - c.z, l = Math.hypot(x, z); if (l > R) continue; const cx = l ? x / l : 1, cz = l ? z / l : 0, out = 1 + 0.10 * noise(cx * 1.6 + s, cz * 1.6 + 3), u = l / (c.r * out); let y = bowl(u, c.f) * c.r;
        if (ray && u > 0.85 && u < 2.4) y += c.r * 0.045 * ray * noise(cx * 5 + s, cz * 5 + u * 1.3) * sm(0.85, 1.05, u) * sm(2.4, 1.2, u); A[j * n + i] += y;
        if (G && ray) G[j * n + i] += ray * (0.75 * sm(1.25, 0.8, u) + sm(2.6, 1.0, u) * (0.35 + 0.9 * noise(cx * 4 + s, cz * 4)));
    } }
}
/** How far a place is outside of the band where other people's ships stand */
const ring = (x, z) => Math.abs(Math.hypot(x, z) - RING.r) - 3.8;
/** All of them, the big ones first */
export function craters() {
    const R = rnd(GROUND.seed + 1), l = SET.map(([x, z, r, f]) => ({ x, z, r, f })); l.push(BOWL);
    for (let i = 0; i < 900; i++) { const r = Math.min(8, 1.05 / Math.sqrt(1 - R() * 0.985)), f = Math.pow(R(), 2.0), x = (R() * 2 - 1) * 126, z = (R() * 2 - 1) * 126; if (PLAIN.some(p => Math.hypot(x - p[0], z - p[1]) < p[2] + r * 1.7) || r > 1.5 && ring(x, z) < r * 1.6 || Math.hypot(x - BOWL.x, z - BOWL.z) < BOWL.r * 1.15 + r && r > 3) continue; l.push({ x, z, r, f: r > 4 ? f * 0.7 : f }); }
    for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, d = 170 + 780 * Math.sqrt(R()), r = 18 + 70 * R() * R(); l.push({ x: Math.sin(a) * d, z: Math.cos(a) * d, r, f: 0.7 * R(), wide: true }); } return l.sort((a, b) => b.r - a.r);
}
/** Boulders. By hand: the ones the picture needs; the rest lie where a young crater threw them, in fans, the big ones close to it. { x, z, r, flat, a, s (a number of its own) } */
const STONES = [[-9.5, 38, 1.35], [-23, 44.5, 2.1], [-31.5, 55.5, 1.15], [22, 30.5, 1.0], [12.5, 38.5, 0.75], [-13, -12, 1.5], [15, -13, 0.95], [-25, 26.5, 0.8], [43, 24, 2.3], [6.8, 29.6, 0.42], [-43, 44, 0.9], [-3.4, 44.8, 0.55], [47, -28, 1.9], [-47, -6, 1.6]];
export function stones(cr, many = 300) {
    const R = rnd(GROUND.seed + 2), l = STONES.map(([x, z, r]) => ({ x, z, r, by: 1 })), young = cr.filter(c => !c.wide && c.f > 0.45 && c.r > 1.8);
    for (let i = 0, k = 0; l.length < many && i < many * 6; i++) { let x, z; let far = 0; if (i % 8 && young.length) { const c = young[Math.floor(young.length * R() * R())], a = c.x * 1.7 + c.z + Math.floor(R() * 5) * 1.2566 + (R() - 0.5) * 0.5; far = 1.05 * R() ** 1.7; const d = c.r * (0.98 + 1.9 * far); x = c.x + Math.sin(a) * d; z = c.z + Math.cos(a) * d; } else { x = (R() * 2 - 1) * 100; z = (R() * 2 - 1) * 100; } const r = Math.min(1.6, 0.15 / Math.pow(1 - R() * 0.992, 0.55)) * (1.15 - 0.5 * Math.min(1, far)); if (Math.hypot(x, z) > 122 || r > 0.2 && ring(x, z) < r || PLAIN.some(p => Math.hypot(x - p[0], z - p[1]) < p[2] * 0.8 + r)) continue; l.push({ x, z, r }); }
    for (const s of l) { s.flat = 0.62 + 0.3 * R(); s.a = R() * Math.PI * 2; s.s = R(); s.long = 0.8 + 0.45 * R(); } return l.sort((a, b) => b.r - a.r);
}

const lower = (A, a, b, q) => { for (let i = a; i < b; i++) A[i] -= q; };
/** quick: only what h() needs (a test, somebody who only wants to know where the ground is) */
export function* formSteps({ tier = "medium", quick = false, small = false } = {}) {
    const H0 = new Float32Array(N0 * N0), G0 = new Float32Array(N0 * N0), H1 = new Float32Array(N1 * N1), G1 = new Float32Array(N1 * N1), cr = craters();
    for (let j = 0; j < N0; j++) { for (let i = 0; i < N0; i++) H0[j * N0 + i] = big(i * D0 - W0, j * D0 - W0) + 0.05 * noise(i / 5, j / 5); if (j % 4 === 3) yield; }
    for (let j = 0; j < N1; j++) { for (let i = 0; i < N1; i++) H1[j * N1 + i] = big(i * D1 - W1, j * D1 - W1); if (j % 4 === 3) yield; }
    let n = 0; for (const c of cr) { if (!c.wide) yield* dig(H0, G0, N0, D0, W0, c); if (c.r >= 9) yield* dig(H1, G1, N1, D1, W1, c); if (c.r > 3 || ++n % 12 === 0) yield; }
    // where the ship stands and where she sets the table it is flat enough for both
    for (const [px, pz, r] of [[0, 0, 5.4], [SPOT.picnic.x, SPOT.picnic.z, 3.2]]) { const i0 = Math.round((px + W0) / D0), j0 = Math.round((pz + W0) / D0), k = Math.ceil(r * 1.8 / D0); let s = 0, m = 0; for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) if (Math.hypot(a, b) * D0 < r) { s += H0[(j0 + b) * N0 + i0 + a]; m++; } s /= m; for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) { const d = Math.hypot(a, b) * D0, q = (j0 + b) * N0 + i0 + a; H0[q] = mix(H0[q], s, 0.88 * sm(r * 1.7, r * 0.7, d)); } }
    // the ship stands at height 0
    { const q = H0[(N0 / 2) * N0 + N0 / 2]; yield; for (let i = 0; i < H0.length; i += 32768) { lower(H0, i, i + 32768, q); yield; } lower(H1, 0, H1.length, q); } yield;
    const raw1 = (x, z) => { const a = clamp((x + W1) / D1, 0, N1 - 1.001), b = clamp((z + W1) / D1, 0, N1 - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, q = j * N1 + i; return mix(mix(H1[q], H1[q + 1], u), mix(H1[q + N1], H1[q + N1 + 1], u), v); };
    /** One of the fine heights, the wide ones mixed in toward the edge: exactly what the picture's corners stand on */
    const at0 = (i, j) => { const x = i * D0 - W0, z = j * D0 - W0, m = Math.max(Math.abs(x), Math.abs(z)); if (m >= OUT) return raw1(x, z); const y = H0[j * N0 + i]; return m <= IN ? y : mix(y, raw1(x, z), sm(IN, OUT, m)); };
    /** The ground's height: the same two triangles a square as in the picture near her, so a boot never hangs over it or sinks in */
    const h = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) >= OUT) return raw1(x, z); const a = (x + W0) / D0, b = (z + W0) / D0, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, y00 = at0(i, j), y11 = at0(i + 1, j + 1); if (u > v) { const y10 = at0(i + 1, j); return y00 + (y10 - y00) * u + (y11 - y10) * v; } const y01 = at0(i, j + 1); return y00 + (y01 - y00) * v + (y11 - y01) * u; };
    /** Its slope as a normal, a little wider than one triangle */
    const slope = (x, z, out = { x: 0, y: 1, z: 0 }, e = 0.4) => { const nx = (h(x - e, z) - h(x + e, z)) / (2 * e), nz = (h(x, z - e) - h(x, z + e)) / (2 * e), l = 1 / Math.hypot(nx, 1, nz); out.x = nx * l; out.y = l; out.z = nz * l; return out; };
    yield; const rocks = stones(cr); yield; const cell = new Map(), key = (x, z) => (Math.floor(x / 8) + 64) * 256 + Math.floor(z / 8) + 64; for (const s of rocks) { s.y = h(s.x, s.z) - s.r * 0.22; s.top = s.y + s.r * s.flat; const k = key(s.x, s.z); (cell.get(k) || cell.set(k, []).get(k)).push(s); }
    /** The boulders whose middle is within r of a place */
    const near = (x, z, r, out = []) => { out.length = 0; for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) { const l = cell.get((i + 64) * 256 + j + 64); if (l) for (const s of l) if (Math.hypot(s.x - x, s.z - z) < r) out.push(s); } return out; };
    const [sx, sy, sz] = SKY.sun.dir, _l = [];
    /** How much of the sun is seen from a point: 0 in the shadow of a hill or a boulder … 1 */
    const lit = (x, y, z) => { let k = 1; for (let s = 0.5; s < 90; s *= 1.13, s += 0.12) { const c = y + sy * s - h(x + sx * s, z + sz * s); k = Math.min(k, 0.5 + c / (0.02 * s + 0.05)); if (k <= 0) return 0; } for (const b of near(x + sx * 3.5, z + sz * 3.5, 6.5, _l)) if (b.r > 0.4) { const ox = x - b.x, oy = y - b.y, oz = z - b.z, t = ox * sx + oy * sy + oz * sz; if (t > 0) continue; const d = Math.sqrt(Math.max(0, ox * ox + oy * oy + oz * oz - t * t)); k = Math.min(k, 0.5 + (d - b.r * 0.85) / 0.12); } return clamp(k); };
    // the lowest place in every square of 16 m, and → the lowest within r of a place
    yield; const LO = new Float32Array(256).fill(1e9), side = N0 / 16; for (let j = 0; j < N0; j++) { const q = (j / side | 0) * 16; for (let i = 0; i < N0; i++) { const k = q + (i / side | 0), y = H0[j * N0 + i]; if (y < LO[k]) LO[k] = y; } if (j % 128 === 127) yield; }
    const deep = (x, z, r) => { const c = side * D0; let m = 0; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const dx = Math.max(0, Math.abs((i + 0.5) * c - W0 - x) - c / 2), dz = Math.max(0, Math.abs((j + 0.5) * c - W0 - z) - c / 2); if (dx * dx + dz * dz <= r * r) m = Math.min(m, LO[j * 16 + i]); } return m; };
    const F = { deep, H0, G0, H1, G1, craters: cr, rocks, h, slope, near, lit, at0, tier }; if (quick) return F; yield; F.maps = yield* mapSteps(F, small ? "small" : tier); return F;
}

// ── what the picture needs of it: slopes, light and dark dust, the shadows ──
export const CLEAR = { lo: -2, hi: 0.5 };
function* normals(H, G, n, d, at) {
    const M = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) { const a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1); for (let i = 0; i < n; i++) { const l = Math.max(0, i - 1), r = Math.min(n - 1, i + 1), nx = (H[j * n + l] - H[j * n + r]) / ((r - l) * d), nz = (H[a * n + i] - H[b * n + i]) / ((b - a) * d), q = 1 / Math.hypot(nx, 1, nz), k = (j * n + i) * 4; M[k] = 127.5 + 127.5 * nx * q; M[k + 1] = 127.5 + 127.5 * nz * q; M[k + 2] = at(i, j, G[j * n + i]); M[k + 3] = 255; } if (j % 16 === 15) yield; } return M;
}
/** The shadow, line by line along the sun's own way. For every point: how far it is above (+) or below (−) the edge of the shadow that falls there, metres; r = with the boulders, g = the hills alone */
function* sweep(cast, bare, n, d, w) {
    const [sx, sy, sz] = SKY.sun.dir, sh = sz / sx, drop = d * Math.hypot(1, sh) * sy / Math.hypot(sx, sz), out = new Uint8Array(n * n * 2), A = new Float32Array(n), B = new Float32Array(n), PA = new Float32Array(n), PB = new Float32Array(n), enc = v => 255 * clamp((v - CLEAR.lo) / (CLEAR.hi - CLEAR.lo)); void w;
    const J0 = -Math.ceil(n * sh) - 1; for (let j = J0; j < n + 1; j++) {      // (a line starts at j on the left side and goes up by sh a step to the right: toward the sun)
        let ra = -1e9, rb = -1e9; for (let i = n - 1; i >= 0; i--) { const y = j + i * sh, k = Math.floor(y), f = y - k; if (k < 0 || k >= n - 1) { ra -= drop; rb -= drop; A[i] = ra; B[i] = rb; continue; } const q = k * n + i; ra -= drop; rb -= drop; A[i] = ra; B[i] = rb; const ha = cast[q] * (1 - f) + cast[q + n] * f, hb = bare[q] * (1 - f) + bare[q + n] * f; if (ha > ra) ra = ha; if (hb > rb) rb = hb; }
        for (let i = 0; i < n; i++) { const y = j + i * sh, k = Math.floor(y); if (k < 0 || k >= n) continue; const f = k - (y - 1), q = k * n + i, o = q * 2; if (f < 0) continue; out[o] = enc(bare[q] - mix(PA[i], A[i], f)); out[o + 1] = enc(bare[q] - mix(PB[i], B[i], f)); }
        PA.set(A); PB.set(B); if (j % 12 === 0) yield;
    } return out;
}
function* mapSteps(F, tier) {
    const { H0, G0, H1, G1, at0 } = F, U = new Float32Array(N0 * N0); for (let j = 0; j < N0; j++) { for (let i = 0; i < N0; i++) U[j * N0 + i] = at0(i, j); if (j % 32 === 31) yield; }
    const tone = (x, z, g) => 128 + 46 * noise(x / 70 + 4, z / 70) + 34 * noise(x / 23, z / 23 + 5) + 70 * Math.min(1.1, g), m0 = yield* normals(U, G0, N0, D0, (i, j, g) => clamp(tone(i * D0 - W0, j * D0 - W0, g), 0, 255)), m1 = yield* normals(H1, G1, N1, D1, (i, j, g) => clamp(tone(i * D1 - W1, j * D1 - W1, g), 0, 255));
    // finer than the heights, so a shadow's edge is a line: the heights between the points on a round curve, the boulders on top
    const m = tier === "high" ? 4 : tier === "small" ? 1 : 2, n = N0 * m, d = D0 / m, bare = new Float32Array(n * n), row = new Float32Array(N0 * n), cub = (a, b, c, e, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a)));
    for (let j = 0; j < N0; j++) { const q = j * N0; for (let i = 0; i < N0; i++) { const a = U[q + Math.max(0, i - 1)], b = U[q + i], c = U[q + Math.min(N0 - 1, i + 1)], e = U[q + Math.min(N0 - 1, i + 2)]; for (let k = 0; k < m; k++) row[j * n + i * m + k] = cub(a, b, c, e, k / m); } if (j % 32 === 31) yield; }
    for (let j = 0; j < N0; j++) { const a = Math.max(0, j - 1) * n, b = j * n, c = Math.min(N0 - 1, j + 1) * n, e = Math.min(N0 - 1, j + 2) * n; for (let k = 0; k < m; k++) { const o = (j * m + k) * n, t = k / m; for (let i = 0; i < n; i++) bare[o + i] = cub(row[a + i], row[b + i], row[c + i], row[e + i], t); } if (j % 8 === 7) yield; }
    const cast = bare.slice(); for (const s of F.rocks) { const R = s.r * 0.76, i0 = Math.max(0, Math.floor((s.x - R + W0) / d)), i1 = Math.min(n - 1, Math.ceil((s.x + R + W0) / d)), j0 = Math.max(0, Math.floor((s.z - R + W0) / d)), j1 = Math.min(n - 1, Math.ceil((s.z + R + W0) / d)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = Math.hypot(i * d - W0 - s.x, j * d - W0 - s.z) / R; if (u < 1) { const y = s.y + s.r * s.flat * 0.94 * Math.sqrt(1 - u * u); if (y > cast[j * n + i]) cast[j * n + i] = y; } } } yield;
    const s0 = yield* sweep(cast, bare, n, d, W0), s1 = yield* sweep(H1, H1, N1, D1, W1); return { m0, m1, s0, s0n: n, s1 };
}
