// features/space/orbit/lens.js: 🎥 the camera of the ride. It weighs something: it goes where the shot wants it on two soft springs (the place, and what it looks at), the player's hand turns it a little and it stays a while where the
// hand left it, and the fire shakes it (never with ⚙️ Calm screen on). It lives in the metres of a FRAME (the site, the cabin, the station): change the frame and it is in the same place, looking the same way.
import * as THREE from "three";
import { input } from "../../../input.js";
import { save3d } from "../../../core/save.js";

const _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, "YXZ"), UP = new THREE.Vector3(0, 1, 0);
export const calm = () => !!(save3d.settings && save3d.settings.calm);
const spring = (p, v, t, w, h) => { for (const k of ["x", "y", "z"]) { const x = p[k] - t[k], n = v[k] + w * x, e = Math.exp(-w * h); p[k] = t[k] + (x + n * h) * e; v[k] = (v[k] - w * n * h) * e; } };
export class Lens {
    constructor() { this.c = new THREE.Vector3(); this.l = new THREE.Vector3(0, 0, -1); this.vc = new THREE.Vector3(); this.vl = new THREE.Vector3(); this.tc = new THREE.Vector3(); this.tl = new THREE.Vector3(0, 0, -1); this.fov = 60; this.tf = 60; this.vf = 0; this.w = 2.2; this.wl = 2.8; this.frame = null; this.first = true; this.yaw = 0; this.pitch = 0; this.ty = 0; this.tp = 0; this.reach = [0.5, 0.35]; this.lead = 0; this.shake = 0; this.roll = 0; this.troll = 0; this.t = 0; this.idle = 9; this.p = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.breath = 1; }
    /** Whose metres (an Object3D). The picture doesn't move. */
    in(frame) { if (this.frame === frame) return; if (this.frame && !this.first) { this.frame.updateWorldMatrix(true, false); frame.updateWorldMatrix(true, false); _m.copy(frame.matrixWorld).invert().multiply(this.frame.matrixWorld); this.c.applyMatrix4(_m); this.l.applyMatrix4(_m); this.vc.transformDirection(_m).multiplyScalar(0); this.vl.set(0, 0, 0); } this.frame = frame; }
    /** The shot: from, to, how wide; w = how quickly (1 lazy … 6 quick). now = it is there already */
    shot(c, l, fov = 60, w = 2.2, now = false) { this.tc.set(c[0], c[1], c[2]); this.tl.set(l[0], l[1], l[2]); this.tf = fov; this.w = w; this.wl = w * 1.25; if (now) this.first = true; }
    hand(dt, k = 1, back = 0.5) {
        const dx = input.lookDX || 0, dy = input.lookDY || 0, sx = input.lookX || 0, sy = input.lookY || 0, inv = save3d.settings.invertLook ? -1 : 1; if (dx || dy || Math.abs(sx) > 0.02 || Math.abs(sy) > 0.02) this.idle = 0; else this.idle += dt;
        this.ty = Math.max(-this.reach[0], Math.min(this.reach[0], this.ty + (dx * 0.8 - sx * dt * 1.5) * k)); this.tp = Math.max(-this.reach[1], Math.min(this.reach[1], this.tp + (dy * 0.8 - sy * dt * 1.2 * inv) * k)); if (this.idle > 2.5 && back) { const e = Math.min(1, dt * back * Math.min(1, (this.idle - 2.5) * 0.5)); this.ty -= this.ty * e; this.tp -= this.tp * e; }
        const e = 1 - Math.exp(-dt * 7); this.yaw += (this.ty - this.yaw) * e; this.pitch += (this.tp - this.pitch) * e;
    }
    step(dt) {
        this.t += dt; const h = Math.min(dt, 0.1); if (this.first) { this.c.copy(this.tc); this.l.copy(this.tl); this.fov = this.tf; this.vc.set(0, 0, 0); this.vl.set(0, 0, 0); this.vf = 0; this.first = false; } else { spring(this.c, this.vc, this.tc, this.w, h); spring(this.l, this.vl, this.tl, this.wl, h); const x = this.fov - this.tf, n = this.vf + this.w * x, e = Math.exp(-this.w * h); this.fov = this.tf + (x + n * h) * e; this.vf = (this.vf - this.w * n * h) * e; this.roll += (this.troll - this.roll) * (1 - Math.exp(-h * 1.6)); }
    }
    /** Put the camera there (after everything has moved). */
    put(camera) {
        const t = this.t, B = calm() ? 0 : this.breath, S = calm() ? 0 : this.shake; _a.copy(this.c); _b.copy(this.l).sub(this.c); const D = Math.max(0.05, _b.length()); _b.multiplyScalar(1 / D); _m.lookAt(_a, _u.copy(_a).add(_b), UP); _q.setFromRotationMatrix(_m);
        const n = (f, s) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 1.73 + s * 2.1) * 0.4; _e.set(this.pitch + B * 0.006 * n(0.5, 1) + S * 0.011 * n(43, 0.3), this.yaw + B * 0.007 * n(0.37, 4) + S * 0.009 * n(37, 2.2), (calm() ? 0 : this.roll) + S * 0.006 * n(31, 5)); _q.multiply(this.q.setFromEuler(_e));
        // (his hand turns the look; the head goes with it a little, so near things slide over far ones)
        _u.set(-this.yaw * this.lead + S * 0.012 * n(39, 7), this.pitch * this.lead * -0.8 + B * 0.006 * n(0.61, 2) + S * 0.014 * n(47, 3), S * 0.008 * n(29, 1)).applyQuaternion(_q); _a.add(_u);
        this.frame.updateWorldMatrix(true, false); _m.compose(_a, _q, _i.identity() && _u.set(1, 1, 1)); _m.premultiply(this.frame.matrixWorld); _m.decompose(camera.position, camera.quaternion, _u); if (Math.abs(camera.fov - this.fov) > 0.01) { camera.fov = this.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(true); this.p.copy(camera.position);
    }
}
