// features/fivemin/couch.js — 4.9 THE COUCH (state "smCouch", in homeset.js's kitchen and the room behind it): one in the morning, and four (chapter 4). The names of its questions and deeds begin with co….
// Quiet, dark, short. A blanket over two feet, a lamp out, somebody on the floor beside a couch; then a gray window, a blanket folded edge on edge, and eight coins on a wet street.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { ensureModels, models, findNodes } from "../../models.js";
import * as talk from "./talk.js";
import { facts } from "./state.js";
import { ears, fetchHome } from "./ears.js";
import { fade } from "./stage.js";
import * as thumbs from "./thumbs.js";
import { cue, promptAt } from "./night.js";
import * as F from "./neighbors.js";
import * as P from "./props.js";
import { pic } from "./block.js";
import { soft } from "./bubbes.js";
import { ready, mirelShoes } from "./people.js";
import { H, makeHome, NEED } from "./homeset.js";
import { faces } from "./guard.js";

/** The room behind the kitchen: x, x, z, z · the doorway, z from to · the window in the front wall: x, y, half as wide, half as high · the couch: x, z, how long, its top · her head's end is north (-z) · the switch · the street's coins. */
export const C = { room: [5.68, 9.72, -4.4, -0.06], door: [-2.0, -1.1], win: [7.55, 1.42, 0.58, 0.62], couch: [9.17, -2.3, 2.12, 0.44], sw: [5.74, 1.16, -2.20], row: [-4.9, 10.35, 0.56] };
/** Seconds: a deed that nobody does · two breathe, then one · the note · before the squeak, and until the picture is dark. */
export const WAIT = { deed: 4.5, two: 5, one: 3.4, note: 4.6, fold: 2.2, street: 2.4, coins: 3.0, dark: 3.6 };
const V = THREE.Vector3, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _a = new V(), _b = new V(), _c = new V();
const [KX, KZ, KL, TOP] = C.couch, HER = KZ + KL / 2 + 0.21, [TX, TZ] = H.table;
let N = null;
export const couch = { get on() { return !!N; }, get st() { return N; } };
export const need = () => { fetchHome("couch"); return Promise.all([ensureModels(NEED), F.luluReady(), F.mirelReady(), ready("mirelShoes"), noteReady()]); };
/** The note on the blanket. (Late: there's none.) sent: she had already been sent off again once (3, B): that's twice. */
export const note = (f = facts()) => (f.came === "late" ? null : ["Thank you for the soup" + (f.came === "with" ? ", and for the dancing." : f.sent ? ". You came back twice." : ". You came back."), "I'd like to leave it at that.", "M."]);

