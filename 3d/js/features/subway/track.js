// features/subway/track.js — 🛤️ THE PLATFORMS PAST MIDWOOD: under Broadway and Times Square-ish (a tiled tunnel, the dark at both ends),
// up at Coney Island (a steel and glass shed, the sea and the wheel across the tracks). The same bones as Midwood's (platform.js): she
// stands on +x, the train comes in along z, stops, its doors open, she gets on. The train is Midwood's own model on far.js's timetable.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on, pick } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { input } from "../../input.js";
import { kit } from "../abroad/kit.js";
import { hourNow } from "../../core/daytime.js";
import { railNow } from "../town/rail.js";
import * as SFX from "../town/sfx.js";
import { trainSound, trainQuiet } from "./sound.js";
import { canvas, seeded, sky, roofs } from "../qtrain/view.js";
import { shore } from "../coney/ride.js";
import { CAR as C, FSAY as T, FLABEL as LB, LOOKS } from "./data.js";
import { h01, part } from "./car.js";
import { holy } from "./fare.js";
import { doorway, light } from "./platform.js";
import { tiles, column, paintBoard } from "./station.js";
import { things } from "./things.js";
import { mosaic, poster, adsNow, floorOf, neon, flags, ticker, gull, isNight } from "./dress.js";

/** This visit: { stop, id, dir, sign, at(t, o), on(), down() } — far.js fills it. */
export const ROOM = { v: null, rt: null };
const X0 = 1.05, X1 = 4.3, L0 = -24, L1 = 27, DOORS = [-5.4, -1.8, 1.8, 5.4].map(z => C.at + z), BED = -0.7, STAIR = -2.6, CARS = 4, STEP = 15.2, _r = {};

/** Midwood's train, its four cars in two draws: the body, the lit windows. */
function train(rt) {
    const grp = new THREE.Group(), body = [], win = [], c = new THREE.Color(), m = new THREE.Matrix4(), src = models.town_mw_train; src.updateMatrixWorld(true);
    src.traverse(o => { if (!o.isMesh) return; for (let k = 0; k < CARS; k++) { const g0 = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = g0.attributes.position.count, q = new Float32Array(n * 3), name = o.material.name || ""; for (const a of Object.keys(g0.attributes)) if (a !== "position" && a !== "normal") g0.deleteAttribute(a);
        c.copy(o.material.color); if (/^Bullet/.test(name)) c.set("#FCCC0A"); if (/^Window/.test(name)) c.set("#FFF0C8"); for (let i = 0; i < n; i++) { q[i * 3] = c.r; q[i * 3 + 1] = c.g; q[i * 3 + 2] = c.b; } g0.setAttribute("color", new THREE.BufferAttribute(q, 3));
        g0.applyMatrix4(m.makeTranslation(0, 0, (k - (CARS - 1) / 2) * STEP).multiply(o.matrixWorld)); (/^Window/.test(name) ? win : body).push(g0); } });
    const put = (l, mat) => { const g = rt.own(mergeGeometries(l)); l.forEach(x => x.dispose()); const o = new THREE.Mesh(g, rt.own(mat)); o.frustumCulled = false; grp.add(o); };
    put(body, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 })); put(win, new THREE.MeshBasicMaterial({ vertexColors: true }));
    // (what shows through its windows: the far wall's seats, people sitting, a strap or two)
    const { c: wc, g: wg } = canvas(1024, 64); wg.fillStyle = "#F3E7C9"; wg.fillRect(0, 0, 1024, 64); wg.fillStyle = "#FFFBEA"; wg.fillRect(0, 0, 1024, 7); wg.fillStyle = "#33475A"; for (let x = 20; x < 1024; x += 125) wg.fillRect(x, 12, 92, 27); wg.fillStyle = "#E8842C"; wg.fillRect(0, 48, 1024, 16);
    for (let i = 0; i < 13; i++) { const x = 30 + i * 77 + h01("w" + i) * 30; wg.fillStyle = ["#5D4037", "#00695C", "#3F51B5", "#B71C1C", "#37474F"][i % 5]; wg.beginPath(); wg.ellipse(x, 62, 15, 17, 0, 0, 7); wg.fill(); wg.fillStyle = "#EBBE98"; wg.beginPath(); wg.arc(x, 36, 9.5, 0, 7); wg.fill(); wg.fillStyle = ["#3E2723", "#1B1B1B", "#8D6E63"][i % 3]; wg.beginPath(); wg.arc(x, 33, 10, Math.PI * 0.95, Math.PI * 2.05); wg.fill(); }
    wg.fillStyle = "#C9CDD0"; for (let x = 0; x < 1024; x += 128) wg.fillRect(x, 0, 6, 64); { const wt = rt.own(new THREE.CanvasTexture(wc)); wt.colorSpace = THREE.SRGBColorSpace; const wi = rt.own(new THREE.InstancedMesh(rt.own(new THREE.PlaneGeometry(14, 0.85)), rt.own(new THREE.MeshBasicMaterial({ map: wt })), CARS)); for (let k = 0; k < CARS; k++) wi.setMatrixAt(k, m.makeRotationY(Math.PI / 2).setPosition(1.507, 2.545, (k - (CARS - 1) / 2) * STEP)); wi.frustumCulled = false; grp.add(wi); }
    // its lamps, coming out of the dark
    const [cv, g] = (() => { const q = canvas(64, 64); return [q.c, q.g]; })(), k = g.createRadialGradient(32, 32, 1, 32, 32, 32); k.addColorStop(0, "rgba(255,250,225,1)"); k.addColorStop(0.25, "rgba(255,240,190,.5)"); k.addColorStop(1, "rgba(255,230,160,0)"); g.fillStyle = k; g.fillRect(0, 0, 64, 64);
    const t = rt.own(new THREE.CanvasTexture(cv)), sm = rt.own(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); for (const x of [-0.95, 0.95]) { const s = new THREE.Sprite(sm); s.scale.set(1.5, 1.5, 1); s.position.set(x, 1.25, CARS * STEP / 2 + 0.25); grp.add(s); }
    grp.position.y = BED; rt.add(grp); return grp;
}

