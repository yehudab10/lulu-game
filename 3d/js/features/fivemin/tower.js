// features/fivemin/tower.js — THE LIGHT, three things to do with one's hands (state "smTower", played on storm.js):
//   "yard"   down by the car: two straps, a hook
//   "rope"   up the outside, sitting on a crate, a bulb the size of a fridge beside her: pull left, pull right; a gust: stop, lean; the wall: kick off
//   "lamp"   the old one out, the new one in: push, then left. Nothing on the screen says so
//   "round"  the light goes where she pushes it: over the sea, over Midwood, down to one small woman by a car
//   "ground" and then she stands down there, too, and the light goes round by itself
// Nobody can fail. A slip costs a second or two.
import { works as onward, given } from "./lap.js";
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import * as X from "./sound.js";
import * as P from "./props.js";
import * as F from "./neighbors.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { DO } from "./lines.js";
import { fade, fetchSounds } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { moveSign } from "./night.js";
import { faces } from "./guard.js";
import { makeStorm, DIM, BAY, wallR } from "./storm.js";

const TAU = Math.PI * 2, G = DIM.gallery, UP = new THREE.Vector3(0, 1, 0), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
/** The rope: metres a good pull is worth (in the dark · too soon after the last one · twice with the same hand), how long an arm takes, where things happen (metres up).
 *  held: whoever holds something down gets a pull every so many seconds, worth `easy` of a good one. */
export const ROPE = { from: 7.6, pull: 0.98, dark: 0.74, early: 0.5, same: 0.4, held: 0.95, easy: 0.62, soon: 0.42, late: 1.25, bird: 8.5, gusts: [9.9, 14.9], wave: 13.5, swing: 16.4, top: 23.1, gust: 2.6, warn: 1.0, idle: 7 };
/** The bulb. push: how long leaning on it takes; tap: how far one tap goes; stay: how long it stays down by itself, give: how slowly it comes up after that; turn: how long all of it to the left takes, flick: what one small push to the left is worth; from: how little of the stick counts.
 *  Whoever doesn't find it is called: after so many wrong tries, or so long (first), the other half of it so much later (then), and again (every). After `sure` seconds whatever she does with her hands is right; after `alone` seconds without a hand she finds it by herself.
 *  told: once she has heard "Then LEFT!", a tap of ✋ on a bulb that's down turns it, too, so far (hold: held down, how fast, of a full push). */
export const BULB = { push: 0.3, tap: 0.6, stay: 3.4, give: 0.3, turn: 1.6, flick: 0.1, from: 0.05, tries: 2, first: 9, then: 4.5, every: 11, sure: 40, told: 0.34, hold: 0.4, alone: 24 };
/** The light: how fast one can walk it round (rad/s). */
export const ROUND = { speed: 0.46, heavy: 1.5, idle: 30, after: 8 };
/** By the car, and at the old bulb: so long without a hand, or so long with hands that do nothing for it (slack), and she sees to it by herself; every: from one strap to the next. */
export const ALONE = { none: 12, slack: 26, every: 1.4 };
let T = null, W = null;
export const tower = { get on() { return !!T; }, get st() { return T; },
    /** The gust, the kick, the lightning, the click: nobody talks into those. */
    get loud() { return !!T && (T.phase === "rope" && !!(T.gust || T.kick || T.swing && T.swing.t < 5.4) || T.hands === "click"); } };
const turnTo = (o, y, k) => { let d = y - o.rotation.y; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; o.rotation.y += d * Math.min(1, k); };

/** at: "rope" · "lamp" · "round" */
export function enterTower(at, world) {
    W = world; H.prompt(""); const S = makeStorm(); T = { S, set: S.set, phase: at, t: 0, cam: new THREE.Vector3(), look: new THREE.Vector3(), snap: true, near: null, fov: 60, kick: 0, slow: 0 };
    T.lulu = F.lulu().glasses(false); T.set.camera.near = 0.08; T.set.camera.far = 900; S.far = facts().mirel === "passed"; if (S.far) S.her = DIM.out; S.seat((at === "rope" || at === "yard") && !S.far); S.mirel.obj.visible = !S.far || at === "round" || at === "ground";
    if (at === "rope") ropeIn(); else if (at === "yard") yardIn(); else { lampIn(at !== "lamp"); if (at === "ground") groundIn(); }
    setState("smTower");
}
registerState("smTower", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!T) return; T.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { T.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); addEventListener("pointerdown", tap, true); for (const n of LET) addEventListener(n, letGo, true); T.set.show(); },
    exit() { if (!T) return; removeEventListener("pointerdown", tap, true); for (const n of LET) removeEventListener(n, letGo, true); input.stick2d = T.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && T.lbl != null) l.textContent = T.lbl; H.prompt(""); const t = T; T = null; t.lulu.free(); t.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (T) tick(dt, Pr); },
});
addTouchButton({ id: "smUse", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(T && (T.near || T.phase === "rope" || T.hands === "wrestle")) });
// (fingers: a tap on the left half is the left hand, on the right half the right one)
function tap(e) { if (!T || T.phase !== "rope" || ctx.paused || e.pointerType === "mouse" || e.target && e.target.closest && e.target.closest("button,.tbtn,#screen,.tb")) return; T.taps = e.clientX < innerWidth / 2 ? -1 : 1; (T.fingers = T.fingers || new Set()).add(e.pointerId); }
const LET = ["pointerup", "pointercancel"]; function letGo(e) { if (T && T.fingers) T.fingers.delete(e.pointerId); }

function lens(x, y, z, lx, ly, lz, fov, dt, rate) { const k = T.snap ? 1 : 1 - Math.exp(-dt * rate), c = T.set.camera; T.cam.lerp(_a.set(x, y, z), k); T.look.lerp(_a.set(lx, ly, lz), k); T.fov += (fov - T.fov) * k; T.snap = false; c.position.copy(T.cam); if (T.shake > 0) { const s = T.shake; c.position.x += Math.sin(T.t * 37) * s; c.position.y += Math.sin(T.t * 43 + 1) * s; } c.up.set(T.roll || 0, 1, 0).normalize(); c.lookAt(T.look); c.fov = T.fov; c.updateProjectionMatrix(); }
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), tall = () => T.set.camera.aspect < 1;
/** Does the stick do anything just now? */
const works = () => T.phase === "yard" ? !T.hooked : T.phase === "rope" ? T.intro <= 1.9 && !T.swing && !T.end : T.phase === "round" ? !T.end : T.phase === "ground" ? T.film <= 0 && (T.mood === "wait" || T.mood === "comes") : T.hands === "wrestle";
function tick(dt, Pr) {
    if (T.slow > 0) { T.slow -= dt; dt *= 0.3; } T.t += dt; T.shake = Math.max(0, (T.shake || 0) - dt * 0.25); T.S.update(dt); T.S.mirel.update(dt, { sit: T.S.sits });
    if (T.phase === "yard") yard(dt, Pr); else if (T.phase === "rope") rope(dt, Pr); else if (T.phase === "round") round(dt); else if (T.phase === "ground") ground(dt); else lamp(dt, Pr); if (T) thumbs.stick(works() ? "on" : "off");
}

