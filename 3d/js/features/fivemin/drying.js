// features/fivemin/drying.js — AND THEN THE SUN COMES OUT (the second half of 2.3): the same side street today, the puddles shrink, and she pulls up at the same house.
// How one calls at a door (long, short, short: whoever is there answers in his own way), and a van at the end of a street.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as puddle from "./puddle.js";
import { hideTagged } from "../town/kit.js";
import { street, streetPoint, streetCoords, toLocal, toWorld, PL } from "../town/plan.js";
import { cloneWithColors, models } from "../../models.js";
import { playHorn } from "../garage/sound.js";
import { hear } from "./ears.js";
import * as thumbs from "./thumbs.js";
import { things } from "../../core/rehearse.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), PI = Math.PI;
/** at: where she comes up if she goes on from here; (metres down the side street); before: so far before the red door is her kerb (m; less than nothing: past it); far, on: from farther away than that it's any kerb, so many metres on (m); calls: so long she calls, and then it's the van, whoever has answered (s). */
export const WAY = { at: 48, before: -1, far: 60, on: 12, calls: 20 };
let D = null, T = null;
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
/** Who's on the road at half past nine: kind, street, metres along it, which way. The first one comes by while she calls. */
const CARS = [["sedan", "E 15th St", 96, 1], ["town_carsvc", "Avenue K", -60, 1], ["town_van", "Avenue K", 74, -1]];
/** How each of them answers: the horn, its pitch, how late, which of the recorded ones, and what she says to it. */
const VOICES = [["beep", 330, 0.6, 3, "newcar"], ["beep", 208, 0.6, 4, "lonely"], ["train", 262, 0.8, 1, "weheard"], ["duck", 262, 0.7, 2, null], ["beep", 262, 0.5, 0, null], ["train", 330, 1.1, 5, null]];