function build(rt) {
    rt.root.visible = false;
    const d = rt.data, v = rt.opts.visit, look = LOOKS[v.stop], B = kit(rt), under = !!look.under, H = under ? 3.5 : 4.4, LEN = L1 - L0, MID = (L0 + L1) / 2, free = holy();
    ROOM.v = v; ROOM.rt = rt; const old = v.fromOld; Object.assign(d, { v, look, under, t: 0, k: 0, here: false, sat: false, ticks: [], board: null });
    // the platform, its edge, the bed, two pairs of rails
    B.box(X1 - X0, 0.75, LEN, look.floor, (X0 + X1) / 2, -0.38, MID); B.box(0.4, 0.014, LEN, "#F2C230", X0 + 0.22, 0.012, MID);
    B.box(8, 0.1, LEN + 40, under ? "#2B2925" : "#8C8271", -3, BED - 0.06, MID);
    for (const x of [-3.9, 0]) { for (const s of [-0.72, 0.72]) B.box(0.09, 0.12, LEN + 40, "#9AA1A6", x + s, BED + 0.06, MID); for (let z = L0 - 8; z < L1 + 8; z += 1.3) B.box(2.3, 0.07, 0.26, under ? "#3F342B" : "#6D5A47", x, BED + 0.01, z); }
    floorOf(rt, look.dress, X0 + 0.42, X1, L0, L1);
    const tileM = rt.own(new THREE.MeshStandardMaterial({ map: tiles(rt, look.tile), roughness: 0.45 }));
    const tiled = (w, h, x, y, z, ry) => { const g = rt.own(new THREE.PlaneGeometry(w, h)), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 1.2, uv.getY(i) * h * 1.2); const m = new THREE.Mesh(g, tileM); m.position.set(x, y, z); m.rotation.y = ry; rt.add(m); };
    // the wall behind her, the stairs in it
    const s0 = STAIR - 1.05, s1 = STAIR + 1.05, wallTo = under ? [[L0, s0], [s1, L1]] : [[-9, s0], [s1, 4]];
    for (const [a, b] of wallTo) { const w = b - a, m = (a + b) / 2; tiled(w, 2.3, X1, 1.15, m, -Math.PI / 2); B.box(0.16, H - 2.3, w, look.wall, X1 + 0.08, 2.3 + (H - 2.3) / 2, m); B.box(0.08, 0.14, w, look.trim, X1 - 0.02, 2.32, m); B.box(0.08, 0.18, w, look.trim, X1 - 0.02, 0.09, m); }
    B.box(0.16, H - 2.5, 2.1, look.wall, X1 + 0.08, 2.5 + (H - 2.5) / 2, STAIR); for (const z of [s0, s1]) B.box(3, 5, 0.1, look.wall, X1 + 1.55, under ? 2.3 : 0.4, z);
    for (let k = 0; k < 9; k++) { const y = under ? 0.09 + k * 0.18 : -0.09 - k * 0.18; B.box(0.32, 0.18, 2.1, k % 2 ? "#A9A498" : "#B6B1A5", X1 + 0.2 + k * 0.3, y, STAIR); B.box(0.05, 0.02, 2.1, "#F2C230", X1 + 0.06 + k * 0.3, y + 0.095, STAIR); }
    B.box(0.1, 5, 2.1, look.tile, X1 + 2.95, under ? 3 : 0, STAIR); B.sign([under ? "UP TO THE STREET" : "DOWN TO THE STREET", look.street], X1 - 0.04, 2.72, STAIR, 2.1, 0.44, { bg: "#111111", fg: "#FFFFFF", font: 72, ry: -Math.PI / 2 });
    // a bench or two
    d.benches = [[3.75, 5.2], [3.75, 14.5]].map(([x, z]) => ({ x, z })); for (const q of d.benches) { B.box(0.5, 0.07, 2.0, "#8D5A34", q.x, 0.46, q.z); B.box(0.07, 0.5, 2.0, "#7A4C2B", q.x + 0.26, 0.78, q.z); for (const s of [-0.8, 0.8]) B.box(0.44, 0.44, 0.07, "#37474F", q.x, 0.22, q.z + s); rt.cols.push({ id: "bench", x0: q.x - 0.28, x1: X1, z0: q.z - 1.05, z1: q.z + 1.05, on: true }); }
    // the stop's name, hanging, both ways; the next train under it
    for (const [z, ry] of [[-7.6, 0], [-7.64, Math.PI], [12.4, 0], [12.36, Math.PI]]) B.sign([v.stop, "→ " + v.sign], 2.75, 2.75, z, 2.0, 0.54, { bg: look.name[0], fg: look.name[1], font: 66, sizes: [1, 0.68], ry, emissive: 0.75 });
    { const c = document.createElement("canvas"); c.width = 640; c.height = 76; const tx = rt.own(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace; const g = rt.own(new THREE.PlaneGeometry(1.9, 0.225)), m = rt.own(new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); for (const [z, ry] of [[-7.6, 0], [12.36, Math.PI]]) { const o = new THREE.Mesh(g, m); o.position.set(2.75, 2.35, z); o.rotation.y = ry; rt.add(o); } d.board = { c, tx, last: "" }; }
    (under ? tunnel : shed)(rt, B, { look, H, LEN, MID, tiled, free });
    d.ticks.push(...things(rt, B, { d, look, free, X1, L0, v }));      // (a busker, the chips, the stick, a little door: things.js)
    B.bake();
    // the train, its open doors
    d.train = train(rt); d.train.visible = false;
    const K = new THREE.Group(), glow = rt.own(new THREE.MeshBasicMaterial({ map: rt.own(doorway()), toneMapped: false })), im = rt.own(new THREE.InstancedMesh(rt.own(new THREE.PlaneGeometry(1.24, 1.92)), glow, DOORS.length)), m = new THREE.Matrix4(), leaf = rt.own(new THREE.InstancedMesh(rt.own(new THREE.BoxGeometry(0.05, 1.96, 0.64)), rt.own(new THREE.MeshStandardMaterial({ color: "#AEB6BC", roughness: 0.4, metalness: 0.3 })), DOORS.length * 2));
    DOORS.forEach((z, i) => im.setMatrixAt(i, m.makeRotationY(Math.PI / 2).setPosition(1.56, 1.2, z))); im.frustumCulled = leaf.frustumCulled = false; K.add(im, leaf); K.visible = false; rt.add(K);
    d.doors = k => { DOORS.forEach((z, i) => { for (const e of [0, 1]) leaf.setMatrixAt(i * 2 + e, m.makeTranslation(1.59, 1.2, z + (e ? 1 : -1) * (0.33 + 0.6 * k))); }); leaf.instanceMatrix.needsUpdate = true; K.visible = k > 0.02; };
    // who's waiting
    const key = v.id + v.dir + Math.floor(railNow() / 600), n = { night: 1, day: 3, rush: 5 }[part(hourNow())], cs = ["#5D4037", "#00695C", "#B71C1C", "#546E7A", "#6A1B9A"];
    d.waiting = [[3.3, 7.6, -1.9], [2.7, 10.4, -1.2], [3.5, -5.2, -1.4], [2.7, 17.5, -2.2], [3.2, -9.4, -1.0]].slice(0, n).map(([x, z, ry], i) => rt.person("wait" + i, h01(key + i) < 0.5 ? "npcMan" : "npcWoman", { x, z, ry }, { faceLulu: false, role: "wait", colors: { Top: cs[(Math.floor(h01(key) * 5) + i) % 5], Bottom: "#263238" } }));
    rt.spots.lulu = { x: 2.25, y: 0, z: 2.9, ry: Math.PI }; rt.lulu.obj.position.set(2.25, 0, 2.9); rt.lulu.obj.rotation.y = Math.PI;
    if (old) { v.fromOld = false; rt.lulu.obj.position.set(3.35, 0, L0 + 2.2); rt.lulu.obj.rotation.y = 0; }      // (out of the little door)
    rt.bounds = { x0: X0 + 0.42, x1: X1 - 0.35, z0: L0 + 1.5, z1: L1 - 1.5 };
    { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }
    d.on = rt.hot({ id: "on", x: 1.8, z: DOORS[0], r: 3.2, enabled: () => d.here && !d.leave, label: LB.on + v.sign, action: () => board(rt) });
    const back = () => { d.leave = true; v.leave = v.down; rt.leave(); };
    rt.hot({ id: "down", x: X1 - 0.5, z: STAIR, r: 1.1, label: under ? LB.above : LB.down, enabled: () => !d.leave, action: back });
    d.benches.forEach((q, i) => rt.hot({ id: "bench" + i, x: q.x - 0.6, z: q.z, r: 0.85, label: LB.sit, enabled: () => !d.leave && !d.here, action: () => { d.sat = d.sat ? false : q; } }));
    rt.askLeave = async () => back();
    if (!under) light(rt);
}

