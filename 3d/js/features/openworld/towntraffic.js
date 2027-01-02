// features/openworld — a town's traffic in a 🎉 PARTY: the same minivans in the same
// places at the same party time on every friend's screen. The town's own drivers react to
// whoever's in front of them (each screen would disagree within seconds), so in a party
// they stay home and these take over: every car loops round ONE block, right turns only,
// at a constant speed. Right-turn block loops never share a lane or cross in a box (each
// corner stays in its own quadrant), so they need no AI at all — a car's pose is a pure
// function of (party seed, block, party clock), like the highway's party traffic. It's
// Lakewood: nobody stops at the 4-way stops anyway. Cars are immune (a bump bounces
// Lulu, never the car — one screen must never knock a minivan off its loop).
// HOLDING BACK (ci/traffichit, the same rule as the shared highway's): a player in its way — her car, her figure, another
// player drawn on this screen — and the car brakes and waits behind her on THIS screen, then catches the clock up a little
// faster than it lost it. Its place is still a pure function of the clock, just of its OWN clock: `data.lag` ms behind
// (`data.at` = that clock, so live pose = townCarsAt(at)). Everything goes by the real time between two looks, never by the
// frame's capped step, so a slow phone's cars stop for her too. See lagClock().
// CLAIMS (features/party's carjack plumbing): a minivan Lulu steps out in front of / flags down / rams
// leaves its loop for everyone — it brakes along the loop to a stop L m on and eases toward the kerb, a pure
// function of (the claim, the clock) like everything else here — and is hers to jack; once she drives off
// in it, it's gone ("j"). Keys carry the town: "tw:<town>:<loop>:<n>".
import { HZ } from "../animals/hazards.js";
import { ctx, on } from "../../core/ctx.js";
import { kindSpec } from "../../traffic.js";
import { models, ensureModels } from "../../models.js";
import { flowOf, share, V as FV } from "../town/flow.js";
import { freshDriver } from "../town/cars.js";
import { worldClockAt, hourOf, hourNow } from "../../core/daytime.js";
const ASKED = new Set();   // models asked for once (a loop car waits for its own)

const LANE = 1.75, R = 5.5, V = 7, BUS_V = 5.6, FAR = 140, STOP_DWELL = 8;
export const TT = { town: null, seed: 0, loops: [], cars: new Map(), plan: null, claims: new Map(), dead: new Set(), clock: null, holdMs: 0, solo: false,
    flow: [], fcars: new Map() };

function h01(a, b) { let h = Math.imul(a ^ 0x2545F491, 0x9E3779B1) ^ Math.imul(b + 0x6C8E9CF5, 0x85EBCA77); h ^= h >>> 15; h = Math.imul(h, 0xC2B2AE3D); h ^= h >>> 13; return (h >>> 0) / 4294967296; }

/** The loops for a town plan (local coords): one per block that a car can circle without
 *  cutting through the traffic circle or the double-parked vans. */
export function planLoops(plan, seed, town = "", extra = null) {
    const loops = [];
    const circ = plan.circle;
    const haz = [];
    for (const hz of plan.def.hazards || []) {
        const st = plan.byName[hz.street];
        if (st) haz.push(st.axis === "ns" ? { x: st.c - hz.d, z: hz.along } : { x: hz.along, z: st.c + hz.d });
    }
    plan.BLOCKS.forEach((b, i) => {
        if (circ && [b.x0, b.x1].some(x => Math.abs(x - circ.x) < 1) && [b.z0, b.z1].some(z => Math.abs(z - circ.z) < 1)) return;
        // a plain rectangle of grid streets whose one-ways (if any) run the loop's way (Midwood: E 8th / 15th / 16th)
        if (b.sides) {
            const dirs = { e: 1, n: -1, w: -1, s: 1 };
            const bad = Object.entries(dirs).some(([f, dir]) => { const st = plan.STREETS[b.sides[f]]; return !st || st.axis === "diag" || (st.oneway && st.oneway !== dir); });
            if (bad || (b.poly && b.poly.length !== 4)) return;
        }
        const X0 = b.x0 + LANE, X1 = b.x1 - LANE, Z0 = b.z0 + LANE, Z1 = b.z1 - LANE;
        if (X1 - X0 < 4 * R || Z1 - Z0 < 4 * R) return;
        if (haz.some(p => p.x > X0 - 3 && p.x < X1 + 3 && p.z > Z0 - 3 && p.z < Z1 + 3 && (Math.abs(p.x - X0) < 3 || Math.abs(p.x - X1) < 3 || Math.abs(p.z - Z0) < 3 || Math.abs(p.z - Z1) < 3))) return;
        // counter-clockwise in (x, z) = the block always on the driver's right (the game's lanes)
        const segs = [
            { k: "L", ax: X1, az: Z0 + R, bx: X1, bz: Z1 - R },
            { k: "A", cx: X1 - R, cz: Z1 - R, a0: 0 },
            { k: "L", ax: X1 - R, az: Z1, bx: X0 + R, bz: Z1 },
            { k: "A", cx: X0 + R, cz: Z1 - R, a0: Math.PI / 2 },
            { k: "L", ax: X0, az: Z1 - R, bx: X0, bz: Z0 + R },
            { k: "A", cx: X0 + R, cz: Z0 + R, a0: Math.PI },
            { k: "L", ax: X0 + R, az: Z0, bx: X1 - R, bz: Z0 },
            { k: "A", cx: X1 - R, cz: Z0 + R, a0: Math.PI * 1.5 },
        ];
        let len = 0;
        for (const s of segs) { s.u0 = len; s.len = s.k === "L" ? Math.hypot(s.bx - s.ax, s.bz - s.az) : Math.PI / 2 * R; len += s.len; }
        loops.push({ i, block: b.k + "," + b.l, segs, len });
    });
    // who drives where (seeded): most loops get a minivan, some two; one gets the school bus
    const busAt = loops.length ? Math.floor(h01(seed, 911) * loops.length) : -1;
    loops.forEach((L, j) => {
        L.cars = [];
        const n = (h01(seed, j * 3 + 1) < 0.8 ? 1 : 0) + (h01(seed, j * 3 + 2) < 0.3 ? 1 : 0);
        for (let k = 0; k < n; k++) L.cars.push({ key: `tw:${town}:${L.i}:${k}`, phase: (h01(seed + 5, j * 7 + k) + k * 0.5) * L.len, kind: j === busAt && k === 0 ? "town_bus" : "town_van", v: j === busAt && k === 0 ? BUS_V : V });
    });
    // 🌍 online (ci/sharedtowns): the town's EXTRA drivers (def.traffic, bar the cop — the law is each player's own) ride
    // the loops too, each on a seeded loop with room for it, half a lap from whoever's there — the same cars everywhere
    if (extra && loops.length) {
        const kinds = [];
        for (const [kind, n] of Object.entries(extra)) for (let i = 0; i < n; i++) kinds.push(kind);
        const order = loops.map((L, j) => j).sort((a, b) => h01(seed + 17, a) - h01(seed + 17, b));
        let x = 0;
        for (let pass = 0; pass < 3 && x < kinds.length; pass++) for (const j of order) {
            if (x >= kinds.length) break;
            const L = loops[j];
            if (L.cars.length >= 2 + pass || L.len < 70) continue;
            const kind = kinds[x], v = L.cars.length ? L.cars[0].v : kind === "town_citybus" || kind === "town_sweeper" ? BUS_V : V;
            const base = L.cars.length ? L.cars[0].phase + L.len * (L.cars.length === 1 ? 0.5 : 0.25 + 0.5 * h01(seed + 23, j)) : h01(seed + 19, j) * L.len;
            L.cars.push({ key: `tw:${town}:${L.i}:x${x}`, phase: base % L.len, kind, v });      // (the loop's own speed: nobody drives through anybody)
            x++;
        }
    }
    // 🚏 the city bus's STOPS (features/useit's shelters): two, mid-way along the loop's two longest opposite sides, a
    // DWELL each — every car on that loop waits there too, so nobody drives through the bus; the dwell is folded into the
    // loop's period (loopU), so a car's pose is still a pure function of the clock. Only when the loop's cars are spaced
    // far enough apart that one never reaches a stop while the one ahead still waits there.
    for (const L of loops) {
        if (!L.cars.some(c => c.kind === "town_citybus")) continue;
        const v = L.cars[0].v, ph = L.cars.map(c => c.phase).sort((a, b) => a - b);
        let gap = L.len;
        for (let k = 0; k < ph.length; k++) gap = Math.min(gap, ((ph[(k + 1) % ph.length] - ph[k]) + L.len) % L.len || L.len);
        if (gap / v < STOP_DWELL + 4) continue;
        const pair = L.segs[0].len + L.segs[4].len >= L.segs[2].len + L.segs[6].len ? [0, 4] : [2, 6];
        L.stops = [];
        for (const j of pair) {
            const sg = L.segs[j], u = sg.u0 + sg.len / 2, o = loopPoint(L, u, {});
            // (the street it runs along: its centre line is LANE to the driver's left; the sidewalk past its outer kerb)
            const rx = -Math.cos(o.h), rz = Math.sin(o.h), cx = o.x - rx * LANE, cz = o.z - rz * LANE;
            const st = plan.STREETS.find(q => q.axis === "ns" ? Math.abs(o.h % Math.PI) < 0.1 && Math.abs(q.c - cx) < 1.5 && cz > Math.min(q.a0, q.a1) && cz < Math.max(q.a0, q.a1)
                : q.axis === "ew" ? Math.abs(Math.abs(o.h) - Math.PI / 2) < 0.1 && Math.abs(q.c - cz) < 1.5 && cx > Math.min(q.a0, q.a1) && cx < Math.max(q.a0, q.a1) : false);
            if (!st || st.outer == null) continue;
            L.stops.push({ u, x: o.x, z: o.z, h: o.h, cx, cz, rx, rz, curb: st.curb, outer: st.outer, walk: st.walk, street: st.name });
        }
        if (L.stops.length) { L.stops.sort((a, b) => a.u - b.u); L.dwell = STOP_DWELL; } else delete L.stops;
    }
    // (…and none ever turns through a car of the through traffic — worked out once a town + seed + hour's drivers: coming back is free)
    const key = `${town}:${seed}:${JSON.stringify(extra)}`, had = TUNED.get(plan) && TUNED.get(plan).key === key ? TUNED.get(plan) : null;
    if (had) { loops.tuned = had.rep; loops.forEach((L, i) => L.cars.forEach((c, k) => { [c.v, c.phase] = had.cars[i][k]; })); }
    else { loops.tuned = tuneLoops(loops, planFlow(plan, seed, town), RAW); TUNED.set(plan, { key, rep: loops.tuned, cars: loops.map(L => L.cars.map(c => [c.v, c.phase])) }); }
    return loops;
}
const TUNED = new WeakMap();
/** The full search, for the test: the same loops, tuned slot by slot (planLoops must give exactly this). */
export function tuneCheck(plan, seed, town, extra = null) {
    TUNED.delete(plan); const t0 = performance.now(), fast = planLoops(plan, seed, town, extra), t1 = performance.now(), n = tuneLoops.runs, again = planLoops(plan, seed, town, extra), free = tuneLoops.runs === n, t2 = performance.now();
    TUNED.delete(plan); RAW = true; let slow; try { slow = planLoops(plan, seed, town, extra); } finally { RAW = false; TUNED.delete(plan); }
    const say = ls => JSON.stringify([ls.map(L => L.cars.map(c => [c.key, c.v, c.phase])), ls.tuned]);
    return { same: say(fast) === say(slow), kept: free && say(again) === say(slow), ms: [t1 - t0, t2 - t1, performance.now() - t2], cars: fast.reduce((n, L) => n + L.cars.length, 0), tuned: fast.tuned.length };
}
let RAW = false;

