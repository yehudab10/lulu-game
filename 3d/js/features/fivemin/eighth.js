// features/fivemin/eighth.js — EAST 8TH STREET (chapter 2.1, between the dark and the window): her block, two in the morning, only the car's two lights. "Third house, the green door." It's the municipal parking lot
// (lot.js). She gets out, goes round a puddle to where the front door was, turns a knob that isn't there, and goes in. This is the kitchen. Then a window slides open, a flashlight: eight dollars.
// Lulu can walk about in the house. With nobody's hands on anything she follows by herself, and stands in the bathtub. townout.js owns the town, the dark and the car; this is a part of the beat "townout".
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import * as H from "../../hud.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import * as FOLK from "./people.js";
import { fade, mirelTo } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { facts } from "./state.js";
import { moveSign } from "./night.js";
import { Homeward } from "./homeward.js";
import { lot, LOT } from "./lot.js";
import { cue } from "./night.js";
import { hear } from "./ears.js";
import { faces, unwatch } from "./guard.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Where she's put down for it, and again nearer if she drives off; where the car turns in (metres along the street); where it stands in the lot (x, z); after it, back on E 15th. Speeds m/s, times s. */
export const E8 = { from: ["Avenue L", -143, -1], near: ["E 8th St", 56, 1], along: 86, turn: [70, 96], stand: [LOT.way, 7.9], back: ["E 15th St", 112, 1], top: 8.5, self: 8, idle: 4, lost: 26, door: [1.5, 1.75], kitchen: [1.35, -2.5], room: [-1.9, -4.3], tub: [2.4, -5.5], tubs: [1.0, 4.4, -8.2, -4.0], late: 11, moon: [0.85, 1.35] };
let T = null, E = null;
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _e = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const D = () => ctx.town.debug;
/** 0: not yet · 1: the town is dark · 2: she has seen her house (written down: a reload in the middle goes on from there) */
export const been = () => facts().out || 0;
export const begin = t => { T = t; E = null; };
/** Lot metres to the world's, and back. */
const at = (x, z, y = 0, o = new THREE.Vector3()) => E.lot.g.localToWorld(o.set(x, y, z)), back = (p, o = new THREE.Vector3()) => E.lot.g.worldToLocal(o.copy(p));

