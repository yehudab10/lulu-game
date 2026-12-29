// features/fivemin/sixtytwo.js — 1962: THE PEOPLE IN THE PUDDLE (story.md 2.3), young. Whoever has met them old should know them without a name: the same face, the same color, the same thing they do with their
// hands. How they're made: 3d/blender/fivemin/youth.py, mirel62.py, ettie62.py, fraidy62.py, leibish62.py, hatter.py, passers.py.
//   girls() · skater() · hurry() · hatter() · passer(0 … 7): .obj, .update(dt, { walk: metres a second, hello: where the car is (a point of the world, an Object3D) or null })
// With `hello` they look at the car, are glad, and wave with the hand on that side, walking on. One by one: mirel62(), ettie62(). skates(): Fraidy's pair without Fraidy, for the nail by her door.
import * as THREE from "three";
import { models } from "../../models.js";
import { Haired } from "./hair.js";
const V = THREE.Vector3, sin = Math.sin, cos = Math.cos, PI = Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k, 0, 1), k * k * (3 - 2 * k)), _v = new V();
/** the same with the other hand */
const mirror = p => { const v = a => a && [-a[0], a[1], a[2]], r = a => a && [a[0], -a[1], -a[2]], f = a => a && [-a[0], a[1], a[2], -a[3], a[4]], h = a => a && Object.assign({}, a, { h: v(a.h), e: v(a.e) }, a.f && { f: v(a.f) }, a.p && { p: v(a.p) }), q = Object.assign({}, p, { L: h(p.R), R: h(p.L), fL: f(p.fR), fR: f(p.fL) }); for (const k of ["turn", "spine", "chest", "neck", "head"]) if (p[k]) q[k] = r(p[k]); if (p.live) q.live = (S, t, m) => { const M = { ...S, L: h(S.R), R: h(S.L), fL: f(S.fR), fR: f(S.fL) }; for (const k of ["turn", "spine", "chest", "neck", "head", "hips"]) M[k] = k === "hips" ? v(S[k]) : r(S[k]); p.live(M, t, m); Object.assign(S, { L: h(M.R), R: h(M.L), fL: f(M.fR), fR: f(M.fL) }); for (const k of ["turn", "spine", "chest", "neck", "head", "hips"]) S[k] = k === "hips" ? v(M[k]) : r(M[k]); }; return q; };

class Young extends Haired {
    /** def.only: "R" / "L": the hand that's free to wave; without it, the one on the car's side */
    update(dt, o = {}) {
        const D = this.def; if (D.poses.wave && "hello" in o) {
            let at = o.hello; if (at) { const v = at.isObject3D ? at.getWorldPosition(_v) : _v.copy(at); this.obj.updateWorldMatrix(true, false); this.obj.worldToLocal(v); const a = Math.abs(Math.atan2(v.x, v.z)); if (a > 2.1) at = null; else if (!this.hi) this.side = D.only || (v.x > 0 ? "L" : "R"); }          // (past: nobody turns her head right round)
            if (!!at !== !!this.hi) this.feel(at ? D.glad || "laugh" : D.mood); this.look(at || null); this.hi = !!at; const w = this.side === "L" && D.poses.waveL ? "waveL" : "wave", now = this.cur.name, mine = now === "wave" || now === "waveL"; if (!this.act_) { if (at) { if (now !== w) this.pose(w, 0.35); } else if (mine) this.pose((o.walk || 0) > 0.15 && D.poses.walk ? "walk" : D.still, 0.5); }
            o = { ...o, wave: this.hi && w === "wave" };
        }
        super.update(dt, o);
    }
}
const drops = m => { for (const l of m.locks) if (l.b1.name.startsWith("er")) Object.assign(l, { k: 190, d: 5, fall: 0.95, soft: 1.3, up: true }); return m; };

