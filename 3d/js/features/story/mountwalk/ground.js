// features/story/mountwalk/ground.js — how high the mount's ground is under somebody's feet: flat floors, slopes, the twelve steps all round (pyramid), the fifteen round ones (round). From mount.json › zones; the same sum as `standing` in
// 3d/docs/story/places/2-jerusalem/mount_parts.py. Under the court there's the passage: whoever is below stays below.
export const standing = zones => (x, z, y = 0) => {
    let best = null;
    for (const q of zones) { let h = null;
        if (q.kind === "pyramid") { const d = Math.max(q.x0 - x, x - q.x1, q.z0 - z, z - q.z1, 0); if (d <= q.run) h = q.y - (q.y - q.y0) * d / q.run; }
        else if (q.kind === "round") { const d = Math.hypot(x - q.x, z - q.z); if (x >= q.x && d <= q.r1) h = q.y - (q.y - q.y0) * Math.max(0, d - q.r0) / (q.r1 - q.r0); }
        else if (x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) h = q.y1 == null ? q.y : q.y + (q.y1 - q.y) * (q.axis === "x" ? (x - q.x0) / (q.x1 - q.x0) : (z - q.z0) / (q.z1 - q.z0));
        if (h != null && h <= y + 0.75 && (best == null || h > best)) best = h; }
    return best == null ? y : best;
};