// ────────────────────────────── 0 · by the car ──────────────────────────────
function yardIn() {
    const S = T.S, o = T.lulu.obj, [cx, cz] = DIM.car; T.phase = "yard"; T.straps = 2; T.hooked = false; T.ht = 0; T.none = T.slack = 0; const l = T.load = P.load(); l.traverse(q => { if (q.isMesh) T.set.own(q.geometry, q.material); }); l.position.set(0, 0.98, -1.5); S.car.add(l); T.set.add(o); o.position.set(cx + 0.4, 0.05, cz + 2.1); o.rotation.y = -Math.PI / 2;
    const r = T.hang = new THREE.Group(); for (const x of [-0.12, 0.12]) r.add(P.cyl(0.028, 0.028, DIM.pivot - 1.4, "#d8c9a0", x, (DIM.pivot + 1.4) / 2 - 0.2, 0, 6)); r.add(P.box(0.2, 0.3, 0.1, "#b98d3e", 0, 1.3, 0)); r.position.x = DIM.px; r.traverse(q => { if (q.isMesh) T.set.own(q.geometry, q.material); }); T.set.add(r);
    const w = T.fill = new THREE.PointLight("#ffc98a", 20, 17, 1.4); w.position.set(cx - 2.6, 3.1, cz + 3.2); T.set.add(w); S.next = 1.6; S.sound.at("yard"); T.ears = X.rope(S.sound.M);
}
function yard(dt, Pr) {
    const S = T.S, o = T.lulu.obj, t9 = tall(), [cx, cz] = DIM.car, who = talk.speaking(); T.ht += dt; S.wind = 0.25 + 0.2 * Math.sin(T.t * 0.7); T.hang.rotation.z = Math.sin(T.t * 0.9) * 0.012; const act = Pr.interact || Pr.confirm; T.none = act || Math.hypot(input.moveX || 0, input.moveY || 0) > 0.15 ? 0 : T.none + dt; T.slack += dt; const herself = !T.hooked && !who && (T.none > ALONE.none || T.slack > ALONE.slack); if (herself) { const p = o.position, w = p.z > cz + 1.5 ? [cx - 2.6, cz + 1.6] : Math.abs(p.x - cx) < 3 ? [cx + (p.x < cx ? -3.1 : 3.1), p.z] : [p.x, cz + 1.7]; T.spd = stepTo(o, w[0], w[1], 1.5, 0.02, dt); }          // (round the car, not through it)
    else steer(dt, !T.hooked); T.lulu.update(dt, { walk: T.spd, talk: who === "lulu", wind: 2 + S.wind * 5 });
    const bx = cx - 2.75, d = Math.hypot(o.position.x - bx, o.position.z - cz), p = o.position; lens(cx - (t9 ? 0.6 : 0.4) + (p.x - cx) * 0.45, t9 ? 1.5 : 1.35, Math.max(cz + (t9 ? 9.2 : 6.4), p.z + 3.4), cx - (t9 ? 1.9 : 3.1) + (p.x - cx) * 0.3, t9 ? 5.6 : 3.7, cz - 4, t9 ? 80 : 64, dt, 2.4);
    T.near = !T.hooked && d < 1.9 ? [T.straps ? DO.strap : DO.hook, () => { turnTo(o, Math.atan2(bx + 1.3 - p.x, cz - p.z), 1); T.lulu.act("reach"); if (!herself) T.slack = 0; if (T.straps) { T.straps--; T.load.getObjectByName("strap" + T.straps).visible = false; T.ears.strap(); rumble(0.3, 0.5, 120, true); } else { T.hooked = true; T.ears.hook(); rumble(0.5, 0.4, 150, true); } }] : null;
    H.prompt(ctx.paused || !T.near ? "" : `${glyph("interact")} ${T.near[0]}`); if (T.near && (act || herself && !T.spd && T.t - (T.did0 || 0) > ALONE.every)) { const f = T.near[1]; T.did0 = T.t; H.prompt(""); f(); }
}

