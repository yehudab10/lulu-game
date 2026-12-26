// features/space/orbit/home.js: 🧺 the way home, the same one shot: back to the seat, the flip, the glow at the edge of the window, the shaking, the pencil that remembers where down is, blue, white (and there the room goes back into the
// world), out through the back window with the camera, three tablecloths, the highway and the cow, a puff, grass, legs that have forgotten. What stays in the field stays until nobody looks.
import * as THREE from "three";
import { ctx, hook } from "../../../core/ctx.js";
import { input, rumble } from "../../../input.js";
import { FALL, fall } from "../path.js";
import { home as field, frame as siteFrame } from "../place.js";
import { HOME, PAINT } from "../data.js";
import { Parts } from "../site/parts.js";
import { fieldDebug } from "../../roadster/field.js";
import { clamp, door, finish, go, lulu, mix, once, one, press, say, sm, SEATED, SHOT, tall, tz, phases as PH, orbit, setHome } from "./trip.js";
import { L } from "./orbit-data.js";
import { paint } from "./room.js";
import { calm } from "./lens.js";
import { WINDOWS, HATCH, R as WALL } from "./cabin.js";
import * as Hum from "../after/sound.js";

const _v = new THREE.Vector3(), REST = 3.05, BURN = 25, f1 = {};
export const HOMEWARD = { belt: 3.8, burn: BURN, drift: 3.4, pull: 2.6 };

