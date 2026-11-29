// features/playershops/models.js — 🎨 code-built low-poly models for the shops (ci/shops2 stage 2; the owner: "more
// animation, improved graphics"): the 14 GOODS as small models (one merged, vertex-coloured geometry each — on the shelves
// they're one InstancedMesh per good, so a full shelf costs a draw call per kind of good, not one per box), the props that
// make each KIND of shop look like what it is (merged per room into a couple of meshes), and Feldman's depot as a real
// little warehouse. No textures except two small canvas signs; every colour is a vertex colour.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// ── a tiny builder: parts → one merged, vertex-coloured BufferGeometry ─────────────────────────────────────────────
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
export class Kit {
    constructor() { this.parts = []; }
    /** add a geometry (consumed) in `color` at (x, y, z), turned (rx, ry, rz), scaled (sx, sy, sz) */
    add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
        let g = geo.index ? geo.toNonIndexed() : geo;
        if (g !== geo) geo.dispose();
        for (const a of Object.keys(g.attributes)) if (a !== "position" && a !== "normal") g.deleteAttribute(a);
        _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
        g.applyMatrix4(_m);
        const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        this.parts.push(g);
        return this;
    }
    box(w, h, d, color, x, y, z, ry = 0, rx = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz); }
    cyl(rt, rb, h, color, x, y, z, seg = 10, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y, z, rx, ry, rz); }
    ball(r, color, x, y, z, sx = 1, sy = 1, sz = 1, seg = 8) { return this.add(new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)), color, x, y, z, 0, 0, 0, sx, sy, sz); }
    torus(r, t, color, x, y, z, rx = 0, ry = 0, rz = 0, seg = 12) { return this.add(new THREE.TorusGeometry(r, t, 6, seg), color, x, y, z, rx, ry, rz); }
    cone(r, h, color, x, y, z, seg = 8, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.ConeGeometry(r, h, seg), color, x, y, z, rx, ry, rz); }
    /** → one geometry (null when empty) */
    done() { if (!this.parts.length) return null; const g = mergeGeometries(this.parts, false); for (const p of this.parts) p.dispose(); this.parts = []; g.computeBoundingSphere(); return g; }
}
/** The one material every vertex-coloured model shares (per room it's owned by the room; this is the shared default). */
export const vcMat = (opts = {}) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.62, metalness: 0.05 }, opts));

