// features/subway/station.js — 🚉 THE STATION: a hall she walks into from the street (a booth with somebody in it, turnstiles, a gate, the
// board, a bench, the stairs) — one engine, a look per stop (data.js › LOOKS). Paying takes a second (from the second time on the card taps
// by itself: she just walks through). Not paying is up to her, and up to who is looking: the agent looks up and down again, an officer may
// be there today (at his post, behind the pillar, behind a newspaper), a camera turns; their looks are drawn on the floor. fare.js = the rules.
import { restWord } from "../seasons/restword.js";
import * as THREE from "three";
import { ctx, on, emit, pick } from "../../core/ctx.js";
import { defineInterior, roomClock } from "../interiors/engine.js";
import { SHARED } from "../together/rooms.js";
import { saveSoon } from "../../core/save.js";
import { input } from "../../input.js";
import { tone, noise } from "../interiors/fx.js";
import { kit } from "../abroad/kit.js";
import { canvasPlane } from "../interiors/fx.js";
import { HALL as G, FARE as F, FSAY as T, FLABEL as LB, LOOKS, AGENTS, OFFICER } from "./data.js";
import { S, holy, heat, warm, officer, ticket, coins } from "./fare.js";
import { h01, part } from "./car.js";
import { DRESS } from "./dress.js";
import { MSAY } from "./moments-data.js";
import { hourNow } from "../../core/daytime.js";

const COPKEY = "npcMan";
/** This visit: { stop, line, ways: [{ side, label, go }], street() } — ride.js fills it (which stairs lead to which train). */
export const HERE = { v: null, rt: null };
const clock = rt => { const T0 = roomClock(); return T0 == null ? ctx.time : T0 / 1000; };

