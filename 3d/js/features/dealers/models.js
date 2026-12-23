// features/dealers/models.js — code-built models, registered straight into models[key] (like features/shops):
//   dealers_mazelati   the Mazelati showroom + its forecourt (model-local metres, +Z toward the road): a black-framed
//                      glass box with a gold fascia, a chandelier you can see through the glass, velvet ropes, four
//                      white pedestals out front for the cars on show (the cars themselves are real car clones, spawned
//                      near her — index.js), a red carpet to the door. Merged by material: ~4 draw calls.
// + the marques' body KITS (car.js KITS): a few small parts on the one convertible.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { models } from "../../models.js";
import { KITS } from "../../car.js";
import { canvasTex } from "../../world.js";
import { keep } from "../../core/kept.js";

/** The showroom's layout (model-local): the building, the door, the four pedestals. */
export const SHOW = {
    w: 26, d: 12, h: 6.2, z0: -3,                 // the building: x ±13, z −3 (glass front) → −15
    door: { x: 0, z: -2.2, half: 1.3, high: 2.95 },
    // inside (ci/polish-road): what stands where; index.js puts the ✋ and the walls round it
    desk: { x: -7.2, z: -11.2 }, bar: { x: 8.4, z: -13.2 }, engine: { x: 0, z: -9.6 }, sofa: { x: 8.6, z: -7.4 }, wheels: { x: -11.9, z: -7 },
    pads: [{ x: -9.5, z: 4.5 }, { x: -3.2, z: 5.5 }, { x: 3.2, z: 5.5 }, { x: 9.5, z: 4.5 }],
    sal: { x: 2.6, z: -1.4 },
};

const box = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
const cyl = (r, h, x, y, z, seg = 16) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.translate(x, y, z); return g; };
function paint(g, hex) {
    const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    return g;
}
function merged(parts, mat, name) {
    const geo = mergeGeometries(parts.map(([g, hex]) => paint(g, hex)), false);
    for (const [g] of parts) g.dispose();
    const m = new THREE.Mesh(geo, mat);
    m.name = name; m.castShadow = true; m.receiveShadow = true;
    return m;
}

const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)); return g; };
/** The glass front with a doorway in it, + two leaves that slide apart (index.js › doors: "DoorL" / "DoorR"). */
function glassFront(g, W, H, zf, { x: dx, half, high }, opts, edge) {
    const mat = new THREE.MeshStandardMaterial(Object.assign({ transparent: true, depthWrite: false }, opts)), wl = W / 2 + dx - half, wr = W / 2 - dx - half;
    const panes = [box(wl, H, 0.07, -W / 2 + wl / 2, H / 2, 0), box(wr, H, 0.07, W / 2 - wr / 2, H / 2, 0), box(half * 2, H - high, 0.07, dx, high + (H - high) / 2, 0)];
    const glass = new THREE.Mesh(mergeGeometries(panes), mat); for (const p of panes) p.dispose();
    glass.position.set(0, 0, zf); glass.name = "Glass"; g.add(glass);
    const leaf = mergeGeometries([paint(box(half - 0.02, high - 0.04, 0.05, 0, high / 2, 0), "#CFE0E8"), paint(box(0.06, 0.9, 0.12, half / 2 - 0.12, 1.1, 0.02), edge), paint(box(half - 0.02, 0.06, 0.08, 0, 0.05, 0), edge)]);
    const lm = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.3, depthWrite: false });
    for (const [n, sx] of [["DoorL", -1], ["DoorR", 1]]) { const m = new THREE.Mesh(leaf, lm); m.name = n; m.position.set(dx + sx * half / 2, 0, zf - 0.12); if (sx > 0) m.rotation.y = Math.PI; m.userData.x0 = m.position.x; g.add(m); }
}
/** What stands indoors: lit as if the lamps were on (no shadow falls on it, none comes off it). */
function room(parts, mat) { const m = merged(parts, mat, "Inside"); m.castShadow = m.receiveShadow = false; return m; }
/** A light ceiling indoors: a pale sheet, coffers between slim ribs, a glowing panel in every other one → parts for lit(). */
function ceiling(I, W, D, H, zf, sheet, rib, glow, nx = 6, nz = 3) {
    const y = H - 0.1, w = W - 0.8, d = D - 0.6, z0 = zf - 0.2;
    const L = [[box(w, 0.05, d, 0, y, z0 - d / 2), sheet]];      // (lit too: no light ever reaches a ceiling's underside, it went brown)
    for (let i = 0; i <= nx; i++) I.push([box(0.12, 0.14, d, -w / 2 + w * i / nx, y - 0.08, z0 - d / 2), rib]);
    for (let k = 0; k <= nz; k++) I.push([box(w, 0.14, 0.12, 0, y - 0.08, z0 - d * k / nz), rib]);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if ((i + k) % 2 === 0) L.push([box(w / nx * 0.56, 0.04, d / nz * 0.56, -w / 2 + w * (i + 0.5) / nx, y - 0.05, z0 - d * (k + 0.5) / nz), glow]);
    return L;
}
/** Bright things (lamps, ceiling strips): lit by themselves, day and night. */
function lit(g, parts) { const m = merged(parts, new THREE.MeshBasicMaterial({ vertexColors: true }), "Lamps"); m.castShadow = m.receiveShadow = false; g.add(m); }
/** A wall of drawn pictures: one texture, one plane a frame. rects: [x, y, w, h, u0, u1] on the plane at z. */
function pictures(g, name, tex, z, rects) {
    const geos = rects.map(([x, y, w, h, u0, u1]) => { const q = new THREE.PlaneGeometry(w, h), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + (u1 - u0) * uv.getX(i)); q.translate(x, y, z); return q; });
    const m = new THREE.Mesh(mergeGeometries(geos), new THREE.MeshBasicMaterial({ map: tex })); for (const q of geos) q.dispose();
    m.name = name; g.add(m);
}
/** A sofa / an armchair facing +Z, w wide, turned ry. */
function sofa(P, x, z, w, ry, hex, leg) {
    for (const [a, b, c, dx, dy, dz] of [[w, 0.28, 0.85, 0, 0.36, 0], [w, 0.55, 0.2, 0, 0.68, -0.36], [0.2, 0.42, 0.85, -w / 2 + 0.1, 0.55, 0], [0.2, 0.42, 0.85, w / 2 - 0.1, 0.55, 0]]) P.push([at(box(a, b, c, dx, dy, dz), x, 0, z, 0, ry), hex]);
    P.push([at(box(w - 0.1, 0.16, 0.7, 0, 0.14, 0), x, 0, z, 0, ry), leg]);
}

