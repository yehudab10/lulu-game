// features/careers/kollege/room.js — 🎓 the Kollege's HALL: one room on the interiors engine, built from boxes (no Blender
// set — like storefronts/room.js): the Registrar's counter by the door (her clock says 4:07), the course catalogue on the
// wall, and THE LECTURE ROOM — three rows of bench desks either side of an aisle, a chalkboard with a pull-down projector
// screen over it, a lectern, the front table with the toy bin. The classmates are seated when she walks in; the professor
// only comes out for a class (klass.js). Everything drawn on the screen / the board is a canvas this file owns.
import * as THREE from "three";
import { models } from "../../../models.js";
import { defineInterior } from "../../interiors/engine.js";
import { canvasPlane } from "../../interiors/fx.js";
import { bakeBoxes } from "../../interiors/dress.js";
import { MATES, L } from "./data.js";
import { SWITCH } from "../data.js";

export const ROOM_ID = "kollege";
export const W = 12, D = 12, WALL = 3.7;
/** Where things are (metres; the door on −z, the board on +z). */
export const AT = {
    // (ci/polish4: the doorway is left of the middle, a step right of the Registrar's counter (outside her ✋) — at x 0 the Learning Lab's trampoline,
    //  gate and rug stood right at the lens in every first frame; from here she looks up the rows at the board)
    door: { x: -1.7, z: -5.4 }, inYaw: -0.4, inYawUp: -1.0,      // (upright the lens is narrow: she comes in turned further toward the counter + its sign)
    registrar: { x: -5.25, z: -3.9, ry: Math.PI / 2 }, counter: { x: -3.55, z: -3.9 },
    seat: { x: -1.5, z: 0.2 }, aisle: { x: -0.55, z: 0.2 },
    rows: [2.0, 0.2, -1.3],          // (the last one: room behind it for her to walk to the Learning Lab's gate, Mrs. Adler and her job)
    cols: [-3.9, -2.7, -1.5, 1.5, 2.7, 3.9],
    // the classmates' seats (row index, column index) — Mendy in the front row by the aisle
    mates: [[0, 3], [0, 1], [0, 5], [1, 0], [1, 4], [2, 3], [2, 1]],
    prof: { x: 2.7, z: 4.95, ry: Math.PI }, lectern: { x: 3.55, z: 4.55 },
    boardStand: { x: -1.35, z: 5.2 }, board: { x: 0, y: 2.1, z: 5.86, w: 7.2, h: 2.4 },
    table: { x: -1.9, z: 4.1 }, tableHer: { x: -1.9, z: 3.35 }, tableMate: { x: -1.9, z: 4.95 },
    // the skills corner (front left): the practice dummy on his stool, the stand with the dial + his chart, where she stands
    dummy: { x: -4.7, z: 4.85, ry: Math.PI - 0.55 }, pollak: { x: -2.85, z: 5.3 }, dial: { x: -4.1, z: 5.6, ry: Math.PI }, dummyHer: { x: -3.55, z: 4.95 }, chartHer: { x: -3.55, z: 5.42 },
    // THE LEARNING LAB: the corner right of the door (x 1.3 … 5.8, z −5.5 … −2.5) — a rug, a trampoline, the toy shelf,
    // a small table, the supervisor's very small chair; the waiting bench along the wall is where a parent hovers
    lab: { x: 3.3, z: -3.9 }, rug: { x: 3.1, z: -3.85, r: 1.35 }, tramp: { x: 1.95, z: -4.75 }, shelf: { x: 3.5, z: -5.45 },
    superSeat: { x: 4.75, z: -4.85, ry: -0.5 }, superTalk: { x: 4.0, z: -4.2 },
    parentSeat: { x: 5.42, z: -3.2, ry: -Math.PI / 2 }, sibling: { x: 5.0, z: -2.75, ry: -2.2 },
    kid: { x: 3.1, z: -3.75 }, her: { x: 2.55, z: -3.15 }, smallChair: { x: 3.95, z: -4.55 },
};
const MODEL = { woman: "npcWoman", man: "npcMan", kid: "npcKid" };
/** A seated classmate's lift: the figure lowers itself 0.35 m to sit, which puts its hips on the bench (0.46 m). */
export const SEAT_Y = 0.02;

function roomKit() {
    const g = new THREE.Group(); g.name = "KollegeRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(AT.door.x, 0, AT.door.z); g.add(d);
    // (ci/polish4: she comes in turned a little away from the Learning Lab — the camera behind her looks up the rows at the
    //  board with the Registrar on the right; straight up the room the sideways lens still caught the trampoline + the gate)
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(AT.door.x, 0, AT.door.z + 0.9); l.rotation.y = AT.inYaw; g.add(l);
    return g;
}
models.kollege_roomkit = models.kollege_roomkit || roomKit();

