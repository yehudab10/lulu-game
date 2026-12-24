// features/drlulu/look.js — 🏪 the clinic, drawn: what stands on its shelves, what stands in front of it, and what they carry home at the end. Boxes only (evil/room.js's dresser, evil/front.js's kit).
import { TUNE } from "../evil/data.js";
const CLAY = ["#D9A27E", "#CF9A78", "#E3B391", "#C68B62"];
// (what she practises on: a duck, a mug, a snowman, a cactus, in every color of modeling clay. NEVER heads or faces in a row, nor a row of skin colors: 3d/docs/next/DARK.md › The lines)
const TOY = ["#FFD54F", "#4FC3F7", "#F48FB1", "#81C784", "#BA68C8", "#FF8A65"], EYE = "#3E2723";
/** A duck of clay, with eyebrows (one more pair with every notch). */
function duck(sph, box, x, y, z, s, i, rows, face = -1) {
    const c = TOY[i % 6]; sph(s, c, x, y - s * 0.3, z, { sx: 1.05, sy: 0.72, sz: 1.15 }); sph(s * 0.62, c, x, y + s * 0.62, z + face * s * 0.3, {}); box(s * 0.5, s * 0.16, s * 0.42, "#EF6C00", x, y + s * 0.5, z + face * s * 0.98);
    for (const e of [-1, 1]) { sph(s * 0.36, c, x + e * s * 0.98, y - s * 0.2, z, { sx: 0.4, sy: 0.8, sz: 1.3 }); sph(s * 0.1, EYE, x + e * s * 0.26, y + s * 0.78, z + face * s * 0.84); for (let r = 0; r < rows; r++) box(s * 0.34, s * 0.08, s * 0.12, EYE, x + e * s * 0.27, y + s * (1.0 + r * 0.17), z + face * s * (0.78 - r * 0.12), { rz: e * ((i + r) % 3 - 1) * 0.22 }); }
}
/** The rest of the shelf: a mug with a handle that isn't sure, a snowman, a cactus. */
function thing(Dz, x, y, z, i) {
    const c = TOY[i % 6], d = TOY[(i + 2) % 6], k = i % 4;
    if (k === 1) { Dz.cyl(0.095, 0.2, c, x, y + 0.1, z, { seg: 14 }); Dz.cyl(0.08, 0.02, "#5D4037", x, y + 0.2, z, { seg: 14 }); Dz.box(0.03, 0.12, 0.03, c, x + 0.15, y + 0.1, z, { rz: 0.2 }); for (const q of [0.05, 0.16]) Dz.box(0.08, 0.03, 0.03, c, x + 0.11, y + q, z); }
    else if (k === 2) { Dz.sph(0.11, "#ECEFF1", x, y + 0.1, z); Dz.sph(0.08, "#ECEFF1", x, y + 0.25, z); Dz.sph(0.058, "#ECEFF1", x, y + 0.36, z); Dz.cyl(0.05, 0.05, d, x, y + 0.43, z, { seg: 12 }); }
    else { Dz.cyl(0.09, 0.1, d, x, y + 0.05, z, { seg: 12 }); Dz.sph(0.075, "#66BB6A", x, y + 0.2, z, { sy: 1.7 }); Dz.sph(0.035, "#66BB6A", x + 0.09, y + 0.22, z, { sy: 1.5 }); Dz.sph(0.025, "#F06292", x, y + 0.34, z); }
}
/** Behind the counter: what she practised on. */
export function dress(Dz, r, g) {
    let n = 0; for (const [x0, x1] of [[-3.7, -1.35], [1.35, 3.7]]) { Dz.cluster("shelf" + x0); Dz.block(x1 - x0, 2.35, 0.06, "#B2CFC9", (x0 + x1) / 2, 0, 3.22); for (const y of [0.55, 1.2, 1.85]) { Dz.box(x1 - x0, 0.05, 0.44, "#7FA39C", (x0 + x1) / 2, y - 0.03, 3.0); for (let i = 0; i < 4; i++, n++) { const x = x0 + 0.34 + i * 0.56; if (n % 4 === 0) duck(Dz.sph.bind(Dz), Dz.box.bind(Dz), x, y + 0.15, 2.98, 0.14, n >> 1, Math.max(1, g - 1)); else thing(Dz, x, y, 2.98, n); } } }
    // the table: clay in its bucket (more water in it with every notch), a rolling pin, the wet towel
    Dz.cluster("clay"); Dz.block(1.0, 0.82, 0.6, "#6E8F8B", 2.45, 0, 1.5); Dz.block(1.08, 0.05, 0.68, "#E0F2F1", 2.45, 0.82, 1.5); Dz.cyl(0.2, 0.26, "#90A4AE", 2.7, 1.0, 1.5, { seg: 18 }); Dz.cyl(0.18, 0.05, g > 3 ? "#A9826C" : CLAY[0], 2.7, 1.12, 1.5, { seg: 18 }); if (g < 4) Dz.sph(0.13, CLAY[0], 2.68, 1.14, 1.5, { sy: 0.7 }); else Dz.cyl(0.185, 0.02, "#81D4FA", 2.7, 1.155, 1.5, { seg: 18 });
    Dz.cyl(0.05, 0.34, "#D7A86E", 2.28, 0.925, 1.38, { seg: 10, rz: Math.PI / 2 }); for (const s of [-1, 1]) Dz.cyl(0.022, 0.1, "#8D6239", 2.28 + s * 0.21, 0.925, 1.38, { seg: 8, rz: Math.PI / 2 }); Dz.box(0.34, 0.035, 0.24, "#FFFFFF", 2.25, 0.89, 1.66, { ry: 0.2 }); for (let i = 0; i < 3; i++) Dz.sph(0.05, CLAY[i], 2.12 + i * 0.1, 0.9, 1.52); Dz.col(1.85, 3.05, 1.1, 1.9);
}
/** The chair, the lamp the picture hangs from, the bench by the wall. at: chair.js › CH */
export function furniture(Dz, rt, at) {
    const { x, z } = at, W = "#F5F5F5", T = "#26A69A", S = "#90A4AE"; Dz.cluster("chair"); Dz.cyl(0.36, 0.05, S, x, 0.025, z, { seg: 22 }); Dz.cyl(0.07, 0.34, "#B0BEC5", x, 0.22, z, { seg: 12 }); Dz.block(0.58, 0.12, 0.56, T, x, 0.38, z - 0.02); Dz.box(0.5, 0.66, 0.1, T, x, 0.82, z + 0.31, { rx: -0.12 }); for (const s of [-1, 1]) { Dz.box(0.07, 0.05, 0.42, W, x + s * 0.34, 0.66, z, {}); Dz.box(0.05, 0.24, 0.05, S, x + s * 0.34, 0.53, z + 0.1); } Dz.box(0.4, 0.04, 0.22, S, x, 0.14, z - 0.52, { rx: 0.25 }); Dz.box(0.05, 0.05, 0.3, S, x, 0.2, z - 0.36);
    Dz.cluster("lamp"); Dz.cyl(0.17, 0.04, S, x + 0.95, 0.02, z + 0.45, { seg: 16 }); Dz.cyl(0.02, 2.1, S, x + 0.95, 1.05, z + 0.45, { seg: 8 }); Dz.box(0.95, 0.03, 0.03, S, x + 0.5, 2.1, z + 0.38, { ry: 0.12 }); Dz.cyl(0.2, 0.1, W, x + 0.05, 2.08, z + 0.32, { seg: 18 }); Dz.glowBall(0.09, x + 0.05, 2.03, z + 0.32);
    Dz.cluster("bench"); Dz.block(0.42, 0.08, 2.1, "#8D6E63", 3.72, 0.36, -2.15); for (const q of [-3.05, -2.15, -1.25]) Dz.block(0.3, 0.36, 0.08, S, 3.72, 0, q); Dz.box(0.05, 0.4, 2.1, "#A1887F", 3.96, 0.72, -2.15);
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true }); col("chair", x - 0.42, x + 0.42, z - 0.5, z + 0.5); col("lamp", x + 0.8, x + 1.1, z + 0.3, z + 0.6); col("bench", 3.45, 4.2, -3.2, -1.1);
}
/** The diploma, from the box. framed: she bought the frame. */
export function diploma(g, w, h, framed) {
    g.fillStyle = framed ? "#C9973A" : "#ECEFF1"; g.fillRect(0, 0, w, h); const m = framed ? w * 0.06 : w * 0.015; g.fillStyle = "#FFF8E1"; g.fillRect(m, m, w - m * 2, h - m * 2); g.strokeStyle = "#D84315"; g.lineWidth = w * 0.012; g.strokeRect(m * 1.6, m * 1.6, w - m * 3.2, h - m * 3.2);
    g.fillStyle = "#4E342E"; g.textAlign = "center"; g.textBaseline = "middle"; const t = (s, y, k, c = "#4E342E") => { g.fillStyle = c; let z = h * k; do g.font = `700 ${z}px Fredoka, Arial, sans-serif`; while (g.measureText(s).width > w * 0.8 && --z > 5); g.fillText(s, w / 2, h * y); };
    t("OFFICIAL DOCTOR", 0.25, 0.15); t("Lulu", 0.47, 0.2, "#00695C"); t("Captain Crunchberg's Cereal Academy", 0.66, 0.08); t("collect all six", 0.8, 0.065, "#8D6E63"); g.fillStyle = "#D84315"; g.beginPath(); g.arc(w * 0.84, h * 0.76, h * 0.085, 0, 7); g.fill(); g.fillStyle = "#FFE082"; g.beginPath(); g.arc(w * 0.84, h * 0.76, h * 0.05, 0, 7); g.fill();
}
/** In front of the shop: a clay duck on a stand, bigger and with more eyebrows every notch; a mirror for whoever's passing. */
export function out(k, g) {
    const s = 0.3 + g * 0.045, x = 1.95, y = 0.95 + s; k.cyl(0.27, 0.34, 0.1, "#37474F", x, 0.05, 0.62, {}, 18); k.cyl(0.07, 0.09, 0.8, "#78909C", x, 0.5, 0.62, {}, 12);
    duck((r, c, a, b, d, o) => k.ball(r, c, a, b, d, o, 18), (a, b, d, c, e, f, i, o) => k.box(a, b, d, c, e, f, i, o), x, y - s * 0.1, 0.62, s, 0, g, 1);
    k.box(0.7, 1.5, 0.05, "#5D4037", -1.85, 0.95, 0.5, { rx: -0.08 }); k.box(0.58, 1.36, 0.02, "#CFE8F0", -1.85, 0.96, 0.535, { rx: -0.08 }); for (const q of [-1, 1]) k.box(0.05, 0.4, 0.5, "#5D4037", -1.85 + q * 0.3, 0.12, 0.45);
}
export const CARRY = [["#26A69A", 0.7, 0.9], ["#00574B", 1.2, 0.3], ["#D9A27E", 0.42, 0.45], ["#90A4AE", 0.5, 0.5], ["#D9A27E", 0.42, 0.45]];
