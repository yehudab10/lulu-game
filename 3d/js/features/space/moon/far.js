// features/space/moon/far.js: 🌗 the way there and the way back, the same one shot. After the first look at Earth: a second push, Earth a plate, a marble, a kugel in front of it; then the Kneidel turns round and the moon is there,
// and Earth comes up over its edge; down, out, the ladder. Later the same backwards, and the ride's own way home from its `belt` on.
//
//  How it is one shot: nothing is cut, the axes are changed while only stars are in the window (rebase()). Three stages, one of them at a time: "earth" (she hangs over Earth, which gets small) · "moon" (far-moon.js: the moon from low up,
//  Earth over its edge) · "ground" (ground.js: the real ground, in its own metres, the Kneidel over it). In each of them the picture outside is drawn by draw(), in place of the ride's own; give() puts everything back as the ride knows it.
//  r.mf = what is here of this one flight (null on an ordinary one, which never comes through a line of this) · r.moon = { on, G, … } = what everybody up there shares.
import * as THREE from "three";
import { ctx, emit } from "../../../core/ctx.js";
import { input, rumble } from "../../../input.js";
import "../orbit/all.js";                       // (first: the ride's own parts are in its table before ours)
import { CLOUDS, L as RL, RIDE } from "../orbit/orbit-data.js";
import { sunOf, track } from "../orbit/orbit.js";
import { eye, under } from "../orbit/room.js";
import { calm } from "../orbit/lens.js";
import { all, slow } from "../orbit/steps.js";
import { T } from "../path.js";
import { homeNow } from "../orbit/home.js";
import { MOST, rescue, watch } from "../orbit/net.js";
import { SHOT, clamp, door, go, later, lulu, mix, once, one, phases as PH, press, setNet, sky, sm, tall, tz } from "../orbit/trip.js";
import * as Hum from "../after/sound.js";
import { SPOT } from "./moon-data.js";
import { SKY } from "./ground-data.js";
import { begin, end, groundSteps } from "./ground.js";
import { DOWN, PART, SUN, UP, W } from "./far-data.js";
import { makeMoon } from "./far-moon.js";
import { HIGH, fewer, landerSteps, second } from "./far-ship.js";

const V3 = THREE.Vector3, Q4 = THREE.Quaternion, PI = Math.PI, D = PI / 180, UPY = new V3(0, 1, 0), RIGHT = new V3(1, 0, 0), _v = new V3(), _w = new V3(), _u = new V3(), _q = new Q4(), _p = new Q4(), _m = new THREE.Matrix4(), _n = new THREE.Matrix4(), _e = new THREE.Euler(0, 0, 0, "YXZ");
/** Ahead −z, right +x: a direction so many degrees to the right and up. The moon from low up is seen in these. */
const ahead = (az, el, out = new V3()) => out.set(Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), -Math.cos(az * D) * Math.cos(el * D));
/** The room turned so that its front window looks that way */
const facing = (az, el, roll = 0, out = new Q4()) => out.setFromEuler(_e.set(el * D, -az * D, roll * D, "YXZ"));
const NEAR = 1.17, FAR = SKY.earth.dist, RHO = Math.asin(1 / NEAR), RHO1 = Math.asin(1 / FAR), EAZ = 8;                 // (EAZ: Earth stands so far to the right of straight ahead, as far from the sun as it does on the ground)
/** Straight speed with a soft beginning (a seconds) and a soft end (b): 0…1 */
const run = (t, S, a, b) => { t = clamp(t, 0, S); const A1 = S - a / 2 - b / 2, c = t - S + b; return (t < a ? t * t / (2 * a) : t < S - b ? t - a / 2 : S - b - a / 2 + c - c * c / (2 * b)) / A1; };
/** How the room leans when Earth is d radii away, so that it stays in the window: at first its edge, then all of it */
const lean = d => mix(0.62, PI / 2, sm(Math.pow(clamp((RHO - Math.asin(1 / d)) / (RHO - RHO1)), 0.9)));
const away = (u, d0 = NEAR) => 1 + (d0 - 1) * Math.pow((FAR - 1) / (d0 - 1), u);
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium", mine = r => r.to === "moon" && r.mf;

// ── getting ready: while she is in the lift and the straps ──
later.forEach((f, i) => { later[i] = (r, ...a) => (r.to === "moon" ? Promise.resolve() : f(r, ...a)); });               // (nobody visits Far Rockaway on the way to the moon)
const part = r => r.mf || (r.mf = { on: false, ready: false, stage: "", d: NEAR, ed: new V3(0, -1, 0), er: new Q4(), star: new Q4(), sun: new V3(0, 1, 0), blue: 1, gray: 0, lamp: 1, beam: 1, swell: 0, dt: 0, at: 0, h: 60, el: 0, y: 0, q0: new Q4(), at3: new THREE.Object3D() });
/** All of it that needs no net, a piece at a time: whoever is in a hurry (land) runs the same generator to its end. */
function* make(r) {
    const F = r.mf, t = tier(), sc = r.out.scene; F.at3.name = "Moon_chase"; sc.add(F.at3); r.trash.push({ dispose() { undress(r); if (F.on) give(r); F.at3.removeFromParent(); if (F.gone) F.pot.drop(F.gone); for (const x of [F.moon, F.C, F.G, F.inn && F.inn.few !== F.inn.all && F.inn.few]) if (x) x.dispose(); } });
    F.moon = makeMoon({ tier: t }); F.moon.obj.visible = false; yield; F.C = yield* landerSteps(r.S.ship, t); r.out.room.add(F.C.obj); yield; F.G = yield* groundSteps({ tier: t, scene: sc }); F.G.obj.visible = false; F.G.obj.add(F.C.skirt); yield; { const m = r.cab.group.getObjectByName("Kneidel_things"); if (m) F.inn = { m, all: m.geometry, few: fewer(m.geometry, { low: 4200, medium: 7000 }[t] || 9000) }; } yield; F.made = true;
}
const maker = r => part(r).gen || (r.mf.gen = make(r));
later.push(async (r, slice, step, grow) => {
    if (r.to !== "moon") return; const F = part(r); await (r.back ? slow(maker(r), slice, null, 14) : grow("moon", maker(r)));      // (behind closed eyelids it may take more of every frame)
    if (r.over) return; for (let n = 0; n < 4 && !F.map; n++) try { F.map = !!(await F.moon.load(slice)); } catch (e) { console.warn("[space ride] the moon's picture", e); await new Promise(q => setTimeout(q, 1200 * (n + 1))); } if (r.over || !F.map) return; r.out.scene.add(F.moon.obj);
    for (let i = 0; i < 9; i++) { await slice(); if (r.over || !F.moon.upload(ctx.renderer, i)) break; } for (const m of F.G.maps || []) { await slice(); if (r.over) return; ctx.renderer.initTexture(m); }
    await slice(); if (r.over) return; warm(r);
    // each of them is drawn once behind the straps, as the ride does with its own (trip.js › rehearse)
    if (r.T < -1) { const l = []; for (const o of [F.moon.obj, F.C.obj, F.G.obj]) o.traverse(m => { if (m.isMesh || m.isPoints) l.push(m); }); if (Array.isArray(r.reh)) r.reh.push(...l.filter(m => !r.reh.includes(m))); else if (r.reh === null) r.reh = l; } F.ready = true;
});

