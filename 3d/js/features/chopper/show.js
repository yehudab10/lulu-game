// features/chopper/show.js — 🚁 everybody near sees it: she sends the seat she's in as on any bench (ctx.foot.pose 11), the seat's number says how high
// it is, and each screen draws the helicopter round her copy: 0 messages, no new field. (Seat numbers 3640–3669: hers at the stick, 3670–3699: a friend's on
// the folding stool; 2.4 m a step.) `mine`: the one this player is in herself: whoever else sits in it is put on its seats.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { HOCH } from "./data.js";
import { HELI, buildHeli } from "./model.js";

const FROM = 3640, N = 30, STEP = 2.4, P = new Map(), _w = new THREE.Vector3(), _q = new THREE.Quaternion();
/** The trip on this screen (fly.js › R.on), and where the copy of the one she goes along with was last seen. */
export const mine = { trip: () => null, lead: null };
export const STOOL = { x: 0, y: 0.3, z: -0.18 };
/** She is this high (m) in it; null = she's out. */
let sent = -1;
export function show(y, guest = false) {
    const id = y == null ? -1 : FROM + (guest ? N : 0) + Math.max(0, Math.min(N - 1, Math.round(y / STEP))); if (id === sent) return; sent = id; try { ctx.foot.pose(id < 0 ? 0 : 11, { prop: id }); } catch (e) { /* off foot */ }
}
const OWN = { abs: true, q: new THREE.Quaternion() }, OWN2 = { abs: true, q: new THREE.Quaternion() };
function placeIn(h, stool, S) { h.obj.updateMatrixWorld(true); _w.set(stool ? STOOL.x : HELI.seatX, HELI.floor + 0.04 + (stool ? STOOL.y : 0), stool ? STOOL.z : HELI.seatZ - 0.12).applyMatrix4(h.tilt.matrixWorld); h.tilt.getWorldQuaternion(S.q); S.x = _w.x; S.y = _w.y; S.z = _w.z; S.h = h.obj.rotation.y; return S; }
/** Somebody's copy (`who`: the group she is drawn in) sits in seat `id`: where that is, and the helicopter round it. */
function seat(id, who) {
    if (id < FROM || id >= FROM + N * 2 || !who || !ctx.scene) return null; const g = id >= FROM + N, r = mine.trip(); if (g) id -= N;
    // (in the one she is in herself: the friend she takes along on the stool; the friend who takes her at the stick)
    if (r && (g ? !r.guest : r.guest)) { who.getWorldPosition(_w); if (!g) mine.lead = { x: _w.x, z: _w.z, at: ctx.time }; if (Math.hypot(_w.x - r.heli.obj.position.x, _w.z - r.heli.obj.position.z) < 160) return placeIn(r.heli, g, OWN); }
    if (g) { who.getWorldPosition(_w); let near = null; for (const q of P.values()) if (Math.hypot(q.x - _w.x, q.z - _w.z) < 60) near = q; if (near) return placeIn(near.heli, true, OWN2); }
    let p = P.get(who); const y = (id - FROM) * STEP; who.getWorldPosition(_w);
    if (!p) { p = { heli: buildHeli(), y, x: _w.x, z: _w.z, h: 0, at: ctx.time, seat: { x: 0, y: 0, z: 0, h: 0, abs: true, q: new THREE.Quaternion() } }; p.heli.setSpin(1); ctx.scene.add(p.heli.obj); try { p.man = spawnPerson(HOCH.key, { colors: HOCH.colors }); p.man.obj.position.set(-HELI.seatX, HELI.floor + 0.04, HELI.seatZ - 0.12); p.heli.tilt.add(p.man.obj); } catch (e) { p.man = null; } P.set(who, p); }
    const dt = Math.max(0, Math.min(0.2, ctx.time - p.at)), dx = _w.x - p.x, dz = _w.z - p.z, v = dt > 0 ? Math.hypot(dx, dz) / dt : 0; p.at = ctx.time; p.x = _w.x; p.z = _w.z; p.y += (y - p.y) * Math.min(1, dt * 2.2);
    if (v > 1.5) { const d = Math.atan2(Math.sin(Math.atan2(dx, dz) - p.h), Math.cos(Math.atan2(dx, dz) - p.h)); p.h += d * Math.min(1, dt * 3); }
    p.heli.obj.position.set(p.x, p.y, p.z); p.heli.obj.rotation.y = p.h; p.heli.tilt.rotation.x = Math.min(0.17, v * 0.003); p.heli.spin(dt); if (p.man) p.man.update(dt, { sit: true, idle: false }); p.heli.obj.updateMatrixWorld(true); p.heli.tilt.getWorldQuaternion(_q);
    const S = p.seat; _w.set(HELI.seatX, HELI.floor + 0.04, HELI.seatZ - 0.12).applyMatrix4(p.heli.tilt.matrixWorld); S.x = _w.x; S.y = _w.y; S.z = _w.z; S.h = p.h; S.q.copy(_q); return S;
}
/** She got out, or went out of sight: hers goes too. */
hook("tick", () => { for (const [k, p] of P) if (ctx.time - p.at > 0.8 || !k.parent) { p.heli.dispose(); P.delete(k); } });
let hooked = false;
export function hookSeat() { if (hooked || !ctx.useit || !ctx.useit.spot) return; hooked = true; ctx.useit.spot(seat); }
export const debug = { P, seat, get sent() { return sent; } };
