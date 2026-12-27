// features/fedprison/camp.js — Shlufy Pines Federal Camp ("Club Fed"): ONE walk-in room on the interiors engine, built from
// boxes (no Blender set — like places/roadrooms.js): every plain box baked (the shell into one wall mesh, the furniture into
// one mesh per 3 m patch), the painted things on canvas planes. 26 × 18 m:
//
//   z −9 ┌ her cell (bed, desk + lamp, window) │ cell B-2 │ cell B-3 │ mess hall (counter, 3 tables) · commissary ┐
//        │ corridor ── the yellow COUNT line ────────────────────── │                                           │
//   z −1 ├ library (the law library desk) │ visiting room (agent, phone) ├╌╌ fence ╌╌ THE YARD (track, tower) ┤
//   z  5 │ laundry (the work detail)      │ the gate + the search arch    │                                     │
//   z  9 └───────────────────────────────── gate ──────────────────────┘
//
// No Spot_door: there is no walking out. The room is LOCKED (def.locked, interiors/engine.js) until she's released.
import { restWord } from "../seasons/restword.js";
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { models } from "../../models.js";
import { defineInterior } from "../interiors/engine.js";
import { canvasPlane, drawLines, tone, sfx } from "../interiors/fx.js";
import { bakeBoxes } from "../interiors/dress.js";
import { NAME, INMATES, KHAKI, CO, LINES } from "./data.js";
import * as R from "./rules.js";
import { khakisOn } from "./wear.js";
import { T, S, visitorNow, holyNow, doSlot, appealDesk, lawyerPhone, guardTalk, agentTalk, commissary, inmateTalk, chipShow, note, bond } from "./state.js";

const W = 26, D = 18, WALL = 3.0;
const X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
const START = { x: -1, z: 7.4 };
/** The yard lap: walk from the start post to the far fence and back. */
export const LAP = { start: { x: 3.6, z: 2.2 }, far: { x: 11.2, z: 7.4 }, r: 1.6 };

function kit() {
    const g = new THREE.Group(); g.name = "FedCampKit";
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(START.x, 0, START.z); l.rotation.y = Math.PI; g.add(l);
    return g;
}
models.fedprison_kit = models.fedprison_kit || kit();
const pick = a => a[Math.floor(Math.random() * a.length)];

