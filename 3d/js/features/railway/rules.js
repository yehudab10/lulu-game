// features/railway/rules.js — 🚂 the model railway, pure (no three.js, no DOM): the track, a train on it, the people who want to get somewhere, a day of it.
// The track is two loops that meet at both ends: from the left end (J0) the outer or the inner way over the top to the right end (J1), from there the inner or the
// outer way along the bottom back. Trains only go forward (clockwise). A set of points at each end picks the way; a platform is halfway along each of the four.
//
//      MOUNTAIN  ── 0 ──        points[0] at J0: 0 or 1       points[1] at J1: 3 or 2
//    J0  VILLAGE ── 1 ──  J1
//        LAKE    ── 2 ──        the inner ways are shorter and their corners are tight: too fast there and she's off the rails
//      FACTORY   ── 3 ──
export const BW = 1.5, BD = 0.85, GAUGE = 0.034;          // the board; metres, x to the right, z to the front
export const VMAX = 0.52, GRIP = 1.95, CAR = 0.112, DAY = 120, DWELL = 1.0, SEATS = [0, 4, 10];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), N = 160;
/** One way from an end to the other: straight up from the end, a corner, along, a corner, straight down. */
function way(z, r, back) {
    const X = 0.63, P = [], s = Math.sign(z), h = Math.abs(z), seg = (x0, z0, x1, z1) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.004)); for (let i = 0; i < n; i++) P.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); }, arc = (cx, a0, a1) => { const n = Math.ceil(Math.abs(a1 - a0) * r / 0.004); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + Math.cos(a) * r, s * (h - r) + s * Math.sin(a) * r]); } };
    seg(-X, 0, -X, s * (h - r)); arc(-X + r, Math.PI, Math.PI / 2); seg(-X + r, z, X - r, z); arc(X - r, Math.PI / 2, 0); seg(X, s * (h - r), X, 0); P.push([X, 0]); if (back) P.reverse();
    // even steps
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = L[L.length - 1], pts = []; for (let k = 0, i = 0; k <= N; k++) { const d = len * k / N; while (i < L.length - 2 && L[i + 1] < d) i++; const q = (d - L[i]) / (L[i + 1] - L[i] || 1); pts.push([P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + (P[i + 1][1] - P[i][1]) * q]); }
    const c1 = Math.max(0, h - r), c2 = c1 + r * Math.PI / 2; return { len, pts, r, tight: d => (d > c1 && d < c2) || (len - d > c1 && len - d < c2) };
}
export const WAYS = [way(-0.33, 0.2, false), way(-0.105, 0.09, false), way(0.105, 0.09, true), way(0.33, 0.2, true)];
export const NAMES = ["Mount Kugel", "Lower Kugel", "Lake Kneidel", "The Pickle Works"], COLORS = ["#8E44AD", "#E53935", "#1E88E5", "#43A047"];
export const nextWay = (e, pts) => (e < 2 ? (pts[1] ? 2 : 3) : pts[0] ? 1 : 0);
/** Where on the board: way e, s metres along → [x, z, dx, dz]. */
export function at(e, s) { const W = WAYS[e], k = clamp(s / W.len, 0, 1) * N, i = Math.min(N - 1, k | 0), q = k - i, a = W.pts[i], b = W.pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [a[0] + dx * q, a[1] + dz * q, dx / l, dz / l]; }

export class Train {
    constructor(e = 3, s = 0.1) { this.e = e; this.s = s; this.v = 0; this.back = [e < 2 ? 3 : 0]; this.pts = [0, 0]; this.cars = 1; this.on = []; this.stop = 0; this.off = 0; this.lean = 0; this.served = false; this.run = 0; }
    /** The middle of car k (0 = the engine), behind her nose on the way she came. */
    spot(k) { let e = this.e, s = this.s - 0.05 - k * CAR, i = 0; while (s < 0 && i < this.back.length) { e = this.back[i++]; s += WAYS[e].len; } return [e, Math.max(0, s)]; }
    /** Where she'd stand if the lever were let go now. */
    coast() { return this.v * this.v / (2 * this.brake); }
    get brake() { return 0.42 - (this.cars - 1) * 0.045; }
    get mid() { return WAYS[this.e].len / 2 + 0.05 + (this.cars * CAR) / 2; }          // (her nose, when the train is in the middle of the platform)
    /** One step. → null | { off } | { at: way, miss: metres from the mark } | { join: way } */
    step(dt, go) {
        if (this.off > 0) { this.off -= dt; if (this.off <= 0) { this.off = 0; this.lean = 0; this.v = 0; return { up: true }; } return null; }
        if (this.stop > 0) { this.stop = Math.max(0, this.stop - dt); return null; }
        this.v = go ? Math.min(VMAX, this.v + 0.34 * dt) : Math.max(0, this.v - this.brake * dt); let W = WAYS[this.e], r = null; const d = this.v * dt; this.s += d; this.run += d;
        if (this.s >= W.len) { this.s -= W.len; this.back.unshift(this.e); this.back.length = Math.min(3, this.back.length); this.e = nextWay(this.e, this.pts); this.served = false; W = WAYS[this.e]; r = { join: this.e }; }
        const g = W.tight(this.s) ? this.v * this.v / W.r / GRIP : 0; this.lean = clamp(this.lean + (g > 1 ? (g - 1) * 8 : -2.2) * dt, 0, 1); if (this.lean >= 1) { this.v = 0; this.off = 3.6; return { off: true }; }
        const miss = this.s - this.mid; if (!go && !this.served && this.v < 0.02 && Math.abs(miss) < 0.14) { this.v = 0; this.served = true; this.stop = DWELL; return { at: this.e, miss }; }
        return r;
    }
}
/** Two trains touching? (any car of one against any of the other) */
export function touch(A, B, r = 0.062) { for (let i = 0; i <= A.cars; i++) { const [e, s] = A.spot(i), a = at(e, s); for (let j = 0; j <= B.cars; j++) { const [f, t] = B.spot(j), b = at(f, t); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < r) return [i, j]; } } return null; }

