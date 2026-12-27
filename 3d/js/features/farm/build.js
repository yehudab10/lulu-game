// features/farm/build.js — 🐐 KUGEL ACRES, the place: one code-built model (a Group of a few meshes — the static farm
// is ONE vertex-coloured mesh, + the barn's roof, the painted signs (one canvas atlas), the pond's water, the night
// glow, the barn's light shafts and the windmill's fan). Model-local metres: +x along the road, +z TOWARD the road.
// `buildFarm()` → { group, solid: [[x, z, r, kind]…], lamps: [[x, y, z]…], plates: { id: uv rect } }.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { packSheet } from "../../core/packtex.js";
import { seeThrough, LEAF_FLAG } from "../../core/seethrough.js";
import { Geo } from "./geo.js";
import { Patches } from "../town/spill.js";
import { COL, LOT, BARN, SILO, MILL, STAND, SIGN, POND, FEED, YARDS, PLOTS, SCARECROW, CLIMB, STALLS, FOOT, PLOTS_SIGN, NEIGH } from "./data.js";
import { PLATES } from "./herd-data.js";

// ── the painted signs: one 1024² canvas, regions in pixels [x, y, w, h] (y from the top) ──────────────────────────
const AT = {
    big: [0, 0, 1024, 384], stand: [0, 384, 768, 128],
    plate0: [0, 512, 256, 96], plate1: [256, 512, 256, 96], plate2: [512, 512, 256, 96], plate3: [768, 512, 256, 96], plate4: [0, 608, 256, 96], plate5: [256, 608, 256, 96],
    feed: [512, 608, 256, 96], zoo: [768, 608, 256, 96],
    plots: [0, 704, 384, 128], pen: [384, 704, 384, 128], goats: [768, 704, 256, 128],
    pond: [0, 832, 384, 128], eggs: [384, 832, 384, 128], cow: [768, 832, 256, 128], brush: [768, 384, 256, 128],
};
const uvOf = k => { const [x, y, w, h] = AT[k]; return [x / 1024, 1 - (y + h) / 1024, (x + w) / 1024, 1 - y / 1024]; };
const FONT = "Fredoka, 'Baloo 2', 'Trebuchet MS', Arial, sans-serif";

/** Hand-lettered words: each letter a hair off the line and a hair turned, like a brush did it. */
function paint(g, text, cx, cy, px, color, seed = 1, weight = 800) {
    g.font = `${weight} ${px}px ${FONT}`;
    g.textBaseline = "middle"; g.textAlign = "left";
    const w = g.measureText(text).width;
    let x = cx - w / 2, k = seed * 7.13;
    for (const ch of text) {
        const cw = g.measureText(ch).width;
        k = (k * 9301 + 49297) % 233280;
        const j = k / 233280 - 0.5;
        g.save();
        g.translate(x + cw / 2, cy + j * px * 0.07);
        g.rotate(j * 0.07);
        g.fillStyle = color;
        g.fillText(ch, -cw / 2, 0);
        g.restore();
        x += cw;
    }
}
/** A painted board: planks, a border, nail heads. */
function board(g, [x, y, w, h], base = "#f3e7c8", edge = "#7a5230", planks = 3) {
    g.fillStyle = base; g.fillRect(x, y, w, h);
    for (let i = 0; i < planks; i++) {
        g.fillStyle = i % 2 ? "rgba(120,80,30,0.07)" : "rgba(255,255,255,0.06)";
        g.fillRect(x, y + h * i / planks, w, h / planks);
        g.fillStyle = "rgba(90,60,25,0.25)"; g.fillRect(x, y + h * (i + 1) / planks - 1, w, 2);
    }
    g.strokeStyle = edge; g.lineWidth = Math.max(4, h * 0.05); g.strokeRect(x + g.lineWidth / 2, y + g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth);
    g.fillStyle = "#5d4630";
    for (const [nx, ny] of [[0.03, 0.12], [0.97, 0.12], [0.03, 0.88], [0.97, 0.88]]) { g.beginPath(); g.arc(x + w * nx, y + h * ny, Math.max(2.5, h * 0.022), 0, 7); g.fill(); }
}
function hen(g, x, y, s, body = "#fff7e6") {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 30, 24, 0, 0, 7); g.fill();                 // body
    g.beginPath(); g.moveTo(-22, -8); g.quadraticCurveTo(-50, -34, -40, 4); g.closePath(); g.fill();   // tail
    g.beginPath(); g.arc(24, -22, 13, 0, 7); g.fill();                                              // head
    g.fillStyle = "#d0312d"; g.beginPath(); g.arc(20, -36, 5, 0, 7); g.arc(27, -37, 5, 0, 7); g.arc(33, -33, 4, 0, 7); g.fill(); g.beginPath(); g.arc(31, -14, 4, 0, 7); g.fill();
    g.fillStyle = "#f2a516"; g.beginPath(); g.moveTo(35, -24); g.lineTo(47, -20); g.lineTo(35, -17); g.closePath(); g.fill();
    g.fillStyle = "#3a2a1a"; g.beginPath(); g.arc(27, -24, 2.2, 0, 7); g.fill();
    g.strokeStyle = "#f2a516"; g.lineWidth = 3; g.beginPath(); g.moveTo(-4, 22); g.lineTo(-4, 36); g.moveTo(8, 22); g.lineTo(8, 36); g.stroke();
    g.restore();
}
function barnIcon(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = "#b3261e"; g.beginPath(); g.moveTo(-50, 40); g.lineTo(-50, -10); g.lineTo(-32, -38); g.lineTo(0, -52); g.lineTo(32, -38); g.lineTo(50, -10); g.lineTo(50, 40); g.closePath(); g.fill();
    g.strokeStyle = "#f6f3ea"; g.lineWidth = 5; g.strokeRect(-18, 0, 36, 40); g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 40); g.moveTo(18, 0); g.lineTo(-18, 40); g.stroke();
    g.strokeRect(-9, -34, 18, 16);
    g.restore();
}
let ATLAS = null;
function atlas() {
    if (ATLAS) return ATLAS;
    const cv = document.createElement("canvas"); cv.width = cv.height = 1024;
    const g = cv.getContext("2d");
    g.fillStyle = "#f3e7c8"; g.fillRect(0, 0, 1024, 1024);
    // the big roadside board
    {
        const R = AT.big; board(g, R, "#f6ecd0", "#7a2a1c", 4);
        g.save(); g.beginPath(); g.rect(R[0] + 14, R[1] + 14, R[2] - 28, R[3] - 28); g.clip();
        g.fillStyle = "#f9d977"; g.beginPath(); g.arc(880, 70, 150, 0, 7); g.fill();                           // a low sun
        g.strokeStyle = "rgba(249,217,119,0.55)"; g.lineWidth = 16;
        for (let a = 0; a < 12; a++) { const t = a / 12 * 6.283; g.beginPath(); g.moveTo(880 + Math.cos(t) * 175, 70 + Math.sin(t) * 175); g.lineTo(880 + Math.cos(t) * 250, 70 + Math.sin(t) * 250); g.stroke(); }
        g.fillStyle = "#8fbf5a"; g.beginPath(); g.moveTo(0, 384); g.lineTo(0, 300); g.quadraticCurveTo(250, 240, 520, 310); g.quadraticCurveTo(800, 360, 1024, 290); g.lineTo(1024, 384); g.closePath(); g.fill();
        g.fillStyle = "#6fa544"; g.beginPath(); g.moveTo(0, 384); g.lineTo(0, 340); g.quadraticCurveTo(300, 300, 640, 352); g.quadraticCurveTo(860, 380, 1024, 340); g.lineTo(1024, 384); g.closePath(); g.fill();
        g.restore();
        barnIcon(g, 118, 262, 1.25); hen(g, 905, 300, 1.25); hen(g, 800, 322, 0.8, "#e8b56a");
        paint(g, "KUGEL ACRES", 512 + 5, 126 + 5, 148, "rgba(60,20,10,0.35)", 3, 900);
        paint(g, "KUGEL ACRES", 512, 126, 148, "#b3261e", 3, 900);
        paint(g, "PETTING ZOO  ·  FRESH EGGS  ·  FREE OPINIONS", 512, 236, 40, "#3f5a2a", 5, 700);
    }
    { const R = AT.stand; board(g, R, "#fbf3dc", "#7a5230", 2); paint(g, "YANKEL'S STAND", 384, R[1] + 46, 60, "#b3261e", 2, 900); paint(g, "eggs  ·  pickles  ·  opinions (free)", 384, R[1] + 98, 27, "#3f5a2a", 4, 700); }
    PLATES.forEach((P, i) => {
        const R = AT["plate" + i]; board(g, R, "#fbf3dc", "#7a5230", 1);
        paint(g, P.top, R[0] + R[2] / 2, R[1] + (P.sub ? 38 : 48), P.top.length > 12 ? 28 : 36, "#5a2a16", 11 + i, 900);
        if (P.sub) paint(g, P.sub, R[0] + R[2] / 2, R[1] + 70, 17, "#6b5a3a", 21 + i, 700);
    });
    { const R = AT.feed; board(g, R, "#d8362b", "#7a1a12", 1); paint(g, "FEED", R[0] + 128, R[1] + 34, 44, "#fff6dc", 6, 900); paint(g, "1 coin a handful", R[0] + 128, R[1] + 72, 22, "#fff6dc", 8, 700); }
    { const R = AT.zoo; board(g, R, "#fbf3dc", "#7a5230", 1); paint(g, "PETTING ZOO", R[0] + 128, R[1] + 36, 32, "#3f5a2a", 9, 900); paint(g, "be nice. they talk.", R[0] + 128, R[1] + 70, 18, "#6b5a3a", 10, 700); }
    { const R = AT.plots; board(g, R, "#fbf3dc", "#7a5230", 2); paint(g, "THE PLOTS", R[0] + 192, R[1] + 44, 46, "#5a2a16", 12, 900); paint(g, typeof PLOTS_SIGN.line === "function" ? PLOTS_SIGN.line() : PLOTS_SIGN.line, R[0] + 192, R[1] + 92, 19, "#6b5a3a", 13, 700); }
    { const R = AT.pen; board(g, R, "#fbf3dc", "#7a5230", 2); paint(g, "THIS PEN: FREE", R[0] + 192, R[1] + 44, 40, "#5a2a16", 14, 900); paint(g, "your animals could live here. ask Yankel.", R[0] + 192, R[1] + 92, 18, "#6b5a3a", 15, 700); }
    { const R = AT.goats; board(g, R, "#fbf3dc", "#7a5230", 2); paint(g, "THE GOATS", R[0] + 128, R[1] + 42, 34, "#5a2a16", 16, 900); paint(g, "do not lend them money", R[0] + 128, R[1] + 90, 18, "#6b5a3a", 17, 700); }
    { const R = AT.pond; board(g, R, "#fbf3dc", "#7a5230", 2); paint(g, "DUCKS ONLY", R[0] + 192, R[1] + 44, 46, "#2f5f7a", 18, 900); paint(g, "you know who you are", R[0] + 192, R[1] + 92, 20, "#6b5a3a", 19, 700); }
    { const R = AT.eggs; board(g, R, "#fbf3dc", "#7a5230", 2); paint(g, "EGGS BOUGHT HERE", R[0] + 192, R[1] + 44, 34, "#5a2a16", 20, 900); paint(g, "fair price. one opinion with every dozen.", R[0] + 192, R[1] + 92, 17, "#6b5a3a", 22, 700); }
    { const R = AT.cow; board(g, R, "#fbf3dc", "#7a5230", 2); paint(g, "BIG SHPRINTZA", R[0] + 128, R[1] + 42, 28, "#5a2a16", 23, 900); paint(g, "please do not tip her", R[0] + 128, R[1] + 90, 18, "#6b5a3a", 24, 700); }
    { const R = AT.brush; board(g, R, "#fbf3dc", "#7a5230", 2); paint(g, "THE BRUSH", R[0] + 128, R[1] + 42, 32, "#5a2a16", 25, 900); paint(g, "she likes the left side", R[0] + 128, R[1] + 90, 18, "#6b5a3a", 26, 700); }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return (ATLAS = tex);
}

