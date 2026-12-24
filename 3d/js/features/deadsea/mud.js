// features/deadsea/mud.js — 🏺 THE MUD (ci/il-sea). By hand: the stick (or a finger on the picture) is her hand; where it goes, mud goes:
// face, arms, down the front, the skirt. It goes on the dress, the hands and the face, never on anything else, because there is
// nothing else. Then it dries: she stiffens into the pose she's in and walks like a statue. Stand still and people come to look at
// the statue. "Boo." The shower takes it off; so does the sea, slowly.
//   One extra draw: her own shape again, a finger's width out, where a noise says there is mud (rest-pose metres → five zones).
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { tone } from "../interiors/fx.js";
import { spawnPerson } from "../../core/people.js";
import { freeSkeleton } from "../lulu/person.js";
import { MUDN as K, MUD, KIOSK } from "./data.js";
import { MUD as PIT, SHOWER, toWorld } from "./layout.js";
import { S, addPiece, herLocal, F_, say, pick, tier, here, shut, today, swim, C } from "./index.js";
import { FLOW } from "./shore.js";
import { limb } from "./pose.js";

export const Z = ["face", "armL", "armR", "top", "skirt"];
export const M = { on: false, cov: [0, 0, 0, 0, 0], wet: 0, dry: 0, drying: false, over: null, obj: null, pose: 0, ph: 0, still: 0, view: [], n: 0, zone: 3, hx: 0, hy: 0, px: null, wash: 0, said: 0 };
const total = () => M.cov.reduce((a, b) => a + b, 0);
export const muddy = () => total() > 0.6;
export const stiff = () => M.dry >= 1 && total() > 3;

