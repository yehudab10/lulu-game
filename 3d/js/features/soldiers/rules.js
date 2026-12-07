// features/soldiers/rules.js — the pure rules (no three.js, no DOM, no ctx): who SEES trouble, what the next step is (a
// warning → the cool-down → "you again?" — never anything heavier), when a little scene may play. Test: soldiersrules.

/** Can a soldier at (sx, sz) facing heading h (0 = +z) see a point (px, pz)? Within `see` m and inside the cone, or within
 *  `hear` m whatever way they face — and nothing solid between (blocked(ax, az, bx, bz) → bool, e.g. plan.js › sightBlocked
 *  in local coordinates, the same line of sight the crowd uses). */
export function canSee(sx, sz, h, px, pz, T, blocked = null) {
    const dx = px - sx, dz = pz - sz, d = Math.hypot(dx, dz);
    if (d > T.see) return false;
    if (d > T.hear) {
        const c = (Math.sin(h) * dx + Math.cos(h) * dz) / (d || 1);
        if (c < T.cone) return false;
    }
    return !(blocked && blocked(sx, sz, px, pz));
}

/** The ladder. st = { warnT (play-time of the last warning, -1e9 none), cools (time-outs today), coolUntil (play-time) };
 *  now = play-time. → { step: "refuse" | "warn" | "cool", third: bool }. Pure: the caller writes the result back (apply). */
export function next(st, now, T) {
    if (now < (st.coolUntil || 0)) return { step: "refuse", third: false };
    if (now - (st.warnT == null ? -1e9 : st.warnT) <= T.again) return { step: "cool", third: (st.cools | 0) + 1 >= 3 };
    return { step: "warn", third: false };
}
/** Write a step back: a warning starts the "again" window; a cool-down closes it, counts the day's time-outs, sets the clock. */
export function apply(st, step, now, T) {
    if (step === "warn") st.warnT = now;
    else if (step === "cool") { st.warnT = -1e9; st.cools = (st.cools | 0) + 1; st.coolUntil = now + T.cool; }
    return st;
}
/** A new day (Israel's date) → the day's count starts over. */
export function newDay(st, day) { if (st.day !== day) { st.day = day; st.cools = 0; } return st; }

/** May a little scene start now? env: { t (play-time in Israel), last (play-time of the last scene, -1e9 none), engaged
 *  (another activity), dialog, busy (calm says she's busy), walking (on foot, walking), cool (a time-out on), near (the pair
 *  is within sceneNear and on screen) }. */
export function sceneOk(env, T) {
    if (env.engaged || env.dialog || env.busy || !env.walking || env.cool || !env.near) return false;
    if (env.t < T.sceneFirst) return false;
    return env.t - (env.last == null ? -1e9 : env.last) >= T.sceneGap;
}

/** A point at `u` (0…1 of the total length) along a closed loop / an open ping-pong path of [x, z] points → { x, z, h }. */
export function along(pts, u, loop) {
    const segs = [];
    let total = 0;
    const n = loop ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push(l); total += l; }
    let d = (((u % 1) + 1) % 1) * total;
    for (let i = 0; i < n; i++) {
        if (d <= segs[i] || i === n - 1) {
            const a = pts[i], b = pts[(i + 1) % pts.length], k = segs[i] ? Math.min(1, d / segs[i]) : 0;
            return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, h: Math.atan2(b[0] - a[0], b[1] - a[1]) };
        }
        d -= segs[i];
    }
    return { x: pts[0][0], z: pts[0][1], h: 0 };
}
/** A path's length (m). */
export function length(pts, loop) {
    let t = 0;
    const n = loop ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; t += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    return t;
}
/** An open path walked there and back (ping-pong) as one closed loop of points. */
export function pingPong(pts) { return pts.concat(pts.slice(1, -1).reverse()); }