// ───────────── THE TWO GIRLS ─────────────
// Mirel walks as if somebody were about to take her picture, chin up. Ettie is round and quick, and leans on her. Her right arm, Mirel's left: linked. Between them 0.37 m.
const APART = 0.37, M0 = { spine: [0.00, 0, 0], chest: [0.02, 0, 0], neck: [0.02, 0, 0], head: [-0.13, 0, 0], fL: [0.030, 0, 0.060, 0.45, 0], fR: [-0.045, 0, -0.025, -0.40, 0] }, M_LINK = { h: [0.215, 0.952, 0.172], e: [0.35, -0.7, -0.8], f: [0.22, 0.05, 0.97], p: [0.05, -1, 0.05], g: 0.42, th: 0.4 }, M_FREE = { h: [-0.235, 0.735, 0.045], e: [-0.5, 0, -1], g: 0.28, free: true };
const MIREL = {
    name: "Mirel62", still: "stand", seat: "stand", mood: "smile", glad: "glad", only: "R", eager: 1.1, step: { stride: 0.62, lift: 0.035, bob: 0.012, sway: 0.016, roll: 0.035, wide: 0.026, out: 0.14, long: 0.3 },
    moods: { glad: { laugh: 0.75, smile: 0.3, glad: 0.55, browL: 0.5, browR: 0.5, head: [-0.08, 0, 0.04] } },
    poses: {
        stand: { ...M0, L: M_LINK, R: M_FREE }, walk: { ...M0, L: M_LINK, R: M_FREE },
        // (out to the side, not up: nothing in front of the earrings)
        wave: { ...M0, L: M_LINK, R: { h: [-0.375, 1.130, 0.165], e: [-0.7, -1, -0.2], f: [-0.30, 0.95, 0.08], p: [0, 0, 1], g: 0.05 }, live(S, t) { const a = sin(t * 7.5); S.R.h[0] += 0.035 * a; S.R.f[0] = -0.32 + 0.34 * a; } },
        // her hand to her hair, as she'll still do it at eighty-three
        hair: { ...M0, L: M_LINK, turn: [0, 0.10, 0.02], R: { in: "head", h: [-0.232, 1.390, 0.075], e: [-1, -0.55, 0.1], f: [0.25, 0.9, -0.1], p: [0.85, 0, -0.35], g: 0.22 }, head: [-0.12, 0.10, -0.10], live(S, t) { S.R.h[1] += 0.013 * Math.abs(sin(t * 3.4)); } },
    },
    acts: { see: { pose: "hair", face: "glad", secs: 1.8, in: 0.35 }, laugh: { pose: "walk", face: "glad", secs: 2 } },
};
const E0 = { spine: [0.02, 0, -0.03], chest: [0.02, 0, -0.03], neck: [0.02, 0, 0], head: [-0.06, 0, -0.04], fL: [0.070, 0, 0.02, 0.24, 0], fR: [-0.070, 0, -0.005, -0.24, 0] }, E_LINK = { h: [-0.105, 0.880, 0.205], e: [-0.9, -0.5, -0.9], f: [0.42, 0.10, 0.90], p: [0.20, -0.95, 0.1], g: 0.45 }, E_FREE = { h: [0.262, 0.715, 0.05], e: [0.6, 0.05, -1], g: 0.35, free: true };
const ETTIE = {
    name: "Ettie62", still: "stand", seat: "stand", mood: "smile", glad: "glad", only: "L", eager: 1.25, step: { stride: 0.62, lift: 0.035, bob: 0.012, sway: 0.022, roll: 0.050, wide: 0.045, out: 0.18, long: 0.3 }, style: { petal: "#f3d6e6", petal2: "#f0b83c" },
    moods: { glad: { laugh: 0.85, glad: 0.8, browL: 0.6, browR: 0.6, head: [-0.05, 0, 0.09] } },
    poses: {
        stand: { ...E0, R: E_LINK, L: E_FREE }, walk: { ...E0, R: E_LINK, L: E_FREE },
        // quick, the whole arm, as at the kitchen window
        wave: { ...E0, R: E_LINK, L: { h: [0.345, 1.250, 0.140], e: [1, -0.5, 0.1], f: [0.15, 1, 0.1], p: [0, 0, 1], g: 0.05 }, live(S, t) { const a = sin(t * 9.5); S.L.h[0] += 0.060 * a; S.L.f[0] = 0.15 + 0.45 * a; S.chest[2] += 0.03 * a; } },
    },
    acts: { see: { pose: "wave", face: "glad", secs: 3.5, in: 0.3 } },
};
ETTIE.poses.waveL = ETTIE.poses.wave;
export const mirel62 = () => drops(new Young(models.fiveMirel62, MIREL, { k: 80, d: 5, fall: 0.75, soft: 0.9 }));
export const ettie62 = () => new Young(models.fiveEttie62, ETTIE);
/** Both, arm in arm, in one: .a Mirel (on their right), .b Ettie. They keep step. act("see"): Mirel turns to the car and laughs, a hand at her hair; Ettie waves. flip: Mirel on the left. */
export function girls({ flip = false } = {}) {
    const a = mirel62(), b = ettie62(), obj = new THREE.Group(); obj.name = "Girls62"; if (flip) for (const m of [a, b]) { m.def = { ...m.def, only: m.def.only === "R" ? "L" : "R", poses: Object.fromEntries(Object.entries(m.def.poses).map(([n, p]) => [n, mirror(p)])) }; if (m.def.only === "L") m.def.poses.waveL = m.def.poses.wave; m.cur = null; m.pose("stand", 0); } a.obj.position.x = (flip ? 1 : -1) * APART / 2; b.obj.position.x = -a.obj.position.x; obj.add(a.obj, b.obj); b.t = a.t + 0.4;
    return { obj, a, b, update(dt, o = {}) { a.update(dt, o); b.update(dt, o); b.ph = a.ph; return this; }, feel(n, k) { a.feel(n, k); b.feel(n, k); return this; }, look(p) { a.look(p); b.look(p); return this; }, pose(n, s) { a.pose(n, s); b.pose(n, s); return this; }, act(n, s) { a.act(n, s); b.act(n, s); return this; }, wear() { return this; } };
}

