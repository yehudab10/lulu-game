// features/homes — 🛍️ THE AVENUE KEEPS THE HOURS (ci/polish-home, roadmap 92). The town's walkers go round whole blocks, spread
// evenly over the town by its area: online that left Kings Highway and Avenue J's north side (over half of Midwood's shops)
// with nobody at all, and 5 pm looked like 5 am. A shopping street has its OWN people: every one of them has something to do.
//
//   ERRANDS   out of one shop (a bag in her hand when she bought something), along the pavement, a stop at a window or a look
//             at the phone, into the next shop, a while inside, out again …
//   A LINE    outside a food shop at its busy hours: they shuffle up, the first one goes in, comes out with a bag, does her
//             next errand and joins the end again
//   TALKERS   two or three standing at the kerb by their hour (mothers in the late morning, men after work, the young ones late)
//   KIDS      on the way to school, and all over the avenue from a quarter past three
//
// WHO IS OUT follows the hour (HOURS), the weekday (Friday empties out after one), the rain, and the shops: nobody has an errand
// at a shop that's shut. Nobody appears or vanishes in front of her: somebody new starts inside a shop or out of the picture.
//
// WHERE THEY ARE IS THE CLOCK ALONE (golden rule 11 a): an errand is a closed loop of steps with fixed lengths, worked out once
// from the world's seed; a person's place is a function of the time — the same people in the same places on every screen, no
// messages, nothing simulated while she's far. They are walkers of the ordinary crowd (crowd.js: p.blk + p.av): the same
// instanced figures, ✋ SAY HI, scatter, fights and looks: no draw call of their own (the bag and the phone are two more props).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { PL, toLocal, toWorld, segmentBlocked } from "../town/plan.js";
import { holyNow, openAt, worldNow } from "../storefronts/hours.js";
import { rowOf, stateOf, claimCount } from "../storefronts/index.js";

export const AV = {
    every: 4.6,              // metres of shopfront per person (at the busiest hour, on MEDIUM / HIGH)
    lane: [0.3, 0.68],       // where on the pavement people walk (0 = its house side, 1 = the kerb): one way | the other
    near: { low: 10, medium: 18 },      // at most this many drawn whole at once (crowd.js › nearCap; the rest are the ~70-triangle figure).
    chat: -1.1,              // where the talkers stand: this far behind the pavement, in front of the windows
    far: 120,                // further than this from her: not even worked out
    gap: 24,                 // two shops further apart than this (m) start a new row
    line: { slots: 4, step: 9, pace: 0.85 },      // the line at a food shop: places · seconds a place · metres between two
};
/** The share of the avenue's people who are out, by the hour (0–24), between the points. */
export const HOURS = [[0, 0.05], [5.5, 0.03], [6.5, 0.22], [7.5, 0.6], [9, 0.65], [10.5, 0.95], [13, 0.9], [15, 0.9], [17, 1], [18.5, 1], [20, 0.7], [21.5, 0.3], [23, 0.12], [24, 0.05]];
/** Friday: the same morning, twice the hurry, and nobody left by three. */
export const FRIDAY = [[0, 0.05], [6, 0.3], [7.5, 0.85], [9, 1], [12.5, 1], [14, 0.5], [15, 0.12], [16, 0], [24, 0]];
/** Food worth standing in line for: the shop's name / list tells. */
const FOOD = /BAKER|BAGEL|RUGELACH|KUGEL|CHALLAH|PIZZA|SHAWARMA|KNISH|DONUT|SUSHI|PICKLE|FISH|HERRING|DELI|APPETIZ|CHOLENT|YOGURT|ICES|BABKA/i;
const LINE_AT = [[7.3, 9.6], [11.8, 13.4], [17.2, 19]];      // (Friday: from seven till one)
/** The standing groups: [looks, from, to, kids?]. */
const GROUPS = [
    { looks: ["woman", "woman"], from: 9.6, to: 13 }, { looks: ["man", "man"], from: 17.3, to: 21 }, { looks: ["woman", "woman", "kid"], from: 15.3, to: 18 },
    { looks: ["bochur", "bochur", "man"], from: 19.5, to: 24.5 }, { looks: ["man", "bochur"], from: 12.4, to: 14.5 }, { looks: ["kid", "kid", "kid"], from: 15.2, to: 18.2 },
];
const between = (h, a, b) => (h >= a && h < b) || (h + 24 >= a && h + 24 < b);