/** It throws no shadow any more, and isn't drawn into anybody else's either (ground-scene.js: what throws one is on layer 9) */
const dark = (G, o) => { G.cast(o, false); o.traverse(m => m.layers.disable(9)); };
/** The shadows' own shaders (for the ship, for its legs, for her), made in the lift and not on the way down */
function warm(r) {
    if (r.mf.on || (r.moon && r.moon.on)) return;          /* (she stands out there already: her shadow is in use) */ const { G, C } = r.mf, her = r.her.obj, home = her.parent, at = home ? home.children.indexOf(her) : -1, seen = her.visible, p = her.position.clone(), q = her.quaternion.clone(); if (!home) return; try { G.obj.visible = C.obj.visible = her.visible = true; G.obj.add(her); G.cast(C.obj, "live"); G.cast(her, "her"); G.look({ camera: ctx.camera, dt: 0, renderer: ctx.renderer }); r.mf.warm = true; }
    finally { dark(G, C.obj); dark(G, her); G.obj.visible = C.obj.visible = false; home.add(her); home.children.pop(); home.children.splice(at, 0, her); her.visible = seen; her.position.copy(p); her.quaternion.copy(q); her.updateMatrixWorld(true); }
}

// ── the little Shlepper on the tower ──
/** From the lift's door on the second booster hangs on the side of the first */
export function dress(r) { const F = part(r); if (!F.pot && !F.bare && r.S && r.S.ship && !ctx.view) F.pot = second(r.S.ship); return F.pot; }
function undress(r) { const F = r.mf; if (F && !F.bare) { F.bare = true; if (F.pot) F.pot.dispose(); } }
for (const k of ["lift", "arm", "enter", "straps", "count", "climb"]) { const was = PH[k]; PH[k] = (r, dt, P) => { if (r.to === "moon") { if (ctx.view) undress(r); else { const s = dress(r); if (s) s.step(r.S.ship); } } return was(r, dt, P); }; }

// ── the picture outside ──
/** From here on the outside is ours. */
function take(r) {
    const F = r.mf, o = r.out; if (F.on) return; F.on = true; F.draw0 = o.draw; F.skin0 = r.skin || null; F.er.copy(o.way.rot); F.star.copy(F.er).invert(); F.sun.copy(o.st.sun); F.sun0 = F.sun.clone(); F.d = F.d0 = 1 + o.st.alt; F.ours = 0; F.ed.set(0, -1, 0); F.stage = "earth"; F.lamps = []; o.scene.traverse(l => { if (l.isLight) F.lamps.push(l); });
    F.draw = cam => draw(r, cam); F.skin = cam => skin(r, cam); o.draw = F.draw; r.skin = F.skin; r.lean = 0; r.moon = Object.assign(r.moon || {}, { on: false, G: F.G });
    // (nobody takes the bubble off her while she is out there: the ride's own last step of getting ready tries it on and off, and after land() that comes late)
    F.suit0 = r.suit.out; r.suit.out = on => F.suit0.call(r.suit, on || r.at === "out");
}
/** And back: the ride finds everything as it left it, over Earth. */
function give(r) {
    const F = r.mf, o = r.out; if (!F || !F.on) return; F.on = false; F.stage = ""; F.beam = 1; F.swell = 0; if (F.inn) F.inn.m.geometry = F.inn.all; o.draw = F.draw0; r.skin = F.skin0; r.lean = null; r.re = null; r.weight = 0; r.shake = null; r.vac = 0; r.at = null; r.open = r.inside = true; o.room.position.set(0, 0, 0); o.room.rotation.set(-r.pr.pitch, 0, 0, "XYZ"); o.room.updateMatrixWorld(true); r.cab.group.visible = true; r.cab.swing(0); r.suit.out = F.suit0; r.suit.out(false); r.lens.troll = 0;
    F.C.obj.visible = false; F.moon.obj.visible = false; F.G.pod(null); dark(F.G, F.C.obj); F.G.obj.visible = false; o.sky.moon.visible = true; o.earth.obj.visible = true; r.moon.on = false; document.body.classList.remove("sp-steer"); if (!r.over) sky(r);
}
/** The same picture in other axes. v → A·v for everything there is: the room, Earth, the sun, the stars. Whoever looks out sees nothing. */
function rebase(r, a) { const F = r.mf, R = r.out.room; F.ed.applyQuaternion(a); F.sun.applyQuaternion(a).normalize(); F.star.premultiply(a); F.er.multiply(_q.copy(a).invert()); R.quaternion.premultiply(a); R.position.applyQuaternion(a); R.updateMatrixWorld(true); }
/** The turn that takes one pair of directions to another (the first exactly, the second as well as it can) */
const _base = (a, b, out) => { const z = _u.crossVectors(a, b).normalize(), y = _w.crossVectors(z, a); return out.setFromRotationMatrix(_n.makeBasis(a, y, z)); };
const pair = (a0, b0, a1, b1) => { const q = _base(a1, b1, new Q4()); return q.multiply(_base(a0, b0, _p).invert()); };
/** Axes "ahead" → the ground's own, and back */
const TO = new Q4().setFromAxisAngle(UPY, (SKY.earth.az - (180 - EAZ)) * D), BACK = TO.clone().invert();
const _c3 = new V3(), _sky = {}, LIT = [1, 0.97, 0.92];
function draw(r, cam) {
    const F = r.mf, o = r.out, dt = F.dt; F.dt = 0; const E = o.earth, K = o.sky, st = o.st, gnd = F.stage === "ground"; st.sun.copy(F.sun); st.sunC.set(...LIT); st.sunK = 1; st.day = F.blue;
    const far = _v.copy(cam.position).applyMatrix4(_m.copy(r.cab.group.matrixWorld).invert()).length(); F.out = far > 3.62; F.C.obj.visible = gnd && F.out; if (F.inn) F.inn.m.geometry = far > 5.2 ? F.inn.few : F.inn.all;          // (from out there nobody sees the buttons on the desk)
    if (F.G.glow) { const w = gnd ? sm((far - 3.3) / 2.6) : 0; if (w !== (F.G.st.glow || 0)) F.G.glow(w); }
    if (gnd) { const near = F.out ? clamp((far - 3.6) * 0.3, 0.05, 0.3) : 0.05; if (Math.abs(cam.near - near) > 1e-4) { cam.near = near; cam.updateProjectionMatrix(); } }
    for (const l of F.lamps) if (l.isDirectionalLight) { l.intensity = 3; l.color.setRGB(...LIT); l.position.copy(F.sun).multiplyScalar(50); } else if (l.isHemisphereLight) { l.intensity = 0.3; l.color.setRGB(0.25, 0.28, 0.36); l.groundColor.setRGB(0.35, 0.55, 0.9).multiplyScalar(F.blue).addScalar(0.4 * F.gray); } else l.intensity = 0;
    if (gnd) { F.G.look({ camera: cam, dt, earth: E, sky: K, renderer: ctx.renderer }); under(F.C.L, F.G.L, 1); eye(F.C.L, cam, F.G.obj); if (r.at === "out" && r.her.obj.parent === F.G.obj) { under(r.hl, F.G.L, 1); r.hl.uVR.value.copy(F.C.L.uVR.value); r.suit.out(true); } return; }
    if (F.stage === "moon") F.G.earthSide(BACK, F.G.turn.lon, F.er);
    F.t = (F.t ?? o.st.o) + dt; E.set(cam, { pos: _c3.copy(F.ed).multiplyScalar(-F.d), rot: F.er, sun: F.sun, t: F.t }); const c0 = CLOUDS + st.o * 0.00016; E.U.uTurn.value = F.stage === "moon" ? 3.84 + F.G.turn.t * 0.0006 : F.turn1 != null ? mix(F.turn1, c0, F.turnK || 0) : c0;
    K.set(Object.assign(_sky, { camera: cam, turn: F.star, sun: F.sun, moon: UPY, day: Math.max(F.blue, 0.55 * F.gray), sunK: 1, sunC: st.sunC, disc: 1, px: ctx.renderer.getPixelRatio(), hide: 0 })); K.moon.visible = false;
    F.moon.obj.visible = F.stage === "moon" && !!F.see; if (F.moon.obj.visible) F.moon.set(cam, { at: F.at, h: F.h, ball: F.ball || 0, dawn: F.dawn ?? 1 });
}
/** (F.ours: how much of it is ours: it comes in over the first two seconds and leaves in the last two) The light in the room: blue from Earth, gray from the moon, and the lamp turned down so that the window is the bright thing. */
const E0 = new V3();
function skin(r, cam) {
    const F = r.mf; if (F.skin0) F.skin0(cam); if (!r.open || r.at === "out") return; const U = r.cab.L, k = F.lamp; E0.set(0.58, 0.88, 1.42).multiplyScalar(0.03 + F.blue); E0.x += 1.0 * F.gray; E0.y += 0.965 * F.gray; E0.z += 0.91 * F.gray; if (F.swell) { E0.x += 0.85 * F.swell; E0.y += 0.60 * F.swell; E0.z += 0.26 * F.swell; } if (F.beam < 1) U.uRSunC.value.multiplyScalar(F.beam); const m = F.ours; U.uRWinC.value[0].lerp(_v.copy(E0).multiplyScalar(1.15), m); U.uRWinC.value[1].lerp(_v.copy(E0).multiplyScalar(0.55), m); U.uRWinC.value[2].lerp(_v.copy(E0).multiplyScalar(0.10), m); U.uRAmb.value.lerp(_v.set(0.25, 0.232, 0.215).multiplyScalar(0.35 + 0.65 * k).addScaledVector(E0, 0.085), m); U.uRLamp.value.multiplyScalar(mix(1, k, m)); under(r.hl, U, 1);
}

