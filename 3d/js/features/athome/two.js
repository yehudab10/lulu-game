// features/athome/two.js — TEST 2: the small front, the still picture, a finger, and back. One scene for all of it: the room is one.js' room, unchanged, and the rest (around.js) stands round it, K times as
// large as life. So the cut from the house to the room is only the lens that jumps, and the picture after the cut IS the still picture.
//   hook  she stands before it · swing  the front opens; when it passes the lens: cut · still  the picture; Lulu sits there and does nothing · hand  whatever is pointed at comes up, and is held · back  … · end
import * as THREE from "three";
import { rumble, glyph } from "../../input.js";
import * as HUD from "../../hud.js";
import { tone, noise } from "../interiors/fx.js";
import * as F from "../fivemin/neighbors.js";
import { Still, STILL, shot, isWide } from "./still.js";
import { start, furniture, lampLight, spots } from "./one.js";
import { CX, PLACES, FRONT } from "./place.js";
import { makeAround, pegShape, HOUSE } from "./around.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k, UP = new V(0, 1, 0);
/** Seconds. alone: nobody touches anything · near: how large she is while her hand is all one sees of her upright / lying down (she's K times life size once the lens is out of the room; the grip stays where it is) · side: from how far on the right she reaches in then, in radians ·
 *  end: how far away the lens stops, upright / lying down · peg: over which stretch the one on the couch turns to wood, in dots */
export const T2 = { alone: { hook: 9, still: 7 }, swing: 1.5, cut: 0.62, reach: 0.85, hold: 2.3, back: 7.5, near: [15, 21], side: [0.86, 0.5], grown: 0.36, end: [140, 98], turn: -0.6, rise: 0.10, peg: [14, 22] };
/** The wrist, as she stands there: in her own meters, before her; how she bends once the lens is out. */
const WRIST = [-0.17, 1.08, 0.33], FINGERS = 0.105;