/** A day on the line. rnd: 0..1. `act(…)` answers go out as a list of things that happened. */
export class Day {
    constructor(rnd = Math.random, solo = true) { this.rnd = rnd; this.solo = solo; this.t = 0; this.me = new Train(3, 0.35); this.wait = [null, null, null, null]; this.next = 0.6; this.n = 0; this.perfect = 0; this.missed = 0; this.falls = 0; this.other = null; this.over = false; this.k = 0; }
    who() { const free = [0, 1, 2, 3].filter(i => !this.wait[i] && !(this.me.stop > 0 && this.me.e === i)); if (!free.length) return; const a = free[(this.rnd() * free.length) | 0], b = (a + 1 + ((this.rnd() * 3) | 0)) % 4; this.wait[a] = { to: b, t: 0, id: ++this.k, look: (this.rnd() * 5) | 0 }; return a; }
    /** The house's own train: comes out at noon, takes turns, keeps its distance (so a bump is hers). */
    drive(dt) {
        const o = this.other, m = this.me; if (o.off > 0) { o.off -= dt; if (o.off <= 0) { o.off = 0; const e = m.e < 2 ? 3 : 0; o.e = e; o.s = 0.4; o.back = [e < 2 ? 3 : 0]; o.v = 0; } return; }
        const W = WAYS[o.e], left = W.len - o.s; let want = 0.2; const [te, ts] = m.spot(m.cars), n = nextWay(o.e, o.pts); let gap = te === o.e && ts > o.s ? ts - o.s : te === n ? left + ts : 9; if (m.e === o.e && ts < o.s && m.s > o.s) gap = 0;
        if ((m.e < 2) === (o.e < 2) && m.e !== o.e && left < 0.3 && WAYS[m.e].len - m.s < 0.42 + m.v * 0.5) gap = Math.min(gap, left - 0.12); if (m.back.length && te !== m.e && left < 0.25) gap = Math.min(gap, left - 0.12);
        if (gap < 0.2) want = 0; o.v += clamp(want - o.v, -0.5 * dt, 0.2 * dt); o.v = Math.max(0, o.v); o.s += o.v * dt; if (o.s >= W.len) { o.s -= W.len; o.back.unshift(o.e); o.back.length = Math.min(3, o.back.length); o.e = n; o.pts = [this.rnd() < 0.5 ? 1 : 0, this.rnd() < 0.5 ? 1 : 0]; }
    }
    step(dt, go) {
        const out = [], m = this.me; if (this.over) return out; this.t += dt; if (this.t >= DAY) { this.over = true; out.push({ k: "over" }); return out; }
        if ((this.next -= dt) <= 0) { this.next = 4.6 - 2.2 * Math.min(1, this.t / 80); const a = this.who(); if (a != null) out.push({ k: "new", at: a }); }
        for (let i = 0; i < 4; i++) { const w = this.wait[i]; if (w && (w.t += dt) > 38) { this.wait[i] = null; this.missed++; out.push({ k: "left", at: i, w }); } }
        const cars = SEATS.filter(q => this.n >= q).length; if (cars > m.cars && m.v < 0.02 && !m.off) { m.cars = cars; out.push({ k: "car" }); }
        if (this.solo && !this.other && this.t > DAY * 0.4 && !m.off) { const o = this.other = new Train(m.e < 2 ? 3 : 0, 0.4); o.cars = 1; out.push({ k: "noon" }); } if (this.solo && this.other) this.drive(dt);
        const r = m.step(dt, go); if (r && r.off) { this.falls++; out.push({ k: "off" }); } if (r && r.up) out.push({ k: "up" }); if (r && r.join != null) out.push({ k: "join", at: r.join });
        if (r && r.at != null) { const e = r.at, off = m.on.filter(w => w.to === e); m.on = m.on.filter(w => w.to !== e); this.n += off.length; let on = null; const w = this.wait[e]; if (w && m.on.length < m.cars) { m.on.push(w); this.wait[e] = null; on = w; } const sweet = Math.abs(r.miss) < 0.022 && !!(off.length || on); if (sweet) { this.perfect++; m.stop *= 0.45; } if (!off.length && !on) m.stop = 0.15; out.push({ k: "stop", at: e, off, on, sweet, full: !!w && !on }); }
        if (this.other && !m.off && !this.other.off) { const c = touch(m, this.other); if (c) out.push(...this.bump(c)); }
        return out;
    }
    bump() { this.me.v = 0; this.me.off = 3.2; this.falls++; if (this.solo && this.other) { this.other.off = 3; this.other.v = 0; } return [{ k: "bump" }]; }
    /** 8 in the morning to 6 in the evening. */
    clock() { const m = 480 + Math.min(1, this.t / DAY) * 600, h = Math.floor(m / 60); return `${(h + 11) % 12 + 1}:${String(Math.floor(m % 60 / 10) * 10).padStart(2, "0")}`; }
}