// ── her shape again, in mud ──
const U = { uCov: { value: [0, 0, 0, 0, 0] }, uDry: { value: 0 } };
/** Her eyes' middle and half height, her mouth's middle (rest pose, m). */
const EYE = ["1.612", "0.090", "1.479"];
let MATS = {};
function material(lu) {
    const k = (lu ? "l" : "o") + (tier() === "low" ? "s" : ""); if (MATS[k]) return MATS[k];
    const m = tier() === "low" ? new THREE.MeshLambertMaterial({ color: "#FFFFFF" }) : new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.5 }); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; m.name = "Mud";
    m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vR; varying float vNo;\n${lu ? "attribute vec4 luKind;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n vR = position; vNo = ${lu ? "(luKind.y > 0.5 && luKind.y < 2.5) ? 1.0 : abs(luKind.x - 2.0) < 0.5 ? 2.0 : 0.0" : "0.0"}; transformed += normalize(objectNormal) * 0.006;`);
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vR; varying float vNo; uniform float uCov[5]; uniform float uDry;\nfloat mn(vec3 p){ return 0.5 + 0.22 * sin(p.x * 21.0 + sin(p.y * 17.0) * 2.0) + 0.18 * sin(p.y * 29.0 + p.z * 23.0) + 0.14 * sin(p.z * 41.0 - p.x * 37.0 + p.y * 11.0); }")
            .replace("#include <map_fragment>", `
  if (vNo > 0.5 && vNo < 1.5) discard;
  float ax = abs(vR.x), c = vR.y > 1.36 ? (vR.z > -0.03 ? uCov[0] : 0.0) : (ax > 0.185 && vR.y > 0.80) ? (vR.x > 0.0 ? uCov[1] : uCov[2]) : vR.y > 0.92 ? uCov[3] : uCov[4];
  if (vR.y < 0.10) discard;
  float q = mn(vR);
  if (vNo > 1.5) c = 0.62 * uDry * uCov[0];          // (her hair only takes the dust, once it's dry)
  else if (vR.y > 1.36) {          // a mask, the way they put it on in a spa: round her eyes and round her mouth she stays herself
    vec2 e = vec2(vR.x / 0.150, (vR.y - ${EYE[0]}) / ${EYE[1]}), m = vec2(vR.x / 0.088, (vR.y - ${EYE[2]}) / 0.060); float w = 0.10 * sin(vR.x * 60.0) * sin(vR.y * 71.0);
    if (pow(abs(e.x), 2.6) + pow(abs(e.y), 2.6) < 1.0 + w || dot(m, m) < 1.0 + w) discard; }
  if (q > c * 1.12 + 0.02) discard;
  // (clay: grey-green, never brown)
  vec3 wet = mix(vec3(0.135, 0.165, 0.140), vec3(0.205, 0.240, 0.200), q), dry = mix(vec3(0.40, 0.41, 0.36), vec3(0.54, 0.54, 0.47), q);
  float cr = abs(sin(vR.x * 47.0 + sin(vR.y * 39.0 + vR.z * 21.0) * 1.7) * sin(vR.y * 43.0 + sin(vR.z * 51.0 + vR.x * 27.0) * 1.9)); dry *= mix(1.0, 0.68 + 0.32 * smoothstep(0.02, 0.16, cr), smoothstep(0.75, 1.0, uDry));
  if (vR.y > 1.36) wet = wet * 1.5 + 0.03;
  diffuseColor.rgb = mix(wet, dry, uDry);`)
            .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.24, 0.98, uDry);");
    };
    m.customProgramCacheKey = () => "dsmud" + k; return MATS[k] = m;
}
function overlay(on) {
    const F = F_(), o = F && F.lulu && F.lulu.obj;
    if (!on || !o) { if (M.over) for (const q of M.over) q.removeFromParent(); M.over = null; M.obj = null; return; }
    if (M.obj === o && M.over) { for (const q of M.over) if (q.userData.src.geometry !== q.geometry) q.geometry = q.userData.src.geometry; return; }
    overlay(false); M.obj = o; M.over = []; const src = [];
    o.traverse(n => { if (n.isMesh && !n.userData.outfit && !n.userData.mud && n.material && !/hair|eye|shadow|mouth|lash|brow|lip|cheek|blush/i.test((n.material.name || "") + n.name)) src.push(n); });
    for (const n of src) {
        const lu = !!(n.geometry && n.geometry.attributes.luKind), m = material(lu); let q;
        if (n.isSkinnedMesh) { q = new THREE.SkinnedMesh(n.geometry, m); q.bind(n.skeleton, n.bindMatrix); q.bindMode = n.bindMode; } else q = new THREE.Mesh(n.geometry, m);
        q.position.copy(n.position); q.quaternion.copy(n.quaternion); q.scale.copy(n.scale); q.frustumCulled = false; q.castShadow = false; q.receiveShadow = true; q.userData.mud = true; q.userData.src = n; q.name = "DeadSea_mudOn"; n.parent.add(q); M.over.push(q);
    }
}
function show() { for (let i = 0; i < 5; i++) U.uCov.value[i] = M.cov[i]; U.uDry.value = M.dry; overlay(total() > 0.02); }

