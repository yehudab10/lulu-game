// core/bigthings.js — BIG THINGS NO LENS MAY SIT IN OR BEHIND (ci/polish-road, 2026-12-23).
//
// `sweeproad3`'s "flat picture": the freight train at the crossing hits her, spins her car round to face back down the road, and
// the chase lens follows round to the car's tail — into a boxcar. The cameras knew walls (foot's clip) and traffic
// (ctx.traffic.cars); a train is neither. A feature that brings something that big says where it stands, every camera asks:
//
//   const off = bigThing(() => [{ x, z, h, len, half, top }, …] | null)      boxes in the world: h = its heading, half = half its width
//   const off = bigThing(null, (p, dx, dy, dz, D) => metres | null)          or its own line test (a tunnel's bent walls)
//
//   bigClip(p, dx, dy, dz, D) → how far from p the lens may stand along the line (≥ 1 m), null = nothing in the way
//   withBig(clip) → the same clip (its own props kept) that knows the big things too (its answer says `big`: come in at once,
//   never glide through it)
import { ctx } from "./ctx.js";
const LIVE = new Set();
const PAD = 0.35, MIN = 1;

export function bigThing(boxes, line = null) {
    const t = { boxes, line };
    LIVE.add(t);
    return () => LIVE.delete(t);
}
/** Where the line p + (dx, dy, dz)·t, 0 ≤ t ≤ D, goes through an upright box → [in, out] | null. */
export function lineBox(p, dx, dz, D, cx, cz, h, halfL, halfW) {
    const ox = cx - p.x, oz = cz - p.z, fx = Math.sin(h), fz = Math.cos(h);
    // (the line in the box's own frame: along its length / across it)
    const a0 = -ox * fx - oz * fz, l0 = -ox * fz + oz * fx, da = dx * fx + dz * fz, dl = dx * fz - dz * fx;
    let t0 = 0, t1 = D;
    for (let k = 0; k < 2; k++) {
        const o0 = k ? l0 : a0, d = k ? dl : da, H = k ? halfW : halfL;
        if (Math.abs(d) < 1e-6) { if (Math.abs(o0) > H) return null; continue; }
        let u = (-H - o0) / d, v = (H - o0) / d;
        if (u > v) { const w = u; u = v; v = w; }
        if (u > t0) t0 = u; if (v < t1) t1 = v;
    }
    return t0 > t1 ? null : [t0, t1];
}
export function bigClip(p, dx, dy, dz, D) {
    if (!LIVE.size) return null;
    let best = null;
    for (const T of LIVE) {
        let list = null;
        try {
            if (T.line) { const r = T.line(p, dx, dy, dz, D); if (r != null && r < D && (best == null || r < best)) best = r; }
            list = T.boxes && T.boxes();
        } catch (e) { console.error("[bigthings]", e); LIVE.delete(T); continue; }
        if (list) for (const b of list) {
            const reach = D + b.len * 0.5 + 1, ox = b.x - p.x, oz = b.z - p.z;
            if (ox * ox + oz * oz > reach * reach) continue;
            const r = lineBox(p, dx, dz, D, b.x, b.z, b.h, b.len * 0.5 + PAD, b.half + PAD);
            if (!r || p.y + dy * r[0] > b.top) continue;      // (over its roof)
            if (best == null || r[0] - 0.3 < best) best = r[0] - 0.3;
        }
    }
    return best == null ? null : Math.max(MIN, best);
}
/** 🚚 (ci/glowup6) On foot by a road a truck stops behind her and the walking camera stood in its box, one flat color, till it drove on (the driving camera has its own
 *  look at the traffic: core/camera.js › trafficClip). Only something tall, standing or crawling, with the lens's own spot INSIDE it: what drives past, and a car, never moves the lens. */
const CRAWL = 5, TALL = 3.8;
export function truckClip(p, dx, dy, dz, D) {
    const T = ctx.traffic; if (!T || !T.cars || p.y + dy * D > TALL) return null;
    let best = null;
    for (const c of T.cars) {
        const o = c.obj, sp = c.spec; if (!o || !sp || !o.parent || !o.visible || Math.abs(c.speed || 0) > CRAWL || !((sp.mass || 1) >= 2.5 || sp.len > 6.5)) continue;
        const ox = o.position.x - p.x, oz = o.position.z - p.z, reach = D + sp.len * 0.5 + 1; if (ox * ox + oz * oz > reach * reach) continue;
        const r = lineBox(p, dx, dz, D, o.position.x, o.position.z, Number.isFinite(c.h) ? c.h : o.rotation.y, sp.len * 0.5 + PAD, (sp.halfW || 1) + PAD);
        if (r && r[1] >= D - 0.4 && (best == null || r[0] - 0.3 < best)) best = r[0] - 0.3;
    }
    return best == null ? null : Math.max(MIN, best);
}
const WRAP = new WeakMap();
export function withBig(clip) {
    if (!clip) return clip;
    let w = WRAP.get(clip);
    if (!w) {
        w = (p, dx, dy, dz, D) => {
            const r = clip(p, dx, dy, dz, D), g = bigClip(p, dx, dy, dz, D), k = truckClip(p, dx, dy, dz, D), b = g == null ? k : k == null ? g : Math.min(g, k);
            return b != null && (r == null || b < (typeof r === "number" ? r : r.d != null ? r.d : r.leaves)) ? { d: b, noLift: true, big: true } : r;
        };
        WRAP.set(clip, Object.assign(w, clip));
    }
    return w;
}
