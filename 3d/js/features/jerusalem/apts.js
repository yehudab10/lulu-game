// features/jerusalem/apts.js — Jerusalem's apartment houses, built from code (ci/jerusalem2: "Brooklyn is leaking"): no
// wooden water tower, no fire escape — flat roofs behind a parapet with the white solar water tanks + their tilted panels
// (dudei shemesh), stone balconies with a railing + laundry or plants, arched windows on some fronts, 3–4 floors. They
// are ordinary town TEMPLATES (one mesh per material, named like the Blender models' materials: Walls · Stone · Window …)
// so the town engine merges, tints and draws them exactly like a .glb — the town data picks them (jerusalem.js ›
// faceKinds / upper / dims). Built once at import; nothing per frame.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { models } from "../../models.js";
import { hidden } from "./geo.js";

const MAT = {
    Walls: "#E3D3B5", Stone: "#BFA986", RoofFlat: "#CFC3AA", Window: "#2B3540", ArchTop: "#38414A", Shutter: "#5E7F7A",
    Iron: "#2E2E2E", Tank: "#F2F2EE", Panel: "#1F2E46", Laundry1: "#E57373", Laundry2: "#FAFAFA", Laundry3: "#64B5F6",
    Plant: "#5C8F3A", Pot: "#B5653A", Door: "#5B3A29",
};
const FH = 3.2;                 // a floor
/** One building: { w, d, floors, base (a stone plinth), arch(f) → arched windows on floor f, balc: [[floor, column, "laundry" | "plants"]],
 *  tanks (solar heaters on the roof) }. Front = +z (the town engine's convention for its models). */
