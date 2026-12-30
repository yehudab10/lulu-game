// features/fivemin/uptown.js — 4.1 THE DRIVE, 4.2 OUTSIDE (chapter 4, docs/next/five/number37.md). The names of its questions and deeds begin with up….
// Down the Parkway, a left onto Avenue K, one red light, and City Hall, dark, with a red 37 behind its glass door. The gas is hers, the street does the steering, as in chapter 3; whoever does nothing is driven there.
// Mirel: in front, belt on, Getz's timer on the dashboard (facts: came with | back) · on the back seat, looking out over the trunk (late): there one can honk, and only the wipers answer.
// At the kerb they talk. She gets the car key (late), or winds the timer up as far as it goes. Then Lulu goes in by herself, on foot; the car stays under the street lamp, and Mirel in it.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { input, glyph, addTouchButton, rumble } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { facts, S } from "./state.js";
import * as talk from "./talk.js";
import * as CARD from "./card.js";
import * as K from "./parking.js";
import * as B from "./bench.js";
import * as FOLK from "./people.js";
import { knit } from "./neighbors.js";
import * as KIT from "./drkit.js";
import * as P from "./props.js";
import { wipers } from "./wipers.js";
import { Walker } from "./drwalk.js";
import { Rail, carOn } from "./drrail.js";
import { ears, fetchHome } from "./ears.js";
import { cue, promptAt } from "./night.js";
import { world, mirelTo, fade } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { wx, wz, wH, toLocal } from "../town/plan.js";
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _n = {};
export const HOUR = 60;
/** Minutes left on Getz's timer, wound up outside City Hall. */
export const left = () => Math.max(1, HOUR - Math.floor((S.t - (facts().wound ?? S.t)) / 60));
/** The town's own metres. from: where chapter 3 left the car · way: the line it drives · line: where one stands at the red light, the light itself · hall: the middle of City Hall's front door, its threshold and the top step · car: where it stops · lamp: the street lamp over it.
 *  Metres a second: with her foot down, nobody's · seconds: until it drives by itself, how long it's red once she stands there, until Lulu goes in by herself */
export const UP = { from: [-233.5, 104, 0], way: [[-233.5, 104], [-233.5, 136.5], [-232.6, 141.2], [-229.6, 144.8], [-224.5, 146.7], [-60, 146.75]], line: -89.5, light: [-72.6, 153.1], hall: [-35.75, 159.7, 0.6], car: [-36.25, 151.35], lamp: [-33.85, 152.75], top: 11.5, calm: 8.6, idle: 2.6, red: 4.2, park: -58, alone: 34, key: 6.5 };
export const DASH = [[-0.22, 0.978, 0.385], PI + 0.14], BACK = [-0.36, 1.01 - 0.55 * 0.98 - 0.02, -1.02];
let N = null; export const now = () => N;
const root = () => K.now().town.root, face = f => f.B.head, tall = () => ctx.camera.aspect < 1, late = () => facts().came === "late" || !facts().came;
export const need = () => Promise.all([K.need(), FOLK.ready("mirel"), fetchHome("up")]);