/** Where a loop car is along its loop at time t (s) — the arc length, with the bus stops' dwells folded in (a car at a
 *  stop waits there STOP_DWELL s; the loop's period grows by that much per stop). → { u, wait: s left at a stop or 0 } */
export function loopAt(L, phase, v, t, out = {}) {
    if (!L.stops || !L.dwell) { out.u = phase + v * t; out.wait = 0; out.stop = -1; return out; }
    const D = L.dwell, P = L.len / v + D * L.stops.length;
    const tt = (((phase / v + t) % P) + P) % P;
    let lastT = 0, lastU = 0;
    for (let k = 0; k < L.stops.length; k++) {
        const S = L.stops[k], ta = lastT + (S.u - lastU) / v;
        if (tt < ta) { out.u = lastU + v * (tt - lastT); out.wait = 0; out.stop = -1; return out; }
        if (tt < ta + D) { out.u = S.u; out.wait = ta + D - tt; out.stop = k; return out; }
        lastT = ta + D; lastU = S.u;
    }
    out.u = lastU + v * (tt - lastT); out.wait = 0; out.stop = -1;
    return out;
}
/** Seconds until the car reaches stop k (0 while it's there), at time t. */
export function loopEta(L, phase, v, t, k) {
    if (!L.stops || !L.dwell || !L.stops[k]) return Infinity;
    const D = L.dwell, P = L.len / v + D * L.stops.length;
    const tt = (((phase / v + t) % P) + P) % P;
    let ta = 0, lastU = 0;
    for (let j = 0; j <= k; j++) { ta += (L.stops[j].u - lastU) / v + (j < k ? D : 0); lastU = L.stops[j].u; }
    if (tt >= ta && tt < ta + D) return 0;
    return ((ta - tt) % P + P) % P;
}
const _la = {};

/** A loop's pose at arc length u (local): out {x, z, h}. */
export function loopPoint(L, u, out) {
    u = ((u % L.len) + L.len) % L.len;
    let s = L.segs[L.segs.length - 1];
    for (const sg of L.segs) if (u < sg.u0 + sg.len) { s = sg; break; }
    const f = u - s.u0;
    if (s.k === "L") {
        const t = f / s.len;
        out.x = s.ax + (s.bx - s.ax) * t; out.z = s.az + (s.bz - s.az) * t;
        out.h = Math.atan2(s.bx - s.ax, s.bz - s.az);
    } else {
        const th = s.a0 + f / R;
        out.x = s.cx + R * Math.cos(th); out.z = s.cz + R * Math.sin(th);
        out.h = Math.atan2(-Math.sin(th), Math.cos(th));
    }
    return out;
}

/** Every party town car's world pose at party time T (ms). Pure — the test compares screens with it. */
export function townCarsAt(Tms) {
    const out = [], p = {}, t = Tms / 1000;
    for (const L of TT.loops) for (const c of L.cars) {
        if (TT.claims.has(c.key) || TT.dead.has(c.key)) continue;     // (off its loop: claimed / taken)
        loopPoint(L, loopAt(L, c.phase, c.v, t, _la).u, p);
        worldPose(p);
        out.push({ key: c.key, kind: c.kind, x: p.x, z: p.z, h: p.h });
    }
    return out;
}

