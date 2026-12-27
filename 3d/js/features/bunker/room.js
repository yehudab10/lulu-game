// features/bunker/room.js — 🛖 UNDER THE HATCH: the foot of the ladder, a hall, a round door that rolls when she comes, a long tin room with eleven beds and one
// bathroom. dress({ show, n }) says whose it is before she's in: hers (what she has had dug) or Mendy's show one (everything).
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import * as H from "../../hud.js";
import { defineInterior, sliced } from "../interiors/engine.js";
import { tone, noise } from "../interiors/fx.js";
import { rumble } from "../../input.js";
import { Bag, Sheet, words, tin, ease, clamp, TAU, DARK, CREAM, BULB, PINK } from "./kit.js";
import * as Wall from "./walls.js";
import * as Wing from "./wings.js";
import * as Scope from "./scope.js";
import { LEN } from "./film.js";
import { setup as bowling } from "./bowl.js";
import { hang } from "./list.js";
import * as Drill from "./drill.js";
import { RULES, STAYL } from "./drilldata.js";
import { SV, LS, R, live, pick, pay, fmt, fill, saveSoon } from "./state.js";
import { ROOM, L, MENDY, PFEFFER, PRICE, FILMED, PARTS } from "./data.js";

const { W, D, HALL } = Wall, P2 = Math.PI / 2;
/** Whose room it is this time. */
export const CUR = { show: false, n: 4, drill: false, tail: false };
export const dress = o => Object.assign(CUR, { show: false, n: 4, drill: false, tail: false }, o);
export const BEDS = 11, TABLE = { x: -0.7, z: 0.5 }, BATH = { x: 4.28 }, KIT = { x0: -4.7, x1: -1.7, z: -D + 0.36 };
/** Bed i (0…10): where it hangs, its place on the wall of twelve (the twelfth is a shelf nobody asks about). */
export const bed = i => { const q = i < 9 ? i : i + 1, c = q % 4, r = Math.floor(q / 4); return { x: -2.9 + c * 1.96, y: 0.4 + r * 0.72, z: D - 0.5 }; };
models.bunker_roomkit = (() => { const g = new THREE.Group(); g.name = "BunkerRoomKit"; for (const [n, z] of [["Spot_door", HALL.z0 + 0.75], ["Spot_lulu", HALL.z0 + 1.9]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(0, 0, z); g.add(o); } return g; })();

function furniture(rt, sheet, show) {
    const k = new Bag(), t = TABLE;
    // the rug, the table, four stools, the lamp over it
    k.cyl(1.75, 1.75, 0.02, "#7E3B46", t.x, 0.012, t.z, {}, 30); k.cyl(1.5, 1.5, 0.022, "#C9A06A", t.x, 0.014, t.z, {}, 30); k.cyl(1.42, 1.42, 0.024, "#7E3B46", t.x, 0.016, t.z, {}, 30); put(rt, k, "BunkerRug", "other", false);
    const b = new Bag(); b.cyl(0.78, 0.78, 0.05, "#F2E7CC", t.x, 0.76, t.z, {}, 26); for (let i = 0; i < 12; i++) b.box(0.13, 0.012, 0.13, "#D6483B", t.x + ((i % 4) - 1.5) * 0.34, 0.789, t.z + (Math.floor(i / 4) - 1) * 0.34 + (i % 2) * 0.17 - 0.08); b.torus(0.78, 0.03, "#B0BEB6", t.x, 0.76, t.z, { rx: P2 }, TAU, 26); b.cyl(0.06, 0.08, 0.72, "#8FA39A", t.x, 0.38, t.z, {}, 10); b.cyl(0.36, 0.42, 0.05, "#8FA39A", t.x, 0.03, t.z, {}, 16); b.cyl(0.055, 0.045, 0.09, "#FFFFFF", t.x + 0.3, 0.83, t.z - 0.22, {}, 10); b.box(0.34, 0.03, 0.24, "#4E6B3A", t.x - 0.32, 0.8, t.z + 0.2, { ry: 0.4 }); b.box(0.32, 0.01, 0.22, CREAM, t.x - 0.32, 0.818, t.z + 0.2, { ry: 0.4 }); put(rt, b, "BunkerTable"); rt.cols.push({ id: "table", x0: t.x - 0.7, x1: t.x + 0.7, z0: t.z - 0.7, z1: t.z + 0.7, on: true });
    for (let i = 0; i < 4; i++) { const a = i * P2 + 0.7, s = new Bag(), x = t.x + Math.sin(a) * 1.15, z = t.z + Math.cos(a) * 1.15; s.cyl(0.21, 0.21, 0.07, ["#C8D96F", "#E4679A", "#5F8A9C", "#F2A33A"][i], x, 0.47, z, {}, 16); s.cyl(0.19, 0.19, 0.03, "#8FA39A", x, 0.42, z, {}, 14); for (let j = 0; j < 4; j++) { const q = j * P2 + 0.4; s.beam([x + Math.sin(q) * 0.13, 0.42, z + Math.cos(q) * 0.13], [x + Math.sin(q) * 0.2, 0, z + Math.cos(q) * 0.2], 0.03, "#8FA39A"); } put(rt, s, "BunkerStool"); }
    const l = new Bag(); l.cyl(0.012, 0.012, 1.35, DARK, 0, 0.72, 0, {}, 6); l.cone(0.42, 0.26, "#4E6B3A", 0, 0.1, 0, {}, 20); l.cyl(0.4, 0.42, 0.03, "#3B5230", 0, -0.02, 0, {}, 20); l.ball(0.1, BULB, 0, -0.03, 0, { m: "glow" }, 10); const lamp = put(rt, l, "BunkerTableLamp", "other", false); lamp.position.set(t.x, 2.62, t.z);
    // eleven beds on the far wall, a ladder, the shelf nobody asks about
    const w = new Bag(), quilt = ["#E4679A", "#5F8A9C", "#C8D96F", "#D98B3A", "#8E6BA8", "#4E8B57", "#D6483B", "#6C8BC7", "#C9A06A", "#7FB6A6", "#B5658A"]; for (let c = 0; c <= 4; c++) { const x = -2.9 + (c - 0.5) * 1.96; for (const z of [D - 0.95, D - 0.06]) w.box(0.07, 2.62, 0.07, "#6B7A70", x, 1.31, z); }
    for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4), x = -2.9 + c * 1.96, y = 0.4 + r * 0.72, z = D - 0.5, spare = i === 9, n = i < 9 ? i : i - 1; w.box(1.9, 0.06, 0.92, "#7F5A3C", x, y - 0.1, z); if (spare) { w.box(0.5, 0.36, 0.5, "#B98A56", x - 0.5, y + 0.12, z, { ry: 0.2 }); w.box(0.44, 0.3, 0.4, "#A97B4A", x + 0.1, y + 0.09, z); w.box(0.4, 0.44, 0.44, "#B98A56", x + 0.6, y + 0.16, z, { ry: -0.15 }); continue; } w.box(1.84, 0.14, 0.84, "#EFE8DA", x, y, z); w.box(1.24, 0.06, 0.88, quilt[n], x + 0.27, y + 0.09, z); w.box(0.16, 0.065, 0.89, "#F7F2E6", x - 0.3, y + 0.092, z); w.box(0.36, 0.12, 0.6, "#FFFFFF", x - 0.68, y + 0.12, z); w.box(1.24, 0.2, 0.03, quilt[n], x + 0.27, y - 0.01, z - 0.44); }
    for (const s of [-0.2, 0.2]) w.beam([-0.94 + s, 0, D - 1.16], [-0.94 + s, 2.45, D - 1.0], 0.045, "#C9A646"); for (let i = 0; i < 7; i++) w.box(0.4, 0.035, 0.035, "#C9A646", -0.94, 0.28 + i * 0.33, D - 1.15 + i * 0.021); rt.data.beds = put(rt, w, "BunkerBeds"); rt.cols.push({ id: "beds", x0: -3.95, x1: 3.98, z0: D - 1.02, z1: D + 1, on: true });
    for (let i = 0; i < BEDS; i++) { const q = bed(i); sheet.add(0.5, 0.16, q.x + 0.62, q.y - 0.09, D - 0.985, Math.PI, plate(i, show), { px: 170, name: "bed" + i }); }
    // the kitchen: a hotplate, a kettle, a sink, a window onto a field that isn't there
    const c = new Bag(), kx = (KIT.x0 + KIT.x1) / 2, kw = KIT.x1 - KIT.x0; c.box(kw, 0.84, 0.6, "#4E7D77", kx, 0.42, KIT.z); c.box(kw + 0.06, 0.06, 0.68, "#D9CDB4", kx, 0.87, KIT.z + 0.02); for (let i = 0; i < 4; i++) { c.box(0.64, 0.6, 0.03, "#5F938C", KIT.x0 + 0.38 + i * 0.75, 0.44, KIT.z + 0.31); c.ball(0.03, "#C9A646", KIT.x0 + 0.62 + i * 0.75, 0.56, KIT.z + 0.34, {}, 7); } c.box(0.62, 0.05, 0.42, "#33403D", KIT.x1 - 0.5, 0.92, KIT.z); for (const x of [-0.65, -0.35]) c.torus(0.1, 0.018, "#D6483B", KIT.x1 + x, 0.955, KIT.z, { rx: P2 }, TAU, 14); c.cyl(0.13, 0.16, 0.2, "#D98B3A", KIT.x1 - 0.65, 1.06, KIT.z, {}, 14); c.ball(0.11, "#D98B3A", KIT.x1 - 0.65, 1.16, KIT.z, { sy: 0.5 }, 12); c.cone(0.04, 0.2, "#D98B3A", KIT.x1 - 0.48, 1.09, KIT.z, { rz: -0.9 }, 8); c.torus(0.1, 0.014, DARK, KIT.x1 - 0.65, 1.22, KIT.z, {}, Math.PI, 12); c.box(0.6, 0.04, 0.4, "#8FA39A", KIT.x0 + 0.5, 0.905, KIT.z); c.box(0.5, 0.02, 0.32, "#5F6F66", KIT.x0 + 0.5, 0.925, KIT.z); c.cyl(0.025, 0.025, 0.3, "#B0BEB6", KIT.x0 + 0.5, 1.05, KIT.z - 0.22, {}, 8); c.cyl(0.02, 0.02, 0.18, "#B0BEB6", KIT.x0 + 0.5, 1.19, KIT.z - 0.14, { rx: P2 }, 8);
    const wx = kx, wy = 1.78; c.box(1.72, 1.02, 0.07, "#FFFFFF", wx, wy, -D + 0.05); c.box(2.1, 0.05, 0.05, "#C9A646", wx, wy + 0.62, -D + 0.16); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) c.cyl(0.07, 0.08, 1.16, i % 2 ? "#E9B7C6" : "#F4D3DC", wx + s * (0.7 + i * 0.1), wy, -D + 0.15, { sz: 0.6 }, 7); } c.box(1.9, 0.05, 0.16, "#FFFFFF", wx, wy - 0.54, -D + 0.1); c.cyl(0.05, 0.05, 0.1, "#A8603C", wx - 0.6, wy - 0.47, -D + 0.12, {}, 8); c.ball(0.08, "#5D8240", wx - 0.6, wy - 0.37, -D + 0.12, {}, 7); put(rt, c, "BunkerKitchen"); rt.cols.push({ id: "kitchen", x0: KIT.x0 - 0.4, x1: KIT.x1 + 0.05, z0: -D, z1: KIT.z + 0.36, on: true });
    const cr = new Bag(); cr.cyl(0.03, 0.03, 0.08, DARK, 0, 0, 0, { rx: P2 }, 8); cr.box(0.22, 0.03, 0.03, "#C9A646", 0.09, 0, 0.05); cr.cyl(0.022, 0.022, 0.07, "#D6483B", 0.19, 0, 0.09, { rx: P2 }, 8); const crank = put(rt, cr, "BunkerCrank", "other", false); crank.position.set(wx + 1.02, wy - 0.35, -D + 0.12); rt.data.view = { n: Math.floor(Math.random() * VIEWS.length), k: 0, crank, wx, wy };
    sheet.add(1.5, 0.84, wx, wy, -D + 0.095, 0, VIEWS[rt.data.view.n].draw, { px: 170, name: "view" });
    // THE bathroom
    const q = new Bag(), bx = BATH.x; q.box(0.98, 2.06, 0.08, "#6B7A70", bx, 1.03, -D + 0.03); q.box(0.05, 0.5, 0.05, "#B0BEB6", bx + 0.1, 0.4, -D + 0.02); put(rt, q, "BunkerBathFrame", "shell"); const d = new Bag(); d.box(0.82, 1.94, 0.06, "#C9D9CE", 0.41, 0.97, 0); d.box(0.62, 0.7, 0.02, "#B3C7B9", 0.41, 1.4, 0.035); d.box(0.62, 0.7, 0.02, "#B3C7B9", 0.41, 0.52, 0.035); d.ball(0.045, "#C9A646", 0.73, 0.98, 0.07, {}, 9); const bd = put(rt, d, "BunkerBathDoor", "other"); bd.position.set(bx - 0.41, 0.03, -D + 0.1); const lb = new Bag(); lb.box(0.44, 0.14, 0.05, DARK, 0, 0, 0); put(rt, lb, "BunkerBathLamp", "other", false).position.set(bx, 2.2, -D + 0.05); sheet.add(0.4, 0.11, bx, 2.2, -D + 0.085, 0, vacant(true), { px: 220, name: "bath" }); rt.data.bath = { door: bd, k: 0, want: 0 };
    // paper
    const up = (w2, h2, x, y, z, ry, f, o) => sheet.add(w2, h2, x, y, z, ry, f, o); up(0.62, 0.84, -HALL.x + 0.09, 1.45, -8.9, P2, poster("IS IT TODAY?", ["☐ YES", "☑ NOT YET"], "ASK AGAIN TOMORROW", "#D6483B"), { px: 150 }); up(0.62, 0.84, HALL.x - 0.09, 1.45, -7.55, -P2, poster("KNOW YOUR HATCH", ["UP: OUT", "DOWN: IN"], "DO NOT MIX THESE UP", "#4E6B3A"), { px: 150 }); up(0.62, 0.84, -HALL.x + 0.09, 1.45, -6.2, P2, poster("QUIET", ["IT CAN'T HEAR", "BUT SHIFRA CAN"], "PLOT 2 HAS COMPLAINED", "#5F7387"), { px: 150 }); up(0.72, 0.72, 2.35, 2.62, -D + 0.03, 0, clock, { px: 160 }); if (!show) up(1.5, 0.98, 0, 3.02, -D + 0.03, 0, (g, w, h) => { g.fillStyle = "#5A3D27"; g.fillRect(0, 0, w, h); g.fillStyle = "#2F4A3F"; g.fillRect(w * 0.025, h * 0.04, w * 0.95, h * 0.92); RULES.forEach((r, i) => { words(g, r.trim(), w / 2, h * (0.12 + i * 0.112), h * (i ? 0.068 : 0.09), i ? "#EAF2E6" : "#FFE3A1", w * 0.88); }); }, { px: 190 });
    return lamp;
}
const put = Wall.put;
const vacant = v => (g, w, h) => { g.fillStyle = v ? "#4E8B57" : "#C62F2A"; g.fillRect(0, 0, w, h); words(g, v ? "VACANT" : "OCCUPIED", w / 2, h * 0.54, h * 0.62, "#FFF6E0", w * 0.9); };
const plate = (i, show, name = "") => (g, w, h) => { g.fillStyle = "#F2E7CC"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8A5A34"; g.lineWidth = h * 0.09; g.strokeRect(0, 0, w, h); words(g, String(i + 1), w * 0.14, h * 0.54, h * 0.6, "#A8503C"); words(g, name || (show ? "YOU?" : i ? "—" : "LULU"), w * 0.6, h * 0.54, h * 0.52, "#33403D", w * 0.66); };
const poster = (head, rows, foot, c) => (g, w, h) => { g.fillStyle = "#EFE6CC"; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(0, 0, w, h * 0.24); g.fillRect(0, h * 0.86, w, h * 0.14); words(g, head, w / 2, h * 0.125, h * 0.12, "#FFF6E0", w * 0.9); rows.forEach((r, i) => words(g, r, w / 2, h * (0.45 + i * 0.2), h * 0.12, "#33403D", w * 0.86)); words(g, foot, w / 2, h * 0.93, h * 0.06, "#FFF6E0", w * 0.92); };
/** The clock has no hands: half past nothing. */
const clock = (g, w, h) => { const r = w / 2; g.fillStyle = "#33403D"; g.beginPath(); g.arc(r, r, r, 0, TAU); g.fill(); g.fillStyle = "#FFF9EA"; g.beginPath(); g.arc(r, r, r * 0.88, 0, TAU); g.fill(); for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU; words(g, i % 3 ? "·" : "?", r + Math.sin(a) * r * 0.7, r - Math.cos(a) * r * 0.7, r * 0.3, "#33403D"); } words(g, "MENDY'S", r, r * 0.76, r * 0.16, "#A8503C"); words(g, "LATER.", r, r * 1.14, r * 0.3, "#33403D"); };
/** What the window shows: a crank changes the weather. */
const sky = (g, w, h, a, b) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, w, h); }, cross = (g, w, h) => { g.fillStyle = "#FFFFFF"; g.fillRect(w / 2 - w * 0.012, 0, w * 0.024, h); g.fillRect(0, h / 2 - w * 0.01, w, w * 0.02); };
export const VIEWS = [
    { say: "Summer. It's always summer when you turn it one click.", draw(g, w, h) { sky(g, w, h, "#7CC4EE", "#D9F1FA"); g.fillStyle = "#FFE066"; g.beginPath(); g.arc(w * 0.78, h * 0.24, h * 0.13, 0, TAU); g.fill(); for (const [y, c, a] of [[0.66, "#8CC06A", 0.08], [0.78, "#6FA854", 0.05]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, h * (y + Math.sin(x / w * 6 + y * 9) * a)); g.lineTo(w, h); g.fill(); } for (let i = 0; i < 16; i++) { g.fillStyle = ["#FFFFFF", "#F28AB2", "#FFE066"][i % 3]; g.beginPath(); g.arc(((i * 0.618) % 1) * w, h * (0.84 + (i % 4) * 0.04), h * 0.018, 0, TAU); g.fill(); } g.fillStyle = "#8A5A34"; g.fillRect(w * 0.2, h * 0.5, w * 0.12, h * 0.16); g.fillStyle = "#D6483B"; g.beginPath(); g.moveTo(w * 0.18, h * 0.5); g.lineTo(w * 0.26, h * 0.38); g.lineTo(w * 0.34, h * 0.5); g.fill(); cross(g, w, h); } },
    { say: "The sea! …You can see where the poster ends.", draw(g, w, h) { sky(g, w, h, "#FFB88A", "#FFE3C2"); g.fillStyle = "#FF7E5F"; g.beginPath(); g.arc(w * 0.5, h * 0.5, h * 0.16, 0, TAU); g.fill(); g.fillStyle = "#3E7FA8"; g.fillRect(0, h * 0.52, w, h * 0.32); g.fillStyle = "rgba(255,226,190,.6)"; for (let i = 0; i < 12; i++) g.fillRect(w * (0.5 - (i % 3) * 0.05), h * (0.55 + i * 0.022), w * (0.05 + (i % 4) * 0.05), h * 0.008); g.fillStyle = "#EBD3A0"; g.fillRect(0, h * 0.84, w, h * 0.16); g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(w * 0.24, h * 0.5); g.lineTo(w * 0.24, h * 0.32); g.lineTo(w * 0.33, h * 0.5); g.fill(); cross(g, w, h); } },
    { say: "Snow. I got cold. It's a PICTURE and I got cold.", draw(g, w, h) { sky(g, w, h, "#8FA3BF", "#DCE6EF"); g.fillStyle = "#F7FBFF"; g.fillRect(0, h * 0.68, w, h); for (let i = 0; i < 5; i++) { const x = w * (0.12 + i * 0.2); g.fillStyle = "#3E6B52"; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x - h * (0.13 - j * 0.03), h * (0.74 - j * 0.12)); g.lineTo(x, h * (0.54 - j * 0.12)); g.lineTo(x + h * (0.13 - j * 0.03), h * (0.74 - j * 0.12)); g.fill(); } } g.fillStyle = "#FFFFFF"; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(((i * 0.618) % 1) * w, ((i * 0.377) % 1) * h, h * (0.006 + (i % 3) * 0.004), 0, TAU); g.fill(); } cross(g, w, h); } },
    { say: "Route 9. In traffic. Who would WANT… it's so realistic.", draw(g, w, h) { sky(g, w, h, "#B9C7CF", "#E2E6E4"); g.fillStyle = "#6E9A52"; g.fillRect(0, h * 0.46, w, h); g.fillStyle = "#4A4A52"; g.fillRect(0, h * 0.58, w, h * 0.42); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = w * (0.02 + i * 0.26 - r * 0.1), y = h * (0.6 + r * 0.19), s = h * (0.15 + r * 0.04); g.fillStyle = ["#C3C8CE", "#6E2A2A", "#F5F5F5", "#5D6D7E"][(i + r) % 4]; g.beginPath(); g.roundRect(x, y - s * 0.62, s * 1.7, s * 0.8, s * 0.16); g.fill(); g.fillStyle = "#BFE0EC"; g.fillRect(x + s * 0.24, y - s * 0.52, s * 1.1, s * 0.3); g.fillStyle = "#22222A"; for (const q of [0.36, 1.32]) { g.beginPath(); g.arc(x + s * q, y + s * 0.16, s * 0.16, 0, TAU); g.fill(); } g.fillStyle = "#E53935"; g.fillRect(x, y - s * 0.2, s * 0.1, s * 0.14); } cross(g, w, h); } },
];

