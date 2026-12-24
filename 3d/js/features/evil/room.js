// features/evil/room.js — 🚪 BEHIND THE DOOR: one room on the interiors engine, dressed as whichever scheme she walks into. Somebody with a name behind the counter,
// a customer who should know better, the till, the mail, the company song on a horn, and on the wall a brass DIAL she turns with her own hand.
// Built from boxes (interiors/dress.js: one mesh a cluster), no model of its own.
import * as THREE from "three";
import { models } from "../../models.js";
import { ctx } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { defineInterior } from "../interiors/engine.js";
import { canvasPlane, tone } from "../interiors/fx.js";
import { dresser, text as put, streetView } from "../interiors/dress.js";
import { TUNE } from "./data.js";
import * as R from "./rules.js";
import { HER } from "./gesheft.js";
import { SCHEMES, S, live, save, fmt, fill, pick, hour, night } from "./state.js";
import "./engine.js";
import { CLAIMS, INKS, drawLabel, paintMode, pack } from "./label.js";
import { party } from "./party.js";
import { gertrude, photo, drawPoster } from "./photo.js";
import { tickets } from "./tickets.js";
import { stack } from "./stack.js";
import { breathe } from "./breathe.js";

const DOOR = { x: 0, z: -3.1 }, W = 8.4, D = 6.6, HT = 3.1;
export const ROOM = "evilroom", CUR = { id: "cure", visit: null };
function kit() { const g = new THREE.Group(); g.name = "EvilRoomKit"; for (const [n, z] of [["Spot_door", DOOR.z], ["Spot_lulu", DOOR.z + 1.0]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(DOOR.x, 0, z); g.add(o); } return g; }
models.evil_roomkit = models.evil_roomkit || kit();
const shade = (hex, f) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f); return "#" + c.getHexString(); };
export const WORDS = ["ALMOST HONEST", "CHEEKY", "SHAMELESS", "VILLAIN", "MONSTER"];
const DIAL = { x: W / 2 - 0.06, y: 1.72, z: 0.35 };
const angle = g => (-1.15 + (g - 1) * 0.575);

