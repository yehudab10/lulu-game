// features/fivemin/driver.js — THE DRIVER of the first truck (season 2, 2.4): "It's signed, lady." People.js hands him out (ready("driver")); how he's made: 3d/blender/fivemin/driver.py.
//   const d = driver(); d.obj stands on the floor of his cab and looks OUT of the side window (his +z). The window's sill is SILL in his own metres: 1.03 up, 0.27 in front of him: put d.obj so that it lies there. He leans out by himself, nobody has to tilt him.
//   d.pose("leans"): his left forearm on the sill, the clipboard at his chest          "shows": he holds it out to her          "reads": he takes it back, a finger goes down the whole list (3 s), then he looks up over his glasses          stand · walk (the clipboard under his arm)
//   d.board: the clipboard (an Object3D, he always has it; .visible = false: not)          d.look(her)          moods: calm (a long day) · signed · reads · sorry          acts: eh (his shoulders say it)          wear({ cap, specs })
import * as THREE from "three";
import { models } from "../../models.js";
import { Folk } from "./acting.js";
import { Bag } from "./guests.js";
import { ease, both } from "./townmen.js";
const V = THREE.Vector3, Q = THREE.Quaternion, sin = Math.sin, PI = Math.PI, clamp = x => Math.min(1, Math.max(0, x)), lerp = (a, b, k) => a + (b - a) * k;
export const SILL = [0, 1.03, 0.27], READS = 3.0;
const FEET = { fL: [0.100, 0, 0.020, 0.24, 0], fR: [-0.100, 0, -0.010, -0.26, 0] }, S0 = { spine: [0.02, 0, 0], chest: [0.05, 0, 0], neck: [0.05, 0, 0], head: [-0.05, 0, 0], ...FEET }, HANG = both((s, g) => ({ h: [g * 0.335, 0.858, 0.060], e: [g * 0.7, 0, -1], g: 0.38, free: true }));
/** what the board does: where its middle is from his right hand, and which way it faces (its front is +z, its top +y) */
const euler = (x, y, z) => new Q().setFromEuler(new THREE.Euler(x, y, z, "YXZ")), ARMPIT = { q: euler(0.10, -PI / 2 + 0.15, 0.10), at: [0.02, 0.12, 0.02] }, CHEST = { q: euler(-0.98, PI - 0.22, 0), at: [0.090, 0.055, 0.075] }, OUT = { q: euler(-0.34, 0.12, -0.06), at: [0.020, 0.095, 0.040] };
const OVER = { hips: [0, -0.015, 0.045], spine: [0.30, 0, 0], chest: [0.16, 0, 0], neck: [0.02, 0, 0], head: [-0.30, 0, 0], ...FEET }, ONSILL = { h: [0.050, SILL[1] + 0.050, SILL[2] + 0.075], e: [1, -0.30, -0.10], f: [-0.93, -0.06, 0.30], p: [0, -0.98, 0.10], g: 0.28, th: 0.2 };
const HOLDS = { h: [-0.165, 1.085, 0.385], e: [-1, -0.6, -0.3], f: [0.50, 0.10, 0.85], p: [0.45, 0.85, -0.10], g: 0.62, ix: 0.55, th: 0.5 };
const DRIVER = {
    name: "Driver", still: "stand", seat: "stand", mood: "calm", eager: 0.55, step: { stride: 0.54, lift: 0.028, bob: 0.013, sway: 0.030, roll: 0.050, wide: 0.084, out: 0.28, long: 0.5 },
    moods: {
        calm: { heavy: 0.42, sad: 0.10, browL: 0.05, browR: 0.05, head: [0, 0, 0] }, signed: { heavy: 0.36, browL: 0.55, browR: 0.55, sad: 0.18, head: [0.02, 0, 0.05] },
        reads: { squint: 0.30, press: 0.25, browL: 0.35, browR: 0.10, head: [0, 0, 0] }, sorry: { browL: 0.85, browR: 0.85, sad: 0.42, press: 0.30, head: [0.03, 0, 0.08] },
    },
    poses: {
        stand: { ...S0, ...HANG, board: ARMPIT, R: { h: [-0.250, 0.905, 0.150], e: [-1, -0.2, -0.8], f: [0.10, 0.10, 0.97], p: [0.92, 0.20, 0], g: 0.62, ix: 0.55, th: 0.5 } },
        walk: { ...S0, spine: [0.05, 0, 0], ...HANG, board: ARMPIT, R: { h: [-0.250, 0.905, 0.150], e: [-1, -0.2, -0.8], f: [0.10, 0.10, 0.97], p: [0.92, 0.20, 0], g: 0.62, ix: 0.55, th: 0.5 } },
        leans: { ...OVER, board: CHEST, L: ONSILL, R: HOLDS, live(S, t) { S.chest[2] += 0.012 * sin(t * 0.9); } },
        shows: { ...OVER, spine: [0.34, 0, 0], chest: [0.20, 0.12, 0], board: OUT, L: ONSILL, R: { h: [-0.215, 1.075, 0.500], e: [-1, -0.8, -0.2], f: [0.35, 0.30, 0.88], p: [0.80, 0.10, -0.35], g: 0.62, ix: 0.55, th: 0.5 }, live(S, t) { const k = Math.max(0, sin((t - 0.55) * 9)) * Math.exp(-Math.max(0, t - 0.55) * 2.2) * (t > 0.55 ? 1 : 0); S.R.h[1] += 0.020 * k; S.R.h[2] += 0.030 * k; } },
        /** the whole list, line by line; and then her, over the glasses */
        reads: { ...OVER, board: CHEST, L: ONSILL, R: HOLDS, live(S, t, p) { const k = clamp(t / 0.45) * (1 - clamp((t - READS) / 0.5)), e = ease(k), d = ease((t - 0.45) / (READS - 0.55)), up = ease((t - READS) / 0.4), b = p.board.position; S.head[0] += 0.22 * e + 0.10 * d * e + 0.05 * up; S.neck[0] += 0.12 * e; const u = p.line_ || (p.line_ = new V()); u.set(0.045, lerp(0.110, -0.120, d), 0.012).applyQuaternion(p.board.quaternion).add(b); const h = { h: [u.x + 0.055, u.y + 0.030, u.z - 0.085], e: [0.6, -1, -0.1], f: [-0.42, -0.10, 0.88], p: [-0.40, -0.70, -0.30], g: 0.80, ix: 0.05, th: 0.55 }; for (const c of ["h", "e", "f", "p"]) S.L[c] = S.L[c].map((v, i) => lerp(v, h[c][i], e)); for (const c of ["g", "ix", "th"]) S.L[c] = lerp(S.L[c] ?? S.L.g, h[c], e); } },
    },
    acts: { eh: { pose: "leans", face: "sorry", secs: 1.4, in: 0.25 } },
};
let PAD = null;
/** the clipboard, with a paper full of lines on it: forty of them, two columns */
const pad = () => { if (!PAD) { const b = new Bag(); b.box(0.240, 0.330, 0.010, "#8a6a44", 0, 0, 0).box(0.212, 0.280, 0.004, "#f4eedf", 0, -0.014, 0.0065).box(0.100, 0.030, 0.014, "#8d9698", 0, 0.148, 0.010).box(0.060, 0.016, 0.020, "#a9b2b5", 0, 0.164, 0.010); for (let i = 0; i < 20; i++) for (const s of [-1, 1]) b.box(0.068 + 0.012 * ((i * 7 + s) % 3) / 2, 0.0042, 0.0012, "#56606a", s * 0.052, 0.098 - i * 0.0108, 0.0088); b.box(0.080, 0.005, 0.0012, "#2f4f7a", 0.040, -0.134, 0.0088, 0, 0, 0.10); PAD = b.done("Clipboard"); const g = PAD.geometry; if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); } const m = new THREE.Mesh(PAD.geometry, PAD.material); m.name = "Clipboard"; m.castShadow = true; return m; };
const _v = new V();
class Driver extends Folk {
    constructor(...a) { super(...a); this.board = pad(); this.obj.add(this.board); this.from = null; this.k = 1; }
    pose(name, secs = 0.5) { if (this.board && this.def.poses[name]) { this.from = { q: this.board.quaternion.clone(), at: this.was || [0, 0, 0] }; this.k = 0; this.over = Math.max(0.001, secs); } super.pose(name, secs); return this; }
    update(dt, o) { this.k = Math.min(1, this.k + dt / (this.over || 0.001)); super.update(dt, o); }
    /** the board goes where his right hand is, and turns the way it's meant to be seen */
    after() { if (super.after) super.after(); if (!this.board) return; const to = (this.cur && this.cur.board) || ARMPIT, k = this.from ? ease(this.k) : 1, f = this.from || to; this.board.quaternion.copy(f.q).slerp(to.q, k); this.was = to.at.map((v, i) => lerp(f.at[i], v, k)); this.board.position.copy(_v.set(...this.was)).add(this.world().propR.p); }
}
export function driver() { const p = new Driver(models.fiveDriver, DRIVER); p.pose("stand", 0); p.update(0, {}); return p; }