// ────────────────────────────── 1 · up the outside ──────────────────────────────
function ropeIn() {
    faces(T.S.set.camera, T.lulu);
    { const Q = T.lulu.def.poses; Q.kick = Q.kick || { ...Q.sit, fL: [0.09, 0.30, 0.60, 0.05, -0.3], fR: [-0.09, 0.20, 0.62, -0.05, -0.3] }; }      // (feet out, for the wall)
    T.S.sound.at("rope"); if (!T.ears) T.ears = X.rope(T.S.sound.M); const S = T.S, g = T.rig = new THREE.Group(), own = o => { o.traverse(q => { if (q.isMesh) T.set.own(q.geometry, q.material); }); return o; }, wood = P.M("#a5814f", { roughness: 0.6 }), dark = P.M("#7d5e36", { roughness: 0.6 }), line = P.M("#d8c9a0", { roughness: 0.8 });
    g.add(own(P.box(1.5, 0.52, 0.86, wood, 0, -0.27, 0))); for (const y of [-0.05, -0.49]) g.add(own(P.box(1.56, 0.08, 0.92, dark, 0, y, 0))); for (const x of [-0.73, 0.73]) g.add(own(P.box(0.09, 0.5, 0.92, dark, x, -0.27, 0)));
    const b = T.bulb = own(P.bulb()); b.scale.setScalar(0.98); b.position.set(0.36, 0, -0.06); g.add(b);
    const HK = 2.35; for (const [x, z] of [[-0.72, -0.4], [0.72, -0.4], [-0.72, 0.4], [0.72, 0.4]]) { const l = Math.hypot(x, z, HK), c = own(P.cyl(0.018, 0.018, l, line, 0, 0, 0, 6)); c.position.set(x / 2, HK / 2, z / 2); c.quaternion.setFromUnitVectors(UP, _a.set(-x / l, HK / l, -z / l)); g.add(c); } g.add(own(P.cyl(0.05, 0.05, 0.16, P.M("#b98d3e", { metalness: 0.5, roughness: 0.4 }), 0, HK, 0, 10)));
    const o = T.lulu.obj; o.scale.setScalar(1); o.rotation.set(0, 0, 0); o.position.set(-0.34, -0.36, 0.1); g.add(o); T.HK = HK;
    // a little storm lamp on the crate: she's the one warm thing out there
    const l = own(P.box(0.13, 0.19, 0.13, new THREE.MeshBasicMaterial({ color: "#ffd48a" }), 0.66, 0.1, 0.36)); l.castShadow = false; g.add(l, own(P.box(0.16, 0.03, 0.16, "#2b2f37", 0.66, 0.21, 0.36))); T.warm = new THREE.PointLight("#ffbf70", 9, 11, 1.5); T.warm.position.set(0.5, 0.55, 1.15); g.add(T.warm); T.glow = new THREE.PointLight("#fff1cf", 0, 60, 1.1); T.glow.position.set(0.36, 1.2, 0); g.add(T.glow);
    T.line = own(P.cyl(0.026, 0.026, 1, line, 0, 0, 0, 7)); T.line.castShadow = false; T.set.add(g, T.line); T.tail = own(P.cyl(0.018, 0.018, 1, line, 0, 0, 0, 6)); T.tail.castShadow = false; T.set.add(T.tail);
    Object.assign(T, { y: Math.max(ROPE.from, facts().climb || 0), pend: 0, sx: 0, vx: 0, sz: 0, yaw: 0.1, wantYaw: 0.1, last: 0, lastT: -9, idle: 0, good: 0, armL: 0, armR: 0, gust: null, did: {}, winT: 0, pulls: 0, intro: 3.4, ex: 0, swing: null });
    for (const k of ROPE.gusts) if (T.y > k) T.did["g" + k] = 1; if (T.y > ROPE.wave) T.did.wave = 1; if (T.y > ROPE.swing) T.did.swing = 1; if (T.y > ROPE.from + 1) T.intro = 0;
    S.next = 99; T.first = 0.28; T.ember = 0; T.lampBox = l; if (T.y < ROPE.bird) { const b = T.bird = P.gull(); b.obj.traverse(q => { if (q.isMesh) T.set.own(q.geometry, q.material); }); b.t = -1; b.obj.visible = false; T.set.add(b.obj); }
}
/** Somebody who comes along for a while: sits down on the storm lamp, looks at her, holds on in the gust, has a look at the window, and leaves when the wave comes. */
function bird(dt) {
    const b = T.bird; if (!b) return; if (b.t < 0) { if (T.y < ROPE.bird || T.gust) return; b.t = 0; b.obj.visible = true; T.ears.gull("in"); } b.t += dt; const o = b.obj, seat = T.rig.localToWorld(_a.set(0.66, 0.225, 0.36)), yaw = T.yaw;
    if (T.wave != null || T.swing || b.off) { if (!b.off) { b.off = 1e-3; T.ears.gull("off"); } b.off += dt; b.flap(b.t); o.position.x += dt * (1.6 + b.off * 2.4); o.position.y += dt * (1.5 + b.off); o.position.z += dt * (0.6 - b.off * 2.6); o.rotation.set(-0.25, 1.9, 0); if (b.off > 3) { o.removeFromParent(); T.bird = null; } return; }
    if (b.t < 1.7) { const k = ease(b.t / 1.7); o.position.set(seat.x + (1 - k) * 4.6, seat.y + Math.sin(k * Math.PI) * 0.5 + (1 - k) * 1.3, seat.z + (1 - k) * 1.4); o.rotation.set(-0.2 * k, lerp(-1.5, -0.5, k), 0); b.flap(b.t); return; }
    if (!b.sat) { b.sat = 1; T.ears.gull("sits"); T.vx += 0.12; } if (!b.said && b.t > 5 && T.idle > 2.2) { b.said = 1; T.ears.gull("call"); } const g = T.gust ? Math.min(1, T.gust.t) : 0; b.k = lerp(b.k || 0, g, Math.min(1, dt * 7)); b.sit(b.k * (0.8 + 0.2 * Math.sin(b.t * 31))); o.position.copy(seat); const look = T.winK > 0.4 ? -2.2 : Math.sin(b.t * 0.9) > 0.35 ? -1.35 : 0.15; b.y = lerp(b.y == null ? -0.5 : b.y, look, Math.min(1, dt * 5)); o.rotation.set(b.k * -0.35, yaw + b.y, g * 0.3 * Math.sin(b.t * 9));
}
/** One arm: side −1 / +1 (left / right as one sees it). */
function pull(side, easy = 1) {
    const since = T.t - T.lastT, same = side === T.last; T.idle = 0; T.pulls++; if (T.gust && T.gust.t > ROPE.warn * 0.6 || T.swing) { T.pend -= T.swing ? 0 : 0.3; T.good = 0; T.ears.slip(1, side); rumble(0.15, 0.7, 180); T.lastT = T.t; T.last = side; T[side < 0 ? "armL" : "armR"] = 0.35; return; }
    const early = since < ROPE.soon, worth = same ? ROPE.same : early ? ROPE.early : easy * (S_dark() ? ROPE.dark : ROPE.pull) * (since < ROPE.late ? 1 + Math.min(4, T.good) * 0.055 : 0.92); T.good = same || early ? 0 : since < ROPE.late ? T.good + 1 : 0; T.pend += worth; T.last = side; T.lastT = T.t; if (S_dark() && !same) { T.ember = Math.min(1, T.ember + (early ? 0.05 : 0.17 + Math.min(4, T.good) * 0.03)); } T[side < 0 ? "armL" : "armR"] = 1; T.vx += side * 0.13;
    if (same || early) { T.ears.slip(0.3, side); rumble(0.1, 0.25, 60); } else { T.ears.pull(side, T.good); rumble(0.5, 0.15, 110); }
}
/** After the lightning there's nothing left but the rope, and a little fire in the wire: it lives on her pulling. */
const S_dark = () => T.S.dark > 0.3;
function rope(dt, Pr) {
    const S = T.S, x = input.moveX || 0, act = !!(Pr.interact || Pr.confirm); let p = 0, press = act; if (T.first > 0 && (T.first -= dt) <= 0) S.strike(-70, -230, 0.6);
    if (Math.abs(x) < 0.3) T.edge = 0; else if (Math.abs(x) > 0.5 && T.edge !== Math.sign(x)) { T.edge = Math.sign(x); p = T.edge; } if (T.taps) { p = T.taps; T.taps = 0; press = true; } if (p > 0) press = true;
    // (✋ is one pull with whichever hand is free; whatever is held down, the stick to any side, ✋, a finger, goes on pulling hand over hand, slower. In the wind she holds on)
    const held = Math.hypot(x, input.moveY || 0) > 0.5 || input.interactHeld || !!(T.fingers && T.fingers.size); let easy = 1; if (!T.gust && !T.swing && !T.kick) { if (act && !p) p = -T.last || 1; if (!p && T.t - T.lastT > ROPE.held && T.intro <= 0 && held) { p = -T.last || 1; easy = ROPE.easy; } }
    if (T.intro > 0) { T.intro -= dt; if (T.intro < 1.9 && p) T.intro = 0; else p = 0; }
    const wall = wallR(T.y + 0.4), gap = DIM.px + T.sx - 0.98 - wall, L = DIM.pivot - T.HK - T.y; T.idle += dt; T.gap = gap;
    // the wall comes: feet first, and off again
    if (held && gap < 0.6) press = true;      // (a hand that's down has her feet up as well, only later)
    if (press && !T.kick && T.vx < -0.25 && gap < 1.25 && (T.gust || gap < 0.5)) { T.kick = 0.5; T.vx = 3.1; T.pend += 1.15; T.slow = 0.13; T.shake = 0.05; p = 0; T.good = 2; T.did.kick = 1; T.ears.kick(); rumble(0.9, 0.5, 160, true); T.lastT = T.t; T.idle = 0; if (T.gust) T.gust.t = 99; }
    if (T.kick > 0) T.kick = Math.max(0, T.kick - dt); if (p && !T.kick) pull(p, easy);
    // gusts
    for (const k of ROPE.gusts) if (!T.gust && !T.swing && T.y > k && !T.did["g" + k]) { T.did["g" + k] = 1; T.gust = { t: 0 }; S.sound.gust(0.4); }
    let wind = 0.1 + 0.08 * Math.sin(T.t * 0.9), lean = clamp(x, -1, 1); if (T.gust) { const g = T.gust; g.t += dt; const k = g.t < ROPE.warn ? ease(g.t / ROPE.warn) * 0.75 : g.t < ROPE.warn + ROPE.gust ? 1 : Math.max(0, 1 - (g.t - ROPE.warn - ROPE.gust) / 0.7); wind = Math.max(wind, k); if (g.t > ROPE.warn) T.vx -= dt * k * (3.3 - Math.max(0, lean) * 2.1); if (k > 0.9) T.shake = Math.max(T.shake, 0.012); if (g.t > ROPE.warn + ROPE.gust + 0.7) T.gust = null; }
    // the lit window: the rope hangs near the wall there
    const W0 = S.WIN, wy = T.y + 0.75 - W0.y, atWin = clamp(1.5 - Math.abs(wy) / 0.95, 0, 1); T.winK = lerp(T.winK || 0, T.swing || T.gust ? 0 : ease(atWin), 1 - Math.exp(-dt * 2.4)); if (atWin > 0.6 && !T.gust) { T.winT += dt; if (T.winT > 3.2 && T.idle > 1.6 && !facts().crate) { facts().crate = 1; talk.say("hello"); talk.say("inthere"); } }
    // up: heavy, in heaves; she sinks a little on the rope between two pulls
    const vy = T.pend * 4.6; T.y += vy * dt; T.pend -= vy * dt; if (T.idle > 0.8 && T.idle < 1.6) T.y -= dt * 0.05; if (T.idle > ROPE.idle && !T.swing) { T.y += dt * 0.34; T.vx += Math.sin(T.t * 1.3) * dt * 0.5; }
    const home = -T.winK * 0.75; T.vx += (-(9.8 / Math.max(3, L)) * (T.sx - home) - T.vx * (0.5 + T.winK * 1.2)) * dt; T.sx += T.vx * dt; if (gap < 0 && T.vx < 0) { const v = -T.vx; T.sx -= gap; T.vx = v * 0.32; if (v > 0.5) { T.ears.knock(v); rumble(0.6, 0.6, 140, true); T.shake = 0.05; T.pend -= Math.min(0.35, v * 0.16); } }
    if (T.y > (facts().climb || 0) + 2.5) facts().climb = Math.min(T.y, ROPE.top - 2);
    // the wave over the road
    if (!T.did.wave && T.y > ROPE.wave && !T.gust) { T.did.wave = 1; T.wave = 0; S.wave.visible = true; T.ears.wave(); } if (T.wave != null) { T.wave += dt; const w = T.wave, f = w < 3.1 ? lerp(-14, WASH, 1 - Math.pow(1 - w / 3.1, 1.7)) : lerp(WASH, -14, ease(Math.min(1, (w - 3.7) / 4.1))); S.U.uFront.value = w < 3.7 && w >= 3.1 ? WASH : f; if (w > 2.9 && !T.did.horn) { T.did.horn = 1; horn(); } if (w > 8.3) { T.wave = null; S.wave.visible = false; } }
    const waveK = T.waveK = lerp(T.waveK || 0, T.wave != null && T.wave < 6.3 ? 1 : 0, 1 - Math.exp(-dt * 2.6));
    // out over the sea
    if (!T.did.swing && T.y > ROPE.swing && (T.wave == null || T.wave > 6.3)) { T.wave = null; S.wave.visible = false; T.did.swing = 1; T.swing = { t: 0 }; T.pend = 0; T.gust = null; } let ax = 0; const sw = T.swing; if (sw) { sw.t += dt; const t = sw.t, top = 1.12; ax = t < 1.1 ? -0.1 * Math.sin(t / 1.1 * Math.PI) : t < 3.0 ? top * ease((t - 1.1) / 1.9) : t < 5.4 ? top + 0.04 * Math.sin((t - 3) * 2.6) : t < 7.4 ? lerp(top, -0.3, ease((t - 5.4) / 2)) : t < 9 ? lerp(-0.3, 0.12, ease((t - 7.4) / 1.6)) : lerp(0.12, 0, ease(Math.min(1, (t - 9) / 1.2))); S.windZ = t < 5 ? Math.min(1, t) : Math.max(0, 1 - (t - 5)); if (t > 2.75 && !sw.hit) { sw.hit = 1; const at = T.bulb.localToWorld(_b.set(0, 1.75, 0)).clone(); S.strike(at.x - 60, at.z - 190, 0.45, at); T.lit = 2.5; T.zap = 1; T.ember = 1; T.out = 1; T.shake = 0.12; rumble(1, 1, 420, true); T.ears.lit(); } if (t > 10.2) { T.swing = null; S.windZ = 0; T.idle = 0; } }
    S.dark = lerp(S.dark, T.out && T.lit < 0.3 ? 1 : 0, 1 - Math.exp(-dt * 1.6)); S.calm = 1 - S.dark * 0.55; T.ember = Math.max(T.out ? 0.1 : 0, T.ember - dt * (T.ember > 0.5 ? 0.13 : 0.07)); T.warm.intensity = 9 * (1 - S.dark); T.lampBox.material.color.setRGB(1, 0.66, 0.26).multiplyScalar(1 - 0.93 * (T.out ? 1 : 0));
    T.ears.update(dt, { vx: T.vx, win: T.winK, ember: T.ember, dark: S.dark }); T.ex = ax; S.wind = wind; const lit = T.lit > 0 ? (T.lit -= dt, Math.min(1, T.lit * 1.6) * (0.86 + 0.14 * Math.sin(T.t * 41))) : 0; { const g = T.bulb.getObjectByName("glass").material; g.emissive.set("#fff0c4"); g.emissiveIntensity = 0.05 + lit * 1.5 + S.flash * 0.25; g.opacity = 0.42 + lit * 0.55; const w = T.bulb.getObjectByName("wire").material; w.emissive.set("#ffcf70"); w.emissiveIntensity = lit * 8 + S.dark * T.ember * 6; T.glow.intensity = lit * 46 + S.dark * T.ember * 6.5; T.glow.color.set(lit > 0.02 ? "#fff1cf" : "#ff9a4d"); if (!lit && S.dark > 0.1) { g.emissive.set("#ff8a3a"); g.emissiveIntensity = S.dark * T.ember * 0.2; } }
    // where the rope's end is
    const len = DIM.pivot - 0.3 - (T.y + T.HK), l2 = len + T.HK, tz = Math.sin(T.t * 0.8) * 0.018 + ax * -1, tx = Math.asin(clamp(T.sx / l2, -0.5, 0.5)); _a.set(Math.sin(tx), -Math.cos(tx) * Math.cos(tz), Math.sin(tz) * Math.cos(tx)); const pv = _b.set(DIM.px, DIM.pivot - 0.3, 0), g = T.rig; g.position.copy(pv).addScaledVector(_a, l2);
    T.wantYaw = T.kick > 0 || T.gust && T.gust.t > ROPE.warn * 0.7 && gap < 2.2 ? -1.0 : sw && sw.t > 0.6 && sw.t < 7.6 ? 0.75 : T.winK > 0.4 ? -0.95 : 0.12 + Math.sin(T.t * 0.5) * 0.12; T.yaw += (T.wantYaw - T.yaw) * (1 - Math.exp(-dt * (T.gust ? 4.5 : 2.2))); g.quaternion.setFromUnitVectors(UP, _c.copy(_a).negate()).multiply(_q.setFromAxisAngle(UP, T.yaw));
    const hook = _c.copy(pv).addScaledVector(_a, len); T.line.position.copy(pv).add(hook).multiplyScalar(0.5); T.line.scale.y = len; T.line.quaternion.setFromUnitVectors(UP, _a); { const e = 5 + T.y * 0.1, h = g.localToWorld(_b.set(HAUL[0], 0.7, HAUL[1])), tx = DIM.px - 0.06, ty = DIM.pivot - 0.2, d = _a.set(tx - h.x, ty - h.y, -h.z).normalize(), l = (ty - h.y) / d.y + e; T.tail.scale.y = l; T.tail.position.set(tx, ty, 0).addScaledVector(d, -l / 2); T.tail.quaternion.setFromUnitVectors(UP, d); T.tail.visible = !sw; }
    S.U.uGlow.value.set(g.position.x, g.position.y + 1.2, g.position.z, lit * 2.2);
    arms(dt, hook, lean); bird(dt); // ── the lens ──
    const c = T.set.camera, t9 = tall(), X = g.position.x, Y = g.position.y; if (T.intro > 0) { const k = 1 - T.intro / 3.4; lens(t9 ? 9.4 : 10.4, 1.5 + k * 1.2, t9 ? 14.5 : 12.5, t9 ? 2.9 : 1.6, t9 ? 12.4 : 11.2, 0, t9 ? 74 : 62, dt, 30); }
    else if (sw && sw.t < 9.9) {
        const Z = g.position.z, t = sw.t, up = ease(clamp((t - 1.7) / 0.9, 0, 1)) * (1 - ease(clamp((t - 3.5) / 1.4, 0, 1))), k = ease(clamp((t - 6.3) / 0.9, 0, 1)) * (1 - ease(clamp((t - 9.4) / 0.5, 0, 1)));          // up: room above her for what comes down; k: near her, for her hand
        if (sw.was) for (const [i, d] of [X - sw.was[0], Y - sw.was[1], Z - sw.was[2]].entries()) { T.cam.setComponent(i, T.cam.getComponent(i) + d * k); T.look.setComponent(i, T.look.getComponent(i) + d * k); } sw.was = [X, Y, Z];          // (near her the lens swings along)
        _a.set(X + (t9 ? 2.5 : 3.9), Y + 0.15, Z + (t9 ? 6.2 : 4.7)).lerp(_b.set(X + (t9 ? 0.75 : 0.85), Y + 1.25, Z + (t9 ? 2.9 : 2.3)), k); _c.set(X - (t9 ? 0.1 : 1.5), Y + (t9 ? 0.5 : 0.75) + up * (t9 ? 2.6 : 1.7), Z - 1.4).lerp(_b.set(X - (t9 ? 0.2 : 0.35), Y + (t9 ? 0.85 : 0.95), Z), k); lens(_a.x, _a.y, _a.z, _c.x, _c.y, _c.z, lerp(t9 ? 74 : 62, t9 ? 56 : 46, k), dt, 4); T.roll = Math.sin(t * 0.9) * 0.08 * (1 - k);
    }
    else { T.roll = (T.roll || 0) * 0.95; const w = T.winK, v = waveK, bx = X * 0.5 + (t9 ? 2.2 : 2.9), by = Y - 0.55, bz = t9 ? 6.7 : 5.6; _a.set(bx, by, bz).lerp(_b.set(t9 ? 6.1 : 5.5, W0.y + 0.5, t9 ? 7.0 : 4.9), w).lerp(_b.set(X + 0.4, Y + 3.1, t9 ? -4.4 : -3.6), v); _c.set(X - (t9 ? 0.6 : 0.75), Y + 0.95, 0).lerp(_b.set(t9 ? 3.35 : 2.9, W0.y - 0.15, 1.0), w).lerp(_b.set(t9 ? 9.6 : 15.5, 0, t9 ? 20 : 25), v); const cx = _a.x, cy = _a.y, cz = _a.z; lens(cx, cy, cz, _c.x, _c.y, _c.z, lerp(t9 ? 66 : 54, t9 ? 80 : 60, Math.max(w, v)), dt, 3.4); }
    H.prompt(!ctx.paused && T.intro <= 0 && T.pulls < 4 && T.idle > 1.2 && !T.gust && !sw && T.wave == null ? moveSign() : "");
    if (!T.did.swing) T.y = Math.min(T.y, ROPE.swing + 0.6); if (T.y >= ROPE.top && !T.end) { T.end = 1; S.strike(60, -200, 0.5); fade(1, 0.35, "#eaf0ff").then(() => { facts().up = 1; if (T) { ropeOut(); lampIn(false); fade(0, 0.9, "#eaf0ff"); } }); }
}
const ropeOut = () => { T.rig.removeFromParent(); T.line.removeFromParent(); T.tail.removeFromParent(); T.S.windZ = 0; T.S.dark = 0; T.S.calm = 1; if (T.bird) { T.bird.obj.removeFromParent(); T.bird = null; } T.S.U.uGlow.value.w = 0; T.roll = 0; T.snap = true; };
/** Hand over hand: the hauling rope hangs in front of her, one hand goes up it and pulls it down past her lap while the other holds on. When she rests, one hand is on the bulb. Feet out when the wall comes. */
function arms(dt, hook, lean) {
    const p = T.lulu, o = p.obj, kick = T.wantYaw < -0.98; T.armL = Math.max(0, T.armL - dt / 0.5); T.armR = Math.max(0, T.armR - dt / 0.5); const heave = Math.max(T.armL, T.armR);
    o.rotation.z = lerp(o.rotation.z, (T.gust ? -lean * 0.3 : 0), 0.12); o.rotation.x = lerp(o.rotation.x, kick ? -0.22 : heave * 0.16, 0.2); o.rotation.y = lerp(o.rotation.y, kick ? -0.45 : 0, 0.15);
    p.pose(kick ? "kick" : "sit", 0.22); p.update(dt, { sit: true, mood: T.eyes ? "surprised" : T.gust || T.swing ? "scared" : T.kick > 0 ? "strain" : "calm", wind: [-2 - T.S.wind * 9, 0, 1 - T.S.windZ * 9] });
    T.zap = Math.max(0, (T.zap || 0) - dt / 11); p.charge = ease(Math.min(1, T.zap * 2.2));          // (her hair, after that: on end, and slowly down again)
    const hold = (left, x, y, z) => { T.rig.localToWorld(_b.set(x, y, z)); p.hand = { x: _b.x, y: _b.y, z: _b.z, w: 1, left }; p.reachOut(); }, grip = (left, y) => hold(left, HAUL[0] + (left ? 0.02 : -0.02), y, HAUL[1]), way = k => 1.10 - ease(Math.min(1, (1 - k) * 1.3)) * 0.82;
    // (side −1 is her right hand: one sees her from the front)
    T.hold = lerp(T.hold == null ? 0 : T.hold, T.idle > 1.6 && !T.gust && !T.swing && !kick ? 1 : 0, 1 - Math.exp(-dt * 5));
    if (T.swing) { hold(false, -0.47, 0.85, 0.26); const k = palm(T.swing.t); hold(true, lerp(0.1, HAND[0], k), lerp(0.62, HAND[1], k), lerp(0.3, HAND[2], k)); p.look(k > 0.2 ? _b.clone().setY(_b.y - 0.3) : null); p.hand = null; T.eyes = k > 0.2; return; } if (T.eyes) { T.eyes = false; p.look(null); }      // (out there: the sling, and the bulb)
    grip(false, T.armL > 0 ? way(T.armL) : 0.62); if (T.hold > 0.5) hold(true, 0.1, 0.72, 0.24); else grip(true, T.armR > 0 ? way(T.armR) : 0.44); p.hand = null;
}
/** Out there, after the lightning: she lets go of the bulb and has a look at her own hand. How far it is up, t seconds after the rope began to swing. */
const HAND = [0.04, 0.58, 0.72], palm = t => ease(clamp((t - 6.5) / 0.5, 0, 1)) * (1 - ease(clamp((t - 9.3) / 0.5, 0, 1)));
/** How far the wave comes: over the road, round her tires, not over her headlights. */
const WASH = 35;
const HAUL = [-0.51, 0.45];      // where the hauling rope passes her, in the crate's own metres
/** Long, short, short, from the car down there. */
function horn() { T.ears.horn(); }