function apt(spec) {
    const { w, d, floors, base = true, arch = () => false, balc = [], tanks = 2, shutters = false, iron = () => false } = spec;
    const L = {};
    const add = (mat, g) => (L[mat] || (L[mat] = [])).push(g);
    const box = (mat, sx, sy, sz, x, y, z, rx = 0) => { const g = new THREE.BoxGeometry(sx, sy, sz); if (rx) g.rotateX(rx); g.translate(x, y, z); add(mat, g); };
    const h = floors * FH + (base ? 0.4 : 0), fz = d / 2;
    box("Walls", w, h, d, 0, h / 2, 0);
    if (base) box("Stone", w + 0.16, 1.1, d + 0.16, 0, 0.55, 0);                 // (the plinth: bigger, darker stones)
    box("Stone", w + 0.3, 0.3, d + 0.3, 0, h - 0.15, 0);                          // (a cornice band)
    // the flat roof behind a parapet
    box("RoofFlat", w - 0.4, 0.1, d - 0.4, 0, h + 0.05, 0);
    box("Walls", w, 0.9, 0.25, 0, h + 0.45, fz - 0.12); box("Walls", w, 0.9, 0.25, 0, h + 0.45, -fz + 0.12);
    box("Walls", 0.25, 0.9, d, w / 2 - 0.12, h + 0.45, 0); box("Walls", 0.25, 0.9, d, -w / 2 + 0.12, h + 0.45, 0);
    box("Stone", w + 0.1, 0.12, 0.4, 0, h + 0.95, fz - 0.12);                     // (the parapet's coping, street side)
    // dudei shemesh: a white tank lying on a frame + its panel tilted to the sun (towards the back: seen over the parapet)
    for (let k = 0; k < tanks; k++) {
        const x = -w / 2 + 2.2 + k * Math.min(3.4, (w - 4.4) / Math.max(1, tanks - 1)), z = -fz + 2.4 + (k % 2) * 1.6;
        const t = new THREE.CylinderGeometry(0.42, 0.42, 1.7, 10); t.rotateZ(Math.PI / 2); t.translate(x, h + 1.45, z + 0.9); add("Tank", t);
        box("Iron", 0.06, 1.0, 0.06, x - 0.7, h + 0.6, z + 0.9); box("Iron", 0.06, 1.0, 0.06, x + 0.7, h + 0.6, z + 0.9);
        box("Panel", 1.9, 0.07, 1.2, x, h + 0.9, z - 0.3, -0.62);
        box("Iron", 1.9, 0.05, 0.05, x, h + 0.35, z - 0.7);
    }
    // the front: columns of windows
    const cols = Math.max(2, Math.floor((w - 1.6) / 2.6)), step = (w - 1.6) / cols, cx = c => -w / 2 + 0.8 + step * (c + 0.5);
    const mid = Math.floor(cols / 2);
    const bAt = new Map(balc.map(b => [b[0] + ":" + b[1], b[2]]));
    for (let f = 0; f < floors; f++) {
        const y0 = (base ? 0.4 : 0) + f * FH;
        for (let c = 0; c < cols; c++) {
            const x = cx(c);
            if (f === 0 && base && c === mid) {           // the entrance: a dark door under a stone arch
                box("Door", 1.5, 2.4, 0.12, x, y0 + 1.2, fz + 0.04);
                box("Stone", 2.1, 0.3, 0.2, x, y0 + 2.55, fz + 0.06);
                lunette(add, x, y0 + 2.7, fz + 0.05, 0.75);
                continue;
            }
            const kind = bAt.get(f + ":" + c), fr = !kind && iron(f) && (c + f) % 2 === 0;      // (fr: a French window + its iron balconette)
            const wh = kind ? 2.2 : fr ? 2.0 : 1.5, wy = y0 + (kind ? 0.35 + wh / 2 : fr ? 0.5 + wh / 2 : 1.0 + wh / 2);
            box("Window", 1.1, wh, 0.12, x, wy, fz + 0.03);
            if (arch(f)) lunette(add, x, wy + wh / 2, fz + 0.03, 0.55);
            else box("Stone", 1.45, 0.2, 0.16, x, wy + wh / 2 + 0.12, fz + 0.05);
            if (shutters && !kind && !arch(f)) { box("Shutter", 0.5, wh, 0.06, x - 0.82, wy, fz + 0.05); box("Shutter", 0.5, wh, 0.06, x + 0.82, wy, fz + 0.05); }
            if (kind) balcony(box, x, y0, fz, kind, f + c);
            else if (fr) balconette(box, x, y0 + 0.5, fz);
        }
    }
    // the sides: two windows a floor
    for (let f = 0; f < floors; f++) for (const sx of [-1, 1]) for (const z of [-d / 4, d / 4]) {
        const g = new THREE.BoxGeometry(0.12, 1.4, 1.0); g.translate(sx * (w / 2 + 0.03), (base ? 0.4 : 0) + f * FH + 1.7, z); add("Window", g);
    }
    // (what's inside the walls: nobody sees it — geo.js › hidden)
    const SOLID = [[-w / 2, w / 2, 0, h, -fz, fz]]; if (base) SOLID.push([-w / 2 - 0.08, w / 2 + 0.08, 0, 1.1, -fz - 0.08, fz + 0.08]);
    const grp = new THREE.Group();
    for (const [mat, list] of Object.entries(L)) {
        const seen = list.map(x => hidden(x.index ? x.toNonIndexed() : x, SOLID)).filter(x => x.attributes.position.count); if (!seen.length) continue;
        const g = mergeGeometries(seen, false); for (const x of list) x.dispose();
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: MAT[mat], name: mat, roughness: 0.9 }));
        m.name = "Jlm_" + mat; grp.add(m);
    }
    return grp;
}
/** The half-disc glazing over an arched window (or a door), facing +z. */
function lunette(add, x, y, z, r) {
    const g = new THREE.CylinderGeometry(r, r, 0.12, 6, 1, false, -Math.PI / 2, Math.PI);
    g.rotateX(-Math.PI / 2); g.translate(x, y, z); add("ArchTop", g);
    const s = new THREE.CylinderGeometry(r + 0.16, r + 0.16, 0.08, 6, 1, false, -Math.PI / 2, Math.PI);      // (its stone ring, just behind)
    s.rotateX(-Math.PI / 2); s.translate(x, y, z - 0.03); add("Stone", s);
}
/** A stone balcony: its slab, an iron railing, and either a line of laundry or a few pots of plants. */
function balcony(box, x, y0, fz, kind, n) {
    const bw = 2.3, bd = 1.1, by = y0 + 0.3, zf = fz + bd;
    box("Stone", bw, 0.18, bd, x, by, fz + bd / 2);
    box("Iron", bw, 0.05, 0.05, x, by + 1.0, zf - 0.03);
    box("Iron", 0.05, 0.05, bd, x - bw / 2 + 0.03, by + 1.0, fz + bd / 2); box("Iron", 0.05, 0.05, bd, x + bw / 2 - 0.03, by + 1.0, fz + bd / 2);
    for (let k = 0; k < 6; k++) box("Iron", 0.035, 1.0, 0.035, x - bw / 2 + 0.1 + k * (bw - 0.2) / 5, by + 0.5, zf - 0.03);
    if (kind === "laundry") {
        box("Iron", bw - 0.06, 0.03, 0.03, x, by + 1.75, zf - 0.25); for (const s of [-1, 1]) box("Iron", 0.04, 0.78, 0.04, x + s * (bw / 2 - 0.03), by + 1.38, zf - 0.25);      // (the line and its two posts, on the rail)
        const tones = ["Laundry1", "Laundry2", "Laundry3", "Laundry2"];
        for (let k = 0; k < 4; k++) box(tones[(k + n) % 4], 0.42, 0.5 + (k % 2) * 0.15, 0.03, x - 0.75 + k * 0.5, by + 1.45 - (k % 2) * 0.07, zf - 0.25);
    } else {
        for (let k = 0; k < 3; k++) {
            const px = x - 0.7 + k * 0.7;
            box("Pot", 0.34, 0.3, 0.34, px, by + 0.24, zf - 0.3);
            box("Plant", 0.5, 0.45, 0.45, px, by + 0.6, zf - 0.3);
        }
    }
}

