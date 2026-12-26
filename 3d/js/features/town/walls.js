// features/town/walls.js — 🎥 where a town's buildings REALLY have their walls, for the camera's line of sight (foot/jump.js › camClip).
//
// A block's outline (plan.js › OCCLUDERS) runs ~2 m behind the house fronts, so beside a front, looking along it, the lens went to the far
// side of the next bay window: a wall and no Lulu. Here every building model is cut ONCE at two heights (its walls seen from above: a few
// dozen lines); a placement is only where it stands. Pure numbers: no meshes, no rays into the scene, nothing drawn.
//
// The walls are one-sided, like the picture: a face turned AWAY from the lens isn't drawn, so a lens just inside the wall behind her still
// sees her. What hides her is a face turned TOWARD the lens — only that one counts, so nothing pulls the lens in for nothing.
import * as THREE from "three";
import { partsOf } from "./kit.js";
import { seeFlag } from "../../core/seethrough.js";

const CUTS = [1.5, 2.6], SMALL = 0.5, CELL = 12, REACH = 8;      // (heights m · a post or a pipe is no wall · the lookup grid · the longest boom + a little)
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();

/** One part's lines at height y: [x0, z0, x1, z1, nx, nz] … (n: the face's outside) */
function cutPart(p, y, out) {
    const pos = p.g.attributes.position, ix = p.g.index, n = ix ? ix.count : pos.count, two = p.mat && p.mat.side === THREE.DoubleSide, segs = [];
    for (let i = 0; i + 2 < n; i += 3) {
        const V = [_a, _b, _c]; for (let k = 0; k < 3; k++) V[k].fromBufferAttribute(pos, ix ? ix.getX(i + k) : i + k).applyMatrix4(p.local);
        const P = []; for (let k = 0; k < 3; k++) { const u = V[k], w = V[(k + 1) % 3]; if ((u.y < y) !== (w.y < y)) { const t = (y - u.y) / (w.y - u.y); P.push(u.x + (w.x - u.x) * t, u.z + (w.z - u.z) * t); } }
        if (P.length !== 4 || Math.hypot(P[2] - P[0], P[3] - P[1]) < 0.02) continue;
        const nx = (_b.y - _a.y) * (_c.z - _a.z) - (_b.z - _a.z) * (_c.y - _a.y), nz = (_b.x - _a.x) * (_c.y - _a.y) - (_b.y - _a.y) * (_c.x - _a.x), l = Math.hypot(nx, nz);
        if (l < 1e-9) continue;
        segs.push([...P, nx / l, nz / l]); if (two) segs.push([...P, -nx / l, -nz / l]);
    }
    // (the pieces that hang together: a porch post, a drainpipe, a lamp's arm are too small to hide her)
    const key = (x, z) => Math.round(x * 50) + "," + Math.round(z * 50), up = new Map(), find = k => { let r = k; while (up.get(r) !== r) r = up.get(r); up.set(k, r); return r; };
    for (const s of segs) { const A = key(s[0], s[1]), B = key(s[2], s[3]); if (!up.has(A)) up.set(A, A); if (!up.has(B)) up.set(B, B); up.set(find(A), find(B)); }
    const box = new Map(); for (const s of segs) { const r = find(key(s[0], s[1])); let b = box.get(r); if (!b) box.set(r, b = [1e9, -1e9, 1e9, -1e9]); b[0] = Math.min(b[0], s[0], s[2]); b[1] = Math.max(b[1], s[0], s[2]); b[2] = Math.min(b[2], s[1], s[3]); b[3] = Math.max(b[3], s[1], s[3]); }
    for (const s of segs) { const b = box.get(find(key(s[0], s[1]))); if (Math.max(b[1] - b[0], b[3] - b[2]) >= SMALL) out.push(s); }
}
/** Lines that go on in each other (a wall is many triangles) → one. */
function join(segs) {
    const rows = new Map(), out = [];
    for (const s of segs) { const [x0, z0, x1, z1, nx, nz] = s, tx = -nz, tz = nx, k = Math.round(nx * 100) + "," + Math.round(nz * 100) + "," + Math.round((x0 * nx + z0 * nz) * 50); let r = rows.get(k); if (!r) rows.set(k, r = { nx, nz, tx, tz, d: x0 * nx + z0 * nz, l: [] }); const a = x0 * tx + z0 * tz, b = x1 * tx + z1 * tz; r.l.push(a < b ? [a, b] : [b, a]); }
    for (const r of rows.values()) {
        r.l.sort((a, b) => a[0] - b[0]); let c = null; const put = () => { if (c) out.push([r.nx * r.d + r.tx * c[0], r.nz * r.d + r.tz * c[0], r.nx * r.d + r.tx * c[1], r.nz * r.d + r.tz * c[1], r.nx, r.nz]); };
        for (const q of r.l) if (c && q[0] <= c[1] + 0.03) c[1] = Math.max(c[1], q[1]); else { put(); c = q.slice(); } put();
    }
    return out;
}
/** A building model's walls from above → { cuts: [[seg, …], …], x0, x1, z0, z1 } | null (nothing that hides anybody). Kept on the model. */
export function wallsOfModel(model, key) {
    if (model.userData.townWalls !== undefined) return model.userData.townWalls;
    const cuts = CUTS.map(y => { const o = []; for (const p of partsOf(model)) if (!seeFlag(p.name, key) && !(p.mat && p.mat.transparent && p.mat.opacity < 0.6)) cutPart(p, y, o); return join(o); });
    const all = cuts.flat(); let W = null;
    if (all.length) { W = { cuts, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; for (const s of all) { W.x0 = Math.min(W.x0, s[0], s[2]); W.x1 = Math.max(W.x1, s[0], s[2]); W.z0 = Math.min(W.z0, s[1], s[3]); W.z1 = Math.max(W.z1, s[1], s[3]); } }
    return (model.userData.townWalls = W);
}

export class Walls {
    constructor() { this.grid = new Map(); this.n = 0; }
    /** A building stands at (x, z), turned by rot (the town's own frame), scaled. */
    add(W, x, z, rot, scale = 1) {
        if (!W) return;
        const c = Math.cos(rot), s = Math.sin(rot), b = { W, x, z, c, s, k: scale };
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
        for (const mx of [W.x0, W.x1]) for (const mz of [W.z0, W.z1]) { const px = x + (mx * c + mz * s) * scale, pz = z + (-mx * s + mz * c) * scale; x0 = Math.min(x0, px); x1 = Math.max(x1, px); z0 = Math.min(z0, pz); z1 = Math.max(z1, pz); }
        for (let i = Math.floor((x0 - REACH) / CELL); i <= Math.floor((x1 + REACH) / CELL); i++) for (let j = Math.floor((z0 - REACH) / CELL); j <= Math.floor((z1 + REACH) / CELL); j++) { const g = i * 100000 + j; let l = this.grid.get(g); if (!l) this.grid.set(g, l = []); l.push(b); }
        this.n++;
    }
    /** The line from (x, y, z) along (dx, dy, dz) (the town's own frame, t in metres), as far as `lim`: does a wall come between a lens out there
     *  and her? → how far the lens may go (the first wall of that building it meets, `pad` off it), or `lim`. */
    clip(x, y, z, dx, dy, dz, lim, pad, min) {
        const list = this.grid.get(Math.floor(x / CELL) * 100000 + Math.floor(z / CELL)); if (!list) return lim;
        let best = lim;
        for (const b of list) {
            const W = b.W, k = 1 / b.k, ex = x - b.x, ez = z - b.z, ox = (ex * b.c - ez * b.s) * k, oz = (ex * b.s + ez * b.c) * k, vx = (dx * b.c - dz * b.s) * k, vz = (dx * b.s + dz * b.c) * k;
            const qx = ox + vx * best, qz = oz + vz * best;
            if (Math.max(ox, qx) < W.x0 || Math.min(ox, qx) > W.x1 || Math.max(oz, qz) < W.z0 || Math.min(oz, qz) > W.z1) continue;
            let hides = best, first = Infinity, turn = 1;
            for (let i = 0; i < W.cuts.length; i++) for (const s of W.cuts[i]) {
                const wx = s[2] - s[0], wz = s[3] - s[1], det = vx * wz - vz * wx; if (Math.abs(det) < 1e-9) continue;
                const rx = s[0] - ox, rz = s[1] - oz, t = (rx * wz - rz * wx) / det; if (t <= 0.02 || t >= best) continue;
                const u = (rx * vz - rz * vx) / det; if (u < 0 || u > 1) continue;
                const h = y + dy * t; if ((h < (CUTS[0] + CUTS[1]) / 2 ? 0 : 1) !== i) continue;
                const face = vx * s[4] + vz * s[5];
                if (t < first) { first = t; turn = Math.abs(face) / (Math.hypot(vx, vz) || 1); }
                if (face > 0 && t < hides) hides = t;
            }
            if (hides < best) best = Math.min(best, Math.max(min, first - Math.min(1.2, pad / Math.max(0.05, turn))));
        }
        return best;
    }
}
