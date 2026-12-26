// features/bigshot/car.js — 🚐 the second car: a long black minivan behind hers, on the crumbs of HER path (it turns where she turned, it stops when she
// stops, it backs off when she backs up). It is a car of ctx.traffic with a driver of its own, so every other driver sees it, and other players see it
// through ctx.mp.showMine (0 messages). It never costs her a heart, never blocks her: too close = it reverses. On foot it stands where it stopped; her
// people come out of it. Nobody hired, a chase, abroad, a bus under her: it isn't there.
import { ctx, on, hook } from "../../core/ctx.js";
import { registerKind } from "../../traffic.js";
import { LANES_OURS } from "../../world.js";
import { models, ensureModels } from "../../models.js";
import { TUNE, PEOPLE } from "./data.js";
import { along, live, note, S } from "./state.js";
import { C } from "./crew.js";

registerKind("bigshot_car", { len: 5.0, halfW: 0.98, circles: [1.5, -1.5], r: 1.0, mass: 1.5, model: "town_minivan", colors: { Paint: "#17181D" } });
export const V = { car: null, crumbs: [], lost: 0, run: 0, wait: 0, loading: false };
const driving = () => { const st = ctx.states[ctx.state]; return !!(st && st.driving) && ctx.state !== "parking" && !(ctx.foot && ctx.foot.active); };
const may = () => live() && along().some(id => id !== "nobody") && !C.off.size && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) && !(ctx.multiplayer && ctx.multiplayer.inRace) && !(ctx.region && ctx.region.abroad);

