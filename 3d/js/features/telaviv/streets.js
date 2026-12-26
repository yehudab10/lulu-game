// features/telaviv/streets.js — the city half of the spine (ci/telaviv), code-built + merged (jerusalem/geo.js Parts):
//   • ROTHSCHILD's tree walk down the boulevard's middle: sandy gravel, the bike lane, ficus trees whose canopies meet, benches
//     you can sit on (ctx.useit seats), two kiosks with tables + umbrellas + people at them
//   • DIZENGOFF SQUARE where Rothschild meets Dizengoff St: the round plaza, a ring of benches, and the fountain — stacked
//     coloured rings that TURN while jets spray (one small mesh turned per frame, one spray mesh pulsed)
//   • café tables + sitters along Dizengoff's shops, the far glass towers inland (lit at night), the hotel lot's hoarding
// Local frame = the town's (+z = west, the sea). Colliders on trunks, kiosks, tables, the fountain.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { toWorld, wH } from "../town/plan.js";
import { Parts, mats, person, nearOnly, thin } from "../jerusalem/geo.js";
import { Patches } from "../town/spill.js";
import { solid, inTlv } from "./index.js";
import { atlas, Boards } from "./signs.js";
import { BOARDS } from "../town/towns/telaviv-lines.js";

const BLUE = "#0D47A1";
/** Every code-built board's look (the words are telaviv-lines.js › BOARDS). */
export const BOARD_LOOK = {
    square: { bg: "#FFFFFF", fg: [BLUE, BLUE], border: "#90A4AE" },
    beach: { bg: "#0277BD", fg: ["#FFFFFF", "#FFFFFF"], border: "#FFFFFF" },
    lifeguard: { bg: "#FFFFFF", fg: ["#C62828", "#C62828"], border: "#C62828" },
    sherut: { bg: "#FDD835", fg: ["#212121", "#212121"], border: "#212121" },
    sherutJlm: { bg: "#FDD835", fg: ["#212121", "#212121"], border: "#212121" },
    scooters: { bg: "#00BFA5", fg: ["#FFFFFF", "#FFFFFF"] },
    kiosk: { bg: "#FFFFFF", fg: ["#00695C", "#00695C"], border: "#00695C" },
    gym: { bg: "#263238", fg: ["#FFEB3B", "#FFFFFF"] },
    hoarding: { bg: "#E0F2F1", fg: ["#00695C", "#004D40", "#00796B"], border: "#00695C" },
    beachbar: { bg: "#FF7043", fg: ["#FFFFFF", "#FFF3E0"] },
    rooftop: { bg: "#311B92", fg: ["#FFD740", "#FFFFFF"] },
};
const ALL_BOARDS = Object.assign({}, BOARDS, { hoarding: ["בקרוב · מלון על הים", "COMING SOON: A HOTEL BY THE SEA", "(probably. this is Tel Aviv.)"] });
export function boardAtlas() {
    const B = {};
    for (const [k, look] of Object.entries(BOARD_LOOK)) if (ALL_BOARDS[k]) B[k] = Object.assign({ lines: ALL_BOARDS[k] }, look);
    return atlas(B);
}

let FLAT = null;
/** Jerusalem's shared materials + "flat": ground overlays (the walk, the bike lane, the square's paving) that must win over
 *  the streets' own surfaces (those carry a polygon offset — town/build.js) at every distance. */
export function tmats() {
    if (!FLAT) FLAT = Object.assign({}, mats(), { flat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 }) });
    return FLAT;
}
const FL = { look: "flat" };

const SEAT0 = 3900;                 // (useit seat ids 3900–3999: Tel Aviv's benches + sunbeds — ctx.foot.pose props)
export const SEATS = [];
let seatsOn = false;
/** A seat at LOCAL (lx, lz), she faces local heading h sat down. */
export function addSeat(lx, lz, h, label, kind = "bench", o = {}) {
    if (SEATS.length >= 100) return;
    const w = toWorld(lx, lz, {});
    SEATS.push(Object.assign({ x: w.x, z: w.z, rot: wH(h), kind, id: SEAT0 + SEATS.length, seat: 0.05, label, y: 0 }, o));
}
function seatsHook() {
    if (seatsOn || !ctx.useit || !ctx.useit.seats) return;
    seatsOn = true;
    ctx.useit.seats(() => (inTlv() ? SEATS.filter(s => !s.when || s.when()) : []));
}

