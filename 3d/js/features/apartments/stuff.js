// features/apartments/stuff.js — WHAT STANDS IN HER APARTMENT, AND WHERE. Numbers only, no three.js: the regular game (stand.js) and Story Mode's still picture (athome/flatroom.js) both ask here,
// so a couch stands on the same spot in both. All of it in the rooms' own meters (realestate/rooms.js: the window's wall at z = -2.8, the hall's at +2.8; ry: 0 = its face to the hall).
//     STUFF              the eleven pieces from the sidewalk and her drawing: hers once and for good, in no shop, in no list of things one can sell
//     planOf(id, o)      the walls, what's built in, and where nothing may stay standing (a doorway, the front door)
//     arrange(plan, items, at)      items: [{ key, how, hx, hz, … }] (how: "floor" | "flat" | "wall" | "hang"), at: what's saved, { key: [cm, cm, degrees] } → { key: { x, z, ry, y } }
import { parse } from "./data.js";

/** hx, hz: half its width, half its depth · m: how heavy (a chair is 1) · mu: how hard it rubs on the floor · kind: what one does with it · at: where it goes by itself in an apartment with three rooms, [room, x, z, degrees] (room: 0 kitchen, 1 living room, 2 bedroom; x from the room's middle) */
export const STUFF = {
    velvet:   { how: "floor", kind: "couch", hx: 1.66, hz: 0.48, h: 0.86, m: 3.4, mu: 0.42, at: [1, -0.65, 0.8, 180] },
    barber:   { how: "floor", kind: "spin", hx: 0.80, hz: 0.46, h: 1.32, m: 3.6, mu: 0.36, at: [1, 1.7, -0.9, 165] },
    tub:      { how: "floor", kind: "tub", hx: 0.88, hz: 0.42, h: 0.66, m: 3.2, mu: 0.46, at: [0, 1.35, 0.35, 135] },
    boat:     { how: "floor", kind: "boat", hx: 1.32, hz: 0.55, h: 0.62, m: 2.0, mu: 0.30, at: [2, 1.35, -0.15, 8] },
    brass:    { how: "floor", kind: "bed", hx: 0.76, hz: 1.04, h: 1.25, m: 2.6, mu: 0.34, at: [2, -1.6, 1.6, 180] },
    popcorn:  { how: "floor", kind: "pop", hx: 0.42, hz: 0.30, h: 1.78, m: 1.3, mu: 0.10, at: [0, 2.2, 2.25, 180] },
    fish:     { how: "floor", kind: "fish", hx: 0.60, hz: 0.24, h: 1.24, m: 2.4, mu: 0.44, at: [2, 1.0, 2.5, 180] },
    carpet:   { how: "flat", kind: "rug", hx: 1.45, hz: 1.0, h: 0.02, m: 1, mu: 0.6, at: [1, -1.0, -0.75, 180] },
    clock:    { how: "wall", kind: "clock", hx: 0.40, hy: 0.40, y: 1.75, at: [1, -1.05, 2.8, 180] },
    disco:    { how: "hang", kind: "disco", hx: 0.30, hz: 0.30, y: 1.86, at: [1, -2.2, 1.1, 0] },
    goodlamp: { how: "floor", kind: "lamp", hx: 0.27, hz: 0.27, h: 1.72, m: 0.7, mu: 0.36, at: [1, -2.35, 0.45, 180] },
    myroom:   { how: "wall", kind: "art", hx: 0.36, hy: 0.27, y: 1.55, at: [1, 0.2, 2.8, 180] },
};
/** A piece of her own that only the regular game stands in her apartment (realestate/house.js), once it's hers (fivemin/door.js › gift): in no list of what she brought home, in no shop, worth nothing. */
export const MORE = { pull: { how: "floor", kind: "lamp", hx: 0.25, hz: 0.25, h: 1.06, m: 0.7, mu: 0.4, at: [1, 2.35, -2.3, 0] } };
/** What the cord goes through, one pull after the other: the hour outside this one window (view.js), then the real one again (null). */
export const PULLS = [21, 8, 19, null];
export const ORDER = Object.keys(STUFF), isStuff = k => Object.hasOwn(STUFF, k);
/** What came with the keys: they're only there as long as she hasn't moved in (moved: false). boxes: from Ima's, by the wall between the kitchen and the window, whole in the first picture and in nobody's way (anywhere farther right one doesn't get past them to the window or to bed: test oldflat); the second pile's in the bedroom. */
export const BARE = {
    boxes: { how: "floor", kind: "boxes", hx: 0.44, hz: 0.38, h: 1.2, m: 1.0, mu: 0.4, at: [1, -1.6, -0.7, 160] }, boxes2: { how: "floor", kind: "boxes", hx: 0.44, hz: 0.38, h: 0.95, m: 0.8, mu: 0.4, at: [2, 1.2, 0.9, 0], once: true },
    bean: { how: "floor", kind: "couch", hx: 0.40, hz: 0.40, h: 0.54, m: 0.5, mu: 0.7, at: [1, 0.6, -0.8, 23], once: true }, floor: { how: "floor", kind: "lamp", hx: 0.24, hz: 0.24, h: 1.71, m: 0.6, mu: 0.4, at: [1, 2.72, -2.35, 0], once: true }, mat: { how: "flat", kind: "rug", hx: 1.3, hz: 0.9, h: 0.02, m: 0.6, mu: 0.6, at: [1, 0.2, 0.3, 0], once: true },
};
/** decor's own pieces (one of a kind in a home): how heavy they are; how big they are is measured when they've been made (stand.js › measure) */
export const CHOSEN = { bed: { kind: "bed", m: 2.4, mu: 0.4 }, couch: { kind: "couch", m: 2.6, mu: 0.42 }, shelf: { kind: "shelf", m: 1.6, mu: 0.45 }, rug: { kind: "rug", m: 0.6, mu: 0.6 }, lamp: { kind: "lamp", m: 0.7, mu: 0.4 }, art: { kind: "art", m: 1, mu: 1 } };

