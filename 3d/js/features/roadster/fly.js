// features/roadster/fly.js — 🛸 up, over and down again, by her own hands. LIFT is the nitro control (an electric car has no nitro): the touch button, RB / R1, Shift.
// The height is play's jump (ctx.play.jump) with a PILOT in it: traffic passes under her, leapfrogs count, friends see it (the height is sent already).
// Solid at every height: houses, walls, tubes. Never higher than the place allows (topHere). Lands in water / behind the houses → Chaverim's rope.
import * as THREE from "three";
import { ctx, on, hook, emit, css, pick, MPH } from "../../core/ctx.js";
import { save3d, saveSoon } from "../../core/save.js";
import { damage } from "../../core/driving.js";
import { input, rumble, triggerRumble, glyph } from "../../input.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { keep } from "../../core/kept.js";
import { tone } from "../interiors/fx.js";
import { callout } from "../moves/common.js";
import { resetJump } from "../play/ramps.js";
import { PL, toLocal } from "../town/plan.js";
import { mouthAt } from "../manhattan/mouth.js";
import { GRID, MOUTH } from "../manhattan/data.js";
import { AIR, newTank, step, hop, fill, grade } from "./air.js";
import { ID, L, LAND, LOOSE, SELTZER } from "./data.js";
import { NOZZLES, wing } from "./model.js";
import { voice } from "./sound.js";

export const F = { T: newTank(), down: false, prev: false, tap: false, steer: 0, gas: 0, brake: 0, face: false, btn0: null, safe: null, wing: 0, kick: 0, over: 0, last: null, saidLow: false, force: { town: null }, boost0: 0, said: new Set(), topWhy: "", flights: 0 };
let S = null, jump = () => (ctx.play && ctx.play.jump) || null;
export function initFly(save) { S = save; }
/** She's at the wheel of it, on the road, nobody else's rules. */
export const hers = () => !!(ctx.car && ctx.car.skinKey === ID && ctx.car.stats && ctx.car.stats.luft && !(ctx.G && ctx.G.borrowed) && !(ctx.foot && ctx.foot.active));
export const ready = () => hers() && ctx.state === "playing" && !(ctx.G && ctx.G.mode === "dina");
const say = t => { try { if (ctx.banter && ctx.banter.say) ctx.banter.say(t); else H.toast(t, ""); } catch (e) { /* none */ } };
const once = (k, t) => { if (F.said.has(k)) return; F.said.add(k); say(t); };
const dry = () => !!(ctx.G && ctx.G.fuelDry);
const taped = () => { const a = ctx.party && ctx.party.active && ctx.party.activity, k = a && a.k; if (k === "race" || k === "dash" || k === "tag") return true; const g = ctx.openworld && ctx.openworld.debug && ctx.openworld.debug.getG ? ctx.openworld.debug.getG() : null; return !!(g && g.k === "race" && g.ph === "go" && Array.isArray(g.ps) && ctx.party && g.ps.includes(ctx.party.uid)); };

/** How high it may hang here, and why not higher. */
export function topHere() {
    const car = ctx.car, T = AIR.top; F.topWhy = "";
    if (ctx.town && ctx.town.active) {
        const p = toLocal(car.pos.x, car.pos.z), rail = PL.def && PL.def.rail;
        if (ctx.town.id === "manhattan") for (const k of Object.values(GRID.tunnels)) { const across = k.axis === "ns" ? p.x : p.z, along = k.axis === "ns" ? p.z : p.x; if (Math.abs(across - k.c) < 14 && along < k.portal + 9) { F.topWhy = "tube"; return T.low; } }
        if (rail && rail.level !== "street" && Math.abs(p.x - rail.x) < (rail.base || 20) / 2 + 7) { F.topWhy = "bridge"; return T.low; }
        return T.town;
    }
    if (ctx.airport && ctx.airport.inside) { F.topWhy = "jfk"; return T.low; }
    const m = mouthAt(car.s); if (m && m.u > MOUTH.tube.u0 - 16 && Math.abs(car.d - MOUTH.road.d) < 16) { F.topWhy = "tube"; return T.low; } if (m && m.u > MOUTH.plaza.u0 && m.u < MOUTH.tube.u0 && Math.abs(car.d - MOUTH.road.d) < 24) return 3;
    return T.road;
}
const TALL = new Set(["house", "wall", "pole", "tree", "sign"]), NOT = { car: 1.55, sherut: 2.2, truck: 3.4, prop: 1.4, rail: 1.2, bench: 1.1, table: 1.1, pool: 0.3 };
/** How high a solid thing is for somebody up there (m): what we don't know and is thick is a building. */
const topOf = c => (c.top != null ? c.top : NOT[c.kind] != null ? NOT[c.kind] : c.kind === "sign" ? 4.4 : TALL.has(c.kind) ? 99 : (c.r || 0) >= 1.2 ? 99 : 1.4);