// ── what's on the screen / the board ──
const INK = "#2B2440", BAR = "#7A1F2B", GOLD = "#E9C46A";
function doodle(g, kind, x, y, s) {
    g.save(); g.translate(x, y); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = s * 0.06;
    if (kind === "soup") {
        // a bowl of alphabet soup
        g.fillStyle = "#F4A261"; g.beginPath(); g.ellipse(0, 0, s * 0.5, s * 0.2, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#3D5A80"; g.beginPath(); g.moveTo(-s * 0.52, 0); g.quadraticCurveTo(0, s * 0.7, s * 0.52, 0); g.closePath(); g.fill();
        g.fillStyle = "#FFF8E7"; g.font = `900 ${s * 0.17}px Fredoka, Arial, sans-serif`; g.textAlign = "center";
        [["B", -0.28, 0.02], ["T", -0.08, -0.04], ["D", 0.12, 0.05], ["R", 0.3, -0.02], ["A", 0.0, 0.09]].forEach(([c, a, b]) => g.fillText(c, a * s, b * s + s * 0.05));
        g.strokeStyle = "#B0B8C4"; g.beginPath(); g.moveTo(s * 0.2, -s * 0.1); g.lineTo(s * 0.55, -s * 0.55); g.stroke();
    } else if (kind === "graph" || kind === "axes" || kind === "phase") {
        g.strokeStyle = INK; g.beginPath(); g.moveTo(-s * 0.45, -s * 0.45); g.lineTo(-s * 0.45, s * 0.4); g.lineTo(s * 0.5, s * 0.4); g.stroke();
        if (kind === "axes") { g.fillStyle = BAR; g.font = `900 ${s * 0.2}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.fillText("Y", -s * 0.6, -s * 0.3); g.fillText("X", s * 0.45, s * 0.62); g.fillStyle = "#9AA0AA"; g.fillText("Z?", s * 0.2, -s * 0.2); }
        else {
            g.strokeStyle = "#2A9D8F"; g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(-s * 0.35, s * 0.25); g.lineTo(-s * 0.1, s * 0.1); g.lineTo(s * 0.12, -s * 0.12); g.lineTo(s * 0.4, -s * 0.38); g.stroke();
            if (kind === "phase") { g.strokeStyle = BAR; g.lineWidth = s * 0.04; g.setLineDash([s * 0.08, s * 0.07]); g.beginPath(); g.moveTo(0, -s * 0.5); g.lineTo(0, s * 0.4); g.stroke(); }
        }
    } else if (kind === "star") {
        g.fillStyle = GOLD; g.strokeStyle = "#B8862B"; g.beginPath();
        for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.22 : s * 0.5, a = -Math.PI / 2 + i * Math.PI / 5; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
        g.closePath(); g.fill(); g.stroke();
    } else if (kind === "box") {
        g.fillStyle = "#C89B6D"; g.strokeStyle = "#8A6642"; g.fillRect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.6); g.strokeRect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.6);
        g.beginPath(); g.moveTo(-s * 0.4, -s * 0.2); g.lineTo(-s * 0.55, -s * 0.45); g.moveTo(s * 0.4, -s * 0.2); g.lineTo(s * 0.55, -s * 0.45); g.stroke();
    } else if (kind === "heart") {
        g.fillStyle = "#E76F51"; g.beginPath(); g.moveTo(0, s * 0.4); g.bezierCurveTo(-s * 0.7, -s * 0.1, -s * 0.3, -s * 0.55, 0, -s * 0.2); g.bezierCurveTo(s * 0.3, -s * 0.55, s * 0.7, -s * 0.1, 0, s * 0.4); g.fill();
    } else if (kind === "dont") {
        g.strokeStyle = "#D62828"; g.lineWidth = s * 0.12; g.beginPath(); g.arc(0, 0, s * 0.42, 0, Math.PI * 2); g.moveTo(-s * 0.3, -s * 0.3); g.lineTo(s * 0.3, s * 0.3); g.stroke();
    } else if (kind === "kugel") {
        g.fillStyle = "#B0B8C4"; g.fillRect(-s * 0.5, 0, s, s * 0.3); g.fillStyle = "#E9B44C"; g.beginPath(); g.ellipse(0, 0, s * 0.46, s * 0.16, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#C98A2B"; g.lineWidth = s * 0.03; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * s * 0.15 - s * 0.1, -s * 0.08); g.lineTo(i * s * 0.15 + s * 0.1, s * 0.08); g.stroke(); }
    } else if (kind === "lock") {
        g.strokeStyle = "#6C757D"; g.lineWidth = s * 0.1; g.beginPath(); g.arc(0, -s * 0.12, s * 0.22, Math.PI, 0); g.stroke();
        g.fillStyle = GOLD; g.fillRect(-s * 0.34, -s * 0.12, s * 0.68, s * 0.5);
    }
    g.restore();
}
/** One projector slide: the title bar, the bullets he reads, a piece of clip art, the footer. */
export function drawSlide(g, w, h, s) {
    g.fillStyle = "#FBF7EC"; g.fillRect(0, 0, w, h);
    if (!s) { g.fillStyle = "#9AA0AA"; g.font = `700 ${h * 0.07}px Fredoka, Arial, sans-serif`; g.textAlign = "center"; g.fillText("NO SIGNAL", w / 2, h / 2); return; }
    g.fillStyle = s.cover ? "#2B2440" : BAR; g.fillRect(0, 0, w, h * (s.cover ? 1 : 0.2));
    g.fillStyle = "#FFF8E7"; g.textAlign = "left"; g.textBaseline = "middle";
    if (s.cover) {
        g.textAlign = "center";
        g.fillStyle = GOLD; g.font = `900 ${h * 0.09}px Fredoka, Arial, sans-serif`; g.fillText(s.code, w / 2, h * 0.24);
        g.fillStyle = "#FFF8E7"; let fs = h * 0.15; g.font = `900 ${fs}px Fredoka, Arial, sans-serif`;
        while (g.measureText(s.title).width > w * 0.9 && fs > 20) { fs *= 0.94; g.font = `900 ${fs}px Fredoka, Arial, sans-serif`; }
        g.fillText(s.title, w / 2, h * 0.47);
        g.fillStyle = "#C9C3D6"; g.font = `600 ${h * 0.052}px Fredoka, Arial, sans-serif`; g.fillText(s.by, w / 2, h * 0.7);
        g.fillStyle = "#8E86A3"; g.font = `600 ${h * 0.042}px Fredoka, Arial, sans-serif`; g.fillText("BROOKLYN KOLLEGE OF KNOWLEDGE · Lux et Rugelach", w / 2, h * 0.9);
        return;
    }
    let fs = h * 0.115; g.font = `900 ${fs}px Fredoka, Arial, sans-serif`;
    while (g.measureText(s.title).width > w * 0.9 && fs > 20) { fs *= 0.94; g.font = `900 ${fs}px Fredoka, Arial, sans-serif`; }
    g.fillText(s.title, w * 0.045, h * 0.105);
    const tw = s.doodle ? w * 0.63 : w * 0.9;
    g.fillStyle = INK;
    s.lines.forEach((t, i) => {
        let f = h * 0.088; g.font = `700 ${f}px Fredoka, Arial, sans-serif`;
        while (g.measureText(t).width > tw - w * 0.06 && f > 14) { f *= 0.95; g.font = `700 ${f}px Fredoka, Arial, sans-serif`; }
        const y = h * (0.34 + i * 0.135);
        g.fillStyle = BAR; g.beginPath(); g.arc(w * 0.06, y, h * 0.014, 0, Math.PI * 2); g.fill();
        g.fillStyle = INK; g.fillText(t, w * 0.09, y);
    });
    if (s.doodle) doodle(g, s.doodle, w * 0.82, h * 0.55, h * 0.36);
    g.fillStyle = "#9A93AD"; g.font = `600 ${h * 0.04}px Fredoka, Arial, sans-serif`; g.textAlign = "right";
    g.fillText(`slide ${s.n} of ${s.of + 6} · do not photograph`, w * 0.97, h * 0.945);
}
/** Where the graph sits on the chalkboard's canvas (0 … 1 across): klass.js stands her at the dot she's plotting. */
export const GRAPH = { x0: 0.37, x1: 0.61 };
/** The chalkboard: empty (an old half-wiped lesson), or the graph she's plotting. st = { title, days, max, dots: [{ v, ok }] } */
/** The big dial on the stand: a white face, ticks, a red needle at v (0…1); `read` is written under the pin once she's read it. */
export function drawDial(g, w, h, v, read) {
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = w * 0.47;
    g.fillStyle = "#8A93A0"; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#FFFDF5"; g.beginPath(); g.arc(cx, cy, R * 0.9, 0, Math.PI * 2); g.fill();
    const A0 = Math.PI * 0.75, A1 = Math.PI * 2.25;
    g.strokeStyle = INK; g.lineCap = "round";
    for (let i = 0; i <= 30; i++) { const a = A0 + (A1 - A0) * i / 30, big = i % 5 === 0, r0 = R * (big ? 0.68 : 0.76), r1 = R * 0.84; g.lineWidth = w * (big ? 0.014 : 0.007); g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
    g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${w * 0.07}px Fredoka, Arial, sans-serif`;
    [0, 60, 120, 180, 240, 300].forEach((n, i) => { const a = A0 + (A1 - A0) * i / 5; g.fillText(String(n), cx + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.55); });
    // (ci/polish4: the reading on a little white plate of its own, low on the face — it was printed over the 300)
    if (read) {
        g.font = `900 ${w * 0.12}px Fredoka, Arial, sans-serif`;
        const tw = g.measureText(read).width + w * 0.06, th = w * 0.15, ty = cy + R * 0.5;
        g.fillStyle = "#FFFDF5"; g.strokeStyle = "#1F4E8C"; g.lineWidth = w * 0.012;
        g.beginPath(); g.roundRect ? g.roundRect(cx - tw / 2, ty - th / 2, tw, th, th * 0.3) : g.rect(cx - tw / 2, ty - th / 2, tw, th); g.fill(); g.stroke();
        g.fillStyle = "#1F4E8C"; g.fillText(read, cx, ty + w * 0.005);
    }
    const a = A0 + (A1 - A0) * Math.max(0, Math.min(1, v));
    g.strokeStyle = "#D62828"; g.lineWidth = w * 0.022; g.beginPath(); g.moveTo(cx - Math.cos(a) * R * 0.12, cy - Math.sin(a) * R * 0.12); g.lineTo(cx + Math.cos(a) * R * 0.74, cy + Math.sin(a) * R * 0.74); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, w * 0.035, 0, Math.PI * 2); g.fill();
}
/** His chart: a clipboard page with ruled rows; `rows` are what she has written (her blue pen). */
export function drawChart(g, w, h, rows) {
    g.fillStyle = "#8D6E4B"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#FFFDF5"; g.fillRect(w * 0.06, h * 0.07, w * 0.88, h * 0.88);
    g.fillStyle = "#B0B8C4"; g.fillRect(w * 0.36, 0, w * 0.28, h * 0.09);
    g.fillStyle = BAR; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `900 ${h * 0.07}px Fredoka, Arial, sans-serif`; g.fillText("CHART · MR. FELT", w * 0.11, h * 0.16);
    g.fillStyle = "#8A8296"; g.font = `700 ${h * 0.045}px Fredoka, Arial, sans-serif`; g.fillText("TIME      WHAT      WHO", w * 0.11, h * 0.25);
    g.strokeStyle = "#D9D4C7"; g.lineWidth = h * 0.006;
    for (let k = 0; k < 6; k++) { const y = h * (0.36 + k * 0.1); g.beginPath(); g.moveTo(w * 0.1, y); g.lineTo(w * 0.9, y); g.stroke(); }
    g.fillStyle = "#1F4E8C"; g.font = `italic 700 ${h * 0.085}px Georgia, 'Times New Roman', serif`;
    rows.forEach((t, k) => g.fillText(t, w * 0.12, h * (0.32 + k * 0.1)));
}
export function drawBoard(g, w, h, st) {
    g.fillStyle = "#234A3C"; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 9; i++) g.fillRect((i * 173) % w, (i * 97) % h, w * 0.22, h * 0.07);
    const chalk = "#F3F0E4";
    g.lineCap = "round"; g.textBaseline = "middle";
    if (!st) {
        g.fillStyle = "rgba(243,240,228,0.5)"; g.font = `700 ${h * 0.09}px Fredoka, Arial, sans-serif`; g.textAlign = "left";
        g.fillText("DO NOT ERASE", w * 0.05, h * 0.14); g.fillText("(since 2009)", w * 0.05, h * 0.26);
        return;
    }
    // (the graph is drawn where she stands, not across the whole board: canvas 0.30 … 0.60 = the two metres to her left)
    g.fillStyle = "rgba(243,240,228,0.35)"; g.font = `700 ${h * 0.06}px Fredoka, Arial, sans-serif`; g.textAlign = "left"; g.fillText("DO NOT ERASE", w * 0.04, h * 0.1);
    const x0 = w * GRAPH.x0, x1 = w * GRAPH.x1, y0 = h * 0.8, y1 = h * 0.24;
    g.strokeStyle = chalk; g.lineWidth = h * 0.014; g.beginPath(); g.moveTo(x0, y1 - h * 0.04); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
    g.fillStyle = chalk; g.textAlign = "center"; g.font = `800 ${h * 0.075}px Fredoka, Arial, sans-serif`;
    g.fillText(st.title, (x0 + x1) / 2, h * 0.1);
    g.font = `700 ${h * 0.055}px Fredoka, Arial, sans-serif`;
    const X = i => x0 + (x1 - x0) * (i + 0.5) / st.days.length, Y = v => y0 + (y1 - y0) * v / st.max;
    st.days.forEach((d, i) => g.fillText(d, X(i), y0 + h * 0.07));
    g.textAlign = "right"; for (let v = 0; v <= st.max; v += 2) { g.fillText(String(v), x0 - w * 0.012, Y(v)); g.fillRect(x0 - w * 0.006, Y(v) - 2, w * 0.012, 4); }
    // her dots (a miss is a pale ✗, then the right one is put in dashed) and the line through the right ones
    const pts = [];
    (st.dots || []).forEach((d, i) => {
        if (!d) return;
        if (d.miss != null) { g.strokeStyle = "rgba(255,160,150,0.9)"; g.lineWidth = h * 0.012; const x = X(i), y = Y(d.miss), r = h * 0.03; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); }
        if (d.v != null) pts.push([X(i), Y(d.v), d.ok]);
    });
    if (pts.length > 1) { g.strokeStyle = "#FFE08A"; g.lineWidth = h * 0.016; g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke(); }
    for (const [x, y, ok] of pts) { g.fillStyle = ok ? "#FFE08A" : "rgba(243,240,228,0.75)"; g.beginPath(); g.arc(x, y, h * 0.028, 0, Math.PI * 2); g.fill(); }
}