const W = 6.2, D = 5.6, RAD = Math.PI / 180, GAP = [-0.1, 1.3];
/** o: { play: something to play stands in its corner (realestate/playcorner.js), gold: so does that toilet (chopper/gold.js) } */
export function planOf(id, o = {}) {
    const a = parse(id) || { front: true }, n = a.front ? 3 : 2, cx = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * W), li = n - 2, lx = cx[li], bx = cx[n - 1], X0 = cx[0] - W / 2, X1 = cx[n - 1] + W / 2, z = D / 2, walls = [], fixed = [], zones = [], doorX = lx + 1.3, win = n === 3 ? { x: lx - 0.15, w: 4.3 } : { x: lx + 1.45, w: 2.7 };
    const box = (l, k, x0, x1, z0, z1, more) => l.push(Object.assign({ k, x0, x1, z0, z1 }, more));
    box(walls, "wall", X0 - 1, X1 + 1, -z - 1, -z); box(walls, "wall", X0 - 1, X1 + 1, z, z + 1); box(walls, "wall", X0 - 1, X0 + 0.07, -z, z); box(walls, "wall", X1 - 0.07, X1 + 1, -z, z);
    for (let i = 1; i < n; i++) { const x = cx[i] - W / 2; box(walls, "wall", x - 0.06, x + 0.06, -z, GAP[0]); box(walls, "wall", x - 0.06, x + 0.06, GAP[1], z); box(zones, "gap", x - 0.42, x + 0.42, GAP[0], GAP[1], { x }); }
    // the kitchen stands along the house's side wall, so that one sees its front from the hall and from the window
    const K = KITCHEN(X0, n); for (const q of K) box(fixed, q.name, q.x - q.d / 2, q.x + q.d / 2, q.z - q.w / 2, q.z + q.w / 2, { tin: true });
    box(fixed, "heat", win.x + win.w / 2 - 1.37, win.x + win.w / 2 - 0.11, -z, -z + 0.21, { tin: true }); box(fixed, "closet", bx + 2.47, X1, 1.5, 2.6); if (o.play) box(fixed, "play", lx + 2.05, lx + 3.05, -1.94, -0.36); if (o.gold) box(fixed, "gold", lx - 2.98, lx - 1.22, 1.38, 2.8);
    box(zones, "door", doorX - 0.62, doorX + 0.62, z - 0.95, z); box(zones, "closet", bx + 1.85, bx + 2.47, 1.6, 2.5);
    return { id, n, cx, li, lx, bx, X0, X1, z, doorX, walls, fixed, zones, kitchen: K, gap: GAP };
}
/** Stove, counter, fridge: middles, w along the wall, d out into the room. */
export const KITCHEN = X0 => [{ name: "Fridge", x: X0 + 0.45, z: -2.32, w: 0.82, d: 0.74 }, { name: "Counter", x: X0 + 0.42, z: -0.52, w: 2.66, d: 0.68 }, { name: "Stove", x: X0 + 0.44, z: 1.24, w: 0.82, d: 0.72 }];

