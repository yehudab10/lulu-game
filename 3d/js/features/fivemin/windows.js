// features/fivemin/windows.js — 4.4 "FIVE MINUTES": the hall of windows (chapter 4), state "smWin", played on hallset.js. The names of its questions and deeds begin with wi….
// In the dark a string, hand over hand; a window with a sign, then another, and she's passing the ninth. As she comes up to one a lamp goes on behind its shutter, as she passes it says it, behind her it goes out. (Chapter 2 the other way round: here every house has a light on, and nobody opens.)
// The stick up: along the string. Left alone it pulls her on, gently. ✋: she lets go and knocks; after a moment the one behind her answers. The stick back: she lets go, turns round, her telephone lights the way, and wherever she is, after ten steps there's the lobby. The string is where she let go of it.
// Then the walls stop. Windows as far as one can see, all of them say it at once; one bang, and it's black. One lamp, very close, and it speaks with Lulu's voice (facts().came). The string goes under a door.
// Nothing jumps out, no faces, nothing touches her.
import { steady } from "./steady.js";
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import { facts } from "./state.js";
import { ears, hear, fetchHome } from "./ears.js";
import * as FOLK from "./people.js";
import * as P from "./props.js";
import { fade } from "./stage.js";
import { hall, H, at, HAND } from "./hallset.js";
/** The same hall with the lamps on, for 4.6 (strings.js): eleven steps, three windows. */
export { shortHall } from "./hallset.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** v: along the string, by herself / when it pulls · more: whoever leaves it to the string is pulled faster and faster, so much on top · idle: seconds until it pulls · walk: off the string · reach: one hand's way · steps: how far back the lobby is, wherever she is · on, off: how far before a window its lamp goes on, how far behind it out · far: so far into the hall until all of them say it · enough: after so many knocks she passes two windows before there's a hand on one again (whoever knocks at each she comes to never got any farther) */
export const GO = { v: 1.25, pull: 0.5, more: 1.5, idle: 2.6, walk: 1.45, reach: 0.62, steps: 6.3, on: 2.4, off: 2.0, far: 8.0, enough: 3 };
/** How much light goes along behind her on the last stretch, where only the door is lit. */
const BEHIND = 0.5;
const FWD = PI, SX = 0.17;          // (she looks to -z · how far left of the string she goes)
let N = null; export const now = () => N;
const kind = () => ({ with: "with", back: "back" })[facts().came] || "late", SAYS = { late: "backinfive", back: "backinfive", with: "comeon" };
export const need = () => { fetchHome("windows"); return FOLK.ready("lulu"); };