// ── there ──
function put([name, along, dir]) { D().place(name, along, 1.6, 6, dir); if (ctx.cam) ctx.cam.snap(); }
async function go() {
    await fade(1, 0.6); if (!T) return; const L = lot(); if (!L) { facts().out = 2; T.home2.off(); fade(0, 0.8); return; }
    E = { lot: L, phase: "drive", t: 0, pt: 0, cuts: 0, idle: 2.5, self: false, way: null, home: new Homeward("E 8th St", E8.along), shots: {}, k: 0, light: 0, beam: new THREE.Vector3(), lx: 0, lz: 0, spd: 0, hands: 0, cam: new THREE.Vector3(), look: new THREE.Vector3(), puddle: puddle(), torch: torch(), beam2: beams() };
    L.g.add(E.puddle.m, E.torch.g, E.beam2.m); T.L.g.visible = false; put(E8.from); fade(0, 0.9);
}
/** What the rain left in front of the door: the night sky, thin enough that one sees the asphalt through it, with the headlights lying in it. In the morning it's bigger. */
function puddle() {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), im = x.createImageData(128, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const u = i / 63.5 - 1, v = j / 63.5 - 1, w = Math.atan2(v, u), r = Math.hypot(u, v) + 0.05 * Math.sin(w * 3 + 1) + 0.035 * Math.sin(w * 5 + 2) + 0.02 * Math.sin(w * 11), a = cl((0.88 - r) * 16), k = 4 * (j * 128 + i), s = Math.pow(cl(1 - Math.abs(u + 0.16) * 1.25), 2) * 0.62 * cl((0.84 - r) * 2.6); im.data[k] = 30 + 150 * s; im.data[k + 1] = 40 + 142 * s; im.data[k + 2] = 66 + 112 * s; im.data[k + 3] = 165 * a; } x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })); m.position.set(1.5, 0.062, 3.6); m.name = "smNightPuddle"; return { m, t };
}
/** The car's two lights along the ground, for the phones that have no real ones: they lie over the doorstep and the lines behind it. */
function beams() {
    const c = document.createElement("canvas"); c.width = 128; c.height = 256; const x = c.getContext("2d"), im = x.createImageData(128, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 128; i++) { const d = 1 - j / 255, w = 0.16 + 0.8 * d, u = Math.abs(i / 63.5 - 1) / w, k = 4 * (j * 128 + i), v = Math.pow(cl(1 - u * u), 1.5) * cl(d * 9) * Math.pow(1 - d, 1.1) * 1.05; im.data[k] = 255 * v; im.data[k + 1] = 236 * v; im.data[k + 2] = 204 * v; im.data[k + 3] = 255; } x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(11, 15).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.position.set(E8.stand[0], 0.064, E8.stand[1] - 2.2 - 7.5); m.visible = false; m.name = "smBeams"; return { m, t };
}
/** Somebody in the booth: a flashlight, and nothing behind it. */
function torch() {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), r = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [a, v] of [[0, 1], [0.1, 0.8], [0.3, 0.26], [0.6, 0.07], [1, 0]]) r.addColorStop(a, `rgba(255,255,255,${v})`); x.fillStyle = r; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c), M = o => new THREE.MeshBasicMaterial(Object.assign({ map: t, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, color: "#fff2d2" }, o)), g = new THREE.Group();
    const glare = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, color: "#fff2d2" })), spot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), M({ polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -7 }));
    const cone = new THREE.CylinderGeometry(1, 0.05, 1, 20, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), n = cone.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.fill(Math.pow(1 - cl(cone.attributes.position.getZ(i)), 1.5), i * 3, i * 3 + 3); cone.setAttribute("color", new THREE.BufferAttribute(col, 3)); const ray = new THREE.Mesh(cone, M({ map: null, vertexColors: true, side: THREE.DoubleSide, opacity: 0.16 }));
    glare.position.set(LOT.booth[0] + 0.55, 1.62, LOT.booth[1] + 0.85); ray.position.copy(glare.position); g.add(glare, spot, ray); g.visible = false; g.name = "smTorch"; return { g, glare, spot, ray, t };
}
const next = n => { E.phase = n; E.pt = 0; };

// ── the car turns in ──
/** From wherever she comes along the block: in between the two walls, and stop. The path is a curve, she only rolls out. */
function turnIn(p) {
    const c = ctx.car, a = back(c.pos), h = _v.set(Math.sin(c.h), 0, Math.cos(c.h)).transformDirection(_m.copy(E.lot.g.matrixWorld).invert()), e = E8.stand, l = Math.max(5, Math.abs(a.x - e[0]) * 0.75); E.way = { q: 0, p: [a.x, a.z, a.x + h.x * l, a.z + h.z * l, e[0], e[1] + 7.5, e[0], e[1]], v: Math.max(3.4, c.speed) }; const w = E.way; let L = 0, o = curve(w, 0); for (let i = 1; i <= 24; i++) { const n = curve(w, i / 24); L += Math.hypot(n.x - o.x, n.z - o.z); o = n; } w.len = L; w.dur = 1.7 * L / w.v; if (!T.on) T.flip(true); next("in");
}
function curve(w, u) { const [a, b, c, d, e, f, g, h] = w.p, k = 1 - u, A = k * k * k, B = 3 * k * k * u, C = 3 * k * u * u, G = u * u * u, x = A * a + B * c + C * e + G * g, z = A * b + B * d + C * f + G * h, dx = 3 * (k * k * (c - a) + 2 * k * u * (e - c) + u * u * (g - e)), dz = 3 * (k * k * (d - b) + 2 * k * u * (f - d) + u * u * (h - f)); return { x, z, h: Math.atan2(dx, dz) }; }
/** Even steps along it: how far down the curve after s metres. */
function along(w, s) { let L = 0, o = curve(w, 0); for (let i = 1; i <= 40; i++) { const n = curve(w, i / 40), d = Math.hypot(n.x - o.x, n.z - o.z); if (L + d >= s) return (i - 1 + (s - L) / d) / 40; L += d; o = n; } return 1; }
function rolling(ctl, dt) {
    const w = E.way, c = ctx.car, f = t => w.len * (1 - Math.pow(1 - cl(t / w.dur), 1.7)), a = curve(w, along(w, f(w.q))); w.q += dt; const b = curve(w, along(w, f(w.q))), d = Math.max(dt, 1e-3), A = at(a.x, a.z, 0, _v), B = at(b.x, b.z, 0, _w); c.vx = (B.x - A.x) / d; c.vz = (B.z - A.z) / d; c.pos.x = B.x - c.vx * dt; c.pos.z = B.z - c.vz * dt;
    const g = E.lot.g.rotation.y; w.st = lerp(w.st || 0, cl(-wrap(b.h - a.h) / d * 1.6, -1, 1), tau(dt, 8)); c.h = wrap(b.h + g); Object.assign(ctl, { throttle: 0, brake: w.q > w.dur * 0.75 ? 0.3 : 0, hold: false, steer: w.st, fine: false, analog: true, pull: 0, handbrake: false, boost: false }); if (w.q >= w.dur) { next("car"); c.jolt && c.jolt(0, 0.3); }
}
/** The hands on the wheel, while there's a street. → true: that was all of it */
export function controls(ctl, dt) {
    if (!E) return false; const c = ctx.car; if (E.phase === "in") { rolling(ctl, dt); return true; } if (E.phase !== "drive") { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); c.vx = c.vz = 0; return true; }
    if (ctl.throttle > 0.05 || ctl.brake > 0.05 || Math.abs(ctl.steer) > 0.1) { E.idle = 0; if (E.self && E.cuts < 3) { E.self = false; E.home.off(); } } else if ((E.idle += dt) > E8.idle) E.self = true; if (E.self) { E.home.drive(ctl, dt, E8.self); return true; }
    ctl.boost = false; E.home.steer(ctl, dt); if (c.speed > E8.top) { ctl.throttle = 0; if (c.speed > E8.top + 1) ctl.brake = Math.max(ctl.brake, 0.3); } return true;
}