/** The four corners of a thing that stands at x, z, turned ry (radians, as three.js turns it). */
export const corners = (x, z, ry, hx, hz) => { const c = Math.cos(ry), s = Math.sin(ry); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [x + a * hx * c + b * hz * s, z - a * hx * s + b * hz * c]); };
/** How deep two of them stand in each other (0: not at all). */
export function overlap(A, B) {
    // (four corners each, asked tens of thousands of times when a home is furnished: nothing is made here, and whatever isn't even near each other is out at once)
    for (let k = 0; k < 2; k++) if (Math.max(A[0][k], A[1][k], A[2][k], A[3][k]) <= Math.min(B[0][k], B[1][k], B[2][k], B[3][k]) || Math.max(B[0][k], B[1][k], B[2][k], B[3][k]) <= Math.min(A[0][k], A[1][k], A[2][k], A[3][k])) return 0;
    let d = 1e9; for (let n = 0; n < 4; n++) {
        const P = n < 2 ? A : B, i = n & 1; let ux = P[i][0] - P[i + 1][0], uz = P[i][1] - P[i + 1][1]; const l = Math.sqrt(ux * ux + uz * uz) || 1; ux /= l; uz /= l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
        for (let q = 0; q < 4; q++) { const t = A[q][0] * ux + A[q][1] * uz, v = B[q][0] * ux + B[q][1] * uz; if (t < a0) a0 = t; if (t > a1) a1 = t; if (v < b0) b0 = v; if (v > b1) b1 = v; }
        const e = (a1 < b1 ? a1 : b1) - (a0 > b0 ? a0 : b0); if (e < d) d = e; if (d <= 0) return 0;
    } return d;
}
const around = c => [Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), Math.min(c[0][1], c[1][1], c[2][1], c[3][1]), Math.max(c[0][1], c[1][1], c[2][1], c[3][1])];
const flatBox = b => [[b.x1, b.z1], [b.x1, b.z0], [b.x0, b.z0], [b.x0, b.z1]];
/** What hangs on the hall's wall hangs beside the front door, never in it. (door: its middle) */
export const offDoor = (x, door, hx, lo, hi) => { const w = 0.68 + hx; if (Math.abs(x - door) >= w) return x; const a = door - w, b = door + w; return b > hi || (a >= lo && x < door) ? a : b; };
/** For what stands on the wall: the wall nearest to x, z that looks the way ry says → its spot on it. */
function onWall(P, x, z, ry, hx) {
    const q = ((Math.round(ry / 90) % 4) + 4) % 4, keep = (v, a, b) => (a > b ? (a + b) / 2 : Math.min(b, Math.max(a, v))); if (q === 0 || q === 2) { const i = P.cx.reduce((b, c, j) => (Math.abs(c - x) < Math.abs(P.cx[b] - x) ? j : b), 0); const lo = P.cx[i] - W / 2 + 0.1 + hx, hi = P.cx[i] + W / 2 - 0.1 - hx; return { x: q ? offDoor(keep(x, lo, hi), P.doorX, hx, lo, hi) : keep(x, lo, hi), z: q ? P.z : -P.z, ry: q * 90 }; }
    const L = []; for (let i = 0; i < P.n; i++) L.push(q === 1 ? P.cx[i] - W / 2 + (i ? 0.06 : 0.07) : P.cx[i] + W / 2 - (i < P.n - 1 ? 0.06 : 0.07)); const w = L.reduce((b, c) => (Math.abs(c - x) < Math.abs(b - x) ? c : b)); return { x: w, z: keep(z, -P.z + hx + 0.05, P.z - hx - 0.05), ry: q * 90 };
}
/** Where everything stands. What's saved stays where it is, unless something's there now that wasn't (another bed is wider than the one before); what isn't saved goes to the spot it has in the table, or the nearest one that's free. The same things in, the same places out. */
export function arrange(P, items, at = {}) {
    const out = {}, taken = [...P.walls, ...P.fixed].map(flatBox), zones = P.zones.map(flatBox), room = r => (r >= 1 && P.n === 2 ? P.cx[r - 1] : r === 0 && P.n === 2 ? P.cx[0] + 1.2 : P.cx[r]), num = v => Array.isArray(v) && v.length >= 3 && v.every(Number.isFinite);
    const list = items.slice().sort((a, b) => !!MORE[a.key] - !!MORE[b.key] || !!num(at[b.key]) - !!num(at[a.key]) || (a.key < b.key ? -1 : 1));
    for (const T of list) {
        const s = num(at[T.key]) ? at[T.key] : null, d = T.at, x0 = s ? s[0] / 100 : d ? room(d[0]) + d[1] : T.x, z0 = s ? s[1] / 100 : d ? d[2] : T.z, r0 = s ? s[2] : d ? d[3] : T.ry || 0;
        if (T.how === "wall") { out[T.key] = Object.assign(onWall(P, x0, z0, r0, T.hx), { y: s && s[3] ? s[3] / 100 : T.y, tilt: (s && s[4]) || 0 }); continue; }
        if (T.how === "hang") { const i = P.cx.reduce((b, c, j) => (Math.abs(c - x0) < Math.abs(P.cx[b] - x0) ? j : b), 0), m = W / 2 - 0.1 - T.hx; out[T.key] = { x: Math.min(P.cx[i] + m, Math.max(P.cx[i] - m, x0)), z: Math.min(P.z - T.hz - 0.1, Math.max(-P.z + T.hz + 0.1, z0)), ry: 0, y: T.y }; continue; }
        const bad = (x, z, r, slack) => { const c = corners(x, z, r * RAD, T.hx, T.hz); let b = 0; for (const t of taken) { const o = overlap(c, t); if (o > slack) b += o; } if (T.how === "floor" && !s) for (const t of zones) { const o = overlap(c, t); if (o > slack) b += o; } return b; };
        if (T.how === "flat") { let x = x0, z = z0; const c = corners(0, 0, r0 * RAD, T.hx, T.hz), ex = Math.max(...c.map(q => q[0])), ez = Math.max(...c.map(q => q[1])), i = P.cx.reduce((b, k, j) => (Math.abs(k - x) < Math.abs(P.cx[b] - x) ? j : b), 0); if (!s) x = Math.min(P.cx[i] + W / 2 - 0.1 - ex, Math.max(P.cx[i] - W / 2 + 0.1 + ex, x)); z = Math.min(P.z - 0.05 - ez, Math.max(-P.z + 0.05 + ez, z)); out[T.key] = { x, z, ry: r0, y: 0 }; continue; }
        let best = [x0, z0, r0]; if (bad(x0, z0, r0, s ? 0.05 : 0.01)) {
            // (asked ten thousand times: the four ways it can be turned are made once, and most of what's there is out by a glance)
            const all = (T.how === "floor" && !s ? taken.concat(zones) : taken).map(c => [c, ...around(c)]), ways = [0, 90, 180, 270].map(t => { const c = corners(0, 0, ((r0 + t) % 360) * RAD, T.hx, T.hz); return [c, ...around(c)]; }), full = (x, z, [c, x0, x1, z0, z1]) => { let q = null; for (const b of all) if (x + x0 < b[2] && x + x1 > b[1] && z + z0 < b[4] && z + z1 > b[3] && overlap(q || (q = c.map(v => [v[0] + x, v[1] + z])), b[0]) > 0.01) return true; return false; };
            // (near it first, then farther out: what's found within a circle is the nearest there is)
            let bd = 1e9; for (const m of [0.6, 1.3, 3, 99]) if (bd > m) for (let x = P.X0 + 0.3; x < P.X1; x += 0.1) if (Math.abs(x - x0) < Math.min(m, bd)) for (let z = -P.z + 0.3; z < P.z; z += 0.1) if (Math.abs(z - z0) < Math.min(m, bd)) for (const t of [0, 90, 180, 270]) { const e = Math.hypot(x - x0, z - z0) + (t ? 0.9 : 0); if (e < m && e < bd - 1e-9 && !full(x, z, ways[t / 90])) { bd = e; best = [x, z, (r0 + t) % 360]; } }
        }
        out[T.key] = { x: best[0], z: best[1], ry: best[2], y: 0 }; taken.push(corners(best[0], best[1], best[2] * RAD, T.hx, T.hz));
    }
    return out;
}
/** ON FOOT. In the story she pushes things wherever she likes, also into a doorway; in the regular game she has to get by. One goes from the front door to every place that counts, through things where there's no other way
 * (that costs), and what stood in the way steps aside, as little as it takes.      cols: [{ key, x0, x1, z0, z1 }], what's in the way of somebody on foot · to: { name: [[x, z, how near: 0.5], …] }, one of them is enough · hard: Set, what found no other spot: rather through anything else
 *     → { at(x, z, r): does she get there now, as near as r?, lost: [names], keys: Set, what stands in the way, lane: [[x, z] …], what has to stay free } */
