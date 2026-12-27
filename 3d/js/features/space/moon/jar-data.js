// features/space/moon/jar-data.js: 🫙 a message in a jar, the pure part both sides read (the game and server/moonjars.mjs): what goes into one, where one may stand, how long a note is. The filter for the note is jar-rules.js.
import { SPOT } from "./moon-data.js";
import { ground } from "./shared-rules.js";

export { NOTE, THINGS, thingOf } from "./jar-names.js";
/** Metres round the ship a jar may stand in: far enough to be a walk, near enough to be found. */
export const RANGE = { min: 9, max: 58 };
/** The way to the town, from the ladder round the ship's right side: its lamps stand there. */
const LANE = [[0, 6.4], [9, 3], [11, -6], [20, -30]], T = SPOT.town;
const offLane = (x, z) => { for (let i = 1; i < LANE.length; i++) { const [a, b] = LANE[i - 1], [c, d] = LANE[i], u = c - a, v = d - b, k = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); if (Math.hypot(a + u * k - x, b + v * k - z) < 2.5) return false; } return true; };
/** Is it the town's ground (a rectangle, turned: moon-data.js › SPOT.town)? */
const inTown = (x, z, m) => { if (!T) return false; const s = Math.sin(T.az * Math.PI / 180), c = Math.cos(T.az * Math.PI / 180), a = x - T.x, b = z - T.z; return Math.abs(a * s + b * c) < T.len / 2 + m && Math.abs(a * c - b * s) < T.wide / 2 + m; };
/** May a jar stand here? (the ship, the ring of ships, the picnic, the chicken, the sign, the town: no) */
export function jarSpot(x, z) { const d = Math.hypot(x, z); return d >= RANGE.min && d <= RANGE.max && ground(x, z) && offLane(x, z) && !inTown(x, z, 1.5); }
/** Half metres on the wire. */
export const grid = v => Math.round(v * 2) / 2;
/** The nearest place to that one where a jar may stand (and `ok` agrees), or null: what somebody else's page or an older town put under one mustn't bury it. */
export function nearest(x, z, ok = () => true) {
    if (jarSpot(x, z) && ok(x, z)) return { x, z };
    for (let r = 1.5; r < 45; r += 1.5) for (let i = 0, n = Math.max(8, Math.round(r * 4)); i < n; i++) { const a = i / n * Math.PI * 2 + r, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r; if (jarSpot(u, v) && ok(u, v)) return { x: u, z: v }; }
    return null;
}
