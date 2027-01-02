// features/fivemin/day.js — CHAPTER 1.1, A NICE DAY: the regular highway at its best hour, Lulu at the wheel, Dina behind her with an empty kugel dish, rows of coins, the lighthouse with its laundry,
// Bubbe on the speaker, and one long curve into the low sun. Gold, warm, wide, a little silly: everything the night after it isn't. The words and their order are in ch1.js.
import { given } from "./lap.js";
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { autoDrive } from "../../core/driving.js";
import { Bank } from "./bank.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { input, glyph } from "../../input.js";
import * as PP from "./people.js";
import { facts } from "./state.js";
import * as P from "./props.js";
import * as talk from "./talk.js";
import { makeRows, glitter } from "./rows.js";
import * as X from "./sound.js";
import * as coast from "./coast.js";
import { planeWait } from "../atmos/life.js";
import { LIT, FILM } from "../landmarks/quiet.js";

/** The drive, in metres of the lap: Lakewood lies behind her, Midwood's exit is at 19 600. */
export const DAY = { start: 12180, light: 15080, board: 14660, phone: 15330, plane: 15125, end: 18790, far: 420, sun: [0.398, 0.452], shot: 6.4 };      // (sun: the hour of the light; where the sun stands is coast.js)
const wave = (a, n, k = 1) => i => a + Math.sin(i / n * Math.PI * 2) * k;
/** Seven rows (data.js › COINS["1.1"] says what each coin is worth): a straight one in her lane, one in a bend, one on the wrong side, a slalom, two under Bubbe's voice, and the long curve. */
export const ROWS = [
    { id: "row1", from: 12740, n: 8, gap: 8, d: () => 1.75 }, { id: "row2", from: 13424, n: 8, gap: 12, arch: true, d: i => 2.9 - 1.7 * Math.sin((i + 0.5) / 8 * Math.PI) }, { id: "row3", from: 14010, n: 8, gap: 9, d: () => -2.6 },
    { id: "slalom", from: 14290, n: 12, gap: 11, d: wave(2.6, 6, 1.9) }, { id: "talk1", from: 15760, n: 8, gap: 9, d: () => 1.75 }, { id: "talk2", from: 17080, n: 8, gap: 10, d: i => 1.75 + 3.4 * (i / 7) * (i / 7) * (3 - 2 * i / 7) },
    { id: "long", from: 17940, n: 56, gap: 12.5, d: i => 3.4 - 2.2 * Math.sin(Math.min(1, i / 40) * Math.PI) + 0.5 * Math.sin(i * 0.4) },
];
let D = null, was = null;
/** More gold than the regular evening has: laid over the hour's own light right before the draw, and taken off again before anybody else looks (atmos/sky.js takes what it finds for a new daylight). */
const GOLD = { top: "#3f6fcf", mid: "#ff9152", bottom: "#ffc861", fog: "#ffab6b", sun: "#ff9f4a", hs: "#ffd3cf", hg: "#7a5f63", glow: "#ff7a1e", cloud: "#ffd9a8", cloudGlow: "#ff7d5a", cloudGlow2: "#f3a48c", top2: "#8f86cc", mid2: "#f4a67c", bottom2: "#f2cd8e" }, C = {}; for (const k in GOLD) C[k] = new THREE.Color(GOLD[k]);
let shell = null, puffs = null, back = null;
function gild() {
    const u = ctx.world.sky.material.uniforms, L = ctx.lights, F = ctx.scene.fog, k = 0.86; was = { top: u.top.value.clone(), mid: u.mid.value.clone(), bottom: u.bottom.value.clone(), fog: F && F.color.clone(), sun: L.sun.color.clone(), si: L.sun.intensity, hs: L.hemi.color.clone(), hg: L.hemi.groundColor.clone(), hi: L.hemi.intensity };
    const soft = !!(ctx.gfx && ctx.gfx.bloom); for (const n of ["top", "mid", "bottom"]) u[n].value.lerp(C[soft ? n : n + "2"], k);      // (without the bloom pass the sky goes to the screen as it is, with no film curve over it)
    if (F) F.color.lerp(C.fog, k); L.sun.color.lerp(C.sun, k); L.sun.intensity *= 1.22; L.hemi.color.lerp(C.hs, 0.6); L.hemi.groundColor.lerp(C.hg, 0.6); L.hemi.intensity *= 0.86;
    if (!shell) ctx.scene.traverse(o => { if (o.isMesh && o.material && o.material.uniforms && o.material.uniforms.uGlowCol) shell = o.material.uniforms; }); if (shell && !soft) { shell.uSunCol.value.lerp(C.glow, 0.6); shell.uSun.value *= 0.12; } if (shell) shell.uGlowCol.value.copy(C.glow).multiplyScalar(soft ? 0.5 : 0.1); if (!puffs) { puffs = new Set(); ctx.scene.traverse(o => { if (o.isMesh && (o.name === "worldClouds" || o.userData.list && o.userData.cover != null)) puffs.add(o.material); }); }
    for (const m of puffs) { m.color.copy(C.cloud); m.emissive.copy(soft ? C.cloudGlow : C.cloudGlow2); m.emissiveIntensity = soft ? 0.62 : 0.72; }
    back = coast.light(D ? cl((ctx.car.s - DAY.start) / (DAY.end - DAY.start), 0, 1) : 0, shell);
}
export function ungild() { if (back) { back(); back = null; } if (!was) return; const u = ctx.world.sky.material.uniforms, L = ctx.lights, F = ctx.scene.fog; for (const n of ["top", "mid", "bottom"]) u[n].value.copy(was[n]); if (F && was.fog) F.color.copy(was.fog); L.sun.color.copy(was.sun); L.sun.intensity = was.si; L.hemi.color.copy(was.hs); L.hemi.groundColor.copy(was.hg); L.hemi.intensity = was.hi; was = null; }
const road = () => ctx.world.highway, lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), cl = (x, a, b) => Math.max(a, Math.min(b, x));

