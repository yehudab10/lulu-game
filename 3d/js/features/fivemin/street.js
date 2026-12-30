// features/fivemin/street.js — THE STREET: who else is standing out there at night in the rain (people.js hands them out). Half the triangles of the others: one sees them from ten to thirty metres,
// so what counts is the outline and the walk. How they're made: 3d/blender/fivemin/plain.py and fraidy.py, leibish.py, bathrobe.py, neighbors.py.
// Everybody here: update(dt, { walk, talk, look: 1 the head back, up at the light · 0 straight on · -1 down, turn: the head to a side }) · .soaked(on): wet through (as they come: yes)
import * as THREE from "three";
import { models } from "../../models.js";
import { Haired } from "./hair.js";
import { inWater } from "./wading.js";
const V = THREE.Vector3, sin = Math.sin, cos = Math.cos, lerp = (a, b, k) => a + (b - a) * k;

class Neighbor extends Haired {
    constructor(g, def, how) { super(g, def, how); this.soaked(true); }
    update(dt, o = {}) { const k = 1 - Math.exp(-dt * 6), L = o.look === undefined ? this.up_ || 0 : o.look, T = o.turn || 0; if (this.lk === undefined || dt === 0) { this.lk = L; this.tw = T; } this.lk = lerp(this.lk, L, k); this.tw = lerp(this.tw, T, k); super.update(dt, o); }
    /** (acting.js asks: anything else that bends?) Looking up is the whole back, not only the chin. */
    bend(S) { const u = Math.max(0, this.lk), d = Math.max(0, -this.lk), b = this.def.back || 1; S.spine[0] -= 0.07 * u * b; S.chest[0] -= 0.12 * u * b; S.neck[0] -= 0.14 * u; S.head[0] -= 0.30 * u; S.chest[0] += 0.10 * d; S.head[0] += 0.34 * d; this.gaze = 0.22 * u - 0.20 * d; S.chest[1] += this.tw * 0.3; S.neck[1] += this.tw * 0.2; S.head[1] += this.tw * 0.5; }
}

