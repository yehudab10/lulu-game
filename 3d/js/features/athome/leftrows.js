// features/athome/leftrows.js — 7.5, "YOU DO THE LEFT.": THE ROWS, in numbers, no three.js (season 2, chapter 7; docs/next/home/cold.md). A line that somebody draws uphill becomes a row of cars that drives exactly that line, wiggles and all; a beat later the same one on the right, dead straight; and with every pair the world tips back a little.
//     x: across the avenue (left is minus) · z: along it, uphill is plus (0: where Ima stands, the lens is beyond her) · meters
//     const P = new Pull({ on })     P.begin(x, z) → the pen's down (which row it is: P.cur) · P.draw(x, z) · P.up() · P.alone(): a row by itself (the button; Platz at her elbow) · P.update(dt) · P.R: the rows { side, i, path, head, state, cars … } · P.cars: all of them { x, z, h, on, hop, row, kind } · P.level: 0 tilted … 1 level (a little beyond, and back) · P.done
//     on: "down" i · "sets" i (the row has the whole of its way: there in COMES seconds) · "stops" i (let go halfway) · "platz" i · "there" row · "tips" n · "level"
// NOTHING CAN BE WRONG: any line leads uphill; whoever lets go halfway goes on from wherever they like.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
/** rows: on each side · cars: in one row · gap: from one to the next · mouth: how far out their side street comes into the avenue · from: at which z the six of them wait, in the order they light up · lane: how far from the middle each row goes by Ima (the small ones and the sweeper inside, so that an upright phone has them in the picture) · wide: how far to the sides a line may go · most: as fast as this · comes: so many seconds from the end of the line until the first one's there (the sound of it is that long) · beat: Platz's answer · own: past so much of the way it finds the rest by itself · idle: nobody draws: Platz moves her elbow (the first time, later) · alone: how long a row by itself is drawn · apart: hammering: no faster than this · tips: how long the world takes for one step · ends: where the first car stops, beyond the lens */
export const PULL = { rows: 6, cars: 24, gap: 5.1, mouth: 15.2, from: [-52, -66, -45, -80, -58, -94], lane: [4.7, 11.6, 7.0, 13.9, 9.3, 16.2], wide: 16.4, most: 34, comes: 1.9, beat: 0.85, own: 0.62, idle: [5, 4], alone: 1.7, apart: 1.0, tips: 1.7, ends: 26 };
/** What leads each row: something one hasn't seen yet */
export const LEADS = ["car", "tow", "nurse", "bus", "sweeper", "hydrant"];
/** A line with its length along it */
class Way {
    constructor(P) { this.P = []; this.S = []; for (const [x, z] of P) this.to(x, z); }
    get len() { return this.S.length ? this.S[this.S.length - 1] : 0; } get end() { return this.P[this.P.length - 1]; }
    to(x, z) { const q = this.end, d = q ? Math.hypot(x - q[0], z - q[1]) : 0; if (q && d < 0.05) return this; this.S.push(this.len + d); this.P.push([x, z]); return this; }
    at(s, o) { const { S, P } = this, n = S.length; if (s <= 0 || n < 2) { const [a, b] = [P[0], P[1] || P[0]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; o.dx = (b[0] - a[0]) / d; o.dz = (b[1] - a[1]) / d; o.x = a[0] + o.dx * s; o.z = a[1] + o.dz * s; return o; } let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const k = cl((s - S[a]) / (S[b] - S[a] || 1)), p = P[a], q = P[b], d = S[b] - S[a] || 1; o.x = lerp(p[0], q[0], k); o.z = lerp(p[1], q[1], k); o.dx = (q[0] - p[0]) / d; o.dz = (q[1] - p[1]) / d; return o; }
}
export class Pull {
    constructor({ on = () => {}, seed = 1 } = {}) {
        this.on = on; this.t = 0; this.R = []; this.cars = []; this.cur = null; this.n = 0; this.tips = 0; this.level = 0; this.lv = 0; this.idle = 0; this.last = -9; this.elbow = null; this.done = false; this.over = 0; this.seed = seed;
        for (const side of [-1, 1]) for (let i = 0; i < PULL.rows; i++) { const z0 = PULL.from[i], r = { side, i, z0, way: new Way([[side * (PULL.mouth + 1), z0], [side * PULL.mouth, z0]]), head: 0, v: 0, state: "waits", lit: 0, w: 0, there: false, cars: [] }; for (let c = 0; c < PULL.cars; c++) { const q = { row: r, c, x: side * (PULL.mouth + c * PULL.gap), z: z0, h: 0, on: 0, ox: 0, hop: 0, kind: c === 0 ? LEADS[i] : "car", y: 0 }; r.cars.push(q); this.cars.push(q); } this.R.push(r); }
        this.L = this.R.slice(0, PULL.rows); this.P = this.R.slice(PULL.rows);
    }
    /** the next one that waits; or, of those whose lights are on, the one next to the pen */
    pick(x, z) { const H = this.L.filter(r => r.state === "halts"); if (H.length) return H[0]; const W = this.L.filter(r => r.state === "waits" && r.lit > 0.2); let b = W[0], d = 1e9; if (x !== undefined) for (const r of W) { const e = Math.hypot(r.side * PULL.mouth - x, r.z0 - z); if (e < d) { d = e; b = r; } } return b || null; }
    begin(x, z) { if (this.cur || this.done) return false; const r = this.pick(x, z); if (!r) return false; const fresh = r.state === "waits"; this.cur = r; r.state = "drawn"; r.w = 0; this.idle = 0; this.last = this.t; this.at = [...r.way.end]; if (!fresh) r.way.to(cl(x, -PULL.wide, PULL.wide), z); this.on("down", r.i); return true; }
    /** the pen goes on, to there. (A little smoother than a hand is, and no smoother than that.) */
    draw(x, z) { const r = this.cur; if (!r) return; this.idle = 0; x = cl(x, -PULL.wide, PULL.wide); z = cl(z, -110, -6); const q = this.at; q[0] += (x - q[0]) * 0.55; q[1] += (z - q[1]) * 0.55; const e = r.way.end; if (Math.hypot(q[0] - e[0], q[1] - e[1]) > 0.5) r.way.to(q[0], q[1]); if (q[1] > -8.5) this.up(); }
    /** how much of the way uphill is drawn */
    got(r) { return cl((r.way.end[1] - r.z0) / (-8 - r.z0)); }
    up() { const r = this.cur; if (!r) return; this.cur = null; this.elbow = null; if (this.got(r) >= PULL.own) this.finds(r); else { r.state = "halts"; this.on("stops", r.i); } }
    /** …and the rest it finds by itself: to its lane, by Ima, and up */
    finds(r) {
        const [x, z] = r.way.end, X = r.side * PULL.lane[r.i], P = r.way.P, b = P[Math.max(0, P.length - 4)], d = Math.hypot(x - b[0], z - b[1]) || 1, L = Math.max(4, (4 - z) * 0.6), ax = x + (x - b[0]) / d * L * 0.6, az = z + Math.max(0.2, (z - b[1]) / d) * L * 0.6; for (let i = 1; i <= 16; i++) { const k = i / 16, m = 1 - k; r.way.to(m * m * m * x + 3 * m * m * k * ax + 3 * m * k * k * X + k * k * k * X, m * m * m * z + 3 * m * m * k * az + 3 * m * k * k * (4 - L * 0.5) + k * k * k * 4); }
        this.sets(r);
    }
    sets(r) { const z1 = PULL.ends + (r.i % 3) * 1.7; r.way.to(r.side * PULL.lane[r.i], z1); let s = r.way.len - (z1 - 0); r.goal = s; r.state = "comes"; r.w = 0; this.on("sets", r.i, r.side); if (r.side < 0) this.P[r.i].due = this.t + PULL.beat; }
    /** Platz's: out of the side street, one corner, and straight up. Along a ruler */
    ruler(r) { const X = PULL.lane[r.i], c = Math.min(4, Math.max(0.5, PULL.mouth - X)); r.way.to(X + c, r.z0); for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 2; r.way.to(X + c - c * Math.sin(a), r.z0 + c * (1 - Math.cos(a))); } this.on("platz", r.i); this.sets(r); }
    /** a line of her own accord: the pen goes there and back a little, as a hand does */
    alone(who = "button") { if (this.elbow || this.done || (this.cur && who === "button") || this.t - this.last < PULL.apart) return false; const c = this.cur; if (!c && !this.begin()) return false; const r = this.cur, a = [...r.way.end]; this.elbow = { r, t: 0, a, who, w: 3.2 + (r.i * 5 % 4), n: 1.1 + (r.i * 3 % 4) * 0.35 }; return true; }
    leads(dt) { const E = this.elbow, r = E.r; if (this.cur !== r) { this.elbow = null; return; } E.t += dt; const k = cl(E.t / PULL.alone), X = -PULL.lane[r.i], e = ease(k), z = lerp(E.a[1], -7.5, k ** 1.15), x = lerp(E.a[0], X, ease(Math.min(1, k * 1.7))) + Math.sin(k * Math.PI * 2 * E.n) * E.w * Math.sin(k * Math.PI); void e; this.draw(x, z); if (k >= 1 && this.cur === r) this.up(); }
    update(dt) {
        this.t += dt; this.idle += dt; const { L, P } = this; if (this.elbow) this.leads(dt); else if (!this.done && this.idle > PULL.idle[this.n ? 1 : 0] && this.t - this.last > PULL.idle[1] && (this.pick() || this.cur)) { this.on("elbow"); this.alone("platz"); }
        // their lights go on one after the other; two wait at a time
        { let w = 0; for (const r of L) { const on = r.state !== "waits" || w < 2; if (r.state === "waits") w++; r.lit = cl(r.lit + (on && this.t > 0.4 + r.i * 0.35 ? dt / 0.4 : -dt)); } for (const r of P) r.lit = L[r.i].lit; }
        for (const r of P) if (r.due && this.t >= r.due) { r.due = 0; this.ruler(r); }
        for (const r of this.R) {
            r.w += dt; const len = r.way.len, stop = r.state === "comes" || r.state === "there" ? len : Math.max(0, len - 1.2), left = Math.max(0, stop - r.head); let want = 0; if (r.state === "drawn" || r.state === "halts") want = Math.min(PULL.most, left * 4); else if (r.state === "comes") want = cl((r.goal - r.head) / Math.max(0.25, PULL.comes - r.w), 9, PULL.most * 1.6); else if (r.state === "there") want = Math.min(PULL.most * 0.6, left * 1.5);
            r.v += cl(want - r.v, -70 * dt, 46 * dt); if (r.v * dt > left) r.v = left / dt; r.head += r.v * dt; if (r.state === "comes" && r.head >= r.goal) { r.state = "there"; if (!r.there) { r.there = true; this.on("there", r); if (r.side > 0) { this.tips++; this.idle = 0; this.on("tips", this.tips); } } }
        }
        this.n = L.filter(r => r.state === "there" || r.state === "comes").length;
        // the world: only while nobody's drawing does it really move (what one's drawing on doesn't run away from the pen)
        { const all = this.tips >= PULL.rows, to = all ? 1 : this.tips / PULL.rows * 0.94, soft = this.cur ? 0.12 : 1; if (all) { this.over += dt; const o = this.over, f = lerp(this.l0 ??= this.level, 1, ease(o / 1.9)); this.level = f + (o > 1.0 ? 0.20 * Math.exp(-(o - 1.0) * 0.75) * Math.sin((o - 1.0) * 2.1) : 0); if (o > 1.9 && !this.done) { this.done = true; this.on("level"); } } else { const d = to - this.level; this.lv += (cl(d * 1.6, 0, 0.16 / PULL.tips * 1.9) * soft - this.lv) * (1 - Math.exp(-dt * 3)); this.level += this.lv * dt; } }
        this.drives(dt);
    }
    drives(dt) {
        const o = this.o || (this.o = {}), C = this.cars; for (const r of this.R) for (const q of r.cars) { const long = r.i === 3 && q.c > 0 ? 3.2 : 0, s = r.head - q.c * PULL.gap - (q.c ? long : 0); r.way.at(s, o); q.tx = o.x; q.z = o.z; q.dx = o.dx; q.dz = o.dz; q.s = s; q.on = r.lit * cl((20.4 - Math.abs(o.x)) / 1.6); }
        // where rows cross they let each other through, one from here, one from there: whoever's in the way is pushed aside, and comes back
        const cell = new Map(), key = (x, z) => Math.floor(x / 5) * 1000 + Math.floor(z / 5); for (const q of C) { q.ox *= Math.exp(-dt * 1.4); q.x = q.tx + q.ox; if (q.on > 0.1) { const k = key(q.x, q.z), a = cell.get(k); if (a) a.push(q); else cell.set(k, [q]); } }
        for (let it = 0; it < 3; it++) for (const q of C) if (q.on > 0.1) { const a = Math.floor(q.x / 5), b = Math.floor(q.z / 5); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const L = cell.get((a + i) * 1000 + b + j); if (L) for (const p of L) if (p.row !== q.row && p.tx * 1e3 + p.c < q.tx * 1e3 + q.c) { const dx = q.x - p.x, dz = q.z - p.z, k = 1 - Math.hypot(dx / 2.35, dz / 4.9); if (k > 0) { const s = (dx >= 0 ? 1 : -1) * k * 1.1; q.ox += s * 0.5; p.ox -= s * 0.5; q.x += s * 0.5; p.x -= s * 0.5; } } } }
        for (const q of C) { q.x = cl(q.x, -17.6 - 60 * (q.on < 1), 17.6 + 60 * (q.on < 1)); const h = Math.atan2(q.dx, q.dz); let d = h - q.h; d = Math.atan2(Math.sin(d), Math.cos(d)); q.h += d * (1 - Math.exp(-dt * 11)); /* (honking, it hops a little: from the first one back to the last) */ const w = (this.t * 1.05 - q.c * 0.09 + q.row.i * 0.37 + (q.row.side > 0 ? 0.5 : 0)) % 1; q.hop = q.row.state === "waits" || this.done ? 0 : Math.max(0, Math.sin(cl((w < 0 ? w + 1 : w) / 0.24) * Math.PI)); }
    }
}
