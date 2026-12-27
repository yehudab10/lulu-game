// features/subway/platform.js — 🛤️ UP ON THE PLATFORM: the real one. The room holds only her, who else is waiting, the boards under her feet
// and a sign; the station, the tracks, Midwood and the trains are the living town, drawn first from the same spot (window.js, the whole
// picture). The train that comes in is the train: it stops, its doors open, she gets on — ride.js takes it from there.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, pick } from "../../core/ctx.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { input } from "../../input.js";
import { kit } from "../abroad/kit.js";
import * as SFX from "../town/sfx.js";
import { trainSound, trainQuiet } from "./sound.js";
import { railAt, railEta, railNow } from "../town/rail.js";
import { hourNow } from "../../core/daytime.js";
import { crowd, h01, part } from "./car.js";
import { liveWindow } from "./window.js";
import { CAR as C, FSAY as T, FLABEL as LB } from "./data.js";

/** This visit: { stop, zc, dir, sign, tr, i, board(q), down() } — ride.js fills it. */
export const UP = { v: null, rt: null };
const X0 = 1.05, X1 = 4.25, FLOOR = 0.7, DOORS = [-5.4, -1.8, 1.8, 5.4].map(z => C.at + z), _r = {};

function build(rt) {
    rt.root.visible = false;
    const d = rt.data, v = rt.opts.visit, B = kit(rt), tr = v.tr, flip = v.dir < 0, R = ctx.town.debug.S.T.rail;
    UP.v = v; UP.rt = rt; Object.assign(d, { v, t: 0, here: false, k: 0, gone: false, sat: false });
    // (the boards: the town's own platform again, right on top of it, so her shadow and her feet are on something)
    const M = (w, x, c, y = 0) => B.box(w, 0.06, 72, c, x, y - 0.03, 0);
    M(X1 - X0, (X0 + X1) / 2, "#A7A39A"); M(0.38, X0 + 0.22, "#F2C230", 0.012);
    const q = d.bench = { x: 3.75, z: 5.2 }; B.box(0.5, 0.07, 2.0, "#8D6E63", q.x, 0.46, q.z); B.box(0.07, 0.46, 2.0, "#7A5C50", q.x + 0.26, 0.76, q.z); for (const s of [-0.8, 0.8]) B.box(0.44, 0.44, 0.07, "#37474F", q.x, 0.22, q.z + s);
    B.bake();
    d.roof = canopy(rt);
    for (const [z, ry] of [[-5.6, 0], [-5.63, Math.PI], [12.4, 0], [12.37, Math.PI]]) B.sign([v.stop, "→ " + v.sign], 2.75, 2.42, z, 1.7, 0.5, { bg: "#111111", fg: "#FFFFFF", font: 72, sizes: [1, 0.66], ry, emissive: 0.75 });
    rt.cols.push({ id: "head", x0: 2.6, x1: X1, z0: -2.1, z1: 2.1, on: true }, { id: "bench", x0: q.x - 0.28, x1: X1, z0: q.z - 1.05, z1: q.z + 1.05, on: true });
    for (const z of [-15, -9, -3, 3, 9, 15]) rt.cols.push({ id: "post", x0: 2.95, x1: 3.15, z0: z - 0.1, z1: z + 0.1, on: true });
    // the open doors of her train: the light inside, two leaves aside
    const K = new THREE.Group(), glow = rt.own(new THREE.MeshBasicMaterial({ map: rt.own(doorway()), toneMapped: false })), pg = rt.own(new THREE.PlaneGeometry(1.24, 1.92)), im = rt.own(new THREE.InstancedMesh(pg, glow, DOORS.length)), m = new THREE.Matrix4();
    const lg = rt.own(new THREE.BoxGeometry(0.05, 1.96, 0.64)), leaf = rt.own(new THREE.InstancedMesh(lg, rt.own(new THREE.MeshStandardMaterial({ color: "#AEB6BC", roughness: 0.4, metalness: 0.3 })), DOORS.length * 2));
    DOORS.forEach((z, i) => im.setMatrixAt(i, m.makeRotationY(Math.PI / 2).setPosition(1.56, 1.2, z)));
    im.frustumCulled = leaf.frustumCulled = false; K.add(im, leaf); K.visible = false; rt.add(K); d.doors = { K, im, leaf, set(k) { DOORS.forEach((z, i) => { for (const e of [0, 1]) leaf.setMatrixAt(i * 2 + e, m.makeTranslation(1.59, 1.2, z + (e ? 1 : -1) * (0.33 + 0.6 * k))); }); leaf.instanceMatrix.needsUpdate = true; K.visible = k > 0.02; } };
    // who's waiting
    const key = v.stop + v.dir + Math.floor(Date.now() / 6e5), n = { night: 0, day: 2, rush: 4 }[part(hourNow())];
    d.waiting = [[3.6, 7.4, -1.9], [2.6, 10.2, -1.2], [3.4, -6.2, -1.4], [2.7, 13.5, -2.2]].slice(0, n).map(([x, z, ry], i) => rt.person("wait" + i, h01(key + i) < 0.5 ? "npcMan" : "npcWoman", { x, z, ry }, { faceLulu: false, role: "wait", colors: { Top: ["#5D4037", "#00695C", "#B71C1C", "#546E7A"][Math.floor(h01(key + i + "c") * 4)], Bottom: "#263238" } }));
    rt.spots.lulu = { x: 2.25, y: 0, z: 2.9, ry: Math.PI }; rt.lulu.obj.position.set(2.25, 0, 2.9); rt.lulu.obj.rotation.y = Math.PI;
    rt.bounds = { x0: X0 + 0.42, x1: X1 - 0.35, z0: -20, z1: 24 };
    const P = tr.obj.parent, base = new THREE.Matrix4().makeRotationY(flip ? Math.PI : 0).setPosition(R.x + tr.cfg.track, R.top + 0.3 + FLOOR, v.zc);
    d.win = liveWindow(rt, { full: true, place: mm => { P.updateWorldMatrix(true, false); return mm.multiplyMatrices(P.matrixWorld, base); } });
    rt.set.keyLevel = 0; rt.set.fill.intensity = 0; rt.set.scene.userData.vignette = false;
    { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); }
    // ✋
    d.on = rt.hot({ id: "on", x: 1.8, z: DOORS[0], r: 3.2, enabled: () => d.here && !d.leave, label: LB.on + v.sign, action: () => board(rt) });
    rt.hot({ id: "down", x: 2.35, z: -2.6, r: 1.0, label: LB.down, enabled: () => !d.leave, action: () => { d.leave = true; v.leave = v.down; rt.leave(); } });
    rt.hot({ id: "bench", x: q.x - 0.6, z: q.z, r: 0.85, label: () => (d.sat ? "Stand up" : LB.sit), enabled: () => !d.leave && !d.here, action: () => { d.sat = !d.sat; } });
    rt.askLeave = async () => { d.leave = true; v.leave = v.down; rt.leave(); };
    d.win.tick(0); light(rt);
}
/** The canopy from below: boards, beams, the lamps. The town's own roof has no light on its underside at all: from the platform a third
 *  of the picture was plain black. Same place, same size (assets_midwood.py › build_station), a finger lower. */
