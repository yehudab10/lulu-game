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

// ── 🧍 people, merged (ci/jerusalem2: the café tables, the busker's ring, the tour group, the tram stops, the shuk) ──
// A simple figure (~250 triangles): legs or a skirt, a torso, arms, a head with hair, an optional hat — added to a Parts
// list, so a whole street of them is part of ONE draw call. Static: no rig, no bubble, no ✋.
export const SKIN = ["#E0B48C", "#C99A6E", "#8D5524", "#F1C9A5", "#B07A50"];
export const HAIR = ["#3E2723", "#212121", "#5D4037", "#8D6E63", "#C49A6C", "#1B1B1B"];
export const TOPS = ["#F4EDE0", "#1F5E8C", "#8D3B2E", "#2E7D32", "#263238", "#FFB74D", "#6A1B9A", "#FFFFFF", "#455A64", "#E57373"];
export const BOTTOMS = ["#263238", "#283593", "#212121", "#5D4037", "#455A64", "#1A237E"];
const _pm = new THREE.Matrix4(), _pr = new THREE.Matrix4();
/** A person at (x, z) facing ry (+z when 0) into parts P. o: { top, bottom, skin, hair, hat, skirt, sit, arms: "down" | "up" | "guitar" | "flag", s (scale), seed } */
export function person(P, x, z, ry, o = {}) {
    const n = o.seed != null ? o.seed : Math.abs(Math.round(x * 7 + z * 13));
    const top = o.top || TOPS[n % TOPS.length], bot = o.bottom || BOTTOMS[(n >> 1) % BOTTOMS.length];
    const skin = o.skin || SKIN[(n >> 2) % SKIN.length], hair = o.hair || HAIR[(n >> 3) % HAIR.length], s = o.s || 1;
    _pm.makeRotationY(ry).premultiply(_pr.makeTranslation(x, o.y || 0, z));
    if (s !== 1) _pm.multiply(_pr.makeScale(s, s, s));
    const put = (g, hex) => { g.applyMatrix4(_pm); P.add(g, hex); };
    const bx = (w, h, d, px, py, pz, hex, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(px, py, pz); put(g, hex); };
    const sit = !!o.sit, hip = sit ? 0.48 : 0.86;
    if (sit) { for (const sx of [-0.1, 0.1]) { bx(0.15, 0.15, 0.48, sx, hip, 0.2, bot); bx(0.14, hip, 0.15, sx, hip / 2, 0.42, bot); } }
    else if (o.skirt) { const g = new THREE.CylinderGeometry(0.17, 0.27, 0.66, 7); g.translate(0, 0.58, 0); put(g, bot); for (const sx of [-0.08, 0.08]) bx(0.1, 0.28, 0.1, sx, 0.14, 0, "#3A3A3A"); }
    else for (const sx of [-0.1, 0.1]) bx(0.15, hip, 0.17, sx, hip / 2, 0, bot);
    bx(0.42, 0.62, 0.24, 0, hip + 0.31, 0, top);
    const arms = o.arms || "down";
    for (const sx of [-1, 1]) {
        if (arms === "up" || (arms === "flag" && sx > 0)) bx(0.1, 0.62, 0.12, sx * 0.27, hip + 0.82, 0.02, top, 0, sx * -0.25);
        else if (arms === "guitar" || sit) bx(0.1, 0.12, 0.5, sx * 0.22, hip + 0.4, 0.2, top);
        else bx(0.1, 0.6, 0.12, sx * 0.27, hip + 0.3, 0, top);
    }
    const head = new THREE.SphereGeometry(0.14, 7, 5); head.translate(0, hip + 0.79, 0); put(head, skin);
    const hr = new THREE.SphereGeometry(0.15, 7, 4, 0, Math.PI * 2, 0, Math.PI * 0.55); hr.translate(0, hip + 0.81, -0.015); put(hr, hair);
    if (o.hat) { const b = new THREE.CylinderGeometry(0.2, 0.2, 0.03, 9); b.translate(0, hip + 0.91, 0.02); put(b, o.hat); const c = new THREE.CylinderGeometry(0.12, 0.14, 0.13, 9); c.translate(0, hip + 0.98, 0); put(c, o.hat); }
    if (arms === "guitar") { bx(0.36, 0.5, 0.1, 0.05, hip + 0.35, 0.2, "#8D5A2B", 0, 0.7); bx(0.05, 0.6, 0.05, -0.26, hip + 0.62, 0.21, "#4E342E", 0, 0.7); }
    if (arms === "flag") { bx(0.03, 1.4, 0.03, 0.36, hip + 1.3, 0.02, "#424242"); bx(0.46, 0.32, 0.02, 0.6, hip + 1.84, 0.02, o.flag || "#FF7043"); }
}