export function shareAt(h, day) {
    const T = day === 5 ? FRIDAY : HOURS;
    for (let i = 1; i < T.length; i++) if (h <= T[i][0]) { const [a, u] = T[i - 1], [b, v] = T[i]; return u + (v - u) * (h - a) / (b - a || 1); }
    return T[T.length - 1][1];
}

/** The hour, the weekday and whether the shops are shut for a holy day — once a frame for everybody. */
const NOW = { frame: -1, h: 12, day: 1, holy: false, share: 1 };
function now() {
    if (NOW.frame === ctx.time) return NOW;
    NOW.frame = ctx.time;
    const w = worldNow(), wet = ctx.atmos && (ctx.atmos.weather === "rain" || ctx.atmos.weather === "storm") ? 0.45 : 1;
    NOW.h = w.getHours() + w.getMinutes() / 60; NOW.day = w.getDay(); NOW.holy = holyNow();
    NOW.share = NOW.holy ? 0 : shareAt(NOW.h, NOW.day) * wet;
    return NOW;
}

// ── the rows: shops side by side on one pavement ─────────────────────────
/** The town's shops → rows (LOCAL frame): { key, x, z (the pavement's house side at the first shop), ux, uz (along), nx, nz (to
 *  the street), len, pave (the pavement's width), glass (where the windows are: how far out, < 0), doors: [{ a, n (the leaf), f, food }],
 *  fronts: [a] } — read from the town's own plan + doors, so a street that's laid out differently still works. */
