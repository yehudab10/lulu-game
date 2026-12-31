// features/pets/ground.js — 🐾 WHAT A PET STANDS ON outdoors. It used to be 0 everywhere: on a ship's deck, the red steps, a ramp, her pet stood
// down at the street (or in the sea) while she walked above it. Now it stands on the ground she stands on (ctx.foot.standAt, one place for
// every raised floor there is), goes where there is ground and nowhere else, and gets from one deck to the next the way SHE went.
//   settle()  every step it takes: back from an edge (it slides along a rail), and its height
//   reach()   where it wants to be beside her, moved to where one can stand
//   path()    no straight way to her (a stair, a pool, another deck): along her own footprints; when that fails it is suddenly beside her
// Flat ground costs one look at the floors a frame; a deck a few more. Nothing is made a frame.
import { ctx } from "../../core/ctx.js";

const BODY = 0.17, STEP = 0.35, DROP = 0.75, CRUMB = 0.45, KEEP = 64, EASE = 7;
/** Hers (one pet comes along). hy: the ground under HER · off: she stands where nobody can (in the shallows, up on a lounger). */
export const G = { x: 0, z: 0, h: 0, hy: 0, off: false, dt: 0, blockT: 0, lookT: 0, lostT: 0, tx: 0, tz: 0, n: 0, i: -1, away: false, reseats: 0, crumbs: Array.from({ length: KEEP }, () => ({ x: 0, z: 0, y: 0 })) };
const standAt = (x, z, y) => (ctx.foot && ctx.foot.standAt ? ctx.foot.standAt(x, z, y) : 0);
const crumb = i => G.crumbs[((i % KEEP) + KEEP) % KEEP];

/** From height y one step to (x, z): the ground there, null = no. (It doesn't leap off a deck she is still up on.) */
function to(x, z, y) { const h = standAt(x, z, y); return h == null || (h < y - DROP && G.hy > h + DROP) ? null : h; }
/** …with room for its body. */
function free(x, z, y) {
    const h = to(x, z, y);
    if (h == null || (!h && !y)) return h;
    return standAt(x + BODY, z, h) == null || standAt(x - BODY, z, h) == null || standAt(x, z + BODY, h) == null || standAt(x, z - BODY, h) == null ? null : h;
}
/** Is there a straight way over the ground from (x, z, y) to (tx, tz) at height ty? */
function straight(x, z, y, tx, tz, ty, by = free) {
    const d = Math.hypot(tx - x, tz - z), n = Math.ceil(d / STEP); if (n > 40) return false;
    for (let i = 1; i <= n; i++) { const h = (i < n ? by : to)(x + (tx - x) * i / n, z + (tz - z) * i / n, y); if (h == null) return false; y = h; }
    return Math.abs(y - ty) < 0.45;
}

/** Where she is now, before the pet moves. */
export function look(her, dt) {
    const walk = ctx.foot.phase === "walk", air = ctx.foot.airborne, jumped = Math.hypot(her.x - G.x, her.z - G.z) > 3;
    G.dt = dt; G.x = her.x; G.z = her.z; G.h = her.h;
    const h = standAt(her.x, her.z, walk ? her.y : G.hy);
    G.off = h == null; if (h != null) G.hy = h; else if (jumped) G.hy = 0;
    if (jumped) { G.n = 0; G.i = -1; }
    if (!walk || air || G.off) return;
    const c = G.n ? crumb(G.n - 1) : null;
    if (!c || Math.hypot(her.x - c.x, her.z - c.z) > CRUMB || Math.abs(G.hy - c.y) > 0.3) { const q = crumb(G.n++); q.x = her.x; q.z = her.z; q.y = G.hy; }
}

const RT = { x: 0, z: 0 };
/** The spot beside her it is after, as near as one can stand to it. */
export function reach(c, tx, tz) {
    RT.x = G.tx = tx; RT.z = G.tz = tz;
    if (!G.hy && !c.gy && G.blockT <= 0) return RT;
    let x = G.off ? c.x : G.x, z = G.off ? c.z : G.z, y = G.off ? c.gy || 0 : G.hy;
    const ox = x, oz = z, n = Math.ceil(Math.hypot(tx - x, tz - z) / STEP), sx = (tx - x) / n, sz = (tz - z) / n;
    for (let i = 0; i < n && i < 12; i++) {
        let h = to(x + sx, z + sz, y);
        if (h != null) { x += sx; z += sz; } else if ((h = to(x + sx, z, y)) != null) x += sx; else if ((h = to(x, z + sz, y)) != null) z += sz; else break;
        y = h;
    }
    for (let i = 0; i < 4 && free(x, z, y) == null; i++) { const d = Math.hypot(ox - x, oz - z); if (d < 0.2) break; x += (ox - x) / d * 0.15; z += (oz - z) / d * 0.15; }
    RT.x = G.tx = x; RT.z = G.tz = z; return RT;
}

