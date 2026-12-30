// features/fivemin/townmen.js — TWO FROM TOWN (chapter 6): JUDGE KESSLER, the one with the courtroom by the road, and OLD FELDSTEIN, of Feldstein Paving & Sons. People.js hands them out; how they're made: 3d/blender/fivemin/judge.py, feldstein.py.
//   const j = judge(), f = feldstein(); .obj stands on the ground; sitting too, it stays where he'll stand: the seat's front edge is 0.02 m behind it. .seat(0.47): how high it is. .rise(secs), .settle(secs): promises, and .obj doesn't move.
//   both: stand · walk (walk: 2.4 and he runs) · sit (his hands in his lap) · lean (on his knees, about to get up) · wave · wade, hold, down (water, a rope in his left hand: wading.js) · holds (the last one on the rope: both hands on it, his feet planted, leaning back)
//      .ropeAt() -> [left, right]: where in the world the rope goes through his hands, any pose. .heave(secs): a pull, in "holds"
//   the judge: order (a flat hand: one at a time) · wind (a finger up: from the west) · putt (there's no club, and no ball) · back (his hands behind him).      wear({ cap: false }): his yarmulke, as in court
//   feldstein: tie (bent over a bumper; the knot is KNOT, 0.40 high and 0.45 in front of .obj; p.hand / p.hand2 steer his hands, else they tie by themselves) · flat (how flat a road has to be) · hips (his hands on them, looking at somebody else's work).      wear({ hat: false }): his yarmulke
//   moods: window (he looks at her and wants nothing) and: the judge: judge · amused · order · doubts · tee · moved       feldstein: gruff · proud · sees · pulls · grins · moved
import { Vector3 } from "three";
import { Folk } from "./acting.js";
import { models } from "../../models.js";
import { inWater } from "./wading.js";
const sin = Math.sin, cos = Math.cos, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)); export const ease = k => (k = clamp(k), k * k * (3 - 2 * k)), both = f => ({ L: f("L", 1), R: f("R", -1) });
const GRIP = [0.063, 0.028]; export const KNOT = [0, 0.40, 0.45];
/** the wrist, so that a rope through `at` lies in the closed hand (f: which way the fingers go, p: the palm) */
export const on = (at, f, p, hs, more) => { const n = Math.hypot(...f), m = Math.hypot(...p); return { h: at.map((x, i) => x - f[i] / n * GRIP[0] * hs - p[i] / m * GRIP[1]), f, p, g: 0.80, ix: 0.78, th: 0.72, rope: GRIP, ...more }; };
/** he gives a little and takes it back; .heave(): a big one */
const pulls = (S, t, p) => { const k = 0.008 * (0.5 + 0.5 * sin(t * 1.3)) + 0.050 * (p.pull || 0); S.hips[2] -= k; S.hips[1] -= 0.4 * k; S.chest[0] -= 0.6 * k; for (const s of "LR") S[s].h[2] -= k * 0.8; };