// ── the pieces ───────────────────────────────────────────────────────────────────────────────────────────────────
/** A post-and-rail fence a → b; registers hop-over colliders. `white` = the board fence along the road. */
function fenceRun(G, S, ax, az, bx, bz, white = false) {
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.3) return;
    const n = Math.max(1, Math.round(len / 2.5)), c = white ? COL.white : COL.rail, pc = white ? COL.white : COL.post;
    const ang = Math.atan2(bx - ax, bz - az);
    for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; G.rbox(x, 0, z, ang, 0.16, 1.32, 0.16, pc); }
    for (const y of [0.34, 0.72, 1.08]) G.rbox((ax + bx) / 2, y, (az + bz) / 2, ang, 0.07, 0.13, len, c);
    const m = Math.max(1, Math.ceil(len / 0.8));
    for (let i = 0; i <= m; i++) S.solid.push([ax + (bx - ax) * i / m, az + (bz - az) * i / m, 0.4, "rail"]);
}
/** A fenced rectangle with one gate opening (the gate leaf stands open, swung into the yard). */
function yard(G, S, Y) {
    const { x0, x1, z0, z1 } = Y, [gx, gz, hw, axis] = Y.gate;
    const side = (ax, az, bx, bz, vert) => {
        const onIt = vert ? axis === "z" && Math.abs(gx - ax) < 0.01 : axis === "x" && Math.abs(gz - az) < 0.01;
        if (!onIt) return fenceRun(G, S, ax, az, bx, bz);
        if (vert) { const lo = Math.min(az, bz), hi = Math.max(az, bz); fenceRun(G, S, ax, lo, ax, gz - hw); fenceRun(G, S, ax, gz + hw, ax, hi); }
        else { const lo = Math.min(ax, bx), hi = Math.max(ax, bx); fenceRun(G, S, lo, az, gx - hw, az); fenceRun(G, S, gx + hw, az, hi, az); }
    };
    side(x0, z0, x1, z0, false); side(x0, z1, x1, z1, false); side(x0, z0, x0, z1, true); side(x1, z0, x1, z1, true);
    // the open gate leaf: hinged on one post, swung ~100° into the yard
    const inX = axis === "z" ? (Math.abs(gx - x0) < 0.01 ? 1 : -1) : 0, inZ = axis === "x" ? (Math.abs(gz - z0) < 0.01 ? 1 : -1) : 0;
    const hx = axis === "z" ? gx : gx - hw, hz = axis === "z" ? gz - hw : gz;
    const ex = hx + inX * hw * 1.9 + (axis === "x" ? 0.35 : 0), ez = hz + inZ * hw * 1.9 + (axis === "z" ? 0.35 : 0);
    const ang = Math.atan2(ex - hx, ez - hz), L = Math.hypot(ex - hx, ez - hz);
    for (const y of [0.3, 0.7, 1.05]) G.rbox((hx + ex) / 2, y, (hz + ez) / 2, ang, 0.06, 0.11, L, COL.woodLight);
    G.stick(hx, 0.3, hz, ex, 1.12, ez, 0.06, COL.woodLight);
    G.rbox(ex, 0, ez, ang, 0.1, 1.2, 0.1, COL.woodLight);
}
function tree(G, S, x, z, k = 1, kind = "oak") {
    const r = G.rnd, c0 = G.col.length;
    if (kind === "pine") {
        G.prim("cyl", x, 0, z, 0, 0.22 * k, 1.5 * k, 0.22 * k, "#6b4a2f");
        for (let i = 0; i < 3; i++) G.prim("cone", x, (1.0 + i * 1.7) * k, z, r() * 6, (2.2 - i * 0.55) * k, 2.9 * k, (2.2 - i * 0.55) * k, i % 2 ? "#2f6b3a" : "#3a7a44", 0.1);
    } else if (kind === "poplar") {
        G.prim("cyl", x, 0, z, 0, 0.2 * k, 2 * k, 0.2 * k, "#6b4a2f");
        G.prim("ico0", x, 5.2 * k, z, r() * 6, 1.6 * k, 4.4 * k, 1.6 * k, "#5f9a45", 0.14);
    } else {
        const apple = kind === "apple";
        G.prim("cyl", x, 0, z, 0, 0.3 * k, 2.4 * k, 0.3 * k, "#6b4a2f");
        const cc = apple ? ["#5fa046", "#6aae4e"] : ["#4f9440", "#5ea24a", "#458a3a"];
        const n = apple ? 2 : 3;
        for (let i = 0; i < n; i++) { const a = r() * 6.28, d = i ? 1.1 * k : 0; G.prim("ico1", x + Math.cos(a) * d, (3.6 + (i ? r() * 0.9 : 0.5)) * k, z + Math.sin(a) * d, r() * 6, (2.1 - i * 0.25) * k, (1.7 - i * 0.2) * k, (2.1 - i * 0.25) * k, cc[i % cc.length], 0.1); }
        if (apple) for (let i = 0; i < 6; i++) { const a = r() * 6.28, e = r() * 1.2 - 0.3, rr = 1.95 * k * Math.cos(e * 0.6); G.prim("ico0", x + Math.cos(a) * rr, (3.9 + e) * k, z + Math.sin(a) * rr, 0, 0.17, 0.17, 0.17, COL.apple); }
    }
    for (let i = c0; i < G.col.length; i += 3) G.col[i] += LEAF_FLAG;          // (cut away between the lens and her, like every tree of the towns: core/seethrough.js)
    S.solid.push([x, z, 0.45 * k, "tree"]);
}
function haybale(G, x, y, z, rot = 0, round = false) {
    if (round) { G.prim("cyl12", x, y, z, rot, 0.75, 1.2, 0.75, COL.hay, 0.08, [Math.PI / 2, 0]); return; }
    G.rbox(x, y, z, rot, 1.25, 0.55, 0.62, COL.hay, 0.1);
    G.rbox(x, y + 0.1, z, rot, 0.06, 0.47, 0.66, COL.hayDark); G.rbox(x, y + 0.1, z, rot + 0.0001, 0.06, 0.47, 0.66, COL.hayDark);
}
function crate(G, x, y, z, rot, fill = null, s = 1) {
    G.rbox(x, y, z, rot, 0.9 * s, 0.42 * s, 0.6 * s, COL.crate, 0.08);
    if (fill) for (let i = 0; i < 6; i++) G.prim("ico0", x + (G.rnd() - 0.5) * 0.6 * s, y + 0.4 * s, z + (G.rnd() - 0.5) * 0.36 * s, G.rnd() * 6, 0.13 * s, 0.13 * s, 0.13 * s, fill, 0.2);
}

function grounds(G) {
    // the gravel lot, open to the shoulder (the world's shoulder ends at d 8.8 = z 37.2), with worn tyre lanes
    G.quad([LOT.x0, 0.05, LOT.z1 + 0.6], [LOT.x1, 0.05, LOT.z1 + 0.6], [LOT.x1, 0.05, LOT.z0], [LOT.x0, 0.05, LOT.z0], COL.gravel);
    for (const z of [31.5, 27.6, 22, 18.2]) G.quad([LOT.x0 + 0.5, 0.065, z + 0.75], [LOT.x1 - 0.5, 0.065, z + 0.75], [LOT.x1 - 0.5, 0.065, z - 0.75], [LOT.x0 + 0.5, 0.065, z - 0.75], COL.gravelDark);
    for (let i = 0; i < 46; i++) { const x = LOT.x0 + 1 + G.rnd() * (LOT.x1 - LOT.x0 - 2), z = LOT.z0 + 0.6 + G.rnd() * (LOT.z1 - LOT.z0 - 1); G.disc(x, 0.07, z, 0.3 + G.rnd() * 0.5, 0.25 + G.rnd() * 0.4, G.rnd() < 0.5 ? "#d3c3a0" : "#c4b28c", 7, 0.3); }
    for (let i = 0; i < 90; i++) G.chip(LOT.x0 + 0.6 + G.rnd() * (LOT.x1 - LOT.x0 - 1.2), 0.072, LOT.z0 + 0.4 + G.rnd() * (LOT.z1 - LOT.z0 - 0.6), G.rnd() * 3, 0.1 + G.rnd() * 0.12, 0.1 + G.rnd() * 0.1, ["#a89a80", "#ded0ae", "#978a72"][i % 3]);     // loose stones
    for (let i = 0; i < 40; i++) { const e = i % 2 ? LOT.x0 + G.rnd() * 1.2 : LOT.x1 - G.rnd() * 1.2, z = LOT.z0 + G.rnd() * (LOT.z1 - LOT.z0); G.spike(e, 0.04, z, 0.2, 0.3 + G.rnd() * 0.25, "#6aa346"); }
    // parking logs along the yard side of the lot
    for (let x = -10; x <= 14; x += 4) if (Math.abs(x) > 3) { G.rbox(x, 0.05, 15.6, Math.PI / 2, 0.26, 0.15, 1.9, "#d2ccbd"); G.rbox(x, 0.2, 15.6, Math.PI / 2, 0.18, 0.02, 1.86, "#e4dfd2"); G.quad([x - 1.05, 0.068, 15.95], [x + 1.05, 0.068, 15.95], [x + 1.05, 0.068, 15.72], [x - 1.05, 0.068, 15.72], "#a89a80"); }
    // the yard path: lot gate → the barn doors, and the lane round the barn + behind the yards
    const tuft = (x, z) => G.spike(x + (G.rnd() - 0.5) * 0.5, 0.03, z + (G.rnd() - 0.5) * 0.5, 0.15 + G.rnd() * 0.1, 0.2 + G.rnd() * 0.22, G.rnd() < 0.5 ? "#6aa346" : "#7db552");
    const path = (x0, x1, z0, z1, c = COL.dirt) => {
        G.quad([x0, 0.045, z1], [x1, 0.045, z1], [x1, 0.045, z0], [x0, 0.045, z0], c);
        // (a worn edge: grass creeping in + bare patches creeping out, so it never reads as a rectangle)
        for (let z = z0; z <= z1; z += 1.5) { tuft(x0, z); tuft(x1, z); if (G.rnd() < 0.3) G.disc(G.rnd() < 0.5 ? x0 : x1, 0.044, z, 0.5 + G.rnd() * 0.5, 0.4 + G.rnd() * 0.5, c, 6, 0.3); }
        for (let x = x0; x <= x1; x += 1.5) { tuft(x, z0); tuft(x, z1); }
    };
    path(-4, 4, -4, LOT.z0); path(-9, 9, -4, -1.2);                                    // up to the doors + a worn apron
    path(9, 13, -27, 3); path(-18.5, -15.8, -27, 3); path(-18.5, 9, -1.2, 3);     // both sides of the barn
    path(-18.5, 30, -28, -24.2);                                                 // the back lane
    path(4, 13, 3, 9); path(26, 30, -27, 8);                                     // to the chicken yard / the pasture gate
    path(LOT.x1, 34, 7, 12.4);                                                         // round to the pond
    for (let i = 0; i < 30; i++) { const x = -17 + G.rnd() * 44, z = -27 + G.rnd() * 34; G.disc(x, 0.06, z, 0.4 + G.rnd() * 0.8, 0.3 + G.rnd() * 0.6, "#8d6e4a", 6, 0.3); }
    // dirt in the chicken yard, worn patches by the gates / troughs
    // the chicken yard: grass scratched down to dirt in patches (never a flat brown floor), a scatter of grain
    { const Y = YARDS.chick;
        for (const [x, z, rx, rz] of [[17, 0, 2.6, 2.0], [19.2, -9.2, 2.4, 1.8], [15.5, -7.2, 1.7, 1.4], [22, -3, 2.2, 1.6], [14.8, -2, 1.8, 1.5], [24, 1.5, 1.6, 1.3]]) G.disc(x, 0.04, z, rx, rz, "#a88a63", 11, 0.3);
        for (let i = 0; i < 46; i++) G.chip(Y.x0 + 1 + G.rnd() * (Y.x1 - Y.x0 - 2), 0.048, Y.z0 + 1 + G.rnd() * (Y.z1 - Y.z0 - 2), G.rnd() * 3, 0.06, 0.06, i % 3 ? "#e2c46a" : "#c9a94a"); }
    for (const [x, z, rx, rz] of [[-21, -6, 3.5, 3], [33, -6, 3.6, 3], [-38, -18, 4, 2.5], [48, -18, 4.5, 2.6], [26, -31.5, 3, 2]]) G.disc(x, 0.045, z, rx, rz, "#97805a", 12, 0.25);
}

