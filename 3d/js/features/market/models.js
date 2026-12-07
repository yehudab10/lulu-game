// features/market/models.js — GLATT MAHAL's building, built from primitives in code (like features/cityhall's hall): one
// THREE.Group with NAMED materials registered straight into `models[key]`, so the town engine (build.js › layoutFace, a
// town's `uses.market`) merges it into its vertex-coloured clusters — ~0 extra draw calls, ~2k triangles. Tints by material
// name (Walls / Band / Trim / Roof / Awning).
//
//   market_store   a big low box store: a tall entrance portal (the town's sign on it — Anchor_sign), a glass front with
//                  sliding doors (Anchor_door, right of centre), striped awnings over the windows either side, a green /
//                  blue band, the roof's HVAC boxes, a cart corral full of carts on the plaza, bollards, painted bays.
//                  Front = +Z (the street).
import * as THREE from "three";
import { models } from "../../models.js";

const MATS = new Map();
function mat(name, color, o = {}) {
    const k = name + color;
    if (MATS.has(k)) return MATS.get(k);
    const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.78 }, o));
    m.name = name;
    MATS.set(k, m);
    return m;
}
function box(g, m, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
    g.add(o);
    return o;
}
function cyl(g, m, r0, r1, h, x, y, z, seg = 8, rx = 0, rz = 0) {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
    o.position.set(x, y, z); o.rotation.set(rx, 0, rz);
    g.add(o);
    return o;
}
function anchor(g, name, x, y, z) { const o = new THREE.Object3D(); o.name = name; o.position.set(x, y, z); g.add(o); return o; }

/** A shopping cart (local: the handle at −z, the basket toward +z; ~1 m long), into group g at (x, z) turned ry. */
export function cartParts(g, m, x, z, ry = 0, y = 0) {
    const c = new THREE.Group(); c.position.set(x, y, z); c.rotation.y = ry; g.add(c);
    box(c, m.wire, 0.56, 0.42, 0.82, 0, 0.78, 0.05);                 // the basket (a solid tinted block: reads as a cart at 10 m)
    box(c, m.dark, 0.6, 0.05, 0.86, 0, 1.0, 0.05);                   // its rim
    box(c, m.dark, 0.5, 0.04, 0.7, 0, 0.32, 0.0);                    // the lower rack
    box(c, m.handle, 0.62, 0.06, 0.06, 0, 1.05, -0.42);              // the handle (the store's colour)
    for (const sx of [-0.24, 0.24]) {
        box(c, m.dark, 0.04, 0.72, 0.04, sx, 0.62, -0.36);           // the back posts
        box(c, m.dark, 0.04, 0.3, 0.04, sx, 0.2, 0.36);              // the front posts
        for (const sz of [-0.34, 0.36]) cyl(c, m.wheel, 0.06, 0.06, 0.04, sx, 0.06, sz, 8, 0, Math.PI / 2);
    }
    return c;
}
export const cartMats = (handle = "#C62828") => ({
    wire: mat("CartWire", "#B8C2C8", { metalness: 0.5, roughness: 0.4 }), dark: mat("CartFrame", "#78848C", { metalness: 0.6, roughness: 0.4 }),
    handle: mat("Awning", handle), wheel: mat("CartWheel", "#263238"),
});