// ── for a friend's screen: [way, mm along, mm/s, points, cars, colors on board, off 0/1, n] ──
export const wire = (T, n) => [T.e, Math.round(T.s * 1000), Math.round(T.v * 1000), T.pts[0] | T.pts[1] << 1, T.cars, T.on.map(w => w.to).join(""), T.off > 0 ? 1 : 0, n];
export function wireOk(w) { return Array.isArray(w) && w.length === 8 && [0, 1, 2, 3, 4, 6, 7].every(i => Number.isInteger(w[i]) && w[i] >= 0) && w[0] < 4 && w[1] <= 2500 && w[2] <= 1000 && w[3] < 4 && w[4] >= 1 && w[4] <= 3 && w[6] < 2 && w[7] < 1000 && typeof w[5] === "string" && /^[0-3]{0,3}$/.test(w[5]); }
/** A friend's train as it was said, then on by itself; small corrections are run out, big ones are jumped. */
export class Ghost {
    constructor() { this.T = new Train(0, 0.2); this.T.off = 0; this.n = 0; this.seen = false; }
    hear(w, late = 0.12) {
        const T = this.T; T.pts = [w[3] & 1, w[3] >> 1]; T.cars = w[4]; T.on = [...w[5]].map(c => ({ to: +c })); this.n = w[7]; this.off = !!w[6]; T.v = w[2] / 1000; let e = w[0], s = w[1] / 1000 + T.v * late; if (s >= WAYS[e].len) { s -= WAYS[e].len; e = nextWay(e, T.pts); }
        const d = e === T.e ? s - T.s : 9; if (!this.seen || Math.abs(d) > 0.3) { if (e !== T.e) { T.back.unshift(T.e); if ((T.back[0] < 2) === (e < 2)) T.back[0] = e < 2 ? 3 : 0; T.back.length = Math.min(3, T.back.length); T.e = e; } T.s = s; this.fix = 0; } else this.fix = d; this.seen = true;
    }
    step(dt) { const T = this.T, c = this.fix ? clamp(this.fix, -0.25 * dt, 0.25 * dt) : 0; this.fix = (this.fix || 0) - c; T.s = Math.max(0, T.s + (this.off ? 0 : T.v * dt) + c); if (T.s >= WAYS[T.e].len) { T.s -= WAYS[T.e].len; T.back.unshift(T.e); T.back.length = Math.min(3, T.back.length); T.e = nextWay(T.e, T.pts); } }
}
/** Somebody who can drive (the tests; `slip` = how late the lever is let go, metres). */
export function driver(slip = 0, limit = 0.4, rnd = Math.random) {
    let e0 = -1, sl = 0; return D => {
        const m = D.me; if (e0 !== m.e) { e0 = m.e; sl = (rnd() * 2 - 1) * slip; } const want = i => m.on.some(w => w.to === i) || (D.wait[i] && m.on.length < m.cars) ? 1 : 0, score = i => (m.on.some(w => w.to === i) ? 3 : 0) + (D.wait[i] && m.on.length < m.cars ? 2 : 0);
        const j = m.e < 2 ? 1 : 0, A = j ? 3 : 0, B = j ? 2 : 1; m.pts[j] = score(B) >= score(A) && score(B) > 0 || (!score(A) && !score(B)) ? 1 : 0;
        const left = WAYS[m.e].len - m.s, nx = nextWay(m.e, m.pts), slow = m.e === 1 || m.e === 2 || (left < 0.25 && (nx === 1 || nx === 2)), v = slow ? limit : VMAX, o = D.other; if (o && !o.off) { const [f, t] = o.spot(o.cars); if (f === m.e && t > m.s && t - m.s < 0.12 + m.coast()) return false; if (f === nx && left + t < 0.14 + m.coast()) return false; }
        if (m.v < 0.02 && !m.stop) return !(!m.served && want(m.e) && Math.abs(m.s - m.mid) < 0.14); if (want(m.e) && !m.served && m.s < m.mid + 0.14) return m.s + m.coast() < m.mid + sl - 0.004 && m.v < v; return m.v < v;
    };
}
