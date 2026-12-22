// features/works/moves.js — how a ride MOVES. Eleven moves; each is a pure function of u (seconds into the ride): where car i is,
// where every turning part is. Nothing is remembered from frame to frame, so every screen that knows the ride's six numbers
// and the time sees the same car at the same place (nothing is sent). At u = 0 and u = dur everything stands where she gets on.
//
// make(R) (R = { size, speed 0–2, seed, pal, th }) → {
//   dur, n (cars), car(i, u, m) (m = the car's frame: floor at y 0, +z the way it faces), own? (the car turns by itself)
//   fixed(k) (what doesn't move), parts: [{ n, build(k), at(j, u, m) }], prop: { at: "fixed" | part index, x, y, z, s, ry },
//   stuck (0–1: where a cheap one likes to stop), reach (m: its half width), tall (m), lunch: "up" | "down" }
import * as THREE from "three";
import { TAU, rng } from "./parts.js";

const { sin, cos, PI, min, max, sqrt, abs } = Math;
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _n = new THREE.Matrix4();
const clamp = (v, a, b) => max(a, min(b, v)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const put = (m, x, y, z, ry = 0, rx = 0, rz = 0) => m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, "YXZ")), _one);
/** 0 → 1 with a soft start and a soft end (a = the share of the time each takes). */
export function run(x, a = 0.18) { x = clamp(x, 0, 1); const v = 1 / (1 - a); return x < a ? v * x * x / (2 * a) : x > 1 - a ? 1 - v * (1 - x) ** 2 / (2 * a) : v * (x - a / 2); }
/** Up at the start, down at the end. */
const env = (x, a = 0.2, b = 0.2) => sm(x / a) * sm((1 - x) / b);
const ring = (k, r, y, w, col, n = 28, z = 0) => { for (let i = 0; i < n; i++) { const a = i * TAU / n, b = (i + 1) * TAU / n; k.beam([cos(a) * r, y, z + sin(a) * r], [cos(b) * r, y, z + sin(b) * r], w, typeof col === "string" ? col : col[i % col.length]); } };
/** A striped round floor r across. */
function wheelFloor(k, r, h, a, b, n = 16) { k.cyl(r, r + 0.12, h, a, 0, h / 2, 0, {}, 36); for (let i = 0; i < n; i += 2) k.add(new THREE.CylinderGeometry(r * 0.985, r * 0.985, 0.03, 3, 1, false, i * TAU / n, TAU / n), b, 0, h + 0.012, 0); k.torus(r, 0.09, "#FFF8E1", 0, h, 0, { rx: PI / 2 }, TAU, 36); }

// ── a closed track: points → samples every ~0.4 m with a frame of their own ──
function loop(pts, bankK = 0) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), true, "centripetal"); c.arcLengthDivisions = 1200;
    const len = c.getLength(), N = Math.round(len / 0.4), P = [], F = [], U = [], R = [];
    for (let i = 0; i < N; i++) P.push(c.getPointAt(i / N));
    const at = i => P[((i % N) + N) % N];
    for (let i = 0; i < N; i++) F.push(at(i + 1).clone().sub(at(i - 1)).normalize());
    for (let i = 0; i < N; i++) {
        const a = F[(i - 4 + N) % N], b = F[(i + 4) % N], turn = Math.atan2(a.z * b.x - a.x * b.z, a.x * b.x + a.z * b.z) / 3.2, r = new THREE.Vector3(-F[i].z, 0, F[i].x).normalize();
        const u = r.clone().cross(F[i]).normalize(); if (u.y < 0) u.negate(); u.addScaledVector(r, -clamp(turn * bankK, -0.75, 0.75)).normalize(); U.push(u); R.push(F[i].clone().cross(u).normalize());
    }
    return { N, len, ds: len / N, P, F, U, R, at(s, m, lift = 0) { const x = ((s / this.ds) % N + N) % N, i = Math.floor(x) % N, j = (i + 1) % N, q = x - Math.floor(x); _z.lerpVectors(F[i], F[j], q).normalize(); _y.lerpVectors(U[i], U[j], q); _x.crossVectors(_y, _z).normalize(); _y.crossVectors(_z, _x); _p.lerpVectors(P[i], P[j], q).addScaledVector(_y, lift); return m.makeBasis(_x, _y, _z).setPosition(_p); } };
}
/** Rails, ties and posts of a track (posts stop where another stretch passes underneath). */
function rails(k, T, rail, tie, post, gauge = 0.55, every = 8) {
    const q = (i, s, h) => { const j = i % T.N; return [T.P[j].x + T.R[j].x * s + T.U[j].x * h, T.P[j].y + T.R[j].y * s + T.U[j].y * h, T.P[j].z + T.R[j].z * s + T.U[j].z * h]; };
    for (let i = 0; i < T.N; i += 2) for (const s of [-gauge, gauge]) k.beam(q(i, s, 0), q(min(T.N, i + 2), s, 0), 0.11, rail);
    for (let i = 0; i < T.N; i += 3) k.beam(q(i, -gauge - 0.12, -0.12), q(i, gauge + 0.12, -0.12), 0.12, tie);
    for (let i = 0; i < T.N; i += 2) k.beam(q(i, 0, -0.34), q(min(T.N, i + 2), 0, -0.34), 0.16, post);
    for (let i = 0; i < T.N; i += every) {
        const p = T.P[i], y = p.y - 0.4; if (y < 0.5) continue; let low = -1; for (let j = 0; j < T.N; j += 2) if (T.P[j].y < p.y - 1.5 && Math.hypot(T.P[j].x - p.x, T.P[j].z - p.z) < 1.7) { low = 1; break; } if (low > 0) continue;
        const r = T.R[i], l = Math.hypot(r.x, r.z) || 1, w = 0.35 + y * 0.09; for (const s of [-1, 1]) k.beam([p.x + r.x / l * s * w, 0, p.z + r.z / l * s * w], [p.x + s * r.x * 0.16, y, p.z + s * r.z * 0.16], 0.17, post); if (y > 3) k.beam([p.x - r.x / l * w * 0.55, y * 0.5, p.z - r.z / l * w * 0.55], [p.x + r.x / l * w * 0.55, y * 0.5, p.z + r.z / l * w * 0.55], 0.1, post);
    }
}
/** Bulbs along a track, left and right in turn. */
const lamps = (k, T, every, w = 0.72) => { for (let i = 0, s = 1; i < T.N; i += every, s = -s) { const p = T.P[i], r = T.R[i], u = T.U[i]; k.ball(0.095, "#FFE082", p.x + r.x * w * s - u.x * 0.1, p.y + r.y * w * s - u.y * 0.1, p.z + r.z * w * s - u.z * 0.1, { m: "glow" }, 5); } };
const rim = (k, r, y, n) => { for (let i = 0; i < n; i++) k.ball(0.11, "#FFE082", cos(i * TAU / n) * r, y, sin(i * TAU / n) * r, { m: "glow" }, 5); };
const GAP = 2.45;