function buildMazelati() {
    const g = new THREE.Group();
    g.name = "dealers_mazelati";
    const S = SHOW, W = S.w, D = S.d, H = S.h, zf = S.z0, zc = zf - D / 2;
    const solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 });
    const BLACK = "#141414", GOLD = "#C9A227", MARBLE = "#ECE8E1", RED = "#8E0F1E", WHITE = "#F7F5F0", ASPH = "#2E2E33";
    const P = [];
    // the forecourt (dark, polished) + a red carpet to the door
    P.push([box(36, 0.06, 20, 0, 0.03, 6), ASPH]);
    P.push([box(2.2, 0.03, 8.6, 0, 0.075, 2.1), RED]);
    // the building: marble floor, back + side walls, a black roof slab with a gold edge, black glazing bars
    // (I: the rooms' own mesh — the roof's shadow doesn't fall on it: the lights are on in there)
    const I = [[box(W, 0.12, D, 0, 0.06, zc), MARBLE], [box(W, H, 0.4, 0, H / 2, zf - D + 0.2), WHITE]];
    for (const sx of [-1, 1]) I.push([box(0.4, H, D, sx * (W / 2 - 0.2), H / 2, zc), WHITE]);
    P.push([box(W + 0.8, 0.6, D + 0.8, 0, H + 0.3, zc), BLACK], [box(W + 0.9, 0.12, D + 0.9, 0, H + 0.02, zc), GOLD]);
    for (let x = -W / 2; x <= W / 2 + 0.01; x += W / 6) if (Math.abs(x) > 1) P.push([box(0.22, H, 0.22, x, H / 2, zf), BLACK]);
    for (const sx of [-1, 1]) P.push([box(W / 2 - 1.3, 0.22, 0.22, sx * (W / 4 + 0.65), 0.11, zf), BLACK]);
    P.push([box(0.22, H - 3.0, 0.22, 0, 3.0 + (H - 3.0) / 2, zf), BLACK]);
    // the door frame (gold) + a canopy over it
    P.push([box(0.16, 3.0, 0.3, -1.3, 1.5, zf + 0.05), GOLD], [box(0.16, 3.0, 0.3, 1.3, 1.5, zf + 0.05), GOLD], [box(2.76, 0.16, 0.3, 0, 3.0, zf + 0.05), GOLD]);
    P.push([box(4.2, 0.18, 2.4, 0, 3.4, zf + 1.1), BLACK]);
    // the chandelier inside (a gold ring + crystal drops — seen through the glass)
    P.push([cyl(1.2, 0.12, 0, H - 1.5, zc, 20), GOLD], [cyl(0.04, 1.4, 0, H - 0.75, zc, 6), GOLD]);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; P.push([box(0.12, 0.45, 0.12, Math.cos(a) * 1.1, H - 1.85, zc + Math.sin(a) * 1.1), WHITE]); }
    furnishMazelati(g, I, S, { GOLD, WHITE, BLACK, RED });
    // velvet ropes along the forecourt edge (gold posts, red ropes), open in the middle: that's the way in
    for (let k = 0; k < 9; k++) { const x = -16 + k * 4; if (k !== 4) P.push([cyl(0.07, 1.0, x, 0.5, 13.2, 8), GOLD]); if (k < 8 && k !== 3 && k !== 4) P.push([box(4, 0.1, 0.1, x + 2, 0.82, 13.2), RED]); }
    // the pedestals (white discs with a gold rim)
    for (const p of S.pads) P.push([cyl(2.95, 0.12, p.x, 0.06, p.z, 28), GOLD], [cyl(2.75, 0.1, p.x, 0.15, p.z, 28), WHITE]);
    g.add(merged(P, solid, "Solid"), room(I, solid));
    // the glass front, open at the door (its two leaves slide)
    glassFront(g, W, H, zf, S.door, { color: "#A9C6D9", roughness: 0.05, metalness: 0.4, opacity: 0.32 }, GOLD);
    // the gold fascia sign
    const tex = canvasTex(1024, 128, (c, w, h) => {
        c.fillStyle = "#141414"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#C9A227"; c.font = "bold 84px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("M A Z E L A T I", w / 2, h / 2 + 4);
    }, false);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.75), new THREE.MeshBasicMaterial({ map: tex }));
    sign.position.set(0, H + 0.3, zf + 0.42);
    sign.name = "Fascia";
    g.add(sign);
    for (const [k, p] of S.pads.entries()) { const a = new THREE.Object3D(); a.name = "Anchor_pad" + k; a.position.set(p.x, 0.2, p.z); g.add(a); }
    const door = new THREE.Object3D(); door.name = "Anchor_door"; door.position.set(S.door.x, 0, S.door.z + 2.2); g.add(door);
    return g;
}

