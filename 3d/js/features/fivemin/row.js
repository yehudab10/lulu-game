// features/fivemin/row.js — BEFORE AND AFTER THE WRITING, down on the road (5.5; write.js has the picture from above, the cart and the voice).
//   before: ✋ push; eight coins in a straight row; it jams; ✋ kick; Mirel kicks it twice where it helps · after: they stand where it ends. What's in Mirel's pockets; Lulu's purse, ✋ one coin each time, up to eight, and nobody says anything about it
// N is write.js's: here is only what the two of them do while the picture is down. Every deed is a promise; the names begin with wr…
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, glyph, rumble } from "../../input.js";
import * as HUD from "../../hud.js";
import { saveSoon } from "../../core/save.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import * as thumbs from "./thumbs.js";
import { facts } from "./state.js";
import { faces, unwatch } from "./guard.js";
import { promptAt } from "./night.js";
import { HANDLE } from "./cart.js";
import { FIRST, own, ROWS } from "./line.js";
import { read, SHEET } from "./wrote.js";
import { at } from "./sheet.js";
import { balance, buy, ledger } from "./purse.js";
/** Mirel walks this far to the side of the cart (m). */
const BESIDE = 0.9;
const V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** push: how fast the two of them push it (m/s) · behind: Lulu behind the middle of the cart (m) · walk, run: their feet · lay: how long she's down for one coin (s) · quiet: so long after the last one it was the last (s); none: so long until Mirel says something, when there is none; nobody: when she has none to give */
export const ROW = { push: 0.78, behind: 0.92, walk: 1.15, run: 3.4, lay: 0.42, quiet: 3.2, none: 10, nobody: 3 };

