// features/law — nobody walks through her car: the way round it for the arrest on foot (she's caught beside it more often than not), where the
// officer stops beside her, and from where the lens sees the two of them. Everything in the car's own frame: u = to its left, v = forward.
import { ctx } from "../../core/ctx.js";

const HW = 1.3, HL = 2.55, COR = [[1, 1], [1, -1], [-1, -1], [-1, 1]];      // (half a car + half a person; its corners, in walking order)
const mine = () => { const c = ctx.car; return c && c.obj && c.obj.visible ? { x: c.pos.x, z: c.pos.z, h: c.h } : null; };
const near = (c, x, z) => !!c && Math.hypot(x - c.x, z - c.z) < 40;
function to(c, x, z) { const s = Math.sin(c.h), k = Math.cos(c.h), dx = x - c.x, dz = z - c.z; return [dx * k - dz * s, dx * s + dz * k]; }
function from(c, u, v) { const s = Math.sin(c.h), k = Math.cos(c.h); return { x: c.x + u * k + v * s, z: c.z - u * s + v * k }; }
const inside = ([u, v], m = 0) => Math.abs(u) < HW + m && Math.abs(v) < HL + m;
/** Does a → b (car frame) go through the box? */
function hits(a, b) {
    let t0 = 0, t1 = 1;
    for (const [i, h] of [[0, HW], [1, HL]]) {
        const d = b[i] - a[i];
        if (Math.abs(d) < 1e-6) { if (Math.abs(a[i]) >= h) return false; continue; }
        const p = (-h - a[i]) / d, q = (h - a[i]) / d;
        t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q));
    }
    return t0 < t1 - 1e-6;
}
/** Is her car between the two places? */
export function carBetween(ax, az, bx, bz) { const c = mine(); return near(c, bx, bz) && hits(to(c, ax, az), to(c, bx, bz)); }
/** The way from a to b on foot round a car (hers, or c = { x, z, h }: the cruiser): the places to pass, b the last. */
export function wayRound(ax, az, bx, bz, c = mine()) {
    const end = { x: bx, z: bz };
    if (!near(c, bx, bz)) return [end];
    const a = to(c, ax, az), b = to(c, bx, bz);
    if (inside(a) || inside(b) || !hits(a, b)) return [end];
    const P = COR.map(([i, j]) => [i * (HW + 0.25), j * (HL + 0.25)]), len = l => l.reduce((n, p, i) => i ? n + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0);
    let best = null, bl = Infinity;
    for (let i = 0; i < 4; i++) for (const w of [[P[i]], [P[i], P[(i + 1) % 4]], [P[i], P[(i + 3) % 4]]]) {
        const l = [a, ...w, b];
        if (l.some((p, k) => k && hits(l[k - 1], p))) continue;
        const n = len(l); if (n < bl) { bl = n; best = w; }
    }
    return best ? [...best.map(p => from(c, p[0], p[1])), end] : [end];
}
/** Where the officer stops beside her (1.2 m): never in the car or across it, not behind her or before her for the lens (it looks from her + o), the
 *  shortest way for him. */
export function besideHer(x, z, ax, az, o = null, r = 1.2) {
    const c = mine(), ol = o ? Math.hypot(o.x, o.z) || 1 : 1;
    let best = { x: x + r, z }, bl = Infinity;
    for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, p = { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r };
        if (near(c, x, z) && (inside(to(c, p.x, p.z)) || carBetween(p.x, p.z, x, z))) continue;
        let n = o ? 12 * Math.max(0, Math.abs((p.x - x) * o.x + (p.z - z) * o.z) / r / ol - 0.5) : 0, q = { x: ax, z: az };
        for (const w of wayRound(ax, az, p.x, p.z)) { n += Math.hypot(w.x - q.x, w.z - q.z); q = w; }
        if (n < bl) { bl = n; best = p; }
    }
    return best;
}
/** How far the lens can go from her toward o before a wall (the driving camera's own walls: core/camera.js cinematic pulls it in to there). */
function room(x, z, o, D) {
    const fn = ctx.cam && ctx.cam.carClip;
    if (!fn) return D;
    const L = Math.hypot(o[0], 1.2, o[1]);
    try { const r = fn({ x, y: 1.1, z }, o[0] / L, 1.2 / L, o[1] / L, D), d = r == null ? D : typeof r === "number" ? r : r.d; return Math.min(D, d); } catch (e) { return D; }
}
/** The lens for her at x, z: c = { dx, dz } to the road's middle, { ax, az } along it. The street side as ever; with her car or a wall in the way,
 *  along the road past its end, wherever there's room for two in the picture. → the offset from her. */
export function lensBeside(x, z, c) {
    const O = [[5.2, 2.2], [5.2, -2.2], [2.4, 5.1], [2.4, -5.1], [0.6, 5.6], [0.6, -5.6], [-2.4, 5.1], [-2.4, -5.1]].map(([m, n]) => [c.dx * m + c.ax * n, c.dz * m + c.az * n]);
    let best = O[0], bd = -1;
    for (const o of O) {
        if (carBetween(x + o[0], z + o[1], x, z)) continue;
        const d = room(x, z, o, 8);
        if (d > bd + 0.3) { bd = d; best = o; }
    }
    return best;
}
