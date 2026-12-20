// features/repairs — 🔧 A WAY BACK TO NORMAL (ci/repairs; the owner, 2026-11-29: "instead of stuff randomly being fixed —
// you can make the game more immersive by adding stuff to the game to make the world back to normal … at some point,
// construction workers come to fix it, etc for everything else in the world").
//
// THE RULE: nothing in the world silently resets. Every temporary change is a DAMAGE RECORD, and the right crew turns up,
// does the job and leaves — the thing is whole again exactly at the record's `until`.
//
//   record  { kind, key, since, until, at, data }   kind = a registered recipe · key = what it is (stable: the same
//           thing has the same key on every screen — it also seeds every choice) · since / until = world-clock ms ·
//           at = where: in a town { town, lx, lz, lh } (TOWN-LOCAL — the town stands at a different world x / z on every
//           lap's copy; each screen places it in the town she's in) — optionally park: { lx, lz, lh } for the crew's
//           vehicle — or on the highway { s, d, h } (lap metres; drawn at the copy nearest her); a plain world { x, z, h }
//           still works for a one-off near her (not shared) · data = the recipe's own extras
//   ctx.repairs.note(rec)     a record from anywhere (the shared room-memory notes online; a feature's own damage
//                             offline): the same key with a later `until` = smashed again (the crew's one line, the
//                             clock restarts)
//   ctx.repairs.damage(kind, key, at, data)   a feature broke something HERE: a local record (since = now, until = now +
//                             the recipe's dur) — the shape the notes use, so solo players get repairs too
//   ctx.repairs.add(kind, recipe)   register a recipe (any feature): see RECIPE below
//   ctx.repairs.broken(key)   is it still broken (a record, not yet fixed)? — a feature rebuilding the thing (a chunk,
//                             a town visit) asks this and builds it broken
//   ctx.repairs.clear(key)
//
// RECIPE { dur (s, the record's length when a feature breaks it here), lead (s before until the crew arrives),
//          vehicle: { model, colors } | null, crew: (rec, R) → [{ model, colors, role: "work" | "watch" }],
//          spot(rec, P) → where the worker stands to work ({ x, z } world; default: the thing itself),
//          park(rec, P) → { x, z, h } the vehicle's spot (default: by the road), lines: { arrive, work, again, done },
//          vehicle.build(rec) → its own Object3D instead of a model · step(rec, sc, t, T, dt) → per frame while the scene
//          is drawn (sc.veh, sc.park; T = the phase times A P W F B L),
//          fix(rec) → put the thing back (called exactly at until, near or far), near(rec, dt, d) → per frame while broken
//          and near (≤ DRAW m: e.g. a hydrant keeps spraying), work(rec, f, dt) → the job's own animation (0…1) }
//
// Timing is ONLY the record's: the crew drives in at until − lead, parks, walks over, works, and the thing is fixed at
// until; they walk back and drive off. Every screen with the same record stages the same scene — 0 messages. Phones
// first: at most ONE crew scene, the nearest within DRAW m; bubbles only (never a pop-up); no colliders (a crew never
// blocks or pushes anyone); nothing pays.
import * as THREE from "three";
import { ctx, on, hook, emit } from "../../core/ctx.js";
import { models, cloneWithColors, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { LAP } from "../../world.js";
import { toWorld as townToWorld, wH as townWH } from "../town/plan.js";
import { registerRecipes } from "./recipes.js";

export const TUNE = { DRAW: 140, SAY: 34, ARRIVE: 6, WALK: 3.5, DRIVE_OFF: 7, LEAD: 75, DUR: 180, MAX: 80, AGAIN: 3, AGAIN_WIN: 600, WORK_LINE: 16 };
export const R = { recipes: new Map(), recs: new Map(), scene: null, stats: { noted: 0, fixed: 0, again: 0, scenes: 0 } };

const live = () => ctx.enabled("repairs");
export const now = () => (R.clock ? R.clock() : ctx.worldClock ? ctx.worldClock.now() : Date.now());     // (R.clock: tests run on game time)
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/** A choice seeded from the record's key (+ a salt): the same on every screen. */
export const seedPick = (key, list, salt = 0) => (list && list.length ? list[(hash(key + "#" + salt)) % list.length] : null);

// ── records ──────────────────────────────────────────────────────────────
export function add(kind, recipe) { R.recipes.set(kind, Object.assign({ dur: TUNE.DUR, lead: TUNE.LEAD, lines: {} }, recipe)); }
export function note(rec) {
    if (!rec || !rec.key || !R.recipes.has(rec.kind) || !(rec.until > 0)) return null;
    const old = R.recs.get(rec.key);
    if (!old) {
        if (R.recs.size >= TUNE.MAX) { const first = R.recs.keys().next().value; R.recs.delete(first); }
        const r = { kind: rec.kind, key: rec.key, since: rec.since || now(), until: rec.until, at: rec.at || {}, data: rec.data || {}, n: 1, fixed: false, again: [] };
        R.recs.set(rec.key, r); R.stats.noted++;
        emit("repairs:noted", { kind: r.kind, key: r.key });
        return r;
    }
    if (rec.data) old.data = rec.data;          // (the latest word on it: e.g. where a shoved car came to rest)
    if (rec.until > old.until + 500) {
        // smashed again (mid-repair or after): the clock restarts — rate-limited (the notes have their own limits)
        const t = now();
        old.again = old.again.filter(x => t - x < TUNE.AGAIN_WIN * 1000);
        if (old.again.length >= TUNE.AGAIN) return old;
        old.again.push(t);
        const was = phaseOf(old, t);
        // (a crew already there stays on the job — it just takes longer; the clock restarts)
        if (was === "arrive" || was === "work") old.stayA = times(old).A;
        else old.stayA = null;
        old.since = rec.since || t; old.until = rec.until; old.n++; old.fixed = false;
        if (rec.at) old.at = rec.at;
        R.stats.again++;
        if (R.scene && R.scene.rec === old && (was === "work" || was === "arrive")) R.scene.againAt = t;
        emit("repairs:again", { kind: old.kind, key: old.key });
    }
    return old;
}
/** A feature broke something here: a local record with the recipe's own length. */
export function damage(kind, key, at, data) {
    const rc = R.recipes.get(kind);
    if (!rc || !live()) return null;
    const t = now();
    const crews = at && at.town && ctx.policy ? ctx.policy.of(at.town, "roads") : 1;      // (careers › the mayor governs: her road crews, faster or slower)
    return note({ kind, key, since: t, until: t + rc.dur * 1000 / crews, at, data });
}
export const get = key => R.recs.get(key) || null;
export const broken = key => { const r = R.recs.get(key); return !!(r && !r.fixed); };
export function clear(key) { if (R.scene && R.scene.rec.key === key) dropScene(); R.recs.delete(key); }
export function clearAll() { dropScene(); R.recs.clear(); }

/** Where a record's crew times fall (ms): arrive → parked → at the job → fixed (until) → back at the van → gone. */
function times(r) {
    const rc = R.recipes.get(r.kind), T = {};
    T.A = r.stayA != null ? r.stayA : Math.max(r.since + 2000, r.until - rc.lead * 1000);
    T.P = T.A + TUNE.ARRIVE * 1000;
    T.W = T.P + TUNE.WALK * 1000;
    T.F = r.until;
    T.B = T.F + TUNE.WALK * 1000;
    T.L = T.B + TUNE.DRIVE_OFF * 1000;
    return T;
}
export function phaseOf(r, t = now()) {
    const T = times(r);
    return t < T.A ? "broken" : t < T.P ? "arrive" : t < T.F ? "work" : t < T.L ? "leave" : "done";
}

// ── where ────────────────────────────────────────────────────────────────
const _w = {};
/** A record's world spot { x, z, h } (the highway: the lap copy nearest her). */
/** A town-local point { lx, lz, lh } of town `town` → world { x, z, h } on THIS screen (the town she's in), else null.
 *  (A town stands where its interchange copy is — another lap, another world x / z — so anything shared inside a town is
 *  kept in the town's own frame and placed per screen: ci/lapkeys.) A world point passes through. */
export function pt(p, town) {
    if (!p) return null;
    if (p.lx == null) return p;
    if (!(ctx.town && ctx.town.active && ctx.town.id === town)) return null;
    const w = townToWorld(p.lx, p.lz, {});
    return { x: w.x, z: w.z, h: townWH(p.lh || 0) };
}
export function where(r, o = {}) {
    const a = r.at || {};
    if (a.town != null && a.lx != null) {
        const w = pt(a, a.town);
        if (!w) { o.x = o.z = 1e9; o.h = 0; o.s = null; return o; }          // (that town isn't the one she's in: far away)
        o.x = w.x; o.z = w.z; o.h = w.h; o.s = null;
        return o;
    }
    if (a.abs && a.x != null) {
        // (a thing on ONE copy of the lap — a chunk's seeded street prop: its own world spot; s / d for the crew's parking)
        o.x = a.x; o.z = a.z; o.h = a.h || 0; o.s = a.s != null ? a.s : null; o.d = a.d || 0;
        return o;
    }
    if (a.s != null && ctx.world && ctx.world.road) {
        const cs = (ctx.car && Number.isFinite(ctx.car.s)) ? ctx.car.s : 0, s = a.s + LAP * Math.round((cs - a.s) / LAP);
        ctx.world.road.point(s, a.d || 0, _w);
        o.x = _w.x; o.z = _w.z; o.h = a.h != null ? a.h : _w.h; o.s = s; o.d = a.d || 0; o.rh = _w.h;
        return o;
    }
    o.x = a.x || 0; o.z = a.z || 0; o.h = a.h || 0; o.s = null;
    return o;
}
function herPos() { const f = ctx.foot && ctx.foot.active && ctx.foot.pos; return f || (ctx.car && ctx.car.pos) || { x: 0, z: 0 }; }

// ── the crew scene (one at a time) ──────────────────────────────────────
const ease = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
function defaultPark(r, P) {
    if (r.at && r.at.park) return pt(r.at.park, r.at.town) || r.at.park;
    if (P.s != null && ctx.world && ctx.world.road) {
        // the highway: on the shoulder of the thing's side, a few car lengths before it, facing that side's traffic
        const side = Math.sign(P.d) || 1, p = {};
        ctx.world.road.point(P.s - 9 * side, side * 7.4, p);
        return { x: p.x, z: p.z, h: side > 0 ? p.h : p.h + Math.PI };
    }
    // a town: beside the thing, pointing along its heading
    return { x: P.x - Math.sin(P.h) * 7, z: P.z - Math.cos(P.h) * 7, h: P.h };
}
function buildScene(r) {
    const rc = R.recipes.get(r.kind), P = where(r, {});
    let park = (rc.park && rc.park(r, P)) || defaultPark(r, P);
    if (park && park.lx != null) park = pt(park, r.at && r.at.town) || { x: P.x, z: P.z, h: P.h };       // (a recipe handed back town-local)
    const sc = { rec: r, rc, P, park, veh: null, people: [], said: {}, lineT: 0, againAt: 0, ready: false };
    const vm = rc.vehicle && models[rc.vehicle.model];
    // (a recipe can build its own vehicle — features/impound's tow truck with a car on the hook: vehicle.build(rec))
    const built = rc.vehicle && rc.vehicle.build ? rc.vehicle.build(r) : null;
    if (built || vm) {
        sc.veh = built || cloneWithColors(vm, rc.vehicle.colors || null);
        sc.veh.traverse(o => { if (o.isMesh) o.castShadow = false; });
        sc.veh.visible = false;
        ctx.scene.add(sc.veh);
    }
    const crew = (rc.crew ? rc.crew(r, rc) : [{ model: "npcMan", role: "work" }]) || [];
    crew.forEach((c, i) => {
        if (!models[c.model]) return;
        const p = spawnPerson(c.model, { colors: c.colors || null });
        p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
        p.obj.visible = false;
        ctx.scene.add(p.obj);
        sc.people.push({ p, role: c.role || "work", i, n: crew.length });
    });
    sc.spot = (rc.spot && rc.spot(r, P)) || { x: P.x, z: P.z };
    R.stats.scenes++;
    return sc;
}
export function dropScene() {
    const sc = R.scene;
    if (!sc) return;
    if (sc.veh && sc.veh.parent) sc.veh.parent.remove(sc.veh);
    for (const m of sc.people) if (m.p.obj.parent) m.p.obj.parent.remove(m.p.obj);
    R.scene = null;
}
function say(sc, obj, cat, salt) {
    const pool = sc.rc.lines && sc.rc.lines[cat];
    if (!pool || !pool.length || !obj || ctx.skipping) return false;
    const hp = herPos();
    if (Math.hypot(obj.position.x - hp.x, obj.position.z - hp.z) > TUNE.SAY) return false;
    const text = typeof pool === "function" ? pool(sc.rec) : seedPick(sc.rec.key, pool, salt);
    if (!text) return false;
    try {
        if (ctx.foot && ctx.foot.active && ctx.foot.say) ctx.foot.say(obj, text, 2.8);
        else if (ctx.banter && ctx.banter.bubble) ctx.banter.bubble(text, obj, { dur: 2.8, cls: "nice" });
    } catch (e) { /* no bubbles */ }
    emit("repairs:line", { kind: sc.rec.kind, cat, text });
    return true;
}
const _d = {};
function stepScene(sc, t, dt) {
    const T = times(sc.rec), pk = sc.park, fx = Math.sin(pk.h), fz = Math.cos(pk.h);
    // the vehicle: drives in from 45 m back, parks, drives off 55 m on
    if (sc.veh) {
        let u = 0, vis = true;
        if (t < T.A) vis = false;
        else if (t < T.P) u = -45 * (1 - ease((t - T.A) / (T.P - T.A)));
        else if (t > T.B) { const k = (t - T.B) / (T.L - T.B); u = 55 * k * k; vis = k < 1; }
        sc.veh.position.set(pk.x + fx * u, 0, pk.z + fz * u);
        sc.veh.rotation.y = pk.h;
        sc.veh.visible = vis;
    }
    // the door: the vehicle's kerb side (toward the job)
    const sx = sc.spot.x, sz = sc.spot.z, rx = Math.cos(pk.h), rz = -Math.sin(pk.h);
    const toJob = (sx - pk.x) * rx + (sz - pk.z) * rz >= 0 ? 1 : -1;
    const door = { x: pk.x + rx * toJob * 1.4, z: pk.z + rz * toJob * 1.4 };
    for (const m of sc.people) {
        const o = m.p.obj;
        if (t < T.P || t > T.B) { o.visible = false; continue; }
        o.visible = true;
        // where this one stands at the job: the worker at the spot, watchers in an arc a few metres back (they supervise)
        let jx = sx, jz = sz;
        if (m.role === "watch") {
            const a = (m.i / Math.max(1, m.n - 1) - 0.5) * 2.2, dx = door.x - sx, dz = door.z - sz, dl = Math.hypot(dx, dz) || 1, b = Math.atan2(dx / dl, dz / dl) + a;
            jx = sx + Math.sin(b) * 3.2; jz = sz + Math.cos(b) * 3.2;
        } else if (m.i > 0) { jx += Math.cos(m.i * 2.4) * 0.9; jz += Math.sin(m.i * 2.4) * 0.9; }
        let k, walk = 0;
        if (t < T.W) { k = ease((t - T.P) / (T.W - T.P)); walk = 1.3; }
        else if (t < T.F) k = 1;
        else { k = 1 - ease((t - T.F) / (T.B - T.F)); walk = 1.3; }
        o.position.set(door.x + (jx - door.x) * k, 0, door.z + (jz - door.z) * k);
        const atJob = t >= T.W && t < T.F;
        o.rotation.y = atJob || m.role === "watch" ? Math.atan2(sx - o.position.x, sz - o.position.z) : t < T.F ? Math.atan2(jx - door.x, jz - door.z) : Math.atan2(door.x - jx, door.z - jz);
        const working = atJob && m.role === "work";
        m.p.update(dt, { walk: walk && k > 0 && k < 1 ? walk : 0, talk: m.role === "watch" && atJob && Math.sin(t / 900 + m.i) > 0.4 });
        o.rotation.x = working ? 0.28 + Math.sin(t / 160 + m.i) * 0.06 : 0;
    }
    // a recipe's own per-frame staging (features/impound: the car on the hook — its pose by the phase times)
    if (sc.rc.step) { try { sc.rc.step(sc.rec, sc, t, T, dt); } catch (e) { console.error("[repairs] step", e); } }
    // the job's own animation (0…1 across the work)
    if (sc.rc.work && t >= T.W && t < T.F) { try { sc.rc.work(sc.rec, (t - T.W) / Math.max(1, T.F - T.W), dt); } catch (e) { console.error("[repairs] work", e); } }
    // a few lines: arriving, now and then while working, the again-line, done
    const lead = sc.people.find(m => m.role === "work") || sc.people[0], lo = lead && lead.p.obj;
    if (lo && lo.visible) {
        if (!sc.said.arrive && t >= T.P) { sc.said.arrive = true; say(sc, lo, "arrive", 0); sc.lineT = t; }
        else if (sc.againAt && t - sc.againAt < 4000 && !sc.said["a" + sc.againAt]) { sc.said["a" + sc.againAt] = true; say(sc, lo, "again", sc.rec.n); sc.lineT = t; }
        else if (t >= T.W && t < T.F && t - sc.lineT > TUNE.WORK_LINE * 1000) {
            const beat = Math.floor((t - T.W) / (TUNE.WORK_LINE * 1000));
            if (!sc.said["w" + beat]) { sc.said["w" + beat] = true; const sp = sc.people.find(m => m.role === "watch" && beat % 2) || lead; say(sc, sp.p.obj, "work", beat + 1); sc.lineT = t; }
        } else if (!sc.said.done && t >= T.F) { sc.said.done = true; say(sc, lo, "done", 0); }
    }
}

// ── per frame ────────────────────────────────────────────────────────────
const NEAR_BROKEN = 3;
let nearT = 0;
function tick(dt) {
    if (!R.recs.size) { if (R.scene) dropScene(); return; }
    const t = now(), hp = herPos();
    let best = null, bd = TUNE.DRAW;
    nearT -= dt;
    let nb = 0;
    for (const r of [...R.recs.values()]) {
        const rc = R.recipes.get(r.kind);
        if (!rc) { R.recs.delete(r.key); continue; }
        if (!r.fixed && t >= r.until) {
            r.fixed = true; R.stats.fixed++;
            try { if (rc.fix) rc.fix(r); } catch (e) { console.error("[repairs] fix", r.kind, e); }
            emit("repairs:fixed", { kind: r.kind, key: r.key });
        }
        const ph = phaseOf(r, t);
        if (ph === "done") { if (R.scene && R.scene.rec === r) dropScene(); R.recs.delete(r.key); continue; }
        const P = where(r, _d), d = Math.hypot(P.x - hp.x, P.z - hp.z);
        if (ph === "broken") {
            if (rc.near && d < TUNE.DRAW && nb < NEAR_BROKEN) { nb++; try { rc.near(r, dt, d); } catch (e) { console.error("[repairs] near", e); } }
            continue;
        }
        if (d < bd) { bd = d; best = r; }
    }
    if (R.scene && R.scene.rec !== best) dropScene();
    if (best && !R.scene) {
        const rc = R.recipes.get(best.kind), need = [rc.vehicle && rc.vehicle.model, ...((rc.models) || [])].filter(Boolean).filter(k => !models[k]);
        if (need.length) { ensureModels(need).catch(() => { }); return; }
        R.scene = buildScene(best);
    }
    if (R.scene) stepScene(R.scene, t, dt);
}
hook("update", dt => { if (!live()) return; try { tick(dt); } catch (e) { console.error("[repairs] tick", e); } });
// (the "update" hook runs only while she drives — on foot the crews froze mid-walk and nothing was fixed at `until`: the
//  leaf piles, the shoved cars' owners, Tuvia's truck bringing her car. On foot the frame's hud hook drives it. ci/towhome)
hook("hud", dt => { if (!live() || ctx.state !== "footRun") return; try { tick(dt); } catch (e) { console.error("[repairs] tick", e); } });
// (a new run / the title: the scene goes; the records stay — a smashed hydrant is still smashed after a reload of the
//  run, until its crew comes; the world's own resets ask broken(key))
on("title", () => dropScene());
on("run:start", () => dropScene());

ctx.repairs = {
    add, note, damage, get, broken, clear, clearAll, phaseOf, where, seedPick, now, pt,
    /** Records near her (tests / a debug HUD): [{ kind, key, phase, until, d }]. */
    list() { const t = now(), hp = herPos(); return [...R.recs.values()].map(r => { const P = where(r, {}); return { kind: r.kind, key: r.key, phase: phaseOf(r, t), until: r.until, fixed: r.fixed, n: r.n, d: Math.round(Math.hypot(P.x - hp.x, P.z - hp.z)) }; }); },
    get scene() { const s = R.scene; return s ? { kind: s.rec.kind, key: s.rec.key, people: s.people.length, veh: !!s.veh, vehAt: s.veh ? [s.veh.position.x, s.veh.position.z, s.veh.visible] : null, crew: s.people.map(m => [m.role, +m.p.obj.position.x.toFixed(2), +m.p.obj.position.z.toFixed(2), m.p.obj.visible]) } : null; },
    tune: TUNE,
    debug: { R, times, tick },
};
// the recipes (registered once the engine above exists — recipes.js only imports from here)
registerRecipes(ctx.repairs);