// ───────────── the room ─────────────
function parlor(set) {
    const g = new THREE.Group(), [x0, x1, z0, z1] = C.room, [d0, d1] = C.door, hC = H.ceil, M = (c, r = 0.9, o = {}) => P.M(c, { roughness: r, ...o }), PAPER = "#8fa39c", TRIM = "#e9e2d4";
    const wall = (ax, az, bx, bz, y0, y1, c = PAPER) => { const l = Math.hypot(bx - ax, bz - az), m = new THREE.Mesh(new THREE.PlaneGeometry(l, y1 - y0, Math.ceil(l * 2), 4), M(c, 0.94)); m.position.set((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2); m.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(m); }, bx = (w, h, d, c, x, y, z, ry = 0) => { const o = P.box(w, h, d, typeof c === "string" ? M(c) : c, x, y, z); o.rotation.y = ry; g.add(o); return o; }, flat = (a, b, c, d, y, col, dn) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b - a, d - c, 6, 6), M(col)); m.rotation.x = dn ? PI / 2 : -PI / 2; m.position.set((a + b) / 2, y, (c + d) / 2); g.add(m); };
    for (let i = 0; i < 11; i++) flat(x0 + i * 0.3673, x0 + (i + 1) * 0.3673 - 0.006, z0, z1, 0, i % 3 ? "#7d5b3e" : "#74532f"); flat(x0, x1, z0, z1, -0.004, "#2e2016"); flat(x0, x1, z0, z1, hC, "#ded5c5", true); flat(H.low[1] - 0.02, x0 + 0.02, d0, d1, 0.002, "#7d5b3e");
    // west (the doorway), north, east, and the front with its window
    const [wx, wy, ww, wh] = C.win; wall(x0, z1, x0, d1, 0, hC); wall(x0, d0, x0, z0, 0, hC); wall(x0, d1, x0, d0, 2.1, hC); wall(x0, z0, x1, z0, 0, hC); wall(x1, z0, x1, z1, 0, hC); wall(x1, z1, wx + ww, z1, 0, hC); wall(wx - ww, z1, x0, z1, 0, hC); wall(wx + ww, z1, wx - ww, z1, 0, wy - wh); wall(wx + ww, z1, wx - ww, z1, wy + wh, hC);
    for (const z of [d0, d1]) bx(0.20, 2.1, 0.07, TRIM, 5.64, 1.05, z); bx(0.20, 0.08, d1 - d0 + 0.14, TRIM, 5.64, 2.14, (d0 + d1) / 2); bx(x1 - x0, 0.12, 0.03, TRIM, (x0 + x1) / 2, 0.06, z0 + 0.015); bx(0.03, 0.12, z1 - z0, TRIM, x1 - 0.015, 0.06, (z0 + z1) / 2); bx(x1 - x0, 0.12, 0.03, TRIM, (x0 + x1) / 2, 0.06, z1 - 0.015);
    for (const s of [-1, 1]) bx(0.08, wh * 2 + 0.1, 0.09, TRIM, wx + s * (ww + 0.03), wy, z1); bx(ww * 2 + 0.24, 0.08, 0.09, TRIM, wx, wy + wh + 0.03, z1); bx(ww * 2 + 0.30, 0.045, 0.20, TRIM, wx, wy - wh - 0.02, z1 - 0.05);
    // the light switch beside the door, a picture, a rug, a small table with a plant, books
    bx(0.012, 0.115, 0.075, "#f0e9da", C.sw[0] - 0.05, C.sw[1], C.sw[2]); const knob = bx(0.02, 0.028, 0.012, "#d8cfbd", C.sw[0] - 0.04, C.sw[1] + 0.008, C.sw[2]);
    { const r = soft(1.7, 0.012, 2.3, 0.10, 0.004); const m = new THREE.Mesh(r, M("#6d3f46", 1)); m.position.set(7.75, 0.008, -2.3); g.add(m); const q = new THREE.Mesh(soft(1.5, 0.012, 2.1, 0.08, 0.004), M("#a98f73", 1)); q.position.set(7.75, 0.011, -2.3); g.add(q); const q2 = new THREE.Mesh(soft(1.36, 0.012, 1.96, 0.08, 0.004), M("#7a4850", 1)); q2.position.set(7.75, 0.014, -2.3); g.add(q2); }
    for (const [y, z, w, h, c] of [[1.62, -2.75, 0.50, 0.38, "#5f7484"], [1.58, -2.10, 0.30, 0.38, "#a58d6d"], [1.64, -1.62, 0.26, 0.26, "#7f8f86"]]) { bx(0.03, h, w, "#4a3322", x1 - 0.02, y, z); bx(0.034, h - 0.08, w - 0.08, "#e9e2d2", x1 - 0.022, y, z); bx(0.038, h - 0.15, w - 0.15, c, x1 - 0.024, y, z); }
    const kit = (n, x, z, ry) => { const src = models.smKit && findNodes(models.smKit, "Kit_" + n)[0]; if (!src) return; const o = src.clone(true); o.traverse(q => { if (q.isMesh) { q.material = q.material.clone(); q.geometry = q.geometry.clone(); } }); o.position.set(x, 0, z); o.rotation.set(0, ry, 0); g.add(o); }; kit("Bookcase", 6.75, z0 + 0.22, 0); kit("Plant", 9.35, -0.42, 0); kit("Armchair", 6.35, -3.35, 0.9);
    // the couch: a low back against the wall, two arms, three cushions that have been sat on, a pillow where her head is
    const K = "#4d6a78", K2 = "#587886", put = (geo, c, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, M(c, 1)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; g.add(m); return m; }; put(soft(0.86, 0.26, KL + 0.36, 0.06, 0.03, 4), K, KX, 0.20, KZ); put(soft(0.20, 0.52, KL + 0.36, 0.08, 0.05, 5), K, KX + 0.37, 0.56, KZ); for (const s of [-1, 1]) put(soft(0.86, 0.40, 0.20, 0.08, 0.05, 5), K, KX, 0.40, KZ + s * (KL / 2 + 0.09)); for (let i = -1; i < 2; i++) put(soft(0.74, 0.14, KL / 3 - 0.012, 0.06, 0.035, 5), K2, KX - 0.06, 0.37, KZ + i * KL / 3); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(0.05, 0.08, 0.05, "#3a281a", KX + a * 0.36, 0.04, KZ + b * 1.12);
    const pillow = put(soft(0.44, 0.12, 0.34, 0.10, 0.055, 5), "#efe6d6", KX - 0.04, TOP + 0.05, HER - 1.78);
    set.scene.add(g); P.weld(set, [g], [knob, pillow]); g.traverse(o => { if (o.isMesh) set.own(o.geometry, ...[].concat(o.material)); });
    // the pane: the street at night in it, gray in the morning; its light
    const c = document.createElement("canvas"); c.width = 128; c.height = 136; const x = c.getContext("2d"), tx = set.own(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace; const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww * 2, wh * 2), set.own(new THREE.MeshBasicMaterial({ map: tx, fog: false }))); set.own(pane.geometry); pane.position.set(wx, wy, z1 + 0.03); pane.rotation.y = PI; set.scene.add(pane);
    const paint = day => { const q = x.createLinearGradient(0, 0, 0, 136); if (day) { q.addColorStop(0, "#7f8c98"); q.addColorStop(0.62, "#a9b3b9"); q.addColorStop(1, "#6d777e"); } else { q.addColorStop(0, "#0b1424"); q.addColorStop(0.7, "#1b2a42"); q.addColorStop(1, "#0d1522"); } x.fillStyle = q; x.fillRect(0, 0, 128, 136); x.fillStyle = day ? "#59636b" : "#070d18"; x.beginPath(); x.moveTo(0, 136); for (const [a, b] of [[0, 92], [14, 92], [30, 74], [46, 92], [58, 92], [58, 84], [90, 84], [90, 96], [104, 78], [118, 96], [128, 96], [128, 136]]) x.lineTo(a, b); x.fill(); const l = x.createRadialGradient(88, 58, 0, 88, 58, day ? 14 : 40); l.addColorStop(0, day ? "rgba(255,224,170,.8)" : "rgba(255,206,130,1)"); l.addColorStop(0.2, day ? "rgba(255,220,170,.25)" : "rgba(255,180,90,.40)"); l.addColorStop(1, "rgba(255,170,80,0)"); x.fillStyle = l; x.fillRect(0, 0, 128, 136); for (let i = 0; i < 34; i++) { x.fillStyle = day ? "rgba(214,224,230,.30)" : "rgba(170,190,220,.26)"; x.fillRect((i * 47) % 128, (i * 71) % 136, 0.9, 3 + (i * 5) % 11); }          /* (what has run down it) */ tx.needsUpdate = true; }; paint(false);
    // the sash, which opens; two curtains
    const sash = new THREE.Group(), T = M(TRIM, 0.7); for (const [w, h, px, py] of [[ww * 2, 0.05, 0, -wh / 2 + 0.03], [ww * 2, 0.05, 0, wh / 2], [0.045, wh, -ww + 0.02, 0], [0.045, wh, ww - 0.02, 0], [0.03, wh, 0, 0]]) sash.add(P.box(w, h, 0.045, T, px, py, 0)); sash.position.set(wx, wy - wh / 2, z1 - 0.02); set.scene.add(sash); const top = sash.clone(); top.position.set(wx, wy + wh / 2, z1 + 0.01); set.scene.add(top); sash.traverse(o => { if (o.isMesh) set.own(o.geometry, o.material); });
    for (const s of [-1, 1]) { const q = new THREE.PlaneGeometry(0.40, 1.62, 16, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 42) * 0.03); q.computeVertexNormals(); const m = new THREE.Mesh(q, P.M("#c9bfa8", { side: THREE.DoubleSide, roughness: 1 })); m.position.set(wx + s * (ww + 0.17), wy - 0.03, z1 - 0.10); set.own(q, m.material); set.scene.add(m); }
    return { g, pane, paint, knob, pillow, open: k => { sash.position.y = wy - wh / 2 + 0.42 * k; } };
}
/** The blanket: k 0 folded at the foot of the couch, 1 over her feet. folded(): in the morning, edge on edge. */
function blanket(set) {
    const nx = 18, nz = 22, geo = new THREE.PlaneGeometry(1, 1, nx, nz).rotateX(-PI / 2), p = geo.attributes.position, b = p.array.slice(), m = new THREE.Mesh(geo, P.M("#d6c096", { roughness: 1, side: THREE.DoubleSide })), foot = KZ + KL / 2 - 0.10, W = 0.80; set.own(geo, m.material); m.frustumCulled = false;
    const roll = new THREE.Group(); for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(soft(0.62, 0.030, 0.40, 0.03, 0.012, 4), P.M(i % 2 ? "#c9b186" : "#d6c096", { roughness: 1 })); q.position.set(0, 0.016 + i * 0.030, 0); set.own(q.geometry, q.material); roll.add(q); } roll.position.set(KX - 0.05, TOP + 0.002, foot - 0.12); set.scene.add(m, roll);
    const set_ = k => { k = ease(k); m.visible = k > 0.01; roll.visible = k < 0.25; roll.scale.y = 1 - 0.9 * clamp(k / 0.25); const L = 0.30 + 0.62 * k; for (let i = 0; i < p.count; i++) { const u = b[i * 3], v = b[i * 3 + 2] + 0.5, x = u * W, z = -v * L, f = Math.exp(-((x + 0.02) ** 2) * 26) * (0.19 * Math.exp(-((z + 0.38) ** 2) * 22) + 0.115) * ease(k * 1.3), edge = Math.max(0, -(x + W / 2 - 0.10)) , wr = 0.008 * Math.sin(x * 19 + z * 11) + 0.006 * Math.sin(z * 31 - x * 7), front = Math.exp(-((v - 1) ** 2) * 160) * 0.035 * (1 - 0.5 * k); p.setXYZ(i, KX - 0.05 + x - edge * 0.15, TOP + 0.014 + f + wr + front - edge * 1.9, foot + z); } p.needsUpdate = true; geo.computeVertexNormals(); };
    set_(0); return { set: set_, roll, folded() { m.visible = false; roll.visible = true; roll.scale.y = 1.15; roll.position.set(KX - 0.08, TOP + 0.002, KZ + 0.10); } };
}
/** Her note, in her own hand (assets/fivemin/note-….jpg: the words of note(), written). */
const which = (f = facts()) => (f.came === "with" ? "with" : f.sent ? "twice" : "back"); let page = null; const noteReady = () => (note() ? new Promise(res => { const i = new Image(); i.onload = () => { page = i; res(); }; i.onerror = () => { page = null; res(); }; i.src = new URL("../../../assets/fivemin/note-" + which() + ".jpg", import.meta.url).href; }) : null);
function paper(set, lines) {
    const map = set.own(pic(840, 600, (x, w, h) => { if (page) { x.drawImage(page, 0, 0, w, h); return; } x.fillStyle = "#f6f0df"; x.fillRect(0, 0, w, h); x.fillStyle = "#26324f"; x.font = "600 58px Fredoka, cursive"; let y = 110; for (const t of lines.slice(0, 2)) { let l = ""; for (const q of t.split(" ")) { if (x.measureText(l + q).width > w - 120) { x.fillText(l, 60, y); y += 88; l = ""; } l += q + " "; } x.fillText(l, 60, y); y += 88; } x.fillText(lines[2], w - 170, h - 60); })), m = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.15), new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.22 })); map.anisotropy = 4; set.own(m.geometry, m.material); m.rotation.set(-PI / 2, 0, -PI / 2 + 0.10); return m;
}
/** Eight, in a row, that weren't there last night. */
function coins(set) { const g = new THREE.CylinderGeometry(0.058, 0.058, 0.010, 26), I = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: "#ffc63f", emissive: "#a86a08", emissiveIntensity: 0.75, metalness: 0.45, roughness: 0.28 }), 8), m = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 8; i++) I.setMatrixAt(i, m.compose(new V(C.row[0] + i * C.row[2], -H.step + 0.014, C.row[1] + 0.05 * Math.sin(i * 2.3)), q.setFromEuler(new THREE.Euler(0, i, 0)), new V(1, 1, 1))); set.own(g, I.material, I); I.frustumCulled = false; I.castShadow = false; return I; }