// ── what the parts share ──
const phase = (r, dt) => { const F = r.mf; F.dt += dt; r.orb += dt * 0.5; r.floaty = r.weight ? 0 : (r.floaty || 0) + dt; r.lens.hand(dt); { const p = r.phase; if (p === "m_burn") { const ask = r.quick && !F.rush && r.t > 1.5 && r.t < 6 ? W.skip : ""; press(r, ask); bare(!ask); } else if (p !== "m_coast") press(r, ""); } door(r, ""); if (F.stage === "earth" && r.T - T.part < 42) r.out.booster(r.S.ship, r.T - T.part); };
/** She has seen it: one press, and the way to the edge of the moon goes four times as fast. The same shot, nothing left out; the last seconds of it at their own pace. */
function haste(r, dt, P) { const F = r.mf; if (r.quick && P && P.interact && !F.rush && r.word !== W.poke) F.rush = 0.01; if (!F.rush) return dt; F.rush = r.phase === "m_turn" && r.t > PART.turn - 4.5 ? Math.max(0.01, F.rush - dt * 1.6) : Math.min(1, F.rush + dt * 1.6); const x = dt * 3 * F.rush; r.t += x; return dt + x; }
const talk = (r, w, s) => { if (!r.mf.rush) lulu(r, w, s); };
const calmK = () => (calm() ? 0.3 : 1);
/** She holds the rail at the window and hangs in the air (k = 1) or stands on her feet (0) */
function rail(r, dt, k = 1) {
    const s = r.secs, F = r.mf, b = calmK() * k * (F.calm ?? 1), p = r.gp, q = r.gr; F.low = (F.low || 0) + ((1 - k) * 0.10 - (F.low || 0)) * Math.min(1, dt * 1.6); r.her.obj.position.set(p.x + 0.014 * b * Math.sin(s * 0.41), p.y - F.low + 0.030 * b * Math.sin(s * 0.53), p.z + 0.010 * b * Math.sin(s * 0.33 + 1)); r.her.obj.rotation.set(q.x * (0.4 + 0.6 * k) + 0.028 * b * Math.sin(s * 0.37 + 2), q.y + 0.03 * b * Math.sin(s * 0.29), q.z + 0.030 * b * Math.sin(s * 0.31 + 1), "YXZ");
    r.act.set("look", 0.15 + 0.85 * k, k > 0.5 ? 5 : 16); r.act.look.y += (-r.lens.yaw * 0.5 - r.act.look.y) * Math.min(1, dt * 1.5); r.act.look.x += (0.04 - r.lens.pitch * 0.5 - r.act.look.x) * Math.min(1, dt * 1.5);
}
/** The push of an engine: 0…1. Felt in the floor, in the things that hang, in the hands; not heard, but for what rattles */
function push(r, k, dt) { r.re = r.re || { flame: 0, shake: 0, air: 0 }; r.re.shake = 0.42 * k; r.shake = 0.34 * k; r.weight = k > 0.02 ? 0.75 * k : 0; if (k > 0.2 && !calm() && (r.rumT = (r.rumT || 0) - dt) < 0) { r.rumT = 0.17; rumble(0.45 * k, 0.25 * k, 190); } }
/** The window, close: nearly all of the picture */
const CLOSE = t => (t ? [[0.05, 0.40, -1.95], [0.02, 0.235, -3.1], 74] : [[0.06, 0.31, -1.62], [0.03, 0.255, -3.1], 54]);
const win = (r, w = 0.7, k = 0, fov = 0) => { const t = tall(), a = SHOT.window(t), b = CLOSE(t), m = (p, q) => p.map((v, i) => mix(v, q[i], k)); r.lens.in(r.cab.group); r.lens.shot(m(a[0], b[0]), m(a[1], b[1]), fov || mix(a[2], b[2], k), w); };
const bare = on => document.body.classList.toggle("sp-bare", !!on);

