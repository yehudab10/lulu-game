// features/telaviv/apts.js — Tel Aviv's white Bauhaus blocks, built from code (ci/telaviv; the jerusalem/apts.js way: no
// Brooklyn water tower or fire escape). The White City's look: white render, flat roofs with the solar water tanks, RIBBON
// windows under thin concrete eyebrows, ROUNDED corner balconies with solid curved parapets, PILOTIS (the block on columns
// over a shaded entrance), the stairwell's tall "thermometer" window, pastel roller shutters half down, an AC box or two
// on the side. They are ordinary town TEMPLATES (one mesh per material, named like the Blender models' materials) so the
// town engine merges, tints and draws them like a .glb — the town data picks them (towns/telaviv.js › faceKinds / upper /
// dims). Built once at import; nothing per frame. Front = +z.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { models } from "../../models.js";
import { hidden } from "../jerusalem/geo.js";

const MAT = {
    Walls: "#F4F1EA", Trim: "#FFFFFF", RoofFlat: "#D9D4C8", Window: "#2A3B47", Shade: "#8C8A84", Shutter: "#7FB7C9", Door: "#5B6B73",
    Iron: "#5F6A70", Tank: "#F2F2EE", Panel: "#1F2E46", Plant: "#4E8F3A", Pot: "#C0703E", Glass: "#3C5868", AC: "#E8E8E4",
};
const FH = 3.1;                 // a floor
/** One block: { w, d, floors, pil (on pilotis), round: -1 | 1 (the rounded corner balconies' side) | 0, strip (full-width
 *  balconies on these floors), therm (the stair window), shut (roller shutters half down), tanks, glassGround (a café) }. */
