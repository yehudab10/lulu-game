// features/wrecks/room.js — 🏚️ INSIDE: a kitchen, a living room and a bedroom in a row (the front wall cut away, like every house), as bad as she left them. Everything that can
// change is its own piece, and what her hands do changes it here and now (`redo`). What she does: work.js (the short jobs), play.js (the long ones), show.js (visitors, the open house).
// Built from boxes and four painted pictures; no model of its own.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { defineInterior } from "../interiors/engine.js";
import { dresser } from "../interiors/dress.js";
import { tone } from "../interiors/fx.js";
import { kit as fromKit } from "../realestate/rooms.js";
import { Kit } from "../decor/props.js";
import { COLORS, THINGS, SLOTS, JOBS, ALWAYS, COST } from "./data.js";
import * as R from "./rules.js";
import { HER, SHIRLEY, BUYERS } from "./people.js";
import { S, holy, pick, fill, fmt, recOf } from "./state.js";
import { did, spend, left } from "./engine.js";
import { board } from "./shell.js";
import * as T from "./things.js";
import { work } from "./work.js";
import { long } from "./play.js";
import { show } from "./show.js";
import { W, D, HT, CX, Z0, Z1, X0, X1, DOORX, WALLX, BATH, DRIP, AT, JUNKAT, KEEPAT } from "./plan.js";

export const CUR = { id: null, o: {} };
export const enter = (id, o = {}) => { CUR.id = id; CUR.o = o; const r = o.friend || S.mine[id]; DEF.title = o.friend ? `🏚️ ${String(o.friend.who).toUpperCase()}'S WRECK` : "🏚️ " + ((r && r.address) || (recOf(id) || {}).address || "THE WRECK").toUpperCase(); };

// ── the pictures ──
const rnd = i => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
/** A back wall nobody has painted since 1962: stripes, tears, a pale square where a picture was. room 1 = the bedroom's roses. */
export function oldWall(g, w, h, room) {
    g.fillStyle = room ? "#C8B7A6" : "#BDB893"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 34) { g.fillStyle = room ? "rgba(160,90,90,.16)" : "rgba(90,80,40,.18)"; g.fillRect(x, 0, 15, h); }
    if (room) for (let i = 0; i < 70; i++) { g.fillStyle = i % 2 ? "rgba(165,72,82,.4)" : "rgba(90,120,70,.35)"; g.beginPath(); g.arc((i * 61) % w, (i * 97) % h, 6, 0, 7); g.fill(); }
    for (let i = 0; i < 9; i++) { const x = rnd(i) * w, y = rnd(i + 20) * h, r = 24 + rnd(i + 40) * 60, q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, "rgba(96,70,34,.42)"); q.addColorStop(1, "rgba(96,70,34,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 4; i++) { const x = 40 + rnd(i + 60) * (w - 130), y = rnd(i + 70) * h * 0.55; g.fillStyle = "#8F8468"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34 + rnd(i) * 30, y + 12); g.lineTo(x + 22, y + 62 + rnd(i + 3) * 60); g.lineTo(x + 6, y + 40); g.closePath(); g.fill(); g.fillStyle = "#D9CFB4"; g.beginPath(); g.moveTo(x + 22, y + 62); g.lineTo(x + 38, y + 78); g.lineTo(x + 8, y + 84); g.closePath(); g.fill(); }
    g.strokeStyle = "rgba(50,40,24,.5)"; g.lineWidth = 2; for (let i = 0; i < 3; i++) { let x = rnd(i + 80) * w, y = 0; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) g.lineTo(x += (rnd(i * 9 + j) - 0.5) * 40, y += h * 0.08); g.stroke(); }
    g.fillStyle = "rgba(255,255,255,.13)"; g.fillRect(w * 0.33, h * 0.2, w * 0.13, h * 0.24);
}
/** Paint on it, as far as her roller got: dots | null = everywhere but `miss` of it. */
export function coat(g, w, h, color, dots, cover = 1) {
    const c = COLORS[color].c, r = h * 0.095; g.fillStyle = c; if (!dots) { g.fillRect(0, 0, w, h); if (cover < 0.97) { g.save(); g.globalAlpha = 0.55; g.fillStyle = "#A89C78"; for (let i = 0; i < Math.round((1 - cover) * 34); i++) { const e = i % 3, x = e ? rnd(i + 200) * w : (i % 2) * w; g.beginPath(); g.ellipse(x, e === 1 ? 0 : e ? h : rnd(i + 210) * h, 20 + rnd(i) * 46, 8 + rnd(i + 5) * 20, 0, 0, 7); g.fill(); } g.restore(); } }
    else { for (const [x, y] of dots) g.fillRect(x * w - r * 0.55, y * h - r, r * 1.1, r * 2); return; }
    if (color === "nothing") return; g.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 22; i++) g.fillRect((i * 53) % w, 0, 9, h);
}
function planks(g, w, h, shine) { for (let i = 0; i < 9; i++) { g.fillStyle = ["#9A6B3F", "#8E6138", "#A57346"][i % 3]; if (!shine) g.fillStyle = ["#7D6650", "#756049", "#836C56"][i % 3]; g.fillRect(0, i * h / 9, w, h / 9); g.fillStyle = "rgba(30,16,6,.45)"; g.fillRect(0, i * h / 9, w, 2); g.fillRect(((i * 137) % 7) * w / 7, i * h / 9, 2, h / 9); } if (shine) { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, "rgba(255,236,190,.0)"); q.addColorStop(0.45, "rgba(255,236,190,.32)"); q.addColorStop(0.6, "rgba(255,236,190,0)"); g.fillStyle = q; g.fillRect(0, 0, w, h); } else { g.fillStyle = "rgba(40,34,26,.16)"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd(i) * w, rnd(i + 50) * h, 5 + rnd(i + 9) * 26, 0, 7); g.fill(); } } }
export const floorPic = { planks, paper(g, w, h) { g.fillStyle = "#CFC6AE"; g.fillRect(0, 0, w, h); const H = ["MAN BUYS HOUSE,", "REGRETS IT"], n = 5; for (let i = 0; i < n * 4; i++) { g.save(); g.translate((i % n + 0.5) * w / n + (rnd(i) - 0.5) * 30, (Math.floor(i / n) + 0.5) * h / 4 + (rnd(i + 7) - 0.5) * 20); g.rotate((rnd(i + 3) - 0.5) * 0.5); const a = w / n * 1.05, b = h / 4 * 1.08; g.fillStyle = i % 2 ? "#E9E0C8" : "#DDD3B8"; g.fillRect(-a / 2, -b / 2, a, b); g.fillStyle = "#3B342A"; g.textAlign = "center"; g.font = `800 ${b * 0.13}px Georgia, serif`; const L = i % 3 === 0 ? H : i % 3 === 1 ? ["KUGEL PRICES", "ALARM MOTHER"] : ["PIGEON SEEN,", "SEEN AGAIN"]; g.fillText(L[0], 0, -b * 0.3, a * 0.92); g.fillText(L[1], 0, -b * 0.17, a * 0.92); g.fillStyle = "rgba(59,52,42,.45)"; for (let y = 0; y < 7; y++) for (const x of [-0.27, 0.05]) g.fillRect(x * a, -b * 0.06 + y * b * 0.07, a * 0.27, 2.4); g.restore(); } } };
const SHAG = ["#C7702E", "#5E7A3A", "#6B4A32"];
/** The list, in the family's own handwriting: what's done is crossed out. */
function list(g, w, h, r) {
    g.fillStyle = "#FFFBE8"; g.fillRect(0, 0, w, h); g.fillStyle = "#B71C1C"; g.textAlign = "center"; g.font = `700 ${h * 0.075}px Fredoka, Arial`; g.fillText("WHAT'S WRONG", w / 2, h * 0.11); g.fillText("WITH THIS HOUSE", w / 2, h * 0.2);
    const L = R.jobsOf(r).concat(["paint", "things"]), todo = left(r); g.textAlign = "left"; L.forEach((j, i) => { const y = h * (0.32 + i * 0.092); g.font = `600 ${h * 0.056}px Fredoka, Arial`; g.fillStyle = todo.includes(j) ? "#3E2723" : "#9E9E9E"; const t = (JOBS[j] || ALWAYS[j]).name; g.fillText(t, w * 0.1, y, w * 0.82); if (!todo.includes(j)) { g.strokeStyle = "#C2185B"; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.08, y - h * 0.018); g.lineTo(w * 0.1 + Math.min(w * 0.82, g.measureText(t).width + 8), y - h * 0.026); g.stroke(); } });
}

