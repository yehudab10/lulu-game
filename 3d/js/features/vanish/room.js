// features/vanish/room.js — 📷 SECOND FLOOR, IN THE BACK: the room she makes look as if something happened. Everything by hand: tip the chair, open the window, an umbrella indoors; the suitcase
// and the poster have to go. Then she looks through the camera, aims, and takes the picture; whoever is supposed to be gone stands behind a screen and keeps looking out.
// The picture is the real one, drawn off this very room; the client looks at it later (street.js › show). Then one more thing for the suitcase, a new name, and where to.
import * as THREE from "three";
import { ctx, css, setState } from "../../core/ctx.js";
import { models } from "../../models.js";
import { input, addTouchButton } from "../../input.js";
import { defineInterior } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { shell, sign } from "../wallst/kit.js";
import { Bag, words } from "../works/parts.js";
import { dress } from "../gone/carts.js";
import * as R from "./rules.js";
import { PAIR, CASES, ROOM as T, TUNE, LULU, PLAN } from "./data.js";
import { PR, snapped, taken } from "./pair.js";
import { S, F, V, live, pick, fill, face, ME, spend, log, oops, roll, saveSoon, emit } from "./state.js";

export const ID = "vanishRoom", RM = { W: 7, D: 6.4, H: 2.9 }, X = { rt: null, vf: null };
if (!models.vanish_room) { const g = new THREE.Group(); g.name = "vanish_room"; for (const [n, z] of [["Spot_door", -3], ["Spot_lulu", -2.1]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(-1.6, 0, z); g.add(o); } models.vanish_room = g; }
css("vanish", `
.vanish-bar { position: absolute; left: 50%; bottom: 34%; width: min(300px, 70vw); height: 26px; margin-left: calc(min(300px, 70vw) / -2); border-radius: 16px; background: rgba(33,18,46,.86); border: 3px solid #fff; overflow: visible; }
@media (min-aspect-ratio: 1/1) { .vanish-bar { bottom: 50%; } }
/* (held sideways it lay right across both faces: lower there, above the words) */
@media (max-height: 480px) { .vanish-bar { bottom: 27%; width: 220px; margin-left: -120px; } }
.vanish-bar i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 12px; background: linear-gradient(90deg, #80DEEA, #FF7043); } .vanish-bar b { position: absolute; top: -5px; bottom: -5px; border: 3px solid #FFD54F; border-radius: 9px; box-sizing: border-box; }
.vanish-bar span, .vanish-bar em { position: absolute; top: -4px; font: 26px/30px serif; font-style: normal; } .vanish-bar span { left: -36px; } .vanish-bar em { right: -36px; }
#vanishVf { position: fixed; pointer-events: none; box-shadow: 0 0 0 3000px rgba(10,6,14,.72); border: 2px solid rgba(255,255,255,.85); border-radius: 6px; } #vanishVf::before, #vanishVf::after { content: ""; position: absolute; background: rgba(255,255,255,.28); } #vanishVf::before { left: 33.3%; right: 33.3%; top: 0; bottom: 0; background: none; border: solid rgba(255,255,255,.22); border-width: 0 1px; } #vanishVf::after { top: 33.3%; bottom: 33.3%; left: 0; right: 0; background: none; border: solid rgba(255,255,255,.22); border-width: 1px 0; }
#vanishVf b { position: absolute; right: 8px; top: 8px; width: 11px; height: 11px; border-radius: 50%; background: #FF5252; }
`);
addTouchButton({ id: "vanishSnap", emoji: "📷", label: "SNAP", action: "interact", visible: () => !!(X.vf && X.vf.on && !ctx.dialogOpen) });

const SKY = "#8FB6D9";
/** The movable things: how each one stands before (a) and after (b): [x, y, z, rx, ry, rz]; at = where it is in the picture once done (bad: before); hot = where she stands to reach it. */
const THINGS = {
    chair: { a: [0.35, 0, 1.55, 0, 2.7, 0], b: [0.15, 0.24, 1.2, 0, 2.2, Math.PI / 2], at: [0.1, 0.3, 1.2], hot: [-0.15, 1.0], make(b) { b.box(0.44, 0.06, 0.44, "#A1662F", 0, 0.46, 0); b.box(0.44, 0.5, 0.05, "#8D5524", 0, 0.76, -0.2); for (const x of [-0.18, 0.18]) for (const z of [-0.18, 0.18]) b.box(0.05, 0.45, 0.05, "#7A4A1C", x, 0.22, z); } },
    plate: { a: [1.05, 0.79, 1.55, 0, 0, 0], b: [0.8, 0.03, 0.72, 0, 0.6, 0], at: [0.8, 0.05, 0.72], hot: [1.1, 0.9], make(b) { b.cyl(0.17, 0.12, 0.025, "#FFFFFF", 0, 0.01, 0, {}, 18); b.cyl(0.13, 0.13, 0.008, "#90CAF9", 0, 0.025, 0, {}, 18); b.box(0.15, 0.07, 0.12, "#C98A2B", 0.01, 0.06, 0); b.box(0.15, 0.015, 0.12, "#8D5524", 0.01, 0.1, 0); } },
    umbrella: { a: [-1.86, 0.02, 0.36, 0.12, 0.2, 0.1], b: [-0.62, 0.5, 0.5, 1.95, 0.5, 0], at: [-0.62, 0.45, 0.5], hot: [-1.55, 0.25], make(b) { b.cyl(0.035, 0.012, 0.62, "#7B1FA2", 0, 0.38, 0, {}, 10); b.cyl(0.012, 0.012, 0.9, "#5D4037", 0, 0.45, 0); b.torus(0.05, 0.013, "#5D4037", 0.05, 0.92, 0, {}, Math.PI, 8); },
        open(b) { for (let i = 0; i < 8; i++) { const g = new THREE.ConeGeometry(0.56, 0.3, 1, 1, true, i * Math.PI / 4, Math.PI / 4); for (const d of [1, -1]) { const q = g.clone(); if (d < 0) { const p = q.index.array; for (let k = 0; k < p.length; k += 3) { const t = p[k]; p[k] = p[k + 1]; p[k + 1] = t; } const nn = q.attributes.normal.array; for (let k = 0; k < nn.length; k++) nn[k] = -nn[k]; } b.add(q, i % 2 ? "#7B1FA2" : "#F48FB1", 0, 0.3, 0); } } b.cyl(0.013, 0.013, 0.86, "#5D4037", 0, 0.02, 0); b.ball(0.025, "#5D4037", 0, 0.47, 0); b.torus(0.05, 0.013, "#5D4037", 0.05, -0.42, 0, { rz: Math.PI }, Math.PI, 8); } },
    frame: { a: [0.85, 1.95, 3.13, 0, Math.PI, 0], b: [0.85, 1.93, 3.13, 0, Math.PI, 0.32], at: [0.85, 1.94, 3.13], hot: [0.75, 2.5], make(b) { b.box(0.62, 0.48, 0.04, "#C9A646", 0, 0, 0); b.box(0.54, 0.4, 0.045, "#CFE8D5", 0, 0, 0.004); b.box(0.54, 0.13, 0.05, "#7CB342", 0, -0.13, 0.004); b.ball(0.07, "#FFB300", 0.14, 0.08, 0.02, { sz: 0.3 }); b.box(0.16, 0.12, 0.05, "#FFFFFF", -0.12, -0.03, 0.006); } },
    plant: { a: [-1.72, 0, 2.62, 0, 0, 0], b: [-1.45, 0.16, 1.95, 0, -0.7, -Math.PI / 2 - 0.1], at: [-1.1, 0.25, 1.75], hot: [-1.5, 2.0], make(b) { b.cyl(0.19, 0.14, 0.32, "#C8643C", 0, 0.16, 0, {}, 16); b.cyl(0.2, 0.2, 0.05, "#B4552F", 0, 0.32, 0, {}, 16); b.cyl(0.17, 0.17, 0.02, "#4E342E", 0, 0.34, 0, {}, 14); b.cyl(0.022, 0.03, 0.5, "#6D8B3A", 0, 0.58, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.13 + (i % 3) * 0.05; b.ball(0.13, ["#3F8F4A", "#57A85A", "#2F7A40"][i % 3], Math.sin(a) * r, 0.72 + i * 0.055, Math.cos(a) * r, { sx: 1.35, sy: 0.42, sz: 0.8, ry: a, rz: 0.35 }, 8); } } },
    window: { a: [-0.9, 1.62, 3.12, 0, Math.PI, 0], b: [-0.9, 1.62, 3.12, 0, Math.PI, 0], at: [-0.9, 1.6, 3.1], hot: [-0.9, 2.5], make() {} },
    suitcase: { bad: 1, a: [-1.15, 0, 0.95, 0, 0.4, 0], b: [-3.12, 0, 1.5, 0, Math.PI / 2, 0], at: [-1.15, 0.35, 0.95], hot: [-1.0, 0.45], back: [-2.3, 0.45], make(b) { b.box(0.62, 0.46, 0.22, "#C62828", 0, 0.27, 0); for (const x of [-0.2, 0.2]) b.box(0.05, 0.47, 0.23, "#5D4037", x, 0.27, 0); b.torus(0.08, 0.016, "#5D4037", 0, 0.52, 0, {}, Math.PI, 10); b.cyl(0.07, 0.07, 0.235, "#FFF59D", 0.02, 0.32, 0, { rx: Math.PI / 2 }, 14); b.box(0.12, 0.06, 0.235, "#4FC3F7", -0.02, 0.16, 0); } },
    poster: { bad: 1, a: [1.65, 1.68, 3.12, 0, Math.PI, 0], b: [2.0, 0.05, 1.0, 0, 0.5, 0], at: [1.65, 1.68, 3.1], hot: [1.7, 2.5], hide: 1, make(b) { b.box(0.8, 1.06, 0.012, "#FFFFFF", 0, 0, -0.005); } },
    note: { bad: 1, a: [0.12, 1.42, 3.12, 0, Math.PI, 0.05], b: [0.12, 0.05, 2.9, 0, 0, 0], at: [0.12, 1.42, 3.1], hot: [0.1, 2.5], hide: 1, make(b) { b.box(0.36, 0.42, 0.01, "#FFF59D", 0, 0, -0.005); } },
};
const HIM = { x: 2.55, z: 2.86, out: 1.72, zOut: 2.62 }, CAM = { x: 0.15, y: 1.36, z: -1.62 }, FOV = 46, own = (rt, o) => { o.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); return o; };
const job = () => PR.guest || S.job, C = () => CASES[job().c];          // (a friend with the camera: somebody else's job stands in)
const place = (o, p) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(p[3], p[4], p[5], "YXZ"); };

