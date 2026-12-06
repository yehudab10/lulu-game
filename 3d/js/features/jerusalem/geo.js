// features/jerusalem/geo.js — a tiny merged-geometry builder for the code-built pieces (the shuk's stalls, Ben Yehuda's
// tables, the walls, the Old City): parts in the town's LOCAL frame, each with a vertex colour, merged into ONE mesh per
// material (`solid` / `glow`). A few draw calls for a whole district; nothing per frame.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const _c = new THREE.Color();
export class Parts {
    constructor() { this.lists = {}; this.tris = 0; }
    /** Add geometry g (already placed) in colour `hex` to list `look`. */
    add(g, hex, look = "solid") {
        if (g.index) g = g.toNonIndexed();
        g.deleteAttribute("uv");
        _c.set(hex);
        const n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        (this.lists[look] || (this.lists[look] = [])).push(g);
        this.tris += n / 3;
        return g;
    }
    box(w, h, d, x, y, z, hex, { ry = 0, rx = 0, rz = 0, look = "solid" } = {}) {
        const g = new THREE.BoxGeometry(w, h, d);
        if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry);
        g.translate(x, y, z);
        return this.add(g, hex, look);
    }
    cyl(r0, r1, h, x, y, z, hex, seg = 8, { ry = 0, rx = 0, rz = 0, look = "solid", open = false, arc = Math.PI * 2 } = {}) {
        const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, open, 0, arc);
        if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry);
        g.translate(x, y, z);
        return this.add(g, hex, look);
    }
    sphere(r, x, y, z, hex, { sy = 1, look = "solid", seg = 7 } = {}) {
        const g = new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)); g.scale(1, sy, 1); g.translate(x, y, z);
        return this.add(g, hex, look);
    }
    cone(r, h, x, y, z, hex, seg = 7, look = "solid") { const g = new THREE.ConeGeometry(r, h, seg); g.translate(x, y, z); return this.add(g, hex, look); }
    /** A round arch over a span (x along u, local): a half-ring of `seg` boxes from (cx − r) to (cx + r) at height y0, depth d. */
    arch(cx, cz, ry, r, y0, d, thick, hex, seg = 9) {
        for (let i = 0; i < seg; i++) {
            const a = Math.PI * (i + 0.5) / seg, len = Math.PI * r / seg + 0.05;
            const g = new THREE.BoxGeometry(len, thick, d);
            g.rotateZ(a + Math.PI / 2);          // (along the ring's tangent there)
            g.translate(Math.cos(a) * r, y0 + Math.sin(a) * r, 0);
            g.rotateY(ry); g.translate(cx, 0, cz);
            this.add(g, hex);
        }
    }
    /** → the meshes (one per look), added to `group`; the caller disposes geometries + materials with dispose(). */
    build(group, mats) {
        const out = [];
        for (const [look, list] of Object.entries(this.lists)) {
            if (!list.length) continue;
            const g = mergeGeometries(list, false);
            for (const x of list) x.dispose();
            const m = new THREE.Mesh(g, mats[look] || mats.solid);
            m.castShadow = look === "solid"; m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = "Jlm_" + look;
            group.add(m); out.push(m);
        }
        this.lists = {};
        return out;
    }
}
let MATS = null;
/** The shared materials (made once, never disposed: every Jerusalem build uses them). */
export function mats() {
    if (MATS) return MATS;
    MATS = {
        solid: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
        shiny: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.2 }),
        glow: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color("#FFE0A0"), emissiveIntensity: 0.35 }),
    };
    return MATS;
}
/** Dispose the meshes a build() made (their geometries; the materials are shared). */
export function drop(group) {
    if (!group) return;
    group.removeFromParent();
    group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
}
