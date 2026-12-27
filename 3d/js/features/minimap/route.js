// features/minimap/route.js — 🗺️ THE WAY THERE, along the streets: from the street she's on, crossing by crossing (town/plan.js › pathNodes, the
// same graph the town's drivers and the cruisers use), to the street in front of the place. At the wheel it keeps to the one-way streets where it can.
// On the highway: along her side of the road, and down the ramp of the exit she has to take. The line never leaves a street, so it never crosses a
// building; the last few steps to a door are the pin's. Worked out only when the goal moves, she leaves the line, or now and then.
import { ctx } from "../../core/ctx.js";
import { PL, toLocal, toWorld, streetPoint, streetCoords, nodesAround, nodeAlong, pathNodes, streetOfS, sharedStreet } from "../town/plan.js";
import { X, exitLineD, TAPER0 } from "../town/exit.js";

export const RT = { pts: [], n: 0, len: 0, key: "", t: 0, runs: 0, ms: 0, i: 0 };       // (pts: reused { x, z }, world)
const _l = {}, _c = {}, _p = {}, _w = {};
function put(x, z) { const o = RT.pts[RT.n] || (RT.pts[RT.n] = { x: 0, z: 0 }); o.x = x; o.z = z; RT.n++; }
const putL = (x, z) => { toWorld(x, z, _w); put(_w.x, _w.z); };