const UMB = ["#FFFFFF", "#0288D1", "#FF7043", "#00897B", "#FBC02D", "#FFFFFF"];
/** A café table with an umbrella + 0–3 people at it (into P) at local (x, z). */
export function cafeTable(P, x, z, n, seed, umb = true) {
    P.cyl(0.4, 0.4, 0.05, x, 0.74, z, "#ECEFF1", 10); P.cyl(0.05, 0.05, 0.72, x, 0.37, z, "#455A64", 5);
    for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
        const cx = x + Math.sin(a) * 0.72, cz = z + Math.cos(a) * 0.72;
        P.box(0.4, 0.05, 0.4, cx, 0.45, cz, "#B0BEC5"); P.box(0.4, 0.4, 0.05, cx + Math.sin(a) * 0.18, 0.66, cz + Math.cos(a) * 0.18, "#B0BEC5", { ry: a });
        P.box(0.05, 0.43, 0.05, cx, 0.215, cz, "#455A64"); P.box(0.3, 0.03, 0.3, cx, 0.02, cz, "#455A64");      // (each chair on its foot)
    }
    if (umb) { P.cyl(0.03, 0.03, 2.3, x, 1.15, z, "#ECEFF1", 4); P.cone(1.35, 0.5, x, 2.35, z, UMB[seed % UMB.length], 8); }
    [0, Math.PI, Math.PI / 2].slice(0, n).forEach((a, i) => person(P, x + Math.sin(a) * 0.78, z + Math.cos(a) * 0.78, a + Math.PI,
        { sit: true, y: 0.02, seed: seed * 3 + i, skirt: (seed + i) % 2 === 1, top: i % 3 === 0 ? "#FFFFFF" : null }));
    solid(x, z, 0.85, "table");
}
/** The light that comes through a canopy and up off the pale street (ci/glowup6): she walks UNDER these, and their undersides were nearly black at noon and black over lit
 *  lamps at night. Painted into the corners: warmer and lighter the more they face down, nothing at the top. No new draw. */
function underLeaves(g) {
    const N = g.attributes.normal, C = g.attributes.color; if (!C) return;
    for (let i = 0; i < N.count; i++) { const k = Math.max(0, Math.min(1, 0.35 - N.getY(i))); C.setXYZ(i, Math.min(1, C.getX(i) * (1 + 2.6 * k)), Math.min(1, C.getY(i) * (1 + 1.7 * k)), Math.min(1, C.getZ(i) * (1 + 1.1 * k))); }
}
/** A ficus: a short thick trunk + a wide flat canopy that meets its neighbours'. */
function ficus(P, x, z, k) {
    thin(P.cyl(0.32, 0.45, 3.4, x, 1.7, z, "#6D6A5F", 7), P.cyl(0.12, 0.16, 1.6, x + 0.5, 3.6, z, "#6D6A5F", 5, { rz: -0.5 }));
    const g = ["#3E6B2E", "#4A7A35", "#35602A"][k % 3];
    for (const b of [P.sphere(3.3, x, 4.9, z, g, { sy: 0.42, seg: 8 }), P.sphere(2.2, x + 1.2, 5.5, z + 0.8, "#4C7F38", { sy: 0.5 }), P.sphere(2.0, x - 1.0, 5.4, z - 1.2, "#3B6A2C", { sy: 0.5 })]) { underLeaves(b); thin(b); }
    solid(x, z, 0.55, "tree");
}
/** A bench facing local heading h at (x, z) (the seat's back behind her). */
function bench(P, x, z, h) {
    // (its length runs ACROSS the way it faces: seat + back had been a quarter turn off their own legs)
    const s = Math.sin(h), c = Math.cos(h);
    P.box(1.7, 0.07, 0.5, x, 0.46, z, "#8D6E4A", { ry: h });
    P.box(1.7, 0.42, 0.07, x - s * 0.24, 0.72, z - c * 0.24, "#8D6E4A", { ry: h });
    for (const o of [-0.7, 0.7]) P.box(0.07, 0.46, 0.45, x + c * o, 0.23, z - s * o, "#37474F", { ry: h });
}

