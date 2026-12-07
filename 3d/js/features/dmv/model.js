// features/dmv/model.js — the Midwood DMV, built from primitives in code (like features/cityhall's hall): one THREE.Group
// with NAMED materials registered straight into `models[key]`, so the town engine (build.js › layoutFace, a town's `uses`)
// merges it into its vertex-coloured clusters — ~0 extra draw calls, ~1.4k triangles. Tints by material name.
//
//   dmv_office   a long, low, beige government box — a flat roof with a parapet + two rooftop units, a strip of windows
//                with the blinds half down, a glass double door under a blue canopy, a stanchion rope out front ("the line
//                starts here"), a flagpole, a bench nobody sits on — and on its right the ROAD TEST lot: painted bays,
//                orange cones, a lane, a little examiner's booth. Anchor_sign (the band over the windows), Anchor_door.
//                Front = +Z (the street).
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
function box(g, m, w, h, d, x, y, z, ry = 0) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z); o.rotation.y = ry;
    g.add(o);
    return o;
}
function cyl(g, m, r0, r1, h, x, y, z, seg = 8) {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
    o.position.set(x, y, z);
    g.add(o);
    return o;
}
function anchor(g, name, x, y, z) { const o = new THREE.Object3D(); o.name = name; o.position.set(x, y, z); g.add(o); return o; }