/** Under the street: the far wall across two tracks, its name in every panel, columns on the edge, the dark at both ends. */
function tunnel(rt, B, { look, H, LEN, MID, tiled, free }) {
    const d = rt.data, wx = -6.1, gelt = look.dress === "gelt", A = adsNow(), k0 = Math.floor(h01(d.v.id) * A.length);
    tiled(LEN, 3, wx, 1.3, MID, Math.PI / 2); B.box(0.16, 1.2, LEN, look.wall, wx - 0.08, 3.3, MID); for (const y of [2.55, 0.35]) B.box(0.08, 0.16, LEN, look.trim, wx + 0.03, y, MID); if (gelt) for (const y of [2.42, 0.48]) B.box(0.07, 0.05, LEN, "#D9A441", wx + 0.03, y, MID);
    B.box(12, 0.12, LEN, look.ceil, -0.8, H + 0.06, MID); B.box(11, 5, 0.1, "#0B0C10", -1, 1.4, L0 - 7); B.box(11, 5, 0.1, "#0B0C10", -1, 1.4, L1 + 7);
    for (const [a, b] of [[L0 - 7, L0], [L1, L1 + 7]]) { B.box(0.1, 5, b - a, "#16181D", wx, 1.5, (a + b) / 2); B.box(0.1, 5, b - a, "#16181D", X0 + 0.7, 1.5, (a + b) / 2); B.box(8, 0.1, b - a, "#121317", -2.4, H, (a + b) / 2); }
    for (const z of [L0, L1]) B.box(X1 - 1.6, H, 0.1, look.wall, (X1 + 1.75) / 2, H / 2, z);
    for (let z = L0 + 3; z < L1; z += 8.5) { const s = B.sign([d.v.stop], wx + 0.06, 1.75, z, 3.2, 0.62, { bg: look.name[0], fg: look.name[1], font: 78, border: gelt ? "#D9A441" : look.name[1], ry: Math.PI / 2 }); s.name = "SubwayName"; }
    // columns between the tracks, beams over them
    for (let z = L0 + 1.5; z < L1; z += 4.6) { if (gelt) { B.cyl(0.13, H + 0.7, look.iron, -1.95, (H - 0.7) / 2, z, 8); B.box(0.5, 0.16, 0.5, look.iron, -1.95, H - 0.2, z); } else B.box(0.26, H + 0.7, 0.26, "#4A3D77", -1.95, (H - 0.7) / 2, z); B.box(11, 0.2, 0.24, gelt ? look.iron : "#2A2340", -0.8, H - 0.08, z); }
    for (const z of [-13.5, 0.6, 9.6, 21]) if (gelt) { column(B, 3.05, z, H, look.iron); rt.cols.push({ id: "col", x0: 2.8, x1: 3.3, z0: z - 0.26, z1: z + 0.26, on: true }); }
    // light: tubes along the edge
    neon(rt, [[0.16, 0.05, LEN - 1, 2.0, H - 0.03, MID, "#FFF3D6"], [0.12, 0.05, LEN - 1, -3.9, H - 0.03, MID, "#FFF3D6"], ...(gelt ? [] : [["#FF4081", 2.72], ["#40C4FF", 2.86], ["#FFEB3B", 3.0]].map(([c, y]) => [0.04, 0.05, LEN, wx + 0.06, y, MID, c]))]);
    const pic = mosaic(rt, 2.6, 1.6, gelt ? "bridge" : "show", gelt ? "#D9A441" : "#FFEB3B"); pic.position.set(X1 - 0.03, 1.3, 0.35 + 1.2); pic.rotation.y = -Math.PI / 2;
    [[-6.2, 1.05], [8.2, 1.05], [10.0, 1.05], [17.6, 1.05]].forEach(([z, w], i) => { const m = poster(rt, A[(k0 + i * 3) % A.length], w, 1.55, !gelt); m.position.set(X1 - 0.03, 1.32, z); m.rotation.y = -Math.PI / 2; });
    [-9, 0.5, 9.5].forEach((z, i) => { const m = poster(rt, A[(k0 + 1 + i * 4) % A.length], 2.6, 1.3, !gelt); m.position.set(wx + 0.05, 1.35, z + 0.6); m.rotation.y = Math.PI / 2; });
    if (gelt) { const k = ticker(rt, 6, 0.34, free); k.mesh.position.set(wx + 0.1, 2.95, 1); k.mesh.rotation.y = Math.PI / 2; d.ticks.push(k.tick); }
    const s = rt.set; s.hemi.intensity = 1.15; s.sun.position.set(3, 12, 6); s.sun.intensity = 0.9;
}

