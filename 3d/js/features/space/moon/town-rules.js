// features/space/moon/town-rules.js: 🏘️ what is true for everybody in the one town on the moon, without a picture and without a page: which things there are, where a thing with number n stands, what the whole town has besides, a thing as a short string.
// Pure: the relay reads the same file (server/moontown.mjs), so both ends refuse the same nonsense. What stands here never changes once players have been there: new kinds and new lots go at the END.
import { SPOT } from "./moon-data.js";

const D = Math.PI / 180, T = SPOT.town, S = Math.sin(T.az * D), C = Math.cos(T.az * D), ABC = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_", TAU = Math.PI * 2;
/** The town's own measure → the ground's: u along the main street (- toward the ship), v across it */
export const at = (u, v) => ({ x: T.x + u * S + v * C, z: T.z + u * C - v * S });
/** … and back */
export const uv = (x, z) => ({ u: (x - T.x) * S + (z - T.z) * C, v: (x - T.x) * C - (z - T.z) * S });
/** Is this the town's ground? (m more metres round it) */
export const inTown = (x, z, m = 0) => { const q = uv(x, z); return Math.abs(q.u) < T.len / 2 + m && Math.abs(q.v) < T.wide / 2 + m; };

// ── the lots ──
/** Metres: between two streets, from a street's middle to its lots, between two lots; round the square */
export const PLAN = { street: 7.6, side: 2.45, step: 2.15, half: 21.6, square: 5.3, streets: [0, 1, -1, 2, -2, 3, -3] };
/** Lots of the plan where nothing can stand (a stone, a rim, a hole), counted before they are left out. Worked out once from the ground's own heights by scripts/space/moon-town-lots.js and kept as numbers: two phones that round a sine differently must not count differently */
export const NOT = new Set([14, 32, 59, 63, 66, 67, 68, 81, 85, 88, 92, 93, 96, 100, 117, 121, 125, 127, 130, 134, 135, 138, 139, 141, 152, 153, 156, 157, 160, 161, 164, 165, 169, 173, 194, 198, 200, 202, 203, 204, 206, 207, 208, 210, 211, 229, 232, 236, 240, 244]);
/** Every lot there would be on a table: { x, z, yaw (its face to the street), st: which street 0…6, u, v } in the order they are given out */
export function plan() {
    const out = [], face = (u, v, tu, tv) => { const a = at(u, v), b = at(tu, tv); return Math.atan2(b.x - a.x, b.z - a.z); }, add = (u, v, tu, tv, st) => out.push({ ...at(u, v), yaw: face(u, v, tu, tv), st, u, v });
    // round the square first, its faces to the middle; the street comes in at both ends, the way to the other streets between
    for (const a of [62, 118, -62, -118, 38, 142, -38, -142]) add(-Math.cos(a * D) * PLAN.square, Math.sin(a * D) * PLAN.square, 0, 0, 0);
    PLAN.streets.forEach((k, st) => { const v = k * PLAN.street, row = []; for (let u = 1.5 * PLAN.step; u <= PLAN.half; u += PLAN.step) for (const e of [-1, 1]) for (const w of [1, -1]) { if (st === 0 && u < PLAN.square + 1.6) continue; if (Math.abs(k) === 1 && w === -k && u < PLAN.square - 0.4) continue; row.push([e * u, v + w * PLAN.side, e * u, v]); } for (const q of row) add(...q, st); });
    return out;
}
/** The lots as they are: number n stands on LOTS[n % LOTS.length] (more than there are lots: several share one, and everybody sees her own, a friend's or the newest there: town-list.js) */
export const LOTS = plan().filter((l, i) => !NOT.has(i));
void ABC; void TAU;
