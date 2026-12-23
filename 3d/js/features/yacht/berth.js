// features/yacht/berth.js — ⚓ the ship at its berth off Coney's boardwalk: which one lies there, the decks under her feet, the ✋s, the seats.
// Built when Coney Island is, freed with it; away from the shore nothing of this exists. The decks are the world's own ground (ctx.foot.addFloor),
// she's kept on them by walk() (decks.js); her place in the ship's frame is u (from the stern), v (across).
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { person as figure } from "../coney/kit.js";
import { ORIGIN } from "../coney/layout.js";
import { BERTH, SIGN, L } from "./data.js";
import { SHIPS, Y, POOL, DOOR, TABLE, regionsOf, floorAt, ok, walk, nearest as nearestSpot, solidAt, lidAt } from "./decks.js";
import { buildShip, buildPlank, shipMats, lights, shadowOf } from "./hull.js";
import { S, live, mine, shut, changed } from "./index.js";

export const WX = ORIGIN.x + BERTH.x, WZ = ORIGIN.z + BERTH.z;
export const B = { root: null, ship: null, plank: null, shade: null, who: null, key: "", M: null, R: null, S: null, last: null, parts: [], acts: [], away: null, t: 0, off: [], force: {}, err: null, cam: 1e9 };
const fail = (id, e) => { if (!B.err) B.err = id + ": " + String((e && e.stack) || e).slice(0, 500); console.error("[yacht]", id, e); };
/** One more thing at the berth: build(B) → { tick?(dt, t, her), dispose?() }. Rebuilt whenever another ship lies there. */
export const PIECES = [];
export const addPiece = (name, build) => PIECES.push({ name, build });
/** Somebody else's ship she may see here: fn() → { tier, name, paint } | null (a friend's: friends.js). */
export const OTHERS = [];
export function whose() {
    if (B.force.who) return B.force.who;
    if (mine() && !S.towed) return { kind: "mine", tier: S.own, name: S.name, paint: "lulu", crew: !S.crewGone };
    for (const f of OTHERS) { let r = null; try { r = f(); } catch (e) { r = null; } if (r) return Object.assign({ kind: "friend", paint: "lulu" }, r); }
    if (S.towed) return { kind: "none" };
    return { kind: "broker", tier: 0, name: "FOR SALE", paint: "broker" };
}
export const toWorld = (u, v) => ({ x: WX + u, z: WZ + v });
export const toShip = (x, z) => ({ u: x - WX, v: z - WZ });
const FOOT = () => (ctx.foot && ctx.foot.active && ctx.foot.debug && ctx.foot.debug.F) || null;
/** She's here on foot → { u, v, y } | null. */
export function her() { const F = B.root && FOOT(); return F ? { u: F.pos.x - WX, v: F.pos.z - WZ, y: F.y || 0 } : null; }
/** Put her on a deck (or the plank, the pier) at (u, v), about height y, facing h. */
export function put(u, v, y, h = null) {
    const F = FOOT(); if (!F) return false; const g = B.R ? floorAt(B.R, u, v, y + 0.4) : null, k = g == null ? 0 : g;
    F.pos.set(WX + u, 0, WZ + v); F.y = F.ground = k; F.vy = 0; F.air = false; if (F.vel) F.vel.set(0, 0, 0); F.camY = k; B.last = { u, v, y: k }; ctx.yacht.aboard = !!(B.S && u > -6.9);
    if (F.lulu) { F.lulu.obj.position.set(F.pos.x, k, F.pos.z); if (h != null) F.lulu.obj.rotation.y = h; }
    if (h != null) { F.h = h; F.camYaw = h; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = h; } if (ctx.cam) ctx.cam.snap(); if (h != null && ctx.cam && ctx.cam.free) ctx.cam.free.yaw = h;
    return true;
}

