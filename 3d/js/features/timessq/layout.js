// features/timessq/layout.js — WHERE EVERYTHING STANDS (pure numbers, no three.js: tests + ci/adspend + ci/broadway read it). Town-local
// metres of Manhattan (+x, +z = north). Broadway (x = −80) runs north through the block; the slanted avenue starts on Canal St west of it,
// crosses it at (−80, 330) and ends east of it on the block's own street in the north: THE BOW-TIE. South of the crossing the paved plaza
// (cars can't enter), north of it the narrow tower at the head of the square, the ball on its roof.
import { GRID } from "../manhattan/data.js";

export const BX = GRID.ns["Broadway"], CANAL = GRID.ew["Canal St"];
export const CROSS = { x: BX, z: 330 };
export const NORTH = 440;                       // the block's own street across the top
export const AVE = "Seventh-ish Ave", TOP = "Forty-Nu St";
const K = 66 / 130;                             // the avenue's slant (metres east for every metre north)
export const SEC = Math.hypot(1, K);            // (a sideways metre of the avenue, measured along x)
/** The avenue's centre line at z. */
export const aveX = z => CROSS.x + (z - CROSS.z) * K;
const SIDE = 5, CURB = 5.6, FRONT = CURB + SIDE + 2.4;
export const CURB_M = CURB;

/** The streets this adds to towns/manhattan.js (the engine lays them: asphalt, kerbs, paint, traffic). */
export const STREETS = {
    broadwayEnd: NORTH + 5.6,
    avenue: { name: AVE, axis: "diag", from: [aveX(CANAL), CANAL], to: [aveX(NORTH), NORTH], ext0: 5, ext1: 5, sidewalk: SIDE, zebra: true, priority: true, park: true },
    top: { name: TOP, axis: "ew", c: NORTH, a0: BX - 5.6, a1: aveX(NORTH) + 6, grid: false, lanes: 1, park: false, sidewalk: 4, zebra: true, priority: true },
};
const SOUTH_Z = CANAL + 12, NORTH_Z = NORTH - 9.7;

// ── the two walls: each a bent line of fronts, u = metres along it from the south, the street on its open side ──
const elbowW = (() => { const x = BX - FRONT; return { x, z: CROSS.z + (x + FRONT * SEC - CROSS.x) / K }; })();
const elbowE = (() => { const x = BX + FRONT; return { x, z: CROSS.z + (x - FRONT * SEC - CROSS.x) / K }; })();
const line = (a, b, side) => { const L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L; return { a, b, L, ux, uz, nx: side * uz, nz: -side * ux, side }; };
//   n = out toward the street: the west wall looks east (+x), the east wall west (−x)
const ws = { x: aveX(SOUTH_Z) - FRONT * SEC, z: SOUTH_Z }, es = { x: BX + FRONT, z: SOUTH_Z };
export const SEGS = {
    canalW: line({ x: ws.x - 34, z: SOUTH_Z }, ws, 1),                    // (the corner's Canal St face: looks south)
    westS: line(ws, elbowW, 1), westN: line(elbowW, { x: elbowW.x, z: NORTH_Z }, 1),
    canalE: line({ x: es.x + 40, z: SOUTH_Z }, es, -1),
    eastS: line(es, elbowE, -1), eastN: line(elbowE, { x: aveX(NORTH_Z) + FRONT * SEC, z: NORTH_Z }, -1),
};
/** The head of the square: the narrow tower's four corners (south-west, south-east, north-east, north-west) + its height. */
export const TOWER = (() => {
    const z0 = 398, z1 = 427, x = z => [BX + CURB + 4.2, aveX(z) - (CURB + 4.2) * SEC], a = x(z0), b = x(z1);
    return { z0, z1, h: 52, pts: [[a[0], z0], [a[1], z0], [b[1], z1], [b[0], z1]], cx: (a[0] + a[1]) / 2, w: a[1] - a[0], pole: 15 };
})();
const T = TOWER;
Object.assign(SEGS, {
    towerS: line({ x: T.pts[0][0], z: T.z0 }, { x: T.pts[1][0], z: T.z0 }, 1),
    towerW: line({ x: T.pts[3][0], z: T.z1 }, { x: T.pts[0][0], z: T.z0 }, 1),
    towerE: line({ x: T.pts[1][0], z: T.z0 }, { x: T.pts[2][0], z: T.z1 }, 1),
});
/** A point on a front: u metres along segment `s`, y up, b out toward the street. */
export const on = (s, u, b = 0) => { const S = SEGS[s]; return { x: S.a.x + S.ux * u + S.nx * b, z: S.a.z + S.uz * u + S.nz * b }; };

