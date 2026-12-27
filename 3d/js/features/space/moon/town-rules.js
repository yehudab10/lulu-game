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
export const P = LOTS.length;

// ── the things she can bring. Their number is the relay's and the save's: new ones at the END, none is ever taken out ──
/** id, who hands it to her for nothing (only the first two), sit = places to sit { x, y, z, yaw } in the thing's own metres (its face is +z), r = how much room it takes, how she carries it */
export const KINDS = [
    { id: "broom", free: 1, r: 0.16 }, { id: "bucket", free: 1, r: 0.22 },
    { id: "chair", r: 0.30, sit: [[0, 0.46, 0.02, 0]] }, { id: "lamp", r: 0.20 }, { id: "samovar", r: 0.30 }, { id: "sofa", r: 0.62, over: 1, sit: [[-0.44, 0.47, 0.06, 0], [0.44, 0.47, 0.06, 0]] },
    { id: "hatstand", r: 0.22 }, { id: "stroller", r: 0.36 }, { id: "mailbox", r: 0.24 }, { id: "sign", r: 0.12 }, { id: "plant", r: 0.24 }, { id: "table", r: 0.46, over: 1 }, { id: "radiator", r: 0.40 },
    { id: "rocker", r: 0.36, over: 1, sit: [[0, 0.46, 0.0, 0]] }, { id: "bath", r: 0.62, over: 1, sit: [[0, 0.30, -0.18, 0]] }, { id: "disco", r: 0.24 }, { id: "open", r: 0.26 }, { id: "gumball", r: 0.24 }, { id: "record", r: 0.32 },
    { id: "phone", r: 0.32, over: 1 }, { id: "hydrant", r: 0.24 }, { id: "flamingo", r: 0.14 }, { id: "clock", r: 0.32, over: 1 }, { id: "fan", r: 0.24 }, { id: "iron", r: 0.36 },
];
export const kindOf = id => KINDS.findIndex(k => k.id === id);

// ── a thing: "<which><way><n n n>", five signs ──
const val = c => ABC.indexOf(c);
export const TURNS = 64, MOSTN = 64 ** 3 - 1;
/** { k, yaw, n } → five signs, or "" */
export function thingOut(t) { if (!t || !Number.isInteger(t.k) || t.k < 0 || t.k >= KINDS.length || !Number.isInteger(t.n) || t.n < 0 || t.n > MOSTN || !Number.isFinite(t.yaw)) return ""; const y = Math.round((((t.yaw % TAU) + TAU) % TAU) / TAU * TURNS) % TURNS; return ABC[t.k] + ABC[y] + ABC[t.n >> 12] + ABC[(t.n >> 6) & 63] + ABC[t.n & 63]; }
/** → { k, yaw, n } or null */
export function thingIn(s) { if (typeof s !== "string" || !/^[0-9A-Za-z_-]{5}$/.test(s)) return null; const k = val(s[0]); return k < KINDS.length ? { k, yaw: val(s[1]) / TURNS * TAU, n: (val(s[2]) << 12) | (val(s[3]) << 6) | val(s[4]) } : null; }
/** One trip's own name, made on her phone, so that a thing sent twice is one thing */
export const TRIP = /^[0-9a-z]{6,12}$/;

// ── what the whole town has besides: by how many things have been carried up, never back ──
/** at: from so many on */
export const GROWS = [["first", 0], ["board", 0], ["lights", 3], ["way", 6], ["bench", 10], ["posts", 18], ["gazebo", 30], ["second", 44], ["arch", 70], ["third", 100], ["flags", 150], ["fourth", 198]];
export const grown = c => new Set(GROWS.filter(([, a]) => c >= a).map(g => g[0]));
/** The next one, and how many are missing → [id, n] | null */
export const next = c => { const g = GROWS.find(([, a]) => c < a); return g ? [g[0], g[1] - c] : null; };

// ── which thing is seen on a lot that several share: hers, then a friend's, then the newest ──
/** all = [{ n, k, yaw, own?, fr?, t? }] → Map lot → thing */
export function street(all) { const m = new Map(), rank = q => (q.own ? 2 : q.fr ? 1 : 0); for (const q of all) { const l = q.n % P, w = m.get(l); if (!w || rank(q) > rank(w) || (rank(q) === rank(w) && q.n > w.n)) m.set(l, q); } return m; }
/** The next number nobody has (without the relay: she counts for herself) */
export function free(all) { const has = new Set(all.map(q => q.n % P)); for (let n = 0; n < P; n++) if (!has.has(n)) return n; return all.reduce((a, q) => Math.max(a, q.n), -1) + 1; }

// ── where the town's own things stand: [since, what, u, v, looks toward u, v] ──
export const OWN = [["first", "first", -3.1, 3.4, 0, 0], ["board", "board", -7.0, 0.95, -30, 0.95], ["board", "arrow", 0, 0, 0, 0], ["bench", "bench", -0.9, -4.0, 0.2, 0], ["bench", "bench", 2.6, 3.0, 0, 0], ["posts", "post", -10.75, -1.55, 0, 0], ["posts", "post", 10.75, 0.55, 0, 0], ["posts", "post", 19.4, -1.55, 0, 0], ["posts", "plate", -7.4, -1.35, -30, -1.35], ["gazebo", "gazebo", 0, 0, 0, 10],
    ["second", "post", -4.3, 6.1, 0, 7.6], ["second", "post", 8.6, 6.1, 8.6, 7.6], ["second", "bench", 0, 9.8, 0, 7.6], ["arch", "arch", -22.4, 0, -40, 0], ["third", "post", -4.3, -6.1, 0, -7.6], ["third", "post", 8.6, -6.1, 8.6, -7.6], ["third", "bench", 0, -9.8, 0, -7.6], ["fourth", "statue", 22.0, 0.2, 0, 0]];
/** Where one sits on those: { x, y, z, yaw } in the thing's own metres, as KINDS › sit */
export const SITS = { bench: [[-0.42, 0.47, 0.02, 0], [0.42, 0.47, 0.02, 0]], gazebo: [135, 180, 315, 0].map(a => [Math.sin(a * D) * 1.38, 0.49, Math.cos(a * D) * 1.38, a * D + Math.PI]) };
/** Poles with a string of lights from one to the next (null = a new string); `flags`: little flags instead */
export const STRINGS = { lights: [[-5.3, 1.9], [-4.9, -1.7], [-0.4, -5.5], [5.3, -1.9], [5.3, 1.9], [0, 5.7], [-5.3, 1.9]], posts: [[5.3, -1.9], [9.3, 3.7], [14, -3.7], [18.3, 3.7], null, [-5.3, 1.9], [-9.7, -3.7], [-14, 3.7], [-19.3, -2.9]], second: [[0, 5.7], [-3.9, 11.2], [-10.5, 4.0], null, [0, 5.7], [5.0, 11.2], [11.2, 3.2]], flags: [[-0.4, -5.5], [-3.9, -11.2], [-10.5, -4.0], null, [-0.4, -5.5], [5.4, -11.2], [11.8, -4.0]] };
/** The little lamps from the ladder to the street's end, and the arrow beside the ladder (the ground's metres) */
export const WAY = [[7.4, 1.2], [9.6, -6.0], [12.6, -13.0], [15.4, -19.6], [18.0, -25.8]], ARROW = { x: 5.2, z: 6.6, yaw: 0.35 };