function raise() {
    const W = whose(), key = JSON.stringify(W); if (!B.root || key === B.key) return;
    lower(); B.key = key; B.who = W;
    if (W.kind !== "none") {
        try {
            B.S = SHIPS[W.tier] || SHIPS[0]; B.R = regionsOf(B.S);
            B.ship = buildShip(B.S, { paint: W.paint, name: W.name, M: B.M }); B.ship.position.set(BERTH.x, 0, BERTH.z); B.root.add(B.ship);
            B.shade = shadowOf(B.S); B.shade.position.set(BERTH.x, 0, BERTH.z); B.root.add(B.shade);
        } catch (e) { fail("ship", e); }
    } else B.R = regionsOf(SHIPS[0]).filter(r => /^pier/.test(r.id));
    if (B.plank) B.plank.visible = W.kind !== "none"; gate(W.kind !== "none");
    for (const p of PIECES) { try { B.parts.push(Object.assign({ name: p.name }, p.build(B) || {})); } catch (e) { fail(p.name, e); } }
    B.root.updateMatrixWorld(true); emit("yacht:berth", { kind: W.kind, tier: W.tier });
}
function lower() {
    for (const p of B.parts) if (p.dispose) { try { p.dispose(); } catch (e) { fail(p.name, e); } }
    B.parts = [];
    for (const k of ["ship", "shade"]) if (B[k]) { const o = B[k]; o.removeFromParent(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); if (o.userData.freeName) o.userData.freeName(); if (o.userData.free) o.userData.free(); B[k] = null; }
    B.key = ""; B.S = B.R = null; B.who = null;
}
/** The rail of the pier opens where the plank goes over it (its circles: shore.js), and closes when there's no ship. */
function gate(open) {
    const x = ORIGIN.x - 54, z = WZ; for (const c of B.off) c.off = false; B.off.length = 0; if (!open || !ctx.world || !ctx.world.activeChunks) return;
    for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) if (Math.abs(c.x - x) < 1 && Math.abs(c.z - z) < 1.5 && c.r < 0.7) { c.off = true; B.off.push(c); }
}
on("coney:built", ({ root }) => {
    if (!live()) return;
    down(); B.root = new THREE.Group(); B.root.name = "YachtBerth"; root.add(B.root); B.t = 0; B.err = null;
    B.M = shipMats(); try { B.plank = buildPlank(B.M, SIGN.gang); B.plank.position.set(BERTH.x, 0, BERTH.z); B.root.add(B.plank); } catch (e) { fail("plank", e); }
    const T = ctx.town && ctx.town.def; if (T && T.squares && !T.squares.some(q => q.yacht)) T.squares.unshift({ yacht: true, get name() { return B.who && B.who.kind !== "broker" && B.who.name ? B.who.name : "The Yacht"; }, get x0() { return B.S && B.root ? BERTH.x - 1 : 1e9; }, get x1() { return B.S ? BERTH.x + B.S.L : 1e9; }, z0: BERTH.z - 8, z1: BERTH.z + 8 });          // (the sign at the top says where she is: on it)
    raise();
});
function down() {
    if (!B.root) return; lower(); for (const c of B.off) c.off = false; B.off.length = 0;
    if (B.plank && B.plank.userData.free) B.plank.userData.free(); B.root.traverse(m => { if (m.geometry) m.geometry.dispose(); }); B.root.removeFromParent(); if (B.M) B.M.free();
    Object.assign(B, { root: null, plank: null, M: null, last: null, away: null }); ctx.yacht.aboard = false;
}
on("coney:gone", down);
on("yacht:changed", () => { if (B.root) raise(); });
export const refresh = () => { if (B.root) raise(); };

