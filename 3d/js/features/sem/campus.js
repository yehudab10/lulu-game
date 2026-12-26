// features/sem/campus.js — 🍋 THE CAMPUS OUTSIDE (ci/sem), code-built in Jerusalem stone on Jerusalem's own frame
// (features/jerusalem › addPiece: built on town:enter of Jerusalem, gone on leave). Merged per material (jerusalem/geo.js
// Parts): the stone, the windows that light at night, the lamps — a handful of draw calls for the whole campus — plus the
// signs (canvas planes) and Avi the guard (the game's own person, with idles).
//
//   the LANE   from Yaffo's sidewalk, opposite Machane Yehuda St (where the tram's trackway is open), 20 m to the gate
//   the GATE   two stone piers, a lintel, THE SIGN (the lime logo) and the small sign under it correcting the pronunciation
//   inside     a paved courtyard on a gated hillside: the main building (office · classroom · dining room), the dorm (balconies,
//              laundry), "the other sems" (three shut doors), the guard's booth, olives, benches with sem girls on them,
//              lamps; behind the east wall the neighbourhood steps up the hill in terraces
// Colliders through jerusalem/index.js › solid (the town's). Nothing here is a ✋ — index.js owns the spots.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { PL, toWorld } from "../town/plan.js";
import { Parts, mats, person } from "../jerusalem/geo.js";
import { solid } from "../jerusalem/index.js";
import { LOT, NAME, OTHERS, CAST } from "./data.js";

export const CB = { built: false, tris: 0, calls: 0, guard: null, win: null, cols: 0, signs: [] };
const STONE = ["#E6D6B8", "#E2D2B2", "#EADFC8", "#DCCBA8"];
const TRIM = "#F3EBDD", PAVE = "#E9DFC9", PAVE2 = "#DDD1B6", WALL = "#E0CFAE";

/** A sign texture: the lime logo (a slice of lime — it's a FAMILY name) + lines. */
function signTex(lines, { w = 1024, h = 200, bg = "#FBF7EC", fg = NAME.ink, logo = true, sub = null, border = NAME.limeDark } = {}) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d");
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(6, h * 0.05); g.strokeRect(g.lineWidth / 2 + 4, g.lineWidth / 2 + 4, w - g.lineWidth - 8, h - g.lineWidth - 8); }
    let x0 = 0;
    if (logo) {
        const r = h * 0.36, cx = h * 0.56, cy = h / 2;
        g.fillStyle = NAME.limeDark; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#E6F5C4"; g.beginPath(); g.arc(cx, cy, r * 0.84, 0, Math.PI * 2); g.fill();
        g.fillStyle = NAME.lime;
        for (let k = 0; k < 8; k++) { const a0 = k * Math.PI / 4 + 0.08, a1 = (k + 1) * Math.PI / 4 - 0.08; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * 0.76, a0, a1); g.closePath(); g.fill(); }
        g.fillStyle = "#F4FBE6"; g.beginPath(); g.arc(cx, cy, r * 0.12, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#4E8A2A"; g.beginPath(); g.ellipse(cx + r * 0.55, cy - r * 1.0, r * 0.34, r * 0.16, -0.6, 0, Math.PI * 2); g.fill();
        x0 = h * 1.05;
    }
    g.textAlign = "center"; g.textBaseline = "middle";
    const n = lines.length, cw = w - x0 - 30;
    lines.forEach((t, i) => {
        const size = Math.min(h / n * (i === 0 ? 0.62 : 0.46), (sub && sub[i]) || 999);
        g.font = `700 ${Math.round(size)}px Fredoka, Arial, sans-serif`;
        g.direction = /[֐-׿]/.test(t) ? "rtl" : "ltr";
        g.fillStyle = i === 0 ? fg : NAME.limeDark;
        g.fillText(t, x0 + cw / 2 + 10, h * (i + 0.5) / n, cw);
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
}
function signPlane(group, tex, w, h, x, y, z, ry, glow = 0.18) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: glow }));
    m.position.set(x, y, z); m.rotation.y = ry; m.matrixAutoUpdate = false; m.updateMatrix();
    group.add(m); CB.signs.push(m);
    return m;
}