// ── the pilot ──
const loose = () => { const n = (S && S.nuts) || null; let l = 0, w = 0; if (n) n.forEach((q, i) => { if (q === 1) l += NOZZLES[i][0] > 0 ? -1 : 1; if (q === 2) w++; }); return { pull: Math.max(-LOOSE.max, Math.min(LOOSE.max, l * LOOSE.pull)), weak: Math.min(0.3, w * LOOSE.weak) }; };
const PILOT = {
    pitch: 0, roll: 0, top: topOf, bounced: 0, quirk: { pull: 0, weak: 0 },
    controls(ctl) { F.steer = ctl.steer; F.gas = ctl.throttle; F.brake = ctl.brake; ctl.steer = 0; ctl.brake = 0; ctl.throttle = 0; ctl.handbrake = false; },
    step(dt, g, onn) {
        const J = jump(), car = ctx.car, top = topHere(), hold = onn && F.down && !dry(), was = F.T.air, blow = step(J, F.T, hold, dt, top * (1 - this.quirk.weak));
        const st = onn ? F.steer : 0, yaw = (st * AIR.turn + (blow ? this.quirk.pull : 0)) * dt; car.h -= yaw;
        const a = yaw * AIR.carry, c = Math.cos(a), s = Math.sin(a), vx = J.vx * c - J.vz * s, vz = J.vx * s + J.vz * c; J.vx = vx; J.vz = vz;      // (her way turns with the nose)
        const fx = Math.sin(car.h), fz = Math.cos(car.h), vf = J.vx * fx + J.vz * fz, sp = Math.hypot(J.vx, J.vz), max = 42 * car.stats.top;
        if (onn && F.gas > 0.05 && vf < max) { J.vx += fx * AIR.gas * F.gas * dt; J.vz += fz * AIR.gas * F.gas * dt; }
        if (onn && F.brake > 0.05 && sp > 0.2) { const k = Math.max(0, 1 - AIR.brake * F.brake * dt / sp); J.vx *= k; J.vz *= k; }
        const dr = Math.exp(-0.05 * dt); J.vx *= dr; J.vz *= dr; car.vx = J.vx; car.vz = J.vz; J.spin = 0; J.spinV = 0;
        this.pitch = Math.max(-0.3, Math.min(0.3, -J.vy * 0.022 + (F.gas - F.brake) * 0.07)); this.roll = Math.max(-0.32, Math.min(0.32, st * 0.24 * Math.min(1, 0.35 + sp / 25)));
        const lens = ctx.town && ctx.town.active ? 0.2 : 0.5; J.lens = J.lens == null ? lens : J.lens + (lens - J.lens) * Math.min(1, dt * 2);
        F.over = Math.max(F.over, J.y); if (blow) { rumble(0.12, 0.38, 90); triggerRumble(0, 0.35, 90); }
        if (F.topWhy && hold && J.y > top * 0.8) { if (F.topWhy === "jfk") once("jfk", pick(L.fly.jfk)); if (F.topWhy === "tube") once("tube", L.fly.tube); if (F.topWhy === "bridge") once("bridge", L.fly.clear); }
        if (was >= 0.24 && F.T.air < 0.24) beep(2); if (was > 0 && F.T.air <= 0) { beep(1); once("dry" + (J.id % 3), L.fly.dry); }
    },
    /** Down onto somebody's roof: up again, and an apology. → was it one? */
    roof(c, top, dx, dz) {
        const J = jump(); if (J.vy > 0.5 || J.y < top - 1.0) return false; const sp = c.spec || { len: 4.4, halfW: 0.9 }, fx = Math.sin(c.h), fz = Math.cos(c.h); if (Math.abs(dx * fx + dz * fz) > sp.len / 2 + 1.2 || Math.abs(dx * -fz + dz * fx) > sp.halfW + 0.8) return false;
        J.y = top + 0.05; J.vy = Math.max(4.4, -J.vy * 0.45); rumble(0.6, 0.7, 180, true); A.sfxBump(); ctx.G.shake = Math.max(ctx.G.shake || 0, 0.3); if (ctx.time - this.bounced > 1.2) { this.bounced = ctx.time; A.sfxHorn && tone(392, 0.25, "square", 0.05); say(pick(L.fly.roof)); emit("roadster:roof", { car: c }); } return true;
    },
    down({ v, airT }) {
        const J = jump(), car = ctx.car, G = ctx.G, g = grade(v), long = airT > 1.15 || F.over > 2.4; F.last = { g, v: +v.toFixed(1), t: +airT.toFixed(2), top: +F.over.toFixed(2) }; F.flights++; car.aloft = false; const over = F.over; F.over = 0;
        if (S) { S.flights++; S.best = Math.max(S.best || 0, +airT.toFixed(1)); if (long) S[g] = (S[g] || 0) + 1; saveSoon(); }
        if (lost()) { rope(); emit("roadster:land", { g: "lost", v, t: airT, top: over }); return; }
        const fx = Math.sin(car.h), fz = Math.cos(car.h);
        if (g === "soft") { if (long) { car.vx += fx * LAND.softPush; car.vz += fz * LAND.softPush; F.T.air = Math.min(1, F.T.air + LAND.softAir); G.score = (G.score || 0) + 150; callout(L.pill.soft, "", "gold", 1.2); [659, 880, 1319].forEach((f, i) => tone(f, 0.22, "sine", 0.07, 0, i * 0.07)); if (Math.random() < 0.35) say(pick(L.fly.soft)); } }
        else if (g === "hard") { car.vx *= LAND.hardKeep; car.vz *= LAND.hardKeep; G.shake = Math.max(G.shake || 0, 0.55); callout(L.pill.hard, "", "", 1); if (Math.random() < 0.5) say(pick(L.fly.hard)); }
        else if (g === "bad") { car.vx *= LAND.badKeep; car.vz *= LAND.badKeep; car.spin += (Math.random() < 0.5 ? -1 : 1) * 1.1; G.shake = Math.max(G.shake || 0, 0.9); callout(L.pill.bad, "", "red", 1.3); damage(0.7, pick(L.fly.bad), "roadster"); }
        emit("roadster:land", { g, v, t: airT, top: over });
    },
};
export { PILOT };
const beep = n => { for (let i = 0; i < n; i++) tone(1480, 0.07, "square", 0.045, 0, i * 0.13); rumble(0.25, 0.1, 110, true); };

