// features/athome/napkin.js — 3.7 AT HOME (season 2, chapter 3; docs/next/home/up.md): storymode.html?storymode=1&athome=napkin. The still picture, night, the lamp: the same as on her first evening (1.11). She sits between a fountain and a fruit basket, the napkin still on her head.
// Across the street the clock shop is dark. One hears the fountain. She takes the napkin off, looks at it, and puts it back on. Nobody says anything. One knock from below.
// There's nothing to do here, and nothing says so. Whoever touches the lamp turns it off and on, as then. No music, no line, no other picture than the two. All its numbers are T.
import * as THREE from "three";
import { Stays, V3, PI, cl, soft } from "./stays.js";
import { hers } from "./chapter.js";
import { Across } from "./across.js";
import { basket, fountain, cap, cloth } from "./presents.js";
import * as X from "../fivemin/sound.js";
import { noise } from "./sound.js";
X.NEEDS.homenapkin = ["room-night", "sleeve", "coat-sleeve", "water-run"];
/** Seconds: she sits · the shop · she sits · her hand goes up, and down with it · she looks at it · and up again · then nothing · the stove, and nobody there · the knock · then nothing */
export const T = { sits: 4.6, shop: 3.6, back: 1.6, off: 1.5, looks: 3.6, on: 1.6, still: 1.6, stove: 1.7, after: 2.2 };
const OUT = { fL: [0.070, 0.41, 0.650, 0.1, 0.75], fR: [-0.070, 0.42, 0.630, -0.1, 0.75] };
/** her hands: in her lap · one up at the napkin · both holding it before her */
const LAP = { spine: [0.05, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [0.03, 0, 0], L: { h: [0.075, 0.665, 0.27], e: [1, -0.4, -0.5], f: [-0.8, -0.1, 0.55], p: [0, -1, 0], g: 0.35 }, R: { h: [-0.075, 0.68, 0.285], e: [-1, -0.4, -0.5], f: [0.8, -0.1, 0.55], p: [0, -1, 0], g: 0.35 } };
const UP = { ...LAP, chest: [0.0, 0, 0], head: [0.10, 0, 0.03], R: { h: [-0.105, 1.40, 0.09], e: [-1, 0.1, 0.1], f: [0.45, 0.85, -0.1], p: [0.8, -0.4, 0], g: 0.7, th: 0.7 } };
const HOLDS = { ...LAP, head: [0.27, 0, 0], L: { h: [0.115, 0.830, 0.35], e: [1, -0.8, -0.3], f: [-0.25, 0.75, 0.6], p: [-0.7, 0, 0.5], g: 0.75, th: 0.8 }, R: { h: [-0.115, 0.830, 0.35], e: [-1, -0.8, -0.3], f: [0.25, 0.75, 0.6], p: [0.7, 0, 0.5], g: 0.75, th: 0.8 } };
export const need = () => Promise.all([import("./settle.js"), X.load("homenapkin")]);
export const open = o => hers({ ...o, make: Napkin });
export class Napkin extends Stays {
    constructor(o) { super({ ...o, hour: 1 }); }
    sets() {
        this.shows(22, 20);
        const D = this.L.def.poses, own = this.R.own; for (const [n, p] of Object.entries({ lap: LAP, nup: UP, napholds: HOLDS })) { D[n] = { ...D.sit, ...p }; D[n + "Legs"] = { ...D.sit, ...p, ...OUT }; } this.A = new Across().shut(true, true); this.sits(); this.L.pose("lap" + this.pose_, 0);
        const s = this.sat_, me = this.life.p, a = s ? s.ry + (this.life.U.face || 0) : 0, at = (u, v) => [me.x + u * Math.cos(a) + v * Math.sin(a), me.z - u * Math.sin(a) + v * Math.cos(a)], w = innerWidth >= innerHeight, F = this.F = fountain(own), B = basket(own), long = s && s.kind === "couch" ? s.box.max.x : 0, q = this.lamp_ && this.lamp_.p.x < me.x ? 1 : -1;          /* (the fountain on the side where the lamp isn't) */
        const deep = s ? Math.abs(s.box.max.x * Math.cos(s.ry)) + Math.abs(s.box.max.z * Math.sin(s.ry)) : 0.3, inn = (g, r, y) => (x, z) => (x - me.x) * g > 0 && Math.abs(x - this.mid) + r < this.half(y, z) && (z > me.z || Math.abs(x - (s ? s.p.x : me.x)) > deep + r * 0.3);
        /* upright she's in the very middle, and on either side of her one of them, all of it in the picture and none of it behind her or behind what she sits on (where there's hardly any room: a little of it over the edge). (Which way she faces doesn't matter: g is the side one sees.) */
        this.alone_ = true; this.middle(me.x, false); const side = Math.cos(a) < 0 ? -1 : 1, put = (o, g, r, y, v) => (w || ![0.02, -0.10].some(k => this.place(o, [[me.x + g * 0.70, me.z + 0.35]], r, 0, inn(g, r + k, y)))) && this.place(o, [at(g * side * v, 0.72), at(-g * side * v, 0.72)], r);
        put(F.obj, q * side, 0.34, 0.5, w ? 1.05 : 0.80); if (long > 0.86) { const [x, z] = at(-q * Math.min(0.62, long - 0.34), 0.04); B.position.set(x, (s.piece && s.piece.seat || 0.44) + 0.012, z); B.rotation.y = a + q * 0.3; this.set.add(B); } else put(B, -q * side, 0.29, 0.3, 0.8);
        this.blooms(w ? 7 : 5); this.potsOn(3); this.cap = cap(own); this.cloth = cloth(own); this.set.add(this.cap); this.set.add(this.cloth); this.worn = 1; this.ear = X.mouth();
    }
    script() {
        return async () => {
            const L = this.L, P = this.pose_; await this.wait(T.sits); this.looks(this.A); await this.wait(T.shop); this.looks(null); await this.wait(T.back);
            this.soft_("coat-sleeve", 0.35); L.pose("nup" + P, T.off * 0.42); await this.wait(T.off * 0.46); this.worn = 0; this.soft_("sleeve", 0.4); L.pose("napholds" + P, T.off * 0.5); await this.wait(T.off * 0.54); this.worn = 2; L.look(this.cloth); await this.wait(T.looks);
            L.look(null); this.worn = 0; L.pose("nup" + P, T.on * 0.5); this.soft_("sleeve", 0.35); await this.wait(T.on * 0.56); this.worn = 1; this.press = 0.35; L.pose("lap" + P, T.on * 0.5); await this.wait(T.still + T.on * 0.44); this.corner(this.kitchen); await this.wait(T.stove); this.below(1.0); await this.wait(T.after); this.ends();
        };
    }
    soft_(n, v) { if (!this.ear.play(n, { vol: v })) noise(0.12, 0.02, 900); }
    /** the napkin: on her head · in her hand on its way · held before her by its corners */
    every(dt) {
        const m = this.ear; m.tick(); m.to("room-night", 0.35, { tc: 0.8 }); m.to("water-run", this.seen ? 0.05 : 0.13, { tc: 0.5, hz: 2600 }); this.F.tick(this.t, dt, this.seen ? null : this.fx); const L = this.L, W = L.world(), O = L.obj, w = this.worn; O.updateMatrixWorld(true); this.cap.visible = w < 2; this.cloth.visible = w === 2; this.press = Math.max(0, (this.press || 0) - dt);
        if (w === 1) { const c = L.info.headc, a = L.at0.head, y = 0.205 - 0.02 * Math.sin(this.press / 0.35 * PI); _v.set(c[0] - a.x, c[1] + y - a.y, c[2] - 0.01 - a.z).applyQuaternion(W.head.q).add(W.head.p); O.localToWorld(_v); this.cap.position.lerp(_v, this.from_ ? 1 - Math.exp(-dt * 18) : 1); this.cap.quaternion.copy(O.quaternion).multiply(W.head.q).multiply(_q.setFromEuler(_e.set(-0.05, 0, 0.04))); this.cap.scale.setScalar(1); this.from_ = false; }
        else if (w === 0) { _v.copy(W.handR.p); O.localToWorld(_v); _v.y -= 0.05; this.cap.position.lerp(_v, 1 - Math.exp(-dt * 16)); this.cap.scale.x = this.cap.scale.z += (0.62 - this.cap.scale.x) * (1 - Math.exp(-dt * 9)); this.cap.quaternion.slerp(_q.setFromEuler(_e.set(0.5, 0, 0.3)), 1 - Math.exp(-dt * 6)); this.from_ = true; }
        else { _v.copy(W.handR.p).add(W.handL.p).multiplyScalar(0.5); _v.z += 0.035; _v.y += 0.02; O.localToWorld(_v); this.cloth.position.copy(_v); this.cloth.quaternion.copy(O.quaternion).multiply(_q.setFromEuler(_e.set(-0.62, 0, 0))); this.cloth.scale.set(0.25, 0.24, 0.24); }
        if (this.t > 0.3 && this.L.act_ == null) { /* (she blinks, she breathes: that's all) */ } void cl; void soft;
    }
    away() { this.ear && this.ear.stop(); this.A && this.A.free(); X.free("homenapkin"); }
}
const _v = new V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