// ── the look ──
export function tiles(rt, color) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.fillStyle = "#B9B3A6"; g.fillRect(0, 0, 128, 128); const k = new THREE.Color(color);
    for (let y = 0; y < 4; y++) for (let x = -1; x < 2; x++) { const s = 1 - h01(`t${x}${y}`) * 0.07; g.fillStyle = `rgb(${[k.r, k.g, k.b].map(v => Math.round(255 * Math.pow(v, 1 / 2.2) * s)).join(",")})`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); }
    const t = rt.own(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function build(rt) {
    rt.root.visible = false;
    const d = rt.data, v = rt.opts.visit || HERE.v, look = LOOKS[v.stop] || LOOKS["AVENUE J"], B = kit(rt), free = holy(), under = !!look.under, { x: X, z: Z, h: H, line: LZ } = G;
    Object.assign(d, { v, look, under, free, in: free, paid: free, t: 0, act: null, open: free ? 1 : 0, sus: [], turn: [0, 0, 0] });
    HERE.rt = rt;
    // floor, ceiling, walls; a band of trim over the tiles
    // (under the street the trains are DOWN the back stairs: the floor ends where they begin)
    const fz = under ? G.stairZ - 0.46 : -Z - 3; B.box(X * 2, 0.1, Z - fz, look.floor, 0, -0.05, (Z + fz) / 2); B.box(X * 2, 0.012, 0.5, "#F2C230", 0, 0.006, LZ + 0.75);
    const tex = tiles(rt, look.tile), tiled = (w, x, z, ry) => { const g = rt.own(new THREE.PlaneGeometry(w, 2.1)), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 1.2, uv.getY(i) * 2.5); const m = new THREE.Mesh(g, d.tileM || (d.tileM = rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })))); m.position.set(x, 1.05, z); m.rotation.y = ry; m.receiveShadow = true; rt.add(m); };
    const wall = (w, dd, x, z) => { B.box(w, H - 2.1, dd, look.wall, x, 2.1 + (H - 2.1) / 2, z); B.box(w + 0.02, 0.14, dd + 0.05, look.trim, x, 2.12, z); };
    for (const s of [-1, 1]) { wall(0.16, Z * 2 + 3, s * (X + 0.08), -1.5); tiled(Z * 2 + 3, s * X, -1.5, -s * Math.PI / 2); B.box(0.06, 0.16, Z * 2 + 3, look.trim, s * (X - 0.02), 0.08, -1.5); }
    // the front: the street doors, daylight in them
    for (const s of [-1, 1]) { wall(3.3, 0.16, s * 3.4, Z + 0.08); tiled(3.3, s * 3.4, Z, Math.PI); }
    B.box(3.6, H - 2.5, 0.16, look.wall, 0, 2.5 + (H - 2.5) / 2, Z + 0.08);
    if (under) {        // …or the stairs up to the street, its light at the top
        for (let k = 0; k < 10; k++) { B.box(3.6, 0.18, 0.32, k % 2 ? "#A9A498" : "#B6B1A5", 0, 0.09 + k * 0.18, Z + 0.3 + k * 0.3); B.box(3.6, 0.02, 0.05, "#F2C230", 0, 0.185 + k * 0.18, Z + 0.16 + k * 0.3); }
        for (const s of [-1, 1]) { B.box(0.1, 4.6, 3.4, look.wall, s * 1.85, 2.3, Z + 1.8); const r = B.cyl(0.03, 3.4, "#C9CDD0", s * 1.7, 1.85, Z + 1.7, 8); r.rotation.x = 1.03; }
        if (look.street) B.sign([look.street], 0, 2.94, Z - 0.02, 3.3, 0.5, { bg: "#111111", fg: "#FFFFFF", font: 70, ry: Math.PI });
    } else { B.box(0.12, 2.5, 0.2, "#37474F", 0, 1.25, Z + 0.06); B.box(3.6, 0.12, 0.2, "#37474F", 0, 2.5, Z + 0.06); if (look.street) B.sign([look.street], 0, 2.94, Z - 0.02, 3.3, 0.5, { bg: look.name[0], fg: look.name[1], font: 70, ry: Math.PI }); }
    const sky = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(3.6, 2.5)), rt.own(new THREE.MeshBasicMaterial({ color: ((ctx.atmos && ctx.atmos.night) || 0) > 0.5 ? "#1B2446" : "#DDF0FA" }))); sky.position.set(0, under ? 3 : 1.25, Z + (under ? 3.4 : 0.12)); if (under) sky.scale.y = 1.4; sky.rotation.y = Math.PI; rt.add(sky);
    // the back: two stairways up, their train over each
    const sw = 1.1;
    for (const [a, b] of [[-X, G.stairs[0] - sw], [G.stairs[0] + sw, G.stairs[1] - sw], [G.stairs[1] + sw, X]]) { wall(b - a, 0.16, (a + b) / 2, G.stairZ - 0.5); tiled(b - a, (a + b) / 2, G.stairZ - 0.41, 0); }
    for (let i = 0; i < 2; i++) {
        const x = G.stairs[i], w = v.ways[i];
        if (!w) { wall(sw * 2, 0.16, x, G.stairZ - 0.5); tiled(sw * 2, x, G.stairZ - 0.41, 0); continue; }
        B.box(sw * 2, H - 2.5, 0.16, look.wall, x, 2.5 + (H - 2.5) / 2, G.stairZ - 0.5);
        const dn = under ? -1 : 1;
        for (let k = 0; k < 9; k++) { const y = under ? -0.27 - k * 0.18 : 0.09 + k * 0.18; B.box(sw * 2, 0.18, 0.32, k % 2 ? "#A9A498" : "#B6B1A5", x, y, G.stairZ - 0.62 - k * 0.3); B.box(sw * 2, 0.02, 0.05, "#F2C230", x, y + 0.095, G.stairZ - 0.48 - k * 0.3); }
        for (const s of [-1, 1]) { B.box(0.1, under ? 4.6 : 3.4, 3, look.wall, x + s * (sw + 0.05), under ? 0.4 : 1.7, G.stairZ - 2); const r = B.cyl(0.03, 3.2, "#C9CDD0", x + s * (sw - 0.1), under ? 0.1 : 1.75, G.stairZ - 1.9, 8); r.rotation.x = -1.03 * dn; }
        B.box(sw * 2, under ? 5 : 3.6, 0.1, under ? look.tile : look.wall, x, under ? 0 : 3, G.stairZ - 3.4);
        // (going down: the roof comes down over the steps, a lamp, and where they lead)
        if (under) { const o = B.box(sw * 2, 0.1, 3.3, look.ceil, x, 1.95, G.stairZ - 1.95); o.rotation.x = -0.42; canvasSign(rt, x, 0.62, G.stairZ - 3.33); }
        B.sign([w.sign, w.sub], x, 2.86, G.stairZ - 0.4, 2.1, 0.62, { bg: "#111111", fg: "#FFFFFF", font: 74, sizes: [1, 0.62], emissive: 0.6 });
        rt.hot({ id: "way" + i, x, z: G.stairZ + 0.3, r: 1.15, label: (under ? LB.under : LB.up) + w.sign, enabled: () => d.in && !d.act, action: () => up(rt, i) });
    }
    // the line: rails, three turnstiles, the gate
    const cuts = [...G.turn, G.gate], edge = [[-X, G.booth.x - 1.2], [G.booth.x + 1.2, G.turn[0] - 0.55], [G.turn[2] + 0.55, G.gate - G.gateW / 2], [G.gate + G.gateW / 2, X]];
    // (each piece its own mesh: in one with the pillars and stairs the whole line counted as a WALL, and the moment she had tapped in the
    //  lens swung round in front of her face to get away from it: "forward" was the street again)
    for (const [a, b] of edge) if (b - a > 0.1) { const R = kit(rt); for (const y of [0.5, 1.02]) R.box(b - a, 0.06, 0.06, "#C9CDD0", (a + b) / 2, y, LZ); for (let x = a + 0.05; x <= b; x += 0.24) R.box(0.025, 1.0, 0.025, "#AEB4B9", x, 0.52, LZ); R.bake(); rt.cols.push({ id: "rail", x0: a, x1: b, z0: LZ - 0.05, z1: LZ + 0.05, on: true }); }
    d.arms = G.turn.map((x, i) => {
        const R = kit(rt);
        for (const s of [-1, 1]) { R.box(0.2, 1.0, 1.15, "#C2C7CB", x + s * 0.5, 0.5, LZ); R.box(0.24, 0.05, 1.2, "#8E959A", x + s * 0.5, 1.02, LZ); rt.cols.push({ id: "ts", x0: x + s * 0.5 - 0.1, x1: x + s * 0.5 + 0.1, z0: LZ - 0.6, z1: LZ + 0.6, on: true }); }
        R.bake();
        const broken = i === G.hop, lamp = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.14, 0.02, 0.24)), rt.own(new THREE.MeshBasicMaterial({ color: broken ? "#FF5252" : "#69F0AE" }))); lamp.position.set(x + 0.5, 1.055, LZ + 0.4); rt.add(lamp);
        if (broken) { B.sign(["OUT OF ORDER", "it's not you. it's it."], x, 0.72, LZ + 0.62, 0.78, 0.26, { bg: "#F9C623", fg: "#111111", font: 70 }); }
        const arm = new THREE.Group(), K = rt.own(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6)); K.translate(0, 0.36, 0);
        const im = rt.own(new THREE.InstancedMesh(K, rt.own(new THREE.MeshStandardMaterial({ color: "#DDE1E4", roughness: 0.3, metalness: 0.4 })), 3)), m = new THREE.Matrix4(), e = new THREE.Euler();
        for (let k = 0; k < 3; k++) im.setMatrixAt(k, m.makeRotationFromEuler(e.set(0.35, 0, Math.PI / 2 + (k * Math.PI * 2) / 3, "XYZ")));
        arm.add(im); arm.position.set(x + 0.4, 0.86, LZ); rt.add(arm);
        const c = { id: "arm" + i, x0: x - 0.4, x1: x + 0.4, z0: LZ - 0.06, z1: LZ + 0.06, on: !free }; rt.cols.push(c);
        return { x, im, col: c, a: 0, to: 0 };
    });
    d.gateCol = { id: "gate", x0: G.gate - G.gateW / 2, x1: G.gate + G.gateW / 2, z0: LZ - 0.06, z1: LZ + 0.06, on: !free }; rt.cols.push(d.gateCol);
    { const K = kit(rt); for (let x = 0.06; x < G.gateW; x += 0.18) K.box(0.03, 1.9, 0.03, "#8E959A", x, 0.98, 0); for (const y of [0.1, 1.0, 1.9]) K.box(G.gateW, 0.07, 0.05, "#B9BFC4", G.gateW / 2, y, 0); K.sign(["EMERGENCY EXIT", "strollers, bubbes, cellos"], G.gateW / 2, 1.3, 0.04, 1.1, 0.34, { bg: "#C62828", fg: "#FFFFFF", font: 70 });
      const m = K.bake(), grp = new THREE.Group(), kids = [m, ...rt.set.scene.children.slice(-2).filter(o => o !== m && o.isMesh && o.position.y === 1.3)]; for (const o of kids) grp.add(o); grp.position.set(G.gate - G.gateW / 2, 0, LZ); rt.add(grp); d.gate = grp; }
