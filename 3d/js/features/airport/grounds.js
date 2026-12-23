// features/airport/grounds.js — 🧳 THE GROUNDS in front of Terminal 4½ (ci/polish-away). Between the car park and the doors
// there was a football field of plain lawn, and after dark only the glass was lit. Now: a paved forecourt with a zebra to
// the doors, THE LOST SUITCASE (the airport's monument: nobody ever claimed it), the airlines' flags, travellers waiting on
// their bags, cart corrals (and the carts that never made it back), the big clipped JFK on the lawn by the way in, flower
// beds along the kerb road; at night light under every lamp, along the canopy, in front of the casino + the hotel.
// Cheap: three meshes (solid, flat, the night's light), nothing per frame but one opacity. Laid out in the airport's own
// frame: x = f (along), z = r (away from the highway). Its solid pieces: SOLID below (plan.js puts them with the rest).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Parts, person, nearOnly } from "../jerusalem/geo.js";
import { Patches } from "../town/spill.js";
import * as LY from "./layout.js";

const X = -4;                                   // (the way across: clear of the trees at f −14 and 6)
export const PLAZA = { f0: -34, f1: 34, r0: 161, r1: 183.6, x: X };
export const CASE = { f: X, r: 171.5 };
const POLES = [-31, -25, -19, 11, 17, 23, 29], BENCHES = [[-24, 168, 0], [-24, 176, Math.PI], [16, 168, 0], [16, 176, Math.PI], [26, 172, -Math.PI / 2]];
const CORRALS = [[-70, 163.6], [64, 163.6]], STRAYS = [[-88, 167.5, 0.6], [44, 176, 2.2], [102, 168, -0.8], [-46, 178.5, 1.4]];
/** What she + a car bump into: [f, r, radius, kind]. */
export const SOLID = [[CASE.f - 1.9, CASE.r, 1.5, "statue"], [CASE.f, CASE.r, 1.7, "statue"], [CASE.f + 1.9, CASE.r, 1.5, "statue"],
    ...POLES.map(f => [f, 181.8, 0.3, "pole"]), ...BENCHES.map(([f, r]) => [f, r, 0.8, "bench"]), ...CORRALS.flatMap(([f, r]) => [-2, 0, 2].map(d => [f + d, r, 0.8, "rail"])),
    ...[-16, -10, -4, 4, 10, 16].map(d => [d, 92, 1.4, "hedge"])];

