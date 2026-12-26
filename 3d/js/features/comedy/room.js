// features/comedy/room.js — 🥔🎤 THE POTATO CELLAR: a real cellar under the square. Brick, a stool, a microphone, fourteen people at small tables, sacks of potatoes
// that were there first. The evening goes on by the clock (show.js); she sits, she drinks (two, it's a minimum), she laughs, she shouts, and she can go up herself.
import * as THREE from "three";
import { ctx, css, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { input } from "../../input.js";
import { heal } from "../../core/driving.js";
import { dissolve } from "../../core/transition.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { payCareer } from "../careers/engine.js";
import { kit, shell, sign, crowd, _m, q3, _v, _s, _dp } from "../wallst/kit.js";
import { Caption, ICON } from "../broadway/watch.js";
import { Play, auto } from "../broadway/play.js";
import { babble, applause, crowdLaugh, SFX } from "../broadway/sound.js";
import { secs } from "../timessq/state.js";
import { ROOM, NAME, BAR, COMICS, MC, PERL, HERS, STYLE, HAND, QUIET } from "./data.js";
import * as W from "./show.js";
import { MIC } from "./pay.js";

const RM = { W: 10.4, D: 12.4, H: 3.3 }, ST = { x: 0, z: 4.45, y: 0.36 }, SEATS = [[0.15, -0.55], [-1.35, -0.75], [1.65, -0.75], [0.15, -2.15]];
kit("potato_kit", RM.D); SHARED[ROOM] = () => "potato";
export const S = store("comedy", { n: 0, best: 0, kills: 0, day: "", used: {}, drinks: 0, i: 0 });
export const R = { rt: null, err: null, s: null };          // s: tests + pictures hold the clock there
const now = () => (R.s != null ? R.s : secs()), pick = a => a[(S.i = (S.i | 0) + 1) % a.length], fail = (w, e) => { if (!R.err) R.err = w + ": " + String((e && e.stack) || e).slice(0, 500); console.error("[comedy]", w, e); };
const mates = () => (ctx.together && ctx.together.mates ? ctx.together.mates() : []);
const CAST = Object.fromEntries([...COMICS, MC, { id: "crowd", name: "Somebody in the dark", ink: "#FFAB91", voice: { f: 170, size: 1 } }].map(c => [c.id, c]));
const HER = { f: 300, size: 1.2 };
/** Today's worn jokes. */
const used = () => { const d = new Date().toDateString(); if (S.day !== d) { S.day = d; S.used = {}; } return S.used; };

css("comedy", `
#cmActs { position: fixed; z-index: 7; display: flex; gap: 8px; right: calc(max(12px, env(safe-area-inset-right)) + 4px); bottom: max(12px, env(safe-area-inset-bottom)); flex-direction: column; opacity: 0; transition: opacity .25s; pointer-events: none; }
#cmActs.on { opacity: 1; } #cmActs.on button { pointer-events: auto; } #cmActs button { width: 56px; height: 56px; border-radius: 50%; border: 3px solid #2B1B2E; background: #FFF3DC; padding: 0; display: grid; place-items: center; box-shadow: 0 3px 0 #2B1B2E; transition: transform .1s, background .15s; cursor: pointer; }
#cmActs svg { width: 66%; height: 66%; } #cmActs button:active, #cmActs button.down { transform: translateY(3px) scale(.94); box-shadow: 0 0 0 #2B1B2E; } #cmActs button.sel { background: #FFD54F; }
@media (orientation: portrait) { #cmActs { flex-direction: row; right: auto; left: 50%; transform: translateX(-50%); bottom: calc(max(14px, env(safe-area-inset-bottom)) + 4px); } } body.tv #cmActs button { width: 74px; height: 74px; }
`);
const svg = s => `<svg viewBox="0 0 40 40" fill="none" stroke="#2B1B2E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const ACTS = [["laugh", ICON.laugh, "Laugh"], ["clap", ICON.clap, "Clap"], ["shout", ICON.shout, "Shout something"], ["mic", svg(`<rect x="14" y="4" width="12" height="19" rx="6" fill="#90A4AE"/><path d="M9 18c0 7 5 11 11 11s11-4 11-11M20 29v7M13 36h14"/><path d="M14 11h12M14 16h12" stroke-width="1.6"/>`), "Go up"]];
const bar = document.createElement("div"); bar.id = "cmActs"; document.body.appendChild(bar); let queue = [];
const BTN = ACTS.map(([id, pic, name]) => { const b = document.createElement("button"); b.innerHTML = pic; b.setAttribute("aria-label", name); b.dataset.act = id; b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); queue.push(id); }); bar.appendChild(b); return b; });

// ── the room ──
const C3 = c => new THREE.Color(c);
const TABLES = [[-0.6, 0.35], [2.4, 0.3], [-3.2, 0.9], [3.95, 1.7], [-3.3, -1.7], [3.4, -1.8]];
const HEADS = [[-1.35, 0.95], [2.15, 1.05], [3.15, 0.55], [-3.95, 0.85], [-2.6, 0.45], [4.35, 1.25], [3.45, 1.35], [-4.0, -2.1], [-2.55, -2.2], [2.7, -2.4], [4.1, -2.25], [-3.3, 2.2], [3.0, 2.4], [-4.1, 2.6]];
function build(rt) {
    const { W: w, D: d, H: h } = RM, K = shell(rt, { W: w, D: d, H: h, floor: ["#5D4A3E", "#4C3B31"], wall: "#7A3B2E", side: "#6B3428", front: "#3B2A24", frontGlass: false, strips: false, shine: false, tileM: 1.5, tone: "#33211B" });
    // the brick behind the comic, close up (a drawn wall: every comedy room has one)
    sign(rt, 4.6, h, 0, h / 2, d / 2 - 0.05, Math.PI, (g, W_, H_) => { g.fillStyle = "#4A2018"; g.fillRect(0, 0, W_, H_); const bw = W_ / 11, bh = H_ / 17; for (let y = 0; y < 17; y++) for (let x = -1; x < 12; x++) { const n = W.hash(y * 31 + x, 5); g.fillStyle = ["#A34B36", "#94412F", "#B0573F", "#8A3C2C"][Math.floor(n * 4)]; g.fillRect((x + (y % 2 ? 0.5 : 0)) * bw + 2, y * bh + 2, bw - 4, bh - 4); } }, false, 768);
    sign(rt, 2.5, 0.86, 0, 2.62, d / 2 - 0.09, Math.PI, (g, W_, H_) => { g.fillStyle = "#1E1418"; g.beginPath(); g.roundRect(4, 4, W_ - 8, H_ - 8, 26); g.fill(); g.strokeStyle = "#FFC04A"; g.lineWidth = 7; g.stroke(); g.textAlign = "center"; g.fillStyle = "#FFE3A3"; g.shadowColor = "#FF9D2E"; g.shadowBlur = 18; g.font = "900 60px Fredoka, Arial, sans-serif"; g.fillText("POTATO CELLAR", W_ / 2, H_ * 0.5, W_ - 50); g.font = "700 30px Fredoka, Arial, sans-serif"; g.fillStyle = "#FF9E80"; g.fillText("comedy nightly · potatoes always", W_ / 2, H_ * 0.79, W_ - 60); });
    K.group("stage"); K.box("#3A2620", -2.1, 2.1, 0, ST.y, 3.3, d / 2 - 0.05); K.box("#8A5A3C", -2.15, 2.15, ST.y, ST.y + 0.04, 3.25, d / 2 - 0.05); K.col("stage", -2.15, 2.15, 3.2, d / 2); K.box("#C9A227", -2.15, 2.15, 0.08, 0.12, 3.22, 3.26);
    // his stool with a glass of water, the microphone
    K.cyl("#6D4C41", 1.05, 5.0, 0.2, 0.2, ST.y + 0.7, ST.y + 0.76, 14); for (const a of [0, 2.1, 4.2]) K.cyl("#4E342E", 1.05 + Math.cos(a) * 0.14, 5.0 + Math.sin(a) * 0.14, 0.018, 0.022, ST.y, ST.y + 0.7, 6); K.cyl("#B3E5FC", 1.05, 5.0, 0.045, 0.038, ST.y + 0.76, ST.y + 0.89, 10);
    K.cyl("#22222A", -0.02, 4.05, 0.17, 0.19, ST.y, ST.y + 0.07, 16); K.cyl("#90A4AE", -0.02, 4.05, 0.013, 0.013, ST.y, ST.y + 1.28, 6); K.cyl("#37474F", -0.02, 4.07, 0.036, 0.026, ST.y + 1.26, ST.y + 1.38, 10);
    // tables: a candle, two glasses, a chair each
    K.group("tables"); for (const [x, z] of TABLES) { K.cyl("#2E1D18", x, z, 0.4, 0.4, 0.7, 0.75, 18); K.cyl("#1E1310", x, z, 0.035, 0.05, 0, 0.7, 6); K.cyl("#1E1310", x, z, 0.24, 0.26, 0, 0.04, 12); K.cyl("#FFB74D", x, z, 0.045, 0.05, 0.75, 0.85, 8); for (const s of [-1, 1]) K.cyl("#CFE8F0", x + s * 0.2, z - 0.1, 0.038, 0.032, 0.75, 0.87, 8); K.col("t" + x, x - 0.42, x + 0.42, z - 0.42, z + 0.42); }
    for (const [x, z] of [...HEADS, ...SEATS]) { K.box("#4A2B22", x - 0.2, x + 0.2, 0.42, 0.47, z - 0.2, z + 0.2); K.box("#4A2B22", x - 0.2, x + 0.2, 0.47, 0.92, z - 0.22, z - 0.18); for (const a of [-0.16, 0.16]) for (const b of [-0.16, 0.16]) K.box("#33211B", x + a - 0.018, x + a + 0.018, 0, 0.42, z + b - 0.018, z + b + 0.018); }
    for (const [x, z] of HEADS) K.col("h" + x + z, x - 0.25, x + 0.25, z - 0.25, z + 0.25);
    // who was here first: the sacks
    K.group("sacks"); const sack = (x, z, s, y = 0) => { K.cyl("#B08D5B", x, z, 0.2 * s, 0.32 * s, y, y + 0.62 * s, 12); K.cyl("#C29E69", x, z, 0.1 * s, 0.2 * s, y + 0.62 * s, y + 0.72 * s, 12); }; for (const [x, z, s, y] of [[-4.6, 4.6, 1.15], [-3.9, 5.2, 1.2], [-4.65, 5.45, 1.25], [-3.2, 5.45, 1], [-4.35, 5.1, 0.95, 0.72], [4.6, 5.4, 1.2], [3.95, 5.5, 1], [4.55, 4.6, 1]]) sack(x, z, s, y || 0); K.col("s1", -5.2, -2.9, 4.2, 6.2); K.col("s2", 3.6, 5.2, 4.2, 6.2);
    for (let i = 0; i < 14; i++) { const a = W.hash(i, 1), b = W.hash(i, 2), m = K.cyl("#C49A5A", (i % 2 ? -3.35 : 3.75) + (a - 0.5) * 1.2, 4.35 + b * 0.6, 0.05, 0.075, 0, 0.11, 7); m.rotation.z = 1.2 * (a - 0.5); }
    // beams, a string of warm bulbs, the bar's hatch where Perl comes from
    K.group("top"); for (const z of [-4, -1.2, 1.6]) K.box("#2E1C17", -w / 2, w / 2, h - 0.22, h, z - 0.12, z + 0.12); K.box("#33211B", -w / 2 + 0.02, -w / 2 + 0.5, 0, 1.08, -5.2, -3.3); K.box("#8A5A3C", -w / 2, -w / 2 + 0.6, 1.08, 1.14, -5.3, -3.2); K.col("bar", -w / 2, -w / 2 + 0.65, -5.3, -3.2); for (let i = 0; i < 6; i++) K.cyl(["#CFE8F0", "#8BC34A", "#FFCC80"][i % 3], -w / 2 + 0.25, -5.0 + i * 0.3, 0.05, 0.055, 1.14, 1.42, 8);
    K.bake(); const bulb = rt.own(new THREE.SphereGeometry(0.05, 8, 6)), bm = rt.own(new THREE.MeshBasicMaterial({ color: "#FFD98A" })), im = new THREE.InstancedMesh(bulb, bm, 26); for (let i = 0; i < 26; i++) { const s = i < 13 ? -1 : 1, u = (i % 13) / 12; im.setMatrixAt(i, _m.makeTranslation(s * (w / 2 - 0.12), h - 0.5 - Math.sin(u * Math.PI * 3) ** 2 * 0.16, -d / 2 + 0.6 + u * (d - 3))); } rt.add(im);
    { const wm = rt.own(new THREE.MeshBasicMaterial({ color: "#1B1412" })); for (const s of [-1, 1]) rt.add(new THREE.Mesh(rt.own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => new THREE.Vector3(s * (w / 2 - 0.12), h - 0.46 - Math.sin(i / 12 * Math.PI * 3) ** 2 * 0.16, -d / 2 + 0.6 + i / 12 * (d - 3)))), 36, 0.009, 3)), wm)); }      // (the bulbs' wires)
    sign(rt, 1.9, 0.95, w / 2 - 0.06, 1.9, -3.4, -Math.PI / 2, (g, W_, H_) => { g.fillStyle = "#22301F"; g.fillRect(0, 0, W_, H_); g.strokeStyle = "#8A5A3C"; g.lineWidth = 16; g.strokeRect(0, 0, W_, H_); g.textAlign = "center"; g.fillStyle = "#F4F1E4"; g.font = "800 44px Fredoka, Arial, sans-serif"; g.fillText("SELTZER  8", W_ / 2, 82, W_ - 60); g.fillText("SELTZER, FLAT  8", W_ / 2, 142, W_ - 60); g.fillStyle = "#FFD54F"; g.font = "800 36px Fredoka, Arial, sans-serif"; g.fillText("TWO. IT'S A MINIMUM.", W_ / 2, 206, W_ - 60); }, true, 512);
    rt.pointLight("spot", "#FFE2B0", 9, 6.5).position.set(0, 2.9, 2.9); rt.pointLight("house", "#FF9A4D", 3.2, 11).position.set(0, 2.5, -1.6);
    // the people who talk
    for (const c of COMICS) { const q = rt.person(c.id, c.key, { x: 0.3, z: ST.z, ry: Math.PI }, { name: c.name, y: ST.y + 0.04, collide: false, faceLulu: false, colors: c.colors }); q.p.obj.visible = false; }
    rt.person("mc", "npcMan", { x: -2.75, z: 3.35, ry: 2.6 }, { name: MC.name, collide: false, colors: MC.colors }); rt.person("perl", "npcWoman", { x: -4.0, z: -4.2, ry: 1.2 }, { name: PERL.name, collide: false, colors: { Top: "#FAFAFA", Bottom: "#212121", Hair: "#B23A2E" } });
    const B = rt.data.cm = { cap: new Caption(), H: crowd(rt, 9, "potato"), at: null, laugh: 0, clap: 0, seat: null, drank: false, stands: false, askT: BAR.after, cloth: HEADS.map((_, i) => ({ top: C3(["#1E88E5", "#43A047", "#D81B60", "#FB8C00", "#7E57C2", "#00ACC1", "#A1887F"][i % 7]), hair: C3(["#2A2226", "#5D4037", "#8D6E63", "#D8D2CC"][Math.floor(W.hash(i, 3) * 4)]), bot: C3(i % 2 ? "#3A4A66" : "#4A5560") })), me: null, others: new Map(), last: -1, sh: 0 }; R.rt = rt;
    rt.hot({ id: "sit", x: SEATS[0][0], z: SEATS[0][1] - 0.7, r: 1.7, label: "💺 Sit down", enabled: r => !B.seat && !B.me, action: r => sit(r) }); rt.hot({ id: "mc", x: -2.6, z: 2.5, r: 1.2, who: "mc", label: "🎤 Talk to Shlomo, who runs it", action: r => goUp(r, true) });
    rt.hot({ id: "sack", x: 3.4, z: 4.1, r: 1.1, label: "🥔 Look at the potatoes", action: r => r.say("", "They've seen every show for thirty years. They have a favorite. They won't say who.", { emoji: "🥔" }) });
}
// ── the evening, every frame ──
const _o = {}, sitPose = (rig, i, c, x, z, ry, t, laugh, clap) => {
    const k = rig.add(i, c), a = clap > 0.1 ? Math.sin(t * 15 + i) * 0.16 : 0, bob = laugh * Math.sin(t * 13 + i * 1.7) * 0.07; if (k < 0) return; _m.compose(_v.set(x, -0.4 + Math.abs(bob) * 0.4, z), q3(0, ry, 0), _s.set(1, 1, 1));
    if (rig.skinned) { Object.assign(_o, { sit: 1, legL: -1.5, legR: -1.5, kneeL: 1.45, kneeR: 1.45, bodyX: 0.03 - laugh * 0.16 + bob, headX: laugh * -0.2 + bob, headZ: Math.sin(t * 0.5 + i * 2) * 0.05, armL: clap > 0.1 ? -1.25 : -0.55 - laugh * 0.3, armR: clap > 0.1 ? -1.25 : -0.55 - laugh * 0.5, armLz: clap > 0.1 ? -0.3 + a : 0, armRz: clap > 0.1 ? 0.3 - a : 0, elbowL: 0.9, elbowR: 0.9 }); rig.posePerson(k, _m, _o); return; }
    rig.pose(k, "Body", _m, q3(-laugh * 0.16 + bob, 0, 0), _dp.set(0, 0, 0)); for (const s of ["Leg_L", "Leg_R"]) rig.pose(k, s, _m, q3(-1.5, 0, 0)); rig.pose(k, "Arm_L", _m, q3(clap > 0.1 ? -1.25 : -0.6, 0, clap > 0.1 ? -0.3 + a : 0)); rig.pose(k, "Arm_R", _m, q3(clap > 0.1 ? -1.25 : -0.6, 0, clap > 0.1 ? 0.3 - a : 0)); if (rig.parts._rest) rig.pose(k, "_rest", _m);
};
function boom(B, l, clap) { if (l > 0.02) { crowdLaugh(0.9 + l * 1.3, 0.12 + l * 0.75); B.laugh = Math.max(B.laugh, l); } if (clap) { applause(clap > 1 ? 3 : 1.8, 0.25 * clap); B.clap = 1.6 * clap; } }
function tick(rt, dt) {
    const B = rt.data.cm; if (!B) return; if (B.me) { rt.lulu.obj.position.set(0.32, ST.y + 0.04, ST.z); rt.lulu.obj.rotation.y = Math.PI + Math.sin(ctx.time * 0.6) * 0.14; } const o = B.at = W.at(now()), t = ctx.time, guest = B.me ? null : other(B, dt);
    B.laugh = Math.max(0, B.laugh - dt * 0.55); B.clap = Math.max(0, B.clap - dt); const live = !B.me && !guest, L = live ? Math.max(o.laugh, B.laugh) : B.laugh, C = live ? Math.max(o.clap, Math.min(1, B.clap)) : Math.min(1, B.clap);
    // who's up there
    for (const c of COMICS) { const q = rt.byId[c.id], on = live && o.on === c.id; q.p.obj.visible = on; if (!on) continue; const talk = !!o.q && o.q.who === c.id; q.pose.talk = talk; q.p.obj.position.x = 0.32 + Math.sin(t * 0.4) * 0.1; q.p.obj.rotation.y = Math.PI + Math.sin(t * 0.55) * 0.22; if (o.i !== B.last && talk && q.p.act && o.i % 2) q.p.act(["point", "shrug", "wave"][o.i % 3], 1.3); }
    const mc = rt.byId.mc, his = live && o.on === "mc", mx = his ? 0.32 : -2.75, mz = his ? ST.z : 3.35; if (!rt.busy || B.seat) { const m = mc.p.obj.position; if (Math.abs(m.x - mx) > 0.02) { m.x += (mx - m.x) * Math.min(1, dt * 5); m.z += (mz - m.z) * Math.min(1, dt * 5); } m.y = m.z > 3.6 && Math.abs(m.x) < 2.2 ? ST.y + 0.04 : 0; mc.p.obj.rotation.y = his ? Math.PI : 2.6; mc.pose.talk = his && !!o.q; }
    // what's said, and what it does to them
    if (live && o.i !== B.last) { const q = o.now; if (q && o.q && o.u < 1) { const c = CAST[q.who]; if (c && c.voice) babble(q.text, c.voice, q.d); if (q.k === "shout") SFX.pop(); } if (q && q.k === "clap" && o.u < 1) applause(2.2, 0.3); B.last = o.i; B.boomed = false; }
    if (live && o.laugh > 0.05 && !B.boomed) { B.boomed = true; if (o.u - o.now.d < 0.6) { boom(B, o.now.laugh, 0); if (o.now.laugh > 0.85 && W.hash(o.r, o.i) < 0.4) SFX.rimshot(); if (!rt.busy || B.seat) { const h = HEADS[Math.floor(W.hash(o.i, o.r) * HEADS.length)]; rt.bubble(HAND[Math.floor(W.hash(o.i, o.r + 3) * 5)], new THREE.Vector3(h[0], 1.35, h[1]), 1.6); } } }
    const line = live && o.q ? Object.assign(B.line || (B.line = {}), { who: o.q.who, text: o.q.text }) : null; if (line && B.lineI !== o.i) { B.lineI = o.i; B.line = { who: o.q.who, text: o.q.text }; } if (!ctx.dialogOpen) B.cap.show(live && o.q ? B.line : B.me ? B.me.line : B.guest ? B.guest.line : null, CAST, 0, dt); else if (B.cap.cur) B.cap.clear();
    // the house
    const H_ = B.H; for (const k of ["man", "woman"]) if (H_[k]) H_[k].begin(); const M = mates(); HEADS.forEach((h, i) => { const rig = H_[i % 2 ? "woman" : "man"] || H_.man || H_.woman; if (rig) sitPose(rig, i, B.cloth[i], h[0], h[1], Math.atan2(ST.x - h[0], ST.z - h[1]), t, L * (0.6 + 0.4 * W.hash(i, o.i)), C); }); for (const k of ["man", "woman"]) if (H_[k]) H_[k].end(); void M;
    // Perl
    if (!B.drank && !B.stands && !B.me && !rt.busy && !ctx.dialogOpen && (B.askT -= dt) < 0) { B.askT = 30; perl(rt); }
}
// ── two drinks ──
async function perl(rt, seated = false) {
    const B = rt.data.cm, p = rt.byId.perl, o = { emoji: "🥤", person: p }, L0 = rt.lulu.obj.position; if (B.drank) return true; let n = BAR.min; if (!seated) rt.busy = true;
    try {
        const at = p.p.obj.position; const x = L0.x - 0.95, z = L0.z + 0.2; await new Promise(r => dissolve(() => { at.set(x, 0, z); p.p.obj.rotation.y = Math.atan2(L0.x - x, L0.z - z); r(); }));
        for (;;) {
            const i = await rt.choose(PERL.name, n > BAR.min ? PERL.found : PERL.ask[seated ? 1 : 0], [`${n === 2 ? PERL.opts[0] : "Three seltzers"} · ${n * BAR.price} 💰`, PERL.opts[1], PERL.opts[2]], o); if (rt.disposed) return false;
            if (i === 2) { rt.luluPose = { sit: true, duck: true }; if (Math.random() < Math.pow(BAR.hide, n - 1)) { await rt.say("", PERL.hid, { emoji: "🥤" }); B.drank = true; emit("comedy:hid", {}); return true; } n++; continue; }
            if (i === 1) { const j = await rt.choose(PERL.name, PERL.not, PERL.notOpts, o); if (j !== 0) { B.stands = true; await rt.say(PERL.name, PERL.out, o); return false; } }
            if (!rt.pay(n * BAR.price)) { B.stands = true; await rt.say(PERL.name, PERL.broke, o); return false; }
            B.drank = true; S.drinks += n; saveSoon(); SFX.fork(); emit("comedy:drinks", { n }); if (ctx.G && ctx.G.hearts < ctx.G.maxHearts) heal(1); await rt.say(PERL.name, pick(PERL.thanks), o); return true;
        }
    } finally { if (!rt.disposed) { if (!seated) rt.busy = false; const h = p.home; setTimeout(() => { if (!rt.disposed) { p.p.obj.position.set(h.x, 0, h.z); p.p.obj.rotation.y = h.ry; } }, 900); } }
}
// ── her chair ──
const _e = new THREE.Vector3(), _l = new THREE.Vector3();
function lens(rt, dt, snap, B) {
    const c = rt.set.camera, asp = innerWidth / Math.max(1, innerHeight), up = asp < 1, me = B.me, s = B.seat; if (me) { _e.set(0.25 + Math.sin(ctx.time * 0.12) * 0.35, 1.8, up ? -1.5 : -0.7); _l.set(0.3, up ? 0.75 : me.play && me.play.cur ? 0.75 : 1.1, ST.z); } else if (s) { _e.set(s[0] * 0.75 + 0.1, up ? 2.15 : 2.0, s[1] - (up ? 2.3 : 1.95)); _l.set(0.25, up ? 0.95 : 1.4, ST.z); } else return false;
    B.lx = (B.lx || 0) + (((input.lookX || 0) * 0.8 - (B.lx || 0)) * Math.min(1, dt * 5)); _l.x -= B.lx * 1.8; const f = up ? 52 : 38; if (Math.abs(c.fov - f) > 0.05) { c.fov = f; c.updateProjectionMatrix(); } if (snap || B.camFor !== (me || s)) { B.camFor = me || s; c.position.copy(_e); (B.look || (B.look = new THREE.Vector3())).copy(_l); } const k = 1 - Math.exp(-dt * 4); c.position.lerp(_e, k); B.look.lerp(_l, k); c.lookAt(B.look); return true;
}
const colsOff = rt => { const l = rt.cols.filter(c => c.on && /^[thb]/.test(c.id) && c.id !== "back"); for (const c of l) c.on = false; return () => { for (const c of l) c.on = true; }; };
// (no "is the room busy?" here or in goUp: the ✋ itself makes it busy before it calls us — the chair and the stage had never answered a press)
async function sit(rt) {
    const B = rt.data.cm, o = rt.lulu.obj; if (B.seat) return; const free = SEATS.find(s => !mates().some(m => Math.hypot(m.x - s[0], m.z - s[1]) < 0.7)) || SEATS[0], back = colsOff(rt); rt.busy = true; let up = false;
    try {
        await new Promise(r => dissolve(() => { B.seat = free; o.position.set(free[0], 0.02, free[1]); o.rotation.y = 0; rt.faceTo = null; rt.luluPose = { sit: true }; rt.camFn = (r2, dt, snap) => lens(r2, dt, snap, B); r(); }));
        if (!B.drank) { B.stands = false; await rt.wait(3.2); if (rt.disposed || !(await perl(rt, true))) return; } rt.luluPose = { sit: true };
        queue = []; bar.classList.add("on"); document.body.classList.add("bw-seat"); let sel = 0, pT = 0, pose = null, heck = 0;
        await rt.runMode({ up: true, update(r, dt, P) {
            if (P.back) return true; if (P.navRight || P.right || P.navDown) sel = (sel + 1) % ACTS.length; if (P.navLeft || P.left || P.navUp) sel = (sel + ACTS.length - 1) % ACTS.length; if (P.interact || P.confirm) queue.push(ACTS[sel][0]);
            for (const id of queue.splice(0)) { const b = BTN[ACTS.findIndex(a => a[0] === id)]; b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120); if (id === "mic") { up = true; return true; } pose = id; pT = id === "clap" ? 0.8 : 1.4; if (id === "clap") applause(0.8, 0.2); if (id === "laugh") { for (let i = 0; i < 4; i++) setTimeout(() => babble("ha", { f: 330 - i * 14, size: 1.2, d: 0.13 }, 0.2), i * 150); if (B.at.laugh > 0.05) B.laugh = Math.min(1, B.laugh + 0.2); } if (id === "shout") { if (heck >= 3) { up = "asked"; return true; } if (shout(rt, B, heck)) heck++; } }
            BTN.forEach((b, i) => b.classList.toggle("sel", input.device !== "touch" && i === sel)); if (pT > 0 && (pT -= dt) <= 0) pose = null; r.luluPose = { sit: true, clap: pose === "clap" }; if (pose === "laugh" && r.lulu.acting !== "laugh") r.lulu.act("laugh"); if (pose === "shout" && r.lulu.acting !== "point") r.lulu.act("point", 1.2); return false;
        } });
    } catch (e) { fail("sit", e); } finally { bar.classList.remove("on"); document.body.classList.remove("bw-seat"); back(); if (!rt.disposed) { B.seat = null; rt.camFn = null; rt.luluPose = null; o.position.set(free[0], 0, free[1] - 0.75); B.cap.clear(); } rt.busy = false; }
    if (up && !rt.disposed) return goUp(rt, up !== true ? "asked" : false);
}
/** She shouts; he has an answer. */
function shout(rt, B, n) { const o = B.at, c = COMICS.find(q => q.id === o.on); if (!c || B.cap.aside || B.guest) return false; const q = c.hk[(n + o.r) % c.hk.length]; B.cap.say("Lulu", q[0], 1.7, "#FF8AC4"); babble(q[0], HER, 1.5); emit("comedy:heckle", { who: c.id }); setTimeout(() => { if (rt.disposed) return; B.cap.say(c.name, q[1], W.dur(q[1]), c.ink); babble(q[1], c.voice, W.dur(q[1])); setTimeout(() => { if (!rt.disposed) boom(B, 0.85, 0); }, W.dur(q[1]) * 1000 - 200); }, 1800); return true; }

// ── 🎤 her five minutes ──
async function goUp(rt, how) {
    const B = rt.data.cm, P = { emoji: "🎤", person: rt.byId.mc }; if (B.me) return; if (B.guest) return rt.say(MC.name, MC.up, P);
    if (how) { const i = await rt.choose(MC.name, how === "asked" ? MC.strike[0] : MC.talk, how === "asked" ? MC.strike[1] : ["Put me on", "I'd rather sit"], P); if (i !== 0 || rt.disposed) return; } return perform(rt);
}
export async function perform(rt, quiet = false) {
    const B = rt.data.cm, P = { emoji: "🎤", person: rt.byId.mc }, o = rt.lulu.obj, u = used(), seed = R.seed != null ? R.seed : Math.floor(Math.random() * 1e6), house = W.houseAt(B.at ? B.at.r : 0), Ch = W.chart(u, k => W.hash(seed, k)), back = o.position.clone(); if (B.me) return null; const cols = colsOff(rt); rt.busy = true; let res = null, off = false;
    try {
        if (!quiet) await rt.say(MC.name, MC.who[house] + " " + MC.intro, P); if (rt.disposed) return null; const laughs = [], heard = {}; let t = -0.6, right = null, open = null, answer = null; const say = (who, text, ink) => { B.me.line = text ? { who, text } : null; if (text && who === "her") babble(text, HER, W.dur(text)); };
        CAST.her = { id: "her", name: "Lulu", ink: "#FF8AC4" }; await new Promise(r => dissolve(() => { B.me = { line: null, joke: null, laugh: 0 }; o.position.set(0.32, ST.y + 0.04, ST.z); o.rotation.y = Math.PI; rt.faceTo = null; rt.camFn = (r2, dt, snap) => lens(r2, dt, snap, B); r(); })); boom(B, 0, 1);
        const play = new Play({ moments: Ch.M, mood: 0.42, house, noHook: true, now: () => t, on(k, m, ok) {
            if (k === "ask") { SFX.pop(); B.me.line = null; return; }
            if (k === "wrong" && m.heckle != null) { say("her", m.pick >= 0 ? m.opts[m.pick] : "…"); if (m.pick >= 0) answer = { t: t + W.dur(m.opts[m.pick]) - 0.2, l: ok === true ? 0.95 : 0.3 }; else answer = { t: t + 0.8, l: 0 }; t = Math.max(t, m.t + 0.02); if (ok === true) play.cheer("OHHH!"); return; }
            if (k === "wrong") { right = ok; open = m; t = Math.max(t, m.t + 0.02); play.cheer(m.pick >= 0 ? "Wait for it…" : "…what was it?", m.pick >= 0 ? "#FFE082" : "#FF8A80"); say("her", m.pick >= 0 ? HERS[m.joke][0].replace(/[.!]$/, "") + "…" : "…"); return; }
            if (k === "note" && open) { const p = open.pick, times = u[m.joke] || 0, l = p < 0 ? 0 : W.laughOf(right, ok, times); if (p >= 0) { heard[m.joke] = 1; say("her", open.opts[p]); B.me.joke = m.joke * 3 + STYLE.indexOf(open.style[p]); } B.me.laugh = l; play.feel(ok ? 0.03 : -0.05); if (l > 0.8) play.feel(0.06); if (times && p >= 0) play.feel(-0.08 * times); if (!ok && p >= 0) play.cheer("Too fast!", "#FF8A80"); answer = { t: t + (p >= 0 ? W.dur(open.opts[p]) - 0.25 : 0.5), l, joke: true }; open = null; }
        } }); let quitT = 0, said = null; B.me.play = play;
        await rt.runMode({ up: "WALK OFF", update(r, dt, Pr) {
            dt *= auto.speed; t += dt; rt.luluPose = { talk: !!B.me.line }; o.position.set(0.32, ST.y + 0.04, ST.z); const s = Ch.M.find(m => m.say != null && t >= m.say && t < m.t0); if (s && said !== s) { said = s; say("her", HERS[s.joke][0]); if (r.lulu.act) r.lulu.act(["point", "wave", "shrug"][s.joke % 3], 1.2); }
            if (answer && t >= answer.t) { const l = answer.l; laughs.push(l); if (l > 0.12) { boom(B, l, l > 0.85 ? 0.7 : 0); if (l > 0.85) SFX.rimshot(); } else { SFX.squeak(); const h = HEADS[Math.floor(Math.random() * 6)]; rt.bubble(pick(QUIET), new THREE.Vector3(h[0], 1.35, h[1]), 1.8); } if (answer.joke) play.cheer(l > 0.85 ? "They're CRYING!" : l > 0.5 ? "Ha!" : l > 0.12 ? "Heh." : "…", l > 0.5 ? "#FFE082" : "#B0BEC5"); answer = null; setTimeout(() => { if (B.me && !play.cur) B.me.line = null; }, 1400 / auto.speed); }
            play.update(dt, Pr); if (play.mood < 0.07) { off = true; return true; } if (Pr.back && !play.cur) { if (quitT > 0) { off = "walk"; return true; } quitT = 3; play.cheer("Again = off the stage"); } if (quitT > 0) quitT -= dt; return t > Ch.len;
        } });
        play.end(); for (const k in heard) u[k] = (u[k] || 0) + 1; if (off !== "walk") { res = W.verdict(laughs, off); S.n++; S.best = Math.max(S.best, res.k); }
        if (res && !rt.disposed) { if (res.q === "kill" || res.q === "good") { boom(B, 0.9, 1.5); rt.luluPose = { cheer: true }; } else if (off) { B.me.line = { who: "mc", text: MC.light }; babble(MC.light, MC.voice, 2.6); SFX.wah(); } await rt.wait(quiet ? 0.3 : 2.4); }
    } catch (e) { fail("up", e); } finally { const r = document.getElementById("bwPlay"); if (r) r.classList.remove("on", "pick"); document.body.classList.remove("bw-play", "bw-pick"); if (!rt.disposed) await new Promise(q => dissolve(() => { B.me = null; rt.camFn = null; rt.luluPose = null; o.position.set(-1.7, 0, 2.2); o.rotation.y = -0.8; B.cap.clear(); q(); })); cols(); rt.busy = false; void back; }
    if (!res) return null;
    // a night that worked gets around; after the first one that killed he pays her (careers' payroll: less and less in one day)
    const paid = S.kills > 0 && res.q !== "die"; if (res.q === "kill") S.kills++; saveSoon(); res.fame = ctx.broadway && ctx.broadway.seen ? ctx.broadway.seen({ die: 0.4, poor: 1, good: 3, kill: 5 }[res.q], 34) : 0; res.pay = paid ? payCareer(Math.round(MIC.base + MIC.k * res.k), "at the Potato Cellar", res.k > 0.3).n : 0; emit("stat", { id: "openMic", n: 1 }); emit("comedy:played", { q: res.q, k: res.k, pay: res.pay });
    if (!quiet && !rt.disposed) { await rt.say(MC.name, pick(MC.after[res.q]), P); if (res.q === "kill" && S.kills === 1) await rt.say(MC.name, MC.paid, P); } return res;
}

// ── 👯 somebody else is up there: her place in the room says so, and which joke (show.js › pack); the words are on every phone already ──
export const shareBits = rt => { const B = rt.data.cm; return B && B.me ? W.pack(B.me.joke, B.me.laugh) * 64 : 0; };
export function mate(rt, person, bits) { const B = rt.data.cm; if (!B) return; const u = W.unpack((bits >> 6) & 255), g = B.others.get(person); if (!u) { if (g) { B.others.delete(person); person.obj.position.y = 0; } return; } const q = g || { joke: null, t: 0, person }; if (!g) B.others.set(person, q); q.at = performance.now(); q.laughs = u.laugh; if (u.joke !== q.joke) { q.joke = u.joke; q.t = 0; } person.obj.position.y = ST.y + 0.04; }
function other(B, dt) {
    let G = null; for (const [p, q] of B.others) { if (performance.now() - q.at > 1500 || !p.obj.parent) { B.others.delete(p); continue; } G = G || q; } B.guest = G; if (!G) return null; if (G.joke == null) { G.line = null; return G; }
    const t0 = G.t; G.t += dt; const h = HERS[Math.floor(G.joke / 3)], a = h[0], b = h[1 + G.joke % 3], da = W.dur(a) * 0.8, db = W.dur(b), m = mates().find(q => Math.hypot(q.x - G.person.obj.position.x, q.z - G.person.obj.position.z) < 0.3); CAST.guest = { name: (m && m.name) || "On stage", ink: "#FF8AC4" };
    const set = (k, text) => { if (G.k !== G.joke + k) { G.k = G.joke + k; G.line = text ? { who: "guest", text } : null; if (text) babble(text, HER, W.dur(text)); } }; if (G.t < da) set("a", a); else if (G.t < da + db + 1.2) { set("b", b); if (t0 < da + db && G.t >= da + db) boom(B, G.laughs, G.laughs > 0.9 ? 0.7 : 0); } else set("c", ""); return G;
}
defineInterior({
    id: ROOM, name: NAME, short: "the cellar", emoji: "🥔", title: "🥔 THE POTATO CELLAR", tagline: "comedy nightly · potatoes always",
    model: "potato_kit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#1A0E0C", ceil: RM.H - 0.3, bounds: { x0: -RM.W / 2 + 0.35, x1: RM.W / 2 - 0.35, z0: -RM.D / 2 + 0.4, z1: 3.1 }, cam: { dist: 5.2, height: 2.6 },
    build(rt) { try { build(rt); } catch (e) { fail("build", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { fail("tick", e); } }, shareBits, mate,
    dispose(rt) { const B = rt.data.cm; R.rt = null; bar.classList.remove("on"); document.body.classList.remove("bw-seat"); if (!B) return; B.cap.clear(); if (B.me && B.me.play) B.me.play.end(); for (const k of ["man", "woman"]) if (B.H[k] && B.H[k].dispose) B.H[k].dispose(); rt.data.cm = null; },
});
export { sit, goUp, perl, shout, SEATS, now };