const _p = {};
/** A local pose {x, z, h} → world, in place (the town can stand turned at its interchange). */
function worldPose(o) { if (!TT.plan) return o; const h = o.h; TT.plan.world(o.x, o.z, o); o.h = TT.plan.wh(h); return o; }
const smooth = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
/** A loop car's pose at party time T (ms): on its loop, or — claimed — braking to a stop and easing to the kerb. */
function poseAt(L, phase, v, key, Tms, out) {
    const cl = TT.claims.get(key);
    if (!cl || Tms < cl.T0) { loopAt(L, phase, v, Tms / 1000, _la); loopPoint(L, _la.u, out); out.speed = _la.wait > 0 ? 0 : v; out.wait = _la.wait; return out; }
    const Ls = Math.max(0.5, cl.L), Ts = 2 * Ls / v, tau = Math.max(0, (Tms - cl.T0) / 1000), tt = Math.min(tau, Ts);
    loopPoint(L, loopAt(L, phase, v, cl.T0 / 1000, _la).u + v * tt - v * v * tt * tt / (4 * Ls), out);
    const off = cl.dS * smooth(tau / Ts);                 // toward the kerb (the block is on the driver's right)
    out.x += -Math.cos(out.h) * off; out.z += Math.sin(out.h) * off;
    out.speed = tau >= Ts ? 0 : v - v * v * tau / (2 * Ls);
    return out;
}
/** 🚌 OFFLINE ONLY (the solo city bus — nobody else's screen to agree with): something in its lane just ahead — a town
 *  driver waiting at a stop sign, Lulu (in her car or on foot), a parked car shoved into the lane — and it waits instead of
 *  driving through it: its clock holds (TT.holdMs), which the stops' boards, the doors and the ride read the same way. */
/** 🚌 Offline: every wait puts the bus off the moment tuneLoops found for it, so before it turns through the through traffic's lane it looks
 *  where those cars will be (once it's IN the lane they look out for it: flowBlocked). */
const _bm = {}, _bf = {};
function busMeets(c, T) {
    if (!TT.fcars.size) return false;
    const D = c.data, L = D.loop, t0 = T / 1000, now = loopPoint(L, loopAt(L, D.phase, D.v, t0, _lb).u, {}), near = [];
    for (const F of TT.flow) { const d = flowDist(F, now); if (d < 3.2) return false; if (d < 26) for (const k of F.cars) if (TT.fcars.has(k.key)) near.push([F, flowClock(k) / 1000 + k.phase, k.held]); }
    for (let t = 0.15; t < 4 && near.length; t += 0.15) {
        loopPoint(L, loopAt(L, D.phase, D.v, t0 + t, _lb).u, _bm);
        const fx = Math.sin(_bm.h) * 3.4, fz = Math.cos(_bm.h) * 3.4;
        for (const [F, tau, held] of near) {
            flowLocal(F, tau + (held ? 0 : t), _bf);
            for (const k of [-1, 0, 1]) if (Math.hypot(_bm.x + fx * k - _bf.x, _bm.z + fz * k - _bf.z) < 2.9) return true;
        }
    }
    return false;
}
/** The points of a turn (local) every ~1.5 m, from `from` m along it on. */
function turnDots(pts, from = 0) {
    const out = []; let at = 0;
    for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], sl = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(sl / 1.5));
        for (let k = 0; k <= n; k++) if (at + sl * k / n >= from) out.push({ x: a.x + (b.x - a.x) * k / n, z: a.z + (b.z - a.z) * k / n });
        at += sl;
    }
    return out;
}
/** 🚌 Offline: is the city bus in the way of a turn (local points), or will it be in the next 5 s? The driver waits at the line. (One turned
 *  left right in front of it: they stood nose to nose in the crossing for good, and Ocean Pkwy filled up behind them.) */