// ── the joint: the first look at Earth stays what it is; when she has seen enough, it goes on instead of back ──
const window0 = PH.window;
PH.window = (r, dt, P) => {
    if (!mine(r)) return window0(r, dt, P); const was = RL.on, yes = r.t > RIDE.prompt && (P.interact || P.confirm), F = r.mf; RL.on = W.on; try { window0(r, dt, P); } finally { RL.on = was; } if (r.phase !== "window") return; if (yes) F.want = r.t; if (!F.want) return; press(r, "");
    if (!F.ready) { if (r.t > F.want + 20) F.want = 0; return; } F.want = 0; Hum.music(false); document.body.classList.remove("sp-soft", "sp-look"); emit("space:window", { s: Math.round(r.t) }); r.saw.push("window"); take(r); go(r, "m_burn");
};
/** Earth so far away after s seconds of the burn and the coast */
function recede(r, s) {
    const F = r.mf, S = PART.burn + PART.coast; F.d = away(run(s, S, 3.5, 4.5), F.d0); F.ours = sm(s / 2); sunOf(-1.08, _v, 0.62); F.sun.copy(F.sun0).lerp(_v, sm(s / (S * 0.8))).normalize(); track(r.orb, r.out.way); F.er.copy(r.out.way.rot); F.star.copy(F.er).invert(); r.out.st.o = r.orb; r.out.room.quaternion.setFromAxisAngle(RIGHT, -lean(F.d)); near(F);
}
const near = F => { const rho = Math.asin(1 / F.d) / RHO; F.blue = 0.85 * clamp(F.sun.y * 1.6 + 0.2) * Math.pow(rho, 1.4); F.lamp = 0.45 + 0.55 * rho; };
/** The second push. */
PH.m_burn = (r, dt, P) => {
    dt = haste(r, dt, P); const F = r.mf, s = r.t, k = sm((s - 1.2) / 1.4) * (1 - sm((s - PART.burn + 1.1) / 0.5)); phase(r, dt); recede(r, s); push(r, k, dt); rail(r, dt, 1 - k); win(r, 0.8, 0); if (s > 0.2) once(r, "mb0", () => { if (!r.quick) tz(r, W.tz.rail, 3); }); if (s > 1.2) once(r, "mb1", () => { Hum.thunk(0.22); rumble(0.5, 0.4, 220); }); if (s > 2.6) once(r, "mb2", () => talk(r, one(W.burn), 2.2)); if (s >= PART.burn - 0.7) once(r, "mb3", () => Hum.thunk(0.10));
    if (s >= PART.burn) { push(r, 0, dt); F.gone = F.pot ? F.pot.loose() : null; if (F.gone) { drift(r, 0); r.out.room.add(F.gone); Hum.knock(0.12); rumble(0.3, 0.2, 120); } go(r, "m_coast"); }
};
/** It lets go and turns over, slowly, on its way to nowhere */
function drift(r, s) { const g = r.mf.gone; if (!g) return; if (s > 11) { r.mf.pot.drop(g); r.mf.gone = null; return; } g.position.set(-15 + 2.5 * s, -22 + 3.3 * s + 0.05 * s * s, -30 - 4.6 * s); g.rotation.set(-0.5 - 0.10 * s, 0.4, -0.55 - 0.16 * s); }
/** The long quiet. */
PH.m_coast = (r, dt, P) => {
    dt = haste(r, dt, P); const F = r.mf, s = r.t, k = r.cab.kugel, t = tall(); let ask = ""; phase(r, dt); recede(r, s + PART.burn); rail(r, dt, 1); drift(r, s); win(r, 0.6, 0.55 * sm((s - 4) / 7)); if (s > 0.9) once(r, "mc0", () => { if (!r.quick) tz(r, W.tz.gone, 3.2); }); if (s > 5) once(r, "mc1", () => { if (r.quick) return; Hum.whoosh(0.015, 0.5); tz(r, W.tz.far[0], 2.2); });
    // the kugel comes by, on its napkin, and for a second there is no Earth
    if (k && k.on) {
        const u = clamp((s - 5.4) / 6.2); if (!F.poked) { const x = mix(t ? 0.62 : 0.95, t ? -0.58 : -0.85, sm(u) * 0.75 + u * 0.25); _v.set(x, (t ? 0.30 : 0.29) + 0.05 * Math.sin(u * 5) - 0.10 * (1 - u), t ? -2.90 : -2.42).sub(k.p).multiplyScalar(s < 5.4 ? 0.7 : 3); k.v.lerp(_v, Math.min(1, dt * 3)); if (u > 0.36 && u < 0.72) ask = W.poke; }
        if (u > 0.40) once(r, "mc2", () => talk(r, W.kugel, 2.4)); if (ask && P.interact) { F.poked = s; ask = ""; k.v.set(-0.62, 0.34, 0.22); Hum.touch(0.25); rumble(0.12, 0.2, 60); } if (F.poked && s > F.poked + 0.8) once(r, "mc3", () => talk(r, W.there, 2));
    }
    if (k && k.on && s > 11.7) k.v.lerp(_v.set(-0.5, -0.25, 1.1), Math.min(1, dt * 4));               // (and on it goes, behind her)
    press(r, ask); bare(!ask); if (s > PART.coast - 3.4) once(r, "mc4", () => { if (!F.poked) talk(r, W.small, 1.8); }); if (s > PART.coast - 1.5) once(r, "mc5", () => { if (!r.quick) tz(r, W.tz.far[1], 1.5); }); if (s >= PART.coast) { press(r, ""); go(r, "m_turn"); }
};
/** It turns round. The stars go out along a round edge: something is in front of them, and it has no light of its own. She stops moving. Then the first rim catches the sun, then all of them, it is a ball, it is a ground, and Earth
 *  comes up over it. Nobody says a word and nothing is on the screen. */
PH.m_turn = (r, dt, P) => {
    dt = haste(r, dt, P); const F = r.mf, s = r.t, R = r.out.room, t = tall(), A1 = 3.0, A2 = 9.6; phase(r, dt); bare(true); F.calm = 1 - 0.85 * sm((s - 1.4) / 1.2) * (1 - sm((s - 10) / 3)); rail(r, dt, 1);
    if (!F.round) { F.round = true; if (F.gone) { F.pot.drop(F.gone); F.gone = null; } rebase(r, pair(F.ed, F.sun, ahead(EAZ + 124, 18), ahead(SUN.az, SUN.up))); F.q0.copy(R.quaternion); F.see = false; }
    // where the window looks: round to the dark edge, with it as it comes nearer, and level at the end
    const u = sm(s / A1), k = sm((s - A1 + 0.9) / 2.6), up = sm((s - 10) / 8), flat = sm((s - 5.6) / (A2 - 5.6)), look = mix(mix(4, t ? -13 : -17, k), mix(-7.5, -3.2, up), flat); facing(mix(4, EAZ - 1.5, up), look, -13 * (1 - sm((s - 3.5) / 5.5)), F.q1 || (F.q1 = new Q4())); if (s < A1) R.quaternion.copy(F.q0).slerp(F.q1, u); else R.quaternion.copy(F.q1);
    // (she has turned away from Earth: from now on it is where the ground will have it, still under the edge)
    if (u > 0.6 && F.stage === "earth") { F.stage = "moon"; F.see = true; F.d = FAR; }
    if (F.stage === "moon") { const go1 = run(s - 7.6, PART.turn - 7.6, 3, 1.5); F.ball = 1 - flat; F.dawn = sm((s - 4.3) / 3.0) ** 1.2; F.at = 84 * go1; F.h = mix(mix(84, 32, sm((s - 4.4) / 4.6)), 24, sm((s - 8) / 9)); F.el = mix(-15.5, 3.2, go1) - 26 * F.ball - 5 * (1 - sm((s - 8) / 3)); ahead(EAZ, F.el, F.ed); ahead(SUN.az, SUN.up, F.sun); }
    // (the sun goes by behind her while it turns: not as a flash over the brass but as a slow warm breath; not at all for whoever wants it calm)
    F.beam = Math.max(1 - sm(s / 0.8), sm((s - 7.2) / 3)); F.swell = calm() ? 0 : 0.55 * Math.exp(-(((s - 1.9) / 0.7) ** 2)); F.gray = 0.62 * (F.stage === "moon" ? F.dawn : 0); F.blue += ((F.stage === "earth" ? 0.02 : 0.05 * sm((s - 10) / 3)) - F.blue) * Math.min(1, dt * 2.5); F.lamp += ((0.22 + 0.2 * (1 - u)) - F.lamp) * Math.min(1, dt * 1.2); win(r, 0.55, 0.55 + 0.45 * sm(s / 5), mix(t ? 74 : 55, t ? 52 : 38, sm((s - 9) / 8))); if (s > 4.5) once(r, "mt0", () => Hum.breath(0.045)); if (s > 10.6) Hum.music(true, r.secs, 0.9); if (s > 15.2) once(r, "mt1", () => lulu(r, W.rise, 3));
    if (s >= PART.turn) { F.calm = F.beam = 1; F.swell = 0; F.ball = 0; F.dawn = 1; F.rush = 0; F.h0 = F.h; F.el0 = F.el; go(r, "m_down"); }
};

