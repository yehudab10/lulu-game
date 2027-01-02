// features/fivemin/homeward.js — THE CAR FINDS A WAY THROUGH A TOWN (chapters 2 and 3): a line in the right-hand lane along the streets of the plan to one place, round the corners in an arc that stays between the kerbs.
// One rule, the same everywhere (chapter 2): gas and brake are hers. If she doesn't steer, the car keeps to the line, and that's the way Mirel says; if she steers, she steers, and the line begins again from where she is.
//   drive()   nobody's hands on anything: along the line, slowly, and stops there        steer()   the wheel only, while the gas is hers
import { ctx } from "../../core/ctx.js";
import { PL, LANE, street, streetCoords, streetPoint, nodesAround, nodeAhead, nodeAlong, pathNodes, movesFrom, blocked, toLocal } from "../town/plan.js";
import { Rail } from "./drrail.js";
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
/** How far from its middle a boulevard's side road runs (whoever drives there is on the boulevard, also while she crosses another street). */
const SIDE = 16.5;
/** The same, for a car that is driving: it never turns round in the street (only where there's no other way at all), rather round the block, and not at a crossing it's already in. ok(node): where it may go; room: how far it needs before a corner; law: not even the last street the wrong way up a one-way one. */
export function way(x, z, fx, fz, name, along, ok = null, room = 9, law = false) {
    const to = street(name), goal = streetPoint(to, along, 0, {}); let st = null, best = 1e9; const c = {};
    for (const q of PL.STREETS) { streetCoords(q, x, z, c); const d = Math.abs(c.d), off = Math.max(0, q.a0 - c.along, c.along - q.a1) + (q.boulevard && d > 11 ? Math.abs(d - SIDE) : d) + Math.abs(fx * q.uz - fz * q.ux) * 9; if (off < best) { best = off; st = q; } }
    const own = streetCoords(st, x, z, {}), at = own.along, me = streetPoint(st, at, 0, {}); let dir = fx * st.ux + fz * st.uz < 0 ? -1 : 1; if (st.boulevard && Math.abs(own.d) > 11) me.off = SIDE * Math.sign(own.d * dir); if (st === to && (along - at) * dir > -1) return [me, goal];
    let first = nodeAhead(st, at + dir * 0.5, dir); if (!first || ok && !ok(first)) { dir = -dir; if (st === to && (along - at) * dir > 0) return [me, goal]; first = nodeAhead(st, at + dir * 0.5, dir); } if (!first) return [me, goal];
    const key = (n, q, d) => n.id * 1000 + q * 2 + (d > 0 ? 1 : 0), d0 = Math.hypot(first.x - me.x, first.z - me.z), open = [{ n: first, q: st.id, d: dir, l: d0, prev: null }], done = new Set(); let end = null;
    while (open.length) {
        let b = 0; for (let i = 1; i < open.length; i++) if (open[i].l < open[b].l) b = i; const o = open.splice(b, 1)[0]; if (o.end) { end = o.prev; break; } const k = key(o.n, o.q, o.d); if (done.has(k)) continue; done.add(k);
        for (const m of movesFrom(o.n)) {
            const same = m.street === o.q, l = o.l + (same ? (m.dir === o.d ? 0 : 600) : 8 + (o.prev ? 0 : (d0 < room ? 90 + (room - d0) * 9 : 0))); if (m.street === to.id) { const a = nodeAlong(to, o.n), far = (along - a) * m.dir; if (far >= 0 && (!m.node || far <= Math.abs(nodeAlong(to, m.node) - a) + 0.1)) { open.push({ end: true, prev: o, l: l + far + (law && blocked(m.street, m.dir, o.n) ? 900 : 0) }); continue; } }
            if (!m.node || ok && !ok(m.node)) continue; open.push({ n: m.node, q: m.street, d: m.dir, l: l + m.len + (blocked(m.street, m.dir, o.n) ? 900 : 0), prev: o });
        }
    }
    if (!end) return [me, goal]; const out = [goal]; for (let o = end; o; o = o.prev) out.unshift({ x: o.n.x, z: o.n.z }); out.unshift(me); return out;
}
const TURN = { right: 6, left: 8 };
/** The way as a line in the lane, with its corners: { rail, turns: [[from, to (metres along it), the crossing, to the right?]], end } */
function lane(W) {
    const V = [W[0]]; for (let i = 1; i < W.length; i++) { const a = V[V.length - 1], b = W[i]; if (Math.hypot(b.x - a.x, b.z - a.z) > 0.6) V.push(b); } if (V.length < 2) return null; const D = []; for (let i = 1; i < V.length; i++) { const dx = V[i].x - V[i - 1].x, dz = V[i].z - V[i - 1].z, l = Math.hypot(dx, dz); D.push([dx / l, dz / l]); }
    // (the right-hand side of a way (ux, uz) is (-uz, ux); the last piece goes on a little, so that there's something to look at)
    const n = D.length, side = (v, d, r = LANE) => [v.x - d[1] * r, v.z + d[0] * r], turns = []; let o = V[0].off || LANE; const P = [side(V[0], D[0], o)];          // (off: she comes along a boulevard's side road, and stays on it till she turns)
    const line = (to, gap = 5) => { const a = P[P.length - 1], l = Math.hypot(to[0] - a[0], to[1] - a[1]), k = Math.max(1, Math.round(l / gap)); for (let i = 1; i <= k; i++) P.push([a[0] + (to[0] - a[0]) * i / k, a[1] + (to[1] - a[1]) * i / k]); };
    for (let i = 1; i < n; i++) {
        const a = D[i - 1], b = D[i], x = a[0] * b[1] - a[1] * b[0], v = V[i]; if (Math.abs(x) < 0.12) { line(side(v, b, o)); continue; }
        // where the two lanes meet, and an arc from the one into the other
        const p = side(v, a, o), q = side(v, b), t = ((q[0] - p[0]) * b[1] - (q[1] - p[1]) * b[0]) / x, m = [p[0] + a[0] * t, p[1] + a[1] * t], r = x > 0 ? TURN.right : TURN.left, l0 = P[P.length - 1], room = Math.max(1.5, Math.min(r, (m[0] - l0[0]) * a[0] + (m[1] - l0[1]) * a[1])), A = [m[0] - a[0] * room, m[1] - a[1] * room], B = [m[0] + b[0] * r, m[1] + b[1] * r]; line(A); const i0 = P.length - 1;
        for (let k = 1; k <= 12; k++) { const u = k / 12, w = 1 - u, h = 0.62; const c1 = [A[0] + a[0] * room * h, A[1] + a[1] * room * h], c2 = [B[0] - b[0] * r * h, B[1] - b[1] * r * h]; P.push([w * w * w * A[0] + 3 * w * w * u * c1[0] + 3 * w * u * u * c2[0] + u * u * u * B[0], w * w * w * A[1] + 3 * w * w * u * c1[1] + 3 * w * u * u * c2[1] + u * u * u * B[1]]); } turns.push([i0, P.length - 1, v, x > 0]); o = LANE;
    }
    const e = side(V[n], D[n - 1], o); line(e); const ie = P.length - 1; line([e[0] + D[n - 1][0] * 12, e[1] + D[n - 1][1] * 12]); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const rail = new Rail(P), k = rail.len / (L[L.length - 1] || 1); return { rail, turns: turns.map(q => [L[q[0]] * k, L[q[1]] * k, q[2], q[3]]), end: L[ie] * k };
}
/** Where the scene ends and the town goes on: she's turned round there, and the car is never dead. past(dx, dz): a step that way, in the town's metres, leads farther out. The gas brings her back along the way home, the brake backs up as it always does; only backing out farther is held.
 *  (The gas and the reverse were both held there. Whoever pressed something stood in the middle of the road for good, and could honk.) True: the hands for this frame are set. */