// ── the 14 goods (≈ 0.18 m across; y = 0 is the shelf) ──────────────────────────────────────────────────────────────
const FOIL = "#C9CED3", FOIL2 = "#AEB4BA";
const GOOD = {
    kugel: k => k.box(0.19, 0.055, 0.15, FOIL, 0, 0.028, 0).box(0.17, 0.03, 0.13, "#D9A441", 0, 0.065, 0).box(0.05, 0.008, 0.04, "#A86F1F", -0.03, 0.081, 0.02).box(0.04, 0.008, 0.03, "#A86F1F", 0.045, 0.081, -0.03),
    kugelSweet: k => k.cyl(0.09, 0.08, 0.055, FOIL2, 0, 0.028, 0, 14).cyl(0.082, 0.082, 0.03, "#F2CF6B", 0, 0.066, 0, 14).box(0.03, 0.008, 0.012, "#C98B2B", 0.02, 0.083, 0.01).box(0.012, 0.008, 0.03, "#C98B2B", -0.03, 0.083, -0.02),
    cake: k => k.box(0.2, 0.09, 0.1, "#9C5A23", 0, 0.045, 0).box(0.2, 0.012, 0.1, "#6E3B12", 0, 0.095, 0).box(0.03, 0.1, 0.104, "#FFFFFF", 0, 0.05, 0),
    rugelach: k => { k.box(0.2, 0.02, 0.14, "#FFFFFF", 0, 0.01, 0); for (let i = 0; i < 4; i++) k.torus(0.028, 0.014, "#B9772E", -0.06 + (i % 2) * 0.11, 0.035, -0.03 + Math.floor(i / 2) * 0.06, Math.PI / 2, 0, i * 0.7, 8); return k; },
    sushi: k => { k.box(0.21, 0.018, 0.12, "#1C1C1C", 0, 0.009, 0); for (let i = 0; i < 3; i++) { k.cyl(0.026, 0.026, 0.04, "#FAFAF5", -0.06 + i * 0.06, 0.038, 0, 10); k.cyl(0.02, 0.02, 0.006, i === 1 ? "#4E8B3A" : "#F4733A", -0.06 + i * 0.06, 0.061, 0, 10); } return k.box(0.03, 0.02, 0.03, "#7CB342", 0.085, 0.028, 0.03); },
    pan: k => k.cyl(0.085, 0.075, 0.035, "#2B2B2B", -0.02, 0.018, 0, 16).box(0.1, 0.016, 0.022, "#5D4037", 0.11, 0.03, 0),
    seltzer: k => k.cyl(0.04, 0.045, 0.17, "#3FA9D6", 0, 0.085, 0, 12).cyl(0.025, 0.035, 0.04, "#B0BEC5", 0, 0.19, 0, 10).box(0.05, 0.012, 0.012, "#B0BEC5", 0.03, 0.2, 0),
    pillow: k => k.ball(0.1, "#F7F4EE", 0, 0.045, 0, 1.0, 0.42, 0.75, 10).box(0.08, 0.004, 0.06, "#9FC5E8", 0, 0.088, 0),
    blower: k => k.box(0.12, 0.1, 0.08, "#F57C00", -0.03, 0.05, 0).cyl(0.025, 0.02, 0.17, "#424242", 0.09, 0.05, 0, 8, 0, 0, Math.PI / 2).box(0.04, 0.05, 0.02, "#212121", -0.03, 0.12, 0),
    balloon: k => k.ball(0.045, "#E91E63", -0.05, 0.045, 0).ball(0.045, "#29B6F6", 0.04, 0.045, 0.02).ball(0.045, "#FFEB3B", 0, 0.045, -0.05).box(0.16, 0.004, 0.13, "#ECEFF1", 0, 0.002, 0),
    chicken: k => k.ball(0.06, "#FDD835", 0, 0.06, 0, 1.3, 0.8, 0.8, 8).ball(0.03, "#FDD835", 0.075, 0.105, 0).box(0.02, 0.03, 0.008, "#E53935", 0.08, 0.14, 0).cone(0.012, 0.03, "#FB8C00", 0.11, 0.1, 0, 6, 0, 0, -Math.PI / 2),
    giftbox: k => k.box(0.15, 0.12, 0.15, "#8E44AD", 0, 0.06, 0).box(0.155, 0.125, 0.025, "#F1C40F", 0, 0.062, 0).box(0.025, 0.125, 0.155, "#F1C40F", 0, 0.062, 0).torus(0.025, 0.008, "#F1C40F", 0, 0.135, 0, 0, 0, 0, 10),
    washToken: k => { for (let i = 0; i < 4; i++) k.cyl(0.035, 0.035, 0.012, i % 2 ? "#4FC3F7" : "#0288D1", (i % 2) * 0.07 - 0.035, 0.006 + Math.floor(i / 2) * 0.013, (i % 2) * 0.02, 12); return k.box(0.08, 0.06, 0.008, "#FFFFFF", 0, 0.03, -0.05); },
    airFresh: k => k.cone(0.055, 0.12, "#2E7D32", 0, 0.07, 0, 3).box(0.01, 0.05, 0.004, "#FFFFFF", 0, 0.15, 0).box(0.12, 0.01, 0.06, "#C8E6C9", 0, 0.005, 0),
};
const GCACHE = new Map();
/** The merged geometry of good g (cached; shared by every shop — never disposed by a room). */
export function goodGeo(g) {
    if (GCACHE.has(g)) return GCACHE.get(g);
    const f = GOOD[g], geo = f ? f(new Kit()).done() : new THREE.BoxGeometry(0.16, 0.16, 0.16);
    GCACHE.set(g, geo);
    return geo;
}
export const GOOD_IDS = Object.keys(GOOD);

/** A cardboard box with tape (the back room's stock — instanced). */
let BOXGEO = null;
export function boxGeo() {
    if (BOXGEO) return BOXGEO;
    BOXGEO = new Kit().box(0.55, 0.42, 0.45, "#C8A165", 0, 0.21, 0).box(0.56, 0.02, 0.1, "#E3C99A", 0, 0.42, 0).box(0.1, 0.3, 0.452, "#B48A50", 0.18, 0.2, 0).done();
    return BOXGEO;
}