const C = 0.1, R = 0.299, WALLS = new WeakMap();
export function walk(P, cols, to, hard = null) {
    const nx = Math.round((P.X1 - P.X0) / C), nz = Math.round(P.z * 2 / C), w = nx + 1, N = w * (nz + 1), X = i => P.X0 + i * C, Z = j => -P.z + j * C, by = new Int32Array(N), names = [...new Set(cols.map(c => c.key))];
    const near = (b, a, bit) => { const i1 = Math.min(nx, Math.floor((b.x1 + R - P.X0) / C)), j1 = Math.min(nz, Math.floor((b.z1 + R + P.z) / C)); for (let i = Math.max(0, Math.ceil((b.x0 - R - P.X0) / C)); i <= i1; i++) { const x = X(i), dx = x < b.x0 ? b.x0 - x : x > b.x1 ? x - b.x1 : 0; for (let j = Math.max(0, Math.ceil((b.z0 - R + P.z) / C)); j <= j1; j++) { const z = Z(j), dz = z < b.z0 ? b.z0 - z : z > b.z1 ? z - b.z1 : 0; if (dx * dx + dz * dz < R * R) a[j * w + i] |= bit; } } };
    let no = WALLS.get(P); if (!no) { WALLS.set(P, no = new Uint8Array(N)); for (const b of P.walls) near(b, no, 1); for (const b of P.fixed) near(b, no, 1); for (let i = 0; i <= nx; i++) no[i] = no[nz * w + i] = 1; for (let j = 0; j <= nz; j++) no[j * w] = no[j * w + nx] = 1; }          // (a rim all round, so that nobody asks whether he's still in the picture)
    for (const b of cols) near(b, by, 1 << names.indexOf(b.key)); const start = Math.round((P.z * 2 - 0.9) / C) * w + Math.round((P.doorX - P.X0) / C), free = new Uint8Array(N), way = [1, -1, w, -w];
    // (what she reaches without touching anything. If she comes in at the door into the middle of something: from the nearest spot beside it)
    { let s = start, d = 1e9; if (by[s]) for (let k = 0; k < N; k++) if (!no[k] && !by[k]) { const i = k % w, e = Math.hypot(X(i) - P.doorX, Z((k - i) / w) - P.z + 0.9); if (e < d) { d = e; s = k; } } if (!by[s]) { const L = new Int32Array(N); let n = 0, m = 1; L[0] = s; free[s] = 1; while (n < m) { const k = L[n++]; for (let q = 0; q < 4; q++) { const u = k + way[q]; if (!no[u] && !by[u] && !free[u]) { free[u] = 1; L[m++] = u; } } } } }
    const best = (x, z, r, f) => { let b = -1, c = 1e9; for (let i = Math.max(0, Math.ceil((x - r - P.X0) / C)); i <= nx && X(i) <= x + r; i++) for (let j = Math.max(0, Math.ceil((z - r + P.z) / C)); j <= nz && Z(j) <= z + r; j++) { const k = j * w + i, a = X(i) - x, e = Z(j) - z; if (a * a + e * e <= r * r && f(k) < c) { c = f(k); b = k; } } return [b, c]; }, at = (x, z, r) => best(x, z, r, k => (free[k] ? 0 : 1e9))[0] >= 0;
    const lost = [], keys = new Set(), T = Object.entries(to), open = T.map(([, L]) => L.some(([x, z, r = 0.5]) => at(x, z, r))); if (!by[start] && !open.includes(false)) return { at, lost, keys, lane: [] };
    // (something's in the way: the cheapest ways there, straight through things where it has to be)
    let stuck = 0; if (hard) names.forEach((n, i) => { if (hard.has(n)) stuck |= 1 << i; }); const cost = new Int32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), q = [[start]]; cost[start] = 0;
    for (let c = 0; c < q.length; c++) { const l = q[c]; if (l) for (let n = 0; n < l.length; n++) { const k = l[n]; if (cost[k] !== c) continue; for (let a = 0; a < 4; a++) { const m = k + way[a]; if (no[m]) continue; const e = c + (by[m] ? (by[m] & stuck ? 400 : 30) : 1); if (e < cost[m]) { cost[m] = e; from[m] = k; if (q[e]) q[e].push(m); else q[e] = [m]; } } } }
    const lane = new Set(), least = (L, f) => L.map(([x, z, r = 0.5]) => best(x, z, r, f)).sort((a, b) => a[1] - b[1])[0][0]; let hit = 0;
    T.forEach(([n, L], i) => { if (!open[i]) lost.push(n); for (let m = least(L, open[i] ? k => (free[k] ? cost[k] : 1e9) : k => cost[k]); m >= 0; m = from[m]) { lane.add(m); if (!open[i]) hit |= by[m]; } });
    if (by[start]) { hit |= by[start]; lane.add(start); if (!lost.length) lost.push("door"); } names.forEach((n, i) => { if (hit & (1 << i)) keys.add(n); });
    return { at, lost, keys, lane: [...lane].map(k => { const i = k % w; return [X(i), Z((k - i) / w)]; }) };
}
/** What she wants to get to in there: { name: [[x, z, how near], …] }, one of the spots is enough. Doors, fridge, stove, closet, window, every room, what she sleeps in, and whatever she can change or open: from any side of it */
export function placesToGo(P, items, places) {
    const b = P.fixed.find(q => q.k === "gold"), S = P.kitchen.find(q => q.name === "Stove"), r = 0.8, to = { door: [[P.doorX, P.z - 0.8, r]], fridge: [[P.X0 + 1.45, -1.9, r]], stove: [[S.x + 0.76, S.z, r]], closet: [[P.bx + 2.1, 2.05, r]], window: [[P.n === 3 ? P.lx + 1.3 : P.lx + 2.1, -1.9, r]] };
    if (P.fixed.some(q => q.k === "play")) to.play = [[P.lx + 1.75, -1.1]]; if (b) to.gold = [[(b.x0 + b.x1) / 2, b.z0 - 0.4]]; P.cx.forEach((x, i) => (to["room" + i] = [[x, 0], [x + 1, 0.4], [x - 1, 0.4], [x, 1.4], [x, -1.4]])); const sleeps = items.some(T => T.key === "brass") ? "brass" : "bed";
    for (const T of items) if (places[T.key] && (T.key === sleeps || T.key === "boxes" || Object.hasOwn(CHOSEN, T.key))) { const l = sides(P, T, places[T.key]); if (l.length) to[T.key] = l; } return to;
}
/** Where one stands at a thing: before it, beside it, behind it; what's inside the rooms of it. */
export function sides(P, T, p, far = 0.4, beside = false) { const a = p.ry * RAD, t = T.how === "wall" ? 0.9 : T.hz + far, w = [[0, t], [T.hx + far, 0], [-T.hx - far, 0], [0, -t]]; if (beside) w.push(w.shift()); return w.map(([u, v]) => [p.x + u * Math.cos(a) + v * Math.sin(a), p.z - u * Math.sin(a) + v * Math.cos(a)]).filter(([x, z]) => Math.abs(z) < P.z - 0.45 && x > P.X0 + 0.4 && x < P.X1 - 0.4); }
/** Those in `keys` go to the nearest spot where they stand in nobody's way: not in the lane, not in anything else. → { key: { x, z, ry, y } }, or null for one that finds none within FAR meters. more: room beside the lane (what stands askew is wider for whoever walks into it than it looks: cols) */
export function aside(P, items, places, keys, lane, loose = false, FAR = 4, more = 0) {
    const box = c => ({ c, x0: Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), x1: Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), z0: Math.min(c[0][1], c[1][1], c[2][1], c[3][1]), z1: Math.max(c[0][1], c[1][1], c[2][1], c[3][1]) }), quad = (T, p) => box(corners(p.x, p.z, p.ry * RAD, T.hx, T.hz)), out = {}, H = R + 0.03 + more;
    const taken = [...P.walls, ...P.fixed].map(b => box(flatBox(b))), free = lane.filter((p, i) => i % 2 === 0 || i === lane.length - 1), way = free.map(([x, z]) => box([[x + H, z + H], [x + H, z - H], [x - H, z - H], [x - H, z + H]])), doors = P.zones.map(b => box(flatBox(b))), L = items.filter(T => T.how === "floor"), now = new Map(L.map(T => [T, quad(T, places[T.key])]));
    // (how much of the lane lies in a rectangle, asked of a table of sums: most spots are decided by that alone)
    const nx = Math.round((P.X1 - P.X0) / C) + 2, nz = Math.round(P.z * 2 / C) + 2, sum = new Int32Array(nx * nz); for (const [x, z] of free) sum[(Math.round((z + P.z) / C) + 1) * nx + Math.round((x - P.X0) / C) + 1]++; for (let j = 1; j < nz; j++) for (let i = 1; i < nx; i++) sum[j * nx + i] += sum[j * nx + i - 1] + sum[(j - 1) * nx + i] - sum[(j - 1) * nx + i - 1];
    const lies = (x, z, w, d) => { const a = Math.max(0, Math.ceil((x - w - P.X0) / C)), b = Math.min(nx - 2, Math.floor((x + w - P.X0) / C)), c = Math.max(0, Math.ceil((z - d + P.z) / C)), e = Math.min(nz - 2, Math.floor((z + d + P.z) / C)); return a > b || c > e ? 0 : sum[(e + 1) * nx + b + 1] - sum[c * nx + b + 1] - sum[(e + 1) * nx + a] + sum[c * nx + a]; };
    for (const T of L.filter(T => keys.has(T.key)).sort((a, b) => b.hx * b.hz - a.hx * a.hz)) {
        const p = places[T.key], room = taken.concat(L.filter(o => o !== T).map(o => now.get(o))), sq = Math.round(p.ry / 90) * 90 - p.ry; let best = null;
        const turns = [0, sq, sq + 90, sq - 90, sq + 180].map(t => { const ry = (p.ry + t + 360) % 360, c = corners(0, 0, ry * RAD, T.hx, T.hz), b = box(c); return { t: Math.abs(t) / 100, ry, c, w: b.x1, d: b.z1, flat: Math.min(Math.abs(c[0][0] - c[1][0]), Math.abs(c[0][1] - c[1][1])) < 1e-6 }; }), core = Math.min(T.hx, T.hz) * 0.7;
        // (nearest first: the first one that's free is the one, but for a turn that costs less a little farther out)
        for (const [keep, fine] of loose ? [[way, 0], [way, 1], [doors, 0], [doors, 1]] : [[way, 0], [way, 1]]) if (!best) { let bd = FAR; for (const [dx, dz, e] of rings(fine)) { if (e >= bd) break; const x = p.x + dx, z = p.z + dz; if (x < P.X0 || x > P.X1 || z < -P.z || z > P.z || (keep === doors ? e < 0.25 : lies(x, z, core + H * 0.99, core + H * 0.99) > 0)) continue; for (const q of turns) {
            if (e + q.t >= bd || x - q.w < P.X0 || x + q.w > P.X1 || z - q.d < -P.z || z + q.d > P.z) continue; let c = null; const hits = (l, k) => { for (const t of l) if (x - q.w < t.x1 - k && x + q.w > t.x0 + k && z - q.d < t.z1 - k && z + q.d > t.z0 + k && overlap(c || (c = q.c.map(v => [v[0] + x, v[1] + z])), t.c) > k) return true; return false; };
            if (keep === way) { if (lies(x, z, q.w + H - 0.001, q.d + H - 0.001) && (q.flat || hits(way, 0.001))) continue; } else if (hits(keep, 0.001)) continue; if (hits(room, 0.02)) continue; bd = e + q.t; best = { x, z, ry: q.ry, y: 0 };
        } } }          // (loose: no spot beside the way? Then one that only leaves the doorways free, and next time round the way goes past it)
        out[T.key] = best; if (best) now.set(T, quad(T, best));
    }
    return out;
}
/** Spots within nine meters, nearest first: [[dx, dz, how far] …], ten centimeters apart, twenty beyond two meters · fine: those in between, for whoever found nothing */
const RINGS = []; const rings = fine => { if (!RINGS[fine]) { const l = []; for (let i = -90; i <= 90; i++) for (let j = -56; j <= 56; j++) { const e = Math.hypot(i, j) * C; if (e < 9 && (e < 2 || !(i & 1 || j & 1)) === !fine) l.push([i * C, j * C, e]); } RINGS[fine] = l.sort((a, b) => a[2] - b[2]); } return RINGS[fine]; };
/** Every place she wants to get to is open, with as little moved as possible: first what stands in the way steps aside; then whatever could have stayed goes back; what found no spot at all she walks through (thin).
 *  cols(places, thin): the boxes one bumps into → { places, thin, way: walk()'s answer } */