const DRESS = {
    /** Shelves of bottles: full of bottles when she has painted, empty when she hasn't; less in each with every notch. */
    cure(Dz, r, g, acc) {
        const full = Math.min(1, r.stock / TUNE.batch), k = [0, 0.86, 0.72, 0.5, 0.26, 0.1][g];
        for (const [x0, x1] of [[-3.7, -1.35], [1.35, 3.7]]) { Dz.cluster("shelf" + x0); Dz.block(x1 - x0, 2.35, 0.06, "#5B4630", (x0 + x1) / 2, 0, 3.22); for (const y of [0.6, 1.2, 1.8]) { Dz.box(x1 - x0, 0.05, 0.42, "#7A5B3A", (x0 + x1) / 2, y - 0.03, 3.0); for (let i = 0; i < 11; i++) { if ((i * 7 + y * 10) % 11 > full * 11 + 0.5) continue; const x = x0 + 0.16 + i * (x1 - x0 - 0.3) / 10; Dz.cyl(0.066, 0.26, "#D9E8B8", x, y + 0.13, 2.95, { seg: 8 }); Dz.cyl(0.07, 0.26 * k, "#7F9B34", x, y + 0.13 * k, 2.95, { seg: 8 }); Dz.box(0.1, 0.1, 0.012, "#FFF6D8", x, y + 0.13, 2.88); Dz.cyl(0.028, 0.09, "#A1724A", x, y + 0.3, 2.95, { seg: 6 }); } } }
        // (the barrel, and Morris)
        Dz.cluster("barrel"); Dz.cyl(0.48, 1.0, "#8A5F38", 2.75, 0.5, 1.15, { seg: 16 }); for (const y of [0.18, 0.55, 0.9]) Dz.cyl(0.495, 0.05, "#4E4A46", 2.75, y, 1.15, { seg: 16 }); Dz.cyl(0.43, 0.03, "#7F9B34", 2.75, 1.0, 1.15, { seg: 16 }); Dz.sph(0.1, "#3E7D32", 2.7, 1.03, 1.1, { sx: 2.2, sy: 0.8 }); Dz.col(2.2, 3.3, 0.6, 1.7);
    },
    holes(Dz, r, g) {
        for (const [x0, x1] of [[-3.7, -1.35], [1.35, 3.7]]) { Dz.cluster("rack" + x0); for (const y of [0.35, 1.15, 1.95]) { Dz.box(x1 - x0, 0.06, 0.5, "#90A4AE", (x0 + x1) / 2, y - 0.03, 3.0); for (let i = 0; i < 7; i++) { if (i > 1 + g) continue; const x = x0 + 0.22 + i * 0.32; Dz.cyl(0.3, 0.2, "#22282B", x, y + 0.3, 2.98, { seg: 14, rz: Math.PI / 2 }); Dz.cyl(0.13, 0.21, "#B0BEC5", x, y + 0.3, 2.98, { seg: 10, rz: Math.PI / 2 }); } } for (const x of [x0, x1]) Dz.box(0.06, 2.3, 0.5, "#78909C", x, 1.15, 3.0); }
        Dz.cluster("lift"); Dz.block(1.1, 0.12, 0.9, "#F9A825", 2.75, 0, 1.15); Dz.cyl(0.4, 0.28, "#22282B", 2.75, 0.3, 1.15, { seg: 18 }); Dz.cyl(0.4, 0.28, "#2B3236", 2.77, 0.59, 1.15, { seg: 18 }); Dz.box(0.05, 1.5, 0.05, "#6D4C41", 3.3, 0.85, 0.75, { rz: 0.16 }); Dz.box(0.28, 0.36, 0.05, "#90A4AE", 3.43, 0.2, 0.75, { rz: 0.16 }); Dz.col(2.2, 3.4, 0.6, 1.7);
    },
    loans(Dz, r, g) {
        for (const [x0, x1] of [[-3.7, -1.35], [1.35, 3.7]]) { Dz.cluster("files" + x0); Dz.block(x1 - x0, 1.95, 0.5, "#6B533B", (x0 + x1) / 2, 0, 2.98); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const x = x0 + 0.27 + i * 0.455, y = 0.27 + j * 0.46, out = (i * 3 + j * 5) % 7 === 0 ? 0.12 : 0; Dz.box(0.41, 0.4, 0.06, "#8D6E4C", x, y, 2.71 - out); Dz.box(0.14, 0.035, 0.04, "#D4AF37", x, y - 0.04, 2.67 - out); Dz.box(0.2, 0.09, 0.012, "#FFF8E1", x, y + 0.1, 2.675 - out); } for (let i = 0; i < 2 + g * 2; i++) Dz.block(0.32, 0.03, 0.24, i % 2 ? "#FFFDF5" : "#F3E9CF", x0 + 0.4 + (i % 3) * 0.7, 1.95 + Math.floor(i / 3) * 0.032, 2.9, { ry: i * 0.2 }); }
        // (what came in this week: one couch at least, standing on end when there are more)
        const c = ["#8D6E3C", "#7E3F5B", "#3F6E8C"]; for (let i = 0; i < Math.min(3, 1 + Math.floor(g / 2)); i++) { Dz.cluster("couch" + i); const x = 2.72 + (i === 2 ? 0.1 : 0), z = 1.2, y = i * 0.78; Dz.block(1.35, 0.3, 0.66, c[i], x, y + 0.12, z); Dz.block(1.35, 0.48, 0.17, shade(c[i], -0.04), x, y + 0.4, z + 0.26); for (const s of [-1, 1]) Dz.block(0.17, 0.46, 0.68, shade(c[i], -0.03), x + s * 0.65, y + 0.12, z); for (const s of [-0.32, 0.32]) Dz.block(0.58, 0.1, 0.5, shade(c[i], 0.05), x + s, y + 0.42, z - 0.04); } Dz.col(1.95, 3.5, 0.75, 1.65);
    },
    /** A row of very comfortable cells: bars, a bed, a pillow, a mint. Whoever is in lies there and is not pleased. */
    cells(Dz, r, g) {
        for (const [x0, x1] of [[-3.75, -1.3], [1.3, 3.75]]) { const c = (x0 + x1) / 2, w = x1 - x0; Dz.cluster("cell" + x0, { ray: false }); Dz.block(w, 2.5, 0.05, "#CFD3C4", c, 0, 3.24); for (const y of [0.35, 1.35]) { Dz.box(w - 0.2, 0.07, 0.62, "#8D6E63", c, y, 2.9); Dz.box(w - 0.26, 0.13, 0.58, "#ECEFF1", c, y + 0.1, 2.9); Dz.box(w * 0.55, 0.04, 0.6, y > 1 ? "#F48FB1" : "#90CAF9", c + w * 0.17, y + 0.18, 2.9); Dz.sph(0.16, "#FFFFFF", x0 + 0.42, y + 0.23, 2.9, { sx: 1.25, sy: 0.5, sz: 1.2 }); Dz.sph(0.025, "#69F0AE", x0 + 0.42, y + 0.32, 2.9); } const n = 5 + g * 2; for (let i = 0; i < n; i++) Dz.cyl(0.018, 2.45, "#546E7A", x0 + 0.05 + i * (w - 0.1) / (n - 1), 1.23, 2.48, { seg: 6 }); for (const y of [0.05, 2.42]) Dz.box(w, 0.07, 0.07, "#37474F", c, y, 2.48); Dz.box(0.16, 0.2, 0.08, "#FFD54F", c + 0.3, 1.1, 2.43); }
        Dz.cluster("keys"); Dz.block(0.9, 0.95, 0.4, "#6D6A5C", 2.75, 0, 1.45); for (let i = 0; i < 4 + g; i++) { Dz.box(0.03, 0.02, 0.16, "#FFD54F", 2.45 + (i % 5) * 0.15, 0.965, 1.4 + (i % 2) * 0.1, { ry: i }); } Dz.box(0.3, 0.04, 0.4, "#FFFDF5", 2.95, 0.97, 1.45, { ry: 0.2 }); Dz.box(0.12, 0.1, 0.08, "#B71C1C", 2.62, 1.0, 1.52); Dz.col(2.2, 3.3, 1.15, 1.75);
    },
    /** Two sides, exactly the same, and she in the middle: red shelf, green shelf, a tap, a hose. */
    balloons(Dz, r, g) {
        const full = Math.min(1, r.stock / TUNE.batch), C = ["#EF5350", "#42A5F5", "#FFCA28", "#66BB6A", "#AB47BC"]; for (const [x0, x1, c] of [[-3.7, -1.35, "#2E7D32"], [1.35, 3.7, "#C62828"]]) { Dz.cluster("shelf" + x0); Dz.block(x1 - x0, 2.35, 0.06, "#CFE3EC", (x0 + x1) / 2, 0, 3.22); Dz.box(x1 - x0, 0.22, 0.08, c, (x0 + x1) / 2, 2.38, 3.1); for (const y of [0.45, 1.05, 1.65]) { Dz.box(x1 - x0, 0.05, 0.46, "#5E7C8A", (x0 + x1) / 2, y - 0.03, 2.98); for (let i = 0; i < 6; i++) if ((i * 5 + y * 10) % 6 <= full * 6 + 0.3) Dz.sph(0.15, C[(i + Math.round(y * 3)) % 5], x0 + 0.24 + i * 0.37, y + 0.16, 2.95, { sy: 1.12 }); } }
        Dz.cluster("tap"); Dz.cyl(0.42, 0.7, "#90A4AE", 2.75, 0.35, 1.3, { seg: 18 }); Dz.cyl(0.38, 0.03, "#4FC3F7", 2.75, 0.69, 1.3, { seg: 18 }); Dz.box(0.05, 1.0, 0.05, "#78909C", 3.25, 1.0, 1.3); Dz.box(0.5, 0.05, 0.05, "#78909C", 3.02, 1.48, 1.3); for (let i = 0; i < 2 + g; i++) Dz.sph(0.13 + g * 0.012, C[i % 5], 2.55 + (i % 3) * 0.2, 0.76 + Math.floor(i / 3) * 0.17, 1.22 + (i % 2) * 0.15, { sy: 1.1 }); Dz.col(2.2, 3.4, 0.85, 1.75);
    },
    /** The storeroom: sacks to the ceiling when she has stacked, a bare floor when she hasn't, and a scale that lies. */
    potatoes(Dz, r, g) {
        const full = Math.min(1, r.stock / TUNE.batch); for (const [x0, x1] of [[-3.7, -1.35], [1.35, 3.7]]) { Dz.cluster("pile" + x0); const rows = Math.round(1 + full * 6); for (let y = 0; y < rows; y++) for (let i = 0; i < 4 - (y > 4 ? 1 : 0); i++) Dz.sph(0.31, ["#C8A46A", "#BC9659", "#D3B27C"][(i + y) % 3], x0 + 0.34 + i * 0.57 + (y % 2) * 0.12, 0.16 + y * 0.29, 2.95 - (y % 2) * 0.05, { sx: 1.05, sy: 0.55, sz: 0.95 }); }
        Dz.cluster("scale"); Dz.block(0.7, 0.8, 0.5, "#6D4C41", 2.75, 0, 1.4); Dz.block(0.46, 0.12, 0.36, "#B71C1C", 2.75, 0.8, 1.4); Dz.cyl(0.19, 0.05, "#FFFDF5", 2.75, 1.12, 1.4, { seg: 18, rx: Math.PI / 2 }); Dz.box(0.02, 0.15, 0.02, "#B71C1C", 2.78, 1.15, 1.365, { rz: -0.6 }); Dz.cyl(0.24, 0.03, "#CFD8DC", 2.75, 1.36, 1.4, { seg: 18 }); Dz.sph(0.1, "#C49A6C", 2.75, 1.45, 1.4, { sx: 1.3 }); Dz.col(2.3, 3.2, 1.1, 1.7);
    },
    /** Plants, screens, cushions, a trickle, a bowl. A room that wants something. */
    retreat(Dz, r, g) {
        for (const [x0, x1] of [[-3.7, -1.35], [1.35, 3.7]]) { Dz.cluster("screen" + x0); for (let i = 0; i < 3; i++) { const x = x0 + 0.4 + i * 0.78; Dz.box(0.74, 2.2, 0.03, "#FBF7EA", x, 1.12, 3.05, { ry: i % 2 ? 0.16 : -0.16 }); for (const s of [-0.37, 0, 0.37]) Dz.box(0.035, 2.24, 0.05, "#8D6E63", x + s, 1.12, 3.03, { ry: i % 2 ? 0.16 : -0.16 }); for (const y of [0.6, 1.2, 1.8]) Dz.box(0.74, 0.03, 0.045, "#8D6E63", x, y, 3.03, { ry: i % 2 ? 0.16 : -0.16 }); } }
        Dz.cluster("plants"); for (const [x, z, h] of [[-3.7, 2.3, 1.2], [3.75, 2.3, 1.35], [3.75, -0.95, 0.9]]) { Dz.cyl(0.2, 0.34, "#A1887F", x, 0.17, z, { seg: 12 }); for (let j = 0; j < 7; j++) Dz.box(0.05, h, 0.09, j % 2 ? "#7CB342" : "#558B2F", x + Math.cos(j * 0.9) * 0.13, 0.3 + h / 2, z + Math.sin(j * 0.9) * 0.13, { rz: Math.cos(j * 0.9) * -0.24, rx: Math.sin(j * 0.9) * 0.24 }); }
        Dz.cluster("bowl"); Dz.block(0.8, 0.62, 0.55, "#8D6E63", 2.75, 0, 1.4); Dz.cyl(0.3, 0.15, "#5D4037", 2.75, 0.69, 1.4, { seg: 18 }); for (let i = 0; i < 4 + g * 4; i++) { const a = i * 2.4, q = 0.04 + (i % 4) * 0.055; Dz.box(0.03, 0.015, 0.11, i % 2 ? "#FFD54F" : "#CFD8DC", 2.75 + Math.cos(a) * q, 0.78 + Math.floor(i / 7) * 0.025, 1.4 + Math.sin(a) * q, { ry: a }); } Dz.cyl(0.045, 0.2, "#FFF8E1", 2.42, 0.72, 1.32, { seg: 8 }); Dz.glowBall(0.035, 2.42, 0.86, 1.32); Dz.col(2.3, 3.2, 1.1, 1.7);
        Dz.cluster("mats", { cast: false }); for (const [x, z, c] of [[-2.7, 1.7, "#AED581"], [-3.2, 0.95, "#FFCC80"], [2.0, -2.2, "#CE93D8"]]) Dz.cyl(0.34, 0.12, c, x, 0.06, z, { seg: 16 });
    },
    aunts(Dz, r, g) {
        const C = ["#EC407A", "#26C6DA", "#FFCA28", "#AB47BC", "#66BB6A", "#FF7043"], full = Math.min(1, r.stock / TUNE.batch);
        for (const [x0, x1] of [[-3.7, -1.35], [1.35, 3.7]]) { Dz.cluster("shelf" + x0); Dz.block(x1 - x0, 2.35, 0.06, "#6E4A57", (x0 + x1) / 2, 0, 3.22); for (const y of [0.5, 1.05, 1.6, 2.1]) { Dz.box(x1 - x0, 0.05, 0.44, "#8A5A6B", (x0 + x1) / 2, y - 0.03, 3.0); for (let i = 0; i < 6; i++) { if ((i * 5 + y * 10) % 6 > full * 6 + 0.5) continue; const n = 2 + (i + Math.round(y * 3)) % 3; for (let j = 0; j < n; j++) Dz.block(0.31, 0.055, 0.3, C[(i + j + Math.round(y * 5)) % 6], x0 + 0.22 + i * 0.38, y + j * 0.057, 2.98); } } }
        // (the starter boxes, stacked the way the company is)
        Dz.cluster("boxes"); const n = Math.min(4, 1 + g); for (let row = 0; row < n; row++) for (let i = 0; i < n - row; i++) { const x = 2.75 + (i - (n - row - 1) / 2) * 0.42; Dz.block(0.4, 0.34, 0.4, (row + i) % 2 ? "#F8BBD0" : "#F48FB1", x, row * 0.345, 1.35); Dz.box(0.41, 0.05, 0.1, "#C2185B", x, row * 0.345 + 0.2, 1.35); } Dz.col(1.9, 3.6, 1.05, 1.65);
    },
    /** Marble, chandeliers, a fountain, and in a glass case, under a lamp, one shoe. */
    geese(Dz, r, g) {
        for (const x of [-3.55, -1.5, 1.5, 3.55]) { Dz.cluster("col" + x); Dz.cyl(0.2, 2.7, "#ECEFF1", x, 1.35, 2.95, { seg: 14 }); Dz.block(0.52, 0.14, 0.52, "#CFD8DC", x, 0, 2.95); Dz.block(0.52, 0.14, 0.52, "#CFD8DC", x, 2.66, 2.95); }
        Dz.cluster("case"); Dz.block(0.62, 0.95, 0.5, "#37474F", -2.55, 0, 2.7); Dz.box(0.26, 0.05, 0.1, "#C62828", -2.55, 1.02, 2.68); Dz.box(0.12, 0.09, 0.1, "#C62828", -2.62, 1.08, 2.68); Dz.glass(0.56, 0.42, 0.44, -2.55, 1.17, 2.7); Dz.col(-2.95, -2.15, 2.3, 3.2);
        Dz.cluster("fountain"); Dz.cyl(0.62, 0.36, "#ECEFF1", 2.75, 0.18, 1.6, { seg: 22 }); Dz.cyl(0.54, 0.02, "#81D4FA", 2.75, 0.365, 1.6, { seg: 22 }); Dz.cyl(0.09, 0.7, "#CFD8DC", 2.75, 0.7, 1.6, { seg: 12 }); Dz.cyl(0.32, 0.1, "#ECEFF1", 2.75, 1.05, 1.6, { seg: 16 }); Dz.sph(0.14, "#FFD54F", 2.75, 1.24, 1.6, { sx: 1.4 }); Dz.cyl(0.035, 0.26, "#FFD54F", 2.64, 1.42, 1.6, { seg: 8 }); Dz.sph(0.065, "#FFD54F", 2.64, 1.58, 1.6); Dz.col(2.05, 3.45, 0.95, 2.25);
        const n = Math.max(1, g - 1); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.7; Dz.cluster("lamp" + i, { wall: true, cast: false }); Dz.cyl(0.015, 0.4, "#FFD54F", x, 2.86, 0.1, { seg: 5 }); Dz.cyl(0.36, 0.04, "#FFD54F", x, 2.64, 0.1, { seg: 16 }); for (let j = 0; j < 6; j++) Dz.glowBall(0.05, x + Math.cos(j * 1.05) * 0.32, 2.72, 0.1 + Math.sin(j * 1.05) * 0.32); }
        Dz.cluster("shoes"); for (const [x, z, a] of [[1.75, -0.2, 0.4], [1.2, -2.0, 2.1], [2.6, -1.4, 1.2]]) { Dz.box(0.2, 0.05, 0.09, "#C62828", x, 0.03, z, { ry: a }); Dz.box(0.09, 0.09, 0.09, "#E53935", x - 0.05 * Math.cos(a), 0.09, z + 0.05 * Math.sin(a), { ry: a }); }
    },
};
/** Lines of print that get smaller and smaller until nobody can read them: the terms and conditions, framed. */
function terms(g, w, h, X) {
    g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, w, h); g.fillStyle = "#212121"; g.textAlign = "center"; g.textBaseline = "middle";
    const L = { cure: ["IT WORKS*", "*for us", "side effects may include effects", "do not read this line while standing", "if humming continues, continue humming", "the pickle's name is Morris and he has rights", "you are now a member"], holes: ["GUARANTEED*", "*to happen again", "one tire per hole. one hole per tire", "the road is an act of nature. so is Kalman", "we were nowhere near it at 2 a.m.", "nobody asked where we were at 2 a.m.", "you are now a member"], loans: ["0%*", "*0 is a number, and so is 900", "a payment is late if it is not early", "the couch is a feeling, and we hold feelings", "page eight does not exist. do not look at page eight", "by standing here you are leaning on our wall. 3 coins", "you are now a member"], aunts: ["IT'S NOT A TRIANGLE*", "*it has three sides", "income may vary between none and less", "an uncle is legally an aunt", "leggings are not clothing. do not wear them", "if you are reading this you have joined", "so has your sister"], geese: ["100%*", "*of what's left", "a goose may be shown larger than she is", "feet are real. sadness is an artist's idea", "the goose has read none of this", "the goose has eaten a copy of this", "you are now a friend of feet"], cells: ["CHECK-OUT: YES*", "*we didn't say when", "a pillow is a privilege. so is its other side", "reading this is loitering. four coins", "laws may change while you are reading them", "they just did", "please hold out your hands"], balloons: ["NEUTRAL*", "*toward money", "we don't repeat what he said about you", "he said it twice", "water is not a weapon. it is an opinion", "all hedges are final", "she bought a bigger one"], potatoes: ["FRESH*", "*from last time", "a potato is any object we call a potato", "eyes are charged by the pair", "no peeling on the premises. no hoping either", "smelling is buying", "there are no other potatoes"], retreat: ["LEAVE ANY TIME*", "*after the closing ceremony", "\"breathing\" includes signing", "a van that is let go may not be picked up again", "calm is non-refundable", "your driveway is a feeling", "you have now exhaled our air"] }[X.id] || X.terms;
    let y = h * 0.13, s = h * 0.13; for (const l of L) { let k = s; do g.font = `700 ${k}px Fredoka, Arial, sans-serif`; while (g.measureText(l).width > w * 0.9 && --k > 3); g.fillText(l, w / 2, y); y += s * 0.75 + h * 0.055; s *= 0.68; }
}
function dialFace(g, w, h) {
    const c = w / 2; g.clearRect(0, 0, w, h); g.fillStyle = "#3E2A14"; g.beginPath(); g.arc(c, c, c - 2, 0, 7); g.fill(); g.fillStyle = "#F7E7BE"; g.beginPath(); g.arc(c, c, c * 0.9, 0, 7); g.fill();
    ["#7CB342", "#FDD835", "#FB8C00", "#E53935", "#6A1B9A"].forEach((col, i) => { const a = -Math.PI / 2 + angle(i + 1); g.strokeStyle = col; g.lineWidth = c * 0.16; g.beginPath(); g.arc(c, c, c * 0.78, a - 0.27, a + 0.27); g.stroke(); g.save(); g.translate(c + Math.cos(a) * c * 0.54, c + Math.sin(a) * c * 0.54); g.rotate(angle(i + 1)); g.fillStyle = "#3E2A14"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${c * 0.24}px Fredoka, Arial`; g.fillText(String(i + 1), 0, 0); g.restore(); });
    g.fillStyle = "#3E2A14"; g.textAlign = "center"; g.font = `800 ${c * 0.22}px Fredoka, Arial`; g.fillText("GREED", c, c * 1.45);
}
/** What the shop is full of (or isn't): its own few meshes, so they can be set out again the moment her hands have made something. */
function restock(rt) {
    const d = rt.data, was = d.wares; if (was) { for (const m of was.meshes) { m.removeFromParent(); const i = rt.built.indexOf(m); if (i >= 0) rt.built.splice(i, 1); } for (const c of was.cols) { const i = rt.cols.indexOf(c); if (i >= 0) rt.cols.splice(i, 1); } }
    const Ds = dresser(rt), n = (rt.built || []).length, c = rt.cols.length; (SCHEMES[d.evil].dress || DRESS[d.evil])(Ds, d.r, d.r.greed, SCHEMES[d.evil].pal[2]); Ds.finish(); d.wares = { meshes: rt.built.slice(n), cols: rt.cols.slice(c) };
}
function build(rt) {
    const id = CUR.id, X = SCHEMES[id], r = (!CUR.visit && S.runs[id]) || Object.assign(R.blank(id, "x"), CUR.visit ? { greed: CUR.visit.greed || 2 } : {}), [wall, wood, acc] = X.pal, Dz = dresser(rt), d = rt.data;
    d.evil = id; d.r = r;
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }; rt.cols.length = 0;
    const col = (n, x0, x1, z0, z1) => rt.cols.push({ id: n, x0, x1, z0, z1, on: true });
    // the shell
    Dz.cluster("shell", { wall: true });
    Dz.box(W, 0.06, D, shade(wood, 0.08), 0, -0.03, 0); Dz.box(W, HT, 0.14, wall, 0, HT / 2, D / 2 + 0.07);
    for (const s of [-1, 1]) { Dz.box(0.14, HT, D, wall, s * (W / 2 + 0.07), HT / 2, 0); Dz.box(0.04, 1.0, D, shade(wall, -0.16), s * (W / 2 - 0.02), 0.5, 0); Dz.box(0.06, 0.07, D, acc, s * (W / 2 - 0.03), 1.02, 0); Dz.box(W / 2 - 0.8, 0.62, 0.12, acc, s * (W / 4 + 0.4), 0.31, -D / 2); }
    Dz.box(W, 0.16, 0.08, acc, 0, HT - 0.1, D / 2 - 0.04); col("back", -W, W, D / 2 - 0.1, D / 2 + 1); col("f1", -W, -0.8, -D / 2 - 1, -D / 2 + 0.12); col("f2", 0.8, W, -D / 2 - 1, -D / 2 + 0.12);
    const a = shade(wood, 0.16), b = shade(wood, 0.1); Dz.floor(-W / 2, W / 2, -D / 2, D / 2, 1.4, (g, p) => { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * p / 7, p, p / 7); g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(0, i * p / 7, p, 1.5); g.fillRect(((i * 83) % 7) * p / 7, i * p / 7, 2, p / 7); } });
    col("shelves", -3.8, -1.25, 2.65, 3.4); col("shelves2", 1.25, 3.8, 2.65, 3.4);
    restock(rt);
    // the counter, the till on it, a bell
    Dz.cluster("counter"); Dz.block(2.5, 1.0, 0.56, shade(wood, -0.03), 0, 0, 1.35); Dz.block(2.66, 0.06, 0.7, shade(acc, 0.28), 0, 1.0, 1.35); for (const x of [-0.8, 0, 0.8]) Dz.box(0.7, 0.72, 0.03, shade(wood, 0.05), x, 0.5, 1.055); col("counter", -1.35, 1.35, 1.0, 1.72);
    Dz.block(0.5, 0.2, 0.4, "#B08D2E", 0.82, 1.06, 1.36); Dz.box(0.44, 0.3, 0.12, "#C9A646", 0.82, 1.38, 1.46, { rx: -0.25 }); for (let i = 0; i < 9; i++) Dz.cyl(0.024, 0.03, "#FFF8E1", 0.68 + (i % 3) * 0.14, 1.3 + Math.floor(i / 3) * 0.07, 1.37 + Math.floor(i / 3) * 0.02, { seg: 8, rx: Math.PI / 2 }); Dz.cyl(0.055, 0.045, "#D4AF37", -0.9, 1.085, 1.2, { seg: 12 }); Dz.sph(0.02, "#D4AF37", -0.9, 1.12, 1.2);
    // the horn that plays the company song
    Dz.cluster("horn"); Dz.block(0.62, 0.74, 0.5, shade(wood, -0.08), -3.55, 0, -1.55); Dz.block(0.44, 0.16, 0.4, "#5D3A1A", -3.55, 0.74, -1.55); Dz.cyl(0.18, 0.02, "#17110C", -3.55, 0.915, -1.55, { seg: 18 }); Dz.cyl(0.02, 0.4, "#C9A646", -3.72, 1.08, -1.55, { seg: 6, rz: 0.4 }); Dz.cyl(0.24, 0.42, "#C9A646", -3.62, 1.42, -1.55, { seg: 16, r2: 0.03, rz: 2.2 }); col("horn", -4.2, -3.15, -1.9, -1.2);
    // pictures: the terms, the street by the hour, the dial's back plate
    const T = Dz.paint("terms", 420, 520, (g, w, h) => terms(g, w, h, X)); Dz.cluster("frames", { wall: true }); Dz.box(0.05, 1.22, 1.0, "#5D4037", -W / 2 + 0.03, 1.85, 0.25); Dz.decal(T, 0.9, 1.12, -W / 2 + 0.065, 1.85, 0.25, { ry: Math.PI / 2 });
    const win = Dz.paint("window", 300, 220, (g, w, h) => streetView(g, w, h, hour())); Dz.box(0.05, 1.12, 1.52, "#F3EEE2", W / 2 - 0.03, 1.85, -1.65); Dz.decal(win, 1.4, 1.0, W / 2 - 0.062, 1.85, -1.65, { ry: -Math.PI / 2, lit: true });
    Dz.pool(0, 0.2, 2.6); Dz.pool(2.7, 0.6, 1.4);
    Dz.finish();
    // the sign over the counter: whatever the dial makes it say
    d.sign = canvasPlane(rt.set, 3.3, 0.86, (g, w, h) => { const n = d.r.greed - 1; g.fillStyle = X.plate[0]; g.fillRect(0, 0, w, h); g.strokeStyle = X.plate[1]; g.lineWidth = 7; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = X.plate[1]; g.textAlign = "center"; g.textBaseline = "middle"; let s = h * 0.4; do g.font = `700 ${s}px Fredoka, Arial`; while (g.measureText(X.signs[n]).width > w * 0.9 && --s > 8); g.fillText(X.signs[n], w / 2, h * 0.4); g.fillStyle = "#FFFFFF"; g.font = `600 ${h * 0.18}px Fredoka, Arial`; g.fillText(X.subs[n], w / 2, h * 0.76, w * 0.7); }, { px: 640, lit: true });
    d.sign.mesh.position.set(0, 2.42, D / 2 - 0.05); d.sign.mesh.rotation.y = Math.PI; rt.add(d.sign.mesh);
    // 🎚️ THE DIAL: brass, on the wall, with a handle
    const brass = rt.own(new THREE.MeshStandardMaterial({ color: "#C9973A", roughness: 0.3, metalness: 0.65 })), G = new THREE.Group(), mk = (geo, x, y, z) => { const m = new THREE.Mesh(rt.own(geo), brass); m.position.set(x, y, z); m.castShadow = true; return m; };
    const ring = mk(new THREE.TorusGeometry(0.62, 0.05, 8, 36), 0, 0, 0.02), face = canvasPlane(rt.set, 1.2, 1.2, dialFace, { px: 384, lit: true }); face.mesh.material.transparent = true; face.mesh.position.z = 0.01; G.add(ring, face.mesh);
    const hand = d.hand = new THREE.Group(); hand.add(mk(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 18).rotateX(Math.PI / 2), 0, 0, 0.07), mk(new THREE.BoxGeometry(0.065, 0.46, 0.05), 0, 0.2, 0.1), mk(new THREE.SphereGeometry(0.075, 12, 9), 0, 0.42, 0.13)); G.add(hand);
    G.position.set(DIAL.x, DIAL.y, DIAL.z); G.rotation.y = -Math.PI / 2; hand.rotation.z = -angle(r.greed); d.dialG = G; rt.add(G);
    d.word = canvasPlane(rt.set, 1.3, 0.26, (g, w, h) => { g.fillStyle = "#3E2A14"; g.fillRect(0, 0, w, h); g.fillStyle = "#FFE082"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${h * 0.56}px Fredoka, Arial`; g.fillText(WORDS[d.r.greed - 1], w / 2, h * 0.53, w * 0.92); }, { px: 320, lit: true }); d.word.mesh.position.set(DIAL.x - 0.01, DIAL.y - 0.82, DIAL.z); d.word.mesh.rotation.y = -Math.PI / 2; rt.add(d.word.mesh);
    rt.set.hemi.intensity = 1.05; rt.pointLight("evil", "#FFE9C8", 5, 9).position.set(0.4, 2.7, 0.2);
    // the easel, where there are labels to paint
    if (id === "cure") easel(rt, r);
    if (id === "aunts") chart(rt, r);
    if (id === "geese") { d.goose = gertrude(rt); const po = d.poster = canvasPlane(rt.set, 1.35, 1.15, (g, w, h) => drawPoster(g, w, h, d.r.shot == null ? 1 : d.r.shot), { px: 512 }); po.mesh.position.set(-2.55, 1.98, D / 2 - 0.05); po.mesh.rotation.y = Math.PI; rt.add(po.mesh); }
    // who's here
    rt.person("boss", X.who.key, { x: 0, z: 2.2, ry: Math.PI }, { name: X.who.name, colors: X.who.colors });
    if (r.stock > 0 && !X.build) { const v = X.visitors[(r.beats + 2) % X.visitors.length]; rt.person("cust", v.key, { x: -0.75, z: 0.35, ry: 0.15 }, { name: "a customer", colors: v.colors, faceLulu: false }); }
    const o = () => rt.byId.boss, tell = (r2, l) => r2.say(X.who.name, l, { emoji: X.emoji, color: acc, person: o() });
    rt.timers.push({ once: true, t: 1.2, gate: false, fn: () => { if (!rt.disposed && o()) rt.bubble(r.stock || d.visit ? pick(X.hi) : X.empty.split(". ")[0] + ".", o().p.obj, 3.4); } });
    rt.every(9, 16, q => { if (!q.busy && !q.mode && q.byId.cust && d.r.stock > 0) q.bubble(pick(X.sells), o().p.obj, 3.6); }, { first: 8, mine: true });
    rt.hot({ id: "evilBoss", who: "boss", x: 0, z: 0.75, r: 1.25, label: `💬 ${X.who.name}`, action: q => boss(q, id, tell) });
    rt.hot({ id: "evilTill", x: 0.95, z: 0.7, r: 0.7, label: () => (d.r.till > 0 ? `Empty the till · +${fmt(d.r.till)} 💰` : "Look in the till"), action: q => {
        q.lulu.act && q.lulu.act("reach"); const n = ctx.evil.debug.empty(id);
        if (!n) { q.bubble(HER.tillNone, q.lulu.obj, 2.4); tone(210, 0.1, "square", 0.05); return; }
        for (let i = 0; i < 4; i++) tone(900 + i * 190, 0.07, "triangle", 0.1, 0, i * 0.07); q.burst({ x: 0.82, y: 1.5, z: 1.3 }, ["#FFD54F", "#FFC107", "#FFF59D"], 18, 2.2, 0.06); H.toast(`+${fmt(n)} 💰`, "gold"); q.bubble(pick(HER.till), q.lulu.obj, 2.6);
    } });
    rt.hot({ id: "evilDial", x: W / 2 - 0.7, z: DIAL.z - 0.8, r: 0.95, label: () => `Turn the dial · ${WORDS[d.r.greed % 5].toLowerCase()}`, action: q => turnDial(q, id) });
    rt.hot({ id: "evilHorn", x: -3.0, z: -1.5, r: 0.9, label: "Play the company song", action: q => song(q, X) });
    rt.hot({ id: "evilTerms", x: -3.6, z: 0.25, r: 0.75, label: "Read the terms", action: q => { q.bubble(pick(["\"You are now a member.\" Of WHAT?", "It gets smaller. And smaller. The last line's just a dot. The dot costs three coins.", "I wrote this. I can't read it. That's how you know it's legal."]), q.lulu.obj, 3.4); } });
    d.visit = CUR.visit;
    if (d.visit) rt.hots.length = 0;          // (a friend's shop: her till, her dial, her troubles)
    if (X.build) X.build(rt, r, { Dz: dresser(rt), tell, restock });
    else if (INDOORS[id]) rt.hot({ id: "evilWork", x: INDOORS[id][0], z: INDOORS[id][1], r: 0.95, label: X.work.label, action: q => indoors(q, id, tell) });
    else if (id !== "cure") rt.hot({ id: "evilWork", x: 2.7, z: 0.35, r: 0.85, label: X.work.label, action: q => goWork(q, id, tell) });
}