function barn(G, R, GL, SH, S, I) {
    const B = BARN, t = 0.28, W = B.wall, cx = (B.x0 + B.x1) / 2;
    // the floor: packed earth + straw (everything INSIDE is the unlit `I` mesh: it's in the roof's shade, lit by the lanterns at night)
    I.quad([B.x0, 0.06, B.z1], [B.x1, 0.06, B.z1], [B.x1, 0.06, B.z0], [B.x0, 0.06, B.z0], "#8a7250");
    // (straw trodden into the floor: lots of small wisps, close to the floor's own colour — never big bright blobs)
    for (let i = 0; i < 150; i++) { const x = B.x0 + 0.6 + G.rnd() * (B.x1 - B.x0 - 1.2), z = B.z0 + 0.6 + G.rnd() * (B.z1 - B.z0 - 1.2), a = G.rnd() * 3.14, l = 0.25 + G.rnd() * 0.5;
        I.chip(x, 0.064, z, a, 0.05 + G.rnd() * 0.05, l, ["#b39a5c", "#c4a964", "#a38b50", "#d1b76e"][i % 4]); }
    for (let i = 0; i < 9; i++) I.disc(B.x0 + 1.5 + G.rnd() * (B.x1 - B.x0 - 3), 0.061, B.z0 + 1.5 + G.rnd() * (B.z1 - B.z0 - 3), 1.2 + G.rnd() * 1.2, 0.9 + G.rnd() * 0.9, i % 2 ? "#937a56" : "#84694a", 9, 0.3);
    // board walls: vertical boards, two reds — sides + back + the front either side of the doors
    const boards = (ax, az, bx, bz, y0, y1) => {
        const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 0.72)), ang = Math.atan2(bx - ax, bz - az);
        for (let i = 0; i < n; i++) { const tt = (i + 0.5) / n; G.rbox(ax + (bx - ax) * tt, y0, az + (bz - az) * tt, ang, t, y1 - y0, len / n - 0.02, i % 2 ? COL.barn : COL.barnDark, 0.05); }
    };
    boards(B.x0, B.z0, B.x0, B.z1, 0, W); boards(B.x1, B.z0, B.x1, B.z1, 0, W); boards(B.x0, B.z0, B.x1, B.z0, 0, W);
    boards(B.x0, B.z1, cx - B.door, B.z1, 0, W); boards(cx + B.door, B.z1, B.x1, B.z1, 0, W); boards(cx - B.door, B.z1, cx + B.door, B.z1, B.doorH, W);
    // the gambrel gables (front + back), a stone footing, white corner boards
    const gable = z => [[B.x0, W, z], [B.x1, W, z], [B.x1 - 3, 8.25, z], [cx, 9.5, z], [B.x0 + 3, 8.25, z]];
    G.poly(gable(B.z1 + t / 2), COL.barn, true); G.poly(gable(B.z0 - t / 2).reverse(), COL.barnDark, true);
    for (const [x, z] of [[B.x0, B.z0], [B.x1, B.z0], [B.x0, B.z1], [B.x1, B.z1]]) G.box(x - 0.24, x + 0.24, 0, W, z - 0.24, z + 0.24, COL.trim);
    G.box(B.x0 - 0.2, B.x1 + 0.2, 0, 0.45, B.z0 - 0.2, B.z0 + 0.2, COL.stone); G.box(B.x0 - 0.2, B.x0 + 0.2, 0, 0.45, B.z0, B.z1, COL.stone); G.box(B.x1 - 0.2, B.x1 + 0.2, 0, 0.45, B.z0, B.z1, COL.stone);
    G.box(B.x0 - 0.2, cx - B.door, 0, 0.45, B.z1 - 0.2, B.z1 + 0.2, COL.stone); G.box(cx + B.door, B.x1 + 0.2, 0, 0.45, B.z1 - 0.2, B.z1 + 0.2, COL.stone);
    // the white band under the eaves + the door frame + the sliding doors (slid open) with their white X
    G.box(B.x0 - 0.05, B.x1 + 0.05, W - 0.3, W, B.z1 + 0.14, B.z1 + 0.22, COL.trim);
    const zf = B.z1 + 0.16;
    G.box(cx - B.door - 0.3, cx - B.door, 0, B.doorH + 0.3, zf, zf + 0.1, COL.trim); G.box(cx + B.door, cx + B.door + 0.3, 0, B.doorH + 0.3, zf, zf + 0.1, COL.trim);
    G.box(cx - B.door - 0.3, cx + B.door + 0.3, B.doorH, B.doorH + 0.3, zf, zf + 0.1, COL.trim);
    G.box(B.x0 + 0.3, B.x1 - 0.3, B.doorH + 0.42, B.doorH + 0.54, zf + 0.12, zf + 0.2, COL.metal);          // the door rail
    for (const sgn of [-1, 1]) {
        const a = cx + sgn * (B.door + 0.35), b = cx + sgn * (B.door + 0.35 + B.door * 0.92), x0 = Math.min(a, b), x1 = Math.max(a, b), z = zf + 0.14;
        G.box(x0, x1, 0.12, B.doorH + 0.4, z, z + 0.1, COL.barnDark);
        for (const [p, q, r2, s2] of [[x0, 0.12, x1, 0.3], [x0, B.doorH + 0.22, x1, B.doorH + 0.4], [x0, 0.12, x0 + 0.18, B.doorH + 0.4], [x1 - 0.18, 0.12, x1, B.doorH + 0.4]]) G.box(p, r2, q, s2, z + 0.1, z + 0.15, COL.trim);
        G.stick(x0 + 0.1, 0.25, z + 0.13, x1 - 0.1, B.doorH + 0.3, z + 0.13, 0.16, COL.trim); G.stick(x1 - 0.1, 0.25, z + 0.13, x0 + 0.1, B.doorH + 0.3, z + 0.13, 0.16, COL.trim);
    }
    // the hayloft door in the front gable (white frame + X) and a hoist beam with a pulley
    G.box(cx - 1.1, cx + 1.1, 6.0, 7.9, zf, zf + 0.06, COL.barnDark);
    for (const [p, q, r2, s2] of [[-1.1, 6.0, 1.1, 6.16], [-1.1, 7.74, 1.1, 7.9], [-1.1, 6.0, -0.94, 7.9], [0.94, 6.0, 1.1, 7.9]]) G.box(cx + p, cx + r2, q, s2, zf + 0.06, zf + 0.12, COL.trim);
    G.stick(cx - 1, 6.1, zf + 0.1, cx + 1, 7.8, zf + 0.1, 0.12, COL.trim); G.stick(cx + 1, 6.1, zf + 0.1, cx - 1, 7.8, zf + 0.1, 0.12, COL.trim);
    G.box(cx - 0.12, cx + 0.12, 8.85, 9.1, B.z1, B.z1 + 1.5, COL.woodDark); G.box(cx - 0.05, cx + 0.05, 8.3, 8.85, B.z1 + 1.3, B.z1 + 1.4, COL.metal);
    // side windows: a white frame, a pane that glows at night; a light shaft from each, by day
    for (const sgn of [-1, 1]) for (const z of [-8, -14, -20]) {
        const x = sgn > 0 ? B.x1 : B.x0, o = sgn * (t / 2 + 0.02);
        G.box(Math.min(x + o, x + o + sgn * 0.08), Math.max(x + o, x + o + sgn * 0.08), 2.9, 4.3, z - 0.8, z + 0.8, COL.trim);
        GL.box(Math.min(x + o + sgn * 0.08, x + o + sgn * 0.11), Math.max(x + o + sgn * 0.08, x + o + sgn * 0.11), 3.05, 4.15, z - 0.65, z + 0.65, "#ffe2a0");
        GL.box(Math.min(x - o, x - o - sgn * 0.03), Math.max(x - o, x - o - sgn * 0.03), 3.05, 4.15, z - 0.65, z + 0.65, "#ffe2a0");     // (seen from inside)
        G.box(x + o + sgn * 0.11 - 0.02, x + o + sgn * 0.11 + 0.02, 3.05, 4.15, z - 0.04, z + 0.04, COL.trim);
        // the shaft: from the pane down across the aisle to the floor
        const xi = x - sgn * 0.3, xf = x - sgn * 5.2;
        SH.disc(xf, 0.09, z, 1.15, 0.85, "#ffe9a8", 10); SH.disc(xf, 0.092, z, 0.7, 0.5, "#fff3cf", 10);     // (a pool of window light on the floor)
    }
    // inside: posts + tie beams, the stalls (partitions, a front rail with a gap), the loft over the back + its ladder
    for (const z of [-7, -13, -19]) {
        for (const x of [-3.4, 3.4]) I.box(x - 0.14, x + 0.14, 0, W, z - 0.14, z + 0.14, COL.woodDark);
        I.box(B.x0, B.x1, W - 0.28, W, z - 0.12, z + 0.12, COL.woodDark);
        I.stick(-3.4, 4.2, z, -2.2, W - 0.2, z, 0.12, COL.woodDark); I.stick(3.4, 4.2, z, 2.2, W - 0.2, z, 0.12, COL.woodDark);
    }
    for (const sgn of [-1, 1]) {
        const xa = sgn * 3.4, xw = sgn * (B.x1 - t / 2);
        for (const z of [-5.2, -10.5, -15.8, -21.4]) I.box(Math.min(xa, xw), Math.max(xa, xw), 0, 1.35, z - 0.07, z + 0.07, COL.wood, 0.06);
        for (const [z0, z1] of [[-10.5, -5.2], [-15.8, -10.5], [-21.4, -15.8]]) {
            I.box(xa - 0.06, xa + 0.06, 0, 1.35, z0, z0 + 1.9, COL.wood, 0.06);                                // the front rail, a gap at the far end of each
            I.box(xa - 0.08, xa + 0.08, 1.3, 1.42, z0, z1, COL.woodLight);
            I.box(Math.min(xa, xw) + 0.1, Math.max(xa, xw) - 0.1, 0.06, 0.1, z0 + 0.12, z1 - 0.12, "#bfa35c");                    // deep straw bedding in each stall
            for (let i = 0; i < 26; i++) I.chip(sgn * 6.1 + (I.rnd() - 0.5) * 4.6, 0.104, (z0 + z1) / 2 + (I.rnd() - 0.5) * 4.6, I.rnd() * 3.14, 0.07, 0.3 + I.rnd() * 0.45, ["#d4ba70", "#c9ad63", "#b0954f"][i % 3]);
            haybale(I, sgn * 8.0, 0.06, z0 + 0.7, Math.PI / 2);
            I.box(sgn > 0 ? 7.2 : -8.3, sgn > 0 ? 8.3 : -7.2, 0.5, 0.9, z1 - 1.5, z1 - 0.5, COL.woodDark); I.box(sgn > 0 ? 7.3 : -8.2, sgn > 0 ? 8.2 : -7.3, 0.82, 0.88, z1 - 1.4, z1 - 0.6, "#5a9fd0");   // a water trough
        }
    }
    I.box(B.x0 + t, B.x1 - t, B.loft - 0.18, B.loft, B.z0 + t, B.loftZ, COL.wood, 0.05);
    I.box(B.x0 + t, B.x1 - t, B.loft, B.loft + 0.9, B.loftZ - 0.08, B.loftZ, COL.woodLight);
    for (let i = 0; i < 9; i++) haybale(I, -7 + (i % 5) * 3.2 + I.rnd(), B.loft + (i > 4 ? 0.55 : 0), -22.6 + (i > 4 ? 0.5 : 0) + I.rnd() * 3, I.rnd() * 0.5);
    for (let i = 0; i < 6; i++) I.prim("cone", -6 + I.rnd() * 12, B.loft, -19.5 + I.rnd() * 4.5, I.rnd() * 6, 1.3, 0.9 + I.rnd() * 0.5, 1.3, COL.hay, 0.12);
    for (const x of [1.5, 2.1]) I.stick(x, 0.06, B.loftZ + 1.3, x, B.loft + 0.9, B.loftZ + 0.1, 0.08, COL.woodLight);
    for (let i = 1; i < 9; i++) { const k = i / 9; I.box(1.5, 2.1, 0.06 + k * (B.loft + 0.8), 0.12 + k * (B.loft + 0.8), B.loftZ + 1.3 - k * 1.2 - 0.03, B.loftZ + 1.3 - k * 1.2 + 0.03, COL.woodLight); }
    // bales stacked at the back of the aisle, a wheelbarrow, pitchforks on the wall, milk churns by the door
    for (const [x, y, z, r2] of [[-1.6, 0.06, -22.6, 0], [-0.3, 0.06, -22.7, 0.05], [1.0, 0.06, -22.6, -0.04], [-0.9, 0.61, -22.6, 0.02], [0.4, 0.61, -22.7, 0]]) haybale(I, x, y, z, r2);
    S.solid.push([-0.3, -22.6, 1.3, "bench"]);
    I.rbox(2.7, 0.35, -5.6, 0.5, 0.75, 0.4, 1.2, "#3f7a4a"); I.prim("cyl", 2.9, 0.06, -4.9, 0, 0.26, 0.5, 0.08, "#333", 0, [0, Math.PI / 2]); I.stick(2.45, 0.6, -6.1, 2.2, 0.85, -6.9, 0.05, COL.woodLight); I.stick(2.95, 0.6, -6.1, 2.8, 0.85, -6.9, 0.05, COL.woodLight);
    for (const x of [-8.55, -8.2]) { I.stick(x, 0.06, -4.5, x, 2.3, -4.4, 0.05, COL.woodLight); for (const d of [-0.1, 0, 0.1]) I.stick(x + d, 2.3, -4.4, x + d, 2.75, -4.4, 0.025, COL.metal); }
    for (const [x, z] of [[cx - B.door - 1.2, B.z1 + 0.9], [cx - B.door - 1.9, B.z1 + 0.75]]) { G.prim("cyl12", x, 0.05, z, 0, 0.3, 0.72, 0.3, COL.metal, 0.05); G.prim("cyl12", x, 0.77, z, 0, 0.2, 0.16, 0.2, COL.siloCap); S.solid.push([x, z, 0.35, "prop"]); }
    // lanterns: one over the doors outside (a gooseneck), three down the aisle
    G.stick(cx, B.doorH + 1.25, zf, cx, B.doorH + 1.45, zf + 0.8, 0.06, COL.metal); G.prim("cone12", cx, B.doorH + 1.0, zf + 0.8, 0, 0.42, 0.4, 0.42, "#2f3a40");
    GL.prim("ico0", cx, B.doorH + 0.98, zf + 0.8, 0, 0.16, 0.16, 0.16, COL.lamp);
    S.lamps.push([cx, B.doorH + 0.9, zf + 0.8]);
    for (const z of [-7, -13, -19]) { G.stick(0, W - 0.28, z, 0, 3.9, z, 0.03, "#222"); G.box(-0.13, 0.13, 3.55, 3.9, z - 0.13, z + 0.13, "#3a3a3a"); GL.box(-0.1, 0.1, 3.6, 3.85, z - 0.1, z + 0.1, COL.lamp); }
    // the roof (its own mesh): gambrel slopes with an overhang, a ridge cap, the cupola + a weathervane
    const P = [[B.x0 - 0.55, W - 0.25], [B.x0 + 3, 8.42], [cx, 9.72], [B.x1 - 3, 8.42], [B.x1 + 0.55, W - 0.25]], za = B.z0 - 0.7, zb = B.z1 + 0.7, nz = 10;
    for (let i = 0; i < 4; i++) for (let j = 0; j < nz; j++) {
        const z0 = za + (zb - za) * j / nz, z1 = za + (zb - za) * (j + 1) / nz, a = P[i], b = P[i + 1], c = (i + j) % 2 ? COL.roof : COL.roofDark;
        if (i < 2) R.quad([a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0], c, true);
        else R.quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], c, true);
    }
    R.box(cx - 0.22, cx + 0.22, 9.62, 9.82, za, zb, "#3d4247");
    // …and its underside from inside: boards + rafters (unlit, like the rest of the inside)
    for (let i = 0; i < 4; i++) {
        const a = P[i], b = P[i + 1], y = -0.12;
        const q = [[a[0], a[1] + y, B.z0], [b[0], b[1] + y, B.z0], [b[0], b[1] + y, B.z1], [a[0], a[1] + y, B.z1]];
        I.quad(...q, i % 3 ? "#6f5236" : "#5f4630", true);
        for (let z = B.z0 + 1.2; z < B.z1; z += 2.35) I.stick(a[0], a[1] - 0.2, z, b[0], b[1] - 0.2, z, 0.13, "#4a3524");
    }
    I.poly(gable(B.z0 + t / 2 + 0.02), "#8a2a22", true); I.poly(gable(B.z1 - t / 2 - 0.02), "#8a2a22", true);
    R.box(cx - 1.0, cx + 1.0, 9.3, 10.7, -15, -13, COL.barn); R.box(cx - 0.75, cx + 0.75, 9.75, 10.45, -12.99, -12.95, COL.trim); R.box(cx - 0.75, cx + 0.75, 9.75, 10.45, -15.05, -15.01, COL.trim);
    R.prim("cone", cx, 10.7, -14, Math.PI / 4, 1.55, 1.1, 1.55, COL.roofDark);
    R.stick(cx, 11.7, -14, cx, 12.9, -14, 0.05, "#222"); R.box(cx - 0.6, cx + 0.6, 12.5, 12.56, -14.03, -13.97, "#222"); R.tri([cx + 0.6, 12.75, -14], [cx + 0.6, 12.3, -14], [cx + 1.0, 12.53, -14], "#222"); R.tri([cx + 1.0, 12.53, -14], [cx + 0.6, 12.3, -14], [cx + 0.6, 12.75, -14], "#222");
    // solid: the walls (a ring of circles), leaving the doorway open
    const wall = (ax, az, bx, bz) => { const len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 1.0); for (let i = 0; i <= n; i++) S.solid.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n, 0.8, "building"]); };
    wall(B.x0 + 0.5, B.z0 + 0.5, B.x0 + 0.5, B.z1 - 0.5); wall(B.x1 - 0.5, B.z0 + 0.5, B.x1 - 0.5, B.z1 - 0.5); wall(B.x0 + 0.5, B.z0 + 0.5, B.x1 - 0.5, B.z0 + 0.5);
    wall(B.x0 + 0.5, B.z1 - 0.5, cx - B.door - 0.75, B.z1 - 0.5); wall(cx + B.door + 0.75, B.z1 - 0.5, B.x1 - 0.5, B.z1 - 0.5);
}

