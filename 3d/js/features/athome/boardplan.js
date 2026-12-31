// features/athome/boardplan.js — THE BOARD, ITS MEASUREMENTS (chapter 5; docs/next/home/board.md 1 and 5): what stands where on the big table. Meters from the table's middle; x to the right, z toward whoever looks (toward Lulu); y 0 is the wood. The board's built from this (board.js), and the plan of it is drawn from this too.
// From the house forward: a lawn, a sidewalk, a small road, a strip of green, OCEAN PARKWAY, the promenade with its trees and benches, a small road, a sidewalk with the ribbon on it that the bus stop slides along, a bit of park. Across it AVENUE J (right) and AVENUE K (left).
// THE HOUSE'S FRONT swings open over the board: hung on its left edge, 112 degrees, as wide as the house. Nothing in there may be higher than the curb (FAN, inFan; homeboard2.js looks). THE TWO SEAMS where the table comes apart in chapter 6: no house stands on either.
const D = Math.PI / 180;
/** the green's half width, the wood's · how high a curb is */
export const GREEN = 1.16, WOOD = 1.5, CURB = 0.004;
/** the house (smallhouse.js): how wide, tall, deep, and where its middle is: held upright, lying down (as in fullroom.js) */
export const HOUSE = { w: 0.33, h: 0.41, d: 0.124, up: [-0.18, -0.12], wide: [-0.14, -0.12] }, FAN = { r: 0.33, deg: 112 };
/** where the front hangs: its left edge, in the plane of the front */
export const hinge = wide => { const [x, z] = wide ? HOUSE.wide : HOUSE.up; return [x - HOUSE.w / 2, z + HOUSE.d / 2]; };
/** does the open front come over this place (r: how far round it something reaches)? */
export function inFan(x, z, r = 0, wide = null) { if (wide === null) return inFan(x, z, r, true) || inFan(x, z, r, false); const [hx, hz] = hinge(wide), a = x - hx, b = z - hz, l = Math.hypot(a, b); if (l > FAN.r + r) return false; const w = Math.atan2(b, a) / D, m = l > r ? Math.asin(Math.min(1, r / l)) / D : 180; return w > -m && w < FAN.deg + m; }
/** the plane of its front */
export const FACE = HOUSE.up[1] + HOUSE.d / 2;
/** strips along x, from the back to the front: z from, z to */
export const ACROSS = { back: [-0.52, -0.42], steps: [0.070, 0.125], near: [0.125, 0.200], strip: [0.200, 0.285], parkway: [0.285, 0.485], prom: [0.485, 0.665], far: [0.665, 0.735], walk: [0.735, 0.875] };
/** and along z: x from, x to */
export const ALONG = { J: [0.56, 0.68], K: [-0.80, -0.70] };
/** the ribbon the bus stop slides on: its z; old: where it used to stand, at Avenue J; tip: where it is when Lulu's finger comes, step: how far three ticks take it */
export const RIBBON = { z: 0.855, x: [-0.68, 0.54] };
/** THE DOORSTEP is glued to the house's front, not to the board: a bit of card with the lamp by the door and the pot on it. When the front swings open, they swing along (bigBoard().front(k)); that's why they may stand in the slice. How deep it is */
export const STEP = 0.034;
/** held upright, the house stands 0.04 farther left, and so does everything in the row beside it: the clock shop has to be in its shade */
export const beside = wide => wide ? 0 : HOUSE.up[0] - HOUSE.wide[0];
/** IMA'S POT, the gray steel one from chapter 1, which stands on the player's own stove, too (apartments/pieces.js › imaPot: the same colors, the same size), and the yellow dish towel over it: on the board, in her arms (outfolk.js) and on the step (doorstep.js). Nobody says so; the player has to see it. small: how much brighter it is on the board, so that it stands out against the house */
export const POT = { pot: "#7B8A93", grip: "#3A3F44", small: 1.5, cloth: "#e6cf8c", knot: "#d9bf78" };
/** what can be moved, or answers. h: how high it is; lamp, pot: x from the middle of the house; by: how far the lamp strolls in 5.11 (3 m at 1:76, away from the door) */
export const MOVES = { shop: { x: 0.088, z: -0.100, w: 0.10, d: 0.08, h: 0.10 }, lamp: { x: -0.036, z: -0.036, h: 0.10, by: -0.039 }, pot: { x: 0.010, z: -0.040, h: 0.012 } };
/** the row on the right that moves up when the shop's gone; the last one's the bakery, on the corner of Avenue J: [x, z, w, d, h, kind] · how far they move */
export const ROW = [[0.210, -0.100, 0.10, 0.08, 0.11], [0.325, -0.100, 0.10, 0.08, 0.09], [0.440, -0.100, 0.10, 0.08, 0.10, "bakery"]], CLOSES = 0.115;
export const HOUSES = [[-0.590, -0.100, 0.10, 0.08, 0.09], [-0.590, -0.330, 0.10, 0.08, 0.10], [-0.450, -0.340, 0.10, 0.08, 0.08], [0.180, -0.330, 0.10, 0.08, 0.10], [0.300, -0.320, 0.10, 0.08, 0.09], [0.440, -0.330, 0.10, 0.08, 0.11], [0.790, -0.100, 0.10, 0.08, 0.10], [0.920, -0.100, 0.10, 0.08, 0.09], [0.790, -0.300, 0.10, 0.08, 0.09], [-0.920, -0.100, 0.10, 0.08, 0.10], [-0.920, -0.290, 0.10, 0.08, 0.09], [-0.350, -0.620, 0.10, 0.08, 0.09], [-0.180, -0.630, 0.10, 0.08, 0.11], [0.020, -0.620, 0.10, 0.08, 0.09], [0.230, -0.630, 0.10, 0.08, 0.10], [0.420, -0.620, 0.10, 0.08, 0.09]];
export const TREES = [[-0.50, 0.245], [0.13, 0.245], [0.28, 0.245], [0.44, 0.245], [-0.63, 0.245], [0.80, 0.245], [0.95, 0.245], [-0.92, 0.245], [-0.62, 0.520], [-0.40, 0.520], [-0.18, 0.520], [0.04, 0.520], [0.26, 0.520], [0.46, 0.520], [0.78, 0.520], [-0.90, 0.520], [-0.51, 0.635], [-0.29, 0.635], [-0.07, 0.635], [0.15, 0.635], [0.37, 0.635], [0.83, 0.635], [-0.44, 0.02], [-0.60, 0.03], [-0.30, -0.36], [-0.05, -0.35], [0.27, 0.02], [0.45, 0.02], [0.86, 0.02], [0.06, -0.28], [-0.62, -0.60], [0.80, -0.62], [0.74, -0.76], [-0.24, -0.84], [0.10, -0.86], [0.32, -0.88], [-0.50, -0.82], [-0.45, 0.98], [0.30, 1.04]];
export const BENCHES = [[-0.29, 0.580], [0.15, 0.580], [0.37, 0.580]], LAMPS = [[-0.51, 0.215], [0.35, 0.215], [0.52, 0.215], [-0.655, -0.50], [-0.18, 0.655], [0.26, 0.655], [-0.62, 0.655]], SIGNS = [["OCEAN PKWY", -0.66, 0.225], ["AVENUE J", 0.505, -0.395], ["AVENUE K", -0.785, -0.395]];
/** cars that stand · where cups stand (fullroom.js puts one on the promenade) */
export const CARS = [[-0.30, 0.335], [0.22, 0.335], [0.86, 0.335], [-0.05, 0.435], [0.40, 0.435], [-0.60, 0.435], [0.14, 0.690], [0.30, 0.690]], CUP = [0.52, 0.55];
/** 5.9, when somebody else tries it: Winston's bus (parked on Avenue J behind the houses), one of the LAMPS (at Avenue K), one of the TREES (that one's blown on: it bends, and springs back): x, z, and which way they go, a finger's width; and nothing answers. Each on a side of its own: the three of them never stand next to each other (the-four.md) */
/** 5.10: how far the lamp goes before it falls (NUDGE.lamp: the one Connie nudges in vain, and a small child can reach it from the back) · how far the two houses beside the gap turn to each other (more, and their corners touch) */
export const TIPS = 35 * Math.PI / 180, LOOKS = 8 * Math.PI / 180;
export const NUDGE = { bus: [0.62, -0.62, 0, 0.020], lamp: [-0.655, -0.50, 0.020, 0], tree: [0.86, 0.02, -0.030, 0] };
/** WHERE THE TABLE COMES APART in chapter 6. z: a cut straight across, from rim to rim, between the sidewalk and the small road: the last leaf goes in there, in front of the green awning (6.8). x: a cut from the back to the front, to the left of Avenue K: Coney Island comes in there (6.2).
 *  NOTHING MAY STAND ON THEM, no house, no tree, no lamp, no bench: the two halves are pulled apart, and whatever stands across a cut would be torn in two or hang in the air. Roads, lawns, painted lines may cross. `free`: so far to either side (homebigboard.js looks) */
export const SEAMS = { z: 0.125, x: -0.83, free: 0.006 };
/** what the room has: the light over the table (fullroom.js: 0.1 under its lamp; 0 is the wood), Lulu, her finger, where the small couch hangs in the air in 5.7 (smallstreet.js) */
export const ROOM = { up: { lamp: [-0.38, 1.495, -0.35], her: [-0.49, 1.45], tip: [0.02, 0.98], couch: [0.10, 0.245, 0.92] }, wide: { lamp: [-0.42, 1.355, -0.30], her: [-1.14, 1.04], tip: [-0.56, 0.80], couch: [-0.52, 0.255, 0.68] } };