// ── the room ──
let low = true;          // (she's in the hall: the lens stays under ITS ceiling)
function* build(rt) {
    if (ctx.G) ctx.G.hint = null; rt.cols.length = 0; low = true; rt.entryShot = false;          // (she starts at the foot of the ladder: the hall and the door are the way in)
    const show = CUR.show, has = id => show || SV.parts.includes(id), sheet = rt.data.sheet = new Sheet(1024, 1024), X = rt.data; X.show = show; X.first = !show && !SV.visits;
    X.shell = Wall.build(rt, has, sheet, { show }); yield "shell"; X.lamp = furniture(rt, sheet, show); yield "furniture";
    const C = { sheet, show, tell: (t, s) => rt.bubble(t, rt.lulu.obj, s), look: g => (X.E && X.E.alarm && !X.E.how && X.E.peek ? X.E.peek(g) : Scope.look(rt, g)).then(() => emit("bunker:looked", {})), watch: (F, at) => watch(rt, F, at), bowl: A => bowling(rt, A) }; X.ticks = []; X.coax = how => Drill.coax(rt, how);
    for (const p of PARTS) if (has(p.id)) { const f = Wing[p.id](rt, C); if (typeof f === "function") X.ticks.push(f); yield p.id; }
    const dark = !show && !SV.bulb; X.table = rt.pointLight("table", "#FFDFA8", dark ? 1.4 : 9, 9.5); X.table.position.set(TABLE.x, 2.35, TABLE.z); X.tableI = X.table.intensity; X.hall = rt.pointLight("hall", "#FFE7BD", 4.5, 6); X.hall.position.set(0, 2.1, -7.8); const sky_ = rt.pointLight("sky", "#CFEFFF", 5, 4.5, 1.5, true); sky_.position.set(0, 3.2, HALL.z0 + 0.8); if (dark) { X.lamp.visible = false; rt.set.keyLevel *= 0.5; }
    if (!show && SV.drip) { const b = new Bag(); b.cyl(0.2, 0.15, 0.3, "#5F8A9C", 1.7, 0.15, 2.4, {}, 14); b.torus(0.2, 0.015, "#8FA39A", 1.7, 0.3, 2.4, { rx: P2 }, TAU, 14); b.cyl(0.18, 0.18, 0.01, "#9FD3E6", 1.7, 0.22, 2.4, {}, 14); put(rt, b, "BunkerBucket"); const d = new Bag(); d.ball(0.035, "#BFE9F5", 0, 0, 0, { sy: 1.6 }, 7); X.drop = put(rt, d, "BunkerDrop", "other", false); X.dropT = 0; }
    X.occupied = vacant(false); if (!show) hang(rt, sheet, plate, CUR.drill);
    rt.add(sheet.mesh(0.1)); sheet.m.name = "BunkerPaperAndClock";          // (it has a clock already: features/alive hangs no other)
    sheet.m.userData.fadeOk = false; rt.own(sheet.m.geometry, sheet.m.material, sheet.tex); yield "paper";
    // (in a small room off the big one the lens stays in there with her: through the arch it saw a wall with half of her in it)
    const own = [has("cellar") && Wall.CELLAR, has("cinema") && Wall.CINE].filter(Boolean).map(q => ({ x0: q.x0 + 0.45, x1: q.x1 - 0.45, z0: q.z0 + 0.45, z1: q.z1 - 0.45, q })), clip = rt.camClip; rt.camClip = function (t, ...a) { const Z = own.find(o => t.x > o.q.x0 + 0.5 && t.z > o.q.z0 && t.z < o.q.z1); if (!Z) return clip.call(this, t, ...a); const was = this.bounds; this.bounds = Z; try { return clip.call(this, t, ...a); } finally { this.bounds = was; } };
    hots(rt, show, has); if (show) mendy(rt); else if (CUR.drill) Drill.people(rt); else if (Object.keys(LS.stay).length) { Drill.stayed(rt); Drill.hello(rt); } if (!show && !CUR.drill && (SV.pf === "in" || SV.pf === "stays")) pfeffer(rt); if (!show) { SV.visits++; saveSoon(); }
    if (!show && ctx.perks && ctx.perks.hideout && ctx.law && ctx.law.wanted > 0) rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { try { ctx.perks.hideout(true, rt, CUR.tail); } catch (e) { /* no law */ } } });
    if (CUR.drill) rt.timers.push({ once: true, t: 0.2, gate: false, fn: () => { Drill.run(rt).catch(e => console.error("[bunker] drill", e)); } });
    if (!show && !CUR.drill) rt.timers.push({ once: true, t: 2.2, gate: false, fn: () => { if (!rt.disposed && !rt.busy) rt.bubble(X.first ? pick(L.first) : SV.drip && Math.random() < 0.5 ? pick(L.leaks) : pick(L.back), rt.lulu.obj, 3); } });
}
function hots(rt, show, has) {
    const X = rt.data;
    rt.hot({ id: "bk_view", x: X.view.wx + 0.5, z: KIT.z + 0.75, r: 1.0, label: "🪟 Turn the crank", action: async () => { const V = X.view; rt.lulu.act("wheel", 1.1); V.spin = 1; for (let i = 0; i < 6; i++) rt.wait(i * 0.13).then(() => tone(520 + (i % 2) * 90, 0.04, "square", 0.04, 400)); await rt.wait(0.8); if (rt.disposed) return; V.n = (V.n + 1) % VIEWS.length; X.sheet.redraw("view", VIEWS[V.n].draw); await rt.wait(0.3); if (!rt.disposed) { rt.bubble(VIEWS[V.n].say, rt.lulu.obj, 3); if (V.n === 3) rt.wait(2.4).then(() => { if (!rt.disposed) Drill.coax(rt, "view"); }); } } });
    rt.hot({ id: "bk_bath", x: BATH.x, z: -D + 0.85, r: 1.0, label: () => (X.bath.busy ? "🚪 Knock. It's occupied" : "🚪 Use the one bathroom"), action: () => bathroom(rt) });
    const b = bed(0); rt.hot({ id: "bk_bed", x: b.x, z: D - 1.45, r: 1.0, label: "🛏️ Lie down on bed number one", enabled: () => !show, action: () => lieDown(rt) });
}
/** One bathroom, for eleven. In she goes. */
async function bathroom(rt) {
    const B = rt.data.bath, o = rt.lulu.obj; if (B.busy) return void rt.bubble(LS.did.hershel === "bath" ? "\"Occupied! …It's Hershel.\"" : "Occupied.", B.door, 2.4); B.busy = true; rt.lock = true;
    // (the picture: the door, from the hall. Her own camera had nobody to look at in there: it stood squashed in the corner)
    const see = (r, dt) => { const c = r.set.camera, t = window.innerHeight > window.innerWidth; c.position.lerp(new THREE.Vector3(BATH.x - 1.1, 1.75, -D + (t ? 4.3 : 3.7)), 1 - Math.exp(-dt * 4)); r.camLook.lerp(new THREE.Vector3(BATH.x - 0.1, 1.05, -D), 1 - Math.exp(-dt * 5)); c.lookAt(r.camLook); return true; }; rt.camFn = see;
    try { await rt.walkTo(BATH.x, -D + 0.95, 2); if (rt.disposed) return; rt.lulu.act("open"); tone(180, 0.2, "triangle", 0.05, 240); B.want = 1; await rt.wait(0.5); await rt.walkTo(BATH.x, -D + 0.5, 1); if (rt.disposed) return; o.visible = false; B.want = 0; await rt.wait(0.45); if (rt.disposed) return; noise(0.05, 0.15, 500); rt.data.sheet.redraw("bath", vacant(false)); await rt.wait(1.3); if (rt.disposed) return; noise(1.3, 0.13, 900); tone(260, 1.1, "sine", 0.05, 60); await rt.wait(1.5); if (rt.disposed) return; rt.data.sheet.redraw("bath", vacant(true)); B.want = 1; await rt.wait(0.35); if (rt.disposed) return; o.visible = true; o.rotation.y = 0; await rt.walkTo(BATH.x - 0.3, -D + 1.6, 2); B.want = 0; if (!rt.disposed) rt.bubble(rt.data.show ? "It's the show one. …It worked, though." : pick(["One bathroom. ELEVEN beds. I did the math in there.", "The mirror says HELLO, SURVIVOR. In lipstick. Mendy wears lipstick?"]), rt.lulu.obj, 3); } finally { if (rt.camFn === see) rt.camFn = null; o.visible = true; B.busy = false; rt.lock = false; }
}
/** Down on bed number one for a minute. (Rested, once a real day: the perks' own rule) */
async function lieDown(rt) {
    if (Object.keys(LS.stay).length) return void rt.bubble(STAYL.bed, rt.lulu.obj, 3.4);
    const q = bed(0), o = rt.lulu.obj, back = o.position.clone(), rec = { x: q.x + 0.75, y: q.y + 0.13, z: q.z }; rt.bubble(L.bed, o, 2.6); await rt.wait(1.5); if (rt.disposed) return; const was = rt.updateLulu; rt.camFn = (r, dt) => { const c = r.set.camera, t = window.innerHeight > window.innerWidth; c.position.lerp(new THREE.Vector3(q.x + 0.5, 1.7, q.z - (t ? 3.4 : 2.7)), 1 - Math.exp(-dt * 4)); c.lookAt(q.x, 0.62, q.z); return true; };
    rt.updateLulu = function (dt) { o.rotation.set(-P2, 0, P2, "YXZ"); o.rotation.order = "XYZ"; o.quaternion.setFromEuler(new THREE.Euler(-P2, 0, P2)); o.position.set(rec.x, rec.y, rec.z); this.vel.set(0, 0, 0); this.lulu.update(dt, { mood: "sleep" }); }; rt.data.asleep = true;
    await rt.wait(3.4); if (rt.disposed) return; delete rt.updateLulu; void was; o.rotation.set(0, Math.PI, 0); o.position.copy(back); rt.camFn = null; rt.data.asleep = false; let fresh = false; try { fresh = ctx.perks.once("bed", true); if (fresh) { ctx.perks.once("bed"); ctx.perks.give("rested", { from: "bed number one" }); } } catch (e) { /* no perks */ } rt.bubble(fresh ? "I slept like a can." : "Somebody above me snored. There's nobody above me.", o, 2.8);
}
function watch(rt, F, at) {
    const o = rt.lulu.obj, back = o.position.clone(), words_ = FILMED[SV.films % FILMED.length]; SV.films++; saveSoon(); const eye = new THREE.Vector3(), aim = new THREE.Vector3(at.sx, 1.42, at.z); let first = true;
    rt.camFn = (r, dt) => { const c = r.set.camera, tall = window.innerHeight > window.innerWidth, k = first ? 1 : 1 - Math.exp(-dt * 3); first = false; eye.set(at.x - (tall ? 1.1 : 1.3), 1.78, at.z + (tall ? 0.5 : 1.25)); c.position.lerp(eye, k); c.lookAt(aim); const f = tall ? 60 : 46; if (Math.abs(c.fov - f) > 0.1) { c.fov = f; c.updateProjectionMatrix(); } return true; };
    return rt.runMode({
        up: true, start() { o.position.set(at.x, 0, at.z); o.rotation.y = P2; rt.luluPose = { sit: true }; F.on = true; F.t = -1.6; F.f = -1; rt.data.dim = 1; noise(0.5, 0.04, 3000); },
        update(r, dt, P) { o.position.x = at.x; o.position.z = at.z; o.rotation.y = P2; r.vel.set(0, 0, 0); if (Math.floor(F.t * 11) !== Math.floor((F.t - dt) * 11)) tone(1500, 0.012, "square", 0.007, 900); if (F.t > 14.4 && F.t - dt <= 14.4) r.lulu.act("write"); return !!P.back || F.t > LEN; },
        stop() { const end = F.t > LEN - 1; F.on = false; F.t = -1; rt.camFn = null; rt.luluPose = null; rt.data.dim = 0; if (rt.disposed) return; o.position.set(at.x + 0.6, 0, at.z + 0.1); void back; if (end) { rt.timers.push({ once: true, t: 0.8, gate: false, fn: () => { if (!rt.disposed) rt.bubble(words_, o, 3.4); } }); emit("bunker:film", { n: SV.films }); Drill.coax(rt, "film"); } },
    });
}

