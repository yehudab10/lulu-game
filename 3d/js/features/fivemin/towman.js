// features/fivemin/towman.js — TUVIA, of Tuvia's Towing (chapter 6). People.js hands him out; how he's made: 3d/blender/fivemin/tuvia.py. Everything a townsman can do (townmen.js: seat, rise, settle, ropeAt), and:
//   const p = tuvia(); stand · walk · sit (hands in his lap) · lean · wave · wade, hold, down (water, a rope: wading.js)
//   drive: at the wheel, both hands on it. WHEEL: where its middle is, from .obj ({ y, z, r }: r the rim; it leans 0.45 back). It's the pose for a seat 0.47 high; .seat(h) lifts him, and the wheel with him          .steer = -1 … 1: which way he turns it
//   hello: at the wheel, his left hand up at the window          hail: standing, one hand up: stop there, I've got it
//   scratch: at the back of his head, under the cap, looking at it          pat: his left hand flat on something big beside him (its side 0.50 from the middle of him), twice: it'll hold
//   hooks: bent a little, he puts a chain round something and pulls. The hook is HOOK, 0.62 high and 0.50 in front of .obj; p.hand / p.hand2 steer his hands, else they do it by themselves (4.8 s). .chain(thing): it hangs from his right hand, null: he lets go
//   moods: calm · hello · puzzled · works · done (that's that) · eh          acts: hail, scratch, pat, eh (his shoulders say it)
import { models } from "../../models.js";
import { inWater } from "./wading.js";
import { Townsman, on, both, ease } from "./townmen.js";
const sin = Math.sin, cos = Math.cos, PI = Math.PI, HS = 1.20;
export const WHEEL = { y: 0.900, z: 0.215, r: 0.185 }, HOOK = [0, 0.62, 0.50];
const B0 = { spine: [0.02, 0, 0], chest: [0.05, 0, 0], neck: [0.03, 0, 0], head: [-0.06, 0, 0], fL: [0.102, 0, 0.020, 0.26, 0], fR: [-0.102, 0, -0.010, -0.28, 0] }, BS = both((s, g) => ({ h: [g * 0.336, 0.905, 0.062], e: [g * 0.7, 0, -1], g: 0.40, free: true }));
const SIT = { sit: true, hips: [0, -0.250, -0.205], spine: [0.03, 0, 0], chest: [0.07, 0, 0], neck: [0.03, 0, 0], head: [-0.08, 0, 0], fL: [0.130, 0, 0.150, 0.22, 0], fR: [-0.130, 0, 0.115, -0.24, 0] };
const LAP = { L: { h: [0.106, 0.742, 0.090], e: [1, -0.2, -0.4], f: [-0.86, -0.18, 0.40], p: [-0.12, -0.92, -0.30], g: 0.32 }, R: { h: [-0.092, 0.776, 0.106], e: [-1, -0.2, -0.4], f: [0.88, -0.22, 0.34], p: [0.14, -0.92, -0.30], g: 0.36 } };
/** a hand on the rim, a: where on it (0 at the top, + to his left) */
const rim = (g, a) => { const x = sin(a) * WHEEL.r, u = cos(a) * WHEEL.r; return on([x, WHEEL.y + u * cos(0.45), WHEEL.z + u * sin(0.45)], [-0.50 * g, 0.80, 0.45], [0.10 * g, -0.42, 0.90], HS, { e: [g * 0.9, -1, -0.2], g: 0.76, ix: 0.70, th: 0.70 }); };
const turns = (S, t, p) => { const k = p.wheel_ = (p.wheel_ || 0) + ((p.steer || 0) - (p.wheel_ || 0)) * 0.12, a = -k * 0.75 + 0.03 * sin(t * 1.7); for (const [s, g] of [["L", 1], ["R", -1]]) { if (S[s].up) continue; const q = rim(g, g * 0.95 + a); S[s].h = q.h; } S.chest[1] -= 0.06 * k; S.hips[1] += 0.004 * sin(t * 9.1); };
const TUVIA = {
    name: "Tuvia", still: "stand", seat: "sit", mood: "calm", eager: 0.8, sh: 0.47, step: { stride: 0.62, lift: 0.034, bob: 0.012, sway: 0.024, roll: 0.044, wide: 0.078, out: 0.24, long: 0.5 },
    moods: {
        calm: { smile: 0.18, heavy: 0.16, browL: 0.10, browR: 0.10, head: [0, 0, 0] }, hello: { smile: 0.95, laugh: 0.18, squint: 0.28, browL: 0.45, browR: 0.45, head: [-0.05, 0, 0.03] },
        // what is it? And where does one take hold of it?
        puzzled: { smirk: 0.55, squint: 0.30, frown: 0.12, browL: 0.95, browR: -0.10, head: [-0.03, 0.04, 0.10] }, works: { press: 0.55, squint: 0.34, mad: 0.20, browL: 0.10, browR: 0.10, head: [0.02, 0, 0] },
        done: { smile: 0.75, squint: 0.35, heavy: 0.10, browL: 0.30, browR: 0.30, head: [0.04, 0, 0.02] }, eh: { press: 0.45, frown: 0.45, browL: 0.90, browR: 0.90, head: [-0.02, 0, 0.09] },
    },
    poses: {
        stand: { ...B0, ...BS }, walk: { ...B0, spine: [0.05, 0, 0], ...BS }, sit: { ...SIT, ...LAP },
        lean: { ...SIT, hips: [0, -0.235, -0.090], spine: [0.26, 0, 0], chest: [0.18, 0, 0], head: [-0.34, 0, 0], ...both((s, g) => ({ h: [g * 0.170, 0.680, 0.110], e: [g, 0.4, -0.7], f: [-0.15 * g, -0.45, 0.88], p: [0, -0.9, -0.45], g: 0.24 })) },
        drive: { ...SIT, chest: [0.09, 0, 0], L: rim(1, 0.95), R: rim(-1, -0.95), live: turns },
        hello: { ...SIT, chest: [0.05, 0.10, 0], neck: [0.03, 0.16, 0], head: [-0.08, 0.34, 0.03], R: rim(-1, -0.60), L: { up: true, h: [0.400, 1.300, 0.060], e: [0.9, -1, -0.2], f: [0.06, 0.98, 0.10], p: [0.86, -0.08, 0.50], g: 0.08 }, live(S, t, p) { turns(S, t, p); S.L.h[1] += 0.018 * sin(t * 4.6); S.L.f = [0.06, 0.98, 0.10 + 0.14 * sin(t * 4.6)]; } },
        wave: { ...B0, L: BS.L, R: { h: [-0.360, 1.530, 0.170], e: [-1, -0.7, 0], f: [-0.10, 0.98, 0.12], p: [0.10, -0.12, 0.98], g: 0.10 }, live(S, t) { const a = sin(t * 5.2); S.R.h[0] += 0.035 * a; S.R.f = [-0.10 + 0.22 * a, 0.97, 0.12]; } },
        hail: { ...B0, chest: [0.02, 0.06, 0], head: [-0.08, -0.04, 0], L: { ...BS.L, free: false }, R: { h: [-0.330, 1.625, 0.150], e: [-1, -0.5, -0.1], f: [0.04, 0.99, 0.06], p: [0.10, -0.06, 0.99], g: 0.06 }, live(S, t) { S.R.h[1] -= 0.10 * (1 - ease(t * 3)); S.R.h[0] += 0.008 * sin(t * 1.9); } },
        scratch: { ...B0, hips: [0.018, -0.004, 0], spine: [0.01, 0, -0.03], chest: [0.02, 0.05, 0.02], neck: [0.06, 0.06, 0.04], head: [0.05, 0.10, 0.10], fL: [0.112, 0, 0.060, 0.34, 0], L: { h: [0.262, 0.955, 0.060], e: [1, 0, -0.5], f: [-0.62, -0.42, 0.62], p: [-0.60, 0, -0.62], g: 0.34, th: 0.1 }, R: { h: [-0.236, 1.505, -0.105], e: [-1, 0.10, 0.25], f: [0.86, 0.46, -0.10], p: [0.34, -0.40, 0.84], g: 0.44, th: 0.3 }, live(S, t) { const q = t % 3.4, k = q < 1.9 ? ease(q * 5) * ease((1.9 - q) * 5) : 0; S.R.h[1] += 0.016 * k * sin(t * 15); S.R.g += 0.10 * k * sin(t * 15); S.head[2] += 0.03 * sin(t * 0.9); } },
        pat: { ...B0, hips: [0.022, -0.006, 0], chest: [0.05, 0.10, 0.02], neck: [0.03, 0.12, 0], head: [-0.03, 0.26, 0], R: { ...BS.R, free: false }, L: { h: [0.468, 1.155, 0.130], e: [0.6, -1, -0.4], f: [0.18, 0.82, 0.54], p: [0.98, -0.12, -0.10], g: 0.06, th: 0.05 }, live(S, t) { const q = t % 2.6, k = Math.max(0, sin(Math.min(q, 0.8) / 0.4 * 2 * PI * 0.5)) * (q < 0.8 ? 1 : 0); S.L.h[0] -= 0.070 * k; } },
        eh: { ...B0, chest: [0.02, 0, 0], head: [-0.05, 0, 0.09], ...both((s, g) => ({ h: [g * 0.330, 1.080, 0.180], e: [g, -0.6, -0.4], f: [0.72 * g, 0.10, 0.68], p: [0.10 * g, 0.98, -0.10], g: 0.14 })), live(S, t) { const k = sin(Math.min(1, t / 1.5) * PI); for (const s of "LR") S[s].h[1] += 0.050 * k; } },
        ...inWater("tuvia", { ...B0, spine: [0.03, 0, 0], head: [-0.07, 0, 0] }, { hs: HS }, { h: [-0.345, 0.915, 0.075], e: [-0.7, 0, -1], f: [0.10, -0.88, 0.45], p: [0.94, 0, -0.10], g: 0.56, free: true }),
        // under it, over it, the hook into the chain; and one pull with his whole back, to hear whether it holds
        hooks: { ...B0, hips: [0, -0.150, -0.185], turn: [0.52, 0, 0], spine: [0.34, 0, 0], chest: [0.24, 0, 0], neck: [0, 0, 0], head: [-0.46, 0, 0], fL: [0.140, 0, 0.110, 0.28, 0], fR: [-0.150, 0, -0.110, -0.34, 0], stiff: true,
            ...both((s, g) => on([g * 0.050, HOOK[1], HOOK[2]], [-0.42 * g, -0.50, 0.76], [-0.76 * g, -0.10, -0.60], HS, { e: [g, 0, -0.4], g: 0.74, ix: 0.62, th: 0.80 })),
            live(S, t) { const q = (t % 4.8) / 4.8, w = q < 0.60 ? ease(q * 10) * ease((0.60 - q) * 10) : 0, a = q * 4.8 * 2.6, pull = q >= 0.60 ? ease((q - 0.62) / 0.08) * (1 - ease((q - 0.86) / 0.12)) : 0; S.R.h[0] += 0.060 * w * sin(a); S.R.h[1] += 0.050 * w * cos(a); S.R.h[2] += 0.030 * w * cos(a); S.L.h[1] += 0.010 * w * sin(a * 0.5); for (const s of "LR") { S[s].h[2] -= 0.045 * pull; S[s].g += 0.14 * pull; } S.hips[2] -= 0.050 * pull; S.chest[0] -= 0.09 * pull; S.head[0] += 0.05 * pull; } },
    },
    acts: { hail: { pose: "hail", face: "hello", secs: 2.4 }, scratch: { pose: "scratch", face: "puzzled", secs: 3.0, in: 0.45 }, pat: { pose: "pat", face: "done", secs: 1.8 }, eh: { pose: "eh", face: "eh", secs: 1.7 }, wave: { pose: "wave", face: "hello", secs: 2.4 } },
};
class Towman extends Townsman {
    chain(thing) { if (this.iron) this.iron.removeFromParent(); this.iron = thing; if (thing) this.socket("propR").add(thing); return this; }
}
export function tuvia() { const p = new Towman(models.fiveTuvia, TUVIA); p.update(0, {}); return p; }