// ───────────── TANTE FRAIDY ─────────────
// She ran out as she was. One hand keeps the tablecloth shut under her chin; short quick steps, the points of it swing a moment later.
const FF = { fL: [0.062, 0, 0.012, 0.20, 0], fR: [-0.062, 0, -0.006, -0.20, 0] }, F0 = { ...FF, spine: [0.07, 0, 0], chest: [0.09, 0, 0], neck: [0.03, 0, 0], head: [-0.13, 0, 0] }, SHUT = { in: "head", h: [-0.055, 1.085, 0.232], e: [-0.45, -1, -0.1], f: [0.55, 0.80, -0.22], p: [0.35, 0.05, -0.93], g: 0.80, th: 0.7 }, HUG = { h: [0.020, 0.890, 0.215], e: [0.35, -1, -0.2], f: [-0.95, 0.10, 0.10], p: [-0.1, 0, -1], g: 0.35 };
const FRAIDY = {
    // (dots on her housecoat, lobe: 0. The little flowers, which look like stars from a few metres off, are Bubbe's and Ettie's and nobody else's)
    name: "Fraidy", still: "stand", seat: "sit", mood: "scared", eager: 1.35, style: { a: "#b8322d", b: "#f4efe3", c: "#b8322d", petal: "#f3d6e6", petal2: "#f3d6e6", lobe: 0 }, step: { stride: 0.32, lift: 0.022, bob: 0.007, sway: 0.022, roll: 0.075, wide: 0.050, out: 0.18, long: 0.45 },
    poses: {
        stand: { ...F0, R: SHUT, L: HUG }, walk: { ...F0, spine: [0.13, 0, 0], R: SHUT, L: HUG },
        // "Nothing! The weather."
        away: { ...F0, R: SHUT, L: { h: [0.265, 1.010, 0.235], e: [0.9, -1, -0.2], f: [0.25, 0.75, 0.6], p: [-0.2, -0.45, 0.85], g: 0.08 }, live(S, t) { const a = sin(t * 7.5) * Math.exp(-t * 0.5); S.L.h[0] += 0.05 * a; S.L.f = [0.25 + 0.6 * a, 0.75 - 0.3 * Math.abs(a), 0.6]; S.head[1] += 0.10 * a; } },
        // what one isn't supposed to say: a hand beside the mouth
        low: { ...F0, spine: [0.13, 0, 0], head: [-0.02, 0.10, 0.06], R: SHUT, L: { in: "head", h: [0.150, 1.170, 0.245], e: [1, -0.8, 0], f: [-0.10, 0.98, 0.15], p: [-0.85, 0, 0.35], g: 0.05 } },
        // through the water: the tablecloth stays shut, whatever happens
        ...inWater("fraidy", { ...F0, spine: [0.05, 0, 0], chest: [0.06, 0, 0], head: [-0.10, 0, 0] }, { hs: 0.94, th: 0.95, e: [0.5, -1, -0.1], f: [0.80, -0.58, 0.14], p: [-0.58, -0.81, 0] }, SHUT, { busy: { in: "head", h: [0.055, 1.085, 0.232], e: [0.45, -1, -0.1], f: [-0.55, 0.80, -0.22], p: [-0.35, 0.05, -0.93], g: 0.80, th: 0.7 } }),
        sit: { ...F0, sit: true, hips: [0, -0.300, 0], fL: [0.060, 0, 0.300, 0.10, 0], fR: [-0.060, 0, 0.290, -0.10, 0], L: { h: [0.080, 0.545, 0.270], e: [1, -0.3, -0.5], f: [-0.7, -0.1, 0.6], p: [-0.1, -0.95, -0.2], g: 0.4 }, R: { h: [-0.080, 0.560, 0.275], e: [-1, -0.3, -0.5], f: [0.7, -0.1, 0.6], p: [0.1, -0.95, -0.2], g: 0.4 } },
    },
    acts: { away: { pose: "away", face: "polite", secs: 2.2, in: 0.25 }, low: { pose: "low", face: "knows", secs: 3 } },
};
/** wear({ cloth: false, scarf: true }): without the tablecloth, a kerchief over two curlers */
export const fraidy = () => { const p = new Neighbor(models.fiveFraidy, FRAIDY, { k: 60, d: 5.5, fall: 0.80, soft: 0.55, up: true }), wear = p.wear.bind(p); p.wear = o => wear("cloth" in o && !("scarf" in o) ? { ...o, scarf: !o.cloth } : o); return p; };

