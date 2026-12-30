// features/fivemin/ringway.js — WHERE THE FOUR HUNDRED GO (chapter 3.8): the ground she can run on (Avenue M, the ramp of delivery boards, two roofs and the bridge between them, the way down, the corner of the Parkway), and the thread:
// where she was, so that everybody can be there, too. All in the town's own metres (plan.js); nothing here is drawn.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
/** How high a store's roof is, with the boards on it. */
export const ROOF = 7.50, STREET = 0.05;
/** Boards in the air: from a to b, w wide, ya → yb; sag: how far the bridge hangs. */
export const BOARDS = {
    up: { a: [-79.5, -57.2], b: [-99.2, -72.2], w: 3.6, ya: 0.02, yb: ROOF }, over: { a: [-149.0, -74], b: [-181.0, -74], w: 3.0, ya: ROOF, yb: ROOF, sag: 1.15 },
    out: { a: [-220.2, -74], b: [-228.7, -74], w: 4.6, ya: ROOF, yb: ROOF }, down: { a: [-226.5, -72.0], b: [-226.5, -48.8], w: 3.6, ya: ROOF, yb: 0.02 },
};
for (const k in BOARDS) { const q = BOARDS[k], dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1]; q.len = Math.hypot(dx, dz); q.ux = dx / q.len; q.uz = dz / q.len; q.h = Math.atan2(q.ux, q.uz); q.name = k; }
/** Flat ground: [x0, x1, z0, z1, y]. wash: through the laundromat (its aisle), the yard behind it, and the other yard, where one comes out between somebody else's sheets. */
export const FLOORS = {
    street: [-243.5, 133.5, -61.6, -48.4, STREET], doors: [125.9, 130.6, -68.4, -61, STREET], corner: [-243.0, -221.4, -49, -31, STREET], roof1: [-149.4, -98.6, -80.0, -68.0, ROOF], roof2: [-220.9, -179.9, -80.0, -68.0, ROOF], up: [-242.4, -238.6, -49, 100, STREET],
    kerb: [-194.5, -178, -67.7, -61.4, STREET], wash: [-188.2, -183.8, -80.9, -67.2, STREET], yard: [-189.6, -182.4, -86.5, -80.4, STREET], east: [133, 139.5, -58.4, -48.4, STREET], gap: [-14, 3, -82.6, -80.6, STREET], side: [1.5, 9.0, -85.6, -61.2, STREET],
};
/** Things that stand in the way: [x, z, radius, y]. */
export const POSTS = [[-238.6, -45.6, 0.35, 0], [-112.5, -77.2, 1.5, ROOF], [-133.0, -71.2, 1.0, ROOF], [-207.0, -71.6, 1.0, ROOF], [-192.5, -77.0, 1.5, ROOF]];
export const LAMP = [-238.6, -45.6];
/** The bus that can't get through: from x to x, from z to z. there: only on the way home. */
export const BUS = { x0: 14.3, x1: 25.7, z0: -54.3, z1: -50.4, there: false };
/** Police horses across the avenue: right behind the ramp, and on the way home behind the laundromat. Nothing is closed off: whoever pushes against one has it opened by the man beside it. zs: their middles; z: the open one. */
export const GATES = [{ x: -84.2, zs: [-56.3, -53.2, -50.1], z: null }, { x: -177, zs: [-65.9, -62.8, -59.6, -56.5, -53.4, -50.3], z: null }];
/** Her car, at the kerb a little past the doors, its nose to the west; at: where she stands to get in. */
export const CAR = { x: 136.2, z: -60.05, at: [135.7, -57.9], box: [133.5, -58.4] };
/** How high the ground is at (x, z), for somebody who is about y high now; null: nothing there to stand on. */
export function boardY(q, t) { const k = cl(t / q.len); return lerp(q.ya, q.yb, k) - (q.sag ? q.sag * 4 * k * (1 - k) : 0); }
export function ground(x, z, y) {
    let best = null; for (const k in BOARDS) { const q = BOARDS[k], dx = x - q.a[0], dz = z - q.a[1], t = dx * q.ux + dz * q.uz, d = dx * q.uz - dz * q.ux; if (t < -0.4 || t > q.len + 0.4 || Math.abs(d) > q.w / 2 - 0.25) continue; const h = boardY(q, t); if (Math.abs(h - y) < 0.7 && (best == null || h > best)) best = h; }
    for (const k in FLOORS) { const f = FLOORS[k]; if (x < f[0] || x > f[1] || z < f[2] || z > f[3] || Math.abs(f[4] - y) > 0.7) continue; if (best == null || f[4] > best) best = f[4]; }
    if (y < 1) for (const g of GATES) if (Math.abs(x - g.x) < 0.8 && !(g.z != null && Math.abs(z - g.z) < 1.2)) return null;
    return BUS.there && y < 1 && x > BUS.x0 && x < BUS.x1 && z > BUS.z0 && z < BUS.z1 ? null : best;
}
export function posts(p, r = 0.35) { if (p.y < 1 && p.x > 133.5 && p.x < 139 && p.z < -58.4 && p.z > -61.8) { if (p.x - 133.5 < -58.4 - p.z) p.x = 133.5; else p.z = -58.4; } for (const [x, z, q, y] of POSTS) { if (Math.abs(p.y - y) > 2) continue; const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), m = q + r; if (d < m) { p.x = x + dx / (d || 1) * m; p.z = z + dz / (d || 1) * m; } } }