/** The press. On its wheels: a hop. In the air off a ramp: the thrusters take over. */
function lift() {
    const J = jump(); if (!J || !ready()) return false; if (J.pilot) return true;
    if (dry() || taped()) { if (taped()) once("taped", L.fly.taped); return false; }
    const top = topHere(); PILOT.quirk = loose();
    if (J.air) { J.pilot = PILOT; J.slow = 0; F.over = J.y; ctx.car.aloft = true; emit("roadster:up", { ramp: true }); return true; }
    const s = { y: 0, vy: 0 }; if (!hop(s, F.T, top)) { beep(1); return false; }
    Object.assign(J, { air: true, airT: 0, apex: false, spin: 0, spinV: 0, leaps: 0, onRamp: false, vy: s.vy, vx: ctx.car.vx, vz: ctx.car.vz, airPred: 1.2, land: 0, bumped: false, pilot: PILOT }); J.y = Math.max(J.y, 0.02); J.id++;
    ctx.car.aloft = true; F.over = 0; F.steer = F.gas = F.brake = 0; whump(); puff(16); emit("roadster:up", {}); if (S && !S.flights) say(pick(L.fly.first)); return true;
}
function whump() { tone(70, 0.28, "sine", 0.2, 38); rumble(0.55, 0.6, 180, true); }

hook("controls", ctl => {
    if (!hers()) { F.prev = F.down = false; return; }
    const held = !!input.boost || F.tap || !!F.slide, press = held && !F.prev; F.prev = held; F.down = held; F.tap = false; if (press) lift();
}, 6);

