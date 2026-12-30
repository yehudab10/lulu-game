// features/fivemin/whodrive.js — 6.7 WHO HAS BUNIM?, the second of its three pictures (chapter 6): after them. The night road of chapter 1 (nightroad.js), and nobody on it: no line, no storm. Ahead the minibus with everybody in it; beside her Mirel, her hands in her lap.
// It's hers to drive. Whoever doesn't: the car keeps behind the bus by itself. Nobody is lost: the bus waits for whoever is slow, and is never overtaken.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import * as A from "../../audio.js";
import * as X from "./sound.js";
import * as FOLK from "./people.js";
import * as stage from "./stage.js";
import * as thumbs from "./thumbs.js";
import { makeRoad } from "./nightroad.js";
import { minibus } from "./bus.js";
import { towed } from "./ringcars.js";
import { gfx } from "../../core/quality.js";
import { hung } from "./carlamp.js";
import { facts } from "./state.js";
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** from: where it begins (m along the road) · gap: how far ahead the bus is, near, far: when it hurries, when it waits · v: how fast (m/s) · alone: so long with no foot on the gas, then the car follows · look: when one sees Mirel, and how long · long: how long all of it is (s) */
export const AFTER = { from: 15960, gap: 17, near: 12, far: 34, v: 22, alone: 0.5, look: [6.2, 5.4], long: 21 };
let N = null; export const now = () => N;
const _p = {}, _a = new THREE.Vector3(), _b = new THREE.Vector3(), road = () => ctx.world.highway;
export const need = () => { X.load("who"); return FOLK.ready("bubbe", "zaidy", "bathrobe", "benchBubby", "leibish"); };
function make(W) {
    const R = W.road = makeRoad({ ...stage.AT, after: true }), own = g => { g.traverse(o => { if (o.isMesh) R.set.own(o.geometry, ...[].concat(o.material)); }); return g; }, b = minibus(own), c = ctx.car; R.set.scene.add(b.g); b.step.visible = false; b.shut(1); { const once = new Set(); b.g.traverse(o => { if (o.isMesh && !once.has(o.material)) { once.add(o.material); o.material.color.multiplyScalar(0.42); } }); }      /* (it's right in her headlights) */ b.lamp.intensity = 7; b.lamp.position.set(0.1, 2.1, 0.6);
    // (its two lights behind: one sees them from far off, and in the wet road once more)
    const red = new THREE.PointLight("#ff3a22", 9, 9, 1.6); red.position.set(0, 0.8, 3.6); b.g.add(red);
    // who one sees through the back window: the last bench, and somebody who looks back
    const folk = [["bubbe", 0.60, 1.85], ["zaidy", -0.50, 1.85], ["bathrobe", -0.55, 0.70], ["leibish", 0.60, 0.70]].slice(0, gfx.tier === "low" ? 2 : 4).map(([k, x, z]) => { const f = FOLK[k](); if (k === "leibish") f.wear({ leash: false }); b.g.add(f.obj); f.obj.position.set(x, 0.40, z); f.obj.rotation.y = PI; f.pose("sit", 0); R.set.own(f.own); return f; });
    const tied = towed(gfx.tier === "low"); R.set.scene.add(tied.cart); own(tied.cart);
    const lamp = hung(c.obj, facts().went);      // (Mirel's: it stays on the car)
    const v = AFTER.v * 0.6; c.vx = Math.sin(c.h) * v; c.vz = Math.cos(c.h) * v; c.vF = v; R.cut();
    N = { W, R, b, tied, folk, lamp, t: 0, s: c.s + AFTER.gap, v, idle: 9, film: 0, over: false, log: [] }; thumbs.pedals(true);
    return { tick, controls, dispose() { N.lamp.free(); N.tied.free(); N = null; X.free("who"); thumbs.pedals(false); } };
}
function controls(ctl) {
    if (!N) return; const c = ctx.car, gap = N.s - c.s, gas = ctl.throttle > 0.06, brake = ctl.brake > 0.06; N.idle = gas || brake ? 0 : N.idle + 1 / 60;
    if (N.idle > AFTER.alone) { const want = N.v + (gap - AFTER.gap) * 0.5; if (c.vF < want) ctl.throttle = cl((want - c.vF) * 0.35, 0, 0.9); else if (c.vF > want + 1.5) ctl.brake = cl((c.vF - want) * 0.08, 0, 0.5); }
    // (nobody gets past them, and nobody runs into them)
    const most = N.v + Math.max(0, (gap - AFTER.near) * 0.9); if (c.vF > most) { ctl.throttle = 0; ctl.brake = Math.max(ctl.brake, cl((c.vF - most) * 0.14, 0, 0.8)); }
}
function tick(dt) {
    const c = ctx.car, R = N.R, gap = N.s - c.s; N.t += dt; const want = AFTER.v * ease(0.5 + N.t / 5) * cl(1.15 - (gap - AFTER.gap) / (AFTER.far - AFTER.gap) * 0.75, 0.25, 1.3); N.v = lerp(N.v, want, tau(dt, 1.1)); N.s += N.v * dt; if (gap < 9) N.s = c.s + 9;
    road().point(N.s, 1.9, _p); const g = N.b.g; g.position.set(_p.x, 0.02 + Math.sin(N.t * 7.3) * 0.006, _p.z); g.rotation.y = _p.h + PI; g.rotation.z = Math.sin(N.t * 1.7) * 0.008; g.rotation.x = -(want - N.v) * 0.003;
    N.tied.go({ x: c.pos.x, z: c.pos.z, h: c.h, v: c.speed }, dt, 0); N.tied.cart.visible = !N.film;
    N.lamp.tick(dt); for (const f of N.folk) f.update(dt, { sit: true });
    const M = N.W.mirel; if (M && !N.lap && N.t > 0.3) { N.lap = true; M.look(null); M.feel("calm"); M.pose("benchClasp", 0.8); }      // (her hands in her lap, one in the other)
    N.film = N.t > AFTER.look[0] && N.t < AFTER.look[0] + AFTER.look[1]; if (N.film !== N.was) { N.was = N.film; N.log.push(N.film ? "mirel" : "road"); if (!N.film) R.cut(); thumbs.pedals(!N.film); }
    if (N.film) inside(R.set.camera); if (N.t > AFTER.long) N.over = true;
}
/** Through the windshield, from in front of the hood: Mirel, and Lulu, who looks at the road. */
function inside(cam) {
    const c = ctx.car, up = cam.aspect < 1, t = N.t - AFTER.look[0], fx = Math.sin(c.h), fz = Math.cos(c.h), at = (x, y, z, o) => o.set(c.pos.x - fz * x + fx * z, y, c.pos.z + fx * x + fz * z);      // (x: to the right of someone who drives)
    if (up) { at(0.52 - t * 0.012, 2.46, 2.0, _a); at(0.24, 1.17, -0.10, _b); } else { at(0.72 - t * 0.02, 2.30, 1.95, _a); at(0.12, 1.04, -0.10, _b); } cam.up.set(0, 1, 0); cam.position.copy(_a); cam.lookAt(_b); cam.fov = up ? 42 : 34; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
export const COND = { whothere: () => !N || N.over }, ACT = { /** Out of the picture, on the way */ whofar: () => stage.fade(1, 0.6) }, PLACES = { whodrive: { need, make } }, SETS = {};
export const BEATS = [{ id: "whodrive", cut: true, from: { place: "whodrive", mirel: "car", car: { s: AFTER.from, d: 1.9, dir: 1 } }, steps: [["until", "whothere"], ["do", "whofar"]] }];