/** The way the dance goes when nobody steers it. [x, z]; it leans from one kerb to the other, along the hands held out there. Two pieces: through the last sheet of the first one comes out of the first sheet of the second. */
const OUT = [[128.25, -67], [127.4, -62.6], [122, -55.5], [112, -50.3], [102, -50.3], [94, -53], [86, -60.3], [67, -60.6], [60, -56], [55, -50.3], [36, -50.3], [30, -53], [25, -60.2], [7, -60.6], [0, -54.5], [-5, -50.3], [-29, -50.3], [-33, -54], [-37, -60.2], [-53, -60.5], [-59, -54], [-63, -50.3], [-69, -50.4], [-79.5, -57.2], [-99.2, -72.2],
    [-106, -74.2], [-116, -72.4], [-126, -76.6], [-138, -76], [-149, -74], [-181, -74], [-188, -72.6], [-198, -73.2], [-207, -76.4], [-218, -74.2], [-225.2, -73.6], [-226.5, -70.5], [-226.5, -48.6], [-228.2, -44.2], [-232.5, -42.0], [-237.6, -42.0], [-240.6, -42.8], [-241.9, -46], [-240.6, -49.6], [-236.5, -54.2], [-231, -57.4], [-224, -58.4],
    [-213, -60.2], [-200, -60.5], [-191.5, -61.2], [-187.4, -65.6], [-186.2, -71], [-186, -78], [-186, -84.4]];
const HOME = [[-10.0, -81.05], [-4, -81.0], [1.6, -80.6], [5.2, -76.6], [5.6, -69], [8, -61.5], [13, -58.2], [26, -57.9], [34, -58.7], [57, -58.7], [64, -57], [76, -59.6], [90, -56.6], [104, -59.4], [116, -57.2], [125, -58.6], [128.1, -62], [128.25, -67.6]];
export const WAY = [...OUT, ...HOME], J = OUT.length;
export const S = [0]; for (let i = 1; i < WAY.length; i++) S.push(i === J ? S[i - 1] : S[i - 1] + Math.hypot(WAY[i][0] - WAY[i - 1][0], WAY[i][1] - WAY[i - 1][1]));
export const LONG = S[S.length - 1];
/** Where on the way things are, in its own metres. */
const mark = (x, z) => S[WAY.findIndex(q => q[0] === x && q[1] === z)];
export const M = { up: mark(-79.5, -57.2), roof: mark(-99.2, -72.2), over: mark(-149, -74), down: mark(-226.5, -70.5), corner: mark(-226.5, -48.6), lamp: mark(-237.6, -42), back: mark(-231, -57.4), wash: mark(-187.4, -65.6), cut: S[J], side: mark(5.2, -76.6), bus: mark(13, -58.2), arch: mark(34, -58.7), last: mark(64, -57) };
export function wayAt(s, out = {}) { s = cl(s, 0, LONG - 0.01); let i = 0; while (S[i + 1] <= s) i++; const k = (s - S[i]) / (S[i + 1] - S[i]), b = WAY[i], c = WAY[i + 1], a = i === 0 || i === J ? b : WAY[i - 1], d = i + 2 >= WAY.length || i + 1 === J - 1 ? c : WAY[i + 2]; const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k); out.x = f(0); out.z = f(1); return out; }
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
    /** Somewhere else all at once (a cut): nobody is ever between the two. */
    jump(x, y, z, h) { this.last = { x, y, z, h }; this.over = 0; this.put(x, y, z, h); this.s += STEP; }
    put(x, y, z, h) { const o = (this.i % this.n) * 4; this.a[o] = x; this.a[o + 1] = y; this.a[o + 2] = z; this.a[o + 3] = h; this.i++; }
    get head() { return this.s + (this.over || 0); }
    at(s, out = {}) {
        const f = cl(s / STEP, Math.max(0, this.i - this.n + 1), this.i - 1), i = Math.min(this.i - 2, Math.floor(f)), k = f - i, a = this.a, o = (((i < 0 ? 0 : i) % this.n) * 4), q = ((((i < 0 ? 0 : i) + 1) % this.n) * 4); if (this.i < 2) { out.x = a[0]; out.y = a[1]; out.z = a[2]; out.h = a[3]; return out; }
        if (Math.abs(a[q] - a[o]) + Math.abs(a[q + 2] - a[o + 2]) > 3) { const e = k < 0.5 ? o : q; out.x = a[e]; out.y = a[e + 1]; out.z = a[e + 2]; out.h = a[e + 3]; return out; }
        out.x = lerp(a[o], a[q], k); out.y = lerp(a[o + 1], a[q + 1], k); out.z = lerp(a[o + 2], a[q + 2], k); let dh = a[q + 3] - a[o + 3]; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); out.h = a[o + 3] + dh * k; return out;
    }
}
export { cl, lerp, ease };
