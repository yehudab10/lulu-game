// features/fivemin/malka.js — MALKA, THE METER MAID (chapter 3, § 2). People.js hands her out.
//   const m = malka(); m.obj; m.update(dt, { walk: 0.9, talk: true }); m.look(point | Object3D); m.feel("calm" | "amused" | "away"); m.pose("write" | "tap" | "thumb" | "wait" | "stand")
//   tap: the pen on the hydrant, which stands 0.44 m to her right and 0.10 m in front of her (its middle; 0.75 m high) · m.act("thumb"): over her left shoulder, "around the corner"
//   m.wear({ pad: false, pen: false }): both hands free · m.tear() → a ticket (a Mesh; put it where you like)
import * as THREE from "three";
import { Folk } from "./acting.js";
import { models } from "../../models.js";
const sin = Math.sin, ease = k => (k = Math.max(0, Math.min(1, k))) * k * (3 - 2 * k);
// (her weight is on one leg; she has stood here before)
const S0 = { hips: [0.018, -0.006, -0.010], turn: [0, 0.04, 0.025], spine: [0.00, 0, -0.03], chest: [0.02, 0, -0.01], neck: [0.02, 0, 0], head: [-0.03, 0, 0.02], fL: [0.078, 0, 0.005, 0.10, 0], fR: [-0.100, 0, 0.070, -0.38, 0] };
const PAD = { h: [0.150, 0.905, 0.165], e: [1, -0.2, -0.7], f: [-0.62, 0.10, 0.76], p: [-0.25, 0.92, -0.30], g: 0.16, th: 0.55 }, PADLOW = { h: [0.262, 0.800, 0.070], e: [0.7, 0, -1], f: [0.02, -0.85, 0.50], p: [-0.98, 0, 0.1], g: 0.45, th: 0.6 };
const PEN = { h: [-0.225, 0.795, 0.080], e: [-0.7, 0, -1], f: [0.02, -0.80, 0.55], p: [0.98, 0, 0.1], g: 0.80, ix: 0.55, th: 0.8 };
const MALKA = {
    name: "Malka", still: "stand", seat: "stand", mood: "calm", eager: 0.75, step: { stride: 0.50, lift: 0.032, bob: 0.010, sway: 0.028, roll: 0.055, wide: 0.066, out: 0.20, long: 0.45 },
    moods: { calm: { smile: 0.16, heavy: 0.12 }, amused: { smile: 0.55, smirk: 0.45, browR: 0.55, browL: 0.15, heavy: 0.10, head: [-0.02, 0, 0.07] },
        // a small look away, so nobody has to feel looked at
        away: { heavy: 0.42, press: 0.25, sad: 0.18, browL: 0.10, browR: 0.10, head: [0.05, 0.42, 0.02] } },
    poses: {
        stand: { ...S0, L: PAD, R: PEN },
        walk: { spine: [0.01, 0, 0], chest: [0.02, 0, 0], neck: [0.02, 0, 0], head: [-0.03, 0, 0], fL: [0.075, 0, 0.02, 0.16, 0], fR: [-0.075, 0, -0.01, -0.16, 0], L: { ...PADLOW, free: true }, R: { ...PEN, free: true } },
        // she writes; now and then she looks up at the plate
        write: { ...S0, chest: [0.07, 0, 0], neck: [0.08, 0, 0], head: [0.17, 0.05, 0.03], L: { ...PAD, h: [0.135, 0.975, 0.175] }, R: { h: [-0.070, 1.078, 0.200], e: [-1, -0.4, -0.4], f: [0.58, -0.30, 0.75], p: [0.42, -0.80, -0.42], g: 0.85, ix: 0.45, th: 0.8 }, live(S, t) { const q = t % 4.2, on = q < 3.1 ? 1 : 0, up = ease((q - 3.1) / 0.3) * (1 - ease((q - 3.85) / 0.3)); S.R.h[0] += on * (0.022 * (q / 3.1 * 2 % 1) + 0.004 * sin(t * 17)); S.R.h[1] += on * 0.0025 * sin(t * 23) + 0.012 * up; S.head[0] -= 0.22 * up; S.head[1] -= 0.18 * up; } },
        // tap, tap: what's that, then?
        tap: { ...S0, hips: [-0.010, -0.008, -0.010], turn: [0, -0.10, 0.02], spine: [0.05, -0.10, 0.09], chest: [0.06, -0.12, 0.10], head: [-0.03, 0.16, -0.14], L: PADLOW, R: { h: [-0.392, 0.890, 0.025], e: [-1, -0.1, -0.7], f: [-0.42, -0.66, 0.40], p: [0.55, -0.55, -0.10], g: 0.82, ix: 0.42, th: 0.8 }, live(S, t) { const q = t % 2.4, a = Math.max(0, sin(Math.min(q, 0.72) / 0.24 * Math.PI)); S.R.h[1] += 0.045 * (q < 0.72 ? a : 0); S.R.h[0] += 0.010 * (q < 0.72 ? a : 0); } },
        // something flat, under a wiper
        slip: { ...S0, spine: [0.08, 0.05, 0], chest: [0.08, 0.05, 0], head: [0.10, 0, 0], L: PADLOW, R: { h: [-0.070, 1.030, 0.430], e: [-1, -0.6, -0.3], f: [0.10, -0.25, 0.96], p: [0.10, -0.95, -0.25], g: 0.35, ix: 0.2, th: 0.4 } },
        // over her shoulder: around the corner, with the truck
        thumb: { ...S0, turn: [0, 0.02, 0.02], chest: [0.00, -0.08, 0], head: [-0.03, -0.06, 0.05], L: PADLOW, R: { h: [-0.255, 1.165, 0.080], e: [-1, -1, 0.2], f: [0.35, 0.90, 0.10], p: [0.40, -0.16, -0.90], g: 1.0, ix: 1.0, th: -0.45 }, live(S, t) { const a = sin(t * 7) * Math.exp(-(t % 2.6) * 1.6); S.R.h[2] -= 0.030 * a; S.R.h[1] += 0.010 * a; } },
        // waiting for him to finish with the excuse: the pad against her, the pen taps on it
        wait: { ...S0, hips: [0.030, -0.010, -0.010], turn: [0, 0.05, 0.045], spine: [-0.01, 0, -0.05], chest: [0.02, 0, -0.02], head: [-0.02, 0, 0.05], L: { h: [0.020, 0.955, 0.215], e: [1, -0.3, -0.5], f: [-0.95, 0.18, 0.05], p: [-0.10, 0.10, -0.99], g: 0.28, th: 0.5 }, R: { h: [-0.135, 0.960, 0.245], e: [-1, -0.3, -0.5], f: [0.80, 0.45, 0.10], p: [0.10, -0.30, -0.95], g: 0.75, ix: 0.40, th: 0.8 }, live(S, t) { const q = t % 1.9; S.R.f[1] += q < 0.5 ? 0.22 * Math.abs(sin(q * 12.6)) : 0; S.hips[0] += 0.006 * sin(t * 0.7); } },
    },
    acts: { thumb: { pose: "thumb", face: "calm", secs: 2.2, in: 0.35 }, tap: { pose: "tap", face: "amused", secs: 2.4, in: 0.40 } },
};
let paper = null;
class Malka extends Folk {
    /** (the pen goes behind the pad while her thumb talks) */
    pose(name, secs) { const had = this.away_; if (name === "thumb" && this.on.pen) { this.away_ = true; this.wear({ pen: false }); } else if (had && name !== "thumb") { this.away_ = false; this.wear({ pen: true }); } return super.pose(name, secs); }
    /** she tears one off: a slip of paper, 0.09 × 0.15 m, flat, its middle in 0 */
    tear() { paper ||= [new THREE.PlaneGeometry(0.09, 0.15).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#f3d5d0", roughness: 0.9, side: THREE.DoubleSide })]; const m = new THREE.Mesh(...paper); m.name = "Ticket"; m.castShadow = true; return m; }
}
export const malka = () => new Malka(models.fiveMalka, MALKA);