function canopy(rt) {
    const gs = [], put = (w, h, l, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, l), n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.translate(x, y, z); gs.push(g); };
    for (let i = 0; i < 9; i++) put(0.4, 0.04, 46, 0.76 + i * 0.42, 2.74, 0, i % 2 ? "#D5D3C4" : "#E2E0D2");
    put(3.8, 0.02, 46, 2.45, 2.77, 0, "#8F9184");                                                   // (the gaps between them)
    for (let z = -21; z < 22; z += 6) put(3.7, 0.14, 0.12, 2.45, 2.67, z, "#3F6B55");
    for (const x of [0.62, 3.05]) put(0.12, 0.16, 46, x, 2.68, 0, "#355C49");
    const roof = new THREE.Mesh(rt.own(mergeGeometries(gs, false)), rt.own(new THREE.MeshBasicMaterial({ vertexColors: true }))); gs.forEach(g => g.dispose()); gs.length = 0;
    for (const z of [-20, -12, -4, 4, 12, 20]) put(0.4, 0.07, 1.2, 1.85, 2.66, z, "#FFF6DC");
    const lamps = new THREE.Mesh(rt.own(mergeGeometries(gs, false)), rt.own(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))); gs.forEach(g => g.dispose());
    rt.add(roof); rt.add(lamps); return roof;
}
/** What shows through an open door: the lit car (drawn: the seats, a pole, the far window). */
export function doorway() {
    const c = document.createElement("canvas"); c.width = 128; c.height = 200; const g = c.getContext("2d");
    g.fillStyle = "#EDE6D6"; g.fillRect(0, 0, 128, 200); g.fillStyle = "#FFF8E6"; g.fillRect(0, 0, 128, 16); g.fillStyle = "#52687A"; g.fillRect(6, 44, 116, 58); g.fillStyle = "#D9D6CD"; g.fillRect(60, 44, 6, 58);
    g.fillStyle = "#E8842C"; g.fillRect(0, 112, 128, 34); g.fillStyle = "#C96F20"; g.fillRect(0, 146, 128, 14); g.fillStyle = "#5C6166"; g.fillRect(0, 166, 128, 34); g.fillStyle = "#DDE1E4"; g.fillRect(84, 0, 6, 190); g.fillStyle = "#F2C230"; g.fillRect(0, 192, 128, 8);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function board(rt) { const d = rt.data, v = d.v; if (d.leave) return; d.leave = true; v.leave = () => v.on(v.tr); rt.leave(); }
/** She stands in the street's own light. */
export function light(rt) { const L = ctx.lights, s = rt.set; s.hemi.color.copy(L.hemi.color); s.hemi.groundColor.copy(L.hemi.groundColor); s.hemi.intensity = L.hemi.intensity + 0.25; s.sun.color.copy(L.sun.color); s.sun.intensity = L.sun.intensity * 0.55; s.sun.position.set(-6, 16, 5);
    const n = (ctx.atmos && ctx.atmos.night) || 0; s.fill.color.set("#FFE2B0"); s.fill.intensity = 1.5 * n;
    if (rt.data.roof) rt.data.roof.material.color.setRGB(0.5 - 0.06 * n, 0.5 - 0.12 * n, 0.5 - 0.22 * n); }        // (the platform's lamps, once it's dark)

function tick(rt, dt) {
    const d = rt.data, v = d.v; if (!v || !d.win) return;
    d.t += dt; d.win.tick(dt); if (rt.disposed) return;
    light(rt);
    if (v.next && !d.leave) v.tr = v.next();          // (two Qs that way: the one that's here, or comes first)
    const r = railAt(v.tr, railNow(), _r), here = !!(r.on && r.dwell && Math.abs(r.z - v.zc) < 1), P = rt.lulu.obj.position;
    if (here && !d.here) { SFX.chime(0.8); d.sat = false; }
    if (!here && d.here) SFX.chime(0.5);
    d.here = here; d.k += Math.max(-dt * 2.4, Math.min(dt * 2.4, (here ? 1 : 0) - d.k)); if (d.k !== d.kw) { d.kw = d.k; d.doors.set(d.k); }
    trainSound(d.snd = d.snd || {}, { k: d.k, v: r.on ? r.v : 0, z: r.z, near: r.on ? Math.max(0, 1 - Math.max(0, Math.abs(r.z - v.zc) - 24) / 110) : 0 });
    let z = DOORS[0]; for (const q of DOORS) if (Math.abs(q - P.z) < Math.abs(z - P.z)) z = q; d.on.z = z;
    if (here && !d.leave && P.x < X0 + 0.55 && Math.abs(P.z - z) < 0.8 && (input.moveX || input.moveY)) board(rt);
    if (d.sat) { const q = d.bench; if (Math.hypot(input.moveX || 0, input.moveY || 0) > 0.4) { d.sat = false; rt.luluPose = null; P.set(q.x - 0.8, 0, q.z); } else rt.luluPose = { sit: true }; } else if (rt.luluPose) rt.luluPose = null;
    if (!d.said && d.t > 5 && !here) { d.said = true; rt.bubble(pick(T.wait), rt.lulu.obj, 2.8); d.eta = d.t + 6; }
    // (…and then how long, off the sign: a minute is a long time to look at rails)
    if (d.eta && d.t > d.eta && !here && !d.leave) { const s = railEta(v.tr, v.zc, railNow()); d.eta = d.t + 28; if (Number.isFinite(s) && s > 8) rt.bubble((s < 75 ? T.eta.soon : T.eta.long).replace("{n}", Math.round(s / 10) * 10), rt.lulu.obj, 2.8); }
}
defineInterior({
    id: "subwayPlatform", needs: o => !!o.visit, name: "the platform", short: "the platform", emoji: "🚇", title: "THE PLATFORM", tagline: null,
    model: "homesKit", models: ["npcMan", "npcWoman"], music: "../walking.mp3", light: "day", sky: "#BFE3F7", outdoor: false, ceil: 2.7,
    sharedLife: false, noWalkOut: true, build, tick,
    luluPost(rt) { const d = rt.data, o = rt.lulu.obj; if (d.sat) { o.position.set(d.bench.x - 0.1, 0, d.bench.z); o.rotation.y = -Math.PI / 2; rt.vel.set(0, 0, 0); } },
    dispose(rt) { trainQuiet(rt.data.snd || {}); if (rt.data.win) rt.data.win.dispose(); UP.rt = null; },
});
SHARED.subwayPlatform = () => (UP.v ? UP.v.stop + UP.v.dir : null);
on("title", () => { UP.v = null; });
export { board as getOn, crowd };