// ───────────── JUDGE KESSLER ─────────────
// Long, and as straight as he was. His hands have time; his eyebrows do the work.
const J0 = { spine: [0.02, 0, 0], chest: [0.04, 0, 0], neck: [0.05, 0, 0], head: [-0.08, 0, 0], fL: [0.086, 0, 0.022, 0.24, 0], fR: [-0.086, 0, -0.014, -0.26, 0] }, JS = both((s, g) => ({ h: [g * 0.292, 0.935, 0.050], e: [g * 0.6, 0, -1], g: 0.30, free: true }));
const JSIT = { sit: true, hips: [0, -0.312, -0.225], spine: [0.02, 0, 0], chest: [0.06, 0, 0], neck: [0.04, 0, 0], head: [-0.08, 0, 0], fL: [0.110, 0, 0.170, 0.18, 0], fR: [-0.106, 0, 0.130, -0.20, 0], L: { h: [0.088, 0.738, 0.060], e: [1, -0.2, -0.5], f: [-0.84, -0.20, 0.46], p: [-0.12, -0.92, -0.30], g: 0.28 }, R: { h: [-0.078, 0.768, 0.080], e: [-1, -0.2, -0.5], f: [0.86, -0.22, 0.42], p: [0.14, -0.92, -0.30], g: 0.32 } };
const JUDGE = {
    name: "Judge", still: "stand", seat: "sit", mood: "judge", eager: 0.8, sh: 0.47, step: { stride: 0.60, lift: 0.034, bob: 0.010, sway: 0.012, roll: 0.020, wide: 0.062, out: 0.20, long: 0.5, hem: 0.92 },
    moods: {
        window: { press: 0.30, heavy: 0.12, sad: 0.14, browL: 0.10, browR: 0.10, head: [0.01, 0, 0] },
        judge: { press: 0.20, smile: 0.14, heavy: 0.18, browL: 0.10, browR: 0.34, head: [-0.02, 0, 0] }, amused: { smile: 0.70, smirk: 0.30, laugh: 0.14, squint: 0.48, glad: 0.35, browL: 0.70, browR: 0.20, head: [0.03, 0, 0.05] },
        order: { mad: 0.95, open: 0.28, frown: 0.25, squint: 0.16, head: [-0.05, 0, 0] }, doubts: { smirk: 0.10, frown: 0.55, squint: 0.50, mad: 0.18, browL: 1.10, browR: -0.25, heavy: 0.14, head: [0.02, 0.05, -0.08] },
        // (there's one at two)
        tee: { wide: 0.70, open: 0.24, browL: 1.0, browR: 1.0, oo: 0.25, head: [-0.02, 0, 0] }, moved: { smile: 0.40, sad: 1.10, squint: 0.40, press: 0.35, heavy: 0.15, browL: 0.45, browR: 0.45, head: [0.03, 0, 0.04] },
    },
    poses: {
        stand: { ...J0, ...JS }, walk: { ...J0, spine: [0.05, 0, 0], ...JS }, sit: JSIT,
        lean: { ...JSIT, hips: [0, -0.290, -0.090], spine: [0.28, 0, 0], chest: [0.18, 0, 0], head: [-0.34, 0, 0], ...both((s, g) => ({ h: [g * 0.140, 0.700, 0.150], e: [g, 0.4, -0.7], f: [-0.15 * g, -0.45, 0.88], p: [0, -0.9, -0.45], g: 0.24 })) },
        wave: { ...J0, L: JS.L, R: { h: [-0.330, 1.640, 0.170], e: [-1, -0.7, 0], f: [-0.10, 0.98, 0.12], p: [0.10, -0.12, 0.98], g: 0.06 }, live(S, t) { const a = sin(t * 6); S.R.h[0] += 0.035 * a; S.R.f = [-0.10 + 0.22 * a, 0.97, 0.12]; } },
        ...inWater("judge", { ...J0, spine: [0.03, 0, 0], head: [-0.07, 0, 0] }, { hs: 1.10 }, { h: [-0.300, 0.940, 0.060], e: [-0.7, 0, -1], f: [0.10, -0.90, 0.40], p: [0.94, 0, -0.10], g: 0.50, free: true }),
        holds: { ...J0, hips: [-0.010, -0.050, -0.115], turn: [-0.06, 0.52, 0], spine: [-0.04, 0.12, 0], chest: [0.02, 0.14, 0], neck: [0.05, -0.20, 0], head: [-0.02, -0.46, 0], fL: [0.100, 0, 0.120, 0.46, 0], fR: [-0.110, 0, -0.140, 0.02, 0], stiff: true, live: pulls,
            L: on([0.225, 1.040, 0.105], [0.64, -0.76, 0.08], [-0.76, -0.64, 0], 1.10, { e: [1, -0.3, -0.8] }), R: on([0.150, 1.055, 0.275], [0.88, 0.44, 0.10], [-0.44, 0.88, 0], 1.10, { e: [-0.3, -1, 0.2] }) },
        order: { ...J0, head: [-0.10, 0, 0], L: { ...JS.L, free: false }, R: { h: [-0.215, 1.355, 0.350], e: [-1, -0.9, -0.1], f: [0.05, 0.97, 0.16], p: [0.05, -0.16, 0.98], g: 0.04, th: 0.1 }, live(S, t) { S.R.h[2] += 0.055 * ease(t * 4) * Math.exp(-t * 1.6); } },
        wind: { ...J0, head: [-0.20, -0.18, 0.03], L: { ...JS.L, free: false }, R: { h: [-0.200, 1.665, 0.215], e: [-1, -0.7, 0], f: [0, 0.99, 0.08], p: [0.45, -0.08, 0.88], g: 0.95, ix: 0.02, th: 0.9 }, live(S, t) { S.R.h[0] += 0.006 * sin(t * 2.1); S.turn = [0, -0.10 * ease(t), 0]; } },
        // eyes on it. Slowly back, and through
        putt: { ...J0, hips: [0, -0.040, -0.060], spine: [0.24, 0, 0], chest: [0.20, 0, 0], head: [0.10, 0, 0], fL: [0.140, 0, 0.030, 0.16, 0], fR: [-0.140, 0, 0.030, -0.16, 0], L: { h: [0.030, 0.865, 0.330], e: [1, -0.2, -0.5], f: [-0.42, -0.80, 0.30], p: [-0.80, 0.40, -0.10], g: 0.86, th: 0.8 }, R: { h: [-0.046, 0.835, 0.335], e: [-1, -0.2, -0.5], f: [0.42, -0.80, 0.30], p: [0.80, 0.40, -0.10], g: 0.86, th: 0.8 },
            live(S, t) { const q = t % 5.2, a = -0.085 * ease((q - 1.2) / 1.1) * (1 - ease((q - 2.5) / 0.35)) + 0.120 * ease((q - 2.5) / 0.5) * (1 - ease((q - 4.2) / 0.8)); for (const s of "LR") S[s].h[0] += a; S.chest[1] += a * 1.6; S.head[1] -= a * 0.7; const k = ease((q - 3.0) / 0.5) * (1 - ease((q - 4.4) / 0.7)); S.head[1] += 0.45 * k; S.head[0] -= 0.24 * k; } },
        back: { ...J0, spine: [-0.01, 0, 0], ...both((s, g) => ({ h: [g * 0.062, 0.985, -0.285], e: [g, 0.1, -0.6], f: [-0.72 * g, -0.68, -0.05], p: [0, 0.1, g > 0 ? 0.99 : -0.99], g: 0.40 })) },
    },
    acts: { order: { pose: "order", face: "order", secs: 2.4 }, wind: { pose: "wind", face: "doubts", secs: 3.2 }, putt: { pose: "putt", face: "tee", secs: 5.2, in: 0.6 }, wave: { pose: "wave", face: "amused", secs: 2.4 } },
};