export function busCrosses(pts, hx, hz) {
    if (!TT.solo || !TT.clock) return false;
    const T = TT.clock() / 1000; let dots = null;
    for (const c of TT.cars.values()) {
        const D = c.data; if (!D || !D.loop || TT.claims.has(D.key)) continue;
        // (right behind this driver in its own lane: it waits for them, not they for it; hx, hz = the way they drive)
        const b0 = loopPoint(D.loop, loopAt(D.loop, D.phase, D.v, T, _lb).u, _bm), bx = b0.x - pts[0].x, bz = b0.z - pts[0].z;
        if (bx * hx + bz * hz < 0 && Math.abs(bx * hz - bz * hx) < 2.5) continue;
        for (let t = 0; t < (TT.holding ? 0.1 : 5); t += 0.25) {
            loopPoint(D.loop, loopAt(D.loop, D.phase, D.v, T + t, _lb).u, _bm);
            if (Math.hypot(_bm.x - pts[0].x, _bm.z - pts[0].z) > 45) continue;
            const fx = Math.sin(_bm.h) * 3.4, fz = Math.cos(_bm.h) * 3.4;
            if (!dots) dots = turnDots(pts);
            for (const k of [-1, 0, 1]) for (const p of dots) if (Math.hypot(_bm.x + fx * k - p.x, _bm.z + fz * k - p.z) < 2.9) return true;
        }
    }
    return false;
}
function blockedAhead(c, T) {
    if (busMeets(c, T)) return true;
    // (along the loop itself — round its corners too: points 3, 6 and 9 m on from where it is now)
    const D = c.data, L = D.loop, u = loopAt(L, D.phase, D.v, T / 1000, _lb).u, pts = [];
    for (const k of [3, 6, 9]) pts.push(worldPose(loopPoint(L, u + k, {})));
    const near = (x, z, r) => pts.some(p => Math.hypot(p.x - x, p.z - z) < r);
    for (const o of ctx.traffic.cars) if (o !== c && !(o.data && o.data.loop) && near(o.x, o.z, 2.2)) return true;
    // (a driver on its way round the corner into the bus's lane: let it in)
    for (const o of ctx.traffic.cars) {
        const q = o.data && o.data.town;
        if (!q || q.mode !== "turn" || o.speed < 1) continue;
        const e = q.turn.pts[q.turn.pts.length - 1], w = worldPose({ x: e.x, z: e.z, h: 0 });
        for (const k of [6, 9, 12]) { const p = worldPose(loopPoint(L, u + k, {})); if (Math.hypot(p.x - w.x, p.z - w.z) < 3) return true; }
    }
    // (…and one that has just begun to turn across it, however slowly: it finishes its turn)
    for (const o of ctx.traffic.cars) {
        const q = o.data && o.data.town;
        if (!q || q.mode !== "turn" || q.stuck > 1.5 || Math.hypot(o.x - c.x, o.z - c.z) > 40) continue;
        const now = loopPoint(L, u, {}), fx = Math.sin(now.h) * 3.4, fz = Math.cos(now.h) * 3.4, D2 = turnDots(q.turn.pts, q.turn.u);
        if (D2.some(p => [-1, 0, 1].some(k => Math.hypot(p.x - now.x - fx * k, p.z - now.z - fz * k) < 2.6))) continue;      // (the bus is in ITS way already: the bus goes)
        for (const k of [4.5, 6, 8, 10, 12]) { const b = loopPoint(L, u + k, {}); if (D2.some(p => Math.hypot(p.x - b.x, p.z - b.z) < 2.6)) return true; }
    }
    const onFoot = ctx.foot && ctx.foot.active, P = onFoot ? ctx.foot.pos : ctx.car && ctx.car.pos;
    if (P && near(P.x, P.z, onFoot ? 1.5 : 2.2)) return true;
    for (const h of HZ.list) if (near(h.x, h.z, 1.5 + h.r)) return true;
    const TN = ctx.town && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T;
    if (TN && TN.near) for (const p of pts) for (const k of TN.near(p.x, p.z)) if (!k.off && k.kind === "car" && Math.hypot(k.x - p.x, k.z - p.z) < (k.r || 1) + 1.1) return true;
    return false;
}
const _lb = {}, SLIP_S = 0.5;
/** (tests) why the solo bus would / wouldn't hold now: its loop points ahead + what's near them */
export function holdDebug(c) { const T = TT.clock ? TT.clock() : 0, D = c.data, L = D.loop, u = loopAt(L, D.phase, D.v, T / 1000, {}).u; return { blocked: blockedAhead(c, T), why: busMeets(c, T) ? "a gap in the through traffic" : blockedAhead(c, T) ? "something in its lane" : "", u, pts: [3, 6, 9].map(k => { const p = worldPose(loopPoint(L, u + k, {})); return [+p.x.toFixed(1), +p.z.toFixed(1)]; }), car: [c.x, c.z], solo: TT.solo, planSame: TT.plan === (ctx.town && ctx.town.plan) }; }
function ai(dt, c) {
    const D = c.data, L = D.loop;
    // (offline: once a frame, if any solo car is blocked at the pose it was last drawn at, the clock holds for ALL the real
    //  time since — a long frame (a hitch) must not let the bus leap through what's in front of it)
    if (TT.solo && TT.rawClock && TT.holdF !== ctx.frames) {
        TT.holdF = ctx.frames;
        const raw = TT.rawClock();
        if (TT.lastRaw != null && raw > TT.lastRaw) {
            const Tprev = TT.lastRaw - TT.holdMs;
            TT.holding = false;
            for (const cc of TT.cars.values()) if (cc.data && cc.data.loop && !TT.claims.has(cc.data.key) && blockedAhead(cc, Tprev)) { TT.holdMs += raw - TT.lastRaw; TT.holding = true; break; }
        }
        TT.lastRaw = raw;
    }
    const now = TT.clock ? TT.clock() : ctx.party ? ctx.party.clock() : ctx.time * 1000;
    // (a claim, hers or a friend's: from here every screen goes by it. Its own wait behind somebody so far is dropped, or the same van would
    //  stand 8 m from her on one screen and 12 m on the other)
    const news = D.partyClaim && D.slipFor !== D.partyClaim;
    if (news && !TT.solo) { D.own = D.seen = now; D.lag = 0; D.side = 0; D.past = 0; D.stood = 0; }
    const T = TT.solo ? now : lagClock(c, now, D.v, L, (ms, o) => worldPose(poseAt(L, D.phase, D.v, D.key, ms, o)));
    worldPose(poseAt(L, D.phase, D.v, D.key, T, _p));
    swing(D, _p);
    // (a friend's claim is a moment on its way: by then this screen's van has driven on past the place where it stopped for her. It
    //  rolls there in half a second; it snapped, up to 1.6 m in one frame — ci/polish-engine)
    if (news) {
        D.slipFor = D.partyClaim;
        const dx = c.x - _p.x, dz = c.z - _p.z, m = Math.hypot(dx, dz);
        D.slip = dt > 0 && m > 0.05 && m < 8 ? { x: dx, z: dz, t: SLIP_S } : null;
    }
    if (D.slip) { const k = smooth((D.slip.t -= dt) / SLIP_S); _p.x += D.slip.x * k; _p.z += D.slip.z * k; if (D.slip.t <= 0) D.slip = null; }
    c.x = _p.x; c.z = _p.z; c.h = _p.h; c.speed = _p.speed * (TT.solo ? (TT.holding ? 0 : 1) : D.rate == null ? 1 : D.rate);      // (holding = standing: a driver at the next line waited for the bus that waited for it)
    D.at = T;
}
// ── holding back behind a player (online / in a party) ──
const HOLD = { see: 24, lat: 2.3, latFoot: 1.6, brake: 9, pick: 4, catchUp: 1.4, room: 1.6, snap: 220,
    // (somebody just STANDING there — a phone put down in the middle of the avenue: after `patience` s behind them the driver
    //  goes round, `side` m over to the left, when that way is clear; or one idle player would stop a street for everyone)
    patience: 15, side: 2.8, over: 1.2, creep: 1.1 };
/** A pose moved over by a car's swing round somebody (D.side m to its left). */
function swing(D, o, side = D.side || 0) {
    if (!side) return o;
    o.x += Math.cos(o.h) * side; o.z -= Math.sin(o.h) * side;
    return o;
}
const BL = { f: -1, list: [], mv: [] };
/** Every player drawn on this screen, once a frame: { x, z, vx, vz, foot }. */
function playersHere() {
    if (BL.f === ctx.frames) return BL.list;
    BL.f = ctx.frames; BL.list.length = 0; BL.mv.length = 0;
    const onFoot = ctx.foot && ctx.foot.active && ctx.foot.pos, car = ctx.car;
    if (onFoot) BL.list.push({ x: onFoot.x, z: onFoot.z, vx: 0, vz: 0, foot: true });
    else if (car) BL.list.push({ x: car.pos.x, z: car.pos.z, vx: car.vx || 0, vz: car.vz || 0, foot: false });
    try {
        if (ctx.party && ctx.party.active && ctx.party.friendMovers) ctx.party.friendMovers(BL.mv);
        else if (ctx.mp && ctx.mp.drawnPeers) ctx.mp.drawnPeers(BL.mv);
    } catch (e) { /* (no multiplayer) */ }
    for (const p of BL.mv) BL.list.push({ x: p.x, z: p.z, vx: 0, vz: 0, foot: !!p.foot });
    for (const h of HZ.list) BL.list.push({ x: h.x, z: h.z, vx: 0, vz: 0, foot: true });      // (a sheep in the road: features/animals)
    return BL.list;
}
const _h = {};
/**
 * Car c's own clock (ms) this frame: the shared clock `now` less its lag. pose(ms, out) = where it is at a time; v = its
 * speed (m/s); track = its loop / corridor (the cars on it queue behind a held one).
 */