/** A flower / a tuft: a round top (what is under it is in the soil). */
function bloom(P, r, x, y, z, hex) { const g = new THREE.SphereGeometry(r * 1.1, 6, 2, x * 3 + z, Math.PI * 2, 0, Math.PI * 0.52); g.translate(x, y - r * 0.35, z); P.add(g, hex); }
/** Letters as clipped hedges, read from the highway's side (looking toward +r, right is −f). */
const GLYPH = { J: ["..##", "...#", "...#", "#..#", ".##."], F: ["####", "#...", "###.", "#...", "#..."], K: ["#..#", "#.#.", "##..", "#.#.", "#..#"] };
function topiary(P, Sm) {
    let f = 15.5; const S = 2.1;
    for (const ch of "JFK") {
        GLYPH[ch].forEach((row, y) => [...row].forEach((c, x) => { if (c === "#") P.box(S * 1.02, S * 1.02, 1.5, f - x * S, (4 - y) * S + S / 2 + 0.3, 92, (x + y) % 2 ? "#3F7F3A" : "#478A40"); }));
        f -= S * 5.4;
    }
    P.box(36, 0.35, 5, 0, 0.17, 92, "#6D4C41");
    for (let i = 0; i < 34; i++) for (const s of [-1, 1]) bloom(Sm, 0.34, -17 + i * 1.03, 0.45, 92 + s * (1.75 + (i % 2) * 0.35), ["#E53935", "#FDD835", "#FFFFFF", "#EC407A"][(i + (s > 0 ? 2 : 0)) % 4]);
}
function suitcase(P, G, Sm) {
    const { f, r } = CASE;
    P.cyl(4.6, 4.8, 0.45, f, 0.22, r, "#CFC8BA", 16); P.cyl(3.9, 4.0, 0.3, f, 0.58, r, "#E3DDD0", 16);
    P.box(5.4, 3.7, 1.7, f, 2.75, r, "#B5533C"); P.box(5.5, 0.22, 1.8, f, 2.75, r, "#7E3326");
    for (const s of [-1, 1]) { P.box(0.42, 3.8, 1.82, f + s * 1.55, 2.75, r, "#7E3326"); P.box(0.6, 0.5, 0.12, f + s * 1.55, 3.05, r - 0.94, "#E6C15A"); P.box(0.6, 0.5, 0.12, f + s * 1.55, 3.05, r + 0.94, "#E6C15A");
        for (const t of [-1, 1]) for (const y of [1.0, 4.5]) P.box(0.55, 0.55, 1.86, f + s * 2.48, y, r, "#E6C15A"); }
    P.box(0.2, 0.75, 0.3, f - 0.75, 4.95, r, "#4E342E"); P.box(0.2, 0.75, 0.3, f + 0.75, 4.95, r, "#4E342E"); P.box(1.7, 0.24, 0.34, f, 5.35, r, "#4E342E");
    // stickers from everywhere it has been + the tag nobody reads
    const ST = ["#1E88E5", "#FDD835", "#43A047", "#FFFFFF", "#EC407A", "#FF7043"];
    for (const z of [-0.88, 0.88]) for (let i = 0; i < 6; i++) Sm.cyl(0.36, 0.36, 0.05, f - 0.9 + (i % 3) * 0.9, i < 3 ? 3.75 : 1.75, r + z, ST[(i + (z > 0 ? 2 : 0)) % 6], 7, { rx: Math.PI / 2 });
    P.box(0.05, 0.9, 0.05, f - 0.75, 4.4, r - 1.0, "#ECEFF1", { rz: 0.3 }); P.box(0.85, 0.5, 0.06, f - 0.5, 3.95, r - 1.02, "#FFF8E1", { rz: -0.2 });
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; bloom(Sm, 0.3, f + Math.cos(a) * 4.25, 0.62, r + Math.sin(a) * 4.25, ["#FDD835", "#E53935", "#FFFFFF"][i % 3]); }
    G.disc(f, r, 7.5, { k: 0.95 });
}
function bag(P, f, r, k, ry = 0) { const c = ["#E53935", "#1E88E5", "#43A047", "#8E24AA", "#FB8C00", "#37474F"][k % 6]; P.box(0.46, 0.68, 0.28, f, 0.42, r, c, { ry }); P.box(0.3, 0.36, 0.04, f, 0.93, r, "#90A4AE", { ry }); }
function cart(P, f, r, ry, load = -1) {
    const c = Math.cos(ry), s = Math.sin(ry), at = (x, z) => [f + x * c + z * s, r - x * s + z * c];
    const b = (w, h, d, x, y, z, hex) => { const [px, pz] = at(x, z); P.box(w, h, d, px, y, pz, hex, { ry }); };
    b(0.62, 0.06, 1.0, 0, 0.24, 0, "#B0BEC5"); b(0.62, 0.8, 0.05, 0, 0.66, -0.48, "#B0BEC5"); b(0.7, 0.07, 0.07, 0, 1.06, -0.52, "#C62828");
    for (const x of [-0.26, 0.26]) for (const z of [-0.4, 0.4]) b(0.06, 0.18, 0.18, x, 0.1, z, "#263238");
    if (load >= 0) { b(0.5, 0.36, 0.72, 0, 0.46, 0, ["#6D4C41", "#1E88E5", "#8E24AA"][load % 3]); b(0.42, 0.28, 0.6, 0.03, 0.78, 0, ["#E53935", "#FDD835", "#43A047"][load % 3]); }
}
function bench(P, f, r, h) {
    const s = Math.sin(h), c = Math.cos(h);
    P.box(2.2, 0.08, 0.55, f, 0.46, r, "#90A4AE", { ry: h }); P.box(2.2, 0.42, 0.07, f - s * 0.27, 0.74, r - c * 0.27, "#90A4AE", { ry: h });
    for (const o of [-0.9, 0.9]) P.box(0.08, 0.46, 0.5, f + c * o, 0.23, r - s * o, "#455A64", { ry: h });
}