function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
/** A cloth on a line: w × h metres, moved by the wind every frame. */
export function cloth(w, h, draw) {
    const g = new THREE.PlaneGeometry(w, h, 10, 6), t = canvasTex(256, Math.round(256 * h / w), draw), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.95, emissive: "#ffb070", emissiveMap: t, emissiveIntensity: 0.42 })); m.castShadow = true; g.translate(0, -h / 2, 0); const base = g.attributes.position.array.slice();
    m.blow = T => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], k = -y / h; p.setZ(i, (0.32 + Math.sin(T * 3.1 + x * 1.7) * 0.2 + Math.sin(T * 5.3 + x * 3.1 + y * 2) * 0.09) * k * h * 0.55); p.setY(i, y * (1 - k * 0.06)); } p.needsUpdate = true; g.computeVertexNormals(); }; return m;
}
function laundry() {
    const g = new THREE.Group(), a = road().point(DAY.light - 24, 23, {}), wood = P.M("#8a6a48"); g.position.set(a.x, 0, a.z); g.rotation.y = a.h - 0.35; g.scale.setScalar(1.4); for (const x of [-4.2, 4.2]) g.add(P.cyl(0.07, 0.09, 2.9, wood, x, 1.45, 0, 8)); g.add(P.box(8.4, 0.03, 0.03, "#e8e2d2", 0, 2.72, 0));
    const big = cloth(4.4, 2.1, (c, w, h) => { c.fillStyle = "#fbf7ee"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(196,58,48,.55)"; for (let i = 0; i < 16; i += 2) { c.fillRect(i * w / 16, 0, w / 16, h); c.fillRect(0, i * w / 16, w, w / 16); } }), small = cloth(1.3, 1.5, (c, w, h) => { c.fillStyle = "#f3e9c0"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(79,154,94,.5)"; const q = w / 12; for (let i = 0; i * q < h; i += 2) { if (i < 12) c.fillRect(i * q, 0, q, h); c.fillRect(0, i * q, w, q); } });
    big.position.set(-1.3, 2.7, 0); small.position.set(2.3, 2.7, 0); g.add(big, small); g.cloths = [big, small];
    const who = g.who = P.mirel(); who.obj.position.set(0.5, 0, 0.75); who.obj.rotation.y = Math.PI;  g.add(who.obj); return g;
}
/** Dina, behind the seats: what her hands do (HOLD) decides whether the dish is on her knees or beside her. */
const AIR = 0.85;      // (an open car: how much of the road's wind gets to their hair)
const HOLD = { dish: 1, show: 1, map: 1, ow: 1 };
function dina() {
    const p = PP.dina().ride(ctx.car), side = dishBeside(); ctx.car.driver.parent.add(side); p.wear({ empty: 1 }).pose("dish", 0).feel("smile");
    // (hers is a phone, and nobody behind the car could read it: this one is held up high, big enough, with the map on both sides)
    // the map: the road is a ring
    const phone = new THREE.Group(), map = canvasTex(160, 256, (c, w, h) => { c.fillStyle = "#3f7d5a"; c.fillRect(0, 0, w, h); c.fillStyle = "#2f7fa6"; c.beginPath(); c.ellipse(w, h * 0.66, 62, 66, 0, 0, 7); c.fill(); c.lineWidth = 40; c.strokeStyle = "#7a4210"; c.beginPath(); c.arc(w / 2, h / 2, 46, 0, 7); c.stroke(); c.lineWidth = 31; c.strokeStyle = "#e09a3a"; c.stroke(); c.fillStyle = "#e91e63"; c.beginPath(); c.arc(w / 2 + 38, h / 2 + 33, 11, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 4; c.stroke(); });
    phone.add(P.box(0.21, 0.34, 0.018, "#26262c", 0, 0, 0)); for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.185, 0.31), new THREE.MeshBasicMaterial({ map, color: "#9a9a9a" })); q.position.z = s * 0.0105; if (s < 0) q.rotation.y = Math.PI; phone.add(q); } phone.visible = false; phone.scale.setScalar(1.4); ctx.car.driver.parent.add(phone);
    return { p, side, phone, yaw: 0, to: 0, toT: 0, pose: "dish", secs: 0, map: false };
}
/** The same dish on the seat beside her, while she needs both hands. */
function dishBeside() { const g = new THREE.Group(), glass = new THREE.MeshStandardMaterial({ color: "#dbe9ee", roughness: 0.15, transparent: true, opacity: 0.75 }); for (const [w, h, d, x, y, z] of [[0.4, 0.02, 0.27, 0, 0, 0], [0.4, 0.08, 0.015, 0, 0.04, 0.13], [0.4, 0.08, 0.015, 0, 0.04, -0.13], [0.015, 0.08, 0.27, 0.2, 0.04, 0], [0.015, 0.08, 0.27, -0.2, 0.04, 0]]) g.add(P.box(w, h, d, glass, x, y, z)); g.position.set(-0.44, 0.93, -1.2); g.rotation.set(0.02, 0.5, 0); g.visible = false; return g; }
/** pose for `secs`, then the dish (or the map) again */
function hands(pose, face, secs) { const d = D && D.d; if (!d) return; d.pose = pose; d.secs = secs; const h = !!HOLD[pose]; d.p.wear({ empty: h ? 1 : 0, phone: 0 }).pose(pose, 0.3).feel(face); d.side.visible = !h; d.phone.visible = pose === "show"; }
const rest = () => (D && D.d.map ? hands("show", "smile", 0) : hands("dish", "smile", 0));