/** Inside Mazelati (all of it in the one "Solid" mesh): Sal's desk, the espresso bar, THE ENGINE under the chandelier, the
 *  lounge, a wall of wheels, the family pictures. */
function furnishMazelati(g, P, S, { GOLD, WHITE, BLACK, RED }) {
    const WALNUT = "#5B3420", LEATHER = "#7A2E1D", CHROME = "#C9CED3", DARK = "#3A3C46", LEAF = "#4F7A45", CREAM = "#EFE4CF";
    const zb = S.z0 - S.d + 0.4, H = S.h;
    // a dark feature wall behind it all, a gold line, wood along the sides
    P.push([box(S.w - 0.8, 3.9, 0.08, 0, 2.05, zb + 0.05), DARK], [box(S.w - 0.8, 0.07, 0.1, 0, 4.05, zb + 0.06), GOLD]);
    for (const sx of [-1, 1]) P.push([box(0.08, 1.1, S.d - 0.8, sx * (S.w / 2 - 0.45), 0.62, S.z0 - S.d / 2), WALNUT], [box(0.1, 0.06, S.d - 0.8, sx * (S.w / 2 - 0.45), 1.2, S.z0 - S.d / 2), GOLD]);
    // a long red runner from the door to the engine
    P.push([box(2.2, 0.02, 4.2, 0, 0.14, S.z0 - 2.2), RED]);
    { // Sal's desk: walnut, a gold lamp, his name, a phone, two leather chairs for the customer
        const { x, z } = S.desk;
        P.push([box(2.9, 0.1, 1.25, x, 0.88, z), WALNUT], [box(2.6, 0.72, 0.1, x, 0.5, z + 0.5), WALNUT], [box(0.5, 0.72, 1.0, x - 1.1, 0.5, z), WALNUT], [box(0.5, 0.72, 1.0, x + 1.1, 0.5, z), WALNUT], [box(2.96, 0.03, 1.31, x, 0.83, z), GOLD]);
        P.push([box(0.7, 0.12, 0.1, x, 1.0, z + 0.45), GOLD], [box(0.34, 0.09, 0.24, x - 0.85, 0.98, z + 0.1), BLACK], [box(0.5, 0.02, 0.36, x + 0.25, 0.945, z), WHITE], [cyl(0.13, 0.05, x + 1.05, 0.95, z - 0.2, 14), GOLD], [cyl(0.02, 0.42, x + 1.05, 1.15, z - 0.2, 6), GOLD]);
        sofa(P, x - 0.8, z + 1.75, 0.95, Math.PI - 0.15, LEATHER, BLACK); sofa(P, x + 0.8, z + 1.75, 0.95, Math.PI + 0.15, LEATHER, BLACK);
        P.push([box(0.75, 0.16, 0.75, x, 0.52, z - 1.05), BLACK], [box(0.75, 1.05, 0.14, x, 1.12, z - 1.4), BLACK], [cyl(0.05, 0.4, x, 0.25, z - 1.05, 8), CHROME]);
    }
    { // the espresso bar: a marble top, the machine, cups, four stools
        const { x, z } = S.bar;
        P.push([box(5.2, 1.0, 0.75, x, 0.55, z + 0.5), WALNUT], [box(5.4, 0.08, 0.95, x, 1.09, z + 0.5), WHITE], [box(5.42, 0.03, 0.97, x, 1.04, z + 0.5), GOLD]);
        P.push([box(1.05, 0.5, 0.5, x - 1.2, 1.4, z + 0.45), CHROME], [box(1.1, 0.06, 0.55, x - 1.2, 1.68, z + 0.45), GOLD], [box(0.8, 0.12, 0.16, x - 1.2, 1.32, z + 0.76), BLACK]);
        for (let k = 0; k < 5; k++) P.push([cyl(0.055, 0.1, x - 1.62 + k * 0.21, 1.76, z + 0.45, 10), WHITE]);
        for (let k = 0; k < 4; k++) P.push([cyl(0.05, 0.3, x + 0.6 + k * 0.2, 1.28, z + 0.35, 8), ["#6E2C2C", "#C9A227", "#3E6B4F", "#6E2C2C"][k]]);
        P.push([cyl(0.2, 0.05, x + 1.9, 1.16, z + 0.5, 16), GOLD], [at(new THREE.TorusGeometry(0.1, 0.045, 6, 12), x + 1.86, 1.22, z + 0.5, Math.PI / 2), "#C98B4A"], [at(new THREE.TorusGeometry(0.1, 0.045, 6, 12), x + 1.96, 1.29, z + 0.5, Math.PI / 2 - 0.3), "#C98B4A"]);
        for (let k = 0; k < 4; k++) P.push([cyl(0.2, 0.1, x - 1.8 + k * 1.2, 0.78, z + 1.5, 14), LEATHER], [cyl(0.04, 0.7, x - 1.8 + k * 1.2, 0.42, z + 1.5, 6), GOLD], [cyl(0.2, 0.04, x - 1.8 + k * 1.2, 0.14, z + 1.5, 14), GOLD]);
    }
    { // THE ENGINE, on its own stand: two banks of six, gold covers, a fan and the pipes
        const { x, z } = S.engine;
        P.push([cyl(1.5, 0.5, x, 0.36, z, 28), BLACK], [cyl(1.54, 0.05, x, 0.6, z, 28), GOLD], [box(0.85, 0.55, 1.7, x, 0.95, z), CHROME], [box(0.6, 0.12, 1.5, x, 1.58, z), DARK]);
        for (const sx of [-1, 1]) {
            P.push([at(box(0.42, 0.55, 1.65, 0, 0, 0), x + sx * 0.45, 1.3, z, 0, 0, -sx * 0.6), CHROME], [at(box(0.34, 0.14, 1.6, 0, 0, 0), x + sx * 0.66, 1.58, z, 0, 0, -sx * 0.6), GOLD]);
            for (let k = 0; k < 6; k++) P.push([at(cyl(0.05, 0.55, 0, 0, 0, 8), x + sx * 0.78, 1.0, z - 0.68 + k * 0.27, 0, 0, sx * 0.7), "#8A8F96"]);
        }
        P.push([at(cyl(0.34, 0.06, 0, 0, 0, 18), x, 1.05, z + 0.92, Math.PI / 2), BLACK], [at(cyl(0.12, 0.1, 0, 0, 0, 12), x, 1.05, z + 0.95, Math.PI / 2), GOLD]);
        for (let k = 0; k < 6; k++) P.push([cyl(0.09, 0.2, x, 1.72, z - 0.62 + k * 0.25, 10), GOLD]);
    }
    { // the lounge: two cream sofas, a glass-topped table, a bowl of candies, a rug
        const { x, z } = S.sofa;
        P.push([box(5.4, 0.02, 3.6, x, 0.135, z), "#3A2B3F"], [box(5.0, 0.02, 3.2, x, 0.14, z), "#54405B"]);
        sofa(P, x, z - 1.2, 2.6, 0, CREAM, GOLD); sofa(P, x + 2.1, z + 0.3, 1.9, -Math.PI / 2, CREAM, GOLD);
        P.push([cyl(0.7, 0.05, x - 0.1, 0.52, z + 0.35, 22), WHITE], [cyl(0.3, 0.38, x - 0.1, 0.33, z + 0.35, 12), GOLD], [cyl(0.2, 0.09, x - 0.1, 0.59, z + 0.35, 14), RED]);
    }
    // a wall of wheels, a rack of keys under it
    for (let k = 0; k < 3; k++) { const z = S.wheels.z - 2.4 + k * 1.7, x = -S.w / 2 + 0.62; P.push([at(new THREE.TorusGeometry(0.5, 0.14, 8, 20), x, 2.35, z, 0, Math.PI / 2), BLACK], [at(cyl(0.42, 0.08, 0, 0, 0, 16), x, 2.35, z, 0, 0, Math.PI / 2), [CHROME, GOLD, "#3A3D42"][k]]); for (let a = 0; a < 5; a++) P.push([at(box(0.12, 0.72, 0.09, 0, 0, 0), x + 0.05, 2.35, z, a * Math.PI / 5), BLACK]); }
    // olive trees in white pots, either side of the door + in the corner
    for (const [x, z, k] of [[-11.8, -4.2, 1], [11.8, -4.2, 1], [-11.6, -13.6, 1.15]]) {
        P.push([cyl(0.42 * k, 0.7 * k, x, 0.47 * k, z, 14), WHITE], [cyl(0.44 * k, 0.05, x, 0.83 * k, z, 14), GOLD], [cyl(0.06, 1.1 * k, x, 1.35 * k, z, 6), "#7A6248"]);
        for (const [dx, dy, dz, r] of [[0, 2.15, 0, 0.55], [0.35, 1.9, 0.2, 0.38], [-0.32, 1.95, -0.2, 0.4]]) P.push([at(new THREE.SphereGeometry(r * k, 9, 7), x + dx, dy * k, z + dz), LEAF]);
    }
    // the light: two long strips under the roof, the desk lamp's shade, the chandelier's bulbs
    const L = ceiling(P, S.w, S.d, H, S.z0, "#D9CFBB", GOLD, "#FFF0CC");
    L.push([cyl(0.17, 0.16, S.desk.x + 1.05, 1.4, S.desk.z - 0.2, 14), "#FFDFA0"]);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + 0.3; L.push([cyl(0.05, 0.12, Math.cos(a) * 1.1, H - 1.38, S.z0 - S.d / 2 + Math.sin(a) * 1.1, 8), "#FFF2CE"]); }
    lit(g, L);
    pictures(g, "Pictures", canvasTex(1024, 256, (c, w, h) => {
        // four framed pictures: the founder, the first one, the race, the price of everything
        const cap = ["THE FOUNDER", "No. 1, 1974", "LAST PLACE, MONSEY 500", "DON'T ASK"];
        for (let k = 0; k < 4; k++) {
            const x = k * 256; c.fillStyle = "#C9A227"; c.fillRect(x, 0, 256, h); c.fillStyle = "#F3EAD6"; c.fillRect(x + 9, 9, 238, h - 18);
            c.fillStyle = ["#6D5B46", "#8FB4C9", "#C98A5A", "#1E1E1E"][k]; c.fillRect(x + 24, 24, 208, 168);
            if (k === 0) { c.fillStyle = "#1B1B1B"; c.fillRect(x + 78, 130, 100, 62); c.beginPath(); c.arc(x + 128, 100, 33, 0, 7); c.fillStyle = "#E3B791"; c.fill(); c.fillStyle = "#D8D3CA"; c.beginPath(); c.arc(x + 128, 122, 30, 0, Math.PI); c.fill(); c.fillStyle = "#1B1B1B"; c.fillRect(x + 84, 66, 88, 9); c.fillRect(x + 98, 40, 60, 28); c.fillStyle = "#C9A227"; c.fillRect(x + 124, 146, 8, 46); }
            else if (k === 1 || k === 2) { const y = 142, red = k === 2; c.fillStyle = red ? "#5C4634" : "#6E8F5C"; c.fillRect(x + 24, 158, 208, 34); c.fillStyle = red ? "#A3202C" : "#3F4A56"; c.beginPath(); c.moveTo(x + 46, y + 14); c.lineTo(x + 50, y - 10); c.lineTo(x + 92, y - 16); c.lineTo(x + 108, y - 40); c.lineTo(x + 158, y - 40); c.lineTo(x + 174, y - 14); c.lineTo(x + 212, y - 6); c.lineTo(x + 212, y + 14); c.fill();
                c.fillStyle = "#CFE3EC"; c.beginPath(); c.moveTo(x + 104, y - 16); c.lineTo(x + 114, y - 34); c.lineTo(x + 152, y - 34); c.lineTo(x + 162, y - 16); c.fill(); for (const q of [80, 178]) { c.fillStyle = "#15171A"; c.beginPath(); c.arc(x + q, y + 14, 17, 0, 7); c.fill(); c.fillStyle = "#C9CED3"; c.beginPath(); c.arc(x + q, y + 14, 8, 0, 7); c.fill(); }
                if (red) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 132, y - 2, 13, 0, 7); c.fill(); c.fillStyle = "#111"; c.font = "bold 18px Georgia"; c.textAlign = "center"; c.fillText("36", x + 132, y + 4); } }
            else { c.fillStyle = "#C9A227"; c.font = "bold 150px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", x + 128, 114); c.textBaseline = "alphabetic"; }
            c.fillStyle = "#3A2A1C"; c.font = "bold 16px Georgia, serif"; c.textAlign = "center"; c.fillText(cap[k], x + 128, 226);
        }
    }, false), zb + 0.12, [[-10.2, 2.7, 1.7, 1.7, 0, 0.25], [-4.2, 2.7, 1.7, 1.7, 0.25, 0.5], [-2.1, 2.7, 1.7, 1.7, 0.5, 0.75], [3.4, 2.7, 1.7, 1.7, 0.75, 1]]);
}