function lagClock(c, now, v, track, pose) {
    const D = c.data, last = D.own;
    if (last == null || !(now >= last)) { D.own = now; D.lag = 0; D.cur = v; D.rate = 1; return now; }     // (new, or the clock was set back)
    const sec = Math.max(0, now - (D.seen != null ? D.seen : now)) / 1000;
    D.seen = now;
    const P = playersHere(), near = [];
    // (not whoever is ON it — she, or a friend, riding the city bus: inside its own body nobody is in its way)
    const hx = Math.sin(c.h), hz = Math.cos(c.h), half = c.spec.len / 2;
    for (const p of P) {
        const dx = p.x - c.x, dz = p.z - c.z;
        if (Math.abs(dx) > 60 || Math.abs(dz) > 60) continue;
        if (Math.abs(dx * hx + dz * hz) < half && Math.abs(dz * hx - dx * hz) < c.spec.halfW + 0.1) continue;
        near.push(p);
    }
    if (!near.length && !(D.lag > 0) && !D.side) { D.own = now; D.cur = v; D.rate = 1; return now; }
    // what's in its way, along its own path: the nearest of the players + a held car of the same track ahead of it
    const nose = Math.max(...c.spec.circles) + c.spec.r;
    let room = 1e9, lead = 0;
    const cars = [];
    for (const o of ctx.traffic.cars) if (o !== c && o.data && o.data.lag > 0 && (o.data.loop || o.data.corr) === track && Math.abs(o.x - c.x) < 40 && Math.abs(o.z - c.z) < 40) cars.push(o);
    const at = m => swing(D, pose(last + m / v * 1000, _h), D.past ? HOLD.side : D.side || 0);      // (on its way round: the way round is what must be clear)
    let still = false, mAt = 0;
    if (near.length || cars.length) for (let m = 1; m <= HOLD.see + nose && room === 1e9; m++) {
        const q = at(m), fx = Math.sin(q.h), fz = Math.cos(q.h);
        for (const p of near) {
            const dx = p.x - q.x, dz = p.z - q.z;
            if (Math.abs(dx * fx + dz * fz) > 0.8 || Math.abs(dz * fx - dx * fz) > (p.foot ? HOLD.latFoot : HOLD.lat)) continue;
            room = m - nose - (p.foot ? 0.6 : 2.3) - HOLD.room; lead = Math.max(0, p.vx * fx + p.vz * fz); still = Math.hypot(p.vx, p.vz) < 0.5; mAt = m; break;
        }
        if (room === 1e9) for (const o of cars) if (Math.hypot(o.x - q.x, o.z - q.z) < 1.2) { room = m - nose - 2.6 - HOLD.room; lead = o.speed || 0; break; }
    }
    // (as fast as it can still stop short of her; from a stop it picks up gently; behind the clock it hurries a little)
    const cap = room < 1e9 ? Math.sqrt(lead * lead + 2 * HOLD.brake * Math.max(0, room)) : 1e9;
    const top = D.lag > 0 ? v * HOLD.catchUp : v;
    let cur = Math.min(top, cap, (D.cur != null ? D.cur : v) + HOLD.pick * sec);
    if (room <= 0 && lead < 0.3) cur = 0;
    // going round: waited long enough, and nobody and nothing on the way past
    D.stood = cur < 0.2 && still ? (D.stood || 0) + sec : 0;
    if (!D.past && D.stood > HOLD.patience) {
        let clear = true;
        const end = mAt + nose + 5;
        for (let m = 0; m <= end + 6 && clear; m++) {
            const q = swing(D, pose(last + m / v * 1000, _h), HOLD.side);
            for (const p of near) if (Math.hypot(p.x - q.x, p.z - q.z) < (p.foot ? 1.7 : 2.4)) { clear = false; break; }
            if (clear) for (const o of ctx.traffic.cars) if (o !== c && Math.abs(o.x - q.x) < 3 && Math.abs(o.z - q.z) < 3) { clear = false; break; }
        }
        if (clear) D.past = last + end / v * 1000; else D.stood = HOLD.patience - 2;      // (not now: look again in 2 s)
    }
    if (D.past && last > D.past) D.past = 0;
    const want = D.past ? HOLD.side : 0, off = want - (D.side || 0);
    if (off) {
        D.side = (D.side || 0) + Math.sign(off) * Math.min(Math.abs(off), HOLD.over * sec);
        if (D.past && Math.abs(off) > 0.5) cur = Math.min(Math.max(cur, 0.4), HOLD.creep);      // (over first, slowly; then past)
        if (Math.abs(D.side) < 0.01) D.side = 0;
    }
    let own = last + Math.min(cur / v * sec, room < 1e9 ? Math.max(0, room + lead * sec) / v : 1e9) * 1000;
    if (own >= now - 1) { own = now; cur = Math.min(cur, v); if (room === 1e9) cur = v; }
    // (left far behind with nobody near: back on the clock, out of everyone's sight)
    else if (!near.length) {
        const q = pose(now, _h);
        if (P.every(p => Math.hypot(p.x - c.x, p.z - c.z) > HOLD.snap && Math.hypot(p.x - q.x, p.z - q.z) > HOLD.snap)) { own = now; cur = v; }
    }
    D.own = own; D.lag = now - own; D.cur = cur; D.rate = Math.min(1, cur / v);
    return own;
}
/** Make this screen's car match claim `key` (mine: hers to jack — streets' carjack reads streetsHold). */
function fitClaim(c, key, cl) {
    Object.assign(c.data, { party: null, owTown: false, partyClaim: key, wasParty: key, partyClaimBy: cl.by, local: !!cl.mine, streetsHold: !!cl.mine });
    c.noNearMiss = true;
}
/** features/party's claim handler for "tw:…" keys (see party/index.js claimShared). */
export const townClaims = {
    add(key, T0, L, dS, by, mine, hail) {
        if (TT.dead.has(key)) return false;
        const old = TT.claims.get(key);
        if (old && (old.T0 < T0 || (old.T0 === T0 && String(old.by) <= String(by)))) return false;
        const cl = { T0: Math.round(T0), L: Math.max(0.5, Math.min(60, +L || 10)), dS: Math.max(-2, Math.min(2, +dS || 0)), by, mine: !!mine, hail: !!hail };
        TT.claims.set(key, cl);
        const c = TT.cars.get(key);
        if (c && ctx.traffic && ctx.traffic.cars.includes(c)) fitClaim(c, key, cl);
        return true;
    },
    kill(key) {
        TT.dead.add(key);
        const c = TT.cars.get(key) || null;
        TT.cars.delete(key);
        return c;
    },
    claimed: key => TT.claims.has(key),
    ahead: (c, x, z, far) => laneAhead(c, x, z, far),
    plan: (c, opts) => ({ L: opts.L != null ? Math.max(0.5, opts.L) : Math.max(4, c.speed * c.speed / 8), dS: 1.2 })      /* (a stop asked for is the stop: a van that stood already drove on 2 m) */,
    /** the claims' cars (mine first) */
    get mine() { return [...TT.claims].filter(([k, cl]) => cl.mine && !TT.dead.has(k)).map(([k]) => TT.cars.get(k)).filter(Boolean); },
    pose(key, Tms) {
        for (const L of TT.loops) for (const k of L.cars) if (k.key === key) { const o = worldPose(poseAt(L, k.phase, k.v, key, Tms, {})); return { x: o.x, z: o.z, h: o.h, speed: o.speed }; }
        return null;
    },
};
// a new party run: nobody has claimed anything yet
on("run:start", () => { TT.claims.clear(); TT.dead.clear(); });

