// features/space/site/watch.js: 👀 her eyes on it. While she stands still on SCHLEP-X's ground with a launch going, the camera sits low behind her shoulder with a longer lens and goes up with the ship
// (and comes down with the booster). One step or one look of her own takes it back, for the rest of that part of the flight.
import * as THREE from "three";
import { ctx } from "../../../core/ctx.js";
import { input } from "../../../input.js";
import { T, up } from "../path.js";
import { PAD, STAND, heightAt, inYard } from "./site-data.js";

const W = { still: 0, last: 0, off: "", on: false, from: new THREE.Vector3(), look: new THREE.Vector3(), fov: 45, rate: 3 }, V = new THREE.Vector3(), o = {}, q = {}, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const WATCH = { from: -13, to: 45, back: 17, near: 48, far: 270, third: 0.36 };
/** Which part of the flight is worth a look: "up", "down" or "". */
export function part(A) { if (!A || A.rest || A.flight.end === "scrub" || A.phase === "scrubbed") return ""; const t = A.t; return t > WATCH.from && t < WATCH.to ? "up" : t > T.down - WATCH.back && t < T.down + (A.flight.end === "tip" ? 9 : 5) ? "down" : ""; }
/** foot's frame: { from, look, fov, rate } or null (hers) */
export function watch(R, F) {
    const dt = Math.min(0.1, Math.max(0, ctx.time - W.last)); W.last = ctx.time; const give = () => { if (W.on) { W.on = false; if (ctx.cam && ctx.cam.blend) ctx.cam.blend(0.7); } return null; };
    const A = R.A, p = part(A), key = p && A.flight.n + p; if (!p || !R.S || !R.ship || R.quiet() || R.holds.size || ctx.dialogOpen || F.phase !== "walk") { W.still = 0; return give(); }
    if (Math.abs(input.lookDX || 0) + Math.abs(input.lookDY || 0) > 0.002 || Math.abs(input.lookX || 0) + Math.abs(input.lookY || 0) > 0.25) W.off = key; const v = F.vel ? Math.hypot(F.vel.x, F.vel.z) : 0; W.still = v > 0.5 ? 0 : W.still + dt; if (W.off === key || W.still < 0.45) return give();
    const f = R.f, me = f.to(F.pos.x, F.pos.z, q); if (!inYard(me.x, me.z)) return give(); const D0 = Math.hypot(me.x - PAD.x, me.z - PAD.z); if (p === "up" && (D0 < WATCH.near || D0 > WATCH.far)) return give();
    let x, y, z; if (p === "up") { up(Math.max(0, A.t), o); x = PAD.x; y = PAD.y + o.y + 17; z = PAD.z - o.out; } else { const g = R.ship.obj.position; x = g.x; y = g.y + 12; z = g.z; }
    const ground = heightAt(me.x, me.z), eye = ground + 1.5, h = Math.hypot(x - me.x, z - me.z), e = Math.min(1.36, Math.atan2(y - eye, h)) - 0.045 * (1 - ease((y - eye) / h / 0.5)), dx = (x - me.x) / h, dz = (z - me.z) / h, tall = ctx.camera && ctx.camera.aspect < 1, seat = me.x > STAND.x0 - 1 && me.x < STAND.x1 + 1 && me.z > STAND.z0 - 1 && me.z < STAND.z0 + 8, side = tall ? 0.5 : 1.3, back = tall ? 4.8 : 4, fx = me.x - dx * back - dz * side, fz0 = me.z - dz * back + dx * side, fz = seat ? Math.min(63.2, fz0) : fz0, low = 2.05 - 0.4 * ease(e / 0.8);
    f.w(fx, Math.max(ground + low, heightAt(fx, fz) + 1.2), fz, W.from); const d3 = Math.hypot(h, y - eye), want = 2 * Math.atan(34 / (2 * WATCH.third * Math.max(40, d3))) * 57.3; W.dx = dx; W.dz = dz; W.sx = fx; W.sz = fz; W.fov = clamp(want, tall ? 40 : 37, 54);
    f.w(fx + dx * Math.cos(e) * 12, 0, fz + dz * Math.cos(e) * 12, V); W.look.set(V.x, W.from.y + Math.sin(e) * 12, V.z); if (!W.on) { W.on = true; if (ctx.cam && ctx.cam.blend) ctx.cam.blend(0.9); } return W;
}
export const watchDebug = W;
