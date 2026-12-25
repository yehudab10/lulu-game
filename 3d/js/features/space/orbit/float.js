// features/space/orbit/float.js: 🫧 being weightless, as something to play with. She goes where the camera looks: the stick pushes, letting go lets her drift on, a wall gives a little and hands her back. Her body follows the way she
// goes like a swimmer's, always a moment late. One small thing for the room and for outside.
import * as THREE from "three";
import { input } from "../../../input.js";
import { save3d } from "../../../core/save.js";
import { calm } from "./lens.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), F = new THREE.Vector3(), S = new THREE.Vector3(), UPV = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, "YXZ"), turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export class Float {
    /** c = her middle; o: push (m/s²), drag (1/s), dist (how far behind the camera is), keep(p, r, v) → true when it touched something, see(p) = keeps the camera out of the walls */
    constructor(c, o) { this.c = c.clone(); this.v = new THREE.Vector3(); this.o = o; this.yaw = 0; this.pitch = 0; this.roll = 0; this.wy = 0; this.cy = 0; this.cp = -0.1; this.idle = 9; this.t = 0; this.bump = 0; this.kick = 0; this.hold = null; this.cam = new THREE.Vector3(); this.at = new THREE.Vector3(); this.arc = 1; }
    /** The hand on the camera. */
    look(dt, k = 1) {
        const dx = input.lookDX || 0, dy = input.lookDY || 0, sx = input.lookX || 0, sy = input.lookY || 0, inv = save3d.settings.invertLook ? -1 : 1; if (dx || dy || Math.abs(sx) > 0.02 || Math.abs(sy) > 0.02) this.idle = 0; else this.idle += dt;
        this.cy += (dx * 1.0 - sx * dt * 2.0) * k; this.cp = clamp(this.cp + (dy * 0.9 - sy * dt * 1.5 * inv) * k, this.o.low ?? -1.05, this.o.high ?? 1.05);
        const h = Math.hypot(this.v.x, this.v.z); if (this.idle > 1.4 && h > 0.3 && !this.hold) { const to = Math.atan2(-this.v.x, -this.v.z), d = turn(this.cy, to); if (Math.abs(d) < 2.2) this.cy += d * Math.min(1, dt * 0.55 * Math.min(1, h)); }
    }
    dir(out = F) { return out.set(-Math.sin(this.cy) * Math.cos(this.cp), Math.sin(this.cp), -Math.cos(this.cy) * Math.cos(this.cp)); }
    /** mx, my: the stick. go = a push with both feet (once) */
    step(dt, mx = 0, my = 0, go = false) {
        this.t += dt; this.bump = Math.max(0, this.bump - dt); this.kick = Math.max(0, this.kick - dt); const o = this.o, v = this.v, n = Math.max(1, Math.ceil(dt / 0.03)), h = dt / n; this.dir(F); S.set(Math.cos(this.cy), 0, -Math.sin(this.cy)); const m = Math.min(1, Math.hypot(mx, my)); if (m > 0.05) { v.addScaledVector(F, -my * o.push * dt).addScaledVector(S, mx * o.push * dt); }
        if (go && !this.kick) { this.kick = 0.9; v.addScaledVector(F, o.kick || 1.1); } const sp = v.length(), top = o.top || 2.2; if (sp > top) v.multiplyScalar(1 - (1 - top / sp) * Math.min(1, dt * 3)); v.multiplyScalar(Math.exp(-dt * o.drag));
        if (this.hold) { v.multiplyScalar(Math.exp(-dt * 4)); this.c.lerp(this.hold.p, 1 - Math.exp(-dt * (this.hold.k || 2.6))); } else for (let i = 0; i < n; i++) { this.c.addScaledVector(v, h); const was = v.length(); if (o.keep(this.c, 0.52, v) && was > 0.45 && !this.bump) { this.bump = 0.6; if (o.thud) o.thud(Math.min(1, was)); } }
        const s = v.length(), hz = Math.hypot(v.x, v.z), go1 = clamp((s - 0.12) / 0.8, 0, 1); let yaw = this.yaw, pitch = 0.12; if (this.hold && this.hold.yaw != null) { yaw = this.hold.yaw; pitch = this.hold.pitch || 0; } else if (hz > 0.12) { yaw = Math.atan2(v.x, v.z); pitch = 0.12 + (Math.atan2(hz, v.y) * 0.93 - 0.12) * go1; }
        const d = turn(this.yaw, yaw), W = this.hold ? 3.2 : 1.1 + 2.0 * go1; this.wy += (d * W * W - 2 * W * 0.95 * this.wy) * Math.min(dt, 0.05); this.yaw += this.wy * dt; this.pitch += (pitch - this.pitch) * (1 - Math.exp(-dt * (this.hold ? 2.6 : 1.7))); const w = calm() ? 0.35 : 1; this.roll += ((this.hold ? this.hold.roll || 0 : clamp(-this.wy * 0.42, -0.6, 0.6) + 0.10 * w * Math.sin(this.t * 0.43)) - this.roll) * (1 - Math.exp(-dt * 1.6));
        this.s = s; return s;
    }
    /** Put her there: her middle stays, the rest hangs round it. */
    put(obj) { const w = calm() ? 0.3 : 1; _e.set(this.pitch + 0.035 * w * Math.sin(this.t * 0.51 + 1), this.yaw, this.roll); obj.rotation.copy(_e); UPV.set(0, 1.0, 0).applyEuler(_e); obj.position.copy(this.c).sub(UPV); obj.position.y += 0.02 * w * Math.sin(this.t * 0.7); return this; }
    /** Where the camera wants to be → [from, to] as numbers */
    eye(tall) { this.dir(F); let D = tall ? this.o.dist * 1.12 : this.o.dist; for (let i = 0; i < 9; i++) { this.cam.copy(this.c).addScaledVector(F, -D); this.cam.y += 0.22; if (!this.o.see(this.cam)) break; D *= 0.88; } this.o.see(this.cam, true); this.at.copy(this.c).addScaledVector(F, 0.7); this.at.y += 0.12; return [[this.cam.x, this.cam.y, this.cam.z], [this.at.x, this.at.y, this.at.z]]; }
}