// ────────────────────────────── 2 · the bulb ──────────────────────────────
function lampIn(done) {
    faces(T.S.set.camera);
    T.phase = "lamp"; if (T.ears) T.ears.end(); T.S.sound.at("lamp"); fetchSounds("lamp"); T.lamp = X.lamp(T.S.sound); T.tune = X.tune(T.S.sound.M); T.hands = null; T.ht = 0; T.snap = true; const top = T.top = new THREE.Group(); top.position.y = G; T.set.add(top); const own = o => { o.traverse(q => { if (q.isMesh) T.set.own(q.geometry, q.material); }); return o; };
    top.add(own(P.cyl(2.42, 2.42, 0.06, "#565d68", 0, 0.03, 0, 40)), own(P.cyl(0.46, 0.6, 0.5, "#3a4048", 0, 0.28, 0, 28)), own(P.cyl(0.33, 0.33, 0.12, P.M("#b98d3e", { metalness: 0.5, roughness: 0.4 }), 0, 0.57, 0, 24)));
    // the head that turns: a brass mirror behind the bulb, and a bar to lean on
    const h = T.head = new THREE.Group(), mir = new THREE.Mesh(new THREE.SphereGeometry(0.98, 28, 16, Math.PI, Math.PI, 0.55, 1.5), P.M("#c89a45", { metalness: 0.75, roughness: 0.28, side: THREE.DoubleSide })); mir.position.y = 1.72; h.add(own(mir)); const bar = P.cyl(0.035, 0.035, 2.5, "#2b2f37", 0, 1.02, -1.2, 10); bar.rotation.z = Math.PI / 2; h.add(own(bar)); for (const s of [-1, 1]) h.add(own(P.box(0.06, 0.9, 0.06, "#2b2f37", s * 0.5, 0.98, -0.95))); top.add(h);
    T.old = own(P.bulb(true)); T.old.scale.setScalar(0.92); T.old.position.y = 0.5; top.add(T.old); T.fresh = own(P.bulb(false)); T.fresh.scale.setScalar(0.92); T.fresh.position.set(1.15, 0.06, 0.55); top.add(T.fresh);
    const w = T.lampL = new THREE.PointLight("#ffc07a", 7, 7, 1.5); w.position.set(-0.9, 2.3, 1.3); top.add(w); const o = T.lulu.obj; o.removeFromParent(); o.rotation.set(0, 0, 0); o.scale.setScalar(1); T.set.add(o); o.position.set(0.72, G + 0.06, 0.1); o.rotation.y = -Math.PI / 2; T.a = -Math.PI / 2; T.om = 0; T.dir = -1; T.S.next = 5; T.S.calm = 0.75; T.shake = 0;
    if (done) { shelve(); T.fresh.position.set(0, 0.4, 0); T.fresh.rotation.y = 2.6; T.hands = "done"; roundIn(); }
}
const headY = a => Math.PI / 2 - a, shelve = () => { T.old.position.set(1.5, 0.52, -1.35); T.old.rotation.set(0, 0.5, 1.5); };      // (the mirror stands behind the bulb, the light goes the other way)
/** At the lamp: she stands on one side of it, the lens on the other, both hands in the picture, the sea behind. */
function close(dt) { const o = T.lulu.obj, t9 = tall(); o.position.lerp(_a.set(0.8, G + 0.06, 0.12), Math.min(1, dt * 6)); turnTo(o, -Math.PI / 2 + 0.12, dt * 8); lens(t9 ? -0.95 : -0.55, G + 1.72, t9 ? 2.12 : 2.0, 0.24, G + (t9 ? 1.12 : 1.1), -0.05, t9 ? 74 : 60, dt, 4); }
function hug(v) { const p = T.lulu, at = T.fresh.position; for (const left of [true, false]) { p.hand = { x: at.x + 0.2, y: G + at.y + v, z: at.z + (left ? -0.36 : 0.36), w: 1, left }; p.reachOut(); } p.hand = null; }
function lamp(dt, Pr) {
    const use = !!(Pr.interact || Pr.confirm), o = T.lulu.obj; let hot = null; T.ht += dt; close(dt);
    if (!T.hands) { T.lulu.update(dt, {}); if (T.ht > 0.7) hot = [DO.old, () => { T.hands = "old"; T.ht = 0; T.lamp.old(); }]; }
    else if (T.hands === "old") { const k = clamp(T.ht / 1.3, 0, 1), e = ease(clamp((T.ht - 1.3) / 1.0, 0, 1)); T.old.rotation.y = k * 7; T.old.position.set(e * 1.5, 0.5 + k * 0.12 + Math.sin(e * Math.PI) * 0.55 - e * 0.1, -e * 1.35); T.old.rotation.z = e * 1.5; T.lulu.update(dt, {}); if (e < 0.9) { const a = T.old.position; for (const left of [true, false]) { T.lulu.hand = { x: a.x + 0.2, y: G + a.y + 0.8, z: a.z + (left ? -0.3 : 0.3), w: 1 - e, left }; T.lulu.reachOut(); } T.lulu.hand = null; } if (e >= 1) { shelve(); T.lamp.down(); T.hands = "seat"; T.ht = 0; } }
    else if (T.hands === "seat") { const k = ease(clamp((T.ht - 0.25) / 1.15, 0, 1)); T.fresh.position.set(lerp(1.15, 0, k), lerp(0.06, 0.62, k) + Math.sin(k * Math.PI) * 0.42, lerp(0.55, 0, k)); T.fresh.rotation.z = Math.sin(k * Math.PI) * -0.16; T.lulu.update(dt, {}); hug(0.9); if (k >= 1) seat(); }
    else if (T.hands === "wrestle") { wrestle(dt, Pr); hug(0.86); }
    else if (T.hands === "click") { T.lulu.update(dt, {}); hug(0.86); const g = T.fresh.getObjectByName("glass").material, k = clamp((T.ht - 0.55) / 0.5, 0, 1); g.emissive.set("#fff3cf"); g.emissiveIntensity = k * 3; g.opacity = 0.5 + k * 0.5; if (T.ht > 0.5 && !T.hum) { T.hum = 1; T.lamp.lit(); facts().bulb = 1; } if (T.ht > 1.0) roundIn(); }
    T.near = hot; H.prompt(ctx.paused ? "" : hot ? `${glyph("interact")} ${hot[0]}` : ""); if (hot && (use || T.ht > ALONE.none)) { T.near = null; H.prompt(""); hot[1](); }
}
function seat() { T.hands = "wrestle"; T.fresh.position.set(0, 0.62, 0); T.fresh.rotation.set(0, 0, 0); T.st = { depth: 0, turn: 0, shown: 0, stay: 0, tries: 0, bad: 0, downs: 0, t: 0, none: 0, called: 0, callT: 0, jig: 0, sq: 0, hop: 0, edge: 0, notch: 0, spark: 0 }; T.lamp.seat(); rumble(0.7, 0.5, 220, true); }
/** PUSH, THEN LEFT. The stick is her arms: away from her or toward her leans on it, left turns it, and slantwise is both; ✋ leans, a tap at a time or held; a finger on the picture does the same.
 *  What's done stays done: it stays down a good while, and what's turned is turned. The wire says how far it is: dark, a spark when it's down, brighter with every notch. The wrong thing: it hops and clanks, and the wire is dark. */