/** The street nearest to a point (local), where along it, how far off. */
function streetAt(lx, lz, out) {
    let best = null, bd = 1e18, ba = 0;
    for (let i = 0, n = PL.STREETS.length + (PL.APPROACH ? 1 : 0); i < n; i++) {
        const st = i < PL.STREETS.length ? PL.STREETS[i] : PL.APPROACH; streetCoords(st, lx, lz, _c);
        const a = Math.max(st.a0, Math.min(st.a1, _c.along)), e = (_c.along - a) ** 2 + _c.d * _c.d + (st.approach ? 0.01 : 0);
        if (e < bd) { bd = e; best = st; ba = a; }
    }
    out.st = best; out.along = ba; out.d = Math.sqrt(bd); return out;
}
/** Where a street with no crossings of its own (the approach) meets the town: the street point next to its nearest end. */
function join(q) {
    if (q.st !== PL.APPROACH || q.st.cross.length) return null;
    const st = q.st; let r = null, bd = 1e9;
    for (const a of [st.a0, st.a1]) { const p = streetPoint(st, a, 0, {}); let o = null, od = 1e18; for (const s of PL.STREETS) { streetCoords(s, p.x, p.z, _c); const al = Math.max(s.a0, Math.min(s.a1, _c.along)), e = Math.hypot(_c.along - al, _c.d); if (e < od) { od = e; o = { st: s, along: al, x: p.x, z: p.z }; } } if (od < bd) { bd = od; r = o; } }
    return r;
}
const A = {}, B = {}, HOP = [];
const hop = (x, z, st) => { const l = HOP[HOP.length - 1]; if (l && Math.hypot(l.x - x, l.z - z) < 0.6) return; HOP.push({ x, z, st }); };          // (st: the street that leads here)
/** Is (x, z) (local) inside a house? */
function indoors(x, z) {
    const T = ctx.town.built; if (!T || !T.walls) return false;
    for (const b of T.walls.all) { const W = b.W, dx = x - b.x, dz = z - b.z; if (Math.abs(dx) > 60 || Math.abs(dz) > 60 || (W.x1 - W.x0) * b.k < 3.5 || (W.z1 - W.z0) * b.k < 3.5) continue; const mx = (dx * b.c - dz * b.s) / b.k, mz = (dx * b.s + dz * b.c) / b.k; if (mx > W.x0 + 0.2 && mx < W.x1 - 0.2 && mz > W.z0 + 0.2 && mz < W.z1 - 0.2) return true; }
    return false;
}
function inTown(fx, fz, tx, tz, wheel, h) {
    HOP.length = 0;
    toLocal(fx, fz, _l); const lx = _l.x, lz = _l.z; streetAt(lx, lz, A);
    // (at the wheel the street she's ON, not one she happens to cross)
    const on = wheel ? streetOfS(ctx.car.s) : null; if (on) { streetCoords(on, lx, lz, _c); if (Math.abs(_c.d) < on.walk + 1) { A.st = on; A.along = Math.max(on.a0, Math.min(on.a1, _c.along)); A.d = Math.abs(_c.d); } }
    toLocal(tx, tz, _l); const gx = _l.x, gz = _l.z; streetAt(gx, gz, B);
    const same = A.st === B.st, ja = same ? null : join(A), jb = same ? null : join(B), a = ja || A, b = jb || B;
    streetPoint(A.st, A.along, 0, _p); hop(_p.x, _p.z, A.st); if (ja) hop(ja.x, ja.z, A.st);
    if (a.st !== b.st) {
        let best = null; const dirH = a === A && wheel ? h - PL.ROT : null;
        for (const legal of wheel ? [true, false] : [false]) {
            for (const n0 of nodesAround(a.st, a.along)) for (const n1 of nodesAround(b.st, b.along)) {
                const way = n0 === n1 ? [n0] : pathNodes(n0, n1, legal); if (!way) continue;
                const d0 = nodeAlong(a.st, n0) - a.along, d1 = b.along - nodeAlong(b.st, n1); let len = Math.abs(d0) + Math.abs(d1);
                // (the first and the last stretch go the legal way too)
                if (legal && ((a.st.oneway && Math.abs(d0) > 9 && Math.sign(d0) !== a.st.oneway) || (b.st.oneway && Math.abs(d1) > 9 && Math.sign(d1) !== b.st.oneway))) continue;
                for (let i = 1; i < way.length; i++) len += Math.hypot(way[i].x - way[i - 1].x, way[i].z - way[i - 1].z);
                if (dirH != null && Math.abs(d0) > 4 && Math.cos(dirH - a.st.h) * d0 < 0) len += 45;            // (turning round costs her something)
                if (!best || len < best.len) best = { way, len };
            }
            if (best) break;
        }
        if (!best) return;
        for (let i = 0; i < best.way.length; i++) hop(best.way[i].x, best.way[i].z, i ? sharedStreet(best.way[i - 1], best.way[i]) : a.st);
    }
    if (jb) hop(jb.x, jb.z, b.st);
    streetPoint(B.st, B.along, 0, _p); hop(_p.x, _p.z, B.st);
    if (wheel) for (const q of HOP) putL(q.x, q.z); else sidewalks(gx, gz);
    // to the door: straight over the sidewalk, where no house is in between
    const e = HOP[HOP.length - 1], last = wheel ? e : _e, d = Math.hypot(gx - last.x, gz - last.z);
    if (d > 1.5 && d < 40) { let clear = true; for (let u = 0; u < d - 1 && clear; u += 1) clear = !indoors(last.x + (gx - last.x) * u / d, last.z + (gz - last.z) * u / d); if (clear) putL(gx, gz); }
}
/** On foot: the same corners, along the sidewalk on the side she turns to next (the last street: the door's side), so she crosses only where she must. */
const _e = { x: 0, z: 0 };
function sidewalks(gx, gz) {
    const n = HOP.length; if (n < 2) { const q = HOP[0]; const st = q.st, s = Math.sign((gx - q.x) * st.rx + (gz - q.z) * st.rz) || 1, o = st.outer + 1.5; _e.x = q.x + st.rx * s * o; _e.z = q.z + st.rz * s * o; putL(_e.x, _e.z); return; }
    const S = []; for (let i = 1; i < n; i++) { const p = HOP[i - 1], q = HOP[i], L = Math.hypot(q.x - p.x, q.z - p.z), ux = (q.x - p.x) / L, uz = (q.z - p.z) / L, w = i + 1 < n ? HOP[i + 1] : { x: gx, z: gz };
        const s = Math.sign((w.x - q.x) * -uz + (w.z - q.z) * ux) || 1, o = (q.st.outer + 1.5) * s; S.push({ ux, uz, ox: -uz * o, oz: ux * o }); }
    putL(HOP[0].x + S[0].ox, HOP[0].z + S[0].oz);
    for (let i = 1; i < n - 1; i++) { const a = S[i - 1], b = S[i], q = HOP[i], den = a.ux * b.uz - a.uz * b.ux;
        if (Math.abs(den) < 0.05) { putL(q.x + a.ox, q.z + a.oz); putL(q.x + b.ox, q.z + b.oz); continue; }
        const dx = b.ox - a.ox, dz = b.oz - a.oz, t = (dx * b.uz - dz * b.ux) / den; if (Math.abs(t) > 40) putL(q.x, q.z); else putL(q.x + a.ox + a.ux * t, q.z + a.oz + a.uz * t); }
    const z = S[S.length - 1]; _e.x = HOP[n - 1].x + z.ox; _e.z = HOP[n - 1].z + z.oz; putL(_e.x, _e.z);
}
function onRoad(t, half) {
    const road = ctx.world.highway, s = ctx.car.s, tx = t.px != null ? t.px : t.x, tz = t.pz != null ? t.pz : t.z; if (!road) return;
    // (its metre: ahead, or back the other way)
    let ts = null, bd = 1e9; for (const g of [s + (t.d || 0), s - (t.d || 0), s]) { road.nearest(tx, tz, g, _c); const e = Math.abs(_c.d); road.point(_c.s, _c.d, _p); const off = Math.hypot(_p.x - tx, _p.z - tz) + e * 0.01; if (off < bd) { bd = off; ts = _c.s; } }
    if (bd > 60) return;
    const up = ts >= s, lane = up ? 5.25 : -5.25, end = up ? Math.min(ts, s + half) : Math.max(ts, s - half);
    let e = null; if (t.kind === "exit" && up) for (const q of X.exits) if (Math.abs(q.s - 60 - ts) < 130) e = q;
    const b = e && (e.branches.find(q => q.town.id === t.town || (q.town.base && q.town.base.id === t.town)) || e.branches[0]), last = e ? Math.min(e.s + b.stop, s + half) : end;
    for (let q = s; up ? q < last : q > last; q += up ? 8 : -8) { road.point(q, e && q > e.s + TAPER0 ? exitLineD(b, q - e.s) : lane, _p); put(_p.x, _p.z); }
    road.point(last, e && last > e.s + TAPER0 ? exitLineD(b, last - e.s) : lane, _p); put(_p.x, _p.z);
}
/** How far (x, z) is from the line, and where on it (→ RT.i, the piece she's on; _p = the point). */
function onLine(x, z) {
    let bd = 1e18, bi = 0, bx = 0, bz = 0;
    for (let i = 0; i + 1 < RT.n; i++) {
        const p = RT.pts[i], q = RT.pts[i + 1], dx = q.x - p.x, dz = q.z - p.z, L = dx * dx + dz * dz, u = L ? Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / L)) : 0, ex = p.x + dx * u, ez = p.z + dz * u, e = (x - ex) ** 2 + (z - ez) ** 2;
        if (e < bd - 0.5) { bd = e; bi = i; bx = ex; bz = ez; }
    }
    RT.i = bi; _p.x = bx; _p.z = bz; return Math.sqrt(bd);
}
/** Keep the way to `t` ({ x, z, kind, d, town? } | null) from (x, z), heading h. half = how much road is on the map (m). */
export function follow(t, x, z, h, wheel, half, dt) {
    if (!t) { RT.n = 0; RT.key = ""; return; }
    const T = ctx.town, town = !!(T && T.active), gx = t.px != null ? t.px : t.x, gz = t.pz != null ? t.pz : t.z, key = `${town ? T.id : ""}|${t.kind}|${Math.round(gx / 4)}|${Math.round(gz / 4)}|${wheel}`;
    RT.t += dt;
    const lost = RT.n > 1 && onLine(x, z) > (town ? 16 : 24);
    // (the highway's goal "up the road" is a light that moves on ahead of her: there the line is only redone now and then)
    if ((key === RT.key || (!town && RT.n && RT.t < 0.8)) && !(lost && RT.t > 0.6) && RT.t < (town ? 4 : 1.5)) return;
    RT.t = 0; RT.key = key; RT.n = 0; RT.runs++;
    const t0 = performance.now(); try { if (town) inTown(x, z, gx, gz, wheel, h); else onRoad(t, half); } catch (e) { RT.n = 0; console.error("[minimap] route", e); }
    RT.ms = performance.now() - t0; if (RT.n > 1) onLine(x, z);
}
export const startAt = () => _p;
