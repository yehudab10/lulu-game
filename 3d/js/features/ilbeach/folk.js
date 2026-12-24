// features/ilbeach/folk.js — 🚶 the people who come and go on her sand: a small pool of full figures (three at once on a weak phone, five on a strong one) who walk a path of
// points. Everybody who sits is drawn in sand.js. Coordinates are the town's local metres.
import { ctx, on } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { W, yaw } from "./state.js";

export const FK = { list: [] };
export const cap = () => (ctx.gfx && ctx.gfx.tier === "low" ? 4 : 7);
/** A person at (x, z) facing h. o: { key, colors, name }. → { p, x, z, h, path, speed, done, pose, say(t, s) } | null when the sand is full */
export function add(o, x, z, h = 0, force = false) {
    const key = o.key || "npcMan"; if (!models[key] || (!force && FK.list.filter(f => !f.stay).length >= cap())) return null; const c = o.colors || {}, p = spawnPerson(key, { colors: Object.assign({ Top: c.Shirt, Bottom: c.Pants }, c) });
    const f = { p, o, x, z, h, path: [], stay: force, speed: 1.7, done: null, pose: {}, face: null, say(t, s = 2.6, cls = "") { try { ctx.foot.say(p.obj, t, s, cls ? { own: true, cls } : { own: true }); } catch (e) { /* no bubbles */ } } }; ctx.scene.add(p.obj); place(f); FK.list.push(f); return f;
}
const place = f => { const w = W(f.x, f.z); f.p.obj.position.set(w.x, 0.05, w.z); f.p.obj.rotation.y = yaw(f.h); };
export const go = (f, path, speed = 1.7, done = null) => { f.path = path.map(q => q.slice()); f.speed = speed; f.done = done; };
export function drop(f) { if (!f) return; const i = FK.list.indexOf(f); if (i >= 0) FK.list.splice(i, 1); f.p.obj.removeFromParent(); }
export function clear() { while (FK.list.length) drop(FK.list[0]); }
export function folkTick(dt) {
    for (const f of FK.list.slice()) {
        let walk = 0; const q = f.path[0];
        if (q) { const dx = q[0] - f.x, dz = q[1] - f.z, d = Math.hypot(dx, dz), s = f.speed * dt; if (d <= s + 0.02) { f.x = q[0]; f.z = q[1]; f.path.shift(); if (!f.path.length && f.done) { const g = f.done; f.done = null; g(f); if (!FK.list.includes(f)) continue; } } else { f.x += dx / d * s; f.z += dz / d * s; turn(f, Math.atan2(dx, dz), dt); } walk = f.speed; }
        else if (f.face) turn(f, Math.atan2(f.face.x - f.x, f.face.z - f.z), dt);
        place(f); f.p.update(dt, Object.assign({ walk }, f.pose));
    }
}
function turn(f, h, dt) { let a = h - f.h; while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; f.h += a * Math.min(1, dt * 7); }
on("town:leave", clear); on("title", clear);