function wrestle(dt, Pr) {
    const s = T.st, B = BULB, g = T.fresh, x = input.moveX || 0, y = input.moveY || 0, much = v => clamp((v - B.from) / (0.36 - B.from), 0, 1), dx = input.lookDX || 0, dy = Math.abs(input.lookDY || 0), tap = !!(Pr.interact || Pr.confirm); s.t += dt; s.callT -= dt; s.sq -= dt;
    let lean = input.interactHeld ? 1 : much(Math.abs(y)), left = much(-x), right = much(x), flick = 0; const side = left > 0 ? -1 : right > 0 ? 1 : 0; if (side !== s.edge) { s.edge = side; if (side < 0) flick = B.flick; }
    const busy = lean > 0 || side || tap || Math.abs(dx) + dy > 0.004; s.none = busy ? 0 : s.none + dt; const sure = s.t > B.sure && (busy || given()) || s.none > B.alone; if (sure) { lean = 1; left = Math.max(left, right, tap ? 1 : 0.6); right = 0; if (tap) flick = 0.2; }
    // (the hand button has no left. Pressing on a bulb that's down already is a try, too; and once she has been told, it means left)
    if (tap && s.depth >= 1 && !side && !sure) { if (s.told && s.t > s.told) flick = B.told; else s.tries += 0.5; } if (s.told && s.t > s.told && s.depth >= 1 && input.interactHeld && !tap) left = Math.max(left, B.hold);
    // down
    const was = s.depth; s.depth = Math.min(1, s.depth + lean * dt / B.push + (tap ? B.tap : 0) + dy * 1.3); if (s.depth >= 1) { if (was < 1) { s.downs++; s.spark = 1; T.lamp.pushed(); rumble(0.8, 0.3, 130, true); } if (lean || tap || was < 1) s.stay = B.stay; }
    const down = s.depth > 0.35, more = left * dt / B.turn + flick + Math.max(0, -dx) * 0.55;
    if (down && more > 0) {
        s.turn = Math.min(1, s.turn + more); s.stay = Math.max(s.stay, B.stay * 0.6); s.bad = 0; T.lamp.turning(dt, s.turn); if (s.sq < 0) { s.sq = 0.2; rumble(0.25, 0.45, 90); } const n = Math.floor(s.turn * 6); if (n > s.notch) { s.notch = n; s.spark = 1; }
    } else if (side) { s.bad += dt; if (s.sq < 0) { s.sq = 0.34; s.hop = 1; T.lamp.wrong(); rumble(0.1, 0.4, 70); } if (s.bad > 0.3 && !s.counted) { s.counted = true; s.tries++; } } else { s.bad = 0; s.counted = false; }
    if ((s.stay -= dt) < 0 && !lean) s.depth = Math.max(0, s.depth - dt * (was >= 1 || s.up ? B.give : 0.55)); s.up = s.stay < 0 && s.depth < 1 && s.downs > 0;
    onward(s.depth + s.turn * 9, 0.02);
    // what one sees
    s.hop = Math.max(0, s.hop - dt * 3.4); s.spark = Math.max(0, s.spark - dt * 2.2); s.shown += (s.turn - s.shown) * (1 - Math.exp(-dt * 14)); const wrong = side && s.bad > 0, jig = wrong ? Math.sin(s.t * 26) * 0.06 * side : 0; s.jig += (jig - s.jig) * Math.min(1, dt * 22);
    g.position.y = 0.62 - s.depth * 0.17 - s.shown * 0.05 + Math.sin(s.hop * Math.PI) * 0.06 * (1 - s.depth * 0.6); g.rotation.y = s.shown * 2.6 + s.jig; g.rotation.z = -x * 0.07 * (1 - s.depth) + s.jig * 0.5; g.rotation.x = -y * 0.04 * (1 - s.depth);
    { const k = wrong ? 0 : s.depth > 0.9 ? 0.16 + 0.84 * s.shown : 0.45 * s.shown, f = k * (0.82 + 0.18 * Math.sin(s.t * (31 - 14 * s.shown)) * Math.sin(s.t * 7.3)) + s.spark * 0.22 * (wrong ? 0 : 1); s.lit = lerp(s.lit || 0, f, 1 - Math.exp(-dt * 16)); const w = g.getObjectByName("wire").material, q = g.getObjectByName("glass").material; w.emissive.set("#ffb050"); w.emissiveIntensity = s.lit * 9; q.emissive.set("#ff9a45"); q.emissiveIntensity = s.lit * 0.75; T.lampL.intensity = 7 + s.lit * 9; }
    const o = T.lulu.obj; o.rotation.x = 0.06 + s.depth * 0.2; T.lulu.update(dt, { mood: lean > 0 || more > 0 ? "strain" : "calm" }); T.wob = x;
    // from down there: the one half of it, and if that wasn't enough, the other
    if (s.callT <= 0 && s.turn < 0.95 && talk.idle()) { if (!s.called ? s.tries >= B.tries || s.t > B.first : more <= 0) { const other = s.called % 2 === 1; s.called++; if (other) { talk.say("thenleft"); s.told = s.told || s.t + 0.6; } else talk.say("push"); s.callT = other ? B.every : s.downs ? 1.8 : B.then; } }
    if (s.turn >= 1) { T.hands = "click"; T.ht = 0; o.rotation.x = 0; s.depth = 1; g.position.y = 0.4; g.rotation.set(0, 2.6, 0); T.lampL.intensity = 7; T.lamp.click(); rumble(1, 0.6, 180, true); T.clicked = true; }
}
// ────────────────────────────── 3 · once round ──────────────────────────────
function roundIn() { T.phase = "round"; T.hands = "round"; T.ht = 0; T.k = 0; T.idleR = 0; T.lit = 0; T.seen = 0; T.end = 0; T.fov = T.set.camera.fov; T.S.next = 99; T.S.calm = 0.5; const g = T.fresh.getObjectByName("glass").material; g.emissive.set("#fff3cf"); g.emissiveIntensity = 3; g.opacity = 1; T.S.seat(false); for (const o of T.S.top) o.visible = false; T.S.mirel.obj.visible = true; T.lamp.first(); T.lampL.intensity = 12; T.lampL.distance = 11; T.lampL.position.set(0, 3.1, 0); }
function round(dt) {
    const S = T.S, x = input.moveX || 0, y = -(input.moveY || 0), o = T.lulu.obj, t9 = tall(); T.k = Math.min(1, T.k + dt * 1.6); T.ht += dt; let want = Math.abs(x) > 0.2 ? x : y > 0.35 ? T.dir * y : input.interactHeld ? T.dir : 0; if (T.end || T.ht < 0.8) want = 0; T.press = input.interactHeld ? (T.press || 0) + dt : 0; const hers = Math.abs(x) > 0.2 || y > 0.35 || T.press > 0.5; if (want) T.dir = Math.sign(want); if (want && hers) { T.idleR = 0; T.herself = false; } else if ((T.idleR += dt) > ROUND.after && T.called) T.herself = true;          /* (a tap of ✋ turns it a finger's breadth: whoever tapped at every sign set the help back each time) */ if (T.herself && !T.end) want = T.dir * 0.85;          // (called once, and still nobody's hand: then she walks it round by herself)
    if (want && !T.end) onward();
    // heavy: it takes a moment to come, and it stops where she stops
    T.om += (want * ROUND.speed - T.om) * (1 - Math.exp(-dt * (want ? ROUND.heavy : 3.4))); if (T.end === 2) T.om = lerp(T.om, 0.5 * T.dir, Math.min(1, dt * 1.2)); T.a += T.om * dt; if (Math.abs(T.om) > 0.08 && (T.creak = (T.creak || 0) - dt * Math.abs(T.om)) < 0) { T.creak = 0.17; if (!T.end) rumble(0.2, 0.12, 70); } T.lamp.round(dt, T.om);
    S.aim(T.a, T.k); T.head.rotation.y = headY(T.a); T.fresh.position.set(0, 0.4, 0);
    // Midwood, a piece at a time
    const seg = S.U.uSeg.value, N = DIM.segs; let on = 0; T.want = T.want || new Uint8Array(N); for (let i = 0; i < N; i++) { const a = DIM.townA + ((i + 0.5) / N - 0.5) * 2 * DIM.townW, d = Math.abs(Math.atan2(Math.sin(T.a - a), Math.cos(T.a - a))); if (d < 0.05 && T.k > 0.8 && !T.want[i]) { T.want[i] = 1; T.tune.window(); } if (T.want[i]) { on++; seg[i] = Math.min(1, seg[i] + dt * 1.8); } } T.town = on;
    const m = S.mirel.obj.position, cp = S.far ? [m.x, m.z] : DIM.car, her = Math.atan2(S.her[1], S.her[0]), off = Math.abs(Math.atan2(Math.sin(T.a - her), Math.cos(T.a - her)));
    if (!T.end && on >= N - 1 && off < 0.07) { T.end = 1; T.ht = 0; T.tune.her(); } if (T.end === 1) { T.om *= Math.exp(-dt * 5); T.a += Math.atan2(Math.sin(her - T.a), Math.cos(her - T.a)) * Math.min(1, dt * 2); if (T.ht > 3.0) { T.end = 2; T.ht = 0; T.lamp.motor(); rumble(0.7, 0.3, 600, true); } } if (T.end === 2 && T.ht > 2.3) return leave();
    if (!T.end && !T.herself && T.idleR > ROUND.idle) { T.idleR = 0; T.called = true; talk.say("around"); }
    // she walks it round: her shoulder to the bar, on the side it goes away from
    const dx = Math.cos(T.a), dz = Math.sin(T.a), rx = -dz, rz = dx; T.side = lerp(T.side == null ? -T.dir : T.side, -T.dir, 1 - Math.exp(-dt * 4)); const bk = 1.55, sd = T.side * 0.72; o.position.set(-dx * bk + rx * sd, G + 0.06, -dz * bk + rz * sd); const fy = Math.atan2(rx * T.dir - dx * -0.35, rz * T.dir - dz * -0.35); turnTo(o, T.end ? Math.atan2(dx, dz) : fy, dt * 8); o.rotation.x = lerp(o.rotation.x, T.end ? 0 : Math.min(0.32, Math.abs(want) * 0.34), 0.1); T.lulu.pose(T.end ? "stand" : "push"); T.lulu.update(dt, { walk: T.end ? 0 : Math.abs(T.om) * 2.6, mood: Math.abs(T.om) > 0.2 && !T.end ? "strain" : "calm" });
    if (!T.end) { for (const left of [true, false]) { T.lulu.hand = { x: -dx * 1.2 + rx * (T.side * (left ? 0.28 : 0.5)), y: G + 1.04, z: -dz * 1.2 + rz * (T.side * (left ? 0.28 : 0.5)), w: 0.95, left }; T.lulu.reachOut(); } T.lulu.hand = null; }
    // the lens goes with the light, and comes down with it to the car
    const dn = S.dip, z = T.end ? 1 : 0; T.zoom = lerp(T.zoom || 0, z, 1 - Math.exp(-dt * 1.1)); const nt = Math.exp(-Math.pow(Math.atan2(Math.sin(T.a - DIM.townA), Math.cos(T.a - DIM.townA)) / 0.5, 2)), by = (S.bay || 0) * (1 - T.zoom), bx = t9 ? 6.8 : 5.5, sw = t9 ? 1.5 : 2.7; T.swy = lerp(T.swy == null ? sw : T.swy, -T.side * sw, 1 - Math.exp(-dt * 0.9)); _b.set(-dx * bx - rx * T.swy, G + (t9 ? 5.2 : 4.3) + by * (t9 ? 1.9 : 3), -dz * bx - rz * T.swy).lerp(_c.set(m.x * 0.66 + m.z * 0.1, 3.4, m.z * 0.66 - m.x * 0.1), ease(clamp(T.zoom * 1.04, 0, 1)));
    const bxp = _b.x, byp = _b.y, bzp = _b.z; _c.set(dx * 20, G - 2.6 + by * (t9 ? 0.4 : 0.9), dz * 20).lerp(_a.set(lerp(cp[0], m.x, T.zoom), lerp(6, 1.5, T.zoom), lerp(cp[1], m.z, T.zoom)), dn); lens(bxp, byp, bzp, _c.x, _c.y, _c.z, lerp((t9 ? 70 : 56) - nt * 12 - by * (t9 ? 20 : 20), t9 ? 50 : 40, T.zoom), dt, 5); if (T.zoom > 0.15) S.mirel.pose("up", 1.2);
    S.open(...(T.zoom < 0.5 ? [-dx, -dz] : [null]));
    // a minivan that stood there in the dark, until somebody made light
    { const V = T.van = T.van || { a: BAY.van, t: 0 }, near = Math.abs(Math.atan2(Math.sin(T.a - V.a), Math.cos(T.a - V.a))); if (!V.t && near < 0.07 && T.k > 0.8) V.t = 0.001; if (V.t) { V.t += dt; if (V.t > 0.5 && !V.on) { V.on = 1; T.lamp.van(); } if (V.t > 2) V.a = Math.max(BAY.to + 0.03, V.a - Math.min(1, (V.t - 2) * 0.5) * 0.045 * dt); } S.van(V.a, !!V.on && V.a > BAY.to + 0.04); }
    S.thin((1 - 0.72 * T.zoom) * (1 - 0.72 * by)); H.prompt(!ctx.paused && !T.end && T.idleR > 7 ? moveSign() : "");
}
/** Down: the foot of the tower, and the light goes round by itself. */
function leave() { T.end = 3; fade(1, 0.45, "#fffaf0").then(() => { if (!T) return; W.lit = true; facts().lit = 1; groundIn(); fade(0, 1.3, "#fffaf0"); }); }