function build(rt) {
    if (T()) { try { khakisOn(S); } catch (e) { console.warn("[fedprison] khakis", e); } }      // (camp khakis while she serves — fix A.2)
    const M = (c, o = {}) => rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o)));
    const shell = [], furn = [];
    let into = shell;
    const box = (c, x0, x1, y0, y1, z0, z1) => {
        const g = rt.own(new THREE.BoxGeometry(Math.max(0.01, x1 - x0), Math.max(0.01, y1 - y0), Math.max(0.01, z1 - z0)));
        const m = new THREE.Mesh(g, typeof c === "string" ? M(c) : c);
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = into === furn;
        rt.add(m); into.push(m); return m;
    };
    const cyl = (c, x, z, r, y0, y1, seg = 10) => {
        const g = rt.own(new THREE.CylinderGeometry(r, r, y1 - y0, seg)); const m = new THREE.Mesh(g, M(c));
        m.position.set(x, (y0 + y1) / 2, z); rt.add(m); into.push(m); return m;
    };
    rt.bounds = { x0: X0 + 0.35, x1: X1 - 0.35, z0: Z0 + 0.4, z1: Z1 - 0.4 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const plane = (w, h, draw, x, y, z, ry = 0, px = 256) => { const p = canvasPlane(rt.set, w, h, draw, { px }); p.mesh.position.set(x, y, z); p.mesh.rotation.y = ry; rt.add(p.mesh); return p.mesh; };
    const sign = (text, w, h, x, y, z, ry = 0, bg = "#263238", fg = "#FFE082") => plane(w, h, (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = fg; g.lineWidth = ch * 0.05; g.strokeRect(ch * 0.05, ch * 0.05, cw - ch * 0.1, ch - ch * 0.1); drawLines(g, text, cw / 2, ch / 2, ch * (text.includes("\n") ? 0.26 : 0.42), fg); }, x, y, z, ry, 256);

    // ── floors: polished concrete inside, a painted court + grass in the yard ──
    const tile = (a, b, n = 4) => { const t = canvasPlane(rt.set, 2, 2, (g, w) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); } }, { px: 128 }); const m = t.mesh.material.map; m.wrapS = m.wrapT = THREE.RepeatWrapping; return m; };
    const inside = tile("#cfd4d6", "#c3c9cc"); inside.repeat.set(W / 2, 10 / 2);
    box(M("#ffffff", { map: inside }), X0, X1, -0.06, 0, Z0, 1);
    const halls = tile("#d7d2c4", "#cbc5b5"); halls.repeat.set(14 / 2, 8 / 2);
    box(M("#ffffff", { map: halls }), X0, 1.5, -0.06, 0, 1, Z1);
    box("#7cb342", 1.5, X1, -0.07, -0.01, 0.5, Z1);                                  // the yard's grass
    // the track: a painted oval ring on the grass
    plane(10.6, 7.6, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#c0673a"; g.lineWidth = w * 0.07; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.43, h * 0.4, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = "#fff"; g.lineWidth = w * 0.006; g.setLineDash([w * 0.02, w * 0.02]); g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.43, h * 0.4, 0, 0, Math.PI * 2); g.stroke(); }, 7.3, 0.005, 4.8, 0, 512).rotation.x = -Math.PI / 2;
    { const m = rt.set.scene.children[rt.set.scene.children.length - 1]; if (m && m.material) { m.material.transparent = true; } }

    // ── the outer walls (the yard's two sides are a fence) ──
    const wall = M("#e8e1d2"), trim = M("#5c6f86"), steel = M("#90a4ae"), dark = M("#37474f");
    box(wall, X0, X1, 0, WALL, Z0 - 0.15, Z0);                                       // north
    box(wall, X0 - 0.15, X0, 0, WALL, Z0, Z1);                                       // west
    box(wall, X0, -2.2, 0, WALL, Z1, Z1 + 0.15); box(wall, 0.2, 1.5, 0, WALL, Z1, Z1 + 0.15);   // south (the gate between)
    box(wall, X1, X1 + 0.15, 0, WALL, Z0, 0.5);                                      // east, beside the mess hall
    box(trim, X0, X1, WALL - 0.3, WALL, Z0 + 0.01, Z0 + 0.1);
    col("n", X0 - 1, X1 + 1, Z0 - 1, Z0 + 0.05); col("w", X0 - 1, X0 + 0.05, Z0, Z1); col("s1", X0, -2.2, Z1 - 0.05, Z1 + 1); col("s2", 0.2, X1, Z1 - 0.05, Z1 + 1); col("e", X1 - 0.05, X1 + 1, Z0, Z1);
    // the gate: bars across the gap (shut)
    for (let x = -2.1; x < 0.2; x += 0.22) box(steel, x - 0.03, x + 0.03, 0, 2.6, Z1 - 0.03, Z1 + 0.03);
    box(steel, -2.2, 0.2, 2.55, 2.7, Z1 - 0.05, Z1 + 0.05);
    sign(NAME.sign, 2.6, 0.9, -1.0, 2.6, Z1 - 0.08, Math.PI, "#1b5e20", "#ffffff");

    // ── the cell row (north): her cell + two neighbours; walls 2.6 m, a doorway each ──
    const CW = 2.6, cellX = [X0, -8.5, -4.0, 0.5], CZ = -5.5;
    for (let i = 0; i < cellX.length; i++) if (i > 0) { box(wall, cellX[i] - 0.08, cellX[i] + 0.08, 0, CW, Z0, CZ); col("cd" + i, cellX[i] - 0.12, cellX[i] + 0.12, Z0, CZ); }
    for (let i = 0; i < 3; i++) {
        const a = cellX[i], b = cellX[i + 1], dx = a + (b - a) / 2;
        // (her cell's front is a LOW wall — a camp, not a cage, and the camera in the corridor sees her bed, desk + window over it)
        const fh = i === 0 ? 1.1 : CW;
        box(wall, a, dx - 0.6, 0, fh, CZ - 0.08, CZ + 0.08); box(wall, dx + 0.6, b, 0, fh, CZ - 0.08, CZ + 0.08); if (i > 0) box(wall, dx - 0.6, dx + 0.6, 2.15, CW, CZ - 0.08, CZ + 0.08);
        col("cf" + i + "a", a, dx - 0.6, CZ - 0.12, CZ + 0.12); col("cf" + i + "b", dx + 0.6, b, CZ - 0.12, CZ + 0.12);
        if (i > 0) { box("#78909c", dx - 0.58, dx + 0.58, 0, 2.12, CZ + 0.06, CZ + 0.12); col("door" + i, dx - 0.6, dx + 0.6, CZ, CZ + 0.2);   // shut doors (the neighbours')
            sign(`B-${i + 1}`, 0.5, 0.26, dx, 1.75, CZ + 0.14, 0, "#eceff1", "#37474f"); box("#263238", dx - 0.12, dx + 0.12, 1.25, 1.5, CZ + 0.12, CZ + 0.14); }
        else { box("#6d4c41", a, dx - 0.6, fh, fh + 0.06, CZ - 0.12, CZ + 0.12); box("#6d4c41", dx + 0.6, b, fh, fh + 0.06, CZ - 0.12, CZ + 0.12);   // hers: an open doorway, a wooden cap on the low wall (no posts: they stood in the camera's way)
            sign("B-1 · BRUCK", 0.9, 0.26, dx - 1.35, 0.8, CZ + 0.13, 0, "#eceff1", "#37474f"); }
    }
    // HER CELL — "a nicer cell": a real bed, a desk with a lamp, a window on the pines, a rug, a shelf
    into = furn;
    box("#8d6e63", -12.85, -11.05, 0, 0.42, -8.85, -6.65); box("#eceff1", -12.8, -11.1, 0.42, 0.6, -8.8, -6.7);     // bed frame + mattress
    box("#283593", -12.82, -11.08, 0.6, 0.66, -8.0, -6.68); box("#ffffff", -12.6, -11.3, 0.6, 0.74, -8.75, -8.3);     // blanket + pillow
    box("#6d4c41", -12.85, -11.05, 0.42, 1.05, -8.92, -8.82);                                                          // headboard
    box("#a1887f", -9.95, -8.7, 0.72, 0.78, -8.85, -8.1); box("#795548", -9.9, -9.8, 0, 0.72, -8.8, -8.15); box("#795548", -8.85, -8.75, 0, 0.72, -8.8, -8.15);   // the desk
    box("#5d4037", -9.55, -9.1, 0, 0.45, -7.85, -7.4); box("#5d4037", -9.55, -9.1, 0.45, 0.95, -7.42, -7.36);          // the chair
    cyl("#fdd835", -8.95, -8.6, 0.12, 0.78, 0.8); cyl("#455a64", -8.95, -8.6, 0.015, 0.8, 1.15, 6); box("#fff59d", -9.08, -8.82, 1.12, 1.24, -8.72, -8.48);   // the lamp
    box("#eceff1", -9.7, -9.35, 0.78, 0.8, -8.6, -8.35);                                                               // a notepad
    box("#b0bec5", -12.6, -10.9, 1.6, 1.64, -8.98, -8.75); box("#1e88e5", -12.5, -12.3, 1.64, 1.86, -8.95, -8.8); box("#e53935", -12.25, -12.1, 1.64, 1.82, -8.95, -8.8);   // a shelf + books
    plane(1.6, 1.0, (g, w, h) => { g.fillStyle = "#7e57c2"; g.fillRect(0, 0, w, h); g.fillStyle = "#b39ddb"; for (let i = 0; i < 6; i++) g.fillRect(0, i * h / 6 + h / 24, w, h / 24); }, -10.6, 0.004, -7.3, 0, 128).rotation.x = -Math.PI / 2;
    col("bed", -12.9, -11.0, -8.9, -6.6); col("desk", -10.0, -8.65, -8.9, -8.05);
    // the window: the pines outside, behind a grille
    plane(1.3, 0.95, (g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, "#90caf9"); sk.addColorStop(1, "#e3f2fd"); g.fillStyle = sk; g.fillRect(0, 0, w, h);
        g.fillStyle = "#a5d6a7"; g.fillRect(0, h * 0.72, w, h * 0.28);
        for (let i = 0; i < 7; i++) { const x = (i + 0.3) * w / 6.5, s = h * (0.45 + 0.12 * ((i * 37) % 3)); g.fillStyle = i % 2 ? "#2e7d32" : "#388e3c"; g.beginPath(); g.moveTo(x, h * 0.78 - s); g.lineTo(x - s * 0.32, h * 0.8); g.lineTo(x + s * 0.32, h * 0.8); g.fill(); }
        g.strokeStyle = "#eceff1"; g.lineWidth = w * 0.035; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }, -10.6, 1.75, Z0 + 0.02, 0, 256);
    into = shell;

    // ── the corridor + THE COUNT LINE ──
    plane(12.4, 0.16, (g, w, h) => { g.fillStyle = "#fbc02d"; g.fillRect(0, 0, w, h); }, -6.0, 0.006, -4.1, 0, 128).rotation.x = -Math.PI / 2;
    sign("TOES ON THE LINE", 2.2, 0.4, -6.0, 2.1, Z0 + 0.02, 0, "#fbc02d", "#263238");

    // ── the mess hall (north-east) ──
    box(wall, 1.5, 1.66, 0, WALL, Z0, CZ); col("mh", 1.42, 1.74, Z0, CZ);
    into = furn;
    box(steel, 3.6, 10.8, 0, 0.95, -8.85, -8.05); box("#cfd8dc", 3.55, 10.85, 0.95, 1.0, -8.9, -8.0); col("counter", 3.5, 10.9, -8.95, -7.95);
    for (let i = 0; i < 6; i++) box(i % 2 ? "#ffb74d" : "#ffe0b2", 4.0 + i * 1.1, 4.8 + i * 1.1, 1.0, 1.12, -8.7, -8.2);    // the trays of food
    box("#ef9a9a", 11.2, 11.8, 0.95, 1.4, -8.8, -8.3);                                                                     // a tray stack
    const tables = [[4.6, -4.6], [9.0, -4.6], [6.8, -2.3]];
    for (const [x, z] of tables) {
        box("#b0bec5", x - 1.3, x + 1.3, 0.72, 0.78, z - 0.45, z + 0.45); cyl("#78909c", x, z, 0.08, 0, 0.72, 8);
        box("#90a4ae", x - 1.3, x + 1.3, 0.42, 0.47, z - 0.95, z - 0.7); box("#90a4ae", x - 1.3, x + 1.3, 0.42, 0.47, z + 0.7, z + 0.95);
        for (const s of [-1, 1]) for (const k of [-1, 1]) box("#78909c", x + s * 1.1 - 0.03, x + s * 1.1 + 0.03, 0, 0.42, z + k * 0.825 - 0.08, z + k * 0.825 + 0.08);      // (the benches' legs)
        col("t" + x, x - 1.35, x + 1.35, z - 0.5, z + 0.5);
    }
    // the commissary window (east wall)
    box("#6d4c41", 12.2, 12.95, 0, 1.05, -7.2, -5.6); box("#a1887f", 12.15, 12.95, 1.05, 1.1, -7.25, -5.55); col("comm", 12.1, 13, -7.3, -5.5);
    for (let z = -7.1; z < -5.6; z += 0.2) box(steel, 12.18, 12.22, 1.1, 2.2, z - 0.02, z + 0.02);
    into = shell;
    sign("COMMISSARY", 1.6, 0.36, 12.9, 2.4, -6.4, -Math.PI / 2, "#5c6f86", "#ffffff");
    sign("TODAY: MEATLOAF\nTOMORROW: ALSO MEATLOAF", 2.6, 0.9, 7.2, 2.0, Z0 + 0.02, 0, "#263238", "#FFE082");

    // ── partitions (south of the corridor): library │ visiting │ gate + laundry ──
    const half = M("#d7ccc8");
    box(half, X0, -9.2, 0, 1.15, -1.08, -0.92); box(half, -6.2, -2.4, 0, 1.15, -1.08, -0.92);
    col("p1", X0, -9.2, -1.1, -0.9); col("p2", -6.2, -2.4, -1.1, -0.9);
    box(half, -5.58, -5.42, 0, 1.15, -1, 4.6); col("p3", -5.6, -5.4, -1, 4.6);
    box(half, X0, -8.4, 0, 1.15, 4.52, 4.68); box(half, -7.0, -5.4, 0, 1.15, 4.52, 4.68); col("p4", X0, -8.4, 4.5, 4.7); col("p5", -7.0, -5.4, 4.5, 4.7);
    box(half, -5.4, -3.4, 0, 1.15, 4.52, 4.68); box(half, -1.6, 1.5, 0, 1.15, 4.52, 4.68); col("p6", -5.4, -3.4, 4.5, 4.7); col("p7", -1.6, 1.5, 4.5, 4.7);
    // the LIBRARY: shelves of colour, the law library desk, the typewriter
    into = furn;
    for (let i = 0; i < 3; i++) {
        const z0 = -0.6 + i * 1.6;
        box("#6d4c41", X0 + 0.05, X0 + 0.55, 0, 2.0, z0, z0 + 1.4); col("sh" + i, X0, X0 + 0.6, z0, z0 + 1.4);
    }
    into = shell;
    plane(4.6, 1.9, (g, w, h) => { g.fillStyle = "#5d4037"; g.fillRect(0, 0, w, h); const C = ["#c62828", "#1565c0", "#2e7d32", "#f9a825", "#6a1b9a", "#ef6c00", "#00838f"];
        for (let r = 0; r < 4; r++) { let x = 4; let k = r * 3; while (x < w - 4) { const bw = 6 + ((k * 7) % 9); g.fillStyle = C[k % C.length]; g.fillRect(x, r * h / 4 + 4, bw, h / 4 - 8); x += bw + 1; k++; } } }, X0 + 0.58, 1.0, 1.7, Math.PI / 2, 256);
    into = furn;
    box("#8d6e63", -10.0, -8.2, 0, 0.76, 1.6, 2.4); box("#a1887f", -10.05, -8.15, 0.76, 0.8, 1.55, 2.45); col("ldesk", -10.1, -8.1, 1.5, 2.5);
    box("#37474f", -9.4, -8.9, 0.8, 0.98, 1.8, 2.2); box("#eceff1", -9.3, -9.0, 0.98, 1.12, 2.05, 2.1);                     // the typewriter + its page
    box("#fff59d", -9.9, -9.6, 0.8, 0.95, 1.7, 1.95);                                                                       // a stack of briefs
    into = shell;
    // (the wall signs stand on two short posts on top of their own low wall: they hung in the air over the way in)
    const onWall = (text, w, h, x, y, z, ry, bg, fg) => { sign(text, w, h, x, y, z, ry, bg, fg); const b = ry ? 0.04 : -0.04; for (const s of [-1, 1]) box("#455a64", x + s * (w / 2 - 0.15) - 0.03, x + s * (w / 2 - 0.15) + 0.03, 1.1, y + h / 2 - 0.03, z + b - 0.025, z + b + 0.025); };
    onWall("LAW LIBRARY", 1.8, 0.38, -10.2, 1.6, -0.94, 0, "#3e2723", "#FFE082");
    // the VISITING ROOM: two tables, plastic chairs, the phone on the partition
    into = furn;
    for (const [x, z] of [[-3.6, 1.2], [-0.6, 2.6]]) {
        box("#eceff1", x - 0.6, x + 0.6, 0.72, 0.76, z - 0.45, z + 0.45); cyl("#90a4ae", x, z, 0.05, 0, 0.72, 6);
        box("#ff8a65", x - 0.25, x + 0.25, 0.42, 0.46, z - 1.0, z - 0.6); box("#ff8a65", x - 0.25, x + 0.25, 0.42, 0.46, z + 0.6, z + 1.0);
        for (const s of [-1, 1]) cyl("#90a4ae", x, z + s * 0.8, 0.04, 0, 0.42, 6);      // (the chairs' feet)
        col("vt" + x, x - 0.65, x + 0.65, z - 0.5, z + 0.5);
    }
    box("#263238", -4.9, -4.5, 1.1, 1.6, 4.4, 4.5); box("#000000", -4.8, -4.6, 1.3, 1.5, 4.36, 4.4);                       // the phone
    into = shell;
    onWall("VISITING", 1.5, 0.34, -3.4, 1.55, -0.94, 0, "#5c6f86", "#ffffff");
    // the LAUNDRY (the work detail): washers, a press, a cart of towels
    into = furn;
    for (let i = 0; i < 3; i++) { const x = X0 + 0.4 + i * 1.3; box("#eceff1", x, x + 1.15, 0, 1.25, Z1 - 1.25, Z1 - 0.05); cyl("#37474f", x + 0.58, Z1 - 1.27, 0.32, 0.4, 0.42, 14).rotation.x = Math.PI / 2; }
    col("wash", X0, X0 + 4.4, Z1 - 1.3, Z1);
    box("#b0bec5", -8.4, -7.0, 0, 0.95, 6.4, 7.4); box("#78909c", -8.45, -6.95, 0.95, 1.05, 6.35, 7.45); col("press", -8.5, -6.9, 6.3, 7.5);
    box("#90caf9", -10.6, -9.6, 0.3, 0.95, 5.3, 6.0); box("#ffffff", -10.55, -9.65, 0.95, 1.15, 5.35, 5.95); for (const x of [-10.5, -9.7]) for (const z of [5.4, 5.9]) box("#455a64", x - 0.03, x + 0.03, 0, 0.3, z - 0.03, z + 0.03); col("cart", -10.7, -9.5, 5.2, 6.1);
    into = shell;
    onWall("LAUNDRY · WORK DETAIL", 2.2, 0.36, -9.6, 1.55, 4.58, Math.PI, "#5c6f86", "#ffffff");
    // the GATE: the search arch, the CO's stand
    into = furn;
    box(steel, -2.0, -1.85, 0, 2.3, 6.0, 6.3); box(steel, -0.15, 0.0, 0, 2.3, 6.0, 6.3); box(steel, -2.0, 0.0, 2.2, 2.35, 6.0, 6.3);
    col("archL", -2.05, -1.8, 5.95, 6.35); col("archR", -0.2, 0.05, 5.95, 6.35);
    box("#455a64", 0.4, 1.3, 0, 1.0, 6.6, 7.2); col("stand", 0.35, 1.35, 6.55, 7.25);
    box("#bdbdbd", -3.6, -2.4, 0.7, 0.75, 6.3, 6.9); cyl("#9e9e9e", -3.0, 6.6, 0.04, 0, 0.7, 6);                         // the tray table
    into = shell;

    // ── THE YARD: chain-link (posts + a painted mesh), razor coil, the tower ──
    const fenceMat = M("#ffffff", { map: (() => { const t = canvasPlane(rt.set, 1, 1, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "#90a4ae"; g.lineWidth = w * 0.06; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4 + h, h); g.moveTo(i * w / 4 + h, 0); g.lineTo(i * w / 4, h); g.stroke(); } }, { px: 64 }); t.mesh.visible = false; const m = t.mesh.material.map; m.wrapS = m.wrapT = THREE.RepeatWrapping; return m; })(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
    const fence = (x0, x1, z0, z1) => {
        const len = Math.hypot(x1 - x0, z1 - z0), mat = fenceMat.clone(); rt.own(mat); mat.map = rt.own(fenceMat.map.clone()); mat.map.needsUpdate = true; mat.map.repeat.set(len / 0.6, 2.6 / 0.6);
        const g = rt.own(new THREE.PlaneGeometry(len, 2.6)), m = new THREE.Mesh(g, mat);
        m.position.set((x0 + x1) / 2, 1.3, (z0 + z1) / 2); m.rotation.y = Math.atan2(-(z1 - z0), x1 - x0); rt.add(m);
        const n = Math.ceil(len / 2.4);
        for (let i = 0; i <= n; i++) { const f = i / n; cyl("#78909c", x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, 0.05, 0, 2.8, 6); }
        for (let i = 0; i < len / 0.5; i++) { const f = (i + 0.5) / (len / 0.5), t = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.2, 0.025, 4, 10)), steel); t.position.set(x0 + (x1 - x0) * f, 2.95, z0 + (z1 - z0) * f); t.rotation.y = Math.atan2(-(z1 - z0), x1 - x0); rt.add(t); shell.push(t); }
    };
    fence(1.5, 1.5, 3.2, Z1); fence(1.5, X1, 0.5, 0.5); fence(1.5, 1.5, 0.5, 1.6); fence(X1, X1, 0.5, Z1); fence(1.5, X1, Z1, Z1);
    col("yf1", 1.4, 1.6, 3.2, Z1); col("yf2", 1.5, X1, 0.4, 0.6); col("yf3", 1.4, 1.6, 0.5, 1.6);
    // the tower (yard's south-east corner): four legs, a cabin, a searchlight
    into = furn;
    for (const [dx, dz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) cyl("#607d8b", 11.6 + dx, 7.6 + dz, 0.08, 0, 4.0, 6);
    box("#eceff1", 10.6, 12.6, 4.0, 5.4, 6.6, 8.6); box("#263238", 10.55, 12.65, 4.6, 5.2, 6.55, 8.65); box("#5c6f86", 10.4, 12.8, 5.4, 5.6, 6.4, 8.8);
    cyl("#fff59d", 11.0, 6.5, 0.18, 4.9, 5.2, 10);
    col("tower", 10.6, 12.6, 6.6, 8.6);
    // a bench + a pull-up bar + the lap post
    box("#8d6e63", 6.6, 8.6, 0.42, 0.5, 7.9, 8.4); box("#6d4c41", 6.7, 6.8, 0, 0.42, 8.0, 8.3); box("#6d4c41", 8.4, 8.5, 0, 0.42, 8.0, 8.3); col("bench", 6.5, 8.7, 7.8, 8.5);
    cyl("#455a64", 4.0, 7.8, 0.04, 0, 2.2, 6); cyl("#455a64", 5.2, 7.8, 0.04, 0, 2.2, 6); box("#455a64", 4.0, 5.2, 2.15, 2.2, 7.78, 7.82);
    cyl("#fbc02d", LAP.start.x - 0.6, LAP.start.z, 0.06, 0, 1.1, 8); box("#fbc02d", LAP.start.x - 0.9, LAP.start.x - 0.3, 1.0, 1.3, LAP.start.z - 0.03, LAP.start.z + 0.03);
    into = shell;
    box("#78909c", 1.48, 1.54, 2.5, 2.56, 1.6, 3.2);      // (the bar over the yard's way in, with its sign)
    sign("YARD", 1.0, 0.36, 1.5, 2.3, 2.4, Math.PI / 2, "#1b5e20", "#ffffff");

    // light: tubes inside, sun in the yard (the set's own); the cell's lamp glows
    rt.pointLight("tubeCells", "#fff8e8", 5, 12).position.set(-7, 2.8, -5);
    rt.pointLight("tubeMess", "#fff8e8", 5, 12).position.set(7, 2.8, -5);
    rt.pointLight("tubeSouth", "#fff8e8", 4, 12).position.set(-6, 2.8, 3);
    rt.pointLight("lamp", "#ffe082", 2.5, 4).position.set(-8.95, 1.3, -8.4);

    // 🏓 (features/pingpong) the yard's table, inside the track
    if (ctx.pingpong) ctx.pingpong.add(rt, { id: "yard", x: 7.3, z: 4.8, ry: -Math.PI / 2, foe: "wall", color: "#5C6F86" });
    // ── people ──
    rt.person("pinsky", "copPerson", { x: -6.0, z: -3.1, ry: 0 }, { name: "CO Pinsky", colors: CO });
    rt.person("dunst", "copPerson", { x: 0.9, z: 7.6, ry: -Math.PI / 2 }, { name: "CO Dunst", colors: CO });
    rt.person("brisket", "copPerson", { x: 11.6, z: -2.4, ry: -Math.PI / 2 }, { name: "CO Brisket", colors: { Top: "#5c6f86", Bottom: "#2f3b4a", Hair: "#6d4c41" } });
    rt.person("krupnik", "npcWoman", { x: 12.6, z: -6.4, ry: -Math.PI / 2 }, { name: "Mrs. Krupnik", colors: { Top: "#5c6f86", Bottom: "#2f3b4a", Hair: "#ffcc80" }, faceLulu: false, collide: false });
    rt.person("agent", "npcMan", { x: -0.6, z: 3.5, ry: Math.PI }, { name: "Agent Feinkuchen", colors: { Top: "#263238", Bottom: "#263238", Hair: "#212121" }, pose: { sit: true }, y: 0.02 });
    const inm = (id, at, o = {}) => rt.person(id, "npcMan", at, Object.assign({ name: INMATES[id].name, colors: Object.assign({}, KHAKI, { Hair: INMATES[id].hair }) }, o));
    inm("marty", { x: 4.6, z: -5.4, ry: 0 }, { pose: { sit: true }, faceLulu: false });
    inm("yossel", { x: -9.1, z: 0.9, ry: 0 });
    inm("sal", { x: 7.6, z: 8.1, ry: Math.PI }, { pose: { sit: true }, faceLulu: false });
    inm("hershy", { x: -11.4, z: 6.6, ry: Math.PI });

    bakeBoxes(rt, shell, true);
    const patches = new Map();
    for (const m of furn) { const k = Math.round(m.position.x / 3) + ":" + Math.round(m.position.z / 3); if (!patches.has(k)) patches.set(k, []); patches.get(k).push(m); }
    for (const list of patches.values()) bakeBoxes(rt, list, false);

    // ── the ✋ spots ──
    const P = id => rt.byId[id];
    rt.hot({ id: "gate", x: -1.0, z: 8.3, r: 1.4, label: "🚪 Try the gate", action: rt => rt.say("CO Dunst", pick(LINES.locked), { emoji: "👮", color: "#455a64", person: P("dunst") }) });
    rt.hot({ id: "bed", x: -11.9, z: -6.1, r: 1.4, label: () => slotIs("lights") ? "🛏️ Lights out — go to bed" : "🛏️ Look at my bed", action: rt => slotIs("lights") ? sleep(rt) : rt.say("Lulu", pick(LINES.cell), { emoji: "🛏️" }) });
    rt.hot({ id: "desk", x: -9.3, z: -7.4, r: 1.2, label: "🪑 Sit at my desk", action: rt => rt.say("Lulu", pick(["Dear Diary. Day " + (T() ? T().day : 1) + ". The pines are still there. So am I.", "A lamp. A notepad. A view. I could write a novel. 'Folding: A Memoir.'"]), { emoji: "📝" }) });
    rt.hot({ id: "count", x: -6.0, z: -4.1, r: 1.6, who: "pinsky", label: () => slotIs("count") ? "🧮 Stand for the count" : "👮 Talk to CO Pinsky",
        action: rt => slotIs("count") ? count(rt) : rt.say("CO Pinsky", pick(LINES.pinsky), { emoji: "👮", color: "#455a64", person: P("pinsky") }) });
    for (const [i, [x, z]] of tables.entries()) rt.hot({ id: "table" + i, x, z: z + (i === 0 ? -1.1 : 1.1), r: 1.3, label: () => slotIs("breakfast") ? "🍳 Sit down for breakfast" : slotIs("dinner") ? "🍲 Sit down for dinner" : "🪑 Look at the mess hall table",
        action: rt => (slotIs("breakfast") || slotIs("dinner")) ? meal(rt, i) : rt.say("Lulu", "The benches are bolted down. So is the ketchup.", { emoji: "🪑" }) });
    rt.hot({ id: "work", x: -7.7, z: 5.9, r: 1.4, label: () => slotIs("work") ? "🧺 Work detail — press the sheets" : "🧺 Look at the laundry press", action: rt => slotIs("work") ? work(rt) : rt.say("Lulu", "The press. It's resting. Like I'd like to be.", { emoji: "🧺" }) });
    rt.hot({ id: "lap", x: LAP.start.x, z: LAP.start.z, r: LAP.r, label: () => { const t = T(); return t && t.lap ? (t.lap.half ? "🏁 Finish the lap" : "🏃 On a lap — touch the far fence") : slotIs("yard") ? "🏃 Yard time — walk a lap" : "🏃 Look at the track"; },
        action: rt => yardStart(rt) });
    rt.hot({ id: "library", x: -9.1, z: 3.0, r: 1.4, who: "yossel", label: () => { const t = T(); return t && t.appealWork >= 3 ? "📮 File the appeal" : "📚 Work in the law library"; }, action: rt => appealDesk(rt, P("yossel")) });
    rt.hot({ id: "phone", x: -4.7, z: 3.8, r: 1.2, label: () => `📞 Call my lawyer · ${T() ? R.lawyerFee(T()) : 0} 💰`, action: rt => lawyerPhone(rt) });
    rt.hot({ id: "agent", x: -0.6, z: 1.6, r: 1.3, who: "agent", label: "🕴️ Talk to Agent Feinkuchen", action: rt => agentTalk(rt, P("agent")) });
    rt.hot({ id: "brisket", x: 10.6, z: -2.4, r: 1.4, who: "brisket", label: "🍖 Talk to CO Brisket", action: rt => guardTalk(rt, P("brisket")) });
    rt.hot({ id: "commissary", x: 11.6, z: -6.4, r: 1.3, who: "krupnik", label: "🛒 Buy at the commissary", action: rt => commissary(rt, P("krupnik")) });
    rt.hot({ id: "window", x: -10.6, z: -8.2, r: 1.0, label: "🪟 Look out the window", action: rt => rt.say("Lulu", "Pines. A squirrel. The squirrel is free. Good for the squirrel.", { emoji: "🪟" }) });
    for (const id of ["marty", "sal", "hershy"]) rt.hot({ id, x: P(id).home.x + (id === "marty" ? 0 : 0), z: P(id).home.z + (id === "sal" ? -0.9 : id === "marty" ? 0.9 : -0.9), r: 1.3, who: id, label: `${INMATES[id].emoji} Talk to ${INMATES[id].name}`, action: rt => inmateTalk(rt, id) });

    // 🪑 a VISITOR from outside (another feature's — addVisit): she sits across the first visiting table; her ✋ is the table
    const vis = visitorNow();
    if (vis) {
        rt.person("visitor", vis.model === "npcMan" ? "npcMan" : "npcWoman", { x: -3.6, z: 2.05, ry: Math.PI }, { name: vis.name, colors: vis.colors || { Top: "#8e24aa", Bottom: "#4a148c", Hair: "#5d4037" }, pose: { sit: true }, faceLulu: false });
        rt.hot({ id: "visit", x: -3.6, z: 0.35, r: 1.2, who: "visitor", label: `${vis.emoji || "🪑"} Visiting: ${vis.name}`, action: rt => visit(rt, vis) });
    }
    // 🪑 seats (features/usables): the yard's bench beside Sal, the far mess table's bench — two
    //  players inside (slice 3) sit together; a friend's screen sees her sitting (together's pose bits)
    if (ctx.usables && ctx.usables.attach) {
        const seat = (id, x, z, sx, sz, ry, what = "bench", c = null) => ctx.usables.attach(rt, { id, kind: "sit", what, x, z, r: 0.6, seat: { x: sx, z: sz, ry }, col: c });
        seat("yardBench0", 6.1, 8.0, 6.85, 8.05, Math.PI, "bench", "bench"); seat("yardBench1", 9.1, 8.0, 8.35, 8.05, Math.PI, "bench", "bench");   // (from the bench's ends: Sal's ✋ is the middle)
        seat("messBench0", 8.4, -6.0, 8.4, -5.38, 0); seat("messBench1", 9.6, -6.0, 9.6, -5.38, 0);
    }

    // ambient: the tower's searchlight sweeps, Pinsky counts under his breath, the press thumps
    rt.every(14, 26, rt => { if (!rt.busy) rt.bubble(pick(["*a whistle somewhere*", "\"…yard closes in ten!\"", "*the press goes THUMP*", "\"Bruck — mail's at count.\""]), rt.headOf("pinsky"), 2.6); });
}