// ── 🔺 the chart: who is under whom. It grows with every aunt, and it is not a triangle ──
function chart(rt, r) {
    const n = Math.min(6, 2 + Math.floor(Math.log2(1 + r.served / 4))), p = canvasPlane(rt.set, 1.5, 1.35, (g, w, h) => { g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, w, h); g.strokeStyle = "#C2185B"; g.lineWidth = 3; const at = (i, j) => [w / 2 + (j - i / 2) * w * 0.145, h * (0.2 + i * 0.125)]; for (let i = 0; i < n - 1; i++) for (let j = 0; j <= i; j++) { const [x, y] = at(i, j); for (const q of [0, 1]) { const [a, b] = at(i + 1, j + q); g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); } } for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { const [x, y] = at(i, j); g.fillStyle = i ? ["#F48FB1", "#CE93D8", "#90CAF9"][(i + j) % 3] : "#FFD54F"; g.beginPath(); g.arc(x, y, w * (i ? 0.04 : 0.058), 0, 7); g.fill(); } g.fillStyle = "#880E4F"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${h * 0.075}px Fredoka, Arial`; g.fillText("OUR FAMILY (NOT A TRIANGLE)", w / 2, h * 0.075, w * 0.92); }, { px: 512 });
    p.mesh.position.set(-W / 2 + 0.07, 1.75, 1.85); p.mesh.rotation.y = Math.PI / 2; rt.add(p.mesh);
}
/** The work that's done right here: [x, z of its ✋, the scene, how well it went 0…1, what whoever runs it says when it didn't]. */
const INDOORS = {
    aunts: [-2.2, 0.4, party, g => g.hits / 8, "Three of them left with their coats and one left with mine. Still. We've got a list now."],
    geese: [1.3, -0.9, photo, g => g.good / 3, "She looks… rested. We'll write the sad part underneath."],
    cells: [-1.4, -1.1, tickets, g => (g.good - g.bad * 0.5) / g.of, "You let the fish go. You arrested a man for his FACE. …It's a start. It IS a face."],
    potatoes: [-2.35, -0.75, stack, g => g.up / 8, "It's less of a tower. It's more of a… floor. We'll say it's a sale."],
    retreat: [-1.4, -1.1, breathe, g => (g.signed - g.caught * 0.4) / 4, "They opened their eyes. All of them. It was like being looked at by a parking lot."],
};
async function indoors(rt, id, tell) {
    const X = SCHEMES[id], r = rt.data.r, got = await INDOORS[id][2](rt); if (rt.disposed || !got) return;
    const k = Math.max(0, Math.min(1, INDOORS[id][3](got))); ctx.evil.debug.worked(id, Math.round(k * 7) - 4); restock(rt); if (id === "geese") { r.shot = got.good; save(); rt.data.poster.redraw(); }
    return tell(rt, k > 0.4 ? pick(X.work.done) : INDOORS[id][4]);
}
// ── 🖌️ the easel ──
function easel(rt, r) {
    const g = new THREE.Group(), P = 1.26, Q = 0.84, mat = c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })), wood = mat("#8D6239"), leg = (x, rz, rx = 0) => { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.055, 2.0, 0.055)), wood); m.position.set(x, 0.98, rx ? -0.3 : -0.05); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); };
    leg(-0.42, -0.12); leg(0.42, 0.12); leg(0, 0, -0.3); const tray = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.36, 0.05, 0.16)), wood); tray.position.set(0, 0.98, 0.06); g.add(tray);
    INKS.forEach((c, i) => { const m = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.05, 0.05, 0.09, 10)), mat(c)); m.position.set(-0.5 + i * 0.13, 1.045, 0.08); g.add(m); });
    const E = { W: P, H: Q, label: r.label || null, dots: null }, paper = canvasPlane(rt.set, P, Q, (q, w, h) => drawLabel(q, w, h, E.label, E.dots), { px: 768 }); paper.mesh.position.set(0, 1.46, 0.04); paper.mesh.rotation.x = -0.06; g.add(paper.mesh);
    const brush = new THREE.Group(), h1 = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.014, 0.02, 0.34, 8)), mat("#D7A86E")), tip = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.026, 0.08, 8)), mat("#5D4037")); h1.position.y = 0.21; tip.rotation.x = Math.PI; brush.add(h1, tip); brush.rotation.set(0.7, 0, -0.5); brush.visible = false; paper.mesh.add(brush);
    Object.assign(E, { mesh: paper.mesh, brush, redraw(l, dots) { E.label = l; E.dots = dots; paper.redraw(); }, brushTo(x, y) { brush.position.set((x - 0.5) * P, (0.5 - y) * Q, 0.04); } });
    g.position.set(-2.55, 0, 1.0); g.rotation.y = Math.PI - 0.5; rt.add(g); rt.cols.push({ id: "easel", x0: -3.15, x1: -1.95, z0: 0.8, z1: 1.5, on: true }); rt.data.easel = E;
    rt.hot({ id: "evilWork", x: -2.3, z: 0.1, r: 0.95, label: SCHEMES.cure.work.label, action: q => paint(q) });
}
async function paint(rt) {
    const E = rt.data.easel, r = rt.data.r, X = SCHEMES.cure, W_ = X.who, opts = CLAIMS.map(c => c.join(" "));
    const n = r.label ? r.label.n : 0, three = [0, 1, 2].map(i => (n * 3 + i) % CLAIMS.length), i = await rt.choose(W_.name, "Paint me a label. What does it cure this time?", three.map(k => opts[k].charAt(0) + opts[k].slice(1).toLowerCase()).concat("‹ Not now"), { emoji: X.emoji, color: X.pal[2], person: rt.byId.boss });
    if (i < 0 || i > 2) return;
    const was = r.label, L = { claim: three[i], ink: n % INKS.length, m: "", n: n + 1 }, hidden = [rt.lulu.obj, rt.byId.cust && rt.byId.cust.p.obj].filter(Boolean);
    for (const o of hidden) o.visible = false;
    const got = await paintMode(rt, E, L, input); for (const o of hidden) o.visible = true;
    if (rt.disposed) return;
    if (!got) { E.redraw(was || null, null); return; }
    L.m = pack(got.dots); r.label = L; E.redraw(L, null); ctx.evil.debug.worked("cure", got.done > 0.7 && got.neat > 0.5 ? 2 : got.done < 0.4 ? -3 : 0);
    tone(660, 0.1, "triangle", 0.1); tone(990, 0.2, "triangle", 0.1, 0, 0.1); rt.burst({ x: -2.5, y: 1.6, z: 0.8 }, [INKS[L.ink], "#FFF6D8", "#8BC34A"], 22, 2.4, 0.06);
    restock(rt); await rt.say(W_.name, got.done < 0.4 ? "It says… something. People like a mystery." : pick(X.work.done), { emoji: X.emoji, color: X.pal[2], person: rt.byId.boss });
}
/** The shovel, the couch: outside. She's told where, and it's on her Map. */
async function goWork(rt, id, tell) {
    if (S.task && S.task.id === id) return tell(rt, { holes: "It's marked on your Map. Bring back a bang.", loans: "The boys are already there. It's on your Map.", balloons: "It's on your Map. Listen for the shouting." }[id]);
    const i = await rt.choose(SCHEMES[id].who.name, id === "holes" ? (night() ? "It's dark. It's quiet. There's a nice smooth piece of road up the block. It bothers me." : "In the daylight? Everybody'll see you. At night they'd only HEAR you. …Well, you're the boss.") : id === "balloons" ? "Two crates. One for the Kvatches, one for the Plotzkers. They're both outside. They're both already at it. Keep your head down and your invoice dry." : "There's a couch on the block with a man on it. He's three days late. The couch is not late. The couch is ready.", [id === "holes" ? "Give me the shovel" : id === "balloons" ? "Give me the crates" : "Give me the address", "‹ Not now"], { emoji: SCHEMES[id].emoji, color: SCHEMES[id].pal[2], person: rt.byId.boss });
    if (i !== 0) return;
    ctx.evil.debug.scenes[id].ready(); save(); tone(440, 0.08, "square", 0.06); return tell(rt, id === "holes" ? "It's on your Map. When you see headlights, you're a lady admiring the asphalt." : id === "balloons" ? "It's on your Map. If anybody asks, you're a caterer." : "It's on your Map. Big Mottel's at the door with the straps. Lift with the knees. And the conscience.");
}
// ── 🎚️ one notch round, and everything in the shop hears it ──
async function turnDial(rt, id) {
    const d = rt.data, X = SCHEMES[id], G = d.dialG, from = new THREE.Vector3(), look = new THREE.Vector3(DIAL.x, DIAL.y - 0.1, DIAL.z);
    rt.lulu.act && rt.lulu.act("reach", 1.2);
    const asp = innerWidth / Math.max(1, innerHeight); from.set(DIAL.x - (asp < 1 ? 2.7 : 2.1), DIAL.y + 0.35, DIAL.z + 0.55);
    let t = 0; rt.camFn = (r, dt) => { t += dt; const k = 1 - Math.exp(-dt * 6), c = r.set.camera; c.position.lerp(from, k); r.camLook.lerp(look, k); c.lookAt(r.camLook); return !r.disposed; };
    await rt.wait(0.45);
    const g = ctx.evil.debug.dial(id), a0 = d.hand.rotation.z, a1 = g === 1 ? a0 + (-angle(1) - a0) : -angle(g); let k = 0;
    tone(180 + g * 40, 0.12, "sawtooth", 0.07, 120 + g * 40); for (let i = 0; i < 5; i++) tone(1200, 0.02, "square", 0.05, 0, i * 0.06);
    await new Promise(res => { rt.data.turn = dt => { k = Math.min(1, k + dt / 0.38); const e = 1 - Math.pow(1 - k, 3); d.hand.rotation.z = a0 + (a1 - a0) * e + Math.sin(k * 20) * 0.05 * (1 - k); if (k >= 1) { rt.data.turn = null; res(); } }; });
    d.sign.redraw(); d.word.redraw(); if (g > 3) { rt.set.hemi.color.set(g > 4 ? "#ffd0c0" : "#ffe6cc"); } else rt.set.hemi.color.set("#ffffff");
    rt.bubble(X.dial[g - 1], rt.byId.boss.p.obj, Math.max(3.6, X.dial[g - 1].length / 16), { hold: true });
    await rt.wait(1.5); rt.camFn = null;
}
function song(rt, X) {
    const N = [392, 440, 494, 392, 523, 494, 440, 392, 330, 392, 440, 330, 294, 330, 392, 262];
    N.forEach((f, i) => { tone(f, 0.22, "square", 0.045, 0, i * 0.27); tone(f / 2, 0.2, "triangle", 0.07, 0, i * 0.27); if (i % 2 === 0) tone(110, 0.09, "sine", 0.12, 60, i * 0.27); });
    X.song.forEach((l, i) => rt.timers.push({ once: true, t: 0.05 + i * 1.75, gate: false, fn: () => { if (rt.disposed) return; const who = i === 3 ? rt.lulu.obj : rt.byId.boss.p.obj; rt.bubble(l, who, 1.9, { hold: true }); const p = i === 3 ? rt.lulu : rt.byId.boss.p; if (p.act) p.act(i % 2 ? "clap" : "hop"); } }));
    return rt.wait(1.2);
}
// ── 💬 whoever runs it asks what she needs (rule 13) ──
async function boss(rt, id, tell) {
    const X = SCHEMES[id], r = S.runs[id]; if (!r) return tell(rt, "It's over, sweetheart. Go home by the back.");
    const c = TUNE.turn.cost, rows = [["How's business?", "news"]];
    if (!r.turn && r.served >= TUNE.turn.from) rows.push([`${X.turn.label} · ${c} 💰`, "turn"]);
    rows.push(["Read me the mail", "mail"], ["I've had enough", "quit"]);
    const i = await rt.choose(X.who.name, X.build ? "Doctor. What do you need?" : r.stock ? "Boss! Boss. What do you need?" : "Boss. We've got nothing left to sell. What do you need?", rows.map(q => q[0]).concat("‹ Nothing"), { emoji: X.emoji, color: X.pal[2], person: rt.byId.boss });
    const what = rows[i] && rows[i][1];
    if (what === "news") {
        if (X.news) { const l = X.news(r); if (l) return tell(rt, l); }
        const h = R.stage(r.heat), a = R.stage(r.anger);
        return tell(rt, !r.stock ? X.empty : a >= 3 ? "They're standing outside in a group. A GROUP, Lulu. They made a chair for the old lady. They're planning to stay." : h >= 3 ? `${X.detective.name} was in again. Asked for the bathroom. Measured the bathroom. I'd think about the door, if I were you.` : h === 2 ? `Somebody from ${X.detective.of} is asking questions. I said I only work here. I said it three times.` : a === 2 ? "People come back. Not to buy. To LOOK at me." : r.turn && roll2() ? X.turn.later : pick(X.sells));
    }
    if (what === "turn") {
        const j = await rt.choose(X.who.name, X.turn.ask, [`Do it · ${c} 💰`, "‹ Even I have limits"], { emoji: X.emoji, color: X.pal[2], person: rt.byId.boss }); if (j !== 0) return;
        const why = ctx.evil.debug.second(id); if (why === "coins") return tell(rt, "With what? The till's right there. Empty it. You've earned it. Somebody has.");
        H.toast(`−${c} 💰`, "red"); return tell(rt, fill(X.turn.done, { n: fmt(c) }));
    }
    if (what === "mail") { for (const l of X.letter) if (await rt.say("Our letter to a customer", l, { emoji: "✉️", color: "#5D4037" }) < 0) break; return; }
    if (what === "quit") {
        const n = R.sorryCost(r), j = await rt.choose(X.who.name, "Enough? You? …So how do we do it? Quiet, or nice?", [r.till > 0 ? `Lock the door and walk away · +${fmt(r.till)} 💰` : "Lock the door and walk away", n > 0 ? `Give everybody their money back · ${fmt(n)} 💰` : "Give everybody their money back", "‹ Not yet"], { emoji: X.emoji, color: X.pal[2], person: rt.byId.boss });
        if (j === 1 && wallet.coins < n) return tell(rt, `It's ${fmt(n)}. You don't have it. That's the thing about other people's money: it's very easy to lose.`);
        if (j !== 0 && j !== 1) return;
        const how = j ? "sorry" : "closed"; ctx.evil.debug.end(id, how, { quiet: true }); await tell(rt, X.ends[how].text); if (!rt.disposed) rt.leave();
    }
}
const roll2 = () => Math.random() < 0.5;