// ── her feet: she stays on what she can stand on ──
/** Where the ship has a say: on the plank, over its hull, at the gap in the pier's rail. */
const inZone = (u, v) => (u > -9 && u <= 0 && Math.abs(v) < 1.5) || (u > -5.9 && u < 160 && Math.abs(v) < 11);
function keep(F) {
    const p = F.pos, u = p.x - WX, v = p.z - WZ;
    if (!B.R || B.away || !inZone(u, v)) { B.last = null; return; }
    if (!B.last) { const y = F.y || 0, g = floorAt(B.R, u, v, y); if (ok(B.R, u, v, y)) { B.last = { u, v, y: g }; return; } const q = nearestSpot(B.R, u, v, y); if (!q) return; B.last = { u: q.u, v: q.v, y: floorAt(B.R, q.u, q.v, y) || 0 }; move(F, q); return; }
    // (a script — a seat, a dance — hands her back at the height of the street: she's on a ship)
    if ((F.y || 0) < B.last.y - 0.9 && !F.air) { F.y = F.ground = B.last.y; F.vy = 0; if (F.lulu) F.lulu.obj.position.y = F.y; }
    const l = B.last, q = Math.hypot(u - l.u, v - l.v) > 4 ? null : walk(B.R, l.u, l.v, u, v, l.y); if (!q) { B.last = null; return; }
    if (Math.abs(q.u - u) + Math.abs(q.v - v) > 1e-5) { if (F.vel) { if (q.u !== u) F.vel.x *= 0.2; if (q.v !== v) F.vel.z *= 0.2; } move(F, q); }
    const g = floorAt(B.R, q.u, q.v, l.y); B.last = { u: q.u, v: q.v, y: g == null ? l.y : g };
}
function move(F, q) { F.pos.x = WX + q.u; F.pos.z = WZ + q.v; if (F.lulu) { F.lulu.obj.position.x = F.pos.x; F.lulu.obj.position.z = F.pos.z; } }
on("boot", () => {
    if (!ctx.foot || !ctx.foot.addFloor) return;
    ctx.foot.addFloor((x, z) => {
        if (!B.R || B.away) return 0; const u = x - WX, v = z - WZ; if (u < -9 || u > 160 || v < -9 || v > 9) return 0;
        const F = FOOT(), y = F ? F.y || 0 : 0; if (F && Math.abs(F.pos.x - x) + Math.abs(F.pos.z - z) < 1e-4) { const l = B.last, h = floorAt(B.R, u, v, l ? l.y + 0.2 : y); return h != null ? h : l && Math.hypot(u - l.u, v - l.v) < 1.5 ? l.y : 0; }          // (a step over the edge, before keep() below takes it back: the deck goes on under it)
        return y > 0.3 ? solidAt(B.S || SHIPS[0], B.R, u, v, y) : 0;
    });
    if (ctx.foot.addLid) ctx.foot.addLid((x, z) => { const F = B.S && !B.away && ctx.yacht.aboard && FOOT(); return F ? lidAt(x - WX, z - WZ, F.y || 0) : 0; });
    ctx.foot.addSpot({ id: "yacht", r: 4, pos: near, label: () => (hit ? (typeof hit.label === "function" ? hit.label() : hit.label) : ""), act() { const h = hit; if (h) h.act(); } });
    if (ctx.useit && ctx.useit.seats) ctx.useit.seats(seats);
});
// ── one ✋ for everything at the berth: { id, u, v, y, r, label, act, can?, always? (on Shabbos too) } ──
let hit = null;
function near() {
    hit = null; const p = live() && !B.away && her(); if (!p || ctx.dialogOpen) return null; let bd = 1e9; const no = shut();
    for (const a of B.acts) { if (no && !a.always) continue; if (Math.abs(p.y - a.y) > 1.3) continue; const d = Math.hypot(p.u - a.u, p.v - a.v); if (d > (a.r || 1.8) || d >= bd) continue; try { if (a.can && !a.can()) continue; } catch (e) { fail(a.id, e); continue; } bd = d; hit = a; }
    return hit && toWorld(hit.u, hit.v);
}
export function action(a) { B.acts.push(a); return () => { const i = B.acts.indexOf(a); if (i >= 0) B.acts.splice(i, 1); }; }

// ── seats: the sunbeds, the pool's edge, the couch by the wheel, the table upstairs (friends sit beside her: fixed numbers) ──
const E = Math.PI / 2, SEAT = [
    ...[-1, 1].flatMap(s => [0, 1].map(k => ({ u: 9.2, v: s * (2.35 + k * 1.75), y: Y.main, up: 0.12, h: E, label: "Lie down like a rich person", stand: [10.25, s * (2.35 + k * 1.75) * 0.99] }))),
    { u: POOL.u - 0.5, v: -POOL.d / 2 - 0.22, y: Y.main, up: 0.03, h: 0, label: L.pool.sit, stand: [POOL.u - 0.5, -POOL.d / 2 - 0.85], pool: true }, { u: POOL.u + 0.6, v: POOL.d / 2 + 0.22, y: Y.main, up: 0.03, h: Math.PI, label: L.pool.sit, stand: [POOL.u + 0.6, POOL.d / 2 + 0.85], pool: true },
    ...[1.2, 2.3, 3.3].map(v => ({ u: 28.75, v, y: Y.fly, up: 0.1, h: E, label: "Sit by the wheel", stand: [29.75, v] })),
];
let list = null;
function seats() {
    const p = her(); if (!p || !B.S || B.away || p.u < -1) return null; if (!list) list = SEAT.map((q, i) => { const w = toWorld(q.u, q.v), s = toWorld(...q.stand); return { x: w.x, z: w.z, rot: q.h, kind: "bench", id: 1300 + i, y: q.y + q.up, floor: q.y, seat: 0.04, label: q.label, stand: { x: s.x, z: s.z }, deck: q.y, onSit: q.pool ? () => emit("yacht:pool", {}) : undefined }; });
    return list.filter(s => Math.abs(s.deck - p.y) < 1.2);
}