// ───────────── LEIBISH, 84 ─────────────
// Bent forward from the hips, his knees never quite straight, one hand on his back, as he's walked all his life. In front of him the leash. When he leaves he gets faster and faster, and doesn't run.
const LF = { fL: [0.040, 0, 0.030, 0.30, 0], fR: [-0.040, 0, -0.020, -0.30, 0] }, L0 = { ...LF, hips: [0, -0.022, -0.030], turn: [0.10, 0, 0], spine: [0.16, 0, 0], chest: [0.20, 0, 0], neck: [0.12, 0, 0], head: [-0.46, 0, 0] }, HOLD = { h: [0.205, 0.840, 0.300], e: [0.8, -0.7, -0.7], f: [-0.10, -0.15, 1], p: [-0.95, -0.2, 0], g: 0.85, th: 0.7 }, BEHIND = { h: [-0.030, 0.880, -0.215], e: [-1, 0.1, -0.6], f: [0.85, 0.15, 0.05], p: [0.05, 0.15, -1], g: 0.45 };
const LUP = { ...LF, hips: [0, -0.010, -0.012], turn: [0.03, 0, 0], spine: [0.05, 0, 0], chest: [0.07, 0, 0], neck: [0.02, 0, 0], head: [-0.17, 0, 0] }, ONHEAD = { bag: [0, 1.668, 0.010, 0, 0, 0], bagOn: "head" }, STEADY = { in: "head", h: [-0.196, 1.640, 0.060], e: [-1, -0.3, 0.4], f: [0.10, 0.96, 0.10], p: [0.97, -0.08, 0], g: 0.10, th: 0.2 };
const LEIBISH = {
    name: "Leibish", still: "stand", seat: "sit", mood: "polite", eager: 1.1, back: 1.5, style: { a: "#6f8a5e", b: "#f4dfae", c: "#c65f42" }, step: { stride: 0.50, lift: 0.030, bob: 0.010, sway: 0.012, roll: 0.040, wide: 0.044, out: 0.30, long: 0.42, norun: true },
    moods: { beam: { laugh: 0.55, smile: 0.6, glad: 1, browL: 0.7, browR: 0.7, head: [-0.05, 0, 0.08] } },
    poses: {
        stand: { ...L0, L: HOLD, R: BEHIND }, walk: { ...L0, spine: [0.20, 0, 0], L: { ...HOLD, h: [0.195, 0.830, 0.330] }, R: BEHIND },
        // "You look well, Lulu!"
        well: { ...L0, spine: [0.08, 0, 0], chest: [0.12, 0, 0], head: [-0.36, 0, 0.08], L: { h: [0.330, 0.930, 0.260], e: [0.7, -1, -0.4], f: [0.30, 0.20, 0.9], p: [-0.7, 0.6, 0], g: 0.75, th: 0.6 }, R: { h: [-0.330, 0.960, 0.270], e: [-0.7, -1, -0.4], f: [-0.40, 0.40, 0.8], p: [0.45, 0.85, 0], g: 0.08 }, live(S, t) { const a = Math.max(0, sin(t * 5)) * 0.03; S.L.h[1] += a; S.R.h[1] += a; } },
        // a finger to the cap, and he's gone
        hat: { ...L0, L: HOLD, R: { in: "head", h: [-0.205, 1.470, 0.150], e: [-1, -0.5, 0.1], f: [0.50, 0.70, 0.35], p: [0.75, -0.55, 0.1], g: 0.35 } },
        // down the drainpipe, hand under hand (turn him to the wall)
        climb: { stiff: true, hips: [0, 0.02, -0.10], turn: [0.06, 0, 0], spine: [0.10, 0, 0], chest: [0.05, 0, 0], head: [-0.20, 0.35, 0], fL: [-0.020, 0.10, 0.16, 0.5, 0.4], fR: [0.020, 0, 0.14, -0.5, 0.4], L: { h: [0.020, 1.380, 0.300], e: [1, -0.6, 0], f: [-0.3, 0.75, 0.5], p: [-0.5, 0, 0.85], g: 0.9, th: 0.8 }, R: { h: [-0.020, 1.150, 0.300], e: [-1, -0.6, 0], f: [0.3, 0.75, 0.5], p: [0.5, 0, 0.85], g: 0.9, th: 0.8 }, live(S, t) { const a = cos(t * 5), b = Math.max(0, sin(t * 5)), c = Math.max(0, -sin(t * 5)); S.L.h[1] += 0.10 * a; S.R.h[1] -= 0.10 * a; S.L.h[2] -= 0.05 * b; S.R.h[2] -= 0.05 * c; S.fL[1] += 0.04 * (1 - a); S.fR[1] += 0.05 * (1 + a); S.turn[2] += 0.05 * a; } },
        // the cake on his head (wear({ box: true })), and since there's a box on it he walks as straight as he hasn't in years. boxhead: on dry land · wade, hold, down · box: in front of him, in both hands
        boxhead: { ...LUP, ...ONHEAD, L: { h: [0.225, 0.830, 0.060], e: [0.6, 0, -1], g: 0.35, free: true }, R: STEADY },
        ...inWater("leibish", LUP, { hs: 1.02, th: 0.95, e: [1, -0.5, -0.8], f: [0.64, -0.76, 0.12], p: [-0.76, -0.64, 0] }, STEADY, { more: ONHEAD, busy: { in: "head", h: [0.196, 1.640, 0.060], e: [1, -0.3, 0.4], f: [-0.10, 0.96, 0.10], p: [-0.97, -0.08, 0], g: 0.10, th: 0.2 } }),
        box: { ...L0, spine: [0.08, 0, 0], chest: [0.10, 0, 0], head: [-0.24, 0, 0], bag: [0, 0.905, 0.305, 0, 0, 0], L: { h: [0.168, 0.925, 0.235], e: [1, -0.7, -0.5], f: [-0.30, -0.10, 0.95], p: [-0.55, 0.83, 0], g: 0.16, th: 0.4 }, R: { h: [-0.168, 0.925, 0.235], e: [-1, -0.7, -0.5], f: [0.30, -0.10, 0.95], p: [0.55, 0.83, 0], g: 0.16, th: 0.4 } },
        sit: { ...L0, sit: true, hips: [0, -0.320, 0], turn: [0, 0, 0], fL: [0.040, 0, 0.330, 0.16, 0], fR: [-0.040, 0, 0.320, -0.16, 0], L: { h: [0.090, 0.600, 0.300], e: [1, -0.3, -0.5], f: [-0.4, -0.2, 0.8], p: [-0.1, -0.95, -0.2], g: 0.6 }, R: { h: [-0.090, 0.600, 0.300], e: [-1, -0.3, -0.5], f: [0.4, -0.2, 0.8], p: [0.1, -0.95, -0.2], g: 0.35 } },
    },
    acts: { well: { pose: "well", face: "beam", secs: 2.6, in: 0.3 }, hat: { pose: "hat", face: "smile", secs: 1.4, in: 0.25 } },
};
const N = 8, SEG = 0.185, _u = new V(), _t = new V(), _x = new V(), _z = new V(), _h = new V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), RIM = new V(Math.sin(40 * Math.PI / 180), -Math.cos(40 * Math.PI / 180), 0);
class Leibish extends Neighbor {
    bend(S) { super.bend(S); if (this.on.box && !S.bag) { S.bag = ONHEAD.bag; S.bagOn = "head"; } if (this.on.box && S.bagOn) { const h = this.face_.head; S.head[0] -= h.x * 0.85; S.head[2] -= h.z * 0.85; } }          // (the box: on his head, unless he has it in his hands; and there he doesn't cock his head, whatever his face says)
    after(dt, o) {
        super.after(dt, o); if (!this.on.leash) return; const O = this.obj, W = this.W || this.world(); O.updateWorldMatrix(true, false); const at = _h.copy(RIM).multiplyScalar(0.068 * this.info.hs).applyQuaternion(W.handL.q).add(W.handL.p).applyMatrix4(O.matrixWorld), y0 = O.matrixWorld.elements[13] + 0.010, R = this.rope;
        if (!R || dt === 0 && !this.keep || R[0].p.distanceTo(at) > 1.2) { const e = _u.set(0.10, 0, 1.10).applyMatrix4(O.matrixWorld); this.rope = Array.from({ length: N }, (_, i) => { const k = i / (N - 1), p = at.clone().lerp(e, k); p.y = Math.max(y0, lerp(at.y, y0, Math.min(1, k * 1.8))); return { p, w: p.clone() }; }); this.keep = false; if (!R) for (let i = 0; i < 40; i++) this.swing(1 / 60, at, y0); }
        const steps = Math.min(5, Math.max(1, Math.round(dt * 60))); if (dt > 0) for (let i = 0; i < steps; i++) this.swing(dt / steps, at, y0); this.rope[0].p.copy(at); this.lay(O);
    }
    swing(h, at, y0) {
        const R = this.rope; for (let i = 1; i < N; i++) { const q = R[i], v = _u.copy(q.p).sub(q.w), low = q.p.y < y0 + 0.004; q.w.copy(q.p); v.multiplyScalar(0.985); if (low) { v.x *= 0.55; v.z *= 0.55; } q.p.add(v); q.p.y -= 9.8 * h * h; } R[0].p.copy(at);
        for (let k = 0; k < 8; k++) for (let i = 1; i < N; i++) { const a = R[i - 1].p, b = R[i].p, d = _u.copy(b).sub(a), L = d.length() || 1e-5, e = (L - SEG) / L; if (L < SEG && k > 5) continue; if (i > 1) { a.addScaledVector(d, e * 0.5); b.addScaledVector(d, -e * 0.5); } else b.addScaledVector(d, -e); if (b.y < y0) b.y = y0; }
    }
    lay(O) { const R = this.rope, inv = _m.copy(O.matrixWorld).invert(), L = this.lp || (this.lp = R.map(() => new V())); R.forEach((q, i) => L[i].copy(q.p).applyMatrix4(inv)); for (let i = 0; i < N; i++) { _t.copy(L[Math.min(N - 1, i + 1)]).sub(L[Math.max(0, i - 1)]).normalize(); _x.set(0, 1, 0.35); _x.addScaledVector(_t, -_x.dot(_t)).normalize(); _z.crossVectors(_x, _t); const b = this.B["le" + i]; b.position.copy(L[i]); b.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _t, _z)); } }
}
/** wear({ leash: false }): when he's done with it · moods: also "beam" */
export const leibish = () => new Leibish(models.fiveLeibish, LEIBISH);

