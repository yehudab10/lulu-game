// features/chopper/show.js — 🚁 everybody near sees it: she sends the seat she's in as on any bench (ctx.foot.pose 11), the seat's number says how high
// it is, and each screen draws the helicopter round her copy: 0 messages, no new field. (Seat numbers 3640–3699: 1.3 m a step.)
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { HOCH } from "./data.js";
import { HELI, buildHeli } from "./model.js";

const FROM = 3640, N = 60, STEP = 1.3, P = new Map(), _w = new THREE.Vector3(), _q = new THREE.Quaternion();
/** She is this high (m) in it; null = she's out. */
let sent = -1;
export function show(y) {
    const id = y == null ? -1 : FROM + Math.max(0, Math.min(N - 1, Math.round(y / STEP))); if (id === sent) return; sent = id; try { ctx.foot.pose(id < 0 ? 0 : 11, { prop: id }); } catch (e) { /* off foot */ }
}
/** Somebody's copy (`who`: the group she is drawn in) sits in seat `id`: where that is, and the helicopter round it. */
function seat(id, who) {
    if (id < FROM || id >= FROM + N || !who || !ctx.scene) return null; let p = P.get(who); const y = (id - FROM) * STEP; who.getWorldPosition(_w);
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