// ── how they stand ──
const L0 = { spine: [0.02, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.03, 0, 0] }, AT_IT = { L: { h: [0.17, 0.98, 0.26], e: [1, -0.4, -0.5], f: [-0.2, 0, 1], p: [0, -1, 0], g: 0.8 }, R: { h: [-0.17, 0.98, 0.26], e: [-1, -0.4, -0.5], f: [0.2, 0, 1], p: [0, -1, 0], g: 0.8 } };
const LOOSE = { L: { h: [0.272, 0.892, 0.045], e: [0.5, -0.1, -1], g: 0.28, free: true }, R: { h: [-0.272, 0.892, 0.045], e: [-0.5, -0.1, -1], g: 0.28, free: true } };
const LULU = {
    lean: { ...L0, ...AT_IT, hips: [0, -0.03, -0.10], spine: [0.20, 0, 0], chest: [0.10, 0, 0], head: [-0.26, 0, 0], fL: [0.075, 0, 0.02, 0.05, 0], fR: [-0.080, 0, -0.24, -0.10, 0.35] },
    back: { ...L0, ...AT_IT, stiff: true, hips: [0.02, -0.03, -0.02], spine: [0.10, 0, 0], head: [0.10, 0, 0], fL: [0.070, 0, 0, 0.10, 0], fR: [-0.090, 0.22, -0.26, 0, 0.9] },
    kick: { ...L0, ...AT_IT, stiff: true, hips: [0.02, -0.02, -0.05], turn: [-0.12, 0, 0], spine: [-0.02, 0, 0], head: [0.16, 0, 0], fL: [0.070, 0, -0.02, 0.10, 0], fR: [-0.060, 0.17, 0.36, 0, -0.3] },
    purse: { ...L0, head: [0.22, 0, 0.04], fL: [0.075, 0, 0.025, 0.10, 0], fR: [-0.080, 0, -0.015, -0.16, 0], L: { h: [0.075, 1.02, 0.27], e: [1, -0.6, -0.4], f: [-0.6, 0.2, 0.75], p: [-0.3, 0.9, -0.2], g: 0.45 }, R: { h: [-0.055, 1.075, 0.265], e: [-1, -0.6, -0.4], f: [0.65, -0.45, 0.6], p: [0.2, -0.8, -0.5], g: 0.7, ix: 0.5 }, live(S, t) { S.R.h[1] += 0.008 * Math.sin(t * 9); } },
    lay: { ...L0, stiff: true, hips: [0, -0.52, -0.10], turn: [0.24, 0, 0], spine: [0.24, 0, 0], chest: [0.14, 0, 0], neck: [-0.04, 0, 0], head: [-0.10, 0, 0], fL: [0.085, 0, 0.13, 0.12, 0.10], fR: [-0.085, 0, -0.08, -0.14, 0.55], L: { h: [0.150, 0.60, 0.26], e: [1, 0, -0.5], f: [-0.35, -0.3, 0.85], p: [-0.10, -0.88, -0.45], g: 0.45 }, R: { h: [-0.040, 0.13, 0.50], e: [-1, 0.2, -0.4], f: [0.05, -0.55, 0.82], p: [0, -0.8, -0.55], g: 0.45, ix: 0.3 } },
};
const BACK = { spine: [0.09, 0, 0], chest: [0.15, 0, 0], neck: [0.02, 0, 0], head: [-0.24, 0, 0] }, ON_ARM = { h: [0.185, 0.80, 0.185], e: [0.8, -0.5, -0.6], f: [-0.75, 0.05, 0.6], p: [-0.2, -0.95, -0.2], g: 0.35 }, HER = { h: [-0.17, 0.80, 0.16], e: [-1, -0.2, -0.6], f: [0.2, -0.2, 0.9], p: [0.2, -0.9, 0], g: 0.4 };
const MIREL = {
    back: { ...BACK, stiff: true, hips: [0.02, -0.015, -0.01], spine: [0.12, 0, 0], head: [-0.06, 0, 0], L: ON_ARM, R: HER, fL: [0.050, 0, 0, 0.20, 0], fR: [-0.060, 0.13, -0.20, 0, 0.9] },
    kick: { ...BACK, stiff: true, hips: [0.02, -0.01, -0.04], turn: [-0.08, 0, 0], spine: [0.05, 0, 0], head: [-0.02, 0, 0], L: ON_ARM, R: HER, fL: [0.050, 0, -0.01, 0.20, 0], fR: [-0.045, 0.085, 0.30, 0, -0.35] },
    dig: { ...BACK, head: [0.12, 0, 0.05], fL: [0.045, 0, 0.03, 0.25, 0], fR: [-0.050, 0, 0, -0.25, 0], bag: "armL", L: { h: [0.165, 0.70, 0.115], e: [1, 0.2, -0.7], f: [-0.2, -0.9, 0.25], p: [-0.9, -0.1, 0], g: 0.3 }, R: { h: [-0.165, 0.70, 0.115], e: [-1, 0.2, -0.7], f: [0.2, -0.9, 0.25], p: [0.9, -0.1, 0], g: 0.3 }, live(S, t) { S.R.h[1] += 0.018 * Math.sin(t * 8); S.L.h[1] += 0.018 * Math.sin(t * 8 + 2); } },
    show: { ...BACK, head: [0.10, 0, 0.03], fL: [0.045, 0, 0.03, 0.25, 0], fR: [-0.050, 0, 0, -0.25, 0], bag: "armL", L: { h: [0.066, 0.90, 0.225], e: [1, -0.7, -0.4], f: [-0.22, 0.02, 1], p: [0.12, 1, -0.05], g: 0.0, th: 0.05 }, R: { h: [-0.066, 0.90, 0.225], e: [-1, -0.7, -0.4], f: [0.22, 0.02, 1], p: [-0.12, 1, -0.05], g: 0.0, th: 0.05 } },
};
export function teach(L, M) { for (const [m, set] of [[L, LULU], [M, MIREL]]) for (const k in set) m.def.poses["wr_" + k] ||= set[k]; }