/** The other players in the camp (slice 3): a line when someone walks in (once each), and "walking the lap with …" when
 *  another player keeps pace with her on her lap. Words only — nothing they do changes her day. */
const COMPANY = { seen: new Set(), lapWith: null };
export const company = () => ({ seen: [...COMPANY.seen], lapWith: COMPANY.lapWith });
function yardCompany(rt, t) {
    const T_ = ctx.together;
    if (!T_ || !T_.mates || rt.busy) return;
    let list = [];
    try { list = T_.mates() || []; } catch (e) { return; }
    const L = rt.lulu.obj.position;
    for (const m of list) if (!COMPANY.seen.has(m.uid)) {
        COMPANY.seen.add(m.uid);
        note("company", { uid: m.uid, name: m.name });
        rt.bubble(pick(LINES.newFace).replace("{n}", m.name || "someone"), rt.headOf("pinsky"), 3);
    }
    if (t.lap && !COMPANY.lapWith) {
        const m = list.find(q => Math.hypot(q.x - L.x, q.z - L.z) < 2.2);
        if (m) { COMPANY.lapWith = m.name || "a friend"; note("lapWith", { uid: m.uid, name: m.name }); rt.bubble(pick(LINES.lapWith).replace("{n}", COMPANY.lapWith), rt.lulu.obj, 2.6); }
    }
    if (!t.lap) COMPANY.lapWith = null;
}