function block(spec) {
    const { w, d, floors, pil = false, round = 1, strip = [], therm = true, tanks = 2, glassGround = false } = spec;
    const L = {};
    const add = (mat, g) => (L[mat] || (L[mat] = [])).push(g);
    const box = (mat, sx, sy, sz, x, y, z) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(x, y, z); add(mat, g); };
    const cyl = (mat, r, h, x, y, z, seg = 10, arc = Math.PI * 2, start = 0, open = false) => { const g = new THREE.CylinderGeometry(r, r, h, seg, 1, open, start, arc); g.translate(x, y, z); add(mat, g); };
    const y0 = pil ? 3.0 : 0.3, h = y0 + floors * FH, fz = d / 2;
    // the body (raised on its columns when on pilotis) + a plinth / the shaded ground floor under it
    box("Walls", w, h - y0, d, 0, y0 + (h - y0) / 2, 0);
    if (pil) {
        box("Shade", w - 5, y0, d - 4, 0, y0 / 2, -0.5);                          // (the recessed lobby in the shade)
        for (const cx of [-w / 2 + 0.6, -w / 6, w / 6, w / 2 - 0.6]) cyl("Trim", 0.28, y0, cx, y0 / 2, fz - 0.6, 8);
        box("Glass", 3.2, 2.4, 0.1, 0, 1.2, fz - 2.45);                           // (the lobby's glass door)
        box("Plant", 2.2, 0.7, 1.0, -w / 2 + 3.4, 0.35, fz - 1.4); box("Plant", 2.2, 0.7, 1.0, w / 2 - 3.4, 0.35, fz - 1.4);
    } else {
        box("Trim", w + 0.1, 0.3, d + 0.1, 0, 0.15, 0);
        if (glassGround) { box("Glass", w - 2, 2.6, 0.1, 0, 1.6, fz + 0.04); box("Trim", w, 0.25, 1.6, 0, 3.05, fz + 0.75); }
    }
    // the flat roof behind a low parapet; the solar tanks + panels (dudei shemesh), a stair hut
    box("RoofFlat", w - 0.3, 0.08, d - 0.3, 0, h + 0.04, 0);
    box("Trim", w + 0.2, 0.6, 0.22, 0, h + 0.3, fz - 0.1); box("Trim", w + 0.2, 0.6, 0.22, 0, h + 0.3, -fz + 0.1);
    box("Trim", 0.22, 0.6, d, w / 2 - 0.1, h + 0.3, 0); box("Trim", 0.22, 0.6, d, -w / 2 + 0.1, h + 0.3, 0);
    box("Walls", 3.2, 2.4, 3.0, -w / 2 + 2.6, h + 1.2, -fz + 2.4);
    for (let k = 0; k < tanks; k++) {
        const x = -w / 2 + 6.2 + k * Math.min(3.2, (w - 8) / Math.max(1, tanks - 1)), z = -fz + 2.6 + (k % 2) * 1.4;
        const t = new THREE.CylinderGeometry(0.4, 0.4, 1.6, 10); t.rotateZ(Math.PI / 2); t.translate(x, h + 1.35, z + 0.9); add("Tank", t);
        box("Iron", 0.06, 0.9, 0.06, x - 0.65, h + 0.5, z + 0.9); box("Iron", 0.06, 0.9, 0.06, x + 0.65, h + 0.5, z + 0.9);
        const p = new THREE.BoxGeometry(1.8, 0.07, 1.15); p.rotateX(-0.6); p.translate(x, h + 0.82, z - 0.25); add("Panel", p);
    }
    // the front, floor by floor: a ribbon window under its eyebrow, the rounded corner balcony, a full-width balcony
    const cr = round ? 2.0 : 0;                                // (the rounded balcony's radius at the corner)
    const stair = therm ? (round ? -round : -1) * (w / 2 - 3.2) : null;       // (the stair at the far end from the round corner)
    const half = round ? 1 : 0;
    for (let f = 0; f < floors; f++) {
        const yf = y0 + f * FH, wy = yf + 1.55;
        const xa = -w / 2 + 1.0 + (round < 0 ? cr * 2 : 0), xb = w / 2 - 1.0 - (round > 0 ? cr * 2 : 0);
        const segs = therm ? [[xa, stair - 0.9], [stair + 0.9, xb]].filter(([a, b]) => b - a > 1.2) : [[xa, xb]];
        for (const [a, b] of segs) {
            const cx = (a + b) / 2, ww = b - a;
            box("Window", ww, 1.25, 0.1, cx, wy, fz + 0.03);
            box("Trim", ww + 0.5, 0.14, 0.6, cx, wy + 0.82, fz + 0.3);                 // (the eyebrow over the ribbon)
            if (spec.shut && (f + Math.round(cx)) % 3 !== 0) box("Shutter", ww * 0.5, 0.55, 0.06, cx + ((f % 2) ? ww * 0.22 : -ww * 0.22), wy + 0.33, fz + 0.09);
            // mullions every ~1.6 m
            for (let x = a + 1.6; x < b - 0.4; x += 1.6) box("Trim", 0.08, 1.25, 0.12, x, wy, fz + 0.05);
        }
        // a full-width balcony on some floors: its slab + a solid white parapet with a dark gap under the rail
        if (strip.includes(f) && f > 0) {
            const bw = xb - xa + 0.6, bx = (xa + xb) / 2;
            box("Trim", bw, 0.16, 1.4, bx, yf + 0.08, fz + 0.7);
            box("Walls", bw, 0.85, 0.14, bx, yf + 0.55, fz + 1.35);
            if (f % 2) for (let k = 0; k < 3; k++) { box("Pot", 0.34, 0.32, 0.34, bx - bw / 3 + k * bw / 3, yf + 1.13, fz + 1.15); box("Plant", 0.6, 0.5, 0.5, bx - bw / 3 + k * bw / 3, yf + 1.5, fz + 1.15); }
        }
        // the rounded corner: a half-round slab out of the corner + a curved solid parapet (Bauhaus's signature)
        if (half && f > 0) {
            const ccx = round * (w / 2 - cr), ccz = fz;
            cyl("Trim", cr + 0.25, 0.18, ccx, yf + 0.09, ccz, 10, Math.PI, round > 0 ? 0 : Math.PI);
            cyl("Walls", cr + 0.25, 0.95, ccx, yf + 0.6, ccz, 10, Math.PI, round > 0 ? 0 : Math.PI, true);
            box("Glass", cr * 1.6, 2.2, 0.08, ccx, yf + 1.3, fz - 0.02);                // (the french window behind it)
        }
        // the AC box on the side wall (every flat has one)
        if ((f + floors) % 2 === 0) box("AC", 0.5, 0.55, 0.85, -round * (w / 2 + 0.25) || w / 2 + 0.25, yf + 2.0, (f % 3 - 1) * d / 4);
    }
    // the thermometer window: the stairwell's one tall strip of glass, with thin bars
    if (therm) {
        const sx = stair, top = h - 0.6, bot = y0 + 1.0;
        box("Glass", 1.1, top - bot, 0.1, sx, (top + bot) / 2, fz + 0.04);
        for (let y = bot + 0.6; y < top; y += 0.6) box("Trim", 1.2, 0.06, 0.12, sx, y, fz + 0.06);
        if (!pil) { box("Door", 1.5, 2.3, 0.12, sx, 1.45, fz + 0.04); box("Trim", 2.2, 0.16, 1.0, sx, 2.75, fz + 0.45); }
    }
    // the sides: a short ribbon each floor
    for (let f = 0; f < floors; f++) for (const sx of [-1, 1]) {
        const g = new THREE.BoxGeometry(0.1, 1.2, d * 0.4); g.translate(sx * (w / 2 + 0.03), y0 + f * FH + 1.55, -d * 0.1); add("Window", g);
    }
    // (what's inside the walls: nobody sees it — geo.js › hidden)
    const SOLID = [[-w / 2, w / 2, y0, h, -fz, fz], [-w / 2 + 1, -w / 2 + 4.2, h, h + 2.4, -fz + 0.9, -fz + 3.9]]; if (pil) SOLID.push([-w / 2 + 2.5, w / 2 - 2.5, 0, y0, -d / 2 + 1.5, d / 2 - 2.5]);
    const grp = new THREE.Group();
    for (const [mat, list] of Object.entries(L)) {
        const seen = list.map(x => hidden(x.index ? x.toNonIndexed() : x, SOLID)).filter(x => x.attributes.position.count); if (!seen.length) continue;
        const g = mergeGeometries(seen, false); for (const x of list) x.dispose();
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: MAT[mat], name: mat, roughness: mat === "Glass" || mat === "Window" ? 0.35 : 0.9 }));
        m.name = "Tlv_" + mat; grp.add(m);
    }
    return grp;
}