/** In a party town: make sure every loop car exists (call each frame; cheap when nothing changed). */
export function syncTownTraffic(town, plan, seed, clockFn = null, extra = null, only = null) {
    const tr = ctx.traffic;
    if (!tr || !plan) return;
    // (null = the party clock; 🌍 online without a group: the world clock; offline (`only`): the device's clock less the
    //  time the solo bus has held behind something in its lane — TT.holdMs, see blockedAhead)
    if (TT.town !== town || TT.seed !== seed || TT.plan !== plan || TT.only !== only) {
        clearTownTraffic();
        TT.town = town; TT.seed = seed; TT.plan = plan; TT.only = only;
        TT.loops = planLoops(plan, seed, town, extra);
        // (offline: only one kind rides — the city bus — on the loop and with the stops it would have online)
        if (only) for (const L of TT.loops) L.cars = L.cars.filter(c => c.kind === only);
    }
    TT.solo = !!only;
    TT.rawClock = only ? clockFn : null;
    TT.clock = only && clockFn ? () => clockFn() - TT.holdMs : clockFn;
    for (const L of TT.loops) for (const k of L.cars) {
        if (TT.dead.has(k.key)) continue;                  // taken for good (jacked)
        let c = TT.cars.get(k.key);
        if (c && tr.cars.includes(c)) continue;
        // (the town's own models load with the town — an attached town's zone can start before they're in: wait for them,
        //  a missing model threw in traffic.make every frame — friendsjobs in Midwood, partyplus' loop minivan)
        const spec = kindSpec(k.kind);
        const mk = spec && (spec.model || k.kind);
        if (!spec || !models[mk]) { if (mk && !ASKED.has(mk)) { ASKED.add(mk); ensureModels([mk]).catch(() => ASKED.delete(mk)); } continue; }
        c = tr.add(k.kind, ctx.car.s, LANE, 1, k.v, {
            ai, keep: true, immune: true,
            data: { party: k.key, key: k.key, owTown: true, loop: L, phase: k.phase, v: k.v, at: 0 },
            onRemove: car => { if (TT.cars.get(car.data.key) === car) TT.cars.delete(car.data.key); },
        });
        c.free = true;
        c.onCrash = e => { try { if (ctx.party && ctx.party.sharedCrash) ctx.party.sharedCrash(c, e); } catch (err) { console.error(err); } return false; };
        const cl = TT.claims.get(k.key);
        if (cl) fitClaim(c, k.key, cl);
        if (!c.obj.userData.owLean) { c.obj.userData.owLean = true; c.obj.traverse(o => { if (o.isMesh) o.castShadow = /^(Paint|BusYellow)$/.test(o.material.name); }); }
        ai(0, c); tr.place(c, 0);
        TT.cars.set(k.key, c);
    }
    // far ones hidden (the blocks hide most of them anyway)
    const cam = ctx.camera.position;
    for (const c of TT.cars.values()) c.obj.visible = Math.abs(c.x - cam.x) < FAR && Math.abs(c.z - cam.z) < FAR;
    syncFlow(town, plan, seed, clockFn);
}
export function clearTownTraffic() {
    const tr = ctx.traffic;
    for (const c of TT.cars.values()) { c.obj.visible = true; if (tr) tr.remove(c); }
    TT.cars.clear();
    clearFlow();
    TT.loops = []; TT.town = null; TT.plan = null; TT.only = null; TT.holdMs = 0; TT.solo = false; TT.lastRaw = null; TT.rawClock = null;
}
/** Where (x, z) is from a loop car, along its OWN lane — round its corners too, as the hold looks (lagClock): { lon: metres
 *  on from its middle, lat: metres to the side }, or null when she isn't on its way within `far` m. (Straight ahead only, a
 *  van turning into the street she'd stepped into stopped for her by the hold alone: never claimed, so never hers to take.) */
export function laneAhead(c, x, z, far) {
    const D = c.data, L = D.loop;
    if (!L || D.at == null) return null;
    const u = loopAt(L, D.phase, D.v, D.at / 1000, _lb).u;
    let best = null, bd = 1.7 * 1.7;
    for (let m = 1; m < far; m++) {
        const q = worldPose(loopPoint(L, u + m, _ln)), d = (x - q.x) ** 2 + (z - q.z) ** 2;
        if (d < bd) { bd = d; best = m; } else if (best != null) break;      // (the first pass by her, not the loop's next lap)
    }
    return best == null ? null : { lon: best, lat: Math.sqrt(bd) };
}
const _ln = {};
/** Live cars: [{key, x, z, at, claimed}] (tests compare them with townCarsAt(at) / townClaims.pose(key, at)). */
export function townLive() { return [...TT.cars.values()].map(c => ({ key: c.data.key, x: c.x, z: c.z, at: c.data.at, claimed: !!c.data.partyClaim })); }

// ── 🚗 THROUGH TRAFFIC (ci/fixes7): the corridors of the streets with a FLOW (features/town/flow.js — data by street + hour) ──
// A corridor runs a street's OUTER lanes between its first and last crossing and U-turns in those two boxes; its cars are
// spaced in TIME round it (pose = path(clock + phase)), so they never catch each other, and on every screen of a party /
// the online world they stand in the same places. Which ones are out is decided once a lap — half-way round the far
// U-turn — from the hour then (share()), so a car never appears or vanishes along the street. Offline (nobody to agree
// with) each car keeps its own hold: something in its lane just ahead (her, a town driver, the car in front) and it waits.
const SLOT = 5.9, JITTER = 0.05;      // (s between two of its cars at the busiest · how unevenly, as a share of it)
const FLOW_HOLD = [4, 8, 12];      // (m ahead along its path it looks for something in its lane)
function planFlow(plan, seed, town) {
    const out = [];
    plan.STREETS.forEach((st, si) => {
        const prof = flowOf(st);
        if (!prof || !st.cross || st.cross.length < 2) return;
        const a0 = st.cross[0].a, a1 = st.cross[st.cross.length - 1].a, len = a1 - a0;
        if (len < 80) return;
        const d = Math.min(st.lanes * 3.5 - 1.75, 5.25);      // (the outer lane's middle)
        // (a double-parked hazard van in that lane: no corridor on that street)
        if ((plan.def.hazards || []).some(hz => hz.street === st.name && Math.abs(Math.abs(hz.d) - d) < 2)) return;
        const Ta = Math.PI * d / FV.turn, peak = Math.max(...prof);
        // (its cars come by in SLOTS of SLOT or 2 × SLOT s, its speed trimmed a few % so a whole number of them goes round:
        //  what lets every block loop turn through this lane between two of them, for ever — tuneLoops)
        const P0 = 2 * len / FV.line + 2 * Ta, slot = P0 / Math.max(1, Math.ceil(peak * len / 100)) > SLOT * 1.5 ? 2 * SLOT : SLOT;
        const n = Math.max(1, Math.round(P0 / slot)), P = n * slot, T1 = P / 2 - Ta, v = len / T1;
        // (a seeded order: which cars come out first as the hour fills up — stratified, so exactly `share` of n are out)
        const order = [...Array(n).keys()].sort((x, y) => h01(seed + 41 + si, x) - h01(seed + 41 + si, y));
        const cars = [];
        for (let k = 0; k < n; k++) cars.push({ key: `tf:${town}:${si}:${k}`, k, rank: order.indexOf(k), phase: (k + 0.5 + (h01(seed + 43 + si, k) - 0.5) * 2 * JITTER) * slot, hold: 0, lap: null, on: false, data: null });
        out.push({ st, si, prof, a0, a1, d, T1, Ta, P, n, len, slot, v, cars });
    });
    return out;
}
/** A corridor's pose at time tau (s) in the town's LOCAL frame; the lap starts half-way round the far (a1) U-turn. */
function flowLocal(F, tau, o) {
    const { st, a0, a1, d, T1, Ta, P } = F;
    tau = (((tau + T1 + Ta * 0.5) % P) + P) % P;
    let along, lat;
    if (tau < T1) { along = a0 + F.v * tau; lat = d; }
    else if (tau < T1 + Ta) { const th = (tau - T1) / Ta * Math.PI; along = a1 + d * Math.sin(th); lat = d * Math.cos(th); }
    else if (tau < 2 * T1 + Ta) { along = a1 - F.v * (tau - T1 - Ta); lat = -d; }
    else { const th = (tau - 2 * T1 - Ta) / Ta * Math.PI; along = a0 - d * Math.sin(th); lat = -d * Math.cos(th); }
    if (st.axis === "ns") { o.x = st.c - lat; o.z = along; }
    else if (st.axis === "ew") { o.x = along; o.z = st.c + lat; }
    else { o.x = st.px + st.ux * along + st.rx * lat; o.z = st.pz + st.uz * along + st.rz * lat; }
    return o;
}
/**
 * 🚦 THE BLOCK LOOPS AND THE THROUGH TRAFFIC NEVER MEET (ci/reds2): a loop turns out of an avenue's inner lane THROUGH the
 * corridor's outer one, and with two clocks that had nothing to do with each other a van drove through a van about once a
 * minute somewhere in Midwood — on every screen of the world. Both are periodic, so they can be fitted once and for all:
 * each loop beside a corridor goes round in a whole number of (double) slots — its speed trimmed a few % — so a loop car
 * reaches each turn at the same moment between the same two slots every time round, and it is started at a moment where
 * every one of them is clear. Pure (plan + seed), so every screen fits the same way. → [{ block, v, clear (m) }] (tests)
 */
