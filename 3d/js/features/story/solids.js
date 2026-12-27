// features/story/solids.js — what she can't walk through and what can't be seen through: standing boxes { x, z, w, d, h, turn?, y? } (metres; turn in degrees;
// h ≤ LOW is a table: seen over, walked round). Pure sums, no three.js. sees() = the rule of the house sneaking (features/homes/house.js: a reach, an angle, a wall in
// between), without its house.
export const LOW = 1.15, RAD = Math.PI / 180;
const local = (b, x, z) => { const t = (b.turn || 0) * RAD, c = Math.cos(t), s = Math.sin(t), dx = x - b.x, dz = z - b.z; return [dx * c - dz * s, dx * s + dz * c, c, s]; };
/** Push a round thing of radius r out of every box → [x, z]. y = where its feet are: what is over its head or under its feet isn't in the way. */
export function pushOut(boxes, x, z, r, y = 0) {
    for (let n = 0; n < 3; n++) { let moved = false;
        for (const b of boxes) { const y0 = b.y || 0; if (b.y != null && (y0 > y + 1.7 || y0 + b.h < y + 0.3)) continue; const [lx, lz, c, s] = local(b, x, z), hw = b.w / 2, hd = b.d / 2, nx = Math.max(-hw, Math.min(hw, lx)), nz = Math.max(-hd, Math.min(hd, lz)); let dx = lx - nx, dz = lz - nz; const q = Math.hypot(dx, dz); if (q >= r) continue;
            let ox = lx, oz = lz; if (q > 1e-6) { ox = nx + dx / q * r; oz = nz + dz / q * r; } else if (hw - Math.abs(lx) < hd - Math.abs(lz)) ox = (lx < 0 ? -1 : 1) * (hw + r); else oz = (lz < 0 ? -1 : 1) * (hd + r);
            x = b.x + ox * c + oz * s; z = b.z - ox * s + oz * c; moved = true; }
        if (!moved) break; }
    return [x, z];
}
/** How far along a → b (3D points) the first box stands: 0…1, 1 = free. `over` = boxes up to this height don't count. */
export function clear(boxes, a, b, over = 0, pad = 0) {
    let best = 1;
    for (const q of boxes) { if (q.h <= over) continue; const [ax, az] = local(q, a[0], a[2]), [bx, bz] = local(q, b[0], b[2]), y0 = q.y || 0; let t0 = 0, t1 = 1;
        for (const [p, d, lo, hi] of [[ax, bx - ax, -q.w / 2 - pad, q.w / 2 + pad], [az, bz - az, -q.d / 2 - pad, q.d / 2 + pad], [a[1], b[1] - a[1], y0, y0 + q.h]]) { if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) { t0 = 2; break; } continue; } let u = (lo - p) / d, v = (hi - p) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); }
        if (t0 <= t1 && t0 < best) best = t0; }
    return best;
}
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Does somebody at (x, z) facing `face` see her? → 0 (no) … 1 (right in front). by: { see: metres, cone: half the angle } */
export function sees(boxes, by, x, z, face, hx, hz, low, y = 0, hy = 0) {
    const dx = hx - x, dz = hz - z, q = Math.hypot(dx, dz), reach = by.see * (low ? 0.6 : 1); if (q > reach) return 0; if (q > 0.7 && Math.abs(wrap(Math.atan2(dx, dz) - face)) > by.cone) return 0;
    if (Math.abs(y - hy) > 3 || clear(boxes, [x, y + 1.5, z], [hx, hy + (low ? 0.7 : 1.4), hz], low ? 0 : LOW) < 1) return 0; return 1 - 0.7 * q / reach;
}
/** Ground that isn't flat: heights on a grid { x0, z0, step, y: [[row z0 …], …] } → y at (x, z). */
export const field = f => (x, z) => { const u = Math.max(0, Math.min(f.y[0].length - 1.001, (x - f.x0) / f.step)), v = Math.max(0, Math.min(f.y.length - 1.001, (z - f.z0) / f.step)), i = u | 0, k = v | 0, a = u - i, b = v - k, A = f.y[k], B = f.y[k + 1]; return (A[i] * (1 - a) + A[i + 1] * a) * (1 - b) + (B[i] * (1 - a) + B[i + 1] * a) * b; };