// ── the two of them, on foot ──
const DOOR = [E8.stand[0] + 1.95, E8.stand[1] + 0.35];          // (beside the car, on Mirel's side; Lulu's is the other)
/** At the end: Mirel beside her seat, Lulu at the open door. */
const HOLD = { m: [2.6, 8.75], l: [3.2, 7.35] };
/** The car's own door (cardoors): side -1 is Mirel's, 1 Lulu's. On LOW it has none that moves: then only the sound. */
function door(side, open) { const C = ctx.carDoors, o = ctx.car.obj; if (!(C && C.has(o, side) && C.swing(o, side, open ? 1 : 0, open ? 0.45 : 0.3))) T.ears.door(open); }
function out() { door(-1, true); E.shut = 1.5; const p = at(...[DOOR[0], DOOR[1]], 0.05), h = E.lot.g.rotation.y; mirelTo("wait", { at: p, h: h + Math.PI / 2 }); T.W.mode = "own"; const M = E.M = T.W.mirel; P.foot(M.obj); knob(M); M.look(null); E.mw = [[3.7, 6.0], [4.05, 3.9], [3.0, 2.0], E8.door]; E.mthen = "door"; next("walk"); }
/** Her hand on a doorknob at the height where it was; it turns; and in. */
function knob(m) { const p = m.def.poses; if (!p.knob) p.knob = { ...p.knock, R: { ...p.knock.R, h: [-0.12, 0.88, 0.34], f: [0.05, 0.05, 1], p: [0.9, -0.2, 0], g: 0.7, th: 0.5 }, head: [0.02, 0, 0], live(S, t) { const k = ease(cl((t - 0.55) / 0.5)) - ease(cl((t - 1.5) / 0.4)); S.R.p[1] = -0.2 - 0.9 * k; S.R.h[2] += 0.12 * ease(cl((t - 1.1) / 0.6)); } }; }
function luluOut() {
    if (E.out) return; E.out = true; T.lulu.obj.visible = false; const L = E.L = FOLK.lulu(); ctx.scene.add(L.obj); P.foot(L.obj); L.pose("stand", 0); E.lx = E8.stand[0] - 1.5; E.lz = E8.stand[1] - 0.2; E.lh = Math.PI; E.lw = [[-1.5, 4.6], [-0.5, 2.0]]; step(L.obj, E.lx, E.lz, E.lh);
    E.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { E.lbl = l.textContent; l.textContent = ""; } if (T.knob) T.knob.style.display = "none";
}
function luluIn() { if (!E || !E.out) return; E.out = false; if (E.L) { E.L.free(); E.L = null; } if (T) { T.lulu.obj.visible = true; if (T.knob) T.knob.style.display = ""; } input.stick2d = E.stick; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && E.lbl != null) l.textContent = E.lbl; H.prompt(""); }
function step(o, x, z, h) { const p = at(x, z, 0.05, _v); o.position.copy(p); o.rotation.y = h + E.lot.g.rotation.y; }
/** A shoe on the wet asphalt, once a stride. */
function shoe(who, o, v, dt) { const k = "st_" + who; if (!v) { E[k] = 0.3; return; } if ((E[k] = (E[k] ?? 0.3) + v * dt) < (who === "mirel" ? 0.56 : 0.74)) return; E[k] = 0; const c = ctx.camera; _q.copy(c.quaternion).invert(); const p = _e.copy(o.position).sub(c.position), d = p.length(); p.applyQuaternion(_q); hear("lot.step", who, cl(p.x / d, -0.8, 0.8), cl(1 - (d - 3) / 14, 0.15, 1)); }
/** One step along a list of places. → metres a second */
function follow(o, way, v, dt, h) { const g = way[0]; if (!g) return 0; const p = back(o.position, _w), dx = g[0] - p.x, dz = g[1] - p.z, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); if (d > 1e-3) { p.x += dx / d * s; p.z += dz / d * s; const a = Math.atan2(dx, dz); h.v += wrap(a - h.v) * tau(dt, 7); } step(o, p.x, p.z, h.v); if (d < 0.08) way.shift(); return v; }
function mirel(dt) {
    const M = E.M; if (!M || T.W.mode !== "own") return; const h = E.mh || (E.mh = { v: Math.PI / 2 }), says = talk.speaking(); let v = 0;
    if (E.mw && E.mw.length) { v = follow(M.obj, E.mw, 1.35, dt, h); if (!E.mw.length) { E.mt = 0; E.mat = E.mthen; if (E.mat === "door") M.pose("knob", 0.45); } } else {
        E.mt = (E.mt || 0) + dt; const turn = a => { h.v += wrap(a - h.v) * tau(dt, 3.5); const p = back(M.obj.position, _w); step(M.obj, p.x, p.z, h.v); }, to = (x, z) => { const p = back(M.obj.position, _w); turn(Math.atan2(x - p.x, z - p.z)); };
        if (E.mat === "door") { turn(Math.PI); if (E.mt > 0.7 && !E.sleeve) { E.sleeve = true; hear("lot.knob"); } if (E.mt > 1.8) { M.pose("walk", 0.4); E.mw = [[LOT.gap, -0.4], E8.kitchen]; E.mthen = "kitchen"; if (!E.free) E.free = true; } }
        else if (E.mat === "kitchen") turn(Math.PI + 0.9); else if (E.mat === "room") turn(E.mt < 3 ? Math.PI - 0.5 : -Math.PI + 1.5); if (E.phase === "booth") to(LOT.booth[0], LOT.booth[1]); else if (E.phase === "hold") to(E.lx, E.lz);
    }
    if (E.mat !== "door" || v) M.pose(v ? "walk" : "stand", 0.4); M.look(E.phase === "booth" && !v ? E.torch.glare : E.phase === "hold" && E.L ? E.L.B.head : null); shoe("mirel", M.obj, v, dt); M.update(dt, { walk: v, talk: says === "mirel" });
}
function lulu(dt) {
    const L = E.L; if (!L) return; let x = input.moveX || 0, y = -(input.moveY || 0), l = Math.min(1, Math.hypot(x, y)), says = talk.speaking(); const mine = E.free && E.phase !== "hold" && !E.called; if (l < 0.2 || !mine) l = 0; let v = 0; const h = E.lhv || (E.lhv = { v: E.lh });
    if (l) { E.hands++; E.still = 0; E.lw = null; E.used = true; if (!E.held) (E.fr || (E.fr = new THREE.Vector3())).copy(E.look).sub(E.cam).setY(0).normalize(); E.held = true; const f = _w.copy(E.fr), n = Math.hypot(x, y), wx = (f.x * y - f.z * x) / n, wz = (f.z * y + f.x * x) / n, g = E.lot.g.rotation.y, a = wrap(Math.atan2(wx, wz) - g); h.v += wrap(a - h.v) * tau(dt, 9); E.spd = lerp(E.spd, 2.1 * l, tau(dt, 8)); v = E.spd; const p = back(L.obj.position, _w); p.x += Math.sin(a) * v * dt; p.z += Math.cos(a) * v * dt; keep(p); step(L.obj, p.x, p.z, h.v); }
    else { E.held = false; E.spd = 0; E.still = (E.still || 0) + dt; if (E.lw && E.lw.length) v = follow(L.obj, E.lw, 1.7, dt, h); else { const to = E.phase === "booth" && says !== "mirel" ? [LOT.booth[0], LOT.booth[1]] : E.M ? back(E.M.obj.position, _w).toArray().filter((q, i) => i !== 1) : null; if (to) { const p = back(L.obj.position, _v), a = Math.atan2(to[0] - p.x, to[1] - p.z); h.v += wrap(a - h.v) * tau(dt, 3); step(L.obj, p.x, p.z, h.v); } } }
    const p = back(L.obj.position, _w); E.lx = p.x; E.lz = p.z; const b = E8.tubs; E.tub = p.x > b[0] && p.x < b[1] && p.z > b[2] && p.z < b[3] ? (E.tub || 0) + dt : 0; L.look(E.phase === "booth" ? E.torch.glare : E.M && !v ? E.M.B.head : null); L.pose(v ? "walk" : "stand", 0.35); shoe("lulu", L.obj, v, dt); L.update(dt, { walk: v, talk: says === "lulu" });
}
/** The lot has edges, a car in it, a booth and an old woman. */
function keep(p) { p.x = cl(p.x, -LOT.w / 2 + 0.6, LOT.w / 2 - 0.6); p.z = cl(p.z, -LOT.d / 2 + 0.9, LOT.d / 2 - 0.4); const box = (cx, cz, w, d) => { const ax = w - Math.abs(p.x - cx), az = d - Math.abs(p.z - cz); if (ax > 0 && az > 0) { if (ax < az) p.x += ax * (Math.sign(p.x - cx) || 1); else p.z += az * (Math.sign(p.z - cz) || 1); } }; box(E8.stand[0], E8.stand[1], 1.3, 2.6); box(LOT.booth[0], LOT.booth[1], 1.4, 1.4); if (E.M) { const m = back(E.M.obj.position, _e), dx = p.x - m.x, dz = p.z - m.z, r = Math.hypot(dx, dz); if (r < 0.6 && r > 1e-3) { p.x = m.x + dx / r * 0.6; p.z = m.z + dz / r * 0.6; } } }

