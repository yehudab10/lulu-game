// features/misrad/room.js — 🪟 THE OFFICE: one stone hall in City Hall, on the interiors engine (code-built: wallst/kit.js' shell + one Bag). Four windows in the
// order 1, 2, 4, 3 (there was a meeting); one is lunch, one is a sign about the others. Chairs back to back in the middle, Geula's corner with the kettle,
// the table with the forms. What happens in it: office.js. Metres; the door at z = −D/2, the windows at the far end, +x is her left.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior } from "../interiors/engine.js";
import { kit, shell, sign } from "../wallst/kit.js";
import { Bag, words } from "../works/parts.js";
import { wear } from "../broadway/onstage.js";
import { SHARED } from "../together/rooms.js";
import { carry } from "./props.js";
import { DUDI, BELLA, GEULA, CAST } from "./lines.js";
import * as M from "./state.js";
import { Office } from "./office.js";

export const ROOM = "misrad";
export const RM = { W: 14, D: 11.6, H: 3.7 };
export const WIN = { 1: 4.5, 2: 2.0, 4: -0.5, 3: -3.0, z: 4.15 };                    // (a window's middle; z: the counter)
export const AT = { geula: { x: -6.25, z: 1.7 }, desk: { x: -5.35, z: 1.7 }, kettle: { x: -6.35, z: -1.0 }, basket: { x: -6.3, z: 0.15 }, table: { x: 5.9, z: -2.7 }, booth: { x: 6.2, z: 2.4 } };
/** Where people sit, and the first step out of the chair. */
export const SEATS = [
    ...[2.1, 0.7, -0.7, -2.1].map(x => ({ x, z: -1.2, ry: Math.PI, out: [x, -2.25] })), ...[-2.1, -0.7, 0.7, 2.1].map(x => ({ x, z: -0.3, ry: 0, out: [x, 0.85] })),
    { x: 6.4, z: 0.4, ry: -Math.PI / 2, out: [5.3, 0.6] }, { x: 6.4, z: -0.8, ry: -Math.PI / 2, out: [5.3, -0.8] }, { x: -6.4, z: -2.6, ry: Math.PI / 2, out: [-5.3, -2.5] },
];
kit("misrad_kit", RM.D);
SHARED[ROOM] = () => "jerusalem";          // (friends in it see each other; the same faces in the same chairs: the engine's seeded dice)

const STONE = "#E6D6B4", BLUE = "#1F2D63", OAK = "#8A6238", ORANGE = "#EF7D31";