function build(rt) {
    X.rt = rt; const { W, D, H } = RM, K = shell(rt, { W, D, H, floor: ["#B98D5E", "#A67B4E"], wall: "#DCC9A3", side: "#D2BD95", front: "#C4AE86", frontGlass: false, strips: false, shine: false, tone: "#7A5A3A" }), b = new Bag(), j = job(); K.bake();
    // what stays: the rug, the couch, the table, the screen, a shelf, a radiator, the camera on its legs
    b.cyl(1.25, 1.25, 0.02, "#8E3B46", 0.1, 0.012, 1.0, { sx: 1.25 }, 30); b.cyl(1.02, 1.02, 0.022, "#D9B36C", 0.1, 0.014, 1.0, { sx: 1.25 }, 30); b.cyl(0.92, 0.92, 0.024, "#A34A55", 0.1, 0.016, 1.0, { sx: 1.25 }, 30);
    b.box(0.86, 0.3, 2.0, "#4E7D7A", -2.42, 0.3, 1.5); b.box(0.22, 0.86, 2.0, "#42706D", -2.76, 0.45, 1.5); for (const z of [0.42, 2.58]) b.box(0.86, 0.58, 0.2, "#42706D", -2.42, 0.34, z); for (const z of [1.02, 1.98]) b.box(0.66, 0.15, 0.9, "#5C918D", -2.34, 0.5, z); b.box(0.12, 0.36, 0.4, "#E8B64C", -2.52, 0.72, 0.86, { rz: 0.25 });
    b.box(1.15, 0.06, 0.8, "#8D5A2B", 1.25, 0.75, 1.72); for (const x of [-0.5, 0.5]) for (const z of [-0.33, 0.33]) b.box(0.07, 0.72, 0.07, "#6D4420", 1.25 + x, 0.36, 1.72 + z); b.cyl(0.045, 0.035, 0.11, "#BFE3EA", 1.55, 0.84, 1.6); b.cyl(0.1, 0.07, 0.16, "#7986CB", 1.5, 0.86, 1.95, {}, 14); for (let i = 0; i < 4; i++) b.ball(0.05, ["#FFEE58", "#F48FB1", "#FFFFFF", "#FFEE58"][i], 1.44 + i * 0.045, 1.05 + (i % 2) * 0.06, 1.95);
    for (let i = 0; i < 3; i++) { b.box(0.44, 1.72, 0.03, ["#C5A5CF", "#D8BEE0", "#C5A5CF"][i], 2.13 + i * 0.42, 0.93, 2.42 + (i % 2) * 0.1, { ry: i % 2 ? -0.28 : 0.28 }); b.box(0.36, 0.5, 0.034, "#8E6BA0", 2.13 + i * 0.42, 1.36, 2.418 + (i % 2) * 0.1, { ry: i % 2 ? -0.28 : 0.28 }); }
    b.box(0.95, 0.5, 0.14, "#ECE7DA", -0.9, 0.4, 3.08); for (let i = 0; i < 7; i++) b.box(0.05, 0.46, 0.05, "#D8D2C2", -1.26 + i * 0.12, 0.4, 2.99); b.box(0.28, 1.5, 0.9, "#7A4A1C", 3.32, 0.75, 0.2); for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) b.box(0.18, 0.28 + (i % 3) * 0.03, 0.07, ["#C62828", "#1565C0", "#2E7D32", "#F9A825", "#6A1B9A"][(i * 3 + r) % 5], 3.22, 0.32 + r * 0.46, -0.13 + i * 0.105);
    for (const a of [0.5, 2.6, 4.7]) b.beam([CAM.x + Math.sin(a) * 0.32, 0, CAM.z + Math.cos(a) * 0.32], [CAM.x, 1.18, CAM.z], 0.03, "#22262B"); b.box(0.24, 0.17, 0.16, "#22262B", CAM.x, CAM.y - 0.06, CAM.z); b.cyl(0.055, 0.06, 0.1, "#455A64", CAM.x, CAM.y - 0.06, CAM.z + 0.12, { rx: Math.PI / 2 }); b.box(0.1, 0.05, 0.06, "#ECEFF1", CAM.x, CAM.y + 0.05, CAM.z);
    rt.add(own(rt, b.build("VanishRoom", { shadow: true })));
    PR.gone = false; const St = rt.data.v = { guest: !!PR.guest, things: {}, peek: 0, peekT: 3, say: 0, him: null, print: null, flash: 0, sway: 0, look: null }; X.vf = null;
    for (const id in THINGS) { const Q = THINGS[id], k = new Bag(); Q.make(k); const g = own(rt, k.build("Vanish_" + id, { shadow: true })), on = !!(j && j.fix[id]); place(g, on ? Q.b : Q.a); if (Q.hide) g.visible = !on; const two = Q.open ? new Bag() : null, was = g.children.slice(); if (two) { Q.open(two); g.add(own(rt, two.build("Vanish_open", { shadow: true }))); } rt.add(g); St.things[id] = { g, on, k: on ? 1 : 0, was, now: two ? g.children[g.children.length - 1] : null };
        rt.hot({ id, x: Q.hot[0], z: Q.hot[1], r: 0.95, label: () => (Q.bad ? T.bad : T.good)[id][St.things[id].on ? 1 : 0], enabled: () => ready() && !PR.guest, action: () => fix(rt, id) }); }
    // the window: a frame, the sky, two curtains that know something
    const w = St.things.window.g, wb = new Bag(); wb.box(1.3, 1.24, 0.03, SKY, 0, 0, 0.0); wb.box(1.3, 0.34, 0.034, "#A9826A", 0, -0.45, 0.002); for (const x of [-0.42, 0.1, 0.45]) wb.box(0.26, 0.3 + x * 0.12, 0.036, "#8C6A58", x, -0.32, 0.004); for (const [ww, h, x, y] of [[1.42, 0.07, 0, 0.65], [1.42, 0.07, 0, -0.65], [0.07, 1.3, -0.68, 0], [0.07, 1.3, 0.68, 0]]) wb.box(ww, h, 0.09, "#FFFFFF", x, y, 0.03); w.add(own(rt, wb.build("VanishWin", {}))); const sb = new Bag(); sb.box(1.28, 0.05, 0.05, "#FFFFFF", 0, 0.02, 0.05); sb.box(1.28, 0.05, 0.05, "#FFFFFF", 0, -0.58, 0.05); sb.box(0.04, 0.6, 0.05, "#FFFFFF", 0, -0.28, 0.05); St.sash = own(rt, sb.build("VanishSash", {})); w.add(St.sash);
    St.curt = []; for (const s of [-1, 1]) { const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.52, 1.62, 5, 8)), rt.own(new THREE.MeshStandardMaterial({ color: "#F4A7B9", side: THREE.DoubleSide, roughness: 0.9 }))); m.position.set(s * 0.58, -0.1, 0.12); m.userData.p0 = m.geometry.attributes.position.array.slice(); m.castShadow = true; w.add(m); St.curt.push(m); } const rod = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.018, 0.018, 1.8, 8)), rt.own(new THREE.MeshStandardMaterial({ color: "#8D6E63" }))); rod.rotation.z = Math.PI / 2; rod.position.set(0, 0.73, 0.12); w.add(rod);
    // what's written on things
    const put = (id, ww, h, draw) => { const p = sign(rt, ww, h, 0, 0, 0.006, 0, draw, false, 512); St.things[id].g.add(p.mesh); p.mesh.position.set(0, 0, 0.006); p.mesh.rotation.set(0, 0, 0); };
    put("poster", 0.76, 1.02, (g, ww, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#FFCC80"); s.addColorStop(0.5, "#FFF3E0"); s.addColorStop(0.52, "#0288D1"); s.addColorStop(0.75, "#4FC3F7"); s.addColorStop(0.76, "#FFE0A3"); g.fillStyle = s; g.fillRect(0, 0, ww, h); g.fillStyle = "#FF7043"; g.beginPath(); g.arc(ww * 0.7, h * 0.36, ww * 0.13, 0, 7); g.fill(); g.fillStyle = "#5D4037"; g.fillRect(ww * 0.2, h * 0.5, ww * 0.03, h * 0.35); g.fillStyle = "#2E7D32"; for (let i = 0; i < 6; i++) { g.save(); g.translate(ww * 0.215, h * 0.5); g.rotate(i * 1.05); g.beginPath(); g.ellipse(ww * 0.12, 0, ww * 0.13, ww * 0.035, 0, 0, 7); g.fill(); g.restore(); } words(g, "TEL AVIV", ww / 2, h * 0.13, h * 0.14, "#C2185B", ww - 30); words(g, "SUN! SEA!", ww / 2, h * 0.87, h * 0.07, "#4E342E", ww - 30); words(g, "NOBODY YOU KNOW!", ww / 2, h * 0.94, h * 0.055, "#4E342E", ww - 30); });
    put("note", 0.34, 0.4, (g, ww, h) => { g.fillStyle = "#FFF59D"; g.fillRect(0, 0, ww, h); g.save(); g.rotate(0.02); T.note.forEach((x, i) => words(g, x, ww / 2, h * (0.26 + i * 0.25), h * 0.17, "#37474F", ww - 50)); g.restore(); });
    for (const [id, x0, x1, z0, z1] of [["sofa", -2.9, -1.98, 0.35, 2.65], ["table", 0.7, 1.8, 1.35, 2.1], ["screen", 1.9, 3.2, 2.3, 2.6], ["cam", CAM.x - 0.25, CAM.x + 0.25, CAM.z - 0.2, CAM.z + 0.25], ["shelf", 3.1, 3.5, -0.3, 0.7]]) rt.cols.push({ id, x0, x1, z0, z1, on: true });
    rt.pointLight("main", "#FFE9C4", 17, 11, 1.4).position.set(0.3, 2.6, -0.4); rt.pointLight("win", "#CFE6FF", 6, 6, 1.5, true).position.set(-0.9, 1.9, 2.2);
    if (j) { const c = C(), r = St.him = rt.person("him", c.t.key, { x: 0.9, z: -0.35, ry: Math.PI }, { name: c.t.name, colors: c.t.colors, faceLulu: true }); r.p.idleRole = "wait"; rt.hot({ id: "him", who: "him", x: 0.9, z: -0.35, r: 1.1, label: () => `💬 ${c.t.name.split(" ")[0].toUpperCase()}`, enabled: () => ready() && !St.hid, action: () => hint(rt) }); }
    rt.hot({ id: "cam", x: CAM.x, z: CAM.z - 0.6, r: 1.0, label: () => "📷 " + T.cam, enabled: () => ready(), action: () => shoot(rt).catch(e => { oops("shoot", e); X.vf = null; rt.busy = false; }) });
    if (j) rt.timers.push({ once: true, t: F.fast ? 0.05 : 0.9, gate: false, fn: () => { if (!rt.disposed) hello(rt).catch(e => oops("hello", e)); } });
}
const ready = () => !!(job() && job().step === "scene" && !X.vf);
const him = rt => face(C().t, rt.byId.him, { framed: true });
async function hello(rt) { const c = C(), j = job(); if (j.met) return; j.met = 1; saveSoon(); rt.busy = true; try { await rt.say(c.t.name, fill(PLAN.ready, { y: pick(PLAN.years) }), face(c.t, rt.byId.him)); if (!rt.disposed) await rt.say(c.t.name, T.hint, face(c.t, rt.byId.him)); } finally { rt.busy = false; } }
async function hint(rt) { const c = C(); rt.busy = true; try { await rt.say(c.t.name, T.hint, face(c.t, rt.byId.him)); } finally { rt.busy = false; } }

/** She does something to the room with her own hands (and can put it back). */
export function fix(rt, id) {
    const St = rt.data.v, th = St.things[id], Q = THINGS[id], j = job(); if (!j || !th) return false; if (PR.guest) return false; th.on = !th.on; j.fix[id] = th.on ? 1 : 0; saveSoon(); rt.lulu.act(id === "window" || Q.a[1] > 1 ? "reach" : id === "chair" || id === "plant" ? "swat" : "place"); if (Q.hide) th.g.visible = !th.on;
    if (id === "chair") { tone(130, 0.18, "square", 0.16, 60); noise(0.12, 0.2, 500); } else if (id === "plate" && th.on) { tone(1900, 0.12, "triangle", 0.12, 900); noise(0.2, 0.2, 3000); } else if (id === "window") noise(0.5, 0.12, 700); else if (Q.hide) noise(0.25, 0.14, 2600); else tone(240, 0.08, "square", 0.08);
    const n = R.GOOD.filter(k => j.fix[k]).length; if (th.on && n !== St.said && rt.byId.him) { St.said = n; rt.bubble(n > 5 && !Q.bad ? T.much : pick(T.saw[id]), rt.headOf("him"), 3, { own: true }); } log("fix", { id, on: th.on }); return true;
}

// ── 👁️ through the camera ──
const v3 = new THREE.Vector3(), inFrame = (cam, p, m = 0.97) => { v3.set(p[0], p[1], p[2]).project(cam); return Math.abs(v3.x) < m && Math.abs(v3.y) < m && v3.z < 1; };
/** What this camera sees: → { good, bad, him, mid } (rules.js › score) */
export function read(rt, cam) {
    const St = rt.data.v, on = id => St.things[id].on; cam.updateMatrixWorld(true); const good = R.GOOD.filter(id => on(id) && inFrame(cam, THINGS[id].at)), bad = R.BAD.filter(id => !on(id) && inFrame(cam, THINGS[id].at)); let hims = false; if (St.him && St.peek > 0.35) { const o = St.him.p.obj.position; hims = inFrame(cam, [o.x, 1.5, o.z], 1.02); } v3.set(0.2, 0.95, 1.8).project(cam); return { good, bad, him: hims, mid: Math.max(0, 1 - Math.hypot(v3.x, v3.y)) };
}
/** The picture itself: this room, this moment, off this camera. → a small JPEG */
function develop(rt, cam) {
    const w = 400, h = 300, r = ctx.renderer, t = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), old = r.getRenderTarget(), px = new Uint8Array(w * h * 4), her = rt.lulu.obj, vis = her.visible; her.visible = false; try { r.setRenderTarget(t); r.clear(); (ctx.rawRender || r.render.bind(r))(rt.set.scene, cam); r.readRenderTargetPixels(t, 0, 0, w, h, px); } finally { r.setRenderTarget(old); her.visible = vis; t.dispose(); }
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), im = g.createImageData(w, h), lut = new Uint8Array(256); for (let i = 0; i < 256; i++) { const l = Math.min(1, i / 255 * 1.05); lut[i] = Math.round(255 * Math.min(1, l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((h - 1 - y) * w + x) * 4, k = (y * w + x) * 4; im.data[k] = lut[px[i]]; im.data[k + 1] = lut[px[i + 1]]; im.data[k + 2] = lut[px[i + 2]]; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); const v = g.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, h * 0.85); v.addColorStop(0, "rgba(40,20,10,0)"); v.addColorStop(1, "rgba(40,20,10,.35)"); g.fillStyle = v; g.fillRect(0, 0, w, h); return c.toDataURL("image/jpeg", 0.72);
}
const frameBox = () => { const w = Math.min(innerWidth * 0.94, innerHeight * 0.66 * 4 / 3), h = w * 0.75; return { w, h, x: (innerWidth - w) / 2, y: innerHeight > innerWidth ? innerHeight * 0.2 : innerHeight * 0.13 }; };
function look(rt) {                                             // → { shot, cam } | null (she stepped away)
    return new Promise(res => {
        const St = rt.data.v, el = document.createElement("div"); el.id = "vanishVf"; el.innerHTML = "<b></b>"; document.body.insertBefore(el, document.getElementById("hud")); const vf = X.vf = { on: true, yaw: 0, pitch: -0.2 }, lens = new THREE.PerspectiveCamera(FOV, 4 / 3, 0.1, 40); let drag = null, t = 0, out = null;
        const pd = e => { if (e.target.closest && e.target.closest("button, .btn, #stickZone") || ctx.paused || ctx.dialogOpen) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, pm = e => { if (!drag || e.pointerId !== drag.id) return; const k = 0.0032; vf.yaw -= (e.clientX - drag.x) * k; vf.pitch += (e.clientY - drag.y) * k; drag.x = e.clientX; drag.y = e.clientY; }, pu = () => { drag = null; }, EV = [["pointerdown", pd], ["pointermove", pm], ["pointerup", pu], ["pointercancel", pu]]; for (const [n, f] of EV) addEventListener(n, f, true);
        const cam = rt.set.camera, f0 = cam.fov; rt.camFn = () => { const B = frameBox(); Object.assign(el.style, { left: B.x + "px", top: B.y + "px", width: B.w + "px", height: B.h + "px" }); cam.position.set(CAM.x, CAM.y, CAM.z + 0.15); const kf = Math.tan(FOV * Math.PI / 360) / (B.h / innerHeight), off = ((B.y + B.h / 2) / innerHeight - 0.5) * 2; cam.fov = 2 * Math.atan(kf) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = off; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); aim(cam, vf); return true; };
        const aim = (c, q) => { const cp = Math.cos(q.pitch); c.lookAt(c.position.x - Math.sin(q.yaw) * cp, c.position.y + Math.sin(q.pitch), c.position.z + Math.cos(q.yaw) * cp); c.updateMatrixWorld(true); }; vf.lens = () => { lens.position.set(CAM.x, CAM.y, CAM.z + 0.15); aim(lens, vf); return lens; }; vf.snap = () => { vf.go = true; };
        rt.runMode({ up: "STEP BACK", finger: true, prompt: () => (input.device === "touch" ? "" : T.vf[0]), update(r, dt, P) {
            if (vf.stop) return true; t += dt; const s = dt * 0.75; vf.yaw = Math.max(-0.75, Math.min(0.75, vf.yaw + (input.moveX || 0) * s)); vf.pitch = Math.max(-0.5, Math.min(0.3, vf.pitch - (input.moveY || 0) * s)); if (vf.go || (t > 0.4 && P && (P.interact || P.confirm))) { out = "snap"; return true; } if (t > 0.4 && P && P.back) return true; return false;
        } }).then(() => { let got = null; if (out === "snap" && !rt.disposed) { const c = vf.lens(); got = { shot: read(rt, c), photo: PR.guest ? "" : develop(rt, c), pose: { y: vf.yaw, p: vf.pitch, k: St.peek } }; St.flash = 1; noise(0.14, 0.3, 3200); tone(1500, 0.05, "square", 0.06); } for (const [n, f] of EV) removeEventListener(n, f, true); el.remove(); vf.on = false; if (!rt.disposed) { cam.fov = f0; cam.updateProjectionMatrix(); rt.camFn = null; } res(got); });
        vf.quit = () => { vf.stop = true; }; X.closeVf = () => { for (const [n, f] of EV) removeEventListener(n, f, true); el.remove(); };
    });
}
const unhang = St => { if (St.print) St.print.removeFromParent(); St.print = null; };          // (gone from the room, not hidden: the lens gives hidden things back)
function hang(rt, url) {
    const St = rt.data.v; unhang(St); const p = sign(rt, 1.12, 0.92, 0, 1.5, 0.22, Math.PI, (g, w, h) => { g.fillStyle = "#FFFDF6"; g.fillRect(0, 0, w, h); }, false, 640), im = new Image(); im.onload = () => { const g = p.canvas ? p.canvas.getContext("2d") : p.g; if (!g) return; const c = g.canvas, m = c.width * 0.035, w = c.width - 2 * m; g.drawImage(im, m, m, w, w * 0.75); p.mesh.material.map.needsUpdate = true; if (p.mesh.material.emissiveMap) p.mesh.material.emissiveMap.needsUpdate = true; }; im.src = url; St.print = p.mesh; p.mesh.name = "VanishPrint";
    const r = St.him; r.p.obj.position.set(0.5, 0, 0.36); r.p.obj.rotation.y = Math.PI; St.hid = false; rt.lulu.obj.position.set(-2.2, 0, -2); rt.camFn = () => { const c = rt.set.camera, up = innerHeight > innerWidth; const m = St.print; if (m) { m.scale.setScalar(up ? 0.5 : 1); m.position.set(up ? -0.17 : -0.42, up ? 1.6 : 1.5, 0.22); } r.p.obj.position.x = up ? 0.44 : 0.5; c.position.set(up ? 0.12 : 0, 1.45, up ? -1.36 : -1.22); c.lookAt(up ? 0.12 : 0, up ? 1.18 : 1.3, 1); c.fov = up ? 78 : 56; c.updateProjectionMatrix(); return true; };      // (upright: both whole, him and the picture)
}
/** The friend's picture: her aim, this room, this screen. */
function given(rt, q) { const St = rt.data.v, l = new THREE.PerspectiveCamera(FOV, 4 / 3, 0.1, 40), cp = Math.cos(q.p), o = St.him.p.obj; l.position.set(CAM.x, CAM.y, CAM.z + 0.15); l.lookAt(CAM.x - Math.sin(q.y) * cp, CAM.y + Math.sin(q.p), CAM.z + 0.15 + Math.cos(q.y) * cp); l.updateMatrixWorld(true); St.peek = q.k; o.position.set(HIM.x + (HIM.out - HIM.x) * q.k, 0, HIM.z + (HIM.zOut - HIM.z) * q.k); o.rotation.set(0, Math.PI, -0.16 * q.k); o.updateMatrixWorld(true); const got = { shot: read(rt, l), photo: develop(rt, l) }; St.peek = 0; o.rotation.z = 0; St.flash = 1; noise(0.14, 0.3, 3200); tone(1500, 0.05, "square", 0.06); return got; }
/** The whole of it, from the first look through the camera to the taxi. by: a friend's aim (pair.js) instead of her own look. */
export async function shoot(rt, by = null) {
    const j = job(), c = C(), St = rt.data.v, L = rt.lulu.obj; if (!j || St.at) return; St.at = true; rt.busy = true;          // (the ✋ itself has already made the room busy)
    const o = () => him(rt), f0 = rt.set.camera.fov, t = x => rt.say(c.t.name, x, o());
    try {
        if (St.him) { St.him.faceLulu = false; St.him.collide = false; } if (!j.hid && !by) { j.hid = 1; await rt.say(c.t.name, T.hide, face(c.t, rt.byId.him)); if (rt.disposed) return; } St.hid = true; St.peek = 0; St.peekT = j.nerve ? 6 : 3; const p = St.him.p.obj; p.position.set(HIM.x, 0, HIM.z); p.rotation.y = Math.PI; L.position.set(CAM.x, 0, CAM.z - 0.75); L.rotation.y = 0;
        const got = by ? given(rt, by) : await look(rt); X.vf = null; if (rt.disposed) return; if (!got) { back(rt); return; } if (PR.guest) { snapped(got.pose); back(rt); rt.bubble(pick(PAIR.sentIt), rt.lulu.obj, 3, { own: true }); return; } const q = R.score(got.shot), g = R.grade(q), fl = R.flaw(got.shot); log("snap", { q, g, shot: got.shot }); await rt.wait(F.fast ? 0.02 : 0.35); if (rt.disposed) return; hang(rt, got.photo); if (by) rt.bubble(fill(PAIR.took, { f: "Your friend" }), rt.headOf("him"), 2.6, { own: true }); await rt.wait(F.fast ? 0.02 : 0.6); await t(g === "bad" && fl !== "him" ? T.after.bad[1] : g === "bad" ? T.after.bad[0] : pick(T.after[g])); if (rt.disposed) return;
        if (fl && !(g === "bad" && fl === "him")) { await t(T.seen[fl]); if (rt.disposed) return; } const i = await rt.choose("Lulu", "Is that the one?", T.keep, Object.assign({}, ME, { framed: true })); if (rt.disposed) return; if (i !== 0) { back(rt); return; }
        Object.assign(j, { q, shot: got.shot, photo: got.photo }); if (by) taken(); saveSoon(); await pack(rt, t, o);
    } finally { St.at = false; if (!rt.disposed && !St.leaving) { rt.busy = false; if (!X.vf && rt.camFn && !St.print) { rt.camFn = null; rt.set.camera.fov = f0; rt.set.camera.updateProjectionMatrix(); } } }
}
/** Back to the room: the picture's put away, they come out from behind the screen. */
function back(rt) { const St = rt.data.v; unhang(St); St.hid = false; rt.camFn = null; const r = St.him, p = r.p.obj; p.position.set(0.9, 0, -0.35); r.faceLulu = true; r.collide = true; rt.set.camera.fov = 50; rt.set.camera.updateProjectionMatrix(); rt.lulu.obj.position.set(CAM.x - 0.7, 0, CAM.z - 0.2); }
async function pack(rt, t, o) {
    const j = job(), c = C(), St = rt.data.v, r = St.him; unhang(St); const s = St.things.suitcase; s.g.visible = true; s.held = true; place(s.g, [-0.22, 0, 0.5, 0, Math.PI, 0]); r.p.obj.position.set(0.5, 0, 0.36);
    let i = await rt.choose(c.t.name, T.pack, c.items, o()); if (rt.disposed) return; j.item = c.items[Math.max(0, i)]; r.p.act("place"); tone(150, 0.1, "square", 0.12); await t(T.fits); if (rt.disposed) return;
    i = await rt.choose(c.t.name, T.rename, c.names, o()); if (rt.disposed) return; j.name = c.names[Math.max(0, i)]; dress(r.p, [/woman/i.test(c.t.key) ? "shades" : "mustache"]); r.p.act("show"); rt.burst({ x: 0.44, y: 1.5, z: 0.2 }, ["#FFD54F", "#FFFFFF", "#FF80AB"], 12, 1.4, 0.04); await t(fill(pick(T.named), { w: j.name })); if (rt.disposed) return;
    const P = ctx.gone.debug.PLACES, D = P[c.place], other = D.town === "telaviv" ? "jlm-flowers" : "tlv-hats", town = { telaviv: "Tel Aviv", jerusalem: "Jerusalem" };
    for (let n = 0; n < 3; n++) {
        i = await rt.choose(c.t.name, n ? "So where?" : T.where, [fill(T.places.dream, { p: town[D.town], c: TUNE.ticket }), fill(T.places.other, { p: town[P[other].town], c: TUNE.ticket }), T.places.home], o()); if (rt.disposed) return; const k = ["dream", "other", "home"][i < 0 ? 2 : i]; if (k !== "home" && !spend(TUNE.ticket)) { await t(T.poor); if (rt.disposed) return; continue; }
        j.place = k === "dream" ? c.place : k === "other" ? other : "mw-table"; j.how = k; await t(pick(T.sent[k])); break;
    }
    if (rt.disposed) return; if (!j.place) { j.place = "mw-table"; j.how = "home"; } away(j, c); await t(T.bye); if (rt.disposed) return; St.leaving = true; r.p.act("wave"); await rt.wait(F.fast ? 0.02 : 0.7); if (rt.disposed) return; rt.busy = false; rt.leave();
}
/** Into the list: they're on their way. (The save knows at once: a reload finds them there and her with the picture.) */
export function away(j, c) {
    const e = ctx.gone.add({ id: "vanish:" + j.c, name: c.t.name, key: c.t.key, colors: c.t.colors, by: "vanish", why: c.a.why, place: j.place, region: j.how === "home" ? "us" : "il", newName: j.name, first: c.meet.first, again: c.meet.again.concat([`I still have it, you know. ${j.item}. It got its own seat.`]) }); if (e) j.place = e.place; j.step = "show"; saveSoon(); log("away", { c: j.c, place: j.place }); emit("vanish:gone", { c: j.c, name: c.t.name, newName: j.name, place: j.place });
}