// ── the rooms ──
function build(rt) {
    const o = CUR.o, r = o.friend || S.mine[CUR.id] || fixed(o.fix), d = rt.data.w = { r, id: CUR.id, mode: o.friend ? "look" : o.fix ? "fix" : "mine", fix: o.fix || null, parts: {}, junk: {}, kept: {}, water: 1 };
    rt.root.visible = false; rt.bounds = { x0: X0 + 0.32, x1: X1 - 0.32, z0: Z0 + 0.35, z1: Z1 - 0.35 }; rt.cols.length = 0; rt.spots.door = { x: DOORX, z: Z1 - 0.8, ry: Math.PI };
    const Dz = dresser(rt), col = d.col = (id, x0, x1, z0, z1) => { const c = { id, x0, x1, z0, z1, on: true }; rt.cols.push(c); return c; };
    d.put = (obj, x, z, ry = 0, y = 0) => { obj.position.set(x, y, z); obj.rotation.y = ry; obj.traverse(m => { if (m.isMesh && m.userData.ownGeometry) rt.own(m.geometry); }); rt.add(obj); return obj; };
    const pic = d.pic = (w, h, px, draw, x, y, z, rx = 0, ry = 0) => { const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w); const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }))); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; rt.add(m); const P = { mesh: m, W: w, H: h, c, redraw(f = draw) { draw = f; f(c.getContext("2d"), c.width, c.height); t.needsUpdate = true; } }; P.redraw(); return P; };
    // the shell: back walls, ends, a low front, skirting that has given up here and there
    Dz.cluster("shell", { wall: true }); const old = "#A79F82"; Dz.box(W * 3, HT, 0.14, "#9A9277", 0, HT / 2, Z0 - 0.09); for (const s of [-1, 1]) Dz.box(0.14, HT, D, old, s * (X1 + 0.07), HT / 2, 0); Dz.box(DOORX - 0.62 - X0, 0.5, 0.12, "#CFC7AE", (X0 + DOORX - 0.62) / 2, 0.25, Z1); Dz.box(X1 - DOORX - 0.62, 0.5, 0.12, "#CFC7AE", (DOORX + 0.62 + X1) / 2, 0.25, Z1);
    for (let i = 0; i < 9; i++) if (i !== 4) Dz.box(1.68, 0.13, 0.05, "#CFC7AE", X0 + 0.9 + i * 1.8, 0.07, Z0 + 0.03, { rz: i % 4 === 2 ? 0.05 : 0 });
    col("back", X0 - 1, X1 + 1, Z0 - 1, Z0 + 0.1); col("f1", X0 - 1, DOORX - 0.62, Z1 - 0.12, Z1 + 1); col("f2", DOORX + 0.62, X1 + 1, Z1 - 0.12, Z1 + 1);
    // the kitchen: tiles that used to be white, a counter, a stove with one knob, the pipe that started it
    const K = CX.kitchen; Dz.box(W, 0.06, D, "#8C8C7C", K, -0.03, 0); Dz.floor(X0, -W / 2, Z0, Z1, 1.2, (g, p) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#B9B49A" : "#8E9A8A"; g.fillRect(i * p / 4, j * p / 4, p / 4, p / 4); if ((i * 5 + j * 3) % 7 === 0) { g.strokeStyle = "rgba(40,40,30,.6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(i * p / 4, j * p / 4); g.lineTo((i + 0.6) * p / 4, (j + 1) * p / 4); g.stroke(); } } });
    d.tiles = (g, w, h) => { for (let i = 0; i < 26; i++) for (let j = 6; j < 13; j++) { if ((i * 7 + j * 5) % 11 === 0) continue; g.fillStyle = (i * 3 + j) % 5 ? "#DDE3D2" : "#C6D0BC"; g.fillRect(i * w / 26 + 1.5, j * h / 13 + 1.5, w / 26 - 3, h / 13 - 3); } };
    Dz.cluster("kitchen"); Dz.block(1.9, 0.84, 0.62, "#7F9183", K - 1.45, 0, Z0 + 0.36); Dz.block(1.98, 0.06, 0.68, "#D7CDB5", K - 1.45, 0.84, Z0 + 0.38); for (let i = 0; i < 3; i++) Dz.box(0.56, 0.62, 0.03, i === 1 ? "#6E8073" : "#8FA294", K - 2.05 + i * 0.62, 0.42, Z0 + 0.69, { rz: i === 1 ? 0.07 : 0 }); Dz.box(0.62, 0.04, 0.4, "#90A4AE", K - 1.0, 0.905, Z0 + 0.4); Dz.cyl(0.022, 0.32, "#B0BEC5", K - 1.0, 1.06, Z0 + 0.2, { seg: 8 }); col("counter", K - 2.45, K - 0.45, Z0, Z0 + 0.72);
    Dz.box(0.05, 0.05, 3.2, "#8D6E63", K - 2.5, 2.35, -1.1); Dz.box(4.2, 0.09, 0.09, "#8A7A5C", K - 0.3, 2.42, Z0 + 0.3); for (const x of [-7.2, DRIP, -3.4]) Dz.cyl(0.075, 0.1, "#A1887F", x, 2.42, Z0 + 0.3, { seg: 10, rz: Math.PI / 2 });
    // the bathroom door: a dark doorway with BATHROOM on it
    Dz.cluster("bath", { wall: true }); Dz.box(1.16, 2.15, 0.03, "#14110F", BATH, 1.07, Z0 + 0.03); for (const s of [-1, 1]) Dz.box(0.1, 2.25, 0.09, "#CFC7AE", BATH + s * 0.63, 1.12, Z0 + 0.05); Dz.box(1.36, 0.1, 0.09, "#CFC7AE", BATH, 2.24, Z0 + 0.05); const sg = Dz.paint("bathroom", 300, 64, (g, w, h) => { g.fillStyle = "#1565C0"; g.fillRect(0, 0, w, h); g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${h * 0.6}px Fredoka, Arial`; g.fillText("BATHROOM", w / 2, h * 0.54); }); Dz.decal(sg, 0.9, 0.19, BATH, 2.42, Z0 + 0.06);
    // the bedroom's floor and window (the pigeon's, if there is one)
    Dz.cluster("bedfloor", { wall: true }); Dz.box(W, 0.06, D, "#7D6650", CX.bed, -0.03, 0); Dz.box(W, 0.06, D, "#6B5A48", 0, -0.045, 0); for (let i = 0; i < 8; i++) Dz.box(W, 0.012, 0.02, "#54422F", CX.bed, 0.004, Z0 + 0.35 + i * 0.7);
    d.win = pic(1.3, 1.15, 300, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#9CC9E6"); q.addColorStop(1, "#E6EEE6"); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = "#8D5B47"; g.fillRect(0, h * 0.55, w * 0.42, h); g.fillStyle = "#A97458"; g.fillRect(w * 0.55, h * 0.42, w * 0.45, h); g.fillStyle = "#F6E7B0"; for (let i = 0; i < 4; i++) g.fillRect(w * (0.62 + (i % 2) * 0.17), h * (0.52 + Math.floor(i / 2) * 0.2), w * 0.08, h * 0.1); g.strokeStyle = "#E9E1CB"; g.lineWidth = 15; g.strokeRect(0, 0, w, h); g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }, 4.75, 1.62, Z0 + 0.035);
    Dz.cluster("sill"); Dz.box(1.5, 0.07, 0.3, "#CFC7AE", 4.75, 1.02, Z0 + 0.16);
    Dz.pool(0, 0.2, 2.6); Dz.pool(CX.kitchen, 0.4, 2.2); Dz.pool(CX.bed, 0.4, 2.2); Dz.hasClock(); Dz.finish();
    const door = fromKit("Door"); door.position.set(DOORX, 0, Z1); rt.add(door);
    d.lf = pic(W, D, 512, (g, w, h) => planks(g, w, h, 0), 0, 0.004, 0, -Math.PI / 2);
    d.walls = { living: pic(W - 0.03, HT - 0.02, 640, (g, w, h) => oldWall(g, w, h, 0), 0, HT / 2, Z0 + 0.008), bed: pic(W - 0.03, HT - 0.02, 640, (g, w, h) => oldWall(g, w, h, 1), CX.bed, HT / 2, Z0 + 0.008), kitchen: pic(W - 0.03, HT - 0.02, 640, (g, w, h) => { oldWall(g, w, h, 0); d.tiles(g, w, h); }, CX.kitchen, HT / 2, Z0 + 0.008) }; d.walls.kitchen.over = d.tiles;
    // the two walls between the rooms: bricks behind plaster, ten rows, so they can come down
    d.pw = WALLX.map((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, 0); const rows = [0, 1, 2, 3].map(n => { const k = new Kit(), y0 = n * 0.7; k.box(0.13, 0.69, 2.69, n % 2 ? "#B4AB8C" : "#ADA486", 0, y0 + 0.35, -1.45); for (let b = 0; b < 4; b++) if ((b * 5 + n * 3 + i) % 4 < 2) for (let q = 0; q < 3; q++) k.box(0.142, 0.09, 0.24, q % 2 ? "#8E5341" : "#99604C", 0, y0 + 0.16 + q * 0.105, -2.45 + b * 0.66 + (q % 2) * 0.13); const q = k.build("WallRow"); q.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); g.add(q); return q; }); const k = new Kit(); k.box(0.13, HT, 1.5, "#B4AB8C", 0, HT / 2, 2.05); k.box(0.17, 0.32, 1.42, "#CFC7AE", 0, HT - 0.16, 0.6); for (const z of [-0.1, 1.3]) k.box(0.18, HT, 0.08, "#CFC7AE", 0, HT / 2, z); const f = k.build("WallFrame"); f.traverse(m => { if (m.isMesh) rt.own(m.geometry); }); g.add(f); rt.add(g); return { g, rows, f, col: col("p" + i, x - 0.12, x + 0.12, Z0, -0.1), front: col("q" + i, x - 0.12, x + 0.12, 1.3, Z1) }; });
    rt.set.hemi.intensity = 0.95; d.light = rt.pointLight("wreck", "#FFE2B0", 6, 9); d.light.position.set(0, 2.55, 0.1); const kl = rt.pointLight("wreckk", "#FFF1D6", 3.4, 8, 1.6, true); kl.position.set(CX.kitchen, 2.5, 0.5); const bl = rt.pointLight("wreckb", "#FFF1D6", 3.4, 8, 1.6, true); bl.position.set(CX.bed, 2.5, 0.5);
    const bulb = new Kit(); bulb.cyl(0.008, 0.008, 0.5, "#212121", 0, 0.3, 0); bulb.ball(0.07, "#FFF3C4", 0, 0, 0, { m: "glow" }); d.bulb = d.put(bulb.build("Bulb"), 0, 0.1, 0, 2.3);
    d.paper = pic(0.78, 1.02, 300, (g, w, h) => list(g, w, h, r), 1.25, 1.6, Z0 + 0.05); d.paper.mesh.rotation.z = -0.04;
    // what a coat of paint covers: cobwebs, bricks showing through (they go with it), and the sides of a room, in its color once it has one
    const bits = (L, W0) => { const k = new Kit(); for (const [x, y] of W0) for (let i = 0; i < 4; i++) k.box(0.5 - i * 0.08, 0.008, 0.008, "#E0E0E0", x, y - i * 0.09, Z0 + 0.06, { rz: x < 0 ? 0.7 - i * 0.1 : -0.7 + i * 0.1 }); for (const [bx, by] of L) for (let i = 0; i < 6; i++) k.box(0.24, 0.1, 0.03, i % 2 ? "#8E5341" : "#99604C", bx + (i % 2) * 0.13 + (Math.floor(i / 2) % 2) * 0.1, by + Math.floor(i / 2) * 0.115, Z0 + 0.04); return d.put(k.build("Bits"), 0, 0); };
    d.bits = { living: bits([[1.9, 0.5]], [[2.4, 2.55]]), bed: bits([[7.3, 1.9]], [[7.7, 2.55]]) }; d.bits.kitchen = bits([], [[-7.7, 2.5]]);
    const side = (x, z0, z1, ry, m) => { const q = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(z1 - z0, HT)), m); q.position.set(x, HT / 2, (z0 + z1) / 2); q.rotation.y = ry; q.receiveShadow = true; q.visible = false; rt.add(q); return q; };
    d.sides = Object.fromEntries([["living", [[WALLX[0] + 0.085, 1, 0], [WALLX[1] - 0.085, -1, 1]]], ["bed", [[WALLX[1] + 0.085, 1, 1], [X1 - 0.005, -1, 9]]], ["kitchen", [[X0 + 0.005, 1, 9], [WALLX[0] - 0.085, -1, 0]]]].map(([m, L]) => { const M = rt.own(new THREE.MeshStandardMaterial({ roughness: 0.92 })); return [m, { M, q: L.flatMap(([x, s, w]) => (w === 9 ? [[side(x, Z0, Z1, s * Math.PI / 2, M), w, 0]] : [[side(x, Z0, -0.14, s * Math.PI / 2, M), w, 0], [side(x, 1.34, Z1, s * Math.PI / 2, M), w, 1]])) }]; }));
    // (the front wall, seen from inside only: the lens that films from the street side looks straight through it)
    d.front = Object.fromEntries([["kitchen", [[X0, WALLX[0], 0, HT]]], ["living", [[WALLX[0], DOORX - 0.62, 0, HT], [DOORX + 0.62, WALLX[1], 0, HT], [DOORX - 0.62, DOORX + 0.62, 2.2, HT]]], ["bed", [[WALLX[1], X1, 0, HT]]]].map(([m, L]) => { const M = rt.own(new THREE.MeshStandardMaterial({ color: "#A79F82", roughness: 0.92 })); for (const [a, b, y0, y1] of L) { const q = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(b - a, y1 - y0)), M); q.position.set((a + b) / 2, (y0 + y1) / 2, Z1 - 0.07); q.rotation.y = Math.PI; q.receiveShadow = true; q.raycast = () => { }; rt.add(q); } return [m, M]; }));
    d.redo = () => redo(rt); redo(rt);
    rt.lulu.obj.position.set(DOORX, 0, Z1 - 0.9); rt.lulu.obj.rotation.y = Math.PI;
    if (d.mode === "look") { rt.hot({ id: "wrList", x: 1.25, z: -1.9, r: 0.9, label: "Read the list", action: q => q.bubble(pick(["\"A fish named Shirley.\" …I have so many questions. I have ONE question.", "She bought this ON PURPOSE."]), q.lulu.obj, 3) }); return; }
    d.hot = h => rt.hot(Object.assign({ r: 0.8 }, h, { enabled: () => !d.touring && (!h.enabled || h.enabled()), action: async q => { if (holy() && !h.easy) { q.bubble(HER.holy, q.lulu.obj, 3); return; } await h.action(q); } }));
    /** Pay for something, or hear the house laugh. */
    d.pay = n => { if (!n) return true; if (d.mode === "fix" ? wallet.spend(n) : spend(d.id, n)) return true; rt.bubble(fill(HER.coins, { n, have: fmt(wallet.coins) }), rt.lulu.obj, 3); tone(200, 0.15, "square", 0.05); return false; };
    /** A job's done. */
    d.done = (job, how, mark = 1, line = "") => { if (d.mode === "fix") { r.ways[job] = how; redo(rt); show.fixed(rt); return; } const was = left(r).length; did(d.id, job, how, mark); redo(rt); if (left(r).length < was) { for (let i = 0; i < 4; i++) tone(620 + i * 165, 0.09, "triangle", 0.09, 0, i * 0.08); rt.burst({ x: rt.lulu.obj.position.x, y: 1.7, z: rt.lulu.obj.position.z }); } rt.bubble(line || pick(HER.done), rt.lulu.obj, 3); show.worked(rt); };
    work(rt); long(rt); if (d.mode === "mine") { things(rt); show.setup(rt); } else show.fixSetup(rt);
    rt.hot({ id: "wrList", x: 1.25, z: -1.9, r: 0.7, label: "Read the list", action: q => { const L = left(r), heard = r.buyers.filter(b => r.heard[b] != null); q.bubble(L.length ? `Still to do: ${L.map(j => (JOBS[j] || ALWAYS[j]).name.toLowerCase()).slice(0, 4).join(", ")}${L.length > 4 ? ". And more. It goes on the BACK." : "."}` : "Everything's crossed out. EVERYTHING.", q.lulu.obj, 3.6); if (heard.length) q.wait(3.7).then(() => { if (!q.disposed && !q.busy) q.bubble("Somebody was here: " + heard.map(b => BUYERS[b].name + ", \"" + BUYERS[b].pop[r.heard[b]].split(/(?<=[.!?…])\s/).slice(-2).join(" ") + "\"").slice(-1)[0], q.lulu.obj, 5); }); } });
    rt.wait(1).then(() => { if (!rt.disposed && d.mode === "mine" && !Object.keys(r.marks).length && !r.out.length) rt.bubble(pick(HER.in), rt.lulu.obj, 3); });
}
/** A sold house she's back in: only what came back is wrong with it. */
function fixed(b) { const r = R.blank(b.id, b.id + b.price); r.kind = 0; r.ways = { carpet: "wood", wall: b.job === "wall" ? "broom" : "walls", leak: b.job === "leak" ? "drip" : "dry", lights: "steady", pigeon: "box" }; for (const j in r.ways) if (j !== b.job) r.marks[j] = 1; r.out = r.junk.slice(); const Wn = R.bestFor(r, b.b); r.put = Wn.put; r.paint = { living: [Wn.color, 1], bed: [Wn.color, 1], kitchen: [Wn.color, 1] }; return r; }

/** Everything the way it is now. */
function redo(rt) {
    const d = rt.data.w, r = d.r, P = d.parts, off = k => { if (P[k]) { P[k].removeFromParent(); const i = rt.built.indexOf(P[k]); if (i >= 0) rt.built.splice(i, 1); P[k] = null; } if (P["c" + k]) { rt.cols.splice(rt.cols.indexOf(P["c" + k]), 1); P["c" + k] = null; } }, on_ = (k, o, x, z, ry, y, c) => { P[k] = d.put(o, x, z, ry, y); if (c) P["c" + k] = d.col(k, x - c[0] / 2, x + c[0] / 2, z - c[1] / 2, z + c[1] / 2); return P[k]; };
    // the junk
    r.junk.forEach((id, i) => { off("j" + i); if (r.out.includes(id) || d.carry === id || !R.jobsOf(r).includes("junk")) return; const n = r.kept.indexOf(id), at = n >= 0 ? KEEPAT[Math.min(n, 1)] : JUNKAT[i]; if (n > 1) at[0] += 0; on_("j" + i, T.junk(id), at[0] + Math.max(0, n - 1) * 0.35, at[1], n >= 0 ? 0 : (i * 1.3) % 0.9 - 0.4, 0, [0.7, 0.5]); });
    // the living room's floor
    const c = r.ways.carpet; off("shag"); const deep = r.deep || 0;
    if (c === "shag" || c === "layers") { const k = new Kit(), q = SHAG[Math.min(2, c === "shag" ? 0 : deep)]; k.box(4.7, 0.05, 4.3, q, 0, 0.025, 0); for (let i = 0; i < 170; i++) k.box(0.05, 0.045, 0.1, i % 3 ? q : "#" + new THREE.Color(q).offsetHSL(0, 0, i % 2 ? 0.035 : -0.03).getHexString(), (rnd(i) - 0.5) * 4.5, 0.055, (rnd(i + 300) - 0.5) * 4.1, { ry: rnd(i + 9) * 3 }); on_("shag", k.build("Carpet"), 0, 0.05); }
    d.lf.redraw(c === "paper" ? floorPic.paper : (g, w, h) => planks(g, w, h, !c || c === "wood" ? 1 : 0)); d.lf.mesh.material.roughness = c === "wood" ? 0.32 : 0.92;
    // the walls between
    off("pin"); off("prop"); d.pw.forEach((w, i) => { const down = r.ways.wall && ((r.ways.wall === "open" && i === r.good) || (/hole|beam|broom/.test(r.ways.wall) && i !== r.good)); w.rows.forEach(q => { q.visible = !down; }); w.f.visible = !(down && r.ways.wall === "open"); w.col.on = !down; w.front.on = w.f.visible; });
    if (/hole|beam|broom/.test(r.ways.wall || "")) { const x = WALLX[1 - r.good], k = new Kit(); k.box(1.9, 0.13, 1.5, "#8D6E4C", 0, 0.05, 0, { rz: r.ways.wall === "hole" ? 0.17 : r.ways.wall === "broom" ? 0.07 : 0 }); for (let i = 0; i < 6; i++) k.box(0.3, 0.05, 0.12, "#6D543A", -1 + i * 0.4, 0.0, 0.8 - (i % 2) * 0.12, { ry: i }); on_("pin", k.build("Upstairs"), x, -1.4, 0, 2.72); if (r.ways.wall !== "hole") { const q = new Kit(); if (r.ways.wall === "beam") { q.box(0.24, 2.72, 0.24, "#A9713A", 0, 1.36, 0); q.box(0.9, 0.18, 0.26, "#A9713A", 0, 2.6, 0); } else { q.cyl(0.02, 0.02, 2.4, "#E0B66C", 0, 1.5, 0, { rz: 0.03 }); q.box(0.34, 0.3, 0.1, "#FDD835", 0.04, 0.2, 0); } on_("prop", q.build("Prop"), x, -1.3, 0, 0, [0.3, 0.3]); } }
    show.pinsky(rt, /hole|broom/.test(r.ways.wall || "") ? WALLX[1 - r.good] : null);
    // the leak
    off("leak"); if (r.ways.leak) { const k = new Kit(); if (r.ways.leak !== "dry") { k.cyl(0.19, 0.15, 0.2, "#90A4AE", 0, 0.1, 0.45); k.cyl(0.17, 0.17, 0.01, "#4FC3F7", 0, 0.19, 0.45); } if (r.ways.leak === "drip") { k.ball(0.55, "#8A6B3B", 0.4, 2.0, -0.02, { sz: 0.02, sy: 0.6 }); k.ball(0.32, "#6F5128", 0.5, 2.02, -0.005, { sz: 0.02, sy: 0.6 }); } if (r.ways.leak === "painted") k.box(1.05, 0.85, 0.02, "#F3F0E2", 0.34, 2.0, 0.0); if (r.ways.leak === "dry") { k.torus(0.085, 0.03, "#FFC107", 0, 2.42, 0.28, { ry: Math.PI / 2 }, Math.PI * 2, 14); k.box(1.0, 0.7, 0.015, "#E8E3CF", 0.34, 1.9, 0.0); } on_("leak", k.build("Leak"), DRIP, Z0 + 0.03, 0, 0); }
    // the wires
    off("wires"); if (r.ways.lights) { const k = new Kit(); k.box(0.46, 0.6, 0.06, "#90A4AE", 0, 0, 0); k.box(0.38, 0.5, 0.02, "#37474F", 0, 0, 0.035); ["#E53935", "#FDD835", "#43A047"].forEach((q, i) => { k.cyl(0.014, 0.014, 0.4, q, -0.12 + i * 0.12, r.ways.lights === "steady" ? 0 : -0.14, 0.06, { rz: r.ways.lights === "steady" ? 0 : (i - 1) * 0.7 + 0.4 }); k.ball(0.022, "#FFC107", -0.12 + i * 0.12, 0.17, 0.06); }); if (r.ways.lights !== "steady") k.box(0.4, 0.55, 0.03, "#B0BEC5", 0.42, -0.06, 0.1, { ry: -0.9, rz: 0.1 }); on_("wires", k.build("Wires"), -2.2, Z0 + 0.06, 0, 1.5); }
    // the tub, Shirley, the bathroom
    off("tub"); off("fish"); off("sig"); off("bt"); const t = r.ways.tub; if (t) { if (t !== "tubout") { const x = d.tubAt ? d.tubAt[0] : -5.15, z = d.tubAt ? d.tubAt[1] : 0.75; on_("tub", T.tub({ water: !r.pond && t !== "board" ? 1 : 0, board: t === "board" }), x, z, 0, 0, [0.95, 1.75]); if (!r.pond && t === "tubin") on_("fish", T.carp(), x, z, 0, 0.62); const B = board(0.78, 0.3, 256, (g, w, h) => { g.fillStyle = "#FFF59D"; g.fillRect(0, 0, w, h); g.fillStyle = "#B71C1C"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${h * 0.36}px Fredoka, Arial`; g.fillText(SHIRLEY.sign[0], w / 2, h * 0.36, w * 0.94); g.font = `600 ${h * 0.24}px Fredoka, Arial`; g.fillText(SHIRLEY.sign[1], w / 2, h * 0.76, w * 0.94); }); if (!r.pond) on_("sig", B, x, z + 0.83, 0, 0.42); const k = new Kit(); k.box(0.86, 0.05, 0.4, "#EF9A9A", 0, 0.74, 0); for (const s of [-1, 1]) k.box(0.05, 0.72, 0.05, "#8D6E63", s * 0.36, 0.36, 0.14); k.cyl(0.09, 0.07, 0.09, "#1E88E5", 0.1, 0.81, 0.1); on_("bt", k.build("BathTable"), BATH, Z0 + 0.12); } else { const g = T.tub({}); g.scale.setScalar(0.62); on_("tub", g, BATH, Z0 + 0.36, 0, 0.02); P.tub.rotation.y = Math.PI / 2; } }
    // the pigeon(s)
    for (let i = 0; i < 7; i++) off("bird" + i); off("house"); off("lease"); const p = r.ways.pigeon; if (p) { const n = p === "cousins" ? 7 : p === "pigeon" && d.birds ? d.birds : 1; for (let i = 0; i < n; i++) on_("bird" + i, T.pigeon(i), 4.35 + (i % 4) * 0.27, Z0 + 0.2 + (i > 3 ? 0.55 : 0), (i % 3 - 1) * 0.5, i > 3 ? 0 : p === "box" ? 1.13 : 1.06); if (p === "box") { on_("house", T.birdhouse(), 4.95, Z0 + 0.22, 0, 1.08); P.bird0.position.set(4.95, 1.12, Z0 + 0.45); P.bird0.scale.setScalar(0.85); } const L = new Kit(); L.box(0.26, 0.34, 0.01, "#FFFDF5", 0, 0, 0); for (let i = 0; i < 5; i++) L.box(0.18, 0.012, 0.004, "#90A4AE", 0, 0.08 - i * 0.045, 0.008); L.ball(0.035, "#C62828", 0.06, -0.12, 0.008, { sz: 0.2 }); if (p === "lease") L.box(0.14, 0.03, 0.004, "#1A237E", -0.03, -0.12, 0.008, { rz: 0.2 }); on_("lease", L.build("Lease"), 3.85, Z0 + 0.03, 0, 1.6); }
    // paint and things
    for (const [m, i] of [["living", 0], ["bed", 1], ["kitchen", 0]]) if (!d.painting) d.walls[m].redraw((g, w, h) => { oldWall(g, w, h, i); if (r.paint[m]) coat(g, w, h, r.paint[m][0], null, r.paint[m][1]); if (d.walls[m].over) d.walls[m].over(g, w, h); });
    for (const m of ["living", "bed", "kitchen"]) { const c0 = r.paint[m] && COLORS[r.paint[m][0]].c; d.bits[m].visible = !c0; if (c0) d.sides[m].M.color.set(c0); d.front[m].color.set(c0 || "#A79F82"); for (const [q, w, front] of d.sides[m].q) q.visible = !!c0 && (w === 9 || (front ? d.pw[w].front.on : d.pw[w].col.on)); }
    for (const s of SLOTS) { off("t" + s); const id = r.put[s]; if (!id) continue; const A = s === "table" && t && t !== "tubout" ? AT.tableIn : AT[s], z = T.SIZE[s]; if (s === "pic") on_("t" + s, T.thing(s, id), A[0], A[2], 0, A[1]); else on_("t" + s, T.thing(s, id), A[0], A[1], A[2], 0, z); }
    d.paper.redraw((g, w, h) => list(g, w, h, r)); d.light.color.set(r.put.lamp === "candles" ? "#FFB45E" : "#FFE2B0");
}