// ── what's added to the street, for this scene only ──
const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const soft = () => canvas(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.4)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const glow = (c, k, o = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, fog: false })); s.scale.set(k, k, 1); return s; };
/** The door by night: glass, a dark hall behind it, and the red number. */
export function door() {
    const g = new THREE.Group(), t = canvas(416, 544, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#2b2118"); q.addColorStop(0.55, "#171210"); q.addColorStop(1, "#0d0b0c"); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(255,196,120,.16)"; x.beginPath(); x.ellipse(w / 2, h - 20, 170, 46, 0, 0, 7); x.fill(); x.fillStyle = "#1c0806"; x.fillRect(52, 150, 118, 66); x.shadowColor = "#ff2a1a"; x.shadowBlur = 34; x.fillStyle = "#ff3b2a"; x.textAlign = "center"; x.font = "900 58px Arial, sans-serif"; x.fillText("37", 111, 204); x.fillText("37", 111, 204); x.shadowBlur = 0; x.fillStyle = "rgba(255,70,50,.12)"; x.fillRect(20, 110, 190, 320); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(0, 1.7, 0); g.add(m); const b = (w, h, x, y) => [new THREE.BoxGeometry(w, h, 0.09).translate(x, y, 0.03), "#4E342E"]; g.add(P.fuse([b(0.11, 3.4, -1.27, 1.7), b(0.11, 3.4, 1.27, 1.7), b(0.10, 3.4, -0.66, 1.7), b(0.10, 3.4, 0.66, 1.7), b(2.6, 0.12, 0, 3.36), b(2.6, 0.12, 0, 2.5), b(2.6, 0.16, 0, 0.08), [new THREE.CylinderGeometry(0.022, 0.022, 0.8, 8).translate(0.5, 1.3, 0.12), "#C9A646"]], { roughness: 0.5 })); const r = glow("#ff3b28", 2.6, 0.42); r.position.set(-0.6, 2.25, 0.2); g.add(r); g.name = "smHallDoor"; return g;
}
/** One light over the crossing, on its arm. .now("red" | "green") */
function signal() {
    const g = new THREE.Group(), post = "#3a4440"; g.add(P.fuse([[new THREE.CylinderGeometry(0.07, 0.10, 5.4, 10).translate(0, 2.7, 0), post], [new THREE.CylinderGeometry(0.045, 0.055, 5.6, 8).rotateX(PI / 2).translate(0, 5.25, -2.7), post], [new THREE.BoxGeometry(0.30, 1.02, 0.34).translate(0, 4.75, -5.3), "#1f2422"], [new THREE.BoxGeometry(0.30, 1.02, 0.34).translate(0, 2.7, -0.05), "#1f2422"]], { roughness: 0.6 }));
    const L = []; for (const [y0, z] of [[4.75, -5.3], [2.7, -0.05]]) ["red", "amber", "green"].forEach((c, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.115, 18), new THREE.MeshBasicMaterial({ color: "#111", fog: false })), h = glow({ red: "#ff3526", amber: "#ffb12a", green: "#3dff9a" }[c], 1.7, 0.7); m.position.set(-0.17, y0 + 0.31 - i * 0.31, z); m.rotation.y = -PI / 2; h.position.copy(m.position).x -= 0.1; g.add(m, h); L.push([c, m, h]); });
    g.name = "smSignal"; return Object.assign(g, { now(c) { this.is = c; for (const [k, m, h] of L) { m.material.color.set(k === c ? { red: "#ff4a38", amber: "#ffc04a", green: "#63ffb0" }[k] : "#1a1512"); if (k === c) m.material.color.multiplyScalar(1.8); h.visible = k === c; } return this; } });
}
/** The lamp the car stands under, and its light. */
export function lamp(bright = 20) { const g = new THREE.Group(); g.add(P.fuse([[new THREE.CylinderGeometry(0.05, 0.08, 4.6, 10).translate(0, 2.3, 0), "#2f3a36"], [new THREE.CylinderGeometry(0.14, 0.17, 0.3, 10).translate(0, 0.15, 0), "#2f3a36"], [new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8).rotateZ(PI / 2).translate(-0.5, 4.52, 0), "#2f3a36"]], { roughness: 0.6 })); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffe2ad", fog: false })), h = glow("#ffc27a", 4.6, 0.5), l = new THREE.PointLight("#ffd39a", bright, 15, 1.9); b.position.set(-1.05, 4.38, 0); h.position.copy(b.position); l.position.set(-1.2, 4.0, -0.4); g.add(b, h, l); g.name = "smHallLamp"; return g; }
/** Her car key: a ring, a blade, a black head. */
export function key() { const g = new THREE.Group(), s = P.M("#cfd3d8", { metalness: 0.7, roughness: 0.3 }); g.add(P.box(0.030, 0.038, 0.009, "#1c1d22", 0, 0, 0), P.box(0.009, 0.046, 0.003, s, 0, -0.040, 0)); const r = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.002, 6, 18), s); r.position.y = 0.030; g.add(r); g.name = "smKey"; return g; }