/** Colliders round a rectangle (local), every `step` m, inset by r. */
function ring(x0, x1, z0, z1, r = 0.8, step = 1.4, skip = null) {
    const put = (x, z) => { if (skip && skip(x, z)) return; solid(x, z, r, "wall"); CB.cols++; };
    for (let x = x0 + r; x <= x1 - r + 0.01; x += step) { put(x, z0 + r); put(x, z1 - r); }
    for (let z = z0 + r + step; z <= z1 - r - step + 0.01; z += step) { put(x0 + r, z); put(x1 - r, z); }
}
/** A straight wall from (ax, az) to (bx, bz): stone + coping; colliders along it. */
function wall(A, ax, az, bx, bz, h = 2.6, t = 0.6) {
    const len = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az), cx = (ax + bx) / 2, cz = (az + bz) / 2;
    A.box(t, h, len, cx, h / 2, cz, WALL, { ry });
    A.box(t + 0.22, 0.18, len + 0.1, cx, h + 0.09, cz, TRIM, { ry });
    for (let u = 0; u <= len; u += 1.3) { solid(ax + (bx - ax) * u / len, az + (bz - az) * u / len, 0.6, "wall", true); CB.cols++; }
}

/** A building: a stone block with floors of arched windows on the face toward the courtyard, a parapet + solar tanks. f = the
 *  front: "s" (faces −z), "n" (+z), "w" (−x). doors: the along-positions (x or z) of doorways on the front (no window there). */
function block(A, W, G, { x0, x1, z0, z1, floors, front, doors = [], tone = 0, balconies = false, laundry = false }) {
    const FH = 3.4, H = floors * FH + 0.5, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    A.box(x1 - x0, H, z1 - z0, cx, H / 2, cz, STONE[tone % STONE.length]);
    A.box(x1 - x0 + 0.3, 0.55, z1 - z0 + 0.3, cx, H + 0.27, cz, TRIM);                    // the parapet
    for (let k = 0; k < 2; k++) {                                                          // the roof's solar water heaters
        const tx = x0 + (x1 - x0) * (0.3 + k * 0.4), tz = z0 + (z1 - z0) * (0.3 + k * 0.4);
        A.box(1.7, 0.8, 0.8, tx, H + 0.95, tz, "#ECEFF1"); A.box(1.5, 0.08, 1.9, tx, H + 0.75, tz + 1.1, "#22313F", { rx: 0.55 });
    }
    // the front: u along it, the face plane at `face`, `out` = +1 / −1 the way it looks
    const along = front === "w" ? [z0, z1] : [x0, x1], face = front === "s" ? z0 : front === "n" ? z1 : x0, out = front === "n" ? 1 : -1;
    const P = (u, y, n, w, h, d, hex, look) => {
        const o = look ? { look } : {};
        if (front === "w") A.box(d, h, w, face + out * n, y, u, hex, o);
        else A.box(w, h, d, u, y, face + out * n, hex, o);
    };
    const Wb = (u, y, n, w, h, d, hex) => { if (front === "w") W.box(d, h, w, face + out * n, y, u, hex); else W.box(w, h, d, u, y, face + out * n, hex); };
    const span = along[1] - along[0], nW = Math.max(3, Math.floor(span / 3.6));
    for (let f = 0; f < floors; f++) {
        // a string course between the floors
        P((along[0] + along[1]) / 2, f * FH + 0.1, 0.06, span + 0.1, 0.16, 0.14, TRIM);
        for (let k = 0; k < nW; k++) {
            const u = along[0] + (k + 0.5) * span / nW;
            if (f === 0 && doors.some(d => Math.abs(d - u) < 2.6)) continue;
            Wb(u, f * FH + 1.75, 0.04, 1.15, 1.55, 0.1, "#3C5466");
            P(u, f * FH + 2.62, 0.07, 1.4, 0.14, 0.16, TRIM);                                // the arch's keystone line
            P(u, f * FH + 0.92, 0.12, 1.5, 0.1, 0.3, TRIM);                                 // the sill
            if (balconies && f > 0 && k % 2 === 0) {
                P(u, f * FH + 0.85, 0.55, 2.0, 0.12, 1.1, "#ECE3CF");
                P(u, f * FH + 1.35, 1.08, 2.0, 0.06, 0.05, "#37474F"); for (const s of [-0.95, 0, 0.95]) P(u + s, f * FH + 1.1, 1.08, 0.05, 0.5, 0.05, "#37474F");
                if (laundry && (k + f) % 3 !== 0) {
                    P(u, f * FH + 2.2, 1.0, 1.9, 0.02, 0.02, "#9E9E9E");
                    const C = ["#F48FB1", "#90CAF9", "#FFF59D", "#FFFFFF", "#CE93D8", "#A5D6A7"];
                    for (let j = 0; j < 4; j++) P(u - 0.7 + j * 0.46, f * FH + 1.95, 1.0, 0.34, 0.45 + (j % 2) * 0.15, 0.03, C[(k + j + f) % C.length]);
                }
            }
        }
    }
    // the doorways: an arched stone portal, a dark door, a step, a lamp
    for (const d of doors) {
        for (const s of [-1, 1]) P(d + s * 1.25, 1.55, 0.2, 0.42, 3.1, 0.42, TRIM);
        P(d, 3.2, 0.2, 2.9, 0.4, 0.42, TRIM);
        P(d, 1.4, 0.03, 1.8, 2.8, 0.1, "#4E342E");
        P(d, 0.08, 0.7, 2.4, 0.16, 1.2, PAVE2);
        G.sphere(0.17, front === "w" ? face + out * 0.35 : d + 1.0, 2.9, front === "w" ? d + 1.0 : face + out * 0.35, "#FFE9B0", { seg: 8 });
    }
    return H;
}

