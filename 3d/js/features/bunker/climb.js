// features/bunker/climb.js — down the hatch and up again, on the street: she turns the wheel, the lid swings back, she climbs in. The lens looks down into it.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { S, AT, SHOW, world } from "./lot.js";
import { RING, ease, clamp } from "./kit.js";

export const at = n => (n === "show" ? [SHOW.x, SHOW.z] : AT[n]);
const creak = () => { tone(92, 0.7, "sawtooth", 0.035, 168); tone(310, 0.5, "triangle", 0.02, 220, 0.12); }, clank = () => { tone(148, 0.16, "square", 0.05, 62); noise(0.08, 0.1, 900); }, rung = i => tone(420 + (i % 2) * 60, 0.05, "triangle", 0.05, 360);
const V = () => new THREE.Vector3();
/** Two lenses: beside the hatch while she opens it, then over the ring looking in. */
function shot(x, z, u, tall) { const a = [x + 2.9, tall ? 2.6 : 2.1, z + (tall ? 4.2 : 3.4)], b = [x + 1.1, tall ? 4.6 : 4.1, z + (tall ? 3.0 : 2.9)], k = ease(u), m = i => a[i] + (b[i] - a[i]) * k; return { from: world(m(0), m(1), m(2)), look: world(x, 0.75 - 0.45 * k, z - 0.05) }; }
/** Down hatch n ("show": the lid is open already). Resolves when she's gone from the picture. → was it played */
export function down(n) {
    const [x, z] = at(n), lid = S.lids[n], open = n === "show"; if (!S.group || !ctx.foot || !ctx.foot.script) return Promise.resolve(false); S.busy = true;
    return new Promise(res => {
        let t = open ? 1.9 : 0, st = -1, start = null, over = false; const F0 = open ? 1.9 : 0, done = ok => { if (over) return; over = true; S.busy = false; res(ok); }, tall = ctx.camera.aspect < 1, ry = S.group.rotation.y + Math.PI;
        const ok = ctx.foot.script({
            update(dt, P, F) {
                if (over || !S.group) { done(false); return false; } const L = F.lulu; if (!start) { start = L.obj.position.clone(); if (ctx.cam.blend) ctx.cam.blend(0.5); } t += dt; const front = world(x, 0, z + RING.r + 0.42), mid = world(x, 0, z + 0.12); let y = 0, walk = 0, p = front; const step = (k, fn) => { if (st < k) { st = k; fn(); } };
                if (t < F0 + 0.7) { const u = ease((t - F0) / 0.7); p = start.lerp(front, u * u); walk = u < 0.9 ? 1.6 : 0; }
                else if (!open && t < 1.95) { step(0, () => { L.act("wheel", 1.2); noise(0.25, 0.06, 2600); }); if (lid) lid.spin((t - 0.7) * 7); if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) tone(700, 0.03, "square", 0.02, 520); }
                const a = open ? F0 + 0.7 : 1.95, b = a + (open ? 0 : 0.75); if (!open && t >= a) { step(1, () => { creak(); rumble(0.2, 0.1, 160); }); if (lid) lid.lid(ease((t - a) / 0.75)); if (t >= b) step(2, clank); }
                if (t >= b && t < b + 0.6) { const u = ease((t - b) / 0.6); p = front.lerp(mid, u); y = RING.h * Math.sin(Math.min(1, u * 1.3) * Math.PI / 2); walk = 1.2; }
                else if (t >= b + 0.6) { const u = clamp((t - b - 0.6) / 1.7, 0, 1); p = mid; y = RING.h - u * 2.35; step(3, () => L.act("ladder", 1.9)); if (Math.floor(u * 6) !== Math.floor(((t - dt) - b - 0.6) / 1.7 * 6)) rung(Math.floor(u * 6)); if (u >= 1) { L.obj.position.set(p.x, y, p.z); done(true); return false; } }
                F.pos.set(p.x, 0, p.z); L.obj.position.set(p.x, y + 0.02, p.z); let d = ry - L.obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); L.obj.rotation.y += d * Math.min(1, dt * 9); L.update(dt, { walk }); return true;
            },
            camera(dt) { if (!S.group) return false; const s = shot(x, z, (t - (open ? 2.4 : 2.2)) / 1.2, tall); ctx.cam.cinematic(s.from, s.look, dt, 4, tall ? 58 : 48); return true; },
            abort() { done(false); if (lid && !open) lid.lid(0); },
        });
        if (!ok) done(false);
    });
}
/** Up again and out: she's on the ladder when the picture comes back. */
export function up(n) {
    const [x, z] = at(n), lid = S.lids[n], open = n === "show"; if (!S.group || !ctx.foot || !ctx.foot.script) return false; S.busy = true; let t = 0, st = 0; const tall = ctx.camera.aspect < 1, ry = S.group.rotation.y; if (lid) lid.lid(1);
    const ok = ctx.foot.script({
        update(dt, P, F) {
            if (!S.group) { S.busy = false; return false; } const L = F.lulu; if (!t && ctx.cam.snap) ctx.cam.snap(); t += dt; const front = world(x, 0, z + RING.r + 0.75), mid = world(x, 0, z + 0.1); let y = 0, p = mid, walk = 0;
            if (t < 1.25) { y = -1.75 + (RING.h + 1.75) * ease(t / 1.25); if (st < 1) { st = 1; L.act("ladder", 1.3); } if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) rung(Math.floor(t * 4)); } else if (t < 1.9) { const u = ease((t - 1.25) / 0.65); p = mid.lerp(front, u); y = RING.h * (1 - u * u); walk = 1.3; }
            else { p = front; if (!open && lid) { const u = clamp((t - 1.9) / 0.6, 0, 1); lid.lid(1 - u * u); if (u >= 1 && st < 3) { st = 3; clank(); noise(0.12, 0.12, 500); rumble(0.3, 0.2, 120); } } if (t > (open ? 2.0 : 2.75)) { F.pos.set(p.x, 0, p.z); L.obj.position.set(p.x, 0, p.z); S.busy = false; if (ctx.cam.free) ctx.cam.free.yaw = ry; return false; } }
            F.pos.set(p.x, 0, p.z); L.obj.position.set(p.x, y + 0.02, p.z); L.obj.rotation.y = ry; L.update(dt, { walk }); return true;
        },
        camera(dt) { if (!S.group) return false; const s = { from: world(x + 2.6, tall ? 2.7 : 2.1, z + (tall ? 5.2 : 4.2)), look: world(x, 0.85, z + 0.4) }; ctx.cam.cinematic(s.from, s.look, dt, 4, tall ? 56 : 48); return true; },
        abort() { S.busy = false; if (lid && !open) lid.lid(0); },
    }); if (!ok) S.busy = false; return ok;
}
