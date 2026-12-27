// core/raytree.js — 🎯 A MESH'S TRIANGLES IN A SMALL TREE OF BOXES, for the camera's rays (ci/polish-home; before: 2 m cells for meshes
// of 1,500 triangles and more, everything smaller swept whole). A room's camera asks "what's between me and her?" with up to 73 rays
// every few frames; each swept every triangle of every piece whose ball it met. Now a ray only meets the few triangles by it.
// EXACTLY three's hits (the same triangle test, the same sides, the same distances) — the tree only leaves out triangles whose box
// the ray doesn't cross. Only a plain mesh with one material, no groups, no morphs, the whole draw range — and STATIC: a geometry
// seen changing (a third time) is swept whole from then on.
//   rayTree(geometry, material) → the tree | null (this mesh: its own raycast)
//   instHits(instancedMesh, raycaster, hits) → the same for one drawn many times (the yeshiva's 101 hats, a hall's chairs: three placed every
//     single copy again for every ray, 300 ms of walking in and then every few frames): each copy's ball is kept until it moves
//   treeHits(mesh, tree, raycaster, hits) → pushes { distance, point, object } like mesh.raycast (no face / uv: nobody asks the camera's rays)
import * as THREE from "three";

const TREES = new WeakMap(), LEAF = 6;
export const TREE_MIN = 24;
/** Its triangles were put in another order, once (features/town/detail.js): a new tree at the next ray. */
export function forgetTree(g) { TREES.delete(g); }
const PAD = 1e-3;        // (a flat mesh's box has no thickness; a ray along a seam: the triangles decide, never the box)