// ── Rothschild's walk ──
function rothschild(P, Bd, Sm, L) {
    const Z0 = -337, Z1 = -128, HALF = 6.5;
    const gaps = [[-233, -217]];           // (Sheinkin crosses here)
    const inGap = z => gaps.some(([a, b]) => z > a && z < b);
    for (const [a, b] of [[Z0, -233], [-217, Z1]]) {
        P.box(HALF * 2, 0.04, b - a, 0, 0.05, (a + b) / 2, "#D9C7A4", FL);                   // the gravel walk
        P.box(1.7, 0.012, b - a, 1.5, 0.075, (a + b) / 2, "#B5573D", FL);                    // the bike lane (red)
        P.box(0.08, 0.012, b - a, 0.62, 0.082, (a + b) / 2, "#FFFFFF", FL); P.box(0.08, 0.012, b - a, 2.38, 0.082, (a + b) / 2, "#FFFFFF", FL);
        for (const s of [-1, 1]) P.box(0.25, 0.16, b - a, s * (HALF + 0.05), 0.09, (a + b) / 2, "#E8E4DA");        // kerbs
    }
    let k = 0;
    for (let z = Z0 + 6; z < Z1 - 2; z += 9.5) {
        if (inGap(z) || Math.abs(z + 292) < 6 || Math.abs(z + 172) < 6) continue;
        for (const s of [-1, 1]) {
            ficus(P, s * 5.0, z, k++);
            // (a string of little bulbs from tree to tree down both sides of the walk: the boulevard after dark)
            if (Sm.bulbs && z + 9.5 < Z1 - 2 && !inGap(z + 9.5) && !inGap(z + 4.75)) for (let i = 0; i < 8; i++) { const u = i / 8; Sm.bulbs.sphere(0.075, s * 4.4, 3.55 - Math.sin(u * Math.PI) * 0.4, z + 9.5 * u, i % 3 ? "#FFE3A6" : "#FFD07A", { seg: 4 });
                P.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(u => new THREE.Vector3(s * 4.4, 3.61 - Math.sin(u * Math.PI) * 0.4, z + 9.5 * u))), 8, 0.012, 3), "#37474F"); }      // (…on its wire)
            // a bench between this tree and the next, facing the walk (every other gap: some are taken — people on them)
            const bz = z + 4.75;
            if (bz < Z1 - 2 && !inGap(bz)) {
                bench(Sm, s * 3.95, bz, s > 0 ? -Math.PI / 2 : Math.PI / 2);
                if ((k + (s > 0 ? 1 : 0)) % 3 === 0) person(Sm, s * 3.85, bz, s > 0 ? -Math.PI / 2 : Math.PI / 2, { sit: true, y: 0.02, seed: 300 + k });
                else addSeat(s * 3.85, bz, s > 0 ? -Math.PI / 2 : Math.PI / 2, "🪑 SIT ON ROTHSCHILD");
            }
        }
    }
    // the kiosks: a round glass kiosk, its awning, tables round it (along the walk), the board on top
    [-292, -172].forEach((kz, i) => {
        P.cyl(1.35, 1.35, 2.5, 0, 1.25, kz, "#E0F2F1", 12);
        P.cyl(1.38, 1.38, 1.1, 0, 1.55, kz, "#2E5E6E", 12, { look: "shiny" });          // (its glass band)
        P.cyl(2.4, 2.1, 0.25, 0, 2.65, kz, "#FFFFFF", 14);
        P.cyl(0.4, 0.4, 0.6, 0, 3.05, kz, "#00695C", 8);
        Bd.add("kiosk", 2.6, 0.65, 0, 3.15, kz + 0.42, 0); Bd.add("kiosk", 2.6, 0.65, 0, 3.15, kz - 0.42, Math.PI);
        solid(0, kz, 1.6, "kiosk"); L.disc(0, kz, 8.5, { k: 1 });
        for (const dz of [-4.2, 4.2, -7.0, 7.0]) cafeTable(Sm, (dz > 0 ? 0.3 : -0.3), kz + dz, 1 + ((i + Math.abs(dz)) | 0) % 3, 40 + i * 9 + Math.abs(dz) | 0, Math.abs(dz) < 5);
        person(Sm, 0.0, kz + 1.6, 0, { seed: 70 + i, top: "#00695C" });                       // (in the queue)
        person(Sm, 0.4, kz + 2.4, Math.PI, { seed: 71 + i, skirt: true });
    });
}