function build(rt) {
    const { W, D, H } = RM, K = shell(rt, { W, D, H, floor: ["#D9CDB4", "#C2B495"], checker: "#C9B992", wall: "#DDE4DC", side: "#DDE4DC", front: STONE, frontGlass: false, strips: true, shine: false, tone: "#7C8F86", tileM: 1.2 }); K.bake();
    const b = new Bag(), z0 = -D / 2, z1 = D / 2, cz = WIN.z;
    // ── the windows: one long counter, four openings with a rail and glass, somebody's life behind each ──
    b.box(11.2, 1.05, 0.55, OAK, 0.4, 0.525, cz); b.box(11.3, 0.06, 0.72, "#D8CDB6", 0.4, 1.08, cz); for (const n of [1, 2, 4, 3]) for (let i = 0; i < 5; i++) b.box(0.4, 0.7, 0.03, "#7A5530", WIN[n] - 0.88 + i * 0.44, 0.55, cz - 0.285);
    for (const x of [5.75, 3.25, 0.75, -1.75, -4.25]) b.box(0.2, 1.75, 0.5, "#EFE7D6", x, 1.95, cz); b.box(10.2, 0.62, 0.5, "#EFE7D6", 0.75, 3.1, cz); b.box(10.2, 0.05, 0.54, "#B59F78", 0.75, 2.79, cz); b.box(1.0, 2.0, 0.12, STONE, -4.8, 1.0, cz);
    K.col("counter", -5.2, 6.2, cz - 0.36, z1);
    // window 1: a pile of signs about where to go; window 3: a sandwich, a lamp, a chair with a jacket on it since 2009
    for (let i = 0; i < 6; i++) b.box(0.5, 0.03, 0.34, ["#FFF59D", "#F8BBD0", "#B3E5FC"][i % 3], WIN[1] - 0.4 + (i % 2) * 0.12, 1.13 + i * 0.03, cz + 0.02, { ry: i * 0.5 }); b.cyl(0.09, 0.07, 0.16, "#C62828", WIN[1] + 0.5, 1.19, cz);
    b.box(0.5, 0.06, 0.45, "#5D4037", WIN[3], 0.62, z1 - 0.85); b.box(0.5, 0.75, 0.07, "#5D4037", WIN[3], 1.0, z1 - 0.62); b.box(0.56, 0.5, 0.13, "#546E7A", WIN[3], 1.1, z1 - 0.66); for (const s of [-1, 1]) b.box(0.13, 0.46, 0.13, "#546E7A", WIN[3] + s * 0.33, 1.05, z1 - 0.66);
    b.cyl(0.16, 0.16, 0.02, "#FFFFFF", WIN[3] + 0.1, 1.12, cz); b.box(0.18, 0.06, 0.12, "#D9A566", WIN[3] + 0.1, 1.16, cz, { ry: 0.4 }); b.box(0.17, 0.02, 0.13, "#7CB342", WIN[3] + 0.1, 1.2, cz, { ry: 0.4 }); b.box(0.18, 0.05, 0.12, "#D9A566", WIN[3] + 0.1, 1.23, cz, { ry: 0.4 });
    // window 4: Dudi's files under a tangerine; window 2: Bella's wool
    for (let i = 0; i < 9; i++) b.box(0.32, 0.035, 0.42, ["#E9DFC8", "#C9D6E4", "#EAC9B4"][i % 3], WIN[4] - 0.68, 1.13 + i * 0.036, cz + 0.02, { ry: Math.sin(i * 2) * 0.16 }); b.ball(0.055, "#FB8C00", WIN[4] - 0.68, 1.48, cz + 0.02); b.cyl(0.04, 0.04, 0.12, "#263238", WIN[4] + 0.62, 1.17, cz); b.beam([WIN[4] + 0.62, 1.2, cz - 0.05], [WIN[4] + 0.72, 1.06, cz - 0.36], 0.012, "#ECEFF1");
    for (const [x, c] of [[-0.62, "#EC407A"], [-0.44, "#26A69A"], [-0.55, "#FFCA28"]]) b.ball(0.1, c, WIN[2] + x, c === "#FFCA28" ? 1.34 : 1.2, cz + 0.02); for (let i = 0; i < 14; i++) b.box(0.24, 0.028, 0.2, i % 2 ? "#EC407A" : "#26A69A", WIN[2] + 0.62, 1.1 - i * 0.055, cz - 0.38 - Math.sin(i * 0.5) * 0.02);
    // the shelves behind them, full
    for (let r = 0; r < 4; r++) { b.box(10.4, 0.05, 0.36, "#9C7446", 0.75, 0.5 + r * 0.62, z1 - 0.2); for (let i = 0; i < 46; i++) { const h = 0.34 + ((i * 7 + r * 3) % 5) * 0.035; if ((i * 5 + r) % 11 === 0) continue; b.box(0.17, h, 0.28, ["#8C9DB5", "#B9563F", "#D8C9A6", "#6F8F7C", "#C99A4B"][(i * 3 + r) % 5], -4.25 + i * 0.222, 0.525 + r * 0.62 + h / 2, z1 - 0.2, { rz: (i % 9 === 4 ? 0.14 : 0) }); } }
    // ── the chairs: orange plastic, back to back, bolted to a rail ──
    for (const z of [-1.2, -0.3]) b.box(5.6, 0.06, 0.08, "#546E7A", 0, 0.34, z); for (const x of [-2.6, 0, 2.6]) for (const z of [-1.2, -0.3]) { b.box(0.07, 0.34, 0.07, "#546E7A", x, 0.17, z); b.box(0.09, 0.03, 0.5, "#546E7A", x, 0.015, z); }
    for (const s of SEATS) { const k = Math.cos(s.ry), n = Math.sin(s.ry), c = ORANGE; b.box(0.46, 0.05, 0.46, c, s.x, 0.43, s.z, { ry: s.ry }); b.box(0.46, 0.44, 0.05, c, s.x - n * 0.22, 0.72, s.z - k * 0.22, { ry: s.ry }); if (Math.abs(s.x) > 5) for (const a of [-1, 1]) b.box(0.05, 0.42, 0.4, "#546E7A", s.x + k * a * 0.19, 0.21, s.z + n * a * 0.19, { ry: s.ry }); }
    K.col("chairs", -2.45, 2.45, -1.5, 0.0); K.col("chairL", 6.1, 7, -1.1, 0.75); K.col("chairR", -7, -6.1, -2.9, -2.3);
    // ── Geula's corner: her desk with THE stamp on a chain, the kettle on a shelf, glasses, the basket of vegetables for her supper ──
    { const c = AT.geula; b.box(0.42, 0.05, 0.44, "#7A5530", c.x, 0.42, c.z); b.box(0.05, 0.46, 0.44, "#7A5530", c.x - 0.22, 0.7, c.z); for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(0.04, 0.4, 0.04, "#5D4037", c.x + p * 0.18, 0.2, c.z + q * 0.19); }      // (her chair)
    const G = AT.desk; b.box(0.8, 0.06, 1.7, OAK, G.x, 0.78, G.z); for (const a of [-1, 1]) b.box(0.7, 0.76, 0.07, "#7A5530", G.x, 0.38, G.z + a * 0.75); b.box(0.04, 0.5, 1.5, "#7A5530", G.x + 0.33, 0.5, G.z); K.col("geula", -7, G.x + 0.45, G.z - 0.95, G.z + 0.95);
    b.box(0.2, 0.05, 0.28, "#17131B", G.x + 0.1, 0.835, G.z - 0.3); b.box(0.17, 0.012, 0.25, "#C62828", G.x + 0.1, 0.864, G.z - 0.3); b.cyl(0.055, 0.075, 0.05, "#5D4037", G.x + 0.08, 0.835, G.z + 0.08); b.cyl(0.022, 0.03, 0.12, "#8D5A33", G.x + 0.08, 0.91, G.z + 0.08); b.ball(0.036, "#D4A92A", G.x + 0.08, 0.985, G.z + 0.08); for (let i = 0; i < 9; i++) b.torus(0.022, 0.006, "#CFD8DC", G.x + 0.1 + i * 0.03, 0.816, G.z + 0.13 + i * 0.045, { rx: i % 2 ? 1.57 : 0.3 }, 6.3, 8);
    b.box(0.18, 0.24, 0.02, "#8D6E63", G.x - 0.1, 0.93, G.z + 0.5, { ry: 1.2 }); b.box(0.14, 0.19, 0.01, "#FFE0B2", G.x - 0.09, 0.935, G.z + 0.5, { ry: 1.2 });
    const T = AT.kettle; b.box(0.72, 0.06, 1.3, "#B59F78", T.x, 0.92, T.z); for (const a of [-1, 1]) b.box(0.6, 0.9, 0.06, "#8A6238", T.x, 0.45, T.z + a * 0.6); K.col("kettle", -7, T.x + 0.4, T.z - 0.68, T.z + 0.68);
    b.cyl(0.13, 0.17, 0.24, "#B0BEC5", T.x - 0.05, 1.09, T.z - 0.3, { m: "shiny" }, 16); b.cyl(0.05, 0.12, 0.05, "#90A4AE", T.x - 0.05, 1.23, T.z - 0.3, { m: "shiny" }); b.ball(0.025, "#17131B", T.x - 0.05, 1.27, T.z - 0.3); b.beam([T.x + 0.08, 1.05, T.z - 0.3], [T.x + 0.24, 1.2, T.z - 0.3], 0.04, "#90A4AE"); b.torus(0.12, 0.014, "#17131B", T.x - 0.05, 1.24, T.z - 0.3, {}, Math.PI, 14);
    for (const [i, c] of [[0, "#4CAF50"], [1, "#FDD835"], [2, "#9CCC65"]]) { b.cyl(0.07, 0.07, 0.15, "#E0F2F1", T.x - 0.12, 1.03, T.z + 0.02 + i * 0.17, { m: "glass" }); b.cyl(0.058, 0.058, 0.09, c, T.x - 0.12, 1.0, T.z + 0.02 + i * 0.17); } b.box(0.16, 0.12, 0.12, "#FFFFFF", T.x + 0.12, 1.01, T.z + 0.45); for (let i = 0; i < 3; i++) b.cyl(0.036, 0.028, 0.1, "#DDEFF3", T.x + 0.2, 1.0, T.z + 0.08 + i * 0.1, { m: "glass" });
    const V = AT.basket; b.cyl(0.24, 0.18, 0.22, "#B08850", V.x, 0.11, V.z, {}, 14); b.torus(0.24, 0.022, "#8A6238", V.x, 0.22, V.z, { rx: Math.PI / 2 }, 6.3, 18); for (let i = 0; i < 8; i++) b.ball(0.075, ["#C9A06A", "#B98D57", "#D4AE7C"][i % 3], V.x + Math.cos(i * 0.8) * 0.12, 0.23 + (i % 3) * 0.03, V.z + Math.sin(i * 0.8) * 0.12, { sx: 1.3 }, 8); b.beam([V.x + 0.05, 0.25, V.z], [V.x + 0.16, 0.42, V.z - 0.06], 0.045, "#FF7043");
    // ── the table with the forms, the picture booth, a coat stand, a bucket under a drip ──
    const F = AT.table; b.box(1.1, 0.06, 2.0, "#D8CDB6", F.x, 0.8, F.z); for (const a of [-1, 1]) for (const c of [-1, 1]) b.box(0.06, 0.78, 0.06, "#546E7A", F.x + a * 0.46, 0.39, F.z + c * 0.9); K.col("table", F.x - 0.6, 7, F.z - 1.05, F.z + 1.05);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 3 + i % 3; k++) b.box(0.26, 0.02, 0.32, ["#FFFDF5", "#FFF3C4", "#DCEBFA", "#FBDDE6", "#E2F3DC"][i], F.x - 0.18 + (i % 2) * 0.36, 0.845 + k * 0.021, F.z - 0.72 + i * 0.36, { ry: Math.sin(i + k) * 0.08 });
    const P = AT.booth; b.box(1.1, 2.15, 1.1, "#5C6BC0", P.x + 0.1, 1.075, P.z); b.box(0.04, 1.3, 0.86, "#1A237E", P.x - 0.46, 1.15, P.z); b.box(1.2, 0.1, 1.2, "#3949AB", P.x + 0.1, 2.2, P.z); b.cyl(0.055, 0.055, 0.03, "#17131B", P.x - 0.5, 1.78, P.z + 0.3, { rz: Math.PI / 2 }); K.col("booth", P.x - 0.5, 7, P.z - 0.6, P.z + 0.6);
    b.cyl(0.03, 0.03, 1.8, "#5D4037", -4.4, 0.9, z0 + 0.6); for (let i = 0; i < 5; i++) b.beam([-4.4, 1.65, z0 + 0.6], [-4.4 + Math.cos(i * 1.26) * 0.24, 1.85, z0 + 0.6 + Math.sin(i * 1.26) * 0.24], 0.03, "#5D4037"); b.box(0.34, 0.8, 0.18, "#37474F", -4.2, 1.35, z0 + 0.6); b.cyl(0.16, 0.12, 0.26, "#B0BEC5", 3.4, 0.13, z0 + 1.0, { m: "shiny" }, 14);
    // a fan that turns nothing, pictures of old City Halls
    const o = b.build("Misrad", { shadow: false }); o.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); rt.add(o);
    // ── the glass of the windows ──
    const glass = rt.own(new THREE.MeshStandardMaterial({ color: "#D6EEF4", transparent: true, opacity: 0.16, roughness: 0.08, depthWrite: false })); for (const n of [1, 2, 4, 3]) { const g = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(2.3, 1.1)), glass); g.position.set(WIN[n], 2.24, cz - 0.1); g.rotation.y = Math.PI; g.raycast = () => { }; rt.add(g); }
    // ── signs: Hebrew + English, painted ──
    const plate = (n, he, en, sub, c = BLUE) => sign(rt, 2.2, 0.52, WIN[n], 3.1, cz - 0.27, Math.PI, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#F4EDE0"; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = c; g.beginPath(); g.arc(h * 0.5, h * 0.5, h * 0.34, 0, 7); g.fill(); words(g, String(n), h * 0.5, h * 0.53, h * 0.46, "#FFFFFF"); words(g, `${en}  ·  ${he}`, w * 0.6, h * 0.36, h * 0.27, c, w * 0.68); words(g, sub, w * 0.6, h * 0.7, h * 0.18, "#6D5B43", w * 0.7); }, true, 512);
    plate(1, "מודיעין", "Information", "closed, for information see Window 1", "#6D4C41"); plate(2, "חותמות", "Stamps", "after Window 4"); plate(4, "אישורים", "Permits", "after Window 2"); plate(3, "הפסקה", "Lunch", "back soon (2009)", "#6D4C41");
    sign(rt, 1.7, 1.15, 6.93, 2.2, -2.7, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, w, h); g.strokeStyle = BLUE; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); words(g, "YOU WILL NEED:", w / 2, h * 0.17, h * 0.13, BLUE); ["1.  the form", "2.  the other form", "3.  patience (no copies)", "4.  whatever they say you didn't bring"].forEach((t, i) => { g.textAlign = "left"; g.font = `600 ${Math.round(h * 0.085)}px Fredoka, Arial`; g.fillStyle = "#3E342A"; g.fillText(t, w * 0.1, h * (0.36 + i * 0.16), w * 0.82); }); });
    sign(rt, 1.9, 0.62, 0, 2.95, z0 + 0.09, 0, (g, w, h) => { g.fillStyle = BLUE; g.fillRect(0, 0, w, h); words(g, "THERE ARE NO NUMBERS", w / 2, h * 0.36, h * 0.3, "#FFFFFF", w - 30); words(g, "ask who's last  ·  מי האחרון?", w / 2, h * 0.72, h * 0.22, "#FFE0A3", w - 40); });
    sign(rt, 1.0, 0.7, -6.93, 2.25, 1.7, Math.PI / 2, (g, w, h) => { g.fillStyle = "#E0F2F1"; g.fillRect(0, 0, w, h); g.strokeStyle = "#00695C"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); words(g, "GEULA", w / 2, h * 0.34, h * 0.27, "#00695C"); words(g, "is on her break", w / 2, h * 0.66, h * 0.16, "#00695C"); });
    sign(rt, 0.9, 0.5, P.x - 0.47, 2.0, P.z - 0.06, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#3949AB"; g.fillRect(0, 0, w, h); words(g, "PICTURES", w / 2, h * 0.36, h * 0.3, "#FFFFFF", w - 20); words(g, "no smiling", w / 2, h * 0.72, h * 0.24, "#FFE082"); });
    // what else hangs there: the city in a frame, a notice about notices, the plan of the building (all of it is Window 4)
    const frame = (x, z, ry, w, h, draw) => sign(rt, w, h, x, 2.2, z, ry, (g, W_, H_) => { g.fillStyle = "#6D4C2F"; g.fillRect(0, 0, W_, H_); g.save(); g.beginPath(); g.rect(W_ * 0.05, H_ * 0.07, W_ * 0.9, H_ * 0.86); g.clip(); draw(g, W_, H_); g.restore(); });
    frame(-6.93, -2.6, Math.PI / 2, 1.9, 1.25, (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, "#F7C98B"); a.addColorStop(1, "#F6E7C8"); g.fillStyle = a; g.fillRect(0, 0, w, h); for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const k = 0.1 + ((i * 7 + r * 5) % 5) * 0.035; g.fillStyle = ["#D9BE8C", "#C8AA76", "#B59562"][r]; g.fillRect(i * w / 11, h * (0.5 + r * 0.15) - h * k, w / 11 + 1, h); g.fillStyle = "#7A5C34"; g.fillRect((i + 0.35) * w / 11, h * (0.55 + r * 0.15) - h * k + 6, w / 40, h / 16); } });
    frame(-6.93, 3.4, Math.PI / 2, 0.9, 1.15, (g, w, h) => { g.fillStyle = "#FFF8E1"; g.fillRect(0, 0, w, h); words(g, "NOTICE", w / 2, h * 0.2, h * 0.13, "#C62828", w * 0.8); words(g, "Notices may not", w / 2, h * 0.44, h * 0.085, "#3E342A", w * 0.8); words(g, "be posted here.", w / 2, h * 0.56, h * 0.085, "#3E342A", w * 0.8); words(g, "the Notice Office", w / 2, h * 0.8, h * 0.065, "#8D7B62", w * 0.8); });
    frame(6.93, 0.2, -Math.PI / 2, 1.5, 1.1, (g, w, h) => { g.fillStyle = "#E3EDF3"; g.fillRect(0, 0, w, h); words(g, "WHERE TO GO", w / 2, h * 0.2, h * 0.14, BLUE, w * 0.8); for (const [i, t] of ["Births → Window 4", "Roofs → Window 4", "Goats → Window 4", "Window 4 → Window 2"].entries()) words(g, t, w / 2, h * (0.4 + i * 0.14), h * 0.09, "#37474F", w * 0.82); });
    sign(rt, 2.4, 1.3, 4.4, 2.3, z0 + 0.09, 0, (g, w, h) => { g.fillStyle = "#B98B57"; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.save(); g.translate(w * (0.12 + (i % 6) * 0.152), h * (0.3 + (i > 5 ? 0.42 : 0))); g.rotate(Math.sin(i * 5) * 0.12); g.fillStyle = ["#FFF59D", "#FFFFFF", "#F8BBD0", "#B3E5FC", "#C8E6C9"][i % 5]; g.fillRect(-w * 0.06, -h * 0.16, w * 0.12, h * 0.32); g.fillStyle = "rgba(40,30,20,.4)"; for (let k = 0; k < 4; k++) g.fillRect(-w * 0.045, -h * 0.09 + k * h * 0.055, w * (0.09 - (k % 3) * 0.02), h * 0.016); g.fillStyle = "#E53935"; g.beginPath(); g.arc(0, -h * 0.13, h * 0.022, 0, 7); g.fill(); g.restore(); } });
    rt.pointLight("mis1", "#FFF1D6", 9, 13, 1.3, true).position.set(0, 3.1, -1.6); rt.pointLight("mis2", "#FFE2B0", 7, 8, 1.4, true).position.set(-5.2, 2.6, 1.4);
    // ── the people behind things ──
    const put = (id, d, x, z, ry, pose = {}) => { const q = rt.person(id, d.key, { x, z, ry }, { name: d.name, colors: d.colors, pose, collide: false }); try { rt.own({ dispose: wear(q.p, d.wear || []) }); } catch (e) { /* plain */ } return q; };
    put("dudi", DUDI, WIN[4], cz + 0.62, Math.PI); put("bella", BELLA, WIN[2], cz + 0.62, Math.PI); put("geula", GEULA, AT.geula.x, AT.geula.z, Math.PI / 2, { sit: true });
    b.parts = null;
    // ── the line ──
    const low = ((ctx.gfx && ctx.gfx.tier) || "") === "low";
    rt.data.office = new Office(rt, { RM, WIN, AT, SEATS, cast: low ? 8 : 10, put(id, seat) {
        const d = CAST.find(c => c.id === id), q = put("c_" + id, d, seat.x, seat.z, seat.ry, seat.stand ? {} : { sit: true }); q.def = d; q.seat = seat; q.faceLulu = false; const off = carry(q.p, id); rt.own({ dispose: off }); return q; } });
    M.S.visits++; M.saveSoon(); emit("misrad:enter", { n: M.S.visits });
}
defineInterior({ id: ROOM, name: "City Hall", short: "City Hall", emoji: "🏛️", title: "🏛️ City Hall", tagline: "There are no numbers", model: "misrad_kit", models: ["npcMan", "npcWoman"], light: "indoor", sky: "#C9D3CF",
    ceil: RM.H - 0.05, cam: { dist: 5.4, height: 2.6 }, walkSpeed: 3.6, build, tick(rt, dt) { if (rt.data.office) rt.data.office.tick(dt); }, dispose(rt) { if (rt.data.office) rt.data.office.dispose(); } });
