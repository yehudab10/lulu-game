// features/athome/leftrows.js — 7.5, "YOU DO THE LEFT.": THE ROWS, in numbers, no three.js (season 2, chapter 7; docs/next/home/cold.md). A line that somebody draws uphill becomes a row of cars that drives exactly that line, wiggles and all; a beat later the same one on the right, dead straight; and with every pair the world tips back a little.
//     x: across the avenue (left is minus) · z: along it, uphill is plus (0: where Ima stands, the lens is beyond her) · meters
//     const P = new Pull({ on })     P.begin(x, z) → the pen's down (which row it is: P.cur) · P.draw(x, z) · P.up() · P.alone(): a row by itself (the button; Platz at her elbow) · P.update(dt) · P.R: the rows { side, i, path, head, state, cars … } · P.cars: all of them { x, z, h, on, hop, row, kind } · P.level: 0 tilted … 1 level (a little beyond, and back) · P.done
//     on: "down" i · "sets" i (the row has the whole of its way: there in COMES seconds) · "stops" i (let go halfway) · "platz" i · "there" row · "tips" n · "level"
// NOTHING CAN BE WRONG: any line leads uphill; whoever lets go halfway goes on from wherever they like.
// THE FIRST LINE IS HERS, and stays hers: every row after it lies down beside it, in the same bends (Hers). So nobody has to cross anybody, and at the end the left side has her handwriting, and the right side Platz's.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
/** rows: on each side · cars: in one row · gap: from one to the next · mouth: how far out their side street comes into the avenue · from: at which z the six of them wait: each one farther down than the one before, and it lies down INSIDE it, so nobody ever has to cross anybody · lane: how far from the middle each row goes by Ima · edge: between here and there a line may lie · side: so much room from car to car, sideways · far: no farther apart than this · most: as fast as this · comes: so many seconds from the end of the line until the first one's there (the sound of it is that long) · beat: Platz's answer · gets: before these rows somebody climbs in (left.js) · own: past so much of the way it finds the rest by itself · idle: nobody draws: Platz moves her elbow (the first time, later) · alone: how long a row by itself is drawn · tips: how long the world takes for one step · ends: where the first car stops, beyond the lens · combs: how long they take to move together */
export const PULL = { rows: 6, cars: 24, gap: 5.1, mouth: 15.2, from: [-46, -53, -60, -67, -74, -81], lane: [16.2, 13.9, 11.6, 9.3, 7.0, 4.7], edge: [-17.2, -1.3], side: 1.95, far: 3.0, most: 34, comes: 1.9, beat: 0.85, own: 0.62, idle: [5, 4], alone: 1.5, tips: 1.7, ends: 26, combs: 1.1, gets: [1, 3] };
/** What leads each row: something one hasn't seen yet */
export const LEADS = ["car", "tow", "nurse", "bus", "sweeper", "hydrant"];
/** A line with its length along it */
class Way {
    constructor(P) { this.P = []; this.S = []; for (const [x, z] of P) this.to(x, z); }
    get len() { return this.S.length ? this.S[this.S.length - 1] : 0; } get end() { return this.P[this.P.length - 1]; }
    to(x, z) { const q = this.end, d = q ? Math.hypot(x - q[0], z - q[1]) : 0; if (q && d < 0.05) return this; this.S.push(this.len + d); this.P.push([x, z]); return this; }
    at(s, o) { const { S, P } = this, n = S.length; if (s <= 0 || n < 2) { const [a, b] = [P[0], P[1] || P[0]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; o.dx = (b[0] - a[0]) / d; o.dz = (b[1] - a[1]) / d; o.x = a[0] + o.dx * s; o.z = a[1] + o.dz * s; return o; } let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } const k = cl((s - S[a]) / (S[b] - S[a] || 1)), p = P[a], q = P[b], d = S[b] - S[a] || 1; o.x = lerp(p[0], q[0], k); o.z = lerp(p[1], q[1], k); o.dx = (q[0] - p[0]) / d; o.dz = (q[1] - p[1]) / d; return o; }
}
/** HER HANDWRITING: the first line, exactly as it was drawn. Every row after it has the same bends and lies beside it, like combed hair; and the more of them there are, the closer they lie, and the flatter. */
class Hers {
    /** P: her line, from the side street to Ima */
    constructor(P, z0) {
        let i = P.findIndex(p => p[1] > z0 + 3.5); if (i < 0) i = P.length - 1; const B = P.slice(Math.max(0, i)).filter(p => p[1] < -7.5); if (B.length < 2) B.push([B[0] ? B[0][0] : -8, -8], [B[0] ? B[0][0] : -8, -7.5]); let n = B.length, mx = 0, mz = 0, a = 0, b = 0; for (const [x, z] of B) { mx += x / n; mz += z / n; } for (const [x, z] of B) { a += (x - mx) * (z - mz); b += (z - mz) ** 2; } const k = b > 1 ? cl(a / b, -0.6, 0.6) : 0; this.mx = mx; let len = 0; const S = B.map((p, i) => (len += i ? Math.hypot(p[0] - B[i - 1][0], p[1] - B[i - 1][1]) : 0)), za = B[0][1], zb = B[n - 1][1];
        // of each point: how far the whole line leans there, how far she's beside that, where it is, and where it would be without any loops
        this.B = B.map(([x, z], i) => { const l = k * (z - mz); return [l, x - mx - l, z, lerp(za, zb, S[i] / (len || 1))]; }); let s = 0; const T = []; for (let i = 1; i < n; i++) { const q = this.B[i], p = this.B[i - 1], dz = Math.max(0.05, Math.abs(q[3] - p[3])); T.push([Math.abs(q[1] - p[1]) / dz, dz]); } T.sort((a, b) => a[0] - b[0]); s = T.length ? T[Math.floor(T.length * 0.85)][0] : 0; this.steep = Math.min(5, s);
        // farther down than she drew: her line once more, the other way round
        const M = this.B.slice(1).reverse().map(([l, d, z, m]) => [l, d, 2 * za - z, 2 * za - m]); this.B = [...M, ...this.B]; this.low = this.B[0][3];
        this.lo = 0; this.hi = 0; for (const [l, d] of this.B) { this.lo = Math.min(this.lo, d); this.hi = Math.max(this.hi, d); } this.ll = Math.min(...this.B.map(q => q[0])); this.lh = Math.max(...this.B.map(q => q[0]));
    }
    /** n rows: how much of her bends there's room for (a), of the lean (b), how far they lie apart (d), and where the outermost one is (x) */
    room(n) { const [L, R] = PULL.edge; if (n < 2) return { a: 1, b: 1, d: PULL.far, x: this.mx }; for (let a = 1; ; a -= 0.02) { const b = 0.35 * Math.min(1, a * 1.5), w = (this.hi - this.lo) * a + (this.lh - this.ll) * b, d = Math.min(PULL.far, (R - L - w) / (n - 1)); if (d >= PULL.side * Math.hypot(1, this.steep * a) || a < 0.05) { const lo = L - this.lo * a - this.ll * b, hi = R - this.hi * a - this.lh * b - d * (n - 1); return { a, b, d, x: cl(this.mx - d * (n - 1) / 2, lo, Math.max(lo, hi)) }; } } }
    /** the whole way of row i, when they lie like that */
    way(i, K, z0, ends) {
        const X = K.x + K.d * i, W = [[-PULL.mouth - 1, z0], [-PULL.mouth, z0]], at = q => [X + q[0] * K.b + q[1] * K.a, lerp(q[3], q[2], K.a)]; let last = null; for (const q of this.B) { const [x, z] = at(q); if (z < z0 + 0.6) continue; const k = lerp(1, ease((z - z0) / 5.5), i ? 1 : cl((1 - K.b) / 0.65)); last = [lerp(-PULL.mouth, x, k), z]; W.push(last); } last ??= [X, z0 + 6]; const [x, z] = last; for (let j = 1; j <= 14; j++) { const k = j / 14; W.push([lerp(x, -PULL.lane[i], ease(k)), lerp(z, 5, k)]); } W.push([-PULL.lane[i], ends]); return W;
    }
}
export class Pull {
    constructor({ on = () => {} } = {}) {
        this.on = on; this.t = 0; this.R = []; this.cars = []; this.cur = null; this.n = 0; this.tips = 0; this.level = 0; this.lv = 0; this.idle = 0; this.elbow = null; this.done = false; this.over = 0; this.hers = null; this.K = null;
        for (const side of [-1, 1]) for (let i = 0; i < PULL.rows; i++) { const z0 = PULL.from[i], r = { side, i, z0, way: new Way([[side * (PULL.mouth + 1), z0], [side * PULL.mouth, z0]]), head: 0, v: 0, state: "waits", lit: 0, w: 0, got: 0, there: false, cars: [] }; for (let c = 0; c < PULL.cars; c++) { const q = { row: r, c, x: side * (PULL.mouth + c * PULL.gap), z: z0, h: 0, on: 0, hop: 0, kind: c === 0 ? LEADS[i] : "car" }; r.cars.push(q); this.cars.push(q); } this.R.push(r); }
        this.L = this.R.slice(0, PULL.rows); this.P = this.R.slice(PULL.rows);
    }
    /** whose turn it is: one after the other, and the next one only when the last one is there (for the button: when Platz's has set off, too, and hers is well on its way: two rows at once, and it's nicely loud) */
    pick(both = false) { for (const r of this.L) { if (r.state === "halts") return r; if (r.state === "waits") { const l = this.L[r.i - 1], p = this.P[r.i - 1]; return r.lit > 0.2 && (!l || (both ? l.there && (p.there || p.state === "comes") || l.state === "comes" && l.w > 1.0 && !PULL.gets.includes(r.i) : l.there)) ? r : null; } if (r.state === "drawn") return null; } return null; }
    begin(x, z, both) { if (this.cur || this.done) return false; const r = this.pick(both); if (!r) return false; const fresh = r.state === "waits"; this.cur = r; r.state = "drawn"; r.w = 0; this.idle = 0; if (fresh) { r.z = r.z0; if (r.i) this.K1 = this.hers.room(r.i + 1); } this.at = [...r.way.end]; if (!fresh && !r.i && x !== undefined) r.way.to(cl(x, ...PULL.edge), z); this.on("down", r.i); return true; }
    /** the pen goes on, to there. The first line: exactly there (a little smoother than a hand is). The others: as far up as that, beside the first one */
    draw(x, z) {
        const r = this.cur; if (!r) return; this.idle = 0; z = cl(z, -110, -6); if (r.i) { r.z = Math.max(r.z, lerp(r.z, z, 0.55)); if (r.z > -8.5) this.up(); return; }
        x = cl(x, ...PULL.edge); const q = this.at; q[0] += (x - q[0]) * 0.55; q[1] += (z - q[1]) * 0.55; const e = r.way.end; if (Math.hypot(q[0] - e[0], q[1] - e[1]) > 0.5) r.way.to(q[0], q[1]); if (q[1] > -8.5) this.up();
    }
    up() { const r = this.cur; if (!r) return; this.cur = null; this.elbow = null; r.got = cl(((r.i ? r.z : r.way.end[1]) - r.z0) / (-8 - r.z0)); if (r.got >= PULL.own) this.finds(r); else { r.state = "halts"; this.on("stops", r.i); } }
    /** …and the rest it finds by itself: up, by Ima, and past */
    finds(r) {
        if (!r.i) { const [x, z] = r.way.end, P = r.way.P, b = P[Math.max(0, P.length - 4)], d = Math.hypot(x - b[0], z - b[1]) || 1, L = Math.max(3, -8 - z), X = -8.4; if (z < -9) for (let i = 1; i <= 14; i++) { const k = i / 14, m = 1 - k; r.way.to(cl(m * m * m * x + 3 * m * m * k * (x + (x - b[0]) / d * L * 0.4) + 3 * m * k * k * X + k * k * k * X, ...PULL.edge), m * m * m * z + 3 * m * m * k * (z + Math.max(0.2, (z - b[1]) / d) * L * 0.4) + 3 * m * k * k * (-8 - L * 0.3) - 8 * k * k * k); } this.hers = new Hers(r.way.P, r.z0); this.K = { ...this.hers.room(1) }; this.K1 = this.K; this.whole = true; }
        r.z = 99; this.sets(r);
    }
    ends(r) { return PULL.ends + (r.i % 3) * 1.7; }
    sets(r) { if (r.side < 0) { this.lays(r); this.P[r.i].due = this.t + PULL.beat; } r.state = "comes"; r.w = 0; this.on("sets", r.i, r.side); }
    /** where the pen is */
    get tip() { const r = this.cur; return !r ? null : r.i ? r.way.end : this.at; }
    /** where a row lies right now. (The first one alone: her own points, untouched; only the end of it is added) */
    lays(r) { const was = r.way.len, W = this.hers.way(r.i, this.K, r.z0, this.ends(r)); if (!r.i && this.K.b === 1) { const own = this.own0 || (this.own0 = r.way.P.slice()), [x, z] = own[own.length - 1]; r.way = new Way(own); for (let j = 1; j <= 14; j++) r.way.to(lerp(x, -PULL.lane[0], ease(j / 14)), lerp(z, 5, j / 14)); r.way.to(-PULL.lane[0], this.ends(r)); } else { const i = W.findIndex(p => p[1] > r.z); r.way = new Way(i < 0 || r.state !== "drawn" && r.state !== "halts" ? W : W.slice(0, Math.max(2, i))); } if (r.state === "there" || r.state === "comes") r.head += r.way.len - was; /* (they stay where they are in the row: counted from the front) */ r.fresh = true; }
    /** Platz's: out of the side street, one corner, and straight up. Along a ruler */
    ruler(r) { const X = PULL.lane[r.i], c = Math.min(4, PULL.mouth - X); if (c > 0.5) { r.way.to(X + c, r.z0); for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 2; r.way.to(X + c - c * Math.sin(a), r.z0 + c * (1 - Math.cos(a))); } } else r.way.to(X, r.z0 + 3); r.way.to(X, this.ends(r)); this.on("platz", r.i); this.sets(r); }
    /** a line of her own accord: the pen goes there and back a little, as a hand does */
    alone(who = "button") { if (this.elbow || this.done || (this.cur && who === "button")) return false; if (!this.cur && !this.begin(undefined, undefined, true)) return false; const r = this.cur; this.elbow = { r, t: 0, a: r.i ? [0, r.z] : [...r.way.end], who }; return true; }
    leads(dt) { const E = this.elbow, r = E.r; if (this.cur !== r) { this.elbow = null; return; } E.t += dt; const k = cl(E.t / PULL.alone), z = lerp(E.a[1], -7.2, k ** 1.15), x = lerp(E.a[0], -7.2, ease(Math.min(1, k * 1.7))) + Math.sin(k * Math.PI * 2 * 1.9) * 4.6 * Math.sin(k * Math.PI) ** 0.7; this.draw(x, z); if (k >= 1 && this.cur === r) this.up(); }
    /** all at once, as it is when nobody has drawn anything (a trial that begins later) */
    all() { for (let i = 0; i < 6000 && !(this.done && this.over > 6); i++) { if (i % 6 === 0) this.alone(); this.update(1 / 30); } }
    update(dt) {
        this.t += dt; this.idle += dt; const { L, P } = this; if (this.elbow) this.leads(dt); else if (!this.done && this.idle > PULL.idle[this.n ? 1 : 0] && (this.pick(true) || this.cur)) { this.on("elbow"); this.alone("platz"); }
        // their lights go on one after the other; two wait at a time
        { let w = 0; for (const r of L) { const on = r.state !== "waits" || w < 2; if (r.state === "waits") w++; r.lit = cl(r.lit + (on && this.t > 0.4 + r.i * 0.35 ? dt / 0.4 : -dt)); } for (const r of P) r.lit = L[r.i].lit; }
        for (const r of P) if (r.due && this.t >= r.due) { r.due = 0; this.ruler(r); }
        // they move together, to make room for the next one
        if (this.K && this.K !== this.K1) { const k = 1 - Math.exp(-dt * 4 / PULL.combs), a = this.K, b = this.K1; let d = 0; for (const q of ["a", "b", "d", "x"]) { d = Math.max(d, Math.abs(b[q] - a[q])); a[q] += (b[q] - a[q]) * k; } if (d < 0.004) this.K = this.K1 = { ...b }; this.moves = true; } if (this.hers) for (const r of L) if (r.i ? r.state === "drawn" || r.state === "halts" || (this.moves && r.state !== "waits") : this.moves) this.lays(r); this.moves = false;
        for (const r of this.R) {
            r.w += dt; const len = r.way.len, whole = r.state === "comes" || r.state === "there", stop = whole ? len : Math.max(0, len - 1.2), left = Math.max(0, stop - r.head), goal = len - this.ends(r); let want = 0; if (r.state === "drawn" || r.state === "halts") want = Math.min(PULL.most, left * 4); else if (r.state === "comes") want = cl((goal - r.head) / Math.max(0.25, PULL.comes - r.w), 9, PULL.most * 1.6); else if (r.state === "there") want = Math.min(PULL.most * 0.6, left * 1.5);
            r.v += cl(want - r.v, -70 * dt, 46 * dt); if (r.v * dt > left) r.v = left / dt; r.head = Math.min(stop, r.head + r.v * dt); if (r.state === "comes" && r.head >= goal) { r.state = "there"; if (!r.there) { r.there = true; this.on("there", r); this.idle = 0; if (r.side > 0) { this.tips++; this.on("tips", this.tips); } } }
        }
        this.n = L.filter(r => r.state === "there" || r.state === "comes").length;
        // the world: only while nobody's drawing does it really move (what one's drawing on doesn't run away from the pen)
        { const all = this.tips >= PULL.rows, to = this.tips / PULL.rows * 0.94, soft = this.cur ? 0.12 : 1; if (all) { this.over += dt; const o = this.over, f = lerp(this.l0 ??= this.level, 1, ease(o / 1.9)); this.level = f + (o > 1.0 ? 0.20 * Math.exp(-(o - 1.0) * 0.75) * Math.sin((o - 1.0) * 2.1) : 0); if (o > 1.9 && !this.done) { this.done = true; this.on("level"); } } else { const d = to - this.level; this.lv += (cl(d * 1.6, 0, 0.16 / PULL.tips * 1.9) * soft - this.lv) * (1 - Math.exp(-dt * 3)); this.level += this.lv * dt; } }
        const o = this.o || (this.o = {}); for (const r of this.R) for (const q of r.cars) {
            const long = r.i === 3 && q.c > 0 ? 3.2 : 0, s = r.head - q.c * PULL.gap - long; r.way.at(s, o); q.x = o.x; q.z = o.z; q.s = s; q.on = r.lit * cl((20.4 - Math.abs(o.x)) / 1.6); const h = Math.atan2(o.dx, o.dz); let d = h - q.h; d = Math.atan2(Math.sin(d), Math.cos(d)); q.h += d * (1 - Math.exp(-dt * 11));
            /* (honking, it hops a little: from the first one back to the last) */ const w = (this.t * 1.05 - q.c * 0.09 + r.i * 0.37 + (r.side > 0 ? 0.5 : 0)) % 1; q.hop = r.state === "waits" || this.done ? 0 : Math.max(0, Math.sin(cl((w < 0 ? w + 1 : w) / 0.24) * Math.PI));
        }
    }
}