// ───────────── FRAIDY, THIRTEEN, ON SKATES ─────────────
// She pushes off left, right, left, and then lets it run. Her other hand goes to the knot under her chin, as it still will when she runs out in the rain.
const roll = (S, t, p) => {
    const k = ease((p.spd2 || 0) / 1.2), n = Math.floor(p.sk || 0), q = (p.sk || 0) - n, free = n % 5 > 3, s = n % 2 ? "R" : "L", o = s === "L" ? "R" : "L", g = s === "L" ? 1 : -1, out = q < 0.55 ? ease(q / 0.55) : 1 - ease((q - 0.55) / 0.45), up = q < 0.55 ? 0 : sin(PI * (q - 0.55) / 0.45), a = free ? 0 : k;
    S["f" + s] = [g * (0.055 + 0.150 * out * a), 0.045 * up * a, 0.030 - 0.190 * out * a, g * (0.08 + 0.55 * out * a), 0.30 * up * a]; S["f" + o] = [-g * (0.055 - 0.030 * out * a), 0, 0.030 + 0.050 * out * a, -g * 0.06, 0]; const b = out * a;
    S.hips = [-g * 0.045 * b, -0.030 - 0.045 * b - 0.012 * k, 0.01 * k]; S.turn = [0.05 * k, g * 0.10 * b, g * 0.05 * b]; S.spine[0] += 0.12 * k; S.chest[0] += 0.05 * k; S.chest[1] -= g * 0.16 * b; S.head[0] -= 0.14 * k; S.head[1] += g * 0.08 * b; for (const h of "LR") if (S[h].out) { const e = h === "L" ? 1 : -1; S[h].h[2] += 0.12 * g * e * b; S[h].h[1] += 0.03 * b; }
};
const F_OUT = s => { const g = s === "L" ? 1 : -1; return { h: [g * 0.325, 0.835, 0.060], e: [g * 0.4, 0.1, -1], f: [g * 0.75, -0.40, 0.35], p: [0, -1, 0], g: 0.12, out: true }; }, F0 = { stiff: true, spine: [0.02, 0, 0], chest: [0.02, 0, 0], neck: [0.02, 0, 0], head: [-0.06, 0, 0] }, F_CHIN = { in: "head", h: [-0.050, 1.035, 0.195], e: [-0.6, -1, -0.1], f: [0.55, 0.75, -0.30], p: [0.35, 0.05, -0.93], g: 0.65, th: 0.6 };
const FRAIDY = {
    name: "Fraidy62", still: "stand", seat: "stand", mood: "smile", glad: "glad", eager: 1.35, style: { a: "#b8322d", b: "#f4efe3", petal: "#f3d6e6", petal2: "#f0c04a" }, moods: { glad: { laugh: 0.95, glad: 0.7, browL: 0.8, browR: 0.8, head: [-0.06, 0, 0.06] } },
    poses: {
        stand: { ...F0, L: { h: [0.225, 0.740, 0.05], e: [0.6, 0, -1], g: 0.3 }, R: F_CHIN, fL: [0.055, 0, 0.040, 0.15, 0], fR: [-0.060, 0, -0.030, -0.85, 0] },
        skate: { ...F0, L: F_OUT("L"), R: F_OUT("R"), live: roll },
        wave: { ...F0, L: F_OUT("L"), R: { h: [-0.285, 1.225, 0.090], e: [-1, -0.4, 0.1], f: [-0.10, 1, 0.05], p: [0, 0, 1], g: 0.02 }, live(S, t, p) { roll(S, t, p); const a = sin(t * 11); S.R.h[0] += 0.060 * a; S.R.f[0] = -0.1 + 0.5 * a; S.chest[2] += 0.04 * a; } },
        // one hand beside her mouth: "Hey!"
        call: { ...F0, L: F_OUT("L"), R: { in: "head", h: [-0.155, 1.120, 0.205], e: [-1, -0.8, 0], f: [0.10, 0.98, 0.15], p: [0.85, 0, 0.35], g: 0.05 }, live: roll },
    },
    acts: { call: { pose: "call", face: "glad", secs: 1.6, in: 0.25 } },
};
FRAIDY.poses.waveL = mirror(FRAIDY.poses.wave);
class Skater extends Young {
    /** on wheels nobody steps over into the next pose: rolling goes on rolling, and into standing the feet glide */
    stands(s, f, P) {
        const o = this.feet || (this.feet = { L: [], R: [] }), a = this.feet0 && this.feet0[s], r = !!P.live; let q = [f[0], f[1], f[2], f[3] || 0, f[4] || 0]; if (this.u >= 1) this.rolls = r;
        if (this.u < 1 && !(r && this.rolls) && a && a.length) { const k = ease(this.u); q = q.map((x, i) => a[i] + (x - a[i]) * k); }
        return (o[s] = q);
    }
    update(dt, o = {}) {
        const w = o.skate !== undefined ? o.skate : o.walk || 0; this.spd2 = (this.spd2 || 0) + (w - (this.spd2 || 0)) * (dt ? 1 - Math.exp(-dt * 4) : 1); this.sk = ((this.sk || 0) + dt * (0.75 + 0.18 * Math.min(4, w))) % 100;
        if (!this.act_ && !this.hi) { const n = this.cur.name, to = w > 0.2 ? "skate" : "stand"; if ((n === "skate" || n === "stand") && n !== to) this.pose(to, 0.5); } super.update(dt, { ...o, walk: 0 });          // (no steps: her feet are roll()'s)
    }
}
/** update(dt, { walk or skate: metres a second }) · act("call") */
export const skater = () => { const m = new Skater(models.fiveFraidy62, FRAIDY, { k: 70, d: 5, fall: 0.8, soft: 0.9 }); return m; };
/** the pair by itself, as it hangs on the nail: two meshes, each with its origin at the top of the boot */
export function skates() {
    const m = skater(), P = m.info.parts, g = m.bodyMesh.geometry, out = new THREE.Group(); out.name = "Skates"; for (const [n, f] of [["skateL", "footL"], ["skateR", "footR"]]) { const q = new THREE.BufferGeometry(), [s, c] = P[n], at = m.at0[f]; for (const k of ["position", "normal", "color", "stuff"]) if (g.attributes[k]) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(m.full.array.slice(s, s + c), 1)); const e = new THREE.Mesh(q, m.bodyMesh.material); e.position.set(-at.x, -0.300, -at.z); e.castShadow = true; const h = new THREE.Group(); h.add(e); out.add(h); } return out;
}

