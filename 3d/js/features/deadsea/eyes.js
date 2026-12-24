// features/deadsea/eyes.js — 👁️ ONE SPLASH (ci/il-sea). Her eyes shut by themselves. What is left: a slit of light, a blink now and
// then, the sound of a shower dripping, and six strangers who all know where it is. The lifeguard is facing her, so his left is
// hers the other way round; Mr. Zelig is right a moment too late; Moshe is against; the kiosk wants a customer; the guide knows a
// better one. The lady with the hat says it from HER side. Nobody writes that down anywhere: she learns whom to believe.
import * as THREE from "three";
import { ctx, emit, css } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { tone } from "../interiors/fx.js";
import { EYES as K, VOICES, CALL, STING } from "./data.js";
import { SHORE, SHOWER, toWorld } from "./layout.js";
import { C, S, F_, say, pick, tier, addPiece } from "./index.js";
import { BUMPS, FLOW } from "./shore.js";
import { limb } from "./pose.js";
import { guard } from "./float.js";
import { clean } from "./mud.js";

export const E = { on: false, ph: "", t: 0, x: 0, z: 0, h: 0, sp: 0, open: 1, blinkT: 0, voiceT: 0, vi: 0, told: [], hist: [], bumps: 0, hitT: 0, dripT: 0, last: null, el: null, walk: 0, arm: 0 };
css("deadsea-eyes", `
.ds-eyes{position:fixed;inset:0;pointer-events:none;overflow:hidden;opacity:0;transition:opacity .25s}
.ds-eyes.on{opacity:1}
.ds-eyes i{position:absolute;left:-10%;right:-10%;height:58%;background:linear-gradient(var(--d),#7d3326 0,#a34a35 55%,rgba(206,104,76,.96) 80%,rgba(238,160,124,.0) 100%)}
.ds-eyes i.u{--d:180deg;top:0;transform-origin:50% 0;border-radius:0 0 50% 50%/0 0 22% 22%}
.ds-eyes i.l{--d:0deg;bottom:0;transform-origin:50% 100%;border-radius:50% 50% 0 0/18% 18% 0 0}
.ds-eyes b{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(255,214,196,.28),rgba(255,170,140,.5))}
.ds-eyes.blur b{backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px)}
.ds-voices{position:fixed;inset:0;pointer-events:none;z-index:40}
.ds-voices div{position:absolute;transform:translate(-50%,-50%);max-width:min(46vw,300px);text-align:center;font:700 clamp(16px,2.6vw,24px)/1.15 var(--font,Fredoka,sans-serif);color:var(--c);text-shadow:0 2px 0 rgba(30,10,8,.9),0 0 10px rgba(30,10,8,.85),0 0 3px #1e0a08;animation:dsv 2.7s both}
.ds-voices small{display:block;font-size:.56em;font-weight:600;opacity:.85;color:#fff}
@keyframes dsv{0%{opacity:0;scale:.7}9%{opacity:1;scale:1.08}16%{scale:1}80%{opacity:1}100%{opacity:0;scale:.98}}
@media (prefers-reduced-motion:reduce){@keyframes dsv{0%{opacity:0}10%{opacity:1}80%{opacity:1}100%{opacity:0}}}`);
function dom(on, now = false) {
    if (on && !E.el) {
        const a = document.createElement("div"); a.className = "ds-eyes" + (tier() === "low" ? "" : " blur"); a.innerHTML = "<b></b><i class='u'></i><i class='l'></i>";
        // (behind the hearts and the thumb's buttons: those she can always find)
        const v = document.createElement("div"); v.className = "ds-voices"; const hud = document.getElementById("hud"); if (hud && hud.parentNode) hud.parentNode.insertBefore(a, hud); else document.body.append(a); document.body.append(v);
        E.el = { a, v, u: a.querySelector(".u"), l: a.querySelector(".l"), b: a.querySelector("b") }; requestAnimationFrame(() => a.classList.add("on"));
    } else if (!on && E.el) { const { a, v } = E.el; E.el = null; a.classList.remove("on"); const off = () => { a.remove(); v.remove(); }; if (now) off(); else setTimeout(off, 300); }
}
/** open 0 = shut tight … 1 = she sees */
function lids(o) { if (!E.el) return; const k = 1 - o; E.el.u.style.transform = `translateY(${(-100 * (1 - k)).toFixed(1)}%)`; E.el.l.style.transform = `translateY(${(100 * (1 - k)).toFixed(1)}%)`; E.el.b.style.opacity = Math.min(1, k * 1.25).toFixed(2); }
const yaw = () => (ctx.cam && ctx.cam.free ? ctx.cam.free.yaw : E.h);

