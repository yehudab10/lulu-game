// features/yacht/sea.js — 🌊 the trip, PURE (no imports but the ship's shape): how the ship moves, what it can run into, the way round.
// Node sails it: tests3d/yachtrules. Metres of Coney Island (layout.js): +z = out to sea, +x = down the beach. a = where the bow
// points (0 = +x, a quarter turn to the right = +z). The ship turns about a point 0.42 of its length from the stern.
import { SHIPS, halfAt } from "./decks.js";
import { BERTH } from "./data.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
export const PIVOT = 0.42;
/** By ship: top speed (m/s), how it gathers way, how it answers the wheel. All of it slow: that's the fun. */
export const HOW = [{ v: 13.5, go: 0.34, turn: 0.2 }, { v: 13, go: 0.27, turn: 0.165 }, { v: 12.5, go: 0.2, turn: 0.135 }];
/** The way round: out past the bell buoys, round the light, a look at Manhattan, and home. w = half the gap. */
export const GATES = [
    { x: 165, z: 236, w: 19 }, { x: 205, z: 372, w: 18 }, { x: 62, z: 505, w: 18 }, { x: -165, z: 552, w: 18 }, { x: -430, z: 540, w: 18 }, { x: -585, z: 400, w: 19 }, { x: -430, z: 262, w: 18 }, { x: -180, z: 288, w: 19 },
].map((g, i, A) => { const p = A[i - 1] || { x: 0, z: 185 }, n = A[i + 1] || { x: 40, z: 312 }; return Object.assign(g, { a: Math.atan2(n.z - p.z, n.x - p.x) }); });
export const HOME = { x: -20, z: 312, r: 76 };                   // (come back here and the captain parks it)
export const FIELD = { x0: -700, x1: 420, z0: 165, z1: 690 };          // (past this the captain has opinions about the fuel)
/** What doesn't move out of the way. */
export const WALLS = [
    { id: "pier", box: [-67, -53, 90, 215] }, { id: "light", c: [-330, 420, 34] }, { id: "rocks", box: [-248, -236, 78, 192] }, { id: "rocks", box: [256, 268, 78, 192] }, { id: "beach", box: [-2000, 2000, 60, 156] },
];
/** Where the tug lets go: this far out from the berth. */
export const OUT = 22;
/** A trip begins at the berth, a ship's width off it. */
export function begin(tier) { const S = SHIPS[tier], k = S.L * PIVOT; return { tier, x: BERTH.x + k, z: BERTH.z + OUT, a: 0, c: 0, v: 0, rud: 0, thr: 0.55, t: 0, far: 0, gate: 0, through: 0, hits: 0, bill: 0, cool: 2.5, stuck: 0, turnRate: 0 }; }
/** The ship's own point (u, v) → the sea's { x, z }. */
export function at(K, u, v = 0) { const S = SHIPS[K.tier], d = u - S.L * PIVOT, c = Math.cos(K.a), s = Math.sin(K.a); return { x: K.x + c * d - s * v, z: K.z + s * d + c * v }; }
/** The sea's (x, z) → the ship's { u, v }. */
export function inShip(K, x, z) { const S = SHIPS[K.tier], dx = x - K.x, dz = z - K.z, c = Math.cos(K.a), s = Math.sin(K.a); return { u: dx * c + dz * s + S.L * PIVOT, v: -dx * s + dz * c }; }
/** How deep a circle sits in a wall → { d, nx, nz } (out of it) | null. */
function into(W, x, z, r) {
    if (W.c) { const dx = x - W.c[0], dz = z - W.c[1], l = Math.hypot(dx, dz) || 1e-6, d = W.c[2] + r - l; return d > 0 ? { d, nx: dx / l, nz: dz / l } : null; }
    if (W.line) { const [ax, az, bx, bz, w] = W.line, ex = bx - ax, ez = bz - az, k = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez), 0, 1); return into({ c: [ax + ex * k, az + ez * k, w] }, x, z, r); }
    const [x0, x1, z0, z1] = W.box, px = clamp(x, x0, x1), pz = clamp(z, z0, z1), dx = x - px, dz = z - pz, l = Math.hypot(dx, dz);
    if (l > 1e-6) { const d = r - l; return d > 0 ? { d, nx: dx / l, nz: dz / l } : null; }
    const e = [[x - x0, -1, 0], [x1 - x, 1, 0], [z - z0, 0, -1], [z1 - z, 0, 1]].sort((p, q) => p[0] - q[0])[0]; return { d: e[0] + r, nx: e[1], nz: e[2] };
}
const RING = [0.02, 0.14, 0.3, 0.46, 0.62, 0.76, 0.88, 0.96];
/** One step. st = the stick { x: −1 … 1 (right = +), y: −1 … 1 (up = −) }; more: other ships' walls. → what happened: [{ id: "hit" | "gate" | "missed" | "edge" | "home", … }] */
export function step(K, dt, st, more = []) {
    const H = HOW[K.tier], S = SHIPS[K.tier], ev = []; K.t += dt; K.cool -= dt;
    let sx = clamp(st.x || 0, -1, 1); const want = st.y < -0.25 ? 1 : st.y > 0.3 ? (st.y > 0.8 ? -0.3 : 0.12) : 0.62;
    // (past the edge of the map of the sea he takes the wheel, gently)
    const outside = K.x < FIELD.x0 || K.x > FIELD.x1 || K.z > FIELD.z1; if (outside) { const to = Math.atan2(HOME.z - K.z, HOME.x - K.x), d = wrap(to - K.a); if (Math.abs(d) > 0.5) sx = sx * 0.2 + Math.sign(d) * 0.8; if (!K.edge) { K.edge = true; ev.push({ id: "edge" }); } } else K.edge = false;
    K.thr += (want - K.thr) * Math.min(1, dt * 1.4); K.rud += (sx - K.rud) * Math.min(1, dt * 1.7);
    if (K.stuck > 0) { K.stuck -= dt; K.v += (0 - K.v) * Math.min(1, dt * 3); if (K.stuck <= 0) { K.v = -2.2; K.off = 3.2; ev.push({ id: "free" }); } }
    else if (K.off > 0) { K.off -= dt; K.v = -2.4; K.z += dt * 5; } else K.v += (K.thr * H.v - K.v) * Math.min(1, dt * H.go * (K.thr * H.v < K.v ? 1.5 : 1));
    const way = clamp(Math.abs(K.v) / H.v, 0, 1), r = K.rud * H.turn * (0.25 + 0.75 * Math.sqrt(way)) * (K.v < -0.3 ? -0.7 : 1) * Math.min(1, way * 4 + 0.12); K.turnRate += (r - K.turnRate) * Math.min(1, dt * 1.6); K.a = wrap(K.a + K.turnRate * dt); K.c += wrap(K.a - K.c) * Math.min(1, dt * 0.9); K.c = wrap(K.c);
    K.x += Math.cos(K.c) * K.v * dt; K.z += Math.sin(K.c) * K.v * dt;
    // ── what it runs into: circles along its middle against the walls; it's pushed out, loses its way, gets a dent ──
    for (const W of [...WALLS, ...more]) for (const k of RING) { const u = S.L * k, w = halfAt(S, u) * 0.92, p = at(K, u), q = into(W, p.x, p.z, w); if (!q) continue;
        K.x += q.nx * q.d; K.z += q.nz * q.d; const arm = u - S.L * PIVOT, side = -Math.sin(K.a) * q.nx + Math.cos(K.a) * q.nz; K.a = wrap(K.a + clamp(side * arm * 0.0016, -0.03, 0.03));
        const sp = Math.abs(K.v); if (K.cool <= 0 && sp > 1.1) { K.cool = 2.2; K.hits++; const cost = Math.round((120 + sp * sp * 5) * [1, 2.1, 3.6][K.tier] / 10) * 10; K.bill += cost; const h = at(K, u, 0); ev.push({ id: "hit", what: W.id, sp, cost, x: h.x - q.nx * w, z: h.z - q.nz * w }); if (W.id === "beach") { K.stuck = 3.4; } }
        if (sp > 0.6) K.v *= Math.pow(0.12, dt * 3) * (sp > 3 ? 0.55 : 1); }
    // ── the gates ──
    const G = GATES[K.gate]; if (G) { const dx = K.x - G.x, dz = K.z - G.z, f = dx * Math.cos(G.a) + dz * Math.sin(G.a), l = -dx * Math.sin(G.a) + dz * Math.cos(G.a); if (K.f0 != null && K.f0 < 0 && f >= 0 && Math.abs(l) < 110) { const good = Math.abs(l) < G.w + 4; if (good) K.through++; ev.push({ id: good ? "gate" : "missed", n: K.gate, l }); K.gate++; K.f0 = null; } else K.f0 = f; if (f > 60) { K.gate++; K.f0 = null; } }
    K.far = Math.max(K.far, Math.hypot(K.x - HOME.x, K.z - HOME.z)); if (!K.done && K.far > 260 && Math.hypot(K.x - HOME.x, K.z - HOME.z) < HOME.r) { K.done = true; ev.push({ id: "home" }); }
    return ev;
}
/** The captain's own steering (tests sail the whole way round with it; a trip she gives up on never needs it). */
export function pilot(K) { const G = GATES[K.gate] || HOME, a = Math.atan2(G.z - K.z, G.x - K.x), d = wrap(a - K.a); return { x: clamp(d * 2.6 - K.turnRate * 5, -1, 1), y: Math.abs(d) > 0.9 ? 0.4 : -1 }; }
/** The man in the tiny sailboat: he goes his way at a walk; the ship's side never touches him — the wave it pushes carries him off.
 *  M = { x, z, a, out } → moves him; returns true on the moment the wave picks him up. */
export function calm(M, K, dt) {
    M.x += Math.cos(M.a) * 1.5 * dt; M.z += Math.sin(M.a) * 1.5 * dt; const S = SHIPS[K.tier], p = inShip(K, M.x, M.z), lead = 14 + Math.max(0, K.v) * 1.2; let up = false;
    if (p.u > -8 && p.u < S.L + lead) { const w = halfAt(S, clamp(p.u, 0, S.L * 0.8)) + 5.5, side = p.v >= 0 ? 1 : -1; if (Math.abs(p.v) < w) { const push = (w - Math.abs(p.v)); up = !M.on; M.on = true; const k = p.u < S.L + 1 ? Math.min(1, dt * 14) : Math.min(1, dt * 1.6), dv = side * push * k; M.x += -Math.sin(K.a) * dv; M.z += Math.cos(K.a) * dv; M.rock = Math.min(1, (M.rock || 0) + dt * 2); } } else M.on = false;
    M.rock = Math.max(0, (M.rock || 0) - dt * 0.12); return up;
}