export function rowsOf() {
    const F = ctx.storefronts && ctx.storefronts.fronts ? ctx.storefronts.fronts() : [], leaves = ctx.doors && ctx.doors.list ? ctx.doors.list() : [], by = new Map();
    for (const f of F) {
        if (!f.door || f.landmark || f.nx == null) continue;
        // (to the millimetre: a lap further on the same town stands somewhere else, and a last-decimal difference on the way back
        //  from world coordinates could put a shop into another row — then every walker of it was somebody else)
        const mm = v => Math.round(v * 1000) / 1000 + 0 /* (never −0: facing south, atan2 made it −π on one lap and π on the next) */, p = toLocal(f.door.x, f.door.z, {}), q = toLocal(f.door.x + f.nx, f.door.z + f.nz, {}), nn = Math.hypot(q.x - p.x, q.z - p.z) || 1;
        const nx = mm((q.x - p.x) / nn), nz = mm((q.z - p.z) / nn), ux = -nz, uz = nx; p.x = mm(p.x); p.z = mm(p.z);
        let leaf = null, bd = 7;
        for (const d of leaves) { const e = Math.hypot(d.lx - p.x, d.lz - p.z); if (e < bd - 1e-6) { bd = e; leaf = d; } }
        const s = { f, a: p.x * ux + p.z * uz, n: p.x * nx + p.z * nz, x: p.x, z: p.z, nx, nz, ux, uz };
        s.la = mm(leaf ? leaf.lx * ux + leaf.lz * uz : s.a); s.ln = mm(leaf ? leaf.lx * nx + leaf.lz * nz : s.n - 3.8);
        const k = `${Math.round(Math.atan2(nx, nz) * 20)}:${Math.round(s.n / 4)}`;
        if (!by.has(k)) by.set(k, []);
        by.get(k).push(s);
    }
    const rows = [];
    for (const list of by.values()) {
        list.sort((a, b) => a.a - b.a);
        let cur = [];
        const done = () => { if (cur.length > 1) { const r = row(cur); if (r) rows.push(r); } cur = []; };
        for (const s of list) { if (cur.length && s.a - cur[cur.length - 1].a > AV.gap) done(); cur.push(s); }
        done();
    }
    return rows;
}
function row(L) {
    const s0 = L[0], len = L[L.length - 1].a - s0.a, st = f => (f.st && f.st.state) || "";
    // the street it stands on: its pavement
    const mx = s0.x + s0.ux * len / 2, mz = s0.z + s0.uz * len / 2;
    let S = null, d = 1e9;
    for (const q of PL.STREETS) {
        const X = mx - q.px, Z = mz - q.pz, al = X * q.ux + Z * q.uz, off = Math.abs(X * q.rx + Z * q.rz);
        if (al > q.a0 - 6 && al < q.a1 + 6 && off < d && Math.abs(q.ux * s0.ux + q.uz * s0.uz) > 0.95) { d = off; S = q; }
    }
    if (!S || d > S.walk + 8 || S.walk - S.outer < 1.5) return null;
    const m = Math.round((d - S.walk) * 1000) / 1000;               // (from the shops' own line out to the pavement's house side)
    return { key: s0.f.id, x: s0.x + s0.nx * m, z: s0.z + s0.nz * m, ux: s0.ux, uz: s0.uz, nx: s0.nx, nz: s0.nz, len, pave: S.walk - S.outer,
        glass: Math.max(...L.map(s => s.ln - s.n - m)), fronts: L.map(s => s.a - s0.a),
        // (somewhere to go INTO: a shop, a feature's own front, an office — by how the town was BUILT (the same on every
        //  screen), not by who has taken a front since: an empty one just has nobody going to it, openNow)
        doors: L.filter(s => ["open", "use", "office", "dentist", "lease"].includes(st(s.f))).map(s => ({ a: s.la - s0.a, n: s.ln - s.n - m, f: s.f, food: FOOD.test(s.f.name || "") })) };
}
// (…kept for a quarter of an hour, or until a front is taken: whoever asked a moment before the newsroom moved in sent her people another way
//  than her friend's: `townlaps`)
function liveState(d) { const k = (NOW.h * 4 | 0) + claimCount() * 1000; if (d.sk !== k || d.st == null) { d.sk = k; d.st = stateOf(d.f); } return d.st; }
const EMPTY = new Set(["lease", "soon", "gone"]);
/** Is there business at that door right now? */
function openNow(d) {
    if (d.corner) return true;
    // (asked live, about once a quarter of an hour: features claim their fronts after the town is built, and what was FOR LEASE
    //  then is the newsroom now)
    const s = liveState(d);
    if (NOW.holy || s === "lease" || s === "soon" || s === "gone") return false;
    if (s === "office" || s === "dentist") return NOW.day < 6 && between(NOW.h, 8.5, NOW.day === 5 ? 13 : 18.5);
    if (s === "open" || s === "closed") { if (d.k !== (NOW.h * 4 | 0)) { d.k = NOW.h * 4 | 0; const R = rowOf(d.f); d.on = !R || openAt(R.hours); } return d.on; }
    return between(NOW.h, 7, 23);
}