// ────────────────────────────── 4 · from outside ──────────────────────────────
function groundIn() {
    faces(T.S.set.camera, T.lulu, T.S.mirel);
    const S = T.S, o = T.lulu.obj, m = S.mirel.obj; T.phase = "ground"; T.hands = null; T.snap = true; T.roll = 0; T.ht = 0; T.film = 6.8; T.spd = 0; T.k = 1; T.a = Math.atan2(S.her[1], S.her[0]) - 2.0; S.calm = 0.8; S.next = 14; S.sound.at("ground"); T.lamp.below(); S.thin(1); S.sheet(false); S.open(null); for (const q of S.top) q.visible = true; S.U.uSeg.value.fill(1); S.seat(false); m.visible = true; T.lampL.intensity = 0; T.head.traverse(q => { q.castShadow = false; });
    T.lulu.pose("stand", 0); o.removeFromParent(); T.set.add(o); o.scale.setScalar(1); const a = Math.atan2(m.position.z, m.position.x); o.position.set(Math.cos(a) * 7.4, 0.004, Math.sin(a) * 7.4); P.foot(o); o.rotation.set(0, Math.PI / 2 - a, 0); T.at = null; T.mood = "wait";
    const w = T.fill = new THREE.PointLight("#ffc98a", 16, 16, 1.5); w.position.set(m.position.x * 0.9 + 1.5, 2.6, m.position.z * 0.93); T.set.add(w); T.own = new THREE.PointLight("#ffcf96", 5, 8, 1.5); T.set.add(T.own); if (W) W.lit = true;
}
/** What the chapter asks for down there (stage.js › COND / ACT). */
export const down = {
    get on() { return !!T && T.phase === "ground"; },
    get yard() { return !!T && T.phase === "yard"; }, get hooked() { return !!T && !!T.hooked; },
    climb: async () => { await fade(1, 0.5); if (!T) return; T.hang.removeFromParent(); T.load.removeFromParent(); T.fill.removeFromParent(); T.near = null; T.phase = "rope"; T.snap = true; ropeIn(); T.first = 0.5; fade(0, 0.35); },
    seen: () => !T || T.film <= 0, near: () => !!T && T.film <= 0 && far2(T.lulu.obj.position, T.S.mirel.obj.position) < 3.1,
    comes: () => { T.mood = "comes"; }, turn: () => { if (T.mood === "wait") T.mood = "talk"; },
    /** Both of them into the car. */
    aboard: async () => { T.mood = "go"; T.ht = 0; await new Promise(res => { T.after = res; }); await fade(1, 0.4); if (!T) return; T.S.far = false; T.S.seat(true); P.foot(T.lulu.obj, false); F.atWheel(T.lulu, T.S.car); T.mood = "car"; T.snap = true; T.fill.position.set(DIM.car[0] + 2.2, 2.4, DIM.car[1] + 3); T.fill.intensity = 11; T.S.sound.door(false); await fade(0, 0.5); },
};
// (stop + a hair: exactly there is a matter of rounding, and from every second place she was on her way for good, and never undid the strap)
const far2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), stepTo = (o, x, z, v, stop, dt) => { const dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz); if (d <= stop + 1e-4) return 0; const s = Math.min(d - stop, v * dt); o.position.x += dx / d * s; o.position.z += dz / d * s; turnTo(o, Math.atan2(dx, dz), dt * 7); return v; };
/** She goes round somebody who stands in her way, on the side one sees (at: where the lens is). */
function past(m, o, at, dt) {
    const x = m.position.x - o.position.x, z = m.position.z - o.position.z, d = Math.hypot(x, z) || 1, R = 0.95; if (d > 1.7) return; const q = at || [m.position.x, m.position.z], side = (q[0] - o.position.x) * -z + (q[1] - o.position.z) * x > 0 ? 1 : -1, k = Math.min(1, (1.7 - d) / 0.5), f = (Math.sin(m.rotation.y) * -x + Math.cos(m.rotation.y) * -z) / d;
    if (f > -0.2) { m.position.x += -z / d * side * 1.1 * k * dt; m.position.z += x / d * side * 1.1 * k * dt; } const x2 = m.position.x - o.position.x, z2 = m.position.z - o.position.z, d2 = Math.hypot(x2, z2) || 1; if (d2 < R) { m.position.x = o.position.x + x2 / d2 * R; m.position.z = o.position.z + z2 / d2 * R; }
}
/** She walks where the stick says, as one sees it; round the tower, the car, the little house. */
function steer(dt, can) {
    const o = T.lulu.obj, [cx, cz] = DIM.car; let x = input.moveX || 0, y = -(input.moveY || 0), l = Math.hypot(x, y); if (l < 0.15 || !can) x = y = l = 0; else if (l > 1) { x /= l; y /= l; l = 1; } T.spd = (T.spd || 0) + (l * 3.4 - (T.spd || 0)) * Math.min(1, dt * 8); if (l) { let fx = T.look.x - T.cam.x, fz = T.look.z - T.cam.z; const q = Math.hypot(fx, fz) || 1; fx /= q; fz /= q; T.hx = fx * y - fz * x; T.hz = fz * y + fx * x; turnTo(o, Math.atan2(T.hx, T.hz), dt * 10); }
    if (T.spd > 0.05) { o.position.x += (T.hx || 0) * T.spd * dt; o.position.z += (T.hz || 0) * T.spd * dt; const p = o.position, r = Math.hypot(p.x, p.z); if (r < 6.8) { p.x *= 6.8 / r; p.z *= 6.8 / r; } p.x = clamp(p.x, -40, 40); p.z = clamp(p.z, 1.5, 47); const ax = 2.75 - Math.abs(p.x - cx), az = 1.4 - Math.abs(p.z - cz); if (ax > 0 && az > 0) { if (ax < az) p.x += ax * Math.sign(p.x - cx); else p.z += az * (Math.sign(p.z - cz) || 1); } if (p.x < -7 && p.x > -15 && p.z < 4.8) p.z = 4.8; }
    return l;
}
function ground(dt) {
    const S = T.S, o = T.lulu.obj, M = S.mirel, m = M.obj, t9 = tall(), who = talk.speaking(); T.ht += dt; T.a -= dt * 0.62; S.aim(T.a, 1); T.head.rotation.y = headY(T.a); T.fresh.position.set(0, 0.4, 0); if (T.film > 0) T.film -= dt;
    const car = DIM.car, cx = car[0], cz = car[1], n = Math.hypot(m.position.x, m.position.z) || 1, ox = m.position.x / n, oz = m.position.z / n;
    if (T.mood === "car") { M.update(dt, { sit: true, talk: who === "mirel" }); T.lulu.update(dt, { sit: true, talk: who === "lulu" }); lens(cx + (t9 ? 4.4 : 4.6), 1.55, cz + (t9 ? 7.2 : 4.6), cx - (t9 ? 0.9 : 1.6), t9 ? 3.6 : 2.5, cz - 6, t9 ? 74 : 56, dt, 1.2); H.prompt(""); return; }
    // Mirel: her face up, until somebody comes
    let mv = 0; if (T.mood === "comes") { mv = stepTo(m, o.position.x, o.position.z, 1.3, 1.9, dt); if (!mv) T.mood = "talk"; } else if (T.mood === "go") { mv = stepTo(m, cx - 0.2, cz - 1.7, 1.35, 0.25, dt); past(m, o, T.at, dt); if ((!mv || T.ht > 3.4) && T.after) { const f = T.after; T.after = null; f(); } } else turnTo(m, T.mood === "wait" ? Math.atan2(-m.position.x, -m.position.z) : Math.atan2(o.position.x - m.position.x, o.position.z - m.position.z), dt * 4); M.pose(T.mood === "wait" ? "up" : mv ? "walk" : "stand"); M.update(dt, { walk: mv, talk: who === "mirel" });
    // Lulu: where one steers her
    const l = steer(dt, !(T.film > 0 || T.mood === "talk" || T.mood === "go"));
    if (T.mood === "go") { T.spd = 0; if (T.ht > 1.7) T.spd = stepTo(o, m.position.x, m.position.z, 1.3, 1.0, dt); }          // (and Lulu after her)
    if ((T.mood === "talk" || T.mood === "comes" || T.mood === "go" && !T.spd) && !l) turnTo(o, Math.atan2(m.position.x - o.position.x, m.position.z - o.position.z), dt * 6); T.lulu.update(dt, { walk: T.spd, talk: who === "lulu" }); T.own.position.set(lerp(o.position.x, T.cam.x, 0.35), 2.1, lerp(o.position.z, T.cam.z, 0.35));
    if (T.film > 0) { const k = 1 - T.film / 6.8, b = (t9 ? 6.4 : 5.2) - k * 1.4, sd = t9 ? 2.1 : 1.9; lens(m.position.x + ox * b - oz * sd, 1.0 + k * 0.5, m.position.z + oz * b + ox * sd, m.position.x * 0.4, t9 ? 12.5 : 10.2, m.position.z * 0.4, t9 ? 80 : 64, dt, 6); }
    else if (T.mood === "wait" || T.mood === "comes" && far2(o.position, m.position) > 4) { const dx = m.position.x - o.position.x, dz = m.position.z - o.position.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d; lens(o.position.x - ux * 4.6 - uz * 1.1, 2.3, o.position.z - uz * 4.6 + ux * 1.1, o.position.x + ux * 5, 1.5, o.position.z + uz * 5, t9 ? 74 : 58, dt, 2.6); }
    else { const mx = (o.position.x + m.position.x) / 2, mz = (o.position.z + m.position.z) / 2; if (!T.at) { let ax = -(m.position.z - o.position.z), az = m.position.x - o.position.x; const q = Math.hypot(ax, az) || 1; ax /= q; az /= q; if (ax * ox + az * oz < 0) { ax = -ax; az = -az; } T.at = [mx + ax * (t9 ? 6.0 : 3.6) + ox * 1.2, mz + az * (t9 ? 6.0 : 3.6) + oz * 1.2, mx - ax * 0.5, mz - az * 0.5]; } const A4 = T.at; lens(A4[0], 1.35, A4[1], A4[2], t9 ? 1.9 : 1.55, A4[3], t9 ? 66 : 50, dt, 2.2); }
    H.prompt(!ctx.paused && T.film <= 0 && T.mood === "wait" && T.spd < 0.1 && T.ht > 14 ? moveSign() : "");
}