/** Inside Tushla: nobody, on purpose. A robot arm that puts a wheel on a bare chassis (and takes it off again: "Arm",
 *  index.js / ev.js turn it), the founder's wall, three beanbags, a crate of merch, one lonely cactus. */
function furnishTushla(g, P, S, { WHITE, GREY, DARK, RED }) {
    const zb = S.z0 - S.d + 0.3, H = S.h, SEAT = "#C9CFD3", CELL = "#2F6FA8";
    { // the chassis: a flat battery, two motors, four wheels, one seat nobody bolted down
        const { x, z } = S.chassis;
        P.push([box(6.4, 0.16, 3.4, x, 0.18, z), GREY], [box(3.0, 0.16, 1.5, x, 0.6, z), DARK]);
        for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) P.push([box(0.42, 0.05, 0.4, x - 1.2 + i * 0.48, 0.7, z - 0.48 + k * 0.48), (i + k) % 5 ? CELL : RED]);
        for (const sx of [-1, 1]) { P.push([at(cyl(0.2, 1.0, 0, 0, 0, 14), x + sx * 1.75, 0.62, z, Math.PI / 2), "#A9B1B6"]); for (const sz of [-1, 1]) if (!(sx < 0 && sz > 0)) P.push([at(cyl(0.42, 0.24, 0, 0, 0, 18), x + sx * 1.75, 0.68, z + sz * 0.92, Math.PI / 2), "#1B1D20"], [at(cyl(0.27, 0.26, 0, 0, 0, 14), x + sx * 1.75, 0.68, z + sz * 0.92, Math.PI / 2), "#D7DCDF"]); }
        P.push([box(0.6, 0.18, 0.6, x + 0.2, 0.85, z - 0.35), WHITE], [at(box(0.14, 0.75, 0.6, 0, 0, 0), x - 0.16, 1.2, z - 0.35, 0, 0, 0.18), WHITE]);
    }
    { // three beanbags round nothing, the merch crate, the cactus
        const { x, z } = S.bags;
        for (const [dx, dz, r, c] of [[-1.1, 0, 0.62, SEAT], [0.6, -0.8, 0.62, RED], [1.1, 0.9, 0.55, SEAT]]) P.push([at(new THREE.SphereGeometry(r, 14, 9).applyMatrix4(new THREE.Matrix4().makeScale(1, 0.62, 1)), x + dx, 0.42, z + dz), c]);
        P.push([box(1.5, 0.8, 0.9, 9.3, 0.5, -5.4), "#C9A06B"], [box(1.54, 0.07, 0.94, 9.3, 0.92, -5.4), "#A9824F"]);
        for (let k = 0; k < 4; k++) P.push([box(0.26, 0.42, 0.26, 8.8 + k * 0.33, 1.15, -5.4), k === 2 ? RED : "#2C3E50"]);
        P.push([cyl(0.34, 0.5, -10.1, 0.35, -4.4, 14), WHITE], [cyl(0.15, 1.0, -10.1, 1.05, -4.4, 10), "#5E8F56"], [at(cyl(0.08, 0.34, 0, 0, 0, 8), -9.9, 1.2, -4.4, 0, 0, Math.PI / 2), "#5E8F56"], [cyl(0.08, 0.3, -9.76, 1.34, -4.4, 8), "#5E8F56"]);
    }
    // the arm's foot; the arm itself moves: its own mesh, turned round its foot
    P.push([cyl(0.55, 0.3, S.robot.x, 0.25, S.robot.z, 20), DARK], [cyl(0.38, 0.5, S.robot.x, 0.6, S.robot.z, 18), RED]);
    const arm = merged([[box(0.34, 1.5, 0.34, 0, 0.75, 0), RED], [cyl(0.26, 0.5, 0, 1.55, 0, 14), DARK], [at(box(0.26, 0.26, 2.0, 0, 0, 0.95), 0, 1.6, 0, 0.12), RED], [at(cyl(0.16, 0.36, 0, 0, 0, 12), 0, 1.38, 1.95), DARK], [at(cyl(0.42, 0.24, 0, 0, 0, 18), 0, 1.0, 2.0, 0, 0, Math.PI / 2), "#1B1D20"], [at(cyl(0.27, 0.26, 0, 0, 0, 14), 0, 1.0, 2.0, 0, 0, Math.PI / 2), "#D7DCDF"]],
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.1 }), "Arm");
    arm.position.set(S.robot.x, 0.8, S.robot.z); g.add(arm);
    lit(g, ceiling(P, S.w, S.d, H, S.z0, "#DDE3E6", "#D5DBDE", "#FFFFFF", 6, 3));
    pictures(g, "Pictures", canvasTex(1024, 256, (c, w, h) => {
        c.fillStyle = "#101418"; c.fillRect(0, 0, w, h); const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, "#1C2A3A"); gr.addColorStop(1, "#101418"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#3E6AE1"; c.lineWidth = 5; c.beginPath(); c.moveTo(560, 176); c.bezierCurveTo(610, 168, 620, 118, 690, 112); c.bezierCurveTo(770, 70, 850, 78, 900, 120); c.bezierCurveTo(950, 128, 985, 140, 985, 176); c.lineTo(560, 176); c.stroke();
        for (const x of [650, 905]) { c.beginPath(); c.arc(x, 178, 30, 0, 7); c.fillStyle = "#101418"; c.fill(); c.stroke(); }
        c.fillStyle = "#FFFFFF"; c.font = "300 64px Helvetica, Arial, sans-serif"; c.fillText("The future.", 48, 108); c.fillStyle = "#8FA3B5"; c.font = "30px Helvetica, Arial, sans-serif"; c.fillText("Next month. Definitely.", 50, 158); c.fillStyle = "#D32F2F"; c.fillRect(50, 186, 90, 6);
    }, false), zb + 0.05, [[0, 2.7, 9.6, 2.4, 0, 1]]);
}