// ── Dizengoff Square + its fountain ──
const SQ = { x: 0, z: -110 };
function square(P, Bd, group, Sm) {
    P.cyl(13.5, 13.5, 0.05, SQ.x, 0.055, SQ.z, "#E9E2D3", 36, FL);
    P.cyl(10.8, 10.8, 0.02, SQ.x, 0.085, SQ.z, "#CFC5B2", 36, FL);
    P.cyl(9.6, 9.6, 0.022, SQ.x, 0.09, SQ.z, "#E9E2D3", 36, FL);
    // the pool + its rim
    P.cyl(4.3, 4.4, 0.55, SQ.x, 0.28, SQ.z, "#D8D4CC", 24);
    P.cyl(3.9, 3.9, 0.04, SQ.x, 0.5, SQ.z, "#4FA3C7", 24, { look: "shiny" });
    P.cyl(0.55, 0.7, 3.2, SQ.x, 1.9, SQ.z, "#8D8D8D", 10);                                    // the column the rings turn on
    solid(SQ.x, SQ.z, 4.6, "fountain");
    // a ring of benches round the edge, facing the fountain (seats), people on some
    for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 + Math.PI / 10, x = SQ.x + Math.sin(a) * 10.2, z = SQ.z + Math.cos(a) * 10.2;
        if (Math.abs(Math.sin(a)) < 0.2 || Math.abs(Math.cos(a)) < 0.2) continue;         // (the four ways in stay open)
        bench(Sm, x, z, a + Math.PI);
        if (i % 3 === 1) person(Sm, x - Math.sin(a) * 0.1, z - Math.cos(a) * 0.1, a + Math.PI, { sit: true, y: 0.02, seed: 500 + i });
        else addSeat(x - Math.sin(a) * 0.1, z - Math.cos(a) * 0.1, a + Math.PI, "🪑 SIT BY THE FOUNTAIN");
    }
    // the board on a low white wall at the square's south-east edge + people standing round, filming the show
    P.box(5.2, 1.1, 0.4, SQ.x + 9.4, 0.55, SQ.z + 9.4, "#FFFFFF", { ry: Math.PI / 4 });
    Bd.add("square", 4.4, 1.1, SQ.x + 9.4 - 0.15, 0.62, SQ.z + 9.4 - 0.15, Math.PI + Math.PI / 4);
    for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.28, r = 6.2 + (i % 2) * 0.7; person(Sm, SQ.x + Math.sin(a) * r, SQ.z + Math.cos(a) * r, a + Math.PI, { seed: 520 + i, skirt: i % 3 === 0, arms: i === 4 ? "up" : "down" }); }
    // the fountain's turning rings (their own little mesh, turned each frame) + the jets (pulsed)
    const R = new Parts(), cols = ["#E53935", "#FDD835", "#1E88E5", "#43A047", "#8E24AA", "#FB8C00"];
    for (let i = 0; i < 6; i++) {
        const y = 1.0 + i * 0.52, r = 2.3 - i * 0.25;
        R.cyl(r, r, 0.42, 0, y, 0, cols[i], 14);
        for (let t = 0; t < 8; t++) { const a = t * Math.PI / 4 + i * 0.3; R.box(0.36, 0.42, 0.34, Math.sin(a) * (r + 0.12), y, Math.cos(a) * (r + 0.12), cols[(i + 3) % 6], { ry: a }); }
    }
    const rings = new THREE.Group(); rings.position.set(SQ.x, 0, SQ.z); group.add(rings);
    R.build(rings, tmats());
    const jg = new THREE.Group(); jg.position.set(SQ.x, 0, SQ.z); group.add(jg);
    const J = new Parts();
    for (let t = 0; t < 8; t++) { const a = t * Math.PI / 4; J.cone(0.22, 2.6, Math.sin(a) * 3.0, 1.75, Math.cos(a) * 3.0, "#E3F2FD", 6); }
    // the top jet: a short spout that opens into a crown and falls back as a bell of water over the rings (a lone tall
    // cone here read as a white spire behind the fountain)
    J.cyl(0.14, 0.22, 1.5, 0, 4.55, 0, "#E3F2FD", 8);
    J.cyl(0.75, 0.16, 0.45, 0, 5.4, 0, "#E3F2FD", 10, { open: true });
    J.sphere(0.75, 0, 5.62, 0, "#F5FBFF", { sy: 0.32, seg: 10 });
    J.cyl(0.8, 1.9, 1.5, 0, 4.85, 0, "#E3F2FD", 14, { open: true });
    const jmat = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.55, roughness: 0.2, depthWrite: false }), jm = J.build(jg, { solid: jmat });
    for (const m of jm) m.castShadow = false;
    return { rings, jets: jg, jm, jmat };
}