export function letBy(P, items, was, cols) { const G = lettingBy(P, items, was, cols); for (;;) { const q = G.next(); if (q.done) return q.value; } }
/** …the same a step at a time, for whoever mustn't stand still over it (stand.js › settle) */
export function* lettingBy(P, items, was, cols) {
    const places = Object.assign({}, was), thin = new Set(), hard = new Set(), moved = new Set(), to = () => placesToGo(P, items, places), look = () => walk(P, cols(places, thin), to(), hard); let W = look();
    for (let n = 0; W.lost.length && n < 16; n++, W = look()) {
        yield; if (n > 8) { for (const k of W.keys) thin.add(k); continue; } const go = aside(P, items, places, W.keys, W.lane, n > 2, n > 2 ? 9 : 4, n * 0.05); for (const k of W.keys) if (go[k]) { places[k] = go[k]; moved.add(k); } else hard.add(k);
    }
    if (W.lost.length) return { places, thin, way: W }; const by = k => items.find(T => T.key === k), quad = (k, p) => { const T = by(k); return corners(p.x, p.z, p.ry * RAD, T.hx, T.hz); };
    for (const k of [...thin]) {
        yield; thin.delete(k); let w = look(); const now = places[k]; for (const loose of [false, true]) if (w.lost.length) { yield; const go = aside(P, items, places, new Set([k]), w.lane, loose, 9, 0.2)[k]; if (!go) continue; places[k] = go; w = look(); if (w.lost.length) places[k] = now; else moved.add(k); }
        if (w.lost.length) thin.add(k); else W = w;
    }
    for (const k of [...moved]) if (!thin.has(k)) { yield; const now = places[k]; places[k] = was[k]; const c = quad(k, was[k]), w = [...moved].some(o => o !== k && overlap(c, quad(o, places[o])) > 0.02) ? null : look(); if (w && !w.lost.length) { W = w; moved.delete(k); } else places[k] = now; }
    return { places, thin, way: W };
}
/** As it goes into a save: whole centimeters, whole degrees. */
export const packed = (T, p) => (T.how === "wall" ? [Math.round(p.x * 100), Math.round(p.z * 100), Math.round(p.ry), Math.round(p.y * 100), Math.round((p.tilt || 0) * 10) / 10] : [Math.round(p.x * 100), Math.round(p.z * 100), ((Math.round(p.ry) % 360) + 360) % 360]);
/** Only what could be a place, whatever a save or a ledger says. */
export function placesOf(o) { const out = {}; if (o && typeof o === "object" && !Array.isArray(o)) for (const k of Object.keys(o)) if ((isStuff(k) || Object.hasOwn(BARE, k) || Object.hasOwn(CHOSEN, k)) && Array.isArray(o[k]) && o[k].length >= 3 && o[k].length <= 5 && o[k].every(v => Number.isFinite(v) && Math.abs(v) < 2000)) out[k] = o[k].slice(); return out; }
