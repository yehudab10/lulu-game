// features/coneypark/wheel.js — 🎡 THE GANTZE WHEEL: the slow one. Twelve cars, two benches each; it stands still for five
// seconds and moves on for three, by the clock (so two friends who step in together sit across from each other on both
// screens and talk). She stays on as long as she likes.
import * as THREE from "three";
import { ctx, pick, emit } from "../../core/ctx.js";
import { input } from "../../input.js";
import { spawnPerson } from "../../core/people.js";
import { choose, say as dlgSay } from "../../core/dialog.js";
import { Kit } from "../decor/props.js";
import { WHEEL as W, L } from "./data.js";
import * as K from "./kit.js";

export const N = 12, RAD = 11.6, HUB = 14.6, STAY = 5, MOVE = 3, STEP = STAY + MOVE, TURN = N * STEP;
const Z = 2, S = { group: null, ride: null };
const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _w = new THREE.Vector3(), _e = new THREE.Euler(), _seat = { x: 0, y: 0, z: 0, h: 0, abs: true }, _look = new THREE.Vector3();
/** How far it has turned, in cars (whole while it stands). */
export function turned(now) { const n = Math.floor(now / STEP), t = now - n * STEP; return n + K.ease((t - STAY) / MOVE); }
const still = now => { const t = now % STEP; return t < STAY ? STAY - t : 0; };
/** Car i's floor in the ride's frame → v. Which car stands at the bottom: (−n) mod 12. */
function carAt(i, now, v) { const a = -Math.PI / 2 + (i + turned(now)) * Math.PI * 2 / N; return v.set(Math.cos(a) * RAD, HUB + Math.sin(a) * RAD - 2.05, Z); }
const low = now => ((-Math.floor(now / STEP)) % N + N) % N;
const SEATX = [-0.78, -0.78, 0.78, 0.78], SEATZ = [0.36, -0.36, 0.36, -0.36];
function seatWorld(id, v) { carAt(id >> 2, K.now("wheel"), v); v.x += SEATX[id & 3]; v.z += SEATZ[id & 3]; v.y += 0.14; return v.applyMatrix4(S.group.matrixWorld); }
const yaw = () => { _e.setFromRotationMatrix(S.group.matrixWorld, "YXZ"); return _e.y; };
function friendSeat(id) { if (!S.group) return null; seatWorld(id, _v); _seat.x = _v.x; _seat.y = _v.y; _seat.z = _v.z; _seat.h = yaw() + ((id & 3) < 2 ? Math.PI / 2 : -Math.PI / 2); return _seat; }

