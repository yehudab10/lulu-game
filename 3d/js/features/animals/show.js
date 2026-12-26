// features/animals/show.js — 🏆 THE PET SHOW, played (roadmap 89 ⑤): the hall behind Kvetch & Fetch (a room of its own on the interiors engine; the way in is Tzippy, the pet
// store's clerk). Three of four silly rounds, each one press or one choice (pad, keys, a tap):
//   THE WALK round the ring: something catches its eye → pull, now   ·   WHO LOOKS LIKE WHOM: it makes a face, she makes the same one
//   DOING NOTHING: the screen begs her to press   ·   THE BEST EXCUSE: three of them, each with a judge who loves it
// The cards go up one judge at a time; the rivals have theirs; the numbers are show-rules.js (pure). Crooked: a slice for Heshy, a toy in her sleeve.
// Prize: a rosette every player sees (pets/data.js › showRosette), a bag of food, a line in the paper. No coins, no bets. Hers alone (nobody else is in her show).
import * as THREE from "three";
import { ctx, on, emit, css, registerState, setState } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as A from "../../audio.js";
import { models } from "../../models.js";
import { defineInterior, CONFETTI } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone } from "../interiors/fx.js";
import { bakeBoxes } from "../interiors/dress.js";
import { camTo, camBack } from "../pets/store/layout.js";
import { W as PW } from "../pets/world.js";
import { makeAnimal } from "../pets/rig.js";
import { SIZE } from "../pets/data.js";
import { wearDefs } from "../pets/index.js";
import { gameHour } from "../homes/life.js";
import { isRest } from "../farm/live.js";
import { useKit } from "../farm/animals.js";
import { defineFarmSpecies } from "../farm/species.js";
import * as RIG from "../pets/rig.js";
import { dayNo, LS } from "./loose.js";
import { SHOW as T, JUDGES, SL as L } from "./show-data.js";
import { plan, cards, sum, rivalPerf, crumbOdds, squeakOdds, place } from "./show-rules.js";

export const ROOM = "petShow";
const pickOf = a => a[Math.floor(Math.random() * a.length)], W = 11, D = 11, H = 4.2, CZ = 0.2;
export const SW = { rt: null, force: {}, log: [], fanT: 20 };
const note = (ev, o = {}) => { SW.log.push(Object.assign({ ev }, o)); if (SW.log.length > 40) SW.log.shift(); };
const save = () => { const s = LS.store.show || (LS.store.show = {}); if (!Array.isArray(s.kugel)) s.kugel = []; s.wins |= 0; s.n |= 0; return s; };      // { n, wins, kugel: [days], shame: day, champ: { name, day }, last: round }
export const showOpen = () => { const h = SW.force.hour != null ? SW.force.hour : gameHour(); return !isRest() && h >= T.open && h < T.shut; };

css("petshow", `
#petShow { position: fixed; left: 0; right: 0; top: max(56px, env(safe-area-inset-top)); display: flex; flex-direction: column; align-items: center; gap: 6px; pointer-events: none; z-index: 30; font-family: var(--font); }
#petShow .ps-t { background: rgba(255,248,238,.96); color: #2B1B2E; border-radius: 14px; padding: 6px 16px; font-weight: 800; font-size: 17px; text-align: center; max-width: min(86vw, 460px); box-shadow: 0 2px 0 rgba(0,0,0,.18); }
#petShow .ps-t small { display: block; font-weight: 600; font-size: 13.5px; opacity: .85; }
#petShow .ps-big { font-weight: 900; font-size: clamp(24px, 7.4vw, 40px); color: #fff; text-shadow: 0 3px 0 #2B1B2E, 0 0 14px rgba(0,0,0,.5); text-align: center; max-width: 92vw; min-height: 1.2em; }
#petShow .ps-dots { display: flex; gap: 6px; } #petShow .ps-dots i { width: 13px; height: 13px; border-radius: 50%; background: rgba(43,27,46,.45); border: 2px solid #FFF8EE; } #petShow .ps-dots i.y { background: #58C36B; } #petShow .ps-dots i.n { background: #E5484D; }
@media (max-height: 460px) { #petShow { top: 8px; gap: 3px; } #petShow .ps-t { font-size: 14px; padding: 3px 12px; max-width: 54vw; } #petShow .ps-t small { font-size: 11.5px; } #petShow .ps-big { font-size: 23px; } #petShow .ps-dots i { width: 9px; height: 9px; } #petShowKeys { bottom: 10px; justify-content: flex-start; padding-left: max(16px, env(safe-area-inset-left)); } #petShowKeys button { width: 76px; height: 54px; font-size: 22px; } }
body.petshow-on #tripLabel { visibility: hidden !important; } body:has(#petShowKeys) #stickZone { visibility: hidden; }      /* (her thumbs are on the three arrows: the stick lay under the left one) */
#petShowKeys { position: fixed; left: 0; right: 0; bottom: max(26px, env(safe-area-inset-bottom)); display: flex; justify-content: center; gap: 12px; z-index: 31; }
#petShowKeys button { width: 88px; height: 72px; border-radius: 18px; border: 0; background: #FFF8EE; color: #2B1B2E; font: 800 30px var(--font); box-shadow: 0 4px 0 rgba(43,27,46,.4); } #petShowKeys button:active { transform: translateY(3px); } #petShowKeys button small { display: block; font-size: 11px; font-weight: 700; }
`);
let UI = null, KEYS = null;
function ui(on = true) { document.body.classList.toggle("petshow-on", !!on); if (!on) { if (UI) UI.remove(); UI = null; keys(null); return null; } if (!UI) { UI = document.createElement("div"); UI.id = "petShow"; UI.innerHTML = `<div class="ps-t"></div><div class="ps-dots"></div><div class="ps-big"></div>`; document.body.appendChild(UI); } return UI; }
const title = (a, b = "") => { const t = ui().querySelector(".ps-t"); t.textContent = a; if (b) { const s = document.createElement("small"); s.textContent = b; t.appendChild(s); } }, big = t => { ui().querySelector(".ps-big").textContent = t || ""; }, dots = (n, res) => { ui().querySelector(".ps-dots").innerHTML = Array.from({ length: n }, (_, i) => `<i class="${res[i] == null ? "" : res[i] ? "y" : "n"}"></i>`).join(""); };
function keys(fn) { if (KEYS) KEYS.remove(); KEYS = null; if (!fn) return; KEYS = document.createElement("div"); KEYS.id = "petShowKeys"; for (const [k, a, n] of [["L", "◀", "left"], ["U", "▲", "up"], ["R", "▶", "right"]]) { const b = document.createElement("button"); b.innerHTML = `${a}<small>${n}</small>`; b.setAttribute("aria-label", n); b.addEventListener("pointerdown", e => { e.preventDefault(); fn(k); }); KEYS.appendChild(b); } document.body.appendChild(KEYS); }