// ── putting it on ──
const _w = new THREE.Vector3(), HAND = { x: 0, y: 0, z: 0, w: 0, lean: 0, left: false };
const AT = { face: [0.1, 1.5, 0.2], armL: [0.24, 1.08, 0.1], armR: [-0.24, 1.08, 0.1], top: [0, 1.12, 0.2], skirt: [0.02, 0.72, 0.3] };
let ptr = null;
const onMove = e => { if (!M.on || !e.buttons && e.pointerType === "mouse") { return; } const t = e.target; if (t && t.closest && t.closest("button")) return; ptr = { x: (e.clientX - innerWidth / 2) / innerHeight, y: (e.clientY - innerHeight * M.cy) / innerHeight, d: Math.hypot(e.movementX || 0, e.movementY || 0) / innerHeight + (ptr ? ptr.d : 0), t: 0.4 }; };
export function start() {
    const F = F_(); if (M.on || !F || !ctx.foot.script) return false; if (!C.swim) swim(true, true);
    const L = F.lulu, a = Math.atan2(L.obj.position.x - toWorld(PIT.x, 0).x, L.obj.position.z - toWorld(0, PIT.z).z), at = toWorld(PIT.x + Math.sin(a) * PIT.r * 0.75, PIT.z + Math.cos(a) * PIT.r * 0.75);
    Object.assign(M, { on: true, t: 0, h: Math.PI * 0.08, zone: 3, hx: 0, hy: 0, lx: 0, ly: 0, at, dry: M.dry > 0.3 ? 0 : M.dry, drying: false, cy: 0.5, full: false });
    const ok = ctx.foot.script({ hand: true, handWord: "DONE", noPickups: true, update, camera, abort: end }); if (!ok) { M.on = false; return false; }
    document.addEventListener("pointermove", onMove, true); say(pick(MUD.start), 2.6); tone(160, 0.3, "sine", 0.08, 90); emit("deadsea:mud", { ev: "start" }); return true;
}
function end() { M.on = false; ptr = null; document.removeEventListener("pointermove", onMove, true); const F = F_(); if (F && F.lulu) F.lulu.hand = null; H.prompt(""); }
function update(dt, P = {}, F) {
    const L = F.lulu, o = L.obj; dt = Math.min(dt, 0.05); M.t += dt;
    o.position.x += (M.at.x - o.position.x) * Math.min(1, dt * 5); o.position.z += (M.at.z - o.position.z) * Math.min(1, dt * 5); o.position.y = -0.1; F.pos.set(o.position.x, 0, o.position.z); if (F.vel) F.vel.set(0, 0, 0);
    let d = M.h - o.rotation.y; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; o.rotation.set(0, o.rotation.y + d * Math.min(1, dt * 7), 0);
    // where her hand is (the picture's left is HER right: she faces us)
    let x = input.moveX, y = input.moveY, rub = 0;
    if (ptr && ptr.t > 0) { ptr.t -= dt; x = Math.max(-1, Math.min(1, ptr.x / 0.2)); y = Math.max(-1, Math.min(1, ptr.y / 0.3)); rub = ptr.d * 5.5; ptr.d = 0; } else ptr = null;
    const m = Math.hypot(x, y); rub += Math.hypot(x - M.lx, y - M.ly) * 0.34 + (m > 0.3 ? dt * 0.42 : 0); M.lx = x; M.ly = y;
    let z = M.zone; if (m > 0.3 || ptr) z = m < 0.35 ? 3 : y < -0.45 && Math.abs(x) < 0.8 ? 0 : Math.abs(x) > 0.55 ? (x > 0 ? 1 : 2) : y > 0.3 ? 4 : 3; M.zone = z;
    // (what's done already passes its share on: nobody has to hunt for the last spot)
    if (rub > 0) { rub /= K.rub; const i = M.cov[z] < 1 ? z : M.cov.findIndex(c => c < 1); if (i >= 0) { const was = M.cov[i]; M.cov[i] = Math.min(1, was + rub * (i === z ? 1 : 0.5)); if (Math.floor(was * 5) !== Math.floor(M.cov[i] * 5)) { tone(130 + i * 25 + M.cov[i] * 60, 0.13, "sine", 0.09, 70); tone(900, 0.06, "sawtooth", 0.006, 300); } } }
    M.hx += (x - M.hx) * Math.min(1, dt * 12); M.hy += (y - M.hy) * Math.min(1, dt * 12);
    const left = z === 2, A = AT[Z[z]]; _w.set(A[0] + (left ? 0.02 : 0) - M.hx * 0.05 + 0.05 * Math.sin(M.t * 9), A[1] - M.hy * 0.07 + 0.04 * Math.cos(M.t * 9), A[2]); o.updateWorldMatrix(true, false); o.localToWorld(_w);
    HAND.x = _w.x; HAND.y = _w.y; HAND.z = _w.z; HAND.left = left; HAND.w += ((m > 0.2 || ptr ? 1 : 0.55) - HAND.w) * Math.min(1, dt * 8); HAND.lean = z === 4 ? 0.3 : 0.05; L.hand = HAND;
    L.update(dt, { walk: 0, idle: false, mood: "smile" }); show();
    const todo = Z.filter((k, i) => M.cov[i] < 0.97), done = !todo.length;
    H.prompt(done ? "✋ DONE" : `🏺 ${todo.slice(0, 2).map(k => MUD.zones[k]).join(" · ")}`);
    if (done && !M.full) { M.full = true; M.doneT = 1.1; say(pick(MUD.full), 2.4); tone(520, 0.2, "sine", 0.06, 780); }
    if ((M.full && (M.doneT -= dt) < 0) || (P.interact && total() > 0.8)) { end(); M.drying = true; M.dry = 0; M.pose = Math.floor(Math.random() * 4); M.said = 0; emit("deadsea:mud", { ev: "on", all: done }); return false; }
    if (P.interact || P.back) { end(); return false; }
    return true;
}
const _f = new THREE.Vector3(), _l = new THREE.Vector3();
function camera(dt) {
    const F = F_(), o = F && F.lulu && F.lulu.obj; if (!o || !ctx.cam.cinematic) return false; const tall = innerHeight > innerWidth, D = tall ? 2.9 : 2.5, h = M.h + 0.22;
    _l.set(o.position.x, 0.98, o.position.z); _f.set(o.position.x + Math.sin(h) * D, 1.38, o.position.z + Math.cos(h) * D); ctx.cam.cinematic(_f, _l, dt, 7, tall ? 52 : 44); return true;
}