// ── the ground ──
/** The Kneidel over the ground, y metres over where it will stand (its shadow comes in when it is near enough to fall on ground one sees) */
function stand(r) { const F = r.mf, d = F.dr, R = r.out.room, live = F.y < 50; if (live && F.shade !== "live") { F.shade = "live"; F.G.cast(F.C.obj, "live"); } else if (!live && F.shade) { F.shade = ""; dark(F.G, F.C.obj); } R.position.set(d.x, HIGH + F.y, d.z); F.at3.position.copy(R.position); R.updateMatrixWorld(true); F.at3.updateMatrixWorld(true); }
const YAW = -PI / 2, still = { x: 0, z: 0, vx: 0, vz: 0 };         // (it stands with its hatch toward +z, where the ladder comes down: SPOT.out)
/** It stands where it stands, whichever way she came */
function parked(r) { const F = r.mf, C = F.C; F.dr = Object.assign({}, still); F.y = 0; r.out.room.quaternion.setFromEuler(_e.set(0, YAW, 0, "YXZ")); stand(r); C.legs(1); C.flame(0, 0); C.blow(0, 0); dark(F.G, C.obj); F.shade = ""; F.G.pod(C.obj); }
/** The axes of the ground, while there is nothing but Earth and stars in the window */
function toGround(r) { const F = r.mf; F.stage = "ground"; F.see = false; F.moon.obj.visible = false; F.ed.set(...SKY.earth.dir); F.sun.set(...SKY.sun.dir); F.d = FAR; r.out.sky.stars.parent.quaternion.copy(F.star); F.G.obj.visible = true; }
const way = (az, el, out) => { const c = Math.cos(el * D); return out.set(Math.sin(az * D) * c, Math.sin(el * D), Math.cos(az * D) * c); };
/** A shot of the Kneidel from outside: from the side az, so far away, so high over its middle; it looks past it, half way to Earth */
function outside(r, az, dist, up, el, w, fov, side = 0.5) { const F = r.mf, c = way(az, 0, new V3()).multiplyScalar(dist), q = F.at3.position; c.y = Math.max(up, F.G.h(c.x + q.x, c.z + q.z) + 1.7 - q.y); const to = (az + 180) * D, turn = Math.atan2(Math.sin(SKY.earth.az * D - to), Math.cos(SKY.earth.az * D - to)); way(to / D + turn / D * side, el, _w).multiplyScalar(dist).add(c); r.lens.in(F.at3); r.lens.shot([c.x, c.y, c.z], [_w.x, _w.y, _w.z], fov, w); }
/** The way down. She leans it with one hand; it knows where to stand. */
PH.m_down = (r, dt, P) => {
    const F = r.mf, s = r.t, R = r.out.room, G = F.G, C = F.C, t = tall(), TD = DOWN.touch, burn = s < TD - 0.45 ? sm((s - 0.8) / 1.5) : 0; phase(r, dt); push(r, 0.42 * burn, dt); if (s >= TD) r.weight = 0.17; rail(r, dt, 1 - 0.7 * burn); F.lamp += (0.6 - F.lamp) * Math.min(1, dt); bare(true); document.body.classList.toggle("sp-steer", s > 6 && s < TD - 1);
    if (s < DOWN.swap) { const u = sm(s / (DOWN.swap - 0.3)); F.el = mix(F.el0, SKY.earth.el, u); F.at += dt * 5; F.h = mix(F.h0, F.h0 * 0.86, u); ahead(EAZ, F.el, F.ed); facing(mix(EAZ - 1.5, EAZ, u), mix(-3.2, t ? 27 : 22, u), 0, R.quaternion); F.gray = 0.62 * (1 - u); win(r, 1.2, 1 - u, mix(t ? 52 : 38, t ? 70 : 55, u)); if (s > 1.0) once(r, "md0", () => { Hum.thunk(0.25); rumble(0.4, 0.3, 200); }); return; }
    if (F.stage !== "ground") { rebase(r, TO); toGround(r); F.shade = ""; C.whole(false); C.legs(1); C.ladder(0); C.hatch(0); const a = Math.random() * 6.28, m = 4.5 + 2 * Math.random(); F.dr = { x: Math.cos(a) * m, z: Math.sin(a) * m, vx: Math.sin(a) * 0.7, vz: -Math.cos(a) * 0.7 }; F.qs = R.quaternion.clone(); F.hard = 0; F.down = false; Hum.music(false); }
    // how high: fast at first, at the end a hand's breadth at a time
    const u = clamp((s - DOWN.swap) / (TD - DOWN.swap)), left = Math.max(0, TD - s); F.y = (DOWN.from - 0.8 * (TD - DOWN.swap)) * Math.pow(1 - u, 3.1) + 0.8 * left; const d = F.dr, mx = P.moveX || input.moveX || 0, my = P.moveY || input.moveY || 0, high = clamp(F.y / 26);
    if (s < TD) { const az = (F.az || 128) * D, fx = -Math.sin(az), fz = -Math.cos(az), pull = mix(1.5, 0.05, high), hold = mix(1.6, 0.16, high), k = DOWN.push * clamp(F.y / 5); d.vx += ((-fz * mx - fx * my) * k - d.x * pull - d.vx * hold) * dt; d.vz += ((fx * mx - fz * my) * k - d.z * pull - d.vz * hold) * dt; d.x += d.vx * dt; d.z += d.vz * dt; const m = Math.hypot(d.x, d.z); if (m > DOWN.off) { d.x *= DOWN.off / m; d.z *= DOWN.off / m; } if (Math.abs(mx) + Math.abs(my) > 0.3) F.leaned = (F.leaned || 0) + dt; }
    else if (!F.down) { F.down = true; const v = Math.hypot(d.vx, d.vz) + Math.hypot(d.x, d.z) * 0.8; F.hard = clamp(v / 1.6); F.off = +Math.hypot(d.x, d.z).toFixed(2); F.lx = d.x; F.lz = d.z; Hum.touch(0.6 + 0.4 * F.hard); Hum.thunk(0.2 + 0.2 * F.hard); rumble(0.6 + 0.4 * F.hard, 0.7, 200); r.cab.pencil.v.y -= 0.8; if (r.cab.kugel) r.cab.kugel.v.y += 0.8 + 2 * F.hard; G.dust(0, 0, 1, null); blow(G, d, G.grains.N >> 3, 0.75); r.saw.push("moon"); emit("space:moon", { on: true, hard: F.hard }); }
    if (F.down) { const q = s - TD, e = Math.exp(-q * 5); d.x = F.lx * e; d.z = F.lz * e; F.y = -(0.10 + 0.22 * F.hard) * Math.exp(-q * 2.6) * Math.sin(q * 6.5) * calmK(); }
    { const lev = sm((s - DOWN.swap) / 1.95), w = (s < TD ? sm((s - DOWN.out) / 1.6) : Math.exp(-(s - TD) * 3)) * calmK()          /* (level while the lens goes out at the window: it would feel the tilt as a jerk) */, tx = clamp(d.vx * 0.05, -0.16, 0.16) * w, tz1 = clamp(d.vz * 0.05, -0.16, 0.16) * w, a = Math.hypot(tx, tz1); if (lev < 1) R.quaternion.copy(F.qs).slerp(facing(180 - SKY.earth.az, 0, 0, _q), lev); else R.quaternion.setFromEuler(_e.set(0, mix((SKY.earth.az - 180) * D, YAW, sm((s - 6.8) / 6.4)), 0, "YXZ")); if (a > 1e-4) R.quaternion.premultiply(_q.setFromAxisAngle(_v.set(tz1 / a, 0, -tx / a), a)); stand(r); }
    C.flame(s < TD - 0.45 ? 0.55 + 0.45 * sm(1 - F.y / 60) : 0, r.secs); if (s > TD - 0.45) once(r, "md1", () => Hum.knock(0.05));
    C.blow(s < TD ? sm(1 - F.y / 17) : Math.exp(-(s - TD) * 1.3), r.secs, d.x, d.z);
    // the wind of the bell on ground nobody ever swept: flat, straight, everywhere at once
    if (F.y < 20 && s < TD - 0.4) { F.dn = (F.dn || 0) + dt * G.grains.N * mix(0.42, 0.06, F.y / 20); const n = Math.min(60, F.dn | 0); F.dn -= n; blow(G, d, n, mix(1, 0.4, F.y / 20)); }
    // out through the back window with the lens, and round it
    if (s < DOWN.out) { r.lens.in(r.cab.group); r.open = true; C.open(true); if (s < DOWN.swap + 0.9) r.lens.shot([0.25, 0.45, 1.4], [0, 0.20, -3], t ? 74 : 60, 1.7); else r.lens.shot([0, 0.44, 6.4], [0, 0.20, -3], t ? 74 : 60, 1.9); }
    else { const az = F.az = mix(128, t ? 118 : 110, sm((s - DOWN.out) / 8)), lo = sm((70 - F.y) / 65); outside(r, az, mix(mix(12, 20, sm((s - DOWN.out) / 3)), t ? 25 : 19, lo), mix(6, -2.4, lo), mix(t ? -7 : -8, t ? 5 : 4.5, lo), 1.1, t ? 68 : 56); if (F.out && r.lens.c.length() > 14) { r.open = false; C.open(false); } }
    if (s > 6.4) once(r, "md2", () => { if (!r.quick) lulu(r, one(W.down), 2.4); }); if (s > 9.6 && !(F.leaned > 0.5)) once(r, "md3", () => lulu(r, W.lean, 2.4)); if (F.down && s > TD + 0.7) once(r, "md4", () => lulu(r, one(F.hard > DOWN.soft ? W.hard : W.soft), 2)); if (s >= PART.down) { parked(r); go(r, "m_out"); }
};
function blow(G, d, n, k) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = 1.2 + 2.5 * Math.random(), v = (4 + 9 * Math.random()) * k, x = d.x + Math.sin(a) * q, z = d.z + Math.cos(a) * q; G.grains.grain(x, G.h(x, z) + 0.05, z, Math.sin(a) * v, 0.25 + 0.9 * Math.random() ** 2, Math.cos(a) * v, i % 4 === 0); } }