function tick(rt, dt) {
    const St = rt.data.v; if (!St) return; const tt = rt.t || 0;
    // 👯 a friend's picture came in (as soon as nobody's talking); at the friend's: the room as the other one has it, and out when it's taken
    if (PR.snap && !PR.guest && !St.at && !rt.busy && ready()) { const q = PR.snap; PR.snap = null; shoot(rt, q).catch(e => { oops("given", e); rt.busy = false; }); }
    if (PR.guest) { for (const id in St.things) { const on = !!PR.guest.fix[id], h = St.things[id]; if (h.on !== on) { h.on = on; if (THINGS[id].hide) h.g.visible = !on; } } } if ((PR.gone || (PR.guest && PR.guest.phase)) && St.guest && !St.leaving) { if (X.vf && X.vf.on) X.vf.quit(); else if (!rt.busy && !St.at) { St.leaving = true; rt.leave(); } }
    for (const id in St.things) { const h = St.things[id], Q = THINGS[id], to = h.on ? 1 : 0; if (h.held) continue; if (h.now) { h.now.visible = h.k > 0.5; for (const o of h.was) o.visible = h.k <= 0.5; } if (h.k !== to) { h.k = Math.max(0, Math.min(1, h.k + Math.sign(to - h.k) * dt * (id === "chair" || id === "plant" ? 3.2 : 2.6))); const e = h.on && (id === "chair" || id === "plate" || id === "plant") ? h.k * h.k : h.k * h.k * (3 - 2 * h.k), a = Q.a, b = Q.b, up = id === "chair" || id === "plant" || a[1] > 1 ? 0 : Math.sin(e * Math.PI) * 0.35; h.g.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + up, a[2] + (b[2] - a[2]) * e); h.g.rotation.set(a[3] + (b[3] - a[3]) * e, a[4] + (b[4] - a[4]) * e, a[5] + (b[5] - a[5]) * e, "YXZ"); } }
    const open = St.things.window.k; if (St.sash) St.sash.position.y = open * 0.52; for (let i = 0; i < 2; i++) { const m = St.curt[i], p = m.geometry.attributes.position, q = m.userData.p0; for (let n = 0; n < p.count; n++) { const y = (0.81 - q[n * 3 + 1]) / 1.62; p.array[n * 3 + 2] = Math.sin(q[n * 3] * 22) * 0.025 + open * y * y * (0.42 + 0.2 * Math.sin(tt * 2.3 + i + y * 2.4)); } p.needsUpdate = true; if (open || !m.userData.n) { m.geometry.computeVertexNormals(); m.userData.n = 1; } }
    if (St.flash > 0) { if (St.l0 == null) St.l0 = rt.set.keyLevel || 1; St.flash = Math.max(0, St.flash - dt * 2.4); rt.set.keyLevel = St.l0 * (1 + St.flash * 3); }
    // behind the screen: they can't help looking
    if (St.hid && X.vf && St.him) { const o = St.him.p.obj; if ((St.peekT -= dt) <= 0) { St.up = !St.up; St.peekT = St.up ? 1.5 : (job() && job().nerve ? 4.6 : 2.8) + Math.random() * 1.6; if (St.up) { rt.bubble(pick(T.peek), rt.headOf("him"), 1.4, { own: true }); tone(880, 0.06, "sine", 0.06, 990); } } St.peek += ((St.up ? 1 : 0) - St.peek) * Math.min(1, dt * 6); o.position.x = HIM.x + (HIM.out - HIM.x) * St.peek; o.position.z = HIM.z + (HIM.zOut - HIM.z) * St.peek; o.rotation.z = -0.16 * St.peek; } else if (St.him && St.peek) { St.peek = 0; St.up = false; St.him.p.obj.rotation.z = 0; }
}
defineInterior({
    id: ID, name: T.name, short: T.short, emoji: "🧳", title: T.title, tagline: T.tagline, model: "vanish_room", models: ["npcMan", "npcWoman"], light: "indoor", sky: "#5B4636", ceil: RM.H - 0.2, noWalkOut: true, privateHome: true, bounds: { x0: -3.1, x1: 3.1, z0: -2.8, z1: 2.8 },
    build(rt) { try { build(rt); } catch (e) { oops("build", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { oops("tick", e); } }, beforeLeave() { if (X.closeVf) X.closeVf(); X.closeVf = null; X.vf = null; X.rt = null; },
});
/** Up the stairs, and out again where she stood. */
export function enter() {
    if (!live() || !job() || job().step !== "scene") return false; const I = ctx.interiors && ctx.interiors[ID], p = ctx.foot && ctx.foot.pos; if (!I) return false; let door = null; if (p) try { const n = ctx.world.road.nearest(p.x, p.z, ctx.car.s, {}); door = { id: ID, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { /* no road */ }
    V.busy = false; if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(ID, door); return true; } I.enter({ exit: () => setState("footRun", { resume: "interior" }), door: ID, from: "foot" }); return true;
}
void LULU; void roll;