// ── what it comes down on ──
/** One tablecloth: a dome with a wavy hem and eight strings to the top of the Kneidel. 0 = where the strings meet. */
function cloth(a, b, hi) {
    const P = new Parts(), n = hi ? 32 : 24, m = hi ? 8 : 6, R = 3.9, H = 8.2, pt = (i, j) => { const t = i / n * Math.PI * 2, u = j / m, f = u * 1.42, lobe = Math.abs(Math.sin(t * 4)), r = R * Math.sin(f) * (1 + 0.05 * u * u * lobe); return [Math.cos(t) * r, H + R * 0.86 * Math.cos(f) - 0.42 * u * u * (1 - lobe) - (j === m ? 0.12 : 0), Math.sin(t) * r]; };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) P.flat3(j ? [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)].reverse() : [pt(0, 0), pt(i, 1), pt(i + 1, 1)].reverse(), j === m - 1 ? b : (Math.floor(i / 2) + j) % 2 ? a : b, { gloss: 0 });
    for (let i = 0; i < 8; i++) { const q = pt((i + 0.5) / 8 * n, m); P.beam([0, 0, 0], q, 0.035, "#EFE7D4", { round: 3, gloss: 0 }); } return P.build();
}
/** Everything the landing needs, made while she straps in: a copy of the hull (its geometry is the ship's), the cloths, the dust, the cloth on the grass. */
/** Her hull on the way down, with the back window and the doorway really cut out of it: from outside one looks in, and out again on the far side. */
const CUT = (() => { const w = WINDOWS[0], v = q => `vec3(${q.x.toFixed(4)}, ${q.y.toFixed(4)}, ${q.z.toFixed(4)})`; return `{ if (dot(normalize(vCut), ${v(w.n)}) > ${Math.cos(Math.asin((w.r - 0.02) / WALL)).toFixed(5)}) discard; if (vCut.x > 2.0) { vec2 q = abs(vec2(vCut.z, vCut.y - ${HATCH.y.toFixed(4)})) / vec2(${(HATCH.w / 2 + 0.03).toFixed(4)}, ${(HATCH.h / 2 + 0.03).toFixed(4)}); if (pow(q.x, 3.2) + pow(q.y, 3.2) < 1.0) discard; } }`; })();
function cutOut(m) {
    const q = m.clone(), was = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : ""; q.userData = { u: m.userData.u };
    q.onBeforeCompile = (s, g) => { was.call(m, s, g); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCut;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCut = position;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCut;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n" + CUT); };
    q.customProgramCacheKey = () => key + "|cut"; return q;
}
function pod(r) {
    const g = new THREE.Group(), S = r.S.ship, own = [], keep = x => (own.push(x), x), mat = keep(paint(r.ol, { mat: { side: THREE.DoubleSide } })), hi = ctx.gfx && ctx.gfx.tier === "high"; g.name = "Space_pod"; const C = S.capsule.clone(true); C.position.set(0, 0, 0); C.quaternion.identity(); C.visible = true; C.traverse(o => { if (o.isMesh) { o.visible = true; o.frustumCulled = true; } }); g.add(C);
    let hinge = null; C.traverse(o => { if (o.name === "Kneidel_hatch") hinge = o.parent; }); const h0 = hinge ? hinge.rotation.y : 0; { const M = new Map(), door = new Set(); if (hinge) hinge.traverse(o => door.add(o)); C.traverse(o => { if (!o.isMesh || door.has(o) || !o.material || o.material.isMeshBasicMaterial) return; if (!M.has(o.material)) M.set(o.material, keep(cutOut(o.material))); o.material = M.get(o.material); }); }
    const cl = [[PAINT.tomato, PAINT.cream], [PAINT.teal, PAINT.cream], [PAINT.mustard, "#FBF6E8"]].map(([a, b], i) => { const m = new THREE.Mesh(keep(cloth(a, b, hi)), mat); m.name = "Space_cloth"; m.castShadow = !!hi; m.position.y = 3.35; m.visible = false; m.frustumCulled = false; g.add(m); return m; });
    // the cushion's air: wide soft puffs that lie on the grass and are gone in two seconds, and what they blow up: grass, a few onions
    const NP = 16, NB = 22, pg = keep(new THREE.InstancedBufferGeometry()), pq = new THREE.PlaneGeometry(2, 2); pg.index = pq.index; for (const k of ["position", "uv"]) pg.setAttribute(k, pq.attributes[k]); { const a = new Float32Array(NP * 4); for (let i = 0; i < NP; i++) a.set([i / NP * 6.283 + 0.35 * Math.sin(i * 7), 0.8 + 0.4 * Math.abs(Math.sin(i * 5.3)), 1.1 + 0.8 * Math.abs(Math.sin(i * 4.1)), i * 1.37], i * 4); pg.setAttribute("aP", new THREE.InstancedBufferAttribute(a, 4)); pg.instanceCount = NP; }
    const pm = keep(new THREE.ShaderMaterial({ name: "spacepuff", transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color("#E9DFC4") } }, vertexShader: "attribute vec4 aP; uniform float uT; varying vec2 vU; varying float vA, vS; void main() { float e = 1.0 - exp(-uT * (1.5 + aP.y)); vU = uv * 2.0 - 1.0; vS = aP.w; float q = 2.7 + e * 4.4 * aP.y, w = aP.z * (0.55 + 1.5 * e); vec4 p = modelViewMatrix * vec4(cos(aP.x) * q, w * 0.34, sin(aP.x) * q, 1.0); p.xy += vec2(position.x * w * 1.35, position.y * w * 0.52); vA = smoothstep(0.0, 0.10, uT) * (1.0 - smoothstep(0.25, 1.9, uT)); gl_Position = projectionMatrix * p; }",
        fragmentShader: "uniform vec3 uC; varying vec2 vU; varying float vA, vS; void main() { float a = atan(vU.y, vU.x), r = length(vU) + 0.10 * sin(a * 3.0 + vS) + 0.06 * sin(a * 7.0 + vS * 2.3); float k = smoothstep(1.0, 0.05, r); gl_FragColor = vec4(uC * (0.80 + 0.24 * smoothstep(-0.6, 0.6, vU.y)), k * k * vA * 0.85);\n#include <colorspace_fragment>\n}" }));
    const puff = new THREE.Mesh(pg, pm), BP = new Parts(); BP.add(new THREE.ConeGeometry(0.05, 0.42, 4), "#5E9A3A", {}); BP.add(new THREE.ConeGeometry(0.04, 0.34, 4), "#76B24A", { x: 0.06, rz: -0.5 }); const OP = new Parts(); OP.add(new THREE.SphereGeometry(0.13, 10, 7), "#C98A3C", { sy: 0.86 }); OP.add(new THREE.ConeGeometry(0.035, 0.20, 5), "#E2C27A", { y: 0.16 }); const bits = [[BP, NB - 6], [OP, 6]].map(([P, n]) => { const m = new THREE.InstancedMesh(keep(P.build()), mat, n); m.frustumCulled = false; m.name = "Space_bits"; return m; }), dust = new THREE.Group(); puff.frustumCulled = false; puff.renderOrder = 3; puff.name = "Space_puffs"; dust.name = "Space_dust"; dust.add(puff, ...bits); dust.puff = pm; dust.bits = bits; own.push(...bits);
    const TP = new Parts(); { const w = 10, s = 1.05; for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) TP.rect((i - w / 2) * s, (i + 1 - w / 2) * s, (j - w / 2) * s, (j + 1 - w / 2) * s, (i + j) % 2 ? PAINT.cream : PAINT.tomato); } const mark = new THREE.Mesh(keep(TP.build()), mat); mark.name = "Space_mark"; const sh = new THREE.Mesh(keep(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2)), keep(new THREE.MeshBasicMaterial({ color: "#101418", transparent: true, opacity: 0.3, depthWrite: false }))); sh.name = "Space_shadow"; sh.renderOrder = 1;
    const p = { g, C, cl, dust, mark, sh, wind: Math.random() * 6, hatch: k => { if (hinge) hinge.rotation.y = h0 - 1.95 * k; }, dispose() { for (const x of [g, dust, mark, sh]) x.removeFromParent(); own.forEach(x => x.dispose()); } };
    for (const x of [g, dust, mark, sh]) { x.visible = false; x.userData.warmIn = ctx.scene; ctx.scene.add(x); } return p;
}
/** The cloths: k 0 packed .. 1 full; s = seconds; flat 0..1 = they lie down beside it */
function cloths(p, k, s, flat = 0) { p.cl.forEach((m, i) => { const a = i / 3 * Math.PI * 2 + 0.5, over = 0.40 * k, late = clamp(k * 1.25 - i * 0.12), w = calm() ? 0.3 : 1; m.visible = k > 0.01 && flat < 1; const b = 1 + 0.045 * w * Math.sin(s * 3.1 + i * 2) * (1 - flat), q = 0.10 + 0.90 * late; m.scale.set(q * b * (1 + flat * 0.25), (0.75 + 0.25 * late) * (2 - b) * (1 - flat * 0.90), q * b * (1 + flat * 0.25)); m.rotation.set(Math.cos(a) * (over + flat * 0.25) + 0.03 * w * Math.sin(s * 0.9 + i), 0, -Math.sin(a) * (over + flat * 0.25) + 0.03 * w * Math.cos(s * 0.8 + i * 1.7)); m.position.y = 3.35 - flat * 5.9; }); }