export function tick(dt) {
    if (!E) return; E.t += dt; E.pt += dt; const c = ctx.car, p = back(c.pos, _e);
    if (E.phase === "drive" && !E.cut) {
        const l = D().local(c.pos.x, c.pos.z), on = Math.abs(l.x + 165) < 4 && Math.cos(wrap(c.h - E.lot.g.rotation.y - Math.PI / 2 - Math.PI)) > 0.8; E.on8 = E.on8 || Math.abs(l.x + 165) < 5 && l.z > 47 && l.z < 80;
        if (on && l.z > E8.turn[0] + 6 && l.z < E8.turn[1]) turnIn(); else if (E.pt > E8.lost || l.z > E8.turn[1] + 6 || l.z < 20 || l.x < -200 || l.x > -90) { E.cut = true; E.cuts++; fade(1, 0.5).then(() => { if (!E) return; put(E8.near); E.on8 = true; E.home.off(); E.pt = 0; E.cut = false; fade(0, 0.7); }); }          // (she drove past, or somewhere else: all these streets look alike in the dark, and here it is again)
    }
    if (E.shut > 0 && (E.shut -= dt) <= 0) door(-1, false); if (E.phase === "walk" && E.pt > 1.5) luluOut(); mirel(dt); lulu(dt); lamp(dt, p); { const b = E.beam2.m; b.visible = E.phase !== "drive" && !ctx.lights.spot; E.lot.jamb.emissive.set("#2f7d4d").multiplyScalar(b.material.opacity * 1.1); b.material.opacity = lerp(b.material.opacity, b.visible && (E.phase !== "in" || E.way.q > E.way.dur * 0.7) ? 0.5 : 0, tau(dt, 2)); }
    if (E.phase !== "drive") { thumbs.pedals(false); thumbs.stick(E.L && E.free && E.phase !== "hold" && !E.called ? "on" : "off"); }
    const ask = E.L && E.free && !E.used && E.phase === "walk" && E.mat === "kitchen" && !ctx.paused; if (ask !== E.ask) { E.ask = ask; H.prompt(ask ? moveSign() : ""); }
}
function lamp(dt) {
    const o = E.torch; E.light = lerp(E.light, E.shine ? 1 : 0, tau(dt, E.shine ? 14 : 6)); o.g.visible = E.light > 0.01; for (const m of E.lot.hut.lit) m.emissive.copy(m.color).multiplyScalar(0.16 * E.light); const hut = E.lot.hut.pane; hut.position.x = lerp(hut.position.x, E.open ? 0.28 : -0.33, tau(dt, 5)); if (!o.g.visible) return;
    const who = talk.speaking() === "mirel" || !E.L ? E.M : E.L, q = who ? back(who.obj.position, _w) : _w.set(0, 0, 0); E.beam.x = lerp(E.beam.x, q.x + Math.sin(E.t * 1.7) * 0.12, tau(dt, 4)); E.beam.z = lerp(E.beam.z, q.z + Math.sin(E.t * 2.3) * 0.1, tau(dt, 4)); E.beam.y = 0.7;
    const g = o.glare.position, d = g.distanceTo(E.beam), k = E.light; o.glare.scale.setScalar(2.5 * k * (1 + 0.04 * Math.sin(E.t * 3.1))); o.spot.position.set(E.beam.x, 0.07, E.beam.z); o.spot.rotation.y = Math.atan2(E.beam.x - g.x, E.beam.z - g.z); o.spot.scale.set(3.4, 1, 5); o.spot.material.opacity = 0.5 * k; o.ray.scale.set(1.15, 1.15, d * 1.1); o.ray.lookAt(at(E.beam.x, E.beam.z, 0.7, _v)); o.ray.material.opacity = (E.cutKey === "beam" ? 0.035 : 0.17) * k; /* (from in front one looks down the whole length of it: hardly any) */
}