// ── 🛋️ something to sit on: a corner at a time ──
function things(rt) {
    const d = rt.data.w, r = d.r, at = { sofa: [-0.55, -1.05], pic: [-1.55, -1.75], lamp: [2.1, -1.55], bed: [5.35, -0.9], table: [-6.45, 0.35] };
    for (const s of SLOTS) d.hot({ id: "wrPut_" + s, x: at[s][0], z: at[s][1], r: 0.62, label: () => (r.put[s] ? `Change: ${THINGS[s].o[r.put[s]].name.toLowerCase()}` : THINGS[s].name), enabled: () => !d.carry, action: async q => {
        const ids = Object.keys(THINGS[s].o), i = await q.choose("Mrs. Flam, estate sales", r.put[s] ? "You don't like it? Nobody LIKES it. That's why it's for sale. What else?" : pick(["Somebody died, somebody moved, somebody came to their senses. What'll it be?", "I've got one of everything, sweetheart. Not two. One."]), ids.map(k => `${THINGS[s].o[k].name} · ${THINGS[s].o[k].n} 💰`).concat("‹ Not now"), { emoji: "🪑", color: "#8D6E63" });
        const k = ids[i]; if (!k || k === r.put[s] || !d.pay(THINGS[s].o[k].n)) return; r.put[s] = k; redo(rt); const o = d.parts["t" + s]; if (o) { o.position.y += 0.7; d.drop = { o, y: o.position.y - 0.7, v: 0 }; } d.done("things", null, 1, THINGS[s].o[k].name + ". " + pick(["It looks like it's always been here.", "It's holding the room together. So am I.", "Somebody's going to love it. Somebody ODD."]));
    } });
}