// ── the ladder ──
/** Out of the room's metres into the ground's (it stands still, its hatch toward +z) */
const spot = (x, y, z, out) => out.set(-z, y + HIGH, x);
/** She is given to the ground */
function outHer(r) { const F = r.mf, o = r.her.obj; if (o.parent !== F.G.obj) { F.G.obj.add(o); o.rotation.reorder("YXZ"); o.scale.setScalar(1); o.visible = true; r.act.snap(); F.G.cast(o, "her"); } r.suit.out(true); r.seated = r.inside = false; r.at = "out"; }
/** Hand under hand: u down the ladder (0 the doormat, 1 the ground), s = seconds of climbing */
function climb(r, u, s, dt) { const o = r.her.obj, w = s * 5.2, a = Math.sin(w); r.mf.C.rung(u, _v); spot(_v.x + 0.10, _v.y + 0.05 * Math.abs(a), 0, o.position); o.rotation.set(-0.16, PI, 0.035 * a, "YXZ"); r.act.set("catch", 0.1, 14); r.act.add = { UpperArmL: [-0.55 + 0.42 * a, -0.05], UpperArmR: [-0.55 - 0.42 * a, 0.05], ForeArmL: [-0.35, 0], ForeArmR: [-0.35, 0], ThighL: [-0.35 - 0.50 * a, 0], ThighR: [-0.45 + 0.50 * a, 0], ShinL: [0.15 + 0.45 * a, 0], ShinR: [0.1 - 0.45 * a, 0], Head: [0.25, 0, 0] }; r.act.update(dt, null); }
const pose = (r, dt, p, w, q, add = {}) => { r.act.add = add; r.act.set(p, w, q); r.act.update(dt, null); };
PH.m_out = (r, dt) => {
    const F = r.mf, C = F.C, G = F.G, t = tall(), s = r.t * (r.quick ? 1.18 : 1), o = r.her.obj, LOW = SPOT.out; phase(r, dt); push(r, 0, dt); bare(true); F.lamp = 1; r.weight = 0.17; r.vac = sm((s - 1.0) / 2.2); document.body.classList.remove("sp-steer"); r.lens.in(F.at3);
    { const a = sm(s / 3.4), near1 = sm((s - 4.6) / 5); way(mix(t ? 118 : 110, t ? 30 : 38, a), 0, _v).multiplyScalar(mix(t ? 25 : 19, t ? 14.5 : 13, a)); r.lens.shot([mix(_v.x, t ? 3.6 : 4.2, near1), mix(-2.2, -2.9, near1), mix(_v.z, t ? 11.0 : 9.8, near1)], [mix(0.3, 0, near1), mix(-0.9, -3.75, near1), mix(2.6 * a, 5.9, near1)], t ? 62 : 50, 1.5); }
    if (s > 0.9) once(r, "mo0", () => Hum.whoosh(0.09, 2.4)); if (s > 0.8) C.ladder(clamp((s - 0.8) / 0.9)); if (s > 1.72) once(r, "mo1", () => { C.whole(true); Hum.thunk(0.14); rumble(0.2, 0.2, 80); G.pod(C.obj); G.dust(0, 4.9, 0.12, { x: 0, z: 1 }); }); C.hatch(sm((s - 1.7) / 1.3)); if (s > 1.7) { r.open = true; C.open(true); r.cab.swing(1); } if (s < 1.6) return; outHer(r); const S1 = 4.0, S2 = 4.9, S3 = 9.0, S4 = 10.0;
    if (s < S1) { spot(mix(2.2, 3.30, sm((s - 2.6) / 1.3)), -1.75, 0, o.position); o.rotation.set(0, 0, 0, "YXZ"); pose(r, dt, "reach", 0.15, 10, { UpperArmL: [0.4, 0.2], UpperArmR: [0.9, -0.2] }); }
    else if (s < S2) { const u = sm((s - S1) / (S2 - S1)); spot(mix(3.30, 3.62, u), -1.75, 0, o.position); o.rotation.set(-0.16 * u, PI * u, 0, "YXZ"); pose(r, dt, "catch", 0.1, 10); if (u > 0.3) once(r, "mo2", () => { if (!r.quick) lulu(r, W.door, 2.4); }); }
    else if (s < S3) { climb(r, 0.80 * (s - S2) / (S3 - S2), s - S2, dt); const n = Math.floor((s - S2) * 5.2 / PI); if (n !== F.rn) { F.rn = n; Hum.touch(0.14); rumble(0.08, 0.12, 40); } o.position.lerp(spot(3.62, -1.75, 0, _w), 1 - sm((s - S2) / 0.5)); }
    else { const u = clamp((s - S3) / (S4 - S3)), y1 = G.h(LOW.x, LOW.z); C.rung(0.80, _v); const y0 = _v.y + HIGH, z0 = _v.x + 0.10; o.position.set(0, y0 + 0.35 * u + (y1 - y0 - 0.35) * u * u, mix(z0, LOW.z, u)); o.rotation.set(-0.16 * (1 - u), PI * (1 - sm((s - S3 - 0.15) / 1.7)), 0, "YXZ"); pose(r, dt, "catch", 0.4, 7); if (u >= 1) once(r, "mo3", () => { Hum.touch(0.7); rumble(0.5, 0.4, 130); G.dust(LOW.x, LOW.z, 0.35, null); }); }
    if (s > PART.out) { r.act.add = {}; o.position.set(LOW.x, G.h(LOW.x, LOW.z), LOW.z); o.rotation.set(0, 0, 0, "YXZ"); C.open(false); dark(G, o); begin(r); }
};
/** Up again, the hatch, the air. */
PH.m_in = (r, dt) => {
    if (!(r.mf && r.mf.on) && !adopt(r)) { homeNow(r); return; } const F = r.mf, C = F.C, G = F.G, t = tall(), s = r.t, o = r.her.obj; phase(r, dt); bare(true); push(r, 0, dt); r.weight = 0.17; r.vac = 1 - sm((s - 5.6) / 1.4); r.lens.in(F.at3); r.lens.shot([t ? 6.4 : 7.4, s < 4 ? -2.7 : -1.2, t ? 12.5 : 11.4], [0.2, s < 4 ? -2.4 : -0.9, 3.0], t ? 62 : 50, 1.2);
    if (!F.going) { F.going = true; F.p0 = o.position.clone(); F.r0 = o.rotation.y; outHer(r); C.open(true); r.open = true; r.cab.swing(1); } if (!F.shut) outHer(r); C.rung(0.94, _v); const z0 = _v.x + 0.10;
    if (s < 1.0) { const u = sm(s), y = Math.atan2(Math.sin(PI - F.r0), Math.cos(PI - F.r0)); o.position.set(mix(F.p0.x, 0, u), mix(F.p0.y, _v.y + HIGH, u) + 1.4 * u * (1 - u), mix(F.p0.z, z0, u)); o.rotation.set(0, F.r0 + y * u, 0, "YXZ"); pose(r, dt, "catch", 0.2, 9); }
    else if (s < 4.4) { climb(r, 0.94 * (4.4 - s) / 3.4, s * 1.1, dt); const n = Math.floor(s * 1.8); if (n !== F.rn) { F.rn = n; Hum.touch(0.14); } } else if (!F.shut) { spot(mix(3.62, 2.0, sm((s - 4.4) / 1.1)), -1.75, 0, o.position); o.rotation.set(0, PI, 0, "YXZ"); pose(r, dt, "reach", 0.15, 10); }
    if (s > 4.8) C.whole(false); C.hatch(1 - sm((s - 5.2) / 0.9)); C.ladder(1 - clamp((s - 5.0) / 0.8)); if (s > 6.15 && !F.shut) { F.shut = true; Hum.thunk(0.3); Hum.whoosh(0.08, 1.6); rumble(0.4, 0.5, 120); r.open = false; C.open(false); dark(G, o); inside(r); G.pod(C.obj); } if (s >= PART.in) go(r, "m_back");
};
/** She is in the room again, at the rail, without the bubble */
function inside(r) { const G = SHOT.glued(tall()), o = r.her.obj; r.at = null; r.suit.out(false); r.inside = r.seated = r.strapped = true; r.cab.swing(0); r.cab.group.add(o); r.gp = new V3(...G.p); r.gr = new THREE.Euler(G.r[0], PI + G.r[1], G.r[2], "YXZ"); r.mf.low = 0; o.scale.setScalar(1); o.position.copy(r.gp); o.rotation.copy(r.gr); o.visible = true; r.act.add = {}; r.act.set("look", 1, 6); r.act.snap(); r.cab.shut.fill(0); r.cab.free.fill(1); }