export class Two {
    constructor({ at = "hook" } = {}) {
        const { set, R, place } = start(); Object.assign(this, { set, R, place }); this.cam = set.camera; this.cam.far = 900; this.cam.updateProjectionMatrix(); this.lamp = lampLight(set); this.t = 0; this.pt = 0; this.min = 9;
        this.still = new Still({ camera: this.cam, scene: set.scene, stops: CX, places: PLACES, on: { touch: h => this.touch(h) } }); this.still.room = () => { this.still.k = 0; this.still.from = this.still.x; this.still.to = this.still.marks[this.still.at]; this.touch({}); return false; };
        this.still.swap = () => false; this.things = furniture(R).map(o => this.still.add(Object.assign({ at: [0, 0, 0] }, o))); this.spots = spots(set, R, this.still.things); const c = this.couch = this.get("couch");
        // the one on the couch: she sits as she always sits. She doesn't do anything
        const L = this.L = F.lulu(); c.g.add(L.obj); L.obj.position.set(0, 0.03, 0.06); L.pose("sit", 0); this.settle = 20; const peg = this.peg = new THREE.Mesh(R.own(pegShape()), R.own(new THREE.MeshStandardMaterial({ color: "#C9A27A", roughness: 0.7 }))); peg.position.set(0, 0.42, 0.02); peg.scale.set(0.95, 0.72, 0.95); peg.castShadow = peg.receiveShadow = true; peg.visible = false; c.g.add(peg);
        // everything else
        this.around = makeAround(R); const B = this.B = F.lulu(); this.big = new THREE.Group(); this.big.add(B.obj); set.add(this.big); this.pose(); B.pose("athomeReach", 0); this.grip = new V(); this.wrist = new V(); this.s = HOUSE.K; this.stand(this.couch); this.phase = ""; this.go(at);
        this.tap = () => { this.tapped = true; }; this.still.el.addEventListener("pointerdown", this.tap);
    }
    get(id) { return this.things.find(T => T.id === id); }
    pose() {
        const P = this.B.def.poses, S0 = P.stand, me = this; P.athomeReach = { ...S0, stiff: true, live(S, t, p) { if (p !== me.B || !me.want) return; const b = me.bend || 0; S.turn[0] += 0.34 * b; S.spine[0] += 0.22 * b; S.chest[0] += 0.12 * b; S.hips[2] -= 0.10 * b; S.head[0] += 0.10 - 0.25 * b; const q = me.want; if (b < 0.9) S.L = { ...S.L, h: [0.16, 0.98, -0.20 + 0.1 * b], e: [1, -0.2, -0.6], f: [-0.5, -0.8, 0] }; S.R = { h: q.h, e: [-1, -0.25, -0.35], f: q.f, p: q.p, g: 0.30, ix: 0.34, th: 0.62 }; } };
    }
    /** Where she stands so that her right hand can hold T, and how the hand comes in: from the right, past the wall between two rooms, and a little from above. */
    stand(T) {
        const b = T.box, c = Math.cos(T.ry), s = Math.sin(T.ry), z = T.id === "couch" ? b.min.z + 0.24 : (b.min.z + b.max.z) / 2, y = b.max.y - (T.flat ? 0 : 0.10); this.hold = new V(T.id === "couch" ? 0.82 : 0, y, z); const g = this.gripOf(T); void c; void s; this.T = T; this.az0 = clamp(Math.atan2(3.0 - 0.7 - g.x, FRONT + 0.1 - g.z), 0.2, 0.62); this.az = T2.side[+isWide()];
    }
    gripOf(T, v = new V()) { return v.copy(this.hold || v.set(0, 0.8, 0)).applyAxisAngle(UP, T.ry).add(T.g.position); }
    /** Her hand's grip goes to `at` (a point of the world); s: how many times as large as life she is; k: 0 her hand is out of the picture … 1 it's there */
    reach(at, s, k) {
        const B = this.B, az = this.az, F_ = new V(-Math.sin(az), 0, -Math.cos(az)), ry = Math.atan2(F_.x, F_.z), f = new V(-Math.sin(az * 0.8), -0.42, -Math.cos(az * 0.8)).normalize(), p = new V(0, -1, 0).addScaledVector(f, f.y).normalize(); this.s = s; this.big.scale.setScalar(s); const w = this.wrist.copy(at).addScaledVector(f, -FINGERS * s).addScaledVector(p, -0.030 * s);
        // (her feet: on the floor of the room upstairs once she is as large as she is; before that nobody sees them)
        const bend = this.bend || 0, l = new V(WRIST[0], (w.y - this.around.ground) / HOUSE.K, WRIST[2] + 0.17 * bend); if (s < HOUSE.K) l.y = lerp(WRIST[1], l.y, clamp((s - T2.near[+isWide()]) / (HOUSE.K - T2.near[+isWide()]))); if (!this.fixed) { this.big.rotation.y = ry; this.big.position.copy(w).sub(l.clone().applyAxisAngle(UP, ry).multiplyScalar(s)); } if (k < 1) { const o = 1 - k; w.x += 0.36 * s * o; w.y += 0.14 * s * o * o; w.z += 0.34 * s * o; }
        const inv = new THREE.Quaternion().setFromAxisAngle(UP, -this.big.rotation.y), h = w.clone().sub(this.big.position).applyQuaternion(inv).divideScalar(s); this.want = { h: [h.x, h.y, h.z], f: f.applyQuaternion(inv).toArray(), p: p.applyQuaternion(inv).toArray() };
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
    before() { const w = isWide(); this.cam.position.set(w ? 16 : 6, 13, w ? 80 : 106); this.cam.lookAt(w ? -8 : -10, w ? 1 : 0, 0); const f = w ? 40 : 56; if (this.cam.fov !== f || this.cam.near !== 2) { this.cam.fov = f; this.cam.near = 2; this.cam.updateProjectionMatrix(); } }
    update(dt, P) {
        this.t += dt; this.pt += dt; if (this.settle > 0) { this.L.update(1 / 30, { sit: true }); if (this.L.dressed) this.settle--; } const ph = this.phase, t = this.pt, use = P && (P.confirm || P.interact), S = this.still, A = this.around, K = HOUSE.K;
        if (ph === "hook") { this.before(); this.stand(this.couch); this.az = 0.1; this.at = this.at || new V(); const h = A.hook.getWorldPosition(this.at); h.z += 0.6; A.hook.rotation.z = 0; this.reach(h, K, 1); if (t > 0.6 && !this.said) { this.said = true; HUD.prompt(glyph("interact")); } if (t > 0.6 && (use || this.tapped) || t > T2.alone.hook) this.go("swing"); }
        else if (ph === "swing") { this.before(); const k = t / T2.swing; A.hook.rotation.z = ease(t * 5) * 1.2; A.swing(2.35 * ease(k) ** 1.15); const h = A.hook.getWorldPosition(this.at); h.z += 0.6; if (k < 0.3) this.reach(h, K, 1); if (k > T2.cut) this.go("still"); }
        this.tapped = false; this.big.visible = this.phase !== "still";          // (not one frame of her after the cut)
        if (this.phase === "still") { this.reach(this.gripOf(this.T, this.grip), T2.near[+isWide()], -0.6); if (this.pt > T2.alone.still || use) this.touch({}); }
        S.update(dt, this.phase === "still" ? P : null); this.lamp.position.set(this.get("lamp").p.x, 1.55 + this.get("lamp").y, this.get("lamp").p.z + 0.12); this.lamp.intensity = 3.6;
        if (this.phase === "hand") {
            this.T.rest = 99; const k = ease((this.pt - 0.12) / T2.reach); this.reach(this.gripOf(this.T, this.grip), T2.near[+isWide()], k); if (k > 0.96 && !this.held) { this.held = true; rumble(0.2, 0.2, 90); noise(0.05, 0.08, 500); this.T.wob = 0.05; } if (this.held) this.T.wob = Math.max(this.T.wob, 0.022); if (this.pt > T2.reach + T2.hold) this.go("back");
        } else if (this.phase === "back" || this.phase === "end") this.back(dt);
        this.B.look(this.phase === "back" || this.phase === "end" ? this.grip : null); this.B.update(dt, { mood: this.phase === "end" ? "awe" : "calm" }); this.spots(); this.set.sun.target.updateMatrixWorld(); this.lens();
    }
    back(dt) {
        const C = this.cam, k = this.phase === "end" ? 1 : clamp(this.pt / T2.back), u = ease(k) * 0.72 + k * 0.28, w = isWide(), T = this.T, K = HOUSE.K; if (k >= 1 && this.phase === "back") this.go("end");
        // as far again every so many moments, so it neither rushes at the start nor crawls at the end
        const d0 = 6.2, d = d0 * (T2.end[w ? 1 : 0] / d0) ** u, a = T2.turn * ease((u - 0.02) / 0.5), e0 = (w ? STILL.wide : STILL.up).down * Math.PI / 180, e = lerp(e0, T2.rise, ease(u * 1.9)), f0 = new V(0, 0, -1).applyQuaternion(this.q0), aim = this.p0.clone().addScaledVector(f0, d0), q = ease((u - 0.25) / 0.65); aim.lerp(new V(w ? 4 : 3, w ? -2 : -4, 8), q); const a0 = Math.atan2(-f0.x, -f0.z), A = a0 + a; C.position.set(aim.x + Math.sin(A) * Math.cos(e) * d, aim.y + Math.sin(e) * d, aim.z + Math.cos(A) * Math.cos(e) * d); C.lookAt(aim); C.near = clamp(d * 0.02, 0.1, 2); C.far = 900; C.fov = this.f0; C.updateProjectionMatrix();
        // the shadow's box grows with what one sees
        const c = this.set.sun.shadow.camera, g = clamp((d - 9) / 30), n = Math.max(1, d / 30); Object.assign(c, { left: lerp(-10.4, -34 * n, g), right: lerp(10.4, 34 * n, g), top: lerp(5.4, 34 * n, g), bottom: lerp(-5.4, -34 * n, g), near: lerp(2, -60 * n, g), far: lerp(18, 90 * n, g) }); c.updateProjectionMatrix(); this.set.sun.shadow.normalBias = lerp(0.02, 0.10 * n, g); this.d = d;
        // she's as large as she really is before one sees more of her than an arm; then she takes the thing out and looks at it
        this.az = lerp(T2.side[+w], this.az0, ease(u / 0.3)); const s = lerp(T2.near[+w], K, ease(u / T2.grown)); this.bend = ease((u - 0.36) / 0.34) * (1 - 0.45 * ease(this.out || 0)); if (u > 0.72 && !this.fixed) { this.fixed = true; this.g0 = this.gripOf(T); this.g1 = new V(0.04, 1.17, 0.50).applyAxisAngle(UP, this.big.rotation.y).multiplyScalar(K).add(this.big.position); } const wood = clamp((d - T2.peg[0]) / (T2.peg[1] - T2.peg[0])); this.peg.visible = wood > 0.35; this.L.fade(wood); this.L.obj.visible = wood < 1; if (this.fixed) this.out = Math.min(1, (this.out || 0) + dt / 2.6); const out = ease(this.out || 0); T.up = true; T.rest = 99; if (this.fixed) { this.grip.copy(this.g0).lerp(this.g1, out); this.grip.z += 7 * Math.sin(out * Math.PI); T.ryTo = T.ry = -0.9 * out; T.p.copy(this.grip).sub(this.hold.clone().applyAxisAngle(UP, T.ry)); T.p.y -= T.y; T.to.copy(T.p); T.g.position.set(T.p.x, T.p.y + T.y, T.p.z); T.g.rotation.y = T.ry; } this.reach(this.gripOf(T, this.grip), s, 1);
    }
    /** how near the lens her hand and arm come (m), for the test */
    lens() { if (this.phase !== "still" && this.phase !== "hand" && this.phase !== "back") return; const B = this.B.B; let m = 1e9; const v = new V(), a = new V(), b = new V(), P = this.cam.position; for (const [x, y, r] of [["handR", "fgR2", 0.035], ["foreR", "handR", 0.045], ["armR", "foreR", 0.06], ["neck", "head", 0.2]]) { a.setFromMatrixPosition(B[x].matrixWorld); b.setFromMatrixPosition(B[y].matrixWorld); const d = v.copy(b).sub(a), k = clamp(P.clone().sub(a).dot(d) / d.lengthSq()); m = Math.min(m, a.addScaledVector(d, k).distanceTo(P) - r * this.s); } this.near = m; if (this.phase !== "still") { this.min = Math.min(this.min, m); this.gone = Math.max(this.gone || 0, this.B.gone || 0); } }
    free() { this.still.el.removeEventListener("pointerdown", this.tap); this.still.free(); this.L.free(); this.B.free(); this.set.dispose(); }
}
