// features/athome/two.js — TEST 2: the small front, the still picture, a finger, and back. One scene for all of it: the room is one.js' room, unchanged, and the rest (around.js) stands round it, K times as
// large as life. So the cut from the house to the room is only the lens that jumps, and the picture after the cut IS the still picture.
//   hook  she stands before it · swing  the front opens; when it passes the lens: cut · still  the picture; Lulu sits there and does nothing · hand  whatever is pointed at comes up, and is held · back  … · end · close  her face, and what she has between two fingers
import * as THREE from "three";
import { rumble, glyph } from "../../input.js";
import * as HUD from "../../hud.js";
import { tone, noise } from "./sound.js";
import * as F from "../fivemin/neighbors.js";
import { Still, STILL, shot, isWide } from "./still.js";
import { start, furniture, lampLight, spots } from "./one.js";
import { CX, PLACES, FRONT } from "./place.js";
import { makeAround, pegShape, under, HOUSE } from "./around.js";
import { armOnly, TIPS } from "./hand.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k, UP = new V(0, 1, 0);
/** Seconds. alone: nobody touches anything · near: how large her arm is while it's all one sees of her (12 = the hand is as large as the couch, and the sleeve is in the picture with it); she's K times life size
 *  once the lens is out of the room, the grip stays where it is · fore: which way her forearm goes from the wrist then, upright / lying down: up out of the picture, so that neither the room nor whoever sits on the couch
 *  is behind it · grown, turned: over which part of the way back · end: how far away the lens stops, upright / lying down · last: how long before the last picture · peg: over which stretch the one on the couch turns to wood, in dots */
export const T2 = { alone: { hook: 9, still: 7 }, swing: 1.5, cut: 0.62, reach: 0.85, hold: 2.3, back: 7.5, near: 12, fore: [[0.05, 0.62, 0.78], [0.42, 0.60, 0.68]], grown: 0.36, turned: 0.22, end: [140, 98], last: 2.4, turn: -0.6, rise: 0.10, peg: [13, 19] };
/** The wrist, as she stands there: in her own meters, before her; how she bends once the lens is out. */
const WRIST = [-0.17, 1.08, 0.33];