export function rayTree(g, mat) {
    const pos = g.attributes.position, idx = g.index;
    let e = TREES.get(g), again = 0;
    if (e) {
        const moved = e.t && (e.pos !== pos || e.pv !== pos.version || e.idx !== idx || (idx && e.iv !== idx.version));
        if (!moved || e.again >= 2) { if (moved) e.t = null; return Array.isArray(mat) ? null : e.t; }
        again = e.again + 1;          // (a room's last touches on a shape are no movement: sorted again, twice at most)
    }
    if (Array.isArray(mat)) return null;
    const n = (g.userData.real || (idx ? idx.count : pos.count)) / 3;      // (real: town/detail.js keeps lighter lists for far off behind its own)
    let t = null;
    if (n >= TREE_MIN && Number.isInteger(n) && !g.groups.length && !Object.keys(g.morphAttributes).length && g.drawRange.start === 0 && g.drawRange.count >= n * 3) t = build(pos, idx, n);
    TREES.set(g, { t, pos, pv: pos.version, idx, iv: idx ? idx.version : 0, again });
    return t;
}
function build(pos, idx, n) {
    const V = new Float64Array(n * 9), C = new Float64Array(n * 3), tri = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
        tri[i] = i;
        for (let k = 0; k < 3; k++) {
            const v = idx ? idx.getX(3 * i + k) : 3 * i + k, x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v), o = i * 9 + k * 3;
            V[o] = x; V[o + 1] = y; V[o + 2] = z; C[i * 3] += x; C[i * 3 + 1] += y; C[i * 3 + 2] += z;
        }
    }
    const box = [], node = [];          // (box: 6 numbers a node · node: [right child | −1 leaf, from, to])
    const make = (a, b) => {
        const id = node.length / 3; node.push(-1, a, b); box.push(0, 0, 0, 0, 0, 0);
        let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, cx0 = Infinity, cy0 = Infinity, cz0 = Infinity, cx1 = -Infinity, cy1 = -Infinity, cz1 = -Infinity;
        for (let i = a; i < b; i++) {
            const o = tri[i] * 9, c = tri[i] * 3;
            for (let k = 0; k < 9; k += 3) { const x = V[o + k], y = V[o + k + 1], z = V[o + k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
            const x = C[c], y = C[c + 1], z = C[c + 2]; if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; if (y < cy0) cy0 = y; if (y > cy1) cy1 = y; if (z < cz0) cz0 = z; if (z > cz1) cz1 = z;
        }
        const B = id * 6; box[B] = x0 - PAD; box[B + 1] = y0 - PAD; box[B + 2] = z0 - PAD; box[B + 3] = x1 + PAD; box[B + 4] = y1 + PAD; box[B + 5] = z1 + PAD;
        if (b - a <= LEAF) return id;
        const dx = cx1 - cx0, dy = cy1 - cy0, dz = cz1 - cz0, ax = dx >= dy && dx >= dz ? 0 : dy >= dz ? 1 : 2, mid = (ax === 0 ? cx0 + cx1 : ax === 1 ? cy0 + cy1 : cz0 + cz1) / 2;
        let m = a;
        for (let i = a; i < b; i++) if (C[tri[i] * 3 + ax] < mid) { const q = tri[i]; tri[i] = tri[m]; tri[m] = q; m++; }
        if (m === a || m === b) m = (a + b) >> 1;       // (all in one place)
        make(a, m); node[id * 3] = make(m, b);
        return id;
    };
    make(0, n);
    return { V, tri, box: new Float64Array(box), node: new Int32Array(node) };
}

const _inv = new THREE.Matrix4(), _ray = new THREE.Ray(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3(), stack = new Int32Array(256);
export function treeHits(mesh, T, rc, hits) {
    _inv.copy(mesh.matrixWorld).invert(); _ray.copy(rc.ray).applyMatrix4(_inv);
    const ox = _ray.origin.x, oy = _ray.origin.y, oz = _ray.origin.z, ix = 1 / _ray.direction.x, iy = 1 / _ray.direction.y, iz = 1 / _ray.direction.z, { V, tri, box, node } = T, side = mesh.material.side;
    let sp = 0; stack[sp++] = 0;
    while (sp > 0) {
        const id = stack[--sp], B = id * 6;
        // (slabs; an axis the ray runs along gives ±∞, or NaN exactly on a face: written so NaN keeps the box)
        let t0 = 0, t1 = Infinity, u = (box[B] - ox) * ix, v = (box[B + 3] - ox) * ix;
        if (u > v) { const q = u; u = v; v = q; } if (u > t0) t0 = u; if (v < t1) t1 = v;
        u = (box[B + 1] - oy) * iy; v = (box[B + 4] - oy) * iy; if (u > v) { const q = u; u = v; v = q; } if (u > t0) t0 = u; if (v < t1) t1 = v;
        u = (box[B + 2] - oz) * iz; v = (box[B + 5] - oz) * iz; if (u > v) { const q = u; u = v; v = q; } if (u > t0) t0 = u; if (v < t1) t1 = v;
        if (t0 > t1) continue;
        const N = id * 3, right = node[N];
        if (right >= 0) { stack[sp++] = right; stack[sp++] = id + 1; continue; }
        for (let i = node[N + 1]; i < node[N + 2]; i++) {
            const o = tri[i] * 9;
            _a.set(V[o], V[o + 1], V[o + 2]); _b.set(V[o + 3], V[o + 4], V[o + 5]); _c.set(V[o + 6], V[o + 7], V[o + 8]);
            const h = side === THREE.BackSide ? _ray.intersectTriangle(_c, _b, _a, true, _p) : _ray.intersectTriangle(_a, _b, _c, side === THREE.FrontSide, _p);
            if (h === null) continue;
            const point = _p.clone().applyMatrix4(mesh.matrixWorld), distance = rc.ray.origin.distanceTo(point);
            if (distance < rc.near || distance > rc.far) continue;
            hits.push({ distance, point, object: mesh });
        }
    }
}

// ── one mesh drawn many times ──
const BALLS = new WeakMap(), _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _s = new THREE.Sphere(), _one = new THREE.Mesh(), _h = [];
function balls(mesh) {
    const a = mesh.instanceMatrix, e = mesh.matrixWorld.elements, n = mesh.count, g = mesh.geometry;
    let B = BALLS.get(mesh);
    if (B && B.v === a.version && B.a === a && B.n === n && B.g === g && B.e.every((x, i) => x === e[i])) return B.s;
    if (g.boundingSphere === null) g.computeBoundingSphere();
    if (!B || B.s.length < n * 4) BALLS.set(mesh, B = { s: new Float64Array(n * 4) });
    B.v = a.version; B.a = a; B.n = n; B.g = g; B.e = e.slice();
    for (let i = 0; i < n; i++) {
        mesh.getMatrixAt(i, _m); _s.copy(g.boundingSphere).applyMatrix4(_w.multiplyMatrices(mesh.matrixWorld, _m));
        B.s[i * 4] = _s.center.x; B.s[i * 4 + 1] = _s.center.y; B.s[i * 4 + 2] = _s.center.z; B.s[i * 4 + 3] = _s.radius;
    }
    return B.s;
}
export function instHits(mesh, rc, hits) {
    if (mesh.boundingSphere === null) mesh.computeBoundingSphere();
    _s.copy(mesh.boundingSphere).applyMatrix4(mesh.matrixWorld);
    if (rc.ray.intersectsSphere(_s) === false) return;
    const S = balls(mesh), T = rayTree(mesh.geometry, mesh.material), o = rc.ray.origin, d = rc.ray.direction;
    for (let i = 0; i < mesh.count; i++) {
        const k = i * 4, x = S[k] - o.x, y = S[k + 1] - o.y, z = S[k + 2] - o.z, r2 = S[k + 3] * S[k + 3], t = x * d.x + y * d.y + z * d.z, q = x * x + y * y + z * z;
        if (q > r2 && t < 0) continue;                                        // (behind it)
        if (q - t * t > r2 * 1.0001 + 1e-9) continue;
        mesh.getMatrixAt(i, _m); _one.matrixWorld.multiplyMatrices(mesh.matrixWorld, _m); _one.geometry = mesh.geometry; _one.material = mesh.material;
        if (T) treeHits(_one, T, rc, _h); else _one.raycast(rc, _h);
        for (const h of _h) { h.instanceId = i; h.object = mesh; hits.push(h); }
        _h.length = 0;
    }
}

// ── one that bends: an animal ──
const _bx = new THREE.Box3();
/** mesh.raycast for a skinned mesh small enough that its box will do. three.js bends every corner of it on the processor for every ray that
 *  comes near: the pet shop's twenty animals took the room's camera 40–100 ms a frame. */
export function boxRay(rc, hits) {
    const g = this.geometry; if (g.boundingBox === null) g.computeBoundingBox();
    _inv.copy(this.matrixWorld).invert(); _ray.copy(rc.ray).applyMatrix4(_inv); _bx.copy(g.boundingBox);
    if (!_ray.intersectBox(_bx, _p)) return;
    const point = _p.clone().applyMatrix4(this.matrixWorld), distance = rc.ray.origin.distanceTo(point);
    if (distance >= rc.near && distance <= rc.far) hits.push({ distance, point, object: this });
}