export function begin(T_) {
    T = T_; D = T.dry = { on: 0, log0: talk.log.length, shot: "", st: 0, t: 0, k: 1, vk: 0, idle: 0, self: false, cars: [], lesson: false, answers: 0, heard: 0, wait: null, van: null, look: 0, lookAt: null, goal: { street: puddle.side62().street, along: puddle.side62().zero + puddle.side62().dir * (T.fr.door.along - WAY.before) }, near: 1, pre, q: [], left: 1e9 }; D.off = on("honk", honked); room(); for (const c of CARS.slice(1)) drive(...c);
}
function drive(kind, st, along, dir) { const s = street(st), p = streetPoint(s, along, 0, {}), w = toWorld(p.x, p.z, {}); try { const c = ctx.town.addDriver(kind, { at: { x: w.x, z: w.z, dir }, speed: 5, cruise: 6.5 }); if (c) D.cars.push(c); return c; } catch (e) { console.error("[story] driver", e); } return null; }
/** What the morning needs, while she's still over there (core/rehearse.js): the cars that will be on the road, taken from the shelf, shown to the graphics card, and back on the shelf. */
export function* ahead(q, V, V2) {
    const F = ctx.traffic, out = []; try { for (const [k] of CARS) { const b = F.make(k); b.obj.visible = false; out.push(b); ctx.scene.add(b.obj); yield "frame"; } const l = things(out.map(b => b.obj)); yield* q.shaders(l, V); yield* q.shaders(l, V2); yield* q.draws(l, V, true); yield* q.draws(l, V2); }
    finally { for (const b of out) F.release(b); }
}
/** Nobody has parked in front of Fraidy's. */
function room() { const st = street(D.goal.street); for (const pc of T.town.pcars || []) { const c = streetCoords(st, pc.x, pc.z, {}); if (Math.abs(c.along - D.goal.along) > 15 || Math.abs(c.d) > 7 || pc.gone || pc.live) continue; pc.gone = true; hideTagged(pc.tag, true); for (const q of pc.cols) q.off = true; T.gone.push(pc); } }
// ── the road there ──
const me = () => { const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}); return { x: p.x, z: p.z, fx: n.x - p.x, fz: n.z - p.z }; };
/** Which street she's in and how it lies ahead of her: { st, along, d, dir, left: metres to its end } */
function road(p = me()) { let best = null, bs = 5.5; const c = {}; for (const st of PL.STREETS) { streetCoords(st, p.x, p.z, c); const f = p.fx * st.ux + p.fz * st.uz, w = Math.abs(c.d); if (w < bs && Math.abs(f) > 0.9 && c.along > st.a0 && c.along < st.a1) { bs = w; best = { st, along: c.along, d: c.d, dir: Math.sign(f), left: f > 0 ? st.a1 - c.along : c.along - st.a0 }; } } return best; }
// ── the horn ──
/** Long, short, short, on Lulu's own horn. */
const beeps = (fn, scale = 1) => { let t = 0; for (const [a, b] of [[0, 0.72], [1.02, 0.2], [1.42, 0.2]]) { D.q.push([D.t + a * scale, () => fn(true)], [D.t + (a + b) * scale, () => fn(false)]); t = a + b; } return t * scale; };
function mirelHonks() { const m = T.W.mirel; if (m && T.W.mode === "car") { m.pose("horn", 0.3); D.q.push([D.t + 2.3, () => m.pose("sit", 0.4)]); } D.hers = D.t + 2.6; D.q.push([D.t + 0.35, () => { const real = hear("puddle.horn"); beeps(k => { if (!real) A.sfxHorn(k); D.toot = k; if (k) rumble(0.08, 0.25, 90); }); }]); }
function honked() { if (!D || D.t < (D.hers || 0)) return; D.honks = (D.honks || 0) + 1; D.lastHonk = D.t; if (D.lesson && !D.wait) ask(); }
/** Who hears it: the nearest car in front or beside her; nobody there: somebody round the corner. */
function ask() {
    const c = ctx.car, fx = Math.sin(c.h), fz = Math.cos(c.h); let best = null, bd = 75; const hear_ = (o, x, z, far = 1) => { const dx = x - c.pos.x, dz = z - c.pos.z, l = Math.hypot(dx, dz), on = (dx * fx + dz * fz) / (l || 1), r = (6 + Math.abs(l - 25)) * (l < 15 || on < 0.9 ? 3 : 1) * (D.last === o.id ? 1.6 : 1) * far; if (r < bd && l < 70) { bd = r; best = o; best.l = l; } }; for (const o of ctx.traffic.cars) hear_({ id: o, car: o, x: o.x, z: o.z, h: o.h }, o.x, o.z, 0.8);
    // (a parked one does as well: somebody sits in it, waiting for somebody)
    for (const pc of T.town.pcars || []) { if (pc.gone || pc.live) continue; const w = toWorld(pc.x, pc.z, {}), dx = w.x - c.pos.x, dz = w.z - c.pos.z; if (dx * dx + dz * dz > 3600) continue; const n = toWorld(pc.x + Math.sin(pc.rot), pc.z + Math.cos(pc.rot), {}); hear_({ id: pc, x: w.x, z: w.z, h: Math.atan2(n.x - w.x, n.z - w.z) }, w.x, w.z); }
    const i = D.answers < 3 ? D.answers : 3 + D.answers % 3, v = VOICES[i]; const bx = best ? best.x - c.pos.x : fx * 9, bz = best ? best.z - c.pos.z : fz * 9; D.wait = { t: 0, v, o: best, pan: cl((-bx * fz + bz * fx) / (Math.hypot(bx, bz) + 1), -1, 1), far: best ? best.l : 90, i }; D.last = best && best.id; D.answers++;
}
/** Its lights, front and back, as long as it honks: so one also sees who it is. */
function shine(o, on) {
    const F = D.flash || (D.flash = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.3, "rgba(255,255,255,.85)"); q.addColorStop(0.55, "rgba(255,255,255,.25)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(c), g = new THREE.Group(), M = ["#fff1b8", "#ff8a1f"].map(color => new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, depthTest: false, fog: false })); for (const [k, z, x_] of [[0, 1, 1], [0, 1, -1], [1, -1, 1], [1, -1, -1]]) { const s = new THREE.Sprite(M[k]); s.position.set(x_ * 0.72, 0.82, z * 2.45); s.renderOrder = 9; s.scale.setScalar(k ? 2.1 : 2.8); g.add(s); } g.name = "smFlash"; ctx.scene.add(g); return { g, M, tex, free() { g.removeFromParent(); tex.dispose(); for (const m of M) m.dispose(); } }; })());
    F.g.visible = on; F.g.position.set(o.x, 0, o.z); F.g.rotation.y = o.h;
}
function answer(dt) {
    const w = D.wait; if (!w) return; const was = w.t; w.t += dt; const at = v => was < v && w.t >= v, s = w.v[2]; if (at(s)) w.real = hear("puddle.answer", w.v[3], w.pan, w.far); const l = w.real && w.v[3] === 4 ? 1.1 : 0; [0, 1.0, 1.4].forEach((a, i) => { if (at(s + a + l)) { if (!w.real) playHorn(w.v[0], w.v[1]); w.lit = i ? 0.2 : 0.7; } }); w.lit = Math.max(0, (w.lit || 0) - dt);
    if (w.o) shine(w.o, w.lit > 0); if (w.o && w.o.car) { w.o.x = w.o.car.x; w.o.z = w.o.car.z; w.o.h = w.o.car.h; } if (w.t > s + l + 2.2) { if (w.o) shine(w.o, false); D.wait = null; D.heard++; if (w.v[4] && talk.idle()) talk.say(w.v[4]); D.heardT = D.t; }
}

// ── the van ──
/** How far off it stands (m); how long it looks at them (s). ("Do you know him?" is said while it turns round, and the picture stays with it.) */
const VAN = { far: 35, stay: 4.6 };
function vanOn() {
    const r = road(); if (!r || !models.van) return void (D.vanGone = true); const g = cloneWithColors(models.van, { Paint: "#e7e2d4" }), far = Math.min(VAN.far, r.left - 14), rx = -r.st.uz * r.dir, rz = r.st.ux * r.dir, o = streetPoint(r.st, r.along + r.dir * far, 0, {}); g.name = "smVan"; ctx.scene.add(g); const heads = []; g.traverse(q => { if (q.isMesh && q.material.name === "Headlight") { q.material = q.material.clone(); q.material.emissive.set("#fff3d0"); q.material.emissiveIntensity = 5; heads.push(q.material); } });
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(255,248,225,1)"); q.addColorStop(0.2, "rgba(255,240,205,.55)"); q.addColorStop(1, "rgba(255,235,190,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); const tex = new THREE.CanvasTexture(c), gm = new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }), glow = [-0.68, 0.68].map(k => { const s = new THREE.Sprite(gm); s.position.set(k, 0.85, 2.52); s.scale.setScalar(1.5); g.add(s); return s; });
    D.van = { g, heads, tex, gm, glow, t: 0, o, u: { x: r.st.ux * r.dir, z: r.st.uz * r.dir }, r: { x: rx, z: rz }, x: 0, z: -2.6, a: PI, v: 0 }; D.vanOn = true; hear("puddle.van", 0, far);
    const m = T.W.mirel; if (m) { const P0 = m.def.poses; if (!P0.btn) P0.btn = { ...P0.sit, chest: [0.14, 0, 0], head: [0.02, 0, 0], L: { ...P0.button.L, h: [0.085, 0.700, 0.200] }, R: { ...P0.button.R, h: [-0.055, 0.695, 0.215] } }; m.pose("btn", 0.5); }
}
function van(dt) {
    const v = D.van; if (!v) return; v.t += dt; if (v.t > VAN.stay) { if (!v.off) { v.off = 1; hear("puddle.vanoff"); } const turn = v.a > 0; v.v = lerp(v.v, turn ? 3.0 : 11, 1 - Math.exp(-dt * (turn ? 1.6 : 0.5))); if (turn) v.a = Math.max(0, v.a - v.v / 2.45 * dt); v.x += Math.cos(v.a) * v.v * dt; v.z += (turn ? Math.sin(v.a) * v.v : (2.1 - v.z) * 1.2) * dt; }
    const lx = v.o.x + v.u.x * v.x + v.r.x * v.z, lz = v.o.z + v.u.z * v.x + v.r.z * v.z, p = toWorld(lx, lz, {}), fx = Math.cos(v.a), fz = Math.sin(v.a), n = toWorld(lx + v.u.x * fx + v.r.x * fz, lz + v.u.z * fx + v.r.z * fz, {}); v.g.position.set(p.x, 0, p.z); v.g.rotation.y = Math.atan2(n.x - p.x, n.z - p.z); v.wx = p.x; v.wz = p.z;
    const d = Math.hypot(p.x - ctx.car.pos.x, p.z - ctx.car.pos.z); if (v.a <= 0 && !D.vanGone && (v.v > 6 || d > 60) && v.t > VAN.stay + 4.2) { D.vanGone = true; D.vanOn = false; } if (v.a <= 0 && (d > 150 || v.t > 26)) vanOff();
}
function vanOff() { const v = D.van; if (!v) return; D.van = null; v.g.removeFromParent(); v.tex.dispose(); v.gm.dispose(); for (const h of v.heads) h.dispose(); }