// ── drying, and the statue ──
const POSES = [[[-1.5, 0.15], [-0.2, -0.75]], [[-2.7, 0.35], [-0.35, -0.9]], [[-0.25, 0.8], [-0.25, -0.8]], [[-1.2, -0.25], [-2.3, -0.2]]];          // a teapot · directions · a penguin · thinking
function statue(dt, F) {
    const L = F.lulu, k = Math.max(0, Math.min(1, (M.dry - 0.55) / 0.45)), sp = Math.hypot(F.vel.x, F.vel.z); if (k <= 0) return;
    M.ph += dt * sp * 6.4; const [a, b] = POSES[M.pose]; limb(L, "Arm_L", a[0] * k, a[1] * k); limb(L, "Arm_R", b[0] * k, b[1] * k);
    const w = Math.min(1, sp * 1.4), s = Math.sin(M.ph); if (k > 0.8) { limb(L, "Leg_L", s * 0.11 * w); limb(L, "Leg_R", -s * 0.11 * w); L.over = { walk: 0, idle: false, mood: "sleep" }; }
    L.obj.rotation.z = s * 0.10 * w * k; L.obj.position.y = 0.05 + Math.abs(Math.cos(M.ph)) * 0.03 * w * k; if (w > 0.4 && Math.sign(s) !== M.st) { M.st = Math.sign(s); tone(95, 0.06, "square", 0.05, 70); }
}
/** Tourists: they wander by the wall till there's a statue to look at. */
function visitors(dt, t, her) {
    const live = stiff() && her && !M.on; M.still = live && F_() && Math.hypot(F_().vel.x, F_().vel.z) < 0.15 ? M.still + dt : 0;
    M.n = 0;
    for (let i = 0; i < M.view.length; i++) {
        const v = M.view[i], a = v.a + (v.mode === "home" ? Math.sin(t * 0.08 + i * 2) * 0.1 : 0); let tx = v.home[0] + Math.sin(t * 0.13 + i) * 3, tz = v.home[1] + Math.cos(t * 0.1 + i * 2) * 1.5, sp = 0.8;
        if (v.runT > 0) { v.runT -= dt; tx = v.x + v.rx * 6; tz = v.z + v.rz * 6; sp = 5.2; if (v.runT <= 0) { v.mode = "home"; v.cool = 26; } }
        else if (v.cool > 0) v.cool -= dt;
        else if (M.still > 1.2 + i * 1.6 && her && Math.hypot(her.x - v.x, her.z - v.z) < 60) { v.mode = "look"; tx = her.x + Math.sin(a) * 1.7; tz = her.z + Math.cos(a) * 1.7; sp = 2.1; }
        else if (v.mode === "look" && M.still === 0) { v.mode = "home"; if (Math.random() < 0.6 && ctx.foot.say) ctx.foot.say(v.p.obj, "…It MOVED.", 2); v.cool = 7; }
        const dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), go = d > 0.25 ? Math.min(sp, d * 2) : 0; if (go) { v.x += dx / d * go * dt; v.z += dz / d * go * dt; }
        if (v.z < -44) v.z = -44; const w = toWorld(v.x, v.z), looking = v.mode === "look" && d < 0.6; v.p.obj.position.set(w.x, 0.05 + (v.jump > 0 ? Math.sin((1 - v.jump / 0.45) * Math.PI) * 0.7 : 0), w.z); if (v.jump > 0) v.jump -= dt;
        const face = looking ? Math.atan2(her.x - v.x, her.z - v.z) : Math.atan2(dx, dz); let e = face - v.p.obj.rotation.y; while (e > Math.PI) e -= 6.283; while (e < -Math.PI) e += 6.283; if (go || looking) v.p.obj.rotation.y += e * Math.min(1, dt * 8);
        if (looking) { M.n++; v.lookT = (v.lookT || 0) - dt; if (v.lookT < 0) { v.lookT = 5 + Math.random() * 4; if (ctx.foot.say) ctx.foot.say(v.p.obj, MUD.look[(M.li = (M.li || 0) + 1) % MUD.look.length], 2.6); } }
        v.p.update(dt, { walk: v.jump > 0 ? 0 : go, cheer: v.runT > 0, point: looking && v.lookT > 3.5 && i === 0 });
        v.p.obj.visible = !her || Math.hypot(her.x - v.x, her.z - v.z) < 95;
    }
}
export function boo() {
    if (!stiff() || !M.n) return false; const her = herLocal(), F = F_(); let n = 0;
    say(pick(MUD.boo), 1.6); tone(110, 0.5, "sawtooth", 0.12, 60); if (F.lulu.act) F.lulu.act("shrug");
    for (const v of M.view) if (v.mode === "look") { const dx = v.x - her.x, dz = v.z - her.z, d = Math.hypot(dx, dz) || 1; v.rx = dx / d; v.rz = Math.max(0.1, dz / d); v.runT = 2.6; v.jump = 0.45; v.mode = "run"; n++; const q = v; setTimeout(() => { if (here() && ctx.foot.say) ctx.foot.say(q.p.obj, MUD.scared[(M.si = (M.si || 0) + 1) % MUD.scared.length], 2.8); }, 260 * n); tone(700 + n * 150, 0.4, "square", 0.04, 1300); }
    M.still = 0; M.pose = (M.pose + 1) % POSES.length; S.statues = (S.statues | 0) + n; saveSoon(); emit("deadsea:mud", { ev: "boo", n }); emit("stat", { id: "dsStatues", n }); return true;
}

