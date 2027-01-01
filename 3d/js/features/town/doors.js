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
import { doorMatrix, doorBoxes } from "./kit.js";
import { tone } from "../interiors/fx.js";
import { toWorld, toLocal } from "./plan.js";
import { facadeDoorLeaf, garageInsideMaterial } from "./facade.js";
import { needs } from "../../core/ahead.js";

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
    if (fresh) { s.t0 = ctx.time; sound(L[i]); lg(why === "reach" ? "reach" : "open", { i, why, amt: s.amt }); tint(L[i]); }      // (`doors:open` = somebody goes through, as ever)
    // (keyed town-locally, like homes' door ids: the door's own metres ×10 in its town — a town stands somewhere else on
    //  every lap, and friends a lap apart (or on a build with other doors) still find the same door)
    // (opened as she reached for it, REACHING below: the others hear of it once, when she really goes in)
    if (!fresh && share && !s.told) lg("open", { i, why, amt: s.amt });
    if (share && (fresh || !s.told)) { s.told = true; try { if (ctx.mp && ctx.mp.event) ctx.mp.event("door", { t: ctx.town.id, x: Math.round(L[i].x * 10), z: Math.round(L[i].z * 10), f: s.flip ? 1 : 0, a: Math.round(s.amt * 100), h: Math.round((o && o.hold || DOORS.hold) * 10) }); } catch (e) { /* offline */ } }
    return true;
}
// ── ✋ REACHING FOR THE DOOR (ci/glowup4) ── she used to be inside before her arm or the door had moved. Now, walking up to a door
// she can walk through (foot's walkIn says so every frame she's heading at it: `left` = metres to the spot where she's in),
// her nearer hand goes out to the handle, the door swings as she gets there and her hand stays on its edge. When and how
// she gets in is exactly as before: nothing waits for this, and turning away lets go (the door shuts by itself).
export const REACHING = { from: 1.7, open: 1.35, near: 0.8, far: 1.7 };
const RC = { sp: null, i: -1, on: 0, who: null, h: { x: 0, y: 0, z: 0, w: 0, lean: 0, left: false } };
const _h = new THREE.Vector3(), _hl = new THREE.Vector3();
/** The handle of the door she's going for, where it is right now (it swings) → out | null (a sliding door, a garage: no handle). */
function handleAt(i, out) {
    const F = i < 0 && HM.house && HM.f;
    if (F) { const s = F.leaf.geometry.parameters; F.leaf.updateWorldMatrix(true, false); out.set(s.width * 0.4, 0, F.out * 0.09).applyMatrix4(F.leaf.matrixWorld); return out; }
    const d = (doorsHere() || [])[i];
    if (!d || !d.leaves.length) return null;
    // (two leaves: the one on her side)
    let r = d.leaves[0];
    if (d.leaves[1]) { const p = ctx.foot.pos, l = toLocal(p.x, p.z, {}); _hl.set(l.x, r.c.y, l.z).applyMatrix4(_inv.copy(r.W).invert()); if (Math.abs(d.leaves[1].c.x - _hl.x) < Math.abs(r.c.x - _hl.x)) r = d.leaves[1]; }
    if (r.kind !== "swing") return null;
    const s = D.live.get(i), t = s ? (s.a == null ? 1 : s.a) * (s.target ? 1 - (1 - s.t) * (1 - s.t) : s.t * s.t) : 0;
    const edge = r.hx < r.c.x !== !!r.flip ? 1 : -1;
    out.set(edge * 0.4, 0, 0).applyMatrix4(doorMatrix(r, t, _m)).applyMatrix4(r.mesh.matrixWorld);
    return out;
}
/** foot › walkIn: she's heading at `sp`'s door, `left` metres from going in; ready = its room is built. */
export function reachFor(sp, at, left, ready) {
    const P = ctx.foot && ctx.foot.pos, F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, L = F && F.lulu;
    if (!P || !L || left > REACHING.from) return;
    if (RC.sp !== sp || RC.who !== L) {
        RC.sp = sp; RC.who = L;
        const im = imaHere() && HM.f ? imaWorld(HM.f.mesh, HM.f.c) : null;
        RC.i = im && Math.hypot(im.x - P.x, im.z - P.z) < 5 ? -1 : doorFor(P.x, P.z, at.nx, at.nz);
        RC.ok = RC.i >= 0 || !!im; RC.side = null;
    }
    RC.on = ctx.time;
    if (!RC.ok || !ready || left > REACHING.open) return;
    if (RC.i < 0) imaFront(false); else { const s = D.live.get(RC.i); if (!s || !s.target) openDoor(RC.i, false, "reach", P); else s.until = Math.max(s.until, ctx.time + 0.8); }
}
hook("hud", dt => {
    const L = RC.who, H = RC.h;
    if (!L) return;
    let want = 0;
    if (RC.ok && ctx.time - RC.on < 0.12 && ctx.state === "footRun" && handleAt(RC.i, _h)) {
        L.shoulder(_hl);
        const d = Math.hypot(_h.x - _hl.x, _h.z - _hl.z);
        if (RC.side == null) { const y = L.obj.rotation.y; RC.side = (_h.x - L.obj.position.x) * Math.cos(y) - (_h.z - L.obj.position.z) * Math.sin(y) > 0; }
        want = Math.max(0, Math.min(1, (REACHING.far - d) / (REACHING.far - REACHING.near)));
        H.left = RC.side; H.x = _h.x; H.y = L.obj.position.y + 1.02; H.z = _h.z; H.lean = 0.1;
    }
    H.w += Math.max(-dt * 6, Math.min(dt * 5, want - H.w));
    if (H.w > 0.01) { if (L.hand === null || L.hand.soft) L.hand = H; } else { if (L.hand === H) L.hand = null; H.w = 0; if (ctx.time - RC.on > 0.5) { RC.who = null; RC.sp = null; } }
});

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
    if (ctx.time - (D.noOutT || -9) < 3) return;
    if (imaFront()) return;                                   // (back out of Ima's front door)          // (out the window: the front door stays shut)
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