export function tick(dt) {
    if (!D) return; D.t += dt; const p = me(), c = ctx.car; for (const e of [...D.q]) if (D.t >= e[0]) { D.q.splice(D.q.indexOf(e), 1); e[1](); }
    // the sun; and what's left of the water
    T.sunny = ease(cl((D.t - 2.4) / 6)); D.k = 1 - 0.62 * ease(cl((D.t - 3.0) / 10));
    answer(dt); van(dt); if (D.lesson && !D.wait && !D.vanOn && D.t - Math.max(D.lastHonk || 0, D.lessonT) > (D.heard ? 9 : 4.5) && D.heard < 1 && talk.idle()) { D.lastHonk = D.t; mirelHonks(); D.q.push([D.t + 2.2, () => { if (!D.wait) ask(); }]); }      // (she does it for her, and waits for the answer)
    const r = road(p); const left = () => (r.st.name === D.goal.street ? (D.goal.along - r.along) * r.dir : -1e9);
    // (she came from somewhere else, or she's past it: then it's the kerb a little farther on)
    if (r && !D.stopped) { if (left() < -4 || left() > WAY.far) D.goal = { street: r.st.name, along: r.along + r.dir * Math.min(WAY.on, Math.max(1, r.left - 4)) }; D.left = left(); D.on += dt; if (c.speed < 0.6 && D.left < 2.5 || D.on > 14) D.stopped = true; } if (r) { thumbs.stick("off"); thumbs.pedals("horn"); }
    D.vk = lerp(D.vk, D.vanOn ? 1 : 0, 1 - Math.exp(-dt * 1.3)); D.look = lerp(D.look, D.lookAt ? 1 : 0, 1 - Math.exp(-dt * 1.7)); const w = D.wait; D.lookAt = w && w.o && w.t > w.v[2] - 0.5 && Math.hypot(w.o.x - c.pos.x, w.o.z - c.pos.z) > 7 ? { x: w.o.x, y: 1.0, z: w.o.z } : null; if (D.lookAt) D.eye = D.lookAt;
}
/** The kerb in front of the door: the last metres go by themselves, over to the right, and the brake. */
export function controls(ctl, dt) {
    if (!D) return; const c = ctx.car; const p = me(), r = road(p);
    if (!r) { if (!(ctl.throttle > 0.05 || ctl.brake > 0.05)) { ctl.lost = true; ctl.steer = 0; } return; }      // (nowhere near a street: gas and brake are hers, and with no foot on them the car finds its way out: free.js)
    if (D.stopped) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); return; }
    const d = r.d * r.dir, a = Math.asin(cl((-r.st.uz * r.dir) * p.fx + (r.st.ux * r.dir) * p.fz, -1, 1)), want = 3.4, top = cl(D.left * 0.55, 0, 6); Object.assign(ctl, { steer: cl((cl((want - d) * 0.34, -0.3, 0.3) * cl((D.left - 1) / 2.5) - a) * 2.6, -1, 1), throttle: c.speed < top ? 0.35 : 0, brake: D.left < 0.6 ? 1 : c.speed > top + 0.4 ? 0.45 : 0, hold: D.left < 0.6, fine: false, analog: true, boost: false, handbrake: false });
}
/** At the kerb, until the lesson begins. side: from across the street and a little behind (straight from the side the one is in front of the other), the whole car and the red door over their heads. faces: from over the hood, a cut, at the line `at`. Both are always on the move, a little: nobody has to do anything here for a good while.
 *  from, to: metres ahead of the car, to its right (minus: left), up, and how wide it is (times the picture's own); look: the same three. tall: held upright. */