// ───────────── LEIBISH, TWENTY ─────────────
// Very fast, and he doesn't run. One hand on his back already.
const L0 = { turn: [0.03, 0, 0], spine: [0.04, 0, 0], chest: [0.03, 0, 0], neck: [0.05, 0, 0], head: [-0.12, 0, 0], fL: [0.045, 0, 0.030, 0.26, 0], fR: [-0.045, 0, -0.020, -0.26, 0] }, L_BACK = { h: [-0.035, 0.965, -0.205], e: [-1, 0.1, -0.6], f: [0.85, 0.15, 0.05], p: [0.05, 0.15, -1], g: 0.45 }, L_SWING = { h: [0.265, 0.870, 0.050], e: [0.5, 0, -1], g: 0.45, free: true };
const LEIBISH = {
    name: "Leibish62", still: "stand", seat: "stand", mood: "beam", glad: "beam", eager: 1.1, style: { a: "#6f8a5e", b: "#c3d2e6", c: "#6684ad" }, step: { stride: 0.84, lift: 0.040, bob: -0.030, up: 0.030, sway: 0.012, roll: 0.045, wide: 0.036, out: 0.22, long: 0.10, norun: true },
    moods: { beam: { laugh: 0.55, smile: 0.6, glad: 1, browL: 0.7, browR: 0.7, head: [-0.05, 0, 0.08] } },
    poses: {
        stand: { ...L0, L: L_SWING, R: L_BACK }, walk: { ...L0, spine: [0.08, 0, 0], L: L_SWING, R: L_BACK },
        // the arm goes out wide, palm up, as if the street were his: "You look well!"
        wave: { ...L0, spine: [0.05, 0, 0], L: { h: [0.360, 1.420, 0.160], e: [0.8, -1, -0.2], f: [0.35, 0.92, 0.10], p: [-0.15, 0.10, 1], g: 0.05 }, R: L_BACK, live(S, t) { const a = sin(t * 6.5); S.L.h[0] += 0.075 * a; S.L.h[1] -= 0.020 * Math.abs(a); S.L.f[0] = 0.25 + 0.45 * a; } },
        // a finger to the cap
        hat: { ...L0, L: L_SWING, R: { in: "head", h: [-0.205, 1.570, 0.150], e: [-1, -0.5, 0.1], f: [0.50, 0.70, 0.35], p: [0.75, -0.55, 0.1], g: 0.35 } },
    },
    acts: { hat: { pose: "hat", face: "beam", secs: 1.4, in: 0.25 } },
};
LEIBISH.poses.waveL = LEIBISH.poses.wave; LEIBISH.poses.wave = mirror(LEIBISH.poses.waveL);
export const hurry = () => new Young(models.fiveLeibish62, LEIBISH);