/** Coney's: steel arches and glass over her, the wheel and the sea on the other side of the tracks. */
function shed(rt, B, { look, H, LEN, MID }) {
    const d = rt.data, dark = isNight(), m0 = (ctx.worldDate ? ctx.worldDate() : new Date()).getMonth(), cold = m0 >= 10 || m0 <= 2;
    // all round her, its horizon at her eyes: the shore across the tracks, Coney's roofs behind (two half rounds)
    for (const [sea, a0, n] of [[true, Math.PI, 2], [false, 0, 2]]) {
        const { c, g } = canvas(1024, 256); sky(g, dark, cold); if (sea) shore(g, seeded(7), dark, cold); else roofs(g, seeded(5), dark);
        const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(n, 1); t.offset.x = 0.05;
        const o = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(62, 62, 46, 40, 1, true, a0, Math.PI)), rt.own(new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }))); o.position.set(0, sea ? -0.2 : 1.5, MID); o.name = "SubwayShore"; o.raycast = THREE.Object3D.prototype.raycast; rt.add(o);
    }
    rt.set.scene.background = new THREE.Color(dark ? "#0B1330" : cold ? "#9DB7CC" : "#5FB4E8");
    // the arches: seven ribs' worth of steel, glass between them (half of it: the tracks stay open to the sea)
    const N = 7, ST = "#F4F6F7", gl = rt.own(new THREE.MeshBasicMaterial({ color: dark ? "#2A3E66" : "#D9F2FA", transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })), P = k => { const a = Math.PI * k / N; return [-0.4 + Math.cos(a) * 5, 2.9 + Math.sin(a) * 2.3]; }, quads = [];
    for (let k = 0; k < N; k++) { const [ax, ay] = P(k), [bx, by] = P(k + 1), l = Math.hypot(bx - ax, by - ay), r = Math.atan2(by - ay, bx - ax); for (let z = L0; z <= L1 + 0.1; z += 5.1) { const o = B.box(l + 0.06, 0.16, 0.18, ST, (ax + bx) / 2, (ay + by) / 2, z); o.rotation.z = r; } B.box(0.1, 0.1, LEN, "#DCE4E8", ax, ay, MID); quads.push(ax, ay, L0, bx, by, L0, bx, by, L1, ax, ay, L0, bx, by, L1, ax, ay, L1); }
    const qg = rt.own(new THREE.BufferGeometry()); qg.setAttribute("position", new THREE.Float32BufferAttribute(quads, 3)); const roof = new THREE.Mesh(qg, gl); roof.name = "SubwayGlass"; roof.renderOrder = 2; roof.raycast = THREE.Object3D.prototype.raycast; rt.add(roof);
    for (let z = L0; z <= L1 + 0.1; z += 5.1) { B.box(0.2, 2.95, 0.2, "#E4572E", X1 + 0.3, 1.45, z); B.box(0.2, 3.7, 0.2, "#E4572E", -5.4, 1.1, z); }
    // a railing where there's no wall
    for (const [a, b] of [[L0, -9], [4, L1]]) { for (const y of [0.5, 1.05]) B.box(0.06, 0.06, b - a, "#F4F6F7", X1, y, (a + b) / 2); for (let z = a; z <= b; z += 0.9) B.box(0.05, 1.05, 0.05, "#DCE4E8", X1, 0.52, z); }
    for (const z of [L0, L1]) for (const y of [0.5, 1.05]) B.box(X1 - X0 - 0.5, 0.06, 0.06, "#F4F6F7", (X0 + X1) / 2 + 0.2, y, z);
    flags(rt, [X1, 3.0, -9.5], [X1, 3.0, 0.7], 0.3, 14); flags(rt, [X1, 3.0, 5.8], [X1, 3.0, 16], 0.3, 14);
    const pic = mosaic(rt, 2.6, 1.6, "wheel", "#FFFFFF"); pic.position.set(X1 - 0.03, 1.3, 1.6); pic.rotation.y = -Math.PI / 2;
    { const A = adsNow(), m = poster(rt, A[Math.floor(h01("coney") * A.length)], 1.05, 1.55, false); m.position.set(X1 - 0.03, 1.32, -5.2); m.rotation.y = -Math.PI / 2; }
    d.ticks.push(gull(rt, [[3.2, 8.4], [2.3, 11.5], [3.0, 12.6], [3.4, 10.2]]));
    if (dark) neon(rt, [[0.12, 0.05, LEN - 1, 2.6, 4.2, MID, "#FFE0A3"]]);
}
function board(rt) { const d = rt.data, v = d.v; if (d.leave) return; d.leave = true; v.leave = v.on; rt.leave(); }

