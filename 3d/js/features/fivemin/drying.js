// features/fivemin/drying.js — AND THEN THE SUN COMES OUT (the second half of 2.3): today's street, the puddles shrink, the last one lies in the parking lot on East 8th with a green door in it.
// The horn (long, short, short, and everybody answers in his own way), a van at the end of a street, City Hall, and the kerb in front of Fraidy's. Mirel says where to turn, whatever way the player takes.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import * as A from "../../audio.js";
import * as old from "./oldstreet.js";
import * as talk from "./talk.js";
import * as puddle from "./puddle.js";
import { Homeward } from "./homeward.js";
import { inTheWay, Rail, carOn } from "./drrail.js";
import { given } from "./lap.js";
import { hideTagged } from "../town/kit.js";
import { street, streetPoint, streetCoords, toLocal, toWorld, PL } from "../town/plan.js";
import { cloneWithColors, models } from "../../models.js";
import { playHorn } from "../garage/sound.js";
import { hear } from "./ears.js";
import { things } from "../../core/rehearse.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), PI = Math.PI;
/** by: the way Mirel takes her there: past the lot, up to the shops, down the long street where the van is; each at the latest after so long on the move (s), wherever she is by then. Never the wrong way up a one-way street: past the lot they stand double-parked on the other side, and she scraped along them for 45 s. No van yet at the end of it: once more round the block. */
const BY = [["E 8th St", 116, 62], ["Avenue J", -112, 55], ["Coney Island Ave", 163, 60]];
const aim = () => D.goal && D.leg < BY.length ? { street: BY[D.leg][0], along: BY[D.leg][1] } : D.goal;
const go = leg => { D.leg = leg; D.legT = 0; const a = aim(); D.home = new Homeward(a.street, a.along, null, true); };
function legs(r, dt) { const b = BY[D.leg]; if (ctx.car.speed > 1.5) D.legT += dt; if (b && (D.legT > b[2] || r && r.st.name === b[0] && Math.abs(r.along - b[1]) < 14)) { const again = D.leg === 2 && !D.vanGone && D.laps < 1; if (again && D.vanOn) return; if (again) D.laps++; go(again ? 1 : D.leg + 1); } }
/** at: where she comes up; goal: Fraidy's kerb; top: how fast; late: after so long it's whatever house she's next to (s); short: so far before the kerb she waits (m). */
export const WAY = { street: "Avenue L", at: -238, goal: { street: "E 15th St", along: 200 }, top: 11, self: 7.2, late: 300, pool: 4.6, short: 9 };
let D = null, T = null;
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
/** Who's on the road at half past nine: kind, street, metres along it, which way. */
const CARS = [["town_carsvc", "E 8th St", -20, 1], ["town_citybus", "Avenue K", -92, -1], ["town_van", "Avenue K", 40, -1], ["truck", "Coney Island Ave", 92, 1], ["town_carsvc", "Coney Island Ave", 205, -1], ["town_van", "E 15th St", 168, 1], ["sedan", "Avenue L", -100, -1]];
/** How each of them answers: the horn, its pitch, how late, which of the recorded ones, and what she says to it. */
const VOICES = [["beep", 208, 0.6, 4, "lonely"], ["beep", 330, 0.6, 3, "newcar"], ["train", 262, 0.8, 1, "weheard"], ["duck", 262, 0.7, 2, null], ["beep", 262, 0.5, 0, null], ["train", 330, 1.1, 5, null]];