/** Scenery another feature may take over: the farmer career drives the tractor (careers/tractor.js says false while it
 *  draws its own, drivable one at the same spot). */
export const SCENERY = { tractor: () => true, tractorAt: { x: -12.6, z: 2.6, rot: 0.55 } };
/** An old blue tractor (parked by the barn — the farmer career's ride comes later) and a hay wagon in the lot. */
function tractor(G, S, x, z, rot) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (u, w) => [x + u * c + w * s, z - u * s + w * c];      // u across, w along (its nose)
    const body = "#2f6fb0", dark = "#24507e";
    let p = P(0, 0.9); G.rbox(p[0], 0.75, p[1], rot, 0.9, 0.75, 2.0, body, 0.05);                        // the hood
    p = P(0, -0.7); G.rbox(p[0], 0.55, p[1], rot, 1.3, 0.55, 1.5, dark);                                // the rear frame
    p = P(0, -0.75); G.rbox(p[0], 1.1, p[1], rot, 0.7, 0.14, 0.6, "#3a2a1c"); G.rbox(p[0], 1.24, P(0, -1.0)[1] * 0 + p[1] - c * 0.25, rot, 0.7, 0.5, 0.12, "#3a2a1c");   // the seat
    p = P(0, 0.05); G.stick(p[0], 1.3, p[1], P(0, -0.3)[0], 1.75, P(0, -0.3)[1], 0.06, "#222"); p = P(0, -0.3); G.prim("cyl12", p[0], 1.72, p[1], rot, 0.26, 0.06, 0.26, "#222", 0, [0.5, 0]);
    p = P(0.28, 1.5); G.prim("cyl", p[0], 1.5, p[1], 0, 0.07, 0.75, 0.07, "#3a3a3a");                   // the stack
    p = P(0, 1.92); G.rbox(p[0], 0.85, p[1], rot, 0.8, 0.55, 0.08, "#c9ced2");                          // the grille
    for (const [u, w, r, t] of [[-0.85, -0.75, 0.82, 0.42], [0.85, -0.75, 0.82, 0.42], [-0.6, 1.5, 0.45, 0.24], [0.6, 1.5, 0.45, 0.24]]) {
        p = P(u, w); G.prim("cyl12", p[0] - Math.cos(rot) * t / 2, r, p[1] + Math.sin(rot) * t / 2, rot, r, t, r, "#26262a", 0.04, [0, -Math.PI / 2]);
        G.prim("cyl12", p[0] - Math.cos(rot) * (t / 2 + 0.01), r, p[1] + Math.sin(rot) * (t / 2 + 0.01), rot, r * 0.5, t + 0.02, r * 0.5, u * 1 < 0 ? "#e2b322" : "#e2b322", 0, [0, -Math.PI / 2]);
    }
    for (const u of [-0.85, 0.85]) { p = P(u, -0.75); G.rbox(p[0], 1.62, p[1], rot, 0.5, 0.08, 1.5, body); }       // the mudguards
    for (const w of [-0.9, 0.2, 1.3]) { p = P(0, w); S.solid.push([p[0], p[1], 0.95, "prop"]); }
}
function wagon(G, S, x, z, rot) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (u, w) => [x + u * c + w * s, z - u * s + w * c];
    G.rbox(x, 0.75, z, rot, 1.9, 0.14, 3.8, COL.wood, 0.06);
    for (const u of [-0.95, 0.95]) { const p = P(u, 0); G.rbox(p[0], 0.89, p[1], rot, 0.08, 0.55, 3.8, COL.woodLight); }
    for (const w of [-1.9, 1.9]) { const p = P(0, w); G.rbox(p[0], 0.89, p[1], rot, 1.9, 0.75, 0.08, COL.woodLight); }
    for (const [u, w] of [[-1.05, -1.2], [1.05, -1.2], [-1.05, 1.2], [1.05, 1.2]]) { const p = P(u, w); G.prim("cyl12", p[0] - c * 0.07, 0.5, p[1] + s * 0.07, rot, 0.5, 0.14, 0.5, COL.woodDark, 0.04, [0, -Math.PI / 2]); G.prim("cyl", p[0] - c * 0.09, 0.5, p[1] + s * 0.09, rot, 0.14, 0.18, 0.14, COL.metal, 0, [0, -Math.PI / 2]); }
    { const a = P(0, 1.9), b = P(0, 3.4); G.stick(a[0], 0.72, a[1], b[0], 0.3, b[1], 0.09, COL.woodDark); }
    for (const [u, w, y, r2] of [[-0.45, -1.1, 0.89, 0.1], [0.45, -1.0, 0.89, -0.1], [-0.4, 0.3, 0.89, 0.05], [0.42, 0.4, 0.89, 0], [0, -0.4, 1.44, 0.4], [0.1, 1.3, 0.89, 1.5]]) { const p = P(u, w); haybale(G, p[0], y, p[1], rot + Math.PI / 2 + r2); }
    for (const w of [-1.2, 0, 1.2]) { const p = P(0, w); S.solid.push([p[0], p[1], 1.05, "prop"]); }
}

function silo(G, S) {
    const { x, z, r, h } = SILO;
    G.prim("cyl12", x, 0, z, 0, r, h, r, COL.silo, 0.05);
    for (let y = 1.2; y < h; y += 1.9) G.prim("cyl12", x, y, z, 0, r + 0.05, 0.14, r + 0.05, COL.siloDark);
    G.prim("dome", x, h, z, 0, r + 0.08, 1.9, r + 0.08, COL.siloCap, 0.05);
    G.prim("cyl", x, h + 1.8, z, 0, 0.25, 0.5, 0.25, COL.siloCap);
    for (const dx of [-0.22, 0.22]) G.stick(x + dx, 0.2, z + r + 0.12, x + dx, h - 0.3, z + r + 0.12, 0.05, COL.metal);
    for (let y = 0.6; y < h - 0.4; y += 0.45) G.box(x - 0.22, x + 0.22, y, y + 0.04, z + r + 0.1, z + r + 0.14, COL.metal);
    S.solid.push([x, z, r + 0.2, "building"]);
}