// ── the place ──
export function make(W, o = {}) {
    const there = o.at === "hall", p = K.make(W, { sky: "night", weather: ["rain", there ? 0.22 : 0.42], night: true, at: ["Avenue K", -120, -1.75, 0, 1], clear: pc => Math.abs(pc.z - 152) < 3 && pc.x > -52 && pc.x < -20 }), T = K.now(), M = W.mirel || (mirelTo("wait"), W.mirel); T.radio = null; T.toot = T.ans = null; T.spot.her.obj.visible = false; T.spot.red.visible = true;
    N = { T, M, L: T.lulu, late: late(), t: 0, at: 0, phase: there ? "kerb" : "drive", idle: 0, honks: 0, honkT: -9, sig: signal().now("red"), lamp: lamp(), door: door(), wipe: wipers(), stood: 0, wet: there ? 0.22 : 0.42, later: [], shots: SHOTS, things: [], key: null };
    const r = root(); N.sig.position.set(UP.light[0], 0, UP.light[1]); N.lamp.position.set(UP.lamp[0], 0, UP.lamp[1]); N.door.position.set(UP.hall[0], UP.hall[2], UP.hall[1] - 0.16); N.door.rotation.y = PI; r.add(N.sig, N.lamp, N.door); N.things.push(N.sig, N.lamp, N.door); N.L.confetti(true); dressed(M);
    N.timer = KIT.timer(3600); N.timer.set(0); N.timer.position.set(...DASH[0]); N.timer.rotation.set(0, DASH[1], 0); N.timer.scale.setScalar(1.35); ctx.car.tilt.add(N.timer); N.timer.visible = !N.late;
    const at = there ? [...UP.car, PI / 2] : UP.from, c = ctx.car; c.place(wx(at[0], at[1]), wz(at[0], at[1]), wH(at[2])); if (!there) { c.vx = Math.sin(c.h) * 4; c.vz = Math.cos(c.h) * 4; } c.syncObject && c.syncObject(); if (ctx.cam) ctx.cam.snap();
    wet(T, N.wet); T.guest = { tick, look, controls, dispose }; return p;
}
/** Wet through; in her mustard coat, if she got it back under the lamp (late). */
export function dressed(M) { M.wear({ coat: late(), bag: true, bakery: false, umbrella: false }); if (M.soaked) M.soaked(true); knit(M); return M; }
/** What one hears here: the wet street, the rain (k), and the timer once it runs. In place of the parkway's; the place stops it when it goes. */
export function wet(T, k) { T.ears.stop(); T.ears = ears("up"); cue("up.rain", null, k); cue("up.tick", null, !late() && facts().wound != null); }
/** Where Mirel sits. (Whoever sets the scene up says so after the place has been made; so she's put right in the first picture.) */
function seats() { const M = N.M; if (!N.late) { mirelTo("car"); return; } mirelTo("none"); (ctx.car.driver.parent || ctx.car.driver).add(M.obj); M.obj.visible = true; M.obj.position.set(...BACK); M.obj.rotation.set(0, -1.15, 0); M.obj.scale.setScalar(1); M.pose("lookback", 0); M.feel("blank"); M.look(null); }
function dispose() { if (!N) return; const n = N; N = null; off(n); thumbs.pedals(true); for (const g of n.things) KIT.drop(g); KIT.drop(n.timer); if (n.key) KIT.drop(n.key); n.wipe.free(); n.M.lets(); n.L.hand = null; n.L.confetti(false); H.prompt(""); film(false); ctx.car.showDriver(true); }
/** Something in a film wants a ✋: a phone's button for it is there as long as that (the film hides everything under the thumbs), and nothing else is: thumbs.js. */
export const under = on => { const tc = document.getElementById("touch"); if (tc) tc.style.opacity = on ? "1" : "0"; }, asks = (n, on) => { n.asks = on; under(on); };
export const film = on => { document.body.classList.toggle("sm-film", on); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = on ? "0" : ""; }, off = n => { if (n.w) { n.w.dispose(); n.w = null; } };
const after = (t, fn) => N.later.push({ t, fn }), wait = t => new Promise(r => after(t, r)), pressed = () => !!(input.pressed.interact || input.pressed.confirm), shot = (n, sec = 0) => B.aim(N, n, sec);

