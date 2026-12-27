// features/space/moon/shared-rules.js: 🏳️ what is true for everybody on the one moon, without a picture and without a page: a flag and footprints as short strings, where a flag may stand, where the others' ships stand, what goes on the
// wire while somebody walks. Pure: the relay reads the same file (server/moon.mjs), so both ends refuse the same nonsense. Whatever comes from outside goes through flagIn(), printsIn() or wireIn(); what they give back is safe to draw.
import { GROUND, PRINTS, RING, SPOT } from "./moon-data.js";

const ABC = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_", AT = new Map([...ABC].map((c, i) => [c, i])), TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), two = v => ABC[v >> 6] + ABC[v & 63], turn = y => Math.round((((y % TAU) + TAU) % TAU) / TAU * 64) & 63;
const HALF = 102.4, STEP = 0.05, put = v => clamp(Math.round((v + HALF) / STEP), 0, 4095), get = n => Math.round((n * STEP - HALF) * 100) / 100;

/** How many tablecloths there are and how many hems (shared-flags.js draws them). */
export const CLOTHS = 8, EDGES = 4;
/** Longest strings: a flag, the prints one row keeps, the prints a note in the room has space for. */
export const MAX = { flag: 7, prints: 300, note: 180 };

// ── a flag: "<cloth><hem><yaw><x x><z z>", seven signs, five centimetres ──
export function flagOut(f) {
    if (!f || !Number.isInteger(f.cloth) || f.cloth < 0 || f.cloth >= CLOTHS || !Number.isInteger(f.edge) || f.edge < 0 || f.edge >= EDGES || !Number.isFinite(f.x) || !Number.isFinite(f.z)) return "";
    return f.cloth + "" + f.edge + ABC[turn(+f.yaw || 0)] + two(put(f.x)) + two(put(f.z));
}
/** → { cloth, edge, x, z, yaw } or null */
export function flagIn(s) {
    if (typeof s !== "string" || !/^[0-7][0-3][0-9A-Za-z_-]{5}$/.test(s)) return null;
    const n = i => AT.get(s[i]), x = get(n(3) * 64 + n(4)), z = get(n(5) * 64 + n(6));
    return Math.hypot(x, z) <= GROUND.edge ? { cloth: +s[0], edge: +s[1], x, z, yaw: n(2) / 64 * TAU } : null;
}

// ── footprints: [x, z, yaw] … ; the first is six signs ("_", place, turn), every next one three as long as it is a step away, else "_" again ──
const REACH = 31;
export function printsOut(list, max = MAX.prints) {
    let s = "", px = 0, pz = 0, first = true;
    for (const p of list || []) {
        if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
        const x = put(p[0]), z = put(p[1]), y = ABC[turn(+p[2] || 0)], dx = x - px, dz = z - pz, q = !first && Math.abs(dx) <= REACH && Math.abs(dz) <= REACH ? ABC[dx + REACH] + ABC[dz + REACH] + y : "_" + two(x) + two(z) + y;
        if (s.length + q.length > max) break; s += q; px = x; pz = z; first = false;
    }
    return s;
}
/** → [[x, z, yaw], …], or null when it isn't one of ours */
export function printsIn(s, most = PRINTS.friend + 40) {
    if (typeof s !== "string" || s.length > MAX.prints || !/^[0-9A-Za-z_-]*$/.test(s)) return null;
    const out = []; let i = 0, x = 0, z = 0;
    while (i < s.length) {
        if (s[i] === "_") { if (i + 6 > s.length) return null; const n = k => AT.get(s[i + k]); x = n(1) * 64 + n(2); z = n(3) * 64 + n(4); out.push([get(x), get(z), n(5) / 64 * TAU]); i += 6; }
        else { if (!out.length || i + 3 > s.length) return null; const a = AT.get(s[i]), b = AT.get(s[i + 1]); if (a > 62 || b > 62) return null; x += a - REACH; z += b - REACH; out.push([get(x), get(z), AT.get(s[i + 2]) / 64 * TAU]); i += 3; }
        const p = out[out.length - 1]; if (x < 0 || z < 0 || x > 4095 || z > 4095 || Math.hypot(p[0], p[1]) > GROUND.edge + 5) return null;
    }
    return out.slice(-most);
}
/** Of all her prints those round her flag (the nearest that fit), in the order she made them. */
export function printsRound(list, at, max = MAX.prints) {
    const L = (list || []).filter(p => p && Number.isFinite(p[0]) && Number.isFinite(p[1])); if (!at) return printsOut(L.slice(-Math.floor(max / 3)), max);
    const near = L.map((p, i) => [Math.hypot(p[0] - at.x, p[1] - at.z), i]).sort((a, b) => a[0] - b[0]).slice(0, Math.floor(max / 3));
    for (let n = near.length; n > 0; n = Math.floor(n * 0.9)) { const s = printsOut(near.slice(0, n).map(q => q[1]).sort((a, b) => a - b).map(i => L[i]), 1e4); if (s.length <= max) return s; }
    return "";
}

