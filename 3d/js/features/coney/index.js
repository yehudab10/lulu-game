// ─────────────────────────────────────────────────────────────────────────
//  features/coney — 🎡 CONEY ISLAND, the last stop on the Q (roadmap 50, ci/coney; the plan + hand-over:
//  3d/docs/next/ci-coney.md). The owner, 2026-12-22: "you can send out two agents to work on Coney Island".
//
//  The ground is a stand-alone town on the town engine at its own far origin (towns/coney.js), like Manhattan; what stands
//  where is layout.js (pure data). She comes by the Q and goes home by the Q (ride.js). The rides and the games are
//  ANOTHER feature's (ci/coneypark): each one plugs in with ctx.coney.addAttraction.
//
//  ctx.coney = {
//    on, in(), at(), root(), origin, plots(), plot(id), spots, toWorld(x, z), toLocal(x, z),
//    addAttraction(def) → remove(), attraction(id), shut(), night(), winter(), go(spot?), debug
//  }
//  ── addAttraction({
//       id, plot,                     // a plot id of layout.js (one attraction a plot)
//       models: ["key", …],           // (optional) registered models it needs: loaded before build
//       build(group, plot, kit),      // she's here: put your meshes in `group` (the PLOT'S frame: +z out of the front)
//       update(dt, t, kit),           // every frame she's in Coney Island (kit.dist = metres from her to the plot's edge: skip
//                                     //   the small stuff when it's far)
//       action | actions: [{ id, x, z, r = 2.2, label: string | () => string, can?() → bool, act(kit) }],   // ✋ in the plot's frame
//       shut?(on, kit),               // Shabbos / Yom Tov began or ended (also called once after build)
//       dispose?(kit),                // she left: whatever isn't in `group` / kit.own()
//     })
//     The group, its geometries, materials + textures are freed for you when she leaves; build() runs again next time.
//     While ctx.coney.shut() is true, the actions with no `always: true` aren't offered.
//  ── kit = { group, plot, dist, own(x) → x (freed on leaving), solid(x, z, r, kind?) (a collider in the plot's frame),
//             toWorld(x, z) → { x, z }, heading(h = 0) (world heading of a plot heading), her() → { x, z } in the plot's frame |
//             null, say(text, sec?) (Lulu), tier ("low" | "medium" | "high"), shut(), night(), winter() }
//  Events: coney:built { root } · coney:gone · coney:shut { on } · coney:ride { to: "coney" | "home", phase }.
// ─────────────────────────────────────────────────────────────────────────
import * as THREE from "three";
import { ctx, on, emit, hook, css } from "../../core/ctx.js";
import { ensureModels } from "../../models.js";
import { freeTree } from "../../core/kept.js";
import { holyNow } from "../storefronts/hours.js";
import { hourNow } from "../../core/daytime.js";
import { AHEAD, sendAhead, stopAhead } from "../../core/ahead.js";
import { SWITCH, NAME, TOWN } from "./data.js";
import { ORIGIN, PLOTS, SPOTS, plotOf, plotToTown, toWorld, toLocal } from "./layout.js";

const dina = () => !!(ctx.G && ctx.G.mode === "dina");
export const coneyOn = () => SWITCH.on && !dina();
export const here = () => !!(ctx.town && ctx.town.active && ctx.town.def && ctx.town.def.id === TOWN);
export const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";

export const C = { root: null, built: new Map(), defs: [], pieces: [], parts: [], far: [], force: {}, wasShut: null, t: 0, err: null, ahead: false, steps: null, sent: false, left: Infinity, log: [] };          // (ahead: it stands, or goes up, while she's still in the Q; log: a piece, its ms, the longest stretch without a yield, which one, of how many · left: slices it may still do, for tests that stop it half-way)
export const shut = () => (C.force.shut != null ? !!C.force.shut : holyNow());
/** The hour of day: the sky's, as at every shop and on her 📱 (core/daytime.js); with no game day running the real one. */
export const hour = () => { if (C.force.hour != null) return C.force.hour; const g = hourNow(); if (g != null) return g; const d = ctx.worldDate ? ctx.worldDate() : new Date(); return d.getHours() + d.getMinutes() / 60; };
export const night = () => (C.force.night != null ? !!C.force.night : ((ctx.atmos && ctx.atmos.night) || 0) > 0.5);
export const month = () => (C.force.month != null ? C.force.month : (ctx.worldDate ? ctx.worldDate() : new Date()).getMonth());
export const winter = () => { const m = month(); return m >= 10 || m <= 2; };

