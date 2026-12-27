// features/minimap/ground.js — 🗺️ THE GROUND UNDER HER, seen from above, drawn into a canvas a small slice at a time.
//
// Nothing here is a picture of the 3D world: it is the same data the world is built from. A town: its plan (streets as wide as they are, blocks),
// every building where town/build.js put it (T.walls.all), its water, sand and parks (data.js › LAND). The highway: its own line, and everything
// paved beside it (ramps, rest areas, the airport's roads, a lot…) read from the one registry the car itself drives by (world.js › paved).
// A town is worked out ONCE into a few Path2Ds and kept; after that a picture of it is a dozen fills.
//
//   V = { g, px: the canvas's side, k: canvas px per metre, cx, cz: the world point in its middle, pal, s: her metre on the highway }
//   drawGround(V) → a generator: every step is well under a millisecond or two; whoever runs it stops when his time is up
// The picture: +z up, +x left (as the phone's Map); index.js turns it with a CSS transform.
import { ctx } from "../../core/ctx.js";
import { paved, pavedAt } from "../../world.js";
import { planOf } from "../town/plan.js";
import { placed, streetEnds, blockPolyOf } from "../world/mapkit.js";
import { X } from "../town/exit.js";
import { LAND } from "./data.js";

/** The canvas speaks metres: the town's own (place = { x, z, rot }), or the world's. */
export function metres(V, at = null) {
    const c = at ? Math.cos(at.rot || 0) : 1, s = at ? Math.sin(at.rot || 0) : 0, ox = (at ? at.x : 0) - V.cx, oz = (at ? at.z : 0) - V.cz, k = V.k, h = V.px / 2;
    V.g.setTransform(-c * k, s * k, -s * k, -c * k, h - ox * k, h - oz * k);
}
const rect = (p, q) => p.rect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0);
const poly = (p, pts) => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); };

// ── a town ───────────────────────────────────────────────────────────────
const SHAPES = new WeakMap();        // a town's walls (one build of it) → its shape
/** The town as paths, in its own metres. */
function* shapeOf(def, T) {
    let S = SHAPES.get(T.walls);
    if (S && S.done) return S;
    const plan = planOf(def); if (!plan) return null;
    S = { done: false, blocks: new Path2D(), houses: new Path2D(), n: 0, streets: [], water: new Path2D(), sand: new Path2D(), park: new Path2D(), rail: null, land: LAND[def.id] || {}, box: { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 } };
    for (const b of plan.BLOCKS) poly(S.blocks, blockPolyOf(b));
    const by = new Map();
    for (const st of plan.STREETS.concat(plan.APPROACH || [])) {
        const w = st.outer * 2, e = streetEnds(st); let r = by.get(w);
        if (!r) by.set(w, r = { w, walk: st.walk * 2, path: new Path2D() });
        r.path.moveTo(e.a.x, e.a.z); r.path.lineTo(e.b.x, e.b.z);
        for (const p of [e.a, e.b]) { S.box.x0 = Math.min(S.box.x0, p.x); S.box.x1 = Math.max(S.box.x1, p.x); S.box.z0 = Math.min(S.box.z0, p.z); S.box.z1 = Math.max(S.box.z1, p.z); }
    }
    S.streets = [...by.values()].sort((a, b) => a.w - b.w);
    for (const w of def.water || []) rect(S.water, w);
    for (const w of S.land.water || []) rect(S.water, w);
    for (const w of S.land.sand || []) rect(S.sand, w);
    for (const w of (S.land.park || []).concat(def.glades || [])) rect(S.park, w);
    for (const [x0, z0, x1, z1] of def.woods || []) { S.park.moveTo(x0 + 9, z0); S.park.lineTo(x1 + 9, z1); S.park.lineTo(x1 - 9, z1); S.park.lineTo(x0 - 9, z0); S.park.closePath(); }
    if (def.rail && def.rail.x != null) { S.rail = new Path2D(); const z = [S.box.z0 - 40, S.box.z1 + 40]; S.rail.moveTo(def.rail.x, z[0]); S.rail.lineTo(def.rail.x, z[1]); S.railW = def.rail.level === "street" ? 3 : Math.min(12, def.rail.deck || 9); }
    yield;
    let i = 0;
    for (const b of T.walls.all) {
        const W = b.W, w = (W.x1 - W.x0) * b.k, d = (W.z1 - W.z0) * b.k;
        if (w < 3.5 || d < 3.5) continue;                 // (a hut, a sign, a fence: not a building)
        poly(S.houses, placed(b)); S.n++;
        if (++i % 60 === 0) yield;
    }
    S.done = true; SHAPES.set(T.walls, S);
    return S;
}
function* drawTown(V, def, T, at) {
    const S = yield* shapeOf(def, T); if (!S) return;
    const { g, pal, k } = V, m = px => px / k;            // (at least so many canvas pixels, in metres)
    metres(V, at); g.lineJoin = "round"; g.lineCap = "round";
    g.fillStyle = pal.sand; g.fill(S.sand);
    g.fillStyle = pal.water; g.fill(S.water); g.strokeStyle = pal.waterEdge; g.lineWidth = m(1); g.stroke(S.water);
    g.fillStyle = pal.block; g.fill(S.blocks);
    g.fillStyle = pal.park; g.fill(S.park);
    if (S.rail && S.railW > 5) { g.strokeStyle = pal.park; g.lineWidth = S.railW + 5; g.stroke(S.rail); }
    yield;
    metres(V, at);
    g.strokeStyle = pal.yard; for (const r of S.streets) { g.lineWidth = Math.max(r.walk, r.w + m(3)); g.stroke(r.path); }
    g.strokeStyle = pal.streetEdge; for (const r of S.streets) { g.lineWidth = Math.max(r.w, m(4)) + m(1.8); g.stroke(r.path); }
    g.strokeStyle = pal.street; for (const r of S.streets) { g.lineWidth = Math.max(r.w, m(4)); g.stroke(r.path); }
    yield;
    metres(V, at);
    g.fillStyle = pal.house; g.fill(S.houses); g.strokeStyle = pal.houseEdge; g.lineWidth = m(0.9); g.stroke(S.houses);
    if (S.rail) { g.lineCap = "butt"; g.strokeStyle = pal.rail; g.lineWidth = m(2.6); g.stroke(S.rail); g.setLineDash([m(2), m(4)]); g.lineWidth = m(6); g.stroke(S.rail); g.setLineDash([]); }
    yield;
}

