// features/town/props.js — a stand a feature puts on a town's pavement (a counter, a machine, a sign on a post) is SOLID for
// Lulu's feet: she walks round it, never through it. Cars don't bump into it (`walk`: as before, no new crashes).
//   const S = solidProps();  S.set(key, [[x, z, r], …])  — world circles; call it as often as you like: the same key in the
//   same copy of the town does nothing.  S.clear() when the thing goes: never an invisible wall.
//   A thing that comes and goes (a cart, a chair, a person on a towel): out(c, on) switches one collider; it never closes round her: appearing where
//   she stands, it is solid once she has stepped aside (so call it again and again). offHer(list) = the same question for S.set.
import { ctx } from "../../core/ctx.js";

const BODY = 0.34;          // (her own half width, a hair more)
const onHer = (x, z, r) => { const p = ctx.foot && ctx.foot.active && ctx.foot.pos; return !!p && (p.x - x) ** 2 + (p.z - z) ** 2 < (r + BODY) ** 2; };
export const offHer = list => !list.some(([x, z, r]) => onHer(x, z, r));
export function out(c, on) { if (!c) return; if (!on) c.off = true; else if (c.off && !onHer(c.x, c.z, c.r)) c.off = false; }
const townNow = () => { const d = ctx.town && ctx.town.active && ctx.town.debug; return (d && d.S && d.S.T) || null; };
export function solidProps() {
    let cols = [], at = null, was = "";
    const clear = () => { for (const c of cols) c.off = true; cols = []; at = null; was = ""; };
    return {
        set(key, list) {
            const T = townNow();
            if (T && T === at && key === was) return;
            clear();
            if (!T || !ctx.town.addCollider) return;
            cols = list.map(([x, z, r]) => ctx.town.addCollider({ x, z, r, kind: "prop", walk: true })).filter(Boolean);
            at = T; was = key;
        },
        clear,
        get list() { return cols; },
    };
}
/** Circles along a box w m wide (its middle x, z; (ux, uz) = along its width), r = half its depth. */
export function along(x, z, ux, uz, w, r) {
    const h = Math.max(0, w / 2 - r), n = Math.max(1, Math.ceil(2 * h / (r * 1.4)) + 1), out = [];
    for (let i = 0; i < n; i++) { const o = n > 1 ? -h + 2 * h * i / (n - 1) : 0; out.push([x + ux * o, z + uz * o, r]); }
    return out;
}