// ── who's down here ──
function mendy(rt) {
    const m = rt.person("mendy", MENDY.key, { x: 1.7, z: -3.2, ry: Math.PI + 0.5 }, { name: MENDY.name, colors: MENDY.colors }); let n = 0; void m; rt.hot({ id: "bk_mendy", x: 1.7, z: -3.2, r: 1.5, who: "mendy", track: true, label: "💬 Mendy", action: () => rt.say(MENDY.short, L.show[n++ % L.show.length], { emoji: MENDY.emoji, color: MENDY.color, person: rt.byId.mendy }) }); rt.every(9, 16, r => { if (!r.busy && !r.mode) r.bubble(pick(L.show), r.byId.mendy.p.obj, 3.4); }, { first: 3.4 });
}
function pfeffer(rt) {
    const t = TABLE, a = P2 + 0.7, p = rt.person("pfeffer", PFEFFER.key, { x: t.x + Math.sin(a) * 1.15, z: t.z + Math.cos(a) * 1.15, ry: a + Math.PI }, { name: PFEFFER.name, colors: PFEFFER.colors, pose: { sit: true }, collide: true }), o = { emoji: PFEFFER.emoji, color: PFEFFER.color, person: p }, b = new Bag(), sx = t.x + Math.sin(a) * 0.5, sz = t.z + Math.cos(a) * 0.5; b.cyl(0.15, 0.09, 0.08, "#FFFFFF", sx, 0.83, sz, {}, 14); b.cyl(0.13, 0.13, 0.012, "#E8B84E", sx, 0.866, sz, {}, 14); put(rt, b, "Soup"); void p;
    const tell = s => rt.say("Mr. Pfeffer", s, o); let n = 0;
    rt.hot({ id: "bk_pf", x: t.x + Math.sin(a) * 1.9, z: t.z + Math.cos(a) * 1.9, r: 1.5, who: "pfeffer", label: () => (SV.pf === "in" ? "💬 The man eating soup" : "🥣 Mr. Pfeffer"), action: async () => {
        if (SV.pf === "in") {
            await tell(L.pf[0]); await tell(L.pf[1]); const i = await rt.choose("Mr. Pfeffer", "So? Whose hole is it?", ["Ours. Stay. Is there soup?", `Find yourself a window · ${fmt(PRICE.pfeffer)} 💰`, "Mine. Out", "I'll ask Mendy"], o);
            if (i === 0) { pay(x => R.pfeffer(SV, "stays", x), "pfeffer"); await tell(L.pfStay); emit("bunker:man", { how: "stays" }); return soup(rt, tell); }
            if (i === 1) { if (!pay(x => R.pfeffer(SV, "paid", x), "pfeffer")) return tell("With what? I can hear your pocket. It echoes."); await tell(L.pfPaid); emit("bunker:man", { how: "paid" }); return out(rt); }
            if (i === 2) { pay(x => R.pfeffer(SV, "out", x), "pfeffer"); await tell(L.pfOut[0]); await tell(L.pfOut[1]); emit("bunker:man", { how: "out" }); try { ctx.react.did("bunker:out", { cold: 1 }, []); } catch (e) { /* no react */ } await out(rt); rt.data.lamp.visible = false; rt.data.tableI = rt.data.table.intensity = 1.4; noise(0.06, 0.1, 2000); return rt.bubble("He took the BULB.", rt.lulu.obj, 3); }
            if (i === 3) return tell("Mendy? Good man. Ask him about my deposit."); return null;
        }
        await tell(L.pfHi[n++ % L.pfHi.length]); return soup(rt, tell);
    } });
}
async function soup(rt, tell) { let fresh = false; try { fresh = ctx.perks.once("meal", true); } catch (e) { /* */ } const b = new Bag(); b.cyl(0.1, 0.06, 0.07, "#FFFFFF", 0, 0, 0, {}, 12); b.cyl(0.085, 0.085, 0.01, "#E8B84E", 0, 0.032, 0, {}, 12); const c = b.build("Bowl"); c.traverse(q => { if (q.isMesh) rt.own(q.geometry); }); rt.hold(rt.lulu, c); rt.lulu.act("eat"); await rt.wait(1.4); c.removeFromParent(); if (rt.disposed) return; if (fresh) { ctx.perks.once("meal"); ctx.perks.give("fed", { from: "Mr. Pfeffer's soup" }); } await tell(pick(L.soup)); }
/** He goes: down the hall, up the ladder. */
async function out(rt) { const p = rt.byId.pfeffer; if (!p) return; rt.hots = rt.hots.filter(h => h.id !== "bk_pf"); p.pose = {}; p.collide = false; p.faceLulu = false; const path = [[0.2, -2.6], [0, -4], [0, HALL.z0 + 0.6]]; rt.data.leaving = path; p.post = (q, dt) => { const g = path[0], o = q.obj.position; if (!g) { o.y += dt * 1.1; q.obj.rotation.y = Math.PI; if (o.y > 3) q.obj.visible = false; return; } const dx = g[0] - o.x, dz = g[1] - o.z, d = Math.hypot(dx, dz); if (d < 0.1) { path.shift(); if (!path.length) q.act("ladder", 3); return; } const s = Math.min(d, dt * 1.7); o.x += dx / d * s; o.z += dz / d * s; q.obj.rotation.y = Math.atan2(dx, dz); }; await rt.wait(0.8); }