// ───────────── THE MAN IN THE BATHROBE ─────────────
// The stomach first. He holds the robe shut over it and drags his house shoes.
const M0 = { spine: [-0.05, 0, 0], chest: [0.04, 0, 0], neck: [0.05, 0, 0], head: [-0.04, 0, 0], fL: [0.050, 0, 0.030, 0.38, 0], fR: [-0.050, 0, -0.010, -0.38, 0] }, OVER = { h: [0.045, 1.215, 0.285], e: [1, -0.8, -0.1], f: [-0.75, 0.50, 0.12], p: [-0.2, 0, -1], g: 0.75, th: 0.6 }, SIDE = { h: [-0.385, 0.900, 0.060], e: [-0.6, 0, -1], g: 0.35, free: true };
const MAN = {
    name: "Bathrobe", still: "stand", seat: "sit", mood: "doubt", eager: 0.8, step: { stride: 0.62, lift: 0.014, bob: 0.014, sway: 0.034, roll: 0.065, wide: 0.080, out: 0.34, long: 0.2 },
    poses: {
        stand: { ...M0, L: OVER, R: SIDE }, walk: { ...M0, L: OVER, R: SIDE },
        // "I thought I heard a cat."
        listen: { ...M0, head: [0.02, 0.22, 0.16], L: OVER, R: { in: "head", h: [-0.262, 1.620, 0.050], e: [-1, -0.8, 0], f: [0.05, 0.95, 0.15], p: [0.55, 0, 0.85], g: 0.22, th: 0.1 } },
        // a hand against the rain
        shade: { ...M0, L: OVER, R: { in: "head", h: [-0.215, 1.745, 0.225], e: [-1, -0.6, 0.1], f: [0.90, 0.15, 0.30], p: [0.05, -0.95, -0.1], g: 0.06 } },
        // under the parked cars: pss, pss, pss
        cat: { ...M0, hips: [0, -0.05, -0.12], spine: [0.42, 0, 0], chest: [0.32, 0, 0], head: [-0.30, 0, 0], L: { h: [0.185, 0.800, 0.330], e: [1, -0.3, -0.4], f: [-0.2, -0.7, 0.6], p: [0, -0.3, -0.9], g: 0.25 }, R: { h: [-0.190, 0.800, 0.560], e: [-1, -0.2, -0.3], f: [0.15, -0.35, 0.9], p: [0.3, 0.9, 0.2], g: 0.5 }, live(S, t) { S.R.g = 0.5 + 0.25 * sin(t * 11); S.R.th = 0.5 + 0.4 * sin(t * 11); } },
        // through the water. The robe stays shut over the stomach: that's the right hand's now
        ...inWater("bathrobe", { ...M0, spine: [-0.03, 0, 0], chest: [0.05, 0, 0], head: [-0.05, 0, 0] }, { hs: 1.14, th: 0.95, e: [1, -0.2, -0.8], f: [0.58, -0.80, 0.12], p: [-0.80, -0.58, 0] }, { h: [-0.075, 1.180, 0.300], e: [-1, -0.8, -0.1], f: [0.80, 0.45, 0.10], p: [0.2, 0, -1], g: 0.78, th: 0.6 }, { busy: OVER }),
        sit: { ...M0, sit: true, hips: [0, -0.390, 0], fL: [0.060, 0, 0.360, 0.24, 0], fR: [-0.060, 0, 0.350, -0.24, 0], L: { h: [0.110, 0.780, 0.330], e: [1, -0.4, -0.4], f: [-0.8, -0.1, 0.4], p: [-0.2, -0.3, -0.9], g: 0.35 }, R: { h: [-0.110, 0.790, 0.340], e: [-1, -0.4, -0.4], f: [0.8, -0.1, 0.4], p: [0.2, -0.3, -0.9], g: 0.35 } },
    },
    acts: { listen: { pose: "listen", face: "doubt", secs: 2.4 }, shade: { pose: "shade", secs: 3 }, cat: { pose: "cat", face: "surprised", secs: 3, in: 0.6 } },
};
export const bathrobe = () => new Neighbor(models.fiveBathrobe, MAN);