// ── Dizengoff's café tables (the shops' side of each sidewalk) ──
function dizengoffCafes(P) {
    let n = 0;
    for (const side of [-1, 1]) for (let x = -176; x <= 176; x += 7.5) {
        if (Math.abs(x) < 17 || Math.abs(Math.abs(x) - 110) < 13) continue;                 // (the square, the cross streets)
        if (((x / 7.5) | 0) % 3 === (side > 0 ? 1 : 2)) continue;
        cafeTable(P, x, -110 + side * 10.1, 1 + (n % 3), 100 + n, n % 2 === 0); n++;
    }
}

// ── the far glass towers inland + their lit windows (night) ──
function towers(P, G) {
    const T = [[-120, -760, 18, 150, "round"], [-60, -800, 18, 165, "tri"], [10, -760, 18, 175, "square"], [210, -650, 22, 120, "square"], [-300, -620, 20, 105, "square"], [330, -900, 26, 140, "square"]];
    for (const [x, z, r, h, kind] of T) {
        const seg = kind === "round" ? 16 : kind === "tri" ? 3 : 4;
        P.cyl(r, r, h, x, h / 2, z, "#6F98B0", seg, { look: "shiny", ry: Math.PI / 4 });
        for (let y = 6; y < h - 4; y += 4.2) { const g = new THREE.CylinderGeometry(r + 0.15, r + 0.15, 1.3, seg); g.rotateY(Math.PI / 4); g.translate(x, y, z); G.add(g, (y | 0) % 3 ? "#FFE7A8" : "#FFF3D6", "lit"); }
        P.cyl(r * 0.6, r * 0.6, 6, x, h + 3, z, "#B0BEC5", seg, { ry: Math.PI / 4 });
    }
}

