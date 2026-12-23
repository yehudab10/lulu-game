// features/gallery/walls.js — 📏 WHERE CAN IT GO? The walls and the floor of ANY room on the interiors engine, found by rays against what the room really is (nobody
// declares a wall). wallFrom() = the wall she looks at · fitWall() / fitFloor() = is there room for this piece right here (and if not, what's in the way) · near*() = the
// nearest spot beside it where there is.
import * as THREE from "three";
import { rayTree, treeHits } from "../../core/raytree.js";
import { PIECE } from "./data.js";
import { outer } from "./make.js";

const RC = new THREE.Raycaster(), MESH = THREE.Mesh.prototype.raycast, _s = new THREE.Sphere(), byD = (a, b) => a.distance - b.distance;
export const WHY = { wall: "That's not enough wall.", way: "Something's in the way.", glass: "That's a window. It's art already.", art: "There's art there. Mine.", floor: "It doesn't fit there.", door: "Not in the doorway. Ima would trip from Midwood.", none: "I need a wall.", spot: "I'd never get past it." };
const shown = x => { for (let o = x; o; o = o.parent) if (!o.visible) return false; return true; };
/** What a ray meets, nearest first: [{ distance, object, point }]. list: rt.rayList() (made once for a bundle of rays). */
export function cast(rt, o, dir, far, list = null) {
    RC.set(o, dir); RC.near = 0.001; RC.far = far; RC.camera = rt.set.camera; const hits = [];
    for (const x of list || rt.rayList(o, far)) { if (!shown(x)) continue; const T = x.isMesh && x.raycast === MESH && x.material && !x.isInstancedMesh && !x.isSkinnedMesh && !x.isBatchedMesh ? rayTree(x.geometry, x.material) : null; if (!T) { x.raycast(RC, hits); continue; } _s.copy(x.geometry.boundingSphere).applyMatrix4(x.matrixWorld); if (RC.ray.distanceSqToPoint(_s.center) <= _s.radius * _s.radius * 1.0001 + 1e-9) treeHits(x, T, RC, hits); }
    return hits.sort(byD);
}
const solidHit = h => { const m = h.object.material; return m && !Array.isArray(m) ? m : null; }, glassy = h => { const m = solidHit(h); return !!m && (m.isMeshBasicMaterial || (m.transparent && m.opacity < 0.95)); };      // (a pane, or a picture that glows by itself: a view, a screen)
/** The room's own wall clock (features/alive hangs one: the camera's rays don't know it). */
const clocks = rt => rt.set.scene.children.filter(o => o.visible && /clock/i.test(o.name) && o.name !== "ClockOfTheSet").map(o => o.position);
const _o = new THREE.Vector3(), _d = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
/** The upright surfaces a ray from o along dir meets, nearest first (a chair in front of a wall: the chair, then the wall) → [{ x, y, z, ry, glass }] (ry = the way it faces). */
export function wallsFrom(rt, o, dir, far = 7, most = 3) {
    const list = rt.rayList(o, far + 0.2), out = []; let last = -1; for (const h of cast(rt, o, dir, far, list)) {
        if (h.distance - last < 0.12) continue; last = h.distance; _a.copy(h.point); const probe = (dx, dy, dz, to) => { _o.set(_a.x - dir.x * 0.05 + dx, _a.y + dy, _a.z - dir.z * 0.05 + dz); const q = cast(rt, _o, dir, 0.14, list)[0]; return q ? to.copy(q.point) : null; }; if (!probe(-dir.z * 0.04, 0, dir.x * 0.04, _b) || !probe(0, 0.04, 0, _c)) continue;
        const n = _b.clone().sub(_a).cross(_c.clone().sub(_a)).normalize(); if (n.dot(dir) > 0) n.negate(); if (Math.abs(n.y) > 0.12 || !Number.isFinite(n.x)) continue; let ry = Math.atan2(n.x, n.z); const q = Math.round(ry / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(ry - q) < 0.03) ry = q; out.push({ x: _a.x, y: _a.y, z: _a.z, ry, glass: glassy(h) }); if (out.length >= most) break;
    } return out;
}
/** Room for `id` with its middle at spot s on that wall? → "" | a key of WHY. others: the pieces already there. */
export function fitWall(rt, id, s, others = [], avoid = []) {
    const { w, h } = outer(id), nx = Math.sin(s.ry), nz = Math.cos(s.ry), ux = nz, uz = -nx, GAP = 1; if (s.y - h / 2 < 0.005) return "wall"; if (s.glass) return "glass";
    for (const o of others) { if (PIECE[o.id].kind !== "wall") continue; const dx = o.x - s.x, dz = o.z - s.z; if (Math.abs(Math.sin(o.ry - s.ry)) > 0.1 || Math.abs(dx * nx + dz * nz) > 0.2) continue; const q = outer(o.id); if (Math.abs(dx * ux + dz * uz) < (w + q.w) / 2 + 0.04 && Math.abs(o.y - s.y) < (h + q.h) / 2 + 0.04) return "art"; }
    const C = clocks(rt); for (const c of C) if (Math.abs((c.x - s.x) * nx + (c.z - s.z) * nz) < 0.2 && Math.abs((c.x - s.x) * ux + (c.z - s.z) * uz) < w / 2 + 0.24 && Math.abs(c.y - s.y) < h / 2 + 0.24) return "way";
    for (const z of avoid) if (s.x > z.x0 && s.x < z.x1 && s.z > z.z0 && s.z < z.z1) return "spot";
    _o.set(s.x + nx * GAP, s.y, s.z + nz * GAP); _d.set(-nx, 0, -nz); const list = rt.rayList(_o, GAP + 0.2 + Math.hypot(w, h) / 2 + 0.3), dir = _d.clone(), o = new THREE.Vector3(), nu = w > 1.2 ? 4 : 3, nv = h > 1.2 ? 4 : 3; let d0 = null;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const u = (i / (nu - 1) - 0.5) * (w - 0.01), v = (j / (nv - 1) - 0.5) * (h - 0.01); o.set(_o.x + ux * u, _o.y + v, _o.z + uz * u); const hits = cast(rt, o, dir, GAP + 0.06, list), h0 = hits[0]; if (!h0) return "wall"; if (h0.distance < GAP - 0.03) return "way"; if (glassy(h0)) return "glass"; if (d0 == null) d0 = h0.distance; if (Math.abs(h0.distance - d0) > 0.006) return Math.abs(h0.distance - d0) > 0.05 ? "wall" : "way";
    } return "";
}
/** The nearest spot along the wall (then a little up / down) where it fits → { …spot } | null. */
export function nearWall(rt, id, s, others, avoid) {
    if (!fitWall(rt, id, s, others, avoid)) return s; const ux = Math.cos(s.ry), uz = -Math.sin(s.ry); for (const dy of PIECE[id].low ? [0] : [0, 0.22, -0.22]) for (let k = 1; k <= 7; k++) for (const sg of [1, -1]) { const q = Object.assign({}, s, { x: s.x + ux * 0.18 * k * sg, z: s.z + uz * 0.18 * k * sg, y: s.y + dy }); if (!fitWall(rt, id, q, others, avoid)) return q; } return null;
}
/** A floor piece's box on the floor, turned ry → its half sizes along x, z. */
export const foot = (id, ry) => { const p = PIECE[id], c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), w = p.w / 2, d = (p.d || p.w) / 2; return { hx: w * c + d * s, hz: w * s + d * c }; };
/** Room on the floor? It stays off furniture, off doorways, and off every spot she stands at to use something. */
export function fitFloor(rt, id, s, others = [], avoid = [], mine = null) {
    const { hx, hz } = foot(id, s.ry), B = rt.bounds, hit = (r, m = 0) => s.x + hx + m > r.x0 && s.x - hx - m < r.x1 && s.z + hz + m > r.z0 && s.z - hz - m < r.z1; if (s.x - hx < B.x0 - 0.25 || s.x + hx > B.x1 + 0.25 || s.z - hz < B.z0 - 0.25 || s.z + hz > B.z1 + 0.25) return "floor";
    const ds = rt.spots && rt.spots.door; if (ds && Math.hypot(Math.max(0, Math.abs(s.x - ds.x) - hx), Math.max(0, Math.abs(s.z - ds.z) - hz)) < 1.0) return "door"; for (const z of (rt.data && rt.data.clearZones) || []) if (hit(z)) return "door"; for (const z of avoid) if (hit(z)) return "spot";
    for (const c of rt.cols) if (c.on !== false && c.id !== mine && hit(c, 0.03)) return "floor"; for (const o of others) if (PIECE[o.id].kind === "floor") { const f = foot(o.id, o.ry); if (Math.abs(o.x - s.x) < hx + f.hx + 0.05 && Math.abs(o.z - s.z) < hz + f.hz + 0.05) return "art"; }
    for (const h of rt.hots) if (!String(h.id).startsWith("art:") && !h.who && Math.hypot(Math.max(0, Math.abs(s.x - h.x) - hx), Math.max(0, Math.abs(s.z - h.z) - hz)) < 0.3) return "spot"; return "";
}
export function nearFloor(rt, id, s, others, avoid, mine) { if (!fitFloor(rt, id, s, others, avoid, mine)) return s; for (let r = 0.15; r < 1.3; r += 0.15) for (let a = 0; a < 12; a++) { const q = Object.assign({}, s, { x: s.x + Math.cos(a * Math.PI / 6) * r, z: s.z + Math.sin(a * Math.PI / 6) * r }); if (!fitFloor(rt, id, q, others, avoid, mine)) return q; } return null; }
/** A free bit of floor by the door, against a wall if there is one: where the movers put things down → { x, z, ry }. */
export function byDoor(rt) {
    const D = (rt.spots && (rt.spots.door || rt.spots.lulu)) || { x: 0, z: 0 }, B = rt.bounds, free = (x, z, hx, hz) => x - hx > B.x0 - 0.3 && x + hx < B.x1 + 0.3 && z - hz > B.z0 - 0.3 && z + hz < B.z1 + 0.3 && !rt.cols.some(c => c.on !== false && x + hx > c.x0 && x - hx < c.x1 && z + hz > c.z0 && z - hz < c.z1) && !((rt.data && rt.data.clearZones) || []).some(c => x + hx > c.x0 && x - hx < c.x1 && z + hz > c.z0 && z - hz < c.z1) && !rt.hots.some(h => h.id !== "door" && !h.who && Math.hypot(h.x - x, h.z - z) < 0.75); let plan = null;
    for (const r of [1.3, 1.7, 2.1, 2.6, 3.2, 3.9]) for (let a = 0; a < 16; a++) { const x = D.x + Math.cos(a * Math.PI / 8) * r, z = D.z + Math.sin(a * Math.PI / 8) * r; if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) continue; for (const [dx, dz] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { _o.set(x, 0.55, z); _d.set(dx, 0, dz); const h = cast(rt, _o, _d, 1.3)[0]; if (!h || glassy(h)) continue; const px = h.point.x - dx * 0.2, pz = h.point.z - dz * 0.2, sw = dx !== 0; if (Math.hypot(px - D.x, pz - D.z) < 1.05 || !free(px, pz, sw ? 0.14 : 0.42, sw ? 0.42 : 0.14)) continue; return { x: px, z: pz, ry: Math.atan2(-dx, -dz) }; } if (!plan && free(x, z, 0.42, 0.42)) plan = { x, z, ry: Math.atan2(D.x - x, D.z - z) }; }
    return plan || { x: D.x, z: D.z, ry: 0 };
}
