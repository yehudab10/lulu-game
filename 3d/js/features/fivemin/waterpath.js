// features/fivemin/waterpath.js — THE RING AND THE LINE ARE ONE THREAD (chapter 6.3). No picture in here: metres, and where who is. Forward is −z, x to the right; the ring's middle is 0,0.
// A hundred cars stand on a thread, each a little further back than the one before it. While they go round, the thread is wound up twice and turns as one piece. When Lulu turns out of it, it stays where it lies, runs off, and she draws what's in front of it.
// So nobody is steered, nobody can get lost, and nobody ever jumps: a car is a number of metres on a thread.
import { note, read, SHEET } from "./wrote.js";
import { road, own as laid, ROWS } from "./line.js";
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), lerp = (a, b, k) => a + (b - a) * k;
/** cars: behind Lulu · r, lane: the outer lane, and how far in the next one is · gap, far: from one to the next in the ring, and out on the line · from, over: where the thread goes over into the inner lane (m before it has gone round once): so there's room in front of whoever leads it */
export const RING = { cars: 100, r: 61, lane: 3.8, gap: 6.9, far: 9.6, from: 46, over: 16 };
/** The sheet she wrote on is 240 m long: how much longer and wider it lies in the sea · how far the middle of it is from the ring's · the first gold (m up the line) · from coin to coin (m), and between the eight she laid by hand · where those may lie (m up the line) */
export const LONG = { along: 4.2, wide: 12, first: 16, coin: 5.2, own: 4.4, bend: [150, 620] };

// ── wound up ──
const STEP = 1;
/** The thread, wound up: for every metre behind its head, how far round (radians, back from the head) and how far from the middle. */
export const COIL = (() => { const n = Math.ceil(RING.cars * RING.gap / STEP) + 12, a = new Float32Array(n), r = new Float32Array(n), once = 2 * PI * RING.r; let w = 0; for (let i = 0; i < n; i++) { const d = i * STEP; r[i] = RING.r - RING.lane * ease((d - (once - RING.from)) / (RING.from - RING.over)); a[i] = w; w += STEP / r[i]; } return { n, a, r, len: (n - 1) * STEP }; })();
const look = (A, d) => { const q = cl(d / STEP, 0, COIL.n - 1.001), i = Math.floor(q); return lerp(A[i], A[i + 1], q - i); };
/** Somebody d metres behind the head, when the head is at `head` (radians; 0 is right, a quarter turn is up) → { x, z, h } (h: rotation.y of a car whose nose is +z) */
export function round(head, d, o = {}) { const w = head - (d < 0 ? d / RING.r : look(COIL.a, d)), r = d < 0 ? RING.r : look(COIL.r, d); o.x = Math.cos(w) * r; o.z = -Math.sin(w) * r; o.h = Math.atan2(-Math.sin(w), -Math.cos(w)); return o; }

