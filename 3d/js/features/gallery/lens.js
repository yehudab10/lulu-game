// features/gallery/lens.js — 🎥 THE LENS SQUARE TO A PIECE: `Shot` takes a room's camera (rt.camFn), eases it to where a piece fills the free part of the picture (above
// the words / the buttons), and gives it back. The same for looking at a work in the gallery and for hanging one at home, upright and sideways.
import * as THREE from "three";
import { PIECE } from "./data.js";
import { outer } from "./make.js";
import { cast } from "./walls.js";
const FOV = 42, _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _u = new THREE.Vector3(0, 1, 0), _t = new THREE.Vector3(), _o = new THREE.Vector3(), _d = new THREE.Vector3();
export class Shot {
    /** at: () → { x, y, z, ry, id } the piece now. o.low = the share of the picture the words take at the bottom · o.pad = air round it · o.side = metres beside it to keep in. */
    constructor(rt, at, o = {}) { this.rt = rt; this.at = at; this.o = Object.assign({ low: 0.42, pad: 1.18, side: 0, min: 1.9 }, o); const cam = rt.set.camera; this.p0 = cam.position.clone(); this.q0 = cam.quaternion.clone(); this.f0 = cam.fov; this.k = 0; this.hid = []; this.pos = null; this.look = new THREE.Vector3(); this.prev = rt.camFn; this.fn = (r, dt, snap) => this.run(dt, snap); rt.camFn = this.fn; if (rt.clearFades) rt.clearFades(); if (rt.fadeSelf) rt.fadeSelf(1); }
    aim() {
        const s = this.at(), p = PIECE[s.id], cam = this.rt.set.camera, wall = p.kind === "wall", size = wall ? outer(s.id) : { w: p.w, h: p.h }, t = Math.tan(FOV * Math.PI / 360), top = cam.aspect < 1 ? 0.13 : 0.09, free = 1 - top - this.o.low, cy = wall ? s.y : p.h * 0.5, w = Math.max(0.5, size.w + this.o.side), h = Math.max(0.42, size.h);
        let d = Math.max(h * this.o.pad / (2 * t * free), w * this.o.pad / (2 * t * cam.aspect), this.o.min); const nx = Math.sin(s.ry), nz = Math.cos(s.ry); let far = d + 0.1; _o.set(s.x + nx * (wall ? 0.12 : (p.d || p.w) * 0.6), Math.max(0.9, cy), s.z + nz * (wall ? 0.12 : (p.d || p.w) * 0.6)); _d.set(nx, 0, nz); for (const h1 of cast(this.rt, _o, _d, d + 0.6)) { const m = h1.object.material; if (m && m.transparent) continue; far = Math.min(far, h1.distance - 0.2); break; }
        const B = this.rt.bounds, m = 0.9; for (const [c, n, lo, hi] of [[s.x, nx, B.x0 - m, B.x1 + m], [s.z, nz, B.z0 - m, B.z1 + m]]) if (Math.abs(n) > 0.01) far = Math.min(far, Math.max(1, ((n > 0 ? hi : lo) - c) / n)); d = Math.max(0.9, Math.min(d, far)); this.d = d;
        // (the middle of the free part is `up` of half a picture over its middle: the lens stands that much lower. A thing on the floor is looked at from a little above)
        const up = 1 - (top + free / 2) * 2, down = wall ? 0 : 0.42; _t.set(s.x, cy, s.z); const e = { p: new THREE.Vector3(s.x + nx * d, wall ? cy - up * d * t : cy + d * Math.tan(down), s.z + nz * d), l: new THREE.Vector3(s.x, wall ? cy - up * d * t : cy - up * d * t, s.z) }; if (wall && e.p.y < 0.35) { e.p.y = 0.35; } return e;
    }
    run(dt, snap) {
        const cam = this.rt.set.camera, e = this.aim(); if (!this.pos) { this.pos = e.p.clone(); this.look.copy(e.l); } this.clearWay(e); const f = snap ? 1 : 1 - Math.exp(-dt * 7); this.pos.lerp(e.p, f); this.look.lerp(e.l, f); this.k = Math.min(1, this.k + (snap ? 1 : dt / 0.55)); const k = this.k * this.k * (3 - 2 * this.k);
        _m.lookAt(this.pos, this.look, _u); _q.setFromRotationMatrix(_m); cam.position.lerpVectors(this.p0, this.pos, k); cam.quaternion.slerpQuaternions(this.q0, _q, k); cam.fov = this.f0 + (FOV - this.f0) * k; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return true;
    }
    /** Whoever stands between the lens and the piece isn't drawn for as long as she looks (they come back with end()). */
    clearWay(e) { const s = this.at(), dx = s.x - e.p.x, dz = s.z - e.p.z, l2 = dx * dx + dz * dz || 1; for (const q of this.rt.people) { const o = q.p && q.p.obj; if (!o || !o.visible) continue; const k = Math.max(-0.2, Math.min(1, ((o.position.x - e.p.x) * dx + (o.position.z - e.p.z) * dz) / l2)); if (Math.hypot(o.position.x - e.p.x - dx * k, o.position.z - e.p.z - dz * k) < 0.75) { o.visible = false; this.hid.push(o); } } }
    /** Metres on the piece's plane for one CSS pixel. */
    get perPx() { return 2 * (this.d || 2) * Math.tan(FOV * Math.PI / 360) / Math.max(1, innerHeight); }
    end() { const rt = this.rt; for (const o of this.hid) o.visible = true; this.hid.length = 0; if (rt.camFn === this.fn) rt.camFn = this.prev || null; if (!rt.disposed && rt.set) { rt.set.camera.fov = this.f0; rt.set.camera.updateProjectionMatrix(); rt.orbiting = false; if (rt.updateCamera) rt.updateCamera(0, false); } }
}
/** Is there a wall between the piece and where she'd stand (another room behind a partition)? */
function walled(rt, s, nx, nz, V) { _o.set(s.x + nx * 0.4, 1.25, s.z + nz * 0.4); _d.set(V.x - _o.x, 0, V.z - _o.z); const l = _d.length() || 1; _d.multiplyScalar(1 / l); return cast(rt, _o, _d, l + 0.15).length > 0; }
/** She steps to the side of a wall piece so it can be seen (the side with room), looking at it. */
export function stepAside(rt, s, w) {
    const nx = Math.sin(s.ry), nz = Math.cos(s.ry), ux = nz, uz = -nx, V = new THREE.Vector3(), B = rt.bounds; let best = null;
    for (const side of [-1, 1]) for (const out of [0.75, 1.0]) { const q = side * (w / 2 + 0.55); V.set(s.x + nx * out + ux * q, 0, s.z + nz * out + uz * q); const x = V.x, z = V.z; if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) continue; rt.collide(V, 0.32); const off = Math.hypot(V.x - x, V.z - z) + (walled(rt, s, nx, nz, V) ? 9 : 0); if (!best || off < best.off - 0.05) best = { x: V.x, z: V.z, off }; }
    if (!best || best.off > 0.5) return false; const L = rt.lulu.obj; L.position.x = best.x; L.position.z = best.z; L.rotation.y = Math.atan2(s.x - best.x, s.z - best.z); rt.vel.set(0, 0, 0); return true;
}