// local: x along the street, z toward the street; the footprint w 32 × d 18 round the origin, the plaza out to +12
export const STORE_DIMS = { w: 32, d: 18, prot: 3 };
export const STORE_KEY = "market_store";
function buildStore() {
    const g = new THREE.Group();
    g.name = "GlattMahal";
    const walls = mat("Walls", "#E8E1D3"), band = mat("Band", "#1B5E20"), trim = mat("Trim", "#F5F1E6"), roof = mat("Roof", "#5B5F66");
    const awn = mat("Awning", "#C62828"), awnW = mat("AwningWhite", "#FAFAFA"), glass = mat("StoreGlass", "#8FB9CC", { roughness: 0.15, metalness: 0.2 });
    const dark = mat("StoreFrame", "#37474F", { metalness: 0.4 }), conc = mat("Stone", "#B9B3A8", { roughness: 0.95 }), paint = mat("LotPaint", "#F5F5F5");
    const W = 32, D = 18, H = 7.2, zf = D / 2;
    // the plaza / sidewalk apron in front (meets the town's sidewalk) + painted cart bays
    box(g, conc, W, 0.06, 3.4, 0, 0.03, zf + 1.7);
    for (let i = 0; i < 6; i++) box(g, paint, 0.12, 0.012, 2.6, -14 + i * 2.2, 0.07, zf + 1.6);
    // the box: walls, a parapet band in the store's colour, the roof, a plinth
    box(g, walls, W, H, D, 0, H / 2, 0);
    box(g, band, W + 0.3, 1.0, D + 0.3, 0, H - 0.2, 0);
    box(g, trim, W + 0.5, 0.25, D + 0.5, 0, H + 0.42, 0);
    box(g, roof, W - 0.4, 0.3, D - 0.4, 0, H + 0.2, 0);
    box(g, trim, W + 0.1, 0.4, D + 0.1, 0, 0.2, 0);
    // the roof's HVAC boxes (seen from the road and from above)
    for (const [x, z, w] of [[-9, -2, 3.2], [-3, -4, 2.4], [6, -3, 3.6], [11, 1, 2.2]]) { box(g, mat("Hvac", "#9EA7AD", { metalness: 0.3 }), w, 1.1, 2.0, x, H + 0.9, z); box(g, dark, w * 0.8, 0.08, 1.6, x, H + 1.5, z); }
    // the glass front: two runs of windows either side of the portal (the portal's doors are right of centre, at x +6)
    const PX = 6, PW = 8;
    for (const [x0, x1] of [[-W / 2 + 1, PX - PW / 2 - 0.3], [PX + PW / 2 + 0.3, W / 2 - 1]]) {
        const w = x1 - x0, n = Math.max(1, Math.round(w / 2.6));
        box(g, glass, w, 2.6, 0.08, (x0 + x1) / 2, 1.75, zf + 0.05);
        for (let i = 0; i <= n; i++) box(g, dark, 0.1, 2.7, 0.12, x0 + i * w / n, 1.75, zf + 0.08);
        box(g, dark, w, 0.12, 0.14, (x0 + x1) / 2, 3.1, zf + 0.08); box(g, dark, w, 0.12, 0.14, (x0 + x1) / 2, 0.42, zf + 0.08);
        // posters in the windows (plain colour cards: the week's deals — the store's colours)
        for (let i = 0; i < n; i += 2) box(g, i % 4 ? mat("PosterY", "#FFD54F") : mat("PosterR", "#E53935"), 1.0, 1.3, 0.04, x0 + (i + 0.5) * w / n, 1.8, zf + 0.12);
        // a striped awning over them (stripes alternate the awning colour with white)
        const k = Math.max(4, Math.round(w / 0.9));
        for (let i = 0; i < k; i++) box(g, i % 2 ? awnW : awn, w / k, 0.1, 1.5, x0 + (i + 0.5) * w / k, 3.75, zf + 0.72, -0.38);
        box(g, awn, w, 0.32, 0.05, (x0 + x1) / 2, 3.38, zf + 1.42);
    }
    // the portal: a taller block round the doors, the sign on its face, glass sliding doors, a canopy
    const PH = 9.4, pz = zf + 0.6;
    box(g, band, PW, PH, 1.2, PX, PH / 2, pz - 0.2);
    box(g, trim, PW + 0.4, 0.3, 1.5, PX, PH + 0.15, pz - 0.2);
    box(g, glass, PW - 1.6, 3.2, 0.1, PX, 1.6 + 0.05, pz + 0.42);
    box(g, dark, 0.12, 3.3, 0.16, PX, 1.65, pz + 0.46);                       // the seam between the two sliding doors
    box(g, dark, PW - 1.4, 0.16, 0.18, PX, 3.3, pz + 0.46);
    for (const sx of [-1, 1]) box(g, dark, 0.14, 3.3, 0.18, PX + sx * (PW / 2 - 0.75), 1.65, pz + 0.46);
    box(g, trim, PW + 1.2, 0.22, 2.4, PX, 3.95, pz + 1.3);                     // the canopy over the doors
    for (const sx of [-1, 1]) cyl(g, dark, 0.07, 0.07, 3.9, PX + sx * (PW / 2 + 0.3), 1.95, pz + 2.35, 8);
    // the cart corral on the plaza (left of the doors): two rails + nested carts — and two loose ones, of course
    const cm = cartMats();
    const kx = PX - PW / 2 - 4.2, kz = zf + 2.0;
    for (const sz of [-0.45, 0.45]) { box(g, dark, 4.6, 0.06, 0.06, kx, 1.0, kz + sz); for (const ex of [-2.25, 2.25]) cyl(g, dark, 0.04, 0.04, 1.0, kx + ex, 0.5, kz + sz, 6); }
    for (let i = 0; i < 5; i++) cartParts(g, cm, kx - 1.6 + i * 0.36, kz, -Math.PI / 2);
    cartParts(g, cm, PX + PW / 2 + 2.4, zf + 2.4, 0.7);
    cartParts(g, cm, -11.5, zf + 2.6, -2.3);
    // bollards along the apron (yellow), a bench, the bottle-return machine by the wall
    const yel = mat("Bollard", "#FBC02D");
    for (let i = 0; i < 7; i++) { const x = -14 + i * 4.4; if (Math.abs(x - PX) < PW / 2 + 0.6) continue; cyl(g, yel, 0.14, 0.14, 0.9, x, 0.45, zf + 3.2, 8); }
    box(g, mat("Bench", "#6D4C41"), 2.0, 0.1, 0.5, -6, 0.48, zf + 0.6); box(g, mat("Bench", "#6D4C41"), 2.0, 0.5, 0.08, -6, 0.78, zf + 0.38);
    box(g, mat("ReturnBox", "#2E7D32"), 1.0, 1.9, 0.7, PX + PW / 2 + 0.9, 0.95, zf + 0.4); box(g, glass, 0.6, 0.5, 0.04, PX + PW / 2 + 0.9, 1.3, zf + 0.77);
    anchor(g, "Anchor_sign", PX, PH - 2.1, pz + 0.42);           // (the portal's face: the town's atlas sign)
    anchor(g, "Anchor_door", PX, 0, zf);
    return g;
}

let made = false;
/** Register the code-built model (idempotent; cheap — about two hundred primitives). */
export function makeModels() {
    if (made) return;
    made = true;
    models[STORE_KEY] = buildStore();
}
makeModels();