// ── an errand: a closed loop of steps ────────────────────────────────────
/** steps: { t (its start), d (its length, s), a0, n0, a1, n1 (from → to, along / out), act: "walk" | "window" | "phone" | "wait" | "in", bag } */
class Trip {
    constructor() { this.s = []; this.len = 0; this.a = 0; this.n = 0; this.bag = false; }
    at(a, n) { this.a = a; this.n = n; return this; }
    go(a, n, v) { const d = Math.hypot(a - this.a, n - this.n) / v; if (d > 0.01) this.add("walk", d, a, n); return this; }
    stay(act, d) { return this.add(act, d, this.a, this.n); }
    add(act, d, a, n) { this.s.push({ t: this.len, d, a0: this.a, n0: this.n, a1: a, n1: n, act, bag: this.bag }); this.len += d; this.a = a; this.n = n; return this; }
}
const IN = -0.9, STEP = 1.1;            // (from a door's leaf: inside · on its step)
const laneOf = (row, dir) => row.pave * AV.lane[dir > 0 ? 0 : 1];
/** Out of a door, along to the next, in — for each of `ds` (a door, or { a, corner } the end of the row), back to the first. */
function errand(row, ds, v, R) {
    // (a way that starts at a corner starts in the lane it comes back to it by: a loop has no seam)
    const D0 = ds[0], T = new Trip().at(D0.a, D0.corner ? laneOf(row, D0.a >= ds[ds.length - 1].a ? -1 : 1) : D0.n + IN);
    for (let i = 0; i < ds.length; i++) {
        const A = ds[i], B = ds[(i + 1) % ds.length], dir = B.a >= A.a ? 1 : -1, lane = laneOf(row, dir) + (R() - 0.5) * row.pave * 0.2;
        if (!A.corner) { T.bag = !/office|dentist/.test(A.f.state) && R() < 0.75; T.go(A.a, A.n + STEP, v); }
        T.go(A.a + dir * 2.2, lane, v);
        // on the way: a window, or the phone
        const span = Math.abs(B.a - A.a) - 6;
        if (span > 8 && R() < 0.8) {
            const w = A.a + dir * (3 + R() * span);
            if (R() < 0.62) { const f = row.fronts.reduce((b, x) => (Math.abs(x - w) < Math.abs(b - w) ? x : b), 1e9), x = f + (R() - 0.5) * 2;
                if ((x - A.a) * dir > 4.5 && (B.a - x) * dir > 4.5) T.go(x - dir * 2, lane, v).go(x, row.glass + 1.15, v).stay("window", 5 + R() * 7).go(x + dir * 2, lane, v); }
            else T.go(w, lane, v).stay("phone", 5 + R() * 9);
        }
        T.go(B.a - dir * 2.2, lane, v);
        if (B.corner) T.go(B.a, laneOf(row, -dir), v).stay(R() < 0.5 ? "phone" : "look", 6 + R() * 10);
        else { T.go(B.a, B.n + STEP, v).go(B.a, B.n + IN, v); T.bag = false; T.stay("in", 8 + R() * 20); }
    }
    return T;
}
/** The line at food shop D: its places run along the wall, away from the next errand (E). Everybody walks the SAME loop, one place apart in time. */
function lineTrip(row, D, E) {
    const L = AV.line, v = 1.2, side = E.a >= D.a ? -1 : 1, T = new Trip().at(D.a, D.n + IN), n = D.n + 0.95;
    const place = k => D.a + side * (1.1 + k * L.pace), back = -side;
    T.bag = true;
    T.go(D.a + back * 0.5, D.n + STEP, v).go(D.a + back * 2.6, laneOf(row, back), v).go(E.a - back * 2.2, laneOf(row, back), v).go(E.a, E.n + STEP, v).go(E.a, E.n + IN, v);
    T.bag = false; T.stay("in", 12);
    T.go(E.a, E.n + STEP, v).go(E.a + side * 2.2, laneOf(row, side), v).go(place(L.slots), laneOf(row, side), v).go(place(L.slots - 1), n, v);
    // the rest of the loop fills up to a whole number of places (inside the shop: she picks for longer)
    const wait = L.slots * L.step, inside = 6, riders = Math.ceil((T.len + wait + inside) / L.step);
    for (let k = L.slots - 1; k >= 0; k--) { const walk = L.pace / 0.9; if (k < L.slots - 1) T.go(place(k), n, 0.9); T.stay("wait", k < L.slots - 1 ? L.step - walk : L.step); }
    T.go(D.a, D.n + 0.4, v).go(D.a, D.n + IN, v); T.stay("in", Math.max(1, riders * L.step - T.len));
    T.riders = riders; T.face = -side;        // (they face along the wall, toward the door)
    return T;
}
/** Where a person on trip T is at time t: o.{ a, n, act, ha, hn (facing, along / out), v (walking speed), bag }. */
export function tripAt(T, t, o) {
    const u = ((t % T.len) + T.len) % T.len, S = T.s;
    let lo = 0, hi = S.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m].t <= u) lo = m; else hi = m - 1; }
    const s = S[lo], f = Math.min(1, (u - s.t) / s.d);
    o.a = s.a0 + (s.a1 - s.a0) * f; o.n = s.n0 + (s.n1 - s.n0) * f; o.act = s.act; o.bag = s.bag; o.i = lo;
    if (s.act === "walk") { const l = Math.hypot(s.a1 - s.a0, s.n1 - s.n0) || 1; o.ha = (s.a1 - s.a0) / l; o.hn = (s.n1 - s.n0) / l; o.v = l / s.d; }
    else { o.v = 0; if (s.act === "window") { o.ha = 0; o.hn = -1; } else if (s.act === "wait") { o.ha = T.face || 1; o.hn = 0; } else { o.ha = 0.35; o.hn = 0.94; } }
    return o;
}