export const DEF = defineInterior({
    id: ROOM, name: "the shop", short: "the shop", emoji: "😈", title: "😈 HER SHOP", tagline: "",
    model: "evil_roomkit", models: ["npcMan", "npcWoman"], music: "../story-electric.mp3", light: "indoor", sky: "#d8cdb8", ceil: 3.0, privateHome: true,
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }, cam: { dist: 6.4, height: 4.0 },
    build(rt) {
        // (whichever door she's at: walked in without a press, the engine asks here first)
        const F = ctx.evil.debug.front, open = ctx.evil.running(); if (!CUR.visit && F && ctx.foot && ctx.foot.pos) { const b = open.slice().sort((a, c) => F.dist(a) - F.dist(c))[0]; if (b && F.dist(b) < 12) CUR.id = b; }
        if (!CUR.visit && !S.runs[CUR.id] && open.length) CUR.id = open[0];
        const X = SCHEMES[CUR.id]; DEF.name = DEF.short = X.name; DEF.title = `${X.emoji} ${X.name.toUpperCase()}`; build(rt);
    },
    tick(rt, dt) {
        const d = rt.data; if (d.turn) d.turn(dt); if (d.goose) d.goose.tick(dt); if (d.own) d.own(dt);
        const c = rt.byId.cust; if (c && d.r) c.p.obj.visible = !rt.mode && d.r.stock > 0;
        if (d.r && !d.visit && !S.runs[d.evil] && !rt.busy && !rt.leaving && !ctx.dialogOpen && !d.over) { d.over = true; rt.leave(); }      // (it ended while she was in here)
    },
});
ctx.evil.debug.room = { CUR, DEF, ROOM, live };