// ── the marques' body kits (car.js KITS): small parts hung on the convertible's anchors ──
const kitMats = {}, kitGeos = {};
const km = (k, opts) => kitMats[k] || (kitMats[k] = new THREE.MeshStandardMaterial(opts));
const kg = (k, make) => kitGeos[k] || (kitGeos[k] = keep(make(), "kits"));      // (one of each for good)
KITS.mazelati = (model, anchors, sk) => {
    const chrome = km("chrome", { color: "#E8E8E8", metalness: 0.9, roughness: 0.2 });
    const gold = km("gold" + (sk.stripe || ""), { color: sk.stripe || "#C9A227", metalness: 0.7, roughness: 0.3 });
    const g = new THREE.Group(); g.name = "Kit_mazelati";
    // a hood ornament (a little gold wing), a chrome grille bar, a long chrome strip down each side, a rear lip
    const orn = new THREE.Mesh(kg("orn", () => new THREE.ConeGeometry(0.09, 0.26, 4)), gold); orn.rotation.x = -0.5; orn.position.set(0, 0.88, 1.75);
    const grille = new THREE.Mesh(kg("grille", () => new THREE.BoxGeometry(1.1, 0.16, 0.06)), chrome); grille.position.set(0, 0.55, 2.12);
    const lip = new THREE.Mesh(kg("lip", () => new THREE.BoxGeometry(1.4, 0.06, 0.24)), chrome); lip.position.set(0, 0.86, -1.95);
    g.add(orn, grille, lip);
    for (const sx of [-1, 1]) { const st = new THREE.Mesh(kg("strip", () => new THREE.BoxGeometry(0.03, 0.05, 3.2)), chrome); st.position.set(sx * 0.93, 0.62, 0); g.add(st); }
    model.add(g);
};