// ── places ──
/** Landing place i of the others' ships (the same on every screen). They leave the side open where the picnic, the flags and the chicken are. */
export function berth(i) { const a = (53 + (((i % RING.n) + RING.n) % RING.n) * 256 / (RING.n - 1)) * Math.PI / 180; return { x: Math.sin(a) * RING.r, z: Math.cos(a) * RING.r, yaw: a + Math.PI }; }
const BERTHS = Array.from({ length: RING.n }, (_, i) => berth(i));
/** The first ever's sign: beside the way from the ladder to everything else, its face to the ladder and the sun. */
export const SIGN = { x: -6.5, z: 10.5, yaw: 2.0 };
/** Metres kept free between two flags. */
export const GAP = 1.5;
const KEEP = [[SPOT.pod, SPOT.pod.r + 2.8], [SPOT.out, 3], [SPOT.picnic, 3], [SPOT.chicken, 2.5], [SPOT.view, 2], [SIGN, 2]];
/** May a flag stand here at all, whoever else's stands there? */
export function ground(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x, z) > GROUND.turn) return false;
    for (const [s, r] of KEEP) if (Math.hypot(x - s.x, z - s.z) < r) return false;
    for (const b of BERTHS) if (Math.hypot(x - b.x, z - b.z) < SPOT.pod.r + 1.2) return false;
    return true;
}

// ── on the wire while she is up there. Nothing new: w and f of the update that goes out anyway (multiplayer/net.js checks and passes both, also in old copies) ──
//   w = ["moon", x, z, yaw]   f = [what she does, 0, height over the ground in 8 cm (up to 9.6 m: a full jump is 7.5), landing place 0..15 | her tablecloth lies there × 16 | her own ship's paint × 32 (0 the company's, else 1 + site/livery.js' number without the name)]
/** What somebody up there is doing; the number is the wire's. */
export const ACT = { walk: 0, sit: 1, eat: 2, plant: 3, shake: 4, phone: 5, catch: 6, reach: 7, carry: 8, look: 9, ladder: 10, chair: 11, tea: 12, down: 15, up: 16 };
export const ACTS = Object.fromEntries(Object.entries(ACT).map(([k, v]) => [v, k]));
export const AIR = 0.08;
/** The most a paint can say (seven bits are free in a number the relay lets through up to 4095) */
export const PAINTS = 60;
export function wireOut(o) {
    const n = (v, a, b) => clamp(Math.round(v) || 0, a, b), r = v => Math.round((+v || 0) * 100) / 100;
    return { w: ["moon", r(o.x), r(o.z), r(Math.atan2(Math.sin(o.yaw || 0), Math.cos(o.yaw || 0)))], f: [ACT[o.act] || 0, 0, n((o.air || 0) / AIR, 0, 120), n(o.slot, 0, 15) | (o.cloth ? 16 : 0) | n(o.paint, 0, PAINTS) << 5] };
}
/** f of an update (four checked integers, or nothing) → { act, air, slot, cloth, paint } */
export function wireIn(f) {
    const a = Array.isArray(f) && f.length === 4 && f.every(Number.isInteger) ? f : [0, 0, 0, 15], b = a[3] < 0 || a[3] >> 5 > PAINTS ? 15 : a[3];
    return { act: ACTS[a[0]] || "walk", air: clamp(a[2], 0, 120) * AIR, slot: b & 15, cloth: !!(b & 16), paint: b >> 5 };
}
/** The foot of the ladder of ship i: everybody climbs down at their OWN ship, which on her own screen is the one in the middle and on all the others the one on the ring. There she comes out here, and walks over to where she says she is (shared-net.js › Walker). */
export function foot(i) { const b = BERTHS[i % RING.n], k = 1 - 5.4 / RING.r; return { x: b.x * k, z: b.z * k, yaw: b.yaw }; }
/** A landing place nobody has: hers if she has one already (of two on the same the lower name keeps it), else the next free one. taken = the others' [slot, uid]; 15 = none left, no ship is drawn */
export function mySlot(uid, taken, now = -1) {
    let h = 7; for (const c of String(uid)) h = (h * 31 + c.charCodeAt(0)) >>> 0; const busy = new Set(taken.map(t => t[0]));
    if (now >= 0 && now < RING.n && !taken.some(t => t[0] === now && String(t[1]) < String(uid))) return now;
    for (let k = 0; k < RING.n; k++) if (!busy.has((h + k) % RING.n)) return (h + k) % RING.n; return 15;
}