// ── run out ──
/** The thread as it lies: a point every metre. It grows at its head and is never changed behind it. */
export class Thread {
    constructor(head) { this.x = []; this.z = []; const o = {}; for (let i = COIL.n - 1; i >= 0; i--) { round(head, i * STEP, o); this.x.push(o.x); this.z.push(o.z); } this.out = (COIL.n - 1) * STEP; this.last = { x: o.x, z: o.z }; this.s = this.out; }
    /** Her car is here now. */
    push(x, z) { let dx = x - this.last.x, dz = z - this.last.z, d = Math.hypot(dx, dz); const n = this.x.length; while (d >= STEP) { this.last.x += dx / d * STEP; this.last.z += dz / d * STEP; this.x.push(this.last.x); this.z.push(this.last.z); dx = x - this.last.x; dz = z - this.last.z; d = Math.hypot(dx, dz); } this.s = (this.x.length - 1) * STEP + d; this.tip = { x, z }; return this.x.length - n; }
    at(s, o = {}) {
        const n = this.x.length, q = cl(s / STEP, 0, n - 1), i = Math.min(n - 2, Math.floor(q)), k = q - i; o.x = lerp(this.x[i], this.x[i + 1], k); o.z = lerp(this.z[i], this.z[i + 1], k);
        const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 2); o.h = Math.atan2(this.x[b] - this.x[a], this.z[b] - this.z[a]); return o;
    }
}
/** The cars on it. s: how far along the thread each one is. In the ring they drive bumper to bumper and slower; out on the line each has a little air in front: the same rule for all of them, so between two cars it always comes out even. */
export class Convoy {
    constructor(th) { this.th = th; this.t = 0; /** from this one on they stand and wait (0: nobody does) */ this.hold = 0; this.stop = 0; this.s = Float64Array.from({ length: RING.cars + 1 }, (_, i) => th.out - i * RING.gap); this.v = new Float32Array(RING.cars + 1); }
    /** v: how fast she drives. wait: the first few need a moment to dare. */
    tick(dt, v) {
        this.t += dt; const { s, th } = this; this.stop += (((this.hold ? 1 : 0) - this.stop) * (1 - Math.exp(-dt * 1.6))); if (this.hold) this.from = this.hold; const slow = RING.gap / RING.far; s[0] = th.s; this.v[0] = v;
        for (let i = 1; i < s.length; i++) { const dare = ease((this.t - 0.5 - Math.min(i, 7) * 0.3) / 1.4), far = s[i - 1] - s[i], w = v * lerp(slow, 1, ease((s[i] - th.out + 4) / 30)) * dare * (1 + 0.22 * ease((far - RING.far - 0.6) / 4) + 0.55 * ease((far - 16) / 26)) * (this.from && i >= this.from ? 1 - this.stop : 1), room = s[i - 1] - s[i] - 6.2, go = Math.min(w * dt, Math.max(0, room)); s[i] += go; this.v[i] = dt > 0 ? go / dt : 0; }
    }
    /** How many are still in the ring. */
    get inside() { let n = 0; for (let i = 1; i < this.s.length; i++) if (this.s[i] < this.th.out) n++; return n; }
}

// ── the line she wrote ──
/** text (facts().wrote), mine (facts().own: how many she laid by hand) → { x(z): the middle of the line, coins: [{ x, z, n: which of the ten notes }], own: true: one of hers], end: how far up it goes (m), plain: nothing was written, bend: where the dark place is, where hers lie (m up the line) }. It begins where the ring's right side is, and it's straight there. */
export function line(text, mine = 0) {
    const L = read(text), R = road(L), all = L.slice().sort((a, b) => a.u - b.u), end = SHEET.len * LONG.along, X = new Float32Array(R.length), n = R.length;
    // (it lies round the middle of the picture, whatever she wrote; the first bit goes over into it)
    let mean = 0; for (const [, v] of R) mean += v / n; for (let i = 0; i < n; i++) { const k = ease(R[i][0] * LONG.along / 120); X[i] = RING.r - (R[i][1] - mean) * LONG.wide * k; /* (v is toward the sea, and the sea is on her left) */ }
    const x = z => { const q = cl(-z / LONG.along / 2, 0, n - 1.001), i = Math.floor(q); const a = X[Math.max(0, i - 1)], b = X[i], c = X[Math.min(n - 1, i + 1)], d = X[Math.min(n - 1, i + 2)], k = q - i; return 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k); };
    const coins = []; let at = LONG.first, i = 0; while (at < end - 6) { const z = -at, dx = x(z - 0.5) - x(z + 0.5); coins.push({ x: x(z), z, n: 0 }); at += LONG.coin / Math.hypot(1, dx); i++; } void i;
    // (its tune: what she laid, in the order in which it lies along the road)
    coins.forEach((c, k) => { c.n = all.length ? note(all[Math.min(all.length - 1, Math.floor(k / coins.length * all.length))].v) : [2, 4, 5, 7, 5, 4, 2, 4][k % 8]; }); 
    // the bend: where hers lie on the sheet; if that's further than one sees everybody come, the sharpest bend before it
    let bend = laid(text || ROWS, 1)[0][0] * LONG.along; if (bend > LONG.bend[1]) { let most = -1; for (let d = 260; d < LONG.bend[1]; d += 8) { const k = Math.abs(x(-d - 14) + x(-d + 14) - 2 * x(-d)); if (k > most) { most = k; bend = d; } } } bend = Math.max(LONG.bend[0], bend);
    const m = Math.min(8, mine | 0); if (m) { const to = bend + (m - 1) * LONG.own, i0 = coins.findIndex(c => -c.z > bend - 3), i1 = coins.findIndex(c => -c.z > to + 3); coins.splice(i0, i1 - i0, ...Array.from({ length: m }, (_, j) => { const z = -(bend + j * LONG.own); return { x: x(z), z, n: 2 + j, own: true }; })); }
    return { x, coins, end, plain: !L.length, bend };
}
