// features/fivemin/laces.js — LULU'S HANDS IN CHAPTER 4: a shoe that isn't hers, strings in a wall, a string round her finger, a key.
//   THE SHOE     const t = laces(b, l);  b: bunim() sitting (pose "lace"), l: lulu().  t.place(): she's on her knees in front of his foot (her .obj, pose "kneel").
//                await t.brush(): once she's down she takes the lock that hangs in the way back over her shoulder (it's back there without it, too)
//                await t.step(1 … 5): left lace, right lace, a loop, round, through; at 5 his shoe is tied (his own bow). t.at: 0 … 5, set it yourself if a finger drags it.
//                Every frame, after b.update and l.update: t.update(dt). t.free(): over; her hands are her own again, what's tied stays tied.
//   THE STRINGS  l.pose("tug") her right hand on one · "tugL" the left one · "tughard" both hands and all of her weight · "tugtwo" one in each hand
//                .tug = 0 … 1: how far it's pulled (tugtwo: [left, right]); null: she does it by herself, again and again. The strings: 0.38 m in front of her; tug x -0.14, tugL x 0.14, tughard x -0.10, tugtwo x ±0.17. A pulled string goes where her hand is: l.socket("propR"), "propL"
//                l.act("jerked"): the other end pulls (after tug or tughard)
//   THE FINGER   l.pose("finger"): the string is wound round her right first finger, which she holds up; l.act("tugged"): it tugs · THE KEY l.pose("keyout"): held out, in her right hand (propR)
import * as THREE from "three";
const V = THREE.Vector3, sin = Math.sin, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), _v = new V();
const own = (t, T, a) => { const q = t % T / T; return q < a ? ease(q / a) : 1 - ease((q - a) / (1 - a)); }, how = (p, t, i, T = 1.5, a = 0.45) => p.tug == null ? own(t + i * 0.55, T, a) : clamp(Array.isArray(p.tug) ? p.tug[i] : p.tug);
const TIP = 0.082, at2 = () => Object.fromEntries([["L", 1], ["R", -1]].map(([s, g]) => { const f = new V(-0.42 * g, -0.72, 0.55).normalize().toArray(); return [s, { h: [g * 0.045 - f[0] * TIP, 0.150 - f[1] * TIP, 0.420 - f[2] * TIP], e: [g, 0.15, -0.5], f, p: [-0.75 * g, -0.10, -0.65], g: 0.42, ix: 0.42, th: 0.85 }]; }));
export function hands(L0, SIDES) {
    const grip = (s, x, y) => { const g = s === "L" ? 1 : -1; return { h: [x + g * 0.012, y - 0.065, 0.345], e: [g, -0.75, 0], f: [-0.28 * g, 0.86, 0.34], p: [-0.55 * g, -0.10, -0.80], g: 0.92, ix: 0.75, th: 0.9 }; };
    const one = s => { const g = s === "L" ? 1 : -1; return { ...L0, ...SIDES, spine: [-0.01, 0, 0.02 * g], chest: [0, -0.05 * g, 0.03 * g], neck: [-0.02, 0, 0], head: [-0.16, 0, 0.04 * g], [s]: grip(s, g * 0.14, 1.50), live(S, t, p) { const k = how(p, t, 0); S[s].h[1] -= 0.17 * k; S[s].h[2] -= 0.015 * k; S.chest[2] -= 0.07 * g * k; S.hips[1] -= 0.016 * k; S.chest[0] += 0.03 * k; S.head[0] += 0.07 * k; } }; };
    const O = {
        tug: one("R"), tugL: one("L"),
        // the thick one: she hangs on it. Heels up, knees bent, and it gives a hand's breadth
        tughard: { ...L0, stiff: true, hips: [0, 0.018, 0.020], spine: [-0.05, 0, 0], chest: [-0.05, 0, 0], head: [-0.24, 0, 0], fL: [0.085, 0, 0.060, 0.16, 0.35], fR: [-0.085, 0, 0.010, -0.18, 0.42], L: { ...grip("L", -0.10, 1.41), e: [1, -0.9, 0.1] }, R: { ...grip("R", -0.10, 1.54), e: [-1, -0.5, 0.1] }, live(S, t, p) { const k = how(p, t, 0, 2.6, 0.62), tr = 0.0035 * sin(t * 49) * k; S.hips[1] -= 0.215 * k; S.hips[2] -= 0.075 * k; S.turn[0] -= 0.10 * k; for (const s of "LR") { S[s].h[1] += -0.225 * k + tr; S["f" + s][4] *= 1 - 0.5 * k; } S.head[0] += 0.26 * k; S.head[2] += 0.05 * k + tr * 3; S.chest[0] += 0.10 * k; } },
        tugtwo: { ...L0, spine: [-0.01, 0, 0], chest: [-0.01, 0, 0], head: [-0.16, 0, 0], L: grip("L", 0.17, 1.50), R: grip("R", -0.17, 1.50), live(S, t, p) { const a = how(p, t, 0, 1.1), b = how(p, t, 1, 1.1); S.L.h[1] -= 0.17 * a; S.R.h[1] -= 0.17 * b; S.chest[2] += 0.06 * (b - a); S.head[2] += 0.05 * (a - b); S.head[1] += 0.16 * (a - b); S.hips[1] -= 0.010 * (a + b); } },
        // and then somebody pulls at the other end
        jerked: { ...L0, stiff: true, hips: [0, 0.035, 0.060], turn: [0.07, 0, 0], spine: [0.04, 0, 0], chest: [0.02, 0.10, -0.05], neck: [-0.05, 0, 0], head: [-0.16, -0.06, 0.05], fL: [0.075, 0, 0.040, 0.10, 0.55], fR: [-0.080, 0, 0, -0.16, 0.60], R: { ...grip("R", -0.15, 1.62), e: [-1, -0.4, 0.2] }, L: { h: [0.300, 1.150, 0.170], e: [0.8, -0.6, -0.6], f: [0.45, 0.55, 0.55], p: [0.1, -0.5, 0.85], g: 0 }, live(S, t) { const k = Math.exp(-t * 5) * sin(t * 34); S.R.h[1] += 0.030 * k; S.hips[1] += 0.010 * k; S.head[0] -= 0.05 * k; } },
        finger: { ...L0, ...SIDES, chest: [0.04, -0.06, 0], head: [0.05, -0.10, 0.03], R: { h: [-0.105, 1.090, 0.285], e: [-1, -0.9, -0.2], f: [0.18, 0.88, 0.42], p: [0.55, 0.20, -0.80], g: 0.78, ix: 0.06, th: 0.55 }, live(S, t) { S.R.h[1] += 0.004 * sin(t * 1.7); } },
        fingertug: { ...L0, ...SIDES, hips: [0, 0, 0.018], turn: [0.03, 0, 0], chest: [0.05, 0.05, 0], head: [-0.02, -0.06, 0.02], R: { h: [-0.095, 1.145, 0.375], e: [-1, -0.9, -0.2], f: [0.10, 0.62, 0.78], p: [0.55, 0.55, -0.60], g: 0.78, ix: 0.02, th: 0.55 }, live(S, t) { const k = Math.exp(-t * 6) * sin(t * 40); S.R.h[2] += 0.018 * k; S.R.h[1] += 0.008 * k; } },
        keyout: { ...L0, ...SIDES, spine: [0.05, 0.05, 0], chest: [0.05, 0.10, 0], head: [-0.04, -0.06, 0.05], R: { h: [-0.150, 1.170, 0.410], e: [-1, -0.9, -0.1], f: [0.12, 0.10, 0.98], p: [0.96, -0.10, -0.10], g: 0.72, ix: 0.50, th: 0.95 } },
        // on both her knees, sitting on her heels, bent over somebody's shoe
        kneel: { ...L0, stiff: true, hips: [0, -0.510, -0.175], turn: [0.54, 0, 0], spine: [0.26, 0, 0], chest: [0.24, 0, 0], neck: [-0.06, 0, 0], head: [-0.50, 0, 0.03], fL: [0.075, 0.030, -0.245, 0.04, 1.15], fR: [-0.075, 0.030, -0.255, -0.04, 1.15], ...at2(), live(S, t, p) { const Z = p.tying; if (!Z) { const a = 0.004 * sin(t * 1.9); S.L.h[1] += a; S.R.h[1] -= a; return; } for (const s of "LR") { const a = S[s]; _v.copy(Z[s]); p.obj.worldToLocal(_v); for (let i = 0; i < 3; i++) a.h[i] = _v.getComponent(i) - a.f[i] * TIP; } S.head[0] += 0.10 * Z.busy; S.chest[1] += 0.03 * Z.busy * sin(t * 5); } },
    };
    // (on her knees: her left hand takes the lock that hangs in the way back over her shoulder)
    O.brush = { ...O.kneel, live: null, R: { ...O.kneel.R, h: [-0.105, 0.300, 0.330] }, head: [-0.40, 0.10, -0.10], L: { in: "head", h: [0.235, 1.400, 0.150], e: [1, -0.5, 0.1], f: [-0.20, 0.80, -0.55], p: [-0.90, 0, -0.42], g: 0.25, ix: 0.15, th: 0.3 }, live(S, t) { const k = ease((t - 0.22) / 0.42); S.L.h[0] += 0.020 * k; S.L.h[1] -= 0.060 * k; S.L.h[2] -= 0.215 * k; S.head[2] -= 0.05 * k; } };
    return O;
}
export const acts4 = { brush: { pose: "brush", secs: 0.85, in: 0.28 }, jerked: { pose: "jerked", face: "surprised", secs: 0.9, in: 0.07 }, tugged: { pose: "fingertug", face: "surprised", secs: 0.55, in: 0.07 } };