export function begin(T_) {
    T = T_; D = T.dry = { t: 0, k: 1, home: null, leg: 0, laps: 0, vk: 0, off1: 0, idle: 0, self: false, turned: null, cars: [], sun: 0, lesson: false, answers: 0, asked: 0, heard: 0, wait: null, van: null, look: 0, lookAt: null, pool: null, goal: { ...WAY.goal }, near: 0, pre, q: [], left: 1e9 }; go(0); D.lot = T.lot; if (D.lot) D.lot.g.visible = true; D.off = on("honk", honked);
    pool(); room(); for (const [kind, st, along, dir] of CARS) { const s = street(st), p = streetPoint(s, along, 0, {}), w = toWorld(p.x, p.z, {}); try { const c = ctx.town.addDriver(kind, { at: { x: w.x, z: w.z, dir }, speed: 5, cruise: 6.5 }); if (c) D.cars.push(c); } catch (e) { console.error("[story] driver", e); } }
}
/** What the morning needs, while she's still over there (core/rehearse.js): the cars that will be on the road, taken from the shelf, shown to the graphics card, and back on the shelf. */
export function* ahead(q, V, V2) {
    const F = ctx.traffic, out = []; try { for (const [k] of CARS) { const b = F.make(k); b.obj.visible = false; out.push(b); ctx.scene.add(b.obj); yield "frame"; } const l = things(out.map(b => b.obj)); yield* q.shaders(l, V); yield* q.shaders(l, V2); yield* q.draws(l, V, true); yield* q.draws(l, V2); }
    finally { for (const b of out) F.release(b); }
}
/** Nobody has parked in front of Fraidy's. */
function room() { const st = street(D.goal.street); for (const pc of T.town.pcars || []) { const c = streetCoords(st, pc.x, pc.z, {}); if (Math.abs(c.along - D.goal.along) > 15 || Math.abs(c.d) > 7 || pc.gone || pc.live) continue; pc.gone = true; hideTagged(pc.tag, true); for (const q of pc.cols) q.off = true; T.gone.push(pc); } }
/** The last puddle: big enough for a green door. */
function pool() {
    const s = ctx.town.spot("parkLot"); if (!s) return; const inv = M.copy(T.here.matrixWorld).invert(), p = V.set(s.x + s.nx * 4.6 - s.ux * 1.5, 0, s.z + s.nz * 4.6 - s.uz * 1.5).applyMatrix4(inv), R = WAY.pool, n = 64, a = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, w = Math.atan2(y, x), r = Math.hypot(x, y * 1.25) + 0.05 * Math.sin(w * 3 + 1) + 0.035 * Math.sin(w * 5 + 2) + 0.02 * Math.sin(w * 11); a[j * n + i] = 255 * cl(0.5 + (0.86 - r) * 1.3); }
    const t = new THREE.DataTexture(a, n, n, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; const w = puddle.water({ t }, { from: p.x - R, to: p.x + R, z0: p.z - R, z1: p.z + R }), door = old.door(T.o.map); w.mesh.name = "smLastPuddle"; T.here.add(w.mesh); w.mesh.visible = false;
    const n2 = V2.set(s.nx, 0, s.nz).transformDirection(inv), u = new THREE.Vector3(s.ux, 0, s.uz).transformDirection(inv); T.frame.add(door.q); door.q.visible = false;
    // (the door stands at the far edge of it, seen by somebody who comes up the street)
    const c = toLocal(s.x, s.z, {}), st = street("E 8th St"), along = streetCoords(st, c.x, c.z, {}).along; D.pool = { w, t, door, x: p.x, z: p.z, wx: s.x + s.nx * 4.6 - s.ux * 1.5, wz: s.z + s.nz * 4.6 - s.uz * 1.5, along, n: n2.clone(), u, seen: 0 };
}