// ── what's in her hands ──
/** A peppermint, a button, and what came along with her from the evening: late: the gold paper of a chocolate coin, smoothed flat; else a pinch of confetti. They lie in two open palms, bigger than they'd be. */
export function pockets(late) {
    const g = new THREE.Group(), l = new THREE.Group(), r = new THREE.Group(); g.add(l, r); const mint = new THREE.Group(), c = document.createElement("canvas"); c.width = c.height = 64; { const x = c.getContext("2d"); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? "#fff8f2" : "#d92b35"; x.beginPath(); x.moveTo(32, 32); for (let k = 0; k <= 8; k++) { const t = k / 8, a = i / 12 * 6.2832 + t * 0.9; x.lineTo(32 + Math.cos(a) * 34 * t, 32 + Math.sin(a) * 34 * t); } for (let k = 8; k >= 0; k--) { const t = k / 8, a = (i + 1) / 12 * 6.2832 + t * 0.9; x.lineTo(32 + Math.cos(a) * 34 * t, 32 + Math.sin(a) * 34 * t); } x.fill(); } }
    const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.009, 20), [P.M("#fff3ee"), new THREE.MeshStandardMaterial({ map: T, roughness: 0.3 }), P.M("#fff3ee")]), clear = new THREE.MeshStandardMaterial({ color: "#f3f7ff", transparent: true, opacity: 0.45, roughness: 0.15, side: THREE.DoubleSide }); mint.add(disc); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.ConeGeometry(0.010, 0.017, 6, 1, true), clear); w.rotation.z = s * Math.PI / 2; w.position.x = s * 0.024; mint.add(w); } mint.position.set(-0.004, 0.006, 0.004); mint.rotation.y = 0.5; l.add(mint);
    const but = new THREE.Group(), blue = P.M("#2f5f9e", { roughness: 0.35 }), rim = new THREE.Mesh(new THREE.TorusGeometry(0.0125, 0.003, 6, 20), blue), mid = P.cyl(0.0125, 0.0125, 0.003, blue, 0, 0, 0, 18); rim.rotation.x = Math.PI / 2; but.add(rim, mid); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) but.add(P.cyl(0.0019, 0.0019, 0.0036, "#0c1420", x * 0.0036, 0.0004, z * 0.0036, 8)); but.position.set(0.012, 0.005, 0.036); l.add(but);
    if (late) { const q = new THREE.PlaneGeometry(0.058, 0.058, 9, 9), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.0022 * Math.sin(i * 7.7) + 0.0016 * Math.cos(p.getX(i) * 210)); q.computeVertexNormals(); const m = new THREE.Mesh(q.toNonIndexed(), new THREE.MeshStandardMaterial({ color: "#ffc53c", emissive: "#6a4000", emissiveIntensity: 0.5, metalness: 0.55, roughness: 0.28, side: THREE.DoubleSide, flatShading: true })); m.geometry.computeVertexNormals(); q.dispose(); m.rotation.x = -Math.PI / 2; m.rotation.z = 0.35; m.position.set(0, 0.006, 0.012); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0175, 0.0011, 5, 26), P.M("#ffe08a", { emissive: "#7a5200", emissiveIntensity: 0.5 })); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.0085, 0.012); r.add(m, ring); }
    else { const C = ["#ff5fa2", "#46c7e8", "#ffd23f", "#7bd66a", "#b48cf2", "#ff8a4c"]; for (let i = 0; i < 22; i++) { const a = i * 2.4, q = 0.0052 * Math.sqrt(i), m = new THREE.Mesh(new THREE.CircleGeometry(0.0048, 7), new THREE.MeshStandardMaterial({ color: C[i % 6], roughness: 0.8, side: THREE.DoubleSide, emissive: C[i % 6], emissiveIntensity: 0.12 })); m.position.set(Math.cos(a) * q, 0.005 + (i % 4) * 0.0014, 0.012 + Math.sin(a) * q * 1.25); m.rotation.set(-Math.PI / 2 + Math.sin(i * 3) * 0.4, Math.sin(i * 5) * 0.4, i); r.add(m); } }
    return { g, l, r, T };
}
/** Lulu's purse: small, pink, with a clasp. */
export function purse() { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.047, 16, 12), P.M("#ef5f98", { roughness: 0.55 })), k = P.M("#d9b45a", { metalness: 0.6, roughness: 0.3 }), r = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0042, 6, 20, Math.PI), k); b.scale.set(1.05, 0.86, 0.6); r.position.y = 0.014; r.scale.y = 0.75; g.add(b, r); for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 8, 6), k); q.position.set(s * 0.005, 0.044, 0); g.add(q); } return g; }