/** The windmill's tower (the fan is its own turning mesh). */
function windmill(G, S) {
    const { x, z, h } = MILL, b = 1.9, tp = 0.35;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.stick(x + sx * b, 0, z + sz * b, x + sx * tp, h, z + sz * tp, 0.14, COL.metal);
    for (let i = 0; i < 5; i++) {
        const y0 = h * i / 5, y1 = h * (i + 1) / 5, w0 = b + (tp - b) * i / 5, w1 = b + (tp - b) * (i + 1) / 5;
        const C = (w, y) => [[x - w, y, z - w], [x + w, y, z - w], [x + w, y, z + w], [x - w, y, z + w]];
        const A = C(w0, y0), T = C(w1, y1);
        for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; G.stick(...A[k], ...A[n], 0.07, COL.metal); G.stick(...A[k], ...T[n], 0.05, COL.siloDark); G.stick(...A[n], ...T[k], 0.05, COL.siloDark); }
    }
    G.box(x - 0.6, x + 0.6, h, h + 0.12, z - 0.6, z + 0.6, COL.siloCap);
    G.box(x - 0.16, x + 0.16, h + 0.12, h + 0.6, z - 0.5, z + 1.0, COL.siloCap);                    // the gearbox, nose toward the road
    // the tail vane (behind, away from the road)
    G.stick(x, h + 0.36, z - 0.5, x, h + 0.36, z - 3.2, 0.06, COL.metal);
    G.quad([x, h - 0.3, z - 2.2], [x, h + 1.0, z - 2.2], [x, h + 1.3, z - 3.8], [x, h - 0.6, z - 3.8], "#c62828", true);
    // a stock tank at its foot
    G.prim("cyl12", x + 3.6, 0, z + 0.5, 0, 1.5, 0.75, 1.5, COL.siloDark, 0.05); G.prim("cyl12", x + 3.6, 0.7, z + 0.5, 0, 1.38, 0.04, 1.38, "#5a9fd0");
    G.stick(x + 0.4, 0.3, z + 0.3, x + 2.4, 0.95, z + 0.5, 0.07, COL.metal);
    S.solid.push([x, z, 2.2, "building"], [x + 3.6, z + 0.5, 1.6, "prop"]);
}
function millFan() {
    const F = new Geo(11), n = 14, r0 = 0.5, r1 = MILL.r;
    for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, b = a + 0.3, c = Math.cos, s = Math.sin;
        F.quad([c(a) * r0, s(a) * r0, 0], [c(a) * r1, s(a) * r1, 0.12], [c(b) * r1, s(b) * r1, -0.12], [c(a + 0.12) * r0, s(a + 0.12) * r0, 0], i % 2 ? "#dfe4e8" : "#c7ced4", true);
    }
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, b = (i + 1) / 28 * 6.283; F.stick(Math.cos(a) * r1 * 0.97, Math.sin(a) * r1 * 0.97, 0, Math.cos(b) * r1 * 0.97, Math.sin(b) * r1 * 0.97, 0, 0.05, COL.metal); }
    F.prim("cyl", 0, 0, -0.1, 0, 0.3, 0.3, 0.3, "#c62828", 0, [Math.PI / 2, 0]);
    return F;
}

function stand(G, T, GL, S) {
    const { x0, x1, z0, z1 } = STAND, zc = z1 - 0.5;
    G.box(x0, x1, 0.05, 0.14, z0, z1 + 0.4, COL.woodLight, 0.06);                                    // a plank deck
    G.box(x0 + 0.2, x1 - 0.2, 0.14, 1.0, zc - 0.45, zc + 0.45, COL.wood, 0.06); G.box(x0 + 0.1, x1 - 0.1, 1.0, 1.08, zc - 0.55, zc + 0.6, COL.woodLight);      // the counter
    for (let x = x0 + 0.6; x < x1 - 0.4; x += 0.72) G.box(x - 0.02, x + 0.02, 0.14, 1.0, zc + 0.45, zc + 0.47, COL.woodDark);
    G.box(x0 + 0.2, x1 - 0.2, 0.14, 2.3, z0, z0 + 0.14, COL.wood, 0.06);                               // the back wall + two shelves
    for (const y of [1.25, 1.8]) G.box(x0 + 0.3, x1 - 0.3, y, y + 0.06, z0 + 0.14, z0 + 0.6, COL.woodLight);
    for (const [x, z] of [[x0 + 0.15, z0 + 0.1], [x1 - 0.15, z0 + 0.1], [x0 + 0.15, z1 + 0.25], [x1 - 0.15, z1 + 0.25]]) { G.box(x - 0.09, x + 0.09, 0.05, 2.9, z - 0.09, z + 0.09, COL.woodDark); S.solid.push([x, z, 0.25, "prop"]); }
    // the striped awning: slopes down toward the lot
    const n = 10, ya = 3.05, yb = 2.45, za = z0 - 0.1, zb = z1 + 1.1;
    for (let i = 0; i < n; i++) {
        const xa = x0 - 0.3 + (x1 - x0 + 0.6) * i / n, xb = x0 - 0.3 + (x1 - x0 + 0.6) * (i + 1) / n, c = i % 2 ? COL.awning2 : COL.awning1;
        G.quad([xa, yb, zb], [xb, yb, zb], [xb, ya, za], [xa, ya, za], c, true);
        G.quad([xa, yb - 0.32, zb], [xb, yb - 0.32, zb], [xb, yb, zb], [xa, yb, zb], c, true);         // the valance
    }
    // goods: jars of pickles, egg trays, apples, pumpkins, honey
    for (let i = 0; i < 7; i++) { const x = x0 + 0.7 + i * 0.42; G.prim("cyl", x, 1.31, z0 + 0.36, 0, 0.13, 0.3, 0.13, COL.pickle, 0.12); G.prim("cyl", x, 1.61, z0 + 0.36, 0, 0.1, 0.04, 0.1, "#d9c26a"); }
    for (let i = 0; i < 6; i++) { const x = x1 - 0.7 - i * 0.42; G.prim("cyl", x, 1.86, z0 + 0.36, 0, 0.12, 0.24, 0.12, "#e0a526", 0.1); G.prim("cyl", x, 2.1, z0 + 0.36, 0, 0.09, 0.04, 0.09, "#fff"); }
    for (let k = 0; k < 2; k++) { const x = x0 + 0.9 + k * 0.9; G.box(x - 0.36, x + 0.36, 1.08, 1.14, zc - 0.28, zc + 0.28, "#b9a98a"); for (let i = 0; i < 12; i++) G.prim("ico0", x - 0.27 + (i % 4) * 0.18, 1.2, zc - 0.18 + Math.floor(i / 4) * 0.18, 0, 0.075, 0.1, 0.075, i % 5 ? COL.egg : "#c99a6b"); }
    // (the middle of the counter stays clear: that's where Yankel stands)
    crate(G, x1 - 2.9, 1.08, zc, 0.05, COL.apple); crate(G, x1 - 1.9, 1.08, zc, -0.04, "#8fbf3a"); crate(G, x1 - 0.9, 1.08, zc, 0.03, "#e8c33a");
    for (const [x, z, s] of [[x1 + 0.9, z1 + 0.6, 0.5], [x1 + 1.7, z1 + 0.2, 0.38], [x1 + 1.2, z1 - 0.3, 0.3], [x0 - 0.9, z1 + 0.5, 0.42]]) { G.prim("ico1", x, s * 0.72, z, G.rnd() * 6, s, s * 0.75, s, COL.pumpkin, 0.1); G.prim("cyl", x, s * 1.42, z, 0, 0.05, 0.16, 0.05, "#5a7a2a"); }
    crate(G, x0 - 1.0, 0.05, z0 + 1.2, 0.3, COL.apple, 1.1); crate(G, x0 - 1.1, 0.5, z0 + 1.25, 0.1, null, 1.1);
    // the painted board over the awning + the "eggs bought here" board on the counter front + a lantern
    T.face([x0 + 0.4, 3.05, za + 0.05], [x1 - 0.4, 3.05, za + 0.05], [x1 - 0.4, 4.25, za + 0.05], [x0 + 0.4, 4.25, za + 0.05], uvOf("stand"), true);
    G.box(x0 + 0.3, x1 - 0.3, 3.0, 4.3, za - 0.04, za + 0.03, COL.woodDark);
    T.face([x0 + 0.5, 0.25, zc + 0.5], [x0 + 2.9, 0.25, zc + 0.5], [x0 + 2.9, 0.95, zc + 0.5], [x0 + 0.5, 0.95, zc + 0.5], uvOf("eggs"));
    G.box(x1 - 0.5, x1 - 0.26, 1.95, 2.25, z1 + 0.14, z1 + 0.38, "#3a3a3a"); GL.box(x1 - 0.47, x1 - 0.29, 1.99, 2.21, z1 + 0.17, z1 + 0.35, COL.lamp); G.box(x1 - 0.4, x1 - 0.36, 2.25, 2.4, z1 + 0.24, z1 + 0.28, "#222");     // a lantern on the corner post
    S.lamps.push([x1 - 0.38, 2.1, z1 + 0.26]);
    const m = Math.ceil((x1 - x0) / 0.9); for (let i = 0; i <= m; i++) { S.solid.push([x0 + (x1 - x0) * i / m, zc, 0.55, "prop"]); S.solid.push([x0 + (x1 - x0) * i / m, z0 + 0.2, 0.45, "prop"]); }
}

function bigSign(G, T, S) {
    const { x, z, w, h, y } = SIGN, c0 = G.col.length;
    // a V of two boards, one toward each direction of traffic
    for (const sgn of [-1, 1]) {
        const rot = sgn * 0.62, c = Math.cos(rot), s = Math.sin(rot), ox = x + sgn * (w / 2) * c * 0.98, oz = z - Math.abs((w / 2) * s) * 0.9;
        const P = (u, v, o = 0) => [ox + c * u + s * o, y + v, oz - s * u + c * o];
        T.face(P(-w / 2, -h / 2, 0.06), P(w / 2, -h / 2, 0.06), P(w / 2, h / 2, 0.06), P(-w / 2, h / 2, 0.06), uvOf("big"));
        G.rbox(ox, y - h / 2 - 0.08, oz, rot, w + 0.3, h + 0.16, 0.1, COL.woodDark);
        // its back, seen from the pond: weathered planks, battens and braces (never a blank brown slab)
        for (let i = 0; i < 9; i++) { const u = -w / 2 + (i + 0.5) * w / 9, p = P(u, 0, -0.07); G.rbox(p[0], y - h / 2, p[2], rot, w / 9 - 0.04, h, 0.03, i % 2 ? "#b9ab8e" : "#a8997c", 0.08); }
        for (const v of [-h * 0.3, h * 0.3]) { const p = P(0, v, -0.11); G.rbox(p[0], y + v - 0.07, p[2], rot, w + 0.1, 0.14, 0.05, "#8a7a5e"); }
        { const a = P(-w / 2 + 0.6, -h / 2, -0.14), b = P(w / 2 - 0.6, h / 2, -0.14), c = P(-w / 2 + 0.6, 0, -0.3), d = P(-w / 2 + 0.6 - 0, 0, -0.3); G.stick(a[0], y - h / 2, a[2], b[0], y + h / 2, b[2], 0.09, "#8a7a5e"); }
        for (const u of [-w / 2 + 0.6, w / 2 - 0.6]) { const a = P(u, 0, -0.2), b = P(u, 0, -2.0); G.stick(a[0], y - 0.4, a[2], b[0], 0.05, b[2], 0.12, COL.post); }
        for (const u of [-w / 2 + 0.6, w / 2 - 0.6]) { const p = P(u, 0, -0.12); G.box(p[0] - 0.16, p[0] + 0.16, 0, y + h / 2 + 0.35, p[2] - 0.16, p[2] + 0.16, COL.post); S.solid.push([p[0], p[2], 0.35, "prop"]); }
    }
    for (let i = c0; i < G.col.length; i += 3) G.col[i] += LEAF_FLAG;          // (…and the big board with its back and posts: standing behind it there was only the board)
    // a wagon wheel + flower barrels at its foot
    for (const [bx, bz] of [[x - 3.2, z + 1.6], [x + 3.2, z + 1.6], [x, z + 2.4]]) {
        G.prim("cyl12", bx, 0, bz, 0, 0.5, 0.6, 0.5, COL.wood, 0.08); G.prim("cyl12", bx, 0.2, bz, 0, 0.53, 0.06, 0.53, COL.metal);
        for (let i = 0; i < 7; i++) G.prim("ico0", bx + (G.rnd() - 0.5) * 0.7, 0.68 + G.rnd() * 0.12, bz + (G.rnd() - 0.5) * 0.7, G.rnd() * 6, 0.16, 0.14, 0.16, ["#e84a7a", "#f6c12e", "#ffffff", "#b06ad8"][i % 4]);
        S.solid.push([bx, bz, 0.55, "prop"]);
    }
}