// ── the KINDS' props (on the shop floor: x / z relative to the shop floor's centre; the room is 6.2 × 5.6) ─────────
// Each returns { solid: Kit (opaque), glass: Kit (see-through), glow: Kit (lit), cols: [[x0, x1, z0, z1]] } — the room
// merges them into ≤ 3 meshes. Free spots on the shop floor: the back-right corner (x 1.2…3.0, z −2.7…−1.0), the right
// wall strip (x 2.6…3.0), the ceiling. (The counter stands at x 0.8…2.4, z −0.1…0.5; the door is at x 1.6, z 2.8.)
const STEEL = "#B8C2CA", DARK = "#37474F", WOOD = "#8D6E63", WOOD2 = "#6D4C41";
function deckOven(k, glow, x, z) {
    k.box(1.0, 0.9, 0.75, STEEL, x, 0.45, z).box(1.0, 0.7, 0.75, "#A7B1B9", x, 1.25, z).box(0.98, 0.06, 0.77, DARK, x, 0.9, z);
    for (const y of [0.5, 1.25]) { k.box(0.82, 0.05, 0.04, "#ECEFF1", x, y + 0.24, z + 0.39); glow.box(0.7, 0.3, 0.02, "#FF8F00", x, y, z + 0.385); }
    k.box(1.06, 0.12, 0.8, "#90A4AE", x, 1.66, z);
}
export const KIND_PROPS = {
    kugel(k, glass, glow) {
        deckOven(k, glow, 1.9, -2.35); deckOven(k, glow, 2.75, -1.55);
        // the steam table on the counter: a steel well + 3 pans
        k.box(1.5, 0.08, 0.5, STEEL, 1.6, 0.99, 0.2);
        for (let i = 0; i < 3; i++) { k.box(0.42, 0.05, 0.36, FOIL, 1.1 + i * 0.5, 1.05, 0.2); k.box(0.38, 0.02, 0.32, ["#D9A441", "#F2CF6B", "#C98B2B"][i], 1.1 + i * 0.5, 1.08, 0.2); }
        glass.box(1.5, 0.3, 0.02, "#DDEEFF", 1.6, 1.2, 0.48);
        return [[1.35, 3.1, -2.75, -1.15]];
    },
    cake(k, glass, glow) {
        // a glass case beside the counter, cakes inside
        k.box(1.2, 0.7, 0.6, "#F5F0E6", 2.5, 0.35, 1.3);
        for (let i = 0; i < 3; i++) { k.cyl(0.14, 0.14, 0.12, ["#F8BBD0", "#8D5524", "#FFF3E0"][i], 2.15 + i * 0.35, 0.78, 1.3, 14); k.cyl(0.145, 0.145, 0.02, "#FFFFFF", 2.15 + i * 0.35, 0.85, 1.3, 14); }
        glass.box(1.2, 0.42, 0.6, "#E3F2FD", 2.5, 0.92, 1.3);
        // bread racks in the corner: a wire frame + loaves
        for (const [x, z] of [[1.7, -2.45], [2.6, -2.45]]) {
            for (const sx of [-0.38, 0.38]) k.box(0.04, 1.8, 0.04, "#9E9E9E", x + sx, 0.9, z);
            for (let lv = 0; lv < 4; lv++) { k.box(0.8, 0.02, 0.4, "#BDBDBD", x, 0.35 + lv * 0.42, z); for (let b = 0; b < 3; b++) k.ball(0.09, lv % 2 ? "#C68642" : "#E0A15A", x - 0.24 + b * 0.24, 0.42 + lv * 0.42, z, 1.6, 0.7, 0.9, 7); }
        }
        // a stand mixer on the counter
        k.box(0.18, 0.06, 0.24, "#E91E63", 0.95, 1.0, 0.2).box(0.07, 0.3, 0.07, "#E91E63", 0.95, 1.16, 0.1).box(0.12, 0.1, 0.26, "#E91E63", 0.95, 1.32, 0.18).cyl(0.08, 0.06, 0.12, STEEL, 0.95, 1.1, 0.25, 12);
        return [[1.2, 3.05, -2.7, -2.2], [1.85, 3.15, 0.95, 1.65]];
    },
    sushi(k, glass, glow) {
        // a bar along the right wall + 3 stools + the fish case on it
        k.box(0.55, 1.0, 2.6, "#3E2723", 2.75, 0.5, -1.2).box(0.62, 0.05, 2.66, "#D7CCC8", 2.72, 1.02, -1.2);
        for (let i = 0; i < 3; i++) { const z = -2.2 + i * 0.95; k.cyl(0.2, 0.2, 0.06, "#B71C1C", 2.1, 0.72, z, 12).cyl(0.04, 0.04, 0.7, DARK, 2.1, 0.36, z, 6).cyl(0.18, 0.2, 0.03, DARK, 2.1, 0.02, z, 10); }
        k.box(0.35, 0.18, 2.0, "#ECEFF1", 2.85, 1.13, -1.2);
        for (let i = 0; i < 6; i++) k.box(0.22, 0.06, 0.22, i % 2 ? "#F4733A" : "#E57373", 2.85, 1.25, -2.0 + i * 0.32);
        glass.box(0.36, 0.25, 2.02, "#E0F7FA", 2.85, 1.34, -1.2);
        // a red lantern + the noren over the back
        k.ball(0.18, "#D32F2F", 1.6, 2.25, -1.8, 1, 1.25, 1, 10).cyl(0.06, 0.06, 0.05, "#212121", 1.6, 2.5, -1.8, 8).cyl(0.06, 0.06, 0.05, "#212121", 1.6, 2.0, -1.8, 8);
        for (let i = 0; i < 4; i++) k.box(0.36, 0.55, 0.02, i % 2 ? "#283593" : "#3949AB", 0.6 + i * 0.38, 2.25, -2.72);
        return [[2.45, 3.1, -2.6, 0.2]];
    },
    handy(k, glass, glow) {
        // a pegboard on the back-right wall + hanging tools + a bin of brooms
        k.box(2.0, 1.6, 0.05, "#C49A6C", 2.05, 1.35, -2.72);
        for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) k.box(0.025, 0.025, 0.01, "#8D6E63", 1.15 + c * 0.2, 0.7 + r * 0.26, -2.69);
        const tools = [["#D32F2F", 0.06, 0.4], ["#455A64", 0.05, 0.32], ["#FBC02D", 0.08, 0.28], ["#1976D2", 0.05, 0.36], ["#455A64", 0.12, 0.08], ["#388E3C", 0.05, 0.3]];
        tools.forEach(([c, w, h], i) => k.box(w, h, 0.04, c, 1.3 + i * 0.3, 1.6 - (i % 2) * 0.5, -2.66));
        k.cyl(0.25, 0.22, 0.5, "#546E7A", 2.75, 0.25, -1.4, 12);
        for (let i = 0; i < 4; i++) k.cyl(0.015, 0.015, 1.3, "#A1887F", 2.68 + (i % 2) * 0.12, 0.9, -1.48 + Math.floor(i / 2) * 0.14, 6, 0.08 * (i - 1.5), 0, 0.06 * (i - 1.5));
        return [[2.45, 3.05, -1.7, -1.1], [1.0, 3.1, -2.8, -2.6]];
    },
    party(k, glass, glow) {
        // a cloud of balloons on the ceiling + strings, streamers across, a piñata
        const C = ["#E91E63", "#29B6F6", "#FFEB3B", "#66BB6A", "#AB47BC", "#FF7043"];
        for (let i = 0; i < 16; i++) { const x = -2.4 + (i % 8) * 0.7, z = -2.4 + Math.floor(i / 8) * 1.0 + (i % 3) * 0.15; k.ball(0.17, C[i % C.length], x, 2.5 - (i % 3) * 0.06, z, 1, 1.15, 1, 8); k.box(0.006, 0.3, 0.006, "#ECEFF1", x, 2.18 - (i % 3) * 0.06, z); }
        for (let i = 0; i < 12; i++) k.box(0.48, 0.06, 0.01, C[i % C.length], -2.6 + i * 0.48, 2.55 - (i % 2) * 0.08, 0.6, 0, 0, (i % 2 ? 0.18 : -0.18));
        k.box(0.5, 0.35, 0.3, "#FF4081", 2.4, 1.9, -2.0).cone(0.08, 0.2, "#FFEB3B", 2.65, 1.95, -2.0, 6, 0, 0, -Math.PI / 2).box(0.01, 0.5, 0.01, "#795548", 2.4, 2.35, -2.0);
        // a balloon bouquet tied to a weight in the back-right corner
        for (let i = 0; i < 7; i++) { const a = i * 0.9; k.ball(0.14, C[i % C.length], 2.6 + Math.cos(a) * 0.22, 1.55 + (i % 3) * 0.2, -1.1 + Math.sin(a) * 0.22, 1, 1.15, 1, 8); k.box(0.006, 1.3, 0.006, "#ECEFF1", 2.6, 0.75, -1.1); }
        k.box(0.2, 0.15, 0.2, "#455A64", 2.6, 0.075, -1.1);
        return [[2.4, 2.8, -1.3, -0.9]];
    },
    carcare(k, glass, glow) {
        // a tyre stack, a parts rack of oil cans, a hanging pine freshener on the wall
        for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) k.torus(0.28, 0.11, "#212121", 2.0 + s * 0.75, 0.11 + i * 0.22, -2.3, Math.PI / 2, 0, 0, 14).cyl(0.17, 0.17, 0.2, "#9E9E9E", 2.0 + s * 0.75, 0.11 + i * 0.22, -2.3, 10);
        k.box(0.04, 1.8, 1.6, "#455A64", 3.02, 0.9, -0.95);
        for (const z of [-1.75, -0.15]) k.box(0.45, 1.8, 0.04, "#455A64", 2.8, 0.9, z);
        for (let lv = 0; lv < 4; lv++) { k.box(0.45, 0.03, 1.6, "#607D8B", 2.8, 0.13 + lv * 0.42, -0.95); for (let i = 0; i < 4; i++) k.cyl(0.07, 0.07, 0.22, ["#FBC02D", "#1565C0", "#D32F2F", "#2E7D32"][(i + lv) % 4], 2.8, 0.255 + lv * 0.42, -1.5 + i * 0.37, 8); }
        k.cone(0.4, 0.8, "#2E7D32", 1.1, 1.75, -2.7, 3, 0, 0, 0).box(0.02, 0.4, 0.01, "#FFFFFF", 1.1, 2.3, -2.7);
        k.box(1.2, 0.6, 0.02, "#1565C0", 0.3, 1.9, -2.72);
        return [[1.65, 3.15, -2.65, -1.95], [2.5, 3.1, -1.8, -0.1]];
    },
};
/** The cash register on the counter: { body (merged Kit), drawer geometry } (the drawer is its own mesh: it slides). */
export function registerKit(k, x, y, z) {
    k.box(0.36, 0.14, 0.3, "#263238", x, y + 0.07, z).box(0.3, 0.12, 0.04, "#37474F", x, y + 0.2, z - 0.1, 0, -0.5).box(0.24, 0.07, 0.02, "#80CBC4", x, y + 0.22, z - 0.08, 0, -0.5);
    for (let i = 0; i < 6; i++) k.box(0.05, 0.015, 0.05, "#ECEFF1", x - 0.1 + (i % 3) * 0.07, y + 0.15, z + 0.04 + Math.floor(i / 3) * 0.07);
    return new Kit().box(0.32, 0.06, 0.26, "#455A64", 0, 0, 0).box(0.1, 0.02, 0.02, "#B0BEC5", 0, 0.0, 0.14).done();
}
/** The back room's oven (baking kinds): body Kit + a door geometry (hinged at its bottom edge). */
export function ovenKit(k, x, z) {
    k.box(0.95, 1.05, 0.75, STEEL, x, 0.525, z).box(0.95, 0.08, 0.76, DARK, x, 1.05, z);
    for (let i = 0; i < 4; i++) k.cyl(0.035, 0.035, 0.03, "#212121", x - 0.3 + i * 0.2, 0.98, z + 0.38, 8, Math.PI / 2);
    return new Kit().box(0.78, 0.55, 0.04, "#455A64", 0, 0.275, 0).box(0.56, 0.32, 0.02, "#1A1A1A", 0, 0.3, 0.02).box(0.5, 0.035, 0.035, "#ECEFF1", 0, 0.5, 0.05).done();
}