ctx.doors = { reach: reachFor, reaching: RC, open: openDoor, rattle: rattleDoor, nearest: nearestDoor, list: () => (doorsHere() || []).map((d, i) => Object.assign({ i, w: d.w, kind: d.kind, mat: d.mat, lx: d.x, lz: d.z }, wpos(d))), debug: { D, DOORS } };

// ── 🏠 Ima's house (features/world/home.js — a cloned model, not the town kit) ──────────────────────────────────────
// the GARAGE rolls up when she walks (or drives) onto the driveway and back down when she's gone; the pink FRONT DOOR
// swings out when she goes inside / comes out. The front door shares its piece with the mailbox flag, so it's cut out of
// a private copy of that geometry (kit.js › doorBoxes) and hung on a hinge as its own leaf — once, when the house is seen.
export const IMA = { near: 7.5, far: 11, roll: 0.9, frontHold: 2.4 };
const HM = { house: null, g: null, f: null };
needs("play", () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.01), garageInsideMaterial(DOORS.dark)));          // (its shader is built while the title stands there: the door goes up right in front of her)
function imaParts(house) {
    HM.house = house; HM.g = null; HM.f = null;
    let gar = null, hd = null;
    house.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const n = o.material && o.material.name; if (n === "GarageDoor" && !gar) gar = o; else if (n === "HomeDoor" && !hd) hd = o; });
    if (gar) {
        gar.geometry.computeBoundingBox();
        const bb = gar.geometry.boundingBox, c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
        HM.g = { m: gar, top: bb.max.y, y0: gar.position.y, t: 0, target: 0, c };
        // (the panel lines are TRIM laid in front of the door — cut them out of the house's trim and roll them with it)
        house.traverse(o => {
            if (!o.isMesh || Array.isArray(o.material) || !o.material || o.material.name !== "Trim" || o.parent !== gar.parent || HM.g.trim) return;
            const ng = cutPieces(o, b => b.min.x >= bb.min.x - 0.05 && b.max.x <= bb.max.x + 0.05 && b.min.y >= bb.min.y - 0.05 && b.max.y <= bb.max.y + 0.05 && b.min.z >= bb.min.z - 0.05 && b.min.z <= bb.max.z + 0.3);
            if (ng) { const tm = new THREE.Mesh(ng, o.material); tm.position.sub(gar.position); gar.add(tm); HM.g.trim = tm; }
        });
        // (the dark garage inside, just behind the door's front face — hidden while it's shut; the wall behind is solid)
        const inside = new THREE.Mesh(new THREE.BoxGeometry(s.x * 0.98, s.y * 0.99, 0.01), garageInsideMaterial(DOORS.dark));     // (🏠 ci/facades: a painted inside, not a black hole)
        // (just inside the door's front face: in front of the solid trim frame that stands behind it)
        const zf = bb.max.z > -bb.min.z ? bb.max.z - 0.015 : bb.min.z + 0.015;
        inside.position.set(c.x, c.y, zf); inside.position.add(gar.position); inside.name = "GarageInside";
        if (gar.parent) gar.parent.add(inside);
        HM.g.inside = inside;
    }
    if (hd) {
        const boxes = doorBoxes(hd.geometry), bb = boxes.slice().sort((a, b) => (b.max.y - b.min.y) - (a.max.y - a.min.y))[0];
        if (bb && bb.max.y - bb.min.y > 1.5) {
            // (its own copy of the geometry with the door's vertices folded away — the other houses' clones keep theirs)
            const g = hd.geometry.clone(), P = g.attributes.position, v = new THREE.Vector3();
            let k0 = -1;
            for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (bb.containsPoint(v)) { if (k0 < 0) k0 = i; P.setXYZ(i, P.getX(k0), P.getY(k0), P.getZ(k0)); } }
            P.needsUpdate = true; hd.geometry = g;
            const s = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
            const pivot = new THREE.Group(); pivot.position.set(bb.min.x, c.y, c.z);
            const leaf = new THREE.Mesh(new THREE.BoxGeometry(s.x, s.y, s.z), hd.material); leaf.position.set(s.x / 2, 0, 0);
            facadeDoorLeaf(leaf);           // (🏠 ci/facades: its raised panels)
            pivot.add(leaf); hd.add(pivot);
            HM.f = { pivot, leaf, t: 0, target: 0, until: 0, c, out: c.z >= 0 ? 1 : -1, mesh: hd };
        }
    }
}
/** Cut the welded pieces of `mesh` that `keep(box)` picks out of it: the mesh gets a private copy with them folded away,
 *  → a new geometry of just those pieces (same frame, same attributes) | null. */