function build(rt) {
    const mats = new Map();
    const M = c => mats.get(c) || (mats.set(c, rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }))), mats.get(c));
    const groups = new Map(); let grp = "shell";
    const box = (c, x0, x1, y0, y1, z0, z1) => {
        const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), typeof c === "string" ? M(c) : c);
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); rt.add(m);
        if (typeof c === "string") { if (!groups.has(grp)) groups.set(grp, []); groups.get(grp).push(m); }
        return m;
    };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.5 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const WALLC = "#EFE6D2", WAIN = "#7A5A40", WOOD = "#9B7653", WOOD_D = "#6E4F35", TRIM = "#7A1F2B";
    // floor (a parquet check), the walls with a wainscot and a maroon rail, the door wall either side of the door
    const tile = canvasPlane(rt.set, 2, 2, (g, w) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? "#B88A5E" : "#A97C52"; g.fillRect(i * s, j * s, s, s); g.strokeStyle = "rgba(60,40,20,0.25)"; g.strokeRect(i * s, j * s, s, s); } }, { px: 128 });
    const ft = tile.mesh.material.map; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(W / 2, D / 2);
    box(rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", map: ft, roughness: 0.85 })), -W / 2, W / 2, -0.06, 0, -D / 2, D / 2);
    box(WALLC, -W / 2, W / 2, 0, WALL, D / 2, D / 2 + 0.14);
    box(WALLC, -W / 2 - 0.14, -W / 2, 0, WALL, -D / 2, D / 2);
    box(WALLC, W / 2, W / 2 + 0.14, 0, WALL, -D / 2, D / 2);
    box(WAIN, -W / 2, W / 2, 0, 1.0, D / 2 - 0.04, D / 2 + 0.02);
    box(WAIN, -W / 2 - 0.02, -W / 2 + 0.04, 0, 1.0, -D / 2, D / 2); box(WAIN, W / 2 - 0.04, W / 2 + 0.02, 0, 1.0, -D / 2, D / 2);
    box(TRIM, -W / 2, W / 2, 1.0, 1.07, D / 2 - 0.06, D / 2 + 0.02);
    box(TRIM, -W / 2 - 0.02, -W / 2 + 0.06, 1.0, 1.07, -D / 2, D / 2); box(TRIM, W / 2 - 0.06, W / 2 + 0.02, 1.0, 1.07, -D / 2, D / 2);
    box(WAIN, -W / 2, AT.door.x - 0.8, 0, 0.7, -D / 2 - 0.06, -D / 2 + 0.06); box(WAIN, AT.door.x + 0.8, W / 2, 0, 0.7, -D / 2 - 0.06, -D / 2 + 0.06);
    col("back", -W, W, D / 2 - 0.25, D / 2 + 1);
    col("f1", -W, AT.door.x - 0.8, -D / 2 - 1, -D / 2 + 0.12); col("f2", AT.door.x + 0.8, W, -D / 2 - 1, -D / 2 + 0.12);

    // ── the Registrar's counter (left of the door), her sign, the clock that says 4:07 ──
    grp = "counter";
    // (ci/polish4: a real counter, not a plank — a kick-plate, three inset panels on its face, a top that overhangs with a
    //  maroon trim under it, a brass bell and a cup of pens beside her forms)
    box(WOOD_D, -4.5, -3.95, 0, 1.05, -5.2, -2.6); box(WOOD, -4.6, -3.82, 1.05, 1.11, -5.3, -2.5);
    box("#4A3424", -3.97, -3.92, 0, 0.12, -5.2, -2.6);                                        // the kick-plate
    box(TRIM, -3.94, -3.9, 0.95, 1.02, -5.25, -2.55);                                        // the trim under the top
    for (const z0 of [-5.08, -4.2, -3.32]) box(WOOD, -3.95, -3.91, 0.24, 0.86, z0, z0 + 0.72);         // the face's three panels
    box(GOLD, -4.12, -4.0, 1.11, 1.125, -3.62, -3.5);                                         // the bell's base
    box("#6E4F35", -4.4, -4.3, 1.11, 1.24, -2.9, -2.8);                                       // the pen cup
    box("#1F4E8C", -4.36, -4.35, 1.2, 1.33, -2.86, -2.85); box("#D62828", -4.34, -4.33, 1.2, 1.31, -2.84, -2.83);
    box("#C9C1AE", -4.3, -4.0, 1.1, 1.13, -4.9, -4.4);                         // a stack of forms
    box("#3A6B8C", -4.28, -4.05, 1.1, 1.22, -3.3, -3.05);                       // the "TAKE A NUMBER" box (there are no numbers)
    col("counter", -4.65, -3.8, -5.35, -2.45);
    { const bell = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.055, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), rt.own(new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.3, metalness: 0.7 })));
      bell.position.set(-4.06, 1.125, -3.56); rt.add(bell);
      const knob = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 6)), bell.material); knob.position.set(-4.06, 1.19, -3.56); rt.add(knob); }
    const sign = canvasPlane(rt.set, 2.0, 0.48, (g, w, h) => { g.fillStyle = TRIM; g.fillRect(0, 0, w, h); g.strokeStyle = GOLD; g.lineWidth = h * 0.06; g.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h - h * 0.16); g.fillStyle = "#FFF3D0"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${h * 0.4}px Georgia, serif`; g.fillText("REGISTRAR", w / 2, h * 0.42); g.font = `600 ${h * 0.17}px Georgia, serif`; g.fillText("open since 4:07", w / 2, h * 0.76); }, { px: 512 });
    // (ci/polish4: smaller, lower, a step toward the room — sideways, the first frame cut it under the 📱 button at the top right)
    sign.mesh.position.set(-W / 2 + 0.03, 2.42, -3.2); sign.mesh.rotation.y = Math.PI / 2; rt.add(sign.mesh);
    const clock = canvasPlane(rt.set, 0.7, 0.7, (g, w) => {
        g.clearRect(0, 0, w, w); g.fillStyle = "#FFFDF5"; g.beginPath(); g.arc(w / 2, w / 2, w * 0.46, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#3A2E26"; g.lineWidth = w * 0.05; g.stroke();
        g.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = w * 0.02; g.beginPath(); g.moveTo(w / 2 + Math.sin(a) * w * 0.38, w / 2 - Math.cos(a) * w * 0.38); g.lineTo(w / 2 + Math.sin(a) * w * 0.42, w / 2 - Math.cos(a) * w * 0.42); g.stroke(); }
        const hand = (a, len, lw) => { g.lineWidth = lw; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + Math.sin(a) * len, w / 2 - Math.cos(a) * len); g.stroke(); };
        hand((4 + 7 / 60) * Math.PI / 6, w * 0.24, w * 0.045); hand(7 * Math.PI / 30, w * 0.36, w * 0.03);
    }, { px: 256 });
    clock.mesh.material.transparent = true;
    clock.mesh.name = "KollegeClock";      // (features/alive hangs no second one beside it, with another time)
    clock.mesh.position.set(-W / 2 + 0.03, 2.75, -1.85); clock.mesh.rotation.y = Math.PI / 2; rt.add(clock.mesh);
    // the course catalogue, pinned to a cork board on the Registrar's wall ("The catalogue's on the wall"), between her clock
    // and the first window (ci/polish4: on the right wall by the Learning Lab its lines ran through the heads of the parent
    // and the brother on the waiting bench in every session shot)
    const cat = canvasPlane(rt.set, 1.65, 1.12, (g, w, h) => {
        g.fillStyle = "#B98B58"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6E4F35"; g.lineWidth = h * 0.04; g.strokeRect(0, 0, w, h);
        g.fillStyle = "#FFFDF5"; g.fillRect(w * 0.07, h * 0.08, w * 0.86, h * 0.84);
        g.fillStyle = TRIM; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${h * 0.085}px Georgia, serif`; g.fillText("COURSE CATALOGUE", w / 2, h * 0.17);
        g.textAlign = "left"; g.fillStyle = INK;
        L.catalog.forEach((t, i) => { g.font = `${i ? 600 : 800} ${h * 0.058}px Fredoka, Arial, sans-serif`; g.fillStyle = i ? INK : "#8A8296"; g.fillText(t, w * 0.11, h * (0.29 + i * 0.083)); });
        g.fillStyle = "#D62828"; for (const [x, y] of [[0.1, 0.1], [0.9, 0.1]]) { g.beginPath(); g.arc(w * x, h * y, h * 0.022, 0, Math.PI * 2); g.fill(); }
    }, { px: 768 });
    cat.mesh.position.set(-W / 2 + 0.03, 1.95, -0.55); cat.mesh.rotation.y = Math.PI / 2; rt.add(cat.mesh); rt.data.catalogue = cat.mesh;
    // …and by the Lab, where it hung: the children's drawings on a cork board — pictures, not words, behind the family
    const art = canvasPlane(rt.set, 1.9, 1.15, (g, w, h) => {
        g.fillStyle = "#B98B58"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6E4F35"; g.lineWidth = h * 0.04; g.strokeRect(0, 0, w, h);
        const sheet = (x, y, sw, sh, r, draw) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = "#FFFDF5"; g.fillRect(-sw / 2, -sh / 2, sw, sh); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = h * 0.022; draw(sw, sh); g.fillStyle = "#D62828"; g.beginPath(); g.arc(0, -sh / 2 + h * 0.03, h * 0.018, 0, Math.PI * 2); g.fill(); g.restore(); };
        sheet(w * 0.2, h * 0.3, w * 0.28, h * 0.4, -0.06, (sw, sh) => { g.fillStyle = "#FFC93C"; g.beginPath(); g.arc(0, 0, sh * 0.2, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#FFC93C"; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * sh * 0.28, Math.sin(a) * sh * 0.28); g.lineTo(Math.cos(a) * sh * 0.4, Math.sin(a) * sh * 0.4); g.stroke(); } });
        sheet(w * 0.52, h * 0.33, w * 0.3, h * 0.42, 0.05, (sw, sh) => { g.fillStyle = "#E76F51"; g.fillRect(-sw * 0.28, -sh * 0.02, sw * 0.56, sh * 0.32); g.fillStyle = "#264653"; g.beginPath(); g.moveTo(-sw * 0.34, 0); g.lineTo(0, -sh * 0.3); g.lineTo(sw * 0.34, 0); g.fill(); g.fillStyle = "#FFC93C"; g.fillRect(-sw * 0.06, sh * 0.12, sw * 0.12, sh * 0.18); });
        sheet(w * 0.82, h * 0.3, w * 0.26, h * 0.38, -0.04, (sw, sh) => { for (const [c, r] of [["#E63946", 0.38], ["#F4A261", 0.31], ["#FFC93C", 0.24], ["#2A9D8F", 0.17], ["#457B9D", 0.1]]) { g.strokeStyle = c; g.beginPath(); g.arc(0, sh * 0.22, sw * r, Math.PI, 0); g.stroke(); } });
        sheet(w * 0.33, h * 0.75, w * 0.32, h * 0.36, 0.07, (sw, sh) => { g.strokeStyle = "#6D4C41"; g.beginPath(); g.ellipse(0, 0, sw * 0.24, sh * 0.14, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(sw * 0.28, -sh * 0.12, sh * 0.1, 0, Math.PI * 2); g.stroke(); for (const lx of [-0.15, -0.05, 0.08, 0.18]) { g.beginPath(); g.moveTo(sw * lx, sh * 0.1); g.lineTo(sw * lx, sh * 0.3); g.stroke(); } g.beginPath(); g.moveTo(-sw * 0.24, -sh * 0.02); g.lineTo(-sw * 0.38, -sh * 0.2); g.stroke(); });
        sheet(w * 0.7, h * 0.76, w * 0.3, h * 0.34, -0.05, (sw, sh) => { g.strokeStyle = "#2B2440"; g.beginPath(); g.moveTo(-sw * 0.38, sh * 0.15); g.lineTo(sw * 0.3, sh * 0.15); g.stroke(); g.fillStyle = "#E76F51"; g.fillRect(-sw * 0.36, -sh * 0.08, sw * 0.18, sh * 0.2); g.fillStyle = "#2A9D8F"; g.fillRect(-sw * 0.14, -sh * 0.08, sw * 0.18, sh * 0.2); g.fillStyle = "#457B9D"; g.fillRect(sw * 0.08, -sh * 0.08, sw * 0.18, sh * 0.2); });
    }, { px: 512 });
    art.mesh.position.set(W / 2 - 0.03, 1.95, -3.7); art.mesh.rotation.y = -Math.PI / 2; rt.add(art.mesh);
    // tall windows down both sides (it's an evening school: dusk outside, the street lamps on), their sills
    const win = canvasPlane(rt.set, 1.5, 2.2, (g, w, h) => {
        const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#27325E"); sky.addColorStop(0.55, "#6C5B8E"); sky.addColorStop(1, "#E7A977");
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        g.fillStyle = "#1D2440"; for (const [x, bw, bh] of [[0.02, 0.2, 0.3], [0.26, 0.16, 0.42], [0.46, 0.24, 0.26], [0.74, 0.22, 0.36]]) g.fillRect(w * x, h * (1 - bh), w * bw, h * bh);
        g.fillStyle = "#FFE08A"; for (const [x, y] of [[0.08, 0.78], [0.15, 0.86], [0.31, 0.66], [0.36, 0.8], [0.54, 0.82], [0.8, 0.72], [0.88, 0.86]]) g.fillRect(w * x, h * y, w * 0.035, h * 0.03);
        g.strokeStyle = "#F3EBDD"; g.lineWidth = w * 0.07; g.strokeRect(0, 0, w, h);
        g.lineWidth = w * 0.035; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h * 0.4); g.lineTo(w, h * 0.4); g.stroke();
    }, { px: 256 });
    for (const [x, z, ry] of [[-W / 2 + 0.03, 1.2, Math.PI / 2], [-W / 2 + 0.03, 4.0, Math.PI / 2], [W / 2 - 0.03, -0.8, -Math.PI / 2], [W / 2 - 0.03, 1.9, -Math.PI / 2], [W / 2 - 0.03, 4.4, -Math.PI / 2]]) {
        const m = win.mesh.clone(); m.position.set(x, 2.3, z); m.rotation.y = ry; rt.add(m);
    }
    // hanging lamps in two rows (the room has no ceiling to the camera: they are what fills the top of an upright picture)
    const shadeM = rt.own(new THREE.MeshStandardMaterial({ color: "#F6E7B8", emissive: "#FFD98A", emissiveIntensity: 0.9, roughness: 0.6, side: THREE.DoubleSide }));
    const cordM = rt.own(new THREE.MeshBasicMaterial({ color: "#3A2E26" }));
    // the ceiling: one-sided, facing DOWN — the class's own low shots see it; the room's play camera (above it) looks
    // straight through, as it does every room
    const ceil = canvasPlane(rt.set, 2, 2, (g, w) => { g.fillStyle = "#F4EEDF"; g.fillRect(0, 0, w, w); g.strokeStyle = "#D9CFB8"; g.lineWidth = w * 0.06; g.strokeRect(0, 0, w, w); g.strokeStyle = "#E8DFCB"; g.lineWidth = w * 0.02; g.strokeRect(w * 0.14, w * 0.14, w * 0.72, w * 0.72); }, { px: 128 });
    const ct = ceil.mesh.material.map; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(W / 2, D / 2);
    const cm = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W + 0.3, D + 0.3)), ceil.mesh.material); cm.rotation.x = Math.PI / 2; cm.position.y = WALL; rt.add(cm);
    for (const z of [-2.2, 1.0, 4.0]) for (const x of [-2.6, 2.6]) {
        const sh = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.34, 0.3, 16, 1, true)), shadeM); sh.position.set(x, 3.25, z); rt.add(sh);
        const bulb = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.08, 10, 8)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFF3C4" }))); bulb.position.set(x, 3.15, z); rt.add(bulb);
        const cord = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.012, 0.012, WALL - 3.4, 5)), cordM); cord.position.set(x, (WALL + 3.4) / 2, z); rt.add(cord);
    }
    grp = "sills";
    for (const z of [1.2, 4.0]) box("#F3EBDD", -W / 2, -W / 2 + 0.14, 1.12, 1.18, z - 0.85, z + 0.85);
    for (const z of [-0.8, 1.9, 4.4]) box("#F3EBDD", W / 2 - 0.14, W / 2, 1.12, 1.18, z - 0.85, z + 0.85);
    // either side of the board: the pennant, and the sign nobody obeys
    const pen = canvasPlane(rt.set, 1.0, 1.5, (g, w, h) => {
        g.clearRect(0, 0, w, h); g.fillStyle = TRIM; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, h); g.closePath(); g.fill();
        g.strokeStyle = GOLD; g.lineWidth = w * 0.04; g.stroke();
        g.fillStyle = "#FFF3D0"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${w * 0.34}px Georgia, serif`; g.fillText("BKK", w / 2, h * 0.2);
        g.font = `700 ${w * 0.1}px Georgia, serif`; g.fillText("Lux et", w / 2, h * 0.4); g.fillText("Rugelach", w / 2, h * 0.49);
    }, { px: 256 });
    pen.mesh.material.transparent = true; pen.mesh.position.set(4.95, 2.45, D / 2 - 0.03); pen.mesh.rotation.y = Math.PI; rt.add(pen.mesh);
    const quiet = canvasPlane(rt.set, 1.5, 0.9, (g, w, h) => {
        g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, w, h); g.strokeStyle = "#3A2E26"; g.lineWidth = h * 0.06; g.strokeRect(0, 0, w, h);
        g.fillStyle = "#3A2E26"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${h * 0.24}px Fredoka, Arial, sans-serif`; g.fillText("NO FOOD", w / 2, h * 0.24);
        g.font = `700 ${h * 0.13}px Fredoka, Arial, sans-serif`; g.fillText("in the lecture room", w / 2, h * 0.46);
        g.fillStyle = "#9A6A4A"; g.font = `700 ${h * 0.12}px Fredoka, Arial, sans-serif`; g.fillText("(rugelach is not food.", w / 2, h * 0.67); g.fillText("it is a way of life.)", w / 2, h * 0.82);
    }, { px: 384 });
    quiet.mesh.position.set(-4.95, 2.3, D / 2 - 0.03); quiet.mesh.rotation.y = Math.PI; rt.add(quiet.mesh);
    grp = "bench";
    box(WOOD, 5.15, 5.7, 0.4, 0.47, -5.0, -2.6); box(WOOD_D, 5.2, 5.3, 0, 0.4, -4.9, -4.8); box(WOOD_D, 5.2, 5.3, 0, 0.4, -2.8, -2.7);
    col("waitbench", 5.05, 6, -5.1, -2.5);

    // ── the lecture room: three rows of bench desks, an aisle down the middle ──
    for (const [r, z] of AT.rows.entries()) for (const s of [-1, 1]) {
        grp = `desk${r}${s}`;
        const x0 = s < 0 ? -4.55 : 0.85, x1 = s < 0 ? -0.85 : 4.55;
        box(WOOD, x0, x1, 0.4, 0.46, z - 0.28, z + 0.14);                        // the seat
        box(WOOD_D, x0, x1, 0.46, 0.95, z - 0.34, z - 0.28);                      // its back
        box(WOOD, x0, x1, 0.7, 0.75, z + 0.4, z + 0.86);                          // the desk top
        box(WOOD_D, x0, x1, 0.1, 0.7, z + 0.82, z + 0.86);                        // its modesty panel
        for (const x of [x0 + 0.04, x1 - 0.04]) { box(WOOD_D, x - 0.04, x + 0.04, 0, 0.7, z + 0.4, z + 0.86); box(WOOD_D, x - 0.04, x + 0.04, 0, 0.4, z - 0.28, z + 0.14); }
        col(`desk${r}${s}`, x0, x1, z + 0.36, z + 0.9);
        col(`seat${r}${s}`, x0, x1, z - 0.36, z + 0.16);
    }
    // the platform up front, the chalkboard in its frame, the chalk tray, the lectern, the front table + the toy bin
    grp = "front";
    const B = AT.board;
    box(WOOD_D, B.x - B.w / 2 - 0.1, B.x + B.w / 2 + 0.1, B.y - B.h / 2 - 0.1, B.y + B.h / 2 + 0.1, D / 2 - 0.12, D / 2 - 0.02);
    box(WOOD, B.x - B.w / 2, B.x + B.w / 2, B.y - B.h / 2 - 0.16, B.y - B.h / 2 - 0.1, D / 2 - 0.22, D / 2 - 0.02);
    box("#F3F0E4", B.x - 1.2, B.x - 1.05, B.y - B.h / 2 - 0.1, B.y - B.h / 2 - 0.07, D / 2 - 0.2, D / 2 - 0.16);            // chalk
    box("#8A8296", B.x + 0.9, B.x + 1.2, B.y - B.h / 2 - 0.1, B.y - B.h / 2 - 0.04, D / 2 - 0.2, D / 2 - 0.1);               // the eraser
    grp = "lectern";
    box(WOOD_D, AT.lectern.x - 0.32, AT.lectern.x + 0.32, 0, 1.12, AT.lectern.z - 0.22, AT.lectern.z + 0.22);
    box(WOOD, AT.lectern.x - 0.38, AT.lectern.x + 0.38, 1.12, 1.17, AT.lectern.z - 0.3, AT.lectern.z + 0.26);
    box("#2B2440", AT.lectern.x - 0.2, AT.lectern.x + 0.16, 1.17, 1.2, AT.lectern.z - 0.16, AT.lectern.z + 0.1);              // his laptop (closed: he reads the screen)
    col("lectern", AT.lectern.x - 0.45, AT.lectern.x + 0.45, AT.lectern.z - 0.35, AT.lectern.z + 0.35);
    grp = "table";
    const T = AT.table;
    box(WOOD, T.x - 1.0, T.x + 1.0, 0.72, 0.77, T.z + 0.05, T.z + 0.6);
    for (const [x, z] of [[-0.92, 0.1], [0.92, 0.1], [-0.92, 0.55], [0.92, 0.55]]) box(WOOD_D, T.x + x - 0.04, T.x + x + 0.04, 0, 0.72, T.z + z - 0.04, T.z + z + 0.04);
    col("table", T.x - 1.05, T.x + 1.05, T.z, T.z + 0.65);
    // ── THE SKILLS CORNER (nursing: klass.js › kind "dummy"): a cloth practice dummy on a stool, a rolling stand with
    //    the big dial and his chart. He is part of the room: everyone in the hall sees him where he is. ──
    if (SWITCH.nursing) {
        const Dm = AT.dummy, g = new THREE.Group(); g.name = "Dummy";
        const cloth = M("#E8D9BC"), seam = M("#B79F78"), gown = M("#9CC5D8");
        const part = (geo, mat, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(rt.own(geo), mat); m.position.set(x, y, z); m.rotation.x = rx; m.rotation.z = rz; g.add(m); return m; };
        box(WOOD_D, Dm.x - 0.2, Dm.x + 0.2, 0.52, 0.58, Dm.z - 0.2, Dm.z + 0.2);                                   // the stool
        for (const [dx, dz] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]]) box(WOOD_D, Dm.x + dx - 0.025, Dm.x + dx + 0.025, 0, 0.52, Dm.z + dz - 0.025, Dm.z + dz + 0.025);
        // (a limb is a capsule between two points: every joint meets the next one)
        const UPV = new THREE.Vector3(0, 1, 0), limbQ = (a, b) => new THREE.Quaternion().setFromUnitVectors(UPV, new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
        const limb = (a, b, r, mat) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const m = new THREE.Mesh(rt.own(new THREE.CapsuleGeometry(r, len, 4, 10)), mat); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.copy(limbQ(a, b)); g.add(m); return m; };
        part(new THREE.CapsuleGeometry(0.2, 0.3, 6, 14), gown, 0, 1.0, 0);                                         // his body, in a gown
        part(new THREE.SphereGeometry(0.2, 18, 14), cloth, 0, 1.5, 0);                                             // his head
        part(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 10), cloth, 0, 1.3, 0);
        const SH_R = [-0.25, 1.22, 0.02], SH_L = [0.25, 1.22, 0.02], HAND_L = [0.5, 0.98, 0.34];
        limb(SH_R, [-0.3, 0.84, 0.1], 0.062, cloth);                                                               // his right arm, hanging
        limb(SH_L, HAND_L, 0.062, cloth);                                                                          // his left arm, held out for the cuff
        part(new THREE.SphereGeometry(0.075, 10, 8), cloth, -0.3, 0.8, 0.1); part(new THREE.SphereGeometry(0.075, 10, 8), cloth, HAND_L[0] + 0.02, HAND_L[1] - 0.03, HAND_L[2] + 0.03);
        for (const sx of [-1, 1]) {                                                                                // legs: over the stool's edge, down to his feet
            limb([sx * 0.11, 0.68, 0.02], [sx * 0.12, 0.66, 0.36], 0.078, cloth);
            limb([sx * 0.12, 0.66, 0.36], [sx * 0.12, 0.2, 0.4], 0.07, cloth);
            part(new THREE.CapsuleGeometry(0.065, 0.1, 4, 8), cloth, sx * 0.12, 0.09, 0.46, Math.PI / 2);
        }
        // (where the cuff can end up — klass.js: his upper arm · his ankle · his head)
        const armAt = k => [SH_L[0] + (HAND_L[0] - SH_L[0]) * k, SH_L[1] + (HAND_L[1] - SH_L[1]) * k, SH_L[2] + (HAND_L[2] - SH_L[2]) * k];
        rt.data.cuffAt = { arm: { p: armAt(0.38), q: limbQ(SH_L, HAND_L), s: 1 }, ankle: { p: [0.12, 0.3, 0.4], q: new THREE.Quaternion(), s: 1.05 }, head: { p: [0, 1.66, 0], q: new THREE.Quaternion(), s: 2.3 } };
        // a stitched face: two button eyes, a sewn smile; a name tag
        const eye = M("#3B2F2F");
        for (const dx of [-0.07, 0.07]) part(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 12), eye, dx, 1.54, 0.185, Math.PI / 2);
        const smile = part(new THREE.TorusGeometry(0.06, 0.008, 6, 14, Math.PI), seam, 0, 1.47, 0.188); smile.rotation.z = Math.PI;
        const tag = canvasPlane(rt.set, 0.2, 0.09, (c, w, h) => { c.fillStyle = "#FFFDF5"; c.fillRect(0, 0, w, h); c.strokeStyle = "#7A1F2B"; c.lineWidth = h * 0.08; c.strokeRect(0, 0, w, h); c.fillStyle = "#2B2440"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${h * 0.5}px Fredoka, Arial, sans-serif`; c.fillText("MR. FELT", w / 2, h * 0.54); }, { px: 256 });
        tag.mesh.position.set(-0.07, 1.1, 0.205); g.add(tag.mesh);
        // the cuff: hidden until she puts it somewhere (klass.js moves it: his arm · his ankle · his head)
        const cuff = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.085, 0.085, 0.15, 14, 1, true)), rt.own(new THREE.MeshStandardMaterial({ color: "#2F5D9B", roughness: 0.8, side: THREE.DoubleSide })));
        cuff.visible = false; cuff.name = "cuff"; g.add(cuff);
        g.position.set(Dm.x, 0, Dm.z); g.rotation.y = Dm.ry; rt.add(g);
        rt.data.dummy = g; rt.data.cuff = cuff;
        col("dummy", Dm.x - 0.3, Dm.x + 0.3, Dm.z - 0.3, Dm.z + 0.45);
        // the stand: a pole on a base, the big dial, his chart on a clip under it
        const St = AT.dial;
        box("#9AA0AA", St.x - 0.2, St.x + 0.2, 0, 0.05, St.z - 0.2, St.z + 0.2); box("#B0B8C4", St.x - 0.025, St.x + 0.025, 0.05, 1.8, St.z - 0.025, St.z + 0.025);
        const dial = canvasPlane(rt.set, 0.76, 0.76, (c, w, h) => drawDial(c, w, h, rt.data.dialV || 0, rt.data.dialRead || ""), { px: 384 });
        dial.mesh.material.transparent = true; dial.mesh.position.set(St.x, 2.05, St.z - 0.05); dial.mesh.rotation.y = St.ry; rt.add(dial.mesh);
        const chart = canvasPlane(rt.set, 0.62, 0.8, (c, w, h) => drawChart(c, w, h, rt.data.chartRows || []), { px: 512 });
        chart.mesh.position.set(St.x, 1.22, St.z - 0.05); chart.mesh.rotation.y = St.ry; rt.add(chart.mesh);
        rt.data.dial = dial; rt.data.chart = chart; rt.data.dialV = 0; rt.data.dialTo = 0;
    }
    // (the Registrar's counter is part of the room to the camera, like a wall: a counter that fades away leaves her standing
    //  in the open with nothing between them)
    // ── THE LEARNING LAB (the technician's sessions: ../session.js) ──
    {
        const Lb = AT.rug, RUG = ["#F4A261", "#E9C46A", "#2A9D8F", "#8ECAE6"];
        // the rug: rings of colour (flat discs, a hair apart so they don't fight)
        RUG.forEach((c, k) => { const m = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(Lb.r * (1 - k * 0.22), Lb.r * (1 - k * 0.22), 0.012, 28)), M(c)); m.position.set(Lb.x, 0.008 + k * 0.004, Lb.z); rt.add(m); });
        // a low picket fence round the corner with a gap to walk in by, the sign on the wall
        grp = "labfence";
        for (let x = 1.25; x <= 5.2; x += 0.33) { if (x > 2.3 && x < 3.5) continue; box(["#F28482", "#F6BD60", "#84A59D", "#8ECAE6"][Math.round(x * 3) % 4], x - 0.05, x + 0.05, 0, 0.5, -2.5, -2.44); }
        box("#FFFDF5", 1.2, 2.3, 0.3, 0.36, -2.5, -2.46); box("#FFFDF5", 3.5, 5.25, 0.3, 0.36, -2.5, -2.46);
        // (…and the way in from the AISLE: the front gap has the last row of desks right in front of it, 42 cm — nobody fits
        //  through there, so she could never walk up to Mrs. Adler; the side fence stops at the trampoline)
        for (let z = -5.3; z <= -2.6; z += 0.33) if (z < -3.95 || z > -2.7) box(["#F28482", "#F6BD60", "#84A59D", "#8ECAE6"][Math.round(-z * 3) % 4], 1.22, 1.28, 0, 0.5, z - 0.05, z + 0.05);
        box("#FFFDF5", 1.22, 1.26, 0.3, 0.36, -5.35, -3.98); box("#FFFDF5", 1.22, 1.26, 0.3, 0.36, -2.7, -2.5);
        col("labfenceA", 1.15, 2.3, -2.56, -2.38); col("labfenceB", 3.5, 5.3, -2.56, -2.38); col("labfenceC", 1.15, 1.33, -5.5, -3.93); col("labfenceD", 1.15, 1.33, -2.72, -2.45);
        // the toy shelf along the door wall: cubbies with bins
        grp = "labshelf";
        const sx = AT.shelf.x;
        box("#F3EBDD", sx - 1.1, sx + 1.1, 0, 1.0, -5.62, -5.3); box("#E7DCC6", sx - 1.14, sx + 1.14, 1.0, 1.05, -5.64, -5.26);
        for (let k = 0; k < 4; k++) for (let r = 0; r < 2; r++) box(["#E76F51", "#2A9D8F", "#E9C46A", "#457B9D", "#F28482", "#84A59D", "#F6BD60", "#8ECAE6"][k + r * 4], sx - 1.02 + k * 0.52, sx - 0.56 + k * 0.52, 0.08 + r * 0.48, 0.4 + r * 0.48, -5.34, -5.26);
        col("labshelf", sx - 1.2, sx + 1.2, -5.7, -5.22);
        // the small table + two small chairs, the supervisor's chair (also small)
        grp = "labtable";
        box("#8ECAE6", 3.95, 4.85, 0.46, 0.5, -3.45, -2.85);
        for (const [x, z] of [[4.0, -3.4], [4.8, -3.4], [4.0, -2.9], [4.8, -2.9]]) box("#F3EBDD", x - 0.03, x + 0.03, 0, 0.46, z - 0.03, z + 0.03);
        const chair = (x, z, c) => { box(c, x - 0.17, x + 0.17, 0.26, 0.3, z - 0.17, z + 0.17); box(c, x - 0.17, x + 0.17, 0.3, 0.62, z - 0.17, z - 0.13); for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) box("#F3EBDD", x + dx - 0.02, x + dx + 0.02, 0, 0.26, z + dz - 0.02, z + dz + 0.02); };
        chair(AT.superSeat.x, AT.superSeat.z, "#F28482");
        chair(AT.smallChair.x, AT.smallChair.z, "#8ECAE6");                 // (the second very small chair: the BCBA's)
        col("labtable", 3.9, 4.9, -3.5, -2.8);
        // the trampoline: a ring, the mat, six short legs, the handle bar
        const T2 = AT.tramp, tr = new THREE.Group(); tr.name = "Trampoline";
        const ring = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.52, 0.05, 8, 22)), M("#457B9D")); ring.rotation.x = Math.PI / 2; ring.position.y = 0.26; tr.add(ring);
        const mat = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.48, 0.48, 0.02, 22)), M("#22303C")); mat.position.y = 0.25; mat.name = "mat"; tr.add(mat);
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, l = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 6)), M("#9AA0AA")); l.position.set(Math.cos(a) * 0.5, 0.13, Math.sin(a) * 0.5); tr.add(l); }
        const bar = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.3, 0.02, 6, 14, Math.PI)), M("#E76F51")); bar.position.set(0, 0.62, -0.5); tr.add(bar);
        for (const sgn of [-1, 1]) { const l = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6)), M("#E76F51")); l.position.set(sgn * 0.3, 0.44, -0.5); tr.add(l); }
        tr.position.set(T2.x, 0, T2.z); rt.add(tr); rt.data.tramp = tr;
        col("tramp", T2.x - 0.5, T2.x + 0.5, T2.z - 0.5, T2.z + 0.5);
        const lab = canvasPlane(rt.set, 1.9, 0.62, (g, w, h) => {
            g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2A9D8F"; g.lineWidth = h * 0.08; g.strokeRect(0, 0, w, h);
            g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#E76F51"; g.font = `900 ${h * 0.36}px Fredoka, Arial, sans-serif`; g.fillText("LEARNING LAB", w / 2, h * 0.38);
            g.fillStyle = "#457B9D"; g.font = `700 ${h * 0.17}px Fredoka, Arial, sans-serif`; g.fillText("shoes off · bubbles on", w / 2, h * 0.75);
        }, { px: 512 });
        lab.mesh.position.set(W / 2 - 0.03, 3.05, -3.9); lab.mesh.rotation.y = -Math.PI / 2; rt.add(lab.mesh);
        const l4 = rt.pointLight("lab", "#fff3dc", 6, 8, 1.6, true); l4.position.set(3.3, 3.0, -3.9);
    }
    for (const [name, list] of groups) bakeBoxes(rt, list, name === "shell" || name === "counter" || name === "table" || /^lab/.test(name));      // (…and the front table: the practice is played ON it)
    // the toy bin on the table (kept as its own things: the class uses them)
    const bin = new THREE.Group(); bin.name = "ToyBin";
    const binM = rt.own(new THREE.MeshStandardMaterial({ color: "#3A86C8", roughness: 0.6 }));
    for (const [w, h, d, x, y, z] of [[0.5, 0.04, 0.34, 0, 0.02, 0], [0.5, 0.22, 0.03, 0, 0.13, -0.17], [0.5, 0.22, 0.03, 0, 0.13, 0.17], [0.03, 0.22, 0.34, -0.25, 0.13, 0], [0.03, 0.22, 0.34, 0.25, 0.13, 0]]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(w, h, d)), binM); m.position.set(x, y, z); bin.add(m); }
    const toy = (geo, c, x, y, z) => { const m = new THREE.Mesh(rt.own(geo), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }))); m.position.set(x, y, z); bin.add(m); return m; };
    toy(new THREE.SphereGeometry(0.075, 12, 10), "#E63946", -0.13, 0.16, 0.04); toy(new THREE.BoxGeometry(0.1, 0.1, 0.1), "#F4A261", 0.02, 0.14, -0.06); toy(new THREE.BoxGeometry(0.1, 0.1, 0.1), "#2A9D8F", 0.04, 0.24, -0.05);
    toy(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 10), "#B5E2FA", 0.16, 0.2, 0.06);                    // the bubble bottle
    bin.position.set(T.x - 0.62, 0.77, T.z + 0.33); rt.add(bin);
    rt.data.bin = bin;

    // the chalkboard and, over it, the pull-down screen (rolled up until a class)
    const board = canvasPlane(rt.set, B.w, B.h, (g, w, h) => drawBoard(g, w, h, rt.data.graph || null), { px: 1024 });
    board.mesh.position.set(B.x, B.y, D / 2 - 0.125); board.mesh.rotation.y = Math.PI; rt.add(board.mesh);
    const SW = 5.0, SH = 2.5;
    const screen = canvasPlane(rt.set, SW, SH, (g, w, h) => drawSlide(g, w, h, rt.data.slide || null), { px: 1024 });
    screen.mesh.geometry.translate(0, -SH / 2, 0);                                   // (it hangs from its top edge: it unrolls downward)
    screen.mesh.position.set(B.x, B.y + B.h / 2 + 0.22, D / 2 - 0.2); screen.mesh.rotation.y = Math.PI; screen.mesh.scale.y = 0.001; screen.mesh.visible = false;
    rt.add(screen.mesh);
    const roll = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.07, 0.07, SW + 0.3, 10)), M("#D9D4C7")); roll.rotation.z = Math.PI / 2; roll.position.set(B.x, B.y + B.h / 2 + 0.24, D / 2 - 0.2); rt.add(roll);
    rt.data.board = board; rt.data.screen = screen; rt.data.screenK = 0; rt.data.screenTo = 0;
    const l1 = rt.pointLight("hall", "#fff1d8", 7, 13); l1.position.set(0, 3.3, -3.2);
    const l2 = rt.pointLight("class", "#fff6e6", 9, 15); l2.position.set(0, 3.4, 1.6);
    const l3 = rt.pointLight("board", "#fffbe8", 6, 9, 1.6, true); l3.position.set(0, 3.2, 4.6);

    // ── people: the Registrar behind her counter; the class, seated ──
    const R = rt.data.registrar || {};
    rt.person("registrar", R.key || "npcWoman", AT.registrar, { name: R.name || "the Registrar", colors: R.colors || { Top: "#5d4037", Bottom: "#3e2723" }, faceLulu: false, collide: false });
    AT.mates.forEach(([r, c], k) => {
        const m = MATES[k];
        rt.person("mate" + k, MODEL[m.cast] || MODEL.man, { x: AT.cols[c], z: AT.rows[r] - 0.06, ry: 0 }, { name: m.who, colors: m.colors, pose: { sit: true }, faceLulu: false, collide: false, y: SEAT_Y });
    });
    if (rt.data.onBuild) try { rt.data.onBuild(rt); } catch (e) { console.error("[kollege] room hooks", e); }
}

/** How a shared cast id is drawn (kind → fn(id) → { key, colors, scale }): klass.js and ../session.js register theirs. */
export const CAST_LOOKS = {};
/** Hooks the rest of the Kollege hangs on the room (index.js / klass.js): build(rt) and tick(rt, dt). */
export const HOOKS = { build: [], tick: [], registrar: null };
export const DEF = defineInterior({
    id: ROOM_ID, name: "Brooklyn Kollege", short: "the Kollege", emoji: "🎓", title: "🎓 BROOKLYN KOLLEGE OF KNOWLEDGE", tagline: "Lux et Rugelach",
    model: "kollege_roomkit", models: ["npcMan", "npcWoman", "npcKid"], music: "../story-relax.mp3",
    light: "indoor", sky: "#e8e2d4", ceil: WALL - 0.15,
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.5 },
    cam: { dist: 7.2, height: 4.6 },
    // 🌍 a friend in the hall sees the people of the scene she's in (together/rooms.js › shareCast / castOf): the
    // professor of her class, the child + family of her session — ids on the wire, looks resolved here
    shareCast(rt) {
        const out = [];
        for (const q of rt.people) {
            const who = q.castId; if (!who) continue;
            const o = q.p.obj, po = q.pose || {};
            out.push([who, Math.round(o.position.x * 10), Math.round(o.position.z * 10), Math.round(o.position.y * 10), Math.round(o.rotation.y * 10), (po.sit ? 1 : 0) | (po.wave ? 2 : 0) | (po.cheer ? 4 : 0) | (po.walk ? 8 : 0)]);
        }
        return out;
    },
    castOf(who) { const f = CAST_LOOKS[who.split(":")[0]]; return f ? f(who) : null; },
    // (the room keeps her feet on its floor every frame: a scene that sits her DOWN on the rug says how far — rt.data.luluY)
    luluPost(rt) { if (rt.data.luluY != null) rt.lulu.obj.position.y = rt.data.luluY; },
    // 🌍 her hands in the skills corner, for the friends in the hall: 64 = both hands out (the cuff) · 128 = squeezing the bulb
    shareBits(rt) { const p = rt.luluPose || {}; return (p.stop ? 64 : 0) | (p.clap ? 128 : 0); },
    mate(rt, person, bits) {
        const L = person && person.limbs; if (!L || !(bits & 192)) return;
        const a = bits & 64 ? -1.55 : -1.25 + Math.sin(rt.t * 15) * 0.12;
        if (L.Arm_L) L.Arm_L.rotateX(a); if (L.Arm_R) L.Arm_R.rotateX(a);
    },
    build(rt) {
        if (HOOKS.registrar) rt.data.registrar = HOOKS.registrar;
        build(rt);
        // (ci/polish4: upright, the counter and the REGISTRAR sign in the first frame too — she comes in turned toward them)
        if (innerHeight > innerWidth && rt.lulu) { rt.lulu.obj.rotation.y = AT.inYawUp; if (rt.spots && rt.spots.lulu) rt.spots.lulu.ry = AT.inYawUp; }
        for (const f of HOOKS.build) try { f(rt); } catch (e) { console.error("[kollege] build hook", e); }
    },
    tick(rt, dt) {
        // the screen rolls down / up
        const d = rt.data, s = d.screen && d.screen.mesh;
        if (s) {
            d.screenK += (d.screenTo - d.screenK) * Math.min(1, dt * 5);
            s.visible = d.screenK > 0.01; s.scale.y = Math.max(0.001, d.screenK);
        }
        for (const f of HOOKS.tick) try { f(rt, dt); } catch (e) { console.error("[kollege] tick hook", e); }
    },
});
