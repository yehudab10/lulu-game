// features/manhattan/models.js — Manhattan's town pieces, built from boxes in code (the yeshiva/models.js pattern): one
// THREE.Group per piece with NAMED materials, registered straight into `models[key]`, so the town engine (build.js ›
// layoutFace, def.faceKinds) merges them into its clusters like any Blender model — ~0 extra draw calls. Tints by material
// name (Walls / Trim / Base). Front = +Z (the street), origin = the footprint's middle at the ground.
//
// Cheap by construction: ONE band box per floor wraps all four faces ("Window": the glow look — lit at night by atmos),
// four corner piers, a base, a cornice, a roof box. ≈ 250–450 triangles a tower; they read TALL from the street.
//   mh_tower_a  a 1920s office tower: stone base, a setback at 2/3, a stepped crown        22 × 20, 66 m
//   mh_tower_b  a squat bank block: a heavy base, a cornice, a water tower on the roof        20 × 18, 40 m
//   mh_tower_c  a slim glass tower: blue curtain wall, a spire                               16 × 18, 98 m
//   mh_low      an old six-storey: brick, a stone cornice, a fire escape                     14 × 16, 23 m
import * as THREE from "three";
import { models } from "../../models.js";

const MATS = new Map();
function mat(name, color, o = {}) {
    const k = name + color;
    if (MATS.has(k)) return MATS.get(k);
    const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8 }, o));
    m.name = name;
    MATS.set(k, m);
    return m;
}
function box(g, m, w, h, d, x, y, z) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    g.add(o);
    return o;
}
/** A shaft: the walls, a window band per floor round all four faces, corner piers. */
function shaft(g, M, w, d, y0, y1, floor = 3.6, z = 0) {
    const h = y1 - y0;
    box(g, M.walls, w, h, d, 0, y0 + h / 2, z);
    for (let y = y0 + floor * 0.55; y < y1 - 1.2; y += floor) box(g, M.win, w + 0.12, floor * 0.42, d + 0.12, 0, y, z);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, M.walls, 0.9, h, 0.9, sx * (w / 2 - 0.3), y0 + h / 2, z + sz * (d / 2 - 0.3));
    // two piers up the street face so the bands read as windows, not stripes
    for (const sx of [-1 / 6, 1 / 6]) box(g, M.walls, 0.7, h, 0.3, sx * w, y0 + h / 2, z + d / 2 + 0.1);
    // … and up the sides (one box right through the building stands out of both of them)
    for (const sz of [-1 / 6, 1 / 6]) box(g, M.walls, w + 0.3, h, 0.7, 0, y0 + h / 2, z + sz * d);
}
/** The street floor: stone piers, big shop windows (the glow look: glass by day, lit at night), a lobby door, a fascia,
 *  an awning over the windows — what she sees from the sidewalk and behind the car. */
function base(g, M, w, d, h) {
    box(g, M.base, w + 0.4, h, d + 0.4, 0, h / 2, 0);
    const f = d / 2 + 0.22, wh = Math.min(3.4, h - 1.4), nb = Math.max(2, Math.round(w / 4.2)), bw = (w - 0.6) / nb;
    for (let k = 0; k < nb; k++) {
        const x = -w / 2 + 0.3 + bw * (k + 0.5);
        if (k === Math.floor(nb / 2)) { box(g, M.dark, bw * 0.7, wh, 0.2, x, 0.1 + wh / 2, f); box(g, M.trim, bw * 0.8, 0.25, 0.3, x, wh + 0.25, f + 0.05); continue; }   // the lobby door
        box(g, M.shop, bw - 0.7, wh - 0.5, 0.12, x, 0.6 + (wh - 0.5) / 2, f);                 // a shop window
        box(g, M.trim, bw - 0.5, 0.28, 0.3, x, 0.35, f + 0.04);                               // its sill
    }
    for (let k = 0; k <= nb; k++) box(g, M.pier, 0.55, h, 0.5, -w / 2 + 0.3 + bw * k, h / 2, f + 0.05);      // the piers
    // the SIDES (ci/polish-away: on every corner a blank wall three men high stood at her shoulder): piers, tall windows between
    // them, a row of small ones over those where there's height for it — each box goes through the building, so it's on both
    const ns = Math.max(3, Math.round(d / 4.4)), bd = (d - 0.6) / ns;
    for (let k = 0; k < ns; k++) {
        const z = -d / 2 + 0.3 + bd * (k + 0.5);
        box(g, M.win, w + 0.56, wh - 0.7, bd - 1.3, 0, 1.0 + (wh - 0.7) / 2, z);
        if (h > 6.5) box(g, M.win, w + 0.56, 1.1, bd - 1.7, 0, wh + 2.3, z);
    }
    for (let k = 0; k <= ns; k++) box(g, M.pier, w + 0.8, h, 0.5, 0, h / 2, -d / 2 + 0.3 + bd * k);
    box(g, M.trim, w + 0.9, 0.35, d + 0.45, 0, 0.5, 0);                                       // a plinth line all round
    box(g, M.fascia, w + 0.2, 0.9, 0.3, 0, wh + 0.9, f + 0.08);                              // the fascia (a sign band)
    const aw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.12, 1.6), M.awning);           // an awning, tilted
    aw.position.set(0, wh + 0.2, f + 0.8); aw.rotation.x = 0.28; g.add(aw);
    box(g, M.trim, w + 0.8, 0.6, d + 0.8, 0, h + 0.3, 0);                                    // a string course
}

