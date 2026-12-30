// features/fivemin/bagelman.js — THE MAN WITH THE UMBRELLA (chapter 6), who sits in the hole of the World's Largest Bagel as if in a park. People.js hands him out; how he's made: 3d/blender/fivemin/bagelman.py.
//   const p = bagelman(); .obj is ON THE SEAT, right under him; he looks along +z, his feet hang 0.40 below it, over the edge. He always sits. The umbrella is open and in his right hand (its top 1.45 above the seat, 1.16 wide).
//   sit: his feet swing a little, he looks where .look() says          about: he looks round by himself, slowly, from one side to the other (drifting in, turning)
//   ask: he leans over a little, his free hand open: one question          thanks: he lifts his hat          bye: his free hand up, not very high, as from a bus
//   act("ask") · act("thanks") · act("bye") come back by themselves; pose(…) stays          moods: calm · polite · asks · thanks · bye
//   wear({ umbrella: false }): without it          p.socket("propR"): where the stick goes through his hand
import { models } from "../../models.js";
import { Folk } from "./acting.js";
import { on, ease } from "./townmen.js";
const sin = Math.sin, HS = 1.04, LOW = 0.47, DZ = 0.205;          // (the poses are written for a chair on the ground, as everybody's are; bend() puts them on the seat)
const STICK = { ...on([-0.300, 0.920, 0.130], [0.16, 0, 1], [0.985, -0.17, -0.155], HS, { e: [-0.8, -1, -0.5] }), rope: undefined };
const KNEE = { h: [0.100, 0.702, 0.075], e: [1, -0.2, -0.5], f: [-0.22, -0.26, 0.94], p: [-0.05, -0.96, -0.28], g: 0.22 };
const SIT = { sit: true, hips: [0, -0.262, -0.205], spine: [0.00, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.03, 0, 0], fL: [0.082, 0.075, 0.275, 0.16, 0.24], fR: [-0.078, 0.070, 0.245, -0.18, 0.28], L: KNEE, R: STICK };
const rests = (S, t) => { S.fL[2] += 0.020 * sin(t * 1.5); S.fR[2] -= 0.020 * sin(t * 1.5); S.fL[4] += 0.06 * sin(t * 1.5 - 0.6); S.fR[4] -= 0.06 * sin(t * 1.5 - 0.6); S.R.h[1] += 0.004 * sin(t * 0.9); };
/** the hat: up at .5 to .9 s, down again from 1.7 */
const lifted = t => ease((t - 0.45) / 0.40) * (1 - ease((t - 1.55) / 0.40));
const DEF = {
    name: "Umbrella", still: "sit", seat: "sit", mood: "calm", eager: 0.6, low: LOW,
    moods: {
        calm: { smile: 0.22, heavy: 0.10, browL: 0.10, browR: 0.10, head: [0, 0, 0] }, polite: { smile: 0.42, browL: 0.35, browR: 0.35, head: [0.02, 0, 0.02] },
        asks: { smile: 0.24, browL: 0.80, browR: 0.80, wide: 0.12, head: [0, 0, 0.07] }, thanks: { smile: 0.80, squint: 0.25, browL: 0.35, browR: 0.35, head: [0.02, 0, 0] }, bye: { smile: 0.60, browL: 0.30, browR: 0.30, head: [0, 0, 0.05] },
    },
    poses: {
        sit: { ...SIT, live: rests },
        about: { ...SIT, live(S, t, p) { rests(S, t); const a = 0.62 * sin(t * 0.55) + 0.10 * sin(t * 1.3); S.head[1] += a * 0.75; S.neck[1] += a * 0.25; S.chest[1] += a * 0.14; } },
        ask: { ...SIT, spine: [0.09, 0, 0], chest: [0.12, 0.05, 0], head: [-0.10, 0, 0.03], L: { h: [0.240, 0.850, 0.170], e: [1, -0.8, -0.4], f: [0.42, 0.10, 0.90], p: [-0.05, 0.96, -0.10], g: 0.16 }, live(S, t) { rests(S, t); S.L.h[1] += 0.030 * ease(t * 3) * (1 - ease((t - 0.5) * 2)); } },
        thanks: { ...SIT, L: { ...on([0.200, 1.640, 0.135], [-0.84, 0.10, -0.53], [0.10, -0.99, 0], HS, { e: [1, -0.5, -0.2], in: "head", g: 0.30, ix: 0.26, th: 0.40 }), rope: undefined }, live(S, t, p) { rests(S, t); const k = p.hat = lifted(t); S.L.h[1] += 0.062 * k; S.L.h[2] += 0.012 * k; const b = ease((t - 0.35) / 0.5) * (1 - ease((t - 1.6) / 0.5)); S.chest[0] += 0.06 * b; S.head[0] += 0.12 * b; } },
        bye: { ...SIT, chest: [0.02, -0.04, 0], L: { h: [0.285, 1.110, 0.170], e: [0.9, -1, -0.1], f: [0.08, 0.98, 0.10], p: [-0.08, -0.10, 0.98], g: 0.10 }, live(S, t) { rests(S, t); const a = sin(t * 3.6); S.L.h[0] += 0.016 * a; S.L.f = [0.08 + 0.17 * a, 0.98, 0.10]; } },
    },
    acts: { ask: { pose: "ask", face: "asks", secs: 2.4 }, thanks: { pose: "thanks", face: "thanks", secs: 2.3, in: 0.45 }, bye: { pose: "bye", face: "bye", secs: 4 } },
};
class Rider extends Folk {
    bend(S) { S.hips[1] -= LOW; S.hips[2] += DZ; for (const s of "LR") { const f = S["f" + s], a = S[s]; f[1] -= LOW; f[2] += DZ; if (!a.in) { a.h[1] -= LOW; a.h[2] += DZ; } } }
    after() { const k = this.cur.name === "thanks" ? this.hat || 0 : 0, h = this.B.hat; if (!h) return; if (k || this.off) { const r = this.G.hat.rest; h.position.set(r.x, r.y + 0.062 * k, r.z + 0.012 * k); } this.off = k; }
}
export function bagelman() { const p = new Rider(models.fiveBagelman, DEF); p.update(0, {}); return p; }
