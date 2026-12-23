// features/subway/old.js — 🕯️ THE FIRST STATION: closed since 1945, behind the little door at the end of Broadway's platform (things.js). A
// vaulted hall on a curve, brass lamps, a wooden car that never left, and the man who dusts it in case the train comes. A secret: nothing
// points at it but a light in the tunnel (qtrain/manhattan.js) and a strip of light under a door.
import * as THREE from "three";
import { ctx, on as onEv, emit, pick } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { input } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { kit } from "../abroad/kit.js";
import { mosaic, floorOf, neon } from "./dress.js";
import { on } from "./acts-props.js";
import { S } from "./fare.js";
import { OLD as T } from "./moments-data.js";

export const HERE = { v: null, rt: null };
const X = 4.6, Z0 = -13, Z1 = 7, SEAT = { x: -3.75, z: -4.2 };
/** The vault: brick-and-tile ribs in herringbone, painted once. */
function vaultTex(rt) {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#B08850"; g.fillRect(0, 0, 256, 256);
    for (let y = -2; y < 10; y++) for (let x = -2; x < 10; x++) for (const s of [0, 1]) { g.save(); g.translate(x * 32 + (y % 2) * 16, y * 32); g.rotate(s ? Math.PI / 4 : -Math.PI / 4); g.fillStyle = ["#D8B074", "#CDA265", "#E2BD84", "#C4985C"][(x * 3 + y * 5 + s + 40) % 4]; g.fillRect(-19, -7, 38, 14); g.restore(); }
    const t = rt.own(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 9); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function build(rt) {
    rt.root.visible = false; const d = rt.data, B = kit(rt), L = Z1 - Z0, M = (Z0 + Z1) / 2; HERE.rt = rt; Object.assign(d, { t: 0, bright: S.oldLamps ? 1 : 0, k: S.oldLamps ? 1 : 0.35, sat: false });
    B.box(6.2, 0.1, L, "#7A705D", X - 3.1, -0.05, M); B.box(3.4, 0.1, L, "#2B2620", -3.1, -0.95, M); B.box(0.1, 0.9, L, "#5D5140", -1.5, -0.45, M); B.box(0.36, 0.014, L, "#D9A441", -1.28, 0.012, M); floorOf(rt, "gelt", -1.1, X, Z0, Z1);
    for (const x of [-3.8, -2.4]) B.box(0.08, 0.1, L, "#8E959A", x, -0.85, M);
    // the vault: one half barrel, dark ribs across it with a line of bulbs
    const vt = vaultTex(rt), v = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(4.75, 4.75, L, 28, 1, true, -Math.PI / 2, Math.PI)), rt.own(d.vault = new THREE.MeshStandardMaterial({ map: vt, side: THREE.BackSide, roughness: 0.6, emissive: "#FFD9A0", emissiveMap: vt, emissiveIntensity: 0 }))); v.rotation.x = -Math.PI / 2; v.scale.set(1, 1, 0.72); v.position.set(-0.05, 1.0, M); v.raycast = THREE.Object3D.prototype.raycast; v.name = "SubwayVault"; rt.add(v);
    const bulbs = []; for (let z = Z0 + 1.6; z < Z1; z += 3.2) for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10, x = -0.05 + Math.cos(a) * 4.62, y = 1.0 + Math.sin(a) * 4.62 * 0.72; if (i < 10) { const b = Math.PI * (i + 1) / 10, x2 = -0.05 + Math.cos(b) * 4.62, y2 = 1 + Math.sin(b) * 4.62 * 0.72, o = B.box(Math.hypot(x2 - x, y2 - y) + 0.05, 0.14, 0.34, "#1F6B4F", (x + x2) / 2, (y + y2) / 2, z); o.rotation.z = Math.atan2(y2 - y, x2 - x); } if (i > 0 && i < 10) bulbs.push([0.1, 0.1, 0.1, -0.05 + Math.cos(a) * 4.5, 1 + Math.sin(a) * 4.5 * 0.72, z + 0.2, "#FFE2A0"]); }
    d.bulbs = neon(rt, bulbs);
    for (const s of [-1, 1]) { B.box(0.1, 1.15, L, "#EFE6D0", s * X + (s < 0 ? -0.15 : 0.02), 0.55, M); B.box(0.14, 0.12, L, "#1F6B4F", s * X + (s < 0 ? -0.13 : 0), 1.12, M); }
    for (const z of [Z0, Z1]) { B.box(9.6, 5, 0.12, "#6B5B42", 0, 2, z); const p = mosaic(rt, 3.2, 1.9, "bridge"); p.position.set(1.2, 1.5, z + (z < 0 ? 0.08 : -0.08)); p.rotation.y = z < 0 ? 0 : Math.PI; }
    B.sign([T.name], 1.2, 2.72, Z0 + 0.09, 3.2, 0.42, { bg: "#17513C", fg: "#F3D27A", font: 62, border: "#D9A441" });
    // three brass lamps on chains
    for (const z of [-8.5, -3, 2.5]) { B.cyl(0.015, 1.3, "#B8862F", 1.1, 3.7, z, 5); B.cyl(0.42, 0.05, "#D9A441", 1.1, 3.05, z, 16); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; B.cyl(0.02, 0.2, "#D9A441", 1.1 + Math.cos(a) * 0.4, 3.12, z + Math.sin(a) * 0.4, 5); } }
    d.globes = neon(rt, [-8.5, -3, 2.5].flatMap(z => Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3; return [0.15, 0.17, 0.15, 1.1 + Math.cos(a) * 0.4, 3.28, z + Math.sin(a) * 0.4, "#FFF0C4"]; })));
    // the old car: dark red wood, a cream band, brass, lit windows, one side open
    const c0 = -9.5, c1 = 1.2, cm = (c0 + c1) / 2, cl = c1 - c0; B.box(2.5, 0.12, cl, "#4E342E", -3.15, -0.06, cm); B.box(0.1, 0.95, cl, "#7B1F1F", -4.38, 0.5, cm); B.box(0.1, 0.5, cl, "#7B1F1F", -4.38, 2.2, cm); B.box(2.6, 0.12, cl + 0.3, "#5B4632", -3.15, 2.5, cm); B.box(1.3, 0.2, cl, "#6F5740", -3.15, 2.64, cm); for (const z of [c0, c1]) { B.box(2.5, 2.5, 0.1, "#7B1F1F", -3.15, 1.2, z); B.box(0.7, 0.7, 0.12, "#F6D58E", -3.15, 1.65, z); }
    for (const [a, b] of [[c0, c0 + 1.9], [SEAT.z + 1.2, c1]]) { B.box(0.1, 0.95, b - a, "#7B1F1F", -1.95, 0.48, (a + b) / 2); B.box(0.12, 0.06, b - a, "#D9A441", -1.95, 0.97, (a + b) / 2); } B.box(0.1, 0.42, cl, "#EFE0BC", -1.95, 2.25, cm); B.sign(["GELT ST LOCAL · 1904"], -1.88, 2.25, cm, 3.4, 0.3, { bg: "#EFE0BC", fg: "#7B1F1F", font: 70, ry: Math.PI / 2 });
    for (let z = c0 + 0.1; z <= c1; z += 1.5) { B.box(0.1, 1.2, 0.08, "#5D3A22", -4.38, 1.5, z); if (z < c0 + 1.9 || z > SEAT.z + 1.1) B.box(0.1, 1.1, 0.08, "#5D3A22", -1.95, 1.5, z); } neon(rt, [[0.02, 0.98, cl - 0.2, -4.42, 1.47, cm, "#7A5C33"]]);
    B.box(0.5, 0.08, cl - 0.6, "#9C6B3F", -4.0, 0.45, cm); B.box(0.08, 0.55, cl - 0.6, "#8A5B33", -4.28, 0.75, cm); for (let z = c0 + 1; z < c1; z += 1.6) B.cyl(0.022, 2.4, "#D9A441", -3.0, 1.25, z, 7); d.carGlow = neon(rt, [[0.1, 0.05, cl - 1, -3.15, 2.42, cm, "#FFE2A0"]]);
    // the wooden booth, the book on its stand, the big switch
    B.box(1.1, 1.05, 1.5, "#6D4527", X - 0.6, 0.52, -10.6); B.box(1.2, 0.08, 1.6, "#8A5B33", X - 0.6, 1.08, -10.6); B.box(1.2, 0.3, 1.6, "#6D4527", X - 0.6, 2.35, -10.6); for (const z of [-11.3, -9.9]) B.box(0.08, 1.25, 0.08, "#D9A441", X - 1.12, 1.7, z); B.sign(["TICKETS 5¢"], X - 1.21, 2.35, -10.6, 1.4, 0.26, { bg: "#6D4527", fg: "#F3D27A", font: 76, ry: -Math.PI / 2 });
    B.box(0.12, 1.0, 0.12, "#5D3A22", 3.7, 0.5, -6.2); B.box(0.62, 0.05, 0.46, "#5D3A22", 3.7, 1.03, -6.2); B.box(0.5, 0.05, 0.36, "#F4EBD3", 3.7, 1.075, -6.2); B.box(0.02, 0.055, 0.36, "#B71C1C", 3.7, 1.08, -6.2);
    B.box(0.12, 0.7, 0.5, "#B8862F", X - 0.05, 1.35, 1.6); d.lever = new THREE.Group(); { const K = kit(rt); K.box(0.05, 0.34, 0.07, "#212121", 0, 0.17, 0); K.box(0.07, 0.09, 0.12, "#C62828", 0, 0.36, 0); d.lever.add(K.bake()); } d.lever.position.set(X - 0.14, 1.35, 1.6); rt.add(d.lever);
    d.lantern = new THREE.Group(); { const K = kit(rt); K.box(0.02, 0.62, 0.02, "#B8862F", 0, -0.31, 0); K.cyl(0.11, 0.05, "#D9A441", 0, -0.64, 0, 8); K.box(0.13, 0.2, 0.13, "#FFE9B8", 0, -0.76, 0); K.cyl(0.1, 0.04, "#D9A441", 0, -0.88, 0, 8); d.lantern.add(K.bake()); } d.lantern.name = "KeepersLantern"; d.lantern.position.set(X - 1.55, 2.62, -10.6); rt.add(d.lantern);          // (the keeper's own lantern, off the booth's roof: a train somewhere below keeps it swinging)
    B.bake();
    for (const c of [["edge", -5, -1.05, Z0, SEAT.z - 0.75], ["edge2", -5, -1.05, SEAT.z + 0.75, Z1], ["booth", X - 1.25, X, -11.45, -9.75], ["book", 3.4, 4.0, -6.5, -5.9]]) rt.cols.push({ id: c[0], x0: c[1], x1: c[2], z0: c[3], z1: c[4], on: true });
    const q = d.keeper = rt.person("keeper", "npcMan", { x: 2.4, z: -4.4, ry: 0.35 }, { name: T.keeper, role: "wait", colors: { Top: "#3E4A3C", Bottom: "#2B2620", Hair: "#ECEFF1" }, post: p => { if (d.sweep) { const k = Math.sin(d.t * 2.6), a = p.limbs.Arm_R, b = p.limbs.Arm_L; if (a) { a.rotateX(-0.85); a.rotateZ(0.25 + k * 0.3); } if (b) { b.rotateX(-0.95); b.rotateZ(-0.2 + k * 0.3); } } } });
    on(rt, q.p, null, K => { K.cyl(0.21, 0.13, "#2E3B2C", 0, 1.72, 0, 14); K.box(0.26, 0.025, 0.16, "#1B1B1B", 0, 1.675, 0.2); K.box(0.12, 0.05, 0.02, "#D9A441", 0, 1.72, 0.215); }); on(rt, q.p, "Arm_R", K => { const s = K.cyl(0.018, 1.5, "#8D5A34", 0, -0.75, 0.35, 6); s.rotation.x = 0.75; K.box(0.3, 0.16, 0.08, "#D9B45A", 0, -1.28, 0.88); });
    rt.spots.door = { x: 1.2, y: 0, z: Z1 - 0.4, ry: Math.PI }; rt.lulu.obj.position.set(1.2, 0, Z1 - 2.4); rt.lulu.obj.rotation.y = Math.PI; rt.bounds = { x0: -3.2, x1: X - 0.35, z0: Z0 + 0.5, z1: Z1 - 0.25 };
    { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }
    // ✋
    rt.hot({ id: "keeper", x: 2.4, z: -4.4, r: 1.7, who: "keeper", label: "Talk to " + T.keeper, action: async () => { const i = await rt.choose(T.keeper, T.ask, T.opts, { emoji: "🕯️", person: q }); if (rt.disposed || i < 0) return; if (i === 2) { rt.luluPose = { point: true }; rt.timers.push({ once: true, t: 2.4, gate: false, fn: () => { if (!rt.disposed) rt.luluPose = null; } }); } rt.bubble(T.say[i][0], q.p.obj, 4); } });
    rt.hot({ id: "switch", x: X - 0.7, z: 1.6, r: 1.1, label: T.lamps, action: () => { d.bright = d.bright ? 0 : 1; S.oldLamps = d.bright; saveSoon(); tone(90, 0.12, "square", 0.25, 50); noise(0.08, 0.2, 400); rt.bubble(T.lampsSay[d.bright ? 0 : 1], rt.lulu.obj, 2.8); } });
    rt.hot({ id: "book", x: 3.7, z: -5.5, r: 1.0, label: T.book, action: () => { rt.bubble(T.bookSay[S.oldBook ? 1 : 0], rt.lulu.obj, 3.6); S.oldBook = 1; saveSoon(); noise(0.2, 0.05, 2600); } });
    rt.hot({ id: "car", x: -2.6, z: SEAT.z, r: 1.7, label: () => (d.sat ? T.up : T.car), action: () => { d.sat = !d.sat; rt.luluPose = d.sat ? { sit: true } : null; if (d.sat) rt.bubble(pick(T.carSay), rt.lulu.obj, 3.8); else rt.lulu.obj.position.set(-2.6, 0, SEAT.z); } });
    if (!S.old) { S.old = 1; saveSoon(); if (ctx.earn && ctx.earn.first) ctx.earn.first("subwayOld", "You found the first station"); }
    emit("subway:old", {});       // (every visit: somebody may have asked her to go again)
    lamps(rt);
}
const _c = new THREE.Color();
function lamps(rt) { const d = rt.data, s = rt.set, k = d.k; s.hemi.color.set("#FFE3B0"); s.hemi.groundColor.set("#5B4A34"); s.hemi.intensity = 0.55 + k * 1.15; s.sun.color.set("#FFDDA0"); s.sun.intensity = 0.25 + k * 0.9; s.sun.position.set(4, 12, 6); for (const m of [d.bulbs, d.globes]) m.material.color.copy(_c.setScalar(0.12 + k * 0.95)); d.vault.emissiveIntensity = Math.max(0, k - 0.35) * 0.62; d.lever.rotation.x = 0.7 - k * 1.5; }
function tick(rt, dt) {
    const d = rt.data; if (!d.lever) return; d.t += dt; d.sweep = !ctx.dialogOpen; d.lantern.rotation.set(Math.sin(d.t * 2.1) * 0.05, 0, Math.sin(d.t * 1.7 + 1) * 0.07); if (Math.abs(d.bright - d.k) > 0.004 && (d.bright || d.k > 0.35)) { d.k += (Math.max(0.35, d.bright) - d.k) * Math.min(1, dt * 3); lamps(rt); }
    if (d.sat && d.t > 0.5 && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.4) { d.sat = false; rt.luluPose = null; rt.lulu.obj.position.set(-2.6, 0, SEAT.z); }
    const o = d.keeper.p.obj; if (!ctx.dialogOpen) { const u = d.t * 0.35; o.position.x = 2.4 + Math.sin(u) * 0.5; }
    if (!d.said && d.t > 2) { d.said = true; rt.bubble(pick(T.hi), o, 3.6); }
}
defineInterior({
    id: "subwayOld", name: "the first station", short: "the first station", emoji: "🕯️", title: "THE FIRST STATION", tagline: null,
    model: "homesKit", models: ["npcMan"], music: "../story-relax.mp3", light: "indoor", sky: "#2B2116", ceil: 3.4, sharedLife: false, build, tick,
    luluPost(rt) { const d = rt.data, o = rt.lulu.obj; if (d.sat) { o.position.set(SEAT.x - 0.1, 0, SEAT.z); o.rotation.y = Math.PI / 2; rt.vel.set(0, 0, 0); } },
    dispose() { HERE.rt = null; },
});
SHARED.subwayOld = () => "one";
onEv("title", () => { HERE.v = null; });