let MATS = null;
const mats = () => MATS || (MATS = { solid: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), flat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 }) });
/** A slab on the ground: only its top (the arguments of a box: w, h, d, x, y, z, colour). */
function tile(P, w, h, d, x, y, z, hex) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(x, y + h / 2, z); P.add(g, hex, "flat"); }

/** Build it into the airport's group → { tick(night), dispose() }. F = the airport's frame (plan.js). */
export function buildGrounds(F, parent) {
    const root = new THREE.Group(), o = F.world(0, 0, {}); root.name = "AirportGrounds"; root.position.set(o.x, 0, o.z); root.rotation.y = F.yaw(0, 1); parent.add(root);
    // (Sm: the small things — people, bags, carts, flowers —, block by block and only within 65 m: from the far kerb they were
    //  17,000 triangles of dots)
    const P = new Parts(), Sm = new Parts(), L = new Patches(), Z = PLAZA, zm = (Z.r0 + Z.r1) / 2, zd = Z.r1 - Z.r0;
    // ── the forecourt: pale slabs, darker bands, the way from the cars to the doors, a pit round each tree ──
    tile(P, Z.f1 - Z.f0, 0.05, zd, 0, 0.035, zm, "#D8D1C3");
    for (let f = Z.f0 + 4; f < Z.f1; f += 4) tile(P, 0.12, 0.052, zd, f, 0.037, zm, "#BDB5A5");
    for (let r = Z.r0 + 3.6; r < Z.r1; r += 3.8) tile(P, Z.f1 - Z.f0, 0.052, 0.12, 0, 0.037, r, "#BDB5A5");
    tile(P, 4.6, 0.054, zd, X, 0.039, zm, "#B98C6B");
    for (let f = -100; f <= 100; f += 20) if (f + 6 > Z.f0 && f + 6 < Z.f1) tile(P, 2.2, 0.056, 2.2, f + 6, 0.041, 172.5, "#6B5B45");
    // the zebra over the kerb road (three lanes)
    for (let r = LY.KERB_R - LY.ROAD_W + 0.7; r < LY.KERB_R + LY.ROAD_W - 0.3; r += 1.15) tile(P, 4.4, 0.02, 0.6, X, 0.075, r, "#F5F5F5");
    suitcase(P, L, Sm);
    topiary(P, Sm);
    // the airlines' flags (their own made-up colours), caught in a breeze
    // (two odd colours each: no country anywhere has them)
    const FLAG = [["#00838F", "#FF8A65"], ["#6A1B9A", "#FFB74D"], ["#AD1457", "#80DEEA"], ["#37474F", "#FFD54F"], ["#5D4037", "#F8BBD0"], ["#558B2F", "#E1BEE7"], ["#EF6C00", "#4DD0E1"]];
    POLES.forEach((f, i) => {
        P.cyl(0.07, 0.11, 9.5, f, 4.75, 181.8, "#ECEFF1", 5); P.sphere(0.17, f, 9.6, 181.8, "#E6C15A", { seg: 6 });
        for (let k = 0; k < 3; k++) { P.box(0.82, 0.62, 0.05, f + 0.45 + k * 0.77, 8.95 - k * 0.05, 181.8 + Math.sin(k * 1.4 + i) * 0.13, FLAG[i][0], { ry: Math.cos(k * 1.4 + i) * 0.35 }); P.box(0.82, 0.62, 0.05, f + 0.45 + k * 0.77, 8.33 - k * 0.05, 181.8 + Math.sin(k * 1.4 + i) * 0.13, FLAG[i][1], { ry: Math.cos(k * 1.4 + i) * 0.35 }); }
    });
    // flower beds along the kerb road (low: a wheel over one is only bad manners)
    for (const [a, b] of [[-116, -38], [38, 116]]) { P.box(b - a, 0.22, 1.3, (a + b) / 2, 0.11, 182.4, "#5D4A36"); for (let f = a + 0.5, i = 0; f < b; f += 1.5, i++) bloom(Sm, 0.52, f, 0.3, 182.1 + (i % 3) * 0.3, ["#4C8A3E", "#EC407A", "#4C8A3E", "#FDD835", "#4C8A3E", "#FFFFFF"][i % 6]); }
    // ── people with somewhere to be, later ──
    BENCHES.forEach(([f, r, h], i) => { bench(Sm, f, r, h); const c = Math.cos(h), s = Math.sin(h); for (const k of i % 2 ? [-0.55, 0.5] : [0.3]) person(Sm, f + c * k, r - s * k, h, { sit: true, y: 0.02, seed: 2100 + i * 7 + (k > 0 ? 1 : 0), skirt: (i + (k > 0 ? 1 : 0)) % 2 === 0 }); bag(Sm, f + c * 1.5, r - s * 1.5, i, h); bag(Sm, f + c * 1.45 + s * 0.6, r - s * 1.45 + c * 0.6, i + 2, h + 0.4); });
    // (a family being photographed with the suitcase: everybody is)
    for (const [d, sc, sk] of [[-1.5, 1, false], [-0.6, 0.7, true], [0.3, 0.62, false], [1.3, 1, true]]) person(Sm, X + d, 165.6, Math.PI, { seed: 2150 + (d * 10 | 0), s: sc, skirt: sk, arms: d === 0.3 ? "up" : "down" });
    person(Sm, X + 0.2, 162.2, 0, { seed: 2160, arms: "up" }); bag(Sm, X + 1.4, 162.4, 1, 0.3);
    // (one man, asleep sitting on four suitcases. His flight was Tuesday)
    for (let k = 0; k < 4; k++) Sm.box(0.95 - k * 0.06, 0.24, 0.62, 28.5, 0.14 + k * 0.25, 164.5, ["#6D4C41", "#1E88E5", "#37474F", "#B5533C"][k], { ry: k * 0.12 });
    person(Sm, 28.5, 164.5, Math.PI, { sit: true, y: 0.55, seed: 2171, hat: "#263238", top: "#455A64" });
    // ── the carts: nested in their corrals, and the ones that never made it back ──
    CORRALS.forEach(([f, r], i) => { for (const s of [-1, 1]) { P.box(5.4, 0.06, 0.06, f, 0.85, r + s * 0.55, "#C62828"); for (const d of [-2.6, 0, 2.6]) P.box(0.06, 0.9, 0.06, f + d, 0.45, r + s * 0.55, "#C62828"); } for (let k = 0; k < 5 - i; k++) cart(Sm, f - 1.9 + k * 0.5, r, Math.PI / 2); });
    STRAYS.forEach(([f, r, h], i) => cart(Sm, f, r, h, i));
    // ── the night's light: under each lamp, along the terminal's canopy, before the casino's glass + the hotel ──
    for (let f = -120; f <= 120; f += 30) L.disc(f, LY.KERB_R - 1.5, 8.5, { k: 0.7 });
    for (let f = -90; f <= 90; f += 45) L.disc(f, 137, 13, { k: 0.75 });
    for (const s of [-1, 1]) for (let r = 80; r <= 150; r += 35) L.disc(s * LY.LEG_F, r, 9, { k: 0.6 });
    L.strip(LY.TERM.f0, LY.WALK.r0 + 3.5, LY.TERM.f1, LY.WALK.r0 + 3.5, 7.5, { k: 0.95 });
    L.front({ x: -126, z: 119.8, nx: 0, nz: -1, ux: 1, uz: 0, w: 30, d: 12, k: 1.15 });          // (the casino's glass front)
    L.front({ x: -121, z: 206, nx: 0, nz: -1, ux: 1, uz: 0, w: 34, d: 10, k: 0.8 });              // (the hotel's)
    L.strip(-16, 90, 16, 90, 6, { k: 0.6, hex: "#d9ffb0" });
    const small = Sm.build(root, mats(), { cell: 40 }); P.build(root, mats(), { cell: 90 });
    for (const m of root.children) if (m.name === "Jlm_flat") m.castShadow = false;
    const smallTick = nearOnly(small, 65, () => ctx.camera && ctx.camera.position);
    const spill = L.build(root, { y: 0.09 });
    root.updateMatrixWorld(true);
    return { root, tris: { big: P.tris, small: Sm.tris }, tick(n) { smallTick(); spill.userData.night(n); }, dispose() { root.removeFromParent(); root.traverse(m => { if (m.geometry) m.geometry.dispose(); }); spill.material.dispose(); } };
}
