// features/athome/penfolk.js — WHO'S IN THE STREET AT THREE IN THE MORNING (season 2, chapter 4: 4.5): Lulu and Platz, five neighbors at the wheel of the cars one sees from near, and Ima in her minivan. How they move is not made here: fivemin/platzacts.js, atwheel.js, dawn.js. Everybody farther away: penlook.js › fleet.
import * as THREE from "three";
import * as FOLK from "../fivemin/people.js";
import { neighbor } from "../fivemin/street.js";
import { platz, readyPlatz } from "../fivemin/platz.js";
import { platzDoes } from "../fivemin/platzacts.js";
import { atWheel, curlers, cap } from "../fivemin/atwheel.js";
const V = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), near = (a, b, k) => a + (b - a) * k;
export const needFolk = () => Promise.all([FOLK.ready("lulu", "neighbor", "ima"), readyPlatz()]);
/** where a driver's head is in a car, its own meters; in a higher car it's higher (penlook.js › sitter has the same) */
export const HEAD = [0.37, 1.235, -0.27], UP = { sedan: 0, minivan: 0.16, suv: 0.22, wagon: 0 };
/** a little smaller than on foot: with curlers, too, they fit under a sedan's roof */
const SIZE = 0.92;
/** somebody at the wheel of car `slot` */
class Driver {
    constructor(S, fleet, f) { this.F = fleet; this.f = atWheel(f); if (f.soaked) f.soaked(false); for (const n of ["thighL", "thighR", "shinL", "shinR"]) if (f.B[n]) f.B[n].scale.setScalar(0.03); this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; this.in = new THREE.Group(); this.in.scale.setScalar(SIZE); this.in.add(f.obj); this.g.add(this.in); S.add(this.g); this.slot = -1; f.update(0, {}); f.obj.updateMatrixWorld(true); /* (HEAD is the middle of a head, and the joint is at the neck) */ const c = f.info.headc, b = f.at0.head, h = f.B.head.localToWorld(new V(0, c[1] - b.y, c[2] - b.z)); this.in.position.set(HEAD[0] - h.x, HEAD[1] - h.y - 0.065, HEAD[2] - h.z); this.y = this.in.position.y; this.h0 = 0; }
    into(slot, shape) { if (slot === this.slot) return; if (this.slot >= 0) this.F.full(this.slot); this.slot = slot; if (slot >= 0) { this.F.empty(slot); this.in.position.y = this.y + (UP[shape] || 0); } }
    update(dt, eye, steer = 0) { const g = this.g; if (this.slot < 0) { g.visible = false; return; } this.F.car.getMatrixAt(this.slot, g.matrix); g.matrixWorldNeedsUpdate = true; const e = g.matrix.elements, d = Math.hypot(eye.x - e[12], eye.y - e[13], eye.z - e[14]); g.visible = d < 60; if (!g.visible) return; this.f.steer = near(this.f.steer, cl(steer, -1, 1), 1 - Math.exp(-dt * 6)); this.f.update(dt, {}); }
}
export class Folks {
    constructor(S, fleet, { low = false } = {}) {
        this.S = S; this.t = 0; const L = this.L = FOLK.lulu(), P = this.P = platz(); S.add(L.obj, P.obj); if (L.soaked) L.soaked(false); this.D = platzDoes(P); for (const p of [L, P]) p.obj.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
        // (the first is the man in curlers: he waits on Avenue K the whole time, in the second row, where one sees his face)
        this.man = new Driver(S, fleet, curlers()); this.some = [0, 4, 5, 2].slice(0, low ? 3 : 4).map(i => new Driver(S, fleet, neighbor(i))); this.ima = new Driver(S, fleet, cap(FOLK.ima())); this.all = [this.man, ...this.some, this.ima]; this.pen = null; this.a = new V(); this.b = new V();
    }
    /** she has it: it lies in her right hand and points where the pen points. aim: [aside, up], the way she stands. from, k: where it's held out to her, and how much she still reaches for it there */
    takes() { if (!this.pen) this.pen = this.D.gives(this.S) || null; }
    points(aim, w, from, k = 0) {
        const L = this.L, y = L.obj.rotation.y - aim[0], c = Math.cos(aim[1]), d = this.b.set(Math.sin(y) * c, Math.sin(aim[1]), Math.cos(y) * c), s = L.obj.position, to = [s.x - Math.cos(L.obj.rotation.y) * 0.13 + d.x * 0.40, 1.06 + d.y * 0.36, s.z + Math.sin(L.obj.rotation.y) * 0.13 + d.z * 0.40], [x, y1, z] = k > 0 ? to.map((v, i) => near(v, from[i], k)) : to; L.hand = w > 0.01 ? { x, y: y1, z, w, left: false, g: 0.62 } : null;
        if (this.pen && w > 0.3) { L.obj.updateWorldMatrix(true, true); L.socket("propR").getWorldPosition(this.a); this.pen.position.copy(this.a).addScaledVector(d, 0.045); this.pen.quaternion.setFromUnitVectors(this.b.clone().set(0, 1, 0), d.negate()); this.tip = this.a.clone().addScaledVector(d, -0.10); }
    }
    update(dt, eye, { walk = 0, steers = () => 0 } = {}) { this.t += dt; this.L.update(dt, { walk }); this.D.update(dt, { walk }); for (const d of this.all) d.update(dt, eye, steers(d.slot)); }
    free() { this.D.free && this.D.free(); if (this.ima.f.capped) this.ima.f.capped.dispose(); for (const d of this.all) { d.into(-1); d.g.removeFromParent(); if (d.f.own && d.f.own.dispose) d.f.own.dispose(); } for (const p of [this.L, this.P]) { p.obj.removeFromParent(); if (p.own && p.own.dispose) p.own.dispose(); } if (this.pen) this.pen.removeFromParent(); }
}