// ── where it may come down ──
/** Water, behind the houses, inside something: no place for a car. */
function lost() {
    if (F.force.lost) { F.force.lost = false; return true; } const car = ctx.car; if (!(ctx.town && ctx.town.active)) return false; const p = toLocal(car.pos.x, car.pos.z);
    for (const w of (PL.def && PL.def.water) || []) if (p.x > w.x0 && p.x < w.x1 && p.z > w.z0 && p.z < w.z1) return true;
    if (ctx.town.id === "coney" && p.z > 148) return true;          // (the ocean: no road goes there, but if she ever finds one)
    try { for (const ch of ctx.world.activeChunks()) for (const c of ch.colliders) if (!c.off && c.r >= 1.2 && topOf(c) === 99 && Math.hypot(c.x - car.pos.x, c.z - car.pos.z) < c.r * 0.75) return true; } catch (e) { /* no colliders here */ }
    return Math.abs(ctx.world.road.nearest(car.pos.x, car.pos.z, car.s, {}).d) > 42;
}
/** Chaverim's rope: back on the last road she stood on. */
function rope() {
    const s = F.safe, car = ctx.car; if (!s) return; car.place(s.x, s.z, s.h); const n = ctx.world.road.nearest(s.x, s.z, s.s, {}); car.s = n.s; car.d = n.d; if (ctx.cam) { if (ctx.cam.snap) ctx.cam.snap(); }
    ctx.G.invT = Math.max(ctx.G.invT || 0, 2); ctx.G.invSoft = true; H.toast("🪢 Chaverim pulled it out with a rope. They have a rope for this now.", "", { key: "roadster" }); emit("roadster:rope", {});
}