/** THE BUILDINGS: footprints (counter-clockwise or not: place.js sorts it out), height, look. front = [[segment, u0, u1] …]. */
const D = 24, W1 = SEGS.westS.L, W2 = SEGS.westN.L, E1 = SEGS.eastS.L, E2 = SEGS.eastN.L, CW = SEGS.canalW.L, CE = SEGS.canalE.L;
export const BUILDINGS = [
    { id: "w1", front: [["canalW", 0, CW], ["westS", 0, 30]], h: 44, wall: "#8D6E63", trim: "#D7CCC8", shops: [0, 1, 2] },
    { id: "w2", front: [["westS", 30, 58]], h: 58, wall: "#546E7A", trim: "#CFD8DC", shops: [3, 4] },
    { id: "w3", front: [["westS", 58, 90]], h: 36, wall: "#A1887F", trim: "#EFEBE9", shops: [5, 6] },
    { id: "w4", front: [["westS", 90, W1], ["westN", 0, 24]], h: 66, wall: "#5B7284", trim: "#90A4AE", shops: [7, 0, 9], elbow: true },
    { id: "w5", front: [["westN", 24, 54]], h: 40, wall: "#8E4E3B", trim: "#D7CCC8", shops: [8, 10] },
    { id: "w6", front: [["westN", 54, W2]], h: 54, wall: "#78909C", trim: "#ECEFF1", shops: [11, 2] },
    { id: "e1", front: [["canalE", 0, CE], ["eastS", 0, 28]], h: 50, wall: "#455A64", trim: "#B0BEC5", shops: [6, 8, 4] },
    { id: "e2", front: [["eastS", 28, 52]], h: 34, wall: "#9C5B45", trim: "#EFEBE9", shops: [9, 1] },
    { id: "theater", front: [["eastS", 52, 84]], h: 30, wall: "#6D1B2B", trim: "#E6C766", theater: true },
    { id: "e4", front: [["eastS", 84, E1], ["eastN", 0, 26]], h: 70, wall: "#4C5F78", trim: "#A9B8C6", shops: [3, 10, 5], elbow: true },
    { id: "e5", front: [["eastN", 26, 56]], h: 46, wall: "#B5A389", trim: "#F5F0E6", shops: [0, 7] },
    { id: "e6", front: [["eastN", 56, 84]], h: 38, wall: "#7F4A3A", trim: "#D7CCC8", shops: [4, 11] },
    { id: "e7", front: [["eastN", 84, E2]], h: 56, wall: "#607D8B", trim: "#ECEFF1", shops: [2, 6] },
];
export const DEPTH = D;
/** What the tall fronts hide (upright rectangles inside their footprints, town-local): the town's culling reads them. */
export const OCCLUDERS = BUILDINGS.filter(b => b.h >= 44).flatMap(b => b.front.flatMap(([s, u0, u1]) => { const S = SEGS[s], out = []; if (Math.abs(S.nx) < 0.01 || Math.abs(S.nz) < 0.01) { const p = on(s, u0 + 1, -2), q = on(s, u1 - 1, -D + 1); return [{ x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z) }]; }
    for (let u = u0; u < u1 - 2; u += 7) { const a = on(s, u, -2), c = on(s, Math.min(u1, u + 7), -2), e = on(s, u + 3.5, -D + 3), z0 = Math.min(a.z, c.z), z1 = Math.max(a.z, c.z), xs = S.nx > 0 ? [Math.min(e.x, a.x) - 4, Math.min(a.x, c.x)] : [Math.max(a.x, c.x), Math.max(e.x, a.x) + 4]; out.push({ x0: xs[0], x1: xs[1], z0, z1 }); } return out; }));