function pond(G, T, S) {
    const { x, z, rx, rz } = POND;
    G.disc(x, 0.04, z, rx + 1.3, rz + 1.3, "#8b7a55", 22, 0.12); G.disc(x, 0.05, z, rx + 0.5, rz + 0.5, "#6f6a48", 22, 0.08);
    for (let i = 0; i < 26; i++) {       // reeds in clumps round the far side, stones on the near bank
        const a = 1.6 + G.rnd() * 3.6, px = x + Math.sin(a) * (rx + 0.2), pz = z + Math.cos(a) * (rz + 0.2);
        for (let k = 0; k < 3; k++) G.prim("cone4", px + (G.rnd() - 0.5) * 0.7, 0.03, pz + (G.rnd() - 0.5) * 0.7, 0, 0.08, 1.1 + G.rnd() * 0.9, 0.07, k % 2 ? COL.reed : "#86a852");
        if (i % 4 === 0) G.prim("cyl", px, 1.5, pz, 0, 0.07, 0.34, 0.07, "#5a3d25");
    }
    for (let i = 0; i < 9; i++) { const a = -1.2 + G.rnd() * 2.6, s = 0.3 + G.rnd() * 0.45; G.prim("ico0", x + Math.sin(a) * (rx + 0.9), 0, z + Math.cos(a) * (rz + 0.9), G.rnd() * 6, s, s * 0.6, s, i % 2 ? COL.stone : COL.stoneDark, 0.1); }
    // a little dock from the path side
    const dx = x - rx - 0.6;
    G.box(dx, dx + 4.2, 0.32, 0.4, z - 0.9, z + 0.9, COL.woodLight, 0.08);
    for (const [px, pz] of [[dx + 0.2, z - 0.8], [dx + 0.2, z + 0.8], [dx + 4.0, z - 0.8], [dx + 4.0, z + 0.8], [dx + 2.1, z - 0.8], [dx + 2.1, z + 0.8]]) G.box(px - 0.08, px + 0.08, 0, 0.62, pz - 0.08, pz + 0.08, COL.woodDark);
    // lily pads
    for (let i = 0; i < 9; i++) { const a = G.rnd() * 6.28, k = 0.25 + G.rnd() * 0.6; G.disc(x + Math.sin(a) * rx * k, 0.105, z + Math.cos(a) * rz * k, 0.34, 0.3, i % 3 ? "#4f8f3f" : "#62a04a", 7); if (i % 3 === 0) G.prim("ico0", x + Math.sin(a) * rx * k, 0.11, z + Math.cos(a) * rz * k, 0, 0.09, 0.08, 0.09, "#f7b6cf"); }
    // the sign
    const sx = x - rx - 1.6, sz = z + rz * 0.75;
    G.box(sx - 0.06, sx + 0.06, 0, 1.5, sz - 0.06, sz + 0.06, COL.post);
    T.face([sx - 0.9, 0.95, sz + 0.07], [sx + 0.9, 0.95, sz + 0.07], [sx + 0.9, 1.55, sz + 0.07], [sx - 0.9, 1.55, sz + 0.07], uvOf("pond"), true);
    // solid: a ring round the water (she doesn't wade; the ducks do)
    const n = 26; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; S.solid.push([x + Math.sin(a) * (rx - 0.5), z + Math.cos(a) * (rz - 0.5), 1.0, "prop"]); }
    S.solid.push([x, z, Math.min(rx, rz) - 1.2, "prop"]);
}
function pondWater() { const W = new Geo(5); W.disc(POND.x, 0.09, POND.z, POND.rx, POND.rz, COL.water, 26, 0.06); W.disc(POND.x + 0.6, 0.095, POND.z - 0.4, POND.rx * 0.62, POND.rz * 0.6, "#3a86ad", 18, 0.1); return W; }

function plots(G, T, S) {
    const P = PLOTS;
    for (let r = 0; r < P.rows; r++) for (let c = 0; c < P.cols; c++) {
        const x0 = P.x0 + c * (P.w + P.gapX), z0 = P.z0 + r * (P.d + P.gapZ), x1 = x0 + P.w, z1 = z0 + P.d;
        G.box(x0, x1, 0, 0.16, z0, z1, COL.soil, 0.05);
        for (let k = 0; k < 6; k++) { const x = x0 + 0.5 + k * (P.w - 1) / 5; G.box(x - 0.2, x + 0.2, 0.16, 0.25, z0 + 0.25, z1 - 0.25, k % 2 ? COL.soilDark : "#75543a"); }
        for (const [a, b, cc, d] of [[x0 - 0.08, x0, z0, z1], [x1, x1 + 0.08, z0, z1], [x0 - 0.08, x1 + 0.08, z0 - 0.08, z0], [x0 - 0.08, x1 + 0.08, z1, z1 + 0.08]]) G.box(a, b, 0, 0.22, cc, d, COL.woodLight);
        G.box(x0 + 0.25, x0 + 0.31, 0.16, 0.62, z1 - 0.34, z1 - 0.28, COL.woodLight); G.box(x0 + 0.1, x0 + 0.46, 0.5, 0.72, z1 - 0.33, z1 - 0.3, COL.white);     // a row stake (blank: nothing's planted)
    }
    // the scarecrow
    const { x, z } = SCARECROW;
    G.box(x - 0.07, x + 0.07, 0, 2.5, z - 0.07, z + 0.07, COL.post); G.box(x - 1.1, x + 1.1, 1.75, 1.87, z - 0.05, z + 0.05, COL.post);
    G.box(x - 0.42, x + 0.42, 1.15, 1.95, z - 0.2, z + 0.2, COL.shirt, 0.1); G.box(x - 1.0, x - 0.42, 1.68, 1.94, z - 0.13, z + 0.13, COL.shirt); G.box(x + 0.42, x + 1.0, 1.68, 1.94, z - 0.13, z + 0.13, COL.shirt);
    G.box(x - 0.36, x + 0.36, 0.55, 1.15, z - 0.17, z + 0.17, COL.denim, 0.08);
    G.prim("ico1", x, 2.0, z, 0, 0.3, 0.33, 0.3, "#d9b98a"); G.prim("cyl12", x, 2.5, z, 0, 0.62, 0.05, 0.62, COL.straw); G.prim("cone", x, 2.53, z, 0, 0.34, 0.36, 0.34, COL.straw, 0.1);
    for (const sx of [-1.12, 1.12]) for (let i = 0; i < 4; i++) G.stick(x + sx, 1.8, z, x + sx * 1.18, 1.62 + i * 0.1, z + (i - 1.5) * 0.08, 0.03, COL.straw);
    for (let i = 0; i < 5; i++) G.stick(x + (i - 2) * 0.12, 0.55, z, x + (i - 2) * 0.16, 0.36, z + 0.03, 0.03, COL.straw);
    G.box(x - 0.12, x - 0.06, 2.12, 2.18, z + 0.28, z + 0.3, "#222"); G.box(x + 0.06, x + 0.12, 2.12, 2.18, z + 0.28, z + 0.3, "#222");
    S.solid.push([x, z, 0.4, "prop"]);
    // the board by the gate
    const Y = YARDS.plots, bx = Y.x1 + 0.5, bz = Y.gate[1] + 3.2;
    for (const dz of [-1.2, 1.2]) G.box(bx - 0.06, bx + 0.06, 0, 1.9, bz + dz - 0.06, bz + dz + 0.06, COL.post);
    T.face([bx + 0.08, 1.0, bz + 1.35], [bx + 0.08, 1.0, bz - 1.35], [bx + 0.08, 1.9, bz - 1.35], [bx + 0.08, 1.9, bz + 1.35], uvOf("plots"), true);
}

/** The neighbours' pens: six small pens along the back lane, each a low fence with a gap for a gate, a little hutch with
 *  a ramp, a water bowl and a board on a post (the "free" board until a player's pen moves in — live.js paints her name). */
function neighbours(G, T, S) {
    const { z0, z1 } = NEIGH, HUT = ["#b3261e", "#3f7a4a", "#2f6fb0", "#c98a2e", "#7a4a8a", "#8a6a47"];
    S.nbPlates = [];
    const run = (ax, az, bx, bz) => {                       // (lighter than the yards' fence: two rails, a post every 3 m)
        const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.95)), ang = Math.atan2(bx - ax, bz - az);
        for (let i = 0; i <= n; i++) G.rbox(ax + (bx - ax) * i / n, 0, az + (bz - az) * i / n, ang, 0.13, 1.05, 0.13, COL.post);
        for (const y of [0.36, 0.82]) G.rbox((ax + bx) / 2, y, (az + bz) / 2, ang, 0.06, 0.11, len, COL.rail);
        const m = Math.max(1, Math.ceil(len / 0.8)); for (let i = 0; i <= m; i++) S.solid.push([ax + (bx - ax) * i / m, az + (bz - az) * i / m, 0.4, "rail"]);
    };
    NEIGH.pens.forEach(([x0, x1], i) => {
        const cx = (x0 + x1) / 2;
        run(x0, z0, x1, z0); if (!NEIGH.pens.some(p => p[1] === x0)) run(x0, z0, x0, z1); run(x1, z0, x1, z1); run(x0, z1, cx - 0.7, z1); run(cx + 0.7, z1, x1, z1);
        const hx = cx, hz = z0 + 1.25, c = HUT[i % HUT.length];
        for (const [px, pz] of [[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.5], [0.8, 0.5]]) G.box(hx + px - 0.05, hx + px + 0.05, 0, 0.25, hz + pz - 0.05, hz + pz + 0.05, COL.woodDark);
        G.box(hx - 0.95, hx + 0.95, 0.25, 1.15, hz - 0.65, hz + 0.65, c, 0.06);
        G.quad([hx - 1.15, 1.1, hz + 0.9], [hx + 1.15, 1.1, hz + 0.9], [hx + 1.15, 1.62, hz - 0.8], [hx - 1.15, 1.62, hz - 0.8], COL.roofDark, true);
        G.tri([hx - 0.95, 1.15, hz + 0.65], [hx - 0.95, 1.15, hz - 0.65], [hx - 0.95, 1.56, hz - 0.65], c); G.tri([hx + 0.95, 1.15, hz - 0.65], [hx + 0.95, 1.15, hz + 0.65], [hx + 0.95, 1.56, hz - 0.65], c);
        G.box(hx - 0.3, hx + 0.3, 0.3, 0.9, hz + 0.65, hz + 0.67, "#2a1a12"); G.box(hx - 0.36, hx + 0.36, 0.9, 0.96, hz + 0.65, hz + 0.7, COL.trim);
        G.quad([hx - 0.3, 0.3, hz + 0.66], [hx + 0.3, 0.3, hz + 0.66], [hx + 0.3, 0.04, hz + 1.4], [hx - 0.3, 0.04, hz + 1.4], COL.woodLight, true);
        G.box(x1 - 1.9, x1 - 0.6, 0, 0.2, z1 - 1.5, z1 - 1.1, COL.woodDark);
        G.prim("cyl12", x0 + 0.9, 0.03, z1 - 0.9, 0, 0.24, 0.07, 0.24, COL.siloDark); G.prim("cyl12", x0 + 0.9, 0.095, z1 - 0.9, 0, 0.2, 0.01, 0.2, "#5a9fd0");
        S.solid.push([hx, hz, 0.95, "building"]);
        const bx = cx + 1.75, bz = z1 + 0.12;                 // the board: on a post just outside the gate
        G.box(bx - 0.05, bx + 0.05, 0, 1.75, bz - 0.11, bz - 0.01, COL.post); G.box(bx - 0.82, bx + 0.82, 1.14, 1.72, bz - 0.02, bz + 0.02, COL.woodDark);
        G.box(bx - 0.76, bx + 0.76, 1.19, 1.67, bz + 0.02, bz + 0.03, COL.woodLight);          // (bare planks until somebody's pen moves in)
        S.nbPlates.push({ x: bx, y: 1.43, z: bz + 0.045, w: 1.52, h: 0.48 });
    });
}