// ── the pictures ── from: [along the road, up, toward the sea], where to, how wide. Upright · sideways. Measured from where the two of them stand (N.F)
export const SHOT = {
    tower: { t: [[31, 1.25, -2.4], [-1, 11.6, 0.6], 58], w: [[27, 1.3, -5.5], [-3, 9.2, 2.6], 56] },
    two: { t: [[5.9, 1.62, 0.9], [0.1, 0.90, 0.40], 39], w: [[4.5, 1.5, -1.5], [-0.3, 0.95, 0.55], 33] },
    kick: { t: [[0.45, 1.0, -4.7], [-0.33, 0.80, 0.1], 45], w: [[0.9, 0.86, -3.9], [-0.55, 0.74, 0.1], 34] },
    /** Mirel, close: what she tells there one should remember */
    face: { t: [[2.05, 1.16, 1.34], [-0.42, 1.06, 0.90], 34], w: [[1.6, 1.12, 0.15], [-0.42, 1.14, 1.10], 27] },
    her: { t: [[1.9, 1.52, -1.15], [-0.92, 1.36, 0.06], 34], w: [[1.7, 1.50, -1.3], [-0.90, 1.36, 0.18], 30] },
    talk: { t: [[4.8, 1.42, 1.5], [-0.7, 1.02, 0.36], 37], w: [[3.0, 1.38, -1.2], [-0.8, 1.10, 0.40], 33] },
    end: { t: [[6.4, 2.05, 1.1], [-0.9, 0.98, -0.06], 40], w: [[5.4, 1.75, -1.6], [-0.6, 0.98, 0.6], 34] },
    palm: { t: [[0.80, 1.33, -0.22], [0.30, 0.885, -0.105], 30], w: [[0.80, 1.33, -0.22], [0.29, 0.905, -0.105], 21] },
    /** over her shoulder: hers, one after another, and at the other end of them Mirel, and behind her everything else */
    yours: N => { const l = N.P.lulu, m = N.P.mirel, u = m.u - l.u, v = m.v - l.v, d = Math.hypot(u, v), q = (b, k, y, f) => [[-u / d * b - v / d * k, y, -v / d * b + u / d * k], [u * 0.72, 0.78, v * 0.72], f]; return { t: q(3.3, 1.5, 2.2, 43), w: q(2.9, 2.2, 1.75, 33) }; },
    give: { t: [[4.7, 1.75, 1.2], [-0.3, 0.60, 0.1], 42], w: [[4.4, 1.35, -2.0], [-0.5, 0.65, 0.35], 34] },
};
const _a = new V3(), _b = new V3(), _q = new THREE.Quaternion();
/** Cut to a picture (secs 0) or go there. */
export function shot(N, id, secs = 0) { N.shot = id; if (!secs) N.cam = null; else { N.cam0 = N.cam && { p: N.cam.p.clone(), l: N.cam.l.clone(), f: N.cam.f }; N.camT = 0; N.camS = secs; } }
/** → N.cam: where the lens is down here (p), where it looks (l), how wide (f) */
export function frame(N, dt, tall) {
    const S = typeof SHOT[N.shot] === "function" ? SHOT[N.shot](N) : SHOT[N.shot], q = lerp3(S.w, S.t, tall), F = N.F, p = _a.set(F[0] + q[0][0], q[0][1], -(F[1] + q[0][2])), l = _b.set(F[0] + q[1][0], q[1][1], -(F[1] + q[1][2])); const sway = N.shot === "palm" ? 0 : 0.012; p.y += sway * Math.sin(N.t * 0.8); p.z += sway * Math.sin(N.t * 0.53);
    if (!N.cam) { N.cam = { p: p.clone(), l: l.clone(), f: q[2] }; N.cam0 = null; return N.cam; } if (N.cam0) { const k = ease(N.camT / N.camS); N.camT += dt; N.cam.p.copy(N.cam0.p).lerp(p, k); N.cam.l.copy(N.cam0.l).lerp(l, k); N.cam.f = lerp(N.cam0.f, q[2], k); if (k >= 1) N.cam0 = null; } else { N.cam.p.copy(p); N.cam.l.copy(l); N.cam.f = q[2]; } return N.cam;
}
const lerp3 = (a, b, k) => [a[0].map((v, i) => lerp(v, b[0][i], k)), a[1].map((v, i) => lerp(v, b[1][i], k)), lerp(a[2], b[2], k)];

// ── time ── (the story's own: a pause stops it)
const when = (N, fn, max = 1e9) => new Promise(res => N.waits.push({ fn, max, t: 0, res })), wait = (N, s) => when(N, () => false, s);
export function clock(N, dt) { if (!N.waits.length) return; for (const w of [...N.waits]) { w.t += dt; if (w.fn(w.t) || w.t >= w.max) { N.waits.splice(N.waits.indexOf(w), 1); w.res(); } } }

