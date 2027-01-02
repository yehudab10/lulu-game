// features/fivemin/strings.js — 4.3 THE STRINGS, in the lobby of City Hall (chapter 4), state "smHall": the room is lobbyset.js. The names of its questions and deeds begin with hl….
// 4.3: in by the glass door, a number out of the machine, and beside the red 37 five strings. Each does something in another room, and one sees it there (panes.js). ✋ or a finger on the string itself; two at once, quickly: after a while it all falls into a beat, and the scissors
// wait for the player. After three of them, or a minute, the thick one gives: 38. Then somebody pulls it back. Whoever does nothing takes a number, stands before the strings, and the thick one takes her hand.
import { steady } from "./steady.js";
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { ensureModels } from "../../models.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { ears, fetchHome } from "./ears.js";
import { cue, promptAt } from "./night.js";
import * as FOLK from "./people.js";
import * as F from "./neighbors.js";
import * as thumbs from "./thumbs.js";
import { faces } from "./guard.js";
import { dressed } from "./uptown.js";
import { makeLobby, HL, STRINGS as CORDS } from "./lobbyset.js";
import { panes } from "./panes.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** Seconds: alone until she walks by herself, idle until the thick one wants her · free: how long until it's ready anyway · more: how much longer one may go on · most: nobody hangs on one string longer than that · same: so many pulls on one, and the button goes on to the next · beat: one eighth · near: how close a finger has to be (part of the screen's width) · v: metres a second · stand: how far from the wall (z) */
export const GO = { alone: 6, idle: 9, free: 28, more: 32, most: 42, same: 4, beat: 1 / 3, near: 0.085, v: 1.5, stand: HL.back + HL.out + 0.38 };
const THICK = 4, BEHIND = -5.2;
/** Where the small pictures are taken from, and where they're put: held upright, sideways */
const PANES = {
    snip: { from: [-4.42, 1.84, -0.85], to: [-4.05, 1.84, -2.75], fov: 51, tall: [0.035, 0.165, 0.365, 0.205], wide: [0.020, 0.185, 0.205, 0.42] }, clock: { from: [5.86, 2.34, -1.66], to: [6.2, 2.55, -2.75], fov: 34, tall: [0.42, 0.165, 0.265, 0.098], wide: [0.775, 0.185, 0.205, 0.29] },
    paper: { from: [0.72, 1.30, 0.98], to: [1.86, 0.72, 1.60], fov: 52, tall: [0.70, 0.165, 0.265, 0.098], wide: [0.020, 0.625, 0.205, 0.23] }, shutter: { from: [5.72, 1.72, 0.75], to: [6.2, 1.70, -1.5], fov: 38, tall: [0.42, 0.272, 0.545, 0.098], wide: [0.775, 0.495, 0.205, 0.29] },
};
let N = null; export const now = () => N;
const tall = () => N.S.set.camera.aspect < 1, _a = new V3(), _b = new V3();
export const need = () => { fetchHome("lobby"); return Promise.all([ensureModels(["lulu"]), F.luluReady(), FOLK.ready("mirel")]); };