// ── the wheel ──
/** Along the line; off: a little to the side, if she wants. */
function follow(ctl, p, v, off_ = 0) {
    const W = N.rail || (N.rail = new Rail(UP.way)), at = N.s = Math.max((N.s || 0) - 3, W.near(p.x, p.z).s), t = W.at(at + 4.4 + ctx.car.speed * 0.30, _n), x = t.x + Math.cos(t.h) * off_, z = t.z - Math.sin(t.h) * off_, da = wrap(Math.atan2(x - p.x, z - p.z) - p.h); ctl.steer = cl(-da * 2.4, -1, 1); ctl.fine = false; ctl.analog = true; ctl.pull = 0;
    if (v != null) { ctl.throttle = ctx.car.speed < v ? 0.42 : 0; ctl.brake = ctx.car.speed > v + 1 ? 0.35 : 0; ctl.hold = false; ctl.handbrake = false; }
}
function controls(ctl, dt) {
    const c = ctx.car, p = K.at({}); ctl.boost = false; if (N.phase === "park") { N.s = carOn(N.rail, N.s, Math.max(0.5, Math.min(N.v, (N.rail.len - N.s) * 0.75 + 0.4)), ctl, dt); return true; } if (N.phase !== "drive") { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); c.vx = c.vz = 0; return true; }
    const hands = ctl.throttle > 0.05 || ctl.brake > 0.05 || Math.abs(ctl.steer) > 0.1; if (hands) { N.idle = 0; N.self = false; } else if ((N.idle += dt) > UP.idle) N.self = true;
    const bend = p.x < -221 && p.z > 128, top = bend ? 6 : UP.top; if (N.self) follow(ctl, p, Math.min(top, UP.calm)); else { N.lean = lerp(N.lean || 0, ctl.steer, tau(dt, 4)); follow(ctl, p, null, N.lean * 0.9 * (bend ? 0 : 1)); if (ctl.brake > 0 && c.vF < 0.4) { ctl.brake = 1; ctl.hold = true; } if (c.speed > top) { ctl.throttle = 0; if (c.speed > top + 1) ctl.brake = Math.max(ctl.brake, 0.4); } }
    // the red light: there one stops, as anybody would; whoever keeps her foot down drives through it, and nothing comes of it
    const d = UP.line - p.x; if (N.sig.is === "red" && p.z > 140 && d > -1 && d < 34) { N.push = ctl.throttle > 0.5 && c.speed < 1 ? (N.push || 0) + dt : 0; if (N.push > 1.6) N.sig.now("green"); else { const v = Math.sqrt(2 * 3.4 * Math.max(0, d - 0.6)); if (c.speed > v || d < 1) { ctl.throttle = 0; ctl.brake = cl((c.speed - v) * 0.5 + 0.25); if (c.speed < 0.5) { ctl.brake = 1; ctl.hold = true; } } } } return true;
}

// ── the picture ──
const SHOTS = {
    two: null,
    hall: { t: [[-31.6, 1.5, 142.9], [-36.9, 5.4, 159.5], 72], w: [[-27.2, 1.55, 144.4], [-36.9, 4.9, 159.5], 58], to: { t: [[-31.8, 1.6, 143.4], [-36.9, 5.5, 159.5], 71], w: [[-27.6, 1.6, 144.9], [-36.9, 5.0, 159.5], 57] }, sec: 9 },
    window: { t: [[-34.6, 1.80, 155.9], [-35.86, 1.12, 152.2], 45], w: [[-38.3, 1.55, 154.7], [-36.0, 1.05, 151.9], 37] },
    her: { t: [[-37.9, 1.62, 154.6], [-36.42, 1.14, 151.9], 44], w: [[-34.7, 1.50, 149.8], [-36.0, 1.24, 151.8], 42] },          // (sideways from the street, over the empty seat: behind her Lulu, and City Hall; upright her face, and the timer)
    wind: { t: [[-37.6, 2.05, 149.2], [-36.08, 1.17, 152.0], 48], w: [[-36.95, 1.92, 150.00], [-36.22, 1.32, 151.74], 40] },          // (over the empty seat, onto the dial: it faces her)
    rear: { t: [[-41.9, 1.80, 151.70], [-37.6, 1.20, 152.32], 45], w: [[-39.9, 1.64, 151.65], [-37.5, 1.10, 152.15], 40] },          // (over the trunk: there's her face)
    hand: { t: [[-41.15, 1.70, 151.55], [-37.50, 1.15, 152.29], 48], w: [[-40.10, 1.56, 151.55], [-37.45, 1.16, 152.28], 35] },          // (both of them whole: what goes from one hand to the other is between them)
};
/** Through the windshield, from in front of the hood: the two of them. It rides along. */
function hood(dt, cam) { const c = ctx.car, f = [Math.sin(c.h), Math.cos(c.h)], s = [Math.cos(c.h), -Math.sin(c.h)], t = tall(), F = t ? 3.0 : 2.7, X = t ? 0.05 : 0.35; cam.position.set(c.pos.x + f[0] * F + s[0] * X, t ? 1.95 : 1.75, c.pos.z + f[1] * F + s[1] * X); cam.lookAt(c.pos.x - f[0] * 0.25, t ? 1.16 : 1.27, c.pos.z - f[1] * 0.25); const v = t ? 46 : 33; if (cam.fov !== v) { cam.fov = v; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); }
function look(dt, cam) { if (N.w) return N.w.look(dt, cam); if (N.hood) return hood(dt, cam); if (N.phase === "drive" || N.phase === "park") return; if (N.pic) B.picture(N, dt, cam); }

