// features/fivemin/ringway.js — WHERE THE FOUR HUNDRED GO (chapter 3.8): the ground she can run on (Avenue M, the ramp of delivery boards, two roofs and the bridge between them, the way down, the corner of the Parkway), and the thread:
// where she was, so that everybody can be there, too. All in the town's own metres (plan.js); nothing here is drawn.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
/** How high a store's roof is, with the boards on it. */
export const ROOF = 7.50, STREET = 0.02;
/** Boards in the air: from a to b, w wide, ya → yb; sag: how far the bridge hangs. */
export const BOARDS = {
    up: { a: [-79.5, -57.2], b: [-99.2, -72.2], w: 3.6, ya: 0.02, yb: ROOF }, over: { a: [-149.0, -74], b: [-181.0, -74], w: 3.0, ya: ROOF, yb: ROOF, sag: 1.15 },
    out: { a: [-220.2, -74], b: [-228.7, -74], w: 4.6, ya: ROOF, yb: ROOF }, down: { a: [-226.5, -72.0], b: [-226.5, -48.8], w: 3.6, ya: ROOF, yb: 0.02 },
};
for (const k in BOARDS) { const q = BOARDS[k], dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1]; q.len = Math.hypot(dx, dz); q.ux = dx / q.len; q.uz = dz / q.len; q.h = Math.atan2(q.ux, q.uz); q.name = k; }
/** Flat ground: [x0, x1, z0, z1, y]. */
export const FLOORS = { street: [-243.5, 133.5, -61.6, -48.4, STREET], doors: [125.9, 130.6, -68.4, -61, STREET], corner: [-243.0, -221.4, -49, -31, STREET], roof1: [-149.4, -98.6, -80.0, -68.0, ROOF], roof2: [-220.9, -179.9, -80.0, -68.0, ROOF], up: [-242.4, -238.6, -49, 100, STREET] };
/** Things that stand in the way: [x, z, radius, y]. */
export const POSTS = [[-238.6, -45.6, 0.35, 0], [-112.5, -77.2, 1.5, ROOF], [-133.0, -71.2, 1.0, ROOF], [-207.0, -71.6, 1.0, ROOF], [-192.5, -77.0, 1.5, ROOF]];
export const LAMP = [-238.6, -45.6];
export const onBoard = (q, x, z, m = 0) => { const dx = x - q.a[0], dz = z - q.a[1], t = dx * q.ux + dz * q.uz, d = dx * q.uz - dz * q.ux; return t > -0.6 && t < q.len + 0.6 && Math.abs(d) < q.w / 2 + m ? { t: cl(t, 0, q.len), d } : null; };
export const boardY = (q, t) => { const k = t / q.len; return lerp(q.ya, q.yb, k) - (q.sag ? q.sag * Math.sin(Math.PI * k) : 0); };
/** The ground under (x, z) for somebody whose feet are at y; null: there's none (a wall, a gap, a rope). */
export function ground(x, z, y) {
    let best = null; for (const k in BOARDS) { const q = BOARDS[k], o = onBoard(q, x, z); if (!o) { const e = onBoard(q, x, z, 0.35); if (e && Math.abs(boardY(q, e.t) - y) > 0.5 && boardY(q, e.t) < 2.3 && boardY(q, e.t) > y) return null; continue; } const h = boardY(q, o.t); if (Math.abs(h - y) < 0.7) { if (best == null || h > best) best = h; } else if (h > y && h < 2.3) return null; }          // (under low boards one doesn't fit; under the high ones the whole line runs through)
    for (const k in FLOORS) { const f = FLOORS[k]; if (x < f[0] || x > f[1] || z < f[2] || z > f[3] || Math.abs(f[4] - y) > 0.7) continue; if (best == null || f[4] > best) best = f[4]; } return best;
}
export function posts(p, r = 0.35) { for (const [x, z, q, y] of POSTS) { if (Math.abs(p.y - y) > 2) continue; const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = q + r; if (d < m) { p.x = x + dx / (d || 1) * m; p.z = z + dz / (d || 1) * m; } } }

