// features/fivemin/thirtyeight.js — 4.6 THIRTY-EIGHT (chapter 4), state "smBunim": the lobby again (lobbyset.js), the lamps on, and on the left bench, on a cushion of his own, a man of eighty-four with a number. The names of its questions and deeds begin with th….
// Lulu ties his shoe (laces.js): left, right, a loop, round, through. ✋ is one move; he talks in between, and whoever is quicker than his sentence may go ahead. At "Ask me Thursday" her hands stop. Whoever does nothing: he ties it himself, wrong, and says the same.
// Then he goes to the glass door, and there, under the lamp, is the car, and a small head in it.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { ensureModels } from "../../models.js";
import { steady } from "./steady.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { ears, fetchHome } from "./ears.js";
import { cue, promptAt } from "./night.js";
import * as FOLK from "./people.js";
import * as F from "./neighbors.js";
import * as thumbs from "./thumbs.js";
import { faces } from "./guard.js";
import { dressed } from "./uptown.js";
import { gfx } from "../../core/quality.js";
import { shortHall } from "./hallset.js";
import { makeLobby, HL } from "./lobbyset.js";
const V3 = THREE.Vector3, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** him: where he sits (his .obj), facing the number · cush: his cushion · beside: where she stands · door: he at the glass, she next to him · seconds: until she walks by herself, until he ties it himself, until her hands go on by themselves */
export const TH = { him: [-1.35, 0.255], cush: 0.285, beside: [-1.92, -0.78], glass: [-0.12, 2.30], she: [-0.98, 1.92], alone: 4, self: 8, on: 3.2, v: 1.5 };
let N = null; export const now = () => N;
const tall = () => N.S.set.camera.aspect < 1, _a = new V3(), _b = new V3(), CAR = new V3(HL.car[0], HL.y + 1.0, HL.car[1]);
export const need = () => { fetchHome("lobby"); return Promise.all([ensureModels(["lulu"]), F.luluReady(), FOLK.ready("mirel", "bunim", "cushion")]); };
/** From, to, fov; t held upright, w sideways. */
const SHOTS = {
    hall: { t: [[8.78, 1.52, -3.35], [8.30, 1.10, -8.2], 62], w: [[8.95, 1.50, -3.35], [8.25, 1.16, -8.2], 46] },
    come: { t: [[1.05, 1.46, -2.45], [-1.05, 0.86, 0.20], 54], w: [[1.30, 1.45, -2.45], [-0.75, 0.90, 0.35], 42] },
    him: { t: [[-0.62, 1.20, -1.10], [-1.32, 1.24, 0.18], 49], w: [[-0.52, 1.20, -1.15], [-1.12, 1.20, 0.18], 39] },
    over: { t: [[-0.45, 1.78, -2.10], [-1.27, 1.28, 0.18], 40], w: [[-0.50, 1.62, -1.80], [-1.00, 1.16, 0.18], 31] },          // (she's on her knees: over her head)
    stand: { t: [[0.75, 1.46, -2.45], [-1.66, 1.02, -0.20], 60], w: [[0.62, 1.40, -2.05], [-1.42, 1.24, -0.15], 45] },
    two: { t: [[0.72, 1.28, -1.85], [-1.12, 0.74, -0.12], 50], w: [[0.62, 1.22, -1.70], [-0.98, 1.00, -0.02], 45] },
    shoe: { t: [[-0.45, 1.02, 0.34], [-1.28, 0.16, -0.245], 27], w: [[-0.45, 1.02, 0.34], [-1.26, 0.25, -0.27], 20] },          // (from the bench beside him: nothing between the lens and her fingers)
    letter: { t: [[-0.66, 1.86, -1.66], [-1.29, 1.08, 0.10], 46], w: [[-0.55, 1.84, -1.62], [-1.10, 1.04, 0.10], 36] },
    her: { t: [[-2.45, 1.25, 0.55], [-1.00, 0.92, -0.50], 44], w: [[-2.45, 1.06, -0.12], [-1.24, 0.92, -0.64], 40] },
    look: { t: [[-1.05, 1.62, -2.35], [-0.65, 0.90, 3.2], 51], w: [[-0.70, 1.55, -2.35], [-0.30, 0.92, 3.2], 38] },
    out: { t: [[0.72, 1.58, -1.05], [0.10, 0.98, 4.6], 48], w: [[0.86, 1.52, -0.55], [0.02, 1.0, 4.6], 38] },
    face: { t: [[0.35, 1.50, 3.60], [-0.46, 1.26, 2.05], 56], w: [[1.10, 1.44, 2.50], [-0.12, 1.36, 2.22], 38] },
    door: { t: [[1.75, 1.52, 0.10], [-0.62, 1.04, 2.20], 52], w: [[1.40, 1.46, 0.75], [-0.35, 1.12, 2.40], 40] },
};
const cut = (name, sec = 0) => { if (N && name === "two" && !N.knees) name = "stand"; if (N && name === "him" && N.knees) name = "over"; if (!N || N.shot === name) return; N.shot = name; N.snap = !sec; N.glide = sec || 1; faces(N.S.set.camera, ...(["him", "face"].includes(name) ? [N.b] : ["her", "hall"].includes(name) ? [N.L] : [N.b, N.L])); };
function lens(dt) { const c = N.S.set.camera, s = SHOTS[N.shot], [f, t, v] = tall() ? s.t : s.w; _a.set(...f); _b.set(...t); const k = N.snap ? 1 : tau(dt, 2.6 / N.glide); N.c.lerp(_a, k); N.l.lerp(_b, k); N.fov = lerp(N.fov, v, k); N.snap = false; c.position.copy(N.c); c.lookAt(N.l); c.near = 0.06; c.fov = N.fov; c.updateProjectionMatrix(); }

