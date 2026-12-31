// features/athome/boardplan.js — THE BOARD, ITS MEASUREMENTS (chapter 5; docs/next/home/board.md 1 and 5): what stands where on the big table. Meters from the table's middle; x to the right, z toward whoever looks (toward Lulu); y 0 is the wood. The board's built from this (board.js), and the plan of it is drawn from this too.
// From the house forward: its steps, a small road, a strip of green, OCEAN PARKWAY, the promenade with its trees and benches, a small road, a sidewalk with the ribbon on it that the bus stop slides along, a bit of park. Across it AVENUE J (right) and AVENUE K (left).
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
/** strips along x, from the back to the front: z from, z to */
export const ACROSS = { back: [-0.52, -0.42], steps: [0.062, 0.125], near: [0.125, 0.200], strip: [0.200, 0.285], parkway: [0.285, 0.485], prom: [0.485, 0.665], far: [0.665, 0.735], walk: [0.735, 0.875] };
/** and along z: x from, x to */
export const ALONG = { J: [0.56, 0.68], K: [-0.80, -0.70] };
/** the ribbon the bus stop slides on: its z; old: where it used to stand, at Avenue J; tip: where it is when Lulu's finger comes, step: how far three ticks take it */
export const RIBBON = { z: 0.855, x: [-0.68, 0.54] };
/** what can be moved, or answers. h: how high it is */
export const MOVES = { shop: { x: 0.125, z: 0.010, w: 0.10, d: 0.08, h: 0.10 }, lamp: { x: 0.060, z: 0.100, h: 0.10, by: -0.039 }, pot: { x: 0, z: 0.085, h: 0.012 } };
/** the row on the right that moves up when the shop's gone; the last one's the bakery, on the corner of Avenue J: [x, z, w, d, h, kind] */
export const ROW = [[0.240, 0.010, 0.10, 0.08, 0.11], [0.355, 0.010, 0.10, 0.08, 0.09], [0.470, 0.010, 0.10, 0.08, 0.10, "bakery"]];
export const HOUSES = [[-0.590, 0.010, 0.10, 0.08, 0.09], [-0.590, -0.260, 0.10, 0.08, 0.10], [-0.460, -0.300, 0.10, 0.08, 0.08], [0.180, -0.330, 0.10, 0.08, 0.10], [0.300, -0.320, 0.10, 0.08, 0.09], [0.440, -0.330, 0.10, 0.08, 0.11], [0.790, 0.010, 0.10, 0.08, 0.10], [0.920, 0.010, 0.10, 0.08, 0.09], [0.790, -0.300, 0.10, 0.08, 0.09], [-0.920, 0.010, 0.10, 0.08, 0.10], [-0.920, -0.290, 0.10, 0.08, 0.09], [-0.350, -0.620, 0.10, 0.08, 0.09], [-0.180, -0.630, 0.10, 0.08, 0.11], [0.020, -0.620, 0.10, 0.08, 0.09], [0.230, -0.630, 0.10, 0.08, 0.10], [0.420, -0.620, 0.10, 0.08, 0.09]];
export const TREES = [[-0.50, 0.245], [0.13, 0.245], [0.28, 0.245], [0.44, 0.245], [-0.63, 0.262], [0.80, 0.245], [0.95, 0.245], [-0.92, 0.245], [-0.62, 0.520], [-0.40, 0.520], [-0.18, 0.520], [0.04, 0.520], [0.26, 0.520], [0.46, 0.520], [0.78, 0.520], [-0.90, 0.520], [-0.51, 0.635], [-0.29, 0.635], [-0.07, 0.635], [0.15, 0.635], [0.37, 0.635], [0.83, 0.635], [-0.44, -0.10], [-0.52, -0.14], [-0.30, -0.36], [-0.05, -0.35], [0.06, -0.28], [-0.62, -0.60], [0.80, -0.62], [0.74, -0.76], [-0.24, -0.84], [0.10, -0.86], [0.32, -0.88], [-0.50, -0.82], [-0.45, 0.98], [0.30, 1.04]];
export const BENCHES = [[-0.29, 0.580], [0.15, 0.580], [0.37, 0.580]], LAMPS = [[-0.51, 0.215], [0.35, 0.215], [0.52, 0.215], [-0.18, 0.655], [0.26, 0.655], [-0.62, 0.655]], SIGNS = [["OCEAN PKWY", -0.66, 0.225], ["AVENUE J", 0.535, 0.225], ["AVENUE K", -0.675, -0.395]];
/** cars that stand · where cups stand (fullroom.js puts one on the promenade) */
export const CARS = [[-0.30, 0.335], [0.22, 0.335], [0.86, 0.335], [-0.05, 0.435], [0.40, 0.435], [-0.60, 0.435], [0.14, 0.690], [0.30, 0.690]], CUP = [0.52, 0.55];
/** where the table comes apart in chapter 6: across, between the steps and the small road (6.8) · along, beyond Avenue K (6.2) */
export const SEAMS = { z: 0.125, x: -0.83 };
/** what the room has: the lamp over the table (fullroom.js), Lulu, her finger, where the small couch hangs in the air in 5.7 (smallstreet.js) */
export const ROOM = { up: { lamp: [-0.32, 1.595, -0.35], her: [-0.49, 1.45], tip: [0.02, 0.98], couch: [0.10, 0.245, 0.92] }, wide: { lamp: [-0.42, 1.455, -0.30], her: [-1.14, 1.04], tip: [-0.56, 0.80], couch: [-0.52, 0.255, 0.68] } };