// ── the people ───────────────────────────────────────────────────────────
const TYPES = [["woman", 5], ["man", 4], ["bochur", 2], ["stroller", 1.6], ["kid", 1]];
const pickW = (L, r) => { let w = r * L.reduce((s, x) => s + x[1], 0); for (const [k, x] of L) if ((w -= x) <= 0) return k; return L[0][0]; };
/** Put the avenue's people in the crowd. add(look, type, R) → a ped (crowd.js) · rng(key) → its own dice · scale 0–1 → how many. */
export function spawnAvenue({ add, rng, scale = 1, town = "" }) {
    const rows = rowsOf(); let made = 0;
    const put = (p, row, av, id) => { if (!p) return; Object.assign(p, { blk: row, av, avOn: null, ox: 0, oz: 0, id: 300000 + id, vis: false }); p.show = () => p.vis; made++; };
    rows.forEach((row, ri) => {
        const base = ri * 128; let k = 0;
        const D = row.doors, food = D.find(d => d.food && d.f.st && d.f.st.state === "open");
        const ends = [{ a: -4, corner: true }, { a: row.len + 4, corner: true }], P = D.concat(ends), n = Math.min(70, Math.max(6, Math.round(row.len / AV.every)));
        for (let i = 0; i < n; i++) {
            const R = rng(`av:${town}:${row.key}:${i}`), keep = R(), type = pickW(TYPES, R()), v = type === "bochur" ? 1.6 : type === "stroller" ? 1.0 : 1.15 + R() * 0.25;
            // (two or three places: the first the nearest to her share of the row, so they're spread along it; then a walk
            //  through a good part of it, past the papered windows)
            const at = (i + R()) / n * row.len, by = P.slice().sort((x, y) => Math.abs(x.a - at) - Math.abs(y.a - at)), a = by[0];
            const next = q => { const L = P.filter(d => d !== q && Math.abs(d.a - q.a) > 9 && Math.abs(d.a - q.a) < 130); return L.length ? L[Math.floor(R() * L.length)] : null; };
            const b = next(a); if (!b) continue;
            const ds = [a, b], c = next(b);
            if (R() < 0.45 && c && c !== a && Math.abs(c.a - a.a) > 9) ds.push(c);
            const trip = errand(row, ds, v, R), ph = R() * trip.len, dice = R();
            // (a door on her way that's shut, or a front nobody has taken: she goes without it, or just along the row and back — one shut
            //  shop used to keep her home for the evening, and half of Kings Highway with her)
            const plain = ds.filter(d => d.corner || d.f.st.state !== "lease"), C = ends.filter(c => !plain.includes(c)); while (plain.length < 2 && C.length) plain.push(C.shift());
            const ways = [{ ds, trip }]; if (plain.length !== ds.length || plain.some((d, x) => d !== ds[x])) ways.push({ ds: plain, trip: errand(row, plain, v, R) });
            if (ds.some(d => !d.corner)) ways.push({ ds: ends, trip: errand(row, R() < 0.5 ? ends : [ends[1], ends[0]], v, R) });
            if (dice > scale) continue;                      // (a lower-quality screen: a part of the same people)
            put(add(type === "stroller" ? "woman" : type, type === "stroller" ? "stroller" : "errand", R), row, { trip, ph, keep, ds, ways }, base + k++);
        }
        // the line
        if (food && D.length > 1) {
            const E = D.filter(d => d !== food && Math.abs(d.a - food.a) > 9).sort((x, y) => Math.abs(x.a - food.a) - Math.abs(y.a - food.a))[0];
            if (E) { const trip = lineTrip(row, food, E); for (let i = 0; i < trip.riders; i++) { const R = rng(`line:${town}:${row.key}:${i}`), look = pickW([["woman", 4], ["man", 3], ["bochur", 2]], R());
                put(add(look, "errand", R), row, { trip, ph: i * AV.line.step, keep: 0, ds: [food], at: LINE_AT, fri: [[7, 13]] }, base + k++); } }
        }
        // the talkers
        const gs = Math.max(1, Math.round(row.len / 24));
        for (let g = 0; g < gs; g++) {
            const R = rng(`talk:${town}:${row.key}:${g}`), G = GROUPS[Math.floor(R() * GROUPS.length)], a = R() * row.len;
            if (R() > scale + 0.2) continue;
            G.looks.forEach((look, i) => {
                const th = i / G.looks.length * Math.PI * 2 + g, r = G.looks.length > 2 ? 0.62 : 0.5;
                const T = new Trip().at(a + Math.cos(th) * r, AV.chat + Math.sin(th) * r * 0.8).stay("talk", 60);
                put(add(look, "talk", R), row, { trip: T, ph: 0, keep: 0, ds: [], at: [[G.from, G.to]], fri: G.to < 14 ? [[G.from, G.to]] : [], c: [a, AV.chat], g }, base + k++);
            });
        }
        // the kids: to school, and home by way of the candy
        for (let i = 0; i < Math.min(8, Math.round(row.len / 16)) * scale; i++) {
            const R = rng(`kid:${town}:${row.key}:${i}`), a = P[Math.floor(R() * P.length)], b = P.filter(d => Math.abs(d.a - a.a) > 7)[0]; if (!b) continue;
            const trip = errand(row, [a, b], 1.5 + R() * 0.5, R);
            put(add("kid", "errand", R), row, { trip, ph: R() * trip.len, keep: 0, ds: [], at: [[7.6, 8.7], [15.25, 18.4]], fri: [[7.6, 8.7], [12, 14]] }, base + k++);
        }
    });
    return made;
}