function coaster(R, spins) {
    const r = rng(R.seed), H = [8, 11.5, 15][R.size] * (0.94 + r() * 0.12), rx = [10, 11.8, 13.4][R.size], rz = [8.6, 10, 11.4][R.size], flip = r() < 0.5 ? -1 : 1, j = () => 0.88 + r() * 0.24, st = 0.55, off = 0.62 + r() * 0.06;
    const K = [[0, 1.05], [st, 1.05], [2.75, H], [3.15, H], [4.05, 1.7], [5.35, max(5.2, H * 0.56 * j())], [6.5, 1.8], [7.5, H * 0.42 * j()], [8.5, 1.7], [9.4, H * 0.3 * j()], [10.3, 1.5], [11.6, 1.4], [TAU * 2 - 0.45, 1.05], [TAU * 2, 1.05]];
    const h = a => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < a) i++; const [a0, h0] = K[i], [a1, h1] = K[i + 1]; return h0 + (h1 - h0) * sm((a - a0) / (a1 - a0)); };
    const rad = a => 1 - (1 - off) * sm((a - 4.5) / 1.7) * (1 - sm((a - 10.9) / 1.4)), pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU * 2; pts.push([sin(a) * rx * rad(a) * flip, h(a), cos(a) * rz * rad(a)]); }
    const T = loop(pts, 6), n = R.size + 2, V = new Float64Array(T.N), TT = new Float64Array(T.N + 1); let top = 0; for (let i = 0; i < T.N; i++) if (T.P[i].y > T.P[top].y + 0.01) top = i;
    let v = 0.6; const lift = T.P.findIndex((p, i) => i > 6 && T.F[i].y > 0.1), brk = T.N - Math.round(9 / T.ds);
    for (let i = 0; i < T.N; i++) { if (i < lift) v = min(2.6, v + 0.12); else if (i <= top + 2) v += (3.0 - v) * 0.1; else { v = sqrt(max(9, v * v - 19.6 * (T.P[i].y - T.P[i - 1].y) - 2 * T.ds * (0.35 + 0.004 * v * v))); if (i > brk) v = min(v, max(0.45, sqrt(2 * 3.4 * max(0.03, (T.N - i) * T.ds - 1.2)))); } V[i] = v; }
    const f = [0.86, 1, 1.16][R.speed]; for (let i = 0; i < T.N; i++) TT[i + 1] = TT[i] + T.ds / V[i] / f;
    const s = u => { if (u <= 0) return 0; if (u >= TT[T.N]) return T.len; let lo = 0, hi = T.N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TT[m] <= u) lo = m; else hi = m; } return (lo + (u - TT[lo]) / (TT[lo + 1] - TT[lo])) * T.ds; };
    const dur = TT[T.N], tw = a => spins ? TAU * Math.round((3 + R.speed * 2)) * sm((a / T.len - 0.36) / 0.56) : 0;
    return {
        dur, n, stuck: (TT[top] - 0.6) / dur, row: true, reach: rx + 1.2, tall: H + 1, station: 1.05, track: T, speedAt: u => V[min(T.N - 1, Math.floor(s(u) / T.ds))] * f,
        car(i, u, m) { const d = s(u); T.at(d + ((n - 1) / 2 - i) * GAP, m, 0.16); if (spins) m.multiply(_n.makeRotationY(tw(d) * (i % 2 ? -1 : 1))); return m; },
        fixed(k) { rails(k, T, R.pal[0], "#8D6E63", R.pal[1]); lamps(k, T, 5); for (let i = -n * 2; i <= n * 2; i++) k.ball(0.1, "#FFE082", i * 0.62, 3.95, rz + 3.18, { m: "glow" }, 5); k.box(n * GAP + 2.4, 0.9, 1.9, "#B98B58", 0, 0.45, rz + 1.95); for (let i = 0; i < 3; i++) k.box(2.2, 0.3 * (3 - i), 0.4, i % 2 ? "#C99B68" : "#A97B48", 0, 0.15 * (3 - i), rz + 3.1 + i * 0.4); k.box(n * GAP + 2.4, 0.1, 0.1, R.pal[2], 0, 0.93, rz + 1.05); for (const x of [-1, 1]) for (const z of [-1.4, 2.7]) k.box(0.2, 4, 0.2, R.pal[1], x * (n * GAP / 2 + 0.8), 2, rz + z); k.box(n * GAP + 3.2, 0.16, 5.0, R.pal[0], 0, 4.05, rz + 0.65); for (let i = -n * 2; i <= n * 2; i += 2) k.box(0.55, 0.18, 5.02, R.pal[1], i * 0.62, 4.06, rz + 0.65); },
        parts: [], prop: { at: "fixed", x: 0, y: 0, z: -0.5, s: [1.7, 2.1, 2.6][R.size], ped: 1.2 },
    };
}