function yardsAndProps(G, T, GL, S) {
    for (const k of Object.keys(YARDS)) if (!YARDS[k].inside && !YARDS[k].small) yard(G, S, YARDS[k]);
    neighbours(G, T, S);
    // the lot's yard fence (white boards) with the walk-through gate at x 0 + the road-front fences either side of the lot
    fenceRun(G, S, LOT.x0, LOT.z0 - 0.5, -5.2, LOT.z0 - 0.5, true); fenceRun(G, S, 5.2, LOT.z0 - 0.5, LOT.x1, LOT.z0 - 0.5, true);
    fenceRun(G, S, FOOT.x0 + 1, 35.2, LOT.x0, 35.2, true); fenceRun(G, S, LOT.x1, 35.2, FOOT.x1 - 1, 35.2, true);
    fenceRun(G, S, LOT.x0, 35.2, LOT.x0, LOT.z0 - 0.5, true); fenceRun(G, S, LOT.x1, 35.2, LOT.x1, 12.4, true);
    // the gate arch (ARCH: high enough that a phone held upright's camera comes in under the board behind her): two tall posts + a beam + the petting-zoo board
    for (const x of [-5.2, 5.2]) { G.box(x - 0.18, x + 0.18, 0, ARCH, LOT.z0 - 0.68, LOT.z0 - 0.32, COL.post); S.solid.push([x, LOT.z0 - 0.5, 0.35, "prop"]); }
    G.box(-5.6, 5.6, ARCH - 0.15, ARCH + 0.1, LOT.z0 - 0.66, LOT.z0 - 0.34, COL.woodDark);
    T.face([-2.4, ARCH - 1.15, LOT.z0 - 0.3], [2.4, ARCH - 1.15, LOT.z0 - 0.3], [2.4, ARCH - 0.2, LOT.z0 - 0.3], [-2.4, ARCH - 0.2, LOT.z0 - 0.3], uvOf("zoo"), true);
    // two posts in the gateway: people walk through, a car doesn't
    const bollard = (x, z) => { G.prim("cyl", x, 0, z, 0, 0.16, 0.95, 0.16, COL.post); G.prim("cyl", x, 0.95, z, 0, 0.19, 0.08, 0.19, COL.white); S.solid.push([x, z, 0.3, "prop"]); };
    for (const x of [-3.5, -1.75, 0, 1.75, 3.5]) bollard(x, LOT.z0 - 0.5);
    bollard(LOT.x1, 11);                                                         // (the gap to the pond path: the same)
    // …and the farm's two sides are fenced back to the yards, so the only way in on wheels is the lot
    fenceRun(G, S, FOOT.x0 + 1, 35.2, FOOT.x0 + 1, YARDS.sheep.z1, true); fenceRun(G, S, FOOT.x0 + 1, YARDS.sheep.z1, YARDS.sheep.x0, YARDS.sheep.z1, true);
    fenceRun(G, S, FOOT.x1 - 1, 35.2, FOOT.x1 - 1, YARDS.cow.z1, true); fenceRun(G, S, FOOT.x1 - 1, YARDS.cow.z1, YARDS.cow.x1, YARDS.cow.z1, true);
    // the feed dispenser: a red gumball-style machine on a post
    { const { x, z } = FEED;
        G.box(x - 0.09, x + 0.09, 0, 0.95, z - 0.09, z + 0.09, COL.metal); G.box(x - 0.3, x + 0.3, 0.95, 1.3, z - 0.26, z + 0.26, "#c62828");
        G.prim("cyl12", x, 1.3, z, 0, 0.3, 0.5, 0.3, "#cfe6ee", 0.03); G.prim("cyl12", x, 1.32, z, 0, 0.26, 0.3, 0.26, "#c9a45a", 0.15); G.prim("cyl12", x, 1.8, z, 0, 0.32, 0.07, 0.32, "#c62828");
        G.box(x - 0.08, x + 0.08, 1.02, 1.14, z + 0.26, z + 0.34, COL.metal); G.box(x - 0.14, x + 0.14, 0.9, 0.96, z + 0.2, z + 0.42, COL.metal);
        T.face([x - 0.42, 1.95, z + 0.02], [x + 0.42, 1.95, z + 0.02], [x + 0.42, 2.28, z + 0.02], [x - 0.42, 2.28, z + 0.02], uvOf("feed"), true);
        G.box(x - 0.03, x + 0.03, 1.87, 1.95, z - 0.03, z + 0.03, COL.metal);
        S.solid.push([x, z, 0.4, "prop"]); }
    // the sheep + goat yard: things to climb, a hay rack, a trough, the board
    for (const [x, z, kind] of CLIMB) {
        if (kind === "rock") { G.prim("ico1", x, -0.3, z, 0.4, 1.9, 1.5, 1.5, COL.stone, 0.12); G.prim("ico1", x + 1.3, -0.2, z + 0.6, 1, 1.1, 0.9, 1.0, COL.stoneDark, 0.12); S.solid.push([x, z, 1.7, "prop"], [x + 1.3, z + 0.6, 1.05, "prop"]); }
        if (kind === "spool") { G.prim("cyl12", x, 0, z, 0, 1.0, 0.1, 1.0, COL.woodLight, 0.06); G.prim("cyl12", x, 0.1, z, 0, 0.45, 0.72, 0.45, COL.wood); G.prim("cyl12", x, 0.82, z, 0, 1.0, 0.1, 1.0, COL.woodLight, 0.06); S.solid.push([x, z, 0.95, "bench"]); }
        if (kind === "crates") { crate(G, x, 0, z, 0.2, null, 1.5); crate(G, x + 1.2, 0, z + 0.3, -0.3, null, 1.5); crate(G, x + 0.5, 0.63, z + 0.1, 0.5, null, 1.4); S.solid.push([x + 0.5, z + 0.1, 1.0, "bench"]); }
        if (kind === "bales") { haybale(G, x, 0, z, 0.2); haybale(G, x + 0.3, 0, z + 0.9, 0.1); haybale(G, x + 0.15, 0.55, z + 0.45, 0.6); G.stick(x - 0.9, 0, z - 0.6, x + 0.1, 1.05, z + 0.3, 0.5, COL.woodLight); S.solid.push([x + 0.15, z + 0.45, 0.9, "bench"]); }
    }
    { const Y = YARDS.sheep, x = Y.x1 - 0.5, z = Y.gate[1] + 3.6; G.box(x - 0.06, x + 0.06, 0, 2.2, z - 0.06, z + 0.06, COL.post); T.face([x + 0.08, 1.4, z + 0.85], [x + 0.08, 1.4, z - 0.85], [x + 0.08, 2.25, z - 0.85], [x + 0.08, 2.25, z + 0.85], uvOf("goats"), true); }
    G.box(-36, -32, 0.35, 0.5, -20.6, -19.8, COL.wood); for (const x of [-35.8, -32.2]) G.box(x - 0.08, x + 0.08, 0, 1.3, -20.3, -20.1, COL.woodDark);
    for (let i = 0; i < 7; i++) G.stick(-35.6 + i * 0.55, 0.5, -19.85, -35.6 + i * 0.55, 1.3, -20.6, 0.04, COL.woodDark); G.box(-35.8, -32.2, 0.5, 1.1, -20.55, -20.0, COL.hay, 0.12);
    S.solid.push([-35, -20.2, 0.7, "prop"], [-33, -20.2, 0.7, "prop"]);
    G.box(-24, -21.4, 0, 0.5, 3.6, 4.6, COL.woodDark); G.box(-23.9, -21.5, 0.42, 0.47, 3.7, 4.5, "#5a9fd0"); S.solid.push([-23.3, 4.1, 0.6, "prop"], [-22.1, 4.1, 0.6, "prop"]);
    tree(G, S, -47, -17, 1.15, "oak");
    // the chicken yard: the coop on legs with a ramp + nest boxes, a feeder, a waterer
    { const x = 22.5, z = -9.5;
        for (const [px, pz] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]]) G.box(x + px - 0.08, x + px + 0.08, 0, 0.7, z + pz - 0.08, z + pz + 0.08, COL.woodDark);
        G.box(x - 1.8, x + 1.8, 0.7, 2.2, z - 1.4, z + 1.4, COL.barn, 0.06);
        G.quad([x - 2.1, 2.15, z + 1.7], [x + 2.1, 2.15, z + 1.7], [x + 2.1, 3.0, z], [x - 2.1, 3.0, z], COL.roof, true); G.quad([x - 2.1, 3.0, z], [x + 2.1, 3.0, z], [x + 2.1, 2.15, z - 1.7], [x - 2.1, 2.15, z - 1.7], COL.roofDark, true);
        G.tri([x - 1.8, 2.2, z + 1.4], [x - 1.8, 2.2, z - 1.4], [x - 1.8, 2.95, z], COL.barn); G.tri([x + 1.8, 2.2, z - 1.4], [x + 1.8, 2.2, z + 1.4], [x + 1.8, 2.95, z], COL.barn);
        G.box(x - 1.82, x - 1.8, 0.85, 1.45, z - 0.3, z + 0.3, "#2a1a12"); G.box(x - 1.86, x - 1.8, 0.8, 0.86, z - 0.38, z + 0.38, COL.trim); G.box(x - 1.86, x - 1.8, 1.45, 1.51, z - 0.38, z + 0.38, COL.trim);
        G.quad([x - 1.8, 0.82, z + 0.35], [x - 1.8, 0.82, z - 0.35], [x - 3.6, 0.06, z - 0.35], [x - 3.6, 0.06, z + 0.35], COL.woodLight, true);
        for (let i = 1; i < 6; i++) { const k = i / 6; G.box(x - 1.8 - k * 1.8 - 0.03, x - 1.8 - k * 1.8 + 0.03, 0.84 - k * 0.76, 0.9 - k * 0.76, z - 0.35, z + 0.35, COL.woodDark); }
        G.box(x - 1.4, x + 1.4, 0.9, 1.5, z + 1.4, z + 1.95, COL.woodLight, 0.06); for (const dx of [-0.47, 0.47]) G.box(x + dx - 0.02, x + dx + 0.02, 0.9, 1.5, z + 1.4, z + 1.96, COL.woodDark);
        for (const dx of [-0.93, 0, 0.93]) { G.box(x + dx - 0.36, x + dx + 0.36, 1.0, 1.42, z + 1.94, z + 1.97, "#2a1a12"); G.disc(x + dx, 1.02, z + 1.72, 0.3, 0.2, COL.straw, 7); }
        G.box(x - 0.45, x + 0.45, 1.3, 1.75, z - 1.43, z - 1.4, "#ffe2a0");
        S.solid.push([x - 0.9, z, 1.5, "building"], [x + 0.9, z, 1.5, "building"]);
        // a hen-sized feeder (a little galvanised hopper on a pan) + a shallow water dish
        G.prim("cyl12", 17, 0.04, 0, 0, 0.27, 0.05, 0.27, COL.metal); G.prim("cyl12", 17, 0.09, 0, 0, 0.13, 0.26, 0.13, COL.siloDark); G.prim("cone12", 17, 0.35, 0, 0, 0.17, 0.1, 0.17, COL.siloCap); G.prim("cyl12", 17, 0.085, 0, 0, 0.24, 0.012, 0.24, "#d9b25a");
        G.prim("cyl12", 15.5, 0.04, -7.5, 0, 0.26, 0.06, 0.26, COL.siloDark); G.prim("cyl12", 15.5, 0.095, -7.5, 0, 0.22, 0.01, 0.22, "#5a9fd0");
        S.solid.push([17, 0, 0.2, "prop"]);
    }
    // the pasture: a shade oak, a trough, a salt lick, the cow's board + the brush on its hook
    tree(G, S, 50, -15, 1.45, "oak");
    G.box(38, 41.2, 0, 0.6, 4.4, 5.6, COL.metal); G.box(38.1, 41.1, 0.52, 0.57, 4.5, 5.5, "#5a9fd0"); S.solid.push([38.8, 5, 0.7, "prop"], [40.4, 5, 0.7, "prop"]);
    // a hay manger: a V of slats on legs, hay spilling out
    for (const x of [45, 47]) for (const z of [-3.4, -2.6]) G.box(x - 0.05, x + 0.05, 0, 0.75, z - 0.05, z + 0.05, COL.woodDark);
    G.box(44.9, 47.1, 0.7, 0.78, -3.5, -2.5, COL.wood); for (let i = 0; i < 8; i++) { const x = 45.05 + i * 0.27; G.stick(x, 0.78, -3.0, x, 1.25, -3.45, 0.04, COL.woodLight); G.stick(x, 0.78, -3.0, x, 1.25, -2.55, 0.04, COL.woodLight); }
    G.box(45, 47, 0.82, 1.2, -3.3, -2.7, COL.hay, 0.12); G.prim("cone", 46, 1.15, -3, 0.4, 0.9, 0.3, 0.3, COL.hayDark, 0.1); S.solid.push([45.5, -3, 0.6, "prop"], [46.5, -3, 0.6, "prop"]);
    { const Y = YARDS.cow, x = Y.x0 + 0.5, z = Y.gate[1] + 3.8; G.box(x - 0.06, x + 0.06, 0, 2.2, z - 0.06, z + 0.06, COL.post); T.face([x - 0.08, 1.4, z - 0.85], [x - 0.08, 1.4, z + 0.85], [x - 0.08, 2.25, z + 0.85], [x - 0.08, 2.25, z - 0.85], uvOf("cow"), true);
        const bz = Y.gate[1] - 3.4; G.box(x - 0.07, x + 0.07, 0, 1.6, bz - 0.07, bz + 0.07, COL.post); T.face([x - 0.09, 1.05, bz - 0.6], [x - 0.09, 1.05, bz + 0.6], [x - 0.09, 1.65, bz + 0.6], [x - 0.09, 1.65, bz - 0.6], uvOf("brush"), true);
        G.box(x - 0.2, x - 0.07, 0.72, 0.84, bz - 0.2, bz + 0.2, "#a0522d"); G.box(x - 0.26, x - 0.2, 0.7, 0.86, bz - 0.2, bz + 0.2, "#e8d9a8"); }
    // her pen: the hutch, a trough, the board on the gate
    { const Y = YARDS.pen, x = Y.x1 - 4, z = Y.z0 + 3.4;
        G.box(x - 2, x + 2, 0.3, 1.9, z - 1.5, z + 1.5, COL.woodLight, 0.06); for (const [px, pz] of [[-1.8, -1.3], [1.8, -1.3], [-1.8, 1.3], [1.8, 1.3]]) G.box(x + px - 0.08, x + px + 0.08, 0, 0.3, z + pz - 0.08, z + pz + 0.08, COL.woodDark);
        G.quad([x - 2.3, 1.85, z + 1.85], [x + 2.3, 1.85, z + 1.85], [x + 2.3, 2.7, z - 1.75], [x - 2.3, 2.7, z - 1.75], "#3f7a4a", true);
        G.tri([x - 2, 1.9, z + 1.5], [x - 2, 1.9, z - 1.5], [x - 2, 2.62, z - 1.5], COL.woodLight); G.tri([x + 2, 1.9, z - 1.5], [x + 2, 1.9, z + 1.5], [x + 2, 2.62, z - 1.5], COL.woodLight); G.box(x - 2, x + 2, 1.9, 2.62, z - 1.5, z - 1.44, COL.woodLight);
        G.box(x - 0.5, x + 0.5, 0.35, 1.35, z + 1.5, z + 1.53, "#2a1a12"); G.quad([x - 0.5, 0.35, z + 1.52], [x + 0.5, 0.35, z + 1.52], [x + 0.5, 0.05, z + 2.6], [x - 0.5, 0.05, z + 2.6], COL.wood, true);
        S.solid.push([x - 1, z, 1.5, "building"], [x + 1, z, 1.5, "building"]);
        G.box(Y.x0 + 2, Y.x0 + 4.4, 0, 0.42, Y.z1 - 2.6, Y.z1 - 1.8, COL.woodDark); G.box(Y.x0 + 2.1, Y.x0 + 4.3, 0.35, 0.4, Y.z1 - 2.5, Y.z1 - 1.9, "#5a9fd0"); S.solid.push([Y.x0 + 3.2, Y.z1 - 2.2, 0.8, "prop"]);
        const gx = Y.gate[0] + Y.gate[2] + 1.6, gz = Y.z1 + 0.12;
        T.face([gx - 1.35, 0.95, gz], [gx + 1.35, 0.95, gz], [gx + 1.35, 1.85, gz], [gx - 1.35, 1.85, gz], uvOf("pen"), true); G.box(gx - 1.4, gx + 1.4, 0.9, 1.9, gz - 0.07, gz - 0.02, COL.woodDark);
        S.penPlate = { x: gx, y: 1.4, z: gz + 0.03, w: 2.7, h: 0.9 };
    }
    // the orchard + beehives round the windmill; poplars along the back as a windbreak; a couple of pines
    for (const [x, z] of [[-55, 30], [-48, 31], [-36, 30], [-55, 16], [-36, 15], [-30, 23]]) tree(G, S, x, z, 0.95, "apple");
    for (const [x, z] of [[-52, 11.5], [-50.6, 11.5], [-49.2, 11.5]]) { G.box(x - 0.3, x + 0.3, 0.25, 0.95, z - 0.3, z + 0.3, COL.white, 0.05); G.box(x - 0.36, x + 0.36, 0.95, 1.02, z - 0.36, z + 0.36, COL.siloCap); G.box(x - 0.34, x + 0.34, 0, 0.25, z - 0.34, z + 0.34, COL.woodDark); S.solid.push([x, z, 0.4, "prop"]); }
    for (let x = FOOT.x0 + 3; x <= FOOT.x1 - 2; x += 6.3) tree(G, S, x + (G.rnd() - 0.5) * 1.5, FOOT.z0 - 2.4 + (G.rnd() - 0.5), 1 + G.rnd() * 0.3, "poplar");
    for (const [x, z] of [[58, 12], [57, -27], [-57, -25], [53, 30]]) tree(G, S, x, z, 1.1, "pine");
    tree(G, S, 55, 24, 1.2, "oak");
    // a lamp post in the lot, a hitching rail, a bench by the pond, round bales in the pasture corner
    G.box(22.9, 23.1, 0, 4.6, 11.9, 12.1, COL.woodDark); G.stick(23, 4.5, 12, 23, 4.7, 13, 0.07, COL.woodDark); G.prim("cone12", 23, 4.25, 13, 0, 0.4, 0.36, 0.4, "#2f3a40"); GL.prim("ico0", 23, 4.22, 13, 0, 0.15, 0.15, 0.15, COL.lamp);
    S.lamps.push([23, 4.15, 13]); S.solid.push([23, 12, 0.3, "prop"]);
    for (const x of [8, 11.6]) G.box(x - 0.09, x + 0.09, 0, 1.05, 12.4, 12.6, COL.post); G.box(7.8, 11.8, 0.95, 1.07, 12.44, 12.56, COL.rail); S.solid.push([8, 12.5, 0.3, "rail"], [9.8, 12.5, 0.3, "rail"], [11.6, 12.5, 0.3, "rail"]);
    G.box(30.6, 33, 0.42, 0.5, 13.3, 13.9, COL.woodLight); G.box(30.6, 33, 0.5, 1.0, 13.3, 13.38, COL.woodLight); for (const x of [30.8, 32.8]) G.box(x - 0.06, x + 0.06, 0, 0.45, 13.35, 13.85, COL.woodDark); S.solid.push([31.2, 13.6, 0.45, "bench"], [32.4, 13.6, 0.45, "bench"]);
    for (const [x, z, r2] of [[54, 3, 0.3], [52.2, 4.6, 1.2]]) { haybale(G, x, 0.75, z, r2, true); S.solid.push([x, z, 0.9, "prop"]); }
}
const ARCH = 4.95;
/** 🌙 The farm after dark (ci/polish-away): what its lights throw on the ground, two strings of bulbs from the gate arch to the barn,
 *  a lantern by every gate she can walk through. → the light on the ground (one additive mesh: town/spill.js). */