/** The way the dance goes when nobody steers it. [x, z]; it leans from one kerb to the other, along the hands held out there. */
export const WAY = [[128.25, -67], [127.4, -62.6], [122, -56], [110, -50.0], [98, -50.2], [86, -57.5], [74, -59.6], [62, -55], [51, -51.2], [38, -51.2], [26, -57], [14, -59.8], [2, -55], [-10, -50.2], [-22, -50.4], [-34, -57], [-46, -59.4], [-58, -56], [-68, -54.4], [-79.5, -57.2], [-99.2, -72.2],
    [-106, -74.2], [-116, -72.4], [-126, -76.6], [-138, -76], [-149, -74], [-181, -74], [-188, -72.6], [-198, -73.2], [-207, -76.4], [-218, -74.2], [-225.2, -73.6], [-226.5, -70.5], [-226.5, -48.6], [-228.2, -44.2], [-232.5, -42.0], [-237.6, -42.0], [-240.6, -42.8], [-241.9, -46], [-240.6, -49.6], [-236.5, -54.2], [-231, -58.0], [-226.5, -59.0], [-218, -57.6],
    [-205, -51.0], [-185, -54], [-165, -51.4], [-145, -54], [-125, -51.2], [-105, -52.4], [-90, -51.4], [-70, -51.0], [-45, -51.4], [-20, -51.0], [5, -51.4], [30, -51.2], [50, -51.4], [70, -54], [90, -52], [108, -53], [120, -55.5], [127, -58.2], [128.25, -61], [128.25, -67.6]];
export const S = [0]; for (let i = 1; i < WAY.length; i++) S.push(S[i - 1] + Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1]));
export const LONG = S[S.length - 1];
export function wayAt(s, out = {}) { s = cl(s, 0, LONG - 0.01); let i = 0; while (S[i + 1] <= s) i++; const k = (s - S[i]) / (S[i + 1] - S[i]), a = WAY[Math.max(0, i - 1)], b = WAY[i], c = WAY[i + 1], d = WAY[Math.min(WAY.length - 1, i + 2)]; const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k); out.x = f(0); out.z = f(1); return out; }
/** How far along the way (x, z) is, not farther than `reach` from where one was. */
export function along(x, z, was, reach = 14) { let bs = was, bd = 1e9; const p = {}; for (let s = Math.max(0, was - reach); s < Math.min(LONG, was + reach); s += 0.8) { wayAt(s, p); const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; bs = s; } } return { s: bs, d: Math.sqrt(bd) }; }

/** The thread: every STEP metres a point where she was. at(s) gives it back for any s up to `keep` metres ago. */
const STEP = 0.16;
export class Thread {
    constructor(keep = 340) { this.n = Math.ceil(keep / STEP); this.a = new Float32Array(this.n * 4); this.i = 0; this.s = 0; }
    /** as if she had come along this line: [[x, y, z], …], the last one is where she is */
    lay(pts) { this.i = 0; this.s = 0; this.last = null; for (const p of pts) this.go(p[0], p[1], p[2]); }
    go(x, y, z) {
        if (!this.last) { this.last = { x, y, z, h: 0 }; this.put(x, y, z, 0); return; } const l = this.last; for (let g = 0; g < 4000; g++) { const dx = x - l.x, dz = z - l.z, d = Math.hypot(dx, dz); if (d < STEP) { this.over = d; break; } const k = STEP / d; l.x += dx * k; l.z += dz * k; l.y += (y - l.y) * k; l.h = Math.atan2(dx, dz); this.put(l.x, l.y, l.z, l.h); this.s += STEP; }
    }
    put(x, y, z, h) { const o = (this.i % this.n) * 4; this.a[o] = x; this.a[o + 1] = y; this.a[o + 2] = z; this.a[o + 3] = h; this.i++; }
    get head() { return this.s + (this.over || 0); }
    at(s, out = {}) {
        const f = cl(s / STEP, Math.max(0, this.i - this.n + 1), this.i - 1), i = Math.min(this.i - 2, Math.floor(f)), k = f - i, a = this.a, o = (((i < 0 ? 0 : i) % this.n) * 4), q = ((((i < 0 ? 0 : i) + 1) % this.n) * 4); if (this.i < 2) { out.x = a[0]; out.y = a[1]; out.z = a[2]; out.h = a[3]; return out; }
        out.x = lerp(a[o], a[q], k); out.y = lerp(a[o + 1], a[q + 1], k); out.z = lerp(a[o + 2], a[q + 2], k); let dh = a[q + 3] - a[o + 3]; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); out.h = a[o + 3] + dh * k; return out;
    }
}
export { cl, lerp, ease };
