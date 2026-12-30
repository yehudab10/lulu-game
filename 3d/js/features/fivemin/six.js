// features/fivemin/six.js — THE MAN FROM SIX (season 2), who has been bringing a couch up in parts since April. People.js hands him out; how he's made: 3d/blender/fivemin/six.py; the leg: homethings.js (ready("six") brings it along).
//   const m = six(); everything a townsman can do (townmen.js: seat, rise, settle), and wherever he is, the leg is with him: m.leg is that Object3D, and it goes from one place to the next by itself, from pose to pose. m.takes(false): he hasn't got it (that's in 7.3); m.takes(): he has
//   stand · walk: the leg under his left arm          squeeze: sideways past something, the leg upright against him, his stomach in          puffs: bent over, a hand on his knee: a moment          brow: he wipes his forehead
//   leg: "This is a leg." It stands in his right hand beside his face          april: a shrug, his free hand open          looks: he looks at the leg (his eyes find it by themselves)          needs: he holds it before him in both hands and thinks          gives: he holds it out, lying on both hands
//   sit: it leans against his chair, his hands on his knees          eats: the same, a fork goes up and down (.gives(fork))          asleep: he has both arms round it, his cheek against its top (the first thing that has carried him since April)
//   joy, joySit: he begins to cry with joy          wave · waveSit
//   moods: friendly (what he looks like) · puffed · shows · april · looks · thinks · joy · asleep
//   HIS YARMULKE STAYS OFF IN THE KITCHEN (5.8, 5.9, and whenever they're all together there): wear({ kippah: false }). One of the neighbors at that table wears one, the one with the foil dish: one of him, not three. In his own scenes it's as it was accepted. Please don't turn it back on there.
import * as THREE from "three";
import { models } from "../../models.js";
import { Townsman, both, ease } from "./townmen.js";
import { couchLeg, grips, LEG } from "./homethings.js";
const sin = Math.sin, HS = 1.14, UP = new THREE.Vector3(0, 1, 0), V = THREE.Vector3;
/** where the leg is: its foot `at`, pointing along u, going along with the bone `on` (all of it as he stands in the file) or in a hand, `high` above its foot */
const ARM = { on: "chest", at: [0.268, 1.010, 0.330], u: [-0.05, 0.05, -1] }, HANDS = (s, high) => ({ hand: s, high });
const K0 = { spine: [0.02, 0, 0], chest: [0.05, 0, 0], neck: [0.04, 0, 0], head: [-0.09, 0, 0], fL: [0.092, 0, 0.020, 0.24, 0], fR: [-0.092, 0, -0.012, -0.28, 0] };
const UNDER = grips("L", [0.262, 0.978, 0.150], [0.05, -0.05, 1], [0, 1, 0], HS, { e: [0.7, 0, -1], g: 0.52, ix: 0.50, th: 0.40 }), HANG = { h: [-0.302, 0.868, 0.055], e: [-0.6, 0, -1], g: 0.34, free: true }, FREE = { h: [0.302, 0.868, 0.055], e: [0.6, 0, -1], g: 0.34, free: true };
const SIT = { sit: true, hips: [0, -0.228, -0.215], spine: [0.05, 0, 0], chest: [0.09, 0, 0], neck: [0.05, 0, 0], head: [-0.13, 0, 0], fL: [0.112, 0, 0.165, 0.22, 0], fR: [-0.112, 0, 0.135, -0.26, 0], leg: { on: "root", at: [0.395, 0, 0.020], u: [-0.36, 1, -0.27] } };
const KNEES = both((s, g) => ({ h: [g * 0.150, 0.690, 0.080], e: [g, 0.2, -0.6], f: [-0.22 * g, -0.40, 0.88], p: [0, -0.90, -0.42], g: 0.24 }));
const SIDE = 0.95, round = ([x, y, z]) => [x * Math.cos(SIDE) + z * sin(SIDE), y, z * Math.cos(SIDE) - x * sin(SIDE)];          // (turned with him)
const breathes = (S, t, k = 1, r = 3.4) => { const b = sin(t * r); S.chest[0] -= 0.030 * k * b; S.hips[1] += 0.004 * k * b; for (const s of "LR") S[s].h[1] += 0.012 * k * b; S.head[0] += 0.018 * k * b; };
const WIPES = { in: "head", h: [-0.128, 1.402, 0.262], e: [-1, -0.7, 0.1], f: [0.62, 0.78, -0.06], p: [0.10, -0.10, -0.98], g: 0.46, th: 0.50 }, wipes = (S, t) => { S.R.h[0] += 0.016 * sin(t * 5); S.R.h[1] += 0.008 * sin(t * 5 + 1); breathes(S, t, 0.7, 6.5); };
const WAVES = h => ({ h, e: [-1, -0.7, 0], f: [-0.06, 0.98, 0.14], p: [0.10, -0.12, 0.98], g: 0.08 }), waves = (S, t) => { const a = sin(t * 6); S.R.h[0] += 0.030 * a; S.R.f = [-0.06 + 0.24 * a, 0.97, 0.14]; };
const REST = [0.120, 0.650, 0.135], TOWARD = [0.185, 0.980, -0.110], along = k => REST.map((x, i) => x + TOWARD[i] * k), hugs = (S, t) => { const b = sin(t * 1.2); S.chest[0] -= 0.020 * b; S.head[0] += 0.012 * b; };
const SIX = {
    name: "Six", style: { a: "#4e7d4a", b: "#9dbd8b" }, still: "stand", seat: "sit", mood: "friendly", eager: 0.95, sh: 0.465, step: { stride: 0.54, lift: 0.030, bob: 0.012, sway: 0.020, roll: 0.044, wide: 0.070, out: 0.24, long: 0.5 },
    moods: {
        friendly: { smile: 0.50, open: 0.06, sad: 0.10, browL: 0.32, browR: 0.32, head: [-0.02, 0, 0.02] }, puffed: { open: 0.55, sad: 0.42, smile: 0.18, heavy: 0.16, browL: 0.40, browR: 0.40, head: [0.02, 0, 0] },
        shows: { smile: 0.72, wide: 0.22, browL: 0.80, browR: 0.80, head: [-0.03, 0, 0.04] }, april: { smile: 0.42, smirk: 0.24, sad: 0.22, browL: 0.90, browR: 0.60, head: [0, 0, -0.07] },
        looks: { smile: 0.18, press: 0.12, heavy: 0.18, browL: 0.20, browR: 0.36, head: [0.04, 0, 0.03] }, thinks: { smirk: 0.10, oo: 0.22, squint: 0.16, sad: 0.30, browL: 0.75, browR: 0.20, head: [0.05, 0, 0.07] },
        joy: { smile: 0.74, sad: 1.05, squint: 0.55, ee: 0.16, browL: 0.55, browR: 0.55, head: [0.05, 0, 0.05] }, asleep: { blink: 1, smile: 0.34, sad: 0.10, open: 0.08, head: [0, 0, 0] },
    },
    poses: {
        stand: { ...K0, L: UNDER, R: HANG, live(S, t) { breathes(S, t, 0.5); } }, walk: { ...K0, spine: [0.07, 0, 0], L: UNDER, R: HANG },
        // ── the elevator
        squeeze: { ...K0, turn: [0, SIDE, 0], spine: [-0.07, 0, 0], chest: [-0.05, -0.12, 0], neck: [0, -0.36, 0], head: [-0.08, -0.46, 0], fL: [0.070, 0, 0.040, 0.95, 0], fR: [-0.070, 0, -0.030, 0.70, 0], leg: { on: "root", at: round([0.010, 0.745, 0.292]), u: [0, 1, 0] }, L: grips("L", round([0.010, 0.945, 0.292]), [0, 1, 0], round([-0.80, 0, -0.60]), HS, { e: round([1, -0.4, -0.2]) }), R: grips("R", round([0.010, 1.165, 0.292]), [0, 1, 0], round([0.80, 0, -0.60]), HS, { e: round([-1, -0.3, -0.2]) }) },
        leg: { ...K0, chest: [0.03, -0.08, 0], head: [-0.08, -0.06, 0], leg: HANDS("R", 0.170), R: grips("R", [-0.262, 1.235, 0.240], [-0.05, 1, 0.04], [0.55, 0, 0.84], HS, { e: [-1, -0.8, -0.1] }), L: { h: [0.110, 1.170, 0.330], e: [1, -0.7, -0.3], f: [-0.70, 0.30, 0.60], p: [-0.20, 0.90, -0.10], g: 0.14, th: 0.1 }, live(S, t) { breathes(S, t, 0.6); S.R.h[1] += 0.022 * Math.exp(-t * 2) * sin(t * 9); } },
        april: { ...K0, chest: [0.02, 0, 0], head: [-0.09, 0.04, 0.05], L: UNDER, R: { h: [-0.330, 1.060, 0.220], e: [-1, -0.5, -0.4], f: [-0.45, 0.10, 0.88], p: [0.10, 0.97, 0], g: 0.12, th: 0.1 }, live(S, t) { const a = ease(t * 3) * (1 - ease((t - 0.9) * 2)); S.R.h[1] += 0.045 * a; S.L.h[1] += 0.014 * a; S.neck[0] += 0.03 * a; } },
        looks: { ...K0, chest: [0.07, 0.08, 0], neck: [0.05, 0.05, 0], head: [-0.02, 0.05, 0.03], L: UNDER, R: HANG },
        // ── to get his breath
        puffs: { ...K0, hips: [0, -0.050, -0.110], turn: [0.16, 0, 0], spine: [0.26, 0, 0], chest: [0.20, 0, 0], neck: [-0.04, 0, 0], head: [-0.30, 0, 0], fL: [0.125, 0, 0.040, 0.24, 0], fR: [-0.125, 0, 0.010, -0.28, 0], L: grips("L", [0.262, 0.978, 0.150], [0.05, -0.05, 1], [0, 1, 0], HS, { h: [0.258, 0.790, 0.262], e: [0.8, 0, -1], g: 0.52, ix: 0.50, th: 0.40 }), R: { h: [-0.158, 0.560, 0.120], e: [-1, 0.2, -0.4], f: [0.10, -0.60, 0.78], p: [0.05, -0.80, -0.58], g: 0.26 }, live(S, t) { breathes(S, t, 1.5, 5.2); S.R.h[1] -= 0.018 * sin(t * 5.2); } },
        brow: { ...K0, head: [-0.05, 0.04, 0.04], L: UNDER, R: { in: "head", h: [-0.170, 1.545, 0.235], e: [-1, -0.2, 0.3], f: [0.90, 0.36, -0.10], p: [0.15, -0.15, -0.97], g: 0.30 }, live(S, t) { const a = ease(sin(t * 3.2 - 1.2) * 0.5 + 0.5); S.R.h[0] += 0.070 * a - 0.02; breathes(S, t, 0.8); } },
        // ── and then there's a table that needs one
        needs: { ...K0, chest: [0.09, 0, 0], neck: [0.10, 0, 0], head: [0.13, 0, 0.05], leg: HANDS("R", 0.200), R: grips("R", [-0.105, 0.880, 0.310], [0.30, 1, 0.12], [0.80, -0.20, -0.40], HS, { e: [-1, -0.5, -0.3] }), L: grips("L", [-0.026, 1.143, 0.342], [0.30, 1, 0.12], [-0.70, 0.1, -0.60], HS, { e: [1, -0.6, 0], g: 0.62, ix: 0.55 }), live(S, t) { S.head[2] += 0.04 * sin(t * 0.8); } },
        gives: { ...K0, spine: [0.07, 0, 0], chest: [0.08, 0, 0], head: [-0.10, 0, 0], leg: { on: "chest", at: [0.315, 1.080, 0.425], u: [-1, 0.02, 0] }, ...both((s, g) => ({ h: [g * 0.170, 1.030, 0.318], e: [g, -0.8, -0.5], f: [-0.12 * g, 0.12, 0.98], p: [0, 0.98, -0.12], g: 0.34, th: 0.1 })) },
        // ── at the table
        sit: { ...SIT, ...KNEES, live(S, t) { breathes(S, t, 0.4, 2.4); } },
        eats: { ...SIT, spine: [0.09, 0, 0], L: { h: [0.180, 0.790, 0.170], e: [1, -0.2, -0.5], f: [-0.74, -0.10, 0.64], p: [-0.05, -0.98, 0], g: 0.26 }, R: { h: [-0.165, 0.880, 0.215], e: [-1, -0.2, -0.5], f: [0.54, -0.44, 0.70], p: [0.45, -0.50, -0.74], g: 0.80, ix: 0.55, th: 0.8 },
            live(S, t) { const q = t % 5.2, k = ease((q - 0.4) / 0.7) * (1 - ease((q - 1.7) / 0.7)), dip = ease(q / 0.3) * (1 - ease((q - 0.35) / 0.3)), R = S.R, to = [-0.092, 1.165, 0.220], c = ease((q - 1.8) * 4) * (1 - ease((q - 4.4) * 2)); R.h[1] -= 0.050 * dip; R.h[2] += 0.040 * dip; for (let i = 0; i < 3; i++) R.h[i] += (to[i] - R.h[i]) * k; R.f = [0.54 - 0.24 * k, -0.44 + 1.06 * k, 0.70 - 1.30 * k]; R.p = [0.45 + 0.30 * k, -0.50 - 0.10 * k, -0.74 + 0.54 * k]; S.head[0] += 0.13 * dip + 0.05 * k + 0.012 * c * sin(t * 11); } },
        asleep: { ...SIT, hips: [0, -0.236, -0.195], spine: [0.15, 0, -0.03], chest: [0.15, 0, -0.05], neck: [0.12, 0, -0.10], head: [-0.02, -0.06, -0.22], leg: { on: "root", at: REST, u: TOWARD }, L: grips("L", along(0.36), TOWARD, [-0.80, 0, -0.60], HS, { e: [1, -0.5, -0.3], g: 0.66, ix: 0.62, th: 0.4 }), R: grips("R", along(0.17), TOWARD, [0.70, 0, -0.72], HS, { e: [-1, -0.4, -0.2], g: 0.66, ix: 0.62, th: 0.4 }), live: hugs },
        // ── somebody has drawn him how it goes
        joy: { ...K0, chest: [0.08, 0, 0], head: [0.02, 0, 0.04], L: UNDER, R: WIPES, live: wipes }, joySit: { ...SIT, chest: [0.12, 0, 0], head: [0, 0, 0.04], L: KNEES.L, R: WIPES, live: wipes },
        wave: { ...K0, L: UNDER, R: WAVES([-0.312, 1.420, 0.180]), live: waves }, waveSit: { ...SIT, L: KNEES.L, R: WAVES([-0.312, 1.190, -0.040]), live: waves },
    },
    acts: { leg: { pose: "leg", face: "shows", secs: 3 }, april: { pose: "april", face: "april", secs: 2.4 }, looks: { pose: "looks", face: "looks", secs: 2.2 }, puffs: { pose: "puffs", face: "puffed", secs: 3 }, brow: { pose: "brow", face: "puffed", secs: 2.2 }, joy: { pose: "joy", face: "joy", secs: 4 }, joySit: { pose: "joySit", face: "joy", secs: 4 }, wave: { pose: "wave", face: "friendly", secs: 2 }, waveSit: { pose: "waveSit", face: "friendly", secs: 2 } },
};
const _u = new V(), _p = new V(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), RZ = new THREE.Quaternion().setFromAxisAngle(new V(1, 0, 0), Math.PI / 2);
class Upstairs extends Townsman {
    constructor(...a) { super(...a); this.leg = couchLeg(); this.obj.add(this.leg); this.has = true; this.way = 1; this.p0 = new V(); this.q0 = new THREE.Quaternion(); this.carry(0); }
    /** he has the leg with him, or not */
    takes(on = true) { this.has = on; this.leg.visible = on; if (!on) { if (this.leg.parent === this.obj) this.leg.removeFromParent(); } else { this.obj.add(this.leg); this.way = 1; this.carry(0); } return this; }
    gives(o) { if (this.gift && this.gift !== o) this.gift.removeFromParent(); this.gift = o; if (o) this.socket("propR").add(o); return this; }
    pose(name, secs = 0.45) { const was = this.cur && this.cur.name; super.pose(name, secs); if (this.leg && was !== this.cur.name) { if (name === "looks") { this.saw = this.target; this.look(this.leg); } else if (was === "looks") { if (this.target === this.leg) this.look(this.saw || null); } this.p0.copy(this.leg.position); this.q0.copy(this.leg.quaternion); this.way = secs > 0 ? 0 : 1; this.time = secs * 1.1; } return this; }
    carry(dt) {
        if (!this.has || this.leg.parent !== this.obj) return; const L = this.cur.leg || ARM, W = this.world(), q = this.leg.quaternion, p = this.leg.position;
        if (L.hand) { const g = L.hand === "L" ? 1 : -1, w = W["prop" + L.hand]; q.copy(w.q).multiply(RZ); p.set(-0.0070 * g * HS / 0.86, -0.0228, -L.high).applyQuaternion(w.q).add(w.p); }
        else { const w = W[L.on]; q.setFromUnitVectors(UP, _u.set(...L.u).normalize()).premultiply(w.q); p.set(...L.at).sub(this.at0[L.on]).applyQuaternion(w.q).add(w.p); }
        if (this.way < 1) { this.way = Math.min(1, this.way + dt / this.time); const k = ease(this.way); _p.copy(p); _q.copy(q); _r.copy(this.q0).slerp(_q, k); p.set(0, LEG / 2, 0).applyQuaternion(this.q0).add(this.p0); _u.set(0, LEG / 2, 0).applyQuaternion(_q).add(_p); p.lerp(_u, k); q.copy(_r); p.sub(_u.set(0, LEG / 2, 0).applyQuaternion(q)); }          // (it turns about its middle on the way)
    }
    update(dt, o) { super.update(dt, o); if (this.leg) this.carry(dt); }
}
export function six() { const p = new Upstairs(models.fiveSix, SIX); p.update(0, {}); return p; }