// ── the picture ──
/** Everything in the lot's own metres: where it stands, what it looks at, how wide. */
function shot(tall) {
    const M = E.M ? back(E.M.obj.position, new THREE.Vector3()) : new THREE.Vector3(1.5, 0, 1), L = E.L ? new THREE.Vector3(E.lx, 0, E.lz) : M, k = frame();
    if (k === "car") return [[4.6, tall ? 2.7 : 2.1, tall ? 15.6 : 13.6], [tall ? 0.3 : 0.6, tall ? 0.6 : 0.75, -1], tall ? 62 : 40];
    if (k === "hold") return tall ? [[6.2, 1.65, 11.4], [2.75, 1.0, 8.05], 56] : [[5.5, 1.55, 10.5], [2.6, 1.05, 8.0], 38];
    if (k === "booth") return tall ? [[8.4, 1.9, -1.4], [-1.6, 1.1, -5.2], 64] : [[7.2, 1.75, -1.6], [-2.8, 1.25, -5.1], 34];
    if (k === "beam") return [[-6.3, 1.5, -7.0], [lerp(M.x, L.x, 0.35), tall ? 0.95 : 1.05, lerp(M.z, L.z, 0.35)], tall ? 58 : 34];
    if (k === "back") return [[tall ? 8.4 : 7.4, 1.8, tall ? 11.4 : 10.0], [lerp(M.x, L.x, 0.35), 0.9, lerp(M.z, L.z, 0.35)], tall ? 58 : 38];
    if (!E.free) return [[-0.5, 1.35, tall ? -4.0 : -3.1], [lerp(M.x, 1.5, 0.35), tall ? 0.95 : 1.05, M.z], tall ? 52 : 36];
    return [[Math.max(-7.5, M.x - (tall ? 4.2 : 3.5)), 1.75, Math.max(-9.0, M.z - (tall ? 4.6 : 3.9))], [lerp(M.x, L.x, tall ? 0.5 : 0.35), 0.85, lerp(M.z, L.z, tall ? 0.5 : 0.35)], tall ? 62 + 15 * cl((Math.hypot(M.x - L.x, M.z - L.z) - 2) / 2.5) : 40];      // (held upright: the further apart they stand the wider, so that neither is cut off)
}
/** Which picture it is: from behind the car; from inside the house that isn't there (they come toward the lens, the car's two lights behind them), back before her as she goes on; the booth, over their shoulders, and the
 *  two of them in its light, as soon as one of them speaks; their way back; at the car. Between two of these there's a cut. */