hook("tick", dt => {
    if (!B.root) return; dt = dt || 1 / 60; B.t += dt; if ((B.k = (B.k || 0) + 1) % 30 === 0) raise();
    const F = FOOT(); if (F && F.phase === "walk") keep(F); else if (F && B.last) { B.last.u = F.pos.x - WX; B.last.v = F.pos.z - WZ; }
    const on = !!(F && B.S && B.last && B.last.u > -6.9); if (on !== ctx.yacht.aboard) { ctx.yacht.aboard = on; emit("yacht:aboard", { on }); }
    if (B.M && B.k % 20 === 1) { lights(B.M); if (B.off.length === 0 && B.S) gate(true); }
    if (B.ship) {
        // (it breathes on the swell — while nobody stands on it: her feet are on the numbers, not on the wave)
        if (!B.away) { const w = ctx.yacht.aboard ? 0 : 1, k = Math.min(1, dt * 2); B.sw = (B.sw || 0) + (w - (B.sw || 0)) * k; B.ship.position.y = Math.sin(B.t * 0.55) * 0.07 * B.sw; B.ship.rotation.x = Math.sin(B.t * 0.41) * 0.005 * B.sw; }
        B.cam = ctx.camera ? Math.hypot(ctx.camera.position.x - WX - B.S.L / 2, ctx.camera.position.z - WZ) - B.S.L / 2 : 1e9; const pn = B.ship.userData.panes; if (pn) pn.visible = B.cam < 90;
    }
    const p = her(); for (const q of B.parts) if (q.tick) { try { q.tick(dt, B.t, p); } catch (e) { fail(q.name, e); q.tick = null; } }
});
/** A short scene with its own shots: list = [{ t, from: [x, y, z], look: [x, y, z] (Coney's metres), rate?, fov?, cut? }], sec long; tick(t, dt). → a promise */
const _f = new THREE.Vector3(), _l = new THREE.Vector3();
export function scene(shots, sec, tick = null) {
    return new Promise(res => {
        const F = FOOT(); let t = 0, i = -1, done = false; const end = () => { if (done) return; done = true; if (ctx.cam && ctx.cam.blend) ctx.cam.blend(0.7); res(); }, me = F && F.lulu;
        const good = F && ctx.foot.script({ noPickups: true, tap: () => true,
            update(dt, P) { t += dt; if (F) F.pos.y = 0; if (me) { me.obj.position.y = F.y || 0; me.update(dt, {}); } if (tick) { try { tick(t, dt); } catch (e) { fail("scene", e); } } if (t >= sec || (t > 1 && P && (P.back || P.confirm))) { if (tick) try { tick(sec + 1, 0); } catch (e) { /* */ } end(); return false; } return true; },
            camera(dt) { let k = 0; while (k + 1 < shots.length && shots[k + 1].t <= t) k++; const q = shots[k], tall = ctx.camera.aspect < 1; if (k !== i) { i = k; if (q.cut) ctx.cam.snap(); else if (!k && ctx.cam.blend) ctx.cam.blend(0.6); } const a = typeof q.from === "function" ? q.from(t - q.t) : q.from, b = typeof q.look === "function" ? q.look(t - q.t) : q.look; _f.set(ORIGIN.x + a[0], a[1], ORIGIN.z + a[2]); _l.set(ORIGIN.x + b[0], b[1], ORIGIN.z + b[2]); ctx.cam.cinematic(_f, _l, dt, q.rate || 1.6, (q.fov || 50) + (tall ? 16 : 0)); return true; },
            abort: end });
        if (!good) { if (tick) tick(sec + 1, 0); res(); }
    });
}
/** 🚁 The H on the two longer ships (features/chopper comes down on it): is hers there with one on it · is it lying at the berth · put her on a deck. */
ctx.yacht.deck = { open: () => live() && mine() && !S.towed && S.own >= 1, here: () => !!(B.ship && !B.away && B.who && B.who.kind === "mine"), put };
Object.assign(ctx.yacht.debug, { B, put, her, toWorld, refresh, near, acts: B.acts, scene, WX, WZ, get hit() { return hit; }, err: () => B.err });
export { figure, DOOR, TABLE };