/** LOW: a small thing at town-local (x, z) that nobody can make out from r metres isn't drawn from there (→ the object). */
export function farOff(o, x, z, r) { if (tier() === "low") C.far.push({ o, x, z, r }); return o; }
/** A collider at town-local (x, z). */
export function solid(x, z, r, kind = "wall", tall = false) { const w = toWorld(x, z); return ctx.town && ctx.town.addCollider ? ctx.town.addCollider({ x: w.x, z: w.z, r, kind, tall }, C.ahead ? "far" : null) : null; }          // (tall: a wall for the lens too, however small its circles)
/** Her place in the town's frame, on foot in Coney Island — else null. */
export function herLocal() { const p = here() && ctx.foot && ctx.foot.active && ctx.foot.pos; return p ? toLocal(p.x, p.z) : null; }

// ── the attractions ──────────────────────────────────────────────────────
function kitOf(def, plot, group) {
    const K = {
        group, plot, dist: 1e9, owned: [], walls: [],
        own(x) { K.owned.push(x); return x; },
        solid(x, z, r, kind, tall) { const p = plotToTown(plot, x, z), c = solid(p.x, p.z, r, kind, tall); if (c) K.walls.push(c); return c; },
        toWorld(x, z) { const p = plotToTown(plot, x, z); return toWorld(p.x, p.z); },
        heading: (h = 0) => h + plot.h,
        her() { const p = herLocal(); if (!p) return null; const dx = p.x - plot.x, dz = p.z - plot.z, c = Math.cos(plot.h), s = Math.sin(plot.h); return { x: dx * c - dz * s, z: dx * s + dz * c }; },
        say(text, sec = 2.4) { const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F; if (F && F.lulu && ctx.foot.say) ctx.foot.say(F.lulu.obj, text, sec); },
        get tier() { return tier(); }, shut, night, winter,
    };
    return K;
}
async function raise(def) {
    const plot = plotOf(def.plot);
    if (!plot || !(here() || C.ahead) || C.built.has(def.id)) return;
    const group = new THREE.Group();
    group.name = "Coney_" + def.id; group.position.set(plot.x, 0, plot.z); group.rotation.y = plot.h;
    const E = { def, plot, group, kit: kitOf(def, plot, group), ready: false };
    C.built.set(def.id, E);
    try {
        if (def.models && def.models.length) await ensureModels(def.models);
        if (C.built.get(def.id) !== E || !C.root) return;            // (she left while the models came in)
        pieces(def.id, () => { E.begun = true; return def.build(group, plot, E.kit); }, () => {
            if (C.built.get(def.id) !== E || !C.root) return;            // (taken away half-way)
            C.root.add(group);
            group.updateMatrixWorld(true);
            E.ready = true;
            if (def.shut) def.shut(shut(), E.kit);
        }, () => { E.err = true; });
    } catch (e) { E.err = true; fail(def.id, e); }
}
function lower(E) {
    if (!E) return;
    C.built.delete(E.def.id);
    try { if (E.begun && E.def.dispose) E.def.dispose(E.kit); } catch (e) { fail(E.def.id, e); }
    freeTree(E.group); for (const c of E.kit.walls) c.r = 0;          // (what isn't there any more is no wall)
    for (const x of E.kit.owned) { try { x.dispose && x.dispose(); } catch (e) { /* gone already */ } }
}
function fail(id, e) { if (!C.err) C.err = id + ": " + String((e && e.stack) || e).slice(0, 400); console.error("[coney]", id, e); }
function addAttraction(def) {
    if (!def || !def.id || !plotOf(def.plot) || typeof def.build !== "function") { console.warn("[coney] addAttraction: id, a plot of layout.js and build() are needed", def && def.id); return () => { }; }
    if (C.defs.some(d => d.id === def.id || d.plot === def.plot)) { console.warn("[coney] that plot or id is taken:", def.id, def.plot); return () => { }; }
    C.defs.push(def);
    if (C.steps) C.steps.push(def); else if (C.root) raise(def);
    return () => { const i = C.defs.indexOf(def); if (i >= 0) C.defs.splice(i, 1); lower(C.built.get(def.id)); };
}
// ── ONE ✋ spot for all their actions: the nearest offered one in reach ──
let near = null;
function nearest() {
    near = null;
    const p = coneyOn() && herLocal();
    if (!p) return null;
    let bd = 1e9;
    const closed = shut();
    for (const E of C.built.values()) {
        if (!E.ready || E.kit.dist > 6) continue;
        for (const a of E.def.actions || (E.def.action ? [E.def.action] : [])) {
            if (closed && !a.always) continue;
            const q = plotToTown(E.plot, a.x || 0, a.z || 0), d = Math.hypot(q.x - p.x, q.z - p.z);
            if (d > (a.r || 2.2) || d >= bd) continue;
            try { if (a.can && !a.can(E.kit)) continue; } catch (e) { fail(E.def.id, e); continue; }
            bd = d; near = { E, a, w: toWorld(q.x, q.z) };
        }
    }
    return near && near.w;
}