// ── the hall ──
function kitNode() { const g = new THREE.Group(); g.name = "PetShowKit"; for (const [n, z] of [["Spot_door", -D / 2 + 0.35], ["Spot_lulu", -D / 2 + 1.5]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(0, 0, z); g.add(o); } return g; }
models.petshow_kit = models.petshow_kit || kitNode();
function build(rt) {
    if (ctx.G) ctx.G.hint = null; const low = ctx.gfx && ctx.gfx.tier === "low", mats = new Map(), M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ""); if (!mats.has(k)) mats.set(k, rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o || {})))); return mats.get(k); };
    const list = [], box = (c, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), M(c)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; rt.add(m); list.push(m); return m; }, col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.3, z1: D / 2 - 0.35 }; rt.cols.length = 0;
    box("#C79A63", -W / 2, W / 2, -0.06, 0, -D / 2 - 5, D / 2); for (let i = 1; i < 11; i++) box("#B5884F", -W / 2 + i - 0.012, -W / 2 + i + 0.012, 0, 0.004, -D / 2, D / 2);
    box("#FFE9C7", -W / 2, W / 2, 1.1, H, D / 2, D / 2 + 0.12); box("#C2456B", -W / 2, W / 2, 0, 1.1, D / 2 - 0.02, D / 2 + 0.12);
    for (const s of [-1, 1]) { const a = s * W / 2, q = (c, y0, y1, k) => box(c, Math.min(a - s * k, a + s * 0.12), Math.max(a - s * k, a + s * 0.12), y0, y1, -D / 2, D / 2); q("#FFE9C7", 1.1, H, 0); q("#C2456B", 0, 1.1, 0.02); }
    // the ring: a green carpet with a chalk line, a low white fence with a way in at the front
    const disc = (r, c, y) => { const m = new THREE.Mesh(rt.own(new THREE.CircleGeometry(r, 40)), M(c, { roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(0, y, CZ); m.receiveShadow = true; rt.add(m); }; disc(3.05, "#F7F2E6", 0.008); disc(2.95, "#3E9A58", 0.012); disc(1.62, "#F7F2E6", 0.016); disc(1.55, "#4DAF68", 0.02);
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, x = Math.sin(a) * 3.2, z = CZ + Math.cos(a) * 3.2; if (Math.cos(a) < -0.86) continue; box("#FFFDF6", x - 0.035, x + 0.035, 0, 0.5, z - 0.035, z + 0.035); }
    { const g = rt.own(new THREE.TorusGeometry(3.2, 0.03, 5, 44, Math.PI * 1.68)); for (const y of [0.24, 0.46]) { const m = new THREE.Mesh(g, M("#C2456B")); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.PI * 0.34; m.position.set(0, y, CZ); rt.add(m); } }
    // the judges' table, cloth and all; the prize table
    box("#8A2F4E", -2.3, 2.3, 0, 0.82, 4.1, 4.75); box("#FFFDF6", -2.4, 2.4, 0.82, 0.87, 4.02, 4.82); for (let i = 0; i < 9; i++) box("#F4C542", -2.3 + i * 0.52, -2.05 + i * 0.52, 0.62, 0.82, 4.06, 4.1); col("judges", -2.5, 2.5, 3.95, 4.9);
    box("#6D4A2C", -5.1, -3.9, 0, 0.75, 4.2, 4.9); box("#FFFDF6", -5.15, -3.85, 0.75, 0.79, 4.15, 4.95); col("prize", -5.2, -3.8, 4.1, 5);
    for (const [x, c, h] of [[-4.5, "#F0B429", 0.42], [-4.9, "#C9CED3", 0.32], [-4.12, "#C98A4B", 0.26]]) { const q = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.12, 0.05, h, 12)), M(c, { metalness: 0.4, roughness: 0.35 })); q.position.set(x, 0.86 + h / 2, 4.55); rt.add(q); box("#3A2A1E", x - 0.08, x + 0.08, 0.79, 0.87, 4.47, 4.63); }
    const banner = canvasPlane(rt.set, 6.6, 1.05, (g, w, h) => { g.fillStyle = "#2E6E8E"; g.beginPath(); g.roundRect(0, 0, w, h, 26); g.fill(); g.strokeStyle = "#F4C542"; g.lineWidth = 8; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 18); g.stroke(); drawLines(g, "THE GRAND PET SHOW", w / 2, h * 0.4, h * 0.36, "#FFF8EE"); drawLines(g, "ALL ANIMALS · NO REFUNDS · PLEASE HOLD YOUR GOOSE", w / 2, h * 0.76, h * 0.15, "#F4C542"); }, { px: 1024, lit: true }); banner.mesh.position.set(0, 3.05, D / 2 - 0.04); banner.mesh.rotation.y = Math.PI; rt.add(banner.mesh);
    for (const s of [-1, 1]) { const b = canvasPlane(rt.set, D - 1, 0.7, (g, w, h) => { g.clearRect(0, 0, w, h); const cs = ["#C2456B", "#F4C542", "#2E6E8E", "#4DAF68", "#FFFDF6"]; for (let i = 0; i < 22; i++) { const x = (i + 0.5) * w / 22; g.fillStyle = cs[i % 5]; g.beginPath(); g.moveTo(x - w / 50, 4); g.lineTo(x + w / 50, 4); g.lineTo(x, h * 0.85); g.fill(); } }, { px: 1024 }); b.mesh.material.transparent = true; b.mesh.material.alphaTest = 0.4; b.mesh.position.set(s * (W / 2 - 0.03), 2.9, 0); b.mesh.rotation.y = -s * Math.PI / 2; rt.add(b.mesh); }
    // the crowd's chairs + the crowd
    const seats = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * 4.55, z = -2.6 + i * 1.45; box("#5D6B78", x - 0.24, x + 0.24, 0.42, 0.47, z - 0.22, z + 0.22); box("#5D6B78", x + s * 0.2, x + s * 0.24, 0.47, 0.95, z - 0.22, z + 0.22); for (const a of [-0.2, 0.2]) for (const b of [-0.18, 0.18]) box("#3C464F", x + a - 0.015, x + a + 0.015, 0, 0.42, z + b - 0.015, z + b + 0.015); seats.push([x, z, -s * Math.PI / 2]); } col("sL", -5, -4.2, -3, 2.3); col("sR", 4.2, 5, -3, 2.3);
    const TOPS = ["#7E57C2", "#43A047", "#EF6C00", "#00838F", "#AD1457", "#6D4C41", "#3949AB", "#F9A825"]; seats.filter((_, i) => (low ? i % 2 === 0 : i !== 3)).forEach((s, i) => rt.person("fan" + i, i % 2 ? "npcMan" : "npcWoman", { x: s[0], z: s[1], ry: s[2] }, { pose: { sit: true }, colors: i % 2 ? { Shirt: TOPS[i % 8], Pants: "#37474F" } : { Top: TOPS[i % 8], Bottom: "#37474F" }, faceLulu: false }));
    JUDGES.forEach((J, i) => rt.person(J.id, J.key, { x: 1.5 - i * 1.5, z: 5.05, ry: Math.PI }, { name: J.name, colors: J.colors, faceLulu: false })); rt.person("tzippy", "npcWoman", { x: 3.35, z: 4.2, ry: Math.PI * 1.1 }, { name: "Tzippy", colors: { Top: "#1E8A8A", Bottom: "#3A3A4A" }, role: "clerk" });
    // their cards (face down till they're asked)
    rt.data.cards = JUDGES.map((J, i) => { const c = document.createElement("canvas"); c.width = c.height = 128; const tx = rt.own(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.62, 0.62)), rt.own(new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide, toneMapped: false }))); m.position.set(1.5 - i * 1.5, 1.32, 4.4); m.rotation.y = Math.PI; m.visible = false; rt.add(m); return { m, c, tx }; });
    bakeBoxes(rt, list, true); rt.pointLight("ring", "#FFE8C4", 9, 13).position.set(0, 3.6, 0); rt.pointLight("table", "#FFF1DA", 4, 7).position.set(0, 2.6, 3.2); rt.pointLight("front", "#FFE0B0", 3.4, 8, 1.6, true).position.set(0, 3, -4);
    SW.rt = rt; const Dt = rt.data; Dt.zoo = []; Dt.S = null; entry(rt); rivals(rt, plan((SW.force.seed != null ? SW.force.seed : (Math.random() * 1e9)) | 0, save().last));
    rt.hot({ id: "tzippy", x: 3.2, z: 3.2, r: 1.5, who: "tzippy", label: "🏆 Enter the show", action: r => desk(r) }); for (const i of [0, 1, 2]) rt.hot({ id: "rival" + i, x: -3.3 + i * 0.95, z: -3.55, r: 0.8, who: "riv" + i, label: () => (Dt.P ? `Look at ${Dt.P.rivals[i].pet}` : ""), action: async r => { const v = Dt.P.rivals[i]; r.bubble(pickOf(v.say), r.byId["riv" + i].p.obj, 3.4); } });
    rt.timers.push({ once: true, t: 1.2, gate: false, fn: () => !rt.disposed && rt.bubble(pickOf(L.hello), rt.byId.tzippy.p.obj, 4) });
}
/** An animal on this floor: { a, x, z, h, v } — moved by the show, not by the pet system. */
function beast(rt, sp, look, scale, wear) { const a = makeAnimal(sp, { look, wear, scale: scale || SIZE[sp + "." + look] || SIZE[sp] || 1 }); rt.set.add(a.group); rt.own(a); const b = { a, sp, x: 0, z: 0, h: 0, v: 0, to: null, act: "", put(x, z, h) { this.x = x; this.z = z; this.h = h; } }; rt.data.zoo.push(b); return b; }
/** Hers: whoever came with her, else Shmulik the turtle. */
function entry(rt) { const p = ctx.pets && ctx.pets.active(); const mine = p && p.species !== "hamster" ? p : null; rt.data.mine = mine; const b = mine ? beast(rt, mine.species, mine.look, 0, wearDefs(mine.wear)) : beast(rt, "turtle", "box", 3); b.name = mine ? mine.name : "Shmulik"; b.put(0.9, -3.9, 0); rt.data.me = b; }
function rivals(rt, P) { useKit(RIG, defineFarmSpecies); const Dt = rt.data;          // (Zalmen's Professor is a chicken: the farm teaches the kit its animals only once it is built, and the door was stuck for who had never been near it)
    Dt.P = P; Dt.riv = P.rivals.map((v, i) => { rt.person("riv" + i, v.key, { x: -3.3 + i * 0.95, z: -4.35, ry: 0 }, { name: v.who, colors: v.colors }); const b = beast(rt, v.sp, v.look, v.scale); b.put(-3.0 + i * 0.95, -3.85, 0); return b; }); }