// local: x along the street, z toward the street; the lot w 26 × d 14 round the origin (+ prot out front)
export const OFFICE_DIMS = { w: 26, d: 14, prot: 2.0 };
export const OFFICE_KEY = "dmv_office";
/** The office's front door (local), for the room's own door + tests. */
export const DOOR_X = -4.0;
function buildOffice() {
    const g = new THREE.Group();
    g.name = "DMV";
    const walls = mat("Walls", "#D9CBAE"), trim = mat("Trim", "#F2EDE2"), roof = mat("Roof", "#6E7378"), accent = mat("Accent", "#1E4E8C");
    const glass = mat("DmvGlass", "#8FB4C9", { roughness: 0.2 }), blind = mat("Blind", "#EDE6D3", { roughness: 0.9 }), frame = mat("Frame", "#4A4F55", { metalness: 0.3 });
    const pave = mat("Pave", "#BDB8AE", { roughness: 0.95 }), asph = mat("Asphalt", "#4B4D52", { roughness: 1 }), paint = mat("Paint", "#F5F5F0");
    const cone = mat("Cone", "#FF6F00"), white = mat("ConeBand", "#FFFFFF"), pole = mat("Pole", "#B0B6BC", { metalness: 0.4 }), rope = mat("Rope", "#B71C1C");
    const unit = mat("RoofUnit", "#9EA4A9", { metalness: 0.2 }), hedge = mat("Hedge", "#55803F", { roughness: 1 });
    const W = 18, D = 8.6, H = 4.6, cx = -4.0, zb = -1.8, zf = zb + D / 2;          // the box: x −13 … 5, z −6.1 … +2.5
    // the forecourt pad (to the lot line) + the box, a plinth, the parapet, the roof
    box(g, pave, 18.4, 0.06, 4.8, cx, 0.03, zf + 2.4);
    box(g, walls, W, H, D, cx, H / 2, zb);
    box(g, trim, W + 0.1, 0.3, D + 0.1, cx, 0.15, zb);
    box(g, trim, W + 0.3, 0.35, D + 0.3, cx, H + 0.18, zb);
    box(g, roof, W - 0.3, 0.12, D - 0.3, cx, H + 0.3, zb);
    for (const [ux, uz] of [[-9, -3.4], [0.5, -2.6]]) { box(g, unit, 1.9, 0.9, 1.4, ux, H + 0.75, uz); box(g, frame, 1.5, 0.08, 1.0, ux, H + 1.24, uz); }
    // the sign band over the windows (the town atlas sign lands on it) in the accent blue
    box(g, accent, 13.2, 1.05, 0.12, cx + 0.6, 3.75, zf + 0.07);
    // the strip of windows (blinds half down), left and right of the door
    for (const [x0, x1] of [[-12.4, -6.1], [-1.9, 4.4]]) {
        const w = x1 - x0, x = (x0 + x1) / 2;
        box(g, frame, w + 0.2, 1.75, 0.1, x, 1.9, zf + 0.05);
        box(g, glass, w, 1.55, 0.06, x, 1.9, zf + 0.09);
        box(g, blind, w - 0.1, 0.6, 0.04, x, 2.35, zf + 0.12);
        for (let k = 1; k < Math.round(w / 1.6); k++) box(g, frame, 0.07, 1.55, 0.08, x0 + k * w / Math.round(w / 1.6), 1.9, zf + 0.12);
    }
    // the door: glass double doors, a frame, the blue canopy on two posts, the hours plate
    box(g, frame, 3.0, 2.7, 0.12, DOOR_X, 1.35, zf + 0.06);
    box(g, glass, 1.3, 2.4, 0.06, DOOR_X - 0.68, 1.25, zf + 0.12); box(g, glass, 1.3, 2.4, 0.06, DOOR_X + 0.68, 1.25, zf + 0.12);
    box(g, frame, 0.05, 0.5, 0.08, DOOR_X - 0.12, 1.2, zf + 0.17); box(g, frame, 0.05, 0.5, 0.08, DOOR_X + 0.12, 1.2, zf + 0.17);
    box(g, accent, 4.0, 0.16, 2.2, DOOR_X, 2.95, zf + 1.1);
    for (const sx of [-1, 1]) cyl(g, pole, 0.05, 0.05, 2.9, DOOR_X + sx * 1.85, 1.45, zf + 2.1, 6);
    box(g, mat("Plate", "#FFFFFF"), 0.5, 0.65, 0.03, DOOR_X + 1.9, 1.5, zf + 0.12);
    // the line starts here: stanchions + a red rope zig-zag on the forecourt (nobody in it: they're all inside)
    const sp = [[-1.2, 3.4], [-1.2, 5.2], [1.6, 5.2], [1.6, 3.9], [4.2, 3.9], [4.2, 5.6]];
    sp.forEach(([x, z], i) => {
        cyl(g, pole, 0.04, 0.04, 0.95, x, 0.48, z, 6); cyl(g, frame, 0.17, 0.17, 0.05, x, 0.03, z, 8);
        if (i) { const [px, pz] = sp[i - 1], L = Math.hypot(x - px, z - pz); box(g, rope, L, 0.05, 0.05, (x + px) / 2, 0.86, (z + pz) / 2, -Math.atan2(z - pz, x - px)); }
    });
    // a flagpole, a bench, two planters
    cyl(g, pole, 0.06, 0.09, 8.4, -12.3, 4.2, 5.6, 6);
    box(g, mat("Bench", "#6D4C41"), 1.8, 0.1, 0.45, -9.4, 0.48, 5.4); box(g, mat("Bench", "#6D4C41"), 1.8, 0.45, 0.08, -9.4, 0.78, 5.18);
    box(g, pole, 0.07, 0.45, 0.4, -10.2, 0.23, 5.4); box(g, pole, 0.07, 0.45, 0.4, -8.6, 0.23, 5.4);
    for (const x of [-7.4, -0.6]) { box(g, pave, 1.6, 0.5, 0.8, x, 0.25, zf + 0.9); box(g, hedge, 1.4, 0.55, 0.6, x, 0.75, zf + 0.9); }
    // ── the ROAD TEST lot (x 5.6 … 13): asphalt, three bays, the cones, the examiner's booth, the sign ──
    box(g, asph, 7.4, 0.05, 13.4, 9.3, 0.025, 0.2);
    for (let k = 0; k < 4; k++) box(g, paint, 0.12, 0.02, 4.4, 6.2 + k * 2.2, 0.06, -3.8);
    box(g, paint, 6.7, 0.02, 0.12, 9.5, 0.06, -6.0);
    for (const [x, z] of [[7.0, 0.6], [8.6, 1.5], [10.2, 0.6], [11.8, 1.5], [7.3, -1.2], [11.6, -1.3]]) {
        cyl(g, cone, 0.03, 0.17, 0.48, x, 0.26, z, 8); cyl(g, white, 0.1, 0.12, 0.08, x, 0.3, z, 8); box(g, cone, 0.36, 0.03, 0.36, x, 0.02, z);
    }
    box(g, mat("Booth", "#ECEFF1"), 1.4, 2.3, 1.4, 12.1, 1.15, 4.6); box(g, accent, 1.6, 0.14, 1.6, 12.1, 2.37, 4.6);
    box(g, glass, 1.0, 0.8, 0.05, 12.1, 1.55, 5.32);
    cyl(g, pole, 0.04, 0.04, 2.4, 6.0, 1.2, 6.2, 6);
    box(g, accent, 1.3, 0.6, 0.05, 6.0, 2.2, 6.23);
    box(g, paint, 1.1, 0.12, 0.06, 6.0, 2.3, 6.27); box(g, paint, 0.8, 0.1, 0.06, 6.0, 2.08, 6.27);
    anchor(g, "Anchor_sign", cx + 0.6, 3.75, zf + 0.14);
    anchor(g, "Anchor_door", DOOR_X, 0, zf);
    return g;
}

let made = false;
/** Register the code-built model (idempotent; cheap — about a hundred primitives). */
export function makeModels() {
    if (made) return;
    made = true;
    models[OFFICE_KEY] = buildOffice();
}
makeModels();