// ── the road there ──
const me = () => { const c = ctx.car, p = toLocal(c.pos.x, c.pos.z, {}), n = toLocal(c.pos.x + Math.sin(c.h), c.pos.z + Math.cos(c.h), {}); return { x: p.x, z: p.z, fx: n.x - p.x, fz: n.z - p.z }; };
/** Which street she's in and how it lies ahead of her: { st, along, d, dir, left: metres to its end } */
function road(p = me()) { let best = null, bs = 5.5; const c = {}; for (const st of PL.STREETS) { streetCoords(st, p.x, p.z, c); const f = p.fx * st.ux + p.fz * st.uz, w = Math.abs(c.d); if (w < bs && Math.abs(f) > 0.9 && c.along > st.a0 && c.along < st.a1) { bs = w; best = { st, along: c.along, d: c.d, dir: Math.sign(f), left: f > 0 ? st.a1 - c.along : c.along - st.a0 }; } } return best; }
/** She says where to turn, once a corner, in time. */
function directions(p) {
    if ((D.dirT = (D.dirT || 0) - 1) > 0) return; D.dirT = 12; if (D.wait || D.vanOn || D.near || D.t < (D.quiet || 0)) return; const n = D.home.next(); if (!n || n.far > 36 || n.far < 2) return; const key = Math.round(n.x / 20) + ":" + Math.round(n.z / 20); if (D.turned === key || !talk.idle()) return; D.turned = key; D.turn = { x: n.x, z: n.z, right: n.right }; if (D.told && D.told[0] === n.right && D.t - D.told[1] < 30) return; D.told = [n.right, D.t]; talk.say(n.right ? "goright" : "goleft");      // (the way the car keeps to if she lets it: what Mirel says and what the wheel does are the same)
}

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
    T.sunny = ease(cl((D.t - 2.4) / 6)); D.k = 1 - 0.62 * ease(cl((D.t - 3.0) / 10)); if (D.pool) { const q = D.pool, d = Math.hypot(q.wx - c.pos.x, q.wz - c.pos.z), near = d < 46 && T.k < 0.5; q.d = d; q.w.mesh.visible = near; q.door.q.visible = near; T.o.root.visible = !near; q.w.u.t.value = T.t; if (near) { const h = T.w_, dx = h.x - q.x, dz = h.z - q.z, r = Math.hypot(dx, dz) || 1; q.door.q.position.set(q.x - dx / r * (WAY.pool - 1.1), 0, q.z - dz / r * (WAY.pool - 1.1)); q.door.q.rotation.y = Math.atan2(dx, dz); } if (d < 24) q.seen += dt; }
    directions(p); answer(dt); van(dt); if (D.lesson && !D.wait && !D.vanOn && D.t - Math.max(D.lastHonk || 0, D.lessonT) > (D.heard ? 11 : 4.5) && D.heard < 2 && talk.idle() && !D.near) { D.lastHonk = D.t; mirelHonks(); D.q.push([D.t + 2.2, () => { if (!D.wait) ask(); }]); }      // (she does it for her, and waits for the answer)
    goal(p, dt); D.vk = lerp(D.vk, D.vanOn ? 1 : 0, 1 - Math.exp(-dt * 1.3)); D.look = lerp(D.look, D.lookAt ? 1 : 0, 1 - Math.exp(-dt * 1.7)); const h = D.hall || (D.hall = ctx.town.spot("cityhall")); const g = D.pool; const w = D.wait; D.lookAt = w && w.o && w.t > w.v[2] - 0.5 && Math.hypot(w.o.x - c.pos.x, w.o.z - c.pos.z) > 7 ? { x: w.o.x, y: 1.0, z: w.o.z } : g && g.w.mesh.visible && g.d < 23 && g.seen < 5 ? { x: g.wx, y: 0.2, z: g.wz } : h && D.halling && Math.hypot(h.x - c.pos.x, h.z - c.pos.z) < 40 && D.hallT < 7 ? { x: h.x - h.nx * 3, y: 6.2, z: h.z - h.nz * 3 } : null; if (D.halling) D.hallT += dt; if (D.lookAt) D.eye = D.lookAt;
}
/** Fraidy's: E 15th; and if she never gets there, the next house she comes to. */
function goal(p, dt) {
    legs(road(p), dt);
    const st = street(D.goal.street), c = streetCoords(st, p.x, p.z, {}), r = road(p), left = r && r.st === st ? (D.goal.along - c.along) * r.dir : 1e9; D.left = left; if (!D.near && D.t > WAY.late && r && r.left > 60 && !D.vanOn) { D.goal = { street: r.st.name, along: r.along + r.dir * 42 }; go(99); room(); return; }
    D.off1 = left > 90 ? D.off1 + dt : 0; if (D.near && !D.stopped && (left < -26 || D.off1 > 4) && r && r.left > 55) { D.goal = { street: r.st.name, along: r.along + r.dir * 40 }; go(99); room(); }      // (she drove past: then it's the next one. All these houses look alike)
    if (D.near && ctx.car.speed < 0.6 && left < 20) D.stopped = true;
}
/** Somebody drove into a front yard, between a tree and a porch, and let go: the car doesn't get out of there by itself (it went to and fro there for good). It backs out the way it came, as far as the street. Every metre she drives is written down; what she backs up is crossed out again. */
export const OUT = { step: 1, most: 80, sec: 7, near: 4, v: 2.6 };
function trail(ctl, dt) {
    const c = ctx.car, p = me(), C = D.trail || (D.trail = []), l = C[C.length - 1], r = road(p), on = !!r && Math.abs(r.d) < 3.6; if (D.out) { if (!D.self) { D.out = null; return false; } const q = D.out; q.s = carOn(q.rail, q.s, -Math.min(OUT.v, 0.4 + q.s), ctl, dt); if (q.s < 0.05) { D.out = null; D.trail = []; D.home.off(); D.home.line = null; } return true; }
    if (!l || Math.hypot(p.x - l.x, p.z - l.z) >= OUT.step) { if (l && c.vF < 0 && C.length > 1) C.pop(); else C.push({ x: p.x, z: p.z, on }); if (C.length > OUT.most) C.shift(); }
    const a = D.at_; if (!D.self || on || !a || Math.hypot(p.x - a.x, p.z - a.z) > OUT.near) { D.at_ = { x: p.x, z: p.z }; D.sits = 0; return false; } if ((D.sits += dt) < OUT.sec) return false; D.sits = 0;
    let i = C.length - 1; while (i >= 0 && !C[i].on) i--; if (i < 0) return false; const W = C.slice(Math.max(0, i - 2)).filter(q => Math.hypot(q.x - p.x, q.z - p.z) > OUT.step); if (W.length < 2) return false; const rail = new Rail([...W.map(q => [q.x, q.z]), [p.x, p.z]], null, Math.atan2(p.fx, p.fz)); D.out = { rail, s: rail.len }; return false;
}
export function controls(ctl, dt) {
    if (!D) return; const c = ctx.car; if (ctl.throttle > 0.05 || ctl.brake > 0.05 || Math.abs(ctl.steer) > 0.1) { D.idle = 0; if (D.self) { D.self = false; D.home.off(); } } else if ((D.idle += dt) > 5 || given()) D.self = true; const see = D.pool && D.pool.w.mesh.visible && D.pool.d < 25 && D.pool.seen < 5, slow = D.near ? 6 : see ? 4 : D.halling && D.hallT < 7 && D.lookAt ? 5 : D.vanOn ? 2.4 : 0;
    if (!D.stopped && trail(ctl, dt)) return;
    // the kerb in front of the door: the last metres go by themselves, over to the right, and the brake
    if (D.stopped) { ctl.throttle = 0; ctl.brake = 1; ctl.hold = true; ctl.steer = 0; return; }
    if (D.near && D.left < 24 && D.left > -26) { const p = me(), r = road(p); if (r) { const d = r.d * r.dir, a = Math.asin(cl((-r.st.uz * r.dir) * p.fx + (r.st.ux * r.dir) * p.fz, -1, 1)), want = lerp(3.7, 1.6, cl((D.left - 5) / 13)), top = cl(D.left * 0.42, 0, 6); Object.assign(ctl, { steer: cl(((want - d) * 0.16 - a) * 2.4, -1, 1), throttle: c.speed < top ? 0.35 : 0, brake: D.left < 1 ? 1 : c.speed > top + 0.4 ? 0.45 : 0, hold: D.left < 1, fine: false, analog: true, boost: false, handbrake: false }); return; } }
    // Fraidy's is just ahead and Mirel isn't done talking: up to the kerb as to a corner, and there she waits for the end of the sentence, whatever the gas says
    const stop = D.vanGone && !D.near && D.left < 60 && D.left > -3 ? Math.sqrt(3.2 * Math.max(0, D.left - WAY.short)) : 99; if (stop < 0.6) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, boost: false }); return; }
    if (D.self) { D.home.drive(ctl, dt, Math.min(stop, slow || WAY.self)); if (D.van && D.van.v < 1 && Math.hypot(D.van.wx - c.pos.x, D.van.wz - c.pos.z) < 20) { ctl.throttle = 0; ctl.brake = 0.8; } else inTheWay(D, ctl, dt); return; } const top = Math.min(stop, slow ? slow + 2 : WAY.top); if (c.speed > top) { ctl.throttle = 0; if (c.speed > top + (stop < 99 ? 0.4 : 1)) ctl.brake = Math.max(ctl.brake, 0.3); } ctl.boost = false; if (Math.abs(ctl.steer) < 0.1 && ctl.throttle > 0.05 && inTheWay(D, ctl, dt)) return; D.home.steer(ctl, dt);      // (a bus across the street: with her foot on the gas they would stand there nose to nose for good)
}
/** The picture turns a little toward what they're looking at; she goes on driving. */
function pre(cam) {
    const g = D.pool; if (g && g.w.mesh.visible) { const u = g.w.u; u.pic.value = T.rt[0].texture; u.res.value.copy(T.size); u.eye.value.copy(T.w.u.eye.value); u.soft.value.copy(T.w.u.soft.value); u.car.value.copy(T.w.u.car.value); }
    // the van: seen past Mirel's shoulder, from the seat behind her, so to speak
    if (D.vk > 0.004 && D.van) { const c = ctx.car.pos, h = ctx.car.h, fx = Math.sin(h), fz = Math.cos(h), k = ease(D.vk), up = cam.aspect < 1, b = up ? -2.5 : -2.2, r = up ? 1.15 : 1.45; V2.set(c.x + fx * b - fz * r, 1.78, c.z + fz * b + fx * r); V.set(D.van.wx, 1.2, D.van.wz); M.lookAt(V2, V, UP); Q.setFromRotationMatrix(M); if (!up) Q.multiply(Q2.setFromAxisAngle(UP, 0.1)); cam.position.lerp(V2, k); cam.quaternion.slerp(Q, k); cam.updateMatrixWorld(); }
    if (D.look < 0.004 || !D.eye) return; const k = D.look * (cam.aspect < 1 ? 0.72 : 0.5); M.lookAt(V.setFromMatrixPosition(cam.matrixWorld), V2.set(D.eye.x, D.eye.y, D.eye.z), UP); Q.setFromRotationMatrix(M); cam.quaternion.slerp(Q, k); cam.updateMatrixWorld();
}
/** Is the last puddle to be drawn? (puddle.js makes its picture) */
export const last = () => !!D && !!D.pool && D.pool.w.mesh.visible;
export function dispose() { if (!D) return; const d = D; vanOff(); D = null; T = null; if (d.off) d.off(); A.sfxHorn(false); if (d.flash) d.flash.free(); for (const c of d.cars) { if (ctx.traffic.cars.includes(c)) ctx.traffic.remove(c); } if (d.pool) { d.pool.w.mesh.removeFromParent(); d.pool.w.mesh.geometry.dispose(); d.pool.w.mesh.material.dispose(); d.pool.t.dispose(); d.pool.door.dispose(); } }