// ── the place's own pieces (this feature's files): build(root) → { tick?(dt, t), shut?(on), dispose?() } ──
export function addPiece(name, build) { C.pieces.push({ name, build }); }

on("town:enter", e => {
    if (!e || e.town !== TOWN || !ctx.scene) return;
    const ahead = C.ahead; C.ahead = false; if (!ahead) begin();
    while (C.steps) step(Infinity);          // (what the ride was too short for; all of it when she didn't come by the Q)
    ctx.scene.add(C.root); C.root.updateMatrixWorld(true); quiet(true);
    emit("coney:built", { root: C.root });
});
function begin() {
    down();
    const g = C.root = new THREE.Group();
    g.name = "ConeyIsland"; g.position.set(ORIGIN.x, 0, ORIGIN.z);
    C.wasShut = shut(); C.t = 0; C.log.length = 0; C.sent = false;
    // (in the order she sees them, out of the terminal's doors)
    const far = d => { const p = plotOf(d.plot); return p ? Math.hypot(p.x - SPOTS.station.x, p.z - SPOTS.station.z) : 0; };
    C.steps = [...C.pieces, ...C.defs.slice().sort((a, b) => far(a) - far(b))];
}
/** What `make` builds, in one go; a build written in slices (function*, a `yield` every few ms of work) goes a slice at a time while she's still in the Q. */
function pieces(name, make, then, lost = () => { }) {
    const job = { name, it: null }; let all = 0, most = 0, at = 0, n = 0, q = null;
    const turn = () => { const t0 = performance.now(); if (job.it) q = job.it.next(); else { q = make(); if (q && q.next) { job.it = q; q = { done: false }; } else q = { done: true, value: q }; } const t = performance.now() - t0; n++; all += t; if (t > most) { most = t; at = n - 1; } };
    job.go = ms => {
        const t0 = performance.now();
        try { do turn(); while (!q.done && performance.now() - t0 < ms); if (q.done) { C.log.push([name, +all.toFixed(1), +most.toFixed(1), at, n - 1]); then(q.value); } return q.done; }
        catch (e) { lost(); fail(name, e); return true; }
    };
    if (!C.ahead || !job.go(SLICE)) { if (C.ahead) (C.steps = C.steps || []).unshift(job); else job.go(Infinity); }
}
const SLICE = 3;          // (ms; a slice ends at the next `yield` after that)
/** The next slice, piece of the place or attraction. */
function step(ms) {
    const p = C.steps.shift(); let more = false;
    if (p && p.go) more = !p.go(ms); else if (p && p.id) { if (C.defs.includes(p)) raise(p); }
    else if (p) pieces(p.name, () => p.build(C.root), v => C.parts.push(Object.assign({ name: p.name }, v || {})));
    if (more) C.steps.unshift(p); else if (C.steps && !C.steps.length) C.steps = null;
}
// ── AHEAD (ci/ipad-smooth): all of it went up in the frame she arrived in (half a second, ten shaders, 21 MB). While she sits in the Q it goes up beside
// the ground it stands on (ctx.town.prebuildFar: ride.js), a piece a frame, and to the graphics card a little a frame (core/ahead.js). If she never gets
// there, it's let go; if she comes another way, it goes up as she arrives, as before. ?ahead=0 = always so.
function ride() {
    const Q = ctx.coney.debug.Q, F = Q && Q.to === "coney" && AHEAD.on && coneyOn() ? ctx.town.far() : null;
    if (!F || F.id !== TOWN || !F.ready || here()) { if (C.ahead && !here()) { down(); if (F || (ctx.town.far() || {}).id === TOWN) ctx.town.dropFar(); } return; }          // (its walls stand in that ground)
    if (!C.ahead) { begin(); C.ahead = true; }
    if (C.steps && C.left-- > 0) { step(SLICE); if (!C.steps && !C.sent) { C.sent = true; C.root.updateMatrixWorld(true); const g = C.root; sendAhead(g, () => [...C.built.values()].some(E => !E.ready && !E.err) || !!C.steps); } }
}
// The highway's own things stay on the highway: a run's SCORE and the walk's "Find a car to borrow" (she came by the Q).
css("coney-hud", `body.in-coney .pill.score, body.in-coney .foot-goal { display: none !important; }`);
function quiet(on) { document.body.classList.toggle("in-coney", on); const F = on && ctx.foot && ctx.foot.debug && ctx.foot.debug.F; if (F && F.goal) F.goal = ""; }
function down() {
    quiet(false);
    if (!C.root) return;
    for (const p of C.steps || []) if (p.it) try { p.it.return(); } catch (e) { fail(p.name, e); }          // (got off half-way through a piece)
    C.steps = null; C.sent = false; stopAhead(C.root); if (!C.ahead) emit("coney:gone", {}); C.ahead = false;
    for (const E of [...C.built.values()]) lower(E);
    for (const p of C.parts) { try { if (p.dispose) p.dispose(); } catch (e) { fail(p.name, e); } }
    C.parts = []; C.far = [];
    freeTree(C.root); C.root = null;
}
on("town:leave", e => { if (!C.ahead && (!e || !e.town || e.town === TOWN)) down(); });
on("title", down);