const KERB = {
    side: { sec: 15, wide: { from: [-3.6, -6.3, 2.0, 0.84], to: [-2.5, -5.5, 1.8, 0.72], look: [0, 1.2, 1.35] }, tall: { from: [-4.1, -6.6, 2.1, 1.02], to: [-3.1, -5.9, 1.9, 0.96], look: [0.1, 0.9, 1.5] } },
    faces: { at: "tellwho", sec: 15, wide: { from: [3.5, -1.5, 1.75, 0.62], to: [3.0, -0.3, 1.65, 0.56], look: [-0.1, 0.05, 1.28] }, tall: { from: [3.7, -1.3, 1.8, 0.74], to: [3.2, -0.2, 1.7, 0.7], look: [-0.1, -0.06, 1.2] } },
};
function kerb(cam, dt) {
    const on = D.stopped && !D.vanOn && !D.lesson, was = D.shot; D.shot = !on ? "" : was === "faces" || talk.log.indexOf(KERB.faces.at, D.log0) >= 0 ? "faces" : "side"; if (D.shot !== was) { D.st = 0; if (was === "faces" || D.shot === "faces") D.ck = D.shot ? 1 : 0; }      // (from the faces there's only a cut: the way back would go through the two of them)
    if (!ctx.paused) { D.st += dt; D.ck = lerp(D.ck || 0, on ? 1 : 0, 1 - Math.exp(-dt * 1.4)); } if (D.ck < 0.004) return;
    const K = KERB[D.shot || "side"], q = K[cam.aspect < 1 ? "tall" : "wide"], u = ease(cl(D.st / K.sec)), at = i => lerp(q.from[i], q.to[i], u), c = ctx.car.pos, h = ctx.car.h, fx = Math.sin(h), fz = Math.cos(h), put = (v, f, r, y) => v.set(c.x + fx * f - fz * r, y, c.z + fz * f + fx * r), k = ease(D.ck);
    M.lookAt(put(V2, at(0), at(1), at(2)), put(V, ...q.look), UP); Q.setFromRotationMatrix(M); cam.position.lerp(V2, k); cam.quaternion.slerp(Q, k); cam.fov *= lerp(1, at(3), k); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
/** The picture turns a little toward what they're looking at; she goes on driving. */
function pre(cam, dt = 0.016) {
    // the van: seen past Mirel's shoulder, from the seat behind her, so to speak
    if (D.vk > 0.004 && D.van) { const c = ctx.car.pos, h = ctx.car.h, fx = Math.sin(h), fz = Math.cos(h), k = ease(D.vk), up = cam.aspect < 1, b = up ? -2.5 : -2.2, r = up ? 1.15 : 1.45; V2.set(c.x + fx * b - fz * r, 1.78, c.z + fz * b + fx * r); V.set(D.van.wx, 1.2, D.van.wz); M.lookAt(V2, V, UP); Q.setFromRotationMatrix(M); if (!up) Q.multiply(Q2.setFromAxisAngle(UP, 0.1)); cam.position.lerp(V2, k); cam.quaternion.slerp(Q, k); cam.updateMatrixWorld(); }
    kerb(cam, dt);
    if (D.look < 0.004 || !D.eye) return; const k = D.look * (cam.aspect < 1 ? 0.72 : 0.5); M.lookAt(V.setFromMatrixPosition(cam.matrixWorld), V2.set(D.eye.x, D.eye.y, D.eye.z), UP); Q.setFromRotationMatrix(M); cam.quaternion.slerp(Q, k); cam.updateMatrixWorld();
}
export function dispose() { if (!D) return; const d = D; vanOff(); D = null; T = null; if (d.off) d.off(); A.sfxHorn(false); if (d.flash) d.flash.free(); for (const c of d.cars) { if (ctx.traffic.cars.includes(c)) ctx.traffic.remove(c); } }

const since = (n, s) => !!D && D[n] != null && D.t - D[n] > s;
export const COND = {
    pdstopped: () => !!D && !!D.stopped, pdlearned: () => !!D && D.t > (D.hers || 0),
    /** Somebody has answered (or nobody will): a long, straight street with nobody on it. */
    pdvan: () => !!D && !D.wait && talk.idle() && (D.heard > 0 && since("heardT", 1.2) || since("lessonT", WAY.calls)),
    pdvangone: () => !!D && (!!D.vanGone || !!D.van && D.van.t > VAN.stay + 1.0),
};
export const ACT = {
    /** Mirel reaches over. */
    pdhorn: () => { mirelHonks(); }, pdlesson: () => { D.lesson = true; D.lessonT = D.t; drive(...CARS[0]); }, pdvanon: () => vanOn(), pdunbutton: () => { const m = T.W.mirel; if (m) m.pose("sit", 0.5); },
};
export const now = () => D;
