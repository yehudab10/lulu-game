// features/fivemin/kaminer.js — KAMINER, the super of the Parkway Arms (season 2). People.js hands him out; how he's made: 3d/blender/fivemin/kaminer.py. Everything a townsman can do (townmen.js: seat, rise, settle), and:
//   const p = kaminer(); stand · walk · sit (hands on his knees) · lean · wave
//   behind his desk (DESK: its top 1.125 high, its edge 0.30 in front of .obj; p.desk = { y, z } if yours is somewhere else):
//      desk: both hands on it          palm: his right hand held out over it, open upward: the coin          write: the pad under his left, the pen in his right, line by line, slowly
//      tear: he pulls the sheet off (once, 0.9 s) and holds it out          key: he puts something down in front of her, and pushes it a little (once, 1.1 s)
//   come: "All right. Come." once, with his head and one hand          point: at something in front of him, 1.45 high          nope: his hand flat before it: not that one
//   flip: a finger on a small switch (SWITCH; p.hand steers it), and down (once, 0.8 s)          back: his hands behind him, waiting till it's over          hip: a hand on the keys at his side
//   asleep: in the chair, his head to one side: p.tilt = 1 (to his left) … -1 (to his right), so that it meets another one's
//   .gives(thing): it lies in his right hand (a receipt, a key), null: he lets go of it          .pen(thing): what he writes with, for the pose "write": its point at 0,0,0, the rest of it along +y (0.13 long); it lies between thumb and finger by itself
//   moods: flat (what he looks like) · exact · seen (he has seen worse) · looks (at a leg) · hears (he can't listen to it any more) · doubts · nearly (that was nearly a smile) · asleep
import { models } from "../../models.js";
import { Townsman, both, ease } from "./townmen.js";
const sin = Math.sin, PI = Math.PI;
export const DESK = { y: 1.125, z: 0.30 }, SWITCH = [-0.060, 1.450, 0.420];
const K0 = { spine: [0.05, 0, 0], chest: [0.10, 0, 0], neck: [0.07, 0, 0], head: [-0.15, 0, 0], fL: [0.084, 0, 0.018, 0.24, 0], fR: [-0.084, 0, -0.012, -0.28, 0] }, KS = both((s, g) => ({ h: [g * 0.292, 0.878, 0.060], e: [g * 0.6, 0, -1], g: 0.38, free: true }));
const SIT = { sit: true, hips: [0, -0.255, -0.215], spine: [0.07, 0, 0], chest: [0.12, 0, 0], neck: [0.06, 0, 0], head: [-0.15, 0, 0], fL: [0.108, 0, 0.160, 0.20, 0], fR: [-0.108, 0, 0.128, -0.24, 0] };
/** a hand lying on the desk, x beside the middle, z behind its edge */
const lies = (g, x, z, more) => ({ h: [x, DESK.y + 0.034, DESK.z + z], e: [g, 0.1, -0.5], f: [-0.34 * g, -0.06, 0.94], p: [-0.06 * g, -0.99, -0.06], g: 0.12, th: 0.15, desk: true, ...more });
/** the desk is where it is: his hands go along */
const moved = (S, p) => { const d = p.desk; if (!d) return; for (const s of "LR") if (S[s].desk) { S[s].h[1] += (d.y ?? DESK.y) - DESK.y; S[s].h[2] += (d.z ?? DESK.z) - DESK.z; } };
const once = (t, a, b) => ease((t - a) / (b - a)), AT = { ...K0, hips: [0, -0.006, 0.030], spine: [0.10, 0, 0], chest: [0.13, 0, 0], neck: [0.05, 0, 0], head: [-0.18, 0, 0] };
const KAMINER = {
    name: "Kaminer", still: "stand", seat: "sit", mood: "flat", eager: 0.62, sh: 0.47, step: { stride: 0.54, lift: 0.026, bob: 0.008, sway: 0.016, roll: 0.026, wide: 0.060, out: 0.22, long: 0.5 },
    moods: {
        flat: { heavy: 0.30, press: 0.14, browL: 0.06, browR: 0.06, head: [0.01, 0, 0] }, exact: { heavy: 0.10, press: 0.10, browL: 0.55, browR: 0.55, head: [-0.02, 0, 0] },
        seen: { heavy: 0.44, press: 0.30, frown: 0.18, browL: 0.10, browR: 0.60, head: [0.02, 0, -0.05] }, looks: { heavy: 0.20, press: 0.42, squint: 0.14, mad: 0.18, browL: -0.10, browR: 0.10, head: [0.07, 0, 0] },
        hears: { squint: 0.62, frown: 0.55, sad: 0.35, press: 0.30, browL: 0.50, browR: 0.50, head: [0.05, 0, 0.09] }, doubts: { smirk: 0.12, frown: 0.42, squint: 0.40, mad: 0.12, browL: 1.10, browR: -0.25, head: [0.03, 0.04, -0.07] },
        nearly: { smile: 0.55, smirk: 0.36, heavy: 0.22, squint: 0.22, browL: 0.42, browR: 0.26, head: [0.03, 0, 0.03] },
    },
    poses: {
        stand: { ...K0, ...KS }, walk: { ...K0, spine: [0.09, 0, 0], ...KS },
        sit: { ...SIT, ...both((s, g) => ({ h: [g * 0.150, 0.655, 0.085], e: [g, 0.2, -0.6], f: [-0.22 * g, -0.40, 0.88], p: [0, -0.90, -0.42], g: 0.24 })) },
        lean: { ...SIT, hips: [0, -0.240, -0.090], spine: [0.28, 0, 0], chest: [0.20, 0, 0], head: [-0.36, 0, 0], ...both((s, g) => ({ h: [g * 0.148, 0.652, 0.120], e: [g, 0.4, -0.7], f: [-0.15 * g, -0.45, 0.88], p: [0, -0.9, -0.45], g: 0.24 })) },
        // (somebody else's chair, somebody else's party)
        asleep: { ...SIT, hips: [0, -0.262, -0.190], spine: [-0.03, 0, 0], chest: [0.12, 0, 0], neck: [0.14, 0, 0], head: [0.10, 0, 0], L: { h: [0.066, 0.722, 0.050], e: [1, -0.2, -0.4], f: [-0.84, -0.22, 0.44], p: [-0.12, -0.92, -0.30], g: 0.34 }, R: { h: [-0.056, 0.750, 0.070], e: [-1, -0.2, -0.4], f: [0.86, -0.24, 0.40], p: [0.14, -0.92, -0.30], g: 0.36 }, live(S, t, p) { const k = p.tilt ?? 1, b = sin(t * 1.25); S.spine[2] -= 0.05 * k; S.chest[2] -= 0.06 * k; S.neck[2] -= 0.18 * k; S.head[2] -= 0.24 * k; S.chest[0] -= 0.022 * b; S.head[0] += 0.016 * b; for (const s of "LR") S[s].h[1] += 0.004 * b; } },
        wave: { ...K0, L: KS.L, R: { h: [-0.300, 1.380, 0.190], e: [-1, -0.7, 0], f: [-0.06, 0.98, 0.14], p: [0.10, -0.12, 0.98], g: 0.12 }, live(S, t) { const a = ease(t * 3) * Math.exp(-t * 0.8) * sin(t * 5); S.R.h[0] += 0.03 * a; S.R.f = [-0.06 + 0.20 * a, 0.97, 0.14]; } },
        back: { ...K0, ...both((s, g) => ({ h: [g * 0.058, 0.925, -0.262], e: [g, 0.1, -0.6], f: [-0.72 * g, -0.68, -0.05], p: [0, 0.1, g > 0 ? 0.99 : -0.99], g: 0.40 })) },
        hip: { ...K0, hips: [0.014, -0.004, 0], L: { ...KS.L, free: false }, R: { h: [-0.268, 0.868, 0.070], e: [-1, 0, -0.5], f: [0.16, -0.94, 0.28], p: [0.92, 0.10, -0.24], g: 0.44 }, live(S, t) { S.R.g += 0.10 * Math.max(0, sin(t * 2.2)); } },
        desk: { ...AT, L: lies(1, 0.190, 0.075), R: lies(-1, -0.190, 0.075), live(S, t, p) { moved(S, p); } },
        palm: { ...AT, chest: [0.14, 0.08, 0], L: lies(1, 0.190, 0.075), R: { h: [-0.110, DESK.y + 0.085, DESK.z + 0.110], e: [-1, -0.7, -0.4], f: [0.20, 0.02, 0.97], p: [0.10, 0.99, 0], g: 0.20, th: 0.15, desk: true }, live(S, t, p) { moved(S, p); S.R.h[1] += 0.004 * sin(t * 1.6); } },
        // he has all day. A word, a word, and back to the beginning of the next line
        write: { ...AT, spine: [0.15, 0.02, 0], chest: [0.19, 0.02, 0], neck: [0.12, 0, 0], head: [0.10, 0.02, 0.05], L: lies(1, 0.135, 0.060, { f: [-0.72, -0.06, 0.68] }), R: { h: [-0.086, DESK.y + 0.052, DESK.z + 0.062], e: [-1, 0, -0.5], f: [0.52, -0.44, 0.72], p: [0.52, -0.72, -0.44], g: 0.72, ix: 0.52, th: 0.72, desk: true }, live(S, t, p) { moved(S, p); const L = 3.1, q = (t % L) / L, n = Math.floor(t / L) % 3, go = q < 0.86 ? q / 0.86 : 1 - ease((q - 0.86) / 0.14), on = q < 0.86 && sin(t * 2.3) > -0.72 ? 1 : 0; S.R.h[0] += -0.040 + 0.085 * go; S.R.h[2] -= 0.014 * n; S.R.h[1] += 0.0035 * sin(t * 17) * on + (on ? 0 : 0.010); S.R.h[2] += 0.004 * sin(t * 13.4) * on; S.head[1] += 0.05 - 0.10 * go; } },
        tear: { ...AT, L: lies(1, 0.135, 0.060, { f: [-0.72, -0.06, 0.68] }), R: { h: [-0.060, DESK.y + 0.060, DESK.z + 0.080], e: [-1, -0.2, -0.5], f: [0.40, -0.10, 0.90], p: [0.30, -0.94, 0], g: 0.62, ix: 0.40, th: 0.80, desk: true }, live(S, t, p) { moved(S, p); const a = once(t, 0.10, 0.55), b = once(t, 0.70, 1.30); S.R.h[1] += 0.120 * a - 0.010 * b; S.R.h[0] -= 0.060 * a; S.R.h[2] += -0.030 * a + 0.090 * b; S.R.f = [0.40 - 0.20 * b, -0.10 + 0.40 * a - 0.15 * b, 0.90]; S.head[0] += 0.10 * (1 - b); } },
        key: { ...AT, chest: [0.15, 0.10, 0], L: lies(1, 0.190, 0.075), R: { h: [-0.070, DESK.y + 0.050, DESK.z + 0.100], e: [-1, 0, -0.5], f: [0.24, -0.36, 0.90], p: [0.06, -0.94, -0.34], g: 0.40, ix: 0.14, th: 0.50, desk: true }, live(S, t, p) { moved(S, p); const a = 1 - once(t, 0, 0.45), b = once(t, 0.62, 1.10); S.R.h[1] += 0.110 * a; S.R.h[2] += -0.050 * a + 0.055 * b; S.head[0] += 0.08 * (1 - b); } },
        come: { ...K0, turn: [0, -0.16, 0], chest: [0.08, -0.12, 0], head: [-0.12, 0.10, 0], L: { ...KS.L, free: false }, R: { h: [-0.268, 1.060, 0.270], e: [-1, -0.8, -0.3], f: [0.10, 0.16, 0.98], p: [0.42, 0.90, -0.10], g: 0.12 }, live(S, t) { const a = once(t, 0.10, 0.50) * (1 - once(t, 0.60, 1.00)); S.R.h[1] += 0.075 * a; S.R.h[2] -= 0.090 * a; S.R.f = [0.10 + 0.40 * a, 0.16 + 0.75 * a, 0.98 - 0.70 * a]; S.R.g += 0.30 * a; S.head[1] -= 0.22 * a; S.head[2] += 0.06 * a; } },
        point: { ...K0, chest: [0.08, 0.14, 0], head: [-0.13, -0.10, 0], L: { ...KS.L, free: false }, R: { h: [-0.120, 1.330, 0.340], e: [-1, -0.8, 0], f: [0.10, 0.22, 0.97], p: [0.70, -0.68, 0.10], g: 0.92, ix: 0.02, th: 0.85 }, live(S, t) { S.R.h[2] += 0.022 * Math.exp(-t * 2) * sin(t * 9); } },
        nope: { ...K0, chest: [0.08, 0.12, 0], head: [-0.13, -0.08, 0], L: { ...KS.L, free: false }, R: { h: [-0.130, 1.205, 0.350], e: [-1, -0.9, -0.1], f: [0.10, 0.96, 0.10], p: [0.05, -0.10, 0.99], g: 0.05, th: 0.1 }, live(S, t) { const a = Math.exp(-t * 1.3) * sin(t * 6.4); S.R.h[0] += 0.030 * a; S.R.f[0] += 0.16 * a; } },
        flip: { ...K0, spine: [0.07, 0.03, 0], chest: [0.08, 0.14, 0], head: [-0.17, -0.12, 0], L: { ...KS.L, free: false }, R: { h: [SWITCH[0] - 0.014, SWITCH[1] - 0.022, SWITCH[2] - 0.122], e: [-0.45, -1, -0.1], f: [0.08, 0.16, 0.98], p: [0.10, -0.98, 0.14], g: 0.88, ix: 0.06, th: 0.80 }, live(S, t) { const a = 1 - once(t, 0, 0.35), b = once(t, 0.45, 0.62); S.R.h[1] += 0.030 - 0.062 * b; S.R.h[2] -= 0.055 * a; S.R.f = [0.08, 0.16 - 0.34 * b, 0.96]; } },
    },
    acts: { come: { pose: "come", face: "seen", secs: 1.5 }, tear: { pose: "tear", secs: 1.7 }, key: { pose: "key", secs: 1.7 }, flip: { pose: "flip", face: "looks", secs: 1.2 }, nope: { pose: "nope", face: "exact", secs: 1.8 }, point: { pose: "point", secs: 1.8 }, wave: { pose: "wave", secs: 1.8 } },
};
class Super extends Townsman {
    gives(o) { return this.takes("gift", o); }
    pen(o) { if (o) { o.position.set(-0.0215, -0.0539, 0.0162); o.quaternion.set(0.0502, -0.6699, -0.2491, 0.6976); } return this.takes("pen_", o); }
    takes(k, o) { const a = this[k]; if (a && a !== o) a.removeFromParent(); this[k] = o; if (o) this.socket("propR").add(o); return this; }
}
export function kaminer() { const p = new Super(models.fiveKaminer, KAMINER); p.update(0, {}); return p; }