function tick(rt, dt) {
    const d = rt.data.w; if (!d) return; const r = d.r, P = d.parts, t = rt.t;
    DEF.noWalkOut = !!d.carry || (!!d.touring && !d.over);      // (her arms are full, or the house is: the doorway is where the dumpster is, not the way out)
    // the light does what the wires tell it
    const f = r.ways.lights === "flicker" ? (Math.sin(t * 2.3) + Math.sin(t * 5.1 + 1) > 1.25 || Math.sin(t * 31) > 0.93 ? 0.12 : 1) : 1; d.light.intensity = 6 * f; d.bulb.visible = f > 0.5 || !r.ways.lights; d.bulb.rotation.z = Math.sin(t * 1.3) * 0.06;
    if (r.ways.leak === "drip" && d.water) { if (!d.drops) d.drops = [0, 1].map(() => { const m = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.032, 8, 6)), rt.own(new THREE.MeshStandardMaterial({ color: "#6EC1EE", roughness: 0.05 }))); rt.add(m); return m; }); d.drops.forEach((m, i) => { const q = (t * 0.8 + i * 0.5) % 1; m.visible = true; m.position.set(DRIP, 2.36 - q * q * 2.15, Z0 + 0.47); if (q < (d["dq" + i] || 0) && Math.abs(rt.lulu.obj.position.x - DRIP) < 4) tone(520 - i * 90, 0.04, "sine", 0.035); d["dq" + i] = q; }); } else if (d.drops) for (const m of d.drops) m.visible = false;
    if (P.fish && !d.scoop) { P.fish.position.x = P.tub.position.x + Math.sin(t * 0.6) * 0.14; P.fish.position.z = P.tub.position.z + Math.cos(t * 0.6) * 0.42; P.fish.rotation.y = Math.atan2(Math.cos(t * 0.6) * 0.14, -Math.sin(t * 0.6) * 0.42) + Math.sin(t * 7) * 0.1; }
    for (let i = 0; i < 7; i++) if (P["bird" + i] && !d.fly) { const b = P["bird" + i]; b.rotation.x = Math.max(0, Math.sin(t * 1.7 + i * 2)) ** 6 * 0.5; b.rotation.y += Math.sin(t * 0.9 + i) * dt * 0.5; }
    if (d.drop) { const q = d.drop; q.v += 12 * dt; q.o.position.y -= q.v * dt; if (q.o.position.y <= q.y) { q.o.position.y = q.y; d.drop = null; tone(90, 0.16, "sine", 0.2, 60); rt.burst({ x: q.o.position.x, y: 0.1, z: q.o.position.z + 0.3 }, ["#D7CCC8", "#BCAAA4"], 10, 1.4, 0.06); } }
    if (d.tick) d.tick(dt); show.tick(rt, dt);
}
export const DEF = defineInterior({
    id: "wreckroom", name: "the wreck", short: "the house", emoji: "🏚️", title: "🏚️ THE WRECK", tagline: "", model: "homesKit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor",
    cam: { dist: 7.0, height: 5.2, lookY: 0.85, clampX: 5.4, open: { z1: 1.0 } }, walkSpeed: 3.6, build, tick, dispose(rt) { DEF.noWalkOut = false; show.over(rt); },
    needs: () => !!(CUR.o.friend || CUR.o.fix || S.mine[CUR.id]),
});
ctx.wrecks.debug.room = { CUR, enter, DEF, redo, AT, W, WALLX, get rt() { return ctx.interiors && window.__interiors ? window.__interiors.room : null; } };
void COST; void show;
