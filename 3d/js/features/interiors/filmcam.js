// interiors/filmcam.js — 🎬 A ROOM'S CAMERA FOR A MOMENT (ci/bankjob; for any room on the interiors engine; film.js is the plainer one: fixed places, no blend).
//
//   const film = new Film(rt);
//   film.shot((rt, tall) => ({ eye: [x, y, z], look: [x, y, z], fov }), { secs: 2.5 })   a shot: eased into from the picture on screen,
//                                                                                        held `secs` (0 = until cut()), eased back out
//   film.cut()                                                                           let go (eased)
//
// The shot is a function, asked every frame: it may follow her. `tall` = a phone held upright. The room's own camera keeps running
// underneath while the two blend, so the way back lands exactly on it. The lens stays inside the room's box and under its ceiling.
import * as THREE from "three";

const E = new THREE.Vector3(), K = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k);
const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

export class Film {
    constructor(rt, { ceil = 4.4, pad = 0.25 } = {}) {
        this.rt = rt; this.ceil = ceil; this.pad = pad; this.w = 0; this.fn = null; this.left = 0; this.hold = false;
        this.eye = new THREE.Vector3(); this.look = new THREE.Vector3(); this.fov = 50; this.rate = 3;
        this.camFn = (r, dt, snap) => this.frame(r, dt, snap);
    }
    get on() { return !!this.fn; }
    shot(fn, { secs = 0, rate = 3, inS = 0.55, outS = 0.6, hard = false } = {}) {
        const was = this.fn && this.w > 0.01;
        this.fn = fn; this.left = secs; this.hold = !secs; this.rate = rate; this.inS = inS; this.outS = outS; this.out = false;
        this.fresh = !was || hard; if (hard || calm()) this.w = 1;
        this.rt.camFn = this.camFn;
        return this;
    }
    cut() { if (this.fn) this.out = true; }
    /** Gone at once (the room is closing). */
    drop() { this.fn = null; this.w = 0; if (this.rt.camFn === this.camFn) this.rt.camFn = null; }
    frame(rt, dt, snap) {
        if (!this.fn) return false;
        const cam = rt.set.camera, B = rt.bounds, tall = cam.aspect < 1;
        if (!this.hold && !this.out && (this.left -= dt) <= 0) this.out = true;
        this.w = clamp(this.w + dt / (this.out ? -this.outS : this.inS), 0, 1);
        if (this.out && this.w <= 0) { this.drop(); return false; }
        const s = this.fn(rt, tall), p = this.pad;
        E.set(clamp(s.eye[0], B.x0 - p, B.x1 + p), clamp(s.eye[1], 0.3, this.ceil), clamp(s.eye[2], B.z0 - p, B.z1 + p)); K.set(...s.look);
        const k = this.fresh || snap ? 1 : 1 - Math.exp(-dt * this.rate); this.fresh = false;
        this.eye.lerp(E, k); this.look.lerp(K, k); this.fov += ((s.fov || 50) - this.fov) * k;
        // (the rig underneath, only while the two blend and it may run)
        const w = ease(this.w);
        if (w < 1 && rt.orbitOn()) {
            rt.orbitCamera(dt, false);
            M.lookAt(this.eye, this.look, UP); Q.setFromRotationMatrix(M);
            const f0 = cam.fov; cam.position.lerp(this.eye, w); cam.quaternion.slerp(Q, w); cam.fov = f0 + (this.fov - f0) * w;
        } else { if (rt.faded && rt.faded.size) rt.clearFades(); cam.position.copy(this.eye); cam.lookAt(this.look); cam.fov = this.fov; }
        cam.updateProjectionMatrix();
        return true;
    }
}