export function enter() {
    HUD.prompt(""); const S = makeHome({ chair: [TX + 0.86, TZ + 0.1, -PI / 2], bare: true, next: C.door }), set = S.set, L = F.lulu(), I = F.ima(set), M = F.mirel(set); I.pose("asleepR", 0); set.scene.add(L.obj, I.obj, M.obj); set.scene.userData.bloom = { thr: 1.25, knee: 0.4, k: 0.26 };
    for (const o of [S.up, S.frame, S.shoes, S.out, S.car]) o.visible = false; S.inside = true; S.next = 1e9; S.U.uIn.value = 999; { const h = S.out.getObjectByName("myhouse"); if (h) h.visible = false; }
    const room = parlor(set), cover = blanket(set), row = coins(set); row.visible = false; set.scene.add(row);
    // three bowls, washed, upside down on a towel
    { const g = new THREE.Group(), R = [[0.001, 0.066], [0.040, 0.066], [0.046, 0.060], [0.072, 0.040], [0.086, 0.004], [0.080, 0.004]].map(p => new THREE.Vector2(...p)); g.add(P.box(0.52, 0.008, 0.24, "#cfd8dc", 0, 0.004, 0)); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.LatheGeometry(R, 22), P.M("#f4efe4", { roughness: 0.35, side: THREE.DoubleSide })), r = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.0045, 6, 26), P.M("#4a83b8", { roughness: 0.4 })); r.rotation.x = PI / 2; r.position.y = 0.010; b.add(r); b.position.set(-0.17 + i * 0.17, 0.008, 0.01 * (i % 2)); g.add(b); } g.position.set(TX + 0.40, 0.768, TZ - 0.10); g.rotation.y = 1.45; g.traverse(o => { if (o.isMesh) { o.castShadow = false; set.own(o.geometry, o.material); } }); set.scene.add(g); }
    const text = note(), leaf = text ? paper(set, text) : null; if (leaf) { leaf.visible = false; leaf.position.set(KX - 0.10, TOP + 0.150, KZ + 0.10); set.scene.add(leaf); }
    N = { S, set, L, I, M, room, cover, row, leaf, ears: ears("couch"), t: 0, idle: 0, phase: "night", shot: "door", lampK: 1, day: 0, lp: new V(8.12, 0, -1.95), lh: PI / 2, ls: 0, lway: [], near: null, runs: [], wasst: false, snap: true, fov: 50, breath: 1, log0: talk.log.length };
    lay(); cut("door"); setState("smCouch");
}
/** Mirel, asleep under her coat, on her side, her face to the room; the shoes side by side. */
function lay() { const { M } = N; N.bed = M.sleeps(); M.obj.position.set(KX - 0.08, TOP + 0.02, HER); N.shoes = mirelShoes(); N.shoes.position.set(KX - 0.60, 0, -1.14); N.set.scene.add(N.shoes); }
registerState("smCouch", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } A.updateEngine(0, 0, 0, 0, false, false); N.S.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; HUD.prompt(""); const n = N; N = null; if (n.ears && n.ears.stop) n.ears.stop(); if (n.bed) n.bed.free(); n.shoes.removeFromParent(); n.S.dispose(); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smCouchHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });

