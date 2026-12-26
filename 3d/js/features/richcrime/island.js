// features/richcrime/island.js — 🐐 THE ISLAND: one mailbox, one palm, one chair, and KALMAN, who is the mayor, the bank and the police. She has one
// sheet of paper that has to go into the mailbox; he eats paper, and he walks where the paper walks. His lunch pail, a straw hat, a song, or
// simply being quicker round the palm: any of them gets the box open. Three bites and the company is inside the goat (that works too: he is a
// vault with a beard, and he talks). The seaplane goes home whenever she likes. No animal is ever pushed, hurt or fooled for long.
import * as THREE from "three";
import { ctx, on, emit, setState, registerState } from "../../core/ctx.js";
import { defineInterior } from "../interiors/engine.js";
import { tone, noise, canvasPlane, drawLines } from "../interiors/fx.js";
import { Kit } from "../decor/props.js";
import { kit } from "../wallst/kit.js";
import { S, saveSoon, pick, note } from "./state.js";
import { ISLE, ISLE_L as L, RUN_L } from "./data.js";
import * as M from "./hidden.js";
import * as J from "./run.js";

export const ROOM = "richIsland", BOX = { x: 2.7, z: 2.3 }, PALM = { x: -1.5, z: 1.5 }, PAIL = { x: -3.6, z: -0.4 }, CHAIR = { x: 0.7, z: 3.5 }, PLANE = { x: 0, z: -7.4 };
const RX = 6.2, RZ = 5.4, hill = (x, z) => { const r = Math.hypot(x / RX, z / RZ); return Math.max(-0.14, 0.62 * Math.max(0, 1 - r * r) - (r > 0.94 ? (r - 0.94) * 1.4 : 0)); };
kit("rich_islandkit", 6.6);
const G = { rt: null };
// (from one room straight into another: a room can't open while the one before it is still the state — the same step features/subway has)
registerState("richStep", { hud: true, touch: false, pausable: false, world: false, driving: false, update() { if (G.lost && ctx.stateT > 0.6) { const f = G.lost; G.lost = null; f(); } } });
export function step(id, opts, lost) { G.lost = null; if (ctx.state === "interior") setState("richStep"); let ok = false; try { ok = !!(ctx.interiors[id] && ctx.interiors[id].enter(opts)); } catch (e) { G.err = String((e && e.stack) || e); console.error("[richcrime] into " + id, e); } if (!ok) lost(); return ok; }
/** Off she goes. back(): what the way home leads to (the street outside Mr. Feifer's). */
export function fly({ back }) { return step(ROOM, { exit: back, from: "seaplane" }, back); }