// ── the two of them, on their feet ──
export const person = (u, v, h) => ({ u, v, h, w: 0, to: null });
/** Go there (and then look that way): resolves when they're there. */
const go = (N, who, u, v, h, sp = ROW.walk) => { const p = N.P[who]; p.to = { u, v, h, sp }; return when(N, () => !p.to, 9).then(() => { p.to = null; p.w = 0; }); };
function step(p, dt) {
    const o = p.to; let want = 0; if (o) { const du = o.u - p.u, dv = o.v - p.v, d = Math.hypot(du, dv); if (d > 0.03) { want = Math.min(o.sp, 0.35 + d * 3.2); const s = Math.min(d, want * dt), a = Math.atan2(dv, du), turn = d > 0.28 ? a : o.h ?? a; p.u += du / d * s; p.v += dv / d * s; p.h += wrap(turn - p.h) * tau(dt, 9); } else { const q = o.h == null ? 0 : wrap(o.h - p.h); p.h += q * tau(dt, 8); if (Math.abs(q) < 0.05) p.to = null; } }
    p.w = lerp(p.w, want, tau(dt, want ? 10 : 14)); if (!want && p.w < 0.05) p.w = 0;
}
/** …and not through the cart: out of its way, and round it on the side that's nearer to where they're going. (From above everybody's bigger, so r is, too.) */
function round(p, cu, cv, r, dt) {
    const du = p.u - cu, dv = p.v - cv, d = Math.hypot(du, dv) || 0.05; if (d >= r || !p.to) return; const gu = p.to.u - cu, gv = p.to.v - cv, s = du * gv - dv * gu >= 0 ? 1 : -1, k = (r - d) * tau(dt, 11) / d, q = Math.min(1, (r - d) * 3) * 1.6 * dt / d; p.u += du * k - dv * s * q; p.v += dv * k + du * s * q;
}
/** One frame of it. The cart is where the pen is: pen.u, pen.v, N.h. */
export function near(N, dt, Pr) {
    const { L, M, cart, pen } = N, l = N.P.lulu, m = N.P.mirel, says = talk.speaking(); thumbs.pedals(false); thumbs.stick("off");
    // pushing it: they lean, it rolls, and at every coin's place there's a coin
    if (N.roll != null) { const end = FIRST[7][0] + 0.12, to = pen.u < end ? (N.slow || ROW.push) * N.roll : 0; N.v = lerp(N.v, to, tau(dt, 1.9)); pen.u += N.v * dt; if (N.laid < 8 && pen.u >= FIRST[N.laid][0] - 0.1) { const [u, v] = FIRST[N.laid]; N.gold.add(u, v); N.V.row(N.laid++); rumble(0.05, 0.2, 12); if (N.laid === 8) stuck(N); } } else N.v = 0;
    if (N.holds) { const b = ROW.behind; l.u = pen.u - Math.cos(N.h) * b; l.v = pen.v - Math.sin(N.h) * b; l.h = N.h; l.w = N.v; if (N.roll != null && !N.kicking) { const on = N.v > 0.35 || N.laid >= 8; if (N.leans !== !on) { N.leans = !on; L.pose(on ? "walk" : "wr_lean", 0.35); } } }
    else step(l, dt); if (N.beside) { m.to = null; const v = pen.v + BESIDE, u = pen.u - 0.42, du = u - m.u; m.w = lerp(m.w, cl(du * 3 + N.v, 0, 1.4), tau(dt, 6)); m.u += m.w * dt; m.v = lerp(m.v, v, tau(dt, 3)); m.h += wrap(N.h - m.h) * tau(dt, 6); } else { step(m, dt); if (m.to && !N.holds) round(m, pen.u, pen.v, lerp(0.95, 1.9, N.k || 0), dt); } if (!N.holds && (l.w || m.w)) { const du = m.u - l.u, dv = m.v - l.v, d = Math.hypot(du, dv); if (d < 0.58) { const k = (0.58 - d) * tau(dt, 12) / Math.max(d, 0.05); m.u += du * k; m.v += (dv || 0.02) * k; } }
    at(pen.u, pen.v, 0, cart.obj.position); cart.obj.rotation.y = N.h + Math.PI / 2; cart.level(pen.left / SHEET.cart); cart.flap(N.roll != null && N.laid < 8); cart.tick(dt, N.v, 0); cart.obj.updateMatrixWorld();
    for (const [k, s] of [["hand", 1], ["hand2", -1]]) { if (!N.holds) { L[k] = null; continue; } _a.set(HANDLE.x * s, HANDLE.y, HANDLE.z).applyMatrix4(cart.obj.matrixWorld); L[k] = { x: _a.x, y: _a.y, z: _a.z, w: 1, left: s > 0, g: 0.8 }; }
    at(l.u, l.v, 0, L.obj.position); L.obj.rotation.y = l.h + Math.PI / 2; at(m.u, m.v, 0, N.tip.position); M.obj.rotation.y = m.h + Math.PI / 2; for (const [q, x, who] of [[L, l, "lulu"], [M, m, "mirel"]]) { if (x.w > 0.05 && !N.holds || who === "mirel" && x.w > 0.05) { if (q.cur.name !== "walk") q.pose("walk", 0.25); } else if (q.cur.name === "walk" && !(who === "lulu" && N.holds)) q.pose("stand", 0.3); q.update(dt, { walk: x.w, talk: says === who }); }
    if (N.things) hold(N); if (N.shot !== "palm") { const F = N.follow ? N.follow() : [pen.u, pen.v]; N.F[0] = lerp(N.F[0], F[0], N.cam ? tau(dt, 3.2) : 1); N.F[1] = lerp(N.F[1], F[1], N.cam ? tau(dt, 3.2) : 1); }
    // ✋
    let tap = Pr.interact || Pr.confirm; const T = N.tap; N.tap = null; N.near = !!N.want && !ctx.paused; if (N.near) { N.want.t = (N.want.t || 0) + dt; const v = N.want.at(_a); promptAt(N.want.t > (N.want.after || 0) ? glyph("interact") : "", v, N.S.set.camera, N.want.dy || 26); if (T && !tap) { _a.project(N.S.set.camera); tap = !N.want.stay || Math.hypot((_a.x + 1) / 2 * innerWidth - T[0], (1 - _a.y) / 2 * innerHeight + (N.want.dy || 26) / 2 - T[1]) < 95; } if (tap) { const w = N.want; if (!w.stay) { N.want = null; HUD.prompt(""); } w.press(); } }
}
const ask = (N, at, press, o = {}) => { N.want = Object.assign({ at, press }, o); }, unask = N => { N.want = null; HUD.prompt(""); };
const handle = N => v => v.copy(HANDLE_).applyMatrix4(N.cart.obj.matrixWorld), HANDLE_ = new V3(0, HANDLE.y + 0.02, HANDLE.z), low = N => v => v.set(0, 0.24, -0.4).applyMatrix4(N.cart.obj.matrixWorld);

