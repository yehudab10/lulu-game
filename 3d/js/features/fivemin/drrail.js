// features/fivemin/drrail.js — A LINE THROUGH THE TOWN that something drives along by itself (chapter 3's drive): a car pulling out, Getz's truck, hers when she parks. Points are the town's own metres: [x, z], or [x, z, 1]: from here on backwards.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { wx, wz, wH } from "../town/plan.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Rail {
    /** pts; h0, h1: how it stands at the beginning and at the end (left out: as the line runs) */
    constructor(pts, h0 = null, h1 = null) {
        const legs = [[pts[0]]]; for (let i = 1; i < pts.length; i++) { legs[legs.length - 1].push(pts[i]); if (pts[i][2] && i < pts.length - 1) legs.push([pts[i]]); }
        this.P = []; let s = 0; legs.forEach((L, k) => { const V = L.map(p => new THREE.Vector3(p[0], 0, p[1])), back = k % 2 ? -1 : 1, C = new THREE.CatmullRomCurve3(V, false, "centripetal"), n = Math.max(12, Math.ceil(C.getLength() / 0.6)); for (let i = 0; i <= n; i++) { const p = C.getPoint(i / n), l = this.P[this.P.length - 1]; if (l) { const d = Math.hypot(p.x - l.x, p.z - l.z); if (d < 1e-4) { l.back = back; continue; } s += d; } this.P.push({ x: p.x, z: p.z, s, back }); } });
        const P = this.P; P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], one = p.back !== b.back ? [a, p] : a.back !== p.back && i ? [p, b] : [a, b]; p.h = Math.atan2(one[1].x - one[0].x, one[1].z - one[0].z) + (p.back < 0 ? Math.PI : 0); }); this.len = s;
        const ease = (h, at, sign) => { if (h == null) return; const w = Math.min(4, this.len / 2); for (const p of P) { const d = sign > 0 ? p.s - at : at - p.s; if (d >= 0 && d < w) { const k = 1 - d / w; p.h += wrap(h - p.h) * k * k * (3 - 2 * k); } } }; ease(h0, 0, 1); ease(h1, this.len, -1); this.i = 0;
    }
    at(s, o = {}) { const P = this.P; s = cl(s, 0, this.len); let i = this.i; if (P[i].s > s) i = 0; while (i < P.length - 2 && P[i + 1].s <= s) i++; this.i = i; const a = P[i], b = P[i + 1], k = cl((s - a.s) / (b.s - a.s || 1)); o.x = a.x + (b.x - a.x) * k; o.z = a.z + (b.z - a.z) * k; o.h = a.h + wrap(b.h - a.h) * k; o.back = b.back; o.s = s; return o; }
    /** How far along is the place nearest to (x, z)? */
    near(x, z) { let b = 1e9, s = 0; for (const p of this.P) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < b) { b = d; s = p.s; } } return { s, d: Math.sqrt(b) }; }
}
const _a = {}, _b = {};
/** Her car on a rail for this frame: from s, v metres a second. → the new s */
export function carOn(rail, s, v, ctl, dt) {
    const c = ctx.car, a = rail.at(s, _a), b = rail.at(s + v * dt, _b), d = Math.max(dt, 1e-3), X = wx(b.x, b.z), Z = wz(b.x, b.z); c.vx = (X - wx(a.x, a.z)) / d; c.vz = (Z - wz(a.x, a.z)) / d; c.pos.x = X - c.vx * dt; c.pos.z = Z - c.vz * dt; c.h = wH(b.h); const st = cl(-wrap(b.h - a.h) / d * 1.6 * b.back, -1, 1); rail.st = (rail.st || 0) + (st - (rail.st || 0)) * (1 - Math.exp(-dt * 8));
    Object.assign(ctl, { throttle: 0, brake: 0, hold: s + v * dt >= rail.len, steer: rail.st, fine: false, analog: true, pull: 0, handbrake: false, boost: false }); return s + v * dt;
}
/** The hands on the wheel along a line, for somebody who does nothing: v metres a second. r: { rail, s } remembers how far. */
export function hands(ctl, r, p, v) {
    const R = r.rail; let s = r.s || 0, best = 1e9, at = s; for (const q of R.P) if (q.s > s - 4 && q.s < s + 22) { const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < best) { best = d; at = q.s; } } if (best > 200) { const n = R.near(p.x, p.z); at = n.s; } r.s = at; const c = ctx.car, t = R.at(at + 4.2 + c.speed * 0.32, _a), da = wrap(Math.atan2(t.x - p.x, t.z - p.z) - p.h), left = R.len - at, V = Math.min(v, Math.abs(da) > 0.35 ? 5.5 : v, Math.max(0.8, left * 0.6));
    Object.assign(ctl, { steer: cl(-da * 2.4, -1, 1), fine: false, analog: true, pull: 0, throttle: c.vF < -0.5 ? 0.8 : c.speed < V ? 0.42 : 0, brake: c.vF >= -0.5 && c.speed > V + 1 ? 0.4 : 0, hold: false, handbrake: false, boost: false });
}
/** N remembers how long (N.jam). Somebody from the town across her way: she lets them go first. If the two of them are waiting for each other, she backs up a little; if that doesn't help three times, the other one turns off. (Counted until she's away from that corner: the two meters forward again after backing up aren't a way out. She went to and fro there for good.) */
export function inTheWay(N, ctl, dt) {
    const c = ctx.car, fx = Math.sin(c.h), fz = Math.cos(c.h), J = N.jam = N.jam || { t: 0, back: 0, n: 0 }; let o = null, best = 5.2 + Math.max(0, c.speed) * 0.7; for (const q of ctx.traffic ? ctx.traffic.cars : []) { const dx = q.x - c.pos.x, dz = q.z - c.pos.z, f = dx * fx + dz * fz; if (f > 0.5 && f < best && Math.abs(dx * fz - dz * fx) < 3.4) { best = f; o = q; } }
    if (J.back > 0) { J.back -= dt; Object.assign(ctl, { throttle: 0, brake: 0.6, hold: false, steer: 0, fine: false, analog: true, handbrake: false, boost: false }); return true; }
    if (J.n && Math.hypot(c.pos.x - J.x, c.pos.z - J.z) > 14) J.n = 0; if (!o) { if (c.speed > 2) J.t = 0; return false; } if (c.speed > 0.5) J.t = 0; else if ((J.t += dt) > 2.6) { J.t = 0; if (!J.n) { J.x = c.pos.x; J.z = c.pos.z; } if (++J.n > 3) { ctx.traffic.remove(o); J.n = 0; } else J.back = 1.1; } Object.assign(ctl, { throttle: 0, brake: c.speed > 0.4 ? 0.7 : 0, hold: c.speed < 0.5, steer: 0, fine: false, analog: true, handbrake: false, boost: false }); return true;
}