/** Its people and things, one of each kind, before the day begins (ahead.js): they all have the gold along their edge. */
export function* ahead() {
    for (const p of [PP.dina(), PP.lulu()]) { coast.rim(p.obj); yield [p]; }
    // (her car wears it too: on copies, the one on the road stays as it is until then)
    const had = new Set(), car = []; ctx.car.obj.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh) for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && !m.transparent && !m.userData.smRim) car.push([o, m]); });
    for (const [o, m] of car) { const own = k => Object.prototype.hasOwnProperty.call(m, k), key = [own("customProgramCacheKey") ? m.customProgramCacheKey() : "", !!m.map, !!m.normalMap, !!m.envMap, m.side, m.vertexColors, m.flatShading, o.receiveShadow].join(); if (had.has(key)) continue; had.add(key); const c = m.clone(); c.userData = {}; for (const k of ["onBeforeCompile", "customProgramCacheKey"]) if (own(k)) c[k] = m[k]; const q = new THREE.Mesh(o.geometry, c); q.receiveShadow = o.receiveShadow; coast.rim(q); yield [q, null, true]; }
    { const q = P.box(0.1, 0.1, 0.1, new THREE.MeshStandardMaterial({ color: "#26262c", roughness: 0.6 })); coast.rim(q); yield [q]; }
    const dot = new THREE.CanvasTexture(Object.assign(document.createElement("canvas"), { width: 2, height: 2 })); dot.colorSpace = THREE.SRGBColorSpace; for (const m of [LIT(), FILM(dot)]) yield [new THREE.Mesh(new THREE.PlaneGeometry(), m), m.map];          // (the drive-in stands by this road)
    yield* coast.ahead(); { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute("k", new THREE.BufferAttribute(new Float32Array(3), 1)); yield [new THREE.Points(g, glitter())]; }
}
export function makeDay() {
    const car = ctx.car, R = makeRows("1.1", ROWS); D = { bank: new Bank(coast.shore), sandy: new Set(), t: 0, shot: 0, awake: false, R, auto: true, idle: 0, coast: 0, wind: 0, gas: false, honked: -9, tooted: false, waves: 0, back: 0, maxS: DAY.start, ending: 0, wash: null, ears: X.day(), d: dina(), call: false }; X.load("day"); R.ears = D.ears; D.ears.radio(0); coast.begin();
    coast.onScare(f => { if (!D) return; const M = D.ears.M; M.play("gull-wings", { take: 1, pan: 0.5, vol: 0.7 }); if (f.s % 3) M.play("gull-call", { take: 2, pan: 0.6, vol: 0.55, late: 0.4 }); });
    D.L = P.driver(); for (const o of [D.d.p.obj, D.L.obj]) coast.rim(o); A.setMusic(null); talk.setNumber(() => R.rows.row2.missed);
    if (ctx.traffic) Object.assign(ctx.traffic.config, { enabled: true, ours: 2, oncoming: 2 });
    D.ow = ctx.openworld; ctx.openworld = { riding: true, hopOut() { } };      // (nobody gets out on this road: nightroad.js does the same)
    return D.api = {
        /** Black: tires, a radio. Then the light, and the car's already rolling. */
        wake: () => new Promise(res => { D.res = res; }),
        D, rows: R.rows, tick, controls, view, honk() { D.honked = D.t; if (ctx.car.s > DAY.board - 60) D.tooted = true; }, gild, dispose,
    };
}
/** The controls fade while the picture is being shown, not driven. */
const film = on => document.body.classList.toggle("sm-film", on);
function dispose() { if (!D) return; const d = D; D = null; ungild(); ctx.openworld = d.ow; film(false); coast.after(); d.ears.stop(); d.R.dispose(); d.L.free(); d.d.p.obj.removeFromParent(); d.d.side.removeFromParent(); d.d.phone.removeFromParent(); if (d.wash) d.wash.removeFromParent(); A.setMusic(null); talk.setNumber(() => 0); A.sfxHorn(false); if (ctx.traffic) Object.assign(ctx.traffic.config, { ours: 5, oncoming: 3 }); }
const turn = (to, secs = 2) => { D.d.to = to; D.d.toT = secs; }, lean = (secs = 2) => hands("want", "want", secs);