/** THE THEATER's front (ci/broadway builds behind it): the door on the pavement, in town-local metres, and the way out of it. */
export const THEATER = (() => { const p = on("eastS", 68, 0.4), S = SEGS.eastS; return { id: "schmaltz", name: "THE SCHMALTZ", x: p.x, z: p.z, nx: S.nx, nz: S.nz, seg: "eastS", u0: 52, u1: 84, door: 68 }; })();

/** THE SCREENS (the contract: index.js › ctx.timessq.screens()). parts = the flat pieces a picture runs across, left to right as you
 *  look at it: [segment, u0, u1]; y0 … y1 metres up; b = metres off the wall. */
const S = (id, size, y0, y1, parts, o = {}) => Object.assign({ id, size, y0, y1, parts, b: 0.7 }, o);
export const SCREENS = [
    // the giants: the two bent corners at the waist, the tower's stack, the two corners on Canal St
    S("waist-west", "giant", 8, 26, [["westS", W1 - 24, W1], ["westN", 0, 22]]),
    S("waist-east", "giant", 8, 26, [["eastS", E1 - 24, E1], ["eastN", 0, 24]]),
    S("tower-1", "giant", 9.5, 23.5, [["towerS", -3, T.w + 3]]),
    S("tower-2", "giant", 25, 36, [["towerS", -3, T.w + 3]]),
    S("corner-west", "giant", 9, 25, [["canalW", CW - 20, CW], ["westS", 0, 27]]),
    S("corner-east", "giant", 9, 25, [["canalE", CE - 20, CE], ["eastS", 0, 26]]),
    // the big ones
    S("w2-big", "big", 8, 28, [["westS", 32, 56]]), S("w3-big", "big", 8, 21, [["westS", 60, 88]]), S("w4-high", "big", 30, 44, [["westS", W1 - 24, W1 - 1]]),
    S("w5-big", "big", 8, 24, [["westN", 27, 51]]), S("w6-big", "big", 8, 30, [["westN", 57, 75]]),
    S("e2-big", "big", 8, 22, [["eastS", 30, 50]]), S("theater-big", "big", 12, 26, [["eastS", 55, 81]]), S("e4-high", "big", 30, 46, [["eastS", E1 - 25, E1 - 1]]),
    S("e5-big", "big", 8, 26, [["eastN", 29, 53]]), S("e6-big", "big", 8, 22, [["eastN", 58, 82]]), S("e7-big", "big", 8, 32, [["eastN", 86, 104]]),
    S("tower-3", "big", 37.5, 47.5, [["towerS", -3, T.w + 3]]), S("tower-w", "big", 9, 30, [["towerW", 14, 28.4]]), S("tower-e", "big", 9, 30, [["towerE", 0.6, 15]]),
    // the small ones: tall ones between the big ones, little ones over the shops
    S("w2-tall", "small", 31, 49, [["westS", 47, 56]]), S("w1-high", "small", 28, 38, [["westS", 4, 24]]), S("w3-high", "small", 23, 32, [["westS", 62, 80]]),
    S("w6-tall", "small", 8, 28, [["westN", 78, 87]]), S("w5-high", "small", 26, 35, [["westN", 29, 47]]),
    S("e1-high", "small", 28, 40, [["eastS", 3, 24]]), S("e2-tall", "small", 23.5, 32.5, [["eastS", 31, 49]]), S("e5-high", "small", 28, 40, [["eastN", 29, 51]]),
    S("e6-high", "small", 24, 34, [["eastN", 60, 80]]), S("e7-tall", "small", 34, 50, [["eastN", 88, 97]]),
    S("canal-west", "small", 9, 22, [["canalW", 3, 13]]), S("canal-east", "small", 9, 22, [["canalE", 3, 15]]),
    S("w4-top", "small", 47, 60, [["westS", W1 - 24, W1 - 2]]), S("w4-side", "small", 28.5, 44, [["westN", 2, 21]]), S("e4-top", "small", 49, 64, [["eastS", E1 - 25, E1 - 2]]), S("e4-side", "small", 28.5, 44, [["eastN", 2, 23]]),
    S("w2-high", "small", 31, 49, [["westS", 33, 45]]), S("w6-high", "small", 32, 46, [["westN", 57, 75]]), S("e1-top", "small", 30, 42, [["canalE", 20, 38]]), S("w1-top", "small", 28, 40, [["canalW", 14, 32]]),
    S("tower-w2", "small", 9, 26, [["towerW", 2, 12]]), S("tower-e2", "small", 9, 26, [["towerE", 18, 28]]),
];
/** Signs that stick out over the pavement (both faces): [segment, u, y0, y1, how far out]. They show the small ads' tall pictures. */
export const BLADES = [["westS", 29, 12, 26, 3.2], ["westS", 59, 10, 24, 3.0], ["westN", 25, 12, 28, 3.2], ["westN", 54.5, 10, 24, 3.0], ["eastS", 27.5, 11, 25, 3.2], ["eastS", 84, 12, 28, 3.4], ["eastN", 27, 11, 26, 3.2], ["eastN", 55, 10, 24, 3.0], ["eastN", 84, 12, 28, 3.2]];
/** Strips of chasing bulbs: [segment, u0, u1, y, height, metres off the wall]. */
export const BULBS = [["eastS", 52.5, 83.5, 5.0, 0.55, 3.62], ["eastS", 52.5, 83.5, 8.0, 0.55, 3.62], ["eastS", 54, 82, 26.2, 0.6, 0.8], ["eastS", 54, 82, 11.2, 0.6, 0.8],
    ["westS", 31, 57, 28.3, 0.6, 0.8], ["westN", 26, 52, 24.3, 0.6, 0.8], ["eastN", 28, 54, 26.3, 0.6, 0.8], ["westS", 0, 27, 25.3, 0.6, 0.8], ["eastS", 0, 26, 25.3, 0.6, 0.8]];