// ───────────── THE YOUNG MAN IN THE DOOR OF THE HAT STORE ─────────────
const H0 = { spine: [0.01, 0, 0], chest: [0.02, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.060, 0, 0.030, 0.24, 0], fR: [-0.055, 0, -0.010, -0.22, 0] }, H_POCKET = { h: [0.205, 0.840, 0.085], e: [0.9, 0, -0.8], f: [-0.45, -0.88, 0.15], p: [-0.85, 0.45, 0], g: 0.6 };
const HATTER = {
    name: "Hatter62", still: "stand", seat: "stand", mood: "smile", glad: "glad", only: "R", eager: 0.9, step: { stride: 0.64, lift: 0.03, bob: 0.012, sway: 0.014, roll: 0.03, wide: 0.045, out: 0.16, long: 0.3 }, moods: { glad: { smile: 0.95, laugh: 0.15, squint: 0.25, browL: 0.55, browR: 0.55, head: [-0.05, 0, 0.05] } },
    poses: {
        stand: { ...H0, L: H_POCKET, R: { h: [-0.150, 0.985, 0.260], e: [-0.9, -0.6, -0.5], f: [0.55, 0.05, 0.85], p: [0.55, 0.80, -0.30], g: 0.55, th: 0.2 } },
        walk: { ...H0, L: { h: [0.270, 0.860, 0.050], e: [0.5, 0, -1], g: 0.35, free: true }, R: { h: [-0.270, 0.860, 0.050], e: [-0.5, 0, -1], g: 0.6, free: true } },
        // with the hat, not very high: he's a polite person
        wave: { ...H0, L: H_POCKET, R: { h: [-0.405, 1.470, 0.130], e: [-0.8, -1, 0], f: [-0.30, 0.95, 0.05], p: [0, 0, 1], g: 0.55, th: 0.2 }, live(S, t) { const a = sin(t * 5.6); S.R.h[0] += 0.075 * a; S.R.h[1] -= 0.018 * Math.abs(a); S.R.f[0] = -0.34 + 0.34 * a; S.chest[2] += 0.02 * a; } },
    },
    acts: { wave: { pose: "wave", face: "glad", secs: 6, in: 0.35 } },
};
/** wear({ hat: false }): nothing in his hand */
export const hatter = () => new Young(models.fiveHatter, HATTER);