const since = (n, s) => !!D && D[n] != null && D.t - D[n] > s;
export const COND = {
    pdlot: () => !!D && (!D.pool || D.pool.seen > 2.6 || D.t > 60), pdhonk: () => !!D && (!!D.honks || D.t > 25), pdlearned: () => !!D && D.t > (D.hers || 0),
    /** Somebody has answered a few times (or she won't): a long, straight street with nobody on it. */
    pdvan: () => { if (!D || D.wait || !talk.idle()) return false; if (D.heard < 1 && !since("lessonT", 40)) return false; if (!since("lessonT", 9)) return false; const r = road(), h = D.hall; if (!r) return D.t > WAY.late; return r.left > 62 && (D.leg > 0 || D.t > 120) && !(D.near) && !(h && Math.hypot(h.x - ctx.car.pos.x, h.z - ctx.car.pos.z) < 45) || D.t > WAY.late; },
    pdvangone: () => !!D && (!!D.vanGone || !!D.van && D.van.t > VAN.stay + 1.0), pdhall: () => { if (!D) return false; const h = D.hall; return !!h && Math.hypot(h.x - ctx.car.pos.x, h.z - ctx.car.pos.z) < 40 || COND.pdnearly(); }, pdishall: () => { const h = D && D.hall; return !!h && Math.hypot(h.x - ctx.car.pos.x, h.z - ctx.car.pos.z) < 60; },
    pdnearly: () => !!D && D.left < 62 && D.left > 4 || !!D && D.t > WAY.late + 40, pdstopped: () => !!D && !!D.stopped,
};
export const ACT = {
    /** Mirel reaches over. */
    pdhorn: () => { mirelHonks(); }, pdlesson: () => { D.lesson = true; D.lessonT = D.t; }, pdvanon: () => vanOn(), pdunbutton: () => { if (D) D.quiet = D.t + 12; const m = T.W.mirel; if (m) m.pose("sit", 0.5); }, pdlookhall: () => { if (D) { D.halling = true; D.hallT = 0; } }, pdkerb: () => { if (D) D.near = 1; },
};
export const now = () => D;