/** The news band: round both waists and the tower. */
export const TICK = [{ y: 5.7, h: 1.5, b: 1.0, parts: [["westS", 62, W1], ["westN", 0, 50]] }, { y: 5.7, h: 1.5, b: 1.0, parts: [["eastS", 86, E1], ["eastN", 0, 54]] },
    { y: 6.0, h: 2.2, b: 0.8, parts: [["towerW", 0, SEGS.towerW.L], ["towerS", 0, T.w], ["towerE", 0, SEGS.towerE.L]] }];

// ── the ground ──
/** The plaza's edges at z (kerb to kerb, south of the crossing), and the island's (north of it). */
export const plazaX = z => [aveX(z) + CURB * SEC, BX - CURB];
export const islandX = z => [BX + CURB, aveX(z) - CURB * SEC];
export const PLAZA = { z0: CANAL + CURB, z1: CROSS.z - (2 * CURB + CURB * (SEC - 1)) / K };       // (z1: where the two kerbs meet)
export const ISLAND = { z0: CROSS.z + (CURB + CURB * SEC) / K, z1: NORTH - CURB };
PLAZA.z1 = CROSS.z - (CURB + CURB * SEC) / K;
/** The red steps: they rise from the plaza toward Canal St, so whoever sits on them looks north: the screens, the tower, the ball. */
export const STEPS = { x: -109.5, z0: 213.5, w: 19, n: 11, run: 0.95, rise: 0.42 };
/** Is (x, z) inside the walls — the square itself, road and all? (town-local) */
export function inSquare(x, z, pad = 0) {
    if (z < SOUTH_Z - 8 - pad || z > NORTH + 8 + pad) return false;
    const w = z < elbowW.z ? aveX(z) - FRONT * SEC : elbowW.x, e = z < elbowE.z ? elbowE.x : aveX(z) + FRONT * SEC;
    return x > w - pad && x < e + pad;
}
/** Is (x, z) on the plaza or the island (paved, no cars), `m` metres in from the kerb? */
export function onPlaza(x, z, m = 0) {
    if (z >= PLAZA.z0 + m && z <= PLAZA.z1 - m) { const [a, b] = plazaX(z); return x > a + m && x < b - m; }
    if (z >= ISLAND.z0 + m && z <= ISLAND.z1 - m) { const [a, b] = islandX(z); return x > a + m && x < b - m; }
    return false;
}
export const ELBOW = { w: elbowW, e: elbowE, southZ: SOUTH_Z, northZ: NORTH_Z };