async function visit(rt, v) {
    const t = T(); if (!t) return;
    const S_ = { person: rt.byId.visitor, emoji: v.emoji || "🪑", color: v.color || "#6a1b9a" };
    if (holyNow()) return rt.say(v.name, restWord("Gut Shabbos, sweetheart. We'll talk after."), S_);
    let lines = [];
    try { lines = (v.lines ? v.lines(JSON.parse(JSON.stringify(t))) : []) || []; } catch (e) { lines = []; }
    if (!lines.length) lines = ["You look thin. They feed you here? I brought nothing — they took it at the gate."];
    t.visits = t.visits || {};
    const again = t.visits[v.id] === t.day;
    t.visits[v.id] = t.day; saveSoon();
    note("visit", { id: v.id, again });
    for (const l of (again ? lines.slice(-1) : lines).slice(0, 4)) await rt.say(v.name, String(l).slice(0, 240), S_);
}

const slotIs = id => { const t = T(); return !!(t && R.slotOf(t).id === id); };
async function count(rt) {
    const P = rt.byId.pinsky;
    await rt.walkTo(-6.0, -4.1, 2.5);
    tone(880, 0.07, "square", 0.06);
    await doSlot(rt, "count", { who: "CO Pinsky", text: pick(LINES.count), opts: { emoji: "👮", color: "#455a64", person: P } });
}
async function meal(rt, i) {
    sfx.click && sfx.click();
    const r = await doSlot(rt, R.slotOf(T()).id, { text: pick(LINES.meal), opts: { emoji: "🍽️" } });
    if (r.ok && i === 0) await bond(rt, "marty", 1, "meal");          // (Marty's table)
}
async function work(rt) {
    for (let k = 0; k < 3; k++) { tone(140, 0.12, "sawtooth", 0.08, 90); await new Promise(r => setTimeout(r, 160)); }
    const r = await doSlot(rt, "work", { text: pick(LINES.work), opts: { emoji: "🧺" } });
    if (r.ok) await bond(rt, "hershy", 1, "work");                     // (Hershy works the next machine)
}
async function sleep(rt) {
    await doSlot(rt, "lights", { text: pick(LINES.lights), opts: { emoji: "🌙" } });
}
async function yardStart(rt) {
    const t = T(); if (!t) return;
    if (!slotIs("yard")) return rt.say("Lulu", t.lap ? "Halfway." : "Nice track. Yard time's later.", { emoji: "🏃" });
    if (t.lap && t.lap.half) return yardDone(rt);
    if (t.lap) return rt.say("Lulu", "To the far fence first. By the tower.", { emoji: "🏃" });
    t.lap = { half: false }; chipShow(true); note("lap", { phase: "start" });
    return rt.say("Lulu", "One lap: the far fence by the tower, then back here.", { emoji: "🏃" });
}
async function yardDone(rt) {
    const t = T(); if (!t) return;
    t.lap = null;
    note("lap", { phase: "done" });
    const r = await doSlot(rt, "yard", { text: COMPANY.lapWith ? LINES.lapDone(COMPANY.lapWith) : pick(LINES.yard), opts: { emoji: "🏃" } });
    if (r.ok) await bond(rt, "sal", 1, "lap");                         // (Sal counts the laps from his bench)
}
/** The first arrival: through the arch, the wand, the welcome. Then the day starts. */
async function search(rt) {
    const t = T(); if (!t || t.searched) return;
    t.searched = true;
    rt.busy = true;
    try {
        await rt.walkTo(-1.0, 6.9, 2.5);
        await rt.walkTo(-1.0, 5.4, 2.5);
        tone(1320, 0.25, "square", 0.08); tone(1320, 0.25, "square", 0.08, 0, 0.32);
        await rt.say("CO Dunst", pick(LINES.search), { emoji: "👮", color: "#455a64", person: rt.byId.dunst });
        await rt.say("CO Dunst", LINES.welcome, { emoji: "👮", color: "#455a64", person: rt.byId.dunst });
    } finally { rt.busy = false; }
    chipShow(true);
}