export function enter() {
    HUD.prompt(""); const low = !!ctx.gfx && ctx.gfx.tier === "low", S = hall({ low }), L = FOLK.lulu(), ph = new THREE.Group(); ph.add(P.box(0.070, 0.145, 0.010, "#23262f"), P.box(0.060, 0.128, 0.004, "#bcd4ff", 0, 0, 0.006)); ph.visible = false; S.set.scene.add(L.obj);
    N = { S, L, low, ph, t: 0, ht: 0, phase: "in", p: { x: H.string[0] - SX, z: -0.55 }, h: FWD, v: 0, idle: 0, hand: [0, 0], turn: 0, seen: new Set(), said: new Set(), out: new Set(), lit: 0, back: 0, yaw: FWD, off: { yaw: 0, up: 0 }, cam: new V3(), look: new V3(), snap: true, foot: 0, far: -0.55, log: [], ears: ears("windows"), torch: 0, shake: 0, kind: kind(), knocks: 0, done: new Set(), res: null };
    L.socket("handL").add(ph); ph.position.set(0, 0.07, 0.03); L.feel("calm"); L.pose("stand", 0); string(); grip(true); S.back.position.z = 0; S.U.uBack.value = 0.02; place(); A.setMusic(null); N.behind = new THREE.PointLight("#9db4e6", 0, 4.6, 1.4); S.set.scene.add(N.behind); steady(S.set.scene, 5); setState("smWin");
}
registerState("smWin", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; const n = N; N = null; n.ears.stop(); n.S.dispose(); ctx.view = null; },
    update(dt) { if (N) tick(dt); },
});
addTouchButton({ id: "wiHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!N && ["string", "off"].includes(N.phase) && !!nearest() });

const once = (k, f) => { if (N.done.has(k)) return false; N.done.add(k); if (f) f(); return true; }, phase = k => { N.phase = k; N.ht = 0; N.log.push(k); }, pan = side => side * (Math.cos(N.yaw) < 0 ? 1 : -1) * 0.7;
/** Without the sounds: the small tones that stand in for them. */
const snd = (cue, f, ...a) => { const r = hear(cue, ...a); if (r === false && f) f(); return r; };
/** The window she'd knock at: beside her, before the walls stop. */
function nearest() { const n = N; if (n.knocks >= GO.enough && n.p.z > (n.past ?? 0)) return null; let b = null, d = 1.55; for (let i = 0; i < H.n; i++) { const w = at(i); if (w.z > n.S.U.uBack.value - 0.8) continue; const e = Math.abs(w.z - n.p.z) + (n.last === i ? 0.4 : 0); if (e < d) { d = e; b = i; } } return n.opened ? null : b == null ? null : { i: b }; }
/** Where the string goes: from behind the counter through the little door, and on. When there's a door at the end, down and under it. */
function string() { const [x, y] = H.string, pts = [], z0 = N.S.back.position.z; pts.push([x + 0.5, y - 0.05, z0 + 1.6], [x + 0.10, y, z0 + 0.4]); const to = N.door != null ? N.door + 1.5 : -150; for (let z = z0 - 0.6; z > to; z -= N.door != null ? 0.8 : 2.6) pts.push([x, y - 0.018 * Math.abs(Math.sin(z * 0.6)), z]); if (N.door != null) pts.push([x, y - 0.06, N.door + 1.4], [x * 0.8, 0.52, N.door + 0.62], [x * 0.5, 0.06, N.door + 0.16], [x * 0.45, 0.014, N.door - 0.12]); N.S.rope(pts); }

// ── her hands on it ──
/** One hand after the other: each holds on where it is until she has gone past it, then it reaches ahead. */
function grip(first) { const z = N.p.z; if (first) { N.hand = [z - 0.34, z - 0.10]; N.turn = 0; } }
function hands(dt, on) {
    const L = N.L, [sx, sy] = H.string, z = N.p.z; N.on = lerp(N.on || 0, on ? 1 : 0, tau(dt, on ? 7 : 5)); if (N.on < 0.02 && !on) { L.hand = L.hand2 = null; return; }
    for (let k = 0; k < 2; k++) if (!N.move && N.hand[k] > z + 0.02 && on) { N.move = { k, t: 0, a: N.hand[k], b: z - 0.50 }; }
    if (N.move) { const m = N.move; m.t += dt / 0.24; m.b = Math.min(m.b, z - 0.42); N.hand[m.k] = lerp(m.a, m.b, ease(m.t)); if (m.t >= 1) { N.move = null; N.pulls = (N.pulls || 0) + 1; snd("windows.string", () => noise(0.05, 0.035, 900)); rumble(0.05, 0.14, 24); } }
    const h = k => ({ x: sx - 0.01, y: sy + (N.move && N.move.k === k ? 0.09 * Math.sin(PI * cl(N.move.t)) : 0), z: N.hand[k], w: N.on, left: k === 1 }); L.hand = h(0); L.hand2 = h(1);
}
function lets() { if (N.phase !== "string") return; snd("windows.letgo", () => tone(150, 0.12, "triangle", 0.06, 90)); N.left = N.p.z; }
function finds() { phase("string"); N.idle = 0; N.move = null; N.hand = [N.p.z - 0.34, N.p.z - 0.10]; snd("windows.find", () => tone(180, 0.09, "triangle", 0.06, 220)); rumble(0.1, 0.25, 40); }
/** She turns round: the wall with the little door is ten steps behind her, wherever she has got to. (She's looking the other way: nobody sees it come.) */
function behind() { const z = Math.min(0, N.p.z + GO.steps); if (z < N.S.back.position.z - 0.4) { N.S.back.position.z = z; N.S.U.uBack.value = z + 0.02; string(); } }

function walk(dt, x, y, l) {          // (free: the stick is what one sees)
    const n = N, q = Math.atan2(-x, y); if (l <= 0.15) n.ref = null; else if (!n.ref || Math.abs(wrap(q - n.ref.q)) > 1.1) n.ref = { q, yaw: n.yaw };          // (as long as she keeps pushing one way she goes that way, however the picture turns meanwhile)
    const a = l > 0.15 ? wrap(n.ref.yaw + q) : n.h, to = l > 0.15 ? GO.walk * Math.min(1, l * 1.1) : 0; n.v = lerp(n.v, to, tau(dt, 6)); n.h += wrap(a - n.h) * tau(dt, 7); const p = n.p; p.x += Math.sin(n.h) * n.v * dt; p.z += Math.cos(n.h) * n.v * dt;
    const b = n.S.back.position.z, w = H.door[0] - 0.20; if (p.z > b - 0.22) { if (p.z < b + 0.34) p.x = cl(p.x, -w, w); p.z = Math.min(p.z, b + 1.32); p.x = cl(p.x, -1.9, 1.9); } else p.x = cl(p.x, -H.half + 0.62, H.half - 0.62); if (!n.opened) p.z = Math.max(p.z, H.mouth + 0.6);
}
function feet(dt) { const n = N, d = n.v * dt; n.foot += d; if (n.foot > 0.56) { n.foot = 0; if (!n.S.quiet) snd("windows.step", () => noise(0.05, 0.03, 420)); } }

const PH = {
    in(dt) { N.v = 0; hands(dt, true); if (N.ht > 0.5) once("door", () => snd("windows.door", () => noise(0.2, 0.06, 300))); if (N.ht > 1.9) { phase("string"); N.idle = 1; } },
    string(dt, x, y, l, use) {
        const n = N, up = l > 0.25 && y > -0.35 * l; if (use && !n.opened) { const w = nearest(); if (w) { lets(); return knock(w.i); } }
        n.backs = l > 0.45 && y < -0.6 * l && !n.opened ? (n.backs || 0) + dt : 0; if (n.backs > 0.22) { n.backs = 0; lets(); behind(); phase("off"); n.ref = { q: Math.atan2(-x, y), yaw: FWD }; return; }
        n.idle = up ? 0 : n.idle + dt; let v = up ? GO.v * cl(l * 1.15, 0.4, 1) : 0; if (n.idle > GO.idle) { const q = (n.idle - GO.idle) % 1.5; if (q < dt + 1e-4) { snd("windows.tug", () => tone(120, 0.1, "triangle", 0.05, 95)); rumble(0.18, 0.1, 60); } n.tow = (n.tow || 0) + dt; const m = GO.more * cl((n.tow - 4) / 7); v = GO.pull * (1 + m) * (1.5 - (1.5 - 0.35 * m) * ease((q - 0.75) / 0.6)) + 0.04; }          // (it pulls: a hand's breadth at a time)
        n.v = lerp(n.v, v, tau(dt, 7)); n.p.z -= n.v * dt; n.p.x = lerp(n.p.x, H.string[0] - SX, tau(dt, 5)); n.h += wrap(FWD - 0.10 - n.h) * tau(dt, 6); hands(dt, true);
        if (n.door != null) { if (n.p.z < n.door + 3.2) once("crack", () => snd("windows.crack", () => noise(0.3, 0.03, 500))); if (n.p.z < n.door + 1.02) { n.p.z = n.door + 1.02; n.v = 0; phase("door"); } }
        else if (n.p.z < H.mouth + 1.2) opens(); if (n.opened && n.door == null && n.p.z < H.mouth - GO.far) all();
    },
    off(dt, x, y, l, use) {
        const n = N; hands(dt, false); walk(dt, x, y, l); n.idle = l > 0.15 ? 0 : n.idle + dt; const near = Math.abs(n.p.x - H.string[0]) < 0.62, fwd = Math.cos(wrap(n.h - FWD)) > 0.6; if (n.p.z > n.S.back.position.z + 0.5) once("lobby");
        if (use) { const w = nearest(); if (w) return knock(w.i); if (near && n.p.z < n.S.back.position.z - 0.2) return finds(); }
        if (near && fwd && l > 0.25 && n.ht > 0.9 && n.p.z < n.S.back.position.z - 0.35) return finds(); if (n.idle > 5) { const dx = H.string[0] - SX - n.p.x, b = n.S.back.position.z, z = n.p.z > b - 0.6 ? b - 0.8 : n.p.z, inn = n.p.z > b - 0.3 ? 0 - n.p.x : dx, dz = z - n.p.z, d = Math.hypot(inn, dz); if (d < 0.10 && n.p.z < b - 0.35) return finds(); n.v = lerp(n.v, 1.0, tau(dt, 4)); n.h += wrap(Math.atan2(inn, dz) - n.h) * tau(dt, 6); n.p.x += inn / (d || 1) * dt; n.p.z += dz / (d || 1) * dt; }
    },
    knock(dt, x, y, l) {
        const n = N, K = n.K, w = at(K.i), to = w.side * 0.52, hx = w.side * PI / 2; hands(dt, false); n.v = 0;
        if (!K.hit) { n.p.x = lerp(n.p.x, to, tau(dt, 5)); n.p.z = lerp(n.p.z, w.z + 0.10, tau(dt, 4)); n.h += wrap(hx - n.h) * tau(dt, 8); const k = ease((n.ht - 0.45) / 0.35), r = n.ht > 0.95 ? 0.05 * Math.sin((n.ht - 0.95) * 26) * Math.exp(-(n.ht - 0.95) * 6) : 0; n.L.hand = { x: w.x - w.side * (0.10 + 0.03 * (1 - k)) - w.side * Math.abs(r), y: 1.36, z: w.z + 0.02, w: k, left: false };
            if (n.ht > 0.95) { K.hit = n.ht; n.knocks++; snd("windows.knock", () => tone(210, 0.05, "square", 0.10, 120), pan(w.side)); rumble(0.3, 0.5, 35); n.S.lamp(K.i, 0); n.S.sign(K.i, n.S.get(K.i, 0) * 0.55); n.quietT = 2; if (once("anybody")) { K.ask = true; } } return; }
        const t = n.ht - K.hit; if (n.L.hand) { n.L.hand.w = cl(1 - (t - 0.5) * 3); if (n.L.hand.w <= 0) n.L.hand = null; } if (K.ask === true && t > 0.9) { K.ask = 1; talk.say("anybodyin").then(() => { if (K) K.ask = 2; }); }
        const go = K.ask ? K.ask === 2 : t > 1.35; if (go && !K.ans) { K.ans = t; const o = K.j, q = at(o); n.S.lamp(o, 1); n.S.sign(o, 1); n.out.delete(o); n.ansT = 3.2; n.ansI = o; says(o, q); n.L.look(new V3(q.x, 1.6, q.z)); }
        if (K.ans) { const q = at(K.j), u = t - K.ans; if (u > 0.25) n.h += wrap(Math.atan2(q.x - n.p.x, q.z - n.p.z) - n.h) * tau(dt, 4.5); if (u > 1.5 && (l > 0.25 || u > 2.6)) { n.L.look(null); if (l > 0.25 && y < -0.5 * l) { behind(); phase("off"); n.ref = { q: Math.atan2(-x, y), yaw: FWD }; } else { phase("back"); } } }
    },
    back(dt) { const n = N, dx = H.string[0] - SX - n.p.x; n.v = lerp(n.v, 0.9, tau(dt, 6)); n.p.x += Math.sign(dx) * Math.min(Math.abs(dx), 0.9 * dt); n.h += wrap(FWD - n.h) * tau(dt, 7); hands(dt, false); if (Math.abs(dx) < 0.06 && n.ht > 0.35) finds(); },
    // everybody says it, and nobody; she only stands there
    all(dt, x, y, l) {
        const n = N, S = n.S, T = n.T, t = n.ht; n.v = lerp(n.v, 0, tau(dt, 5)); n.p.z -= n.v * dt; hands(dt, t < T.shut); n.off.yaw = lerp(n.off.yaw, l > 0.2 ? -x * 1.0 : 0, tau(dt, 1.8)); n.off.up = lerp(n.off.up, l > 0.2 ? y * 0.45 : 0, tau(dt, 1.8)); if (t > 0.5) once("allsay", () => says(-1)); if (t > 1.2) once("up", () => { n.L.pose("stand", 0.4); n.L.feel("surprised"); n.L.look(new V3(-1.2, 7.5, n.p.z - 9)); });
        S.U.uShut.value = ease((t - T.fall) / (T.shut - T.fall)); if (t >= T.shut) { if (once("bang")) { S.U.uAll.value = 0; S.quiet = true; n.dark = 1; S.gone(); n.shake = 1; rumble(1, 1, 260); n.L.act("gasp"); if (T.own) { noise(0.35, 0.5, 260); tone(58, 0.5, "sine", 0.5, 34); } n.L.look(null); } }
        if (t >= T.dark) last();
    },
    last(dt) {          // first only the window, close, and its crack of light: her voice comes out of it. Then her face, and nothing for two seconds. Then what this one does
        const n = N, S = n.S, t = n.ht, K = n.kind, T = n.Z, i = S.N, shot = t > T.face && t < T.win ? "face" : "win"; if (n.shot !== shot) { n.shot = shot; n.shot0 = t; n.snap = true; n.fov = 0; } hands(dt, t > T.end - 0.5); const f = t < 0.1 ? 0 : t < 0.18 ? 0.6 : t < 0.36 ? 0.08 : t < 0.5 ? 0.8 : 1; if (!n.shutting) S.lamp(i, f); n.h += wrap(n.h0 - n.h) * tau(dt, 3.2); once("turns", () => { n.L.look(new V3(S.at.x, 1.35, S.at.z)); n.L.feel({ wide: 0.6, browL: 0.35, browR: 0.35, sad: 0.35, press: 0.12 }); });          // (she listens: her mouth is shut)
        if (t > T.say) once("says", () => talk.show(SAYS[K], T.back ? T.face - T.say - 0.1 : T.secs, "tape")); if (K === "back") { if (t > T.back) once("imback", () => talk.show("imbackhere", 1.3, "tape")); if (t > T.up) { if (once("goesup")) S.show(); S.open(i, lerp(HAND, 1, ease((t - T.up) / 1.2))); } }
        if (K === "late" && t > T.win + 0.35) { if (once("shutlast")) { n.shutting = true; snd("windows.lastshut", () => noise(0.2, 0.08, 280), pan(S.at.side)); } const k = ease((t - T.win - 0.35) / 0.7); S.open(i, HAND * (1 - k)); S.lamp(i, 1 - k * 0.995); }
        if (t > T.end) { n.L.look(null); n.L.feel("calm"); S.quiet = false; n.snap = true; n.fov = 0; S.sign(i, n.shutting ? 0 : 0.10); finds(); }
    },
    door(dt) { const n = N; hands(dt, n.ht < 0.5); if (n.ht > 0.35) { once("open", () => { n.L.look(null); }); const k = ease((n.ht - 0.35) / 0.5); if (n.ht < 1.6) n.L.hand = { x: 0.33, y: 1.02, z: n.door + 0.07, w: k, left: false }; } if (n.ht > 1.1) { n.S.end.hinge.rotation.y = 0.5 * ease((n.ht - 1.1) / 0.9); if (once("white")) fade(1, 0.9, "#f0b566").then(() => fade(1, 0.35, "#000")).then(() => { if (N && N.res) N.res(); }); } },
};
/** A window says it. The tape is in ears.js; the words are up the first time, and when she has asked. */
function says(i, w) { const n = N, heard = i < 0 ? false : hear("windows.voice", pan(w.side), Math.max(0.6, Math.hypot(w.x - n.p.x, w.z - n.p.z))); const v = !n.said.size || n.phase === "knock" || i < 0; if (i >= 0) n.said.add(i); if (v) { if (heard || i < 0) talk.show("tapefive", i < 0 ? 3.2 : 1.7); else talk.say("tapefive"); } n.times = (n.times || 0) + 1; }
function knock(i) { const n = N, o = i + 1 < H.n ? i + 1 : i - 1; n.K = { i, j: cl(o, 0, H.n - 1) }; n.last = i; n.past = at(i).z - H.gap * 2.5; phase("knock"); n.L.pose("stand", 0.3); n.idle = 0; }

/** The walls stop. From in front of her to as far as one can see, lamp after lamp. */
function opens() { const n = N; if (n.opened) return; n.opened = true; n.S.U.uOpen.value = 0; n.log.push("opens"); snd("windows.opens", () => noise(1.2, 0.05, 700)); n.L.feel("surprised"); }
function all() { const T = hear("windows.all"); phase("all"); N.T = T && T.shut ? T : { fall: 9.25, shut: 9.7, dark: 12.8, own: !T }; }
/** Black. One is open, very close: beside her; and further on a door, and light under it. The rest of the hall is gone. */
function last() {
    const n = N, S = n.S, side = -1, z = n.p.z - 1.15; S.last(-1.22, z, side); S.open(S.N, HAND); n.door = n.p.z - 6.6; S.end.position.set(0, 0, n.door); S.end.visible = true; string(); S.U.uAll.value = 1; S.U.uOpen.value = -1; phase("last"); n.h0 = Math.atan2(S.at.x - n.p.x, S.at.z - n.p.z); n.off.yaw = n.off.up = 0; n.snap = true; n.dark = 0;
    const r = hear("windows.last", n.kind, pan(side)), d = { late: { secs: 2.44 }, with: { secs: 2.95 }, back: { door: 3.56, back: 4.61, up: 5.82, secs: 5.97 } }[n.kind], T = n.Z = { ...(r && r.secs ? r : d), say: 0.45 }; T.face = n.kind === "late" ? T.secs + 0.45 : n.kind === "with" ? T.secs + 0.35 : 2.7; T.win = n.kind === "late" ? T.face + 2.3 : n.kind === "with" ? 99 : T.up - 0.35; T.end = n.kind === "back" ? T.up + 3.2 : n.kind === "late" ? T.win + 1.9 : T.face + 2.3; n.shot = "";
}

function lamps(dt) {
    const n = N, S = n.S, z = n.p.z; if (n.phase === "last" || n.door != null) { const i = S.N; if (n.door != null && n.phase !== "last" && n.kind === "with" && S.at && z < S.at.z - 1.9) once("lastoff", () => { snd("windows.lampoff", null, pan(-1)); n.gone = 1; }); if (n.gone) S.lamp(i, Math.max(0, S.get(i, 1) - dt * 9)), S.sign(i, Math.max(0, S.get(i, 0) - dt * 3)); return; }
    if (n.T && n.phase === "all") return; if (n.ansT > 0) n.ansT -= dt; n.far = Math.min(n.far, z); const seen = 1 + Math.floor(cl((-n.far - 0.2) / H.gap, 0, 99)); n.lit = Math.min(H.n, 1 + Math.floor(seen * 1.5));          // (one, then three; when she's at the ninth the row goes on as far as one can see)
    for (let i = 0; i < H.n; i++) {
        const w = at(i), d = z - w.z, ans = n.ansT > 0 && n.ansI === i, K = n.phase === "knock" && n.K.i === i && n.K.hit, on = ans || !K && d < GO.on && d > -GO.off, was = S.get(i, 1); if (i < n.lit && !(n.lit > 1 && i === n.lit - 1 && n.ht < 0)) S.sign(i, lerp(S.get(i, 0), K ? 0.5 : d < -GO.off ? 0.42 : 1, tau(dt, i ? 1.6 : 3)));
        if (on && !n.seen.has(i)) { n.seen.add(i); n.at = n.t; if (i || n.t > 1) snd("windows.lamp", () => tone(1200, 0.03, "square", 0.02, 900), pan(w.side)); } if (!on && n.seen.has(i) && was > 0.5 && !K) { n.seen.delete(i); snd("windows.lampoff", null, pan(w.side)); }
        const c = on ? 1 : 0; S.lamp(i, lerp(was, on && Math.sin(n.t * 61 + i * 9) * Math.sin(n.t * 23 + i) > 0.35 + (was - 0.4) * 2 ? 0.15 : c, tau(dt, on ? 9 : 14)));
        if (n.phase === "string" && d < 0.35 && d > -0.6 && !n.said.has(i) && !n.opened) says(i, w);
    }
}
/** Where one looks from: behind her, a little to the left, the string on the right. When the walls stop, lower and further back; for the last window from across it, then from beside it at her. Off the string it goes round with her. */
const S0 = n => n.door + 6.6, _w = new V3(), V = (x, y, z) => _w.set(x, y, z);
function place(dt = 0) {
    const n = N, p = n.p, tall = ctx.camera.aspect < 1, cam = n.S.set.camera, ph = n.phase; let e, l, fov = tall ? 62 : 46, r = 4;
    if (ph === "last") {
        const w = n.S.at, u = n.ht - (n.shot0 || 0); if (n.shot === "face") { n.L.obj.updateWorldMatrix(true, true); const q = n.L.socket("head").getWorldPosition(new V3()), a = Math.atan2(w.x - p.x, w.z - p.z) + 0.42, d = 1.22 - 0.02 * u; e = new V3(q.x + Math.sin(a) * d, q.y + 0.02, q.z + Math.cos(a) * d); l = new V3(q.x, q.y + (tall ? 0.07 : 0.15), q.z); fov = tall ? 50 : 38; }          // (between her and the window: what light there is comes from there)
        // (the little room: a little from above and from the side, a chair is a chair)
        else { const k = 0.09 * Math.min(4, u); e = new V3(w.x + (tall ? 2.95 : 2.45) - k, 1.50, w.z); l = new V3(w.x, tall ? 1.06 : 1.36, w.z); fov = tall ? 50 : 27; if (n.kind === "back" && n.ht > n.Z.win) { const q = ease((n.ht - n.Z.up) / 2.2); e.lerp(V(w.x + (tall ? 2.05 : 1.95), 1.98, w.z + 0.50), q); l.lerp(V(w.x - 0.3, tall ? 1.18 : 1.36, w.z - 0.03), q); } } r = 30; n.fov = fov;
    }
    else if (ph === "door") { e = new V3(p.x - (tall ? 0.62 : 1.15), 1.62, p.z + 2.15); l = new V3(0.05, 0.95, n.door); r = 2; }
    else if (n.opened && n.door == null) { const k = ease((H.mouth + 1.0 - p.z) / 5.5), y = n.off.yaw, d = lerp(2.45, tall ? 4.6 : 4.0, k); e = new V3(p.x - lerp(0.36, 0.7, k) + Math.sin(y) * d, lerp(1.66, 0.95, k), p.z + Math.cos(y) * d); l = new V3(p.x + lerp(-0.05, 0.25, k) - Math.sin(y) * 4, lerp(1.14, tall ? 3.7 : 2.55, k) + n.off.up * 4, p.z - Math.cos(y) * 4 + 0.2); fov = lerp(fov, tall ? 76 : 58, k); r = 1.6; }
    else { const y = n.yaw, s = Math.sin(y), c = Math.cos(y), d = tall ? 3.15 : 2.35, inn = ph === "knock" ? 1 : 0; e = new V3(p.x * (inn ? 0.4 : 0.55) - s * d + c * (tall ? 0.62 : 0.50), tall ? 1.78 : 1.66, p.z - c * d - s * 0.30); l = new V3(p.x * 0.8 + s * 2.6, 1.10, p.z + c * 2.6); if (inn && n.K) { const w = at(n.K.i); l.set(lerp(p.x, w.x, 0.35), 1.24, p.z - 0.55); } { const b = n.S.back.position.z, k = ph === "off" ? ease((p.z - b + 1.5) / 1.3) * cl(c) : 0; if (k > 0) { e.lerp(V(p.x * 0.5 + 0.16, 1.62, Math.min(b - 0.55, p.z - 1.5)), k); l.lerp(V(p.x * 0.4 - 0.05, 1.32, b + 3), k); } } if (n.door != null) e.x = p.x - (tall ? 0.55 : 0.95); e.x = cl(e.x, -H.half + 0.66, H.half - 0.66); r = ph === "off" ? 5 : 3.2; }
    const q = n.snap ? 1 : tau(dt, r); n.snap = false; n.cam.lerp(e, q); n.look.lerp(l, q); n.shake *= Math.exp(-dt * 7); cam.position.copy(n.cam); if (n.shake > 0.01) cam.position.y += 0.03 * n.shake * Math.sin(n.t * 60); cam.lookAt(n.look); n.fov = n.fov ? lerp(n.fov, fov, tau(dt, 1.6)) : fov; if (Math.abs(cam.fov - n.fov) > 0.02) { cam.fov = n.fov; cam.updateProjectionMatrix(); }
}
function tick(dt) {
    const n = N, S = n.S, L = n.L; n.t += dt; n.ht += dt; const x = input.moveX || 0, y = -(input.moveY || 0), l = Math.hypot(x, y), use = input.pressed.interact || input.pressed.confirm; if (use) input.pressed.interact = input.pressed.confirm = false;
    PH[n.phase](dt, x, y, l, use); if (!N) return; feet(dt); if (n.opened && n.phase !== "last" && n.door == null) S.U.uOpen.value += dt;
    const free = n.phase === "off"; n.yaw += wrap((free ? n.h : FWD) - n.yaw) * tau(dt, free ? 2.2 : 3); if (free && Math.abs(wrap(n.h - n.yaw)) > 2.6) n.yaw += 1.6 * dt;
    lamps(dt); S.glow(n.p, n.t);
    // (her telephone: on as soon as she has both hands free and it's dark)
    n.torch = lerp(n.torch, free ? 1 : 0, tau(dt, free ? 5 : 8)); n.ph.visible = n.torch > 0.15; const tx = n.p.x + Math.cos(n.h) * 0.18 + Math.sin(n.h) * 0.3, tz = n.p.z - Math.sin(n.h) * 0.18 + Math.cos(n.h) * 0.3; S.U.uTorch.value.set(tx, 1.12, tz, 1.5 * n.torch); S.U.uTorchTo.value.set(Math.sin(n.h), -0.28, Math.cos(n.h)).normalize(); S.torch.position.set(tx, 1.12, tz); S.torch.target.position.set(tx + Math.sin(n.h) * 3, 0.3, tz + Math.cos(n.h) * 3); S.torch.intensity = 5 * n.torch; if (free) L.hand2 = { x: tx, y: 1.10, z: tz, w: n.torch, left: true };
    const b = S.back.position.z, rd = cl(1 - (b - n.p.z) / 9) * (n.opened ? 0 : 1); S.U.uRed.value.set(-0.5, 2.1, b + 2.2, 1.1 * rd); S.red.position.set(-0.5, 2.1, b + 2.1); S.red.intensity = 5 * rd; { const inn = n.p.z > b + 0.1; S.back.visible = !n.opened && (inn || n.phase === "off" && n.S.set.camera.position.z < b); for (const q of S.back.near) q.visible = inn; }
    const all = n.dark ? 0 : 1; n.amb = lerp(n.amb == null ? 1 : n.amb, all, all ? tau(dt, 1.2) : 1); S.U.uAmb.value = n.amb; { const k = n.opened && n.door == null ? ease(S.U.uOpen.value / 4) : 0; S.dim.intensity = (0.34 + 0.8 * k) * n.amb; S.dim.color.setRGB(0.21 + 0.79 * k, 0.29 + 0.28 * k, 0.58 - 0.40 * k); S.dim.groundColor.setRGB(0.023 + 0.25 * k, 0.014 + 0.12 * k, 0.009 + 0.04 * k); for (const q of S.rims) q.intensity = 3.4 * k * n.amb; } L.obj.visible = !n.dark || n.phase !== "all";
    if (n.door != null) { const d = n.p.z - n.door, k = ease((S.at && n.p.z < S.at.z + 0.4 ? 1 : 0.25) * 1.0); n.ck = lerp(n.ck || 0, k, tau(dt, 1.2)); S.end.spill.value = n.ck; S.end.l.intensity = 1.5 * n.ck + (n.phase === "door" ? 6 * ease((n.ht - 1.1) / 0.9) : 0); void d; }
    const sway = n.phase === "string" && n.idle > GO.idle ? 0.02 * Math.sin(n.t * 4) : 0; L.obj.position.set(n.p.x, 0, n.p.z); L.obj.rotation.set(sway, n.h, 0); L.update(dt, { walk: n.v > 0.08 ? n.v : 0, talk: talk.speaking() === "lulu" && n.phase !== "last" });
    let near = 0, side = 0; for (let i = 0; i < H.n; i++) if (S.get(i, 1) > 0.4) { const w = at(i), d = Math.hypot(w.x - n.p.x, w.z - n.p.z), k = cl((4 - d) / 2.9); if (k > near) { near = k; side = w.side; } } if (S.at && S.get(S.N, 1) > 0.4) { near = cl((4 - Math.hypot(S.at.x - n.p.x, S.at.z - n.p.z)) / 2.9); side = S.at.side; }
    thumbs.stick(n.phase === "off" ? "on" : n.phase === "string" ? (n.opened && n.idle > 0.6 ? "soft" : "on") : n.phase === "all" ? "soft" : "off");
    n.ears.update({ t: n.t, near, pan: pan(side), open: n.opened && n.door == null ? cl(S.U.uOpen.value / 4) : 0, on: near > 0 ? 1 : 0 }); place(dt);
    // behind the last window the only light is under the door before her: from behind she was a black spot. A little of the night goes along between her and the lens (1.1 has the same: night.js › INDOORS), so that one sees whose hair that is, and the hall stays dark
    { const q = n.behind, c = S.set.camera.position, k = n.door != null && (n.phase === "string" || n.phase === "door") ? BEHIND : 0; q.intensity = k ? lerp(q.intensity, k, tau(dt, 2)) : 0; q.position.set(lerp(n.p.x, c.x, 0.6), 1.95, lerp(n.p.z, c.z, 0.6)); }
}

export const COND = { wiin: () => !!N };
export const ACT = { wigo: () => new Promise(res => { if (!N) return res(); N.res = res; }) };
export const PLACES = {};
export const SETS = { windows: { need, enter } };
export const BEATS = [{ id: "windows", cut: true, from: { set: "windows" }, steps: [["do", "wigo"]] }];