export class Two {
    constructor({ at = "hook", floor = 0 } = {}) {
        const { set, R, place } = start(); Object.assign(this, { set, R, place }); this.cam = set.camera; this.cam.far = 900; this.cam.updateProjectionMatrix(); this.lamp = lampLight(set); this.t = 0; this.pt = 0; this.min = 9;
        this.still = new Still({ camera: this.cam, scene: set.scene, stops: CX, places: PLACES, on: { touch: h => this.touch(h) } }); this.still.room = () => { this.still.k = 0; this.still.from = this.still.x; this.still.to = this.still.marks[this.still.at]; this.touch({}); return false; };
        this.still.swap = () => false; this.things = furniture(R).map(o => this.still.add(Object.assign({ at: [0, 0, 0] }, o))); this.spots = spots(set, R, this.still.things); const c = this.couch = this.get("couch");
        // the one on the couch: she sits as she always sits. She doesn't do anything
        const L = this.L = F.lulu(); c.g.add(L.obj); L.obj.position.set(0, 0.03, 0.06); L.pose("sit", 0); this.settle = 20; const peg = this.peg = new THREE.Mesh(R.own(pegShape()), R.own(new THREE.MeshStandardMaterial({ color: "#86694E", roughness: 0.8 }))); peg.position.set(0, 0.42, 0.02); peg.scale.set(0.95, 0.72, 0.95); peg.castShadow = peg.receiveShadow = true; peg.visible = false; c.g.add(peg);
        // everything else
        this.floor = under(floor || new URLSearchParams(location.search).get("floor")); this.around = makeAround(R, this.floor); const B = this.B = F.lulu(); this.big = new THREE.Group(); this.big.add(B.obj); set.add(this.big); this.pose(); B.pose("athomeReach", 0); this.grip = new V(); this.wrist = new V(); this.s = HOUSE.K; this.stand(this.couch); this.phase = ""; this.stood = 1; this.go(at);
        this.tap = () => { this.tapped = true; }; this.still.el.addEventListener("pointerdown", this.tap);
    }
    get(id) { return this.things.find(T => T.id === id); }
    pose() {
        const P = this.B.def.poses, S0 = P.stand, me = this; P.athomeReach = { ...S0, stiff: true, live(S, t, p) { if (p !== me.B || !me.want) return; const b = me.bend || 0; S.turn[0] += 0.34 * b; S.spine[0] += 0.22 * b; S.chest[0] += 0.12 * b; S.hips[2] -= 0.10 * b; S.hips[1] -= 0.55 * Math.max(0, b - 1); S.head[0] += 0.10 - 0.25 * b; const q = me.want; if (b < 0.9) S.L = { ...S.L, h: [0.16, 0.98, -0.20 + 0.1 * b], e: [1, -0.2, -0.6], f: [-0.5, -0.8, 0] }; S.R = { h: q.h, e: q.e, f: q.f, p: q.p, ...(me.shut ? { g: 0.62, ix: 0.26, th: 0.55 } : { g: 0.30, ix: 0.34, th: 0.62 }) }; } };
    }
    /** Where she stands so that her right hand can hold T, and how the hand comes in: from the right, past the wall between two rooms, and a little from above. */
    stand(T) {
        const b = T.box, c = Math.cos(T.ry), s = Math.sin(T.ry), z = T.id === "couch" ? b.min.z + 0.24 : (b.min.z + b.max.z) / 2, y = b.max.y - (T.flat ? 0 : 0.10); this.hold = new V(T.id === "couch" ? 0.82 : 0, y, z); const g = this.gripOf(T); void c; void s; this.T = T; this.az = clamp(Math.atan2(3.0 - 0.7 - g.x, FRONT + 0.1 - g.z), 0.2, 0.62);
    }
    gripOf(T, v = new V()) { return v.copy(this.hold || v.set(0, 0.8, 0)).applyAxisAngle(UP, T.ry).add(T.g.position); }
    /** Her hand's grip goes to `at` (a point of the world); s: how many times as large as life she is; k: 0 her hand is out of the picture … 1 it's there; n: 1 only an arm that comes in from above … 0 all of her, standing there */
    reach(at, s, k, n = 0) {
        const B = this.B, az = this.az, w = isWide(), D = new V(...T2.fore[+w]).normalize(), f = new V(-Math.sin(az * 0.8), -0.42, -Math.cos(az * 0.8)).normalize().lerp(D.clone().negate().add(new V(0, -0.12, 0)).normalize(), n).normalize(), p = new V(0, -1, 0).addScaledVector(f, f.y).normalize(); this.s = s; this.big.scale.setScalar(s);
        const wr = this.wrist.copy(at).addScaledVector(f, -TIPS * s).addScaledVector(p, -0.030 * s), bend = this.bend || 0, l = new V(WRIST[0], (wr.y - this.around.ground) / HOUSE.K, WRIST[2] + 0.17 * bend), was = this.big.quaternion; l.y = lerp(WRIST[1], l.y, this.stood); const e = new V(-1, -0.25, -0.35);
        // all of her: she stands on the floor of the room upstairs. Only an arm: the elbow above the picture, the shoulder to the right of it
        const Y = v => new THREE.Quaternion().setFromAxisAngle(UP, v); if (!this.fixed) { const ry = Math.atan2(-Math.sin(az), -Math.cos(az)), q = Y(ry), P = wr.clone().sub(l.applyQuaternion(q).multiplyScalar(s)); if (n > 0) { const E = wr.clone().addScaledVector(D, B.len.fo * 0.985 * s), Sh = E.clone().add(new V(B.len.up * 0.985 * s, 0, 0)), q1 = Y(-Math.PI / 2), P1 = Sh.clone().sub(B.at0.armR.clone().multiplyScalar(s).applyQuaternion(q1)), e1 = E.sub(wr.clone().add(Sh).multiplyScalar(0.5)).normalize(); q.slerp(q1, n); P.lerp(P1, n); e.lerp(e1.applyQuaternion(q.clone().invert()), n); } this.big.position.copy(P); was.copy(q); }
        if (this.shut) { f.set(0.42, 0.80, 0.30).normalize(); p.set(0.75, -0.35, -0.10).addScaledVector(f, -(0.75 * f.x - 0.35 * f.y - 0.10 * f.z)).normalize(); f.applyQuaternion(this.big.quaternion); p.applyQuaternion(this.big.quaternion); wr.copy(at).addScaledVector(f, -TIPS * s).addScaledVector(p, -0.030 * s); }          // (in the last picture from below, so that her hand isn't before her face)
        if (k < 1) { const o = (1 - k) * s; this.big.position.addScaledVector(D, 0.30 * o); wr.addScaledVector(D, 0.30 * o); }
        const inv = was.clone().invert(), h = wr.clone().sub(this.big.position).applyQuaternion(inv).divideScalar(s); this.want = { h: h.toArray(), f: f.applyQuaternion(inv).toArray(), p: p.applyQuaternion(inv).toArray(), e: e.toArray() };
    }
    go(ph) {
        this.phase = ph; this.pt = 0; const S = this.still, C = this.cam; S.open = ph === "still"; S.keep = ph !== "still" && ph !== "hand"; HUD.prompt("");
        if (ph === "hook") { this.around.swing(0); this.bend = 0.4; }
        if (ph === "swing") { this.creak(); rumble(0.3, 0.2, 300); }
        if (ph === "still") { this.around.swing(2.35); this.stand(this.couch); this.bend = 0; this.min = 9; S.stop(-1.55); C.near = 0.1; C.far = 60; C.updateProjectionMatrix(); }          // (near and far as in one.js: otherwise a row of pixels along the rug rounds the other way)
        if (ph === "back") { this.p0 = C.position.clone(); this.q0 = C.quaternion.clone(); this.f0 = C.fov; noise(1.2, 0.05, 240); }
    }
    creak() { for (let i = 0; i < 9; i++) tone(190 - i * 9 + (i % 3) * 14, 0.13, "sawtooth", 0.018, 150 - i * 6, i * 0.12); noise(0.9, 0.07, 300, 0.1); tone(70, 0.5, "sine", 0.2, 40, 1.0); }
    touch(h) { if (this.phase !== "still") return; const T = h && h.T && !h.T.person && Math.abs(h.T.p.x - this.still.x) < 2.2 && !h.T.wall && !h.T.flat ? h.T : this.couch; this.stand(T); if (!T.up) this.still.lift(T); T.rest = 99; this.go("hand"); }
    /** where the lens stands before the house: beside her left ear */
    before() { const w = isWide(); const m = clamp((this.around.top + this.around.base) / 2, -13, 13); this.cam.position.set(w ? 16 : 6, m + 9, w ? 80 : 106); this.cam.lookAt(w ? -8 : -10, m - 2, 0); const f = w ? 40 : 56; if (this.cam.fov !== f || this.cam.near !== 2) { this.cam.fov = f; this.cam.near = 2; this.cam.updateProjectionMatrix(); } }
    update(dt, P) {
        this.t += dt; this.pt += dt; if (this.settle > 0) { this.L.update(1 / 30, { sit: true }); if (this.L.dressed) this.settle--; } if (this.drop > 0 && this.peg.position.y > 0) { this.drop += dt * 17; this.peg.position.y -= this.drop * dt; if (this.peg.position.y <= 0) { this.peg.position.y = 0; this.drop = 0; tone(880, 0.05, "triangle", 0.10, 620); noise(0.03, 0.08, 1800); } } const ph = this.phase, t = this.pt, use = P && (P.confirm || P.interact), S = this.still, A = this.around, K = HOUSE.K;
        if (ph === "hook") { this.before(); this.stand(this.couch); this.az = 0.1; this.at = this.at || new V(); const h = A.hook.getWorldPosition(this.at); h.z += 0.6; A.hook.rotation.z = 0; this.reach(h, K, 1); if (t > 0.6 && !this.said) { this.said = true; HUD.prompt(glyph("interact")); } if (t > 0.6 && (use || this.tapped) || t > T2.alone.hook) this.go("swing"); }
        else if (ph === "swing") { this.before(); const k = t / T2.swing; A.hook.rotation.z = ease(t * 5) * 1.2; A.swing(2.35 * ease(k) ** 1.15); const h = A.hook.getWorldPosition(this.at); h.z += 0.6; if (k < 0.3) this.reach(h, K, 1); if (k > T2.cut) this.go("still"); }
        this.tapped = false; this.big.visible = this.phase !== "still";          // (not one frame of her after the cut)
        if (this.phase === "still") {  if (this.pt > T2.alone.still || use) this.touch({}); }
        S.update(dt, this.phase === "still" ? P : null); this.lamp.position.set(this.get("lamp").p.x, 1.55 + this.get("lamp").y, this.get("lamp").p.z + 0.12); this.lamp.intensity = 3.6;
        if (this.phase === "hand") {
            this.T.rest = 99; const k = ease((this.pt - 0.12) / T2.reach); this.reach(this.gripOf(this.T, this.grip), T2.near, k, 1); if (k > 0.96 && !this.held) { this.held = true; rumble(0.2, 0.2, 90); noise(0.05, 0.08, 500); this.T.wob = 0.05; } if (this.held) this.T.wob = Math.max(this.T.wob, 0.022); if (this.pt > T2.reach + T2.hold) this.go("back");
        } else if (this.phase === "back" || this.phase === "end") { this.back(dt); if (this.phase === "end" && this.pt > T2.last) this.go("close"); } if (this.phase === "close") this.close(dt);
        const far = this.phase === "back" || this.phase === "end" || this.phase === "close"; this.B.look(far ? this.grip : null); this.B.update(dt, { mood: this.phase === "end" || this.phase === "close" ? "awe" : "calm" }); if (this.phase === "still" || this.phase === "hand" || this.phase === "back" && this.near_ > 0) { armOnly(this.B); this.B.fade(0); } else armOnly(this.B, false); this.spots(); this.set.sun.target.updateMatrixWorld(); this.lens();
    }
    back(dt) {
        const C = this.cam, k = this.phase === "end" ? 1 : clamp(this.pt / T2.back), u = ease(k) * 0.72 + k * 0.28, w = isWide(), T = this.T, K = HOUSE.K; if (k >= 1 && this.phase === "back") this.go("end");
        // as far again every so many moments, so it neither rushes at the start nor crawls at the end
        const d0 = 6.2, d = d0 * (T2.end[w ? 1 : 0] / d0) ** u, a = (T2.turn - 0.70 * clamp((this.floor - 7) / 4)) * ease((u - 0.02) / 0.5), e0 = (w ? STILL.wide : STILL.up).down * Math.PI / 180, e = lerp(e0, T2.rise, ease(u * 1.9)), f0 = new V(0, 0, -1).applyQuaternion(this.q0), aim = this.p0.clone().addScaledVector(f0, d0), q = ease((u - 0.25) / 0.65); aim.lerp(new V(w ? 4 : 3, this.around.ground + (w ? 50 : 42), 8), q); const a0 = Math.atan2(-f0.x, -f0.z), A = a0 + a; C.position.set(aim.x + Math.sin(A) * Math.cos(e) * d, aim.y + Math.sin(e) * d, aim.z + Math.cos(A) * Math.cos(e) * d); C.lookAt(aim); C.near = clamp(d * 0.02, 0.1, 2); C.far = 900; C.fov = this.f0; C.updateProjectionMatrix();
        // the shadow's box grows with what one sees
        const c = this.set.sun.shadow.camera, g = clamp((d - 9) / 30), n = Math.max(1, d / 30); Object.assign(c, { left: lerp(-10.4, -34 * n, g), right: lerp(10.4, 34 * n, g), top: lerp(5.4, 34 * n, g), bottom: lerp(-5.4, -34 * n, g), near: lerp(2, -60 * n, g), far: lerp(18, 90 * n, g) }); c.updateProjectionMatrix(); this.set.sun.shadow.normalBias = lerp(0.02, 0.10 * n, g); this.d = d;
        // she's as large as she really is before one sees more of her than an arm; then she takes the thing out and looks at it
        this.near_ = 1 - ease(u / T2.turned); const s = lerp(T2.near, K, ease(u / T2.grown)); const high = (T.p.y + 0.8 - this.around.ground) / K; this.most = high < 0.95 ? lerp(1.55, 1, clamp((high - 0.5) / 0.45)) : lerp(1, 0.25, clamp((high - 0.95) / 0.45)); this.stood = ease((u - lerp(0.22, 0.36, clamp((high - 0.5) / 0.45))) / 0.34); this.bend = this.most * this.stood * (1 - 0.45 * ease(this.out || 0)); if (u > 0.72 && !this.fixed) { this.fixed = true; this.g0 = this.gripOf(T); this.scene_ = this.set.scene; this.scene_.attach(this.peg); this.drop = 0.01; this.g1 = new V(0.04, 1.17, 0.50).applyQuaternion(this.big.quaternion).multiplyScalar(K).add(this.big.position); } const wood = clamp((d - T2.peg[0]) / (T2.peg[1] - T2.peg[0])); this.peg.visible = wood > 0.35; this.L.fade(wood); this.L.obj.visible = wood < 1; if (this.fixed) this.out = Math.min(1, (this.out || 0) + dt / 2.6); const out = ease(this.out || 0); T.up = true; T.rest = 99; if (this.fixed) { this.grip.copy(this.g0).lerp(this.g1, out); this.grip.z += 7 * Math.sin(out * Math.PI); T.ryTo = T.ry = -0.9 * out; T.p.copy(this.grip).sub(this.hold.clone().applyAxisAngle(UP, T.ry)); T.p.y -= T.y; T.to.copy(T.p); T.g.position.set(T.p.x, T.p.y + T.y, T.p.z); T.g.rotation.y = T.ry; } this.reach(this.gripOf(T, this.grip), s, 1, this.near_);
    }
    /** The last picture: she has straightened up, a step away from the house, and holds it before her face. */
    close(dt) {
        const K = HOUSE.K, w = isWide(), T = this.T, q = this.big.quaternion, at = (x, y, z) => new V(x, y, z).applyQuaternion(q).multiplyScalar(K).add(this.big.position); if (!this.shut) { this.shut = true; this.bend = 0.12; this.big.position.addScaledVector(new V(0, 0, 1).applyQuaternion(q), -0.62 * K); this.key = this.set.keyLevel; const S = this.set.sun, b = at(0, 1.3, 0), c = S.shadow.camera; S.target.position.copy(b); S.position.copy(b).add(at(1.1, 2.2, 1.6).sub(at(0, 1.3, 0))); Object.assign(c, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 140 }); c.updateProjectionMatrix(); }
        const g = this.grip.copy(w ? at(-0.15, 1.40, 0.44) : at(-0.045, 1.36, 0.44)); const F_ = new V(0, 0, 1).applyQuaternion(q); T.ry = T.ryTo = Math.atan2(F_.x, F_.z) + 0.30 + Math.sin(this.t * 0.9) * 0.10; T.p.copy(g).sub(this.hold.clone().applyAxisAngle(UP, T.ry)); T.p.y -= T.y; T.to.copy(T.p); T.g.position.set(T.p.x, T.p.y + T.y, T.p.z); T.g.rotation.y = T.ry; this.reach(this.gripOf(T, g), K, 1);
        const C = this.cam, P = at(w ? -0.03 : 0.02, 1.49, 1.10), A = at(w ? -0.05 : 0, 1.49, 0); C.position.copy(P); C.lookAt(A); C.fov = w ? 36 : 50; C.near = 2; C.far = 900; C.updateProjectionMatrix();
    }
    /** how near the lens her hand and arm come (m), for the test */
    lens() { if (this.phase !== "hand" && this.phase !== "back") return; const B = this.B.B; let m = 1e9; const v = new V(), a = new V(), b = new V(), P = this.cam.position; for (const [x, y, r] of [["handR", "fgR2", 0.035], ["foreR", "handR", 0.045], ["armR", "foreR", 0.06], ...(this.near_ > 0 || this.phase === "hand" ? [] : [["neck", "head", 0.2]])]) { a.setFromMatrixPosition(B[x].matrixWorld); b.setFromMatrixPosition(B[y].matrixWorld); const d = v.copy(b).sub(a), k = clamp(P.clone().sub(a).dot(d) / d.lengthSq()); m = Math.min(m, a.addScaledVector(d, k).distanceTo(P) - r * this.s); } this.near = m; this.min = Math.min(this.min, m); this.gone = Math.max(this.gone || 0, this.B.gone || 0); }
    free() { this.still.el.removeEventListener("pointerdown", this.tap); this.still.free(); this.L.free(); this.B.free(); this.set.dispose(); }
}
