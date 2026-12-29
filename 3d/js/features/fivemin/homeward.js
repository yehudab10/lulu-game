// features/fivemin/homeward.js — THE CAR FINDS A WAY THROUGH A TOWN (chapter 2.1): with nobody's hand on anything it drives by itself, slowly, along the streets of the plan, to one place, and stops there.
// Hers again the moment she touches the gas, the brake or the wheel (whoever uses it decides that: townout.js).
import { ctx } from "../../core/ctx.js";
import { PL, street, streetCoords, streetPoint, nodesAround, nodeAlong, pathNodes, toLocal } from "../town/plan.js";
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** [{ x, z }, …] in the town's own metres, from (x, z), looking toward (fx, fz), to `along` on the street called `name`. */
export function route(x, z, fx, fz, name, along) {
    const to = street(name), goal = streetPoint(to, along, 0, {}); let st = null, best = 1e9; const c = {};
    for (const s of PL.STREETS) { streetCoords(s, x, z, c); const off = Math.max(0, s.a0 - c.along, c.along - s.a1) + Math.abs(c.d) + Math.abs(fx * s.uz - fz * s.ux) * 3; if (off < best) { best = off; st = s; } }
    const at = streetCoords(st, x, z, {}).along, me = streetPoint(st, at, 0, {}); if (st === to) return [me, goal];
    let way = null, len = 1e9; for (const a of nodesAround(st, at)) for (const b of nodesAround(to, along)) {
        const p = pathNodes(a, b, true) || pathNodes(a, b); if (!p) continue; let l = Math.hypot(a.x - me.x, a.z - me.z) + Math.abs(nodeAlong(to, b) - along); if ((a.x - x) * fx + (a.z - z) * fz < 0) l += 150;      // (turning round in a street is the last thing it does)
        for (let i = 1; i < p.length; i++) l += Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z); if (l < len) { len = l; way = p; }
    }
    return way ? [me, ...way.map(n => ({ x: n.x, z: n.z })), goal] : [me, goal];
}
export class Homeward {
    constructor(name, along) { this.name = name; this.along = along; this.off(); }
    off() { this.way = null; this.i = 0; this.stuck = 0; this.back = 0; this.there = false; }
    /** The hands for this frame. */
    drive(ctl, dt, speed = 7.5) {
        const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}), fx = n.x - p.x, fz = n.z - p.z; if (!this.way) { this.way = route(p.x, p.z, fx, fz, this.name, this.along); this.i = 0; }
        const W = this.way; let a, b, L, u, ux, uz; for (;;) { a = W[this.i]; b = W[this.i + 1]; L = Math.hypot(b.x - a.x, b.z - a.z) || 1; ux = (b.x - a.x) / L; uz = (b.z - a.z) / L; u = (p.x - a.x) * ux + (p.z - a.z) * uz; if (this.i < W.length - 2 && L - u < 8) this.i++; else break; }
        const last = this.i === W.length - 2, left = L - u; if (last && left < 1.5) { this.there = true; return void Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); }
        const q = Math.min(u + 9, L + (last ? 9 : 0)), tx = a.x + ux * q - uz * 1.4, tz = a.z + uz * q + ux * 1.4, da = wrap(Math.atan2(tx - p.x, tz - p.z) - Math.atan2(fx, fz)), v = Math.min(Math.abs(da) > 0.3 ? 4 : speed, last ? Math.max(1.6, left * 0.45) : left < 20 ? 5 : speed);
        if (c.speed < 0.5) this.stuck += dt; else this.stuck = 0; if (this.stuck > 1.8) { this.stuck = 0; this.back = 1.5; } if (this.back > 0) { this.back -= dt; return void Object.assign(ctl, { throttle: 0, brake: 0.7, hold: false, steer: Math.sign(da || 1), fine: false, analog: true, boost: false }); }
        Object.assign(ctl, { steer: cl(-da * 2.2, -1, 1), throttle: c.speed < v ? 0.45 : 0, brake: c.speed > v + 1 ? 0.4 : 0, hold: false, handbrake: false, fine: false, analog: true, boost: false, pull: 0 });
    }
}