export function* build(group) {          // (a yield every few ms of work: coney/index.js › pieces)
    S.group = group;
    const P = new K.Planks(), R = new K.Planks(), C = "#F5E9CF", T = "#1E8E86", O = "#FFB74D";
    for (const z of [Z - 1.5, Z + 1.5]) for (const s of [-1, 1]) { P.beam([s * 6.6, 0, z + Math.sign(z - Z) * 1.6], [0, HUB, z], 0.42, 0.42, C); P.beam([s * 3.3, HUB / 2, z + Math.sign(z - Z) * 0.8], [-s * 0.2, HUB / 2 + 0.1, z + Math.sign(z - Z) * 0.8], 0.22, 0.22, T); }
    P.beam([0, HUB, Z - 1.9], [0, HUB, Z + 1.9], 0.7, 0.7, T); P.beam([-5.2, 0.35, Z + 0.0], [5.2, 0.35, Z + 0.0], 3.6, 0.7, "#B98B58"); for (let i = 0; i < 3; i++) P.beam([-1.6, 0.35 - i * 0.12, Z + 2.1 + i * 0.5], [1.6, 0.35 - i * 0.12, Z + 2.1 + i * 0.5], 0.55, 0.7 - i * 0.24, "#C99B68");
    // the wheel itself: two rims, spokes, struts (turns as one)
    const at = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    for (const z of [-1.15, 1.15]) for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, b = (i + 1) * Math.PI / 18; R.beam(at(a, RAD, z), at(b, RAD, z), 0.16, 0.16, i % 6 < 3 ? T : C); R.beam(at(a, RAD * 0.62, z), at(b, RAD * 0.62, z), 0.1, 0.1, O); }
    for (let i = 0; i < N; i++) { const a = i * Math.PI * 2 / N; for (const z of [-1.15, 1.15]) R.beam(at(a, 0.4, z * 0.8), at(a, RAD, z), 0.14, 0.14, C); R.beam(at(a, RAD, -1.15), at(a, RAD, 1.15), 0.12, 0.12, O); R.beam(at(a, RAD * 0.62, -1.15), at(a + Math.PI / N, RAD, 1.15), 0.06, 0.06, C); }
    yield; group.add(P.build("wheel_stand", true)); yield;
    S.rotor = new THREE.Group(); S.rotor.position.set(0, HUB, Z); S.rotor.add(R.build("wheel_rotor", true)); group.add(S.rotor);
    const B = []; for (let i = 0; i < 72; i++) B.push(at(i * Math.PI / 36, RAD + 0.12, 1.28)); for (let i = 0; i < N; i++) for (let r = 2; r < RAD; r += 1.6) B.push(at(i * Math.PI * 2 / N, r, 1.28));
    yield; S.bulbs = K.bulbs(B, 0.12, "wheel_bulbs"); S.rotor.add(S.bulbs);
    // the cars: a tub with a scalloped roof, twelve of them in one mesh
    const k = new Kit(); k.box(2.5, 0.12, 1.9, "#FFFFFF", 0, 0.06, 0); for (const s of [-1, 1]) { k.box(0.1, 0.85, 1.9, "#FFFFFF", s * 1.22, 0.5, 0); k.box(0.4, 0.42, 1.7, "#7B4B2A", s * 0.92, 0.33, 0); k.box(0.12, 0.62, 1.7, "#5D3A1A", s * 1.12, 0.85, 0); k.box(2.5, 0.62, 0.08, "#FFFFFF", 0, 0.38, s * 0.93); k.box(0.07, 1.6, 0.07, "#B0BEC5", s * 1.15, 1.3, 0.85); k.box(0.07, 1.6, 0.07, "#B0BEC5", s * 1.15, 1.3, -0.85); }
    k.box(2.6, 0.07, 0.12, "#FFF3DC", 0, 0.72, 0.93); k.box(2.6, 0.07, 0.12, "#FFF3DC", 0, 0.72, -0.93); k.cone(1.75, 0.55, "#FFFFFF", 0, 2.32, 0, { ry: Math.PI / 8 }, 8); k.ball(0.12, "#FFD54F", 0, 2.62, 0, {}, 8);
    const c = k.build("cars").children[0]; S.cars = new THREE.InstancedMesh(c.geometry, c.material, N); S.cars.frustumCulled = false; S.cars.name = "wheel_cars"; S.cars.castShadow = true;
    const col = new THREE.Color(); for (let i = 0; i < N; i++) S.cars.setColorAt(i, col.set(["#E57373", "#4DB6AC", "#FFD54F", "#64B5F6", "#F48FB1", "#AED581"][i % 6])); group.add(S.cars);
    yield; const sg = K.sign(8.4, 1.7, 768, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#0F5E58"; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 40); g.fill(); g.strokeStyle = "#FFD54F"; g.lineWidth = 7; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 30); g.stroke(); K.words(g, W.name, w / 2, h * 0.4, 74, "#FFF8E1", { w: w - 80 }); K.words(g, W.tag, w / 2, h * 0.76, 32, "#FFD54F", { w: w - 100 }); });
    sg.material.transparent = true; sg.position.set(-6.4, 3.3, 9.2); group.add(sg); S.sign = sg;
    const b = new Kit(); for (const x of [-9.8, -3]) b.box(0.18, 3.2, 0.18, "#5D4037", x, 1.6, 9.06); b.box(8.2, 1.5, 0.1, "#0F5E58", -6.4, 3.3, 9.12);
    b.box(1.5, 1.0, 0.6, "#1E8E86", 3.4, 0.5, 6.6); b.box(1.7, 0.08, 0.8, "#FFF3DC", 3.4, 1.03, 6.6); b.cyl(0.1, 0.12, 0.2, "#FFFFFF", 3.1, 1.17, 6.6); group.add(b.build("wheel_sign"));
    yield; const d = W.operator, p = S.op = spawnPerson(d.key, { colors: d.colors }); p.obj.position.set(4.7, 0, 6.6); p.obj.name = "cp_pessel"; group.add(p.obj);
    S.unseat = K.seats(4020, 48, friendSeat); K.clock("wheel", TURN, () => !!S.ride, group, 40);
    K.touchButton("down", "⬇️", "GET DOWN", "back", "wheel");
}
export function update(dt, t, kit) {
    if (!S.group) return;
    const now = K.now("wheel"); S.rotor.rotation.z = (turned(now) % N) * Math.PI * 2 / N;
    for (let i = 0; i < N; i++) { carAt(i, now, _v); _m.makeRotationZ(Math.sin(now * 0.9 + i) * 0.02).setPosition(_v); S.cars.setMatrixAt(i, _m); }
    S.cars.instanceMatrix.needsUpdate = true;
    const nt = K.isNight(); S.bulbs.visible = nt || !!S.ride || !kit || kit.dist < 60; S.bulbs.userData.tick(t, nt); S.sign.material.emissiveIntensity = nt ? 0.75 : 0.12;
    if (S.op && (S.ride || K.crowd(kit, [S.op]))) { const her = ctx.foot && ctx.foot.pos; if (her && S.op.lookAt) { _w.set(her.x, 0, her.z); S.group.worldToLocal(_w); if (Math.hypot(_w.x - 4.7, _w.z - 6.6) < 8) S.op.lookAt(_w.x, _w.z, 0.4); } S.op.update(dt, { talk: !!S.talking }); }
}
export async function talk() {
    if (S.talking || S.ride) return; S.talking = true;
    try {
        const c = await choose(W.operator.name, pick(L.pesselHello), [`Sit down · ${W.cost} coins`, "Not now"], { emoji: "🎡", person: S.op });
        if (c !== 0) return;
        if (!K.pay(W.cost)) { await dlgSay(W.operator.name, pick(L.pesselBroke), { person: S.op }); return; }
        if (ctx.pickup) ctx.pickup.paid("wheel", W.cost, { what: "your ride", from: W.operator.name, secs: 60 }); ride();
    } finally { S.talking = false; }
}
export function ride() {
    const me = ctx.foot.person, F = ctx.foot.debug && ctx.foot.debug.F; if (!me || !S.group) return false;
    const R = S.ride = { t: 0, id: -1, phase: "walk", home: F.pos.clone(), view: 0, yaw: 0, pitch: 0, sayT: 14, from: new THREE.Vector3(), turns: 0 };
    const ok = ctx.foot.script({ noPickups: true, update: (dt, P) => step(R, dt, P || {}, me, F), camera: dt => camera(R, dt, me), abort: () => finish(R, me, F, true) });
    if (!ok) { S.ride = null; return false; }
    K.busy("wait"); return true;
}
function step(R, dt, P, me, F) {
    R.t += dt; const now = K.now("wheel"); F.pos.set(R.home.x, 0, R.home.z);
    if (P.camera) { R.view = (R.view + 1) % 3; R.snap = true; K.tone(660, 0.05, "square", 0.04); }
    if (R.phase === "walk") {
        _p.set(0, 0.7, Z + 1.7).applyMatrix4(S.group.matrixWorld); const o = me.obj.position, d = Math.hypot(_p.x - o.x, _p.z - o.z), k = Math.min(1, 2.4 * dt / Math.max(0.001, d));
        o.x += (_p.x - o.x) * k; o.z += (_p.z - o.z) * k; o.y += ((d < 1.2 ? 0.7 : 0) - o.y) * Math.min(1, dt * 7); if (d > 0.1) me.face(_p.x, _p.z, dt, 10); me.update(dt, { walk: d > 0.1 ? 2.4 : 0 });
        if (d < 0.15 && still(now) > 1.3) {
            const car = low(now), i = [0, 2, 1, 3].find(q => !K.taken(4020 + car * 4 + q));          // (across from a friend before beside her)
            if (i != null) { R.id = car * 4 + i; R.phase = "ride"; R.t = 0; R.from.copy(o); R.n0 = Math.floor(now / STEP); ctx.foot.pose(11, { prop: 4020 + R.id }); K.busy("wheel"); K.tone(520, 0.1, "triangle", 0.06); }
        }
        if (P.back && R.t > 0.5) { finish(R, me, F); return false; }
        return true;
    }
    seatWorld(R.id, _p); const k = K.ease(R.t / 0.8); me.obj.position.lerpVectors(R.from, _p, k); me.obj.rotation.set(0, yaw() + ((R.id & 3) < 2 ? Math.PI / 2 : -Math.PI / 2), 0);
    if (R.t > 1 && R.t < 20 && K.taken(4020 + R.id)) { if (K.yields(K.sitter(4020 + R.id))) { const c = R.id >> 2, i = [0, 2, 1, 3].find(q => !K.taken(4020 + c * 4 + q)); if (i != null) { R.id = c * 4 + i; R.from.copy(me.obj.position); R.t = 0; ctx.foot.pose(11, { prop: 4020 + R.id }); } } }
    me.update(dt, { sit: k > 0.4, wave: !!(input.interactHeld), talk: false }); if (k >= 1 && me.bones && me.bones.Head && !input.interactHeld) me.bones.Head.rotateY(((R.id & 3) < 2 ? -1 : 1) * (0.45 + 0.4 * Math.sin(R.t * 0.31)) + 0.12 * Math.sin(R.t * 0.83));          // (she looks round: mostly at the sea)
    if (R.t < 1.6 && !R.hur) { R.hur = true; K.hurry("wheel", still(now) - 1.8); }
    if (P.back && R.t > 1) { R.want = !R.want; K.say(me.obj, R.want ? "I'll get off at the bottom." : "One more look.", 2); }
    if (R.want && low(now) !== R.id >> 2) K.hurry("wheel", dt * 7);                       // (alone, Pessel brings it round; with others aboard it takes the time it takes)
    if (R.want && low(now) === R.id >> 2 && still(now) > 0.4 && R.t > 3) { finish(R, me, F); emit("coneypark:ride", { id: "wheel" }); return false; }
    if ((R.sayT -= dt) <= 0) { R.sayT = 22; const y = _p.y; if (y > 12) K.say(me.obj, pick(L.up), 3.2); else R.sayT = 4; }
    if (now % STEP < STAY !== R.st) { R.st = now % STEP < STAY; if (R.t > 1) K.tone(R.st ? 150 : 120, 0.35, "sine", 0.05, R.st ? 110 : 160); }
    K.how({ touch: "Drag to look · tap VIEW or GET DOWN", pad: "Right stick: look · {camera} view · {back} get down", keys: "Drag: look · C: view · Backspace: get down" });
    return true;
}
function finish(R, me, F, cut) {
    if (R.done) return; R.done = true; S.ride = null; if (ctx.pickup) ctx.pickup.done("wheel"); K.busy(""); ctx.foot.pose(0);
    if (cut) { me.obj.position.y = 0; return; }
    _p.set(R.id < 0 ? 1 : -1.2, 0, Z + 6.4).applyMatrix4(S.group.matrixWorld); me.obj.position.copy(_p); me.obj.rotation.set(0, yaw(), 0); F.pos.set(_p.x, 0, _p.z); if (F.h != null) F.h = yaw();
    if (ctx.cam.free) ctx.cam.free.reset(yaw() + 2.4); ctx.cam.snap(); if (R.id >= 0) K.say(S.op && S.op.obj, pick(L.pesselOff));
}
function camera(R, dt, me) {
    const cam = ctx.camera, tall = cam.aspect < 1;
    if (R.phase === "walk") { _v.set(5.5, 3.4, 14.5).applyMatrix4(S.group.matrixWorld); _look.set(0, 2.6, Z).applyMatrix4(S.group.matrixWorld); ctx.cam.cinematic(_v, _look, dt, 2.5, tall ? 66 : 52); return true; }
    R.yaw += (input.lookDX || 0) - (input.lookX || 0) * dt * 1.8; R.pitch = K.clamp(R.pitch + (input.lookDY || 0) - (input.lookY || 0) * dt * 1.3, -0.9, 0.7);
    const y0 = yaw(), o = me.obj.position; let fov = tall ? 76 : 62;
    if (R.view === 0) { const h = y0 + R.yaw + ((R.id & 3) < 2 ? 0.45 : -0.45); _v.set(o.x, o.y + 1.3, o.z); _v.x += Math.sin(y0) * 0.35; _v.z += Math.cos(y0) * 0.35; _look.set(_v.x + Math.sin(h) * 10, _v.y - 1.6 - R.pitch * 9, _v.z + Math.cos(h) * 10); }      // her eyes: the sea
    else if (R.view === 1) { carAt(R.id >> 2, K.now("wheel"), _v); const a = R.yaw * 0.6 + 0.35; _look.copy(_v).setY(_v.y + 1.15).applyMatrix4(S.group.matrixWorld); _v.x += Math.sin(a) * (tall ? 7 : 5.4); _v.z += Math.cos(a) * (tall ? 7 : 5.4); _v.y += 1.9 + R.pitch * 2; _v.applyMatrix4(S.group.matrixWorld); fov = tall ? 62 : 50; }      // the car from outside: her + whoever's with her
    else { _v.set(-15 + R.yaw * 6, 6 + R.pitch * 4, 33).applyMatrix4(S.group.matrixWorld); _look.set(0, HUB - 1, Z).applyMatrix4(S.group.matrixWorld); fov = tall ? 74 : 52; }
    if (R.snap || !R.c) { R.c = _v.clone(); R.l = _look.clone(); R.snap = false; } else { R.c.lerp(_v, Math.min(1, dt * 9)); R.l.lerp(_look, Math.min(1, dt * 9)); }
    cam.position.copy(R.view === 0 ? _v : R.c); cam.up.set(0, 1, 0); cam.lookAt(R.l); cam.fov += (fov - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); ctx.cam.snap(); return true;
}
/** The deck it stands on, its four feet, the ticket box, the sign's posts. */
export const solids = [];
for (let x = -4.6; x <= 4.7; x += 0.92) for (const z of [-1.2, 0, 1.2]) solids.push([x, Z + z, 0.6, "deck"]);
for (const x of [-6.6, 6.6]) for (const z of [-3.1, 3.1]) solids.push([x, Z + z, 0.45, "post"]);
solids.push([3.0, 6.6, 0.42, "counter"], [3.8, 6.6, 0.42, "counter"], [-9.8, 9.06, 0.2, "post"], [-3, 9.06, 0.2, "post"]);
export const actions = [{ id: "wheel", x: 2.2, z: 9.2, r: 2.8, label: () => `SIT ON ${W.name} · ${W.cost} coins`, act: talk }];
export function dispose() { if (S.ride && ctx.foot && ctx.foot.person) finish(S.ride, ctx.foot.person, ctx.foot.debug.F, true); if (S.unseat) S.unseat(); Object.assign(S, { group: null, rotor: null, cars: null, bulbs: null, sign: null, op: null, unseat: null }); }
export const debug = { S, low, turned, still };
