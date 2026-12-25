// features/space/place.js: where the site stands. ONE frame for everybody who puts something there: `frame()` gives the copy nearest her, w(x, y, z) its metres in the world.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { LAP, lapS } from "../../world.js";
import { SITE, HOME } from "./data.js";

/** Metres along the road from the site's middle, whatever the lap. */
export const along = s => ((lapS(s) - SITE.lap + LAP * 1.5) % LAP) - LAP / 2;
const F = { s: null, f: null };
/** The site nearest to road metre s: { s, h (rotation.y of the site), o: {x, z}, w(x, y, z) → Vector3, to(x, z) → { x, z } } */
export function frame(s = ctx.car ? ctx.car.s : 0) {
    const base = Math.round(s - along(s)); if (F.s === base && F.f) return F.f; const p = ctx.world.highway.point(base, -SITE.d0, {}), h = p.h - Math.PI / 2, c = Math.cos(h), n = Math.sin(h), o = { x: p.x, z: p.z };
    F.s = base; return (F.f = { s: base, h, o, w: (x, y, z, out = new THREE.Vector3()) => out.set(o.x + x * c + z * n, y, o.z - x * n + z * c), to: (x, z, out = {}) => { const a = x - o.x, b = z - o.z; out.x = a * c - b * n; out.z = a * n + b * c; return out; } });
}
/** Where the Kneidel comes down, in the world: { x, z, h, s } */
export function home(s = ctx.car ? ctx.car.s : 0, du = 0, dd = 0) { const b = Math.round(s - (((lapS(s) - HOME.lap + LAP * 1.5) % LAP) - LAP / 2)), p = ctx.world.highway.point(b + HOME.u + du, HOME.d + dd, {}); return { x: p.x, z: p.z, h: p.h, s: b + HOME.u + du }; }
/** She (or x, z) stands on the site's ground. */
export function inside(x, z, m = 0) { if (!ctx.world || !ctx.world.highway) return false; const q = frame().to(x, z); return q.x > SITE.x0 - m && q.x < SITE.x1 + m && q.z > SITE.z0 - m && q.z < SITE.z1 + m; }