// the stop's name, in mosaic on the back wall between the stairs
    B.sign([v.stop], 0, 2.5, G.stairZ - 0.4, 2.5, 0.52, { bg: look.name[0], fg: look.name[1], font: 78, border: look.name[1], emissive: look.under ? 0.5 : 0.15 });
    { const o = new THREE.Object3D(); o.name = "NoClock_NoFan"; rt.set.add(o); const f = new THREE.Object3D(); f.name = "no_fan"; rt.set.add(f); }
    // the booth
    const bx = G.booth.x, bz = G.booth.z;
    B.box(2.3, 1.05, 0.12, look.trim, bx, 0.52, bz + 1.1); B.box(0.12, 1.05, 2.9, look.trim, bx + 1.15, 0.52, bz - 0.35); B.box(2.5, 0.07, 0.45, "#D7CFC2", bx, 1.07, bz + 1.12); B.box(2.5, 0.3, 3.1, look.trim, bx, 2.5, bz - 0.35);
    for (const [x, z] of [[bx + 1.15, bz + 1.1], [bx + 1.15, bz - 1.75], [bx - 1.1, bz + 1.1]]) B.box(0.1, 1.3, 0.1, "#37474F", x, 1.7, z);
    B.sign(["TICKETS", free ? restWord("CLOSED. good Shabbos") : "coins · questions · opinions"], bx, 2.5, bz + 1.22, 2.0, 0.28, { bg: "#111111", fg: "#FFF3D6", font: 60 });
    const pane = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(2.2, 1.2)), rt.own(new THREE.MeshStandardMaterial({ color: "#BFE3F7", transparent: true, opacity: 0.14, roughness: 0.1, depthWrite: false }))); pane.position.set(bx, 1.7, bz + 1.1); rt.add(pane);
    rt.cols.push({ id: "booth", x0: -X, x1: bx + 1.25, z0: bz - 1.9, z1: bz + 1.35, on: true });
    // the bench, the pillar, the map, a plant nobody waters
    const q = G.bench; B.box(0.5, 0.07, 2.2, "#8D5A34", q.x, 0.46, q.z); B.box(0.07, 0.5, 2.2, "#7A4C2B", q.x + 0.27, 0.8, q.z); for (const s of [-0.9, 0.9]) B.box(0.44, 0.44, 0.07, "#37474F", q.x, 0.22, q.z + s);
    rt.cols.push({ id: "bench", x0: q.x - 0.3, x1: X, z0: q.z - 1.15, z1: q.z + 1.15, on: true });
    if (look.iron) column(B, G.pillar.x, G.pillar.z, H, look.iron); else { B.box(0.6, H, 0.6, look.wall, G.pillar.x, H / 2, G.pillar.z); B.box(0.66, 0.9, 0.66, look.trim, G.pillar.x, 0.45, G.pillar.z); } rt.cols.push({ id: "pillar", x0: G.pillar.x - 0.33, x1: G.pillar.x + 0.33, z0: G.pillar.z - 0.33, z1: G.pillar.z + 0.33, on: true });
    d.map = canvasPlane(rt.set, 1.7, 1.3, drawMap, { px: 512 }).mesh; rt.add(d.map); d.map.position.set(X - 0.065, 1.55, 0.7); d.map.rotation.y = -Math.PI / 2;
    B.box(0.04, 1.42, 1.82, "#37474F", X - 0.03, 1.55, 0.7);
    // the board over the line: the real trains
    { const c = document.createElement("canvas"); c.width = 640; c.height = 200; const tx = rt.own(new THREE.CanvasTexture(c)); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(2.6, 0.82)), rt.own(new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }))); m.position.set(3.35, 2.55, LZ + 0.02); rt.add(m); { const k = new THREE.Mesh(m.geometry, m.material); k.position.set(3.35, 2.55, LZ - 0.12); k.rotation.y = Math.PI; rt.add(k); }   // (both sides: it was a black slab to whoever was already through)
      B.box(2.7, 0.92, 0.1, "#26333C", 3.35, 2.55, LZ - 0.05); d.board = { c, tx, last: "" }; }
    for (const s of [-1.8, 1.8]) { const m = new THREE.Mesh(d.tubeG || (d.tubeG = rt.own(new THREE.BoxGeometry(0.2, 0.05, 8))), d.tubeM || (d.tubeM = rt.own(new THREE.MeshBasicMaterial({ color: "#FFF8E6" })))); m.position.set(s, H - 0.06, 0.3); rt.add(m); }
    B.box(X * 2, 0.1, Z * 2 + 3, look.ceil || "#E4E0D6", 0, H + 0.05, -1.5);
    d.dress = look.dress && DRESS[look.dress] ? DRESS[look.dress](rt, B, look, { free, column }) : null;      // (what makes it this station: dress.js)
    B.bake();
    people(rt, v, free);
    rt.spots.door = { x: 0, y: 0, z: Z - 0.35, ry: Math.PI }; rt.spots.lulu = { x: 0, y: 0, z: Z - 2.7, ry: Math.PI };
    rt.lulu.obj.position.set(0, 0, Z - 2.7); rt.lulu.obj.rotation.y = Math.PI;
    rt.bounds = { x0: -X + 0.35, x1: X - 0.35, z0: G.stairZ + 0.02, z1: Z - 0.2 };
    if (v.back) { const i = v.ways[1] ? 1 : 0; d.in = true; rt.lulu.obj.position.set(G.stairs[i], 0, G.stairZ + 1.3); rt.lulu.obj.rotation.y = 0; }      // (down from the platform)
    fareSpots(rt);
}
/** The yellow Q and an arrow down, at the foot of the stairs. */
function canvasSign(rt, x, y, z) { const m = canvasPlane(rt.set, 1.1, 0.62, (g, w, h) => { g.fillStyle = "#111"; g.fillRect(0, 0, w, h); g.fillStyle = "#FCCC0A"; g.beginPath(); g.arc(w * 0.3, h / 2, h * 0.34, 0, 7); g.fill(); g.fillStyle = "#111"; g.font = `800 ${h * 0.46}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Q", w * 0.3, h * 0.52); g.strokeStyle = "#FFF"; g.lineWidth = h * 0.09; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(w * 0.72, h * 0.24); g.lineTo(w * 0.72, h * 0.76); g.moveTo(w * 0.61, h * 0.56); g.lineTo(w * 0.72, h * 0.76); g.lineTo(w * 0.83, h * 0.56); g.stroke(); }, { px: 256 }).mesh; m.position.set(x, y, z); rt.add(m); }
/** An old iron column: a fluted shaft, a gold neck, a wide head. */
export function column(B, x, z, H, c) { B.cyl(0.2, H, c, x, H / 2, z, 10); B.cyl(0.29, 0.34, c, x, 0.17, z, 10); B.cyl(0.24, 0.07, "#D9A441", x, H - 0.62, z, 10); B.cyl(0.3, 0.16, c, x, H - 0.42, z, 10); B.box(0.78, 0.2, 0.78, c, x, H - 0.24, z); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; B.cyl(0.035, H - 1.3, "#2F8C69", x + Math.sin(a) * 0.19, H / 2 - 0.15, z + Math.cos(a) * 0.19, 5); } }
function drawMap(g, w, h) {
    g.fillStyle = "#F4F1E8"; g.fillRect(0, 0, w, h); g.fillStyle = "#BFDDEB"; g.fillRect(0, h * 0.8, w, h * 0.2); g.beginPath(); g.moveTo(w * 0.3, 0); g.quadraticCurveTo(w * 0.42, h * 0.25, w * 0.2, h * 0.38); g.lineTo(w * 0.1, h * 0.36); g.quadraticCurveTo(w * 0.32, h * 0.2, w * 0.2, 0); g.fill();
    const L = [["#FCCC0A", [[0.12, 0.08], [0.28, 0.16], [0.5, 0.4], [0.52, 0.72], [0.4, 0.84]]], ["#FF6319", [[0.05, 0.2], [0.34, 0.3], [0.56, 0.42], [0.58, 0.72]]], ["#2E9E4F", [[0.4, 0.05], [0.8, 0.3], [0.86, 0.7]]], ["#C2185B", [[0.62, 0.05], [0.66, 0.34], [0.95, 0.5]]]];
    g.lineCap = g.lineJoin = "round";
    for (const [c, p] of L) { g.strokeStyle = c; g.lineWidth = w * 0.022; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.stroke(); for (const [x, y] of p) { g.fillStyle = "#FFF"; g.strokeStyle = "#111"; g.lineWidth = 3; g.beginPath(); g.arc(x * w, y * h, w * 0.014, 0, 7); g.fill(); g.stroke(); } }
    g.fillStyle = "#C62828"; g.font = `800 ${w * 0.036}px Fredoka, Arial`; g.textAlign = "left"; g.fillText("YOU ARE HERE. PROBABLY.", w * 0.5, h * 0.56);
    g.fillStyle = "#111"; g.font = `800 ${w * 0.05}px Fredoka, Arial`; g.fillText("THE SUBWAY", w * 0.6, h * 0.94);
}

// ── the people ──
/** The agent's day, over and over: [seconds, what] — looking out at the turnstiles, down at the paper, on the phone. */
const SHIFT = [[4.5, "look"], [5.5, "paper"], [3, "look"], [6, "phone"]], SHIFT_S = SHIFT.reduce((a, s) => a + s[0], 0);
const COMMUTE = 19;
function people(rt, v, free) {
    const d = rt.data, A = AGENTS[v.stop] || AGENTS["AVENUE J"], bx = G.booth.x, bz = G.booth.z, C = F.cop;
    const ag = rt.person("agent", A.key, { x: bx + 0.35, z: bz - 0.1, ry: 0 }, { faceLulu: false, collide: false, role: "clerk", colors: { Top: A.top, Hair: A.hair, Bottom: "#263238" }, name: A.name });
    d.agent = { q: ag, who: A.name, cone: fan(rt, F.agent), see: F.agent.see, w: F.agent.cone, on: false, h: 0, off: 0 };
    rt.hot({ id: "booth", x: bx + 0.2, z: bz + 1.75, r: 1.25, label: () => (d.shouted ? LB.pay : LB.booth), action: () => booth(rt) });
    if (free) { d.watch = []; return; }
    const slot = Math.floor((roomClock() || Date.now()) / C.slot), key = v.stop + "|" + slot, kind = d.force !== undefined ? d.force : DBG.cop !== undefined ? DBG.cop : officer(v.line, h01(key + "a"), h01(key + "b"));
    d.watch = [d.agent];
    if (kind) {
        const at = kind === "post" ? { x: 4.1, z: LZback(), ry: Math.PI / 2 } : kind === "pillar" ? { x: G.pillar.x + 0.1, z: G.pillar.z - 0.75, ry: 0 } : { x: G.bench.x - 0.12, z: G.bench.z - 0.45, ry: -Math.PI / 2 };
        const q = rt.person("officer", COPKEY, at, { faceLulu: false, role: "guard", collide: kind !== "plain", pose: kind === "plain" ? { sit: true } : {}, name: OFFICER.name, colors: kind === "plain" ? { Top: "#5E8C7A", Bottom: "#3E4A52", Hair: "#5D4037" } : { Top: OFFICER.top, Bottom: "#141B3C", Hair: "#3E2723" } });
        if (kind !== "plain") badge(rt, q.p); else paper(rt, q.p);
        d.cop = { q, who: OFFICER.name, kind, cone: fan(rt, C), see: C.see, w: C.cone, cop: true, base: kind === "post" ? -2.3 : kind === "pillar" ? -0.75 : -1.9, sweep: kind === "plain" ? 0.35 : 0.75, on: true, h: 0 };
        d.watch.push(d.cop);
    }
    // the camera, over the line
    const cam = new THREE.Group(), K = kit(rt); K.box(0.16, 0.14, 0.34, "#ECEFF1", 0, 0, 0.1); K.box(0.1, 0.1, 0.04, "#111111", 0, 0, 0.29); const m = K.bake(); cam.add(m); cam.position.set(-0.6, 3.05, LZback() - 1.6); rt.add(cam);
    d.camera = { obj: cam, cone: fan(rt, F.camera), see: F.camera.see, w: F.camera.cone, camera: true, on: true, h: 0, x: -0.6, z: LZback() - 1.6 }; d.watch.push(d.camera);
    // the regulars: one goes out by the gate (a stroller, a cello: it stands open a moment), one comes in and pays — on the clock, so
    // everybody in the hall sees the same ones
    const busy = part(hourNow()) !== "night", col = k => ["#5D4037", "#00695C", "#6A1B9A", "#33691E"][Math.floor(h01(key + k) * 4)];
    d.regs = [];
    if (busy) d.regs.push({ q: rt.person("goer", "npcWoman", { x: 0, z: 0, ry: 0 }, { faceLulu: false, collide: false, role: "wait", colors: { Top: col("g"), Bottom: "#263238" } }), path: [[G.stairs[1], G.stairZ - 0.3], [G.stairs[1] + 0.2, -1.6], [G.gate, LZback() - 0.9], [G.gate, LZback() + 1], [0.7, 5.6]], at: 0, gate: true },
        { q: rt.person("comer", "npcMan", { x: 0, z: 0, ry: 0 }, { faceLulu: false, collide: false, role: "wait", colors: { Top: col("c"), Bottom: "#263238" } }), path: [[-0.4, 5.6], [G.turn[1], 1.9], [G.turn[1], LZback() + 0.7], [G.turn[1], LZback() - 0.9], [G.stairs[0], G.stairZ + 0.3], [G.stairs[0], G.stairZ - 0.4]], at: 9.5, turn: 1 });
    for (const r of d.regs) { r.len = r.path.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - r.path[i - 1][0], p[1] - r.path[i - 1][1]) : 0), 0); r.q.p.obj.visible = false; }
}
const LZback = () => G.line;
function badge(rt, p) { const m = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 12)), rt.own(new THREE.MeshStandardMaterial({ color: "#141B3C", roughness: 0.6 }))), b = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.07, 0.08, 0.02)), rt.own(new THREE.MeshStandardMaterial({ color: "#FFD54F", metalness: 0.4, roughness: 0.3 }))), brim = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.27, 0.27, 0.025, 14)), m.material); m.position.y = 1.72; brim.position.set(0, 1.66, 0.05); b.position.set(0, 1.73, 0.21); p.obj.add(m, brim, b); }
function paper(rt, p) { const m = canvasPlane(rt.set, 0.62, 0.44, (g, w, h) => { g.fillStyle = "#F4F1E8"; g.fillRect(0, 0, w, h); g.fillStyle = "#111"; g.font = `800 ${h * 0.16}px serif`; g.textAlign = "center"; g.fillText("THE KVETCH", w / 2, h * 0.2); for (let i = 0; i < 6; i++) g.fillRect(w * 0.08, h * (0.32 + i * 0.1), w * 0.38, h * 0.03), g.fillRect(w * 0.54, h * (0.32 + i * 0.1), w * 0.38, h * 0.03); }, { px: 256, double: true }).mesh; m.position.set(0, 1.02, 0.42); m.rotation.y = 0; p.obj.add(m); }
/** A look on the floor: a fan, forward = +z. */
function fan(rt, { see, cone }) {
    const n = 14, pos = [0, 0, 0], ix = []; for (let i = 0; i <= n; i++) { const a = -cone + (2 * cone * i) / n; pos.push(Math.sin(a) * see, 0, Math.cos(a) * see); if (i) ix.push(0, i, i + 1); }
    const g = rt.own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix);
    const m = new THREE.Mesh(g, rt.own(new THREE.MeshBasicMaterial({ color: "#FFE082", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }))); m.renderOrder = 3; m.position.y = 0.025; m.visible = false; rt.add(m); return m;
}
const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
/** Does watcher w see (x, z) now? Somebody standing in between is in the way: a crowd helps. */
function sees(d, w, x, z) {
    if (!w.on) return false;
    const dx = x - w.x, dz = z - w.z, r = Math.hypot(dx, dz);
    if (r > w.see || Math.abs(wrap(Math.atan2(dx, dz) - w.h)) > w.w) return false;
    if (!w.camera) for (const g of d.regs || []) { const o = g.q.p.obj; if (!o.visible) continue; const u = ((o.position.x - w.x) * dx + (o.position.z - w.z) * dz) / (r * r); if (u > 0.1 && u < 0.9 && Math.hypot(w.x + dx * u - o.position.x, w.z + dz * u - o.position.z) < 0.42) return false; }
    return true;
}
/** tests: who's there (undefined = as seeded; null = nobody), what every watcher does. */
export const DBG = { cop: undefined, blind: false, look: false, sees };

// ── ✋ and walking through ──
function fareSpots(rt) {
    const d = rt.data, stand = LZback() + 1.05;
    for (let i = 0; i < 2; i++) rt.hot({ id: "tap" + i, x: G.turn[i], z: stand, r: 0.75, enabled: () => !d.in && !d.act, label: () => (behind(d, i) ? LB.squeeze : `${LB.tap} · ${F.price}`), action: () => (behind(d, i) ? evade(rt, "squeeze", i) : tap(rt, i)) });
    rt.hot({ id: "hop", x: G.turn[G.hop], z: stand, r: 0.75, enabled: () => !d.in && !d.act, label: LB.hop, action: () => evade(rt, "hop", G.hop) });
    rt.hot({ id: "gate", x: G.gate, z: stand, r: 0.95, enabled: () => !d.in && !d.act && d.gateOpen > 0.35, label: LB.gate, action: () => evade(rt, "gate") });
    const q = G.bench; rt.hot({ id: "sit", x: q.x - 0.55, z: q.z + 0.5, r: 0.9, label: () => (d.seat ? "Stand up" : LB.sit), enabled: () => !d.act && !(d.cop && d.cop.kind === "plain" && false), action: () => { d.seat = !d.seat; } });
}
/** Is a regular going through turnstile i right now? (close behind him is a way in) */
const behind = (d, i) => (d.regs || []).some(r => r.turn === i && r.q.p.obj.visible && r.q.p.obj.position.z < LZback() + 1.6 && r.q.p.obj.position.z > LZback() - 0.9);
async function through(rt, x, z0 = LZback() + 0.75) { const d = rt.data; d.walking = true; await rt.walkTo(x, z0, 1.2); await rt.walkTo(x, LZback() - 1.25, 1.6); d.walking = false; }
export async function tap(rt, i) {
    const d = rt.data, a = d.arms[i];
    if (d.act || d.in) return false;
    if (coins() < F.price) return broke(rt);
    if (!rt.pay(F.price)) return broke(rt);
    d.act = "tap"; d.paid = true;
    tone(1244, 0.09, "sine", 0.12); tone(1661, 0.16, "sine", 0.12, 0, 0.09);
    if (!S.card) { S.card = true; saveSoon(); rt.bubble(pick(T.tap), rt.lulu.obj, 2.2); } else if (!S.told) { S.told = true; saveSoon(); rt.bubble(T.card, rt.lulu.obj, 2.4); }
    a.col.on = false; a.to = a.a + (Math.PI * 2) / 3; noise(0.05, 0.1, 900);
    await through(rt, a.x); a.col.on = true; d.in = true; d.act = null;
    emit("subway:fare", { stop: d.v.stop, how: "paid" });
    return true;
}
/** No coins: nobody is ever stranded. The agent sighs and opens the gate, and remembers it. */
async function broke(rt) {
    const d = rt.data; d.act = "broke"; S.owes++; saveSoon(); d.paid = true;
    rt.bubble(pick(T.broke), d.agent.q.p.obj, 3); tone(420, 0.3, "sawtooth", 0.05); d.hold = 4; d.gateCol.on = false;
    await rt.wait(0.7); await through(rt, G.gate); d.gateCol.on = true; d.in = true; d.act = null;
    emit("subway:fare", { stop: d.v.stop, how: "owes" });
    return true;
}
/** In without paying: over it, close behind somebody, by the gate a stranger holds. Who has eyes on her while she does it decides. */
export async function evade(rt, how, i = 0) {
    const d = rt.data, o = rt.lulu.obj;
    if (d.act || d.in) return false;
    d.act = how; d.seen = { agent: false, cop: false, camera: false }; S.hops++; saveSoon();
    if (how === "hop") {
        const x = G.turn[G.hop], z0 = LZback() + 0.8, z1 = LZback() - 1.0; d.walking = true; await rt.walkTo(x, z0, 1); d.walking = false;
        const c = d.arms[G.hop].col; c.on = false; noise(0.08, 0.12, 500);
        await rt.runMode({ t: 0, orbit: true, update(r, dt) { this.t += dt; const u = Math.min(1, this.t / 0.75), e = u * u * (3 - 2 * u); o.position.z = z0 + (z1 - z0) * e; o.position.y = Math.sin(Math.PI * u) * 1.02; o.rotation.y = Math.PI; o.rotation.x = Math.sin(Math.PI * u) * 0.35; look(r); return u >= 1; }, stop() { o.position.y = 0; o.rotation.x = 0; } });
        c.on = true; noise(0.06, 0.14, 240);
    } else if (how === "squeeze") { const a = d.arms[i]; a.col.on = false; a.to = a.a + (Math.PI * 2) / 3; await through(rt, a.x); a.col.on = true; }
    else { d.gateCol.on = false; d.hold = 2.5; await through(rt, G.gate); d.gateCol.on = true; }
    d.in = true; d.act = null;
    const s = d.seen, known = heat(d.v.line);
    if (s.cop || (s.agent && d.cop)) return caught(rt);
    warm(d.v.line, s.agent || s.camera ? 1.6 : 1);
    emit("subway:fare", { stop: d.v.stop, how, seen: s.agent ? "agent" : s.camera ? "camera" : "" });
    if (s.agent || s.camera) known4it();
    if (s.agent) { d.shouted = true; rt.bubble(pick(T.shout), d.agent.q.p.obj, 3.2); tone(880, 0.25, "square", 0.06); try { if (ctx.react && ctx.react.did) ctx.react.did("fareHop", { sneaky: 1 }, [], "street"); } catch (e) { /* no react */ } }
    else { rt.bubble(s.camera ? T.camera : pick(how === "hop" ? T.hopped : how === "gate" ? T.gate : T.slipped), o, 2.6); const g = (d.regs || []).find(r => r.q.p.obj.visible); if (g && known > 0.5) rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(T.regular), g.q.p.obj, 2.4); } }); }
    return true;
}
/** Somebody everybody knows, seen going over a turnstile: it's in the paper (once every few days: the paper has other news). */
function known4it() {
    const P = ctx.power, now = Date.now(); if (!P || !P.on || !(P.rung >= 3) || now - (S.press || 0) < 3 * 864e5) return; S.press = now; saveSoon();
    try { P.scandal({ size: 1, src: "subway", head: MSAY.hopHead }); } catch (e) { console.warn("[subway] the paper", e); }
}
/** While she's at it: whoever has her in their look now has seen it. */
function look(rt) { const d = rt.data, P = rt.lulu.obj.position; if (!d.seen || DBG.blind) return; for (const w of d.watch) if (sees(d, w, P.x, P.z)) d.seen[w.cop ? "cop" : w.camera ? "camera" : "agent"] = true; }

async function caught(rt) {
    const d = rt.data, c = d.cop, L = rt.lulu.obj, q = c.q, who = { emoji: "🚓", color: OFFICER.top, person: q };
    d.act = "caught"; rt.busy = true; c.on = false; q.pose = {}; q.role = "guard";
    tone(1500, 0.18, "square", 0.05); tone(1500, 0.3, "square", 0.05, 0, 0.24);
    if (c.kind === "plain") rt.bubble(T.plain, L, 2.6);
    // (he comes over: a few steps, never a hand on her)
    await rt.runMode({ t: 0, orbit: true, update(r, dt) { this.t += dt; const o = q.p.obj, dx = L.position.x - o.position.x, dz = L.position.z - o.position.z, m = Math.hypot(dx, dz); if (m > 1.35) { const k = Math.min(m - 1.3, 3.1 * dt) / m; o.position.x += dx * k; o.position.z += dz * k; o.position.y = 0; q.p.face(L.position.x, L.position.z, dt, 9); q.post = (p, t2) => p.update(t2, { walk: 3 }); } else q.post = null; const y = Math.atan2(o.position.x - L.position.x, o.position.z - L.position.z); L.rotation.y += wrap(y - L.rotation.y) * Math.min(1, dt * 6); return m <= 1.4 || this.t > 3; }, stop() { q.post = null; } });
    if (rt.disposed) return;
    const opts = T.copOpts.map(s => s.replace("{n}", F.ticket)); if (coins() < F.ticket) opts[0] = null;
    const ids = [0, 1, 2, 3].filter(k => opts[k]); const i = ids[await rt.choose(OFFICER.name, T.cop, ids.map(k => opts[k]), who)];
    if (rt.disposed) return;
    let how = "ticket";
    if (i === 0 && rt.pay(F.ticket)) { ticket(d.v.stop, true); how = "paid"; await rt.say(OFFICER.name, T.paidNow, who); }
    else if (i === 2 && !S.warned && coins() >= F.price) { S.warned = true; saveSoon(); rt.pay(F.price); how = "warned"; await rt.say(OFFICER.name, T.warn, who); }
    else if (i === 3) {
        // (no luck in it: a train standing up there is a way out; an empty platform is not — the board says which)
        const w = d.v.ways.findIndex(x => x && x.standing && x.standing());
        rt.bubble(T.ran, q.p.obj, 2.4); warm(d.v.line, 2.5);
        if (w >= 0) { emit("subway:fare", { stop: d.v.stop, how: "ran" }); S.hops++; rt.busy = false; d.act = null; rt.bubble(T.away, L, 2); return up(rt, w, true); }
        try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([F.charge]); } catch (e) { /* no law */ }
        await rt.say(OFFICER.name, T.caughtUp, who); ticket(d.v.stop, false); how = "ran";
    } else { ticket(d.v.stop, false); await rt.say(OFFICER.name, i === 2 ? T.noWarn : T.ticketed, who); }
    if (how !== "warned") warm(d.v.line, 1.5);
    emit("subway:caught", { stop: d.v.stop, how });
    rt.busy = false; d.act = null; if (rt.disposed) return;
    if (how === "warned") { d.paid = true; c.on = false; return; }        // (two coins paid: she may ride)
    rt.leave();                                                        // (out of the station: the street's that way)
}
async function booth(rt) {
    const d = rt.data, a = d.agent, who = { emoji: "🎫", color: "#1F3A5F", person: a.q };
    if (d.free) return rt.say(a.who, pick(T.holy), who);
    if (d.shouted) { if (coins() >= F.price && rt.pay(F.price)) { d.shouted = false; d.paid = true; rt.bubble(T.okay, rt.lulu.obj, 1.8); S.heat[d.v.line] = [Math.max(0, heat(d.v.line) - 1.6), Date.now()]; saveSoon(); await rt.wait(0.9); return rt.say(a.who, T.thanks, who); } return rt.say(a.who, pick(T.broke), who); }
    // (what she came for: the train, what she owes, both)
    const owe = S.owes * F.price, opts = ["Which train?"], act = ["train"];
    if (owe > 0 && coins() >= owe) { opts.push(`Pay what I owe · ${owe}`); act.push("owe"); }
    if (!d.in && coins() < F.price) { opts.push("I've got no coins"); act.push("broke"); }
    if (S.bag && S.bag.rides >= 0) { opts.push(MSAY.handIn); act.push("bag"); }
    opts.push("Never mind");
    const i = opts.length > 2 ? await rt.choose(a.who, heat(d.v.line) > 2 ? pick(T.again) : (AGENTS[d.v.stop] || {}).hello || "Yes, mamaleh. What is it?", opts, who) : 0;
    if (rt.disposed) return;
    if (act[i] === "owe" && rt.pay(owe)) { S.owes = 0; saveSoon(); return rt.say(a.who, T.paidBack, who); }
    if (act[i] === "bag") { emit("subway:bag", { id: S.bag.id, how: "handed" }); S.bag = null; saveSoon(); try { if (ctx.react && ctx.react.did) ctx.react.did("subwayBag", { kind: 1 }, [], "street"); if (ctx.earn && ctx.earn.first) ctx.earn.first("subwayBag", "Your first bag for the lost and found"); } catch (e) { /* */ } return rt.say(a.who, pick(MSAY.handed), who); }
    if (act[i] === "broke") return broke(rt);
    if (act[i] === "train") return rt.say(a.who, d.v.next ? d.v.next() : T.noTrain, who);
}
/** Up the stairs, to the platform (or straight on a train that stands there: she ran). */
async function up(rt, i, dash = false) {
    const d = rt.data, w = d.v.ways[i]; if (!w || d.act) return; d.act = "up"; d.seat = false;
    const x = G.stairs[i]; rt.bounds.z0 = G.stairZ - 3; d.climb = true;
    await rt.walkTo(x, G.stairZ + 0.2, dash ? 0.6 : 1.4); await rt.walkTo(x, G.stairZ - 1.7, dash ? 0.5 : 0.8);
    if (rt.disposed) return;
    d.v.leave = () => w.go(dash); rt.leave();
}

function tick(rt, dt) {
    const d = rt.data, L = rt.lulu.obj, P = L.position; if (!d.v || !d.arms) return;
    d.t += dt;
    const t = clock(rt);
    if (d.dress) d.dress(dt, t, P);
    // the agent's shift
    { const a = d.agent, o = a.q.p.obj; let u = (((t + h01(d.v.stop) * 9) % SHIFT_S) + SHIFT_S) % SHIFT_S, what = "look"; for (const [s, k] of SHIFT) { if (u < s) { what = k; break; } u -= s; }
      const mates = ctx.together && ctx.together.mates ? ctx.together.mates() : [], pal = mates.find(m => Math.abs(m.x - G.booth.x - 0.2) < 1.3 && Math.abs(m.z - G.booth.z - 1.75) < 1);
      if (pal && !d.free) what = "friend";            // (a friend at the window: the agent is all hers)
      if (d.shouted || DBG.look) what = "look";
      a.what = what; a.on = what === "look" && !d.free; a.x = o.position.x + 0.3; a.z = o.position.z;
      const h = what === "look" ? Math.atan2(G.turn[1] + 0.6 - a.x, LZback() - a.z) + Math.sin(t * 0.7) * 0.3 : what === "friend" ? 0.1 : what === "phone" ? -0.6 : 0.2;
      a.h += wrap(h - a.h) * Math.min(1, dt * 4); o.rotation.y = a.h; a.q.pose = what === "phone" ? { talk: true } : {}; }
    if (d.cop) { const c = d.cop, o = c.q.p.obj; c.x = o.position.x; c.z = o.position.z; if (c.on && !d.act) { c.h = c.base + Math.sin(t * 0.55 + 1) * c.sweep; if (c.kind !== "plain") o.rotation.y = c.h; } }
    if (d.camera) { const c = d.camera; c.h = Math.sin(t * 0.4) * 0.9; c.obj.rotation.set(0.5, c.h, 0, "YXZ"); }
    // the regulars
    let hold = false;
    for (const r of d.regs || []) {
        const u = (((t + r.at) % COMMUTE) + COMMUTE) % COMMUTE, s = u * 1.55, o = r.q.p.obj; o.visible = s < r.len;
        if (!o.visible) { r.q.pose = {}; continue; }
        let k = s, i = 1; for (; i < r.path.length; i++) { const l = Math.hypot(r.path[i][0] - r.path[i - 1][0], r.path[i][1] - r.path[i - 1][1]); if (k <= l) { const f = k / (l || 1), a = r.path[i - 1], b = r.path[i]; o.position.set(a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f); r.q.p.face(b[0], b[1], dt, 8); break; } k -= l; }
        r.q.pose = { walk: 1.55 };
        if (r.gate && Math.abs(o.position.z - LZback()) < 1.6 && o.position.z > LZback() - 0.8) hold = true;
        if (r.turn != null) { const a = d.arms[r.turn]; if (o.position.z < LZback() + 0.15 && !r.went) { r.went = true; a.to = a.a + (Math.PI * 2) / 3; tone(1244, 0.07, "sine", 0.05); } if (o.position.z > LZback() + 1) r.went = false; }
    }
    d.hold = Math.max(0, (d.hold || 0) - dt); d.gateOpen = (d.gateOpen || 0) + ((d.free || hold || d.hold > 0 ? 1 : 0) - (d.gateOpen || 0)) * Math.min(1, dt * 5); d.gate.rotation.y = d.gateOpen * 1.45;
    const m = new THREE.Matrix4(), e = new THREE.Euler();
    for (const a of d.arms) if (Math.abs(a.to - a.a) > 0.002) { a.a += (a.to - a.a) * Math.min(1, dt * 7); for (let k = 0; k < 3; k++) a.im.setMatrixAt(k, m.makeRotationFromEuler(e.set(0.35, 0, Math.PI / 2 + (k * Math.PI * 2) / 3, "XYZ")).premultiply(new THREE.Matrix4().makeRotationX(a.a))); a.im.instanceMatrix.needsUpdate = true; }
    // their looks on the floor: when she's near a way in that isn't paid for
    const near = !d.in && !d.free && P.z < LZback() + 2.6 && (P.x > G.turn[G.hop] - 0.9 || behind(d, 1)) || d.act === "hop" || d.act === "gate" || d.act === "squeeze";
    d.fanK = (d.fanK || 0) + ((near ? 1 : 0) - (d.fanK || 0)) * Math.min(1, dt * 4);
    for (const w of d.watch) { w.cone.visible = d.fanK > 0.03 && w.on; if (!w.cone.visible) continue; const see = sees(d, w, P.x, P.z); w.cone.position.set(w.x, 0.025, w.z); w.cone.rotation.y = w.h; w.cone.material.opacity = d.fanK * (see ? 0.34 : 0.17); w.cone.material.color.set(see ? "#FF5252" : w.camera ? "#90CAF9" : "#FFE082"); }
    if (d.act && d.act !== "tap" && d.act !== "broke" && d.act !== "caught" && d.act !== "up") look(rt);
    // the card taps by itself: she just walks at a turnstile
    if (S.card && !d.in && !d.act && !rt.busy && coins() >= F.price && P.z < LZback() + 0.95 && P.z > LZback() && (input.moveY || input.moveX)) for (let i = 0; i < 2; i++) if (Math.abs(P.x - G.turn[i]) < 0.36 && Math.cos(L.rotation.y) < -0.6) { tap(rt, i); break; }
    // back out to the street side: the way out is free
    if (d.in && !d.act && !d.free && P.z > LZback() + 0.5) d.in = false;
    if (d.in && !d.free && !d.act) { const back = Math.cos(L.rotation.y) > 0.5 && P.z < LZback() && P.z > LZback() - 0.95; for (const a of d.arms) a.col.on = !(back && Math.abs(P.x - a.x) < 0.45); d.gateCol.on = !(back && Math.abs(P.x - G.gate) < G.gateW / 2); if (back && !d.gateCol.on) d.hold = 0.6; }
    else if (!d.act && !d.free) { for (const a of d.arms) a.col.on = P.z > LZback(); d.gateCol.on = P.z > LZback(); }
    if (d.in && !d.act && !rt.busy && P.z < G.stairZ + 0.35) for (let i = 0; i < 2; i++) if (d.v.ways[i] && Math.abs(P.x - G.stairs[i]) < 0.9) { up(rt, i); break; }
    if (d.seat) { const q = G.bench; if (d.t > 0.5 && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.4) { d.seat = false; rt.luluPose = null; P.set(q.x - 0.75, 0, q.z + 0.5); } else rt.luluPose = { sit: true }; } else if (rt.luluPose && rt.luluPose.sit) rt.luluPose = null;
    if (!d.said && d.t > 1.4 && !d.free && S.owes > 0 && coins() >= F.rich) { d.said = true; rt.bubble(T.owes, d.agent.q.p.obj, 3.4); }
    if (!d.said && d.t > 1.2 && d.free) { d.said = true; rt.bubble(pick(T.holy), d.agent.q.p.obj, 3); }
    // the board, once a second
    if ((d.bt = (d.bt || 0) - dt) < 0) { d.bt = 1; paintBoard(d); }
}
export function paintBoard(d, rows = d.v.board ? d.v.board() : []) {
    const key = JSON.stringify(rows), { c, tx } = d.board; if (key === d.board.last) return; d.board.last = key;
    const g = c.getContext("2d"); g.fillStyle = "#0F1418"; g.fillRect(0, 0, 640, 200);
    rows.slice(0, 3).forEach((r, k) => { const y = 38 + k * 62; g.fillStyle = r.color; g.beginPath(); g.arc(40, y, 24, 0, 7); g.fill(); g.fillStyle = r.line === "Q" ? "#111" : "#FFF"; g.font = "800 30px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(r.line, 40, y + 2); g.textAlign = "left"; g.fillStyle = "#E8EEF2"; g.font = "800 30px Fredoka, Arial"; g.fillText(r.to, 80, y, 390); g.textAlign = "right"; g.fillStyle = r.eta <= 0 ? "#69F0AE" : "#FFD54F"; g.fillText(r.eta <= 0 ? "HERE" : r.eta < 60 ? Math.ceil(r.eta / 5) * 5 + " s" : Math.floor(r.eta / 60) + ":" + String(Math.floor(r.eta % 60)).padStart(2, "0"), 620, y); });
    tx.needsUpdate = true;
}
defineInterior({
    id: "subwayHall", needs: o => !!(o.visit || HERE.v), name: "the station", short: "the station", emoji: "🚇", title: "THE STATION", tagline: null,
    model: "homesKit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#C9C4B8", ceil: G.h,
    sharedLife: false, build, tick,
    luluPost(rt) { const d = rt.data, o = rt.lulu.obj, q = G.bench; if (d.seat) { o.position.set(q.x - 0.12, 0, q.z + 0.5); o.rotation.y = -Math.PI / 2; rt.vel.set(0, 0, 0); } else if (d.climb && o.position.z < G.stairZ - 0.4) o.position.y = (d.under ? -1 : 1) * Math.min(1.6, (G.stairZ - 0.4 - o.position.z) * 0.6); },
    dispose() { HERE.rt = null; },
});
SHARED.subwayHall = () => (HERE.v ? HERE.v.stop : null);
on("title", () => { HERE.v = null; });
export const debug = { HERE, DBG, tap, evade, up, booth, broke, S };