function tick(rt, dt) {
    const d = rt.data, v = d.v; if (!v || !d.train) return;
    d.t += dt; const now = railNow(), r = v.at(now, _r), P = rt.lulu.obj.position, here = r.on && r.here;
    if (!d.under) light(rt);
    for (const f of d.ticks) f(dt, now % 1e5, P);
    d.train.visible = r.on; d.train.position.z = r.z;
    if (here && !d.here) { SFX.chime(0.8); d.sat = false; } if (!here && d.here) SFX.chime(0.5);
    d.here = here; d.k += Math.max(-dt * 2.4, Math.min(dt * 2.4, (here ? 1 : 0) - d.k)); if (!here && Math.abs(r.z) > 0.3) d.k = 0; if (d.k !== d.kw) { d.kw = d.k; d.doors(d.k); }
    trainSound(d.snd = d.snd || {}, { k: d.k, v: r.on ? r.v * 14 : 0, z: r.z, near: r.on ? Math.max(0, 1 - Math.max(0, Math.abs(r.z) - 14) / 90) : 0 });
    // (its own wind: her bow would like a word)
    let z = DOORS[0]; for (const q of DOORS) if (Math.abs(q - P.z) < Math.abs(z - P.z)) z = q; d.on.z = z;
    if (here && !d.leave && P.x < X0 + 0.55 && Math.abs(P.z - z) < 0.8 && (input.moveX || input.moveY)) board(rt);
    if (d.sat) { const q = d.sat; if (Math.hypot(input.moveX || 0, input.moveY || 0) > 0.4) { d.sat = false; rt.luluPose = null; P.set(q.x - 0.8, 0, q.z); } else rt.luluPose = { sit: true }; } else if (rt.luluPose && rt.luluPose.sit) rt.luluPose = null;
    if (!d.said && d.t > 4 && !here) { d.said = true; rt.bubble(pick(T.waitFar[d.look.dress] || T.wait), rt.lulu.obj, 2.8); }
    if ((d.bt = (d.bt || 0) - dt) < 0) { d.bt = 1; paintBoard(d, [{ line: "Q", color: "#FCCC0A", to: v.sign, eta: here ? 0 : r.eta }]); }
}
defineInterior({
    id: "subwayTrack", needs: o => !!o.visit, name: "the platform", short: "the platform", emoji: "🚇", title: "THE PLATFORM", tagline: null,
    model: "homesKit", models: ["npcMan", "npcWoman", "town_mw_train"], music: "../story-relax.mp3", light: "indoor", sky: "#14161B", ceil: 3.0,
    sharedLife: false, noWalkOut: true, build, tick,
    luluPost(rt) { const d = rt.data, o = rt.lulu.obj; if (d.sat) { o.position.set(d.sat.x - 0.1, 0, d.sat.z); o.rotation.y = -Math.PI / 2; rt.vel.set(0, 0, 0); } },
    dispose(rt) { trainQuiet(rt && rt.data.snd || {}); ROOM.rt = null; },
});
SHARED.subwayTrack = () => (ROOM.v ? ROOM.v.id + ROOM.v.dir : null);
on("title", () => { ROOM.v = null; });