// ── the highway ──────────────────────────────────────────────────────────
const CELL = 100, ROW = 4, CELLS = new Map(), D0 = -332, D1 = 220;
const _a = {}, _b = {}, _c = {}, _d = {};
/** Everything has moved (a new run, into a town and out of it): what is paved is asked again. */
export function forget() { CELLS.clear(); }
export const cellCount = () => CELLS.size;
/** The edge between `a` (paved) and `b` (not) at metre s, to a quarter of a metre. */
function edge(s, a, b) { for (let i = 0; i < 3; i++) { const m = (a + b) / 2; if (pavedAt(s, m) >= 2) a = m; else b = m; } return a; }
/** 100 metres of the road's sides: what is paved there, as one path (world metres off the cell's own corner). */
function* cellOf(i) {
    let C = CELLS.get(i); if (C && C.exits === X.exits.length && ctx.time - C.t < 20) return C;        // (what is paved is planned as she drives: an old answer is asked again)
    const road = ctx.world.highway, s0 = i * CELL; road.point(s0, 0, _a);
    C = { x: _a.x, z: _a.z, path: new Path2D(), n: 0, t: ctx.time, exits: X.exits.length };
    let t = performance.now();
    for (let r = 0; r < CELL / ROW; r++) {
        const s = s0 + r * ROW, mid = s + ROW / 2, e = s + ROW + 0.1; let from = null;
        for (let d = D0; d <= D1; d += 2) {
            if (!(d & 31) && performance.now() - t > 0.6) { yield; t = performance.now(); }
            if (d > -8 && d < 8) { if (from != null) { quad(C, road, s, e, from, -7); from = null; } d = 6; continue; }
            const on = d < D1 && pavedAt(mid, d) >= 2;
            if (on && from == null) from = d === 8 ? 7 : edge(mid, d, d - 2);
            else if (!on && from != null) { quad(C, road, s, e, from, edge(mid, d - 2, d)); from = null; }
        }
    }
    if (CELLS.size > 60) CELLS.delete(CELLS.keys().next().value);
    CELLS.set(i, C);
    return C;
}
function quad(C, road, s0, s1, d0, d1) {
    if (d1 - d0 < 0.5) return;
    road.point(s0, d0, _a); road.point(s0, d1, _b); road.point(s1, d1, _c); road.point(s1, d0, _d); C.n++;
    const p = C.path; p.moveTo(_a.x - C.x, _a.z - C.z); p.lineTo(_b.x - C.x, _b.z - C.z); p.lineTo(_c.x - C.x, _c.z - C.z); p.lineTo(_d.x - C.x, _d.z - C.z); p.closePath();
}
/** Buildings beside the road, as the things she can't walk through say it. */
const SOLID = /^(house|shop|wall|building|terminal|store|town|campus|farm|lot|block|hangar|rest|gas)/;
function* drawHighway(V, inTown) {
    const { g, pal, k } = V, road = ctx.world.highway, half = V.px / k * 0.72, m = px => px / k, s0 = V.s - half, s1 = V.s + half;
    if (!road || !Number.isFinite(V.s)) return;
    if (!inTown && paved.length) {
        const list = []; for (let i = Math.floor(s0 / CELL); i <= Math.floor(s1 / CELL); i++) list.push(yield* cellOf(i));
        g.lineJoin = "round";
        for (const C of list) if (C.n) { metres(V, C); g.strokeStyle = pal.streetEdge; g.lineWidth = m(2.4); g.stroke(C.path); }
        for (const C of list) if (C.n) { metres(V, C); g.fillStyle = pal.ramp; g.fill(C.path); }
        yield;
    }
    const p = new Path2D(); road.at(V.s, _a); const o = { x: _a.x, z: _a.z };
    for (let s = Math.floor(s0 / 8) * 8, first = true; s <= s1 + 8; s += 8, first = false) { road.at(s, _a); if (first) p.moveTo(_a.x - o.x, _a.z - o.z); else p.lineTo(_a.x - o.x, _a.z - o.z); }
    metres(V, o); g.lineCap = "butt"; g.lineJoin = "round";
    const w = Math.max(17, m(7));
    g.strokeStyle = pal.roadEdge; g.lineWidth = w + m(2.6); g.stroke(p);
    g.strokeStyle = pal.road; g.lineWidth = w; g.stroke(p);
    g.strokeStyle = pal.dash; g.lineWidth = m(1.5); g.setLineDash([m(6), m(5)]); g.stroke(p); g.setLineDash([]);
    yield;
    if (inTown || !ctx.world.chunks) return;
    // what stands beside it right now: the trees, and what she can't walk through
    const q = new Path2D(), t = new Path2D(); let n = 0, nt = 0;
    for (const c of ctx.world.chunks.values()) {
        if (c.s1 < s0 || c.s0 > s1 || !c.colliders) continue;
        for (const h of c.colliders) {
            const x = h.x - o.x, z = h.z - o.z;
            if (h.kind === "tree") { const r = Math.max(2.4, h.r * 3); t.moveTo(x + r, z); t.arc(x, z, r, 0, 6.2832); nt++; }
            else if (h.r >= 0.9 && SOLID.test(h.kind || "")) { q.moveTo(x + h.r, z); q.arc(x, z, h.r, 0, 6.2832); n++; }
        }
    }
    metres(V, o);
    if (nt) { g.fillStyle = pal.tree; g.fill(t); }
    if (n) { g.strokeStyle = pal.houseEdge; g.lineWidth = m(1.8); g.stroke(q); g.fillStyle = pal.house; g.fill(q); }
}

/** The whole picture. */
export function* drawGround(V) {
    const { g, pal, px } = V, T = ctx.town, inTown = !!(T && T.active), def = inTown ? T.def : null, L = def && LAND[def.id];
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]);
    g.fillStyle = L && L.ground ? pal[L.ground] : pal.land; g.fillRect(0, 0, px, px);
    yield;
    const all = [], r = V.px / V.k * 0.75; if (T && T.eachTown) T.eachTown((d, b, at, here) => all.push([d, b, at, here]));
    const far = inTown && !T.attached;
    if (!far) { for (const [d, b, at, here] of all) if (!here && Math.hypot(at.x - V.cx, at.z - V.cz) < r + 900) yield* drawTown(V, d, b, at); yield* drawHighway(V, inTown); }
    for (const [d, b, at, here] of all) if (here) yield* drawTown(V, d, b, at);
}
export const shapeInfo = T => { const S = T && SHAPES.get(T.walls); return S ? { houses: S.n, streets: S.streets.length, done: S.done } : null; };
