// features/fivemin/adler.js — MRS. ADLER (season 2), who lives under Lulu and isn't nosy. People.js hands her out; how she's made: 3d/blender/fivemin/adler.py; her things: homethings.js (ready("adler") brings them along).
//   const a = adler(); stand (her hands folded: she has time) · walk · sit (.obj where she'll stand; the seat's front edge 0.02 m behind it; her feet don't quite reach the floor) · wave
//   a.brings("trolley" | "broom" | "chair" | null): what she has with her, and it goes along with her; a.thing: that Object3D. With each its pose, standing or walking:
//      cart: both hands on its bar, the cart in front of her · broom: it stands beside her like a flag · chair: held out before her with both hands, its back away from her. a.brings(null): empty hands (put her chair down yourself: ownChair())
//   press: she leans over and presses it (BUTTON; a.hand steers it), once, 1.2 s          reads: her glasses go on, she bends to it (TAG)          board: a finger up. "I'm on the board."          sleeper: that finger at her temple
//   ear: a hand behind it, her eyes on the ceiling          thump: the broom upward, .thump() is one knock (0.34 s): STRIKE is how high its end gets above .obj (she reaches a ceiling from her chair: .obj on the seat)
//   notme: both hands up, open          seats: "You there. You there." (from one side to the other)          tells: at the table, both hands in the story          minds: her arms crossed
//   wear({ hung: false, worn: true }): her glasses on her nose (reads does it by itself)          moods: pleased (what she looks like) · board · nosy · sleeper · hears · notme · delight · sorts
import { models } from "../../models.js";
import { Folk } from "./acting.js";
import { both, ease } from "./townmen.js";
import { trolley, broom, ownChair, grips, held } from "./homethings.js";
const sin = Math.sin, cos = Math.cos, HS = 0.86;
export const BUTTON = [-0.300, 1.120, 0.300], TAG = [0.120, 0.900, 0.330], STRIKE = 2.18;
const CART = { y: 0.905, z: 0.232 }, STAFF = 0.930, once = (t, a, b) => ease((t - a) / (b - a));
const K0 = { spine: [0.02, 0, 0], chest: [0.05, 0, 0], neck: [0.03, 0, 0], head: [-0.09, 0, 0], fL: [0.056, 0, 0.026, 0.30, 0], fR: [-0.058, 0, -0.010, -0.26, 0] }, KS = both((s, g) => ({ h: [g * 0.226, 0.690, 0.040], e: [g * 0.6, 0, -1], g: 0.32, free: true }));
const FOLDED = { L: { h: [0.082, 0.762, 0.192], e: [1, -0.3, -0.6], f: [-0.88, -0.10, 0.42], p: [-0.10, -0.95, -0.25], g: 0.30 }, R: { h: [-0.072, 0.786, 0.205], e: [-1, -0.3, -0.6], f: [0.90, -0.12, 0.35], p: [0.10, -0.95, -0.25], g: 0.34 } };
const SIT = { sit: true, hips: [0, -0.110, -0.135], spine: [0.02, 0, 0], chest: [0.05, 0, 0], neck: [0.03, 0, 0], head: [-0.08, 0, 0], fL: [0.050, 0.055, 0.155, 0.08, 0.22], fR: [-0.050, 0.050, 0.140, -0.10, 0.26] };
const LAP = { L: { h: [0.078, 0.622, 0.060], e: [1, -0.2, -0.6], f: [-0.86, -0.14, 0.46], p: [-0.10, -0.95, -0.25], g: 0.28 }, R: { h: [-0.070, 0.644, 0.076], e: [-1, -0.2, -0.6], f: [0.88, -0.16, 0.40], p: [0.10, -0.95, -0.25], g: 0.32 } };
const ONE_UP = (h, more) => ({ h, e: [-1, -0.8, -0.1], f: [0.02, 0.98, 0.14], p: [0.55, -0.10, 0.82], g: 0.94, ix: 0.02, th: 0.88, ...more });
const swings = (S, t) => { S.fL[2] += 0.012 * sin(t * 1.7); S.fR[2] -= 0.012 * sin(t * 1.7); };
const ADLER = {
    name: "Adler", still: "stand", seat: "sit", mood: "pleased", eager: 1.05, step: { stride: 0.40, lift: 0.030, bob: 0.010, sway: 0.014, roll: 0.036, wide: 0.044, out: 0.20, long: 0.4 },
    moods: {
        pleased: { smile: 0.44, smirk: 0.22, press: 0.10, heavy: 0.10, browL: 0.34, browR: 0.22, head: [-0.03, 0, 0.03] }, board: { smile: 0.36, smirk: 0.40, heavy: 0.22, browL: 0.85, browR: 0.60, head: [-0.08, 0, -0.04] },
        // (she isn't)
        nosy: { wide: 0.45, smirk: 0.16, press: 0.22, browL: 0.80, browR: 0.95, head: [0.05, 0, 0.10] }, sleeper: { squint: 0.40, press: 0.26, smile: 0.12, mad: 0.18, browL: 0.70, browR: -0.05, head: [0.02, 0, -0.06] },
        hears: { squint: 0.30, press: 0.45, mad: 0.30, browL: 0.55, browR: 0.30, head: [-0.05, 0, 0.05] }, notme: { wide: 0.60, browL: 1.10, browR: 1.10, press: 0.30, frown: 0.12, head: [-0.05, 0, 0.04] },
        delight: { smile: 0.95, laugh: 0.42, squint: 0.50, glad: 0.5, browL: 0.55, browR: 0.55, head: [-0.05, 0, 0.05] }, sorts: { mad: 0.45, smile: 0.12, press: 0.14, squint: 0.12, browL: 0.40, browR: 0.30, head: [-0.03, 0, 0] },
    },
    poses: {
        stand: { ...K0, ...FOLDED }, walk: { ...K0, spine: [0.05, 0, 0], ...KS },
        sit: { ...SIT, ...LAP, live: swings },
        wave: { ...K0, L: KS.L, R: { h: [-0.236, 1.130, 0.150], e: [-1, -0.7, 0], f: [-0.06, 0.98, 0.12], p: [0.08, -0.12, 0.98], g: 0.06 }, live(S, t) { const a = sin(t * 7); S.R.f = [-0.06 + 0.26 * a, 0.97, 0.12]; S.R.h[0] += 0.014 * a; } },
        // ── what she has with her
        cart: { ...K0, spine: [0.04, 0, 0], chest: [0.06, 0, 0], ...both((s, g) => grips(s, [g * 0.082, CART.y, CART.z], [-g, 0.04, 0], [0, -0.96, 0.10], HS, { e: [g, -0.3, -0.9] })) },
        broom: { ...K0, L: { ...KS.L, free: false }, R: grips("R", [-0.255, 0.985, 0.150], [0, 1, 0], [0.93, 0, -0.25], HS, { e: [-0.8, -0.8, -0.6] }) },
        chair: { ...K0, spine: [-0.05, 0, 0], chest: [-0.01, 0, 0], head: [-0.02, 0, 0], ...both((s, g) => ({ h: [g * 0.186, 0.735, 0.205], e: [g, -0.1, -0.7], f: [-0.10 * g, 0.10, 0.98], p: [-0.90 * g, 0.42, 0], g: 0.50, th: 0.05 })) },
        // ── the elevator
        press: { ...K0, hips: [-0.030, -0.008, 0.012], turn: [0, -0.24, 0], spine: [0.12, -0.10, 0.10], chest: [0.12, -0.14, 0.10], neck: [0.02, -0.10, 0], head: [-0.16, -0.24, 0], L: FOLDED.L, R: { h: [BUTTON[0] + 0.026, BUTTON[1] - 0.026, BUTTON[2] - 0.112], e: [-0.5, -1, -0.3], f: [-0.22, 0.22, 0.95], p: [0.10, -0.97, 0.22], g: 0.92, ix: 0.03, th: 0.85 }, live(S, t) { const a = 1 - once(t, 0, 0.38), b = once(t, 0.42, 0.55) * (1 - once(t, 0.72, 0.90)); S.R.h[2] += 0.018 * b - 0.070 * a; S.R.h[0] -= 0.004 * b - 0.016 * a; S.chest[0] += 0.02 * b; } },
        reads: { ...K0, spine: [0.10, 0.06, 0], chest: [0.15, 0.08, 0], neck: [0.10, 0.04, 0], head: [0.12, 0.12, 0.04], L: { h: [0.082, 0.762, 0.192], e: [1, -0.3, -0.6], f: [-0.88, -0.10, 0.42], p: [-0.10, -0.95, -0.25], g: 0.30 }, R: { in: "head", h: [-0.166, 1.100, 0.165], e: [-1, -0.8, 0], f: [0.12, 0.88, 0.02], p: [0.80, -0.12, -0.30], g: 0.55, ix: 0.35, th: 0.60 }, live(S, t) { S.head[1] += 0.05 * sin(t * 1.4); } },
        board: { ...K0, spine: [-0.01, 0, 0], chest: [0.01, 0, 0], head: [-0.12, 0, 0], L: { h: [0.055, 0.772, 0.182], e: [1, -0.3, -0.6], f: [-0.92, 0.02, 0.36], p: [-0.10, -0.92, -0.35], g: 0.30 }, R: ONE_UP([-0.176, 1.045, 0.190]), live(S, t) { S.R.h[1] += 0.022 * Math.exp(-t * 1.6) * Math.abs(sin(t * 6)); } },
        sleeper: { ...K0, head: [-0.05, 0.05, -0.10], L: FOLDED.L, R: { in: "head", h: [-0.214, 1.150, 0.140], e: [-1, -0.8, 0], f: [0.30, 0.94, -0.16], p: [0.86, -0.30, -0.10], g: 0.92, ix: 0.10, th: 0.80 }, live(S, t) { S.R.h[0] += 0.010 * Math.max(0, sin(t * 8)) * Math.exp(-t); } },
        // ── below
        ear: { ...K0, head: [-0.20, 0.30, -0.16], L: FOLDED.L, R: { in: "head", h: [-0.212, 1.108, 0.010], e: [-1, -0.6, -0.2], f: [0.05, 0.92, -0.22], p: [0.55, 0.05, 0.83], g: 0.20 } },
        thump: { ...K0, spine: [-0.04, 0, 0], chest: [-0.06, 0, 0], neck: [-0.06, 0, 0], head: [-0.24, 0, 0], R: grips("R", [-0.020, 1.085, 0.205], [0, 1, 0], [0.60, 0, -0.76], HS, { e: [-1, -0.4, 0] }), L: grips("L", [-0.020, 0.880, 0.205], [0, 1, 0], [-0.60, 0, -0.76], HS, { e: [1, -0.5, -0.2] }), live(S, t, p) { const k = p.knock || 0; for (const s of "LR") S[s].h[1] += 0.120 * k; S.hips[1] += 0.006 * k; S.chest[0] -= 0.03 * k; S.fL[4] = S.fR[4] = 0.10 * k; } },
        // ── company
        notme: { ...K0, spine: [-0.03, 0, 0], head: [-0.08, 0, 0.06], ...both((s, g) => ({ h: [g * 0.205, 0.980, 0.180], e: [g, -0.9, -0.2], f: [0.16 * g, 0.96, 0.10], p: [0.05 * g, -0.10, 0.98], g: 0.04, th: 0.05 })) },
        notmeSit: { ...SIT, head: [-0.08, 0, 0.06], ...both((s, g) => ({ h: [g * 0.205, 0.880, 0.040], e: [g, -0.9, -0.2], f: [0.16 * g, 0.96, 0.10], p: [0.05 * g, -0.10, 0.98], g: 0.04, th: 0.05 })), live: swings },
        seats: { ...K0, head: [-0.10, 0, 0], L: { h: [0.186, 0.792, 0.020], e: [1, 0.1, -0.5], f: [-0.70, -0.30, 0.60], p: [-0.55, -0.20, -0.70], g: 0.40 }, R: { h: [-0.090, 0.985, 0.280], e: [-1, -0.7, -0.1], f: [0, 0.05, 0.99], p: [0.20, -0.97, 0], g: 0.92, ix: 0.02, th: 0.8 }, live(S, t) { const q = (t % 3.2) / 1.6, to = (Math.floor(q) ? -1 : 1) * (1 - 2 * ease((q % 1) / 0.28)), a = 0.62 * -to, j = Math.exp(-(q % 1) * 6); S.chest[1] += 0.30 * a; S.head[1] += 0.45 * a; S.R.h[0] += 0.150 * a; S.R.h[2] -= 0.035 * Math.abs(a); S.R.h[1] += 0.030 * j; S.R.f = [sin(a), 0.05 + 0.2 * j, cos(a)]; } },
        minds: { ...K0, head: [-0.06, 0, 0], L: { h: [-0.060, 0.858, 0.190], e: [1, -0.3, 0], f: [-0.96, 0.18, -0.10], p: [-0.10, -0.40, -0.90], g: 0.30 }, R: { h: [0.066, 0.832, 0.222], e: [-1, -0.3, 0], f: [0.96, 0.16, -0.16], p: [0.10, -0.40, -0.90], g: 0.26 } },
        tells: { ...SIT, L: { h: [0.150, 0.800, 0.110], e: [1, -0.6, -0.4], f: [-0.10, 0.40, 0.90], p: [-0.45, 0.80, -0.30], g: 0.16 }, R: { h: [-0.150, 0.800, 0.110], e: [-1, -0.6, -0.4], f: [0.10, 0.40, 0.90], p: [0.45, 0.80, -0.30], g: 0.16 }, live(S, t) { swings(S, t); const a = sin(t * 2.3), b = sin(t * 3.7 + 1), c = ease(sin(t * 0.9) * 1.5); S.L.h[1] += 0.045 * b; S.L.h[0] += 0.030 * c; S.R.h[1] += 0.050 * a; S.R.h[0] -= 0.040 * c; S.L.f[1] += 0.3 * b; S.R.f[1] += 0.3 * a; S.head[2] += 0.05 * a; S.head[1] += 0.10 * sin(t * 0.8); S.chest[0] += 0.04 * b; } },
    },
    acts: { press: { pose: "press", face: "pleased", secs: 1.3 }, board: { pose: "board", face: "board", secs: 2.4 }, sleeper: { pose: "sleeper", face: "sleeper", secs: 2.4 }, notme: { pose: "notme", face: "notme", secs: 2.2 }, notmeSit: { pose: "notmeSit", face: "notme", secs: 2.2 }, ear: { pose: "ear", face: "hears", secs: 2.6 }, reads: { pose: "reads", face: "nosy", secs: 2.4 }, seats: { pose: "seats", face: "sorts", secs: 3.2 }, wave: { pose: "wave", face: "pleased", secs: 1.8 } },
};
const WITH = { trolley: ["cart", trolley], broom: ["broom", broom], chair: ["chair", ownChair] };
class Neighbor extends Folk {
    brings(what) {
        if (this.thing) { this.thing.removeFromParent(); this.thing = null; } this.with = what || null; if (!what) { if (!this.sitting) this.pose("stand", 0.4); return this; }
        const [pose, make] = WITH[what], o = this.thing = make(); if (what === "broom") this.B.propR.add(held(o, STAFF)); else { this.obj.add(o); if (what === "trolley") o.position.set(0, 0, CART.z + 0.172); else { o.position.set(0, 0.325, 0.345); o.rotation.x = -0.05; } } this.pose(pose, 0.4); return this;
    }
    /** one knock with the end of the stick (in the pose "thump"). hard: 0 … 1 */
    thump(hard = 1) { this.beat = [0, hard]; return this; }
    pose(name, secs) { const r = super.pose(name, secs), on = name === "reads"; if (this.on && !!this.glass !== on) { this.glass = on; this.wear({ hung: !on, worn: on }); } if (this.with === "broom" && this.thing) held(this.thing, name === "thump" ? 0.560 : STAFF); return r; }
    update(dt, o) { const b = this.beat; if (b) { b[0] += dt; this.knock = b[1] * (b[0] < 0.10 ? ease(b[0] / 0.10) : 1 - ease((b[0] - 0.12) / 0.22)); if (b[0] > 0.34) { this.beat = null; this.knock = 0; } } super.update(dt, o); }
}
export function adler() { const p = new Neighbor(models.fiveAdler, ADLER); p.update(0, {}); return p; }
