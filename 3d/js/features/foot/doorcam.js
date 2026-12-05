// 🎥 THE DOOR SHOT (ci/camfix, the coordinator 2026-12-05) — getting into / out of ANY car through its door is watched
// from a clear three-quarter shot: her whole body + the door + the car in frame, nothing solid between the lens and her
// (leaves / hedges / poles on the line are cut by core/seethrough.js). Before: the close free camera (4.8 m, clipped by
// the house / hedge beside a driveway to ~1.2 m) cropped her head off behind the opening door, and the first in-car frame
// sat in her hair. The shot is picked ONCE per beat (it never hunts), the picture glides there, holds, and the driving
// camera takes over with one eased glide (foot's enterCar).
//
//   pickDoorShot(v, side, clip, camera) → { from, look, see } | null
//     v      the car { x, z, h } (+Z its nose, +X the driver's side)  · side +1 the driver's door, -1 the passenger's
//     clip   (tgt, dx, dy, dz, D) → the farthest the lens may sit along that line (walls — foot's clipCam)
//     camera the camera on screen now: among the clear candidates, the one nearest its bearing wins (the smallest swing)
import * as THREE from "three";
import { ctx, wrapAngle } from "../../core/ctx.js";

/** Candidate bearings, in degrees off the door's outward normal (+ = toward the car's nose), in order of preference. */
export const DOOR_SHOT = { angles: [38, -38, 60, -60, 15, -15, 85, -85], dist: [5.6, 9.2], up: 1.25, high: 3.6, lookY: 0.85, fov: 50, minD: 3.0 };

const _d = new THREE.Vector3(), _l = new THREE.Vector3(), _e = new THREE.Vector3(), _f = new THREE.Vector3(), _g = new THREE.Vector3();
/** car-local (lx: + the driver's side, lz: + forward) → world */
function pt(v, lx, y, lz, out = new THREE.Vector3()) {
    const c = Math.cos(v.h), s = Math.sin(v.h);
    return out.set(v.x + lx * c + lz * s, y, v.z - lx * s + lz * c);
}

// ── a one-off look at the real meshes near the car: walls the colliders don't know (Ima's house, a garage, a shop's
//    front) — what a ray from her chest to a candidate lens spot passes through. Leaves / hedges / poles (see-through
//    patched), people, cars, glass and anything faded don't count: they're cut or move. Once per beat, ≤ ~12 m round. ──
const _ray = new THREE.Raycaster(), _s = new THREE.Sphere(), _hits = [];
export function solidNear(c, R, skip) {
    const out = [];
    const scene = ctx.scene;
    if (!scene) return out;
    scene.traverse(o => {
        if (!o.visible) return;
        if (!o.isMesh || o.isSkinnedMesh) return;
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!m || (m.transparent && m.opacity < 0.6) || m.visible === false || (m.userData && m.userData.seeThrough && m.userData.seeThrough !== "flag")) return;
        for (const k of skip) if (k) { for (let x = o; x; x = x.parent) if (x === k) return; }
        const g = o.geometry;
        if (!g) return;
        // (an instanced set — a rest area's parked cars, a row of street things: the sphere round all its copies)
        if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); _s.copy(o.boundingSphere); }
        else { if (!g.boundingSphere) g.computeBoundingSphere(); _s.copy(g.boundingSphere); }
        _s.applyMatrix4(o.matrixWorld);
        if (_s.center.distanceTo(c) - _s.radius > R) return;
        // (a whole town's merged scenery is one mesh: its sphere is huge — kept; the ray test is what counts)
        out.push(o);
    });
    return out;
}
/** How far along a→dir (unit) the first solid face is (D: nothing before D). Vertex-flagged leaves / trunks (red > 3) pass. */
export function rayLim(list, a, dir, D) {
    _ray.set(a, dir); _ray.near = 0.2; _ray.far = D;
    _hits.length = 0;
    for (const o of list) { try { o.raycast(_ray, _hits); } catch (e) { /* (a mesh that can't be ray-tested: skip) */ } }
    _hits.sort((p, q) => p.distance - q.distance);
    for (const h of _hits) {
        const col = h.object.geometry && h.object.geometry.attributes.color;
        if (col && h.face && col.getX(h.face.a) > 3) continue;          // (a leaf / trunk / pole: cut by core/seethrough.js)
        return h.distance;
    }
    return D;
}

