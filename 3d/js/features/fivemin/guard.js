// features/fivemin/guard.js — NOBODY BEFORE THE LENS. The last word on where a picture of the story is taken from, whichever scene it is (rooms, streets, the lot): it runs right before the draw.
//   • in a scene that has asked for it with faces(cam, …), somebody nearer to the lens than CLEAR.near (measured to her body, her hair, her hands) fades in dots, wholly, as if one had stepped round her;
//     anywhere else only somebody the lens is inside of (CLEAR.inside): chapter 3 brings people as near as 0.6 m on purpose;
//   • whom the picture is about (faces(cam, lulu, mirel)) never fades: there the lens steps back until she's CLEAR.near away;
//   • and where one of them stands before another one's face, the lens moves over, to the side that's nearer, as far as it takes (≤ CLEAR.aside).
// Walls are the scene's own business (it knows where they are: night.js › lens, view); scripts/tests3d/five/lens.js looks whether one ever stands between.
// A scene writes its camera anew each time it moves; what was changed here is taken back first, so nothing adds up, also behind the pause menu.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { everybody } from "./acting.js";
/** Metres: nearer than this nobody is; over how much more she comes back; how wide a body, a head and a hand are; the most the lens moves over. */
export const CLEAR = { near: 0.6, soft: 0.35, inside: [0.08, 0.12], body: 0.2, head: 0.24, hand: 0.07, aside: 0.8 };
const V = THREE.Vector3, _h = new V(), _p = new V(), _a = new V(), _b = new V(), _c = new V(), _d = new V(), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k), G = new WeakMap(), _q = new THREE.Quaternion(), UP = new V(0, 1, 0);
const of = cam => { let g = G.get(cam); if (!g) G.set(cam, g = { faces: [], was: new V(), set: new V(1e9, 0, 0), q: new THREE.Quaternion(), side: 0, far: 3, on: false }); return g; };
/** This camera is watched, from now on, and its picture is about these. Nobody named: everybody may fade. */
export function faces(cam, ...who) { const g = of(cam); g.faces = who.filter(Boolean); g.strict = true; g.stay = false; }
/** …and it doesn't move over for anybody's face: a picture of something else (an ear). After faces(). */
export function stay(cam, on = true) { of(cam).stay = on; }
/** …and not any more. */
export function unwatch(cam) { const g = of(cam); g.faces = []; g.strict = false; }

/** How far p is from somebody: from the hips up to the crown, and both hands. The head's own middle comes back in _h. */
export function distance(f, p) {
    const B = f.B; _h.set(0, 0.15, 0.02).applyMatrix4(B.head.matrixWorld); _a.setFromMatrixPosition(B.hips.matrixWorld); let d = p.distanceTo(_h) - CLEAR.head; _d.copy(_h).sub(_a); const k = clamp(_c.copy(p).sub(_a).dot(_d) / (_d.lengthSq() || 1)); d = Math.min(d, _c.copy(_a).addScaledVector(_d, k).distanceTo(p) - CLEAR.body);
    _a.y -= 0.45; d = Math.min(d, _a.distanceTo(p) - CLEAR.body); for (const n of ["handL", "handR"]) if (B[n]) d = Math.min(d, _c.setFromMatrixPosition(B[n].matrixWorld).distanceTo(p) - CLEAR.hand); return d;
}
/** Who is in this picture: drawn, in this scene, not switched off. (onlyarm: of her there's nothing but one arm in it, closet.js.) */
export function drawn(scene) { const r = []; for (const f of everybody()) { let o = f.obj, on = true; while (o.parent) { if (!o.visible) on = false; o = o.parent; } if (on && o === scene && o.visible && !f.onlyarm) r.push(f); } return r; }

export function guard(cam, scene, dt) {
    const g = of(cam), P = cam.position; if (g.on && P.distanceToSquared(g.set) < 1e-10) { P.copy(g.was); cam.quaternion.copy(g.q); } g.was.copy(P); g.q.copy(cam.quaternion); g.on = false; const folk = drawn(scene); if (!folk.length) return; for (const f of folk) f.obj.updateWorldMatrix(true, true);
    const F = g.faces.filter(f => folk.includes(f)); let moved = false;
    // one before the other: how far to the side it would take
    let want = 0; if (!g.stay) for (const f of F) { distance(f, P); _p.copy(_h); const dx = _p.x - P.x, dz = _p.z - P.z, l = Math.hypot(dx, dz); if (l < 0.3) continue; for (const o of F) { if (o === f) continue; distance(o, P); const rx = _h.x - P.x, rz = _h.z - P.z, t = (rx * dx + rz * dz) / (l * l); if (t < 0.05 || t > 0.93) continue; const off = (rx * dz - rz * dx) / l, y = P.y + (_p.y - P.y) * t; if (y > _h.y + 0.3) continue; const need = 0.21 + 0.17 * t; if (Math.abs(off) >= need) continue; const s = (off < 0 ? -1 : 1) * (need - Math.abs(off)) / (1 - t); if (Math.abs(s) > Math.abs(want)) { want = s; g.far = l; } } }
    // (off > 0: the other one stands on the lens's left as it looks at the face; the lens goes right)
    want = clamp(want, -CLEAR.aside, CLEAR.aside); g.side += (want - g.side) * (dt > 0 ? 1 - Math.exp(-dt * 3) : 0); if (g.cut !== undefined && P.distanceToSquared(g.last) > 0.6) g.side = want; g.cut = 1; (g.last || (g.last = new V())).copy(P);
    if (Math.abs(g.side) > 0.002) { const yaw = Math.atan(g.side / g.far); _a.setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize();
        // (right after a cut the matrix is still the picture before: where it's neither this picture's right nor that with the turn below, the right comes from the camera itself; otherwise the lens steps to the wrong side for one frame)
        _c.set(1, 0, 0).applyQuaternion(cam.quaternion).setY(0).normalize(); if (_a.dot(_c) < 0.97 && _a.dot(_c.applyAxisAngle(UP, yaw)) < 0.97) _a.copy(_c); P.addScaledVector(_a, g.side); cam.quaternion.premultiply(_q.setFromAxisAngle(UP, yaw)); moved = true; }
    for (const f of F) for (let i = 0; i < 3; i++) { const d = distance(f, P); if (d >= CLEAR.near) break; _b.copy(P).sub(_h); if (Math.hypot(_b.x, _b.z) < 0.05) _b.setFromMatrixColumn(cam.matrixWorld, 2); _b.y *= 0.3; P.addScaledVector(_b.normalize(), CLEAR.near - d + 0.005); moved = true; }
    if (moved) { g.on = true; g.set.copy(P); cam.updateMatrixWorld(); }
    const [near, soft] = g.strict ? [CLEAR.near, CLEAR.soft] : CLEAR.inside; for (const f of folk) f.fade(F.includes(f) ? 0 : 1 - ease(clamp((distance(f, P) - near) / soft)));
}
hook("prerenderView", (dt, cam) => { if (ctx.view) guard(cam, ctx.view.scene, dt); }, -900);
hook("prerender", (dt, cam) => { if (!ctx.view) guard(cam || ctx.camera, ctx.scene, dt); }, -900);
