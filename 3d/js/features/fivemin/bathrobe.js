// features/fivemin/bathrobe.js — THE MAN IN THE BATHROBE: a neighbor out on the street at night (chapters 1 and 6, street.js), and in season 2 the one with the trumpet. People.js hands him out; how he's made: 3d/blender/fivemin/bathrobe.py.
//   const b = bathrobe(); as he comes he's wet through: b.soaked(false) indoors. On the street: stand · walk · listen · shade · cat · wade, hold, down (wading.js) · sit (a low seat: the bus)
//   With his trumpet: await ready("bathrobe", "homeThings"); b.takes(trumpet()) (carry.js): it goes along with him, from pose to pose, by itself; b.takes(null): without. .gives(fork): something in his right hand
//   door: the elevator opens, it's in his hands before him (mood seen)          play · high (over the roofs, a signal) · playSit (for one person): it's at his lips, his fingers and cheeks go (moods plays, soft: his eyes shut)          hides: behind his back, and he rises on his toes (nothing)
//   asks: "Is anybody sitting there?" (asks)          tray: before him on both hands          push: one finger, a little push up (helps; b.hand says where)          pocket: that hand's in his pocket (wasntme)
//   chair: at a table, on a seat 0.465 high, .obj where his feet are: the trumpet on his knees          eats: the same, a fork (eats)          tells: he shows how big, and every time it's bigger (tells)
//   HIS YARMULKE STAYS OFF IN THE KITCHEN (5.8, 5.9, and whenever they're all together there): wear({ kippah: false }). One of the neighbors at that table wears one, the one with the foil dish: one of him, not three. In his own scenes it's as it was accepted. Please don't turn it back on there.
import { models } from "../../models.js";
import { inWater } from "./wading.js";
import { Neighbor } from "./street.js";
import { grips } from "./homethings.js";
import { carrying, onIt } from "./carry.js";
import { both, ease } from "./townmen.js";
const sin = Math.sin;
const M0 = { spine: [-0.05, 0, 0], chest: [0.04, 0, 0], neck: [0.05, 0, 0], head: [-0.04, 0, 0], fL: [0.050, 0, 0.030, 0.38, 0], fR: [-0.050, 0, -0.010, -0.38, 0] }, OVER = { h: [0.045, 1.215, 0.285], e: [1, -0.8, -0.1], f: [-0.75, 0.50, 0.12], p: [-0.2, 0, -1], g: 0.75, th: 0.6 }, SIDE = { h: [-0.385, 0.900, 0.060], e: [-0.6, 0, -1], g: 0.35, free: true };
// ── the trumpet: at his lips it goes along with his head; the left hand holds it, three fingers of the right one play
const HS = 1.14, MOUTH = [0, 0.090, -0.232], held = { hand: "R", u: [0, 0, 1], v: [0.766, 0.643, 0], by: [0, 0.056, -0.092] }, heldL = { ...held, hand: "L", v: [-0.766, 0.643, 0] };
const lips = (u, on = "head", at = [0, 1.577, 0.188]) => ({ on, at, by: MOUTH, u, v: [0, 1, 0.12] });
const minus = (a, f, k, up = 0) => { const n = Math.hypot(...f); return a.map((x, i) => x - f[i] / n * k + (i === 1 ? up : 0)); };
/** both hands on it, wherever it is: h, how it lies */
const plays = h => { const up = onIt({ ...h, at: [0, 0, 0], by: [0, 0, 0] }, [0, 1, 0]), f = [0.84, 0.10, 0.44]; return { has: h, L: { in: "head", ...grips("L", onIt(h, [0, 0.046, 0.000]), up, [-1, 0, 0], HS, { e: [0.8, -1.5, -0.1] }) }, R: { in: "head", h: minus(onIt(h, [0, 0.136, 0]), f, 0.120, 0.022), e: [-0.6, -1.7, -0.05], f, p: [0.20, -0.96, -0.12], g: 0.34, ix: 0.30, th: 0.75 } }; };
/** the notes: his fingers, his cheeks, and the bell goes up and down a little with him */
const blows = (n, k = 1) => (S, t, p) => { const a = Math.max(0, sin(t * n)), b = Math.max(0, sin(t * n * 0.63 + 1.7)), long = 0.5 + 0.5 * sin(t * 1.35 - 1.2); S.R.ix = 0.22 + 0.26 * a; S.R.g = 0.28 + 0.24 * b; S.head[0] -= 0.055 * k * long; S.chest[0] -= 0.035 * k * long; S.turn[1] += 0.05 * k * sin(t * 0.8); const m = p.face_ && p.face_.mood; if (m && m.puff !== undefined) m.puff = k * (0.62 + 0.38 * long); };
const CHAIR = { sit: true, hips: [0, -0.306, -0.215], spine: [0.00, 0, 0], chest: [0.06, 0, 0], neck: [0.05, 0, 0], head: [-0.08, 0, 0], fL: [0.075, 0, 0.215, 0.26, 0], fR: [-0.075, 0, 0.195, -0.28, 0] };
const KNEES = { on: "root", at: [-0.015, 0.732, 0.125], by: [0, 0.058, 0], u: [-1, 0.03, 0.14], v: [0, 0.10, 1] };
const LAID = { h: [0.165, 0.822, 0.060], e: [1, -0.1, -0.4], f: [-0.72, -0.24, 0.62], p: [-0.10, -0.95, -0.20], g: 0.36, th: 0.3 }, LAIDR = { h: [-0.185, 0.822, 0.070], e: [-1, -0.1, -0.4], f: [0.62, -0.24, 0.70], p: [0.10, -0.95, -0.20], g: 0.36, th: 0.3 };
const DOOR = { on: "chest", at: [-0.020, 1.225, 0.385], by: [0, 0.055, 0], u: [-0.80, -0.16, 0.60], v: [0, 1, 0] }, TRAY = { on: "chest", at: [0, 1.150, 0.455], by: [0, 0.058, 0.02], u: [-1, 0, 0], v: [0, 0.25, 1] }, BEHIND = { on: "chest", at: [0, 1.045, -0.285], by: [0, 0.058, 0.026], u: [1, 0.03, 0], v: [0, 0.2, -1] };
const fork = (S, t) => { const q = t % 5.6, k = ease((q - 1.5) / 0.7) * (1 - ease((q - 2.7) / 0.7)), dip = ease(q / 0.3) * (1 - ease((q - 1.35) / 0.4)), R = S.R, to = [-0.105, 1.205, 0.205], c = ease((q - 2.8) * 4) * (1 - ease((q - 5.0) * 2)), tw = dip * sin(q * 13); R.h[1] -= 0.045 * dip; R.h[2] += 0.035 * dip; R.h[0] += 0.010 * tw; for (let i = 0; i < 3; i++) R.h[i] += (to[i] - R.h[i]) * k; R.f = [0.54 - 0.24 * k, -0.44 + 1.06 * k, 0.70 - 1.30 * k]; R.p = [0.45 + 0.30 * k + 0.25 * tw, -0.50 - 0.10 * k, -0.74 + 0.54 * k]; S.head[0] += 0.12 * dip + 0.05 * k + 0.012 * c * sin(t * 10); };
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
        // ══ season 2, with his trumpet (it hangs in his right hand when a pose says nothing about it) ══
        // the elevator doors open: he was about to
        door: { ...M0, chest: [0.02, 0, 0], head: [-0.05, 0, 0.03], has: DOOR, L: grips("L", onIt(DOOR, [0, 0.050, 0]), [0, 1, 0], [-0.75, 0, -0.55], HS, { e: [1, -0.9, -0.1] }), R: grips("R", onIt(DOOR, [0, 0.058, 0.105]), [0.80, 0.16, -0.60], [0, 0.95, -0.2], HS, { e: [-1, -0.8, -0.2], g: 0.66, ix: 0.62, th: 0.5 }) },
        play: { ...M0, spine: [-0.07, 0, 0], ...plays(lips([0, -0.08, 1])), live: blows(9) },
        // over the roofs, for the whole street
        high: { ...M0, spine: [-0.12, 0, 0], chest: [-0.06, 0, 0], neck: [-0.02, 0, 0], head: [-0.20, 0, 0], ...plays(lips([0, 0.02, 1])), live: blows(6, 1.15) },
        // the broom. He has never had a trumpet
        hides: { ...M0, spine: [-0.07, 0, 0], chest: [0.02, 0, 0], has: BEHIND, L: { h: [0.205, 1.055, -0.215], e: [1, 0, -0.5], f: [-0.86, -0.12, -0.42], p: [-0.35, 0.2, 0.9], g: 0.75, th: 0.5 }, R: { h: [-0.205, 1.055, -0.215], e: [-1, 0, -0.5], f: [0.86, -0.12, -0.42], p: [0.35, 0.2, 0.9], g: 0.75, th: 0.5 }, live(S, t) { S.hips[1] += 0.010 * Math.max(0, sin(t * 2.2)); S.fL[4] = S.fR[4] = 0.13 * Math.max(0, sin(t * 2.2)); } },
        // like something that might spill
        tray: { ...M0, chest: [0.07, 0, 0], head: [-0.03, 0, 0], has: TRAY, L: { h: [0.150, 1.075, 0.345], e: [1, -0.8, -0.3], f: [-0.25, 0.10, 0.96], p: [0, 0.98, -0.12], g: 0.20, th: 0.1 }, R: { h: [-0.150, 1.075, 0.345], e: [-1, -0.8, -0.3], f: [0.25, 0.10, 0.96], p: [0, 0.98, -0.12], g: 0.20, th: 0.1 } },
        // "Is anybody sitting there?"
        asks: { ...M0, turn: [0, 0.10, 0], spine: [0.02, 0, 0], chest: [0.10, 0.10, 0], head: [-0.06, -0.04, 0.10], R: SIDE, L: { h: [0.395, 1.115, 0.235], e: [1, -0.8, -0.4], f: [0.62, 0.02, 0.78], p: [-0.12, 0.98, 0.05], g: 0.12, th: 0.1 }, live(S, t) { const a = ease(t * 3) * (1 - ease((t - 0.8) * 2.5)); S.L.h[1] += 0.03 * a; S.head[0] += 0.05 * a; } },
        // a little push back up, with one finger. Then the hand goes where it came from
        push: { ...M0, hips: [0, -0.015, -0.080], turn: [0.10, 0, 0], spine: [0.20, 0, 0], chest: [0.16, 0, 0], neck: [0.02, 0, 0], head: [-0.08, 0, 0.04], has: heldL, L: { h: [0.385, 0.905, 0.060], e: [0.6, 0, -1], g: 0.80, ix: 0.78, th: 0.6 }, R: { h: [-0.120, 1.030, 0.480], e: [-1, -0.7, -0.2], f: [0.12, 0.20, 0.97], p: [0.25, -0.95, 0.15], g: 0.84, ix: 0.04, th: 0.7 }, live(S, t) { const a = ease((t - 0.5) * 2.2) * (1 - ease((t - 1.5) * 2)); S.R.h[1] += 0.055 * a; S.R.h[2] += 0.020 * a; S.R.f = [0.12, 0.20 + 0.25 * a, 0.97]; } },
        pocket: { ...M0, has: heldL, L: { h: [0.385, 0.905, 0.060], e: [0.6, 0, -1], g: 0.80, ix: 0.78, th: 0.6 }, R: { h: [-0.218, 0.985, 0.262], e: [-1, 0.1, -0.7], f: [0.05, -0.96, -0.24], p: [0.55, 0.10, -0.80], g: 0.30, th: 0.3 } },
        // at the table. The trumpet lies on his knees
        chair: { ...CHAIR, has: KNEES, L: LAID, R: LAIDR }, eats: { ...CHAIR, spine: [0.05, 0, 0], has: KNEES, L: LAID, R: { h: [-0.175, 0.985, 0.190], e: [-1, -0.2, -0.5], f: [0.54, -0.44, 0.70], p: [0.45, -0.50, -0.74], g: 0.80, ix: 0.55, th: 0.8 }, live: fork },
        playSit: { ...CHAIR, spine: [-0.03, 0, 0], head: [-0.02, 0, 0], ...plays(lips([0, -0.16, 1])), live: blows(5, 0.7) },
        // what nobody can hear, and then the whole table laughs: every time he shows it, it's bigger
        tells: { ...CHAIR, spine: [0.04, 0, 0], has: KNEES, ...both((s, g) => ({ h: [g * 0.130, 1.030, 0.170], e: [g, -0.7, -0.4], f: [0.05 * g, 0.42, 0.90], p: [-0.98 * g, 0, 0.10], g: 0.10, th: 0.1 })), live(S, t) { const n = Math.min(3, Math.floor(t / 1.7)), k = (n + ease((t / 1.7 - n) * 3)) / 4, j = 0.012 * sin(t * 8); for (const [s, g] of [["L", 1], ["R", -1]]) { S[s].h[0] += g * 0.190 * k; S[s].h[1] += 0.09 * k + j; } S.chest[1] += 0.10 * sin(t * 0.9); S.head[1] += 0.16 * sin(t * 0.9); } },
    },
    moods: {
        plays: { puff: 1, press: 0.42, oo: 0.28, browL: 0.75, browR: 0.75, heavy: 0.18, head: [0, 0, 0] }, soft: { puff: 0.8, press: 0.42, oo: 0.26, blink: 0.94, sad: 0.30, browL: 0.55, browR: 0.55, head: [0, 0, 0.05] },
        seen: { wide: 0.75, browL: 0.95, browR: 0.95, press: 0.35, puff: 0.35, head: [0, 0, 0] }, nothing: { smile: 0.42, press: 0.35, browL: 1, browR: 1, eyes: [0.16, 0.30], head: [-0.09, 0.03, 0.05] },
        asks: { smile: 0.46, open: 0.08, browL: 0.90, browR: 0.90, sad: 0.15, head: [0, 0, 0] }, helps: { smirk: 0.30, squint: 0.24, browL: 0.45, browR: 0.10, head: [0.02, 0, 0] }, wasntme: { smirk: 0.45, smile: 0.25, browL: 0.70, browR: 0.70, eyes: [0.24, 0.14], head: [-0.04, 0.04, 0] },
        eats: { smile: 0.40, press: 0.25, heavy: 0.20, browL: 0.25, browR: 0.25, head: [0, 0, 0] }, tells: { smile: 0.62, wide: 0.30, browL: 0.80, browR: 0.60, head: [0, 0, 0.03] },
    },
    acts: { listen: { pose: "listen", face: "doubt", secs: 2.4 }, shade: { pose: "shade", secs: 3 }, cat: { pose: "cat", face: "surprised", secs: 3, in: 0.6 }, hides: { pose: "hides", face: "nothing", secs: 3.2, in: 0.25 }, asks: { pose: "asks", face: "asks", secs: 2.6 }, push: { pose: "push", face: "helps", secs: 2.6, in: 0.4 }, pocket: { pose: "pocket", face: "wasntme", secs: 4 } },
};
class Player extends carrying(Neighbor, { rest: held, mid: [0, 0.06, 0.03] }) {
    gives(o) { if (this.gift && this.gift !== o) this.gift.removeFromParent(); this.gift = o; if (o) this.socket("propR").add(o); return this; }
    /** it hangs in his right hand, or, when that one has something to do, in his left */
    lies() { return this.cur.R.free ? held : heldL; }
    bend(S) { super.bend(S); if (!this.has || this.cur.has) return; const s = this.cur.R.free ? "R" : "L", g = s === "L" ? 1 : -1; S[s] = { h: [g * 0.405, 0.900, 0.060], e: [g * 0.6, 0, -1], free: true, g: 0.80, ix: 0.78, th: 0.6 }; }
}
export const bathrobe = () => new Player(models.fiveBathrobe, MAN);