export const DIMS = {
    mh_tower_a: { w: 22, d: 20, prot: 0.6 },
    mh_tower_b: { w: 20, d: 18, prot: 0.6 },
    mh_tower_c: { w: 16, d: 18, prot: 0.6 },
    mh_low: { w: 14, d: 16, prot: 0.6 },
};
function mats(walls, trim, baseC) {
    return { walls: mat("Walls", walls), trim: mat("Trim", trim), base: mat("Base", baseC), dark: mat("Door", "#3A3F46"),
        win: mat("Window", "#3B5266", { roughness: 0.35 }), roof: mat("Roof", "#4A4F55"),
        shop: mat("ShopWindow", "#A9C7D8", { roughness: 0.25 }), pier: mat("Pier", "#E2DACB"), fascia: mat("Fascia", "#263238"),
        awning: mat("Awning", "#2E7D32") };
}
function towerA() {
    const g = new THREE.Group(); g.name = "MhTowerA";
    const { w, d } = DIMS.mh_tower_a, M = mats("#C9B99A", "#E9E1CF", "#B8AA92");
    base(g, M, w, d, 8);
    shaft(g, M, w, d, 8.6, 46);
    box(g, M.trim, w + 0.6, 0.8, d + 0.6, 0, 46.4, 0);
    shaft(g, M, w * 0.72, d * 0.72, 46.8, 62);
    box(g, M.trim, w * 0.72 + 0.6, 0.7, d * 0.72 + 0.6, 0, 62.3, 0);
    box(g, M.walls, w * 0.4, 3.2, d * 0.4, 0, 64.2, 0);                          // the stepped crown
    box(g, M.roof, w * 0.2, 1.6, d * 0.2, 0, 66.6, 0);
    return g;
}
function towerB() {
    const g = new THREE.Group(); g.name = "MhTowerB";
    const { w, d } = DIMS.mh_tower_b, M = mats("#B7A58C", "#DCD3C0", "#A89A84");
    base(g, M, w, d, 10);
    shaft(g, M, w, d, 10.6, 38);
    box(g, M.trim, w + 1.4, 1.2, d + 1.4, 0, 38.6, 0);                           // the heavy cornice
    // a water tower on the roof (very New York)
    const wood = mat("Wood", "#6D4C41"), legs = mat("Legs", "#3E2723");
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 3.4, 8), wood); tank.position.set(-4, 42.6, -3); g.add(tank);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.4, 8), wood); cone.position.set(-4, 45, -3); g.add(cone);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, legs, 0.18, 1.8, 0.18, -4 + a * 1.2, 40.1, -3 + b * 1.2);
    return g;
}
function towerC() {
    const g = new THREE.Group(); g.name = "MhTowerC";
    const { w, d } = DIMS.mh_tower_c, M = mats("#7FA6C2", "#D0DCE6", "#9AA8B4");
    base(g, M, w, d, 6);
    shaft(g, M, w, d, 6.6, 92, 3.4);
    box(g, M.trim, w + 0.3, 0.5, d + 0.3, 0, 92.2, 0);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.5, 9, 6), M.trim); spire.position.set(0, 97, 0); g.add(spire);
    return g;
}
function low() {
    const g = new THREE.Group(); g.name = "MhLow";
    const { w, d } = DIMS.mh_low, M = mats("#9C5B45", "#D8CDB8", "#8F6A58");
    base(g, M, w, d, 4.2);
    shaft(g, M, w, d, 4.8, 21.5, 3.3);
    box(g, M.trim, w + 1.0, 0.9, d + 1.0, 0, 21.9, 0);                           // the stone cornice
    const iron = mat("Iron", "#2B2B2B");                                          // the fire escape
    for (let y = 6.2; y < 21; y += 3.3) box(g, iron, w * 0.42, 0.12, 1.1, w * 0.2, y, d / 2 + 0.6);
    box(g, iron, 0.1, 15.5, 0.1, w * 0.2 + w * 0.2, 13.4, d / 2 + 1.1);
    return g;
}

const BUILD = { mh_tower_a: towerA, mh_tower_b: towerB, mh_tower_c: towerC, mh_low: low };
/** Register the pieces (once): the town engine finds them in models[] before Manhattan builds. */
export function registerModels() {
    for (const [k, fn] of Object.entries(BUILD)) if (!models[k]) models[k] = fn();
}
registerModels();