// ── before ──
/** laid: how many of the first eight lie there already */
export function before(N) {
    const u = FIRST[0][0] - 1.15, v = FIRST[0][1]; Object.assign(N, { P: { lulu: person(u - ROW.behind, v, 0), mirel: person(u - 0.42, v + BESIDE, 0) }, h: 0, v: 0, laid: 0, roll: null, holds: true, beside: true, F: [u, v], waits: [], shot: "tower", cam: null }); N.pen.u = u; N.pen.v = v; N.L.pose("wr_lean", 0); N.leans = true; N.L.look(null); N.M.look(null); ask(N, handle(N), () => push(N), { after: 1.2 });
}
function push(N) { if (N.roll != null) return; unask(N); N.roll = 1; N.pushed = true; N.V.creak(); void wait(N, 2.6).then(() => { if (N.shot === "tower") shot(N, "two", 0); }); }
function stuck(N) { N.v = 0; N.roll = 0; N.cart.jam(true); N.V.jam(); rumble(0.8, 0.5, 120); N.L.pose("wr_lean", 0.08); N.leans = true; N.L.feel("surprised"); N.M.look(N.cart.obj); void wait(N, 0.35).then(() => { shot(N, "kick", 0); N.stuck = true; ask(N, low(N), () => { void kicked(N); }); }); }
async function foot(N, m, k, w, more) { m.pose("wr_back", 0.2); await wait(N, 0.24); m.pose("wr_kick", 0.09); await wait(N, 0.1); N.cart.jolt(k, w); N.V.kick(k); rumble(0.7 * k, 0.5, 90); if (more) more(); await wait(N, 0.24); m.pose("stand", 0.28); }
async function kicked(N) { if (N.kicking || N.free8) return; N.kicking = true; unask(N); N.L.feel("calm"); await foot(N, N.L, 1, 0.5, () => { N.cart.jam(false); }); N.free8 = true; N.kicking = false; N.roll = null; await wait(N, 0.7); if (N.shot === "kick") { shot(N, "talk", 0); N.M.look(N.L.socket("head")); N.L.look(N.M.socket("head")); } }
/** She doesn't look where; she knows where. Twice, low, at the back. It sighs. */
async function twice(N) {
    const u = N.pen.u, v = N.pen.v; unask(N); N.holds = false; N.beside = false; N.L.look(N.cart.obj); N.M.look(null); shot(N, "kick", 0); void go(N, "lulu", u - 1.25, v - 0.62, 0.3); await go(N, "mirel", u - 0.80, v + 0.12, 0); N.M.feel("calm"); N.M.look(N.cart.obj); await foot(N, N.M, 0.7, -0.5); await foot(N, N.M, 0.8, 0.4); await wait(N, 0.35); N.cart.sigh(); N.V.sigh(); await wait(N, 1.1); N.M.look(null); N.M.feel("proud"); void go(N, "mirel", u - 0.55, v + BESIDE, 0); await wait(N, 0.5);
    shot(N, "talk", 0); void go(N, "lulu", u - ROW.behind, v, 0).then(() => { N.holds = true; N.L.pose("walk", 0.3); }); await wait(N, 0.6); N.L.look(N.M.socket("head")); N.M.look(N.L.socket("head"));
}