/** The way to her when it isn't a straight one: the next of her footprints ({ x, z }), or null = just go. */
export function path(c) {
    if ((!G.hy && !c.gy && G.blockT <= 0) || G.off || c.fresh || c.gy == null) { G.i = -1; G.away = false; G.lostT = 0; return null; }
    if (G.i >= 0 && G.i <= G.n - KEEP) G.i = -1;
    if ((G.lookT -= G.dt) <= 0) {
        G.lookT = 0.15; const was = G.away; G.away = !straight(c.x, c.z, c.gy, G.x, G.z, G.hy);
        if (!G.away) { G.i = -1; G.lostT = 0; }
        else if (!was || G.i < 0) {
            let bd = 6; G.i = -1;
            for (let i = G.n - 1; i >= 0 && i > G.n - KEEP; i--) { const q = crumb(i), d = Math.hypot(q.x - c.x, q.z - c.z); if (d < bd && Math.abs(q.y - c.gy) < 0.45 && straight(c.x, c.z, c.gy, q.x, q.z, q.y, to)) { bd = d; G.i = i; } }
        }
    }
    if (!G.away) { if (G.blockT > 0.5) { RT.x = G.tx = G.x; RT.z = G.tz = G.z; return RT; } return null; }          // (its nose at a corner: straight to her, then)
    G.lostT = G.i < 0 || G.blockT > 0.3 ? G.lostT + G.dt : Math.max(0, G.lostT - G.dt);
    if (G.lostT > 0.8) { G.lostT = 0; c.fresh = true; return null; }
    if (G.i < 0) return null;
    while (G.i < G.n - 1 && Math.hypot(crumb(G.i).x - c.x, crumb(G.i).z - c.z) < 0.3) G.i++;
    const q = crumb(G.i); G.tx = q.x; G.tz = q.z; return q;
}

const RING = [0.5, -0.5, 0.3, -0.3, 0.75, -0.75, 1, 0].map(k => k * Math.PI), FAR = [0.95, 0.65, 1.4];
/** Beside her, on her ground: when it first appears, comes out of a door, or lost its way. */
function seat(c) {
    const y = G.hy; let x = c.x, z = c.z, h = y || G.blockT > 0 || standAt(x, z, y) !== 0 ? (straight(G.x, G.z, y, x, z, y) ? free(x, z, y) : null) : 0;
    if (h == null && !G.off) for (const d of FAR) { for (const a of RING) { const qx = G.x + Math.sin(G.h + a) * d, qz = G.z + Math.cos(G.h + a) * d; if ((h = free(qx, qz, y)) != null && straight(G.x, G.z, y, qx, qz, h)) { x = qx; z = qz; break; } h = null; } if (h != null) break; }
    if (h == null) { x = G.x; z = G.z; h = y; }          // (no room beside her at all: at her feet)
    c.x = c.gx = x; c.z = c.gz = z; c.y = c.gy = h; c.v = 0; c.fresh = false; G.i = -1; G.away = false; G.blockT = 0; G.reseats++;
}
const along = (d, m) => Math.max(-m, Math.min(m, d));
/** After its step (companion.js › opts.clamp): only where there is ground, at the ground's height. */
export function settle(c) {
    if (c.up) { c.gx = c.x; c.gz = c.z; return; }          // (up on a car: that errand has its height)
    if (c.fresh || c.gy == null) { seat(c); return; }
    const y = c.gy, dt = G.dt; let h;
    if (c.x === c.gx && c.z === c.gz) { h = standAt(c.x, c.z, y); if (h == null) h = y; }
    else {
        const on = G.i >= 0 ? to : free;          // (in her footprints: where she fitted, it fits)
        h = on(c.x, c.z, y);
        if (h == null) {
            const nx = c.x, nz = c.z, can = on === to || free(c.gx, c.gz, y) == null ? to : free, want = Math.hypot(nx - c.gx, nz - c.gz);          // (it stands in a tight spot: out of it, any way there is ground)
            // (along the edge it goes at its own speed, toward where it is going: it used to creep round a corner)
            const sx = c.gx + along(G.tx - c.gx, want), sz = c.gz + along(G.tz - c.gz, want);
            if (can !== on && (h = to(nx, nz, y)) != null) { /* */ }
            else if (Math.abs(sx - c.gx) > 1e-3 && (h = can(sx, c.gz, y)) != null) { c.x = sx; c.z = c.gz; } else if (Math.abs(sz - c.gz) > 1e-3 && (h = can(c.gx, sz, y)) != null) { c.x = c.gx; c.z = sz; } else { c.x = c.gx; c.z = c.gz; h = y; }
            const went = Math.hypot(c.x - c.gx, c.z - c.gz);
            if (went < want * 0.5) { G.blockT = Math.min(2, G.blockT + dt); c.v = Math.min(c.v, went / Math.max(dt, 1e-3) + 0.3); }
        } else G.blockT = Math.max(0, G.blockT - dt * 0.5);
    }
    c.gx = c.x; c.gz = c.z; c.gy = h; rise(c, h, dt);
}
/** Its feet to height h: at once on a slope, quickly over a step. */
function rise(c, h, dt) { const d = h - c.y; c.y = Math.abs(d) < 0.12 ? h : c.y + Math.sign(d) * Math.min(Math.abs(d), Math.max(EASE * dt, Math.abs(d) * 0.35)); }

/** How far a ball flies from (x, z) along (dx, dz) before it would go over the side. */
export function clearRun(dx, dz, max) { let y = G.hy, d = 0; while (d < max) { const h = to(G.x + dx * (d + STEP), G.z + dz * (d + STEP), y); if (h == null) break; y = h; d += STEP; } return { d: Math.min(d, max), y }; }

/** ANOTHER player's pet: the ground under it here (its owner says where it is; her feet's height says on which deck, when it isn't known yet). */
export function under(c, oy, dt) {
    let h = c.fresh || c.gy == null ? null : standAt(c.x, c.z, c.gy);
    if (h == null) h = standAt(c.x, c.z, oy);
    if (h == null) h = c.gy == null ? oy : c.gy;
    if (Math.abs(h - oy) > 1) { if ((c.offT = (c.offT || 0) + dt) > 2.5) { c.offT = 0; const q = standAt(c.x, c.z, oy); if (q != null) h = q; } } else c.offT = 0;          // (the two of them went another way than its steps here)
    c.gy = h; c.fresh = false; return h;
}
export const groundDebug = () => ({ hy: G.hy, off: G.off, away: G.away, i: G.i, n: G.n, blockT: +G.blockT.toFixed(2), reseats: G.reseats });
