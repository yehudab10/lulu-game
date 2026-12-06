// features/coach/path.js — 🚌 THE ROUTE AS ONE WORLD-SPACE PATH + ITS TIMETABLE (pure: a function of fixed exit metres
// and the town placements, so it is the same on every screen and every run).
//
//   town A's stop (its street, out-bound lane) → straight on down the street into the interchange's cross road (the town
//   stands turned so the cross road runs straight on into that street — town/towns/index.js attachedDef) → the corner →
//   the on-ramp (exit.js onD) → the acceleration lane → the highway's right lane → town B's exit: the taper, the decel
//   lane, the ramp (exit.js exitLineD — the same line features/dealers/route.js drives), a full STOP at the T, a right
//   turn onto the cross road → on into town B's street → its stop, at the in-bound kerb.
//
//   build(from, exitA, to, exitB) → { pts: Float64Array (x, z pairs), ts (s at each point), dur, marks } | null
//   poseAt(P, t, out) → { x, z, h, v, i } at t seconds after departure (clamped to the path's ends)
import { ctx } from "../../core/ctx.js";
import { X, TAPER0, TAPER1, RAMP0, ON0, ON1, ACC1, X_FAR, onD, accelEdge, exitLineD } from "../town/exit.js";
import { TOWNS } from "../town/towns/index.js";
import { LANE } from "../town/plan.js";
import { RIDE, STOPS } from "./data.js";

const LANE_EDGE = 7, R_LANE = 5.25;                       // (exit.js: the highway's edge line; the right lane's centre)
const onLineD = u => (u < ON1 ? onD(u) : (LANE_EDGE + accelEdge(u)) / 2);

/** The town street a stop is on (attach's added streets included: Midwood's Avenue P). */
function streetOf(def, name) {
    const all = def.streets.concat((def.attach && def.attach.addStreets) || []);
    return all.find(st => st.name === name) || null;
}
/** The stop's data for town id (the town file's `coach`, else data.js). */
export function stopData(id) {
    const def = TOWNS[id];
    return (def && def.coach) || STOPS[id] || null;
}
/** A local street point → world, through the placement of the town standing at exitS (ctx.town.placement). */
function placer(id, exitS) {
    const P = ctx.town && ctx.town.placement ? ctx.town.placement(id, exitS) : null;
    if (!P) return null;
    const co = Math.cos(P.rot), si = Math.sin(P.rot);
    return { P, w: (lx, lz) => ({ x: P.x + lx * co + lz * si, z: P.z - lx * si + lz * co }), wh: h => h + P.rot };
}
/** Local point of street st at `along`, `d` metres right of its centre (plan.js streetPoint, for a raw def street). */
function local(st, along, d) {
    return st.axis === "ns" ? { x: st.c - d, z: along } : { x: along, z: st.c + d };
}
/** The shelter's local point in town id (its own frame — the 📍 Map's `local`). */
export function stopLocalOf(id) {
    const sd = stopData(id), def = TOWNS[id], st = sd && def && streetOf(def, sd.street);
    return st ? local(st, sd.along - 4, -(RIDE.kerbD + 3.6)) : null;
}
/** The street's own heading (dir +1 = away from the highway at the join: both towns' joins point along their street). */
const stH = st => (st.axis === "ns" ? 0 : Math.PI / 2);
/** Where the stop is in town id standing at exitS: { shelter (the out-bound kerb), board (the coach's door side),
 *  stand (the coach out-bound), arrive (the coach in-bound), off (where she steps off), h (the coach heading out) } — world. */
export function stopAt(id, exitS) {
    const sd = stopData(id), def = TOWNS[id], pl = placer(id, exitS);
    if (!sd || !def || !pl) return null;
    const st = streetOf(def, sd.street);
    if (!st) return null;
    const W = (a, d) => pl.w(local(st, a, d).x, local(st, a, d).z);
    const out = stH(st) + Math.PI;            // (toward the highway)
    return {
        town: id, exitS, name: sd.name, street: st.name, along: sd.along,
        stand: W(sd.along, -RIDE.kerbD), arrive: W(sd.along + RIDE.arriveAhead, RIDE.kerbD),
        shelter: W(sd.along - 4, -(RIDE.kerbD + 3.6)), sign: W(sd.along + RIDE.arriveAhead + 4, RIDE.kerbD + 3.0),
        off: W(sd.along + RIDE.arriveAhead, RIDE.kerbD + 2.9),
        board: W(sd.along + 3.6, -(RIDE.kerbD + 1.9)),
        hOut: pl.wh(out), hIn: pl.wh(stH(st)), local: local(st, sd.along, -(RIDE.kerbD + 3.6)),
        W, st, sd,
    };
}