/** Build the campus into `group` (Jerusalem's local frame). → { tick, dispose } */
export function buildCampus(group) {
    CB.cols = 0; CB.signs = []; CB.guard = null;
    const A = new Parts(), W = new Parts(), G = new Parts(), L = LOT;
    // ── the lane: pale slabs between the Yaffo shops, a low step up to the gate ──
    const lz0 = L.lane.z - L.lane.half, lz1 = L.lane.z + L.lane.half;
    A.box(L.lane.x1 - L.lane.x0, 0.06, lz1 - lz0, (L.lane.x0 + L.lane.x1) / 2, 0.03, L.lane.z, PAVE);
    for (let x = L.lane.x0 + 1.2; x < L.lane.x1; x += 1.2) A.box(0.04, 0.005, lz1 - lz0, x, 0.064, L.lane.z, PAVE2);
    for (const s of [-1, 1]) for (let x = L.lane.x0 + 2; x < L.lane.x1 - 1; x += 5) { A.box(0.55, 0.5, 0.55, x, 0.25, L.lane.z + s * (L.lane.half - 0.4), "#B07A50"); A.sphere(0.45, x, 0.82, L.lane.z + s * (L.lane.half - 0.4), s > 0 ? "#5E8A3A" : "#C2185B", { seg: 7 }); }
    // the lane's two side walls (the backs of the Yaffo shops are behind them): low stone, so the gate reads from the street
    wall(A, L.lane.x0 + 4, lz0 - 0.4, L.lane.x1, lz0 - 0.4, 2.2, 0.5);
    wall(A, L.lane.x0 + 4, lz1 + 0.4, L.ganz.x - 1.6, lz1 + 0.4, 2.2, 0.5);
    wall(A, L.ganz.x + 1.6, lz1 + 0.4, L.lane.x1, lz1 + 0.4, 2.2, 0.5);
    // ── Mrs. Ganz's door on the lane (her chessed): a little doorway, pots of geraniums, a mezuzah-free plain frame ──
    A.box(3.6, 3.4, 0.5, L.ganz.x, 1.7, lz1 + 0.75, "#E2D2B2");
    A.box(1.3, 2.4, 0.1, L.ganz.x, 1.2, lz1 + 0.48, "#2E6E8E");
    A.box(0.08, 0.22, 0.06, L.ganz.x + 0.45, 1.15, lz1 + 0.42, "#C9A227");
    for (const s of [-1, 1]) { A.cyl(0.24, 0.18, 0.4, L.ganz.x + s * 1.2, 0.2, lz1 + 0.05, "#B07A50", 8); A.sphere(0.3, L.ganz.x + s * 1.2, 0.55, lz1 + 0.05, "#D84315", { seg: 7 }); }
    signPlane(group, signTex(["GANZ", "גנץ"], { w: 512, h: 220, logo: false, bg: "#ECEFF1", fg: "#263238", border: "#90A4AE" }), 0.7, 0.3, L.ganz.x - 0.95, 1.55, lz1 + 0.47, Math.PI);
    G.sphere(0.13, L.ganz.x, 2.75, lz1 + 0.38, "#FFE9B0", { seg: 8 });
    // ── the ground inside: paving with joints + a darker path from the gate ──
    const cx = (L.x0 + L.x1) / 2, cz = (L.z0 + L.z1) / 2;
    A.box(L.x1 - L.x0, 0.05, L.z1 - L.z0, cx, 0.025, cz, PAVE);
    for (let x = L.x0 + 4; x < L.x1; x += 4) A.box(0.05, 0.004, L.z1 - L.z0 - 1, x, 0.053, cz, PAVE2);
    for (let z = L.z0 + 4; z < L.z1; z += 4) A.box(L.x1 - L.x0 - 1, 0.004, 0.05, cx, 0.053, z, PAVE2);
    A.box(30, 0.012, 3.4, L.gate.x + 15, 0.058, L.gate.z, "#D2C29F");                        // the walk from the gate
    // ── the walls round it (the gate's gap on the west) ──
    const g0 = L.gate.z - L.gate.half, g1 = L.gate.z + L.gate.half;
    wall(A, L.x0, L.z0, L.x0, g0 - 0.7); wall(A, L.x0, g1 + 0.7, L.x0, L.z1);
    wall(A, L.x0, L.z1, L.x1, L.z1); wall(A, L.x0, L.z0, L.x1, L.z0); wall(A, L.x1, L.z0, L.x1, L.z1, 3.2);
    // ── THE GATE: piers, a lintel, an iron gate swung open, THE SIGN + the small sign under it ──
    for (const z of [g0 - 0.7, g1 + 0.7]) {
        A.box(1.4, 4.6, 1.4, L.gate.x, 2.3, z, "#D8C6A2"); A.box(1.7, 0.3, 1.7, L.gate.x, 4.75, z, TRIM); A.sphere(0.36, L.gate.x, 5.15, z, TRIM, { seg: 8 });
        solid(L.gate.x, z, 0.95, "wall"); CB.cols++;
    }
    A.box(0.9, 0.5, g1 - g0 + 2.8, L.gate.x, 4.35, L.gate.z, "#D8C6A2");                        // the lintel
    for (const s of [-1, 1]) {                                                                // the iron leaves, swung in
        const hz = L.gate.z + s * L.gate.half, ex = L.gate.x + 2.1, ez = hz - s * 1.1;
        const len = Math.hypot(ex - L.gate.x, ez - hz), ry = Math.atan2(ex - L.gate.x, ez - hz);
        for (let y = 0.3; y < 3.4; y += 0.55) A.box(0.05, 0.05, len, (L.gate.x + ex) / 2, y, (hz + ez) / 2, "#2B2B2B", { ry });
        for (let u = 0; u <= len; u += 0.3) A.box(0.04, 3.2, 0.04, L.gate.x + (ex - L.gate.x) * u / len, 1.7, hz + (ez - hz) * u / len, "#2B2B2B");
    }
    CB.signTex = signTex(NAME.sign, { w: 1024, h: 190 });
    signPlane(group, CB.signTex, 8.6, 1.6, L.gate.x - 0.47, 5.45, L.gate.z, -Math.PI / 2, 0.25);
    signPlane(group, signTex([NAME.small[0]], { w: 1024, h: 96, logo: false, bg: "#FFFDF5", fg: "#5D4037", border: "#A1887F" }), 6.2, 0.58, L.gate.x - 0.47, 3.78, L.gate.z, -Math.PI / 2, 0.2);
    signPlane(group, signTex([NAME.small[1]], { w: 1024, h: 80, logo: false, bg: "#F4EDE0", fg: "#6D4C41", border: null }), 3.2, 0.25, L.gate.x - 0.72, 1.65, g0 - 0.7, -Math.PI / 2, 0.1);
    // (the same sign over the inside of the gate, for walking out)
    signPlane(group, signTex(["SHALOM, GIRLS! BACK BY CURFEW", "חזרה עד העוצר"], { w: 1024, h: 170, logo: true, bg: "#FBF7EC" }), 6.4, 1.05, L.gate.x + 0.47, 5.3, L.gate.z, Math.PI / 2, 0.2);
    // ── the guard's booth: stone, a wide window toward the gate, a flat roof that overhangs, the sign ──
    const B = L.booth;
    A.box(2.6, 2.6, 2.8, B.x + 0.6, 1.3, B.z + 0.4, "#E2D2B2");
    W.box(0.08, 1.0, 1.8, B.x - 0.72, 1.7, B.z + 0.3, "#6E8FA8");
    A.box(3.4, 0.22, 3.6, B.x + 0.6, 2.72, B.z + 0.4, TRIM);
    A.box(0.9, 0.06, 1.9, B.x - 1.0, 1.15, B.z + 0.3, "#8D6E63");                             // the window's ledge (a clipboard on it)
    A.box(0.3, 0.02, 0.4, B.x - 1.0, 1.19, B.z + 0.1, "#FFFFFF");
    signPlane(group, signTex(["SECURITY · ביטחון"], { w: 768, h: 120, logo: false, bg: "#263238", fg: "#FFFFFF", border: null }), 2.2, 0.34, B.x - 0.74, 2.42, B.z + 0.3, -Math.PI / 2, 0.3);
    ring(B.x - 0.7, B.x + 1.9, B.z - 1.0, B.z + 1.8, 0.7, 1.2);
    // ── the main building (north side: office · classroom · dining room), the dorm (east), the other sems (south) ──
    const M = L.main;
    block(A, W, G, { x0: M.x0, x1: M.x1, z0: M.z0, z1: M.z1, floors: M.floors, front: "s", doors: [M.door.x], tone: 1 });
    ring(M.x0, M.x1, M.z0, M.z1, 0.9, 1.6, (x, z) => Math.abs(x - M.door.x) < 1.0 && z < M.z0 + 2);
    signPlane(group, signTex([NAME.sign[0], "OFFICE · CLASSROOMS · DINING ROOM"], { w: 1024, h: 210 }), 5.2, 1.05, M.door.x, 4.05, M.z0 - 0.08, Math.PI, 0.22);
    const D = L.dorm;
    block(A, W, G, { x0: D.x0, x1: D.x1, z0: D.z0, z1: D.z1, floors: D.floors, front: "w", doors: [D.door.z], tone: 2, balconies: true, laundry: true });
    ring(D.x0, D.x1, D.z0, D.z1, 0.9, 1.6, (x, z) => Math.abs(z - D.door.z) < 1.0 && x < D.x0 + 2);
    signPlane(group, signTex(["THE DORM · מעונות", "CURFEW 11:30 (WE MEAN IT)"], { w: 1024, h: 210 }), 4.6, 0.95, D.x0 - 0.08, 4.05, D.door.z, -Math.PI / 2, 0.22);
    const O = L.others;
    block(A, W, G, { x0: O.x0, x1: O.x1, z0: O.z0, z1: O.z1, floors: O.floors, front: "n", doors: O.doors.map(d => d.x), tone: 3, balconies: true });
    ring(O.x0, O.x1, O.z0, O.z1, 0.9, 1.6);
    O.doors.forEach((d, i) => signPlane(group, signTex([OTHERS[i].name, OTHERS[i].he], { w: 1024, h: 200, logo: false, bg: ["#E3F2FD", "#FCE4EC", "#FFF8E1"][i], fg: ["#1565C0", "#AD1457", "#6D4C41"][i], border: ["#1565C0", "#AD1457", "#A1887F"][i] }), 3.4, 0.66, d.x, 3.95, O.z1 + 0.08, 0, 0.18));
    // ── the courtyard: a round planter with an olive tree, benches with sem girls on them, lamps, olives along the walls ──
    const olive = (x, z, s = 1) => { A.cyl(0.16 * s, 0.24 * s, 2.0 * s, x, 1.0 * s, z, "#6D5A44", 6); for (const [dx, dy, dz, r] of [[0, 2.5, 0, 1.25], [0.7, 2.2, 0.3, 0.9], [-0.6, 2.3, -0.4, 0.95], [0.1, 2.9, -0.5, 0.8]]) A.sphere(r * s, x + dx * s, dy * s, z + dz * s, ["#7A8B5A", "#6F8150", "#869668"][Math.abs(Math.round(x + dz * 7)) % 3], { sy: 0.75, seg: 7 }); };
    const PL0 = { x: 66, z: -180 };
    A.cyl(3.0, 3.1, 0.6, PL0.x, 0.3, PL0.z, "#D8C6A2", 18); A.cyl(2.7, 2.7, 0.08, PL0.x, 0.62, PL0.z, "#8B6E4E", 18);
    olive(PL0.x, PL0.z, 1.3); solid(PL0.x, PL0.z, 3.1, "wall"); CB.cols++;
    const bench = (x, z, ry) => { A.box(2.0, 0.1, 0.5, x, 0.46, z, "#8D6E63", { ry }); A.box(2.0, 0.5, 0.08, x - Math.sin(ry) * 0.24, 0.74, z - Math.cos(ry) * 0.24, "#8D6E63", { ry }); for (const s of [-0.8, 0.8]) A.box(0.1, 0.44, 0.45, x + Math.cos(ry) * s, 0.22, z - Math.sin(ry) * s, "#5D4037", { ry }); solid(x, z, 0.9, "bench"); CB.cols++; };
    const SEM = [["#283593", "#F8BBD0"], ["#212121", "#B3E5FC"], ["#37474F", "#FFFFFF"], ["#1A237E", "#C5E1A5"], ["#263238", "#FFE0B2"], ["#212121", "#E1BEE7"]];
    [[56, -171, 0], [76, -171, 0], [56, -189, Math.PI], [76, -189, Math.PI]].forEach(([x, z, ry], i) => {
        bench(x, z, ry);
        for (const s of i % 2 ? [-0.45, 0.45] : [-0.45]) { const k = SEM[(i * 2 + (s > 0 ? 1 : 0)) % SEM.length]; person(A, x + Math.cos(ry) * s, z - Math.sin(ry) * s + Math.cos(ry) * 0.05, ry, { sit: true, skirt: true, bottom: k[0], top: k[1], seed: i * 3 + (s > 0 ? 1 : 0) }); }
    });
    // two girls talking by the dorm door
    person(A, 94.2, -182.6, -2.0, { skirt: true, bottom: "#212121", top: "#F06292", seed: 21 });
    person(A, 93.6, -184.3, -0.9, { skirt: true, bottom: "#263238", top: "#FFF59D", seed: 22 });
    for (const [x, z] of [[40, -140], [40, -220], [112, -140], [112, -222], [100, -224], [38, -200], [38, -150]]) { olive(x, z, 0.9); solid(x, z, 0.5, "tree"); CB.cols++; }
    for (const [x, z] of [[46, -160], [86, -160], [46, -200], [86, -200], [92, -170], [92, -196]]) {
        A.cyl(0.08, 0.1, 3.4, x, 1.7, z, "#37474F", 6); A.box(0.36, 0.42, 0.36, x, 3.55, z, "#263238"); G.sphere(0.15, x, 3.5, z, "#FFE9B0", { seg: 7 }); solid(x, z, 0.25, "pole"); CB.cols++;
    }
    // ── behind the east wall: the neighbourhood stepping up the hill in terraces (Har Nof-ish: stone, flat roofs, solar) ──
    for (let t = 0; t < 3; t++) {
        const x = L.x1 + 6 + t * 10, y = 1.6 + t * 1.8;
        A.box(10, y, L.z1 - L.z0 + 24, x + 5, y / 2, cz, "#CDBE9C");                            // the terrace (a retaining wall + fill)
        A.box(0.4, 0.3, L.z1 - L.z0 + 24, x, y + 0.15, cz, TRIM);
        for (let z = L.z0 - 8; z < L.z1 + 8; z += 13) {
            const w = 7 + ((z * 7 + t * 13) & 3), h = 6 + ((z + t * 5) & 3) * 1.7;
            A.box(8, h, w, x + 5, y + h / 2, z + 4, STONE[(t + Math.abs(z | 0)) % STONE.length]);
            if ((z + t) % 2) A.box(1.5, 0.7, 0.7, x + 5, y + h + 0.4, z + 3, "#ECEFF1");
            for (let f = 0; f < Math.floor(h / 3); f++) W.box(0.06, 1.0, 1.0, x + 0.97, y + f * 3 + 1.7, z + 4, "#3C5466");
        }
        if (t < 2) for (let z = L.z0; z < L.z1; z += 22) A.sphere(1.3, x + 9, y + 1.0, z + 11, "#6F7F4E", { sy: 0.8, seg: 6 });
    }
    // ── merge ──
    const M2 = mats(), win = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.1, emissive: new THREE.Color("#FFD9A0"), emissiveIntensity: 0 });
    CB.win = win;
    const meshes = [...A.build(group, M2), ...W.build(group, { solid: win }), ...G.build(group, { solid: M2.glow })];
    CB.tris = 0; for (const m of meshes) CB.tris += (m.geometry.attributes.position.count / 3) | 0;
    CB.calls = meshes.length + CB.signs.length;
    CB.meshes = meshes;
    CB.built = true;
    return { tick, dispose };
}

