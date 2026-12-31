// features/athome/ribbon.js — A BOW, TIED WITH ONE FINGER (season 2, chapter 6: 6.3; docs/next/home/yourturn.md). Only the arithmetic, no picture and no input: ribbonlook.js draws it, bow.js puts a finger on it.
// FIRST IT LIES IN ITS STREET: the first touch, wherever it is, has it off the table (u 0 … 1: the glue lets go from the finger outward, and both ends swing round to her). The same finger simply goes on.
// A BOW IS ONE LINE. Lay a ribbon down as a U. Cross its two ends, and pull its middle down over the crossing: two ears. It doesn't matter which of the two comes first, both ways lead to the same bow, and nothing is ever cut or swapped on the way. So all of it is three numbers:
//     c crossed 0 … 1 · m the middle pulled down over it 0 … 1 (that's the loops) · t pulled tight 0 … 1 (a little: large and floppy, a lot: small and smart)
//     const T = new Tie({ on })       T.grab(x, z) · T.drag(x, z) · T.drop() · T.tap(x, z) · T.flick("left" | "right" | "up" | "down" | "press") (stick and button) · T.update(dt)
//         T.strain: 0 … 1, how much it's stretched just before it gives way · T.P: the line, N nodes { x, y, z, w: how wide, e: how far it stands on its edge 0 … 1, k: how much of it has left its street }, in the board's meters · T.tied · T.state → [c, m, t] (the window has the same line, half a second later)
//     on(what, how): "off" · "pop" (one drop of glue) · "take" · "cross" · "loop" · "taut" (pulled before there's anything to pull tight: it hums, and it's remembered) · "tight" · "self" (she does it herself)
// ANY ORDER, ANY HAND. An end taken across, the middle taken down, a ring drawn with one end, a tap: it's always a step nearer. Whoever does nothing, only holds or only pulls the wrong way: she ties it while telephoning (WAIT).
export const N = 73, HALF_N = 36;
/** where it's tied (x, z on the board; the Parkway's middle is z 0.385) · how wide it is */
export const AT = { x: 0, z: 0.64 }, WIDE = 0.2;
/** seconds: calm: between two taps (an earlier one's remembered: one wants to see what one's done) · nothing · a hand that holds and gets nowhere · from one step of her own to the next · how long a step of her own takes */
export const WAIT = { idle: 4.5, held: 2.6, next: 0.7, step: 0.85, calm: 0.5 };
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k));
/** how far one has to pull (meters of table) till it gives way */
const GIVES = 0.17;
/** The right half of the line, from the middle to the end, eight points each [x, z] from the crossing (z minus: away from us), and how much of an edge it stands on. open: a U · over: the ends crossed · hump: the middle down, the ends not yet crossed · bow · smart: the bow pulled tight */
const LINES = {
    open: [[0, -0.255], [0.15, -0.255], [0.30, -0.245], [0.405, -0.16], [0.42, -0.02], [0.405, 0.12], [0.365, 0.24], [0.30, 0.33]],
    over: [[0, -0.30], [0.14, -0.29], [0.28, -0.21], [0.30, -0.09], [0.16, 0.0], [-0.02, 0.07], [-0.20, 0.18], [-0.35, 0.31]],
    hump: [[0, 0.03], [0.07, -0.14], [0.20, -0.27], [0.34, -0.25], [0.42, -0.10], [0.42, 0.07], [0.375, 0.21], [0.30, 0.32]],
    bow: [[0, 0.015], [0.15, -0.11], [0.33, -0.19], [0.47, -0.10], [0.36, 0.035], [0.02, 0.02], [-0.16, 0.15], [-0.32, 0.31]],
    smart: [[0, 0.01], [0.12, -0.10], [0.25, -0.165], [0.345, -0.085], [0.25, 0.03], [0.015, 0.015], [-0.20, 0.15], [-0.42, 0.33]],
}, EDGE = { open: [0, 0, 0.35, 0.65, 0.35, 0.1, 0.06, 0.10], over: [0.55, 0.6, 0.75, 0.75, 0.35, 0.05, 0.08, 0.10], hump: [0.75, 0.55, 0.75, 0.75, 0.5, 0.2, 0.08, 0.10], bow: [0.1, 0.55, 0.8, 0.9, 0.7, 0.15, 0.18, 0.14], smart: [0.05, 0.6, 0.85, 0.95, 0.75, 0.1, 0.15, 0.12] };
for (const [k, f] of [["over", 0.95], ["bow", 0.88], ["smart", 0.88]]) LINES[k] = LINES[k].map(p => p.map(v => v * f));          // (it's about as long tied as it was lying there: nobody sees it grow)
/** in its street: straight, as long as the board's wide there */
const LIES = { half: 1.09, z: 0.385, y: 0.006 };
const spline = (Q, j, u, i) => { const a = Q[Math.max(0, j - 1)][i], b = Q[j][i], c = Q[Math.min(7, j + 1)][i], d = Q[Math.min(7, j + 2)][i], v = u * u; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * v + (3 * b - a - 3 * c + d) * v * u); };
/** the line for three numbers, evenly spaced along itself → out[N] { x, y, z, w, e, s } */
export function line(c, m, t, out = Array.from({ length: N }, () => ({}))) {
    const L = LINES, W = [(1 - c) * (1 - m), c * (1 - m), (1 - c) * m, c * m * (1 - t), c * m * t], K = ["open", "over", "hump", "bow", "smart"], Q = [], taut = t * (1 - c * m);
    for (let j = 0; j < 8; j++) { let x = 0, z = 0, e = 0; K.forEach((k, i) => { x += W[i] * L[k][j][0]; z += W[i] * L[k][j][1]; e += W[i] * EDGE[k][j]; }); if (j === 0) x = 0; const pull = taut * (j / 7); Q.push([x * (1 + 0.16 * pull), z + 0.05 * pull, e * (1 - 0.6 * taut)]); }
    // evenly along itself: first finely, then N of them
    const M = 140, F = line.F || (line.F = Array.from({ length: M + 1 }, () => [0, 0, 0, 0])); let l = 0; for (let k = 0; k <= M; k++) { const a = k / M * 7, j = Math.min(6, Math.floor(a)), u = a - j, f = F[k], x = spline(Q, j, u, 0), z = spline(Q, j, u, 1); if (k) l += Math.hypot(x - F[k - 1][0], z - F[k - 1][1]); f[0] = x; f[1] = z; f[2] = cl(spline(Q, j, u, 2)); f[3] = l; }
    let k = 0; const bow = c * m; for (let i = 0; i <= HALF_N; i++) { const s = i / HALF_N * l; while (k < M - 1 && F[k + 1][3] < s) k++; const a = F[k], b = F[k + 1], u = cl((s - a[3]) / ((b[3] - a[3]) || 1)), x = mix(a[0], b[0], u), z = mix(a[1], b[1], u), e = mix(a[2], b[2], u), r = Math.hypot(x, z), near = Math.exp(-((r / 0.085) ** 2)), pinch = 1 - near * bow * (0.45 + 0.35 * t), q = i / HALF_N, w = WIDE * mix(1, 0.74, cl(c + m + 0.4 * t)) * pinch;
        // what lies over what: the middle band on top, the right end under the left one; the tips turn up a little
        const over = 0.012 + near * (q < 0.08 ? 0.055 * m : 0), tip = 0.022 * ease((q - 0.78) / 0.22), ear = 0.05 * bow * (0.4 + 0.6 * t) * ease((r - 0.08) / 0.25) * (q < 0.72 ? 1 : 0) + 0.025 * cl(m + c) * ease((r - 0.1) / 0.3) * (q < 0.7 ? 1 : 0);
        for (const g of i ? [1, -1] : [1]) { const o = out[HALF_N + g * i]; o.x = AT.x + g * x; o.z = AT.z + z; o.e = e; o.w = w; o.y = over + tip + ear + (g > 0 ? 0 : Math.exp(-((r / 0.14) ** 2)) * c * mix(0.046, 0.020, m) * ease((q - 0.35) / 0.2)) + w / 2 * Math.sin(e * Math.PI / 2) * 0.96; o.s = g * q; } }
    return out;
}
export class Tie {
    constructor({ on = () => {} } = {}) { Object.assign(this, { on, c: 0, m: 0, t: 0, u: 0, U: 0, i0: HALF_N, pops: 0, vc: 0, vm: 0, vt: 0, C: 0, M: 0, T: 0, hold: null, idle: 0, tries: 0, taut: false, pulled: 0, tied: false, own: null, then: null, calm: 0, time: 0, crooked: 0, pace: 1, strain: 0, pull: 0 }); this.G = this.lies(line(0, 0, 0)); this.P = this.G.map(g => ({ ...g, vx: 0, vy: 0, vz: 0 })); }
    /** still in its street, or how much of it is */
    lies(G) { if (this.u >= 1) { for (const g of G) g.k = 1; return G; } const far = Math.max(this.i0, N - 1 - this.i0); let n = 0; G.forEach((g, i) => { const k = ease(this.u * 1.7 - 0.7 * Math.abs(i - this.i0) / far); g.k = k; if (k > 0.05) n++; const x = (i / (N - 1) * 2 - 1) * LIES.half; g.x = mix(x, g.x, k); g.z = mix(LIES.z, g.z, k); g.y = mix(LIES.y, g.y, k) + 0.10 * Math.sin(Math.PI * k); g.w = mix(WIDE, g.w, k); g.e = g.e * k; }); const p = Math.floor(n / 7); while (this.pops < p) this.on("pop", this.pops++); return G; }
    off(i = HALF_N) { if (this.U) return false; this.U = 1; this.i0 = i; this.on("off"); return true; }
    get state() { return [this.c, this.m, this.t]; }
    /** which node is nearest to there; the two ends and the middle are the easiest to get hold of */
    near(x, z) { let b = 0, d = 1e9; this.P.forEach((p, i) => { const s = Math.abs(p.s), q = Math.hypot(p.x - x, p.z - z) - (s > 0.86 ? 0.05 : 0) - (this.m < 1 && s < 0.12 ? 0.04 : 0); if (q < d) { d = q; b = i; } }); return b; }
    /** an end, or what's between the ends */
    grab(x, z) { this.idle = 0; if (this.own) return false; const i = this.near(x, z), p = this.P[i], took = !this.U, end = Math.abs(p.s) > 0.62; this.off(i); this.hold = { i, end, g: Math.sign(p.s) || 1, dx: p.x - x, dz: p.z - z, x: p.x, z: p.z, x0: p.x, z0: p.z, c0: this.C, m0: this.M, t0: this.T, got: 0, v: 0, s: 0, still: 0, far: 0, took }; this.on("take", i); return true; }
    drag(x, z) { const h = this.hold; if (!h) return; this.idle = 0; h.nx = x + h.dx; h.nz = z + h.dz; h.dx *= 0.94; h.dz *= 0.94; }
    /** what a hand that has got from there to here has made of it */
    reads(h) {
        // (an end: which side of the ribbon it lay on when nothing was crossed yet. Outward, for an end that's across, is the other way)
        const side = h.end ? h.g * (h.c0 > 0.5 ? -1 : 1) : Math.sign(h.x0 - AT.x) || 1, dx = h.x - h.x0, dz = h.z - h.z0, inward = -dx * side, before = this.C + this.M + this.T;
        if (h.end) { if (h.c0 < 1) this.C = Math.max(this.C, cl(h.c0 + (inward - 0.03) / 0.34)); /* (over, and then up and round: the same finger makes the loops too) */ if (this.C > 0.9 && this.M < 1) { h.up = Math.max(h.up ?? h.z, h.z); this.M = Math.max(this.M, cl(h.m0 + (h.up - h.z - 0.03) / 0.26)); } }
        else if (h.m0 < 1) this.M = Math.max(this.M, cl(h.m0 + (dz - 0.02) / 0.24));
        const out = h.end ? Math.max(-inward, 0) + (h.c0 >= 1 ? Math.max(dz, 0) * 0.6 : 0) : Math.max(-inward, h.m0 >= 1 ? -dz * 0.7 : 0, 0), full = h.c0 >= 1 && h.m0 >= 1; h.out = Math.max(h.out || 0, out); /* (the last bit gets heavy: it stretches and hardly gets any tighter, and then it gives way with a jerk, all at once) */ if (full) { const q = cl((h.out - 0.02) / GIVES); this.pull = q; this.T = Math.max(this.T, cl(h.t0 + 0.30 * q * this.speed(h))); if (q >= 1) { this.T = Math.max(this.T, h.t0 + this.speed(h)); this.T = Math.min(1, this.T); this.vt += 9; this.hold = null; this.tries = 0; } } else h.taut = cl((out - 0.03) / 0.22);
        h.far = Math.max(h.far, Math.hypot(dx, dz)); if (this.C + this.M + this.T > before + 1e-3) { h.still = 0; h.got += this.C + this.M + this.T - before; }
    }
    drop() {
        const h = this.hold; if (!h) return; this.hold = null; this.idle = 0; const was = this.tries; if (h.far < 0.03) return this.later(() => this.tap(h.x0, h.z0), h.took);
        // (a third of the way is all of the way; and nobody has to be exact: the second time in a row that nothing came of it, she helps)
        if (this.C > h.c0) this.C = this.C > 0.32 ? 1 : 0; if (this.M > h.m0) this.M = this.M > 0.32 ? 1 : 0; if (h.taut > 0.5) { this.pulled = Math.max(this.pulled, this.speed(h)); this.taut = true; this.on("taut", this.pulled); }
        if (this.T > h.t0) this.T = this.T > 0.02 ? Math.max(this.T, this.speed(h)) : h.t0; this.tries = this.C > h.c0 || this.M > h.m0 || this.T > h.t0 ? 0 : was + 1; if (this.tries > 1) { this.tries = 0; this.next(true); }
    }
    /** while it's still coming off the table, one more thing is remembered. (A tap or the button that took it off was that, and nothing else; a stick that says where to has said it) */
    later(f, first) { if (this.u >= 1 && this.time >= this.calm) return f(); if (!first) this.then = f; }
    /** gently: large and floppy · quickly: small and smart. (It's the thumb's speed that counts, not the ribbon's: pace says how many meters of table a thumb covers, compared with upright) */
    speed(h) { return mix(0.22, 1, cl((h.v / this.pace - 0.25) / 0.85)); }
    tap(x, z) { this.idle = 0; if (this.own) return; if (this.time < this.calm) return this.later(() => this.tap(x, z)); this.calm = this.time + WAIT.calm; const end = Math.abs(this.P[this.near(x, z)].s) > 0.62; if (end && this.C < 1) this.C = 1; else if (!end && this.M < 1) this.M = 1; else return this.next(false); this.on("tap"); }
    /** the stick, one flick: left, right: the ends go over (and when they are, pull) · down, up: the middle · the button: whatever comes next */
    flick(d) { this.idle = 0; if (this.own || this.hold) return; if (this.u >= 1 && this.time < this.calm) return this.later(() => this.flick(d)); if (this.u < 1) { const first = this.off(); return this.later(() => this.flick(d), first && d === "press"); } this.calm = this.time + WAIT.calm; const side = d === "left" || d === "right"; if (d !== "press" && (side ? this.C < 1 : this.M < 1)) { if (side) this.C = 1; else this.M = 1; this.on("tap"); } else this.next(false); }
    /** the next step by itself. hers: it's Lulu who does it, not the player */
    next(hers) { if (this.U < 1) this.off(); else if (this.C < 1) this.C = 1; else if (this.M < 1) this.M = 1; else this.T = Math.min(1, this.T + (this.T < 0.2 ? 0.5 : 0.25)); if (hers) { this.on("self"); this.own = { t: 0 }; this.crooked = Math.min(1, this.crooked + 0.34); } else this.on("tap"); }
    update(dt) {
        dt = Math.min(dt, 0.05); this.time += dt; const h = this.hold; if (this.U) this.u = Math.min(1, this.u + dt / 0.6); if (this.then && this.u >= 1 && this.time >= this.calm) { const f = this.then; this.then = null; f(); }
        if (h) { if (h.nx !== undefined) { const v = Math.hypot(h.nx - h.x, h.nz - h.z) / dt; h.s += (Math.min(v, 6) - h.s) * (1 - Math.exp(-dt / 0.07)); h.v = Math.max(h.v * Math.exp(-dt * 1.2), h.s); h.x = h.nx; h.z = h.nz; } h.still += dt; this.reads(h); if (h.still > WAIT.held && !this.tied) { this.hold = null; this.tries = 0; this.next(true); } }
        else if (!this.tied) { this.idle += dt; if (this.idle > WAIT.idle) { this.next(true); this.idle = WAIT.idle - WAIT.next - WAIT.step; } }
        if (this.own && (this.own.t += dt) > WAIT.step) this.own = null; if (this.C >= 1 && this.M >= 1 && this.taut && this.T < this.pulled && !this.hold) this.T = this.pulled;          // (pulled before it was a bow: now that it's one, it goes tight by itself)
        const s0 = [this.c, this.m], H = this.hold, go = (k, v, to, w, z, d) => { this[v] += (w * w * (to - this[k]) - 2 * z * w * this[v]) * d; this[k] += this[v] * d; }; for (let i = 0; i < 2; i++) { const d = dt / 2; go("c", "vc", this.C, H ? 26 : 11, H ? 1 : 0.62, d); go("m", "vm", this.M, H ? 26 : 11, H ? 1 : 0.58, d); go("t", "vt", Math.max(this.T, H && H.taut || 0), H ? 24 : 16, 0.5, d); }
        const [c, m, t] = this.state; if (s0[0] < 0.5 && c >= 0.5) this.on("cross"); if (s0[1] < 0.6 && m >= 0.6) this.on("loop"); if (!this.tied && c > 0.85 && m > 0.85 && this.T > 0.15 && t > this.T * 0.7 && !H) { this.tied = true; this.on("tight", this.T); }
        this.strain += ((H ? Math.max(this.pull, 0.6 * (H.taut || 0)) ** 1.4 : 0) - this.strain) * (1 - Math.exp(-dt * (H ? 14 : 40))); if (!H) this.pull = 0;
        line(cl(c, -0.08, 1.08), cl(m, -0.08, 1.08), cl(t, -0.1, 1.15), this.G); this.lies(this.G); this.moves(dt, H);
    }
    /** the ribbon itself: every bit of it wants to be where the line is, is light, drags its neighbors along, and one bit is between two fingers */
    moves(dt, h) {
        const { G, P } = this, n = 4, d = dt / n, k = 150, z = 11, L = 900; for (let r = 0; r < n; r++) {
            for (let i = 0; i < N; i++) { const i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1), p = P[i], g = G[i], a = P[i0], b = P[i1], ga = G[i0], gb = G[i1], f = i === 0 || i === N - 1 ? 0.5 : 1, w = h ? Math.exp(-(((i - h.i) / 11) ** 2)) : 0, kx = h ? (h.x - G[h.i].x) * w : 0, kz = h ? (h.z - G[h.i].z) * w : 0, ky = 0.045 * w;
                p.vx += ((g.x + kx - p.x) * k + ((a.x + b.x) / 2 - p.x - ((ga.x + gb.x) / 2 - g.x)) * L * f - p.vx * z) * d; p.vz += ((g.z + kz - p.z) * k + ((a.z + b.z) / 2 - p.z - ((ga.z + gb.z) / 2 - g.z)) * L * f - p.vz * z) * d; p.vy += ((g.y + ky - p.y) * k + ((a.y + b.y) / 2 - p.y - ((ga.y + gb.y) / 2 - g.y)) * L * f - p.vy * z) * d; }
            for (let i = 0; i < N; i++) { const p = P[i]; p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; if (p.y < 0.004) { p.y = 0.004; p.vy = Math.abs(p.vy) * 0.2; } if (h && i === h.i) { p.x = h.x; p.z = h.z; p.vx = p.vz = 0; } } }
        for (let i = 0; i < N; i++) { const p = P[i], g = G[i]; p.s = g.s; p.k = g.k; p.w += (g.w * (1 - 0.22 * this.strain) - p.w) * (1 - Math.exp(-dt * 14)); p.e += (g.e - p.e) * (1 - Math.exp(-dt * 10)); }
    }
    /** a little shiver, from wherever: the bell, somebody at the table */
    trembles(k = 1) { for (const p of this.P) { p.vy += (Math.random() - 0.3) * 0.5 * k; p.vx += (Math.random() - 0.5) * 0.35 * k; } }
}
