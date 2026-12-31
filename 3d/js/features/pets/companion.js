// features/pets/companion.js — 🐾 a pet that is WITH someone: the one body used for her own pet (driven by `follow`) and for
// every other player's pet on her screen (driven by `puppet`: a place + a one-letter state from the wire). It owns a rig
// Animal and knows how each kind of pet keeps company:
//   heel   (a dog)     trots a little AHEAD on one side, looks back, comes to her and sits when she stops
//   aloof  (a cat)     follows when it feels like it: lets her get away, then is suddenly there; sits, looks elsewhere
//   hop    (a rabbit)  hops along just behind
//   shoulder (a parrot) rides her shoulder (the caller parents it; this only animates)
// No collisions: it is company, not an obstacle (it steps round HER, `opts.clamp` keeps it in a room; outdoors ground.js › settle is that clamp:
// the ground under it, a deck's edge; `opts.reach` moves the spot it is after to where one can stand, `opts.path` leads it round when there is no straight way).
import * as THREE from "three";
import { makeAnimal } from "./rig.js";
import { SPECIES, SIZE } from "./data.js";
import { Leash } from "./leash.js";

export const STATE = { follow: "w", sit: "s", lie: "l", car: "c", perch: "p", wait: "d", hood: "h", roof: "r" };      // (h / r: up on a car, HIGH below)
export const HIGH = { h: 0.95, r: 1.5 };      // (the wire letters)
const TAU = Math.PI * 2, wrap = a => ((a + Math.PI * 3) % TAU) - Math.PI;
const STYLE = {
    // (the camera walks BEHIND her: a pet is always a good step to the SIDE, never behind her legs)
    heel: { ahead: 2.0, side: 0.95, near: 1.3, sitAfter: 1.1, vmax: 7.5, lag: 0, far: 26 },
    aloof: { ahead: 1.2, side: 0.85, near: 1.45, sitAfter: 0.5, vmax: 6.5, lag: 1.8, far: 12 },
    hop: { ahead: 1.2, side: 0.8, near: 1.2, sitAfter: 1.4, vmax: 5, lag: 0, far: 22 },
    rope: { ahead: 1.1, side: 1.05, near: 1.35, sitAfter: 1e9, vmax: 7, lag: 0, far: 26 },      // (a farm animal on a rope: it stands about, it doesn't sit for her)
    goose: { ahead: 0.7, side: 1.1, near: 1.35, sitAfter: 1e9, vmax: 7, lag: 0, far: 26 },      // (waddles along, stands guard when she stops)
    shoulder: { ahead: 0, side: 0, near: 0, sitAfter: 0, vmax: 0, lag: 0, far: 1e9 },
};
const _v = new THREE.Vector3();
let ROPE = null;
const ropeMat = () => ROPE || (ROPE = new THREE.MeshLambertMaterial({ color: 0xB98A4E, emissive: 0xB98A4E, emissiveIntensity: 0.15 }));