const CLEAR = { town_van: 3.6, town_carsvc: 3.6, town_sweeper: 4, town_bus: 5.6, town_citybus: 5.6 };
export function tuneLoops(loops, flows, full = false) {
    const rep = []; tuneLoops.runs = (tuneLoops.runs || 0) + 1;
    for (const L of loops) {
        if (!L.cars.length) continue;
        const beside = flows.filter(F => { const p = {}; for (let u = 0; u < L.len; u += 4) { loopPoint(L, u, p); if (flowDist(F, p) < 6) return true; } return false; });
        if (!beside.length) continue;
        const step = Math.max(...beside.map(F => F.slot)), stand = L.stops && L.dwell ? L.dwell * L.stops.length : 0;
        const v0 = L.cars[0].v, m = Math.max(1, Math.round((L.len / v0 + stand) / step)), period = m * step, v = L.len / (period - stand);
        if (!(v > v0 * 0.75 && v < v0 * 1.35)) continue;      // (a tiny block: leave it alone)
        const taken = [], q = {}, o = {}, N = Math.round(period / 0.1);
        for (const c of L.cars) {
            c.v = v;
            const t0 = c.phase / L.len * period;             // (where it was started, as a time round the loop)
            let best = null;
            // (the nearest start to its own that is clear — and as far from the loop's other cars as it was)
            for (let k = 0; k <= Math.ceil(period / 0.4) && !(best && best.clear >= CLEAR[c.kind]); k++) {
                const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.2, ts = (((t0 + off) % period) + period) % period;
                if (taken.some(x => { const d = Math.abs(x - ts); return Math.min(d, period - d) < Math.min(period / (L.cars.length + 1), 7 + (L.stops ? STOP_DWELL : 0)); })) continue;
                const ph = ts * v;
                const run = dist => { let near = 1e9;
                    const beaten = !full && best ? Math.max(1, best.clear + 0.05) : 1;      // (it only gets less: this start can't win any more)
                    for (let i = 0; i < N && near > beaten; i++) {
                        const t = i * 0.1;
                        loopPoint(L, loopAt(L, ph, v, t, o).u, q);
                        for (const F of beside) { if (flowDist(F, q) > 7) continue; near = Math.min(near, dist(F, t, q)); }
                    }
                    return near; };
                let near = run(full ? slotDist : slotNear);
                if (near === 1e9 && !full) near = run(slotDist);      // (never anything within REACH: how far, then)
                if (!best || near > best.clear + 0.05) best = { clear: near, ph, ts };
            }
            if (!best) { taken.push(t0); continue; }
            c.phase = best.ph; taken.push(best.ts);
            rep.push({ block: L.block, key: c.key, v: +v.toFixed(2), clear: +best.clear.toFixed(2) });
        }
    }
    return rep;
}
/** How far a local point is from a corridor's track (m, roughly: its two lanes + its two end boxes). */
function flowDist(F, p) {
    const { st, a0, a1, d } = F;
    let along, lat;
    if (st.axis === "ns") { along = p.z; lat = st.c - p.x; } else if (st.axis === "ew") { along = p.x; lat = p.z - st.c; }
    else { const x = p.x - st.px, z = p.z - st.pz; along = x * st.ux + z * st.uz; lat = x * st.rx + z * st.rz; }
    const past = along < a0 ? a0 - along : along > a1 ? along - a1 : 0;
    return past > 0 ? Math.abs(Math.hypot(past, lat) - d) : Math.abs(Math.abs(lat) - d);
}
/** The nearest a car of corridor F — any slot, wherever in its jitter — comes to local point q at time t (s). */
const _sd = {};
function slotDist(F, t, q) {
    let near = 1e9;
    for (let k = 0; k < F.n; k++) for (const j of [-JITTER, JITTER]) near = Math.min(near, slotAt(F, t, q, k, j));
    return near;
}
const slotAt = (F, t, q, k, j) => { flowLocal(F, t + (k + 0.5 + j) * F.slot, _sd); return Math.hypot(_sd.x - q.x, _sd.z - q.z); };
/** The same answer from the two or three slots that can be near q at all (ci/polish-engine: the full look, every tenth of a second of every
 *  start tried, was ~0.5 s of one frame each time she came into Midwood). Exact when something is within REACH m; else 1e9 = "far". */
const REACH = 12, EPS = 0.02;
function slotNear(F, t, q) {
    const { st, a0, a1, v, T1, Ta, P, n, slot } = F, qa = st.axis === "ns" ? q.z : st.axis === "ew" ? q.x : (q.x - st.px) * st.ux + (q.z - st.pz) * st.uz;
    let near = 1e9;
    // (a stretch of the lap, in s, that passes within REACH of q → the slots on it now)
    const look = (from, to) => {
        for (const j of [-JITTER, JITTER]) {
            const c = t + (0.5 + j) * slot + T1 + Ta * 0.5, k0 = Math.ceil((from - EPS - c) / slot), k1 = Math.floor((to + EPS - c) / slot);
            for (let k = k0; k <= k1; k++) near = Math.min(near, slotAt(F, t, q, ((k % n) + n) % n, j));
        }
    };
    const l0 = Math.max(a0, qa - REACH), l1 = Math.min(a1, qa + REACH);
    if (l0 <= l1) { look((l0 - a0) / v, (l1 - a0) / v); look(T1 + Ta + (a1 - l1) / v, T1 + Ta + (a1 - l0) / v); }
    if (qa > a1 - REACH) look(T1, T1 + Ta);
    if (qa < a0 + REACH) look(2 * T1 + Ta, P);
    return near <= REACH ? near : 1e9;
}
const _f0 = {}, _f1 = {};
/** World pose {x, z, h} of corridor F at time tau (s). */
function flowPose(F, tau, o) {
    flowLocal(F, tau, _f0); flowLocal(F, tau + 0.06, _f1);
    const h = Math.atan2(_f1.x - _f0.x, _f1.z - _f0.z);
    o.x = _f0.x; o.z = _f0.z; o.h = h;
    return worldPose(o);
}
const tierNow = () => (ctx.gfx && ctx.gfx.tier) || "high";
/** Is car k of corridor F out on the lap it's on at clock ms (pure online; offline the hour when the lap began, once a lap). */
function flowOn(F, k, ms, solo) {
    const t = ms / 1000 + k.phase, lap = Math.floor(t / F.P);
    if (solo) {
        if (k.lap === lap) return k.on;
        const h = hourNow(), d = new Date();
        k.lap = lap; k.on = k.rank < share(F.prof, h != null ? h : d.getHours() + d.getMinutes() / 60, F.n, tierNow(), F.len);
        return k.on;
    }
    const startMs = (lap * F.P - k.phase) * 1000;
    return k.rank < share(F.prof, hourOf(worldClockAt(startMs)), F.n, tierNow(), F.len);
}
function flowClock(k) {
    if (TT.flowSolo) return (TT.flowRaw ? TT.flowRaw() : Date.now()) - k.hold;
    return TT.clock ? TT.clock() : ctx.party ? ctx.party.clock() : ctx.time * 1000;
}
/** Offline: something in its lane just ahead of this corridor car (her, a town driver, any other car). */
function flowBlocked(F, k, ms) {
    const tau = ms / 1000 + k.phase, onFoot = ctx.foot && ctx.foot.active, P = onFoot ? ctx.foot.pos : ctx.car && ctx.car.pos;
    for (const m of FLOW_HOLD) {
        const p = flowPose(F, tau + m / F.v, _fb);
        if (P && Math.hypot(P.x - p.x, P.z - p.z) < (onFoot ? 1.6 : 2.3)) return true;
        for (const h of HZ.list) if (Math.hypot(h.x - p.x, h.z - p.z) < 1.5 + h.r) return true;
        for (const o of ctx.traffic.cars) if (o.data !== k.data && Math.abs(o.x - p.x) < 2.3 && Math.abs(o.z - p.z) < 2.3 && Math.hypot(o.x - p.x, o.z - p.z) < 2.2) return true;
    }
    return false;
}
const _fb = {}, _fp = {}, _fm = {};
/**
 * Would a car of the through traffic meet a town driver on its way through a crossing? The driver goes `lead` m to the start
 * of `pts` (local; lead < 0 = it's already that far along them), from speed v0 up to vMax at `acc` m/s². The corridors' cars
 * are where their clock will have them, so this is where they WILL be, not a guess (one held back stands where it is).
 */