// ───────────── pictures: t upright, w sideways: [from, to, how wide]; bed: [x, y, z, colour, how strong] what the lamp or the window gives back ─────────────
const SHOTS = {
    door: { t: [[0.62, 1.54, -0.84], [5.6, 0.98, -1.42], 48], w: [[0.95, 1.46, -0.90], [5.6, 1.06, -1.30], 36], who: "IL", slow: 0.30, near: [1.55, 1.45, -0.25, "#ffc890", 0.75] },
    feet: { t: [[8.18, 1.68, -0.32], [9.00, 0.52, -2.17], 54], w: [[8.95, 1.26, -0.12], [9.12, 0.56, -2.10], 36], who: "M", slow: 0.08, near: [8.1, 1.5, -1.2, "#ffc08a", 0.9] },
    whisper: { t: [[8.66, 1.12, -3.92], [8.62, 0.86, -2.30], 54], w: [[8.66, 1.04, -3.92], [8.62, 0.72, -2.30], 36], who: "ML", slow: 0.10, near: [8.15, 1.35, -3.6, "#ffc08a", 0.9] },
    lamp: { t: [[8.80, 1.40, -1.10], [5.9, 1.06, -2.12], 50], w: [[8.80, 1.40, -1.10], [6.0, 1.12, -1.74], 34], who: "L", slow: 0.10 },
    dark: { t: [[6.02, 1.02, -1.10], [8.62, 0.62, -2.09], 50], w: [[6.62, 0.98, -0.92], [8.66, 0.60, -2.06], 38], who: "LM", slow: 0.22, near: [7.3, 1.25, -1.5, "#8fb0f0", 1.3] },
    fold: { t: [[7.95, 1.30, -1.10], [9.02, 0.50, -2.25], 50], w: [[7.95, 1.26, -1.10], [9.02, 0.54, -2.25], 38], who: "", slow: 0.10 },
    note: { t: [[8.56, 1.42, -2.16], [9.06, 0.60, -2.20], 29], w: [[8.56, 1.42, -2.16], [9.06, 0.60, -2.20], 17], who: "", slow: 0.05 },
    window: { t: [[7.16, 1.52, -4.05], [7.66, 1.18, -0.1], 50], w: [[7.16, 1.48, -4.05], [7.62, 1.26, -0.1], 36], who: "L", slow: 0.35, near: [6.5, 1.7, -2.2, "#a9b8c8", 0.9] },
    street: { t: [[5.4, 1.75, 1.2], [-6.2, 0.30, 13.4], 52], w: [[5.4, 1.75, 1.2], [-4.6, 0.55, 13.4], 38], who: "", slow: 0.5 },
    coins: { t: [[-6.50, 0.46, 9.80], [-3.7, -0.34, 10.37], 46], w: [[-6.15, 0.36, 9.75], [-3.4, -0.25, 10.30], 32], who: "" },
};
const tall = () => N.set.camera.aspect < 1;
function cut(shot) { N.shot = shot; N.snap = true; N.st0 = N.t; faces(N.set.camera, ...[...SHOTS[shot].who].map(k => N[k])); const out = shot === "street" || shot === "coins"; N.S.out.visible = N.row.visible = out; for (const f of [N.L, N.M, N.I]) if (f !== N.M || !N.gone) f.obj.visible = !out; N.S.near(-3, 10.3); }
function view(dt) {
    const s = SHOTS[N.shot], [p, l, f] = s[tall() ? "t" : "w"], u = N.t - N.st0; _a.set(...p); _b.set(...l); if (s.slow) _a.addScaledVector(_c.copy(_b).sub(_a).normalize(), s.slow * Math.min(1.5, u / 8));
    const up = N.shot === "dark" ? Math.max(0, N.L.B.head.getWorldPosition(_c).y - 1.02) : 0; _b.y += up * 1.3;          // (she gets up: the picture goes with her)
    if (N.shot === "coins") { const k = 1 - ease(u / 3.4); _a.x -= 0.05 * k; _a.y -= 0.22 * k; _b.x -= 1.05 * k; _b.y -= 0.02 * k; }          // (one; then another; then the row)
    const c = N.set.camera, k = N.snap ? 1 : 1 - Math.exp(-dt * (up ? 7 : 2.6)); N.c = N.c || new V(); N.l = N.l || new V(); N.c.lerp(_a, k); N.l.lerp(_b, k); N.fov += (f + up * 26 - N.fov) * k; N.snap = false; c.position.copy(N.c); c.lookAt(N.l); c.fov = N.fov; c.updateProjectionMatrix();
}