// ── building ──
const CACHE = new Map();
/** The whole path from town `from`'s stop (its town at exitA) to town `to`'s (at exitB). */
export function build(from, exitA, to, exitB) {
    const key = `${from}:${exitA}>${to}:${exitB}`;
    if (CACHE.has(key)) return CACHE.get(key);
    const P = make(from, exitA, to, exitB);
    if (P) { if (CACHE.size > 12) CACHE.delete(CACHE.keys().next().value); CACHE.set(key, P); }
    return P;
}
function make(from, exitA, to, exitB) {
    const H = ctx.world && ctx.world.highway;
    const eA = X.exits.find(e => Math.abs(e.s - exitA) < 1), eB = X.exits.find(e => Math.abs(e.s - exitB) < 1);
    if (!H || !eA || !eB) return null;
    const bA = eA.branches.find(b => b.town && b.town.id === from), bB = eB.branches.find(b => b.town && b.town.id === to);
    const A = stopAt(from, exitA), B = stopAt(to, exitB);
    if (!bA || !bB || !A || !B) return null;
    const pts = [], V = RIDE.v, o = {};
    const push = (x, z, v, extra) => pts.push(Object.assign({ x, z, v }, extra));
    const hw = (s, d, v, extra) => { H.point(s, d, o); push(o.x, o.z, v, extra); };
    // 1 · out of town A: down its street from the stop, out-bound lane, to the join (its far end of the cross road)
    const stA = A.st, joinA = stA.a0;
    push(A.stand.x, A.stand.z, 0);
    for (let a = A.along - 3; a > joinA - 1; a -= 3) { const p = A.W(a, -Math.min(RIDE.kerbD, LANE + (A.along - a) * 0.12)); push(p.x, p.z, a > A.along - 18 ? V.pull : V.town); }
    // 2 · the cross road (u = its centre + a lane: the out-bound side), down to the corner
    const cA = bA.cross, uO = cA.u + LANE;
    for (let d = X_FAR - 4; d > 33; d -= 4) hw(eA.s + uO, d, V.cross);
    // 3 · the corner onto the on-ramp (a quadratic curve), the ramp, the acceleration lane, merging into the right lane
    { const a0 = H.point(eA.s + uO, 33, {}), k = H.point(eA.s + uO, onD(ON0 + 6), {}), b1 = H.point(eA.s + ON0 + 6, onD(ON0 + 6), {});
      for (let i = 1; i <= 8; i++) { const t = i / 8, w = 1 - t; push(w * w * a0.x + 2 * w * t * k.x + t * t * b1.x, w * w * a0.z + 2 * w * t * k.z + t * t * b1.z, V.corner); } }
    for (let u = ON0 + 10; u < ACC1 + 60; u += 8) {
        const d = u < ACC1 ? onLineD(u) + (u > ON1 ? (R_LANE - onLineD(u)) * Math.min(1, (u - ON1) / (ACC1 - ON1)) : 0) : R_LANE;
        hw(eA.s + u, d, u < ON1 ? V.ramp : V.hw);
    }
    const hw0 = pts.length;
    // 4 · the highway, the right lane, to town B's exit
    for (let s = eA.s + ACC1 + 80; s < eB.s + TAPER0; s += RIDE.step) hw(s, R_LANE, V.hw);
    const hw1 = pts.length;
    // 5 · the exit: the taper, the decel lane, the ramp — exit.js exitLineD (the line dealers/route.js drives) — to the STOP
    for (let u = TAPER0; u <= bB.stop - 2.5; u += 5) hw(eB.s + u, exitLineD(bB, u), u < TAPER1 ? V.hw : u < RAMP0 ? Math.max(V.ramp, V.hw - (u - TAPER1) * 0.14) : V.ramp);
    const dS = bB.dOf(bB.stop), cB = bB.cross, uL = cB.u - LANE;
    hw(eB.s + bB.stop - 2.5, dS, 0, { hold: RIDE.stopHold });
    const tIdx = pts.length - 1;
    // 6 · the right turn onto the cross road (in-bound lane), on into town B
    { const a0 = H.point(eB.s + bB.stop, dS, {}), k = H.point(eB.s + uL, dS, {}), b1 = H.point(eB.s + uL, dS + 9, {});
      for (let i = 1; i <= 8; i++) { const t = i / 8, w = 1 - t; push(w * w * a0.x + 2 * w * t * k.x + t * t * b1.x, w * w * a0.z + 2 * w * t * k.z + t * t * b1.z, V.corner); } }
    for (let d = dS + 13; d < X_FAR; d += 4) hw(eB.s + uL, d, V.cross);
    const town0 = pts.length;
    // 7 · town B's street, the in-bound lane, easing to the kerb at its stop
    const stB = B.st, aEnd = B.along + RIDE.arriveAhead;
    for (let a = stB.a0 + 1; a < aEnd; a += 3) { const left = aEnd - a; const p = B.W(a, LANE + (RIDE.kerbD - LANE) * Math.max(0, Math.min(1, 1 - (left - 4) / 14))); push(p.x, p.z, left < 22 ? V.pull : V.town); }
    push(B.arrive.x, B.arrive.z, 0);
    return time(pts, { hw0, hw1, tIdx, town0, A, B, from, to, exitA, exitB });
}
/** The speed profile (gentle: a forward pass with RIDE.acc, a backward pass with RIDE.dec) → the time at each point. */
function time(raw, marks) {
    const n = raw.length, xs = new Float64Array(n * 2), ds = new Float64Array(n), vs = new Float64Array(n), ts = new Float64Array(n);
    for (let i = 0; i < n; i++) { xs[i * 2] = raw[i].x; xs[i * 2 + 1] = raw[i].z; vs[i] = raw[i].v; if (i) ds[i] = Math.hypot(raw[i].x - raw[i - 1].x, raw[i].z - raw[i - 1].z); }
    vs[0] = 0;
    for (let i = 1; i < n; i++) vs[i] = Math.min(vs[i], Math.sqrt(vs[i - 1] * vs[i - 1] + 2 * RIDE.acc * ds[i]));
    for (let i = n - 2; i >= 0; i--) vs[i] = Math.min(vs[i], Math.sqrt(vs[i + 1] * vs[i + 1] + 2 * RIDE.dec * ds[i + 1]));
    const holdAt = new Float64Array(n);
    for (let i = 0; i < n; i++) holdAt[i] = raw[i].hold || 0;
    for (let i = 1; i < n; i++) ts[i] = ts[i - 1] + holdAt[i - 1] + ds[i] / Math.max(0.6, (vs[i] + vs[i - 1]) / 2);
    const len = ds.reduce((a, b) => a + b, 0);
    return Object.assign({ n, xs, vs, ts, holdAt, dur: ts[n - 1], len }, marks, { tHw0: ts[marks.hw0], tHw1: ts[marks.hw1], tT: ts[marks.tIdx], tTown: ts[marks.town0] });
}
/** Where the coach is t s after leaving (out: { x, z, h, v, i, moving }). */
export function poseAt(P, t, out = {}) {
    const { ts, xs, vs, n } = P;
    if (t <= 0) { out.i = 0; out.x = xs[0]; out.z = xs[1]; out.h = segH(P, 0); out.v = 0; return out; }
    if (t >= P.dur) { const k = n - 1; out.i = k; out.x = xs[k * 2]; out.z = xs[k * 2 + 1]; out.h = segH(P, k - 1); out.v = 0; return out; }
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ts[m] <= t) lo = m; else hi = m; }
    // (a hold at point lo: it stands there until the hold is up)
    const t0 = ts[lo] + P.holdAt[lo], span = ts[hi] - t0;
    const u = span > 0 ? Math.max(0, Math.min(1, (t - t0) / span)) : 1;
    out.i = lo;
    out.x = xs[lo * 2] + (xs[hi * 2] - xs[lo * 2]) * u; out.z = xs[lo * 2 + 1] + (xs[hi * 2 + 1] - xs[lo * 2 + 1]) * u;
    // (heading: this segment's, blended into the next one's over the second half — corners turn, they don't snap)
    const h0 = segH(P, lo), h1 = segH(P, Math.min(n - 2, hi));
    let dh = h1 - h0; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    out.h = h0 + dh * Math.max(0, u - 0.5) * 2;
    out.v = vs[lo] + (vs[hi] - vs[lo]) * u;
    return out;
}
function segH(P, i) {
    const { xs, n } = P;
    i = Math.max(0, Math.min(n - 2, i));
    return Math.atan2(xs[i * 2 + 2] - xs[i * 2], xs[i * 2 + 3] - xs[i * 2 + 1]);
}
/** The first time the coach is within `m` metres (path length) of town B's exit taper — the nap's "last stretch". */
export function lastStretch(P, m) {
    let acc = 0, i = P.hw1;
    for (; i > P.hw0 && acc < m; i--) acc += Math.hypot(P.xs[i * 2] - P.xs[i * 2 - 2], P.xs[i * 2 + 1] - P.xs[i * 2 - 1]);
    return P.ts[i];
}
export const pathDebug = { CACHE, stopAt, build, poseAt, lastStretch };