// ── the way back ──
PH.m_back = (r, dt) => {
    const F = r.mf, s = r.t, R = r.out.room, G = F.G, C = F.C, t = tall(); phase(r, dt); bare(true); rail(r, dt, 1);
    if (F.stage === "ground") {
        if (!F.up) { F.up = true; F.dr = Object.assign({}, still); G.pod(null); F.shade = ""; C.whole(false); C.legs(1); C.ladder(0); C.hatch(0); r.open = false; C.open(false); }
        const k = sm((s - 0.8) / 0.5); F.y = 0.92 * Math.pow(Math.max(0, s - 1.1), 2.55); push(r, 0.8 * k * (1 - sm((s - 8.4) / 1)), dt); r.weight = s < 9.2 ? 0.5 : 0; C.flame(k, r.secs); if (s > 0.8) once(r, "mk0", () => { Hum.thunk(0.25); rumble(0.8, 0.6, 300); G.dust(0, 0, 1, null); }); if (s > 4.6) once(r, "mk1", () => lulu(r, W.up, 2.8)); if (s < 3.4 && s > 0.9) C.blow(k * Math.exp(-F.y / 9), r.secs); if (s < 3.4 && s > 0.9) blow(G, F.dr, dt > 0 ? Math.ceil(G.grains.N * 0.42 * dt) : 0, 1);
        facing(180 - mix(90, SKY.earth.az, sm((s - 3) / 4.2)), mix(0, t ? 27 : 22, sm((s - UP.in + 0.6) / 2.2)), 0, R.quaternion); stand(r); C.legs(1 - sm((s - 3.6) / 1.4));
        // it goes up, the lens over its shoulder, and everything she did today is a few marks in the dust
        if (s < UP.in) { const a = sm((s - 1.2) / 5); way(mix(40, 128, a), 0, _v).multiplyScalar(mix(t ? 17 : 14, t ? 12 : 11, a)); r.lens.in(F.at3); r.lens.reach = [0.42, 0.3]; r.lens.shot([_v.x, mix(-1.6, 6.5, sm((s - 0.9) / 3.2)), _v.z], [-_v.x * 0.35 * a, mix(-1.2, -5.5, sm((s - 1.0) / 2.6)) + 6 * sm((s - 6.2) / 1.4), mix(1, -_v.z * 0.35, a)], t ? 66 : 56, 1.3); }
        else { r.open = true; C.open(true); r.lens.in(r.cab.group); if (r.lens.c.z > 4.6 && s < UP.in + 1.4) r.lens.shot([0, 0.44, 3.9], [0, 0.22, -3], t ? 72 : 58, 2.6); else win(r, 1.9, 0); }
        if (s < UP.swap) return; rebase(r, BACK); F.stage = "moon"; F.see = true; R.position.set(0, 0, 0); push(r, 0, dt); F.at = 96; F.h = 24; F.d = FAR; F.ball = 0; F.dawn = 1; G.obj.visible = false; dark(G, C.obj); C.open(false); C.flame(0, 0); F.el = SKY.earth.el;
    }
    const u = run(s - UP.near, PART.back - UP.near, 4, 3.5); F.d = 1 + (FAR - 1) * Math.pow((NEAR - 1) / (FAR - 1), u); if (s > 12.8) Hum.music(true, r.secs, 0.8);
    if (F.stage === "moon") {
        const a = s - UP.swap; F.at += dt * (6 + 5 * sm(a / 4)); F.h = mix(24, 66, sm(a / 7)); F.el = SKY.earth.el + 26 * sm((a - 2.6) / 5.4); ahead(EAZ, F.el, F.ed); ahead(SUN.az, SUN.up, F.sun); const down = sm(a / 2.2) * (1 - sm((a - 2.8) / 4.2)); facing(EAZ, mix(mix(t ? 27 : 22, F.el, sm(a / 5)), -1, down), 0, R.quaternion); F.gray = 0.55 * down; F.blue = 0.08; F.lamp = 0.4; win(r, 0.8, 0.5 * sm(a / 3));
        if (s < UP.free) return; rebase(r, new Q4().setFromAxisAngle(RIGHT, -PI / 2).multiply(R.quaternion.clone().invert())); F.stage = "earth"; F.see = false; F.s0 = { er: F.er.clone(), star: F.star.clone(), sun: F.sun.clone(), ed: F.ed.clone() }; F.turn1 = 3.84 + G.turn.t * 0.0006;
    }
    // Earth grows, the ship comes round to where the ride knows its way
    const k = sm((s - UP.free) / (PART.back - UP.free - 1)), S0 = F.s0; F.turnK = k; track(r.orb, r.out.way); r.out.st.o = r.orb; F.er.copy(S0.er).slerp(r.out.way.rot, k); F.star.copy(S0.star).slerp(_q.copy(r.out.way.rot).invert(), k); sunOf(r.sun.a, _v, r.sun.side); F.sun.copy(S0.sun).lerp(_v, k).normalize(); F.ed.copy(S0.ed).lerp(_v.set(0, -1, 0), k).normalize(); R.quaternion.setFromAxisAngle(RIGHT, -lean(F.d)); near(F); F.gray = 0; F.ours = 1 - sm((s - PART.back + 2) / 1.9); win(r, 0.6, 0.5 * (1 - k));
    if (s > 21) once(r, "mk2", () => lulu(r, W.home[0], 2.2)); if (s > 27) once(r, "mk3", () => tz(r, W.tz.back, 3)); if (s >= PART.back) { F.turn1 = null; give(r); r.saw.push("back"); emit("space:moon", { on: false }); homeNow(r); }
};