// ── the hotel lot: a site hoarding until ci/ilhotel builds there ──
function hoarding(P, Bd, def) {
    const L = def.hotel && def.hotel.lot;
    if (!L) return [];
    const cols = [];
    const z1 = L.z1 + 1.2, panels = [];
    for (let x = L.x0; x < L.x1; x += 3) panels.push([x + 1.5, z1, 0]);
    for (let z = L.z0; z < L.z1; z += 3) { panels.push([L.x0, z + 1.5, Math.PI / 2]); panels.push([L.x1, z + 1.5, Math.PI / 2]); }
    for (const [x, z, ry] of panels) { P.box(3.0, 2.4, 0.08, x, 1.2, z, (Math.round(x + z) % 2) ? "#E0F2F1" : "#B2DFDB", { ry }); }
    for (let x = L.x0 + 1.5; x < L.x1; x += 3) cols.push(solid(x, z1, 1.6, "hoarding"));
    for (let z = L.z0 + 1.5; z < L.z1; z += 3) { cols.push(solid(L.x0, z, 1.6, "hoarding")); cols.push(solid(L.x1, z, 1.6, "hoarding")); }
    const mid = (L.x0 + L.x1) / 2;
    Bd.add("hoarding", 14, 2.0, mid, 1.3, z1 + 0.06, 0);
    // a crane over it (a promise)
    P.box(0.9, 34, 0.9, L.x0 + 10, 17, L.z0 + 8, "#FBC02D");
    P.box(36, 0.8, 0.8, L.x0 + 22, 33.6, L.z0 + 8, "#FBC02D");
    P.box(2.4, 2.0, 2.0, L.x0 + 10, 32.2, L.z0 + 8, "#455A64");
    return cols.filter(Boolean);
}

export function buildStreets(group) {
    const P = new Parts(), G = new Parts(), Bd = new Boards(boardAtlas()), def = ctx.town.def;
    SEATS.length = 0;
    // the whole city stands on pale paving, not grass (under the streets' own surfaces)
    P.box(400, 0.02, 460, 0, 0.012, -170, "#D9D2C4");
    for (const s of [-1, 1]) P.box(1300, 0.02, 700, s * 850, 0.012, -280, "#D9D2C4");          // (the city beyond, under the skyline)
    // (Sm: the small things — people, benches, café tables —, left out of the picture past 150 m; L: the light on the ground)
    const Sm = new Parts(), L = new Patches(), Bu = Sm.bulbs = new Parts();
    rothschild(P, Bd, Sm, L);
    for (const [a, b] of [[-335, -234], [-216, -130]]) L.strip(0, a, 0, b, 8.5, { k: 0.62 });
    const sq = square(P, Bd, group, Sm);
    L.disc(SQ.x, SQ.z, 13, { k: 0.55, hex: "#7fd4ff" });
    dizengoffCafes(Sm);
    towers(P, G);
    const hcols = ctx.ilhotel ? [] : hoarding(P, Bd, def);
    const meshes = P.build(group, tmats(), { cell: 90 }), small = Sm.build(group, tmats(), { cell: 60 });
    const smallTick = nearOnly(small, 150, () => ctx.camera && ctx.camera.position);
    const bulbMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color("#FFD07A"), emissiveIntensity: 0.05 });
    const bulbs = Bu.build(group, { solid: bulbMat }, { cell: 90 }); for (const m of bulbs) m.castShadow = false;
    const spill = L.build(group, { y: 0.12 });
    const litMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color("#FFD27A"), emissiveIntensity: 0 });
    const lit = G.build(group, { lit: litMat, solid: litMat });
    for (const m of lit) m.castShadow = false;
    const boards = Bd.build(group);
    seatsHook();
    let t = 0;
    return {
        meshes: meshes.concat(small), boards, sq,
        hoardingCols: hcols,
        tick(dt) {
            t += dt;
            sq.rings.rotation.y = t * 0.35;
            const s = 0.85 + 0.2 * Math.sin(t * 2.3);
            sq.jets.scale.set(1, s, 1);
            const n = ctx.atmos ? ctx.atmos.night || 0 : 0;
            smallTick(); bulbMat.emissiveIntensity = 0.05 + n * 1.7; spill.userData.night(n);
            litMat.emissiveIntensity = n * 1.6; litMat.color.setScalar(0.35 + n * 0.2);
        },
        dispose() { SEATS.length = 0; if (sq && sq.jmat) sq.jmat.dispose(); litMat.dispose(); bulbMat.dispose(); spill.material.dispose(); },
    };
}