// ── 📦 Feldman's depot: a little warehouse (local frame: the ✋ is at (−1.6, 0), the door faces −X) ─────────────────
export function depotKit() {
    const k = new Kit();
    const WALL = "#9EA7AD", WALL2 = "#8A949A", ROOF = "#5D6D75";
    // the slab, the walls (corrugated: vertical ribs), the roof
    k.box(4.6, 0.12, 6.0, "#9E9E9E", 2.0, 0.06, 0);
    k.box(0.12, 3.2, 6.0, WALL, 4.25, 1.6, 0);                                   // back
    for (const z of [-2.95, 2.95]) k.box(4.4, 3.2, 0.12, WALL, 2.05, 1.6, z);    // sides
    for (const z of [-2.0, 2.0]) k.box(0.14, 3.2, 1.9, WALL, -0.1, 1.6, z * 1.0 + (z > 0 ? 0.05 : -0.05));   // the front either side of the door
    k.box(0.14, 0.7, 2.2, WALL, -0.1, 2.85, 0);                                  // over the door
    for (let i = 0; i < 22; i++) { const z = -2.9 + i * 0.27; k.box(0.04, 3.1, 0.06, WALL2, 4.32, 1.55, z); }
    for (let i = 0; i < 16; i++) { const x = 0.05 + i * 0.27; for (const z of [-3.02, 3.02]) k.box(0.06, 3.1, 0.04, WALL2, x, 1.55, z); }
    k.box(4.9, 0.12, 6.4, ROOF, 2.05, 3.26, 0, 0, 0, -0.05);
    // the door frame + its rolled-up drum (the door itself is its own mesh — it rolls)
    k.box(0.2, 2.5, 0.12, "#FFB300", -0.18, 1.25, -1.12).box(0.2, 2.5, 0.12, "#FFB300", -0.18, 1.25, 1.12).cyl(0.16, 0.16, 2.3, "#78909C", -0.22, 2.62, 0, 10, Math.PI / 2);
    // pallets of boxes outside, by the door
    const pallet = (x, z, n, ry) => { k.box(1.1, 0.14, 1.0, "#A1887F", x, 0.07, z, ry); for (let i = 0; i < n; i++) k.box(0.48, 0.4, 0.44, ["#C8A165", "#BF9A5E", "#D1AB70"][i % 3], x - 0.26 + (i % 2) * 0.52, 0.34 + Math.floor(i / 4) * 0.41, z - 0.23 + (Math.floor(i / 2) % 2) * 0.46, ry); };
    pallet(-1.2, 2.3, 8, 0.1); pallet(-1.4, -2.4, 6, -0.15); pallet(1.6, 2.0, 8, 0);
    // a forklift (yellow body, a mast, the forks, wheels, a cage)
    const fx = -2.6, fz = 3.6;
    k.box(1.1, 0.6, 0.8, "#FBC02D", fx, 0.55, fz).box(0.5, 0.5, 0.75, "#F9A825", fx + 0.3, 1.05, fz).box(0.06, 1.0, 0.06, "#212121", fx - 0.2, 1.6, fz - 0.35).box(0.06, 1.0, 0.06, "#212121", fx - 0.2, 1.6, fz + 0.35).box(0.6, 0.05, 0.8, "#212121", fx, 2.1, fz)
        .box(0.08, 1.7, 0.6, "#424242", fx - 0.6, 0.9, fz).box(0.7, 0.05, 0.08, "#9E9E9E", fx - 0.95, 0.1, fz - 0.2).box(0.7, 0.05, 0.08, "#9E9E9E", fx - 0.95, 0.1, fz + 0.2);
    for (const [wx, wz] of [[-0.35, -0.42], [-0.35, 0.42], [0.4, -0.42], [0.4, 0.42]]) k.cyl(0.2, 0.2, 0.14, "#212121", fx + wx, 0.2, fz + wz, 10, Math.PI / 2);
    // inside: shelving racks full of boxes + Feldman's desk
    for (const z of [-2.3, 2.3]) { k.box(3.2, 0.05, 0.9, "#E65100", 2.2, 1.0, z).box(3.2, 0.05, 0.9, "#E65100", 2.2, 2.0, z); for (let i = 0; i < 6; i++) { k.box(0.45, 0.4, 0.4, "#C8A165", 0.9 + i * 0.52, 1.23, z); k.box(0.45, 0.4, 0.4, "#BF9A5E", 0.9 + i * 0.52, 2.23, z); } }
    k.box(1.0, 0.75, 0.6, "#5D4037", 0.6, 0.375, -0.6).box(0.3, 0.22, 0.03, "#263238", 0.6, 0.86, -0.75);
    const body = k.done();
    const door = new Kit().box(0.08, 2.4, 2.2, "#B0BEC5", 0, 1.2, 0);
    for (let i = 0; i < 12; i++) door.box(0.1, 0.03, 2.2, "#90A4AE", 0.0, 0.1 + i * 0.2, 0);
    return { body, door: door.done(), cols: 5 };
}
