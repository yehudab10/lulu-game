// features/town/spill.js — 🌙 THE LIGHT ON THE PAVEMENT (ci/polish-away). A lit shop window at night threw nothing on the
// street in front of it: bright glass over flat blue paving, so the busiest street in the world looked shut. Here is what
// falls out of the windows, off the stalls' bulbs and round a fire: soft warm patches on the ground.
// Cheap by construction: a whole place is ONE additive mesh of a few hundred triangles with its fade in the vertex colours
// (no texture, no light, nothing per patch), hidden by day.
//
//   const P = new Patches();  P.front({ x, z, nx, nz, ux, uz, w, d, k, hex })   // a window's light: from the wall out
//                             P.disc(x, z, r, { k, hex })                        // round a lamp / a fire
//                             P.strip(x0, z0, x1, z1, half, { k, hex })          // under a string of bulbs, along a wall
//   const m = P.build(group);  m.userData.night(n)                               // once a frame: 0 (day, hidden) … 1
import * as THREE from "three";

const _c = new THREE.Color();
export const WARM = "#ffb765";
export class Patches {
    constructor() { this.pos = []; this.col = []; this.n = 0; }
    tri(a, b, c) { for (const [x, z, k, hex] of [a, b, c]) { _c.set(hex).multiplyScalar(k); this.pos.push(x, 0, z); this.col.push(_c.r, _c.g, _c.b); } }
    quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
    /** A grid of points (rows of [x, z, k]) as quads. */
    grid(rows, hex) {
        for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i + 1 < rows[r].length; i++) {
            const p = q => [...q, hex]; this.quad(p(rows[r][i]), p(rows[r + 1][i]), p(rows[r + 1][i + 1]), p(rows[r][i + 1]));
        }
        this.n++;
    }
    /** The light out of a window `w` wide at (x, z) on the wall, n = out of the wall, u = along it, d metres deep. */
    front({ x, z, nx, nz, ux, uz, w, d = 4.6, k = 1, hex = WARM }) {
        const U = [-0.62, -0.42, 0, 0.42, 0.62], K = [0, 0.8, 1, 0.8, 0], V = [[0, 0.75], [0.22, 1], [0.55, 0.42], [1, 0]];
        this.grid(V.map(([v, kv]) => U.map((u, i) => { const a = u * w * (1 + v * 0.35), o = v * d; return [x + ux * a + nx * o, z + uz * a + nz * o, k * kv * K[i]]; })), hex);
    }
    disc(x, z, r, { k = 1, hex = WARM, seg = 14 } = {}) {
        const R = [[0, 1], [0.35, 0.62], [0.68, 0.2], [1, 0]];
        this.grid(R.map(([q, kq]) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI * 2; return [x + Math.cos(a) * q * r, z + Math.sin(a) * q * r, k * kq]; })), hex);
    }
    strip(x0, z0, x1, z1, half, { k = 1, hex = WARM } = {}) {
        const L = Math.hypot(x1 - x0, z1 - z0) || 1, tx = (x1 - x0) / L, tz = (z1 - z0) / L, e = Math.min(half, L / 2);
        const S = [[0, 0], [e, 1], [L - e, 1], [L, 0]], O = [[-1, 0], [-0.4, 0.7], [0, 1], [0.4, 0.7], [1, 0]];
        this.grid(S.map(([s, ks]) => O.map(([o, ko]) => [x0 + tx * s - tz * o * half, z0 + tz * s + tx * o * half, k * ks * ko])), hex);
    }
    /** → the mesh (its own geometry + material: dispose both with the place), hidden until night(n) says it's dark. */
    build(group, { y = 0.075, power = 0.55, name = "nightSpill" } = {}) {
        if (!this.pos.length) return null;
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
        const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -9 });
        const m = new THREE.Mesh(g, mat);
        m.name = name; m.position.y = y; m.updateMatrix(); m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 1;
        m.userData.night = n => { const o = Math.max(0, Math.min(1, n)) * power; m.visible = o > 0.02; mat.opacity = o; };
        group.add(m);
        return m;
    }
}