export function turnBack(home, ctl, dt, past) {
    const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}), dx = n.x - p.x, dz = n.z - p.z;
    // (once it has turned her round it goes on for a little, as long as she's on the gas: a hand that kept pulling the other way stood there for two minutes, back and forth on the spot)
    if (ctl.throttle > 0.05 && !(ctl.brake > 0.05)) { if (past(dx, dz)) home.brings = HW.brings; else if (home.brings > 0) { home.brings -= dt; home.drive(ctl, dt, 6); return true; } } else home.brings = 0;
    if (past(dx, dz)) { if (ctl.brake > 0.05) { ctl.throttle = 0; return true; } if (ctl.throttle > 0.05) { home.drive(ctl, dt, 6); return true; } ctl.brake = 1; ctl.hold = true; return true; }
    if (past(-dx, -dz) && ctl.brake > 0.05 && c.vF < 0.1) { ctl.brake = 1; ctl.hold = true; return true; } return false;
}
const _t = {};
/** How fast the corner is taken, how hard the car slows for it, how far off its line it looks for a new one, how long her hands are off the wheel before it's the car's again (s); so far from where it was stuck it's past it, and so much farther along a row of parked cars every time (m). */
export const HW = { turn: 5.2, slow: 2.6, lost: 5.5, rest: 0.3, soft: 0.7, brings: 4, clear: 14, along: 6 };
let last = null, lastT = -9;
/** The way the scene is on right now, or null (free.js). */
export const lastWay = () => (last && last.line && ctx.time - lastT < 1 ? last : null);
export class Homeward {
    /** ok(node): crossings it may use (left out: all of them) */
    constructor(name, along, ok = null, law = false) { this.law = law; this.name = name; this.along = along; this.ok = ok; this.line = null; this.way = null; this.s = 0; this.wait = 0; this.rest = 0; this.brings = 0; this.k = 0; this.off(); }
    /** Her hands are on it. The way stays what it was. */
    off() { this.stuck = 0; this.back = 0; this.tries = 0; this.over = 0; this.there = false; }
    /** Where the car is and where along the line; a new line if she has left the old one, or is past the end of it. */
    find(dt, on) {
        last = this; lastT = ctx.time;
        const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}); p.fx = n.x - p.x; p.fz = n.z - p.z; p.h = Math.atan2(p.fx, p.fz); this.wait -= dt; let far = 1e9;
        if (this.line) { const R = this.line.rail; let at = this.s; for (const q of R.P) if (q.s > this.s - 5 && q.s < this.s + 24) { const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < far) { far = d; at = q.s; } } far = Math.sqrt(far); this.s = at; R.at(at, _t); p.turned = Math.cos(_t.h - p.h) < 0.2; }
        if (!this.line || (far > HW.lost || p.turned && !this.back || on && this.s > this.line.end - 1) && this.wait <= 0) { this.wait = 0.8; const past = on && this.line && this.s > this.line.end - 1, W = way(p.x + (past ? p.fx * 3 : 0), p.z + (past ? p.fz * 3 : 0), p.fx, p.fz, this.name, this.along, this.ok, TURN.left + 3 + Math.max(0, c.speed ** 2 - HW.turn ** 2) / (2 * HW.slow), this.law); this.way = W; this.line = lane(W); this.s = 0; if (this.line) this.s = this.line.rail.near(p.x, p.z).s; }
        return this.line ? p : null;
    }
    /** The next corner of the way she's on: { x, z, right, far: metres to where the wheel turns }, or null. */
    next() { if (!this.find(0, true)) return null; for (const [a, b, v, right] of this.line.turns) if (this.s < b) return { x: v.x, z: v.z, right, far: a - this.s }; return null; }
    /** As fast as the next corner lets one. */
    pace(v) { const s = this.s; for (const [a, b] of this.line.turns) if (s < b) return s > a - 1 ? Math.min(v, HW.turn) : Math.min(v, Math.sqrt(HW.turn ** 2 + 2 * HW.slow * (a - 1 - s))); return v; }
    wheel(p) { const R = this.line.rail, q = R.at(this.s, _t); this.d = (p.x - q.x) * Math.cos(q.h) - (p.z - q.z) * Math.sin(q.h); const t = R.at(this.s + 3.6 + Math.max(0, ctx.car.speed) * 0.3, _t), da = wrap(Math.atan2(t.x + Math.cos(t.h) * (this.over || 0) - p.x, t.z - Math.sin(t.h) * (this.over || 0) - p.z) - p.h); this.da = da; return cl(-da * 2.4, -1, 1); }
    /** The gas is hers and nobody holds the wheel: it follows the line, and lets the corner come no faster than it can be taken. True while it does. */
    steer(ctl, dt) {
        const c = ctx.car; if (Math.abs(ctl.steer) > 0.1) { this.rest = this.k = 0; return false; } this.rest += dt; if (this.rest < HW.rest || ctl.hold || c.vF < -0.3 || c.speed < 0.3 && ctl.throttle < 0.05) { this.k = 0; return false; }
        const p = this.find(dt, true); if (!p) return false; this.k = Math.min(1, this.k + dt / HW.soft); ctl.steer = this.wheel(p) * this.k; ctl.fine = false; ctl.analog = true; ctl.pull = 0; ctl.boost = false;
        const v = this.pace(99); if (c.vF > v - 0.4) { ctl.throttle *= cl((v + 0.4 - c.vF) / 0.8, 0, 1); if (c.vF > v + 0.4) ctl.brake = Math.max(ctl.brake, cl((c.vF - v) * 0.25, 0, 0.5)); } return true;
    }
    /** The hands for this frame. */
    /** (rolling backwards it has to stop first, with the gas: there the brake is what drives it) */
    drive(ctl, dt, speed = 7.5) {
        const c = ctx.car, p = this.find(dt, false); if (!p) return void Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); const left = this.line.end - this.s; this.rest = this.k = 1;
        if (left < 1.5) { this.there = true; return void Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); }
        const steer = this.wheel(p), v = Math.min(this.pace(speed), Math.abs(this.da) > 0.5 ? 4 : speed, Math.max(1.6, left * 0.45));
        if (c.speed < 0.5) this.stuck += dt; else this.stuck = 0; const far = this.tries ? Math.hypot(c.pos.x - this.at.x, c.pos.z - this.at.z) : 0; if (this.tries && far > HW.clear && Math.abs(this.d) < 2.5) this.tries = 0;
        // (on the pavement side of a row of parked cars it backed off and came back to the same car for minutes: from the second time on it goes along the row, every time a bit farther, and then tries again)
        this.over = this.tries > 1 && far < this.tries * HW.along ? this.out : 0; if (this.stuck > 1.8) { this.stuck = 0; if (!this.tries) this.at = { x: c.pos.x, z: c.pos.z }; this.tries++; this.out = this.d + Math.sign(this.d) * (this.tries % 2 ? 2.4 : 0.8); this.back = 1.5; } if (this.back > 0) { this.back -= dt; return void Object.assign(ctl, { throttle: 0, brake: 0.7, hold: false, steer: Math.sign(this.da || 1), fine: false, analog: true, boost: false }); }
        const back = c.vF < -0.5; Object.assign(ctl, { steer, throttle: back ? 0.8 : c.speed < v ? 0.45 : 0, brake: !back && c.speed > v + 0.6 ? 0.4 : 0, hold: false, handbrake: false, fine: false, analog: true, boost: false, pull: 0 });
    }
}
