// features/fivemin/nurse.js — THE NURSE (season 2, 4.2): twenty to seven, and she can barely keep her eyes open. People.js hands her out (ready("nurse")); how she's made: 3d/blender/fivemin/nurse.py.
//   const n = nurse(); as all the others: n.pose(name, secs), n.feel(mood), n.look(…), n.update(dt, { walk, talk }), along +z, .obj on the ground
//   drive: .obj on the ground under her hips; n.seat(0.42): how high they are. Both hands on the wheel (WHEEL: where its middle is, from .obj, at that height), and every few seconds her head sinks and comes up again
//   getsout (1.3 s: up out of a low seat, a hand on the door at her left) · stand (she nods off on her feet) · walk (a hand at the strap of her bag) · looks (up the street, down the street, up it once more; LOOKS seconds, by itself, then her eyes are free again) · lucky (both hands a little up and open: she's too tired for more) · yawn (also as an act: n.act("yawn"))
//   moods: tired · awake (tries to be) · lucky · yawns          wear({ mask, bag }): the sleep mask on her forehead is off, the bag is on
import { models } from "../../models.js";
import { Folk } from "./acting.js";
const sin = Math.sin, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), both = f => ({ L: f(1), R: f(-1) });
export const LOOKS = 3.0, SEAT = 0.42, WHEEL = [0, 0.79, 0.31];
const B0 = { spine: [0.05, 0, 0], chest: [0.12, 0, -0.03], neck: [0.05, 0, 0], head: [-0.06, 0, 0.03], hips: [0.014, 0, 0], fL: [0.074, 0, 0.012, 0.20, 0], fR: [-0.082, 0, 0.024, -0.30, 0] };
const STRAP = { h: [0.196, 0.985, 0.158], e: [1, -0.8, -0.3], f: [-0.45, 0.80, 0.10], p: [-0.10, 0.05, -1], g: 0.80, ix: 0.75, th: 0.7 }, HANG = { h: [-0.262, 0.795, 0.045], e: [-0.6, 0, -1], g: 0.32, free: true };
/** 0 … 1: how far she's gone. Slowly down, and up with a start */
const nods = (t, every) => { const q = t % every, a = every - 1.0; return q < a - 1.9 ? 0 : q < a ? ease((q - a + 1.9) / 1.9) : 1 - ease((q - a) / 0.16); };
/** where her head is on the way up the street and down it, 1: her left */
const street = t => ease(t / 0.45) - 2 * ease((t - 1.05) / 0.55) + 1.75 * ease((t - 2.05) / 0.40) - 0.75 * ease((t - LOOKS + 0.25) / 0.45);
const NURSE = {
    name: "Nurse", still: "stand", seat: "drive", mood: "tired", eager: 0.45, step: { stride: 0.46, lift: 0.018, bob: 0.010, sway: 0.030, roll: 0.045, wide: 0.076, out: 0.20, long: 0.4 },
    moods: {
        tired: { heavy: 0.62, sad: 0.22, browL: 0.10, browR: 0.22, head: [0.02, 0, 0] },
        awake: { wide: 0.30, browL: 0.95, browR: 0.80, press: 0.25, head: [-0.03, 0, 0] },
        lucky: { smile: 0.85, heavy: 0.30, squint: 0.16, browL: 0.70, browR: 0.80, sad: 0.10, head: [-0.03, 0, 0.05] },
        yawns: { open: 1.15, oo: 0.25, squint: 0.55, blink: 0.95, browL: 0.70, browR: 0.70, head: [0, 0, 0] },
    },
    poses: {
        stand: { ...B0, L: STRAP, R: { ...HANG, free: false }, live(S, t) { const k = nods(t + 1.2, 6.5); S.head[0] += 0.36 * k; S.neck[0] += 0.12 * k; S.chest[0] += 0.05 * k; S.hips[0] += 0.010 * sin(t * 0.7); } },
        walk: { ...B0, spine: [0.09, 0, 0], L: STRAP, R: HANG },
        drive: { sit: true, hips: [0, SEAT - 0.735, 0], spine: [-0.06, 0, 0], chest: [0.16, 0, 0], neck: [0.08, 0, 0], head: [-0.12, 0, 0], fL: [0.105, 0, 0.500, 0.10, 0], fR: [-0.070, 0, 0.520, -0.06, 0.1], ...both(g => ({ h: [g * 0.140, 0.760, 0.265], e: [g, -0.8, -0.3], f: [-0.30 * g, 0.55, 0.75], p: [-0.70 * g, -0.20, 0.55], g: 0.80, ix: 0.78, th: 0.7 })),
            live(S, t) { const k = nods(t + 2.0, 5.0), w = 0.016 * sin(t * 0.9); S.head[0] += 0.42 * k; S.neck[0] += 0.14 * k; S.head[2] += 0.06 * k; S.L.h[1] += w; S.R.h[1] -= w; } },
        getsout: { ...B0, L: { h: [0.330, 0.960, 0.130], e: [1, -0.4, -0.6], f: [-0.10, 0.30, 0.90], p: [0.10, -0.90, 0.20], g: 0.55, th: 0.4 }, R: { ...HANG, free: false }, live(S, t) { const k = 1 - ease(t / 1.3), b = sin(Math.PI * clamp(t / 1.3)); S.hips[1] -= 0.300 * k; S.hips[2] = -0.200 * k; S.spine[0] += 0.18 * k + 0.24 * b; S.chest[0] += 0.10 * k + 0.12 * b; S.head[0] -= 0.12 * k + 0.22 * b; S.L.h[0] -= 0.040 * k; S.L.h[1] -= 0.230 * k; S.R.h[1] -= 0.210 * k; S.R.h[2] += 0.120 * k; } },
        looks: { ...B0, chest: [0.06, 0, 0], neck: [0.02, 0, 0], head: [-0.10, 0, 0], L: STRAP, R: { ...HANG, free: false }, live(S, t) { const a = street(t); S.spine[1] += 0.14 * a; S.chest[1] += 0.22 * a; S.neck[1] += 0.22 * a; S.head[1] += 0.46 * a; S.head[0] -= 0.05 * Math.abs(a); } },
        lucky: { ...B0, spine: [0.02, 0, 0], chest: [0.02, 0, 0], head: [-0.10, 0, 0.07], ...both(g => ({ h: [g * 0.240, 0.985, 0.200], e: [g * 0.6, -1, -0.5], f: [0.62 * g, 0.12, 0.76], p: [-0.10 * g, 0.96, -0.20], g: 0.10, th: 0.15 })), live(S, t) { const k = ease(t / 0.5), w = 0.012 * sin(t * 2.6) * (1 - ease((t - 2) / 1.5)), d = 0.070 * ease((t - 2.2) / 1.6); for (const s of "LR") { S[s].h[1] += w - 0.03 * (1 - k) - d; } S.head[2] += 0.03 * sin(t * 1.3); } },
        yawn: { ...B0, L: STRAP, R: { in: "head", h: [-0.062, 1.205, 0.252], e: [-1, -0.75, 0], f: [0.80, 0.50, -0.10], p: [0.25, 0.10, -0.95], g: 0.10, th: 0.15 }, live(S, t) { const k = ease(t / 0.9) * (1 - ease((t - 2.0) / 0.7)); S.head[0] -= 0.26 * k; S.chest[0] -= 0.12 * k; S.R.h[2] += 0.012 * k; } },
    },
    acts: { yawn: { pose: "yawn", face: "yawns", secs: 2.3, in: 0.45 } },
};
class Nurse extends Folk {
    /** how high the seat holds her hips, in metres (drive) */
    seat(h = SEAT) { this.high = h - SEAT; return this; }
    /** (at the wheel her bag's on the other seat) */
    pose(name, secs) { const was = this.cur && this.cur.name === "drive"; super.pose(name, secs); if (was !== (name === "drive") && this.on) super.wear({ bag: name !== "drive" && this.bag_ !== false }); return this; }
    wear(o) { if ("bag" in o) this.bag_ = o.bag; return super.wear(this.cur && this.cur.name === "drive" ? { ...o, bag: false } : o); }
    bend(S) { const d = this.high; if (!d || !this.sitting) return; S.hips[1] += d; for (const s of "LR") S[s].h[1] += d; }
}
export function nurse() { const p = new Nurse(models.fiveNurse, NURSE); p.wear({ mask: false, bag: true }); p.update(0, {}); return p; }