function afterDark(G, GL, S) {
    const L = new Patches(), z0 = LOT.z0 - 0.5, zb = BARN.z1 + 0.1;
    for (const [x, y, z] of S.lamps) if (z > 0) L.disc(x, z, y > 4 ? 8 : 5, { k: 0.95 });          // (the barn's own lamp: in the doors' light)
    // out of the open barn doors, down the apron · the side windows
    L.front({ x: 0, z: BARN.z1, nx: 0, nz: 1, ux: 1, uz: 0, w: BARN.door * 2, d: 11, k: 0.42 });
    for (const s of [-1, 1]) for (const z of [-8, -14, -20]) L.front({ x: s > 0 ? BARN.x1 : BARN.x0, z, nx: s, nz: 0, ux: 0, uz: 1, w: 2.4, d: 5, k: 0.75 });
    // the strings of bulbs, and the way in under them
    for (const s of [-1, 1]) {
        const at = k => [s * (5.2 + 2.2 * k), ARCH + 0.02 - Math.sin(k * Math.PI) * 0.8, z0 + (zb - z0) * k];
        for (let i = 0; i < 4; i++) G.stick(...at(i / 4), ...at((i + 1) / 4), 0.025, "#2a2a2a");
        for (let i = 1; i < 10; i++) { const [x, y, z] = at(i / 10); GL.prim("ico0", x, y - 0.12, z, i, 0.1, 0.12, 0.1, i % 3 ? COL.lamp : "#ffb35c"); }
    }
    for (let i = 0; i < 13; i++) GL.prim("ico0", -5 + i * 10 / 12, ARCH + 0.2, z0 + 0.12, i, 0.1, 0.1, 0.1, i % 3 ? COL.lamp : "#ffb35c");
    L.strip(0, z0 - 1, 0, z0 + 1.5, 6, { k: 0.45 }); L.strip(0, z0 + 2, 0, zb + 3, 6, { k: 0.34 });
    // the lanterns: on the post beside each gate
    const lantern = (x, z) => {
        G.box(x - 0.07, x + 0.07, 0, 1.75, z - 0.07, z + 0.07, COL.post); G.box(x - 0.15, x + 0.15, 2.06, 2.12, z - 0.15, z + 0.15, "#3a3a3a");
        GL.box(x - 0.09, x + 0.09, 1.75, 2.06, z - 0.09, z + 0.09, COL.lamp); L.disc(x, z, 4.6, { k: 0.8, seg: 10 }); S.solid.push([x, z, 0.2, "prop"]);
    };
    for (const id of ["sheep", "chick", "cow", "plots", "pen"]) { const [x, z, hw, axis] = YARDS[id].gate, o = hw + 0.75; if (axis === "z") lantern(x + (x > (YARDS[id].x0 + YARDS[id].x1) / 2 ? 0.45 : -0.45), z - o); else lantern(x - o, z + 0.45); }
    for (const x of [-6.4, 11.9, 41]) lantern(x, NEIGH.z1 + 1.2);
    return L;
}

// ── the model ────────────────────────────────────────────────────────────────────────────────────────────────────
let BUILT = null;
/** Build it once (every lap's copy clones it: geometry + materials shared). */
export function buildFarm() {
    if (BUILT) return BUILT;
    const G = new Geo(1301), R = new Geo(2), T = new Geo(3), GL = new Geo(4), SH = new Geo(6), I = new Geo(8), S = { solid: [], lamps: [], penPlate: null };
    grounds(G); barn(G, R, GL, SH, S, I); if (SCENERY.tractor()) tractor(G, S, -12.6, 2.6, 0.55); wagon(G, S, 17.5, 13.6, 1.35); silo(G, S); windmill(G, S); stand(G, T, GL, S); bigSign(G, T, S); pond(G, T, S); plots(G, T, S); yardsAndProps(G, T, GL, S);
    // the stall plates: over each stall's rail, facing the aisle
    STALLS.forEach(([x, z], i) => {
        const sgn = Math.sign(x), xa = sgn * 3.32, uv = uvOf("plate" + i);
        if (sgn > 0) T.face([xa, 1.5, z - 0.8], [xa, 1.5, z + 0.8], [xa, 2.1, z + 0.8], [xa, 2.1, z - 0.8], uv);
        else T.face([xa, 1.5, z + 0.8], [xa, 1.5, z - 0.8], [xa, 2.1, z - 0.8], [xa, 2.1, z + 0.8], uv);
        I.box(Math.min(xa + sgn * 0.02, xa + sgn * 0.08), Math.max(xa + sgn * 0.02, xa + sgn * 0.08), 1.42, 2.16, z - 0.86, z + 0.86, COL.woodDark);
    });
    const dark = afterDark(G, GL, S);          // (last: it takes nothing from the dice the rest is drawn with)
    const group = new THREE.Group(); group.name = "KugelAcres";
    const mesh = (name, geo, mat, cast = false) => { const m = new THREE.Mesh(geo.geometry(), mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
    const flat = o => Object.assign(new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, flatShading: true, roughness: 0.94 }, o)), { name: o.name });
    mesh("FarmStatic", G, seeThrough(flat({ name: "FarmStatic" })), true);
    mesh("FarmInside", I, Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), { name: "FarmInside" })).receiveShadow = false;
    mesh("FarmRoof", R, flat({ name: "FarmRoof", side: THREE.DoubleSide, roughness: 0.8 }), true);
    packSheet(mesh("FarmSigns", T, Object.assign(seeThrough(new THREE.MeshStandardMaterial({ map: atlas(), roughness: 0.85 }), { all: true }), { name: "FarmSigns" })).material, ctx.renderer);      // (a quarter of the memory: core/packtex.js)
    mesh("FarmWater", pondWater(), flat({ name: "FarmWater", roughness: 0.3, metalness: 0, transparent: true, opacity: 0.9 }));
    mesh("FarmGlow", GL, Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, emissive: "#ffcf7a", emissiveIntensity: 0.15, roughness: 0.6 }), { name: "FarmGlow" }));
    const sh = mesh("FarmShafts", SH, Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), { name: "FarmShafts" }));
    sh.receiveShadow = false; sh.renderOrder = 3;
    dark.build(group, { y: 0.1, name: "FarmSpill" });
    const fan = mesh("FarmFan", millFan(), flat({ name: "FarmFan", side: THREE.DoubleSide }), true);
    fan.position.set(MILL.x, MILL.h + 0.36, MILL.z + 1.15);
    BUILT = { group, solid: S.solid, lamps: S.lamps, penPlate: S.penPlate, nbPlates: S.nbPlates, tris: { static: G.tris, roof: R.tris, inside: I.tris, signs: T.tris, glow: GL.tris, shafts: SH.tris } };
    return BUILT;
}