// ── every picture ──
function tick(dt, T) {
    const c = ctx.car, p = K.at({}), says = talk.speaking(), L = N.L, M = N.M; if (!N.t) seats(); N.t += dt; N.at += dt; for (const q of [...N.later]) if ((q.t -= dt) <= 0) { N.later.splice(N.later.indexOf(q), 1); q.fn(); if (!N) return; }
    if (N.phase === "drive") {
        const stands = c.speed < 0.6 && N.sig.is === "red" && Math.abs(UP.line - p.x) < 5; if (stands) { N.stood += dt; if (N.late ? N.stood > UP.red : N.free) N.sig.now("green"); } if (!N.late && N.stood > 0.5 && !N.film) { N.film = true; picks(); } if (p.x > UP.line + 4) N.gone = true;
        if (p.x > UP.park) { N.phase = "park"; N.at = 0; N.v = Math.max(3, c.speed); N.rail = new Rail([[p.x, p.z], [p.x + 7, p.z + 0.4], [UP.car[0] - 5.5, UP.car[1] - 0.35], UP.car], p.h, PI / 2); N.s = 0; thumbs.pedals(false); }
        const k = p.x < -150 ? 0.42 : p.x < -70 ? 0.32 : 0.22; if (k !== N.wet) { N.wet = k; ctx.atmos.debug.weather("rain", k); cue("up.rain", null, k); }
    }
    if (N.phase === "park" && N.s >= N.rail.len - 0.05) { N.phase = "kerb"; N.at = 0; A.updateEngine(0, 0, 0, 0, false, false); }
    if (N.phase === "park" || N.phase === "kerb" && !N.w) { thumbs.pedals(false); thumbs.stick("off"); }
    // on foot, to the door
    if (N.w) { const w = N.w; w.x = cl(w.x, UP.hall[0] - 7.5, UP.hall[0] + 7.5); w.z = cl(w.z, 152.5, UP.hall[1] - 0.9); if (!w.way && w.still > UP.alone || N.goes) { if (!w.way) { w.way = { v: 1.6, pts: [[UP.hall[0], 155.4], [UP.hall[0], UP.hall[1] - 1.0]], then: () => { if (N) N.enters = true; } }; } } w.y = lerp(0.05, UP.hall[2], ease((w.z - 154.7) / 1.9)); w.tick(dt, { mine: true, talk: says === "lulu" }); N.near = !N.enters && Math.abs(w.x - UP.hall[0]) < 1.7 && w.z > UP.hall[1] - 2.6; if (N.near && pressed()) { input.pressed.interact = false; N.goes = true; } if (N.enters && !N.inside) { N.inside = true; N.near = false; H.prompt(""); cue("hall.door", () => noise(0.3, 0.05, 420), true); } if (N.near && !N.goes && !ctx.paused) promptAt(glyph("interact"), _v.set(wx(UP.hall[0], UP.hall[1]), 1.9, wz(UP.hall[0], UP.hall[1])), ctx.camera, 0); else if (N.asked) H.prompt(""); N.asked = N.near && !N.goes; }
    if (N.wish) { const q = N.wish; if (q.fn(dt, q) === false) N.wish = null; }
    // the wipers: it rains; or she has honked twice, and that's all the answer there is
    const wip = N.t < N.wipeT || N.wet > 0.3; N.wipe.tick(dt, wip && N.phase === "drive");
    const w = B.walk(L, dt); if (N.w) { /* her own feet */ } else if (N.out) L.update(dt, { talk: says === "lulu", walk: w }); else { L.steer = c.steerVal || 0; L.update(dt, { talk: says === "lulu", sit: true, wind: c.speed * 0.4 }); }
    if (N.late) M.update(dt, { talk: says === "mirel", sit: true }); /* (in front stage.js moves her) */ if (N.late && N.t > 0.2) { const b = c.obj; b.updateWorldMatrix(true, false); if (!N.turned) M.look(_w.set(-1.6, 1.25, -7).applyMatrix4(b.matrixWorld)); }
    T.ears.update({ t: T.t, v: c.speed, near: N.w ? 1 - cl((N.w.z - UP.car[1] - 1) / (UP.hall[1] - UP.car[1] - 1.5)) : 1 }); if (N.wind == null) N.timer.set(!N.late && facts().wound == null ? 0 : left() * 60);
}
on("honk", () => { if (!N || !N.late || N.phase !== "drive" || N.t - N.honkT < 0.9) return; N.honkT = N.t; N.honks++; if (N.honks === 2) { N.wipeT = N.t + 3.2; cue("up.wipers", null); if (facts().crossed === "honked") wave(); } });
/** A small hand comes up from the back seat, and goes down again. */
function wave() { const t0 = N.t + 1.2, M = N.M; N.wish = { fn: () => { const u = N.t - t0; if (u < 0) return; const k = ease(u / 0.6) * (1 - ease((u - 1.7) / 0.7)); if (u > 2.5) { M.hand = null; return false; } const o = ctx.car.obj; o.updateWorldMatrix(true, false); _v.set(-0.02, 1.02 + 0.52 * k, -1.02).applyMatrix4(o.matrixWorld); M.hand = { x: _v.x, y: _v.y, z: _v.z, w: k, left: true }; } }; }
/** "You have confetti. Here. And here." Two bits out of her hair; she doesn't know where to put them; into the handbag (mirelnight.js). */
async function picks() {
    const n = N, L = n.L, M = n.M; n.hood = true; film(true); L.pose("hairsit", 0.5); await M.picks(L); if (N !== n) return; L.pose("drive", 0.5); await wait(0.6); if (N !== n) return; n.hood = false; film(false); n.free = true; if (ctx.cam) ctx.cam.snap();
}
const once = (k, f) => { N.did = N.did || new Set(); if (!N.did.has(k)) { N.did.add(k); f(); } };
addTouchButton({ id: "smUp", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && (N.near && !N.goes || N.asks)) });