// ───────────── OLD FELDSTEIN ─────────────
// Broad, near the ground, never in a hurry. He looks at a road as others look at a child: whose is it, and who let it get like that?
const D0 = { spine: [0.05, 0, 0], chest: [0.09, 0, 0], neck: [0.02, 0, 0], head: [-0.12, 0, 0], fL: [0.112, 0, 0.018, 0.30, 0], fR: [-0.112, 0, -0.008, -0.32, 0] }, DS = both((s, g) => ({ h: [g * 0.338, 0.800, 0.070], e: [g * 0.7, 0, -1], g: 0.42, free: true }));
const DSIT = { sit: true, hips: [0, -0.118, -0.195], spine: [0.05, 0, 0], chest: [0.10, 0, 0], neck: [0.02, 0, 0], head: [-0.12, 0, 0], fL: [0.140, 0, 0.120, 0.26, 0], fR: [-0.140, 0, 0.090, -0.28, 0], L: { h: [0.112, 0.728, 0.110], e: [1, -0.2, -0.4], f: [-0.86, -0.18, 0.40], p: [-0.12, -0.92, -0.30], g: 0.32 }, R: { h: [-0.098, 0.762, 0.124], e: [-1, -0.2, -0.4], f: [0.88, -0.22, 0.34], p: [0.14, -0.92, -0.30], g: 0.36 } };
const FELD = {
    name: "Feldstein", still: "stand", seat: "sit", mood: "gruff", eager: 0.75, sh: 0.47, step: { stride: 0.42, lift: 0.028, bob: 0.010, sway: 0.030, roll: 0.055, wide: 0.088, out: 0.28, long: 0.5 },
    moods: {
        window: { press: 0.34, mad: 0.12, sad: 0.10, heavy: 0.08, browL: 0.05, browR: 0.05, head: [0.02, 0, 0] },
        gruff: { press: 0.22, mad: 0.16, squint: 0.20, heavy: 0.10, smile: 0.10, browL: 0.05, browR: 0.12, head: [0.02, 0, 0] }, proud: { smile: 0.50, squint: 0.30, browL: 0.35, browR: 0.35, head: [-0.08, 0, 0] },
        // who did that?
        sees: { squint: 0.55, frown: 0.35, mad: 0.28, browL: 0.55, browR: 0.0, head: [0.06, 0, -0.06] }, pulls: { ee: 0.62, mad: 0.42, squint: 0.55, head: [0.05, 0, 0] },
        grins: { smile: 0.70, laugh: 0.28, squint: 0.42, glad: 0.4, browL: 0.35, browR: 0.25, head: [-0.03, 0, 0.05] }, moved: { smile: 0.30, sad: 0.86, squint: 0.40, press: 0.40, browL: 0.30, browR: 0.30, head: [0.06, 0, 0.03] },
    },
    poses: {
        stand: { ...D0, ...DS }, walk: { ...D0, spine: [0.09, 0, 0], ...DS }, sit: DSIT,
        lean: { ...DSIT, hips: [0, -0.110, -0.090], spine: [0.26, 0, 0], chest: [0.20, 0, 0], head: [-0.34, 0, 0], ...both((s, g) => ({ h: [g * 0.180, 0.640, 0.085], e: [g, 0.4, -0.7], f: [-0.15 * g, -0.45, 0.88], p: [0, -0.9, -0.45], g: 0.24 })) },
        wave: { ...D0, L: DS.L, R: { h: [-0.350, 1.330, 0.180], e: [-1, -0.7, 0], f: [-0.10, 0.98, 0.12], p: [0.10, -0.12, 0.98], g: 0.10 }, live(S, t) { const a = sin(t * 5.4); S.R.h[0] += 0.035 * a; S.R.f = [-0.10 + 0.22 * a, 0.97, 0.12]; } },
        ...inWater("feldstein", { ...D0, spine: [0.05, 0, 0], chest: [0.06, 0, 0], head: [-0.09, 0, 0] }, { hs: 1.22 }, { h: [-0.345, 0.810, 0.080], e: [-0.7, 0, -1], f: [0.10, -0.86, 0.50], p: [0.94, 0, -0.10], g: 0.62, free: true }),
        holds: { ...D0, hips: [-0.010, -0.050, -0.110], turn: [-0.06, 0.56, 0], spine: [-0.02, 0.12, 0], chest: [0.04, 0.14, 0], neck: [0.02, -0.20, 0], head: [-0.06, -0.50, 0], fL: [0.140, 0, 0.140, 0.44, 0], fR: [-0.150, 0, -0.150, -0.06, 0], stiff: true, live: pulls,
            L: on([0.245, 0.865, 0.060], [0.64, -0.76, 0.08], [-0.76, -0.64, 0], 1.22, { e: [1, -0.3, -0.8] }), R: on([0.115, 0.890, 0.250], [0.88, 0.44, 0.10], [-0.44, 0.88, 0], 1.22, { e: [-0.3, -1, 0.2] }) },
        // round it, under it, through; and tight. Then once more: one more doesn't hurt
        tie: { ...D0, hips: [0, -0.190, -0.235], turn: [0.66, 0, 0], spine: [0.44, 0, 0], chest: [0.28, 0, 0], neck: [0, 0, 0], head: [-0.52, 0, 0], fL: [0.150, 0, 0.080, 0.30, 0], fR: [-0.150, 0, -0.070, -0.34, 0], stiff: true,
            ...both((s, g) => on([g * 0.040, KNOT[1] + 0.010, KNOT[2]], [-0.40 * g, -0.62, 0.62], [-0.74 * g, -0.15, -0.62], 1.22, { e: [g, 0.1, -0.4], g: 0.70, ix: 0.58, th: 0.80 })),
            live(S, t) { const q = (t % 4.4) / 4.4, w = q < 0.68 ? q / 0.68 * PI * 4 : 0, k = q < 0.68 ? ease(q * 12) * ease((0.68 - q) * 12) : 0, out = q >= 0.68 ? ease((q - 0.68) / 0.10) * (1 - ease((q - 0.88) / 0.12)) : 0; for (const [s, g] of [["L", 1], ["R", -1]]) { const a = w + (g > 0 ? 0 : PI); S[s].h[0] += g * (0.014 + 0.012 * k * cos(a) + 0.080 * out); S[s].h[1] += 0.030 * k * sin(a) + 0.020 * out; S[s].h[2] += 0.022 * k * cos(a) - 0.020 * out; S[s].g = 0.70 + 0.22 * out; } S.chest[0] -= 0.05 * out; S.head[2] += 0.05 * sin(t * 1.1); } },
        flat: { ...D0, spine: [0.10, 0, 0], head: [-0.10, 0, 0.04], L: { ...DS.L, free: false }, R: { h: [-0.090, 0.930, 0.330], e: [-1, -0.2, -0.3], f: [0.25, 0, 0.96], p: [0, -1, 0], g: 0.02, th: 0.05 }, live(S, t) { S.R.h[0] += -0.10 * cos(clamp(t / 1.5) * PI) - 0.06; } },
        hips: { ...D0, spine: [0, 0, 0], chest: [0.03, 0, 0], ...both((s, g) => ({ h: [g * 0.268, 0.815, 0.045], e: [g, 0, -0.35], f: [-0.62 * g, -0.42, 0.62], p: [-0.60 * g, 0, -0.62], g: 0.34, th: 0.1 })) },
    },
    acts: { flat: { pose: "flat", face: "proud", secs: 2.6 }, hips: { pose: "hips", face: "sees", secs: 3 }, wave: { pose: "wave", face: "grins", secs: 2.4 } },
};