/** A French window's iron balconette (ci/jlm3 landing 2 — the iron that reads at phone size): a stone ledge, a rail on
 *  bars, a curl of iron at each end. */
function balconette(box, x, sill, fz) {
    box("Stone", 1.6, 0.14, 0.45, x, sill - 0.05, fz + 0.22);
    box("Iron", 1.5, 0.05, 0.05, x, sill + 0.9, fz + 0.42);
    box("Iron", 1.5, 0.04, 0.04, x, sill + 0.12, fz + 0.42);
    for (let k = 0; k < 5; k++) box("Iron", 0.03, 0.78, 0.03, x - 0.72 + k * 0.36, sill + 0.5, fz + 0.42);
}

/** The models the town data names (dims: jerusalem.js › dims). */
export const APTS = {
    jlm_apts3: { w: 20, d: 14, floors: 3, arch: () => true, iron: f => f === 2, tanks: 3, balc: [[1, 1, "laundry"], [2, 4, "plants"], [2, 1, "plants"]] },
    jlm_apts4: { w: 22, d: 14, floors: 4, arch: f => f === 3, iron: f => f === 1 || f === 2, shutters: true, tanks: 3, balc: [[1, 2, "plants"], [2, 2, "laundry"], [3, 5, "plants"]] },
    jlm_apts4a: { w: 16, d: 14, floors: 4, arch: f => f === 0 || f === 3, iron: f => f === 1 || f === 2, tanks: 2, balc: [[2, 0, "laundry"], [3, 3, "plants"], [1, 3, "laundry"]] },
    // (Yaffo's + Ben Yehuda's shops' upper floors: two storeys of flats sat on the shop — build.js › def.upper)
    jlm_upper: { w: 10, d: 13, floors: 2, base: false, arch: () => true, iron: () => true, shutters: true, tanks: 1, balc: [[0, 1, "plants"]] },
};
for (const [key, spec] of Object.entries(APTS)) if (!models[key]) models[key] = apt(spec);
