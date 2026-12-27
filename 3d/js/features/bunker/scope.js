// features/bunker/scope.js — 🔭 what the periscope sees: Mr. Fleisher's back yard, and Mr. Fleisher at his garbage. A little yard of its own, there only while she looks.
import * as THREE from "three";
import { ctx, css } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { spawnPerson } from "../../core/people.js";
import { input } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import * as K from "../coneypark/kit.js";
import { Bag, ease, clamp, TAU, DARK, CREAM } from "./kit.js";
import { SV, saveSoon } from "./state.js";
import { SCOPE, FLEISHER } from "./data.js";

css("bunker-scope", `
#bkScope { position: fixed; inset: 0; pointer-events: none; display: none; --r: 0; }
#bkScope.on { display: block; }
#bkScope i { position: absolute; left: 50%; top: 46%; width: 300vmax; height: 300vmax; transform: translate(-50%, -50%); background: radial-gradient(circle at center, transparent calc(var(--r) * 1vmin), #171311 calc(var(--r) * 1vmin + 2px), #2a2320 calc(var(--r) * 1vmin + 1.6vmin), #0d0a09 calc(var(--r) * 1vmin + 2.4vmin)); }
#bkScope svg { position: absolute; left: 50%; top: 46%; width: calc(var(--r) * 2vmin); height: calc(var(--r) * 2vmin); transform: translate(-50%, -50%); opacity: .55; }
#bkScope p { position: absolute; left: 50%; bottom: calc(max(20px, env(safe-area-inset-bottom)) + 6vh); transform: translateX(-50%); margin: 0; width: max-content; max-width: min(620px, 84vw); padding: 9px 18px; border-radius: 16px; background: rgba(255,248,238,.96); color: var(--ink); font: 700 17px/1.3 var(--font); text-align: center; opacity: 0; transition: opacity .3s; }
#bkScope p.on { opacity: 1; }
@media (max-aspect-ratio: 1/1) { #bkScope p { bottom: calc(max(24px, env(safe-area-inset-bottom)) + 24vh); font-size: 16px; } }
@media (min-aspect-ratio: 1/1) { body.touch #bkScope p { max-width: calc(100vw - 2 * (180px + env(safe-area-inset-left))); font-size: 16px; } }      /* (between the stick and DONE: it lay on both) */
#bkScope.slit svg { display: none; }
#bkScope.slit i { width: 100%; height: 100%; left: 0; top: 0; transform: none; background: linear-gradient(#0d0a09 calc(50% - var(--r) * .55vmin), #3a302b calc(50% - var(--r) * .55vmin + 6px), transparent calc(50% - var(--r) * .55vmin + 10px), transparent calc(50% + var(--r) * .4vmin), #8C8674 calc(50% + var(--r) * .4vmin + 2px), #171311 calc(50% + var(--r) * .4vmin + 26px)); }
body.tv #bkScope p { font-size: 28px; max-width: 60vw; }
`);
const el = document.createElement("div"); el.id = "bkScope"; el.innerHTML = `<i></i><svg viewBox="-100 -100 200 200" stroke="#CFF3E0" stroke-width=".7" fill="none"><path d="M-96 0H-14M14 0H96M0 -96V-14M0 14V96"/><circle r="38"/><path d="${[-80, -60, -40, 40, 60, 80].map(x => `M${x} -4V4M-4 ${x}H4`).join("")}"/></svg><p></p>`;
{ const cv = document.getElementById("scene"); (cv && cv.parentNode ? cv.parentNode : document.body).insertBefore(el, cv ? cv.nextSibling : null); }
const say = t => { const p = el.lastElementChild; if (t) p.textContent = t; p.classList.toggle("on", !!t); };