function build(rt) {
    const own = x => rt.own(x), mat = (c, o) => own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o || {}))), D = rt.data.isle = { goat: null, g: { x: 1.2, z: 3.0, h: -2.2, v: 0 }, busy: 0, where: null, sung: 0, pail: true, hat: true, bite: 1.5, bites: 0, paper: false, eat: null, t: 0, said: 6 };
    rt.cols.length = 0; const col = (id, x, z, r) => rt.cols.push({ id, x0: x - r, x1: x + r, z0: z - r, z1: z + r, on: true });
    // the sand: one low hill, darker where it's wet
    { const g = own(new THREE.CircleGeometry(1.22, 56, 0, Math.PI * 2)), rings = 14, seg = 56, pos = [], colr = [], idx = [], a = new THREE.Color("#F3DDA6"), b = new THREE.Color("#C9A76B"), c = new THREE.Color(); g.dispose();
        for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) { const r = (i / rings) * 1.24, q = (j / seg) * Math.PI * 2, wob = 1 + Math.sin(q * 3 + 1) * 0.045 + Math.sin(q * 7) * 0.02, x = Math.cos(q) * r * RX * wob, z = Math.sin(q) * r * RZ * wob; pos.push(x, hill(x, z) + Math.sin(x * 2.1) * Math.cos(z * 1.7) * 0.012, z); c.copy(a).lerp(b, THREE.MathUtils.smoothstep(r, 0.86, 1.02)); colr.push(c.r, c.g, c.b); }
        for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const k = i * (seg + 1) + j; idx.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); }
        const q = own(new THREE.BufferGeometry()); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute("color", new THREE.Float32BufferAttribute(colr, 3)); q.setIndex(idx); q.computeVertexNormals(); const m = new THREE.Mesh(q, mat("#ffffff", { vertexColors: true, roughness: 0.96 })); m.receiveShadow = true; m.name = "IslandSand"; rt.add(m); }
    // the sea: a drawn sheet that drifts, light in the shallows, and a lace of foam that breathes
    { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#2BA7BF"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { const x = (i * 83.7) % 256, y = (i * 47.3) % 256, w = 14 + (i * 13) % 30; g.strokeStyle = i % 3 ? "rgba(190,240,245,.35)" : "rgba(10,110,140,.3)"; g.lineWidth = 2 + i % 2; for (const ox of [0, -256]) { g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + w / 2, y - 5, x + ox + w, y); g.stroke(); } }
        const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 26); const sea = new THREE.Mesh(own(new THREE.CircleGeometry(110, 48)), mat("#ffffff", { map: t, roughness: 0.25, metalness: 0.05 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.1; sea.name = "IslandSea"; sea.raycast = () => { }; rt.add(sea); D.sea = t;
        const sh = new THREE.Mesh(own(new THREE.RingGeometry(0.9, 1.5, 56)), mat("#8FE6DD", { transparent: true, opacity: 0.55, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.scale.set(RX, RZ, 1); sh.position.y = -0.085; sh.raycast = () => { }; rt.add(sh);
        D.foam = [0, 1].map(i => { const m = new THREE.Mesh(own(new THREE.RingGeometry(1.0, 1.035, 64)), mat("#ffffff", { transparent: true, opacity: 0.8, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -0.07 + i * 0.004; m.raycast = () => { }; rt.add(m); return m; }); }
    const put = (k, x, z, name, o = {}) => { const g = k.build(name, { shadow: true }); g.position.set(x, hill(x, z) + (o.y || 0), z); g.rotation.y = o.ry || 0; g.traverse(m => { if (m.isMesh) own(m.geometry); }); g.userData.fadeWhole = true; rt.add(g); return g; };
    // the palm, leaning, three coconuts, a hammock nobody has ever slept in
    { const k = new Kit(); let x = 0, y = 0; for (let i = 0; i < 9; i++) { k.cyl(0.13 - i * 0.006, 0.15 - i * 0.006, 0.42, i % 2 ? "#A07B4F" : "#8E6A40", x, y + 0.2, 0, { rz: -0.08 - i * 0.022 }, 9); x += 0.032 + i * 0.012; y += 0.39; } for (let i = 0; i < 8; i++) { const a = i * 0.785, c = Math.cos(a), s = Math.sin(a); k.box(1.0, 0.03, 0.3, i % 2 ? "#3FA654" : "#348F48", x + c * 0.5, y + 0.12, s * 0.5, { ry: -a, rz: -0.12 }); k.box(0.95, 0.03, 0.2, i % 2 ? "#4DB863" : "#3FA654", x + c * 1.32, y - 0.16, s * 1.32, { ry: -a, rz: -0.6 }); } for (const [a, b] of [[0.14, 0.1], [-0.12, 0.12], [0.02, -0.15]]) k.ball(0.11, "#6D4A2A", x + a, y - 0.05, b); D.palm = put(k, PALM.x, PALM.z, "Palm"); col("palm", PALM.x, PALM.z, 0.28); }
    // THE MAILBOX: a big round-topped blue one, a flag, a slot with a door; and the sign
    { const k = new Kit(); for (const [a, b] of [[-0.2, -0.16], [0.2, -0.16], [-0.2, 0.16], [0.2, 0.16]]) k.box(0.05, 0.2, 0.05, "#123A63", a, 0.1, b); k.box(0.56, 0.72, 0.46, "#1F5FA8", 0, 0.56, 0); k.cyl(0.28, 0.28, 0.46, "#1F5FA8", 0, 0.92, 0, { rx: Math.PI / 2 }, 20); k.box(0.58, 0.05, 0.48, "#174A85", 0, 0.24, 0); k.box(0.4, 0.05, 0.02, "#0E2F55", 0, 0.92, -0.235); k.box(0.36, 0.2, 0.012, "#F5F1E4", 0, 0.6, -0.235); D.box = put(k, BOX.x, BOX.z, "TheMailbox", { ry: 0.25 }); col("box", BOX.x, BOX.z, 0.34);
        const f = new Kit(); f.box(0.03, 0.34, 0.03, "#D32F2F", 0, 0.17, 0); f.box(0.03, 0.13, 0.2, "#D32F2F", 0, 0.29, -0.09); D.flag = f.build("Flag"); D.flag.position.set(0.31, 0.72, 0); D.flag.rotation.x = 1.45; D.box.add(D.flag); const h = new Kit(); h.box(0.42, 0.17, 0.02, "#2B74C7", 0, 0.085, 0); h.box(0.12, 0.02, 0.03, "#CFD8DC", 0, 0.14, -0.015, { m: "shiny" }); D.door = h.build("Slot"); D.door.position.set(0, 0.86, -0.245); D.box.add(D.door);
        const p = canvasPlane(rt.set, 0.34, 0.18, (g, w, hh) => { g.fillStyle = "#F5F1E4"; g.fillRect(0, 0, w, hh); drawLines(g, (S.isle ? S.isle.name : "").toUpperCase(), w / 2, hh / 2, hh * 0.2, "#174A85", { maxW: w * 0.92, weight: 900 }); }, { px: 256 }); p.mesh.position.set(0, 0.6, -0.243); p.mesh.rotation.y = Math.PI; D.box.add(p.mesh);
        const s = new Kit(); s.cyl(0.04, 0.05, 1.25, "#8E6A40", 0, 0.6, 0); s.box(1.0, 0.44, 0.05, "#B98F5A", 0, 1.2, 0, { rz: 0.04 }); const sg = put(s, BOX.x + 1.15, BOX.z + 0.5, "Sign", { ry: 0.2 }), t = canvasPlane(rt.set, 0.94, 0.4, (g, w, hh) => { g.fillStyle = "#C9A06A"; g.fillRect(0, 0, w, hh); drawLines(g, L.sign[0], w / 2, hh * 0.34, hh * 0.3, "#4A2E12", { maxW: w * 0.92, weight: 900 }); drawLines(g, L.sign[1], w / 2, hh * 0.74, hh * 0.2, "#7A2E1E", { maxW: w * 0.9, weight: 800 }); }, { px: 384 }); t.mesh.position.set(0, 1.2, -0.03); t.mesh.rotation.set(0, Math.PI, -0.04); sg.add(t.mesh); col("sign", BOX.x + 1.15, BOX.z + 0.5, 0.15); }
    // a striped beach chair under half an umbrella; a lunch pail; a straw hat on the chair
    { const k = new Kit(); for (let i = 0; i < 5; i++) { k.box(0.13, 0.03, 0.55, i % 2 ? "#FFFFFF" : "#E53935", -0.26 + i * 0.13, 0.3, 0); k.box(0.13, 0.72, 0.03, i % 2 ? "#FFFFFF" : "#E53935", -0.26 + i * 0.13, 0.62, 0.42, { rx: 0.42 }); } for (const s of [-1, 1]) { k.box(0.035, 0.035, 0.9, "#D7B98A", s * 0.34, 0.27, 0.1); k.box(0.035, 0.42, 0.035, "#D7B98A", s * 0.34, 0.12, -0.24, { rx: 0.3 }); k.box(0.035, 0.42, 0.035, "#D7B98A", s * 0.34, 0.12, 0.3, { rx: -0.3 }); } put(k, CHAIR.x, CHAIR.z, "BeachChair"); col("chair", CHAIR.x, CHAIR.z + 0.1, 0.4);
        const u = new Kit(); u.cyl(0.025, 0.025, 2.0, "#ECEFF1", 0, 1, 0); for (let i = 0; i < 8; i++) { const a = i * 0.785; u.cone(0.62, 0.34, i % 2 ? "#FDD835" : "#FFFFFF", Math.cos(a) * 0.32, 1.95 - 0.04, Math.sin(a) * 0.32, { sx: 0.7, sz: 0.7, ry: a }, 5); } u.cone(0.95, 0.34, "#FB8C00", 0, 2.035, 0, {}, 8); put(u, CHAIR.x + 0.95, CHAIR.z + 0.25, "Umbrella");
        const h = new Kit(); h.cyl(0.27, 0.27, 0.02, "#E8C97A", 0, 0.01, 0, {}, 20); h.cyl(0.13, 0.15, 0.12, "#EFD48E", 0, 0.07, 0, {}, 16); h.cyl(0.153, 0.155, 0.035, "#C62828", 0, 0.035, 0, {}, 16); D.hatObj = put(h, CHAIR.x, CHAIR.z - 0.02, "Hat", { y: 0.33 });
        const p = new Kit(); p.box(0.44, 0.26, 0.28, "#C62828", 0, 0.13, 0); p.box(0.45, 0.04, 0.29, "#8E1C1C", 0, 0.27, 0); p.torus(0.1, 0.015, "#CFD8DC", 0, 0.29, 0, { m: "shiny" }, Math.PI); D.pailObj = put(p, PAIL.x, PAIL.z, "LunchPail", { ry: 0.6 }); col("pail", PAIL.x, PAIL.z, 0.24); }
    // the seaplane at the water's edge
    { const k = new Kit(); k.cyl(0.42, 0.3, 3.2, "#FDD835", 0, 1.0, 0, { rx: Math.PI / 2 }, 16); k.ball(0.42, "#FDD835", 0, 1.0, -1.6, { sz: 0.8 }); k.box(5.2, 0.09, 0.85, "#F9F6EA", 0, 1.5, -0.5); for (const s of [-1, 1]) k.box(0.7, 0.092, 0.86, "#E53935", s * 2.25, 1.5, -0.5); k.box(1.5, 0.06, 0.42, "#F9F6EA", 0, 1.15, 1.45); k.box(0.07, 0.72, 0.5, "#E53935", 0, 1.45, 1.45); k.box(0.5, 0.3, 0.6, "#8FD3EA", 0, 1.36, -0.7, { m: "glass" }); for (const s of [-1, 1]) { k.box(0.32, 0.24, 2.5, "#ECEFF1", s * 0.72, 0.16, -0.2); k.box(0.32, 0.18, 0.4, "#ECEFF1", s * 0.72, 0.23, -1.5, { rx: 0.5 }); for (const z of [-0.8, 0.5]) k.box(0.05, 0.7, 0.05, "#90A4AE", s * 0.58, 0.55, z, { rz: s * 0.35 }); } k.cyl(0.12, 0.12, 0.2, "#37474F", 0, 1.0, -2.0, { rx: Math.PI / 2 }); k.box(1.5, 0.12, 0.03, "#37474F", 0, 1.0, -2.1, { rz: 0.5 });
        D.plane = put(k, PLANE.x + 3.4, PLANE.z + 0.9, "Seaplane", { ry: 0.9, y: 0.02 }); }
    { const k = new Kit(); k.ball(1, "#7FA86A", 0, 0, 0, { sx: 9, sy: 1.6, sz: 4 }, 16); k.ball(1, "#D9C68E", 0, -0.2, 0, { sx: 10.5, sy: 0.8, sz: 5 }, 16); k.cyl(0.12, 0.16, 5, "#8E6A40", 2, 3.4, 0, { rz: -0.1 }); for (let i = 0; i < 6; i++) k.box(2.4, 0.08, 0.6, "#3FA654", 2.3 + Math.cos(i * 1.05) * 1.1, 5.8, Math.sin(i * 1.05) * 1.1, { ry: -i * 1.05, rz: -0.35 }); k.box(1.1, 1.8, 0.9, "#1F5FA8", -2, 2.2, -1); k.cyl(0.55, 0.55, 0.9, "#1F5FA8", -2, 3.1, -1, { rx: Math.PI / 2 }); const far = k.build("TheCompetition"); far.position.set(-30, -0.4, 48); far.traverse(m => { if (m.isMesh) own(m.geometry); }); rt.add(far); }      // (somebody else's island)
    // her paper: in her hand, and in his mouth
    { const k = new Kit(); k.box(0.2, 0.27, 0.006, "#FFFDF4", 0, 0, 0); for (let i = 0; i < 5; i++) k.box(0.14, 0.008, 0.008, "#90A4AE", 0, 0.07 - i * 0.03, 0); k.cyl(0.026, 0.026, 0.01, "#D32F2F", 0.05, -0.1, 0, { rx: Math.PI / 2 }); D.paperObj = k.build("Paper"); D.paperObj.visible = false; rt.lulu.obj.add(D.paperObj); D.paperObj.position.set(-0.24, 1.02, 0.3); }
    Promise.all([import("../farm/animals.js"), import("../pets/rig.js"), import("../farm/species.js")]).then(([m, rig, sp]) => { if (!m.hasKit()) m.useKit(rig, sp.defineFarmSpecies); if (rt.disposed) return; const a = D.goat = m.make("goat", { look: "patch", scale: 1.65 }); a.group.name = "Kalman"; rt.add(a.group); }).catch(e => console.error("[richcrime] goat", e));
    const I = S.isle; D.run = J.carrying(); D.paper = D.run || (!!I && I.paper === "hand"); if (I) { I.visits = (I.visits | 0) + 1; D.flag.rotation.x = I.paper === "box" ? 0 : 1.45; }
    const hers = (t, s = 3) => rt.bubble(t, rt.lulu.obj, s), goatAt = () => D.goat ? D.goat.group : null; D.hers = hers;
    rt.timers.push({ once: true, t: 1.3, gate: false, fn: () => !rt.disposed && hers(I && I.visits > 1 ? L.back : L.first, 3.6) });
    // ── what there is to do ──
    rt.hot({ id: "box", x: BOX.x - 0.1, z: BOX.z - 0.75, r: 0.95, label: () => (D.paper ? L.box : L.boxFull), enabled: () => !D.eat, action: r => box(r) });
    rt.hot({ id: "pail", x: PAIL.x + 0.5, z: PAIL.z, r: 1.0, label: L.pail, action: r => { if (!D.pail) return hers(L.pailEmpty); D.pail = false; D.pailObj.children[0].rotation.z = 0.05; tone(500, 0.08, "square", 0.05); hers(L.pailLine, 3.6); call(D, PAIL, 7.5); } });
    rt.hot({ id: "hat", x: CHAIR.x - 0.75, z: CHAIR.z - 0.35, r: 0.85, label: L.hat, enabled: () => D.hat && D.paper, action: r => { D.hat = false; r.lulu.act && r.lulu.act("toss"); const to = { x: -3.2, z: 2.4 }; D.fly = { t: 0, o: D.hatObj, a: D.hatObj.position.clone(), b: new THREE.Vector3(to.x, hill(to.x, to.z) + 0.03, to.z) }; hers(L.hatLine, 4); call(D, to, 8); } });
    rt.hot({ id: "chair", x: CHAIR.x + 0.75, z: CHAIR.z - 0.3, r: 0.8, label: L.chair, enabled: () => !D.paper, action: r => sit(r) });
    rt.hot({ id: "goat", who: "kalman", track: true, x: 0, z: 0, r: 1.35, label: () => (D.paper ? L.sing : L.talk), enabled: () => !!D.goat && !D.eat, action: r => goat(r) });
    rt.byId.kalman = { id: "kalman", p: { obj: new THREE.Object3D() }, pose: {} };      // (his place, for the ✋: he isn't a person, he's the mayor)
    rt.hot({ id: "plane", x: PLANE.x, z: PLANE.z + 3.1, r: 1.25, label: L.plane, action: r => home(r) });
}
/** He goes there and has a look, for a while. */
function call(D, at, secs) { D.where = { x: at.x + 0.35, z: at.z + 0.3 }; D.busy = secs; }
const far = (D, p) => Math.hypot(D.g.x - p.x, D.g.z - p.z);
/** The lens on the mailbox's far side: it swings round to beside her, or she reads a mailbox that faded away in front of it. */
function boxLens(rt) {
    const p = rt.lulu.obj.position, c = rt.set.camera.position, dx = BOX.x - p.x, dz = BOX.z - p.z; if (!ctx.cam || !ctx.cam.free || (c.x - p.x) * dx + (c.z - p.z) * dz <= 0) return;
    ctx.cam.free.recentre(Math.atan2(dx, dz) + 0.55);
}
async function box(rt) {
    const D = rt.data.isle, I = S.isle; boxLens(rt); if (!D.paper) return D.hers(I ? L.read(I.name, I.n ? M.fmt(I.n) : 0) : "…", 4);
    if (far(D, rt.lulu.obj.position) < 1.9 && !(D.busy > 0 && D.sung > 0)) return D.hers(L.boxClose, 3);
    if (rt.lulu.act) rt.lulu.act("reach"); D.slot = 1; tone(240, 0.12, "square", 0.05, 160); await rt.wait(0.55); if (rt.disposed) return; D.paper = false; if (D.run) J.posted(D.bites); else if (I) { I.paper = "box"; saveSoon(); } D.up = 1; noise(0.12, 0.2, 900); tone(150, 0.3, "triangle", 0.12, 90);
    rt.burst({ x: BOX.x, y: 1.7, z: BOX.z }); D.hers(D.run ? RUN_L.posted : L.posted, 4.4); note("posted", { bites: D.bites }); if (!D.run) emit("richcrime:hidden", { phase: "posted", bites: D.bites }); D.goat && D.goat.pose("look");
}
async function goat(rt) {
    const D = rt.data.isle, I = S.isle; if (D.paper) { D.sung = 4.5; D.busy = 4.5; D.where = null; if (rt.lulu.act) rt.lulu.act("show"); [523, 587, 659, 523, 784, 740].forEach((f, i) => tone(f * (0.98 + (i % 3) * 0.02), 0.22, "sawtooth", 0.035, 0, i * 0.24)); return D.hers(L.singLine[D.singN = ((D.singN | 0) + 1) % 2], 4); }
    if (rt.lulu.act) rt.lulu.act("pat"); D.goat && D.goat.pose("happy"); D.busy = 2; D.where = null; tone(520, 0.3, "sawtooth", 0.045, 430); if (I && (I.liked | 0) < 3) { I.liked = (I.liked | 0) + 1; saveSoon(); } D.hers(pick(L.talkLine), 3.6);
}
async function sit(rt) { const D = rt.data.isle, o = rt.lulu.obj; const y = hill(CHAIR.x, CHAIR.z); rt.cols.forEach(c => { if (c.id === "chair") c.on = false; }); o.position.set(CHAIR.x, y, CHAIR.z - 0.08); o.rotation.y = Math.PI; rt.luluPose = { sit: true }; if (D.hat) D.hatObj.visible = false; D.hers(pick(L.chairLine), 4.4); await rt.runMode({ up: true, orbit: true, t: 0, update(r, dt, P) { this.t += dt; o.position.set(CHAIR.x, y, CHAIR.z - 0.08); o.rotation.y = Math.PI; return P.back || P.interact && this.t > 0.8 || Math.hypot(P.moveX || 0, P.moveY || 0) > 0.5; } }); if (rt.disposed) return; rt.luluPose = null; if (D.hat) D.hatObj.visible = true; o.position.z = CHAIR.z - 0.85; rt.cols.forEach(c => { if (c.id === "chair") c.on = true; }); }
async function home(rt) {
    const D = rt.data.isle; if (D.paper) { const i = await rt.choose("Lulu", D.run ? RUN_L.planeAsk : L.planeAsk, D.run ? RUN_L.planeOpts : L.planeOpts, { emoji: "📄" }); if (i !== 1 || rt.disposed) return; eaten(rt, D); await rt.say("Lulu", D.run ? RUN_L.eaten : L.gone, { emoji: "🐐" }); if (rt.disposed) return; }
    noise(1.2, 0.18, 500); rt.leave();
}
function eaten(rt, D) { const I = S.isle; D.paper = false; if (D.run) { J.swallowed(); return; } if (I) { I.paper = "goat"; I.liked = (I.liked | 0) + 1; saveSoon(); } note("eaten", {}); emit("richcrime:hidden", { phase: "swallowed" }); }

// ── every frame: where the paper goes, he goes ──
function tick(rt, dt) {
    const D = rt.data.isle; if (!D) return; const t = D.t += dt, p = rt.lulu.obj.position, g = D.g;
    D.sea.offset.set(t * 0.006, t * 0.004); D.foam.forEach((m, i) => { const k = 0.985 + 0.045 * Math.sin(t * 0.9 + i * 2.4); m.scale.set(RX * k * 1.02, RZ * k * 1.02, 1); m.material.opacity = 0.45 + 0.4 * Math.cos(t * 0.9 + i * 2.4); }); D.plane.position.y = 0.04 + Math.sin(t * 1.3) * 0.05; D.plane.rotation.z = Math.sin(t * 0.9) * 0.025; D.palm.rotation.z = Math.sin(t * 0.7) * 0.012;
    D.door.rotation.x = -(D.slot > 0 ? Math.sin(Math.min(1, D.slot) * Math.PI) * 1.1 : 0); if (D.slot > 0) D.slot -= dt * 1.1; if (D.up) D.flag.rotation.x += (0 - D.flag.rotation.x) * Math.min(1, dt * 7); D.paperObj.visible = D.paper; if (D.paper) { D.paperObj.rotation.z = Math.sin(t * 5) * 0.06; D.paperObj.scale.set(1, 1 - D.bites * 0.22, 1); }
    if (D.fly) { const f = D.fly; f.t = Math.min(1, f.t + dt * 1.5); f.o.position.lerpVectors(f.a, f.b, f.t); f.o.position.y += Math.sin(f.t * Math.PI) * 1.5; f.o.rotation.y = f.t * 12; if (f.t >= 1) { D.fly = null; D.hatOn = true; } }
    if (D.hatOn && far(D, D.hatObj.position) < 1) { D.hatObj.scale.multiplyScalar(1 - dt * 0.32); if (D.hatObj.scale.x < 0.25) { D.hatObj.visible = false; D.hatOn = false; } }
    if (D.sung > 0) D.sung -= dt; if (D.busy > 0) { D.busy -= dt; if (D.busy <= 0) D.where = null; } if (D.bite > 0) D.bite -= dt;
    // his mind: something to eat first, then the paper, then whatever a mayor does
    let to = null, v = 0; if (D.busy > 0) to = D.where; else if (D.paper) { const d = far(D, p); to = d > 1.05 ? { x: p.x, z: p.z } : null; v = d > 3 ? 2.7 : 2.15; } else { if (!D.stroll || far(D, D.stroll) < 0.3 || (D.strollT -= dt) < 0) { const a = Math.random() * 6.28, r = 1.5 + Math.random() * 2.2; D.stroll = { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.85 + 0.3 }; D.strollT = 5 + Math.random() * 6; D.rest = 2 + Math.random() * 4; } if ((D.rest -= dt) < 0) { to = D.stroll; v = 0.8; } }
    if (to && !v) v = 3; let moved = 0;
    if (to) { let dx = to.x - g.x, dz = to.z - g.z, d = Math.hypot(dx, dz); if (d > 0.25) { for (const c of [PALM, BOX, CHAIR]) { const ax = g.x - c.x, az = g.z - c.z, q = Math.hypot(ax, az); if (q < 0.95 && q > 0.01) { dx += ax / q * 0.9 * d; dz += az / q * 0.9 * d; } } const m = Math.hypot(dx, dz) || 1; moved = v; g.x += dx / m * v * dt; g.z += dz / m * v * dt; const want = Math.atan2(dx, dz); let q = want - g.h; q = Math.atan2(Math.sin(q), Math.cos(q)); g.h += q * Math.min(1, dt * 7); } }
    else if (D.paper || rt.busy) { let q = Math.atan2(p.x - g.x, p.z - g.z) - g.h; q = Math.atan2(Math.sin(q), Math.cos(q)); g.h += q * Math.min(1, dt * 5); }
    const r = Math.hypot(g.x / (RX * 0.86), g.z / (RZ * 0.86)); if (r > 1) { g.x /= r; g.z /= r; }
    const a = D.goat; if (a) { a.group.position.set(g.x, hill(g.x, g.z), g.z); a.group.rotation.y = g.h; if (moved > 0.1) a.pose(moved > 1.6 ? "run" : "walk"); else a.pose(D.busy > 0 && D.where ? "eat" : D.sung > 0 ? "sit" : D.paper ? "look" : "graze"); a.lookAt(D.paper && !(D.busy > 0) ? p.x : null, p.y + 1.05, p.z); a.update(dt, moved); rt.byId.kalman.p.obj.position.set(g.x, 0, g.z); }
    if (D.paper && !(D.busy > 0) && far(D, p) < 1.2 && D.bite <= 0 && !rt.busy && !ctx.dialogOpen) { D.bite = 4.6; D.bites++; noise(0.1, 0.25, 2600); tone(330, 0.08, "square", 0.06, 200); if (a) a.pose("happy"); D.busy = 1.6; D.where = null; D.hers((D.run ? RUN_L.bite : L.bite)[Math.min(2, D.bites - 1)], 3.4); if (rt.lulu.act) rt.lulu.act("flinch"); if (D.bites >= ISLE.bites) { eaten(rt, D); rt.timers.push({ once: true, t: 3.4, gate: false, fn: () => !rt.disposed && D.hers(D.run ? RUN_L.eaten : L.gone, 4) }); } }
    if ((D.said -= dt) < 0) { D.said = 11 + Math.random() * 8; tone(500 + Math.random() * 60, 0.3, "sawtooth", 0.03, 420); if (a) rt.bubble(pick(["Meh.", "Meh-eh-eh.", "…Meh?"]), a.group, 1.6, { y: 1.45 }); }
}
defineInterior({
    id: ROOM, name: "the island", short: "the island", emoji: "🐐", title: L.title, tagline: L.tagline, model: "rich_islandkit", models: [], music: "../story-beach.mp3", light: "day", sky: "#8ED3FF", fog: [60, 170], outdoor: true, noWalkOut: true, ceil: 9,
    bounds: { x0: -5.0, x1: 5.0, z0: -4.4, z1: 4.4 }, ground: hill, walkSpeed: 3.5, cam: { dist: 6.4, height: 3 }, build(rt) { G.rt = rt; try { build(rt); } catch (e) { G.err = String((e && e.stack) || e); console.error("[richcrime] island", e); } }, tick(rt, dt) { try { tick(rt, dt); } catch (e) { if (!G.err) { G.err = String((e && e.stack) || e); console.error("[richcrime] island tick", e); } } }, dispose(rt) { const D = rt.data.isle; if (D && D.goat) D.goat.dispose(); G.rt = null; },
});
on("boot", () => { if (ctx.town && ctx.town.allowState) for (const x of ["interior", "richStep"]) ctx.town.allowState(x); });
export const islandDebug = { G, box, home, hill, BOX, PALM };