export class Townsman extends Folk {
    /** (a hat off: his yarmulke) */
    wear(o) { const h = "cap" in o ? o.cap : "hat" in o ? o.hat : null; return super.wear(h === null ? o : { ...o, kippah: !h }); }
    /** how high the seat is, in metres */
    seat(h = this.def.sh) { this.sh = h - this.def.sh; return this; }
    bend(S) { const d = this.sh; if (!d || !this.sitting) return; S.hips[1] += d; for (const s of "LR") S[s].h[1] += d; }
    wait(s) { return new Promise(r => { this.due = [s, r]; }); }
    async rise(secs = 1.8) { this.pose("lean", secs * 0.42); await this.wait(secs * 0.46); this.pose("stand", secs * 0.52); await this.wait(secs * 0.54); return this; }
    async settle(secs = 1.8) { this.pose("lean", secs * 0.55); await this.wait(secs * 0.57); this.pose("sit", secs * 0.42); await this.wait(secs * 0.43); return this; }
    ropeAt(out = [new Vector3(), new Vector3()]) { this.obj.updateWorldMatrix(true, false); const W = this.world(), hs = this.info.hs; "LR".split("").forEach((s, i) => { const h = W["hand" + s], a = this.cur[s], n = Math.hypot(...a.f || [0, 1, 0]); if (a.f) out[i].set(...a.f).multiplyScalar(GRIP[0] * hs / n).addScaledVector(_p.set(...a.p).normalize(), GRIP[1]).add(h.p); else out[i].copy(W["prop" + s].p); out[i].applyMatrix4(this.obj.matrixWorld); }); return out; }
    heave(secs = 0.9) { this.tug = [0, secs]; return this; }
    update(dt, o) {
        if (this.tug) { const a = this.tug; a[0] += dt; const k = a[0] / a[1]; this.pull = k < 1 ? ease(k / 0.35) * (1 - ease((k - 0.55) / 0.45)) : 0; if (k >= 1) this.tug = null; }
        super.update(dt, o); const a = this.due; if (a && (a[0] -= dt) <= 0) { this.due = null; a[1](); }
    }
}
const _p = new Vector3(), make = (g, d) => { const p = new Townsman(g, d); p.update(0, {}); return p; };
export const judge = () => make(models.fiveJudge, JUDGE);
export const feldstein = () => make(models.fiveFeldstein, FELD);