// ───────────── AND THE OTHERS ─────────────
const O0 = { spine: [0.04, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.07, 0, 0] }, feet = (w, a) => ({ fL: [0.050 * w, 0, 0.020, a, 0], fR: [-0.050 * w, 0, -0.010, -a, 0] }), HANG = { L: { h: [0.285, 0.830, 0.050], e: [0.6, 0, -1], g: 0.3, free: true }, R: { h: [-0.285, 0.830, 0.050], e: [-0.6, 0, -1], g: 0.3, free: true } };
const ARMS = {
    hug: { L: { h: [-0.045, 1.030, 0.235], e: [1, -0.6, -0.1], f: [-0.95, 0.20, 0], p: [-0.1, 0, -1], g: 0.35 }, R: { h: [0.045, 0.985, 0.255], e: [-1, -0.6, -0.1], f: [0.95, 0.20, 0], p: [0.1, 0, -1], g: 0.35 } }, hang: HANG,
    brow: { L: { h: [0.060, 0.960, 0.260], e: [1, -0.5, -0.2], f: [-0.9, 0.05, 0.1], p: [-0.1, 0, -1], g: 0.4 }, R: { in: "head", h: [-0.205, 1.580, 0.215], e: [-1, -0.6, 0.1], f: [0.90, 0.15, 0.28], p: [0.05, -0.95, -0.1], g: 0.05 } },
    mouth: { L: HANG.L, R: { in: "head", h: [-0.085, 1.330, 0.250], e: [-1, -0.9, 0], f: [0.65, 0.72, 0], p: [0.25, 0.05, -0.95], g: 0.12 } }, collar: { L: HANG.L, R: { h: [-0.060, 1.190, 0.210], e: [-1, -0.8, 0], f: [0.75, 0.55, 0], p: [0.2, 0, -1], g: 0.8, th: 0.6 } },
    roof: { L: { in: "head", h: [0.250, 1.640, 0.070], e: [1, -0.4, 0.2], f: [-0.05, 0.75, 0.55], p: [-0.8, 0.1, 0.2], g: 0.55, th: 0.4 }, R: { in: "head", h: [-0.250, 1.640, 0.070], e: [-1, -0.4, 0.2], f: [0.05, 0.75, 0.55], p: [0.8, 0.1, 0.2], g: 0.55, th: 0.4 } },
};
/** size: [wide, tall, deep]; on: what they wear (the rest is off); stands: two ways to stand, by turns */
const STREET = [
    { on: ["robe", "gown", "scarf"], size: [1.06, 0.94, 1.06], stands: ["hug", "mouth"], style: { a: "#8fa3c4", b: "#eadcf4", c: "#9a6cc0", print: 2, d: "#b98aa6", hair: "#8d857c" }, step: [0.36, 0.05, 0.2] },
    { on: ["robe", "pajama", "bald", "beard"], size: [0.95, 1.07, 0.96], stands: ["collar", "hang"], style: { a: "#44566e", b: "#f2d791", c: "#c4742f", d: "#3f332a", hair: "#a9a49b", skin: "#fff0ea" }, step: [0.62, 0.03, 0.3] },
    { on: ["coat", "gown", "curls", "specs"], size: [1.12, 0.98, 1.10], stands: ["brow", "hug"], style: { a: "#7a5a46", b: "#f8d9d6", c: "#cf5a74", print: 2, d: "#8d5a78", hair: "#a8602f" }, step: [0.42, 0.07, 0.25] },
    { on: ["shirt", "pajama", "bald", "specs", "paper"], size: [0.98, 1.0, 0.96], stands: ["roof", "roof"], style: { a: "#c8c0ae", b: "#f6dfae", c: "#d58a4a", print: 1, d: "#6b5140", hair: "#54443a", skin: "#f6dfd2" }, step: [0.54, 0.03, 0.24] },
    { on: ["coat", "gown", "shower"], size: [0.92, 1.03, 0.93], stands: ["mouth", "brow"], style: { a: "#5f7d5a", b: "#d9ecc4", c: "#5c9a58", d: "#8ed0d6", hair: "#6b5a48", skin: "#fbe6d8" }, step: [0.40, 0.03, 0.12] },
    { on: ["coat", "pajama", "short", "beard"], size: [1.05, 1.03, 1.08], stands: ["hang", "collar"], style: { a: "#3b3a45", b: "#5fa39c", c: "#f3e2b4", d: "#4a3a2c", hair: "#7a4a2a" }, step: [0.60, 0.05, 0.28] },
];
const defs = STREET.map((q, i) => { const st = { ...O0, ...feet(1 + (i % 3) * 0.25, q.step[2]) }; return { name: "Neighbor" + i, still: "stand", seat: "sit", mood: ["scared", "shut", "awe", "doubt", "scared", "awe"][i], style: q.style, step: { stride: q.step[0], lift: 0.018 + (i % 3) * 0.008, bob: 0.010, sway: 0.016 + (i % 2) * 0.014, roll: q.step[1], wide: 0.052 + (i % 3) * 0.010, out: q.step[2], long: 0.3 }, poses: { stand: { ...st, ...ARMS[q.stands[0]] }, other: { ...st, ...ARMS[q.stands[1]] }, walk: { ...st, ...(q.stands[0] === "hang" || q.stands[0] === "brow" || q.stands[0] === "mouth" ? HANG : ARMS[q.stands[0]]) }, sit: { ...st, sit: true, hips: [0, -0.345, 0], fL: [0.040, 0, 0.330, 0.1, 0], fR: [-0.040, 0, 0.325, -0.1, 0], L: { h: [0.100, 0.640, 0.300], e: [1, -0.3, -0.5], f: [-0.5, -0.1, 0.7], p: [-0.1, -0.95, -0.2], g: 0.35 }, R: { h: [-0.100, 0.640, 0.300], e: [-1, -0.3, -0.5], f: [0.5, -0.1, 0.7], p: [0.1, -0.95, -0.2], g: 0.35 } } }, acts: { other: { pose: "other", secs: 4, in: 0.6 } } }; });
const OFF = Object.fromEntries(["robe", "coat", "gown", "shirt", "pajama", "scarf", "shower", "curls", "bald", "short", "beard", "specs", "paper"].map(k => [k, false]));
/** i: 0 … 5, six who don't look like each other */
export const neighbor = (i = 0) => { i %= STREET.length; const q = STREET[i], p = new Neighbor(models.fiveNeighbors, defs[i]); p.wear({ ...OFF, ...Object.fromEntries(q.on.map(k => [k, true])) }); p.obj.scale.set(...q.size); return p; };
export const NEIGHBORS = STREET.length;