function frame() {
    if (E.phase === "car" || E.phase === "in") return "car"; if (E.phase === "hold" || E.phase === "back") return E.phase; if (E.phase !== "booth") return "house"; const w = talk.speaking(); if (w) E.ours = w === "mirel" || w === "lulu"; return E.ours ? "beam" : "booth";
}
export function look(dt, cam) {
    if (!E) return; const on = E.phase === "drive" || E.phase === "in" && E.way.q < E.way.dur * 0.55 ? 0 : 1; if (!on) { E.k = 0; return; } if (ctx.paused) return; const [a, b, f] = shot(cam.aspect < 1), k0 = E.k, key = frame(), cut = !!E.cutKey && key !== E.cutKey; E.k = Math.min(1, E.k + dt / 2.2); const A = at(a[0], a[2], a[1], _v), B = at(b[0], b[2], b[1], _w); E.cutKey = key;
    if (!k0 || cut) { E.cam.copy(k0 ? A : cam.position); if (k0) { E.look.copy(B); E.fov = f; } else { cam.getWorldDirection(E.look).multiplyScalar(9).add(cam.position); E.fov = cam.fov; } faces(cam, E.phase === "car" || E.phase === "in" ? null : E.M); }
    const r = key === "car" ? 1.5 : 1.7; E.cam.lerp(A, tau(dt, r)); E.look.lerp(B, tau(dt, r + 0.5)); E.fov = lerp(E.fov, f, tau(dt, r)); cam.position.copy(E.cam); cam.quaternion.setFromRotationMatrix(_m.lookAt(E.cam, E.look, UP)); T.fov = cam.fov; cam.fov = E.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
/** A moon, now that the rain is over, always from where the lens stands, so that one sees their faces; at the booth it's the flashlight that does it. (No lights of its own: one more would make every shader anew.) */
export function moon(L, k) {
    if (!E || k < 0.01) return; const key = E.cutKey || "car", d = (key === "house" ? _v.set(-0.55, 0.8, -0.75) : key === "booth" || key === "beam" ? _v.set(-1, lerp(0.75, 0.22, E.light), -0.12) : _v.set(0.5, 0.8, 0.75)).normalize(), t = key === "beam" ? E.light : 0; d.transformDirection(E.lot.g.matrixWorld);
    L.hemi.intensity = Math.max(L.hemi.intensity, lerp(L.hemi.intensity, E8.moon[0] * (key === "booth" ? 1.4 : 1), k)); L.sun.intensity = lerp(L.sun.intensity, E8.moon[1] * (1 + 0.5 * t), k); L.sun.color.set("#a9c0ee").lerp(_c.set("#fff0cf"), t); L.sun.position.copy(L.sun.target.position).addScaledVector(d, 80); L.sun.updateMatrixWorld();
}
const _c = new THREE.Color();
/** How much more light the air has while they're out of the car (nobody could see their faces). */
export const air = () => (!E || E.phase === "drive" ? 0 : E.phase === "hold" ? 1.7 : 1);

// ── home ──
async function leave() { await fade(1, 0.7); if (!T) return; const M = T.W.mirel; if (M) P.foot(M.obj, false); luluIn(); mirelTo("car"); done(); facts().out = 2; T.L.g.visible = true; T.home2.off(); put(E8.back); fade(0, 0.9); }
function done() { if (!E) return; const e = E; unwatch(ctx.camera); if (e.out) luluIn(); E = null; for (const o of [e.puddle.m, e.beam2.m, e.torch.spot, e.torch.ray, e.torch.glare]) { o.removeFromParent(); if (o !== e.torch.glare) o.geometry.dispose(); o.material.dispose(); } e.puddle.t.dispose(); e.beam2.t.dispose(); if (ctx.carDoors && ctx.carDoors.has(ctx.car.obj, -1)) ctx.carDoors.set(ctx.car.obj, -1, 0); e.torch.t.dispose(); e.lot.dispose(); }
export function dispose() { if (T && T.W.mirel) P.foot(T.W.mirel.obj, false); done(); T = null; }
export const now = () => E;
export const COND = {
    freshout: () => been() < 1, beforelot: () => been() < 2, e8left: () => !E || E.on8 || E.phase === "drive" && !E.cut && (() => { const l = D().local(ctx.car.pos.x, ctx.car.pos.z); return l.x < -132 && Math.abs(l.z - 45) < 8; })(), e8on: () => !E || E.phase !== "drive" || E.on8 && !E.cut, e8here: () => !E || E.phase === "car" && E.pt > 0.7,
    e8kitchen: () => !E || E.mat === "kitchen" && E.mt > 0.25, e8room: () => !E || E.mat === "room" && E.mt > 0.3, e8intub: () => !E || (E.tub || 0) > 0.7, e8tub: () => !!E && (E.tub || 0) > 0.7,
    /** She has gone back to the car; so has Lulu, or she has been called. */
    e8met: () => !E || E.phase === "back" && E.pt > 3.6 && (!E.used || COND.e8door() || !!E.called && E.t - E.callT > 3),
    /** Nobody plays: she has followed by herself and it goes on. Somebody does: a while, or until she stands in it. */
    e8enough: () => !E || (E.tub || 0) > 0.7 || E.pt > E8.late || !!E.used && E.still > 3.2 && E.pt > 4, e8door: () => !E || Math.hypot(E.lx - DOOR[0] - 0.9, E.lz - DOOR[1] - 0.3) < 1.7,
};
export const ACT = {
    outdark: () => { facts().out = 1; }, e8go: () => go(), e8out: () => { if (E) out(); },
    e8toroom: () => { if (!E) return; E.mw = [E8.room.slice()]; E.mthen = "room"; next("walk"); if (!E.used) E.lw = [[1.3, 1.6], [1.6, -0.6], [2.4, -3.2], E8.tub.slice()]; },
    e8booth: () => { if (!E) return; next("booth"); E.open = true; cue("lot.window", () => T.ears.slide()); }, e8light: () => { if (!E) return; E.shine = true; cue("lot.torch", () => T.ears.click()); },
    e8back: () => { if (!E) return; next("back"); E.shine = false; E.open = false; cue("lot.torch", () => T.ears.click(), false); const p = back(E.M.obj.position, _w); E.mw = [...(p.x < 1 ? [[0.9, -1.7]] : []), [LOT.gap, 0.2], [3.2, 2.1], [4.05, 3.9], [3.7, 6.4], DOOR.slice()]; E.mthen = "car"; if (!E.used) call(); },
    /** Lulu, too. */
    e8call: () => call(),
    /** (a cut: they're at the car, and she holds the door) */
    e8hold: () => { if (!E) return; E.called = true; next("hold"); if (E.M) { step(E.M.obj, HOLD.m[0] + 0.7, HOLD.m[1] + 0.1, -Math.PI / 2); E.mh.v = -Math.PI / 2; E.mw = [HOLD.m.slice()]; E.mthen = "car"; } if (E.L) { step(E.L.obj, HOLD.l[0], HOLD.l[1], 0); E.lhv.v = 0; } E.lw = null; E.shut = 0; if (ctx.carDoors) ctx.carDoors.set(ctx.car.obj, -1, 0); door(-1, true); }, e8leave: () => leave(),
};
function call() { if (!E || E.called || !E.L) return; E.called = true; E.callT = E.t; const q = back(E.L.obj.position, _w); E.lw = [...(q.z < 1 ? [[LOT.gap, 0.4]] : []), ...(q.z < 4.4 ? [[3.4, 2.6]] : []), [4.2, 5.2], [DOOR[0] + 1.1, DOOR[1] + 0.5]]; }
