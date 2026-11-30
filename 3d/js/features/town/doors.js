// features/town/doors.js — 🚪 DOORS THAT MOVE (ci/realdoors; the owner: "anything that doesn't have animation should be
// added"). The town kit keeps each building's door panel out of its merged walls (kit.js › DOOR_MATS: one instanced box
// per door material per cluster) and build.js hands the town its door list (T.doors: { x, z, w, kind, leaves }). Here
// they open and close:
//   • she walks through a door (foot's walk-in — `doors:walkIn` — or ✋ into a building) → that door swings in, then
//     shuts behind her; walking OUT of a building (interior:exit → she's back on its step) → it opens and shuts again;
//   • another player nearby opens one → the same door moves on this screen (golden rule 11: one tiny reliable event,
//     `ctx.mp.event("door", { t: town, x, z })` — the door's spot in its town's own metres, ×10);
//   • a creak for a wooden door, a shop bell for a glass one (code-synth, no files).
// Cheap: only the doors that are moving are touched (a few instance matrices a frame); far from the camera a door just
// snaps; nothing is ever checked per door per frame while it's shut.
import * as THREE from "three";
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { doorMatrix } from "./kit.js";
import { tone } from "../interiors/fx.js";
import { toWorld, toLocal } from "./plan.js";

export const DOORS = { reach: 3.2, open: 0.42, hold: 2.4, close: 0.6, near: 70, rattle: 0.55, deep: 12, side: 3.6,
    lit: "#5a3d1e", dark: "#17120e", lobby: "#9fb2b8",
    home: 3.0, crack: 0.28, talk: 5.0 };     // (houses: a door id → its panel within 3 m; a knock answered = ~¼ open for 5 s)   // (…a sliding entrance: a bright lobby behind)       // (the doorway behind an open door: a shop that's OPEN glows a dim warm, else dark)
const LIT = new THREE.Color(DOORS.lit), DARK = new THREE.Color(DOORS.dark), LOBBY = new THREE.Color(DOORS.lobby);
const D = { live: new Map(), log: [] };      // index → { t, target, until, door }
const _m = new THREE.Matrix4();
const lg = (ev, d = {}) => { D.log.push(Object.assign({ ev, t: +(ctx.time || 0).toFixed(2) }, d)); if (D.log.length > 40) D.log.shift(); emit("doors:" + ev, d); };