export function flowMeets(pts, len, lead, v0, vMax, acc) {
    if (!TT.fcars.size) return false;
    let u = -lead, v = v0, x = pts[0].x, z = pts[0].z;
    const cx = (pts[0].x + pts[pts.length - 1].x) / 2, cz = (pts[0].z + pts[pts.length - 1].z) / 2, near = [];
    for (const F of TT.flow) if (flowDist(F, { x: cx, z: cz }) < len / 2 + 12) for (const k of F.cars) if (TT.fcars.has(k.key)) near.push([F, k, flowClock(k) / 1000 + k.phase]);
    if (!near.length) return false;
    for (let t = 0; t < 12 && u < len + 2; t += 0.15) {
        if (u > 0) {
            let r = u, i = 1;
            for (; i < pts.length - 1; i++) { const sl = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); if (r <= sl) break; r -= sl; }
            const a = pts[i - 1], b = pts[i], sl = Math.hypot(b.x - a.x, b.z - a.z) || 1, q = Math.min(1.5, r / sl);
            x = a.x + (b.x - a.x) * q; z = a.z + (b.z - a.z) * q;
        }
        for (const [F, k, tau] of near) { flowLocal(F, tau + (k.held ? 0 : t), _fm); if (Math.hypot(_fm.x - x, _fm.z - z) < 3.6) return true; }
        v = Math.min(vMax, v + acc * 0.15); u += v * 0.15;
    }
    return false;
}
function flowAi(dt, c) {
    const D = c.data, F = D.corr, k = D.fk;
    if (TT.flowSolo && dt > 0) {
        // (everywhere, not just near her car: she may be on foot a street away, watching a van wait at a crossing)
        // (ALL the real time since its last look — not the frame's step, which is capped at 1/20 s: on a slow phone the
        //  clock ran on faster than the hold and the van crept into her while it "waited". And a long frame never lets it
        //  leap past what it looked at: ≤ 0.4 s of road at once)
        const raw = TT.flowRaw ? TT.flowRaw() : Date.now(), was = k.raw != null && raw >= k.raw ? k.raw : raw, gone = raw - was;
        k.raw = raw;
        k.held = flowBlocked(F, k, was - k.hold);
        if (k.held) k.hold += gone;
        else if (gone > 400) k.hold += gone - 400;
    }
    const now = flowClock(k);
    const ms = TT.flowSolo ? now : lagClock(c, now, F.v, F, (at, o) => flowPose(F, at / 1000 + k.phase, o));
    flowPose(F, ms / 1000 + k.phase, _fp);
    swing(D, _fp);
    const moved = Math.hypot(_fp.x - c.x, _fp.z - c.z);
    c.speed = dt > 0 ? Math.min(F.v, moved / dt) : F.v;
    c.x = _fp.x; c.z = _fp.z; c.h = _fp.h;
    D.at = ms;
}
function syncFlow(town, plan, seed, clockFn) {
    const tr = ctx.traffic;
    if (!tr) return;
    if (TT.flowTown !== town || TT.flowPlan !== plan || TT.flowSeed !== seed) {
        clearFlow();
        TT.flowTown = town; TT.flowPlan = plan; TT.flowSeed = seed;
        TT.flow = planFlow(plan, seed, town);
    }
    TT.flowSolo = TT.solo; TT.flowRaw = TT.solo ? clockFn : null;
    const spec = kindSpec("town_van"), mk = spec && (spec.model || "town_van");
    if (!spec || !models[mk]) { if (mk && !ASKED.has(mk)) { ASKED.add(mk); ensureModels([mk]).catch(() => ASKED.delete(mk)); } return; }
    for (const F of TT.flow) for (const k of F.cars) {
        let c = TT.fcars.get(k.key);
        // (one held back behind somebody ends its lap by its OWN clock: never out from under her eyes halfway up the street)
        const on = flowOn(F, k, flowClock(k) - (c && c.data.lag || 0), TT.flowSolo);
        if (c && !tr.cars.includes(c)) { TT.fcars.delete(k.key); c = null; }
        if (!on) { if (c) { TT.fcars.delete(k.key); tr.remove(c); } continue; }
        if (c) continue;
        c = tr.add("town_van", ctx.car.s, LANE, 1, FV.line, {
            ai: flowAi, keep: true, immune: true,
            data: { key: k.key, flowCar: true, corr: F, fk: k, at: 0 },
            onRemove: car => { if (TT.fcars.get(car.data.key) === car) TT.fcars.delete(car.data.key); },
        });
        k.data = c.data; k.raw = null;
        c.free = true;
        if (!c.obj.userData.owLean) { c.obj.userData.owLean = true; c.obj.traverse(o => { if (o.isMesh) o.castShadow = /^(Paint)$/.test(o.material.name); }); }
        flowAi(0, c); tr.place(c, 0);
        freshDriver();
        TT.fcars.set(k.key, c);
    }
}
function clearFlow() {
    const tr = ctx.traffic;
    for (const c of TT.fcars.values()) { c.obj.visible = true; if (tr) tr.remove(c); }
    TT.fcars.clear(); TT.flow = []; TT.flowTown = null; TT.flowPlan = null;
}
/** Every corridor car out at clock ms, world poses (pure — the party test compares two screens with it): [{key, x, z, h}]. */
export function flowCarsAt(ms) {
    const out = [];
    for (const F of TT.flow) for (const k of F.cars) {
        if (!flowOn(F, k, ms, false)) continue;
        const p = flowPose(F, ms / 1000 + k.phase, {});
        out.push({ key: k.key, x: p.x, z: p.z, h: p.h, street: F.st.name });
    }
    return out;
}
/** Tests: the corridors (street, cars, how many are out) + the live cars. */
export function flowInfo() {
    return { corridors: TT.flow.map(F => ({ street: F.st.name, n: F.n, len: Math.round(F.len), out: F.cars.filter(k => TT.fcars.has(k.key)).length })),
        live: [...TT.fcars.values()].map(c => ({ key: c.data.key, x: c.x, z: c.z, at: c.data.at, street: c.data.corr.st.name })), solo: !!TT.flowSolo };
}
/** Tests: decide every car's lap again (offline: after the test moved the sky's clock). */
export function flowRefresh() { for (const F of TT.flow) for (const k of F.cars) k.lap = null; }