/** The EV showroom's layout (model-local): a white glass box, four cars on flat pads, the tablet kiosk by the door. */
export const EVSHOW = {
    w: 22, d: 10, h: 5.2, z0: -3,
    pads: [{ x: -8, z: 4.5 }, { x: -2.7, z: 4.5 }, { x: 2.7, z: 4.5 }, { x: 8, z: 4.5 }],
    tablet: { x: 0, z: -0.6 },
    door: { x: 3.6, z: -2.2, half: 1.2, high: 2.8 },
    robot: { x: -6.6, z: -8.6 }, wall: { x: 0, z: -12.5 }, bags: { x: 7.6, z: -9.6 }, chassis: { x: 0.6, z: -9.2 },
};
function buildTushla() {
    const g = new THREE.Group();
    g.name = "dealers_tushla";
    const S = EVSHOW, W = S.w, D = S.d, H = S.h, zf = S.z0, zc = zf - D / 2;
    const solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.05 });
    const WHITE = "#FAFAFA", GREY = "#CFD8DC", DARK = "#263238", CONC = "#B0B7BB", RED = "#D32F2F";
    const P = [];
    P.push([box(32, 0.06, 18, 0, 0.03, 5), CONC]);
    const I = [[box(W, 0.1, D, 0, 0.05, zc), WHITE], [box(W, H, 0.3, 0, H / 2, zf - D + 0.15), WHITE]];
    for (const sx of [-1, 1]) I.push([box(0.3, H, D, sx * (W / 2 - 0.15), H / 2, zc), WHITE]);
    P.push([box(W + 0.4, 0.35, D + 0.4, 0, H + 0.17, zc), WHITE]);
    for (let x = -W / 2; x <= W / 2 + 0.01; x += W / 4) P.push([box(0.08, H, 0.08, x, H / 2, zf), GREY]);
    // the pads (flat, pale) + the chargers (a slim white post each, a red light)
    for (const p of S.pads) { P.push([box(4.6, 0.05, 6.2, p.x, 0.085, p.z), GREY]); P.push([box(0.3, 1.4, 0.3, p.x + 2.6, 0.7, p.z - 2.4), WHITE], [box(0.32, 0.08, 0.32, p.x + 2.6, 1.2, p.z - 2.4), RED]); }
    // the tablet kiosk (a white stalk, a dark slab)
    P.push([box(0.12, 1.1, 0.12, S.tablet.x, 0.55, S.tablet.z), WHITE], [box(0.8, 0.55, 0.06, S.tablet.x, 1.25, S.tablet.z + 0.05), DARK]);
    furnishTushla(g, I, S, { WHITE, GREY, DARK, RED });
    g.add(merged(P, solid, "Solid"), room(I, solid));
    glassFront(g, W, H, zf, S.door, { color: "#E3F2FD", roughness: 0.05, metalness: 0.2, opacity: 0.25 }, GREY);
    const tex = canvasTex(1024, 128, (c, w, h) => {
        c.fillStyle = "#FAFAFA"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#111111"; c.font = "300 78px Helvetica, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("T U S H L A", w / 2, h / 2 + 4);
    }, false);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.25), new THREE.MeshBasicMaterial({ map: tex }));
    sign.position.set(0, H + 0.17, zf + 0.42); sign.name = "Fascia"; g.add(sign);
    return g;
}
// the EVs' kit: flush, smooth — a black glass roof strip + a light bar across the back
KITS.tushla = (model, anchors, sk) => {
    const black = km("evglass", { color: "#0B0B0B", metalness: 0.6, roughness: 0.1 });
    const bar = km("evbar", { color: "#FF5252", emissive: "#FF1744", emissiveIntensity: 0.6 });
    const g = new THREE.Group(); g.name = "Kit_tushla";
    const lb = new THREE.Mesh(kg("evbar", () => new THREE.BoxGeometry(1.5, 0.05, 0.04)), bar); lb.position.set(0, 0.78, -2.06);
    const nose = new THREE.Mesh(kg("evnose", () => new THREE.BoxGeometry(1.3, 0.1, 0.05)), black); nose.position.set(0, 0.56, 2.12);
    g.add(lb, nose);
    model.add(g);
};

if (!models.dealers_mazelati) models.dealers_mazelati = buildMazelati();
if (!models.dealers_tushla) models.dealers_tushla = buildTushla();