// ── without the flight ──
/** Is everything there that land() needs? (No: land() makes the rest at once, which takes a second or two.) */
export const made = r => !!(r && r.ready >= 2 && r.mf && r.mf.made);
/** From the pad into the sky without having flown: the room over Earth, the site as after a start */
function aboard(r) {
    r.T = 300; r.orb = 120; r.sun = null; r.pr.pitch = 0.62; sky(r); const g = r.cab.group; g.position.set(0, 0, 0); g.quaternion.identity(); g.visible = true; r.out.room.add(g); r.punch.visible = false; if (r.curt) r.curt.visible = false; if (r.S.ship) r.S.ship.capsule.visible = true; r.reh = null; ctx.space.clock.book(null); r.bk = null; emit("space:book", { t0: null }); ctx.space.site.lift(0);
    if (!ctx.view) { ctx.view = { space: true, scene: r.out.scene, camera: ctx.camera, frame: () => {} }; r.exp = ctx.renderer.toneMappingExposure; } r.swapProg = [0, 0]; Hum.keep(); Hum.hush(); if (Hum.silent()) Hum.hear(); emit("space:orbit", {});
}
/** The Kneidel parked, its door open, the ladder down, and she is outside */
function standing(r) { const C = r.mf.C; parked(r); C.ladder(1); C.hatch(1); C.open(false); C.whole(true); r.open = false; outHer(r); r.vac = 1; }
/** She has walked on a ground that isn't ours (ground.js › drop: after a refresh, when the flight's pieces came too late), and now she wants to go home: the ship is there after all, on that very ground. false = still not all there */
function adopt(r) {
    const M = r.moon; if (!M || !M.G || r.over || r.to !== "moon" || !(r.ready >= 2) || !r.out.st.ready || !r.suit || !r.cab) return false; const F = part(r); if (!F.made) all(maker(r)); undress(r); if (F.G !== M.G) { const was = F.G; was.obj.visible = false; r.trash.push(was); F.G = M.G; F.G.obj.add(F.C.skirt); }
    const o = r.her.obj, p = o.position.clone(), y = o.rotation.y; aboard(r); r.strapped = r.skip = true; r.mine = false; r.whiteK = null; r.cov = 0; r.hushT = 0; r.floaty = 60; r.cab.swing(0); r.cab.shut.fill(0); r.cab.free.fill(1); r.re = null; take(r); F.ours = 1; F.star.copy(r.out.way.rot).invert(); toGround(r); standing(r); o.position.copy(p); o.rotation.set(0, y, 0, "YXZ"); if (!r.saw.includes("moon")) r.saw.push("moon"); return true;
}
/** She stands at the foot of the ladder, as right after m_out, and nothing of the flight has run: for somebody who comes back after a refresh, and for tests. From the lift's phase on, once r.ready >= 2. Then: begin(r, at); left
 *  alone it does that by itself, at the foot of the ladder. false = not yet. */
export function land(r) {
    if (!r || r.over || r.to !== "moon" || !(r.ready >= 2) || !r.out.st.ready || !r.suit || !r.cab) return false; const F = part(r); if (!F.made) all(maker(r)); undress(r);
    if (!ctx.view) aboard(r);
    r.T = 300; r.strapped = r.skip = true; r.mine = false; r.whiteK = null; r.cov = 0; r.hushT = 0; r.floaty = 60; r.cab.swing(0); r.cab.shut.fill(0); r.cab.free.fill(1); r.re = null; r.weight = 0; take(r); F.ours = 1; F.star.copy(r.out.way.rot).invert(); toGround(r); standing(r); r.act.add = {};
    const o = r.her.obj, p = SPOT.out; o.position.set(p.x, F.G.h(p.x, p.z), p.z); o.rotation.set(0, 0, 0, "YXZ"); r.lens.in(F.G.obj); r.lens.shot([3.6, 2.1, 10.6], [0, 1.2, 6.2], tall() ? 62 : 50, 2, true); if (!r.saw.includes("moon")) r.saw.push("moon"); document.body.classList.remove("sp-soft", "sp-look", "sp-bare"); press(r, ""); door(r, ""); go(r, "m_land"); return true;
}
PH.m_land = (r, dt) => { phase(r, dt); if (r.t > 0.6) begin(r); };

// ── the net ──
Object.assign(MOST, { m_burn: 30, m_coast: 40, m_turn: 45, m_down: 45, m_out: 40, m_in: 30, m_back: 70, m_land: 10 });
const UPTHERE = ["m_out", "m_walk", "m_in", "m_land"];
/** Something broke or takes too long. On the ground: into the Kneidel, and up. Anywhere else, or a second time: over Earth, her seat, home. */
function mend(r, why) {
    const F = r.mf, p = r.phase, M = r.moon, ground = UPTHERE.includes(p) && !F.mended; if (ground) { console.warn(`[space ride] moon net: ${p} → m_back`, why); (r.nets = r.nets || []).push([p, "m_back", String(why && why.message || why)]); } try { if (M && M.on) end(r); } catch (e) { console.warn("[space ride] moon net, end", e); M.on = false; if (M.was) { r.act = M.was.act; if (r.suit && M.was.hair) r.suit.hair = M.was.hair; } }
    r.out.draw = F.draw; r.skin = F.skin; r.vac = 0; if (Hum.silent()) Hum.hear(); document.body.classList.remove("sp-moon", "sp-steer", "sp-held", "sp-bare"); press(r, ""); inside(r); if (ground) { F.mended = true; toGround(r); r.open = false; r.lens.in(F.at3); go(r, "m_back"); r.netP = null; return; } F.turn1 = null; give(r); rescue(r, why);
}
setNet((r, dt) => { if (!r.mf || !r.mf.on) return watch(r, dt); if (r.netP !== r.phase) { r.netP = r.phase; r.netT = 0; } else r.netT += dt; if (r.fault) { const e = r.fault; r.fault = null; mend(r, e); } else if (r.netT > (MOST[r.phase] || 1e9)) mend(r, "too long"); }, (r, e) => (r.mf && r.mf.on && !r.over ? mend(r, e) : rescue(r, e)));
export const farDebug = { away, lean, run, take, give, mend, EAZ };
