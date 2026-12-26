// features/party — 🔁 THE SAME PLACE, A LAP APART (pure; Node test `partylaps`). The highway is a loop (world.js › LAP): lap metre 5000 is the same
// place on every lap, but on a screen each lap lies ~15 km further on in the world, and each friend is on whatever lap HER run has got to. So a friend who
// had driven once round more stood 15 km away from me at the very same spot, on the road and in town: the map showed us together and neither saw the other.
// What a friend sends is in HER world's metres. It is moved onto my lap here, once, as it comes in (net.js › applySnap), and everything that reads it
// (her car, the pointers, doors, her cruisers, a game's pins) finds her where she is.
//   V = { x, z, lap }: how far one lap moves the world, and its length.  k = how many laps to move her by.
const num = Number.isFinite;

/** Laps to move a friend by, so that she is as near to me as the loop allows. me / her: { zone, s } (s: the road metre; in a town its exit's), was: the last answer. */
export function lapsTo(me, her, was, lap) {
    if (!num(me.s) || !num(her.s)) return was | 0;
    const d = me.s - her.s, k = Math.round(d / lap);
    // (both in one town: the two copies are whole laps apart, or it isn't a town on this road)
    if (me.zone && me.zone === her.zone) return Math.abs(d - k * lap) < 3 ? k : 0;
    return k !== was && Math.abs(d - was * lap) < lap / 2 + 800 ? was : k;                     // (half a lap away, either side is as good: don't flip to and fro)
}
/** Every { x, z } and road metre in there (a game's state, a request for one): { x, z } by the world, s / ex by the lap. A new object. */
export function shiftDeep(o, k, V) {
    if (!k || !o || typeof o !== "object") return o;
    if (Array.isArray(o)) return o.map(q => shiftDeep(q, k, V));
    const out = {}; for (const key in o) out[key] = shiftDeep(o[key], k, V);
    if (num(o.x) && num(o.z)) { out.x = +(o.x + k * V.x).toFixed(2); out.z = +(o.z + k * V.z).toFixed(2); }
    if (num(o.s)) out.s = +(o.s + k * V.lap).toFixed(2);
    if (num(o.ex) && o.ex) out.ex = o.ex + k * V.lap;
    return out;
}
// where the world's metres (× 10) are in what she sends beside her pose: name → [first x, step] (z comes right after x)
const XZ = { pc: [0, 0], at: [0, 0], dr: [0, 0], hx: [0, 0], pz: [4, 0], cp: [0, 3], bx: [1, 4], fo: [1, 4], rb: [2, 2], cs: [1, 4], chi: [2, 4] };
const BC = { pzd: 1, pzf: 1, lcl: 3 }, EV = { pzc: 0 };
function put(a, i, k, V) { if (i + 1 < a.length && num(a[i]) && num(a[i + 1]) && (a[i] || a[i + 1])) { a[i] = Math.round(a[i] + k * V.x * 10); a[i + 1] = Math.round(a[i + 1] + k * V.z * 10); } }
/** The state the leader keeps for everybody: the game's places, where a crew was caught. */
export function shiftA(A, k, V) {
    if (!k || !A || typeof A !== "object") return A;
    const out = Object.assign({}, A); if (A.g) out.g = shiftDeep(A.g, k, V);
    const s1 = s => (num(s) && s ? Math.round(s + k * V.lap) : s);
    if (A.pz && Array.isArray(A.pz.c)) out.pz = Object.assign({}, A.pz, { c: A.pz.c.map(c => {
        if (!c || typeof c !== "object") return c; const q = Object.assign({}, c, { sR: s1(c.sR) });
        if (c.b && typeof c.b === "object") { q.b = {}; for (const u in c.b) q.b[u] = Array.isArray(c.b[u]) ? c.b[u].map((v, i) => (i === 2 ? s1(v) : v)) : c.b[u]; }
        return q;
    }) });
    return out;
}
/** A friend's whole update, moved by k laps (in place; not H.A: net.js keeps that one as it came). */
export function shiftSnap(d, k, V) {
    if (!k) return d;
    const x = d.x && typeof d.x === "object" ? d.x : null, town = !!(x && typeof x.z === "string" && x.z);
    if (Array.isArray(d.p) && num(d.p[0]) && num(d.p[1])) {
        if (town) { d.p[0] += Math.round(k * V.z * 10); d.p[1] -= Math.round(k * V.x * 100); }      // (a town's pose is the world's own axes: openworld › FLAT)
        else d.p[0] += k * V.lap * 10;
    }
    if (x) {
        for (const n in XZ) { const a = x[n]; if (!Array.isArray(a)) continue; const [i0, st] = XZ[n]; if (!st) put(a, i0, k, V); else for (let i = i0; i + 1 < (n === "rb" ? 6 : a.length); i += st) put(a, i, k, V); }
        if (num(x.ex) && x.ex) x.ex += k * V.lap;
    }
    if (Array.isArray(d.bc)) for (const b of d.bc) if (Array.isArray(b) && BC[b[1]] != null) put(b, 2 + BC[b[1]], k, V);
    if (Array.isArray(d.ev)) for (const e of d.ev) {
        if (!Array.isArray(e)) continue;
        if (EV[e[1]] != null) put(e, 2 + EV[e[1]], k, V);
        else if (e[1] === "pzb" && num(e[4]) && e[4]) e[4] += Math.round(k * V.lap);
        else if (e[1] === "owg") e[3] = shiftDeep(e[3], k, V);
    }
    return d;
}