/** The pictures: from, to, fov; t held upright, w sideways. front: from the street side, the front wall cut away as in the regular game; through: from behind the back wall, which isn't there from that side; the lens stays level. */
const SHOTS = {
    door: { t: [[-0.10, 1.62, -2.45], [0.25, 1.02, 2.8], 62], w: [[-0.35, 1.55, -2.35], [0.45, 1.10, 2.8], 46] },
    room: { t: [[1.45, 1.45, 6.6], [1.62, 1.45, -0.6], 40.5], w: [[0.9, 1.74, 6.0], [1.05, 1.18, -0.6], 42], front: true },
    harp: { t: [[1.78, 2.0, BEHIND], [1.78, 2.0, 0], 62, 0.38], w: [[1.78, 1.52, BEHIND], [1.78, 1.52, 0], 41], through: true },
    hers: { t: [[1.92, 2.0, BEHIND], [1.92, 2.0, 0], 55, 0.42], w: [[1.72, 1.50, BEHIND], [1.72, 1.50, 0], 28], through: true },          // the same, nearer to her: she and the thick one
    across: { t: [[-1.10, 1.50, 0.70], [-1.48, 2.10, 27.1], 27], w: [[-1.10, 1.50, 0.70], [-1.30, 2.20, 27.1], 17.5] },          // out through the front: the bank, her car, and over the bank somebody's window
    red: { t: [[1.25, 1.55, -0.35], [2.12, 2.02, -2.8], 58], w: [[0.95, 1.50, -0.35], [2.05, 1.98, -2.8], 44] },
};
const cut = name => { if (N.shot === name) return; N.shot = name; N.snap = true; N.P.hide(name !== "harp"); faces(N.S.set.camera, N.L); };
function lens(dt) {
    const c = N.S.set.camera, s = SHOTS[N.shot], [f, t, v] = tall() ? s.t : s.w; _a.set(...f); _b.set(...t); if (N.shot === "door") _b.x = lerp(_b.x, N.p.x, 0.5); if (N.shot === "room") { const x = cl(N.p.x, -1.6, 2.2); if (tall()) { const q = Math.min(0, x - 1.2); _a.x += q * 0.55; _b.x += q * 0.75; } else if (N.phase === "to" || x < 0) { _a.x += (x - 1.2) * 0.3; _b.x += (x - 1.2) * 0.5; } } if (N.shot === "harp") _a.x = _b.x = 1.78 + (N.S.S[N.at].x - 1.78) * (tall() ? 0.42 : 0.25);
    if (N.shake > 0) { const y = Math.sin(N.t * 71) * 0.012 * N.shake, x = Math.sin(N.t * 53) * 0.010 * N.shake; _a.y += y; _b.y += y; _a.x += x; _b.x += x; }
    const k = N.snap ? 1 : tau(dt, 4); N.c.lerp(_a, k); N.l.lerp(_b, k); N.fov = lerp(N.fov, v, k); N.snap = false; c.position.copy(N.c); c.lookAt(N.l); c.near = s.through ? HL.back + 0.074 - N.c.z : s.front ? N.c.z - HL.front + 0.14 : 0.06; c.fov = N.fov; c.updateProjectionMatrix(); const low = tall() && s.t[3]; if (low) { c.projectionMatrix.elements[9] = -low; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }          // (looks down without tilting: the cut stays along the wall)
}