function cutPieces(mesh, keep) {
    const g = mesh.geometry, P = g.attributes.position, n = P.count, par = new Int32Array(n), key = new Map(), ix = g.index;
    const find = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
    for (let i = 0; i < n; i++) { par[i] = i; const k = Math.round(P.getX(i) * 1000) + "," + Math.round(P.getY(i) * 1000) + "," + Math.round(P.getZ(i) * 1000); const j = key.get(k); if (j == null) key.set(k, i); else join(i, j); }
    const tri = ix ? ix.count : n, vi = t => ix ? ix.getX(t) : t;
    for (let t = 0; t < tri; t += 3) { join(vi(t), vi(t + 1)); join(vi(t + 1), vi(t + 2)); }
    const boxes = new Map(), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const r = find(i); let b = boxes.get(r); if (!b) boxes.set(r, b = new THREE.Box3()); b.expandByPoint(v.fromBufferAttribute(P, i)); }
    const take = new Set(); for (const [r, b] of boxes) if (keep(b)) take.add(r);
    if (!take.size) return null;
    // the pieces' triangles → a new non-indexed geometry with every attribute the mesh has
    const names = Object.keys(g.attributes), out = {}, list = [];
    for (let t = 0; t < tri; t += 3) if (take.has(find(vi(t)))) list.push(vi(t), vi(t + 1), vi(t + 2));
    for (const nm of names) { const A = g.attributes[nm], arr = new Float32Array(list.length * A.itemSize); list.forEach((k, j) => { for (let c = 0; c < A.itemSize; c++) arr[j * A.itemSize + c] = A.array[k * A.itemSize + c]; }); out[nm] = new THREE.BufferAttribute(arr, A.itemSize, A.normalized); }
    const ng = new THREE.BufferGeometry(); for (const nm of names) ng.setAttribute(nm, out[nm]);
    // …and the mesh keeps everything else
    const cg = g.clone(), CP = cg.attributes.position; let k0 = -1;
    for (let i = 0; i < n; i++) if (take.has(find(i))) { if (k0 < 0) k0 = i; CP.setXYZ(i, CP.getX(k0), CP.getY(k0), CP.getZ(k0)); }
    CP.needsUpdate = true; mesh.geometry = cg;
    return ng;
}
const _hw = new THREE.Vector3();
function imaWorld(o, local) { return _hw.copy(local).applyMatrix4(o.matrixWorld); }
function imaHere() {
    const H = imaHome.home;
    if (!H || !H.ready || !H.house || !H.group || !H.group.visible) return false;
    if (HM.house !== H.house) imaParts(H.house);
    return true;
}
const imaHome = { home: null };
import("../world/home.js").then(M => { imaHome.home = M.home; }).catch(() => { /* no world */ });
hook("hud", dt => {
    if (!imaHere()) return;
    const me = (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
    const G = HM.g;
    if (G && me) {
        const w = imaWorld(G.m, G.c), d = Math.hypot(w.x - me.x, w.z - me.z);
        if (d < IMA.near && !G.target) { G.target = 1; try { tone(110, 0.9, "sawtooth", 0.018, 150); } catch (e) { } lg("garage", { up: 1 }); }
        else if (d > IMA.far && G.target) { G.target = 0; lg("garage", { up: 0 }); }
        const t0 = G.t; G.t = G.target ? Math.min(1, G.t + dt / IMA.roll) : Math.max(0, G.t - dt / IMA.roll);
        if (G.t !== t0) { const k = 1 - 0.9 * G.t; G.m.scale.y = k; G.m.position.y = G.y0 + G.top * (1 - k); }
    }
    const Fd = HM.f;
    if (Fd) {
        if (Fd.target && ctx.time > Fd.until) Fd.target = 0;
        const t0 = Fd.t; Fd.t = Fd.target ? Math.min(1, Fd.t + dt / DOORS.open) : Math.max(0, Fd.t - dt / DOORS.close);
        if (Fd.t !== t0) { const e = Fd.target ? 1 - (1 - Fd.t) * (1 - Fd.t) : Fd.t * Fd.t; Fd.pivot.rotation.y = -Fd.out * 1.35 * e; }
    }
});
/** Ima's front door: open it (it shuts behind her). → true when it's there. */
export function imaFront(say = true) {
    if (!imaHere() || !HM.f) return false;
    const me = ctx.foot && ctx.foot.pos, w = imaWorld(HM.f.mesh, HM.f.c);
    if (me && Math.hypot(w.x - me.x, w.z - me.z) > 9) return false;
    if (!HM.f.target) { try { tone(240, 0.28, "sawtooth", 0.022, 170); tone(200, 0.22, "sawtooth", 0.018, 290, 0.22); } catch (e) { /* no audio */ } }
    HM.f.target = 1; HM.f.until = ctx.time + IMA.frontHold;
    if (say) lg("open", { i: -1, why: "ima" });
    return true;
}
on("interior:enter", () => imaFront());
ctx.doors.ima = { front: imaFront, debug: HM };

// ── 🚶 a passer-by and a shop door (the town agent's rules: shops only, never a house; rare; the same on every screen) ──
// Nobody in town really goes in yet; so now and then a walker of the sidewalk crowd (features/homes › crowd, read only)
// passing right in front of an OPEN shop's door "pops in" — the door opens ~1.2 s and shuts. At most one every 20 s near
// her. Online the walkers stand where the world clock puts them, and the dice are (walker id × a 20 s clock slot), so
// every screen opens the same door with nothing sent.
export const PASSBY = { every: 0.5, near: 40, front: 6.2, side: 0.75,      // (the walkers keep to the middle of the sidewalk: ~5.3 m out from a shop door)
    odds: 0.18, gap: 20, hold: 1.2 };
const PB = { t: 0, last: -99, crowd: null, log: [], fake: [] };      // (fake: walkers a test stands somewhere)
import("../homes/crowd.js").then(M => { PB.crowd = M.C; }).catch(() => { /* no homes */ });
const hash01 = (a, b) => { let h = 2166136261 ^ a; h = Math.imul(h ^ (b + 0x9e3779b9), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
hook("hud", dt => {
    if ((PB.t += dt) < PASSBY.every) return;
    PB.t = 0;
    const C = PB.crowd, L = doorsHere(), me = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car && ctx.car.pos;
    if (!((C && C.on) || PB.fake.length) || !L || !me || ctx.time - PB.last < PASSBY.gap) return;
    const S = ctx.storefronts; if (!S || !S.fronts) return;
    const shops = S.fronts().filter(f => f.door && f.state === "open" && Math.hypot(f.door.x - me.x, f.door.z - me.z) < PASSBY.near);
    if (!shops.length) return;
    for (const f of shops) {
        const i = nearestDoor(f.door.x, f.door.z, 7);
        if (i < 0 || D.live.has(i)) continue;
        const w = wpos(L[i]), tx = w.nz, tz = -w.nx;           // (n: the street side; t: along the front)
        for (const p of PB.fake.length ? PB.fake : C.peds) {
            if (p.kind !== "walker" || p.flee) continue;
            const dx = p.x - w.x, dz = p.z - w.z, out = dx * w.nx + dz * w.nz, along = dx * tx + dz * tz;
            if (out < 0 || out > PASSBY.front || Math.abs(along) > PASSBY.side) continue;
            const slot = ctx.mp && ctx.mp.beat ? ctx.mp.beat("door" + p.id, PASSBY.gap) : null;
            const r = slot == null ? Math.random() : hash01(p.id | 0, slot);
            if (r > PASSBY.odds) continue;
            PB.last = ctx.time;
            openDoor(i, false, "passer", { x: p.x, z: p.z }, { hold: PASSBY.hold });
            PB.log.push({ i, who: p.id, t: +ctx.time.toFixed(2) }); if (PB.log.length > 20) PB.log.shift();
            return;
        }
    }
});
ctx.doors.passby = { debug: PB, tune: PASSBY };