export class Companion {
    /** pet: { sp | species, look, wear } · opts: { wearDefs(wear) → rig wear, tier, remote: true } */
    constructor(pet, opts = {}) {
        this.sp = pet.sp || pet.species; this.look = pet.look; this.def = SPECIES[this.sp];
        this.style = this.sp === "rabbit" ? "hop" : this.def.comes === "home" ? "heel" : this.def.comes;
        this.K = STYLE[this.style] || STYLE.heel;
        this.animal = makeAnimal(this.sp, { look: this.look, wear: opts.wear || null, tier: opts.tier, scale: SIZE[this.sp + "." + this.look] || SIZE[this.sp] || 1 });
        this.group = this.animal.group;
        this.x = 0; this.z = 0; this.y = 0; this.h = 0; this.v = 0;
        this.fresh = true; this.gx = 0; this.gz = 0; this.gy = null;          // (ground.js: just put here · where it last stood, and how high)
        this.state = "follow"; this.stillT = 0; this.side = Math.random() < 0.5 ? 1 : -1; this.sideT = 6; this.lookT = 3; this.lookBack = 0;
        this.lagT = 0; this.going = false; this.busy = null; this.busyT = 0; this.placed = false; this.mood = 0; this.remote = !!opts.remote;
        this.sniffT = 6 + Math.random() * 8; this.sniffing = 0; this.wagT = 0;
    }
    get shoulder() { return this.style === "shoulder"; }
    place(x, z, h) { this.x = x; this.z = z; if (h != null) this.h = h; this.placed = true; this.fresh = true; this.v = 0; this.sync(); }
    sync() { this.group.position.set(this.x, this.y, this.z); this.group.rotation.y = this.h; }
    setMood(m) { this.mood = m; this.animal.mood(m); }
    /** A one-shot the pet does where it stands (a trick, being petted): clip + seconds; the brain waits for it. */
    act(clip, secs, onEnd) { this.busy = clip; this.busyT = secs || (this.animal.clips[clip] && this.animal.clips[clip].dur) || 1.4; this.animal.set(clip, { restart: true, once: true, then: this.state === "sit" || this.state === "wait" ? "sit" : "idle", onEnd }); this.v = 0; }
    /** Walk toward (tx, tz) at up to vmax; → the distance left. (on: it is one point of a longer way, no slowing down for it) */
    goto(tx, tz, vmax, dt, stop = 0.12, on = false) {
        const dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz);
        const want = d < stop ? 0 : on ? vmax : Math.min(vmax, d * 2.6 + 0.25);
        this.v += (want - this.v) * Math.min(1, dt * (want > this.v ? 5 : 9));
        if (d > 1e-4 && this.v > 0.01) {
            const k = Math.min(1, this.v * dt / d); this.x += dx * k; this.z += dz * k;
            this.h += wrap(Math.atan2(dx, dz) - this.h) * Math.min(1, dt * 9);
        }
        return d;
    }
    face(tx, tz, dt, k = 6) { this.h += wrap(Math.atan2(tx - this.x, tz - this.z) - this.h) * Math.min(1, dt * k); }
    /** HER pet, one frame. her: { x, z, h (facing), speed, y? } · opts: { clamp(c) (keep it in a room), wait: { x, z, h }
     *  (stay at a door), calm: true (indoors: no running ahead) } */
    follow(her, dt, opts = {}) {
        const K = this.K, A = this.animal;
        if (this.shoulder) { A.update(dt); return; }
        if (!this.placed) this.place(her.x - Math.sin(her.h) * 1.2, her.z - Math.cos(her.h) * 1.2, her.h);
        const dHer = Math.hypot(her.x - this.x, her.z - this.z);
        if (this.minHer == null) this.minHer = 0.42 + this.animal.scale * 0.12;
        if (opts.wait) {                                                        // by a door: go there, sit, watch the door
            const W = opts.wait, d = this.goto(W.x, W.z, 3.2, dt, 0.15);
            if (d < 0.2) { this.v = 0; this.h += wrap(W.h - this.h) * Math.min(1, dt * 5); this.state = "wait"; if (!this.busy) A.set(this.def.comes === "aloof" ? "lie" : "sit"); A.wag(0); }
            else { this.state = "follow"; A.move(this.v); }
            if (W.look) A.lookAt(W.look);
            return this.finish(dt, opts);
        }
        if (dHer > K.far) { const b = Math.atan2(this.x - her.x, this.z - her.z); this.place(her.x - Math.sin(her.h) * 1.6 + Math.sin(b) * 0.2, her.z - Math.cos(her.h) * 1.6, her.h); }      // (it never gets left behind)
        if (this.busy) { this.busyT -= dt; if (this.busyT <= 0) this.busy = null; A.lookAt(_v.set(her.x, (her.y || 0) + 1.3, her.z)); A.wag(1); return this.finish(dt, opts); }
        const moving = her.speed > 0.35, step = opts.path && opts.path(this);
        if (step) {                                                             // (up a stair after her, round the pool)
            this.sniffing = 0; this.stillT = 0; this.state = "follow"; this.goto(step.x, step.z, Math.min(Math.max(K.vmax, her.speed * 1.2), Math.max(1.8, her.speed * 1.25 + 0.6, dHer * 1.2)), dt, 0.05, true);
            A.move(this.v); A.lookAt(null); return this.finish(dt, opts);
        }
        this.stillT = moving ? 0 : this.stillT + dt;
        this.sideT -= dt; if (this.sideT <= 0 && moving) { this.sideT = 7 + Math.random() * 9; if (Math.random() < 0.35) this.side = -this.side; }
        const fx = Math.sin(her.h), fz = Math.cos(her.h), rx = fz, rz = -fx;
        let tx, tz, vmax = Math.min(K.vmax, Math.max(her.speed * 1.35 + 1.6, dHer * 1.6));      // (far from her → it RUNS to catch up, whatever she is doing)
        if (moving) {
            // (on the leash at a walk it keeps by her side, half a step ahead; the faster she goes the further it gets in front)
            const ahead = opts.calm ? Math.min(K.ahead, 0.4) : this.leash && this.leash.w > 0.5 ? Math.min(K.ahead, 0.75 + her.speed * 0.17) : K.ahead;
            tx = her.x + fx * ahead + rx * K.side * this.side; tz = her.z + fz * ahead + rz * K.side * this.side;
            if (K.lag && false) {                                               // (a cat used to hang back while she walked: it was never in the picture — it wanders only when she stands still)
                if (!this.going) { this.lagT += dt; if (dHer > 2.6 && this.lagT > K.lag) this.going = true; if (dHer > 5.5) this.going = true; }
                if (this.going && dHer < 1.9) { this.going = false; this.lagT = 0; }
                if (!this.going) vmax = 0; else vmax = Math.max(vmax, 4.2);
            }
        } else {
            tx = her.x + fx * 1.1 + rx * K.near * 0.8 * this.side; tz = her.z + fz * 1.1 + rz * K.near * 0.8 * this.side;      // (a step AHEAD and to the side, turned to face her: the camera behind her sees its face)      // (at her SIDE: the camera is behind her)
            if (K.lag) vmax = this.stillT > 0.8 ? (dHer > 2 ? 3.6 : 1.5) : 0;      // (a cat: a beat, then it strolls over to her side — in its own time)
            this.going = false; this.lagT = 0;
        }
        if (opts.reach) { const q = opts.reach(this, tx, tz); tx = q.x; tz = q.z; }
        // a sniff at something on the way (a dog, a rabbit), only at a stroll
        if (this.sniffing > 0) { this.sniffing -= dt; vmax = 0; if (dHer > 4.5 || her.speed > 3.2) this.sniffing = 0; }
        else if (moving && !K.lag && her.speed < 2.6 && !opts.calm) { this.sniffT -= dt; if (this.sniffT <= 0) { this.sniffT = 9 + Math.random() * 14; this.sniffing = 1.6 + Math.random(); } }
        const d = vmax > 0 ? this.goto(tx, tz, vmax, dt, moving ? 0.12 : 0.18) : (this.v += (0 - this.v) * Math.min(1, dt * 9), Math.hypot(tx - this.x, tz - this.z));
        // never inside her (where it is NOW, after its step: with the distance from before it, a dog changing sides was put back every frame
        // and walked the rest of the way half a step from her)
        if (Math.hypot(this.x - her.x, this.z - her.z) < this.minHer) { const a = Math.atan2(this.x - her.x, this.z - her.z); this.x = her.x + Math.sin(a) * this.minHer; this.z = her.z + Math.cos(a) * this.minHer; }
        const arrived = this.v < 0.12;
        if (arrived && !moving) {
            this.face(her.x, her.z, dt, K.lag ? 2 : 6);
            const sit = this.stillT > K.sitAfter;
            this.state = sit ? "sit" : "follow";
            A.set(this.sniffing > 0 ? "sniff" : sit ? (K.lag && this.stillT > 9 ? "lie" : "sit") : "idle");
            A.lookAt(K.lag && Math.sin(this.stillT * 0.6 + this.side) > 0.2 ? null : _v.set(her.x, (her.y || 0) + 1.35, her.z));
            A.wag(K.lag ? 0 : this.stillT < 2.5 ? 0.9 : 0.35 + this.mood * 0.3);
        } else if (arrived && this.sniffing > 0) { this.state = "follow"; A.set("sniff"); A.lookAt(null); A.wag(0.4); }
        else if (arrived) { this.state = K.lag ? "sit" : "follow"; A.set(K.lag ? "sit" : "idle"); A.lookAt(_v.set(her.x, (her.y || 0) + 1.3, her.z)); A.wag(0); }
        else {
            this.state = "follow"; A.move(this.v);
            // a dog ahead looks back at her now and then
            this.lookT -= dt; if (this.lookT <= 0) { this.lookT = 3.5 + Math.random() * 4; this.lookBack = K.ahead > 0 ? 0.9 : 0; }
            if (this.lookBack > 0) { this.lookBack -= dt; A.lookAt(_v.set(her.x, (her.y || 0) + 1.3, her.z)); } else A.lookAt(null);
            A.wag(K.lag ? 0 : 0.45 + this.mood * 0.3);
        }
        return this.finish(dt, opts);
    }
    /** ANOTHER player's pet, one frame: go where the wire says (tx, tz, heading) in the state it says. ground(c, dt) → the height of the ground under it. */
    puppet(tx, tz, th, letter, dt, ground = null) {
        const A = this.animal;
        if (!this.placed || Math.hypot(tx - this.x, tz - this.z) > 12) this.place(tx, tz, th);
        if (this.shoulder || letter === STATE.car || letter === STATE.perch) { A.set(letter === STATE.car ? "ride" : this.shoulder ? "perch" : "idle"); A.update(dt); return; }
        if (this.busy) { this.busyT -= dt; if (this.busyT <= 0) this.busy = null; A.update(dt); this.sync(); return; }
        const fresh = this.fresh; this.goto(tx, tz, 8, dt, 0.1);
        const up = (HIGH[letter] || 0) + (ground ? ground(this, dt) : 0);
        this.y = fresh ? up : this.y + (up - this.y) * Math.min(1, dt * (HIGH[letter] ? 7 : 16)); this.fresh = false;
        if (this.v > 0.15) A.move(this.v);
        else { this.h += wrap(th - this.h) * Math.min(1, dt * 5); A.set(letter === STATE.sit || letter === STATE.wait ? "sit" : letter === STATE.lie ? "lie" : "idle"); A.wag(letter === STATE.sit && !this.K.lag ? 0.4 : 0); }
        A.update(dt); this.sync();
    }
    finish(dt, opts) {
        if (opts && opts.clamp) opts.clamp(this);
        this.animal.update(dt); this.sync();
    }
    /** The wire letter for what it is doing now. */
    get letter() { return this.shoulder ? STATE.perch : this.up ? this.up : this.state === "wait" ? STATE.wait : this.state === "sit" ? (this.animal.clip === "lie" ? STATE.lie : STATE.sit) : STATE.follow; }
    dress(wear) { this.animal.dress(wear); }
    /** A dog's leash to whoever walks it (leash.js), every frame it could be on one; person null = off. */
    walkOn(person, on, dt) {
        const rope = this.style === "rope";
        if (this.sp !== "dog" && !rope) return;
        if (!this.leash) { if (!on || !person) return; this.leash = new Leash(); if (rope) this.leash.mesh.material = ropeMat(); }
        this.leash.update(person, this, on, dt);
    }
    dispose() { if (this.leash) { this.leash.dispose(); this.leash = null; } this.animal.dispose(); }
}