/** Where the shower is from where she stands and faces: "on" | "left" | "right" | "back" (pure). */
export function way(x, z, h, sx = SHOWER.x, sz = SHOWER.z) {
    const dx = sx - x, dz = sz - z, d = Math.hypot(dx, dz) || 1, f = (dx * Math.sin(h) + dz * Math.cos(h)) / d, r = (-dx * Math.cos(h) + dz * Math.sin(h)) / d;
    return f < -0.45 ? "back" : f > 0.9 ? "on" : r > 0 ? "right" : "left";
}
const FLIP = { left: "right", right: "left", on: "on", back: "back" };
/** What voice v calls out when the truth is w (and what it was a while ago): → { text, side } (pure but for the pick). */
export function call(v, w, was) {
    if (v.kind === "shop" || v.kind === "wild") return { text: pick(CALL[v.kind]), side: "" };
    if (v.kind === "late") return { text: was && was !== w ? pick(CALL.late) : pick(CALL[w].true), side: w };
    const side = v.kind === "true" ? w : FLIP[w];
    return { text: pick(CALL[side][v.kind] || CALL[side].true), side };
}
function voice() {
    // (the lady with the hat every third call; the others take turns)
    const n = E.vi++, others = VOICES.filter(v => v.id !== "bubby"), v = n % 3 === 1 ? VOICES[1] : others[(Math.floor(n * 2 / 3) + E.seed) % others.length], w = way(E.x, E.z, yaw()), c = call(v, w, E.hist[0]);
    if (!E.el) return;
    const dx = v.x - E.x, dz = v.z - E.z, d = Math.hypot(dx, dz) || 1, y = yaw(), f = (dx * Math.sin(y) + dz * Math.cos(y)) / d, r = (-dx * Math.cos(y) + dz * Math.sin(y)) / d;
    const el = document.createElement("div"); el.style.setProperty("--c", v.color); el.style.left = `${50 + r * (innerWidth > innerHeight ? 30 : 23)}%`; el.style.top = `${46 - f * 20 + (n % 2) * 7}%`; el.innerHTML = `${c.text}<small>${v.who}</small>`;
    E.el.v.append(el); while (E.el.v.children.length > 3) E.el.v.firstChild.remove(); setTimeout(() => el.remove(), K.voice * 1000);
    for (let i = 0; i < 4; i++) setTimeout(() => tone(v.hz * (1 + 0.12 * Math.sin(i * 2.1 + n)), 0.1, v.id === "guard" ? "square" : "triangle", 0.035, v.hz * 0.92), i * 120);
    E.told.push({ v: v.id, w, side: c.side }); if (E.told.length > 60) E.told.shift();
}