export function enter() {
    HUD.prompt(""); const her = dressed(FOLK.mirel()), S = makeLobby({ back: facts().came === "late", her }), L = F.lulu(); S.set.scene.add(L.obj); her.feel("calm"); her.pose("sit", 0);
    N = { S, L, her, P: panes(S.set, PANES), ears: ears("lobby"), t: 0, ht: 0, idle: 0, phase: "in", p: new V3(0.05, 0, 2.35), h: PI, v: 0, at: 0, face: 0, shake: 0, c: new V3(), l: new V3(), fov: 50, snap: true, done: new Set(), tried: new Set(), log: [], pulls: [], loop: {}, bar: 0, wait: false, auto: false, step: 0 };
    N.warm = new THREE.PointLight("#ffd9a8", 0, 4, 1.5); S.set.scene.add(N.warm); N.shot = ""; cut("door"); lens(0); steady(S.set.scene, 10); setState("smHall");
}
registerState("smHall", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); addEventListener("pointerdown", tap, true); N.S.set.show(); },
    exit() { if (!N) return; removeEventListener("pointerdown", tap, true); input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; n.ears.stop(); n.P.dispose(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smHall", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });

/** A finger on a string: that one. Not on a button. */
function tap(e) {
    if (!N || N.phase !== "harp" || ctx.paused || e.target && e.target.closest && e.target.closest("button, .tbtn, .prompt")) return; /* (.prompt, the ✋ on the string it stands at: night.js presses that one, and it would sound twice) */ const c = N.S.set.camera, x = e.clientX / innerWidth, y = e.clientY / innerHeight; let best = -1, bd = GO.near * (tall() ? 1 : 0.5);
    N.S.S.forEach((s, i) => { _a.set(s.x, HL.eye, s.z).project(c); _b.set(s.x, HL.low, s.z).project(c); const top = (1 - _a.y) / 2 - 0.05, bot = (1 - _b.y) / 2 + 0.09, d = Math.abs((_b.x + 1) / 2 - x); if (y > top && y < bot && d < bd) { bd = d; best = i; } }); if (best >= 0) { pull(best); if (N) N.tapped = true; }
}
const once = (k, f) => { if (!N.done.has(k)) { N.done.add(k); f(); } };
/** What a string sets off, wherever that is. `k` < 1: by itself, in the beat, a little quieter. */
function sets(id, k = 1) {
    N.P.wake(id, id === "paper" ? 6 : 1.3);
    if (id === "snip") { N.snip = 0; cue("hall.snip", () => { noise(0.05, 0.10 * k, 5200); tone(2600, 0.05, "triangle", 0.04 * k, 1800); noise(0.05, 0.08 * k, 3800, 0.06); }); if (k === 1 && N.phase === "harp") once("haha", () => talk.aside("haha")); }
    if (id === "clock") { N.clock = 0; N.struck = false; cue("hall.clock", () => { tone(880, 0.05, "square", 0.02 * k); tone(1175, 0.35, "sine", 0.07 * k, 0, 0.05); }, true); }
    if (id === "shutter") { N.shut = 0; cue("hall.shutter", () => { for (let i = 0; i < 5; i++) noise(0.03, 0.06 * k, 1100 + i * 160, i * 0.045); }, 1); }
    if (id === "paper") { if (!N.paper && !N.done.has("reel")) once("reel", () => { N.paper = 0.001; cue("hall.paper", null, true); }); for (let i = 0; i < 4; i++) noise(0.018, 0.035 * k, 2600, i * 0.04); }
}
/** She pulls string i. */
export function pull(i) {
    if (N.phase !== "harp") return;
    const s = N.S.S[i]; N.idle = 0; N.at = i; N.same = N.last === i ? N.same + 1 : 1; N.last = i; if (i === THICK) return thick(); s.to = 1; s.off = 0.24; N.pulls.push(N.t); N.tried.add(s.id); N.log.push([+N.t.toFixed(1), s.id]); N.loop[s.id] = N.t; N.face = 1.6; if (s.id === "snip" && N.wait) { N.wait = false; N.hit = (N.hit || 0) + 1; }
    sets(s.id); cue("hall.pull", () => tone(150 + i * 28, 0.09, "triangle", 0.05), i); rumble(0.15, 0.1, 60); if (!N.ready && N.tried.size >= 3) ready();
}
function thick() { const s = N.S.S[THICK]; if (N.ready) return give(); s.to = 0.16; s.off = 0.4; N.log.push([+N.t.toFixed(1), "stiff"]); cue("hall.stiff", () => tone(74, 0.24, "sawtooth", 0.05, 62)); rumble(0.3, 0.05, 120); }
function ready() { N.ready = N.t; }
/** Somebody who only ever pulls the one string (the button is right there): the others twitch, one after the other, and after a few pulls her hand goes to the next one by itself; when it has pulled them all, to the thick one. */
function others(dt, tapped) {
    const left = CORDS.map((d, i) => i).filter(i => i !== THICK && i !== N.at && !N.tried.has(CORDS[i].id)); N.tw = (N.tw || 0) + dt;
    if ((N.same > 1 || N.idle > 3.5) && !N.ready && left.length && N.tw > 0.55) { N.tw = 0; const i = left[N.twn = ((N.twn ?? -1) + 1) % left.length], s = N.S.S[i]; if (!(s.off > 0)) { s.to = 0.42; s.off = 0.13; s.lit = 0.5; } }
    if (tapped || N.S.S[N.at].off > 0) return; if (N.same >= GO.same && left.length) { N.at = left[0]; N.same = 0; } else if (N.ready && N.t - N.ready > 9 && N.same >= GO.same * 2) { N.at = THICK; N.same = 0; }
}
function give() { if (N.phase !== "harp") return; N.phase = "all"; N.ht = 0; N.at = THICK; N.wait = false; const s = N.S.S[THICK]; s.to = 1; s.off = 9; s.c.hum(0); for (const d of CORDS) if (d.id !== "thick") sets(d.id); N.log.push([+N.t.toFixed(1), "all"]); cue("hall.all", () => { for (let i = 0; i < 12; i++) noise(0.04, 0.08, 700 + (i * 531) % 2600, i * 0.07); }); rumble(0.5, 0.4, 700); }

/** Once a few were pulled in a row it goes on by itself, in its beat: bell, shutter, ratchet; on the seventh eighth the scissors stand open and wait. */
function groove(dt) {
    N.pulls = N.pulls.filter(t => N.t - t < 9); if (N.pulls.length < 5 || N.tried.size < 2) { N.bar = 0; N.wait = false; return; } const was = Math.floor(N.bar / GO.beat); if (!N.wait) N.bar += dt; const n = Math.floor(N.bar / GO.beat); if (n === was) return; once("groove", () => N.log.push([+N.t.toFixed(1), "beat"]));
    const k = n % 8, has = id => N.loop[id] != null && N.t - N.loop[id] < 14, by = id => { const s = N.S.S[CORDS.findIndex(d => d.id === id)]; s.to = 0.6; s.off = 0.14; sets(id, 0.6); };
    if ((k === 0 || k === 4) && has("clock")) by("clock"); if (k === 2 && has("shutter")) by("shutter"); if (k === 6 && has("snip")) { N.wait = true; N.waited = 0; N.P.wake("snip", 6, false); }
}

/** Her hand on the string she's at: she goes there, takes it, and what the string does her arm does. */
function grips(dt) {
    const s = N.S.S[N.at], strong = N.at === THICK, L = N.L, off = strong ? 0.10 : 0.14, on = goes(s.x - off, GO.stand, 2.1, dt); if (Math.abs(N.p.x - s.x) < 0.3) turn(PI, dt, 16); const pose = strong && Math.abs(N.p.x + off - s.x) < 0.12 && (N.ready || N.phase !== "harp") ? "tughard" : "tug"; if (N.pose !== pose) { N.pose = pose; if (!N.jerked) L.pose(pose, 0.22); }
    L.tug = cl(s.pull) * (N.leans ?? 1); for (const q of N.S.S) q.hand = null; if (on && Math.abs(N.p.x + off - s.x) < 0.06) { L.obj.updateWorldMatrix(true, true); L.socket("propR").getWorldPosition(s.hand = s.hp || (s.hp = new V3())); }
}
/** Lulu goes to (x, z). True when there. */
function goes(x, z, v, dt) { const dx = x - N.p.x, dz = z - N.p.z, d = Math.hypot(dx, dz); if (d < 0.04) { N.v = 0; return true; } const s = Math.min(d, v * dt); N.p.x += dx / d * s; N.p.z += dz / d * s; N.h += wrap(Math.atan2(dx, dz) - N.h) * tau(dt, 9); N.v = v * Math.min(1, d * 4 + 0.2); return false; }
/** x from, to, z from, to: his bench, hers, the machine, the desk. */
const SOLID = [[-2.2, -0.5, 0.05, 0.75], [0.35, 2.05, 0.05, 0.75], [1.62, 2.18, 1.5, 2.0], [-2.75, -1.15, -2.4, -1.45]];
function free(x, z) { x = cl(x, -2.8, 2.75); z = cl(z, -2.2, 2.4); for (const [a, b, c, d] of SOLID) { const r = 0.24; if (x > a - r && x < b + r && z > c - r && z < d + r) { const q = [[a - r - x, 0], [b + r - x, 0], [0, c - r - z], [0, d + r - z]].sort((p, s) => Math.abs(p[0] + p[1]) - Math.abs(s[0] + s[1]))[0]; x += q[0]; z += q[1]; } } return [x, z]; }
/** With the stick, as the picture stands. */
function walks(dt) {
    const mx = input.moveX || 0, my = input.moveY || 0, l = Math.min(1, Math.hypot(mx, my)); if (l < 0.25) return false; N.S.set.camera.getWorldDirection(_a); const a = Math.atan2(_a.x, _a.z) - Math.atan2(mx, my); N.h += wrap(a - N.h) * tau(dt, 9); const [x, z] = free(N.p.x + Math.sin(a) * GO.v * l * dt, N.p.z + Math.cos(a) * GO.v * l * dt); N.v = Math.hypot(x - N.p.x, z - N.p.z) / (dt || 1); N.p.x = x; N.p.z = z; N.auto = false; return true;
}
const MACHINE = [1.62, 1.12], turn = (a, dt, r = 6) => { N.h += wrap(a - N.h) * tau(dt, r); };

function tick(dt, Pr) {
    N.t += dt; N.ht += dt; const S = N.S, L = N.L, use = !!(Pr.interact || Pr.confirm), stick = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3; if (use || stick) N.idle = 0; else N.idle += dt; N.near = null; N.v = 0; let hand = null, mood = "calm", stk = "on"; N.shake = Math.max(0, N.shake - dt * 1.6);
    if (N.phase === "in") {      // in by the glass door; behind it the car, under its lamp
        stk = "off"; S.door = ease(N.t < 0.9 ? 1 - N.t * 0.35 : 1 - (N.t - 0.2) / 1.1); once("door", () => cue("hall.door", () => { noise(0.3, 0.05, 420); tone(180, 0.3, "sine", 0.03, 120); }, false)); if (goes(0.35, 1.25, 1.15, dt) || N.t > 3.2) turn(PI - 0.35, dt, 4); if (N.t > 3.2) { cut("room"); N.phase = "ticket"; N.idle = 0; }
    } else if (N.phase === "ticket") {
        const [mx, mz] = HL.machine; if (N.taking == null) { if (N.idle > GO.alone) N.auto = true; if (!walks(dt) && N.auto && goes(...MACHINE, 1.2, dt)) N.taking = 0; if (N.taking == null && Math.hypot(mx - N.p.x, mz - N.p.z) < 1.05) { N.near = [mx, 1.22, mz]; if (use) N.taking = 0; } else if (use) N.auto = true; if (N.auto) stk = "soft"; }
        else { stk = "off"; N.taking += dt; turn(Math.atan2(mx - N.p.x, mz - N.p.z), dt, 8); const k = ease(N.taking / 0.35) * (1 - ease((N.taking - 1.0) / 0.5)); if (k > 0.02) hand = { x: mx - 0.05, y: 1.17, z: mz - 0.17, w: k }; if (N.taking > 0.45) once("num", () => { cue("hall.ticket", () => { noise(0.05, 0.08, 2400); tone(1318, 0.5, "sine", 0.10, 0, 0.12); }); S.slip.visible = true; rumble(0.1, 0.1, 50); }); if (N.taking > 1.9) { N.phase = "to"; N.ht = 0; N.auto = false; N.idle = 0; } }
    } else if (N.phase === "to") {
        if (!walks(dt)) { if (use || N.idle > GO.alone * 0.5) N.auto = true; if (N.auto) { const { x, z } = N.p, via = z > 1.05 ? [0.0, 0.95] : z > -0.3 && x < 0.3 ? [-0.02, -0.35] : [1.35, GO.stand]; goes(...via, GO.v, dt); } } if (N.auto) stk = "soft"; if (N.p.z < -1.35 && N.p.x > 0.5) { cut("harp"); N.phase = "harp"; N.ht = 0; N.idle = 0; N.at = 0; }
    } else if (N.phase === "harp") {
        stk = "soft"; const mx = input.moveX || 0; if (Math.abs(mx) > 0.45) { if (N.held == null || N.t - N.held > 0.34) { N.held = N.t; N.at = cl(N.at - Math.sign(mx), 0, 4); } } else N.held = null; if (use) { pull(N.at); N.tapped = false; } if (N.phase === "harp") {
            others(dt, N.tapped);
            const s = S.S[N.at]; grips(dt); N.near = [s.x, HL.low - 0.12, s.z]; groove(dt); if (N.wait && (N.waited += dt) > 6) N.wait = false;
            if (!N.ready && N.ht > GO.free) ready(); if (!N.ready && !N.tried.size && N.idle > GO.idle) { ready(); N.lone = true; } if (N.ready) { const q = N.t - N.ready, over = q > GO.more || N.same > 2 && N.ht > GO.most; S.S[THICK].c.hum(cl(0.45 + q * 0.05)); if (over || N.idle > (N.lone ? 1.6 : 7)) N.at = THICK; if ((N.over2 = over ? (N.over2 || 0) + dt : 0) > 1.2 || N.idle > (N.lone ? 3 : 8.2)) if ((N.there = (N.there || 0) + dt) > 1.1) give(); }
        }
        mood = N.face > 0 ? "smile" : "calm";
    } else if (N.phase === "all") {      // everything at once, 38, and across the road a window
        stk = "off"; if (N.ht < 1.3) N.shake = 0.8; grips(dt); N.leans = cl(1 - (N.ht - 2.7) * 1.4); mood = "surprised"; N.look = N.ht > 2.6 && N.ht < 4.9;
        if (N.ht > 0.75) once("cut", () => { cut("red"); N.P.hush(); }); if (N.ht > 1.2) once("38", () => { S.n = 38; N.shake = 1; N.log.push([+N.t.toFixed(1), "38"]); cue("hall.ding", () => { for (const [f, v] of [[587, 0.16], [1175, 0.12], [1760, 0.06], [293.6, 0.12]]) tone(f, 2.4, "sine", v); }, 1); rumble(0.9, 0.6, 500); });
        if (N.ht > 2.4) once("out", () => { cut("across"); for (const q of S.S) if (q.id === "paper") q.up = 1; });          // (the red one has gone up into its eye a little: from now on it would hang across her face)
         if (N.ht > 3.0) once("win", () => { N.win = 0; cue("hall.window", () => tone(220, 0.08, "square", 0.02)); }); if (N.win != null) { N.win += dt; S.window = ease(N.win / 0.18); } if (N.ht > 4.5) once("back", () => cut("hers"));
        if (N.ht > 5.2) { N.phase = "jerk"; N.ht = 0; N.look = false; S.S[THICK].c.wave(0.5, 1); }
    } else if (N.phase === "jerk") {      // …and somebody pulls on the other end
        stk = "off"; const s = S.S[THICK]; grips(dt); mood = "scared"; if (N.ht > 0.42) once("jerk", () => { s.to = -0.24; s.off = 9; N.jerked = true; L.pose("jerked", 0.07); L.feel("surprised"); N.shake = 1.4; N.log.push([+N.t.toFixed(1), "jerk"]); cue("hall.jerk", () => { noise(0.12, 0.2, 240); tone(92, 0.35, "sawtooth", 0.12, 48); }); rumble(1, 0.8, 350); }); if (N.ht > 0.42) N.p.z = lerp(GO.stand, GO.stand + 0.10, ease((N.ht - 0.42) / 0.12));
        if (N.ht > 1.35) once("thirty", () => cut("red")); if (N.ht > 1.75) once("37", () => { S.n = 37; noise(0.03, 0.05, 1700); rumble(0.2, 0.1, 60); }); if (N.ht > 2.65) once("hers", () => cut("hers"));
        if (N.ht > 2.95) once("off", () => { N.off = 0; N.dark = true; cue("hall.out", () => { tone(120, 0.5, "sine", 0.10, 40); noise(0.06, 0.12, 900); }); }); if (N.off != null) { N.off += dt; S.lamp = [N.off < 0.44 ? 0.32 : N.off < 0.7 ? 0.2 : N.off < 1.25 ? 0.09 : 0, N.off < 0.15 ? 0.22 : N.off < 0.28 ? 0.1 : 0, N.off < 0.03 ? 0.22 : 0]; } if (N.ht > 4.6) { N.phase = "dark"; N.ht = 0; N.over = true; }
    } else { stk = "off"; mood = "scared"; turn(PI, dt, 5); }

    // the things themselves
    N.face = Math.max(0, N.face - dt); S.S.forEach((s, i) => { if (s.off > 0 && (s.off -= dt) <= 0) s.to = 0; s.lit = Math.max(0, (s.lit || 0) - dt); s.want = N.phase === "harp" ? (i === N.at || s.lit ? 1 : 0.35) : 0; });
    if (N.snip != null) { N.snip += dt; S.snip = N.snip < 0.09 ? lerp(S.snip, 0.95, tau(dt, 40)) : N.snip < 0.2 ? lerp(S.snip, 0, tau(dt, 60)) : lerp(S.snip, 0.35, tau(dt, 5)); if (N.snip > 1) N.snip = null; } if (N.wait) S.snip = lerp(S.snip, 0.95 + 0.05 * Math.sin(N.t * 9), tau(dt, 14));
    if (N.clock != null) { N.clock += dt; S.clock = N.clock < 0.7 ? cl(N.clock / 0.09) : 1 - cl((N.clock - 0.7) / 0.12); if (N.clock > 0.7 && !N.struck) { N.struck = true; cue("hall.clock", () => tone(700, 0.05, "square", 0.02), false); } if (N.clock > 1) N.clock = null; }
    if (N.shut != null) { N.shut += dt; S.shutter = N.shut < 0.8 ? ease(N.shut / 0.28) : 1 - ease((N.shut - 0.8) / 0.22); if (N.shut > 1.1) N.shut = null; }
    if (N.paper) { N.paper = Math.min(1, N.paper + dt * 0.105); S.paper = N.paper; if (N.phase === "harp") { N.P.wake("paper", 0.2, false); if (N.paper > 0.62) once("stop", () => talk.aside("okaystop")); } if (N.paper >= 1 || N.dark) { N.paper = null; cue("hall.paper", null, false); } }
    if (S.slip.visible) { const m = L.B && L.B.handL; if (N.phase === "harp") S.slip.visible = false; else if (m && (N.phase === "to" || N.taking > 1)) { m.updateWorldMatrix(true, false); S.slip.position.setFromMatrixPosition(m.matrixWorld).y += 0.03; S.slip.rotation.y = N.h + PI; } else S.slip.position.set(HL.machine[0], 1.15, HL.machine[1] - 0.17); }
    if (N.v > 0.2 && (N.step += N.v * dt) > 0.62) { N.step = 0; cue("hall.step", () => { tone(330, 0.03, "triangle", 0.03, 200); noise(0.03, 0.03, 1500); }, cl(N.v / 1.6)); }
    thumbs.stick(stk); thumbs.pedals(false); L.obj.position.set(N.p.x, 0, N.p.z); L.obj.rotation.y = N.h; L.hand = hand; if (hand && L.reachOut) L.reachOut(); if (L.look) L.look(N.look ? _b.copy(S.his.position) : null); L.update(dt, { walk: N.v, talk: talk.speaking() === "lulu", mood });
    { const on = !!SHOTS[N.shot].through; S.glow = on ? 0.65 : 1; if (on) N.warm.position.set(N.p.x + 0.45, 1.85, HL.back - 0.75); else N.warm.position.set(N.p.x + 0.7, 1.9, N.p.z + 1.1); N.warm.intensity = on ? 0.35 + 2.1 * S.lamp[0] / 0.32 : N.shot === "room" ? 1.1 : 0; }          // (in the pictures from behind the wall only the red light would be on her face: red is the edge, the front is warm)
    S.update(dt); N.ears.update({ t: N.t, dark: N.dark ? 1 : 0 }); N.P.tick(dt); lens(dt); const n = N.near; promptAt(n && !talk.speaking() ? glyph("interact") : "", n ? _b.set(...n) : null, S.set.camera, 0);
}

export const COND = { hlnumber: () => !N || (N.taking || 0) > 1 || !["in", "ticket"].includes(N.phase), hlgave: () => !N || !!N.over };
export const ACT = {};
export const PLACES = {};
export const SETS = { hlstrings: { need, enter } };
export const STRINGS = { id: "strings", cut: true, from: { set: "hlstrings" }, steps: [0.9, "hellocity", ["until", "hlnumber"], "fourtwelve", ["until", "hlgave"], "whosthat", 0.6] };
export const BEATS = [STRINGS];