export const CAMP = defineInterior({
    id: "fedprison", name: NAME.full, short: NAME.short, emoji: "🏛️", title: "🏛️ SHLUFY PINES FEDERAL CAMP", tagline: "\"Club Fed\" · a real bed · no early checkout",
    model: "fedprison_kit", models: ["copPerson", "npcMan", "npcWoman"], music: "../prison.mp3",
    light: "indoor", sky: "#cfe3ef", ceil: 3.4,
    bounds: { x0: X0 + 0.35, x1: X1 - 0.35, z0: Z0 + 0.4, z1: Z1 - 0.4 },
    cam: { dist: 7.0, height: 4.6 },
    sharedLife: false,
    noWalkOut: true,
    /** LOCKED while she's serving (interiors/engine.js asks before "Head back outside?"). */
    locked: () => !!T(),
    onLocked: rt => rt.say("Lulu", pick(["There's no 'leave' here. There's the gate. The gate has opinions.", "Out? Not till my time's done. Or shorter. There are ways."]), { emoji: "🔒" }),
    build(rt) { build(rt); },
    tick(rt) {
        const t = T();
        if (!rt.ready || !t) return;
        if (!rt.fpCam) { rt.fpCam = true; if (ctx.cam && ctx.cam.free && rt.orbitOn && rt.orbitOn()) ctx.cam.free.pitch = Math.min(ctx.cam.free.pitch || 0.4, 0.42); }
        if (!t.searched && !rt.busy && !ctx.dialogOpen) { search(rt); return; }
        chipShow(true);
        // 🧑‍🤝‍🧑 other players inside (slice 3): a line when someone new walks in, and the lap walked side by side
        yardCompany(rt, t);
        // the yard lap: touch the far fence, then the start post again
        if (t.lap && !t.lap.half) {
            const L = rt.lulu.obj.position;
            if (Math.hypot(L.x - LAP.far.x, L.z - LAP.far.z) < LAP.r) { t.lap.half = true; chipShow(true); tone(660, 0.08, "triangle", 0.08, 990); note("lap", { phase: "half" }); }
        }
    },
    dispose() { chipShow(false); },
});