function tick(rt, dt) {
    const Dt = rt.data; if (PW.comp && PW.comp.group.parent !== ctx.scene && Dt.mine && !PW.comp.shoulder) PW.comp.group.visible = false; else if (PW.comp && PW.comp.shoulder && Dt.mine) PW.comp.group.visible = false;      // (she's drawn once: in the show)
    const me = rt.lulu.obj.position; if (!Dt.S && Dt.me && !rt.mode) { const b = Dt.me, d = Math.hypot(me.x - b.x, me.z - b.z); if (d > 1.7) b.to = { x: me.x, z: me.z, v: 2.4, stop: 1.2 }; }
    for (const b of Dt.zoo) {
        if (b.to) { const dx = b.to.x - b.x, dz = b.to.z - b.z, d = Math.hypot(dx, dz); if (d < (b.to.stop || 0.15)) { b.v = 0; b.to = null; } else { b.v = Math.min(b.to.v || 1.4, d * 3); b.h += Math.atan2(Math.sin(Math.atan2(dx, dz) - b.h), Math.cos(Math.atan2(dx, dz) - b.h)) * Math.min(1, dt * 7); b.x += Math.sin(b.h) * b.v * dt; b.z += Math.cos(b.h) * b.v * dt; } }
        const g = b.a.group; g.position.set(b.x, b.y || 0, b.z); g.rotation.y = b.h; if (b.v > 0.05) b.a.move(b.v); else if (!b.busy) b.a.set(b.act || (b.a.clips.sit ? "sit" : "idle")); else if ((b.busy -= dt) <= 0) b.busy = 0; b.a.update(dt);
    }
    if (Dt.lens && rt.focusAt) { const f = SHOTS[Dt.lens].focus; rt.focusAt.set(me.x + (f[0] - me.x) / 0.45, me.y + (f[1] - me.y) / 0.45, me.z + (f[2] - me.z) / 0.45); }      // (she walks, the picture doesn't)
    for (const c of Dt.cards) if (c.up > 0) { c.up += dt * 4; c.m.visible = true; c.m.scale.setScalar(Math.min(1, c.up - 1 < 0 ? 0.01 : Math.min(1, c.up - 1))); c.m.position.y = 0.95 + 0.2 * Math.min(1, Math.max(0, c.up - 1)); }
}
/** The lens, held where the show wants it (camTo + `fixed`: her own free camera is hers again after camBack). */
const SHOTS = { ring: { focus: [0, 0.5, CZ], cam: { dist: 6.6, height: 3.1, yaw: Math.PI, lookY: 0 } }, judges: { focus: [0, 1.45, 4.5], cam: { dist: 4.4, height: 0.75, yaw: Math.PI, lookY: 0 } }, face: { focus: [0.45, 0.8, CZ - 0.25], cam: { dist: 3.1, height: 0.7, yaw: 0, lookY: 0.05 } }, pet: { focus: [0.35, 0.7, CZ - 0.3], cam: { dist: 3.6, height: 0.9, yaw: 0, lookY: 0.05 } } };
const lens = (rt, k) => { rt.data.lens = k; const q = SHOTS[k]; camTo(rt, { focus: q.focus, cam: Object.assign({}, q.cam, { lookY: q.cam.lookY + (window.innerHeight <= 460 ? 0.55 : 0) }) }, THREE);      // (sideways the words take the top: she stands a little lower)
    rt.def.cam = Object.assign({}, rt.def.cam, { fixed: true }); };