/** What one hears: tires first, in the black; then the radio; the wash as she comes by it. */
function sounds() { const car = ctx.car, w = DAY.light - 24 - car.s, near = cl(1 - Math.abs(w) / 95, 0, 1); if (D.t > 0.8 && !D.rad) { D.rad = 1; D.ears.radio(1); } D.ears.update(D.awake ? car.speed : 18, near * near, w > 0 ? 0.5 : 0.85); }
/** Off the road: whoever was talking waits (stage.js › setHold), and Dina says one thing about it. Once for the water, once for the dunes. */
function sand() { const id = D.bank.sea ? "swimming" : "notroad"; if (D.sandy.has(id)) return; D.sandy.add(id); talk.aside(id); }
function tick(dt) {
    const car = ctx.car, s = car.s, d = D.d; D.t += dt; film(D.shot < DAY.shot - 1.2 || !!D.ending); if (D.awake && !D.round && D.bank.tick(dt) === "in") sand(); D.R.tick(dt); coast.tick(dt); sounds(); D.maxS = Math.max(D.maxS, s);
    // the sun sinks while she drives
    if ((D.sky = (D.sky || 0) - dt) <= 0) { D.sky = 0.25; ctx.atmos.debug.time(lerp(DAY.sun[0], DAY.sun[1], cl((s - DAY.start) / (DAY.end - DAY.start), 0, 1))); }
    if (D.res && D.t > 2.3) { const f = D.res; D.res = null; D.awake = true; D.fadeIn && D.fadeIn(); f(); }
    // Dina: turns to things, leans forward between the seats, holds on to the dish
    if (d.toT > 0 && (d.toT -= dt) <= 0) d.to = 0; if (d.secs > 0 && (d.secs -= dt) <= 0) rest(); d.yaw = lerp(d.yaw, d.to, 1 - Math.exp(-dt * 6)); const who = talk.speaking(), v = car.speed, roll = cl((car.latAcc || 0) * 0.014, -0.13, 0.13);
    if (d.phone.visible) { d.phone.rotation.set(-0.12, Math.sin(D.t * 2.1) * 0.12, Math.sin(D.t * 1.7) * 0.05); d.phone.position.set(-0.36, 1.95 + Math.sin(D.t * 2.6) * 0.02, -0.98); const q = d.phone.localToWorld(_l.set(0.02, -0.15, 0)); d.p.hand = { x: q.x, y: q.y, z: q.z, w: 1, left: false, g: 0.6 }; } else d.p.hand = null;
    d.p.obj.rotation.set(0, d.yaw, roll); d.p.look(D.waves > 0 && D.waves < 5 && D.wash ? D.wash.who.obj : null); d.p.update(dt, { sit: true, talk: who === "dina" || who === "both", wind: v * AIR });
    D.L.steer = car.steerVal || 0; D.L.look(D.waves > 0.8 && D.waves < 2.6 && D.wash ? D.wash.who.obj : null); D.L.update(dt, { sit: true, talk: who === "lulu" || who === "both", wind: v * AIR });
    const l2 = D.R.rows.row2; if (l2.over && !D.cheer) { D.cheer = 1; facts().missed = l2.missed; if (!l2.missed) { hands("cheer", "laugh", 2.4); D.L.act("laugh"); } }
    if (!D.whoo && talk.speaking() === "lulu" && talk.log[talk.log.length - 1] === "whoo") { D.whoo = 1; D.R.arch(l2.n); }      // ("Did you see that?": yes, there it is)
    // the laundry by the little house, and who is behind it
    if (!D.wash && Math.abs(s - DAY.light) < 520) { D.wash = laundry(); ctx.scene.add(D.wash); } if (D.wash) { for (const c of D.wash.cloths) c.blow(D.t); D.wash.who.update(dt, { wave: D.waves > 0 && D.waves < 4.2 }); if (Math.abs(s - DAY.light) > 700) { D.wash.removeFromParent(); D.wash = null; } } if (D.waves > 0) D.waves += dt;
    // balloons over the water, geese over the last curve
    if (!D.up1 && s > 13150) { D.up1 = 1; for (const [ahead, dd, y] of [[430, 95, 40], [560, 170, 62], [690, 120, 30]]) ctx.atmos.debug.balloon({ ahead, d: dd, y, side: 1 }); } if (!D.up2 && s > 17650) { D.up2 = 1; for (const q of [18080, 18420, 18600]) ctx.atmos.debug.flock("sky", { s: q }); ctx.atmos.debug.balloon({ ahead: 700, d: 80, y: 46, side: 1 }); }
    if (!D.up3 && s > DAY.plane) { D.up3 = 1; ctx.atmos.debug.plane("♥ DID YOU CALL BUBBE BACK? ♥"); }
    if (D.awake) planeWait(20);      // (that one, and no other: the last picture is still)
    // the others keep to the right lane, and nobody comes where the coins lie on the wrong side
    if (ctx.traffic) for (const c of [...ctx.traffic.cars]) { if (c.dir > 0 && c.d < 4 && c.d > 0) c.d = 5.25; if (c.dir < 0 && c.s > 13900 && c.s < 14330 || c.s > 17840 && Math.abs(c.s - s) > 70) ctx.traffic.remove(c); }
    // nothing at all: the car coasts, a minivan honks, Dina says so; after half a minute it drives itself, gently
    if (D.gas || D.shot < DAY.shot || D.bank.on || D.bank.home) { D.coast = 0; } else if (car.speed < 9 || D.selfT) { D.coast += dt; if (D.coast > 4 && !D.said1 && talk.idle()) { D.said1 = 1; D.ears.van(); if (!D.saidGas) { D.saidGas = 1; talk.say("pressgas"); } }          // (once: after that the horn behind her is enough)
        if (D.coast > 30 || given()) D.selfT = 1; } if (D.gas) { D.selfT = 0; if (car.speed > 12) D.said1 = 0; }
    // the long way round is long: she comes out where she turned
    const rev = Math.cos(car.h - road().at(s, {}).h) < -0.3 && car.speed > 5; D.back = rev ? D.back + dt : 0; if (D.back > 1.6 && !D.saidLong) { D.saidLong = 1; talk.say("longway"); } if (s < D.maxS - DAY.far && !D.round) { D.round = 1; D.roundTrip(D.maxS - 30, () => { D.round = 0; D.saidLong = 0; D.back = 0; }); }
}
function controls(ctl, dt) {
    D.gas = ctl.throttle > 0.05 || ctl.brake > 0.05; const hands = D.gas || Math.abs(ctl.steer) > 0.1; const shown = D.shot >= DAY.shot - 1.2; if (hands && shown) D.auto = false;
    const mine = !D.ending && !D.auto && shown && !D.round, back = mine && D.bank.controls(ctl, dt); if (D.bank.on) D.auto = false;
    if (!back && (D.auto || D.selfT || D.ending)) { const q = autoDrive(dt, 1.75, D.ending ? 30 : D.selfT && !given() ? 19 : 29); if (D.auto || D.selfT || D.ending) { ctl.throttle = Math.max(ctl.throttle, q.throttle * (D.auto || D.ending ? 1.6 : 1)); ctl.brake = q.brake; } if (!shown) ctl.throttle = q.throttle * 1.6;      // (the first seconds are a picture: a thumb already on the wheel would have her on the sand before anybody sees the road)
        if (Math.abs(ctl.steer) < 0.1 || D.ending || !shown) { ctl.steer = q.steer; ctl.fine = false; } if (D.auto && D.shot >= DAY.shot && (D.own = (D.own || 0) + dt) > 1.2) D.auto = false; }
    if (!D.ending && !back) D.R.pull(ctl); if (D.round) { ctl.throttle = 0; ctl.brake = 0.4; }
}
const _e = new THREE.Vector3(), _l = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
/** The first seconds: from in front of the two of them, round over the sea side, and behind the car. The last ones: up, after her, into the sun. */
function view(dt, cam) {
    const car = ctx.car, tall = cam.aspect < 1, fx = Math.sin(car.h), fz = Math.cos(car.h), rx = -fz, rz = fx;
    if (D.awake && D.shot < DAY.shot) {
        D.shot += dt; const t = D.shot, k = ease(cl((t - 3.1) / 2.6, 0, 1)), a = lerp(0.06, Math.PI, k), r = lerp(tall ? 5.2 : 4.4, tall ? 7.6 : 6.6, k) + (tall ? 3.4 : 0.6) * Math.sin(k * Math.PI), y = lerp(2.0, 2.9, k), back = ease(cl((t - 5.0) / 1.4, 0, 1)); _e.set(car.pos.x + (fx * Math.cos(a) + rx * Math.sin(a)) * r, y, car.pos.z + (fz * Math.cos(a) + rz * Math.sin(a)) * r); _l.set(car.pos.x - fx * lerp(0.7, -4, k), lerp(tall ? 1.35 : 1.5, 1.1, k), car.pos.z - fz * lerp(0.7, -4, k));
        _q.setFromRotationMatrix(_m.lookAt(_e, _l, UP)); cam.position.lerpVectors(_e, cam.position, back); cam.quaternion.slerpQuaternions(_q, cam.quaternion.clone(), back); cam.updateMatrixWorld(); return;
    }
    // an upright screen is narrow: past the light the camera goes round the car a little, so that the laundry (and who waves) is in the picture
    if (D.wash && !D.ending) { const to = D.wash.position, dx = to.x - car.pos.x, dz = to.z - car.pos.z, ang = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz), left = DAY.light - 24 - car.s, half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), want = left > 14 && left < 210 ? cl(ang - half * 0.42, 0, 0.5) * ease(cl((210 - left) / 70, 0, 1)) : 0; D.look = (D.look || 0) + (want - (D.look || 0)) * (1 - Math.exp(-dt * (want ? 3.2 : 1.8))); if (D.look > 0.002) { _q.setFromAxisAngle(UP, -D.look); cam.position.sub(car.pos).applyQuaternion(_q).add(car.pos); cam.quaternion.premultiply(_q); cam.updateMatrixWorld(); } }
    if (D.ending) { D.ending += dt; const k = ease(cl(D.ending / 3.2, 0, 1)); cam.position.y += k * 5.5; cam.position.x -= fx * k * 3; cam.position.z -= fz * k * 3; _q.setFromAxisAngle(_e.set(1, 0, 0), -k * 0.13); cam.quaternion.multiply(_q); _q.setFromAxisAngle(UP, coast.sunFrom(car.h) * k * 0.8); cam.position.sub(car.pos).applyQuaternion(_q).add(car.pos); cam.quaternion.premultiply(_q); cam.updateMatrixWorld(); }      // (round the car, until the sun stands over it)
}
/** What the chapter asks (stage.js › COND) and wants done (ACT), up here in the sun. */
export const COND = {
    row1: () => !D || D.R.rows.row1.over, row2over: () => !D || D.R.rows.row2.over, row2all: () => !!D && !D.R.rows.row2.missed, row3near: () => !D || ctx.car.s > ROWS[2].from - 175, row3over: () => !D || D.R.rows.row3.over, row3took: () => !!D && D.R.rows.row3.got > 0,
    light: () => !D || ctx.car.s > DAY.board + 15, tooted: () => !D || D.tooted, phone: () => !D || ctx.car.s > DAY.phone, longcurve: () => !D || ctx.car.s > ROWS[6].from + 30, home: () => !D || ctx.car.s > DAY.end,
};
export const ACT = {
    wake: () => (D ? D.api.wake() : 0), map: () => { D.d.map = true; rest(); }, mapoff: () => { D.d.map = false; rest(); },
    horn: () => { if (!D.tooted) H.prompt(glyph("honk")); lean(30); }, dinahonks: () => new Promise(res => { hands("honk", "want", 1.5); setTimeout(() => { A.sfxHorn(true); setTimeout(() => A.sfxHorn(false), 650); if (D) D.tooted = true; res(); }, ctx.TEST ? 0 : 450); }),
    waves: () => { H.prompt(""); D.waves = 0.01; turn(-1.1, 5); hands("cheer", "laugh", 4.4); },
    ring: () => new Promise(res => { D.call = true; D.ears.ring(); let t = D.t; D.ringing = () => { if (D.t - t > 2.1) { D.ringing = null; D.ears.talk(); res(); } }; }),
    mirror: () => { hands("dish", "doubt", 6); }, hangup: () => { if (D) { D.ears.hangup(); D.call = false; } },
};
export const later = () => { if (D && D.ringing) D.ringing(); };
export const finish = () => { if (D) D.ending = 0.01; };