// ── after ──
/** Where it ends: [where the cart stands, Lulu, Mirel], a little way behind the last coin. */
export function place(text) { const e = read(text || ROWS).reduce((m, c) => Math.max(m, c.u), 0) + 2.1; return { e, cart: [e - 0.35, 2.5], lulu: [e + 0.35, -0.6], mirel: [e + 0.25, 0.62] }; }
/** laid: how many of hers lie there from before */
export const had = () => { const l = ledger().bought; let n = 0; for (let i = 1; i <= 8; i++) if (l.includes("own" + i)) n++; return n; };
export function after(N, here = false) {
    const A = N.A = place(N.ink.n ? N.ink.text : ""); Object.assign(N, { waits: [], v: 0, roll: null, beside: false, gave: 0, giving: 0, own: had(), quiet: 0 }); if (N.own) facts().own = N.own; N.L.look(null); N.M.look(null); N.follow = () => [A.e, 0];
    if (!here) { N.pen.u = A.cart[0]; N.pen.v = A.cart[1]; N.h = 0.25; N.holds = false; N.P = { lulu: person(...A.lulu, 0.5), mirel: person(...A.mirel, -0.35) }; } N.F = [A.e, 0]; N.shot = "end"; N.cam = null;
}
export function settle(N) { const A = N.A; N.holds = false; N.beside = false; N.L.pose("stand", 0.3); return Promise.all([go(N, "lulu", ...A.lulu, 0.5, ROW.run), go(N, "mirel", ...A.mirel, -0.35, 1.9)]); }
/** What lies in her palms goes with them. */
const PALM = new V3(0, 0.031, 0.070);
function hold(N) { N.tip.updateMatrixWorld(true); for (const [s, o] of [["l", 1], ["r", -1]]) { const q = N.things[s]; _a.set(0.066 * o - 0.016 * o, 0.90, 0.225).add(PALM).applyMatrix4(N.M.obj.matrixWorld); q.position.copy(_a); N.M.obj.getWorldQuaternion(_q); q.quaternion.copy(_q); q.scale.setScalar(N.thingK ?? 1); } }
export const ACT = {
    /** ✋ or not: it gets going */
    /** Mirel's face; the last of the eight waits until she has said it */
    wrFace(N) { if (N.stuck) { if (N.shot === "talk") shot(N, "face", 0); return; } const d = FIRST[7][0] - N.pen.u; N.slow = cl((d - 0.5) / 5.4, 0.24, ROW.push); shot(N, "face", 0); },
    wrBoth(N) { N.slow = 0; if (!N.stuck) shot(N, "two", 0); else if (N.shot !== "kick") shot(N, "talk", 0); }, wrHerFace(N) { if (N.shot === "talk" || N.shot === "face") shot(N, "her", 0); },
    wrPush: N => push(N), wrKick: N => kicked(N), wrTwice: N => twice(N),
    async wrPockets(N) {
        N.M.look(null); N.M.pose("wr_dig", 0.4); N.V.rustle(); await wait(N, 1.15); N.things = pockets(facts().came === "late" || !facts().came); N.thingK = 0; N.S.set.scene.add(N.things.g); N.M.pose("wr_show", 0.4); N.L.look(N.things.g.children[0]); await wait(N, 0.42); N.thingK = 1; N.F = [N.P.mirel.u, N.P.mirel.v]; unwatch(N.S.set.camera); shot(N, "palm", 0); N.V.foil(); await wait(N, 3.3);
        shot(N, "end", 0); N.F = [N.A.e, 0]; void wait(N, 0.06).then(() => faces(N.S.set.camera)); await wait(N, 0.7); N.thingK = 0; N.M.pose("wr_dig", 0.35); await wait(N, 0.55); N.M.pose("stand", 0.4); N.M.look(null); N.L.look(null); emptied(N);
    },
    /** Her purse. Nobody says a word about it. */
    async wrPurse(N) { N.quiet = 0; N.can = () => N.own < 8 && balance() >= 1; if (!N.can()) { N.none = true; N.due = ROW.nobody + 2.6; return; } N.purse = purse(); N.L.socket("handL").add(N.purse); N.purse.position.set(-0.012, -0.075, 0.045); N.purse.scale.setScalar(1.45); N.L.pose("wr_purse", 0.45); N.V.clasp(); await wait(N, 0.35); ask(N, v => { N.L.socket("handL").getWorldPosition(v); return v; }, () => { N.giving++; N.unpaid = (N.unpaid || 0) + 1; N.quiet = 0; if (N.own + N.giving >= 8 || balance() - N.unpaid < 1) unask(N); void give(N); }, { stay: true, after: 0.6, dy: 74 }); },
    /** She's done, and turns round to her. */
    async wrTurn(N) { N.due = N.gave ? 5.9 : 2.6; unask(N); putAway(N); if (!N.gave) return; const l = N.P.lulu, m = N.P.mirel; N.M.look(N.L.socket("head")); N.L.look(N.M.socket("head")); l.to = { u: l.u, v: l.v, h: Math.atan2(m.v - l.v, m.u - l.u), sp: 1 }; await wait(N, 0.35); shot(N, "yours", 1.5); await wait(N, 1.2); },
    async wrAway(N) { unask(N); putAway(N); },
};
/** What was in her pockets: away, with all it's made of. */
function emptied(N) { if (!N.things) return; N.things.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) m.dispose(); } }); N.things.T.dispose(); N.things.g.removeFromParent(); N.things = null; }
/** She leaves in the middle of it (write.js, close). */
export function left(N) { emptied(N); putAway(N); }
function putAway(N) { if (!N.purse) return; N.purse.removeFromParent(); N.purse.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); N.purse = null; N.L.pose("stand", 0.4); }
async function give(N) {
    if (N.busy) return; N.busy = true; shot(N, "give", 1.2); N.follow = () => [N.P.lulu.u, N.P.lulu.v]; N.M.look(N.L.obj);
    while (N.giving > 0 && N.own < 8) { const [u, v] = own(N.ink.n ? N.ink.text : "", N.own + 1)[N.own], [a, b] = N.own ? own(N.ink.n ? N.ink.text : "", N.own)[N.own - 1] : [u - 1, v], h = Math.atan2(v - b, u - a); await go(N, "lulu", u - 0.52 * Math.cos(h), v - 0.52 * Math.sin(h), h, 2.3); N.unpaid--; if (!buy("own" + (N.own + 1))) { N.giving = 0; unask(N); break; }
        N.L.pose("wr_lay", ROW.lay * 0.62); await wait(N, ROW.lay * 0.8); N.gold.add(u, v); N.V.own(N.own); rumble(0.08, 0.3, 20); N.own++; N.gave++; N.giving--; N.quiet = 0; N.due = (N.own >= 8 || balance() < 1 ? 1.1 : ROW.quiet) + 6.2; facts().own = N.own; saveSoon(); await wait(N, ROW.lay * 0.35); if (N.own < 8 && (N.giving || N.want)) N.L.pose("wr_purse", 0.3); else N.L.pose("stand", 0.35); if (N.giving) await wait(N, 0.12); }
    N.busy = false;
}
export const COND = {
    wrGoes: N => N.laid > 0 || N.pushed, wrStuck: N => N.stuck, wrFree: N => N.free8 && !N.kicking && N.shot !== "kick",
    /** She has stopped, or never began, or walks on. */
    wrGiven: N => { if (N.busy) return false; const st = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.5 && input.device !== "touch"; return st || N.quiet > (N.gave ? (N.own >= 8 || !N.can() ? 1.1 : ROW.quiet) : N.none ? ROW.nobody : ROW.none); },
    wrHers: N => N.own > 0,
};