const doorsHere = () => { const T = ctx.town && ctx.town.active && ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T; return T && T.doors ? T.doors : null; };
// (a door's spot in the world: the list is in the town's own metres; the town stands where its exit put it)
const _w = {}, _w2 = {};
const wpos = d => { toWorld(d.x, d.z, _w); toWorld(d.x + (d.nx || 0), d.z + (d.nz || 0), _w2); return { x: _w.x, z: _w.z, nx: _w2.x - _w.x, nz: _w2.z - _w.z }; };
/** The door nearest (x, z) (world) within `r` m → its index | -1. */
export function nearestDoor(x, z, r = DOORS.reach) {
    const L = doorsHere();
    if (!L) return -1;
    let best = -1, bd = r;
    const p = toLocal(x, z, {});
    for (let i = 0; i < L.length; i++) { const d = Math.hypot(L[i].x - p.x, L[i].z - p.z); if (d < bd) { bd = d; best = i; } }
    return best;
}
function sound(door) {
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos), w = wpos(door);
    if (!me || Math.hypot(w.x - me.x, w.z - me.z) > 25) return;
    try {
        if (door.kind === "slide") { tone(520, 0.35, "sine", 0.03, 380); tone(880, 0.12, "sine", 0.025, 0, 0.02); }      // (a whoosh + a soft chime)
        else if (/Glass/.test(door.mat)) { tone(1760, 0.5, "sine", 0.05); tone(2350, 0.45, "sine", 0.035, 0, 0.08); }        // (a shop bell)
        else if (door.kind === "roll") tone(140, 0.7, "sawtooth", 0.02, 220);
        else { tone(240, 0.28, "sawtooth", 0.022, 170); tone(200, 0.22, "sawtooth", 0.018, 290, 0.22); }                // (a creak)
    } catch (e) { /* no audio */ }
}
const _inv = new THREE.Matrix4(), _v = new THREE.Vector3();
/** Which edge to hang a single door on so `who` (world x, z) passes the open gap, not the leaf: the edge away from her. */
function flipFor(door, who) {
    if (!who || door.leaves.length !== 1 || door.kind !== "swing") return false;
    const r = door.leaves[0], l = toLocal(who.x, who.z, {});
    _v.set(l.x, r.c.y, l.z).applyMatrix4(_inv.copy(r.W).invert());
    return _v.x < r.c.x;            // (she's on the default hinge's side → hang it on the other edge)
}
/** Open door i (it shuts again by itself). share: tell the others nearby. who: the opener's {x, z} (world) | flip. */
export function openDoor(i, share = true, why = "walk", who = null, o = null) {
    const L = doorsHere();
    if (!L || !L[i]) return false;
    let s = D.live.get(i);
    const fresh = !s || s.target === 0;
    if (!s) { s = { t: 0, target: 1, until: 0, door: L[i] }; D.live.set(i, s); }
    if (s.t <= 0) { const f = typeof who === "boolean" ? who : flipFor(L[i], who); for (const r of L[i].leaves) r.flip = f && r.kind === "swing"; s.flip = !!f; }
    s.target = 1; s.until = ctx.time + (o && o.hold || DOORS.hold); s.rattle = 0;
    s.amt = o && o.amt ? o.amt : 1;                 // (a crack: a resident answering a knock holds it ~¼ open)
    if (fresh) { s.t0 = ctx.time; sound(L[i]); lg("open", { i, why, amt: s.amt }); tint(L[i]); }
    // (keyed town-locally, like homes' door ids: the door's own metres ×10 in its town — a town stands somewhere else on
    //  every lap, and friends a lap apart (or on a build with other doors) still find the same door)
    if (share && fresh) { try { if (ctx.mp && ctx.mp.event) ctx.mp.event("door", { t: ctx.town.id, x: Math.round(L[i].x * 10), z: Math.round(L[i].z * 10), f: s.flip ? 1 : 0, a: Math.round(s.amt * 100), h: Math.round((o && o.hold || DOORS.hold) * 10) }); } catch (e) { /* offline */ } }
    return true;
}
// (an open shop's doorway glows a dim warm, a shut / closed one stays dark — storefronts' hours know which)
function frontAt(door) {
    const S = ctx.storefronts; if (!S || !S.fronts) return null;
    const w = wpos(door); let best = null, bd = 7;
    for (const f of S.fronts()) { const p = f.door; if (!p) continue; const d = Math.hypot(p.x - w.x, p.z - w.z); if (d < bd) { bd = d; best = f; } }
    return best;
}
function tint(door) {
    const pl = door.plate; if (!pl) return;
    let open = true;
    try { const f = frontAt(door); if (f) open = f.state === "open" || f.state === "claimed"; } catch (e) { /* no storefronts */ }
    pl.mesh.setColorAt(pl.i, door.kind === "slide" ? LOBBY : open ? LIT : DARK); if (pl.mesh.instanceColor) pl.mesh.instanceColor.needsUpdate = true;
}
/** A shut shop's door rattles in its frame (and stays shut): ✋ at a CLOSED storefront. x, z: world, near the door. */
export function rattleDoor(x, z) {
    const i = nearestDoor(x, z, 7), L = doorsHere();
    if (i < 0 || (D.live.get(i) && D.live.get(i).target)) return false;
    D.live.set(i, { t: 0, target: 0, until: 0, rattle: ctx.time + DOORS.rattle, door: L[i] });
    try { for (let k = 0; k < 4; k++) tone(90 + k * 7, 0.05, "square", 0.025, 0, k * 0.11); } catch (e) { /* no audio */ }
    lg("rattle", { i });
    return true;
}
function pose(s) {
    // (ctx.anim's budget by graphics level: past its `far` a door snaps instead of swinging — LOW 28 m, MEDIUM 50, HIGH 90)
    const A = ctx.anim, lv = A && A.LEVEL ? (A.LEVEL[ctx.gfx && ctx.gfx.tier] || A.LEVEL.medium) : null, near = lv ? lv.far : DOORS.near;
    const cam = ctx.camera, w = cam ? wpos(s.door) : null, far = cam && Math.hypot(w.x - cam.position.x, w.z - cam.position.z) > near;
    for (const r of s.door.leaves) { r.mesh.setMatrixAt(r.i, doorMatrix(r, far ? (s.end != null ? s.end : Math.round(s.t)) : s.t, _m)); r.mesh.instanceMatrix.needsUpdate = true; }
}
hook("hud", dt => {
    if (!D.live.size) return;
    if (!doorsHere()) { D.live.clear(); return; }
    for (const [i, s] of D.live) {
        if (s.rattle) {                 // (a shut door shaking in its frame: a few degrees, back and forth)
            const left = s.rattle - ctx.time;
            pose({ door: s.door, t: left > 0 ? 0.035 * Math.abs(Math.sin(ctx.time * 38)) : 0 });
            if (left <= 0) { D.live.delete(i); }
            continue;
        }
        if (s.target === 1 && ctx.time > s.until) s.target = 0;
        const sp = s.target ? 1 / DOORS.open : 1 / DOORS.close, t0 = s.t;
        s.t = s.target ? Math.min(1, s.t + dt * sp) : Math.max(0, s.t - dt * sp);
        // (eased: a door swings out fast and settles)
        // (how far it opens eases too: a door held a crack swings wide when she's asked in)
        const a0 = s.a == null ? (s.amt || 1) : s.a; s.a = a0 + ((s.amt || 1) - a0) * Math.min(1, dt * 5);
        if (s.t !== t0 || Math.abs(s.a - a0) > 1e-4) { const keep = s.t; pose({ door: s.door, t: s.a * (s.target ? 1 - (1 - keep) * (1 - keep) : keep * keep), end: s.target ? s.a : 0 }); }
        if (!s.target && s.t <= 0) { D.live.delete(i); lg("shut", { i }); }
    }
});