export const MOVES = {
    coaster: { name: "climbs and drops", noun: ["PLUNGE", "DROP", "KATAPULT", "EXPRESS"], make: R => coaster(R, false) },
    twister: { name: "a coaster that spins", noun: ["TWISTER", "TORNADO", "MIXER"], make: R => coaster(R, true) },
    spin: {
        name: "spins", noun: ["SPINNER", "SWIRL", "WHIRL"], make(R) {
            const r = [6, 7.6, 9.4][R.size], n = [6, 8, 10][R.size], dur = 38, k1 = [3, 5, 7][R.speed], k2 = [4, 7, 11][R.speed], c = r * 0.74;
            return {
                dur, n, stuck: 0.5, reach: r + 0.4, tall: 6, own: true,
                car(i, u, m) { const p = run(u / dur), a = PI / 2 - i * TAU / n + p * k1 * TAU; return put(m, cos(a) * c, 0.42, sin(a) * c, PI / 2 - a + p * k2 * TAU * (i % 2 ? 1 : -1)); },
                fixed(k) { k.cyl(r + 0.5, r + 0.7, 0.2, "#8D6E63", 0, 0.1, 0, {}, 36); },
                parts: [{ n: 1, build(k) { k.sub(b => wheelFloor(b, r, 0.2, R.pal[0], R.pal[1]), 0, 0.2, 0); for (let i = 0; i < n; i++) { const a = PI / 2 - i * TAU / n; k.cyl(1.15, 1.15, 0.05, R.pal[2], cos(a) * c, 0.43, sin(a) * c, {}, 20); } k.cyl(r * 0.26, r * 0.34, 1.0, R.pal[2], 0, 0.9, 0, {}, 20); k.torus(r * 0.27, 0.08, "#FFF8E1", 0, 1.4, 0, { rx: PI / 2 }, TAU, 20); rim(k, r + 0.06, 0.4, 28); rim(k, r * 0.29, 1.35, 12); }, at: (j, u, m) => put(m, 0, 0, 0, -run(u / dur) * k1 * TAU) }],
                prop: { at: 0, x: 0, y: 1.4, z: 0, s: [1.25, 1.6, 1.95][R.size] },
            };
        },
    },
    whirl: {
        name: "eight arms, up and down", noun: ["OCTOPUS", "FLINGER", "MISHUGAS"], make(R) {
            const L = [6, 7.6, 9][R.size], n = [6, 8, 8][R.size], dur = 42, k1 = [4, 6, 8][R.speed], hub = 3.1, f0 = Math.asin((0.4 - hub) / L), wob = [2, 3, 3][(R.seed >> 3) % 3];
            const f = (i, u) => { const x = u / dur; return f0 + env(x) * (0.42 + 0.34 * sin(run(x) * k1 * wob * TAU * 0.5 + i * TAU * 2 / n)); }, a = (i, u) => PI / 2 - i * TAU / n + run(u / dur) * k1 * TAU;
            return {
                dur, n, stuck: 0.48, reach: L + 1.6, tall: hub + L * 0.75,
                car(i, u, m) { const q = a(i, u), g = f(i, u), d = 0.7 + cos(g) * L, w = env(u / dur) * 0.3; return put(m, cos(q) * d, hub + sin(g) * L, sin(q) * d, -q, 0, w); },
                fixed(k) { k.cyl(1.9, 2.3, 0.7, R.pal[2], 0, 0.35, 0, {}, 20); k.cyl(0.9, 1.3, 2.2, R.pal[0], 0, 1.7, 0, {}, 16); for (let i = 0; i < 8; i++) k.beam([cos(i * PI / 4) * 2.2, 0.6, sin(i * PI / 4) * 2.2], [cos(i * PI / 4) * 1.0, 2.7, sin(i * PI / 4) * 1.0], 0.16, R.pal[1]); wheelFloor(k, L + 1.4, 0.06, "#D7CCC8", "#EFEBE9", 24); },
                parts: [{ n: 1, build(k) { k.cyl(1.25, 1.0, 0.8, R.pal[1], 0, hub, 0, {}, 18); for (let i = 0; i < 12; i++) k.ball(0.13, "#FFE082", cos(i * PI / 6) * 1.25, hub + 0.15, sin(i * PI / 6) * 1.25, { m: "glow" }, 6); k.cyl(1.35, 1.35, 0.12, R.pal[2], 0, hub + 0.45, 0, {}, 20); }, at: (j, u, m) => put(m, 0, 0, 0, -run(u / dur) * k1 * TAU) },
                { n, build(k) { k.beam([0.4, -0.05, 0], [L + 0.4, -0.1, 0], 0.42, R.pal[0], 0.3); k.beam([0.6, 0.55, 0], [L * 0.7, 0.05, 0], 0.16, R.pal[1]); for (let i = 1; i < 6; i++) k.ball(0.11, "#FFE082", L * i / 6, 0.17, 0, { m: "glow" }, 6); k.cyl(0.5, 0.5, 0.14, R.pal[2], L + 0.4, 0, 0, {}, 12); }, at(j, u, m) { put(m, 0, hub, 0, -a(j, u), 0, f(j, u)); return m; } }],
                prop: { at: 0, x: 0, y: hub + 0.5, z: 0, s: [1.15, 1.4, 1.65][R.size] },
            };
        },
    },
    drop: {
        name: "goes up. Comes down.", noun: ["DROP", "PLOP", "ELEVATOR"], make(R) {
            const H = [11, 15.5, 20][R.size], n = [4, 6, 6][R.size], r = [1.75, 2.35, 2.35][R.size], g = [7, 10, 14][R.speed], y0 = 0.5, Y = H - 2.6, c = [10, 9, 8][R.speed], hold = 2.4, fall = (a, b) => sqrt(2 * (a - b) / g), Y2 = Y * 0.55, lo = 1.6;
            const t1 = c, t2 = t1 + hold, t3 = t2 + fall(Y, lo), t4 = t3 + 0.9, t5 = t4 + 3.6, t6 = t5 + 0.8, t7 = t6 + fall(Y2, lo), t8 = t7 + 0.9, dur = t8 + 3.4;
            const bounce = (t, a) => lo - sin(t / 0.9 * PI) * a, y = u => u <= 0 ? y0 : u < t1 ? y0 + (Y - y0) * sm(u / t1) : u < t2 ? Y + sin((u - t1) * 9) * 0.03 : u < t3 ? Y - g * (u - t2) ** 2 / 2 : u < t4 ? bounce(u - t3, 0.55) : u < t5 ? lo + (Y2 - lo) * sm((u - t4) / 3.6) : u < t6 ? Y2 : u < t7 ? Y2 - g * (u - t6) ** 2 / 2 : u < t8 ? bounce(u - t7, 0.35) : lo + (y0 - lo) * sm((u - t8) / 3.4), a = u => sm(u / t1) * TAU * (n === 4 ? 0.5 : 1 / 3) * 2 + sm((u - t4) / 3.6) * TAU;
            const tot = a(dur), spin = u => a(u) - TAU * sm((u - t8) / 3.4) * ((tot / TAU) % 1);          // (home the short way)
            return {
                dur, n, stuck: (t1 + 0.6) / dur, reach: 5, tall: H + 2, yAt: y,
                car(i, u, m) { const q = PI / 2 - i * TAU / n + spin(u); return put(m, cos(q) * r, y(u), sin(q) * r, PI / 2 - q); },
                fixed(k) {
                    const w = 0.55, C = [[-w, -w], [w, -w], [w, w], [-w, w]]; for (const [x, z] of C) k.box(0.2, H, 0.2, R.pal[0], x, H / 2, z); for (let v = 0, i = 0; v < H - 1; v += 1.2, i++) for (let q = 0; q < 4; q++) { const [x, z] = C[q], [X, Z] = C[(q + 1) % 4]; k.beam([x, v, z], [X, v + 1.2, Z], 0.09, R.pal[1]); k.beam([x, v + 1.2, z], [X, v + 1.2, Z], 0.1, R.pal[1]); }
                    for (const [x, z] of C) k.beam([x * 7, 0, z * 7], [x, H * 0.32, z], 0.24, R.pal[0]); wheelFloor(k, 5, 0.12, R.pal[2], R.pal[1], 16); k.cyl(1.5, 0.9, 0.5, R.pal[2], 0, H + 0.1, 0, {}, 16); k.cyl(1.6, 1.6, 0.1, "#FFF8E1", 0, H + 0.38, 0, {}, 18); for (let i = 0; i < 14; i++) k.ball(0.13, "#FFE082", cos(i * TAU / 14) * 1.6, H + 0.38, sin(i * TAU / 14) * 1.6, { m: "glow" }, 6);
                },
                parts: [{ n: 1, build(k) { ring(k, r - 1.0, 0.1, 0.24, R.pal[2], n * 3); ring(k, r - 0.8, 1.5, 0.2, R.pal[0], n * 3); for (let i = 0; i < n; i++) { const q = PI / 2 - i * TAU / n; k.beam([cos(q) * 0.75, 0.1, sin(q) * 0.75], [cos(q) * (r + 0.6), 0.05, sin(q) * (r + 0.6)], 0.3, R.pal[1]); } }, at: (j, u, m) => put(m, 0, y(u), 0, -spin(u)) }],
                prop: { at: "fixed", x: 0, y: H + 0.42, z: 0, s: [1.15, 1.35, 1.6][R.size] },
            };
        },
    },
    swing: {
        name: "swings", noun: ["SWINGER", "ROCKER", "SHIP"], make(R) {
            const P = [7, 8.6, 10.4][R.size], n = [3, 5, 5][R.size], dur = 40, A = [0.85, 1.15, 1.45][R.speed], rr = P - 0.95, da = 2.15 / rr, w = sqrt(9.8 / P) * 0.95, th = u => { const x = u / dur; return env(x, 0.4, 0.3) * A * sin(w * u); };
            return {
                dur, n, stuck: (() => { let b = 0.5, v = 0; for (let x = 0.4; x < 0.7; x += 0.002) { const q = abs(th(x * dur)); if (q > v) { v = q; b = x; } } return b; })(), row: true, reach: sin(min(1.5, A + da * n / 2)) * P + 1.5, tall: P + 3,
                car(c, u, m) { const o = (c + 1 >> 1) * (c & 1 ? 1 : -1), q = th(u) + o * da, s = o <= 0 ? 1 : -1;          // (car 0 = the middle one: the lowest step)
                    put(m, sin(q) * rr, P - cos(q) * rr, 0, 0, 0, q); return m.multiply(_n.makeRotationY(s * PI / 2)); },
                fixed(k) { for (const z of [-2.1, 2.1]) { for (const s of [-1, 1]) k.beam([s * P * 0.52, 0, z * 1.45], [0, P, z], 0.36, R.pal[1]); k.beam([-P * 0.27, P * 0.48, z * 1.22], [P * 0.27, P * 0.48, z * 1.22], 0.2, R.pal[2]); for (let i = 1; i < 8; i++) for (const s of [-1, 1]) k.ball(0.12, "#FFE082", s * P * 0.52 * (1 - i / 8), P * i / 8, z * (1.45 - 0.45 * i / 8) + Math.sign(z) * 0.22, { m: "glow" }, 6); } k.beam([0, P, -2.5], [0, P, 2.5], 0.5, R.pal[2]); k.box(3.0, 0.14, 3.0, R.pal[1], 0, P + 0.42, 0); k.box(P * 1.2, 0.3, 4.0, "#8D6E63", 0, 0.02, 0); },
                parts: [{ n: 1, build(k) {
                    for (let i = -1; i <= n; i++) { const q = (i - (n - 1) / 2) * da, e = i < 0 || i === n; k.sub(b => { b.box(2.3, 0.34, e ? 1.4 : 2.0, R.pal[0], 0, -0.2, 0); if (!e) { for (const z of [-1, 1]) { b.box(2.35, 0.5, 0.14, R.pal[0], 0, 0.12, z * 1.02); b.box(2.36, 0.1, 0.18, "#FFD54F", 0, 0.4, z * 1.02); } } else b.box(0.3, 1.8, 1.0, R.pal[2], i < 0 ? -0.5 : 0.5, 0.8, 0, { rz: i < 0 ? 0.35 : -0.35 }); }, sin(q) * rr, -cos(q) * rr, 0, { rz: q }); }
                    for (const z of [-1.3, 1.3]) for (const s of [-1, 1]) k.beam([0, 0, z], [sin(s * da * n * 0.42) * rr, -cos(da * n * 0.42) * rr + 0.2, z * 0.82], 0.2, R.pal[2]); for (const s of [-1, 1]) k.sub(b => R.th.prop(b), sin(s * da * (n + 1) / 2) * (rr - 0.1), -cos(da * (n + 1) / 2) * (rr - 0.1), 0, { rz: s * da * (n + 1) / 2, ry: 0, s: 0.42 });
                }, at: (j, u, m) => put(m, 0, P, 0, 0, 0, th(u)) }],
                prop: { at: "fixed", x: 0, y: P + 0.5, z: 0, s: [1.15, 1.35, 1.6][R.size] },
            };
        },
    },
    float: {
        name: "floats", noun: ["FLOATER", "BALLOON", "CLOUD"], make(R) {
            const H = [9, 12.5, 16][R.size], n = [5, 6, 8][R.size], r = [4.6, 5.8, 7.2][R.size], dur = 44, k1 = [2, 3, 4][R.speed], up = (i, u) => 0.4 + env(u / dur, 0.34, 0.3) * (H - 6.2 + 1.1 * sin(u * 0.9 + i * 2.1));
            const a = (i, u) => PI / 2 - i * TAU / n + run(u / dur, 0.25) * k1 * TAU, rad = u => r + env(u / dur) * 0.8, c2 = [R.pal[0], R.pal[1]];
            return {
                dur, n, stuck: 0.5, reach: r + 2.6, tall: H + 2,
                car(i, u, m) { const q = a(i, u), e = env(u / dur); return put(m, cos(q) * rad(u), up(i, u), sin(q) * rad(u), -q, sin(u * 1.1 + i) * 0.06 * e, sin(u * 0.8 + i * 2) * 0.06 * e); },
                fixed(k) { k.cyl(0.32, 0.5, H, R.pal[1], 0, H / 2, 0, {}, 12); for (let i = 0; i < H; i++) if (i % 2) k.cyl(0.36 + (H - i) / H * 0.17, 0.38 + (H - i) / H * 0.17, 1, R.pal[0], 0, i + 0.5, 0, {}, 12); wheelFloor(k, r + 1.6, 0.1, "#B3E5FC", "#E1F5FE", 24); k.cyl(1.5, 1.8, 0.7, R.pal[2], 0, 0.4, 0, {}, 16); for (let i = 0; i < 6; i++) k.ball(0.55, "#FFFFFF", cos(i * 1.05) * 1.8, 0.4, sin(i * 1.05) * 1.8, { sy: 0.6 }, 8); k.cyl(1.4, 0.6, 0.4, R.pal[2], 0, H, 0, {}, 16); },
                parts: [{ n, build(k) {      // the balloon: gores in two colours, a skirt, four ropes
                    for (let i = 0; i < 10; i++) k.add(new THREE.SphereGeometry(1.62, 3, 10, i * TAU / 10, TAU / 10), c2[i % 2], 0, 4.3, 0, { sy: 1.12 }); k.cone(0.72, 0.9, R.pal[2], 0, 2.62, 0, { rx: PI }, 10); k.torus(0.7, 0.07, "#FFF8E1", 0, 3.05, 0, { rx: PI / 2 }, TAU, 14); for (const x of [-1, 1]) for (const z of [-1, 1]) k.beam([x * 0.72, 0.6, z * 0.85], [x * 0.22, 2.4, z * 0.22], 0.05, "#8D6E63");
                }, at(j, u, m) { return this_car(j, u, m); } },
                { n, build(k) { k.beam([0.3, 0, 0], [r - 0.6, 0, 0], 0.14, R.pal[2]); }, at(j, u, m) { const y = up(j, u) + 0.12; put(m, 0, y, 0, -a(j, u)); return m.multiply(_n.makeScale(rad(u) / r, 1, 1)); } }],
                prop: { at: "fixed", x: 0, y: H + 0.2, z: 0, s: [1.15, 1.4, 1.65][R.size] },
            };
            function this_car(i, u, m) { const q = a(i, u), e = env(u / dur); return put(m, cos(q) * rad(u), up(i, u), sin(q) * rad(u), -q, sin(u * 1.1 + i) * 0.06 * e, sin(u * 0.8 + i * 2) * 0.06 * e); }
        },
    },
    bump: {
        name: "bumps", noun: ["BUMPERS", "DEMOLITION", "DOUBLE PARKERS"], make(R) {
            const W = [6.2, 8, 9.6][R.size], Z = [4.8, 6, 7.2][R.size], n = [6, 8, 10][R.size], dur = 40, dt = 1 / 20, N = Math.round(dur / dt), v = [2.4, 3.4, 4.6][R.speed], r = rng(R.seed + 77), D = new Float32Array((N + 1) * n * 4), S = [];
            for (let i = 0; i < n; i++) { const col = i % (n / 2), row = i < n / 2 ? 1 : -1; S.push({ x: (col - (n / 2 - 1) / 2) * min(2.6, W * 2 / (n / 2)), z: row * Z * 0.42, dx: 0, dz: 1, vx: 0, vz: 0, tx: 0, tz: 1 }); } const H = S.map(c => ({ x: c.x, z: c.z }));
            for (let q = 0; q <= N; q++) { const t = q * dt; for (let i = 0; i < n; i++) { const c = S[i], o = (q * n + i) * 4; D[o] = c.x; D[o + 1] = c.z; D[o + 2] = c.dx; D[o + 3] = c.dz; if ((q + i * 3) % 16 === 0) { let a = r() * 2 - 1, b = r() * 2 - 1; const e = S[(i + 1 + Math.floor(r() * (n - 1))) % n]; if (r() < 0.6) { a = e.x - c.x; b = e.z - c.z; } const l = sqrt(a * a + b * b) || 1; c.tx = a / l; c.tz = b / l; }
                const go = t < 1.5 || t > dur - 5 ? 0 : 1; c.vx += (c.tx * v * go - c.vx) * dt * 1.6; c.vz += (c.tz * v * go - c.vz) * dt * 1.6; if (t > dur - 5) { const f = min(1, (t - dur + 5) * 0.12); c.x += (H[i].x - c.x) * f; c.z += (H[i].z - c.z) * f; c.dx += (0 - c.dx) * f; c.dz += (1 - c.dz) * f; } let l = sqrt(c.vx * c.vx + c.vz * c.vz); if (l > 7) { c.vx *= 7 / l; c.vz *= 7 / l; l = 7; } c.x += c.vx * dt; c.z += c.vz * dt; if (l > 0.4 && go) { c.dx += (c.vx / l - c.dx) * dt * 5; c.dz += (c.vz / l - c.dz) * dt * 5; } }
                for (let i = 0; i < n; i++) { const a = S[i]; if (a.x > W - 1.2) { a.x = W - 1.2; a.vx = -abs(a.vx); a.tx = -abs(a.tx); } if (a.x < 1.2 - W) { a.x = 1.2 - W; a.vx = abs(a.vx); a.tx = abs(a.tx); } if (a.z > Z - 1.2) { a.z = Z - 1.2; a.vz = -abs(a.vz); a.tz = -abs(a.tz); } if (a.z < 1.2 - Z) { a.z = 1.2 - Z; a.vz = abs(a.vz); a.tz = abs(a.tz); }
                    for (let j = i + 1; j < n; j++) { const b = S[j], x = b.x - a.x, z = b.z - a.z, l = sqrt(x * x + z * z) || 1, o = 2.1 - l; if (o <= 0) continue; const X = x / l, K = z / l; a.x -= X * o / 2; a.z -= K * o / 2; b.x += X * o / 2; b.z += K * o / 2; const p = (a.vx - b.vx) * X + (a.vz - b.vz) * K; if (p > 0) { a.vx -= p * 1.5 * X; a.vz -= p * 1.5 * K; b.vx += p * 1.5 * X; b.vz += p * 1.5 * K; } } } }
            for (let i = 0; i < n; i++) { const o = (N * n + i) * 4; D[o] = H[i].x; D[o + 1] = H[i].z; D[o + 2] = 0; D[o + 3] = 1; for (let q = N - 20; q < N; q++) { const f = (q - N + 20) / 20, p = (q * n + i) * 4; for (let e = 0; e < 4; e++) D[p + e] += (D[o + e] - D[p + e]) * f; } }
            return {
                dur, n, stuck: 0.45, reach: W + 1, tall: 6,
                car(i, u, m) { const x = clamp(u / dt, 0, N - 0.001), q = Math.floor(x), f = x - q, a = (q * n + i) * 4, b = a + n * 4, g = e => D[a + e] + (D[b + e] - D[a + e]) * f; return put(m, g(0), 0.24, g(1), Math.atan2(g(2), g(3))); },
                fixed(k) {
                    k.box(W * 2 + 0.6, 0.2, Z * 2 + 0.6, "#455A64", 0, 0.1, 0); for (let i = 0; i < W * 2; i += 2) for (let q = 0; q < Z * 2; q += 2) if ((i + q) / 2 % 2 < 1) k.box(2, 0.02, min(2, Z * 2 - q), "#546E7A", -W + 1 + i, 0.212, -Z + q + min(2, Z * 2 - q) / 2); for (const s of [-1, 1]) { for (let i = 0; i < W; i++) { if (s > 0 && abs(-W + 1 + i * 2) < 1.4) continue; k.box(1.96, 0.55, 0.36, i % 2 ? R.pal[0] : R.pal[1], -W + 1 + i * 2, 0.42, s * (Z + 0.1)); } for (let i = 0; i < Z; i++) k.box(0.36, 0.55, 1.96, i % 2 ? R.pal[1] : R.pal[0], s * (W + 0.1), 0.42, -Z + 1 + i * 2); }
                    for (const x of [-1, 0, 1]) for (const z of [-1, 1]) { if (!x && z > 0) continue; k.box(0.24, 4.4, 0.24, R.pal[2], x * (W + 0.1), 2.2, z * (Z + 0.1)); } for (const z of [-1, 1]) k.box(W * 2 + 0.8, 0.5, 0.2, R.pal[0], 0, 4.3, z * (Z + 0.1)); for (const x of [-1, 1]) k.box(0.2, 0.5, Z * 2 + 0.4, R.pal[0], x * (W + 0.1), 4.3, 0); for (let i = 0; i < W * 2; i++) k.ball(0.13, "#FFE082", -W + 0.5 + i, 4.3, Z + 0.3, { m: "glow" }, 6); for (let i = 0; i < 5; i++) k.beam([-W, 4.5, -Z + i * Z / 2], [W, 4.5, -Z + i * Z / 2], 0.09, "#CFD8DC"); k.box(3, 0.3, 3, R.pal[2], 0, 4.7, -Z + 1.2);
                },
                parts: [{ n, build(k) { k.cyl(1.12, 1.16, 0.26, "#263238", 0, 0.16, 0, {}, 16); k.torus(1.1, 0.1, R.pal[2], 0, 0.22, 0, { rx: PI / 2 }, TAU, 18); k.cyl(0.03, 0.03, 4.1, "#CFD8DC", 0, 2.2, -0.95, {}, 5); k.box(0.1, 0.05, 0.4, "#FFE082", 0, 4.24, -0.95, { m: "glow" }); }, at(j, u, m) { const x = clamp(u / dt, 0, N - 0.001), q = Math.floor(x), f = x - q, a = (q * n + j) * 4, b = a + n * 4, g = e => D[a + e] + (D[b + e] - D[a + e]) * f; return put(m, g(0), 0.02, g(1), Math.atan2(g(2), g(3))); } }],
                prop: { at: "fixed", x: 0, y: 4.85, z: -Z + 1.2, s: [1.3, 1.5, 1.8][R.size] },
            };
        },
    },
    slow: {
        name: "goes much too slowly", noun: ["LOCAL", "SCENIC ROUTE", "SHLEP"], make(R) {
            const rx = [7.5, 9.5, 11.5][R.size], rz = [5.6, 7, 8.4][R.size], n = [4, 5, 6][R.size], r = rng(R.seed + 5), pts = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, c = cos(a), s = sin(a), w = 1 + 0.1 * sin(a * 3 + r() * 0.3) * sm(abs(a - PI) < 2 ? 1 : 0), hum = 0.42 + 0.75 * sm(1 - abs(a - PI * 0.85) / 0.7) + 0.4 * sm(1 - abs(a - PI * 1.4) / 0.4); pts.push([Math.sign(s) * abs(s) ** 0.72 * rx * w, hum, Math.sign(c) * abs(c) ** 0.72 * rz * w]); }
            const T = loop(pts, 0), dur = T.len / [0.95, 1.3, 1.7][R.speed], col = ["#66BB6A", "#81C784", "#4CAF50"];
            return {
                dur, n, stuck: 0.42, row: true, reach: rx + 1.6, tall: 5, track: T,
                car(i, u, m) { return T.at(run(u / dur, 0.04) * T.len + ((n - 1) / 2 - i) * GAP, m, 0.1); },
                fixed(k) {
                    rails(k, T, "#90A4AE", "#8D6E63", "#6D4C41", 0.45, 6); for (let i = 0; i < 9; i++) { const j = Math.floor(i * T.N / 9), p = T.P[j], r = T.R[j], x = p.x + r.x * 1.25, z = p.z + r.z * 1.25; k.cyl(0.05, 0.06, 1.7, "#37474F", x, 0.85, z, {}, 6); k.ball(0.17, "#FFE9A8", x, 1.78, z, { m: "glow" }, 7); } k.cyl(rx * 0.78, rx * 0.82, 0.12, "#8BC34A", 0, 0.06, 0, { sz: rz / rx }, 30); k.ball(1, "#7CB342", rx * 0.05, 0, -rz * 0.25, { sx: rx * 0.5, sy: 0.9, sz: rz * 0.36 }, 16);
                    for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + r(), q = 0.58 + r() * 0.14, x = sin(a) * rx * q, z = cos(a) * rz * q * 0.92, h = 0.8 + r() * 0.7; k.cyl(0.09, 0.13, h, "#6D4C41", x, h / 2, z, {}, 6); if (r() < 0.5) k.ball(0.62, col[i % 3], x, h + 0.4, z, {}, 9); else { k.cone(0.72, 1.1, col[i % 3], x, h + 0.35, z, {}, 9); k.cone(0.5, 0.9, col[(i + 1) % 3], x, h + 0.95, z, {}, 9); } }
                    // the tunnel at the back: a hill of stripes the train goes through
                    k.sub(b => { for (let i = 0; i < 6; i++) b.torus(1.95, 0.3, i % 2 ? R.pal[1] : R.pal[0], 0, 0.1, -1.5 + i * 0.6, {}, PI, 14); }, T.P[Math.round(T.N * 0.62)].x, 0, T.P[Math.round(T.N * 0.62)].z, { ry: Math.atan2(T.F[Math.round(T.N * 0.62)].x, T.F[Math.round(T.N * 0.62)].z), s: 1.05 });
                    k.sub(b => R.th.prop(b), -rx * 0.42, 0, rz * 0.12, { s: 0.55, ry: 0.4 }); k.sub(b => R.th.prop(b), rx * 0.46, 0, rz * 0.2, { s: 0.48, ry: -0.5 });
                },
                parts: [], prop: { at: "fixed", x: 0, y: 0.6, z: -rz * 0.22, s: [1.25, 1.5, 1.85][R.size] },
            };
        },
    },
    wave: {
        name: "round and round the hills", noun: ["CATERPILLAR", "HOPPER", "HILLS"], make(R) {
            const r = [5.8, 7.2, 8.8][R.size], n = [8, 10, 12][R.size], dur = 38, k1 = [4, 6, 9][R.speed], A = [0.55, 0.85, 1.15][R.size], w = 3 + (R.seed & 1), y = q => 0.4 + A * (1 - cos(w * (q - PI / 2))), col = [R.pal[0], R.pal[1]];
            const dy = q => A * w * sin(w * (q - PI / 2));
            return {
                dur, n, stuck: 0.5, row: true, reach: r + 1.4, tall: 7.5,
                car(i, u, m) { const q = PI / 2 - i * TAU / n + run(u / dur) * k1 * TAU, v = env(u / dur); return put(m, cos(q) * r, y(q), sin(q) * r, -q, -Math.atan2(dy(q), r), 0.22 * v); },
                fixed(k) {
                    const N = 48; for (let i = 0; i < N; i++) { const a = i * TAU / N, b = (i + 1) * TAU / N; for (const g of [-0.6, 0.6]) k.beam([cos(a) * (r + g), y(a) - 0.05, sin(a) * (r + g)], [cos(b) * (r + g), y(b) - 0.05, sin(b) * (r + g)], 0.13, R.pal[2]); const c = (a + b) / 2, h = y(c) - 0.1; k.box(2.1, h, r * TAU / N * 1.06, col[(i >> 1) % 2], cos(c) * r, h / 2, sin(c) * r, { ry: -c }); }
                    rim(k, r + 1.12, 0.35, 30); k.cone(r * 0.66, 3.6, "#81C784", 0, 1.8, 0, {}, 18); k.cone(r * 0.3, 1.7, "#FFFFFF", 0, 2.82, 0, {}, 14); k.cyl(0.9, 1.2, 0.5, R.pal[2], 0, 3.4, 0, {}, 14); for (let i = 0; i < 10; i++) k.ball(0.35, ["#66BB6A", "#A5D6A7", "#FFD54F"][i % 3], cos(i * 2.4) * r * 0.5, 0.75 + (i % 3) * 0.12, sin(i * 2.4) * r * 0.5, {}, 7);
                },
                parts: [], prop: { at: "fixed", x: 0, y: 3.6, z: 0, s: [1.2, 1.45, 1.75][R.size] },
            };
        },
    },
    wheel: {
        name: "a big wheel", noun: ["WHEEL", "EYE", "ROUND TRIP"], make(R) {
            const r = [6.6, 8.8, 11][R.size], n = [6, 8, 10][R.size], dur = 46, k1 = [1, 2, 3][R.speed], hub = r + 1.1, th = u => run(u / dur, 0.12) * k1 * TAU, a = (i, u) => -PI / 2 + i * TAU / n + th(u), g = 1.15;
            const at = (i, u, m) => { const q = a(i, u); return put(m, cos(q) * r, hub + sin(q) * r - 0.75, 0, 0, 0, sin(u * 1.4 + i) * 0.05 * env(u / dur)); };
            return {
                dur, n, stuck: 0.5, reach: r + 1.6, tall: hub + r + 1, car: at,
                fixed(k) { for (const z of [-1.9, 1.9]) { for (const s of [-1, 1]) k.beam([s * r * 0.55, 0, z * 1.6], [0, hub, z], 0.36, R.pal[1]); k.beam([-r * 0.27, hub * 0.5, z * 1.3], [r * 0.27, hub * 0.5, z * 1.3], 0.2, R.pal[2]); } k.beam([0, hub, -2.2], [0, hub, 2.2], 0.6, R.pal[2]); k.box(r * 1.5, 0.2, 5, "#8D6E63", 0, 0.1, 0); },
                parts: [{ n: 1, build(k) {
                    const N = n * 4, p = (q, d, z) => [cos(q) * d, sin(q) * d, z]; for (const z of [-g, g]) { for (let i = 0; i < N; i++) { const q = i * TAU / N, w = (i + 1) * TAU / N; k.beam(p(q, r, z), p(w, r, z), 0.2, i % 4 < 2 ? R.pal[0] : R.pal[1]); k.beam(p(q, r * 0.55, z), p(w, r * 0.55, z), 0.12, R.pal[2]); if (i % 2 === 0) k.ball(0.14, "#FFE082", ...p(q, r + 0.12, z + Math.sign(z) * 0.12), { m: "glow" }, 6); } for (let i = 0; i < n; i++) k.beam(p(i * TAU / n, 0.4, z * 0.8), p(i * TAU / n, r, z), 0.17, R.pal[0]); } for (let i = 0; i < n; i++) k.beam(p(-PI / 2 + i * TAU / n, r, -g), p(-PI / 2 + i * TAU / n, r, g), 0.14, R.pal[2]);
                    const q = [0.95, 1.2, 1.5][R.size]; k.sub(b => R.th.prop(b), 0, -1.55 * q, g + 0.4, { sx: q, sy: q, sz: q * 0.3 });
                }, at: (j, u, m) => put(m, 0, hub, 0, 0, 0, th(u)) },
                { n, build(k) { for (const z of [-0.95, 0.95]) for (const s of [-1, 1]) k.beam([s * 0.75, 0.4, z], [0, 2.4, z * 0.6], 0.06, "#CFD8DC"); k.cone(1.25, 0.55, R.pal[2], 0, 2.6, 0, { ry: PI / 4 }, 8); k.ball(0.13, "#FFD54F", 0, 2.92, 0, {}, 7); }, at }],
                prop: {},
            };
        },
    },
    carpet: {
        name: "a flying carpet", noun: ["MAGIC CARPET", "OVER THE TOP", "SHTICK"], make(R) {
            const L = [4.2, 5.2, 6.2][R.size], n = [3, 4, 5][R.size], dur = 40, k1 = [4, 6, 8][R.speed], P = L + 0.75, w = n * 1.85 + 0.7, th = u => run(u / dur, 0.3) * k1 * TAU, sw = 1;
            const X = u => sin(th(u)) * L * sw, Y = u => P - cos(th(u)) * L;
            return {
                dur, n, stuck: (() => { for (let x = 0.4; x < 0.8; x += 0.001) if (cos(th(x * dur)) < -0.995) return x; return 0.5; })(), reach: L + w / 2, tall: P + L + 2,
                car(i, u, m) { return put(m, X(u) + ((n - 1) / 2 - i) * 1.85, Y(u) + 0.02, 0.2, 0); },
                fixed(k) { for (const s of [-1, 1]) { const x = s * w * 0.3; for (const q of [-1, 1]) k.beam([x + q * 1.8, 0, -2.6], [x, P, -2.3], 0.34, R.pal[0]); k.beam([x, 0, -5], [x, P, -2.5], 0.3, R.pal[1]); k.cyl(0.55, 0.55, 0.8, R.pal[2], x, P, -2.2, { rx: PI / 2 }, 16); } k.box(w * 0.6 + 1.6, 0.4, 0.4, R.pal[1], 0, P, -2.6); k.box(w + L * 1.1, 0.16, 4.2, "#8D6E63", 0, 0.08, 0); k.box(2.6, 0.2, 1.6, R.pal[2], 0, P + 0.3, -2.9); },
                parts: [{ n: 1, build(k) { k.box(w, 0.16, 2.7, R.pal[0], 0, -0.1, 0.1); k.box(w * 0.94, 0.03, 2.4, R.pal[1], 0, -0.005, 0.1); k.box(w * 0.86, 0.035, 2.1, R.pal[2], 0, 0, 0.1); for (let i = 0; i <= n * 4; i++) { const x = -w / 2 + i * w / (n * 4); k.box(0.07, 0.4, 0.07, i % 2 ? "#FFD54F" : "#FFF8E1", x, -0.3, 1.45); } k.box(w, 1.7, 0.14, R.pal[0], 0, 0.75, -1.24); for (let i = 0; i < n; i++) k.box(1.1, 1.0, 0.03, i % 2 ? R.pal[1] : R.pal[2], ((n - 1) / 2 - i) * 1.85, 1.0, -1.33, { rz: PI / 4 }); for (const s of [-1, 1]) k.cyl(0.3, 0.3, 0.7, "#CFD8DC", s * w * 0.3, 0.2, -1.6, { rx: PI / 2 }, 12); }, at: (j, u, m) => put(m, X(u), Y(u), 0) },
                { n: 2, build(k) { k.box(0.44, L, 0.26, R.pal[1], 0, -L / 2, 0); k.box(0.9, 1.5, 0.36, R.pal[2], 0, 0.95, 0); for (let i = 1; i < 6; i++) k.ball(0.12, "#FFE082", 0, -L * i / 6, -0.16, { m: "glow" }, 6); }, at: (j, u, m) => put(m, (j ? 1 : -1) * w * 0.3, P + 0.2, -1.75, 0, 0, th(u) * sw) }],
                prop: { at: "fixed", x: 0, y: P + 0.4, z: -2.9, s: [1.0, 1.2, 1.4][R.size] },
            };
        },
    },
};
export const MOVE_IDS = Object.keys(MOVES);