// ───────────── who does what ─────────────
const over = (secs, fn = () => { }) => new Promise(res => { N.runs.push({ t: 0, secs, fn, res }); }), at3 = (v, x, z) => v.set(x, 0, z);
/** A ✋: done when she presses, or by itself after secs. */
const deed = (at, secs = WAIT.deed) => new Promise(res => { N.deed = { at, res, t: 0, secs }; });
function tick(dt, Pr) {
    N.t += dt; const { S, L, M, I } = N, use = !!(Pr.interact || Pr.confirm), st = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.3, go = st && !N.wasst; N.wasst = st; N.near = null; let lw = 0; thumbs.stick(N.phase === "window" ? "on" : "off");
    for (const r of [...N.runs]) { r.t += dt; r.fn(clamp(r.t / r.secs)); if (r.t >= r.secs) { N.runs.splice(N.runs.indexOf(r), 1); r.res(); } }
    if (N.lway.length) { const [x, z] = N.lway[0], dx = x - N.lp.x, dz = z - N.lp.z, d = Math.hypot(dx, dz); N.idle = st ? 0 : N.idle + dt; const v = N.phase !== "window" ? 1.15 : st ? 1.25 : N.idle > 2.4 ? 0.9 : 0; if (d < 0.04) N.lway.shift(); else if (v) { const s = Math.min(d, v * dt); N.lp.x += dx / d * s; N.lp.z += dz / d * s; N.lh += wrap(Math.atan2(dx, dz) - N.lh) * Math.min(1, dt * 8); lw = v; } if (!N.lway.length && N.lthen) { const f = N.lthen; N.lthen = null; f(); } } else if (N.lto != null) N.lh += wrap(N.lto - N.lh) * Math.min(1, dt * 5);
    if (N.deed) { const d = N.deed; d.t += dt; if (d.t > 0.25) N.near = d.at; if (d.t > 0.25 && (use || go) || d.t > d.secs) { N.deed = null; N.near = null; rumble(0.15, 0.08, 70); d.res(); } }
    L.obj.position.set(N.lp.x, N.ly || 0, N.lp.z); L.obj.rotation.set(0, N.lh, 0); if (N.lhand) { const [x, y, z, k] = N.lhand; L.hand = { x, y, z, w: k, left: false }; L.reachOut(); } else L.hand = null; L.update(dt, { walk: lw, sit: L.sitting, talk: talk.speaking() === "lulu" }); L.look(N.llook === undefined ? (M.obj.visible ? _c.set(KX - 0.1, 0.6, KZ - 0.75).clone() : null) : N.llook);
    if (!N.gone) M.update(dt, { talk: talk.speaking() === "mirel" }); I.obj.position.set(TX, 0.02, TZ + 0.72); I.obj.rotation.y = PI; I.update(dt, { sit: true });
    // the light: the lamp over the table as far as the couch; then the window's
    const k = N.lampK, d = N.day; S.open = 0; S.update(dt); S.lamp.intensity = 3.6 * k + 0.0001; S.glow.color.set("#ffb873"); S.glow.position.set(7.0, 1.75, -1.55); S.glow.distance = 7; S.glow.intensity = 3.6 * k; S.night.color.set(d ? "#b9c6d2" : "#86a6e6"); S.night.position.set(C.win[0] - 0.1, 1.55, -0.62); S.night.distance = 6.5; S.night.intensity = d ? 3.6 : lerp(2.2, 0.6, k); { const q = SHOTS[N.shot].near; S.sweepL.intensity = q ? q[4] * (N.shot === "dark" || d ? 1 : k) : 0; if (q) { S.sweepL.position.set(q[0], q[1], q[2]); S.sweepL.color.set(d ? "#a9b8c8" : q[3]); } S.sweepL.distance = 3.4; } S.set.hemi.intensity = d ? 1.25 : lerp(0.42, 0.34, k); S.inn.visible = k > 0.02 && !S.out.visible; I.obj.visible = S.inn.visible;
    if (S.out.visible) { S.U.uFlash.value = 0.15; S.set.hemi.intensity = 1.1; }
    view(dt); N.ears.update({ t: N.t }); if (N.near && !ctx.paused) promptAt(glyph("interact"), N.near, N.set.camera, 40); else HUD.prompt("");
}