function tick(rt, dt) {
    const X = rt.data, S = X.shell; if (!S) return; const o = rt.lulu.obj.position, t = rt.t; low = o.z < -D + 0.6; let near = Math.abs(o.z + D) < 2.4 && Math.abs(o.x) < 2.6; for (const q of rt.people) { const w = q.p.obj.position; if (Math.abs(w.z + D) < 1.8 && Math.abs(w.x) < 1.6) near = true; }
    if (X.E && X.E.alarm && !X.E.over && Math.abs(o.z + D) > 2.2) near = false; if (near && !X.opening) { X.opening = true; tone(120, 0.5, "triangle", 0.09, 190); noise(0.7, 0.07, 340); rumble(0.15, 0.1, 200); } if (!near && X.opening && Math.abs(o.z + D) > 3.4) { X.opening = false; noise(0.7, 0.06, 300); X.thud = true; }
    const was = S.q; S.q = clamp(S.q + (X.opening ? dt : -dt) / 0.95, 0, 1); if (S.q !== was) S.roll(ease(S.q)); if (X.thud && S.q === 0) { X.thud = false; tone(70, 0.25, "sine", 0.16, 45); noise(0.12, 0.13, 260); }
    S.lamps[1].visible = !(Math.sin(t * 1.7) > 0.93 && Math.sin(t * 31) > 0); X.hall.intensity = S.lamps[1].visible ? 4.5 : 3.1; X.lamp.rotation.z = Math.sin(t * 0.7) * 0.02;
    if (X.view.spin > 0) { X.view.spin -= dt / 1.1; X.view.crank.rotation.z -= dt * 9; } const B = X.bath; B.k += (B.want - B.k) * Math.min(1, dt * 9); B.door.rotation.y = -B.k * 1.5;
    if (X.drop) { X.dropT += dt; const u = X.dropT % 2.3; X.drop.position.set(1.7, u < 0.62 ? 3.7 - 9 * u * u : 0.2, 2.4); X.drop.visible = u < 0.62; if (u >= 0.62 && u - dt < 0.62) tone(1150 + Math.random() * 200, 0.06, "sine", 0.045, 700); }
    if (X.beds) { const c = rt.set.camera.position; X.beds.visible = c.z < D - 1.15 || c.z < rt.lulu.obj.position.z; }      // (the lens hangs over the beds, looking away from them: a post would stand in the picture)
    for (const f of X.ticks) f(dt); Drill.tick(rt, dt);
}
defineInterior({
    id: ROOM, name: "The bunker", short: "bunker", emoji: "🛖", get title() { return CUR.show ? "🛖 THE SHOW BUNKER" : "🛖 THE BUNKER"; }, tagline: () => (CUR.show ? "please don't live in it" : SV.own === "used" && CUR.n === 3 ? "one careful owner" : "the gate is on top"), model: "bunker_roomkit", models: ["npcMan"], music: "../story-relax.mp3", light: "indoor", sky: "#1c1613", get ceil() { return low ? HALL.h - 0.1 : 3.55; }, sharedLife: false,
    bounds: { x0: -W + 0.35, x1: W - 0.35, z0: HALL.z0 + 0.5, z1: D - 0.35 }, cam: { dist: 6, height: 3.2, yaw: 0, lookY: 0.4 }, build: sliced(build), tick, dispose(rt) { Drill.leaving(rt); Scope.close(rt); },
});
export const roomDebug = { watch, bathroom, lieDown };
void H; void fill; void live;