// ───────────── the laces ─────────────
// In the shoe's own metres, from the place where they cross: x to his left (her right hand is on that side), y up, z toward her. A: the one on her left. Seven points each, after every move; H: where her fingers are.
const mir = P => P.map(q => [-q[0], q[1], q[2]]), LIE_A = [[-0.010, 0, 0], [-0.034, -0.012, -0.008], [-0.052, -0.048, -0.016], [-0.070, -0.061, -0.016], [-0.083, -0.062, -0.022], [-0.096, -0.062, -0.024], [-0.112, -0.062, -0.002]], LIE_B = [[0.010, 0, 0], [0.034, -0.010, -0.002], [0.052, -0.046, -0.002], [0.066, -0.061, 0.014], [0.064, -0.062, 0.032], [0.060, -0.062, 0.048], [0.078, -0.062, 0.074]];
const UP_A = [[-0.008, 0, 0], [-0.026, 0.018, 0.010], [-0.046, 0.034, 0.020], [-0.066, 0.050, 0.030], [-0.086, 0.066, 0.040], [-0.100, 0.052, 0.050], [-0.104, 0.030, 0.052]], TAUT_A = [[-0.004, 0.003, 0.002], [-0.026, 0.009, 0.010], [-0.050, 0.016, 0.018], [-0.074, 0.023, 0.026], [-0.098, 0.030, 0.034], [-0.112, 0.018, 0.040], [-0.116, -0.004, 0.042]];
const BOW_A = [[0, 0.003, 0.004], [-0.014, 0.014, 0], [-0.034, 0.012, 0.002], [-0.038, -0.002, 0.014], [-0.016, -0.005, 0.017], [-0.010, -0.006, 0.028], [-0.026, -0.024, 0.046]];
const LOOP_A = [[-0.004, 0.003, 0.002], [-0.032, 0.036, 0.004], [-0.040, 0.074, 0.010], [-0.016, 0.086, 0.016], [-0.008, 0.044, 0.018], [-0.018, 0.008, 0.032], [-0.040, -0.020, 0.048]];
const KEYS = [
    { A: LIE_A, B: LIE_B, L: [-0.085, 0.055, 0.055], R: [0.085, 0.055, 0.055] }, { A: UP_A, B: LIE_B, L: [-0.086, 0.066, 0.040], R: [0.080, 0.000, 0.040] }, { A: TAUT_A, B: mir(TAUT_A), L: [-0.098, 0.030, 0.034], R: [0.098, 0.030, 0.034] },
    { A: LOOP_A, B: mir(UP_A), L: [-0.020, 0.040, 0.012], R: [0.086, 0.066, 0.040] },
    { A: LOOP_A, B: [[0.004, 0.003, 0.002], [0.030, 0.022, 0.022], [0.004, 0.036, 0.038], [-0.044, 0.038, 0.018], [-0.028, 0.034, -0.012], [0.012, 0.032, -0.004], [0.040, 0.030, 0.014]], L: [-0.022, 0.060, 0.014], R: [0.024, 0.034, 0.004] },
    { A: BOW_A, B: mir(BOW_A), L: [-0.042, 0.010, 0.012], R: [0.042, 0.010, 0.012] },
];
const mat = new THREE.MeshStandardMaterial({ color: "#2b1a12", roughness: 0.9 }), N = 18, SD = 5;
function strand() {
    const g = new THREE.BufferGeometry(), p = new Float32Array(N * SD * 3), ix = []; for (let i = 0; i < N - 1; i++) for (let k = 0; k < SD; k++) { const a = i * SD + k, b = i * SD + (k + 1) % SD; ix.push(a, b, a + SD, b, b + SD, a + SD); }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.name = "Lace"; m.castShadow = true; m.frustumCulled = false; const C = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, () => new V()), false, "centripetal"), c = new V(), d = new V(), u = new V(), w = new V();
    m.lay = P => { P.forEach((q, i) => C.points[i].set(...q)); for (let i = 0; i < N; i++) { const t = i / (N - 1); C.getPoint(t, c); C.getTangent(t, d); u.set(0.3, 0.2, 1).cross(d).normalize(); w.crossVectors(d, u); const r = i > N - 3 ? 0.0044 : 0.0036; for (let k = 0; k < SD; k++) { const a = k / SD * 2 * PI, j = (i * SD + k) * 3, x = Math.cos(a) * r, y = sin(a) * r; p[j] = c.x + u.x * x + w.x * y; p[j + 1] = c.y + u.y * x + w.y * y; p[j + 2] = c.z + u.z * x + w.z * y; } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; return m;
}
class Tying {
    constructor(b, l) { this.b = b; this.l = l; this.at = 0; this.to = 0; this.secs = 0.55; this.busy = 0; this.L = new V(); this.R = new V(); const r = this.root = new THREE.Group(); r.name = "Laces"; r.position.set(0, -0.012, 0.070); b.B.footR.add(r); this.A = strand(); this.Bs = strand(); r.add(this.A, this.Bs); b.wear({ loose: false, tied: false, legup: true, legdown: false }); this.set(); }
    /** her place: on her knees, the shoe between her hands */
    place(d = 0.385) { const b = this.b, l = this.l, y = b.obj.rotation.y; b.obj.updateWorldMatrix(true, true); const k = this.root.getWorldPosition(new V()); b.obj.parent.worldToLocal(k); l.obj.position.set(k.x + sin(y) * d, b.obj.position.y, k.z + Math.cos(y) * d); l.obj.rotation.y = y + PI; l.pose("kneel", 0); l.tying = this; l.tuck("L"); return this; }
    /** she's down, and a lock falls forward: back over her shoulder with it, once. Right after place(); takes 1.1 s */
    brush() { const l = this.l; l.tuck("L", false); for (const q of l.locks) q.tk = 0; l.tying = null; l.act("brush"); return new Promise(r => { this.br = { t: 0, r }; }); }
    step(n, secs = 0.55) { this.l.tying = this; this.to = clamp(n, 0, 5); this.secs = secs; if (this.done) { this.done(); this.done = null; } return new Promise(r => { this.done = r; }); }
    set() {
        const a = clamp(this.at, 0, 5), i = Math.min(4, Math.floor(a)), f = ease(a - i), P = KEYS[i], Q = KEYS[i + 1], mix = (p, q, up = 0) => p.map((x, j) => x + (q[j] - x) * f + (j === 1 ? up * sin(PI * f) : 0)), g = P.A.map((p, j) => mix(p, Q.A[j])), h = P.B.map((p, j) => mix(p, Q.B[j], i === 3 && j > 1 ? 0.05 : 0));
        this.A.lay(g); this.Bs.lay(h); this.root.updateWorldMatrix(true, false); this.L.set(...mix(P.L, Q.L)); this.R.set(...mix(P.R, Q.R, i === 3 ? 0.05 : 0)); this.root.localToWorld(this.L); this.root.localToWorld(this.R); const tied = a >= 5; if (tied !== !!this.tied) { this.tied = tied; this.b.wear({ tied }); } this.A.visible = this.Bs.visible = !tied;
    }
    update(dt) { const B = this.br; if (B) { B.t += dt; if (B.t > 0.42) this.l.tuck("L"); if (B.t > 1.1) { this.br = null; this.l.tying = this; B.r(); } } const d = this.to - this.at; if (this.done || d) { const v = dt / this.secs; this.at = Math.abs(d) <= v ? this.to : this.at + Math.sign(d) * v; if (this.at === this.to && this.done) { const r = this.done; this.done = null; r(); } } this.busy += ((d ? 1 : 0) - this.busy) * Math.min(1, dt * 6); this.set(); }
    free() { this.b.wear({ legup: false, legdown: true }); this.l.tying = null; this.l.tuck("L", false); this.root.removeFromParent(); if (!this.tied) this.b.wear({ loose: true }); for (const m of [this.A, this.Bs]) m.geometry.dispose(); }
}
export const laces = (b, l) => new Tying(b, l);