export function enter() {
    HUD.prompt(""); const her = dressed(FOLK.mirel()), S = makeLobby({ back: facts().came === "late", her }), L = F.lulu(), b = FOLK.bunim(), cu = FOLK.cushion(); S.set.scene.add(L.obj, b.obj); S.inn.add(cu); her.feel("calm"); her.pose("sit", 0); cu.position.set(TH.him[0], 0.50, TH.cush); cu.rotation.y = PI + 0.05;
    b.obj.position.set(TH.him[0], 0, TH.him[1]); b.obj.rotation.y = PI; b.pose("puff", 0); b.feel("breath"); S.paper = 1; S.window = 1; S.small = 1; S.n = 37; S.snip = 0.35;
    N = { S, L, b, her, ears: ears("lobby"), t: 0, ht: 0, idle: 0, phase: "hall", way: shortHall(S.set, { low: gfx.tier === "low" }), p: new V3(8.4, 0, -9.2), h: 0, v: 0, step: 0, c: new V3(), l: new V3(), fov: 50, snap: true, glide: 1, done: new Set(), later: [], may: 0, did: 0, busy: false, self: false, auto: false, mood: "calm", bh: PI, bv: 0, bway: null };
    N.way.g.position.set(HL.small[0], 0, HL.back); N.shot = ""; cut("hall"); lens(0); cue("hall.lampson", () => tone(140, 0.4, "sine", 0.05, 190)); steady(S.set.scene, 7); setState("smBunim");
}
registerState("smBunim", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; if (n.tie) n.tie.free(); if (n.way) n.way.dispose(); n.ears.stop(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smBunim", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });
const once = (k, f) => { if (!N.done.has(k)) { N.done.add(k); f(); } }, after = (t, f) => N.later.push([t, f]), wait = t => new Promise(r => after(t, r));
function goes(x, z, v, dt) { const dx = x - N.p.x, dz = z - N.p.z, d = Math.hypot(dx, dz); if (d < 0.05) { N.v = 0; return true; } const s = Math.min(d, v * dt); N.p.x += dx / d * s; N.p.z += dz / d * s; N.h += wrap(Math.atan2(dx, dz) - N.h) * tau(dt, 9); N.v = v * Math.min(1, d * 4 + 0.2); return false; }
const turn = (a, dt, r = 6) => { N.h += wrap(a - N.h) * tau(dt, r); }, at = (x, z) => Math.atan2(x - N.p.x, z - N.p.z);
/** x from, to, z from, to: his bench and his feet, hers, the desk */
const SOLID = [[-2.2, -0.5, -0.32, 0.75], [0.35, 2.05, 0.05, 0.75], [1.62, 2.18, 1.5, 2.0], [-2.75, -1.15, -2.4, -1.45]];
function free(x, z) { x = cl(x, -2.8, 2.75); z = cl(z, -2.2, 2.4); for (const [a, b, c, d] of SOLID) { const r = 0.24; if (x > a - r && x < b + r && z > c - r && z < d + r) { const q = [[a - r - x, 0], [b + r - x, 0], [0, c - r - z], [0, d + r - z]].sort((p, s) => Math.abs(p[0] + p[1]) - Math.abs(s[0] + s[1]))[0]; x += q[0]; z += q[1]; } } return [x, z]; }
function walks(dt) { const mx = input.moveX || 0, my = input.moveY || 0, l = Math.min(1, Math.hypot(mx, my)); if (l < 0.25) return false; N.S.set.camera.getWorldDirection(_a); const a = Math.atan2(_a.x, _a.z) - Math.atan2(mx, my); N.h += wrap(a - N.h) * tau(dt, 9); const [x, z] = free(N.p.x + Math.sin(a) * TH.v * l * dt, N.p.z + Math.cos(a) * TH.v * l * dt); N.v = Math.hypot(x - N.p.x, z - N.p.z) / (dt || 1); N.p.x = x; N.p.z = z; N.auto = false; return true; }
/** He walks: through these places, and then he stands the way he's told. */
const sends = (pts, h, v = 0.92) => new Promise(r => { N.bway = { pts: pts.map(q => [...q]), h, v, r }; });
function hisFeet(dt) { const w = N.bway, o = N.b.obj; N.bv = 0; if (!w) return; if (w.pts.length) { const [x, z] = w.pts[0], dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz), s = Math.min(d, w.v * dt); if (d < 0.05) w.pts.shift(); else { o.position.x += dx / d * s; o.position.z += dz / d * s; N.bh += wrap(Math.atan2(dx, dz) - N.bh) * tau(dt, 5); N.bv = w.v; } } else { N.bh += wrap(w.h - N.bh) * tau(dt, 6); if (Math.abs(wrap(w.h - N.bh)) < 0.05) { N.bh = w.h; N.bway = null; w.r(); } } o.rotation.y = N.bh; }
/** One move at the lace. */
async function moves() { if (N.busy) return; const k = N.did + 1, n = N; N.busy = true; cut("shoe"); cue("hall.lace", () => { noise(0.05, 0.03, 1900); tone(300 + k * 40, 0.05, "triangle", 0.02); }, k); rumble(0.05, 0.12, 60); await n.tie.step(k); if (N !== n) return; N.did = k; N.busy = false; N.idle = 0; N.back = N.t + 0.45; }

function tick(dt, Pr) {
    N.t += dt; N.ht += dt; for (const q of [...N.later]) if ((q[0] -= dt) <= 0) { N.later.splice(N.later.indexOf(q), 1); q[1](); if (!N) return; } const S = N.S, L = N.L, b = N.b, who = talk.speaking(), use = !!(Pr.interact || Pr.confirm), stick = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3; if (use || stick || who) N.idle = who && !use && !stick ? Math.min(N.idle, 0.6) : 0; else N.idle += dt; N.near = null; N.v = 0; let stk = "off";
    if (N.phase === "hall") {      // back up the hall: with the light on it's eleven steps
        N.way.tick(dt); goes(8.4, -3.0, 1.62, dt); if (N.p.z > -4.35) { const w = N.way; N.way = null; w.dispose(); cut("come"); N.phase = "come"; N.ht = 0; N.p.set(2.55, 0, -0.75); N.h = -PI / 2; S.small = 0; }
    } else if (N.phase === "come") {      // to him. (She's there as soon as she's near.)
        stk = "soft"; const [x, z] = TH.beside, d = Math.hypot(TH.him[0] - N.p.x, TH.him[1] - N.p.z); if (!walks(dt)) { if (use || N.idle > TH.alone || N.ht > 14) N.auto = true; if (N.auto) goes(x, z, TH.v, dt); } if (d < 1.35) { N.phase = "by"; N.ht = 0; }
    } else if (N.phase === "by") { if (goes(...TH.beside, 1.3, dt)) turn(at(...TH.him), dt, 7); }
    else if (N.phase === "ask") {      // his shoe
        turn(at(...TH.him), dt, 7); N.near = [TH.him[0] + 0.07, 0.30, TH.him[1] - 0.42]; if (use) { N.phase = "kneel"; kneel(); } else if (N.idle > TH.self) { N.phase = "self"; alone(); }
    } else if (N.phase === "kneel") {
        const more = N.did < N.may && !N.busy; if (more && N.tie) { N.near = [TH.him[0] + 0.07, 0.24, TH.him[1] - 0.46]; if (use || !who && N.idle > TH.on) moves(); } if (N.back && N.t > N.back && !N.busy) { N.back = 0; cut(N.next || "two"); }
    } else if (N.phase === "door") { const w = N.path; if (w && w.length) { if (goes(...w[0], 1.55, dt)) w.shift(); } else turn(at(N.b.obj.position.x + 0.25, N.b.obj.position.z + 0.5), dt, 5); }
    hisFeet(dt); if (N.v > 0.2 && (N.step += N.v * dt) > 0.62) { N.step = 0; cue("hall.step", () => { tone(330, 0.03, "triangle", 0.03, 200); noise(0.03, 0.03, 1500); }, cl(N.v / 1.6)); } if (N.bv > 0.2 && (N.bstep = (N.bstep || 0) + N.bv * dt) > 0.40) { N.bstep = 0; cue("hall.step", () => noise(0.03, 0.02, 900), 0.35); }
    thumbs.stick(stk); thumbs.pedals(false); b.update(dt, { walk: N.bv, talk: who === "bunim" }); if (!N.tie || !N.knees) { L.obj.position.set(N.p.x, 0, N.p.z); L.obj.rotation.y = N.h; } L.update(dt, { walk: N.v, talk: who === "lulu", mood: N.mood }); if (N.tie) N.tie.update(dt); S.update(dt); N.ears.update({ t: N.t, dark: 0 }); lens(dt); const n = N.near; promptAt(n ? glyph("interact") : "", n ? _b.set(...n) : null, S.set.camera, 0);
}
function kneel() { N.mood = "calm"; N.tie = FOLK.laces(N.b, N.L); N.tie.place(); N.knees = true; N.b.pose("lace", 0.5); cue("hall.cushion", null); cut("two"); after(0.55, () => { if (N) N.down = true; }); }
/** He ties it himself. One wouldn't call it a bow. */
async function alone() { N.self = true; N.b.pose("lean", 0.8); N.b.look(null); cut("two", 1.2); const n = N; await wait(2.4); if (N !== n) return; N.b.wear({ loose: false, tied: true }); cue("hall.lace", () => noise(0.05, 0.03, 1700), 2); N.b.pose("sit", 0.8); N.did = 9; N.down = true; }

export const COND = { thhere: () => !N || !["hall", "come"].includes(N.phase), thon: () => !N || N.down && (N.self || N.did >= N.may && !N.busy), thown: () => !!N && N.self };
export const ACT = {
    thpuff: () => { if (N) { N.b.act && N.b.look(N.L.B.head); N.b.feel("itsme"); N.b.pose("thatsme", 0.3); } }, thsorry: () => { cut("two"); N.mood = "sad"; N.L.look(N.b.B.head); N.b.look(N.L.B.head); N.b.feel("hopes"); N.b.pose("sit", 0.6); }, thback: () => { cut("him"); N.b.feel("relieved"); N.b.pose("back", 0.7); N.mood = "calm"; },
    thpat: () => { N.b.feel("kind"); N.b.act("pat"); cue("hall.bench", null); }, thshoe: () => { cut("two"); N.b.look(null); N.b.pose("lace", 0.6); N.L.look(_b.set(TH.him[0] + 0.06, 0.1, TH.him[1] - 0.5).clone()); }, thask: () => { N.phase = "ask"; N.may = 1; N.idle = 0; N.L.look(null); },
    /** k: one more move may be made · next: the picture one comes back to after it */
    thmay: (k, next) => { if (!N) return; N.may = k; N.next = next || "two"; N.idle = Math.min(N.idle, 0); }, thcut: (n, s) => cut(n, s), thfeel: m => N && N.b.feel(m), thlook: w => { if (N) N.b.look(w === "show" ? _b.set(HL.show[0], HL.show[1], HL.back).clone() : w === "lulu" ? N.L.B.head : w === "car" ? CAR : null); },
    thletter: on => { if (!N) return; if (on) { N.b.letter(true); N.b.pose("letter", 0.5); cue("hall.letter", () => noise(0.12, 0.02, 3200)); } else { N.b.letter(false); N.b.pose(N.self || N.did >= 5 ? "sit" : "lace", 0.5); } },
    /** Her hands stay where they are. */
    thstop: () => { N.mood = "surprised"; N.L.look(N.b.B.head); cut(N.self ? "two" : "her", 0); }, thcar: () => { N.L.look(CAR); N.b.look(CAR); N.b.feel("itsme"); N.mood = "happy"; cut("look"); },
    /** Up, and to the glass door; his hair; the cardigan, by one button. */
    thgo: async () => {
        const n = N, b = N.b; if (N.tie) { N.tie.free(); N.tie = null; } N.b.wear({ loose: false, tied: true }); N.p.x = N.knees ? -0.98 : N.p.x; N.p.z = N.knees ? -0.80 : N.p.z; N.knees = false; N.L.pose("stand", 0.45); N.L.look(CAR); N.phase = "door"; N.path = [[-0.30, -0.42], [-0.42, 0.9], TH.she]; cut("two"); b.look(null); cue("hall.cushion", null); await b.rise(1.5); if (N !== n) return; N.bh = b.obj.rotation.y; after(0.8, () => cut("out")); await sends([[-0.55, -0.36], [-0.12, 0.10], TH.glass], 0.04); if (N !== n) return; b.pose("glass", 0.6); b.look(CAR); await wait(1.7); if (N !== n) return;
        cut("face"); b.feel("hopes"); b.pose("hair", 0.4); await wait(2.1); if (N !== n) return; b.pose("button", 0.4); b.look(null); await wait(1.45); if (N !== n) return; b.button("wrong"); await wait(0.45); if (N !== n) return; b.pose("glass", 0.5); b.look(CAR); cut("door");
    },
    thsay: () => { N.b.look(N.L.B.head); N.L.look(N.b.B.head); }, ththurs: () => { N.b.feel("relieved"); N.b.look(null); cut("face"); },
    /** Back to his place, the ticket on his knee. */
    thsits: async () => { const n = N, b = N.b; b.pose("stand", 0.4); b.look(null); cut("come", 0); await sends([[-0.12, 0.10], [-0.55, -0.36], [TH.him[0], TH.him[1] - 0.28]], PI); if (N !== n) return; b.feel("kind"); await b.settle(1.5); if (N !== n) return; N.b.look(_b.set(HL.show[0], HL.show[1], HL.back).clone()); cut("him"); await wait(1.3); },
};
export const PLACES = {}, SETS = { hlbunim: { need, enter } };
const go = (...a) => ["go", ...a], on = ["until", "thon"];
export const BUNIM = { id: "bunim", cut: true, from: { set: "hlbunim" }, steps: [2.0, go("thpuff"), "itsaid38", ["until", "thhere"], go("thsorry"), "thatwasme", go("thback"), "ohnever", go("thpat"), "sitwobbles", go("thshoe"), "yourshoe", go("thask"), on,
    go("thlook", "show"), go("thmay", 2, "him"), "hatstore", "couldsee", on, go("thcut", "him"), go("thmay", 3, "him"), "itcameup", "in1971", go("thlook", "lulu"), "whatdidyoudo", "tiedmyshoe", on,
    go("thcut", "letter"), go("thfeel", "sorry"), go("thletter", true), "aboutaletter", "hermother", go("thmay", 4, "two"), "sincechanukah", go("thletter", false), go("thlook", "lulu"), go("thfeel", "kind"), "whichone", on, go("thcut", "him"), go("thfeel", "hopes"), "awalk", go("thstop"), "redhair", go("thcut", "him"), "fromabottle", go("thcar"), "sheshere", go("thmay", 5, "look"), on, ["do", "thgo"],
    go("thsay"), "whatday", "itswednesday", "shesaidthursday", "almostthursday", go("ththurs"), "sotomorrow", ["do", "thsits"]] };
