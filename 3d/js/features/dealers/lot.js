// features/dealers/lot.js — what the two showrooms share (ci/polish-road): walls with a doorway in them, the things inside
// that stand in her way, glass doors that slide apart for her (and for Sal), the ✋ on what's inside.
import { ctx, hook } from "../../core/ctx.js";
import { local } from "../world/places.js";
import { notes } from "../parking/sfx.js";
import { bigThing } from "../../core/bigthings.js";

/** Colliders of showroom S (model-local): the four walls, a gap at S.door, + the furniture ([x, z, r], …). */
export function lotWalls(spot, S, things) {
    const out = [], c = (x, z, r) => { const p = local(spot, x, z, {}); out.push({ x: p.x, z: p.z, r }); };
    const W = S.w, zf = S.z0, zb = zf - S.d, R = 0.45, gap = S.door.half + R - 0.1;
    const row = (x0, x1, z) => { for (let x = x0; x <= x1 + 1e-6; x += 0.75) c(x, z, R); };
    row(-W / 2 + R, S.door.x - gap, zf); c(S.door.x - gap, zf, R);
    row(S.door.x + gap, W / 2 - R, zf); c(W / 2 - R, zf, R);
    for (let x = -W / 2 + 0.9; x <= W / 2 - 0.9 + 1e-6; x += 1.4) c(x, zb + 0.3, 1.0);
    for (let z = zb + 0.9; z <= zf - 0.6; z += 1.3) { c(-W / 2 + 0.05, z, 0.95); c(W / 2 - 0.05, z, 0.95); }
    for (const [x, z, r] of things) c(x, z, r);
    return out;
}
const me = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || null;
/** Her place in the showroom's own metres ({ x, z }, +z toward the road) or null (not on foot). */
export function inLot(sp, p = me()) {
    if (!sp || !p) return null;
    const c = Math.cos(sp.rot), s = Math.sin(sp.rot), dx = p.x - sp.x, dz = p.z - sp.z;
    return { x: dx * c - dz * s, z: dx * s + dz * c };
}
/** She's in the room: so is the lens. It stops short of the glass, the walls and the ceiling (it used to stand out on the
 *  forecourt, looking in at her through the gold door frame). at() → the live showroom spot | null. */
export function roomLens(at, S) {
    const M = 0.45; let dry = false; hook("hud", () => { const sp = at(), c = ctx.camera && ctx.camera.position, q = sp && c && inLot(sp, c), d = !!q && c.y < S.h && inside(S, q); if (d !== dry) { dry = d; if (ctx.atmos && ctx.atmos.roof) ctx.atmos.roof(d); } });      // (no rain or snow in the picture while the lens is in the room)
    return bigThing(null, (p, dx, dy, dz, D) => {
        const sp = at(), q = sp && inLot(sp, p);
        if (!q || !inside(S, q) || p.y > S.h) return null;
        const c = Math.cos(sp.rot), s = Math.sin(sp.rot), lx = dx * c - dz * s, lz = dx * s + dz * c;
        let t = D;
        const wall = (o, d, lo, hi) => { if (d > 1e-6) t = Math.min(t, (hi - o) / d); else if (d < -1e-6) t = Math.min(t, (lo - o) / d); };
        wall(q.x, lx, -S.w / 2 + M, S.w / 2 - M); wall(q.z, lz, S.z0 - S.d + M, S.z0 - M); wall(p.y, dy, 0.2, S.h - 0.5);
        return t < D ? Math.max(1, t) : null;
    });
}
export const inside = (S, q) => !!q && Math.abs(q.x) < S.w / 2 && q.z < S.z0 && q.z > S.z0 - S.d;
/** The doors: open while anybody in `who` (local points) is within 2.6 m; a soft chime the first time she comes in. */
export function doors(D, sp, S, who, dt) {
    if (D.doorsOf !== sp) { D.doorsOf = sp; D.leaf = []; D.k = 0; sp.obj.traverse(o => { if (o.name === "DoorL" || o.name === "DoorR") D.leaf.push(o); }); }
    const near = who.some(q => q && Math.hypot(q.x - S.door.x, q.z - S.z0) < 2.6), was = D.k;
    D.k += ((near ? 1 : 0) - D.k) * Math.min(1, dt * 6);
    if (Math.abs(D.k - was) < 1e-4) return;
    for (const o of D.leaf) o.position.x = S.door.x + (o.name === "DoorL" ? -1 : 1) * (S.door.half / 2 + D.k * (S.door.half - 0.1));
    if (near && was < 0.1 && !D.rang && who[0]) { D.rang = true; try { notes([[1047, 0.18, "sine", 0.05], [784, 0.3, "sine", 0.05]], 0.16); } catch (e) { /* no sound yet */ } }
    if (!near && D.k < 0.05) D.rang = false;
}
