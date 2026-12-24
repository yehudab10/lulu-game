// features/deadsea/pose.js — 🧂 how a body lies on this water: a person (hers or a regular's) put where physics.js says (ci/il-sea).
import * as THREE from "three";
import { FLOAT as K } from "./data.js";
const _q = new THREE.Quaternion(), _a = new THREE.Quaternion(), _b = new THREE.Quaternion(), _v = new THREE.Vector3(), _e = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
export const HIP = 0.84;
/** A limb turned after the pose (the sockets every figure has: Arm_L, Arm_R, Leg_L, Leg_R). */
export function limb(p, name, x, z = 0, y = 0) { const n = p.limbs[name]; if (n && n.userData.base) n.quaternion.copy(n.userData.base).premultiply(_q.setFromEuler(_e.set(x, y, z))); }
/** Put person p on the water at world (x, z): B from physics.js. o: { read (0 … 1), row, t, s, panic } */
export function lay(p, x, z, B, o = {}) {
    const k = Math.max(0, Math.min(1, B.tilt / K.lie)), t = o.t || B.t, obj = p.obj, sc = obj.scale.y || 1, read = o.read || 0, row = o.row || 0, w = o.panic || 0;
    _a.setFromAxisAngle(Y, B.h); _b.setFromAxisAngle(X, -B.tilt); _a.multiply(_b); _b.setFromAxisAngle(Y, B.roll); obj.quaternion.copy(_a.multiply(_b));
    const hy = 0.34 + (0.10 - 0.34) * k + B.y;          // (she rides high on it, half of her dry: that is the whole sea)
    _v.set(0, HIP * sc, 0).applyQuaternion(obj.quaternion);
    obj.position.set(x - _v.x, hy - _v.y, z - _v.z);
    // her legs come up in front of her like a recliner's; toes out of the water; a small kick when she paddles
    const kick = Math.sin(t * 7) * 0.16 * row, up = Math.max(0, B.vt) * 0.16;
    limb(p, "Leg_L", (-0.36 - up) * k + kick - (1 - k) * 0.25 + w * Math.sin(t * 17) * 0.4, 0.06 * k); limb(p, "Leg_R", (-0.32 - up) * k - kick - w * Math.sin(t * 17) * 0.4, -0.06 * k);
    // arms: out on the water, rowing when she goes somewhere, straight up when it takes her, holding the paper
    const r = t * 5.2, wild = Math.min(1, Math.abs(B.vr) * 0.16 + Math.max(0, Math.abs(B.vt) - 1.2) * 0.25 + (B.stand > 0 ? 0.7 : 0) + w);
    for (const s of [1, -1]) {
        const ax = -0.35 * k - row * (0.5 + 0.55 * Math.sin(r)), az = s * (0.95 * k + 0.25 + 0.25 * row * Math.cos(r) + 0.05 * Math.sin(t * 1.3 + s));
        const fx = -1.6 + 1.1 * Math.sin(t * 15 + s), fz = s * (0.7 + 0.5 * Math.sin(t * 13 + s * 2));
        const x0 = ax + (fx - ax) * wild, z0 = az + (fz - az) * wild;
        limb(p, s > 0 ? "Arm_L" : "Arm_R", x0 + (-1.32 - x0) * read, z0 + (s * -0.10 - z0) * read);
    }
}
export { X, Y };