/** The models the town data names (dims: towns/telaviv.js › dims). */
export const BLOCKS = {
    tlv_b3: { w: 18, d: 14, floors: 3, pil: true, round: 1, strip: [2], shut: true, tanks: 2 },
    tlv_b4: { w: 20, d: 14, floors: 4, pil: false, round: -1, strip: [1, 3], shut: true, tanks: 3 },
    tlv_b4a: { w: 15, d: 14, floors: 4, pil: true, round: 1, strip: [], shut: true, therm: true, tanks: 2 },
    // the seafront: taller, a full-width balcony on every floor, a café's glass ground floor
    tlv_sea8: { w: 24, d: 16, floors: 8, pil: false, round: 1, strip: [1, 2, 3, 4, 5, 6, 7], therm: false, glassGround: true, tanks: 4 },
    tlv_sea6: { w: 20, d: 15, floors: 6, pil: true, round: -1, strip: [2, 4], shut: true, tanks: 3 },
    // (Dizengoff's shops' upper floors: two storeys sat on the shop — build.js › def.upper)
    tlv_upper: { w: 10, d: 13, floors: 2, pil: false, round: 1, strip: [], therm: false, shut: true, tanks: 1 },
};
for (const [key, spec] of Object.entries(BLOCKS)) if (!models[key]) models[key] = block(spec);