// ── Avi the guard (the game's own person: idles, he turns to her) — spawned only while she's near ──
const GW = { t: 0, talkT: 0 };
export function guardObj() { return CB.guard ? CB.guard.p.obj : null; }
export function guardTalk(t = 3) { GW.talkT = t; }
function tick(dt) {
    if (!CB.built) return;
    const night = isNight();
    if (CB.win) CB.win.emissiveIntensity = night ? 0.85 : 0;
    const p = ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
    const gw = toWorld(LOT.guard.x, LOT.guard.z, {});
    const near = p && Math.hypot(p.x - gw.x, p.z - gw.z) < 45;
    if (near && !CB.guard && models.npcMan) {
        const pp = spawnPerson("npcMan", { colors: CAST.guard.colors, role: "guard" });
        pp.obj.name = "SemGuard";
        pp.obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
        pp.obj.position.set(gw.x, 0, gw.z); pp.obj.rotation.y = LOT.guard.ry + PL.ROT;
        ctx.scene.add(pp.obj);
        CB.guard = { p: pp, ry0: pp.obj.rotation.y };
    } else if (!near && CB.guard) dropGuard();
    if (CB.guard) {
        const o = CB.guard.p.obj;
        if (GW.talkT > 0) GW.talkT -= dt;
        // he turns to her when she's close (and back to the gate when she's gone)
        const want = p && Math.hypot(p.x - o.position.x, p.z - o.position.z) < 7 ? Math.atan2(p.x - o.position.x, p.z - o.position.z) : CB.guard.ry0;
        let d = want - o.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
        o.rotation.y += d * Math.min(1, dt * 3);
        CB.guard.p.update(dt, { talk: GW.talkT > 0 });
    }
}
function dropGuard() { if (CB.guard) { CB.guard.p.obj.removeFromParent(); CB.guard = null; } }
function dispose() {
    dropGuard();
    for (const m of CB.signs) { m.removeFromParent(); m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }
    CB.signs = [];
    if (CB.win) { CB.win.dispose(); CB.win = null; }
    CB.built = false;
}
const isNight = () => { const h = ctx.il && ctx.il.ilHour ? ctx.il.ilHour() : 12; return h >= 18.6 || h < 5.6; };