const act = (b, clip, s) => { if (!b.a.clips[clip]) clip = b.a.clips.speak ? "speak" : "idle"; b.a.set(clip, { restart: true, once: true }); b.busy = s || 1.2; };
function showCard(rt, i, n) { const c = rt.data.cards[i], g = c.c.getContext("2d"); g.fillStyle = "#FFFDF6"; g.fillRect(0, 0, 128, 128); g.strokeStyle = n >= 8 ? "#3E9A58" : n >= 5 ? "#E8A33D" : "#D7263D"; g.lineWidth = 9; g.strokeRect(5, 5, 118, 118); g.fillStyle = "#2B1B2E"; g.font = "900 84px Fredoka, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n === 0 ? "✗" : String(n), 64, 70); c.tx.needsUpdate = true; c.up = 1; tone(n >= 8 ? 880 : n >= 5 ? 620 : 330, 0.12, "triangle", 0.12); }
const hideCards = rt => rt.data.cards.forEach(c => { c.up = 0; c.m.visible = false; });
const wait = (rt, s) => rt.wait(ctx.skipping ? 0.05 : s), crowd = (rt, clip) => { for (const q of rt.people) if (q.id.startsWith("fan")) { try { q.cheerT = clip === "cheer" ? 1.6 : 0; if (clip !== "cheer") q.p.act("flinch"); } catch (e) { /* no such gesture */ } } };

// ── Tzippy's desk: in, a slice, a sleeve ──
async function desk(rt) {
    const S = save(), Dt = rt.data, o = rt.byId.tzippy, opt = { person: o, emoji: "🏆" }; if (Dt.S) return; if (!Dt.mine && !Dt.told) { Dt.told = true; await rt.say("Tzippy", L.noPet, opt); }
    for (;;) {
        const sly = Dt.kugel || Dt.squeak, i = await rt.choose("Tzippy", S.shame != null && dayNo() - S.shame <= T.squeak.days && !Dt.saw ? pickOf(L.shame) : pickOf(L.hello), L.menu.map(m => m.replace("{name}", Dt.me.name).replace("{fee}", T.fee).replace("{kugel}", T.kugel.cost)), opt); Dt.saw = true;
        if (i === 0) { if (!rt.pay(T.fee)) { rt.bubble(L.poor, o.p.obj, 3); return; } return play(rt); }
        if (i === 1) { if (sly) { rt.bubble(L.both, rt.lulu.obj, 2.4); continue; } if (!rt.pay(T.kugel.cost)) { rt.bubble(L.poor, o.p.obj, 3); continue; } Dt.kugel = true; note("kugel"); await rt.say("Cousin Heshy", pickOf(L.kugel), { person: rt.byId.heshy, emoji: "🍰" }); continue; }
        if (i === 2) { if (sly) { rt.bubble(L.both, rt.lulu.obj, 2.4); continue; } Dt.squeak = true; note("squeak"); A.sfxFoley("squeak"); rt.bubble(pickOf(L.squeak), o.p.obj, 3); continue; }
        return;
    }
}

// ── the show ──
async function play(rt) {
    const Dt = rt.data, S = save(), P = Dt.P, me = Dt.me, roll = () => Math.random(), F = SW.force, today = dayNo(), recent = S.kugel.filter(d => today - d <= T.kugel.back).length, shamed = S.shame != null && today - S.shame <= T.squeak.days;
    const R = Dt.S = { me: 0, o: P.rivals.map(() => 0), perf: [], out: false, dq: false, cards: [] }; S.n++; if (Dt.kugel) { S.kugel = S.kugel.filter(d => today - d <= T.kugel.back).concat(today); } saveSoon(); note("start", { rounds: P.rounds.join() }); emit("animals:show", { ev: "start" });
    const goat = Dt.mine && Dt.mine.species === "goat" && (F.goat != null ? F.goat : Math.random() < 0.5);
    try {
        await rt.walkTo(0.9, -1.2, 3); me.to = { x: 0, z: CZ - 0.4, v: 1.6 }; await wait(rt, 1.2);
        for (let k = 0; k < P.rounds.length; k++) {
            const q = P.rounds[k]; hideCards(rt); lens(rt, "ring"); title(L.round[q][0], L.round[q][1]); big(""); dots(0, []); A.sfxFoley("clink"); await wait(rt, 1.9); if (rt.disposed) return;
            const perf = await ROUND[q](rt, me); if (rt.disposed) return; R.perf.push(+perf.toFixed(2)); note("round", { q, perf: +perf.toFixed(2) }); big(""); keys(null);
            if (k === 0 && (Dt.squeak || Dt.kugel)) lens(rt, "judges");
            if (Dt.squeak && k === 0 && (F.squeak != null ? F.squeak : Math.random() < squeakOdds(shamed))) { A.sfxFoley("squeak"); await wait(rt, 0.7); A.sfxFoley("squeak"); rt.bubble(pickOf(L.sleeve), rt.byId.pfeffer.p.obj, 3.4); crowd(rt, "gasp"); await wait(rt, 2.6); R.dq = true; S.shame = today; saveSoon(); break; }
            if (Dt.kugel && k === 0 && (F.crumbs != null ? F.crumbs : Math.random() < crumbOdds(recent))) { R.out = true; rt.bubble(pickOf(L.crumbs), rt.byId.pfeffer.p.obj, 3.6); await wait(rt, 2.6); }
            lens(rt, "judges"); dots(0, []); const cs = cards(perf, q, me.sp, roll, { bribed: Dt.kugel && !R.out, out: R.out }); R.cards.push(cs); R.me += sum(cs); title(`${me.name}…`, "");
            for (const i of [0, 1, 2]) { await wait(rt, 0.75); showCard(rt, i, cs[i]); if (i === (k + 1) % 3 || (i === 1 && Dt.kugel && !R.out && k === 0)) rt.bubble(pickOf(i === 1 && Dt.kugel && !R.out ? L.judge.bribed : cs[i] >= 8 ? L.judge.hi : cs[i] >= 5 ? L.judge.mid : L.judge.lo), rt.byId[JUDGES[i].id].p.obj, 2.8); } if (sum(cs) >= 22) { crowd(rt, "cheer"); act(me, "happy", 1.4); }
            // the others, in a line each: the score that matters is the board's
            P.rivals.forEach((v, i) => { const p = Math.max(0.05, rivalPerf(v, q, S.wins, roll()) - (Dt.squeak && q === "walk" ? T.squeak.off : 0)), c = cards(p, q, v.sp, roll, { out: R.out }); R.o[i] += sum(c); }); await wait(rt, 1.6);
            title("After round " + (k + 1), [[me.name, R.me], ...P.rivals.map((v, i) => [v.pet, R.o[i]])].sort((a, b) => b[1] - a[1]).map(x => `${x[0]} ${x[1]}`).join(" · ")); await wait(rt, 1.9);
        }
        if (rt.disposed) return; hideCards(rt); dots(0, []);
        if (R.dq) { title(L.dq); note("dq"); LS.store.news = { day: today, kind: "showCheat" }; if (ctx.react && ctx.react.did) try { ctx.react.did("showCheat", { wild: 1 }, [], "block"); } catch (e) { /* react is off */ } R.place = 4; await wait(rt, 2.6); return finish(rt, R); }
        if (goat) { act(me, "yank", 0.6); A.sfxFoley("crunch"); await wait(rt, 0.6); me.a.set("chew"); me.busy = 3; rt.bubble(L.goat, rt.byId.katz.p.obj, 3.6); note("goat"); R.me = Math.round(R.me * 0.5 + Math.max(...R.o) * 0.5 + (Math.random() < 0.6 ? 2 : -3)); await wait(rt, 3); crowd(rt, "cheer"); }
        R.place = F.place || place(R.me, R.o); await finish(rt, R);
    } finally { ui(false); Dt.lens = ""; camBack(rt); Dt.S = null; Dt.kugel = Dt.squeak = false; if (!rt.disposed) { hideCards(rt); rt.data.P = Object.assign(plan((Math.random() * 1e9) | 0, P.rounds[0]), { rivals: P.rivals }); } }
}
async function finish(rt, R) {
    const Dt = rt.data, S = save(), me = Dt.me, name = me.name, say = t => t.replace(/\{pet\}/g, name), tz = rt.byId.tzippy.p.obj; S.last = Dt.P.rounds[0];
    lens(rt, "face"); me.to = null; me.put(0, CZ - 0.2, 0); rt.lulu.obj.position.set(0.95, 0, CZ - 0.3); rt.lulu.obj.rotation.y = 0;
    if (R.place === 1) {
        S.wins++; title(say(pickOf(L.win)), `${R.me} ${+R.me === 1 ? "point" : "points"}`); A.sfxFanfare(); crowd(rt, "cheer"); act(me, "happy", 1.4); for (let i = 0; i < 3; i++) { rt.burst(new THREE.Vector3(me.x, 1.1, me.z), CONFETTI, 18, 2.4, 0.06); await wait(rt, 0.6); }
        if (Dt.mine) { S.champ = { name, day: dayNo() }; LS.store.news = { day: dayNo(), kind: "showWin", pet: name.slice(0, 20) }; if (!Dt.mine.guest && ctx.pets.give) { const g = ctx.pets.give("showRosette", {}); if (["dog", "cat", "rabbit", "parrot"].includes(Dt.mine.species)) { ctx.pets.wear(Dt.mine.id, "showRosette"); me.a.dress(wearDefs({ neck: "showRosette" })); } note("rosette", { fresh: g.ok }); const food = { parrot: "seeds", rabbit: "greens", turtle: "flakes" }[Dt.mine.species] || "kibble"; ctx.pets.give(food, {}); } if (ctx.earn && ctx.earn.first) try { ctx.earn.first("animals.show", "First place at the pet show"); } catch (e) { /* earn's own rules */ } }
        if (ctx.react && ctx.react.did) try { ctx.react.did("petShow", { trusted: 1 }, [], "block"); } catch (e) { /* react is off */ }
    } else { if (!R.dq) { title(say(R.place === 2 ? pickOf(L.second) : pickOf(L.last)), `${R.me} ${+R.me === 1 ? "point" : "points"} · place ${R.place}`); rt.bubble(R.place === 2 ? "Clap for Lulu! Clap like you mean it!" : "Everybody's a winner. Except by points.", tz, 3.2); crowd(rt, R.place === 2 ? "cheer" : ""); } await wait(rt, 2.6); }
    saveSoon(); note("end", { place: R.place, me: R.me, o: R.o.join(), dq: R.dq, out: R.out }); emit("stat", { id: "petShows", n: 1 }); emit("animals:show", { ev: "end", place: R.place, dq: R.dq }); await wait(rt, 1.2);
}

// ── the rounds: each → 0…1 ──
const lure = () => pickOf(L.lure.walk);
const ROUND = {
    walk(rt, me) {
        const C = T.walk, n = C.pulls, res = []; lens(rt, "ring"); let t = 0, next = C.first, open = 0, early = 0, a = Math.PI, flash = 0; dots(n, res); const LL = rt.lulu.obj;
        return rt.runMode({ tap: true, dbg: { get open() { return open > 0; } }, update: (_, dt, P) => {
            t += dt; const slow = open > 0 ? 0.25 : 1; a -= C.speed / C.r * dt * slow; const x = Math.sin(a) * C.r, z = CZ + Math.cos(a) * C.r, hx = Math.sin(a - 1.571), hz = Math.cos(a - 1.571);
            if (open > 0) { me.to = null; me.v = 0; } else { const w = a - 0.45; me.to = { x: Math.sin(w) * (C.r - 0.55), z: CZ + Math.cos(w) * (C.r - 0.55), v: 2.6, stop: 0.05 }; }
            const lx = Math.sin(a) * (C.r + 0.25), lz = CZ + Math.cos(a) * (C.r + 0.25); LL.position.set(lx, 0, lz); LL.rotation.y = Math.atan2(hx, hz); rt.lulu.update(dt, { walk: C.speed * slow }); void x; void z;
            const press = P.interact || P.confirm; if (flash > 0 && (flash -= dt) <= 0) big("");
            if (open > 0) { open -= dt; if (press) { res.push(true); open = 0; act(me, "speak", 0.7); big(pickOf(L.lure.good)); flash = 0.9; tone(760, 0.09, "triangle", 0.12); dots(n, res); next = t + C.gap[0] + Math.random() * (C.gap[1] - C.gap[0]); } else if (open <= 0) { res.push(false); act(me, "eat", 1.2); big(pickOf(L.lure.miss)); flash = 1.1; tone(220, 0.16, "sawtooth", 0.06); dots(n, res); next = t + C.gap[0] + 0.8; } }
            else if (press) { early++; big(L.lure.early); flash = 0.9; }
            else if (res.length < n && t > next) { open = C.react; big(`${lure()} ${L.lure.pull}`); flash = 0; tone(1200, 0.07, "square", 0.05); }
            return res.length >= n && open <= 0 && flash <= 0.3;
        } }).then(() => { LL.position.set(0.9, 0, -1.2); me.to = { x: 0, z: CZ - 0.4, v: 1.8 }; return Math.max(0.02, res.filter(Boolean).length / n - Math.min(0.4, early * 0.08)); });
    },
    async alike(rt, me) {
        const C = T.alike, res = []; me.to = null; me.put(0, CZ - 0.2, 0); rt.lulu.obj.position.set(0.95, 0, CZ - 0.3); rt.lulu.obj.rotation.y = 0; lens(rt, "face"); dots(C.poses, res);
        const herHead = rt.lulu.obj.getObjectByName("Head"); let got = null, t = 0, want = "", i = 0, gap = 0.7, mine = "", last = ""; keys(k => { got = k; });
        await rt.runMode({ dbg: { get want() { return want; }, press(k) { got = k; } }, update: (_, dt, P) => {
            const st = ctx.input && ctx.input.move ? ctx.input.move : null; void st; const x = P.x || 0, z = P.z || 0; if (!got && Math.hypot(x, z) > 0.55 && want) { const v = Math.abs(x) > Math.abs(z) ? (x < 0 ? "L" : "R") : "U"; got = v; }
            const H0 = me.a.bone("head") || me.a.bone("neck"); rt.lulu.update(dt, {}); if (herHead && mine) { herHead.rotation.y += mine === "L" ? -0.7 : mine === "R" ? 0.7 : 0; herHead.rotation.x += mine === "U" ? -0.5 : 0; }
            if (gap > 0) { gap -= dt; if (gap <= 0) { mine = ""; let q; do q = "LUR"[Math.floor(Math.random() * 3)]; while (q === last && Math.random() < 0.7); want = last = q; got = null; t = C.show - i * C.faster; big(L.face[q]); tone(660, 0.06, "square", 0.05); } }
            else if (want) { t -= dt; if (got || t <= 0) { const ok = got === want; res.push(ok); mine = got || ""; big(ok ? pickOf(L.same) : got ? pickOf(L.other) : "…"); tone(ok ? 880 : 240, 0.1, "triangle", 0.1); if (ok) act(me, "speak", 0.5); dots(C.poses, res); i++; me.pose = want; want = ""; got = null; gap = 0.95; } }
            const Pz = want || me.pose; if (H0 && Pz) me.a.lookAt(new THREE.Vector3(me.x + (Pz === "L" ? -2.4 : Pz === "R" ? 2.4 : 0), Pz === "U" ? 3.6 : 0.6, me.z + 1.5)); return i >= C.poses && gap < 0.3;
        } }); me.a.lookAt(null); me.pose = ""; keys(null); return res.filter(Boolean).length / C.poses;
    },
    async still(rt, me) {
        const C = T.still; let t = 0, ended = 0, k = -1; me.to = null; me.put(0, CZ - 0.4, 0); me.act = me.a.clips.lie ? "lie" : "sit"; lens(rt, "pet"); rt.lulu.obj.position.set(1.0, 0, CZ - 0.2); rt.lulu.obj.rotation.y = 0; let armed = 0.6, moved = false;
        await rt.runMode({ tap: true, dbg: { get t() { return t; } }, update: (_, dt, P) => {
            if (ended > 0) { ended -= dt; return ended <= 0; } t += dt; armed -= dt; rt.lulu.update(dt, {}); const q = Math.floor(t / (C.secs / C.lures)); if (q !== k && t > 0.8) { k = q; big(pickOf(L.temptation)); tone(980, 0.05, "square", 0.05); } dots(C.lures, Array.from({ length: Math.min(C.lures, q) }, () => true));
            if (armed <= 0 && (P.interact || P.confirm || Math.hypot(P.x || 0, P.z || 0) > 0.7)) { moved = true; me.act = ""; act(me, "speak", 1); big(pickOf(L.moved)); tone(200, 0.2, "sawtooth", 0.07); crowd(rt, "gasp"); ended = 1.4; return false; }
            if (t >= C.secs) { big(L.held); ended = 1.2; crowd(rt, "cheer"); } return false;
        } }); me.act = ""; return moved ? Math.min(0.75, 0.1 + t / C.secs * 0.65) : 1;
    },
    async excuse(rt, me) {
        const E = L.excuse[(SW.force.excuse != null ? SW.force.excuse : rt.data.P.excuse) % L.excuse.length], opts = E.slice(1), J = JUDGES[Math.floor(Math.random() * 3)]; me.to = { x: 0.2, z: CZ + 1.6, v: 1.4 };
        const i = await rt.choose(J.name, E[0], opts.map(o => `"${o[0]}"`), { person: rt.byId[J.id], emoji: "⚖️" }), o = opts[Math.max(0, i)]; if (rt.disposed) return 0; rt.bubble(o[0], rt.lulu.obj, 2.6); await wait(rt, 1.4); const love = o[1] === J.id, v = love ? 0.97 : o[2]; crowd(rt, love ? "cheer" : ""); return v;      // (whoever asked is the one to please: read the judge)
    },
};

defineInterior({ id: ROOM, name: "The Pet Show", short: "the show", emoji: "🏆", title: "🏆 THE GRAND PET SHOW", tagline: "All animals. No refunds.", model: "petshow_kit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#f6e7cc", bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.3, z1: D / 2 - 0.35 }, cam: { dist: 7.2, height: 3.6, yaw: Math.PI, lookY: 0.4 }, ceil: 3.6,
    build, tick, beforeLeave(rt) { if (PW.comp) PW.comp.group.visible = true; ui(false); return Promise.resolve(); } });