export const COND = { colate: () => facts().came === "late" };
export const ACT = {
    coshot: s => { if (N) cut(s); },
    /** Over her feet. */
    coblanket: async () => { if (!N) return; cut("feet"); await deed(new V(KX - 0.10, TOP + 0.14, KZ + KL / 2 - 0.20)); if (!N) return; cue("couch.blanket", () => noise(0.4, 0.05, 700)); const z0 = KZ + KL / 2 - 0.3; N.L.pose("reach", 0.4); await over(1.25, k => { N.cover.set(k); N.lhand = [KX - 0.32, TOP + 0.17, z0 - 0.55 * ease(k), Math.min(1, k * 5) * (1 - ease((k - 0.85) / 0.15))]; }); if (N) { N.lhand = null; N.L.pose("stand", 0.6); } await over(0.5); },
    /** Down to her. */
    codown: async () => { if (!N) return; at3(N.lp, 8.24, -2.05); N.lh = N.lto = 2.35; N.L.pose("crouch", 0).feel({ sad: 0.85, browL: 0.55, browR: 0.55, wide: 0.15 }); cut("whisper"); await over(0.5); },
    /** The lamp: a switch beside the door. */
    colamp: async () => { if (!N) return; N.L.pose("stand", 0); at3(N.lp, 7.3, -1.86); N.lh = -PI / 2; N.lto = null; N.llook = null; cut("lamp"); await new Promise(res => { N.lway = [[6.20, -2.40]]; N.lthen = res; }); if (!N) return; N.lto = -PI / 2 - 0.1; const s = new V(...C.sw); await deed(s); if (!N) return; await over(0.35, k => { N.lhand = [s.x, s.y, s.z, ease(k)]; }); if (!N) return; cue("couch.lamp", () => tone(700, 0.03, "square", 0.03)); N.lampK = 0; N.room.knob.position.y -= 0.016; await over(0.4, k => { N.lhand[3] = 1 - ease(k); }); if (N) N.lhand = null; await over(0.7); },
    /** On the floor, her back against the couch. In the dark two people breathe; then one. */
    cosit: async () => { if (!N) return; at3(N.lp, KX - 0.49, -1.72); N.lh = N.lto = -PI / 2; N.llook = new V(7.2, 0.5, -1.7); N.L.pose("floor", 0); cut("dark"); cue("couch.sit", () => noise(0.2, 0.05, 300)); await over(1.4); if (!N) return; cue("couch.breath", null, 2); N.breath = 2; await over(WAIT.two * 0.6); if (!N) return; N.L.feel({ blink: 1, sad: 0.4 }); await over(WAIT.two * 0.4); if (!N) return; N.M.still = true; await over(0.8); if (!N) return; cue("couch.breath", null, 1); N.breath = 1; await over(WAIT.one); await fade(1, 0.9); },
    /** Four. */
    cofour: async () => { if (!N) return; N.day = 1; N.gone = true; N.M.obj.visible = N.shoes.visible = false; N.bed.free(); N.bed = null; N.M.obj.visible = false; N.room.paint(true); N.cover.folded(); if (N.leaf) N.leaf.visible = true; N.set.hemi.color.set("#93a3b4"); cut("dark"); cue("couch.four", () => { for (let i = 0; i < 4; i++) tone(520, 0.05, "square", 0.02, 0, i * 0.8); }); await over(1.6); await fade(0, 1.4); },
    /** Get up. (Whoever doesn't: Ima, from the kitchen, without opening her eyes.) */
    coup: async () => { if (!N) return; const { L } = N, at = new V(KX - 0.62, 1.00, -1.72); const d = deed(at, WAIT.deed + 0.2); const w = N.deed; await d; if (!N) return; if (w.t > WAIT.deed) { talk.say("closewindow"); await over(1.2); } if (!N) return; L.feel("late"); L.pose("stand", 0.9); N.llook = new V(KX, 0.5, -2.3); { const x = N.lp.x; await over(0.7, k => { N.lp.x = x - 0.22 * ease(k); }); } if (!N) return; N.lto = -PI / 2 + PI * 0.9; await over(0.6); if (!N) return; L.obj.visible = false; cut("fold"); L.obj.visible = false; await over(WAIT.fold); if (!N) return; if (N.leaf) { cut("note"); L.obj.visible = false; await over(WAIT.note); } },
    /** To the window, and it opens. */
    cowindow: async () => { if (!N) return; N.phase = "window"; N.idle = 0; at3(N.lp, 8.02, -1.95); N.lh = -0.2; N.lto = null; N.llook = new V(C.win[0], 1.3, 2); N.L.pose("stand", 0); cut("window"); await new Promise(res => { N.lway = [[C.win[0] + 0.02, -0.52]]; N.lthen = res; }); if (!N) return; N.lto = 0; N.phase = "at"; const s = new V(C.win[0], C.win[1] - 0.42, -0.10); await deed(s); if (!N) return; cue("couch.window", () => noise(0.5, 0.08, 500)); await over(0.7, k => { N.room.open(ease(k)); N.lhand = [s.x - 0.1, s.y + 0.30 * ease(k), s.z, Math.min(1, k * 5)]; }); await over(0.4, k => { if (N.lhand) N.lhand[3] = 1 - k; }); if (N) N.lhand = null; },
    /** East 34th, empty and wet; under the lamp a coin. Then another. Something small that needs oil comes round the corner. The picture goes, the squeak goes on, slower, nearer, and stops. */
    costreet: async () => { if (!N) return; N.phase = "street"; cut("street"); await over(WAIT.street); if (!N) return; cut("coins"); await over(WAIT.coins); if (!N) return; const q = cue("couch.squeak", () => { for (let i = 0; i < 9; i++) tone(1500 + (i % 2) * 240, 0.12, "triangle", 0.012 + i * 0.002, 0, i * (0.7 + i * 0.03)); }), still = (q && q.still) || 8.2; await over(WAIT.dark - 1.4); fade(1, 1.4); await over(still - WAIT.dark + 1.4 + 0.9); },
};
export const PLACES = {};
export const SETS = { couch: { need, enter } };
export const BEATS = [{ id: "couch", cut: true, from: { set: "couch", mirel: "none" }, steps: [
    2.6, ["do", "coblanket"], ["do", "codown"], ["if", "colate", ["morningnine", 0.5, "dontsay"], ["morningjust", 0.5, "ninesharp"]], 0.9,
    ["do", "colamp"], ["do", "cosit"], ["do", "cofour"], ["do", "coup"], ["do", "cowindow"], ["do", "costreet"] ] }];