/** His yard: +z away from her pipe, the cans in the middle. */
function yard() {
    const night = K.isNight(), set = makeSet({ light: night ? "dusk" : "day", sky: night ? "#54608F" : "#A9DCFF", ground: night ? "#4E7348" : "#6E9A52", fov: 34, fog: null, shadows: false }), k = new Bag(), own = o => { o.traverse(m => { if (m.isMesh) set.own(m.geometry); }); set.add(o); return o; };
    k.box(16, 5.2, 0.3, "#E4D3AE", 1, 2.6, 13); k.box(17, 0.4, 1.4, "#8A4B3A", 1, 5.3, 12.6); for (let i = 0; i < 15; i++) k.box(16.02, 0.03, 0.32, "#CDBB94", 1, 0.3 + i * 0.34, 12.98); k.box(1.2, 2.3, 0.14, "#FFFFFF", 4.4, 1.35, 12.82); k.box(1.0, 2.1, 0.16, "#3E6B5B", 4.4, 1.25, 12.8); k.box(1.7, 0.2, 1.0, "#B9B3A4", 4.4, 0.1, 12.2); for (const x of [-4.6, 0.8]) { k.box(1.9, 1.5, 0.14, "#FFFFFF", x, 2.3, 12.82); k.box(1.6, 1.2, 0.16, "#FFE3A1", x, 2.3, 12.8, { m: "glow" }); k.box(0.07, 1.2, 0.18, "#FFFFFF", x, 2.3, 12.79); } k.box(0.34, 0.5, 0.3, "#7C9A5B", 0.4, 1.85, 12.6);
    for (let i = 0; i < 22; i++) { const x = -9 + i * 0.86; if (x > 2.5 && x < 6) continue; k.box(0.12, 1.25, 0.06, "#F2EBDD", x, 0.62, 10.6); k.cone(0.09, 0.14, "#F2EBDD", x, 1.3, 10.6, {}, 4); } for (const y of [0.45, 0.95]) { k.box(11.4, 0.09, 0.05, "#E3DAC6", -3.3, y, 10.64); k.box(4, 0.09, 0.05, "#E3DAC6", 8, y, 10.64); }
    k.cyl(0.24, 0.34, 3.2, "#6D4C33", -6.4, 1.6, 9.2, {}, 8); for (const [x, y, z, r, c] of [[-6.4, 4.0, 9.2, 1.6, "#C9702F"], [-5.4, 3.5, 9.0, 1.1, "#D98B3A"], [-7.4, 3.6, 9.6, 1.2, "#B85A2A"]]) k.ball(r, c, x, y, z, {}, 9); k.beam([5.8, 0, 9.6], [5.8, 2.2, 9.6], 0.1, "#8C8674"); k.beam([8.6, 0, 9.6], [8.6, 2.2, 9.6], 0.1, "#8C8674"); k.beam([5.8, 2.1, 9.6], [8.6, 2.1, 9.6], 0.03, "#FFFFFF"); for (const [x, c] of [[6.4, "#5E8CC2"], [7.1, "#F2EBDD"], [7.9, "#D6483B"]]) k.box(0.5, 0.75, 0.03, c, x, 1.7, 9.6);
    // the cans: garbage, paper, glass; the leaves he's given up on
    const can = (x, c, t) => { k.cyl(0.42, 0.34, 1.0, c, x, 0.5, 7.4, {}, 14); k.torus(0.42, 0.04, DARK, x, 0.98, 7.4, { rx: Math.PI / 2 }, TAU, 16); k.box(0.36, 0.26, 0.04, CREAM, x, 0.6, 7.02); k.box(0.2, 0.06, 0.05, t, x, 0.6, 7.0); }; can(-1.5, "#4D5C54", "#33403D"); can(-0.4, "#2F6DB5", "#2F6DB5"); can(0.7, "#3E8E5A", "#3E8E5A"); for (let i = 0; i < 46; i++) k.ball(0.13, ["#C9702F", "#D98B3A", "#B85A2A", "#E0B04A"][i % 4], 2.6 + ((i * 0.618) % 1) * 1.7, 0.05 + ((i * 0.377) % 1) * 0.42 * (1 - Math.abs(((i * 0.618) % 1) - 0.5) * 1.6), 7.2 + ((i * 0.27) % 1) * 1.2, { sy: 0.35, ry: i }, 5); own(k.build("Yard"));
    const lids = [-1.5, -0.4, 0.7].map((x, i) => { const b = new Bag(); b.cyl(0.45, 0.47, 0.08, ["#5F6F66", "#3F7DC5", "#4E9E6A"][i], 0, 0, -0.44, {}, 14); b.box(0.2, 0.06, 0.06, DARK, 0, 0.07, -0.44); const g = own(b.build("Lid")); g.position.set(x, 1.04, 7.84); return g; });
    const mk = fn => { const b = new Bag(); fn(b); return own(b.build("Prop")); }, leaf = mk(b => b.ball(0.13, "#E06B2C", 0, 0, 0, { sy: 0.25, sx: 1.5 }, 6)), cat = mk(b => { b.ball(0.2, "#8A7F77", 0, 0, 0, { sy: 1.1 }, 10); b.ball(0.17, "#8A7F77", 0, 0.28, -0.03, {}, 10); for (const s of [-1, 1]) { b.cone(0.06, 0.12, "#8A7F77", s * 0.09, 0.45, -0.03, {}, 5); b.ball(0.03, "#C8E86B", s * 0.065, 0.3, -0.18, { m: "glow" }, 6); } b.ball(0.025, "#E39AA6", 0, 0.25, -0.2, {}, 5); }); leaf.visible = false; cat.position.set(-1.5, 0.6, 7.3); if (night) { const l = new THREE.PointLight("#FFD28A", 14, 12, 1.5); l.position.set(3.2, 3, 11.4); set.add(l); }
    return { set, lids, leaf, cat };
}
/** What he does, each 9 s: at t he is at (x, z), walking, holding, doing. */
const HOLD = { cake: b => { b.box(0.34, 0.16, 0.34, "#FFFFFF", 0, 0, 0); b.box(0.35, 0.03, 0.07, "#E4679A", 0, 0.09, 0); b.box(0.07, 0.03, 0.35, "#E4679A", 0, 0.09, 0); }, sort: b => { b.box(0.26, 0.05, 0.2, "#E2B97A", 0, 0, 0); b.box(0.25, 0.03, 0.21, "#7FB05A", 0, 0.035, 0); b.box(0.26, 0.05, 0.2, "#E2B97A", 0, 0.07, 0); }, blow: b => { b.box(0.22, 0.24, 0.34, "#F2A33A", 0, 0.02, 0); b.cyl(0.05, 0.08, 0.7, DARK, 0, -0.02, 0.5, { rx: Math.PI / 2 }, 9); } };
/** o: { only: an act (just that one, she knows after it) · slit: the lid lifted a crack, no glass } */
export function look(rt, pipe, o = {}) {
    const hush = !!o.only;
    const Y = yard(), cam = Y.set.camera, at = o.only ? SCOPE.findIndex(q => q.act === o.only) : SV.scope % SCOPE.length; let n = at, t = 0, yaw = 0, pitch = 0, open = 0, out = false, him = null, prop = null, said = false, was = rt.lulu.obj.rotation.y; if (!o.only) SV.scope++; saveSoon();
    const cast = () => { if (him) him.obj.removeFromParent(); const a = SCOPE[n].act; him = spawnPerson(FLEISHER.key, { colors: a === "robe" ? Object.assign({}, FLEISHER.colors, { Shirt: "#7FB6D9", Top: "#7FB6D9", Pants: "#7FB6D9", Bottom: "#7FB6D9" }) : FLEISHER.colors }); him.obj.position.set(4.4, 0, 11.6); Y.set.add(him.obj); prop = null; if (HOLD[a]) { const b = new Bag(); HOLD[a](b); prop = b.build("Held"); prop.traverse(m => { if (m.isMesh) Y.set.own(m.geometry); }); prop.position.set(0, -0.46, 0.12); if (a === "blow") prop.rotation.x = 1.95; const h = him.limbs.Arm_R; if (h) h.add(prop); } if (a === "robe") { const b = new Bag(); for (let i = 0; i < 7; i++) b.ball(0.05, "#FFD54F", (i % 2 ? 0.1 : -0.1), 0.75 + i * 0.09, 0.2, { sx: 1.4 }, 6); const o = b.build("Ducks"); o.traverse(m => { if (m.isMesh) Y.set.own(m.geometry); }); him.obj.add(o); } said = false; Y.leaf.visible = a === "blow"; say(""); };
    const walk = (dt, x, z, sp = 1.5) => { const o = him.obj.position, dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d < 0.08) return 0; const s = Math.min(d, sp * dt); o.x += dx / d * s; o.z += dz / d * s; him.obj.rotation.y = Math.atan2(dx, dz); return sp; };
    const act = (dt, a) => {
        const back = t > 7.6, o = {}; let w = 0; const L = Y.lids, h = him.obj.position; if (a === "blow") { const lx = 2.2 - Math.min(5.5, t * 0.75), lz = 6.6 + Math.sin(t * 2.3) * 0.5; Y.leaf.position.set(lx + Math.sin(t * 7) * 0.1, 0.25 + Math.abs(Math.sin(t * 5)) * 0.5, lz); Y.leaf.rotation.y = t * 9; w = walk(dt, lx + 1.7, lz + 0.35, 1.7); him.obj.rotation.y = Math.atan2(lx - h.x, lz - h.z); o.point = true; if (Math.floor(t * 9) !== Math.floor((t - dt) * 9)) { noise(0.14, 0.07, 520); tone(104 + Math.sin(t * 3) * 9, 0.14, "sawtooth", 0.022, 98); } }
        else if (back) w = walk(dt, 4.4, 11.6, a === "cake" ? 1.0 : 1.8); else { const x = { cake: 0.15, sort: 0.2, cat: -0.8, wave: 1.3, robe: -0.95 }[a]; w = t < 6 ? walk(dt, x, 8.35, 2.4) : 0; if (!w) { him.obj.rotation.y += (Math.PI - him.obj.rotation.y) * Math.min(1, dt * 7); const u = t - 3;
            if (a === "cake") { if (u < 1.6) { him.obj.rotation.y = Math.PI + Math.sin(u * 6) * 0.9; } L[1].rotation.x = clamp((u - 1.5) * 3, 0, 1) * 1.1 * (u < 3.6 ? 1 : 0); if (u > 1.9 && u < 1.95) him.act("place"); if (u > 2.4 && prop) prop.visible = false; }
            if (a === "sort") { him.obj.rotation.y = Math.PI + Math.sin(u * 2.2) * 0.8; const q = Math.floor(u * 1.1) % 3; L.forEach((l, i) => { l.rotation.x += ((i === q ? 0.9 : 0) - l.rotation.x) * Math.min(1, dt * 8); }); if (Math.floor(u / 1.6) !== Math.floor((u - dt) / 1.6)) him.act(u > 3 ? "shrug" : "look"); }
            if (a === "cat") { L[0].rotation.x = clamp((u - 0.2) * 3, 0, 1) * 1.35; Y.cat.position.y = 0.6 + 0.62 * ease((u - 0.7) / 0.5) * (1 - ease((u - 3.8) / 0.5)); Y.cat.rotation.z = Math.sin(u * 3) * 0.12; if (u > 1.5 && u - dt <= 1.5) him.act("bow"); if (u > 0.7 && u - dt <= 0.7) { tone(620, 0.16, "sawtooth", 0.05, 820); tone(780, 0.22, "sawtooth", 0.05, 420, 0.16); } }
            if (a === "wave") { him.obj.rotation.y = Math.PI; if (u > 0.4) o.wave = true; } if (a === "robe") { him.obj.rotation.y = Math.PI + (u > 0.6 && u < 2.8 ? (u - 0.6) * 4.6 : 0); o.dance = u > 2.8; } } }
        him.update(dt, Object.assign({ walk: w }, o)); if (!said && !hush && t > (a === "blow" ? 2.6 : 5.0)) { said = true; say(SCOPE[n].say); }
    };
    return rt.runMode({
        up: "DONE", start() { rt.lulu.act("reach"); tone(150, 0.4, "triangle", 0.07, 90); noise(0.3, 0.05, 700); cast(); el.classList.add("on"); el.classList.toggle("slit", !!o.slit); el.style.setProperty("--r", "0"); if (pipe) pipe.userData.held = true; rt.data.scoping = Y; ctx.view = Y.set.view; },
        update(r, dt, P) {
            t += dt; open = clamp(open + (out ? -dt : dt) / 0.45, 0, 1); el.style.setProperty("--r", String(41 * ease(open))); if (out && open <= 0) return true; if (P.back && t > 0.3) out = true; if (o.only && t > 7.5) out = true; else if (t > 11.5) { t = 0; n = (n + 1) % SCOPE.length; SV.scope++; cast(); }
            const k = Math.min(1, dt * 5); yaw += (((input.moveX || 0) + (input.lookX || 0)) * -0.26 - yaw) * k; pitch += (((input.moveY || 0) + (input.lookY || 0)) * -0.1 - pitch) * k; const hx = him ? him.obj.position.x : 0; cam.aspect = window.innerWidth / Math.max(1, window.innerHeight); cam.fov = cam.aspect < 1 ? 62 : 36; cam.updateProjectionMatrix(); cam.position.set(Math.sin(t * 0.9) * 0.02, 1.2 + Math.sin(t * 1.3) * 0.012, 0);
            const a = Math.atan2(clamp(hx, -2.5, 2.4) * 0.6, 8); cam.rotation.order = "YXZ"; cam.rotation.set(0.015 + pitch, Math.PI + a + yaw, 0); if (pipe) pipe.rotation.y = a + yaw; act(dt, SCOPE[n].act); return false;
        },
        stop() { close(rt); if (!rt.disposed) { rt.set.show(); rt.lulu.obj.rotation.y = was; } },
    });
}
/** (also when she's taken out of the room with her eye at the glass) */
export function close(rt) { const Y = rt.data.scoping; el.classList.remove("on"); say(""); if (!Y) return; rt.data.scoping = null; if (ctx.view === Y.set.view) ctx.view = null; Y.set.dispose(); }