const _o = {}, _s = {}, _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _w = {};
let fr = -1, _t = 0;      // (_t: the avenue's clock, as avenueAt was last asked)
/** Could she be seen at world x, z? (in the lens, nearer than 85 m) */
function inView(x, z) {
    const cam = ctx.camera;
    if (Math.hypot(x - cam.position.x, z - cam.position.z) > 85) return false;
    if (fr !== ctx.time) { fr = ctx.time; _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
    // (with a margin all round: the lens turns between this and the picture, and somebody right at its edge went out like a light)
    for (const d of [0, 2.5]) for (const [a, b] of d ? [[d, 0], [-d, 0], [0, d], [0, -d]] : [[0, 0]]) if (_f.containsPoint(_v.set(x + a, 1, z + b))) return true;
    return false;
}
/** Nobody would see p go from where she is to where trip T has her now. */
function unseen(p, T) {
    const t = _t;
    return [p.av.trip, T].every(q => { tripAt(q, t + p.av.ph, _s); const r = p.blk; toWorld(r.x + r.ux * _s.a + r.nx * _s.n, r.z + r.uz * _s.a + r.nz * _s.n, _w); return _s.act === "in" || !inView(_w.x, _w.z); });
}
/** Is this one of the people who are out at this hour? */
export function wanted(p) {
    const N = now(), A = p.av;
    if (N.holy) return false;
<<<<<<< HEAD
    // (which way they go is settled while nobody can see them: also of somebody who is out, but not in this picture. A front claimed a moment after
    //  the town was built left them on the old way here, on the new one on a friend's screen, until they went home)
    if (A.ways && (!p.avOn || !p.vis)) { const w = A.ways.find(x => x.ds.every(openNow)); if (w) { A.trip = w.trip; A.ds = w.ds; } }
=======
    // (which way they go is settled while nobody can see them)
    // (…also of somebody who's out already: a shop opened or shut since she set off. Two friends who came into town at different times
    //  kept her on two different ways for good: `townlaps`)
    if (A.ways) { const w = A.ways.find(x => x.ds.every(openNow)); if (w && w.trip !== A.trip && (!p.avOn || unseen(p, w.trip))) { A.trip = w.trip; A.ds = w.ds; } }
>>>>>>> origin/main
    if (A.at) { const L = N.day === 5 && A.fri ? A.fri : N.day === 6 ? [] : A.at; return L.some(([a, b]) => between(N.h, a, b)) && A.ds.every(openNow); }
    return A.keep < N.share && A.ds.every(openNow);
}
/** Her place at time t, in the town's LOCAL frame → o { x, z, h } (crowd.js's ring walkers' way) + the step she's on. */
export function avenueAt(p, t, o) {
    const r = p.blk, A = p.av; _t = t;
    tripAt(A.trip, t + A.ph, _o);
    o.x = r.x + r.ux * _o.a + r.nx * _o.n; o.z = r.z + r.uz * _o.a + r.nz * _o.n;
    if (A.c) { _o.ha = A.c[0] - _o.a; _o.hn = A.c[1] - _o.n; }
    o.h = Math.atan2(r.ux * _o.ha + r.nx * _o.hn, r.uz * _o.ha + r.nz * _o.hn);
    o.act = _o.act; o.v = _o.v; o.bag = _o.bag; o.n = _o.n; o.a = _o.a;
    return o;
}
/** Before the crowd's step: who's out, and what her hands do. at: { x, z } world of where the clock has her. */
export function avenueTick(p, o, x, z) {
    const way = p.av.trip, hid = o.act === "in", want = p.avOn !== null && ctx.time < p.wantT ? p.want1 : (p.wantT = ctx.time + 0.7 + (p.id % 7) * 0.1, p.want1 = wanted(p));       // (the hour, the doors: about once a second)
    // (she just took another way: o / x / z are still the old one's — whether anybody would see her step out is asked where she'll really be, next time)
    if (p.av.trip !== way && p.avOn !== null) { p.vis = false; return; }
    if (p.avOn === null) p.avOn = want;                              // (she drives into town: they are already there)
    else if (want !== p.avOn && (hid || !(inView(x, z)))) p.avOn = want;
    const was = p.vis;
    p.vis = p.avOn && !hid;
    p.base = o.v; p.phone = o.act === "phone"; p.chat = o.act === "talk";
    p.bagOn = !!o.bag && p.type !== "stroller";
    // the door: she's about to go through it (out of it, or in), near enough to see
    if (p.avOn && o.n < p.blk.glass + 1.3 && (o.act === "walk" || was !== p.vis) && ctx.doors && ctx.doors.open) {
        const c = ctx.camera.position;
        if (Math.abs(x - c.x) < 45 && Math.abs(z - c.z) < 45 && ctx.time - (p.doorT || -9) > 2.5) {
            p.doorT = ctx.time;
            const i = ctx.doors.nearest ? ctx.doors.nearest(x, z, 4) : -1;
            if (i >= 0) ctx.doors.open(i, false, "shopper", { x, z }, { hold: 1.5 });
        }
    }
}
/** (test) the steps of a trip that go through something solid: [[row key, a, n, a', n']]. */
export function blockedSteps(peds) {
    const out = [], seen = new Set();
    for (const p of peds) if (p.av && !seen.has(p.av.trip)) {
        seen.add(p.av.trip); const r = p.blk;
        for (const s of p.av.trip.s) if (s.act === "walk" && s.n0 > r.glass + 0.6 && s.n1 > r.glass + 0.6) {
            const X = (a, n) => r.x + r.ux * a + r.nx * n, Z = (a, n) => r.z + r.uz * a + r.nz * n;
            if (segmentBlocked(X(s.a0, s.n0), Z(s.a0, s.n0), X(s.a1, s.n1), Z(s.a1, s.n1))) out.push([r.key, s.a0, s.n0, s.a1, s.n1].map(v => (typeof v === "number" ? +v.toFixed(1) : v)));
        }
    }
    return out;
}