on("interior:leave", e => { if (e && e.id === ROOM) { SW.rt = null; ui(false); if (PW.comp) PW.comp.group.visible = true; } });
on("title", () => ui(false));

// (one breath between two rooms: the store's is gone before the hall's begins, like features/subway's stairs)
registerState("petShowStep", { hud: true, touch: true, pausable: false, world: false, driving: false, enter() {}, exit() {}, update() {} });
on("boot", () => { if (ctx.town && ctx.town.allowState) ctx.town.allowState("petShowStep"); });       // (the town stays up behind it: she came out of the show on a country road)
/** Tzippy's row in the store (pets/store/shop.js › ask): the door to the back. rt = the store's room. */
export function toShow(rt) {
    if (!showOpen()) { rt.bubble(pickOf(L.shut), rt.byId.clerk.p.obj, 3.6); return false; }
    const out = rt.opts.exit; rt.opts.exit = () => { const r = ctx.interiors[ROOM]; setState("petShowStep"); if (r) r.enter({ from: "foot", door: rt.opts.door, exit: out }); else out(); }; rt.leave(); return true;
}
/** On the street: somebody saw the show (two real days). */
export function fansTick(dt) { const c = LS.store.show && LS.store.show.champ, p = ctx.pets.active(); if (!c || !p || p.name !== c.name || dayNo() - c.day > 2 || ctx.state !== "footRun" || !PW.comp) return; if ((SW.fanT -= dt) > 0) return; SW.fanT = 45 + Math.random() * 45; const q = ctx.homes && ctx.homes.pedNear && ctx.homes.pedNear(PW.comp.x, PW.comp.z, 7, r => r.kind !== "bike" && r.type !== "dog"); if (q) { q.face(PW.comp.x, PW.comp.z, 4); q.say(pickOf(L.fans).replace("{pet}", c.name), 3); note("fan"); } else SW.fanT = 4; }
export const showNews = n => (n.kind === "showWin" ? L.news.win.replace("{pet}", n.pet || "animal") : n.kind === "showCheat" ? L.news.cheat : "");