// ── every frame she's in it ──
let jets = null; const _v = new THREE.Vector3(), _d = new THREE.Vector3();
const GAS = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: "attribute float a; varying float vA; void main(){ vA = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying float vA; uniform float k; uniform float t; void main(){ float r = 0.82 + 0.18 * sin(vA * 26.0 - t * 40.0); gl_FragColor = vec4(vec3(0.93, 0.97, 1.0), (1.0 - vA) * (1.0 - vA) * k * r * 0.75); }" });
/** Four cones under it, two behind: one draw each. */
function makeJets() {
    const cones = l => { const P = [], K = [], I = []; for (const [x, y, z, dx, dy, dz] of l) { const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(dx, dy, dz).normalize()), n = 9, b = P.length / 3; for (let r = 0; r < 4; r++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, h = r / 3, R = 0.05 + 0.2 * Math.sqrt(h), v = new THREE.Vector3(Math.cos(a) * R, -h * 1.25, Math.sin(a) * R).applyQuaternion(q); P.push(x + v.x, y + v.y, z + v.z); K.push(h); if (r < 3 && i < n) { const o = b + r * (n + 1) + i; I.push(o, o + 1, o + n + 1, o + 1, o + n + 2, o + n + 1); } } }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("a", new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeBoundingSphere(); return keep(g, "kits"); };
    const one = l => { const m = new THREE.Mesh(cones(l), keep(GAS(), "shared")); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; m.name = "Luft_jet"; return m; }; return { up: one(NOZZLES.slice(0, 4)), back: one(NOZZLES.slice(4, 6)) };
}
const ground = () => { const c = groundColor(), k = 1 - 0.6 * ((ctx.atmos && ctx.atmos.night) || 0); return [c[0] * k, c[1] * k, c[2] * k]; };
const groundColor = () => (ctx.atmos && ctx.atmos.snowCover > 0.3 ? [0.96, 0.97, 1] : ctx.atmos && ctx.atmos.wet > 0.4 ? [0.75, 0.83, 0.9] : [0.86, 0.83, 0.76]);
/** The air hits the road: a ring runs out from under the car. */
function puff(n, y = 0) { const c = ctx.car, col = ground(), k = Math.max(0.2, 1 - y / 5.5); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (5 + Math.random() * 4) * k; c.fx.emit(c.pos.x + Math.cos(a) * 1.3, 0.42, c.pos.z + Math.sin(a) * 1.6, Math.cos(a) * v + c.vx * 0.35, 0.7 * k, Math.sin(a) * v + c.vz * 0.35, 0.5 * k + 0.25, 0.6, col); } }
css("roadster", `body.luft-on #hud .boost, body.luft-on:not(.touch):not(.hud-clean) #hud .boost-label { display: block !important; } @media (min-aspect-ratio: 1/1) { body.touch.luft-on #tBoost { grid-column: 3; grid-row: 1; width: clamp(64px, 9.6vw, 92px); height: 62px; border-radius: 20px 20px 8px 8px; } body.touch.luft-on .tbtn.gas { grid-row: 2 / span 2; align-self: stretch; height: auto; min-height: 80px; border-radius: 8px 8px 20px 20px; } } @media (max-aspect-ratio: 1/1) { body.touch.luft-on #tBoost { position: static; grid-column: 2; grid-row: 3; width: 92px; height: 58px; border-radius: 20px 20px 8px 8px; } body.touch.luft-on .tbtn.gas { grid-row: 4; height: 84px; border-radius: 8px 8px 20px 20px; } body.touch.luft-on .tbtn.brake { grid-row: 3 / span 2; } } body.touch.luft-on #tBoost small { font-size: 11px; }
body.luft-on #tBoost { display: flex !important; background: linear-gradient(180deg, #FFFFFF, #DDEBF5); color: #1D3347; } body.luft-on.luft-low #tBoost { background: linear-gradient(180deg, #FFE9D6, #FFC08A); } body.luft-on #boostFill { background: linear-gradient(90deg, #8FD3FF, #FFFFFF) !important; } body.luft-on.luft-low #boostFill { background: #FF8A3D !important; }`);
const ICON = `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 9.6 8 6h6l6 3.2v2.6H3z" fill="#fff" stroke="#2b1b2e" stroke-width="1.7" stroke-linejoin="round"/><path d="M6.5 14.2v5M12 14.2v7M17.500 14.200v5" stroke="#4aa8ff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const showing = q => { const e = document.querySelector(q); if (!e || e.classList.contains("hidden")) return false; const s = getComputedStyle(e); return e.offsetWidth > 4 && s.visibility !== "hidden" && +s.opacity > 0.05; };
const middleFree = () => !showing("#banner") && !showing(".meta-streak") && !showing("#mvCall") && !document.querySelector("#toasts > *");
/** One thumb for both (a phone): LIFT is the top of the GAS pedal. Slide up from GAS: both. Slide back: only gas. */
function slide() {
    const g = document.getElementById("tGas"), l = document.getElementById("tBoost"); if (!g || !l) return; let id = null;
    const over = y => { const r = l.getBoundingClientRect(); return F.face && r.height > 4 && y < r.bottom + 4; }, set = v => { if (F.slide === v) return; F.slide = v; l.classList.toggle("down", v); if (v) F.tap = true; };
    g.addEventListener("pointerdown", e => { if (!F.face) return; id = e.pointerId; try { g.setPointerCapture(id); } catch (x) { /* a made-up finger */ } });
    g.addEventListener("pointermove", e => { if (e.pointerId === id) set(over(e.clientY)); }); for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) g.addEventListener(ev, e => { if (e.pointerId === id) { id = null; set(false); } });
}
function seat(onn) { const c = ctx.camera; if (!c || F.seat === onn) return; if (onn) { F.near = c.near; c.near = 0.43; } else if (F.near) c.near = F.near; F.seat = onn; c.updateProjectionMatrix(); }
// the big screen, live, while she looks at it: how high, how much air, and what it thinks of that
let scr = null;
function screen(onn, dt) {
    if (!onn) { if (scr) scr.m.visible = false; return; }
    if (!scr) { const c = document.createElement("canvas"); c.width = 256; c.height = 152; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.37, 0.22), "kits"), keep(new THREE.MeshBasicMaterial({ map: keep(t, "shared") }), "shared")); m.rotation.set(-0.28, Math.PI, 0, "YXZ"); m.rotation.x = 0.28; m.position.set(0, 0.8925, 0.3425); m.name = "Luft_screen"; scr = { c, t, m, at: 0, k: "" }; }
    if (scr.m.parent !== ctx.car.model) ctx.car.model.add(scr.m); scr.m.visible = true; if ((scr.at -= dt) > 0) return; scr.at = 0.12;
    const J = jump(), y = Math.max(0, J.y), a = F.T.air, up = !!J.pilot, w = up ? (a < 0.24 ? "DOWN. NOW." : J.vy < -5 ? "GROUND!" : "UP") : a > 0.97 ? "READY" : "BREATHING IN", k = y.toFixed(1) + "|" + Math.round(a * 40) + w; if (k === scr.k) return; scr.k = k;
    const g = scr.c.getContext("2d"); g.fillStyle = "#0B1B26"; g.fillRect(0, 0, 256, 152); g.fillStyle = a < 0.24 ? "#FF9A5C" : "#8FE3FF"; g.font = "700 66px Fredoka, Arial, sans-serif"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(y.toFixed(1), 46, 78); g.font = "700 26px Fredoka, Arial, sans-serif"; g.fillText("m", 152, 78); g.font = "700 22px Fredoka, Arial, sans-serif"; g.fillText(w, 46, 112, 196);
    g.fillStyle = "#1D3A4B"; g.fillRect(18, 124, 220, 14); g.fillStyle = a < 0.24 ? "#FF7A3D" : "#FFFFFF"; g.fillRect(18, 124, 220 * a, 14); g.strokeStyle = "#8FE3FF"; g.lineWidth = 5; const b = 66 - y * 6.5; g.beginPath(); g.moveTo(176, b); g.lineTo(196, b - 13); g.lineTo(218, b - 13); g.lineTo(236, b - 2); g.lineTo(236, b + 5); g.lineTo(176, b + 5); g.closePath(); g.stroke(); g.fillStyle = "#4E7E93"; g.fillRect(170, 82, 72, 3); scr.t.needsUpdate = true;
}
function face(onn) {
    if (F.face === onn) return; F.face = onn; const tb = document.getElementById("tBoost"), lab = document.querySelector("#hud .boost-label"); document.body.classList.toggle("luft-on", onn);
    if (tb) { if (onn) { F.btn0 = tb.innerHTML; F.aria0 = tb.getAttribute("aria-label"); tb.innerHTML = `${ICON}<small>${L.lift}</small>`; tb.setAttribute("aria-label", "Lift off"); } else if (F.btn0 != null) { tb.innerHTML = F.btn0; tb.setAttribute("aria-label", F.aria0 || "Nitro"); F.btn0 = null; } }
    if (lab && lab.firstChild && lab.firstChild.nodeType === 3) lab.firstChild.nodeValue = onn ? L.chip + " " : "NITRO "; if (ctx.G) { if (onn) F.boost0 = ctx.G.boost; else ctx.G.boost = F.boost0 || 0.35; } if (!onn) { seat(false); screen(false, 0); document.body.classList.remove("luft-low"); voice(null); if (ctx.car) ctx.car.aloft = false; }
}
on("boot", () => { slide(); const tb = document.getElementById("tBoost"); if (tb) for (const ev of ["touchstart", "pointerdown"]) tb.addEventListener(ev, () => { if (F.face) F.tap = true; }, { passive: true }); });
hook("update", (dt, P, onn) => {
    if (!hers()) return; const J = jump(), car = ctx.car; if (!J) return; car.aloft = !!J.pilot && J.y > 0.15;
    if (J.air) return; const T = F.T, sz = S && S.tank === "seltzer", kind = sz ? SELTZER : null; fill(T, dt, { speed: car.vF, brake: input.brake, k: dry() ? 0 : kind ? kind.fill : 1 }); if (kind) T.air = Math.min(kind.size, T.air);
    if (onn && ctx.state === "playing" && (F.safeT = (F.safeT || 0) - dt) < 0 && car.offroad < 0.2 && car.speed > 2) { F.safeT = 0.6; F.safe = { x: car.pos.x, z: car.pos.z, h: car.h, s: car.s }; }
}, -5);
hook("hud", dt => {
    const me = ready(), J = jump(), car = ctx.car; face(me); if (!me || !J) { if (jets) jets.up.visible = jets.back.visible = false; return; }
    const G = ctx.G, T = F.T, up = !!J.pilot, blow = up && T.burning, hard = !up && car.accelLong > 9 && input.throttle > 0.5; G.boost = T.air; document.body.classList.toggle("luft-low", T.air < 0.24);
    // (her one hint: when the middle of the screen has been empty for a second and a half: never on a town's WELCOME, the day's card, a move)
    if (S && !S.hint && ctx.roadster.mine && !S.flights && car.vF > 9 && !ctx.paused && (F.free = middleFree() ? (F.free || 0) + dt : 0) > 1.5) { S.hint = 1; saveSoon(); H.toast(input.device === "touch" ? L.hintTouch : L.hint(glyph("boost").replace(/<[^>]*>/g, "")), "gold", { key: "roadster", prio: 1 }); }
    if (ctx.paused) { voice({ hiss: 0, whine: 0, speed: 0 }); return; }
    // what it blows: under it, behind it
    if (!jets) jets = makeJets(); if (jets.up.parent !== car.model) { car.model.add(jets.up); car.model.add(jets.back); }
    const ease = (m, to) => { const u = m.material.uniforms; u.k.value += (to - u.k.value) * Math.min(1, dt * 14); u.t.value = ctx.time % 100; m.visible = u.k.value > 0.02; }; ease(jets.up, blow ? T.air > 0 ? 1 : 0.35 : 0); ease(jets.back, hard ? 0.8 : up && F.gas > 0.3 ? 0.7 : 0);
    if (blow && J.y < 5 && !save3d.settings.calm) puff(ctx.gfx && ctx.gfx.tier === "low" ? 1 : 2, J.y); if (S && S.tank === "seltzer" && blow) car.fx.emit(car.pos.x, J.y + 0.2, car.pos.z, (Math.random() - 0.5) * 3, -1, (Math.random() - 0.5) * 3, 0.4, 0.8, [1, 1, 1]);
    F.wing += ((up || car.vF > 34 || (input.brake > 0.5 && car.vF > 14) ? 1 : 0) - F.wing) * Math.min(1, dt * 5); wing(car.model, F.wing);
    voice({ hiss: blow ? 1 : hard ? 0.28 : 0, whine: Math.max(0, Math.min(1, car.accelLong / 22)), speed: Math.min(1, Math.abs(car.vF) / 70) });
    // from her own seat: the lens sits where her head is, so what's nearer than her nose isn't drawn (her own hands on the yoke are)
    { const eyes = !!(ctx.cam && ctx.cam.mode === 2); seat(eyes); screen(eyes, dt); }
    // the push in the back: the lens is left behind, then catches up
    const want = save3d.settings.calm || !(ctx.cam && ctx.cam.mode !== 2) ? 0 : Math.max(0, Math.min(1, (car.accelLong - 6) / 18)); F.kick += (want - F.kick) * Math.min(1, dt * (want > F.kick ? 7 : 2.2));
    if (F.kick > 0.01) { const c = ctx.camera; if (!(ctx.town && ctx.town.active)) { c.getWorldDirection(_d); c.position.addScaledVector(_d.setY(0).normalize(), -1.5 * F.kick); } if (F.fov == null || Math.abs(c.fov - F.fov) > 0.01) c.fov += 7 * F.kick * Math.min(1, dt * 6); F.fov = c.fov; c.updateProjectionMatrix(); }
}, -20);
const UP_OK = new Set(["playing", "wrecked", "playPhoto"]);       // (a picture of it in the air is allowed)
on("state", ({ to }) => { if (!UP_OK.has(to)) { const J = jump(); if (J && J.pilot) { resetJump(); F.over = 0; } face(false); } const d = ctx.states[to]; if (!d || !d.driving) { F.T.burning = false; F.down = false; if (ctx.car) ctx.car.aloft = false; } });
hook("runStart", () => { F.T = newTank(); F.over = 0; F.safe = null; if (ctx.car) ctx.car.aloft = false; });
/** Somebody else's: the four cones under her copy while it's up (one draw; the same cones as hers, a paint of its own). */
const THEIRS = new WeakMap();
export function friend(obj, y) {
    let m = THEIRS.get(obj); if (!m) { if (!(y > 0.25)) return; if (!jets) jets = makeJets(); m = new THREE.Mesh(jets.up.geometry, jets.up.material.clone()); m.renderOrder = 3; m.name = "Luft_jet"; THEIRS.set(obj, m); obj.add(m); }
    m.visible = y > 0.25; if (m.visible) { m.material.uniforms.k.value = 0.85; m.material.uniforms.t.value = (ctx.time || 0) % 100; }
}
export const flyDebug = { F, PILOT, lift, topHere, topOf, lost, rope, AIR };