// ── the parts of it ──
/** She said "Go home": from wherever she floats, to her seat. */
export function homeNow(r) { if (r.re) return; document.body.classList.remove("sp-soft", "sp-look"); r.re = { flame: 0, shake: 0, air: 0 }; press(r, ""); door(r, ""); document.body.classList.remove("sp-bare"); Hum.music(false); r.act.look.x = r.act.look.y = 0; r.from = r.her.obj.position.clone(); r.fromR = r.her.obj.rotation.clone(); r.fromR.reorder("YXZ"); r.cab.free.fill(1); r.cab.shut.fill(0); r.lens.reach = [0.42, 0.3]; r.lens.lead = 0; go(r, "belt"); }
setHome(homeNow);
PH.belt = (r, dt, P) => {
    if (r.slide) r.slide(r, dt);
    orbit(r, dt); r.floaty += dt; const t = tall(), D = HOMEWARD.belt, u = clamp(r.t / D), k = sm(u), w = 4 * k * (1 - k), a = r.from, R = r.fromR, p = r.her.obj; if (r.t > 0.4) once(r, "tzh", () => tz(r, one(L.tz.home), 3)); p.position.set(mix(a.x, SEATED[0], k) + 0.15 * w, mix(a.y, SEATED[1], k) + 0.45 * w, mix(a.z, SEATED[2], k)); const turn = Math.atan2(Math.sin(Math.PI - R.y), Math.cos(Math.PI - R.y)); p.rotation.set(mix(R.x, 0, k) + 0.4 * w, R.y + turn * k, mix(R.z, 0, k) - 0.2 * w, "YXZ"); r.act.set(u < 0.62 ? "float" : u < 1 ? "seat" : "grip", 1 - k * 0.7, 6); r.lens.hand(dt); r.lens.shot(...(u < 0.35 ? SHOT.rise(t) : SHOT.straps(t)), u < 0.35 ? 1.2 : 1.5); if (!r.pod && r.t > 1) r.pod = pod(r);
    if (u >= 1) { r.click2 = r.click2 || 0; press(r, r.click2 < 3 ? L.straps : ""); if (P.interact) r.lap2 = (r.lap2 || 0) + 0.3; if (input.interactHeld) { r.lap2 = (r.lap2 || 0) + dt / 0.45; if ((r.zipT = (r.zipT || 0) - dt) < 0) { r.zipT = 0.08; Hum.zip(r.lap2); } } if (r.click2 < 3) { r.cab.shut[r.click2] = sm(clamp(r.lap2 || 0)); r.cab.free[r.click2] = 1 - clamp(r.lap2 || 0); if (r.lap2 >= 1) { r.lap2 = 0; r.click2++; Hum.buckle(1); rumble(0.4, 0.5, 80); } } else { press(r, ""); r.act.set("sit", 0.25, 20); r.turned = 0; r.spinV = 0; go(r, "flip"); } }
};
/** She turns it round herself, with one hand: Earth goes over the window like a cat over a counter. */
PH.flip = (r, dt, P) => {
    if (r.slide) r.slide(r, dt);
    const t = tall(), full = Math.PI * 2; r.lens.hand(dt); r.lens.shot(...SHOT.glass(t), 0.9); if (r.t > 0.8) once(r, "turn", () => tz(r, L.tz.flip, 3.2)); const on = r.t > 1.4 && r.turned < full - 0.5, held = on && (input.interactHeld || P.interact); press(r, on ? L.flip : ""); if (P.interact) Hum.whoosh(0.05, 0.5); const V = calm() ? 0.6 : 1.15; r.spinV += ((held ? V : r.turned > full - 0.5 ? Math.max(0.12, (full - r.turned) * 1.3) : r.turned > 0.02 ? 0.22 : 0) - r.spinV) * Math.min(1, dt * 1.4); if (held && (r.puffT = (r.puffT || 0) - dt) < 0) { r.puffT = 0.5; Hum.whoosh(0.035, 0.3); rumble(0.08, 0.12, 60); }
    r.turned = Math.min(full, r.turned + r.spinV * dt); r.roll = r.turned; orbit(r, dt); if (r.turned >= full - 0.003) { r.roll = 0; r.out.room.rotation.x += full; press(r, ""); r.sun0 = r.out.st.turn; go(r, "burn"); }
};
/** Down through the air. */
PH.burn = (r, dt) => {
    const t = tall(), s = r.t, u = clamp(s / BURN), re = r.re, hot = sm((s - 2.2) / 5) * (1 - sm((s - 15.5) / 4.5)); r.orb += dt; r.vT = mix(104, 27.6, Math.pow(u, 0.80)); const day = r.night > 0.5 ? 2.5 : -0.35; r.sunTo = r.sun0 + Math.atan2(Math.sin(day - r.sun0), Math.cos(day - r.sun0)) * sm((s - 6) / 8.5); r.sun.go = 0; r.sun.a = r.sunTo; r.sun.side += (0.62 - r.sun.side) * Math.min(1, dt * 0.3); r.out.at(r.orb, r.vT, r.night, r.sunTo, r.sun.side); r.out.room.rotation.x += (-0.30 - r.out.room.rotation.x) * Math.min(1, dt * 0.35);
    re.shake = hot * 0.95 + 0.12 * sm((s - 18) / 2) * (1 - u); re.flame = hot; re.air = sm((s - 9) / 8) * 0.9; r.heat = hot * (0.86 + 0.14 * Math.sin(s * 31) * Math.sin(s * 19)); r.cab.glass.uHeat.value = r.heat; r.weight = Math.max(0.001, sm((s - 2.4) / 4) * 1.5 - 0.5 * sm((s - 15) / 4)); r.floaty = s < 3.4 ? 3 * (1 - sm((s - 1.8) / 1.6)) : 0; r.shake = re.shake; r.cab.free.fill(1 - clamp((s - 2) / 2)); r.act.set(s > 3 ? "brace" : "rise", 0.25 * (1 - clamp(s / 4)), 26); r.act.add.Head = [0.10 * re.shake, 0.04 * Math.sin(s * 23) * re.shake * (calm() ? 0 : 1), 0];
    r.lens.hand(dt); if (s < 6.8) r.lens.shot(...SHOT.glass(t), 1.0); else if (s < 12.6) r.lens.shot(...SHOT.face(t, 0), 0.9); else r.lens.shot(...SHOT.glass(t), 0.8); if (s > 3.6) once(r, "down", () => lulu(r, one(L.down), 2.4)); if (s > 9) once(r, "hot", () => lulu(r, L.hot, 2.4)); if (s > 13) once(r, "tzq", () => tz(r, L.tz.hot, 2.4)); if (s > 19.6) once(r, "blue", () => lulu(r, L.blue, 2.2)); if (hot > 0.1 && !calm() && (r.rumT = (r.rumT || 0) - dt) < 0) { r.rumT = 0.16; rumble(hot * 0.7, hot * 0.5, 180); }
    r.whiteK = sm((s - (BURN - 1.8)) / 1.6); if (s >= BURN) { back(r); go(r, "fall"); }
};
/** ☁️ White again: the room goes back into the world, over the field. */
export function back(r) {
    const p = r.pod || (r.pod = pod(r)), f = r.f0 = siteFrame(r.S.base || (ctx.car ? ctx.car.s : 0)), at = field(ctx.car ? ctx.car.s : 0); r.heat = 0; r.cab.glass.uHeat.value = 0; const q = f.to(at.x, at.z); r.goal = { x: q.x, z: q.z }; const a = Math.random() * 6.28, d = HOME.drift * (0.55 + 0.35 * Math.random()); r.dr = { x: Math.cos(a) * d, z: Math.sin(a) * d, vx: 0, vz: 0 };
    ctx.view = null; ctx.renderer.toneMappingExposure = r.exp0; const g = r.cab.group; ctx.scene.add(g); g.position.set(0, 0, 0); r.hull = p.C; p.g.visible = true; p.g.rotation.y = f.h; r.drop = new THREE.Group(); r.drop.name = "Space_drop"; ctx.scene.add(r.drop); r.punch.visible = false; f.w(r.goal.x, 0.09, r.goal.z, p.mark.position); p.mark.rotation.y = f.h + 0.2; p.mark.visible = true; p.sh.visible = true; stand(r, FALL.from, 0); r.re.flame = 0;
}
/** Put the Kneidel in the air, y metres over the grass. */
function stand(r, y, sway) { const p = r.pod, f = r.f0, d = r.dr; f.w(r.goal.x + d.x, y + REST, r.goal.z + d.z, p.g.position); r.drop.position.copy(p.g.position); r.drop.rotation.y = f.h; p.g.rotation.set(0, f.h, 0); if (sway) { p.g.rotateZ(sway); p.g.rotateX((r.tilt || 0)); } const q = 1 - clamp((y - 4) / 260); p.sh.position.set(p.g.position.x, 0.12, p.g.position.z); p.sh.scale.setScalar(3.2 + (1 - q) * 5); p.sh.material.opacity = 0.10 + 0.30 * q * q; r.podY = y; }
PH.fall = (r, dt, P) => {
    const t = tall(), s = r.t; document.body.classList.toggle("sp-steer", s > 7); const o = fall(s, f1), p = r.pod, d = r.dr, k = o.open, w = calm() ? 0.35 : 1; r.whiteK = 1 - sm((s - 0.45) / 1.5); r.weight = 1 - 0.55 * sm(s / 0.8) * (1 - k) + 0.9 * Math.exp(-Math.pow((s - 3.1) / 0.5, 2)); r.re.air = 0.9 * (1 - k) + 0.10; r.re.shake = r.shake = 0.35 * (1 - k) * sm(s / 0.5) + 0.8 * Math.exp(-Math.pow((s - 2.9) / 0.35, 2)); cloths(p, k, s); if (s > 1.5) once(r, "pop", () => { Hum.whoosh(0.09, 0.5); }); if (s > 2.7) for (const [i, at] of [0, 0.24, 0.5].entries()) if (s > 2.7 + at) once(r, "sn" + i, () => Hum.snap([1, 0.85, 0.6][i])); if (s > 2.7) once(r, "snap", () => { rumble(0.9, 0.8, 220); lulu(r, one(L.cloths), 2.6); }); r.act.set("seat", 0, 22); r.act.add = {}; { const u = Math.min(1, dt * 2.6), on = s > 3.3 && s < 6.5 && !t; r.act.look.y += ((on ? -0.7 : 0) - r.act.look.y) * u; r.act.look.x += ((on ? 0.12 : 0) - r.act.look.x) * u; }
    // the wind pushes, she leans
    const mx = P.moveX || input.moveX || 0, my = P.moveY || input.moveY || 0, near = clamp(o.y / 30), W = 0.75; const wx = W * Math.sin(s * 0.23 + p.wind), wz = W * Math.cos(s * 0.19 + p.wind * 1.7); d.vx += ((mx * HOMEWARD.pull + wx * k) * near - d.vx) * Math.min(1, dt * 0.7); d.vz += ((my * HOMEWARD.pull + wz * k) * near - d.vz) * Math.min(1, dt * 0.7); d.x += d.vx * dt * (s > 3 ? 1 : 0); d.z += d.vz * dt * (s > 3 ? 1 : 0); const D = Math.hypot(d.x, d.z), M = HOME.drift + 6; if (D > M) { d.x *= M / D; d.z *= M / D; } if (d.x > 5) { d.x += (5 - d.x) * Math.min(1, dt * 0.8); } if (Math.abs(mx) + Math.abs(my) > 0.3) r.leaned = (r.leaned || 0) + dt; r.tilt = (r.tilt || 0) + (d.vz * 0.045 - (r.tilt || 0)) * Math.min(1, dt * 1.5); stand(r, o.y, (o.sway * 0.6 - d.vx * 0.045) * w);
    press(r, ""); if (s > 9 && (r.leaned || 0) < 1.5 && s < 30) { if (!r.leanOn) { r.leanOn = true; lulu(r, input.device === "touch" ? L.leanTouch : input.device === "keyboard" ? L.leanKeys : L.lean, 3.4); } } if (s > 24) once(r, "hw", () => lulu(r, L.highway, 2.8)); if (o.y < 60) once(r, "gz", () => { const m = getz(); if (m) say(r, m, L.gz.no, 2.8, 2.2); });
    // out through the back window, and round it
    r.lens.hand(dt, 1, 0.3); if (s < 5.2) { r.lens.in(r.cab.group); r.lens.reach = [0.4, 0.3]; r.lens.shot(...(s < (t ? 1.5 : 3.9) ? SHOT.glass(t) : SHOT.over(t)), s < 3.9 ? 0.8 : 1.4); } else if (s < 8.2) { r.lens.reach = [0.25, 0.2]; r.lens.shot([0, 0.44, 5.6], [0, 0.25, -3], t ? 74 : 62, 1.05); } else { r.lens.in(r.drop); r.lens.reach = [1.6, 0.5]; const u = sm((s - 8) / 7), lo = sm((70 - o.y) / 60); r.lens.shot([mix(0, t ? 6 : 9, u), mix(mix(3, 9, u), 3.4, lo), mix(mix(12, 21, u), t ? 17 : 14, lo)], [0, mix(mix(2, -1.5, u), t ? 2.6 : 2.4, lo), -1], t ? 70 : 58, 0.75); }
    if (o.down) { r.off = +D.toFixed(1); go(r, "touch"); r.shake = 0; }
};
/** Down. */
PH.touch = (r, dt) => {
    document.body.classList.remove("sp-steer"); const t = tall(), s = r.t, p = r.pod, w = calm() ? 0.4 : 1; r.weight = 1 + 2.2 * Math.exp(-s * 6); r.re.air = 0; r.re.shake = 0; if (s <= dt * 1.5) { Hum.touch(1); Hum.thunk(0.3); Hum.whoosh(0.06, 1.4); rumble(1, 0.9, 260); } const e = Math.exp(-s * 1.9); stand(r, -0.35 * Math.exp(-s * 2.4) * Math.sin(s * 7 + 0.6) * w, (0.085 * e * Math.sin(s * 5.2)) * w || 1e-5); cloths(p, 1, r.secs, sm((s - 0.4) / 2.6)); puffs(r, s); r.act.set("sit", 0, 30); r.act.add.Head = [0.35 * e, 0, 0];
    r.lens.in(r.drop); r.lens.reach = [0.8, 0.35]; r.lens.hand(dt); r.lens.shot([t ? 8.6 : 9.4, 0.4, t ? 8.6 : 6.6], [1.2, -0.9, 0], t ? 62 : 52, 0.95); if (s > 1.5) once(r, "ld", () => lulu(r, one(L.landed), 2.4)); if (s > 2.4) { r.open = true; const k = sm((s - 2.4) / 1.1); r.cab.swing(k); p.hatch(k); once(r, "hop", () => { Hum.thunk(0.2); Hum.whoosh(0.05, 0.7); }); r.cab.shut.fill(0); }
    if (s > 3.6) { r.seated = false; r.inside = true; const q = r.her.obj; if (q.parent !== ctx.scene) { r.cab.group.updateMatrixWorld(true); ctx.scene.add(q); } r.wk = { x: 1.6, y: -1.75, i: 0, w: 1, air: 0 }; go(r, "field"); r.gm = r.pod.g.position.clone(); }
};
/** Out, and down on her own two legs, which have other ideas. */
PH.field = (r, dt) => {
    const t = tall(), s = r.t, W = r.wk, q = r.her.obj, f = r.f0, x = W.x; r.weight = 1; puffs(r, s + 3.6); cloths(r.pod, 1, r.secs, sm((s + 3.2) / 2.6)); const lip = 3.35, end = 6.6; let v = 0; if (x < lip) { v = 0.95; W.y = -1.72; r.hopT = 0; } else if (r.hopT < 0.62) { r.hopT += dt; v = 2.0; W.y = mix(-1.72, -REST, r.hopT / 0.62) + 0.5 * 4 * (r.hopT / 0.62) * (1 - r.hopT / 0.62) * 0.7; } else { W.y = -REST; once(r, "legs", () => { Hum.thunk(0.12); rumble(0.4, 0.3, 90); r.legT = 0; r.inside = false; lulu(r, one(L.legs), 2.8); }); r.legT += dt; v = x < end ? 0.62 + 0.4 * Math.sin(r.legT * 2.7) : 0; }
    W.x += v * dt; const wob = r.legT == null ? 0 : (calm() ? 0.4 : 1) * Math.exp(-r.legT * 0.34), z = r.legT == null ? 0 : 0.35 * wob * Math.sin(r.legT * 1.9), yaw = Math.PI / 2 + (r.legT == null ? 0 : 0.35 * wob * Math.sin(r.legT * 1.5)); q.position.set(r.gm.x + (f.w(W.x, 0, z, _v).x - f.o.x), r.gm.y + W.y, r.gm.z + (_v.z - f.o.z)); q.rotation.set(0, f.h + yaw, 0, "YXZ"); q.rotation.z = 0.20 * wob * Math.sin((r.legT || 0) * 3.1); q.rotation.x = 0.10 * wob * Math.sin((r.legT || 0) * 2.3 + 1); r.her.update(dt, v > 0.05 && W.x !== x ? { walk: v * 1.1 } : { idle: true }); r.lens.in(r.drop); r.lens.reach = [0.9, 0.35]; r.lens.hand(dt); const n = sm((x - 1.9) / 2.2); r.lens.shot([mix(t ? 8.6 : 9.4, t ? 11.0 : 11.2, n), mix(0.4, -0.9, n), mix(t ? 8.6 : 6.6, t ? 3.6 : 3.8, n)], [mix(1.6, W.x - 0.2, n), mix(-1.1, -1.95, n), z], t ? 60 : 48, 1.35);
    if (r.legT > 2.6) once(r, "gz2", () => { const m = getz(); if (m && m.position.distanceTo(q.position) < 45) say(r, m, one(L.gz.pot), 3.6, 2.2); else tz(r, L.tz.down, 3); }); if (r.legT > 5.6) once(r, "gz3", () => lulu(r, r.off < 3 ? L.bull : one(L.home2), 3));
    // the last tablecloth comes down over her; nobody looks; she is herself again
    if (r.legT > 6.4) { const c = r.curt, k = r.legT - 6.4, down = sm(k / 0.8), upk = sm((k - 2.1) / 0.5), h = clamp(down - upk); if (c.parent !== ctx.scene) ctx.scene.add(c); c.visible = h > 0.01; c.position.set(q.position.x, r.gm.y - REST + 2.4, q.position.z); c.scale.set(1.0 + 0.03 * Math.sin(k * 17), Math.max(0.01, h), 1.0 + 0.04 * Math.sin(k * 13)); if (down > 0.4) once(r, "cur2", () => { Hum.whoosh(0.07, 0.4); say(r, c, L.curtain, 1.6, 0.2); }); if (k > 1.4) { r.mine = true; r.me.obj.position.copy(q.position); r.me.obj.rotation.set(0, f.h + Math.PI / 2 - Math.PI * sm((k - 1.4) / 0.9), 0); q.visible = false; r.me.update(dt, { idle: true }); } if (k > 3.1) leave(r); }
};
const getz = () => { const b = fieldDebug && fieldDebug.B, m = b && b.man && b.man.obj; return m && m.visible ? m : null; };
/** The cushion lets its air go over the grass. */
const _pm = new THREE.Matrix4(), _pq = new THREE.Quaternion(), _pe = new THREE.Euler(), _ps = new THREE.Vector3(), _pp = new THREE.Vector3();
function puffs(r, s) {
    const D = r.pod.dust; if (s > 3) { D.visible = false; return; } D.visible = true; D.position.copy(r.pod.g.position); D.position.y = 0.05; D.puff.uniforms.uT.value = s; D.puff.uniforms.uC.value.set("#E9DFC4").multiplyScalar(1 - 0.72 * r.night);
    let k = 0; for (const m of D.bits) { for (let i = 0; i < m.count; i++, k++) { const a = k * 2.39, v = 2.2 + 1.9 * Math.abs(Math.sin(k * 3.7)), up = 3.4 + 2.6 * Math.abs(Math.sin(k * 5.1)), T = 2 * up / 9.8, u = Math.min(s, T), q = 2.9 + v * u, z = Math.max(0, 1 - (s - 2.2) / 0.7); _pp.set(Math.cos(a) * q, Math.max(0.06, up * u - 4.9 * u * u), Math.sin(a) * q); _pq.setFromEuler(_pe.set(k + u * 5, k * 2, u * 7)); m.setMatrixAt(i, _pm.compose(_pp, _pq, _ps.setScalar(Math.max(0.001, Math.min(1, z))))); } m.instanceMatrix.needsUpdate = true; }
}

// ── what stays behind ──
let rest = null;
export function clear() { if (rest) { const q = rest; rest = null; q.off(); q.pod.dispose(); } }
function leave(r) {
    clear(); const p = r.pod; r.pod = null; p.dust.visible = false; p.hatch(0); r.land = { x: r.me.obj.position.x, z: r.me.obj.position.z, h: r.f0.h - Math.PI / 2 }; r.landed = { off: r.off, who: null }; const at = p.g.position.clone(); let t = 0;
    rest = { pod: p, off: hook("prerender", () => { t++; if (t % 20) return; const me = ctx.foot && ctx.foot.active ? ctx.foot.pos : ctx.car.pos; if (Math.hypot(me.x - at.x, me.z - at.z) > 130 || !r.S.S) clear(); }, -60) }; r.glide = 1.5; finish(r, "home");
}
export const left = () => !!rest;