// ── who opens doors ──
// she walks into a building through its doorway (foot's no-cut walk-in) / ✋ into one: the door IN FRONT of her — a
// civic portico's door stands ~9 m behind its ✋ (steps, columns), a shop's ~3 m to one side: the door that lines up
// with where she faces (small sideways offset, any depth to 12 m) wins over a nearer neighbour's
function doorFor(x, z, nx, nz) {
    const L = doorsHere();
    if (!L) return -1;
    if (nx == null) return nearestDoor(x, z, 6);
    const p = toLocal(x, z, {}), q = toLocal(x - nx, z - nz, {}), ix = q.x - p.x, iz = q.z - p.z;      // (inward, town metres)
    let best = -1, bs = 1e9;
    for (let i = 0; i < L.length; i++) {
        const dx = L[i].x - p.x, dz = L[i].z - p.z, dep = dx * ix + dz * iz, lat = Math.abs(dx * iz - dz * ix);
        if (dep < -1.5 || dep > DOORS.deep || lat > DOORS.side + L[i].w / 2) continue;
        const sc = lat * 2 + Math.abs(dep);
        if (sc < bs) { bs = sc; best = i; }
    }
    return best >= 0 ? best : nearestDoor(x, z, 6);
}
function goingIn() {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, p = ctx.foot && ctx.foot.pos;
    if (!p) return;
    const W = F && F.walkInAt, i = W ? doorFor(W.x, W.z, W.nx, W.nz) : doorFor(p.x, p.z);
    if (i < 0) return;
    D.lastIn = { i, town: ctx.town && ctx.town.id };
    openDoor(i, true, "in", p);
}
on("doors:walkIn", () => { D.inT = ctx.time; goingIn(); });
on("interior:enter", () => { if (ctx.time - (D.inT || -9) < 1) return; goingIn(); });
// she comes back out: the same door opens and shuts behind her (checked on the next frame, once foot has put her on the step)
on("interior:exit", () => { D.outAt = ctx.time; });
hook("hud", () => {
    if (D.outAt == null) return;
    if (ctx.time - D.outAt > 3) { D.outAt = null; return; }
    if (!(ctx.foot && ctx.foot.active && ctx.state === "footRun")) return;
    D.outAt = null;
    if (ctx.time - (D.noOutT || -9) < 3) return;          // (out the window: the front door stays shut)
    const p = ctx.foot.pos, last = D.lastIn; D.lastIn = null;
    let i = last && ctx.town && last.town === ctx.town.id ? last.i : -1;
    if (i >= 0 && p) { const w = wpos(doorsHere()[i] || {}); if (!isFinite(w.x) || Math.hypot(w.x - p.x, w.z - p.z) > DOORS.deep + 2) i = -1; }
    if (i < 0 && p) i = nearestDoor(p.x, p.z, 6);
    if (i >= 0) openDoor(i, true, "out", p);
});
// another player opened one
on("mp:event", e => {
    if (!e || e.k !== "door" || !e.d || !ctx.town || !ctx.town.active || e.d.t !== ctx.town.id) return;
    const L = doorsHere(), x = e.d.x / 10, z = e.d.z / 10;
    if (!L || !isFinite(x) || !isFinite(z)) return;
    let best = -1, bd = 0.6;
    for (let i = 0; i < L.length; i++) { const d = Math.hypot(L[i].x - x, L[i].z - z); if (d < bd) { bd = d; best = i; } }
    if (best >= 0) openDoor(best, false, "peer", !!e.d.f, { amt: e.d.a > 0 && e.d.a <= 100 ? e.d.a / 100 : 1, hold: e.d.h > 0 && e.d.h < 200 ? e.d.h / 10 : DOORS.hold });
});
// 🏠 houses (features/homes): a knock someone answers → the resident opens the door a crack and holds it while they talk;
// going in by the front door → it opens; by the WINDOW (in or out) → the front door stays shut
const homeDoor = key => {
    const m = /^[^:]+:(-?\d+):(-?\d+)$/.exec(key || ""), L = doorsHere();
    if (!m || !L) return -1;
    const x = +m[1], z = +m[2];
    let best = -1, bd = DOORS.home;
    for (let i = 0; i < L.length; i++) { const d = Math.hypot(L[i].x - x, L[i].z - z); if (d < bd) { bd = d; best = i; } }
    return best;
};
const shut = i => { const s = D.live.get(i); if (!s) return; D.live.delete(i); pose({ door: s.door, t: 0 }); lg("shut", { i, why: "window" }); };
on("homes:knock", e => { if (!e || !e.who) return; const i = homeDoor(e.key); if (i >= 0) openDoor(i, true, "answer", ctx.foot && ctx.foot.pos, { amt: DOORS.crack, hold: DOORS.talk }); });
on("homes:enter", e => {
    if (!e || e.via !== "window") return;
    // (interior:enter already swung the nearest door — undo it: she climbed in the window)
    for (const [i, s] of D.live) if (s.target && ctx.time - (s.t0 || 0) < 2) shut(i);
    D.lastIn = null;
});
on("homes:exit", e => { if (!e || e.exit !== "window") return; D.outAt = null; D.noOutT = ctx.time; for (const [i, s] of D.live) if (ctx.time - (s.t0 || 0) < 2) shut(i); });
on("town:leave", () => D.live.clear());

ctx.doors = { open: openDoor, rattle: rattleDoor, nearest: nearestDoor, list: () => (doorsHere() || []).map((d, i) => Object.assign({ i, w: d.w, kind: d.kind, mat: d.mat, lx: d.x, lz: d.z }, wpos(d))), debug: { D, DOORS } };