// ── at the kerb ──
function out() { const L = N.L; L.leave(); L.hand = null; ctx.car.showDriver(false); ctx.car.driver.userData.taken = true; N.out = true; B.stand(L, N.late ? [-37.78, 152.76] : [-35.15, 153.05], N.late ? [-37.27, 151.7] : [-36.2, 151.5]); L.look(face(N.M)); N.M.look(face(L)); N.turned = true; if (N.late) { N.M.obj.rotation.y = -1.5; N.M.pose("keykeep", 0.7); } N.M.feel("calm"); }
export const ACT = {
    upcard: () => { talk.setNumber(left); CARD.chapter("4 · NUMBER 37"); },
    upstop: async () => { talk.setNumber(left); if (N.phase !== "kerb") await new Promise(r => { const f = () => (N && N.phase === "kerb" ? r() : N && after(0.1, f)); f(); }); if (!N) return; film(true); await wait(0.35); cue("up.door", () => A.sfxCarDoor("shut")); out(); N.L.look(null); N.M.look(null); shot("hall"); N.L.obj.rotation.y = Math.atan2(UP.hall[0] - N.L.obj.position.x, UP.hall[1] - N.L.obj.position.z); await wait(0.7); },
    upturn: () => { N.L.look(face(N.M)); N.M.look(face(N.L)); N.L.obj.rotation.y = Math.atan2(UP.car[0] - (N.late ? 0.8 : 0) - N.L.obj.position.x, UP.car[1] - N.L.obj.position.z); shot(N.late ? "rear" : "window"); }, upher: () => shot(N.late ? "rear" : "her", N.late ? 0 : 0), upboth: () => shot(N.late ? "rear" : "window"),
    /** ✋ The key is still in her hand. Mirel holds hers open; she puts it in, and it closes round it. Whoever waits too long does it by herself. */
    upkey: async () => {
        const n = N, L = n.L, M = n.M, k = n.key = key(), palm = w => { M.B.propL.getWorldPosition(_v); return { x: _v.x, y: _v.y + 0.07, z: _v.z, w, left: false }; }; shot("hand", 0.7); L.feel("ashamed"); (L.B.handR || L.B.hand).add(k); k.position.set(0, -0.075, 0.02); M.pose("keytake", 0.7); const t0 = n.t; asks(n, true);
        await new Promise(r => { n.wish = { fn: () => { L.hand = palm(0.45 * ease((n.t - t0) / 0.6)); if (!ctx.paused) promptAt(glyph("interact"), k.getWorldPosition(_w), ctx.camera, 0); if (n.t - t0 > 0.5 && pressed() || n.t - t0 > UP.key) { input.pressed.interact = false; r(); return false; } } }; }); if (N !== n) return; asks(n, false); H.prompt(""); const t1 = n.t; M.look(k);
        await new Promise(r => { n.wish = { fn: () => { const u = n.t - t1; L.hand = palm(0.45 + 0.55 * ease(u / 0.45) - ease((u - 0.95) / 0.6)); if (u > 0.7) once("given", () => { M.holds(k); k.position.set(0, 0, 0); cue("up.key", () => tone(2300, 0.09, "triangle", 0.03)); rumble(0.1, 0.1, 50); }); if (u > 1.05 && M.cur.name !== "keykeep") M.pose("keykeep", 0.8); if (u > 3.4) { L.hand = null; r(); return false; } } }; }); if (N === n) M.look(null);
    },
    /** She takes the timer off the dashboard and winds it up as far as it goes. The cake of six: it had stopped, and she shakes it first. */
    upwind: async () => {
        const n = N, M = n.M; shot("wind", 0.8); n.wind = 0; await M.takes(n.timer, { on: (e, i) => { if (e === "shake") cue("up.shake", () => noise(0.12, 0.04, 1700)); if (e === "click") cue("up.wind", () => tone(1500 + i * 14, 0.02, "square", 0.012), i); } }); if (N !== n) return;
        if (facts().cake === "six") { await M.shakes(); if (N !== n) return; } await M.winds(k => { n.wind = 3600 * k * 0.999; n.timer.set(n.wind); }); if (N !== n) return; facts().wound = S.t; n.wind = null; cue("up.tick", null, true);
    },
    upback: async () => { await N.M.puts(); },
    /** Hers: on foot, to the door. */
    upwalk: () => { const L = N.L; L.look(null); L.hand = null; L.feel("calm"); film(false); const o = L.obj.position; N.w = new Walker(L, N.T.town, [o.x, o.z, Math.atan2(UP.hall[0] - o.x, UP.hall[1] - o.z)], { zone: (x, z) => Math.abs(x - UP.hall[0]) < 14 && z > 150 && z < 158, skip: (x, z) => Math.abs(x - UP.hall[0]) < 6.5 && z > 153.6, more: (x, z, f) => { for (const d of [-1.3, 0, 1.3]) f(UP.car[0] + d, UP.car[1], 0.95); } }); N.M.look(face(L)); },
    upin: () => fade(1, 0.45),
};
export const COND = { upfront: () => facts().came !== "late", upat: () => !N || N.phase === "kerb", updid: () => !N || !!N.free || !!N.gone, upgone: () => !N || !!N.inside };
const place = at => ({ need, make: W => make(W, { at }) });
export const PLACES = { updrive: place(), uphall: place("hall") };
export const BEATS = [
    { id: "uptown", cut: true, from: { place: "updrive", mirel: "car" }, steps: [["go", "upcard"], ["if", "upfront", [["until", "upred"], "confetti"]], ["until", "upat"]] },
    { id: "steps", from: { place: "uphall", mirel: "car" }, steps: [["do", "upstop"], "isitopen", "alwaysopen", ["go", "upturn"], "arentyou", "fromhere", ["go", "upher"], "yougo", ["go", "upboth"], "askwhat", "theyknowwhat", ["if", "upfront", [["do", "upwind"], "takeanhour", ["do", "upback"]], ["illbe", ["do", "upkey"]]], ["go", "upwalk"], ["until", "upgone", [[30, "gogo"]]], ["do", "upin"]] },
];
COND.upred = () => !N || !!N.film || !!N.gone;