/** It went in. She's hauled to where she can stand, and then it's up to her. */
export function sting(at) {
    const F = F_(); if (E.on || !F || !ctx.foot.script) return false;
    Object.assign(E, { on: true, ph: "rope", t: 0, x: at.x, z: at.z, h: Math.PI, sp: 0, open: 1, blinkT: 2.4, voiceT: 0.6, vi: 0, told: [], hist: [], histT: 0, bumps: 0, hitT: 0, dripT: 0, walk: 0, arm: 0, auto: false, seed: (S.stings | 0) % 5, landX: Math.max(-46, Math.min(48, at.x)) });
    const ok = ctx.foot.script({ hand: true, handWord: "FEEL", noPickups: true, update, abort: stop });
    if (!ok) { E.on = false; return false; }
    S.stings = (S.stings | 0) + 1; saveSoon(); dom(true); say(pick(STING.hit), 3); tone(700, 0.5, "sawtooth", 0.05, 320); emit("deadsea:sting", { ev: "in" });
    return true;
}
function stop(why) { E.on = false; E.ph = ""; FLOW.k = 0; dom(false, !!why); H.prompt(""); const F = F_(); if (F && F.lulu) { F.lulu.obj.rotation.x = F.lulu.obj.rotation.z = 0; F.lulu.obj.position.y = 0.05; } }
const near = () => Math.hypot(E.x - SHOWER.x, E.z - (SHOWER.z - 0.3));
function update(dt, P = {}, F) {
    const L = F.lulu; dt = Math.min(dt, 0.05); E.t += dt;
    let want = 0, wave = 0;
    if (E.ph === "rope") {
        // the lifeguard brings her in by the rope, feet first, complaining
        const tz = SHORE + 1.2, dx = E.landX - E.x, dz = tz - E.z, d = Math.hypot(dx, dz), v = Math.min(9, 2 + E.t * 5); E.open = Math.max(0.0, 1 - E.t * 3.5);
        if (d < 0.4 || E.t > 9) { E.ph = "walk"; E.t = 0; E.h = Math.PI + 0.6 * (E.x > 10 ? 1 : -1); if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = E.h; guard(STING.how[0], 3.2); C.dry = 1; }
        else { E.x += dx / d * v * dt; E.z += dz / d * v * dt; }
        E.h = Math.PI; wave = 1;
        L.update(dt, { walk: 0, idle: false, mood: "wow" });
        const w = toWorld(E.x, E.z), inW = E.z < SHORE; F.pos.set(w.x, 0, w.z); L.obj.position.set(w.x, inW ? -0.42 : 0.05, w.z); L.obj.rotation.set(inW ? -0.75 : 0, E.h, 0); arms(L, 1, true); lids(E.open); return true;
    }
    if (E.ph === "walk") {
        const y = yaw(), mx = input.moveX, my = input.moveY; let ax = Math.sin(y) * -my - Math.cos(y) * mx, az = Math.cos(y) * -my + Math.sin(y) * mx, m = Math.min(1, Math.hypot(ax, az));
        if (E.t > K.help && !E.auto) { E.auto = true; guard(STING.help, 3.4); }
        if (E.auto) { const dx = SHOWER.x - E.x, dz = SHOWER.z - 0.4 - E.z, d = Math.hypot(dx, dz) || 1; ax = dx / d; az = dz / d; m = 1; }
        if (E.hitT > 0) { E.hitT -= dt; m = 0; }
        if (m > 0.1) { const a = Math.atan2(ax, az) + (E.auto ? 0 : K.wobble * Math.sin(E.t * 1.9)); let d = a - E.h; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; E.h += d * Math.min(1, dt * 5); want = K.speed * m * (E.auto ? 1.5 : 1); }
        E.sp += (want - E.sp) * Math.min(1, dt * 6); E.x += Math.sin(E.h) * E.sp * dt; E.z += Math.cos(E.h) * E.sp * dt;
        // (the camera comes round behind her: "left" stays left)
        if (ctx.cam && ctx.cam.free && m > 0.1) { let d = E.h - ctx.cam.free.yaw; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; ctx.cam.free.yaw += d * Math.min(1, dt * 0.9); }
        E.x = Math.max(-80, Math.min(80, E.x)); if (E.z < SHORE - 1) { E.z = SHORE - 1; if (E.hitT <= 0) { E.hitT = 0.4; say("Wet. WRONG WET.", 1.8); } } if (E.z > 5.5) E.z = 5.5;
        if (!E.auto) for (const b of BUMPS) { const dx = E.x - b.x, dz = E.z - b.z, d = Math.hypot(dx, dz) || 0.01, r = b.r + 0.32; if (d < r) { E.x = b.x + dx / d * r; E.z = b.z + dz / d * r; if (E.hitT <= 0 && E.sp > 0.5) { E.hitT = 0.7; E.bumps++; E.sp = 0; say(pick(STING.bump[b.kind] || STING.bump.person), 2.2); tone(140, 0.12, "sine", 0.1, 80); emit("deadsea:sting", { ev: "bump", kind: b.kind }); } } }
        // a slit; a blink now and then; wider for a moment when she stands still
        E.blinkT -= dt; if (E.blinkT < -K.look) E.blinkT = K.blink * (0.8 + Math.random() * 0.5);
        const aim = E.blinkT < 0 ? 0.6 : 0.27 + 0.03 * Math.sin(E.t * 9); E.open += (aim - E.open) * Math.min(1, dt * 14);
        if ((E.histT += dt) > 0.5) { E.histT = 0; E.hist.push(way(E.x, E.z, yaw())); if (E.hist.length > 5) E.hist.shift(); }
        if ((E.voiceT -= dt) < 0 && !E.auto) { E.voiceT = 1.35; voice(); }
        const d = near(); if ((E.dripT -= dt) < 0) { E.dripT = 0.55; tone(1250 + 500 * Math.random(), 0.05, "sine", Math.min(0.09, 0.5 / (4 + d * d * 0.12)), 700); }
        const at = d < K.reach; H.prompt(at ? "✋ " + STING.label.replace("🚿 ", "") : ""); if (F.script) F.script.handWord = at ? "PULL" : "FEEL";
        if (at && (P.interact || E.auto)) { E.ph = "shower"; E.t = 0; E.took = E.took || 0; FLOW.k = 1; H.prompt(""); tone(420, 0.1, "square", 0.05, 300); E.v0 = E.told.length; if (E.el) E.el.v.textContent = ""; }
        E.took = (E.took || 0) + dt; E.arm = 1;
    } else if (E.ph === "shower") {
        E.x += (SHOWER.x - E.x) * Math.min(1, dt * 5); E.z += (SHOWER.z + 0.12 - E.z) * Math.min(1, dt * 5); let d = Math.PI - E.h; while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; E.h += d * Math.min(1, dt * 4); E.sp *= 0.85;
        E.open += ((E.t > 1.1 ? 1 : 0.04) - E.open) * Math.min(1, dt * 2.4); E.arm = Math.max(0, 1 - E.t);
        if ((E.dripT -= dt) < 0) { E.dripT = 0.07; tone(900 + Math.random() * 1600, 0.05, "sine", 0.012, 500); }
        if (E.t > 1.3 && !E.done) { E.done = true; say(pick(STING.water), 3.2); tone(520, 0.4, "sine", 0.07, 1040); }
        if (E.t > 3.6) {
            const sec = Math.round(E.took * 10) / 10, best = !E.auto && (!S.best || sec < S.best); if (best) S.best = sec; saveSoon(); clean("shower");
            const line = E.auto || sec > 50 ? STING.slow : sec < 24 ? STING.fast : STING.ok; E.last = { sec, bumps: E.bumps, auto: E.auto, best }; E.took = 0; E.done = false; stop(); guard(line, 3.4);
            emit("deadsea:sting", Object.assign({ ev: "out" }, E.last)); emit("stat", { id: "dsShowers", n: 1 }); return false;
        }
    }
    const w = toWorld(E.x, E.z); F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(Math.sin(E.h) * E.sp, 0, Math.cos(E.h) * E.sp);
    L.update(dt, { walk: E.sp, idle: false, facepalm: false, mood: E.ph === "shower" && E.t > 1.2 ? "smile" : "sleep" }); L.obj.position.set(w.x, 0.05, w.z); L.obj.rotation.set(0.06, E.h, 0); arms(L, E.arm, false); lids(E.open);
    void wave; return true;
}
/** Both arms straight out in front, feeling for a shower. */
function arms(L, k, wild) { if (k <= 0.02) return; const t = E.t; limb(L, "Arm_L", (-1.45 + 0.16 * Math.sin(t * 3.1) - (wild ? 0.9 + 0.5 * Math.sin(t * 16) : 0)) * k, 0.12 + 0.12 * Math.sin(t * 2.3)); limb(L, "Arm_R", (-1.4 + 0.16 * Math.sin(t * 2.7 + 1) - (wild ? 0.9 + 0.5 * Math.cos(t * 15) : 0)) * k, -0.12 - 0.12 * Math.sin(t * 2.0 + 2)); }
export function register() { addPiece("eyes", () => ({ dispose() { if (E.on) stop(); } })); }
void THREE;