// ───────────── AND WHO ELSE IS OUT ─────────────
const P0 = { spine: [0.02, 0, 0], chest: [0.02, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.060, 0, 0.020, 0.18, 0], fR: [-0.060, 0, -0.012, -0.18, 0] }, HANG = { L: { h: [0.262, 0.820, 0.050], e: [0.6, 0, -1], g: 0.3, free: true }, R: { h: [-0.262, 0.820, 0.050], e: [-0.6, 0, -1], g: 0.3, free: true } };
const HIP = { h: [0.180, 0.985, 0.060], e: [1, 0.1, -0.7], f: [-0.80, -0.30, 0.45], p: [-0.35, -0.10, -0.9], g: 0.5 }, UP = (h, f, w, a, b, f0 = f[0]) => ({ R: { h, e: [-1, -0.5, 0.1], f, p: [0, 0, 1], g: 0.05 }, live(S, t) { const q = sin(t * w); S.R.h[0] += a * q; S.R.f[0] = f0 + b * q; S.chest[2] += 0.02 * q; } });
const WAVES = { high: UP([-0.300, 1.560, 0.090], [-0.10, 1, 0.05], 8.5, 0.070, 0.45), small: UP([-0.255, 1.330, 0.190], [-0.10, 1, 0.10], 10, 0.020, 0.40), wide: UP([-0.420, 1.420, 0.080], [-0.45, 0.9, 0.05], 6.2, 0.080, 0.45) };
/** size: [wide, tall, deep]; on: what they wear; other: what the other hand does; wave: how */
const PEOPLE = [
    { on: ["dress", "belt", "bare", "shins", "pumps", "bob"], size: [1, 0.96, 1], wave: "high", style: { a: "#3f87b8", hair: "#b5763a" } },
    { on: ["jacket", "front", "trousers", "laced", "fedora", "short"], size: [1.03, 1.06, 1.03], wave: "wide", style: { a: "#7d7566", d: "#5d574c", hair: "#4a3426", skin: "#fff0e6" } },
    { on: ["shirt", "bare", "apron", "trousers", "laced", "short", "beard"], size: [1.12, 1.0, 1.14], wave: "wide", other: HIP, style: { d: "#4a5568", hair: "#6b3f24" } },
    { on: ["coat", "shins", "pumps", "scarf"], size: [1.04, 0.93, 1.04], wave: "small", style: { a: "#c8533f", d: "#2f7f86", hair: "#6b4a30", skin: "#fbe6d8" } },
    { on: ["shirt", "bare", "trousers", "laced", "short"], size: [0.78, 0.72, 0.78], wave: "high", quick: 1.35, style: { d: "#8a6a42", hair: "#2f221b" } },
    { on: ["jacket", "front", "trousers", "laced", "fedora", "beard", "short"], size: [1.0, 1.02, 1.0], wave: "small", style: { a: "#3d5268", d: "#38404a", hair: "#8d857c" } },
    { on: ["coat", "shins", "pumps", "bob", "pillbox"], size: [0.96, 1.0, 0.96], wave: "wide", other: HIP, style: { a: "#4f8a5e", hair: "#33241d", skin: "#f6dfd2" } },
    { on: ["checks", "belt", "bare", "shins", "pumps", "bob"], size: [0.80, 0.76, 0.80], wave: "high", quick: 1.3, style: { a: "#e0a63a", b: "#fbf3e2", hair: "#7a3f22" } },
];
const defs = PEOPLE.map((q, i) => { const w = { ...P0, ...HANG, ...(q.other && { L: q.other }), ...WAVES[q.wave] }, her = q.on.includes("pumps"); return { name: "Passer" + i, still: "stand", seat: "stand", mood: "smile", glad: "glad", eager: q.quick || 1, style: q.style, moods: { glad: { laugh: 0.35 + 0.15 * (i % 4), smile: 0.6 - 0.15 * (i % 4), glad: i % 2 ? 0.8 : 0.2, browL: 0.5, browR: 0.5, head: [-0.05, 0, 0.05 * (i % 3 - 1)] } }, step: { stride: her ? 0.56 : 0.66, lift: 0.030, bob: 0.012, sway: her ? 0.020 : 0.012, roll: 0.035, wide: her ? 0.040 : 0.056, out: her ? 0.12 : 0.22, long: 0.3 }, poses: { stand: { ...P0, ...HANG, ...(q.other && { L: q.other }) }, walk: { ...P0, ...HANG }, wave: w, waveL: mirror(w) }, acts: {} }; });
const OFF = Object.fromEntries(["dress", "checks", "belt", "bare", "coat", "shins", "trousers", "shirt", "front", "jacket", "apron", "laced", "pumps", "bob", "short", "fedora", "pillbox", "scarf", "beard"].map(k => [k, false]));
export const PASSERS = PEOPLE.length;
/** i: 0 … 7, eight who don't look like each other (4 and 7 are children) */
export const passer = (i = 0) => { i %= PASSERS; const q = PEOPLE[i], p = new Young(models.fivePassers, defs[i]); p.wear({ ...OFF, ...Object.fromEntries(q.on.map(k => [k, true])) }); p.obj.scale.set(...q.size); return p; };
/** The light the old street is painted in (oldstreet.js › SUN, WARM, SHADE), as numbers for the two lights a scene has anyway: a white wall and a white shirt side by side come out alike. dir: from where the sun shines */
export const LIGHT62 = { sun: { color: "#ffeac7", intensity: 3.2, dir: [-0.42, 0.62, 0.52] }, sky: { sky: "#dee5ff", ground: "#c4bba8", intensity: 1.9 } };
