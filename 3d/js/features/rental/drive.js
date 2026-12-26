// features/rental/drive.js — 🚗 DRIVING THE ROAD SOUTH (roadmap 110 part 15): a state with a scene of its own, a second PlayerCar on the game's own handling, and
// Israel on the road: the honk before green, a man reversing down the shoulder, tailgaters, a tractor, camels who always win, a mattress, a lorry of melons, a
// camera. ✋ = one hand out of the window, a whole language: it means what the moment needs. Nothing of the highway or a town runs here.
//   start({ s, dir, onStop(where), … }) builds it, stop() disposes all of it. Her car's story lives in S.out (saved every few seconds).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, registerState, setState, emit, on, css, wrapAngle } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { PlayerCar } from "../../car.js";
import { saveSoon, save3d, wallet } from "../../core/save.js";
import { input, glyph, rumble } from "../../input.js";
import * as A from "../../audio.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { say as told } from "../../core/dialog.js";
import { Parts } from "../jerusalem/geo.js";
import { carGeo, PAINT, camel } from "../sherut/outside.js";
import { Road, at, nearest, LEN, LANE, SHOULDER, EDGE, AT } from "./road.js";
import { CAR, ROAD, HOW, MILKRUN } from "./data.js";
import { GAS, RENT, MILK, burstHit, burstJerk, calm } from "./rules.js";
import { paint, scratchMesh } from "./look.js";
import { S, X } from "./state.js";

const pick = a => a[Math.floor(Math.random() * a.length)], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rand = (a, b) => a + Math.random() * (b - a);
const OUT = () => S.out;