hook("tick", dt => {
    if (C.ahead || (ctx.coney.debug.Q && ctx.coney.debug.Q.to)) ride();
    if (!C.root || C.ahead || !here()) return;
    dt = dt || 1 / 60; C.t += dt; quiet(true);
    const s = shut();
    if (s !== C.wasShut) {
        C.wasShut = s; emit("coney:shut", { on: s });
        for (const p of C.parts) if (p.shut) { try { p.shut(s); } catch (e) { fail(p.name, e); } }
        for (const E of C.built.values()) if (E.ready && E.def.shut) { try { E.def.shut(s, E.kit); } catch (e) { fail(E.def.id, e); } }
    }
    const p = herLocal();
    if (p && C.far.length && (C.farT = (C.farT || 0) - dt) < 0) { C.farT = 0.3; for (const f of C.far) f.o.visible = Math.hypot(p.x - f.x, p.z - f.z) < f.r; }
    for (const q of C.parts) if (q.tick) { try { q.tick(dt, C.t, p); } catch (e) { fail(q.name, e); q.tick = null; } }
    for (const E of C.built.values()) {
        if (!E.ready) continue;
        const P = E.plot;
        E.kit.dist = p ? Math.hypot(Math.max(0, Math.abs(p.x - P.x) - P.w / 2), Math.max(0, Math.abs(p.z - P.z) - P.d / 2)) : 1e9;
        if (E.def.update) { try { E.def.update(dt, C.t, E.kit); } catch (e) { fail(E.def.id, e); } }
    }
});

ctx.coney = {
    get on() { return coneyOn(); },
    name: NAME, town: TOWN, origin: ORIGIN, spots: SPOTS,
    in: here,
    at: () => (here() ? { origin: Object.assign({}, ORIGIN), toWorld, toLocal } : null),
    root: () => (C.ahead ? null : C.root),
    plots: () => PLOTS.map(p => Object.assign({}, p)),
    plot: id => { const p = plotOf(id); return p ? Object.assign({}, p) : null; },
    toWorld, toLocal, shut, night, winter,
    addAttraction,
    attraction: id => { const E = C.built.get(id); return E ? { ready: E.ready, group: E.group, kit: E.kit } : null; },
    go: null,          // (ride.js: put her down at a named spot — tests, a look)
    debug: { SWITCH, C, SPOTS, PLOTS, nearest },
};
on("boot", () => {
    if (!SWITCH.on || !ctx.foot || !ctx.foot.addSpot) return;
    ctx.foot.addSpot({ id: "coney", r: 6, pos: nearest,
        label: () => { const a = near && near.a; return a ? (typeof a.label === "function" ? a.label(near.E.kit) : a.label) : ""; },
        act() { const n = near; if (n) n.a.act(n.E.kit); } });
});
