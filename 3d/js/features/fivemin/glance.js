// features/fivemin/glance.js — A GLANCE TO THE SIDE from the wheel: somebody waves back, and upright she'd be outside the picture. The lens goes to where the driver looks from, turns to her, and back again; the wheel stays the player's all the while.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { soft } from "./storm.js";
export const GLANCE = { sec: 1.7, turn: 0.36, at: 0.32, up: 0.22, most: 1.5, near: 0.7, again: 5, eye: [1.85, 1.1] };          // how long, how long the turn; where in the picture she stands then (shares of half of it, to her side and up), the most it turns (rad), how much it draws in, not again so soon; from where: over her seat, m up and out toward who waves (under the trees, over the parked cars' roofs)
let G = null, last = -99; const V = THREE.Vector3, _p = new V(), _q = new V(), _s = new V(), _r = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, "YXZ"), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = u => (u = Math.max(0, Math.min(1, u))) * u * (3 - 2 * u);
/** To whoever o is (an Object3D), h m up. ok() false = let go of it at once. own: values of GLANCE that are others this time. */
export function glance(o, h = 0.9, ok = () => true, own = {}) { const now = ctx.time || 0; if (G || Math.abs(now - last) < GLANCE.again) return; G = { o, h, ok, t: 0, k: 1, v: { ...GLANCE, ...own } }; last = now; }
export const glancing = () => G;
hook("prerender", (dt, cam) => {
    if (!G) return; const g = G, v = g.v, c = cam || ctx.camera; if (!ctx.paused) g.t += dt; if (g.t >= v.sec || !g.ok() || ctx.view) { G = null; return; }
    g.o.getWorldPosition(_p); _p.y += g.h; const k = ease(g.t / v.turn) * ease((v.sec - g.t) / v.turn), P = ctx.car.pos, l = Math.hypot(_p.x - P.x, _p.z - P.z) || 1; _s.set(P.x + (_p.x - P.x) / l * v.eye[1], P.y + v.eye[0], P.z + (_p.z - P.z) / l * v.eye[1]); c.position.lerp(_s, k); _p.sub(c.position); c.getWorldDirection(_q); const was = Math.atan2(_q.x, _q.z), a = wrap(Math.atan2(_p.x, _p.z) - was), draw = soft() ? 1 : v.near, hv = Math.atan(Math.tan(c.fov * draw * Math.PI / 360)), hh = Math.atan(Math.tan(hv) * c.aspect);
    if (Math.abs(a) > v.most) g.t = Math.max(g.t, v.sec - v.turn);          // (she's behind the car by now: back to the road)
    const yaw = Math.sign(a) * Math.min(v.most, Math.max(0, Math.abs(a) - hh * v.at)); if (k <= 0) return;
    _r.setFromEuler(_e.set(Math.atan2(_p.y, Math.hypot(_p.x, _p.z)) - hv * v.up, was + yaw + Math.PI, 0)); c.quaternion.slerp(_r, k); c.fov *= 1 - (1 - draw) * k; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
}, 200);