export function pickDoorShot(v, side, clip, camera, skip = [], { her = null, next = "behind" } = {}) {
    if (!v || !camera) return null;
    // (the scene's world matrices as drawn last frame are what the rays need)
    const solids = solidNear(new THREE.Vector3(v.x, 1, v.z), 12, skip);
    const portrait = camera.aspect < 1;
    let D0 = DOOR_SHOT.dist[portrait ? 1 : 0];
    // what the shot frames: between the door she goes through and the middle of the car — and where she starts from
    // (she may walk up from a few metres off: the shot backs off to keep that in frame too)
    const look = pt(v, side * 0.7, DOOR_SHOT.lookY, portrait ? -0.2 : 0.35);
    if (her) {
        const off = Math.hypot(her.x - look.x, her.z - look.z);
        if (off > 1.6) { look.x += (her.x - look.x) * 0.25; look.z += (her.z - look.z) * 0.25; D0 += Math.min(4, (off - 1.6) * (portrait ? 1.6 : 1.0)); }
    }
    const piv = pt(v, side * 1.1, 1.2, -0.6);          // (her chest at the door: the line the clip + see-through test)
    const fx = Math.sin(v.h), fz = Math.cos(v.h), nx = Math.cos(v.h) * side, nz = -Math.sin(v.h) * side;
    const camYaw = Math.atan2(camera.position.x - look.x, camera.position.z - look.z);
    // (the camera after the beat: the driveway pull-out looks back from the street in front of the car, the chase cam sits
    //  behind it — a shot on that side makes the glide there short and clear of the house beside the drive)
    const nextYaw = next === "front" ? Math.atan2(fx, fz) : next === "out" ? null : Math.atan2(-fx, -fz);
    let best = null;
    const dbg = [];
    // (each bearing at eye height, then again from higher up — over the roofs of the cars parked either side of her stall)
    const cands = DOOR_SHOT.angles.map(deg => [deg, DOOR_SHOT.up, 0]).concat(DOOR_SHOT.angles.map(deg => [deg, DOOR_SHOT.high, 1.5]));
    cands.forEach(([deg, hy, extra], i) => {
        const a = deg * Math.PI / 180, dx = nx * Math.cos(a) + fx * Math.sin(a), dz = nz * Math.cos(a) + fz * Math.sin(a);
        const D = Math.hypot(D0, hy);
        _d.set(dx * D0, hy, dz * D0).divideScalar(D);
        let lim = D;
        if (clip) { try { const r = clip(piv, _d.x, _d.y, _d.z, D); lim = r == null ? D : typeof r === "number" ? r : r.d; } catch (e) { lim = D; } }
        // (+ the real walls: from her chest, and from the shot's look point — the lens must see both)
        const clipLim = lim;
        lim = Math.min(lim, rayLim(solids, piv, _d, D));
        // (…and to her head and her knees at the door: a van in the next stall hides her legs while her chest is clear)
        const lens = _e.copy(piv).addScaledVector(_d, D);
        for (const y of [1.65, 0.5]) {
            _f.set(piv.x, y, piv.z);
            _g.subVectors(lens, _f); const L = _g.length(); _g.divideScalar(L);
            const r = rayLim(solids, _f, _g, L);
            if (r < L - 0.2) lim = Math.min(lim, r * D / L);
        }
        const lookLine = _l.copy(piv).addScaledVector(_d, D).sub(look), LD = lookLine.length();
        if (LD > 0.5 && rayLim(solids, look, lookLine.divideScalar(LD), LD) < LD - 0.3) lim = Math.min(lim, D * 0.5);
        const clear = lim >= D - 0.05;
        const yaw = Math.atan2(dx, dz), swing = Math.abs(wrapAngle(yaw - camYaw)) * 0.5 + (nextYaw == null ? 0 : Math.abs(wrapAngle(yaw - nextYaw)));
        // clear ones first; then the smallest swing from the picture on screen, a little for the order (front three-quarter)
        const cost = (clear ? 0 : 100 - Math.min(lim, D)) + swing + (i % DOOR_SHOT.angles.length) * 0.12 + extra;
        dbg.push([deg, hy, +clipLim.toFixed(1), +lim.toFixed(1), +D.toFixed(1), +cost.toFixed(2)]);
        if (!best || cost < best.cost) best = { cost, lim: Math.max(DOOR_SHOT.minD, Math.min(lim - 0.3, D)), D, dir: _d.clone(), deg, hy };
    });
    const from = piv.clone().addScaledVector(best.dir, best.lim);
    // (blocked(a, b): is there a real wall between two points — the picture on screen and her head, say)
    const blocked = (a, b) => { _l.subVectors(b, a); const L = _l.length(); return L > 0.3 && rayLim(solids, a, _l.divideScalar(L), L) < L - 0.2; };
    return { from, look, see: piv, deg: best.deg, hy: best.hy, dbg, fov: DOOR_SHOT.fov + (portrait ? 14 : 0), blocked };
}

/** Shortest distance from point p to the segment a–b (is a glide from a to b about to pass through her head?). */
export function segDist(p, a, b) {
    _d.subVectors(b, a);
    const L2 = _d.lengthSq();
    const k = L2 > 1e-6 ? Math.max(0, Math.min(1, ((p.x - a.x) * _d.x + (p.y - a.y) * _d.y + (p.z - a.z) * _d.z) / L2)) : 0;
    return Math.hypot(a.x + _d.x * k - p.x, a.y + _d.y * k - p.y, a.z + _d.z * k - p.z);
}