export function dropCar() { if (V.car) { try { ctx.traffic.remove(V.car); } catch (e) { /* already gone */ } } V.car = null; V.crumbs.length = 0; V.run = 0; }
function crumb(p) {
    const L = V.crumbs, a = L[L.length - 1], d = a ? Math.hypot(a.x - p.x, a.z - p.z) : 1e9;
    if (a && d > 14) { dropCar(); return; }                 // (she was moved: a lift, a tunnel, a rescue)
    if (a && d < 0.6) return;
    if (a) V.run += d;
    L.push({ x: p.x, z: p.z }); if (L.length > 90) L.shift();
}
/** m back along her path → { x, z } and which way it runs there. */
function at(m) {
    const L = V.crumbs, P = ctx.car.pos; let x = P.x, z = P.z, i = L.length - 1;
    while (i >= 0 && Math.hypot(L[i].x - x, L[i].z - z) < 0.05) i--;
    for (; i >= 0; i--) { const dx = x - L[i].x, dz = z - L[i].z, d = Math.hypot(dx, dz); if (m <= d) return { x: x - dx / d * m, z: z - dz / d * m, h: Math.atan2(dx, dz) }; m -= d; x = L[i].x; z = L[i].z; }
    return null;
}
const TAU = Math.PI * 2, wrap = a => ((a + Math.PI * 3) % TAU) - Math.PI;
/** The other lane of her side of the highway, or null (a town, the far carriageway, too slow, somebody in it). */
function otherLane(c) {
    if (ctx.town && ctx.town.active || ctx.traffic.dir === -1 || (ctx.car.vF || 0) < TUNE.leadFrom || (ctx.law && ctx.law.wanted > 0)) return null;
    const d = ctx.car.d, L = LANES_OURS.slice(0, 2), mine = L.find(l => Math.abs(l - d) < 1.5); if (mine == null) return null;
    const o = L.find(l => l !== mine), s = ctx.car.s;
    return ctx.traffic.cars.some(k => k !== c && !k.hit && Math.abs(k.d - o) < 2.2 && k.s > s - 22 && k.s < s + 46) ? null : o;
}
function drive(dt, c) {
    const P = ctx.car.pos, d = Math.hypot(P.x - c.x, P.z - c.z), D = c.data;
    if (!driving() || ctx.foot && ctx.foot.active) { c.speed = Math.max(0, c.speed - 12 * dt); if (c.speed > 0.05) { c.x += Math.sin(c.h) * c.speed * dt; c.z += Math.cos(c.h) * c.speed * dt; } D.lead = null; return; }
    const hv = Math.abs(ctx.car.vF || 0), moved = V.run - (D.run || 0); D.run = V.run; D.back += moved;
    // ── Berish goes first: past her in the other lane, ahead of her for a while, then he lets her by again ──
    if (D.nextLead == null) D.nextLead = TUNE.leadEvery[0] * 0.5;
    if (!D.lead && (D.nextLead -= dt) <= 0) { const o = otherLane(c); D.nextLead = 4; if (o != null) { const n = ctx.world.road.nearest(c.x, c.z, ctx.car.s, {}); D.lead = { o, off: n.s - ctx.car.s, d: n.d, t: TUNE.leadFor[0] + Math.random() * (TUNE.leadFor[1] - TUNE.leadFor[0]) }; note("lead"); } }
    if (D.lead) {
        const L = D.lead; L.t -= dt; const o = otherLane(c), go = L.t > 0 && o === L.o;
        L.off += Math.max(-7, Math.min(7, ((!go ? -TUNE.carGap - 6 : Math.abs(L.o - L.d) > 0.7 && L.off < 0 ? -TUNE.carMin - 1.5 : TUNE.leadBy) - L.off) * 0.7)) * dt; L.d += Math.max(-3, Math.min(3, (L.o - L.d) * 1.6)) * dt;
        const q = ctx.world.road.point(ctx.car.s + L.off, L.d, {}); c.speed = Math.max(0, hv); c.x = q.x; c.z = q.z; c.h += wrap(q.h - c.h) * Math.min(1, dt * 6);
        if (!go && L.off < -TUNE.carGap) { D.lead = null; D.back = -L.off; D.nextLead = TUNE.leadEvery[0] + Math.random() * (TUNE.leadEvery[1] - TUNE.leadEvery[0]); }
        return;
    }
    // ── behind her, on her own path: how far back along it he is, and how far he wants to be (further the faster she goes) ──
    const want = TUNE.carGap + hv * 0.42; let v = Math.max(0, (D.back - want) * 1.6);
    if (d < TUNE.carMin) v = -Math.min(12, (TUNE.carMin - d) * 3 + Math.max(0, -(ctx.car.vF || 0)) + 0.6);
    v = Math.min(v, hv + 14);
    D.v = (D.v || 0) + (v - (D.v || 0)) * Math.min(1, dt * (v < 0 ? 10 : 4));
    if (Math.abs(D.v) < 0.12) D.v = 0;
    D.back -= D.v * dt;
    const q = at(Math.max(2, D.back)); if (!q) { V.lost += dt; if (V.lost > 2) dropCar(); return; } V.lost = 0;
    const k = Math.min(1, dt * (Math.hypot(q.x - c.x, q.z - c.z) > 1.2 ? 2.6 + D.v * 0.25 : 10)); c.x += (q.x - c.x) * k; c.z += (q.z - c.z) * k; c.h += wrap(q.h - c.h) * Math.min(1, dt * 6);
    c.speed = Math.max(0, D.v);
    // (a lens that ended up in it, whatever happened: not drawn rather than a black picture)
    const M = ctx.camera.position, dx = M.x - c.x, dz = M.z - c.z, s = Math.sin(c.h), e = Math.cos(c.h), lon = dx * s + dz * e; c.obj.visible = !(Math.abs(dx * e - dz * s) < 1.8 && lon < 4 && d < 12);
}
function spawn() {
    const q = at(TUNE.carGap + 13); if (!q) return;
    // (never out of the air in front of her: it comes up from behind, where the lens looks away from)
    const c = ctx.traffic.add("bigshot_car", ctx.car.s - 24, ctx.car.d || 0, 1, Math.abs(ctx.car.vF || 0), { ai: drive, keep: true, immune: true, noNearMiss: true, data: { bigshot: true, back: TUNE.carGap + 13, run: V.run } });
    if (!c) return;
    c.free = true; c.x = q.x; c.z = q.z; c.h = q.h; c.onCrash = () => false; V.car = c; note("car");
}
hook("tick", dt => {
    if (ctx.paused || (!V.car && !Object.keys(S.crew).length)) return;
    if (!may()) { if (V.car) dropCar(); V.crumbs.length = 0; return; }
    if (V.car && !ctx.traffic.cars.includes(V.car)) { V.car = null; V.crumbs.length = 0; V.run = 0; }
    if (!driving()) { if (V.car && ctx.foot && ctx.foot.active && ctx.foot.pos && Math.hypot(ctx.foot.pos.x - V.car.x, ctx.foot.pos.z - V.car.z) > TUNE.carLost) dropCar(); return; }
    crumb(ctx.car.pos);
    if (V.car) { const c = V.car, P = ctx.car.pos; if (Math.hypot(P.x - c.x, P.z - c.z) > TUNE.carLost) dropCar(); return; }
    if (V.run < 32 || (ctx.foot && ctx.foot.borrowed && /bus|dozer|moped/.test(ctx.foot.borrowed))) return;
    if (!models.town_minivan) { if (!V.loading) { V.loading = true; ensureModels(["town_minivan"]).catch(() => null).then(() => { V.loading = false; }); } return; }
    spawn();
});
/** She got out: her people come out of their own car if it's near, not out of the air. */
on("foot:start", () => { const c = V.car, p = ctx.car && ctx.car.pos; C.from = c && p && Math.hypot(c.x - p.x, c.z - p.z) < 30 ? { x: c.x, z: c.z } : null; });
for (const e of ["title", "run:start"]) on(e, dropCar);
on("town:enter", () => { if (!V.car) V.crumbs.length = 0; });

// 🌍 what other players see (golden rule 11 b: on the update she already sends; the nearest three of these)
on("boot", () => { try {
    const M = ctx.mp && ctx.mp.showMine; if (!M) return;
    M("bigshot_car", { traffic: true, model: "town_minivan", colors: { Paint: "#17181D" } });
    for (const id of Object.keys(PEOPLE)) M("bigshot_" + id, { model: "npcMan", colors: PEOPLE[id].look.colors, source: () => { const f = C.figs.get(id); return f && f.placed && !C.rt ? [{ x: f.x, z: f.z, h: f.h }] : null; } });
} catch (e) { console.warn("[bigshot] shared look", e); } });