// ── off again ──
/** All of it off at once (the shower of the blind walk ends clean too). → was there any */
export function clean(why = "") {
    const had = muddy(); M.cov.fill(0); M.dry = 0; M.drying = false; M.still = 0; show(); const F = F_(); if (F && F.lulu) { F.lulu.obj.rotation.z = 0; F.lulu.over = null; }
    if (had && why === "shower") { if (S.glow !== today()) { S.glow = today(); saveSoon(); if (ctx.perks && ctx.perks.give) { try { ctx.perks.give("charm", { mins: 40, from: "Dead Sea mud" }); } catch (e) { /* */ } } } emit("deadsea:mud", { ev: "off" }); }
    return had;
}
export function rinse() {
    const F = F_(); if (!F || !ctx.foot.script) return false; let t = 0; const at = toWorld(SHOWER.x, SHOWER.z + 0.12), cov = M.cov.slice(), dirty = muddy(); FLOW.k = 1; tone(420, 0.1, "square", 0.05, 300);
    const stop = () => { FLOW.k = 0; };
    return ctx.foot.script({ noPickups: true, update(dt, P, FF) {
        t += dt; const o = FF.lulu.obj; o.position.x += (at.x - o.position.x) * Math.min(1, dt * 6); o.position.z += (at.z - o.position.z) * Math.min(1, dt * 6); o.position.y = 0.1; FF.pos.set(o.position.x, 0, o.position.z); o.rotation.set(0, Math.PI + Math.sin(t * 2.4) * 0.8, 0);
        for (let i = 0; i < 5; i++) M.cov[i] = cov[i] * Math.max(0, 1 - Math.max(0, t - [0.2, 0.7, 0.9, 1.0, 1.5][i]) / 0.9); M.dry = Math.max(0, M.dry - dt * 2.2); show();
        FF.lulu.update(dt, { walk: 0, idle: false, mood: "smile" }); limb(FF.lulu, "Arm_L", -2.3 + Math.sin(t * 8) * 0.4, -0.2); limb(FF.lulu, "Arm_R", -2.1 + Math.cos(t * 8) * 0.4, 0.2); if (Math.random() < 0.5) tone(900 + Math.random() * 1500, 0.04, "sine", 0.012, 500);
        if (t > 2.9) { stop(); if (dirty) { M.cov = cov; clean("shower"); say(pick(MUD.clean), 3); } return false; } return true;
    }, abort: stop });
}
function tick(dt, t, her) {
    const F = F_(); if (!F || !F.lulu) return;
    if (total() > 0.02) {
        const wet = her && her.z < -47.5 && ctx.deadsea.debug.FL.on; if (wet) { for (let i = 0; i < 5; i++) M.cov[i] = Math.max(0, M.cov[i] - dt * 0.05); M.dry = Math.max(0, M.dry - dt * 0.2); if (total() <= 0.02) { clean(); say(MUD.wash, 3); } }
        else if (M.drying && M.dry < 1) { M.dry = Math.min(1, M.dry + dt / K.dry); if (M.dry > 0.45 && M.said < 1) { M.said = 1; say(pick(MUD.drying), 2.6); } if (M.dry >= 1) { say(pick(MUD.dry), 2.8); tone(300, 0.18, "square", 0.05, 120); emit("deadsea:mud", { ev: "dry" }); } }
        show(); if (F.phase === "walk") statue(dt, F);
    } else if (M.over) overlay(false);
    visitors(dt, t, her);
}
export const slow = () => (here() && M.dry > 0.55 && total() > 2 ? 1 - (1 - K.slow) * Math.min(1, (M.dry - 0.55) / 0.45) : 1);
export function register() {
    addPiece("mud", () => {
        const LOOK = [["npcMan", { Top: "#FF7043", Bottom: "#EFEBE9", Hair: "#8D6E63" }, [-14, -13], 0.5], ["npcWoman", { Shirt: "#7E57C2", Skirt: "#37474F", Hair: "#5D4037" }, [-9, -12], 2.4], ["npcMan", { Top: "#26A69A", Bottom: "#5D4037", Hair: "#212121" }, [-24, -12], -1.6]];
        M.view = []; if (!shut()) for (const [key, colors, home, a] of LOOK) { let p = null; try { p = spawnPerson(key, { colors }); } catch (e) { continue; } if (!p) continue; p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; }); ctx.scene.add(p.obj); M.view.push({ p, x: home[0], z: home[1], home, a, mode: "home", cool: 0, runT: 0, jump: 0 }); }
        return { tick, dispose() { if (M.on) end(); M.cov.fill(0); M.dry = 0; M.drying = false; overlay(false); for (const m of Object.values(MATS)) m.dispose(); MATS = {}; for (const v of M.view) { v.p.obj.removeFromParent(); try { freeSkeleton(v.p.obj); } catch (e) { /* */ } } M.view = []; } };
    });
    const f = ctx.foot; if (!f || !f.addSpot) return;
    if (f.bounds && f.bounds.slow) f.bounds.slow.push(slow);
    const free = () => here() && ctx.state === "footRun" && F_() && F_().phase === "walk" && !shut();
    f.addSpot({ id: "deadseaMud", r: 2.4, short: "MUD", pos() { const p = free() && herLocal(); if (!p || M.dry > 0.3 || M.drying && total() > 4.5) return null; const dx = p.x - PIT.x, dz = p.z - PIT.z, d = Math.hypot(dx, dz) || 1; return d > PIT.r + 4 ? null : toWorld(PIT.x + dx / d * Math.min(d, PIT.r * 1.2), PIT.z + dz / d * Math.min(d, PIT.r * 1.2)); }, label: () => MUD.label, act() { if (!C.swim) swim(true); start(); } });
    f.addSpot({ id: "deadseaShower", r: 2.2, short: "RINSE", pos() { const p = free() && herLocal(); return p && Math.hypot(p.x - SHOWER.x, p.z - SHOWER.z) < 5 ? toWorld(SHOWER.x, SHOWER.z - 0.2) : null; }, label: () => (muddy() ? "🚿 WASH OFF THE MUD" : "🚿 RINSE OFF THE SALT"), act: rinse });
    f.addSpot({ id: "deadseaBoo", r: 60, first: true, short: "BOO", pos() { return free() && stiff() && M.n > 0 ? { x: ctx.foot.pos.x, z: ctx.foot.pos.z } : null; }, label: () => "👻 BOO", act: boo });
}
void on; void KIOSK;