// ── her own little dash: the speed, the gas (the light is always on), the milk behind her, one line of talk ──
css("rental", `
#rdHud { position: fixed; inset: 0; z-index: 12; pointer-events: none; opacity: 0; transition: opacity .3s; font-family: var(--font, Fredoka, Arial, sans-serif); } #rdHud.on { opacity: 1; }
#rdHud .rd-dash { position: absolute; left: 50%; bottom: max(14px, env(safe-area-inset-bottom)); transform: translateX(-50%); display: flex; gap: 12px; align-items: center; background: rgba(29,21,48,.82); color: #fff; border-radius: 22px; padding: 7px 16px; box-shadow: 0 4px 0 rgba(43,27,46,.35); }
#rdHud .rd-v { font-weight: 800; font-size: 26px; min-width: 46px; text-align: right; } #rdHud .rd-v small { font-size: 12px; font-weight: 700; opacity: .7; display: block; margin-top: -6px; }
#rdHud svg { display: block; } #rdHud .rd-milk { font-weight: 800; font-size: 18px; display: none; align-items: center; gap: 5px; } #rdHud .rd-milk.on { display: flex; }
#rdHud .rd-say { position: absolute; left: 50%; top: 66px; transform: translate(-50%, -8px); max-width: min(560px, 74vw); opacity: 0; transition: opacity .22s, transform .22s; background: #FFF8EE; color: #2b1b2e; border-radius: 18px; padding: 8px 15px; font-weight: 700; font-size: 17px; text-align: center; box-shadow: 0 4px 0 rgba(43,27,46,.35); }
#rdHud .rd-say.on { opacity: 1; transform: translate(-50%, 0); } #rdHud .rd-say b { display: inline-block; color: #fff; border-radius: 9px; padding: 0 8px; margin-right: 7px; font-size: 13px; vertical-align: 1px; }
#rdHud .rd-hint { position: absolute; left: 50%; bottom: 74px; transform: translateX(-50%); color: #fff; font-weight: 700; font-size: 15px; background: rgba(29,21,48,.7); border-radius: 14px; padding: 5px 13px; opacity: 0; transition: opacity .3s; white-space: nowrap; } #rdHud .rd-hint.on { opacity: 1; }
#rdHand { position: fixed; right: max(18px, env(safe-area-inset-right)); bottom: calc(max(16px, env(safe-area-inset-bottom)) + 220px); z-index: 41; display: none; border: 0; border-radius: 50%; width: 66px; height: 66px; background: #FFF8EE; box-shadow: 0 4px 0 rgba(43,27,46,.35); } #rdHand.on { display: block; } #rdHand:active { transform: translateY(3px); } #rdHand svg { width: 40px; height: 40px; }
#rdHand.hot { background: #FFD54F; } #rdHud .rd-flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
@media (orientation: landscape) { body.rd-on .hud-slot.bottom { bottom: 112px !important; left: 50% !important; right: auto !important; transform: translateX(-50%) !important; } } /* (over the dash) */
@media (orientation: portrait) { #rdHud .rd-say { top: calc(max(14px, env(safe-area-inset-top)) + 70px); max-width: 88vw; } #rdHud .rd-dash { bottom: auto; top: max(14px, env(safe-area-inset-top)); padding: 4px 12px; } #rdHud .rd-hint { bottom: 400px; white-space: normal; width: 78vw; text-align: center; } #rdHand { bottom: calc(max(16px, env(safe-area-inset-bottom)) + 276px); } }
body.rd-on #tBoost, body.rd-on #hud .hud-tl, body.rd-on #hud .hud-top, body.rd-on #hud .hud-br, body.rd-on #objLine, body.rd-on #banner, body.rd-on #slot-left, body.rd-on #slot-right, body.rd-on #slot-center { display: none !important; } /* (of the game's own HUD: ❚❚, what a stop is for, coins paid. It was all hidden: no way to pause on a phone, "Kilometer 101" never said) */
body.tv #rdHud .rd-dash { transform: translateX(-50%) scale(1.5); transform-origin: bottom; } body.tv #rdHud .rd-say { font-size: 28px; }
`);
const HAND = `<svg viewBox="0 0 24 24"><path d="M7 21c-2-2-4-6-5-8 0-2 2-2 3-1l2 2V5c0-2 3-2 3 0v5-7c0-2 3-2 3 0v7-6c0-2 3-2 3 0v7-4c0-2 3-2 3 0v8c0 3-2 6-4 6z" fill="#F3C79C" stroke="#2b1b2e" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
const hud = document.createElement("div"); hud.id = "rdHud"; hud.innerHTML = `<div class="rd-flash"></div><div class="rd-say"></div><div class="rd-hint"></div><div class="rd-dash"><div class="rd-v">0<small>km/h</small></div><div class="rd-gas"></div><div class="rd-milk"></div></div>`; document.body.appendChild(hud);
const handBtn = document.createElement("button"); handBtn.id = "rdHand"; handBtn.setAttribute("aria-label", "The hand"); handBtn.innerHTML = HAND; document.body.appendChild(handBtn); handBtn.addEventListener("pointerdown", e => { e.preventDefault(); if (X.D) X.D.wantHand = true; });
const $ = q => hud.querySelector(q), WHO = { gps: ["GPS", "#4E8C96"], radio: ["RADIO", "#7A5A8A"], lulu: ["LULU", "#ff4f9a"], driver: ["A WINDOW", "#C9742A"] };
export function speak(l, secs) { const D = X.D; if (!D) return; const [who, text] = Array.isArray(l) ? l : ["lulu", l]; const w = WHO[who] || WHO.lulu; $(".rd-say").innerHTML = `<b style="background:${w[1]}">${w[0]}</b>${text}`; $(".rd-say").classList.add("on"); D.sayT = secs || Math.max(2.2, text.length / 14); D.said.push(text); if (D.said.length > 60) D.said.shift(); }
const chain = (l, gap = 0.3) => { const D = X.D; if (D) D.queue.push(...l.map(q => ({ l: q, gap }))); };

// ── start / stop ──
export function start({ s = 8, dir = 1, d = null, onStop }) {
    stop(); const low = !!(ctx.gfx && ctx.gfx.tier === "low"), set = makeSet({ light: "day", sky: "#BFE0F0", fog: [90, low ? 270 : 360], shadows: !low });
    const D = X.D = { set, onStop, t: 0, s, d: 0, dirNow: dir, gps: 9, radio: 22, queue: [], said: [], sayT: 0, camI: 0, hand: 0, honkT: 0, hot: "", still: 0, jerk: 0, saveT: 4, low, done: false, ev: {} };
    if (ctx.atmos && ctx.atmos.dress) ctx.atmos.dress(set); const n = D.night = (ctx.atmos && ctx.atmos.night) || 0, dusk = 1 - Math.min(1, Math.abs(n - 0.4) / 0.4); const tint = new THREE.Color("#fff").lerp(new THREE.Color("#FFC79A"), Math.max(0, dusk)).lerp(new THREE.Color("#E6EAFF"), clamp((n - 0.45) * 2, 0, 1));
    D.road = new Road(set, { low, tint, night: n });
    // the car: the game's own, in Shuki's paint, with forty-one scratches
    const car = D.car = new PlayerCar(set.scene, "pink"); car.stats = Object.assign({}, car.stats, CAR.stats); paint(car.model, CAR.paint, o => set.own(o)); D.scr = scratchMesh(set, car.model, 41 + Math.min(20, OUT().hits | 0)); car.tilt.add(D.scr); if (OUT().mirror) hideMirror(car);
    set.own(car.skids.geo, car.skids.mesh.material, car.fx.geo); const h = ctx.shared2d || {}; void h; { try { const h2 = JSON.parse(localStorage.luluSaveV2 || "{}"); car.setHair(h2.luluHair || null, h2.luluHairStyle || "default"); } catch (e) { /* her own */ } }
    const p = at(s, d != null ? d : dir * LANE); car.place(p.x, p.z, p.h + (dir > 0 ? 0 : Math.PI));
    // the crates she carries
    D.crates = new THREE.Group(); car.tilt.add(D.crates); showCrates(D);
    // everybody else
    traffic(D); happenings(D); D.road.update(s, p.x, p.z, 9); if (n > 0.45) { const l = new THREE.SpotLight("#FFF1C8", 260, 62, 0.62, 0.7, 1.15); l.position.set(0, 0.9, 2); l.target.position.set(0, 0, 18); car.tilt.add(l, l.target); }
    D.cam = set.camera; D.cam.far = 900; D.cam.updateProjectionMatrix(); camera(D, 0, true); set.show(); setState("rentalDrive"); set.show(); hud.classList.add("on");
    if (S.n <= 2 && s < 40) hint((HOW[input.device === "touch" ? "touch" : input.device === "keyboard" ? "keyboard" : "pad"] || HOW.pad).replace("{interact}", glyph("interact")).replace("{honk}", glyph("honk")), 9);
    if (dir > 0 && s < 60) chain(ROAD.start, 1.2); A.sfxEngineStart(); A.setEngineVoice({ pitch: 0.82, rasp: 1.5 }); emit("rental:drive", { phase: "start", s, dir }); return D;
}
export function stop() {
    const D = X.D; if (!D) return; X.D = null; hud.classList.remove("on"); handBtn.classList.remove("on"); $(".rd-say").classList.remove("on"); A.updateEngine(0, 0, 0, 0, false, false); A.setEngineVoice(); A.sfxHorn(false);
    if (D.car.shadow && D.car.shadow.dispose) D.car.shadow.dispose(); D.set.scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); D.set.dispose();
}
function hideMirror(car) { const m = car.anchors.mirrorR; if (m && m.parent) for (const o of m.parent.children) if (/mirror/i.test(o.name) && o !== m) o.visible = false; }
function showCrates(D) { const n = OUT().crates | 0; for (const o of [...D.crates.children]) { o.removeFromParent(); } if (!n) return; const P = new Parts(); for (let i = 0; i < n; i++) { const roof = i >= MILK.inside, x = i % 2 ? 0.36 : -0.36, y = roof ? 1.5 : 0.98, z = roof ? -0.9 : i < 2 ? -0.72 : -1.45; P.box(0.62, 0.34, 0.5, x, y, z, "#4E8C96"); for (let q = 0; q < 6; q++) P.sphere(0.1, x - 0.2 + (q % 3) * 0.2, y + 0.2, z - 0.1 + Math.floor(q / 3) * 0.2, "#7A4C30", { seg: 6 }); } for (const m of P.build(D.crates, { solid: D.road.mat })) { D.set.own(m.geometry); m.matrixAutoUpdate = true; } }
export const hint = (t, secs = 5) => { const D = X.D; if (!D) return; $(".rd-hint").innerHTML = t; $(".rd-hint").classList.add("on"); D.hintT = secs; };

// ── the others on the road ──
function traffic(D) {
    const n = D.low ? 7 : 11, m = D.tm = D.set.own(new THREE.InstancedMesh(D.set.own(carGeo()), D.road.mat, n + 3)); m.frustumCulled = false; m.name = "RoadCars"; D.set.add(m); D.cars = []; if (D.night > 0.45) { const P = new Parts(); for (const x of [-0.6, 0.6]) P.box(0.34, 0.2, 0.1, x, 0.75, 2.18, "#FFF4C4"); P.box(1.5, 0.12, 0.1, 0, 0.78, -2.18, "#FF4A38"); const L = Object.values(P.lists).flat(); D.lm = D.set.own(new THREE.InstancedMesh(D.set.own(mergeGeometries(L, false)), D.set.own(new THREE.MeshBasicMaterial({ vertexColors: true })), n + 3)); D.lm.instanceMatrix = m.instanceMatrix; D.lm.frustumCulled = false; D.set.add(D.lm); }
    for (let i = 0; i < n + 3; i++) { m.setColorAt(i, new THREE.Color(PAINT[(i * 5) % PAINT.length])); D.cars.push({ i, dir: i % 5 < 2 ? 1 : -1, s: clamp(D.s + rand(-150, 330), 10, LEN - 60), d: 0, v: 0, want: rand(15, 23), k: 1, honk: 0, on: i < n, side: 0 }); }
    for (const c of D.cars) { c.d = c.dir * LANE; if (Math.abs(c.s - D.s) < 30) c.s += 60; } D.rev = Object.assign(D.cars[n], { dir: 1, role: "reverse" }); D.lorry = Object.assign(D.cars[n + 1], { dir: 1, role: "lorry", k: 1.35 }); D.matt = Object.assign(D.cars[n + 2], { dir: 1, role: "mattress" });
}
function happenings(D) {
    const set = D.set, one = fn => { const P = new Parts(), g = new THREE.Group(); fn(P); for (const m of P.build(g, { solid: D.road.mat })) { set.own(m.geometry); m.matrixAutoUpdate = true; } g.visible = false; set.add(g); return g; };
    D.herd = [0, 1, 2, 3].slice(0, D.low ? 3 : 4).map(i => { const o = one(P => camel(P)); o.scale.setScalar(i === 1 ? 0.72 : 1); return { o, i, d: 14 + i * 4.2, sit: 0 }; }); D.herdS = AT.camels; D.herdOn = 0;
    D.tractor = one(P => { P.box(1.3, 0.8, 2.4, 0, 1.1, 0.4, "#B0352A"); P.box(1.4, 1.2, 1.2, 0, 1.9, -0.7, "#C9D6DA"); P.box(1.5, 0.12, 1.3, 0, 2.55, -0.7, "#B0352A"); for (const x of [-0.85, 0.85]) { P.cyl(0.85, 0.85, 0.4, x, 0.85, -0.8, "#1C1C1E", 12, { rz: Math.PI / 2 }); P.cyl(0.48, 0.48, 0.3, x * 0.85, 0.48, 1.2, "#1C1C1E", 10, { rz: Math.PI / 2 }); } P.box(2.1, 1.2, 3.2, 0, 1.5, -3.7, "#D9BC5C"); P.box(2.2, 0.2, 3.4, 0, 0.85, -3.7, "#8A5D38"); for (const x of [-0.9, 0.9]) P.cyl(0.42, 0.42, 0.25, x, 0.42, -4, "#1C1C1E", 9, { rz: Math.PI / 2 }); });
    D.tr = { s: AT.tractor + (D.dirNow > 0 ? 0 : -400), dir: D.dirNow, d: D.dirNow * LANE, v: 6 }; D.bed = one(P => { P.box(1.8, 0.32, 2.6, 0, 0.2, 0, "#F3E9F0"); P.box(1.82, 0.06, 2.62, 0, 0.2, 0, "#8FA8D8"); }); D.bedOn = false;
    D.load = one(P => { P.box(2.1, 0.9, 3.4, 0, 1.4, -0.9, "#8A5D38"); for (let i = 0; i < 14; i++) P.sphere(0.36, -0.7 + (i % 3) * 0.7, 1.95 + (i > 8 ? 0.3 : 0), -2.2 + Math.floor(i / 3) * 0.62, "#2F7D3B", { sy: 0.9, seg: 7 }); }); D.melons = [0, 1, 2, 3, 4].map(() => ({ o: one(P => P.sphere(0.36, 0, 0.36, 0, "#2F7D3B", { seg: 8 })), on: false }));
    for (const [c, s] of [[D.rev, AT.exit + 70], [D.lorry, AT.melons - 120], [D.matt, AT.mattress - 100]]) { c.home = s; c.s = s; c.on = false; }
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), _a = {}, _n = {};
/** 🐪 Everybody stops for the camels, like she does. Metres from this car to where it waits (null = nothing to wait for). */
const WAIT = 7.5, EDGE_D = 8;
function herdAhead(D, c) { if (!D.herdOn || !D.herd.some(h => h.d > -SHOULDER - 0.8)) return null; const g = (D.herdS + 0.8 - c.s) * c.dir - WAIT; return g > -1.5 && g < 90 ? g : null; }
/** …and the first one doesn't step out in front of a car that can't stop any more, or is just going by. */
const roadClear = D => !D.cars.some(c => { if (!c.on || c.role === "reverse") return false; const g = (D.herdS + 0.8 - c.s) * c.dir - WAIT; return g > -2 * WAIT && g < c.v * c.v / 13 && (c.v > 0.6 || g < -3); });
function moveCars(D, dt) {
    const me = D.car, ms = D.s, my = D.dirNow, mv = me.vF, L = D.road.lights;
    for (const c of D.cars) {
        let want = c.want, td = c.dir * LANE; if (c.role) role(D, c, dt); else {
            // too far to matter: it comes back from the other end of what she can see
            const rel = c.s - ms; if (rel * my < -170) { c.s = ms + my * rand(210, 340); c.dir = Math.random() < 0.4 ? my : -my; c.d = c.dir * LANE; c.want = rand(15, 24); c.honk = 0; } else if (rel * my > 380) { c.s = ms - my * rand(70, 150); c.dir = my; c.d = c.dir * LANE; c.want = rand(21, 28); } if (c.s < 5 || c.s > LEN - 30) { c.on = false; } else c.on = true;
            // what is ahead of it: a light, somebody, her
            let gap = 999, av = 0; const ahead = (s, d, v) => { const g = (s - c.s) * c.dir; if (g > 0 && g < gap && Math.abs(d - c.d) < 1.9) { gap = g; av = v; } };
            for (const o of D.cars) if (o !== c && o.on) ahead(o.s, o.d, o.dir === c.dir ? o.v : -o.v); ahead(ms, D.d, my === c.dir ? mv : -mv); if (D.tractor.visible) ahead(D.tr.s, D.tr.d, D.tr.v); if (D.bedOn && !D.bedHit) ahead(D.bedS, D.bedD, 0);
            for (const l of L) if (l.red) ahead(l.s - c.dir * 7, c.d, 0);
            const camels = herdAhead(D, c);
            const mine = my === c.dir && Math.abs(D.d - c.d) < 2.2 && (ms - c.s) * c.dir > 0 && (ms - c.s) * c.dir < 26;
            // behind her and in a hurry: closer, the lamps, the horn, then round her when the other lane is free
            if (mine && mv < c.want - 3 && !D.herdOn) { c.honk += dt; if (c.honk > 3 && !c.told && !L.some(l => Math.abs(l.s - ms) < 30)) { c.told = 1; if ((D.ev.tail | 0) < 3) { D.ev.tail = (D.ev.tail | 0) + 1; honk(); speak(["driver", pick(ROAD.tailgate)]); D.hot = "wait"; D.hotT = 5; D.tail = c; } } if (c.calm > 0) c.calm -= dt; else if (c.honk > 5.5 && !D.cars.some(o => o.on && o.dir !== c.dir && (o.s - c.s) * c.dir > -8 && (o.s - c.s) * c.dir < 90)) c.over = 5; } else c.honk = Math.max(0, c.honk - dt);
            if (c.over > 0) { c.over -= dt; td = -c.dir * LANE; want = c.want + 5; if ((c.s - ms) * c.dir > 11) { c.over = 0; c.told = 0; if ((D.ev.cut | 0) < 2) { D.ev.cut = (D.ev.cut | 0) + 1; speak(["lulu", ROAD.cut[0]]); chain([["driver", ROAD.cut[1]]]); } } }
            else if (gap < 9 + c.v * 0.9) want = Math.min(want, Math.max(0, av + (gap - 8.5) * 0.7));
            if (camels != null) want = Math.min(want, Math.sqrt(12 * Math.max(0, camels - 0.5)));
            c.v += clamp(want - c.v, -9 * dt, 3 * dt); c.s += c.dir * c.v * dt; c.d += clamp(td - c.d, -2.6 * dt, 2.6 * dt);
        }
        at(c.s, c.d, _a); Q.setFromAxisAngle(UP, _a.h + (c.dir > 0 ? 0 : Math.PI)); c.x = _a.x; c.z = _a.z; D.tm.setMatrixAt(c.i, M4.compose(V.set(_a.x, 0, _a.z), Q, SC.setScalar(c.on ? c.k : 0)));
        // (somebody who runs up behind her brakes: only what SHE drives into is a scratch)
        const behind = c.dir === my && (c.s - ms) * my < -1.2; if (c.on && behind && Math.hypot(_a.x - me.pos.x, _a.z - me.pos.z) < 6.2) { c.v = Math.min(c.v, Math.max(0, mv) * 0.7); c.s -= c.dir * dt * 2.5; }
        else if (c.on && Math.hypot(_a.x - me.pos.x, _a.z - me.pos.z) < 6) { const f = c.k * 1.25, hx = Math.sin(_a.h), hz = Math.cos(_a.h); let hit = 0; for (const q of [-f, 0, f]) hit = Math.max(hit, me.collideStatic(_a.x + hx * q, _a.z + hz * q, 0.95 * c.k)); if (hit > 0.8) { if (mv > 2.5) knock(D, hit); c.v *= 0.4; } }
    }
    D.tm.instanceMatrix.needsUpdate = true;
}
function role(D, c, dt) {
    const ds = c.home - D.s, near = Math.abs(ds) < 190;
    if (c.role === "reverse") { if (!c.on && near && !D.ev.rev) { c.on = true; c.s = c.home; } if (!c.on) return; c.d = SHOULDER - 1.15; c.v = 4.5; c.s -= c.v * dt; if (!D.ev.rev && Math.abs(c.s - D.s) < 34) { D.ev.rev = 1; chain(ROAD.reverse); D.hot = "hi"; D.hotT = 8; } if (c.s < AT.exit - 60) c.on = false; return; }
    if (c.role === "lorry") { if (!c.on && near && !D.ev.lorry && D.dirNow > 0) { c.on = true; c.s = D.s + 95; D.ev.lorry = 1; } D.load.visible = c.on; if (!c.on) return; c.v += clamp(13 - c.v, -4 * dt, 4 * dt); c.s += c.v * dt; c.d = LANE; at(c.s, c.d, _a); D.load.position.set(_a.x, 0, _a.z); D.load.rotation.y = _a.h; if (!D.ev.melons && c.s > AT.melons && Math.abs(c.s - D.s) < 70) { D.ev.melons = 1; speak(ROAD.melons); D.melons.forEach((m, i) => { m.on = true; m.s = c.s - 4 - i * 2; m.d = LANE + rand(-1, 1); m.v = 7 + i; m.vd = rand(-1.6, 0.6); m.o.visible = true; }); } if (Math.abs(c.s - D.s) > 300 || c.s > AT.end - 80) { c.on = false; D.load.visible = false; } return; }
    if (c.role === "mattress") { if (!c.on && near && !D.ev.bed && D.dirNow > 0) { c.on = true; c.s = D.s + 70; } if (!c.on) return; c.v += clamp(19 - c.v, -4 * dt, 6 * dt); c.s += c.v * dt; c.d = LANE; if (!D.ev.bed) { at(c.s, c.d, _a); D.bed.visible = true; D.bed.position.set(_a.x, 1.35, _a.z); D.bed.rotation.y = _a.h; if (c.s > AT.mattress) { D.ev.bed = 1; D.bedOn = true; D.bedS = c.s; D.bedD = LANE - 0.4; D.bedY = 1.35; speak(ROAD.mattress); } } if (Math.abs(c.s - D.s) > 330) c.on = false; }
}
function honk(n = 2) { for (let i = 0; i < n; i++) setTimeout(() => tone(i % 2 ? 392 : 370, 0.16, "square", 0.05), i * 210); }

// ── a knock: a scratch, some milk ──
function knock(D, v) {
    const O = OUT(); if (D.t < (D.knockT || 0)) return; D.knockT = D.t + 1.1; O.hits++; D.hitsNow = (D.hitsNow | 0) + 1; A.sfxCrash(clamp(v / 14, 0.15, 0.8)); rumble(0.6, 0.6, 200); D.car.tilt.remove(D.scr); D.scr = scratchMesh(D.set, D.car.model, 41 + Math.min(20, O.hits)); D.car.tilt.add(D.scr); speak(["lulu", ROAD.hit[Math.min(ROAD.hit.length - 1, O.hits - 1)]]); if (O.crates) burst(D, burstHit(v, O.crates)); emit("rental:hit", { v, hits: O.hits });
}
function burst(D, n) { const O = OUT(); if (n < 1 || !O.bags) return; const k = Math.min(O.bags, Math.round(n)); O.bags -= k; tone(620, 0.18, "sawtooth", 0.05); if (D.t > (D.burstT || 0)) { D.burstT = D.t + 5; chain([["lulu", pick(MILKRUN.burst)]]); } }

// ── ✋ the hand ──
function hand(D) {
    D.hand = 1.1; const h = D.hot || "hi"; tone(740, 0.05, "triangle", 0.05); D.hands = (D.hands | 0) + 1; hint(ROAD.hand[h] || ROAD.hand.hi, 1.4);
    if (D.hot === "wait" && D.tail) { D.tail.calm = 14; D.tail.honk = 0; chain([["driver", pick(ROAD.tailgateHand)]]); } else if (D.hot === "hi" && D.rev.on) chain([ROAD.reverseHand]); else if (D.hot === "camel") { D.herdPush = 1; chain([["lulu", ROAD.camelHand]]); } else if (D.hot === "help") tractorMan(D);
    D.hot = ""; emit("rental:hand", { h });
}
function tractorMan(D) { if (D.fix) return; D.fix = 1; chain([ROAD.tractorMan]); D.fixT = 4.5; }

export const PARK = { k101: { s: AT.k101, r: 40, d0: 5.4, d1: 26 }, lot: { s: 4, r: 26, d0: -8, d1: 24 }, end: { s: AT.end, r: 40, d0: -13, d1: 9 } };
/** Where she may stop for something: "k101" | "lot" | "end" | "" */
function parkAt(D) { for (const [id, q] of Object.entries(PARK)) if (Math.abs(D.s - q.s) < q.r && D.d > q.d0 && D.d < q.d1) return id; return ""; }

function update(dt, P) {
    const D = X.D, O = OUT(); if (!D || !O) return; if (!D.done && !D.bench && ctx.sherut && ctx.sherut.rest && ctx.sherut.rest()) { D.done = true; H.prompt(""); ctx.rental.quiet(); return; } if (D.bench) { D.bench.me.update(dt, { sit: true }); D.benchCam && D.benchCam(); A.updateEngine(0, 0, 0, 0, false, false); if (D.sitT > 0 && (D.sitT -= dt) <= 0) { const r = D.sitR; D.sitR = null; r && r(); } return; } const car = D.car; D.t += dt; if (D.done) { P = {}; }
    // the controls, on the game's own handling
    const dry = O.gas <= -GAS.reserve / GAS.tank, ctl = { steer: clamp(input.steer * (save3d.settings.steerSens || 1), -1, 1), throttle: D.done || dry ? 0 : input.throttle, brake: D.done ? 1 : input.brake, hold: D.done || D.hold > 0, handbrake: input.handbrake && !D.done, analog: input.device !== "keyboard", fine: true, pull: CAR.pull };
    if (ctl.brake > 0.1 && car.vF < 0.6 && !D.rev0) { D.stopT = (D.stopT || 0) + dt; if (D.stopT < 0.5) ctl.hold = true; } else D.stopT = ctl.brake > 0.1 ? D.stopT : 0;
    const off = Math.abs(D.d) > SHOULDER && !parkAt(D) ? Math.min(1, (Math.abs(D.d) - SHOULDER) / 1.2) : 0; const v0 = car.vF; car.boosting = false; const n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) car.step(dt / n, ctl, { offroad: off, wet: (ctx.atmos && ctx.atmos.wet) || 0 });
    nearest(car.pos.x, car.pos.z, D.s, _n); const ds = _n.s - D.s; D.s = _n.s; D.d = _n.d; O.gas -= Math.abs(ds) / GAS.tank;
    const face = Math.cos(wrapAngle(car.h - _n.h)); if (Math.abs(face) > 0.5 && Math.sign(face) !== D.dirNow) { D.turnT = (D.turnT || 0) + dt; if (D.turnT > 0.8 && car.speed > 1.5) { D.dirNow = Math.sign(face); D.turnT = 0; if (D.dirNow < 0 && !D.ev.turn) { D.ev.turn = 1; chain([ROAD.turn, ROAD.gpsTurn]); } } } else D.turnT = 0;
    // a soft fence far out; the ends of the road; what stands by it
    const lim = parkAt(D) ? 40 : EDGE; if (Math.abs(D.d) > lim) { const push = (Math.abs(D.d) - lim) * Math.sign(D.d); car.pos.x += Math.cos(_n.h) * push; car.pos.z -= Math.sin(_n.h) * push; car.vx *= 0.9; car.vz *= 0.9; } if (D.s < -26) { const p = at(-26, D.d, _a); car.pos.x = p.x; car.pos.z = p.z; car.vx = car.vz = 0; }
    for (const c of D.road.cols) { const dx = c[0] - car.pos.x, dz = c[1] - car.pos.z; if (dx * dx + dz * dz < (c[2] + 4) ** 2) { const hit = car.collideStatic(c[0], c[1], c[2]); if (hit > 0.9) knock(D, hit); } }
    moveCars(D, dt); lights(D, dt); others(D, dt, v0);
    // the milk: what the bends and the brakes do to it, how warm it is
    if (O.crates) { O.cold = (O.cold || 0) + dt; const g = Math.hypot(car.accelLong * 0.8, car.latAcc), over = (g - calm(O.crates)) / 4; D.jerk += burstJerk(over, O.crates, dt); if (D.jerk > 1) { burst(D, Math.floor(D.jerk)); D.jerk %= 1; } if (O.cold > MILK.cold && !D.ev.warm) { D.ev.warm = 1; speak(["lulu", MILKRUN.warm]); } }
    if (P.honk) { goat(); D.honkT = 1; if (D.herdOn && D.herd.some(h => Math.abs(h.d) < 7) && !D.ev.sat) { D.ev.sat = 1; D.herd[0].sit = 5; chain([["lulu", ROAD.camelHonk]]); } }
    if (P.camera) { D.camI = (D.camI + 1) % 3; H.toast && 0; } if (D.hand > 0) D.hand -= dt; if (D.hotT > 0 && (D.hotT -= dt) <= 0) D.hot = "";
    // stopped at a place: ✋ says what for
    const where = car.speed < 1.2 && !D.done ? parkAt(D) : "", ask = where === "k101" ? ROAD.k101 : where === "lot" && D.t > 6 ? ROAD.lot : where === "end" ? ROAD.end : D.hot === "help" ? ROAD.dryStop : ""; H.prompt(ask ? `${glyph("interact")} ${ask.replace("✋ ", "")}` : ""); D.where = ask && D.hot !== "help" ? where : "";
    if (P.interact || P.confirm || D.wantHand) { D.wantHand = false; if (D.where) return leave(D, D.where); hand(D); }
    if (D.fixT > 0 && (D.fixT -= dt) <= 0) { const pay = Math.min(GAS.can, wallet.coins | 0); if (pay) wallet.spend(pay); O.gas = 0.22; D.fix = 0; D.ev.dry = 0; D.hot = ""; chain([ROAD.fixed]); A.sfxEngineStart(); emit("rental:can", { pay }); }
    if (dry && !D.ev.dry) { D.ev.dry = 1; chain([ROAD.dry]); } if (dry && car.speed < 1 && !D.fix && D.hot !== "help") { D.hot = "help"; D.hotT = 0; }
    talk(D, dt); A.updateEngine(car.speed, ctl.throttle, car.slip, off, false, !dry); car.updateVisual(dt, ctx.time, ctl, false); waveArm(D); D.road.update(D.s, car.pos.x, car.pos.z, dt); camera(D, dt); dash(D, O);
    { const s = D.set.sun, k = D.set.scene; s.position.set(car.pos.x - 30, 60, car.pos.z + 26); s.target.position.copy(car.pos); s.target.updateMatrixWorld(); void k; }
    O.s = D.s; O.dir = D.dirNow; O.at = "road"; if ((D.saveT -= dt) < 0) { D.saveT = 5; saveSoon(); }
}
function goat() { const f = [330, 300, 345, 290, 320]; f.forEach((q, i) => setTimeout(() => tone(q, 0.11, "sawtooth", 0.07), i * 70)); }
/** The lights: red for a while, green for a while; somebody behind her honks before it turns. */
function lights(D, dt) {
    for (const l of D.road.lights) {
        if (Math.abs(l.s - D.s) > 200) continue; const cyc = 13; l.t = (l.t + dt) % cyc; const red = l.t < 7, soon = l.t > 6; if (red !== l.red || soon !== l.soon) { l.red = red; l.soon = soon; l.set(red, soon); }
        const g = (l.s - D.s) * D.dirNow, wait = g > 0 && g < 26 && D.car.speed < 2; if (wait && red) l.waited = 1; if (l.waited && soon && red && !l.honked) { l.honked = 1; honk(3); if (!D.ev.red) { D.ev.red = 1; chain(ROAD.red, 0.1); } else speak(["driver", "NU?!"]); D.hot = "wait"; D.hotT = 4; D.tail = null; } if (!red && l.honked) { l.honked = l.waited = 0; if (D.ev.red === 1) { D.ev.red = 2; chain([["lulu", ROAD.green[0]]]); } }
        if (red && !soon && l.was != null && l.was > 0 && g <= 0 && l.was < 12 && D.car.speed > 4 && !D.ev.ran) { D.ev.ran = 1; honk(3); speak(ROAD.ran); } l.was = g;
    }
    // the camera on its pole, for whoever drives south
    if (D.dirNow > 0 && D.s > AT.camera - 6 && D.s < AT.camera + 6 && D.car.speed > 25 && !D.ev.cam) { D.ev.cam = 1; OUT().cam = (OUT().cam | 0) + 1; const f = $(".rd-flash"); f.style.transition = "none"; f.style.opacity = 0.9; void f.offsetWidth; f.style.transition = "opacity .6s"; f.style.opacity = 0; tone(1900, 0.05, "square", 0.04); speak(ROAD.camera); }
}
function others(D, dt) {
    const car = D.car, T = D.tr, tn = Math.abs(T.s - D.s) < 260 && !D.ev.trGone; D.tractor.visible = tn; if (tn) { T.s += T.dir * T.v * dt; at(T.s, T.d, _a); D.tractor.position.set(_a.x, 0, _a.z); D.tractor.rotation.y = _a.h + (T.dir > 0 ? 0 : Math.PI); if (!D.ev.tr && Math.abs(T.s - D.s) < 30) { D.ev.tr = 1; chain([ROAD.tractor]); } const f = T.dir; for (const q of [0.4, -1.4, -3.6, -5]) { const x = _a.x + Math.sin(_a.h) * q * f, z = _a.z + Math.cos(_a.h) * q * f, hit = car.collideStatic(x, z, 1.05); if (hit > 0.8) knock(D, hit); } if (T.s > AT.camels - 90 || T.s < 700) D.ev.trGone = 1; }
    // the camels cross in front of her; whatever she does, nobody is ever touched: the car stops by itself
    const g = (D.herdS - D.s) * D.dirNow; if (!D.herdOn && !D.ev.herd && g > 20 && g < 125) { D.herdOn = 1; D.herdGo = D.herdWait = 0; D.ev.herd = 1; for (const h of D.herd) { h.d = 11 + h.i * 4; h.o.visible = true; } }
    if (D.herdOn) {
        const inRoad = D.herd.some(h => h.d < 7.5 && h.d > -7.5); const hold = !D.herdGo && (D.herdWait += dt) < 9 && !roadClear(D); if (!hold && D.herd[0].d < EDGE_D + 0.1) D.herdGo = 1; for (const h of D.herd) { if (h.sit > 0) h.sit -= dt; const v = h.sit > 0 || (hold && h.d < EDGE_D + h.i * 3.6) ? 0 : D.herdPush ? 2.6 : D.herd[0].sit > 0 && h.d > 0 ? 0.3 : 1.35; if (v < 1 && h.i && h.d - D.herd[h.i - 1].d < 3.4) { /* waits behind the one that sat */ } else h.d -= v * dt; at(D.herdS + (h.i % 2) * 1.6, h.d, _a); h.o.position.set(_a.x, h.sit > 0 ? -0.55 : Math.abs(Math.sin(D.t * 3 + h.i)) * 0.05, _a.z); h.o.rotation.y = _a.h + Math.PI / 2 * -1 + Math.PI; h.o.rotation.z = Math.sin(D.t * 3 + h.i) * 0.02; }
        if (inRoad && !D.ev.herdSaid && g < 60) { D.ev.herdSaid = 1; chain(ROAD.camels); } if (inRoad && g > 0 && g < 40 && D.hot !== "camel" && !D.herdPush) { D.hot = "camel"; D.hotT = 0; }
        if (inRoad && g > 0 && g < 26) { const most = Math.max(0, (g - 7.5) * 1.15); if (car.vF > most) { if (car.vF > 6 && !D.ev.self) { D.ev.self = 1; chain([["lulu", ROAD.camelStop]]); } car.speed = Math.max(0, Math.min(car.speed, most)); } if (g < 7.6 && car.vF > 0) car.vx = car.vz = 0; }
        if (inRoad && g > 0 && g < 10 && car.speed < 0.5) { D.rubT = (D.rubT || 0) + dt; if (D.rubT > 2.2 && !D.ev.rub) { D.ev.rub = 1; if (Math.random() < 0.45) { const O = OUT(); O.hits++; O.camel = (O.camel | 0) + 1; car.springs.vr += 0.7; tone(140, 0.3, "sawtooth", 0.04); chain([["lulu", ROAD.camelRub]]); } } }
        if (D.herd.every(h => h.d < -13)) { D.herdOn = 0; if (D.hot === "camel") D.hot = ""; for (const h of D.herd) h.o.visible = false; }
    }
    if (D.bedOn) { D.bedY = Math.max(0, D.bedY - dt * 4); D.bed.visible = true; at(D.bedS, D.bedD, _a); D.bed.position.set(_a.x, D.bedY, _a.z); D.bed.rotation.set(0, _a.h + 0.35, 0); if (!D.bedHit && Math.hypot(_a.x - car.pos.x, _a.z - car.pos.z) < 2.4) { D.bedHit = 1; car.speed = car.speed * 0.35; car.springs.vy += 0.9; tone(110, 0.3, "sine", 0.09); speak(["lulu", ROAD.mattressHit]); } if (Math.abs(D.bedS - D.s) > 260) { D.bedOn = false; D.bed.visible = false; } }
    for (const m of D.melons) if (m.on) { m.s += m.v * dt; m.d += m.vd * dt; m.v *= Math.exp(-dt * 0.45); m.vd *= Math.exp(-dt * 0.5); at(m.s, m.d, _a); m.o.position.set(_a.x, 0, _a.z); m.o.children[0].position.set(0, 0, 0); m.o.rotation.y = _a.h; if (Math.hypot(_a.x - car.pos.x, _a.z - car.pos.z) < 1.9) { m.on = false; m.o.visible = false; car.fx.burst(_a.x, 0.8, _a.z, 16, 5, [0.9, 0.25, 0.25], 0.8, 0.9); tone(150, 0.12, "sine", 0.09); if (!D.ev.melonHit) { D.ev.melonHit = 1; chain([["lulu", ROAD.melonHit]]); } } else if (Math.abs(m.s - D.s) > 200) { m.on = false; m.o.visible = false; } }
    if (!OUT().mirror && car.speed > 22 && D.s > 1700) { OUT().mirror = 1; hideMirror(car); chain([ROAD.mirror]); tone(520, 0.08, "square", 0.04); }
}
function talk(D, dt) {
    if (D.sayT > 0) { D.sayT -= dt; if (D.sayT <= 0) $(".rd-say").classList.remove("on"); } else if (D.queue.length) { const q = D.queue[0]; q.gap -= dt; if (q.gap <= 0) { D.queue.shift(); speak(q.l); } } else { D.gps -= dt; D.radio -= dt; if (D.gps <= 0) { D.gps = rand(38, 62); speak(["gps", pick(ROAD.gps)]); } else if (D.radio <= 0) { D.radio = rand(46, 80); speak(["radio", pick(ROAD.radio)]); } }
    if (D.hintT > 0 && (D.hintT -= dt) <= 0) $(".rd-hint").classList.remove("on");
}
/** Her left arm out of the window: a forearm and an open hand, up and turning while she says something with it. */
function waveArm(D) {
    if (!D.arm) { const P = new Parts(); P.cyl(0.055, 0.065, 0.42, 0, 0.21, 0, "#4FC3E8", 8); P.box(0.13, 0.15, 0.05, 0, 0.5, 0, "#F0C39A"); for (let i = 0; i < 4; i++) P.box(0.026, 0.12, 0.035, -0.048 + i * 0.032, 0.62, 0, "#F0C39A"); P.box(0.03, 0.1, 0.035, 0.085, 0.51, 0, "#F0C39A", { rz: -0.7 }); D.arm = new THREE.Group(); for (const m of P.build(D.arm, { solid: D.road.mat })) { D.set.own(m.geometry); m.matrixAutoUpdate = true; } D.arm.position.set(0.86, 0.86, 0.12); D.car.tilt.add(D.arm); }
    const k = D.hand > 0 ? Math.min(1, (1.1 - D.hand) * 6, D.hand * 5) : 0; D.arm.visible = k > 0.02; D.arm.rotation.set(0, Math.sin(D.t * 11) * 0.5 * k, -1.45 + k * 0.85 + Math.sin(D.t * 13) * 0.1 * k); D.arm.scale.setScalar(0.6 + 0.9 * k);
}
const E = new THREE.Vector3(), L0 = new THREE.Vector3(), LA = new THREE.Vector3();
function camera(D, dt, snap = false) {
    const c = D.cam, car = D.car, tall = c.aspect < 1, v = car.speed, I = D.camI; D.yaw = snap ? car.h : D.yaw + wrapAngle(car.h - D.yaw) * Math.min(1, dt * (car.vF < -0.5 ? 0.8 : 4.6)); D.look = (D.look || 0) + (clamp(-(input.lookX || 0) * 1.9, -2.2, 2.2) - (D.look || 0)) * Math.min(1, dt * 6);
    const back = I === 2 ? -0.2 : (tall ? 8.2 : 6.6) + v * 0.035 + (I === 1 ? 4 : 0), up = I === 2 ? 1.75 : (tall ? 3.7 : 2.75) + (I === 1 ? 1.9 : 0), y = D.yaw + D.look + (input.lookBack ? Math.PI : 0);
    E.set(car.pos.x - Math.sin(y) * back, up, car.pos.z - Math.cos(y) * back); L0.set(car.pos.x + Math.sin(y) * (I === 2 ? 12 : 6.5), I === 2 ? 1.3 : tall ? 0.6 : 1.05, car.pos.z + Math.cos(y) * (I === 2 ? 12 : 6.5)); const k = snap ? 1 : Math.min(1, dt * 12); c.position.lerp(E, k); if (snap) LA.copy(L0); else LA.lerp(L0, k); c.lookAt(LA); const f = (tall ? 70 : 58) + Math.min(8, v * 0.24); if (Math.abs(c.fov - f) > 0.1) { c.fov = f; c.updateProjectionMatrix(); }
}
let dashKey = "";
function dash(D, O) {
    const kmh = Math.round(D.car.speed * 3.6), g = clamp(O.gas, 0, 1), key = [kmh, Math.round(g * 40), O.bags | 0, O.crates | 0, Math.floor(D.t * 1.5) % 2, D.hot, input.device].join(); if (key === dashKey) return; dashKey = key;
    $(".rd-v").firstChild.nodeValue = kmh; const a = -1.25 + g * 2.5; $(".rd-gas").innerHTML = `<svg width="54" height="34" viewBox="0 0 54 34"><path d="M6 29a21 21 0 0 1 42 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/><path d="M6 29a21 21 0 0 1 5-13" fill="none" stroke="#ff4b4b" stroke-width="5" stroke-linecap="round"/><path d="M27 29L${27 + Math.sin(a) * 17} ${29 - Math.cos(a) * 17}" stroke="#FFD54F" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="29" r="3.4" fill="#FFD54F"/><circle cx="49" cy="7" r="4" fill="${g < 0.15 && Math.floor(D.t * 1.5) % 2 ? "#7a2a1a" : "#FF8A3A"}"/></svg>`;
    const m = $(".rd-milk"); m.classList.toggle("on", !!O.crates); if (O.crates) m.innerHTML = `<svg width="20" height="24" viewBox="0 0 20 24"><path d="M4 7c0-3 3-2 6-5 3 3 6 2 6 5 3 6 3 15-6 15S1 13 4 7z" fill="#7A4C30" stroke="#fff" stroke-width="1.7"/></svg>${O.bags}`;
    handBtn.classList.toggle("on", input.device === "touch"); handBtn.classList.toggle("hot", !!D.hot || !!D.where);
}
function leave(D, where) { D.done = true; H.prompt(""); const O = OUT(); O.at = where; O.s = PARK[where].s; O.dir = where === "lot" ? 1 : D.dirNow; saveSoon(); emit("rental:drive", { phase: "stop", where }); const f = D.onStop; if (f) f(where); }
/** ○ / Backspace: what the car can do for her that isn't driving (turning round is a wheel's business). */
async function back(D) { if (D.asking) return; D.asking = true; try { await told("GPS", "You want OUT? Here? At the next opportunity, turn around.", { emoji: "🧭" }); } finally { D.asking = false; } }

registerState("rentalDrive", { hud: true, touch: true, pausable: true, driving: true, camera() { }, world: false, enter() { ctx.G.noBoost = true; document.body.classList.add("rd-on"); H.prompt(""); }, exit() { ctx.G.noBoost = false; document.body.classList.remove("rd-on"); H.prompt(""); }, update(dt, P) { if (P.back && X.D) back(X.D); update(dt, P); } });
// (taken off the road some other way, the sherut from her phone, the police, a friend: the dash and the big hand stayed on the glass wherever she went)
on("state", e => { if (e && e.to !== "rentalDrive") stop(); });
on("boot", () => { if (ctx.town && ctx.town.allowState) ctx.town.allowState("rentalDrive"); });
export const driveDebug = { update, hand, knock, tractorMan, parkAt, leave, RENT };
