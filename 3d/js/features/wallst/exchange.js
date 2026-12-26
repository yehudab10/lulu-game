// features/wallst/exchange.js — 🔔 THE GELT STREET EXCHANGE: the walk-in trading floor (an interior, box-built + baked like
// Kumquat's rooms). Booths in their colours, traders in coloured jackets who shout and wave by the hour (homes' instanced
// rig: ~5 draws a body type), THE BELL at the open and the close on the world's hour (clock.js: every friend hears the same
// bell), THE BIG BOARD showing ctx.stocks's real tickers (a PRACTICE board until ci/stocks is on), the ticker tape running
// round the wall, paper piling up on the floor through the day (swept at night), the visitors' gallery with Mrs. Edelstein.
// Shabbos / Yom Tov: the floor is dark and empty, the board says so. More business on the floor: ctx.wallst.addDesk("exchange", …).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { defineInterior, pool } from "../interiors/engine.js";
import { drawLines, tone } from "../interiors/fx.js";
import { SHARED } from "../together/rooms.js";
import { kit, shell, sign, redraw, crowd, standPose, _m, _v, _s, q3 } from "./kit.js";
import { LodCrowd } from "../homes/rig.js";
import { bell, busy, board, inWords, isShut } from "./clock.js";
import { ROOMS, NAMES, JACKETS, L, MKT } from "./data.js";
import { whoIs, lineFor } from "./who.js";
import { runHooks } from "./hooks.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const GREEN = "#2e7d32", INK = "#1f2a26", BRASS = "#c9a227";
/** The big board: standing on brass legs in the middle of the floor, facing the door (the whole board reads from the
 *  doorway on a phone — the room camera looks down, so a board up high was a dark strip at the top of the picture). */
export const BOARD = { w: 9, h: 2.3, y: 1.7, z: -1.6 };
export const EX = { W: 26, D: 22, H: 10, galleryY: 3.6, paper: 140, far: 9, lod: 12.5 };
kit("wallst_exchangekit", EX.D);
SHARED[ROOMS.exchange] = () => "wallst";

/** The booths (room-local): each a colour, a ring of traders round it. */
export const BOOTHS = [
    { x: -7, z: -2.5, c: 0 }, { x: 7, z: -2.5, c: 1 }, { x: -5.5, z: 5, c: 2 }, { x: 5.5, z: 5, c: 3 }, { x: 0, z: 6.5, c: 4 },
];
const TRADERS = [];
BOOTHS.forEach((b, bi) => { for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + bi; TRADERS.push({ b: bi, x: b.x + Math.sin(a) * 2.35, z: b.z + Math.cos(a) * 2.35, ry: k % 2 ? a : a + Math.PI, look: (k + bi) % 3 ? "man" : "woman", i: TRADERS.length, seed: ((TRADERS.length * 2654435761) >>> 0) / 4294967296 }); } });
/** The gallery's tour group + the phone clerks (crowd figures too; they're there whenever the floor is open to visitors). */
const EXTRAS = [
    { x: 11.4, z: 0.4, ry: -Math.PI / 2, y: 3.62, look: "man", top: "#26a69a", gal: true }, { x: 11.5, z: 2.6, ry: -Math.PI / 2, y: 3.62, look: "woman", top: "#ef9a9a", gal: true },
    { x: 11.6, z: 4.4, ry: -Math.PI / 2 - 0.3, y: 3.62, look: "man", top: "#ffb74d", gal: true }, { x: -9.5, z: -8.3, ry: Math.PI, look: "woman", top: JACKETS[5] }, { x: -11.2, z: -8.3, ry: Math.PI, look: "man", top: JACKETS[6] },
].map((e, i) => Object.assign(e, { i, cols: { top: new THREE.Color(e.top), bot: new THREE.Color("#37474f"), hair: new THREE.Color(["#3e2723", "#bdbdbd", "#212121"][i % 3]) } }));
// (her way in, down the middle: nobody stands in the aisle by the door)
for (let i = TRADERS.length - 1; i >= 0; i--) { const t = TRADERS[i]; if (Math.abs(t.x) < 1.2 && t.z < -3) TRADERS.splice(i, 1); }

/** The big board's art: a black board, amber letters, green up / red down; a PRACTICE banner until ci/stocks is on. */
/** A company's name in whole words, as many as there is room for ("Gold Star", not "Gold Star Beha"). */
export const whole = (n, max = 16) => { const W = String(n).split(" "); while (W.length > 1 && W.join(" ").length > max) { W.pop(); while (W.length > 1 && /^\W+$/.test(W[W.length - 1])) W.pop(); } return W.join(" "); };
export function boardArt(g, w, h, B, b) {
    g.fillStyle = "#0d1110"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#1a2320"; g.fillRect(0, 0, w, h * 0.16);
    drawLines(g, "THE GELT STREET EXCHANGE", w * 0.3, h * 0.08, h * 0.08, "#ffcc66");
    const state = b.phase === "shut" ? "CLOSED · SHABBOS / YOM TOV" : b.open ? "● MARKET OPEN" : b.phase === "pre" ? `OPENS ${inWords(b.inH).toUpperCase()}` : "MARKET CLOSED";
    drawLines(g, state, w * 0.8, h * 0.08, h * 0.06, b.open ? "#7cff8a" : "#ff8a80");
    if (b.phase === "shut") { drawLines(g, "THE MONEY IS RESTING", w / 2, h * 0.55, h * 0.1, "#ffcc66"); return; }
    const rows = B.rows.slice(0, 12), cols = rows.length > 6 ? 2 : 1, per = Math.ceil(rows.length / cols);
    g.textBaseline = "middle";
    rows.forEach((r, i) => {
        const c = Math.floor(i / per), k = i % per, x0 = w * (0.04 + c * 0.5), y = h * (0.56 - (per - 1) * 0.0575 + k * 0.115), up = r.chg >= 0, fs = h * 0.085;
        g.font = `700 ${fs}px "Courier New", monospace`; g.textAlign = "left"; g.fillStyle = "#ffcc66"; g.fillText(r.sym, x0, y);
        g.font = `500 ${fs * 0.62}px Fredoka, Arial`; g.fillStyle = "#b0bec5"; g.fillText(whole(r.name), x0 + w * 0.11, y, w * 0.155);
        g.font = `700 ${fs}px "Courier New", monospace`; g.textAlign = "right"; g.fillStyle = "#ffffff"; g.fillText(r.price.toFixed(2), x0 + w * 0.36, y);
        g.fillStyle = up ? "#7cff8a" : "#ff6e6e"; g.fillText(`${up ? "▲" : "▼"}${Math.abs(r.chg).toFixed(1)}%`, x0 + w * 0.46, y);
    });
    g.textAlign = "center";
    drawLines(g, B.live ? L.notAdvice : "PRACTICE BOARD · THE REAL ONE IS COMING · " + L.notAdvice, w / 2, h * 0.95, h * 0.035, B.live ? "#78909c" : "#ffab40");
}
/** The ticker tape's art (one long strip; the mesh itself slides, round and round). */
function tapeArt(g, w, h, B) {
    g.fillStyle = "#101614"; g.fillRect(0, 0, w, h);
    g.font = `700 ${h * 0.62}px "Courier New", monospace`; g.textBaseline = "middle"; g.textAlign = "left";
    let x = 10;
    for (let rep = 0; rep < 3 && x < w; rep++) for (const r of B.rows) {
        const s = `${r.sym} ${r.price.toFixed(2)} ${r.chg >= 0 ? "▲" : "▼"}${Math.abs(r.chg).toFixed(1)}   `;
        g.fillStyle = r.chg >= 0 ? "#7cff8a" : "#ff6e6e"; g.fillText(s, x, h / 2); x += g.measureText(s).width;
        if (x > w) break;
    }
}

/** The posts' crowns: one canvas (a band a post: its number + its rows), one merged cylinder mesh (emissive). */
function crownArt(g, w, h, B) {
    const band = h / BOOTHS.length;
    BOOTHS.forEach((bo, k) => {
        const y0 = k * band; g.fillStyle = "#0d1110"; g.fillRect(0, y0, w, band);
        g.fillStyle = JACKETS[bo.c]; g.fillRect(0, y0, w, band * 0.16); g.fillRect(0, y0 + band * 0.84, w, band * 0.16);
        g.font = `700 ${band * 0.42}px "Courier New", monospace`; g.textBaseline = "middle"; g.textAlign = "left";
        let x = 6; const rows = B.rows.length ? B.rows : [];
        for (let rep = 0; x < w && rep < 4; rep++) {
            g.fillStyle = "#ffcc66"; const tag = `POST ${k + 1}   `; g.fillText(tag, x, y0 + band / 2); x += g.measureText(tag).width;
            for (let i = 0; i < 3 && rows.length; i++) { const r = rows[(k * 3 + i + rep) % rows.length], t = `${r.sym} ${r.price.toFixed(2)} ${r.chg >= 0 ? "▲" : "▼"}  `; g.fillStyle = r.chg >= 0 ? "#7cff8a" : "#ff6e6e"; g.fillText(t, x, y0 + band / 2); x += g.measureText(t).width; }
        }
    });
}
function crowns(rt) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 64 * BOOTHS.length;
    const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
    const geos = BOOTHS.map((bo, k) => {
        const g = new THREE.CylinderGeometry(1.29, 1.29, 0.76, 24, 1, true); g.translate(bo.x, 3.5, bo.z);
        const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (k + 1 - uv.getY(i)) / BOOTHS.length);
        return g;
    });
    const geo = rt.own(mergeGeometries(geos, false)); for (const g of geos) g.dispose();
    const m = new THREE.Mesh(geo, rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide })));
    m.name = "PostScreens"; rt.add(m);
    const api = { canvas: c, mesh: m, draw: B => { const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); crownArt(g, c.width, c.height, B); tex.needsUpdate = true; } };
    api.draw(board());
    return api;
}
function buildExchange(rt) {
    const { W, D, H } = EX, S = shell(rt, { W, D, H, floor: ["#f1ece2", "#cdbfa6"], checker: "#ddd3c1", wall: "#f4ecdc", side: "#efe6d2", front: "#e3d8c0", frontGlass: false, strips: false, shine: true, tileM: 2.4 });
    // the pillars along both walls + the coffered ceiling beams (the old hall's bones)
    S.group("pillars");
    for (let z = -D / 2 + 2; z < D / 2 - 1; z += 4) for (const x of [-W / 2 + 0.4, W / 2 - 0.4]) { S.box("#e3d8c0", x - 0.4, x + 0.4, 0, H, z - 0.4, z + 0.4); S.box(BRASS, x - 0.45, x + 0.45, H - 0.9, H - 0.7, z - 0.45, z + 0.45); }
    for (let x = -W / 2 + 3; x < W / 2; x += 4.3) S.box("#ddd2ba", x - 0.25, x + 0.25, H - 0.5, H, -D / 2, D / 2);
    // the trading posts: a cream counter with a brass rail, phones + paper stacks on top, a pole, a crown of glowing screens
    // (the crowns are ONE merged mesh with the posts' ticker canvas: each post its number + its colour band — post.js below)
    S.group("booths");
    for (const b of BOOTHS) {
        const c = JACKETS[b.c];
        S.cyl("#efe6d2", b.x, b.z, 1.6, 1.7, 0, 1.0, 20); S.cyl(c, b.x, b.z, 1.72, 1.72, 0.12, 0.3, 20); S.cyl("#c9a227", b.x, b.z, 1.78, 1.78, 1.0, 1.08, 20);
        S.cyl("#c9a227", b.x, b.z, 1.95, 1.95, 0.0, 0.06, 20);
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3, px = b.x + Math.sin(a) * 1.35, pz = b.z + Math.cos(a) * 1.35; if (k % 2) S.box("#212121", px - 0.12, px + 0.12, 1.08, 1.16, pz - 0.09, pz + 0.09); else S.box("#fafafa", px - 0.15, px + 0.15, 1.08, 1.08 + 0.05 + (k % 3) * 0.04, pz - 0.11, pz + 0.11); }
        S.cyl("#c9a227", b.x, b.z, 0.1, 0.1, 1.08, 3.1, 8);
        S.cyl("#263238", b.x, b.z, 1.3, 1.3, 3.05, 3.12, 16); S.cyl(c, b.x, b.z, 1.32, 1.32, 3.88, 3.98, 16);
        S.col("booth" + b.x + b.z, b.x - 1.8, b.x + 1.8, b.z - 1.8, b.z + 1.8);
    }
    // the light: a long skylight down the middle + tall windows on both walls (daylight, warm)
    { const day = S.M("#fff7e0", { emissive: "#fff3d0", emissiveIntensity: 0.9, roughness: 1 });
      S.box(day, -3.2, 3.2, H - 0.06, H - 0.02, -D / 2 + 2, D / 2 - 2, true);
      for (let z = -D / 2 + 4; z < D / 2 - 2; z += 4) { S.box(day, -W / 2 + 0.02, -W / 2 + 0.06, 4.6, H - 1.4, z - 0.9, z + 0.9, true); if (z > -6 && z < 6) continue; S.box(day, W / 2 - 0.06, W / 2 - 0.02, 4.6, H - 1.4, z - 0.9, z + 0.9, true); } }
    // the bell balcony (back left): a ledge, a brass rail, the lectern; the bell hangs over it (its own group: it swings)
    S.group("balcony");
    S.box("#d8cdb6", -W / 2, -6, 3.2, 3.5, D / 2 - 2.4, D / 2); S.box(BRASS, -W / 2, -6, 3.5, 3.58, D / 2 - 2.45, D / 2 - 2.35);
    S.box(BRASS, -6.05, -5.95, 3.5, 4.5, D / 2 - 2.4, D / 2); S.box(BRASS, -W / 2, -6, 4.45, 4.55, D / 2 - 2.45, D / 2 - 2.35);
    S.box("#5d4037", -9.0, -8.0, 3.5, 4.6, D / 2 - 2.0, D / 2 - 1.5);
    { const g = new THREE.Group(); g.position.set(-8.5, 6.2, D / 2 - 0.9);
      const brass = S.M(BRASS, { metalness: 0.7, roughness: 0.3 });
      const cup = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.28, 0.6, 0.75, 20, 1, true)), brass); cup.position.y = -0.55; cup.material.side = THREE.DoubleSide; g.add(cup);
      const top = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.29, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), brass); top.position.y = -0.18; g.add(top);
      const clap = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.12, 10, 8)), S.M("#5d4037")); clap.position.y = -0.85; g.add(clap);
      const yoke = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.9, 0.12, 0.12)), S.M("#3e2723")); g.add(yoke);
      g.name = "TheBell"; rt.add(g); rt.data.bell = g; }
    // the visitors' gallery (the right wall, up high): a floor on posts, a glass rail, steps at the front corner
    S.group("gallery");
    const GY = EX.galleryY, gx0 = W / 2 - 3.0;
    S.box("#d8cdb6", gx0, W / 2, GY - 0.3, GY, -7, 7); S.box(BRASS, gx0 - 0.05, gx0 + 0.05, GY, GY + 1.0, -7, 7); S.box(BRASS, gx0 - 0.08, gx0 + 0.08, GY + 0.95, GY + 1.05, -7, 7);
    for (const z of [-6.5, -2, 2, 6.5]) { S.box("#e3d8c0", gx0 + 0.1, gx0 + 0.5, 0, GY - 0.3, z - 0.2, z + 0.2); S.col("gp" + z, gx0 + 0.05, gx0 + 0.55, z - 0.25, z + 0.25); }
    for (let k = 0; k < 9; k++) { const z = -7.2 - k * 0.38; S.box("#cbbfa5", gx0 + 0.3, W / 2, 0, (k + 1) * GY / 9, z - 0.19, z + 0.19); }
    S.col("stairs", gx0 + 0.2, W / 2, -10.6, -7.0);
    const glass = rt.own(new THREE.MeshStandardMaterial({ color: "#d7eef7", transparent: true, opacity: 0.25, depthWrite: false, roughness: 0.1 }));
    S.box(glass, gx0 - 0.02, gx0 + 0.02, GY + 0.05, GY + 0.95, -7, 7, true);
    // the floor's front: a long counter of phones by the door (the clerks' window)
    S.group("clerks");
    S.box("#5d4037", -W / 2 + 0.6, -6, 0, 1.0, -D / 2 + 1.4, -D / 2 + 2.1); S.box("#3e2723", -W / 2 + 0.5, -5.9, 1.0, 1.06, -D / 2 + 1.3, -D / 2 + 2.2);
    for (let x = -11.5; x < -6.5; x += 1.2) S.box("#212121", x - 0.15, x + 0.15, 1.06, 1.2, -D / 2 + 1.6, -D / 2 + 1.9);
    S.col("clerks", -W / 2, -5.9, -D / 2 + 1.2, -D / 2 + 2.3);
    rt.pointLight("floor", "#fff6e6", 11, 26).position.set(0, H - 2, -2);
    rt.pointLight("floor2", "#fff1d6", 8, 22).position.set(0, H - 2, 6);
    rt.pointLight("board", "#ffe9c4", 4, 14).position.set(0, 7.2, -3);
    S.bake();
    rt.data.crowns = crowns(rt);
    // the big board + the ticker tape (one long strip that slides round: something on the floor always moves)
    rt.data.B = board(); rt.data.b = bell();
    { const fr = S.M("#2b2118"), br = S.M("#c9a227", { metalness: 0.6, roughness: 0.35 }), z = BOARD.z, y0 = BOARD.y - BOARD.h / 2;
      for (const x of [-BOARD.w / 2 + 0.5, BOARD.w / 2 - 0.5]) { S.box(br, x - 0.09, x + 0.09, 0, y0, z + 0.05, z + 0.23, true); S.box(br, x - 0.4, x + 0.4, 0, 0.08, z - 0.3, z + 0.55, true); }
      S.box(fr, -BOARD.w / 2 - 0.2, BOARD.w / 2 + 0.2, y0 - 0.2, BOARD.y + BOARD.h / 2 + 0.2, z + 0.02, z + 0.24, true);
      S.box(br, -BOARD.w / 2 - 0.25, BOARD.w / 2 + 0.25, BOARD.y + BOARD.h / 2 + 0.2, BOARD.y + BOARD.h / 2 + 0.32, z - 0.02, z + 0.28, true);
      S.col("bigboard", -BOARD.w / 2 + 0.1, BOARD.w / 2 - 0.1, z - 0.35, z + 0.6); }
    rt.data.board = sign(rt, BOARD.w, BOARD.h, 0, BOARD.y, BOARD.z, Math.PI, (g, w, h) => boardArt(g, w, h, rt.data.B, rt.data.b), false, 1024);
    rt.data.boardKey = rt.data.B.key + rt.data.b.phase;
    rt.data.tape = sign(rt, 52, 0.6, 0, 4.6, D / 2 - 0.1, Math.PI, (g, w, h) => tapeArt(g, w, h, rt.data.B), false, 2048);
    rt.data.tape.mesh.name = "TickerTape";
    sign(rt, 3.4, 1.0, -8.5, 5.0, D / 2 - 0.1, Math.PI, (g, w, h) => { g.fillStyle = "#3e2723"; g.fillRect(0, 0, w, h); drawLines(g, "THE BELL", w / 2, h * 0.36, h * 0.3, "#ffcc66"); drawLines(g, "OPEN 9 · CLOSE 5", w / 2, h * 0.75, h * 0.18, "#ffffff"); });
    sign(rt, 3.2, 1.2, W / 2 - 0.1, 5.6, 0, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); drawLines(g, "VISITORS' GALLERY", w / 2, h * 0.34, h * 0.2, INK); drawLines(g, "please do not shout numbers", w / 2, h * 0.7, h * 0.13, "#8d6e63"); });
    sign(rt, 4.6, 0.8, -W / 2 + 0.1, 2.0, -7.6, Math.PI / 2, (g, w, h) => { g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, w, h); drawLines(g, L.notAdvice, w / 2, h / 2, h * 0.2, "#b71c1c", { maxW: w * 0.94 }); });
    // the paper on the floor (one instanced draw: how much shows follows the day)
    { const geo = rt.own(new THREE.PlaneGeometry(0.22, 0.28)); geo.rotateX(-Math.PI / 2);
      const im = new THREE.InstancedMesh(geo, rt.own(new THREE.MeshStandardMaterial({ color: "#f5f1e6", roughness: 0.9, side: THREE.DoubleSide })), EX.paper);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
      for (let i = 0; i < EX.paper; i++) { const a = (((i + 1) * 2654435761) >>> 0) / 4294967296, b = (((i + 7) * 40503) % 1000) / 1000; v.set((a - 0.5) * (W - 4), 0.012 + i * 0.00005, (b - 0.5) * (D - 5) + 0.6); q.setFromEuler(e.set(0, a * 9, 0)); m.compose(v, q, s); im.setMatrixAt(i, m); }
      im.count = 0; im.name = "FloorPaper"; im.receiveShadow = true; rt.add(im); rt.data.paper = im; }
    // the people: Mr. Klinger at the bell, the gallery guide + visitors up top, a runner by the clerks' window
    rt.person("klinger", "npcMan", { x: -8.5, z: D / 2 - 1.2, ry: Math.PI }, { name: L.bellMan, y: 3.5, colors: { Top: "#3e2723", Bottom: "#212121", Hair: "#bdbdbd" } });
    rt.person("guard", "npcMan", { x: 4.6, z: -D / 2 + 4.6, ry: -Math.PI / 2 }, { name: "Zalman (the floor guard)", colors: { Top: "#263238", Bottom: "#212121", Hair: "#5d4037" } });
    rt.person("guide", "npcWoman", { x: W / 2 - 1.4, z: -5.6, ry: -Math.PI / 2 }, { name: L.guide, collide: false, y: EX.galleryY, colors: { Top: "#6a1b9a", Bottom: "#37474f" } });
    // (the tour group up in the gallery + the clerks at the phones are crowd figures: they lean on the rail and point)
    rt.data.galleryAt = new THREE.Object3D(); rt.data.galleryAt.position.set(W / 2 - 1.6, EX.galleryY + 1.9, 1.5); rt.set.add(rt.data.galleryAt);
    rt.every(9, 15, r2 => { if (!r2.busy && !isShut()) r2.bubble(pick(["*click* Got the shouting man.", "Which one is the money?", "In my day we just put it under the mattress.", "Is it always this loud? It's always this loud."]), r2.data.galleryAt, 2.4); });
    // the traders (instanced): up to every one of them at the open
    // (near her camera: the full figure; past EX.far the thin far figure; past EX.lod homes' 70-triangle crowd figure — one draw)
    rt.data.rigs = crowd(rt, TRADERS.length + EXTRAS.length, "wallst-floor");
    rt.data.lod = new LodCrowd(TRADERS.length, { fine: true }); rt.add(rt.data.lod.im);
    rt.data.cols = TRADERS.map(t => ({ top: new THREE.Color(JACKETS[BOOTHS[t.b].c]), bot: new THREE.Color(t.i % 2 ? "#263238" : "#37474f"), hair: new THREE.Color(["#3e2723", "#212121", "#8d6e63", "#bdbdbd"][t.i % 4]) }));
    rt.data.shout = 0; rt.data.swing = 0; rt.data.lastRing = null; rt.data.tapeX = 0;
    // ✋ what's here
    rt.hot({ id: "board", x: 0, z: BOARD.z - 2.2, r: 1.6, label: "📈 Read the big board", action: r2 => readBoard(r2) });
    rt.hot({ id: "bell", x: -8.5, z: 6.4, r: 1.5, who: "klinger", label: "🔔 Ask about the bell", action: r2 => askBell(r2) });
    rt.hot({ id: "gallery", x: W / 2 - 1.6, z: -7.2, r: 1.6,          // (at the foot of the steps; it was under the top one, and only the side wall offered it)
        label: "🔭 Go up to the visitors' gallery", action: r2 => askGuide(r2) });
    rt.hot({ id: "guard", x: 3.5, z: -D / 2 + 4.6, r: 1.2, who: "guard", label: "🛂 Talk to the floor guard", action: r2 => r2.say("Zalman (the floor guard)", lineFor({ mayor: ["Madam Mayor! Walk anywhere you like. Just don't buy anything — the Shmooze is watching."], ceo: ["Morning, boss. Mind the paper, it's slippery when it's bad news."], crook: ["I've got my eye on you. I've got BOTH eyes on you."], any: ["Visitors up to the gallery, traders on the floor. You? Stand by the wall and look impressed.", "No running on the floor. Except when the bell rings. Then EVERYBODY runs."] }), { emoji: "🛂", color: "#263238", person: r2.byId.guard }) });
    rt.hot({ id: "booth", x: -7, z: -0.4, r: 1.2, label: "🗣️ Listen at a booth", action: r2 => r2.say("a trader in a blue jacket", bell().open ? pick(L.shouts) : pick(L.after), { emoji: "🗣️", color: JACKETS[0] }) });
    const nextPaper = pool(L.paper);
    rt.hot({ id: "paper", x: 3.5, z: -5.5, r: 1.2, label: "🧾 Pick up a trade slip", enabled: () => (rt.data.paper && rt.data.paper.count > 10), action: r2 => r2.say("", nextPaper(), { emoji: "🧾", color: "#8d6e63" }) });
    runHooks("exchange", rt);
}
function readBoard(rt) {
    const B = board(), b = bell();
    if (b.phase === "shut") return rt.say("", "The board is dark. One line glows: THE MONEY IS RESTING.", { emoji: "📈", color: GREEN });
    const top = B.rows.slice().sort((a, c) => c.chg - a.chg)[0], low = B.rows.slice().sort((a, c) => a.chg - c.chg)[0];
    const head = B.live ? "" : "(A practice board — the real prices aren't up yet.) ";
    return rt.say("", `${head}${top.name} is up ${Math.abs(top.chg).toFixed(1)}%. ${low.name} is ${low.chg < 0 ? "down" : "up"} ${Math.abs(low.chg).toFixed(1)}%. Somebody near the board is crying, somebody is dancing.`, { emoji: "📈", color: GREEN });
}
async function askBell(rt) {
    const o = rt.byId.klinger, S = { emoji: "🔔", color: BRASS, person: o }, b = bell();
    const hi = lineFor({ mayor: ["Madam Mayor! You want to ring it? You can't. But I'll let you LOOK at it."], ceo: ["A CEO on my floor! Your stock went up when you walked in. Or down. I wasn't watching."], crook: ["I know you. Keep your hands where the bell can see them."], any: ["Klinger. I ring the bell. Forty years. Never missed. Once I sneezed."] });
    rt.camFn = bellLens; S.framed = true;
    try { return await bellTalk(rt, hi, b, S); } finally { if (rt.camFn === bellLens) rt.camFn = null; }
}
/** He stands on his balcony, above any picture a talk makes (and from below the bell hangs in front of his face): from its side, at his height. */
function bellLens(rt) {
    const c = rt.set.camera, o = rt.byId.klinger.p.obj.position, up = c.aspect < 1, f = up ? 58 : 50;
    c.position.set(o.x + 3.3, o.y + 1.9, o.z - 4); c.lookAt(o.x - 0.2, o.y + (up ? 0.1 : 0.7), o.z);
    if (c.fov !== f) { c.fov = f; c.updateProjectionMatrix(); } return true;
}
async function bellTalk(rt, hi, b, S) {
    const i = await rt.choose(L.bellMan, hi, ["🔔 When's the bell?", "🙋 Can I ring it?", "Not now"], S);
    if (i === 0) return rt.say(L.bellMan, b.phase === "shut" ? "Not today. Today even the bell rests." : b.open ? `Close is ${inWords(b.inH)}. At five o'clock — DING — and three hundred people stop shouting at once.` : `The open is ${inWords(b.inH)}. Nine o'clock — DING — and they're off.`, S);
    if (i === 1) return rt.say(L.bellMan, "Ring it? Kid, people pay a fortune to ring this bell. Companies on their big day. Not you. Not today. Maybe if you take a company public.", S);
    return null;
}
async function askGuide(rt) {
    const o = rt.byId.guide, S = { emoji: "🔭", color: "#6a1b9a", person: o };
    if (isShut()) return rt.say(L.guide, L.galleryShut, S);
    const i = await rt.choose(L.guide, "Up you come! Mind the steps. What would you like to know?", ["📈 What's going on down there?", "🔔 The bell", "💡 Is this advice?", "Not now"], S);
    if (i === 0) return rt.say(L.guide, pick(L.gallery.slice(0, 2)), S);
    if (i === 1) return rt.say(L.guide, L.gallery[2], S);
    if (i === 2) return rt.say(L.guide, L.gallery[3], S);
    return null;
}
/** The floor by the hour: the traders, the bell, the board, the tape, the paper. */
function tickExchange(rt, dt) {
    const b = bell(), t = rt.t || 0;
    rt.data.b = b;
    // THE BELL: it rings on the world's hour (the open, the close) — the same moment on every friend's screen
    if (b.ring && rt.data.lastRing !== b.ring + Math.floor(b.h)) {
        if (rt.data.lastRing !== null) { tone(b.ring === "open" ? 1320 : 990, 0.6, "sine", 0.09); setTimeout(() => tone(1320, 0.5, "sine", 0.07), 260); }
        rt.data.lastRing = b.ring + Math.floor(b.h); rt.data.swing = 4; rt.data.shout = b.ring === "open" ? 4 : 2.5;
        emit("wallst:bell", { ring: b.ring });
        const k = rt.byId.klinger;
        if (k && !rt.busy) rt.bubble(b.ring === "open" ? "DING DING DING! And they're OFF!" : "DING DING DING! Pencils down! PENCILS DOWN!", k.p.obj, 2.6);
    } else if (!b.ring && rt.data.lastRing === null) rt.data.lastRing = "";
    rt.data.swing = Math.max(0, rt.data.swing - dt); rt.data.shout = Math.max(0, rt.data.shout - dt);
    if (rt.data.bell) rt.data.bell.rotation.z = rt.data.swing > 0 ? Math.sin(t * 9) * 0.45 * Math.min(1, rt.data.swing) : Math.sin(t * 0.7) * 0.015;
    // the board: redraw only when what it shows changes (C's prices, the phase)
    if (((rt.data.bT = (rt.data.bT || 0) - dt)) <= 0) {
        rt.data.bT = 2;
        const B = board(), key = B.key + b.phase + (b.phase === "pre" ? Math.round(b.inH * 12) : "");
        if (key !== rt.data.boardKey) { rt.data.boardKey = key; rt.data.B = B; redraw(rt.data.board, (g, w, h) => boardArt(g, w, h, B, b)); redraw(rt.data.tape, (g, w, h) => tapeArt(g, w, h, B)); if (rt.data.crowns) rt.data.crowns.draw(B); }
    }
    // the tape slides (round and round; off the wall's ends it's behind the side walls)
    if (rt.data.tape) { rt.data.tapeX = (rt.data.tapeX + dt * (b.phase === "shut" ? 0 : 1.2)) % 26; rt.data.tape.mesh.position.x = 13 - rt.data.tapeX; }
    // the paper: piles up through the session, all of it after the close, swept by night
    if (rt.data.paper) { const k = b.phase === "open" || b.phase === "lunch" ? Math.min(1, (b.h - MKT.open) / (MKT.close - MKT.open)) : b.phase === "after" ? 1 : 0; const n = Math.round(k * EX.paper); if (rt.data.paper.count !== n) rt.data.paper.count = n; }
    // the traders: how many by the hour, waving hard at the bell
    const fill = busy(b), rigs = rt.data.rigs || {};
    for (const R of Object.values(rigs)) R.begin();
    const LOD = rt.data.lod; if (LOD) LOD.begin();
    const cam = rt.set && rt.set.camera && rt.set.camera.position;
    for (const tr of TRADERS) {
        if (tr.seed >= fill) continue;
        const R = rigs[tr.look] || rigs.man;
        if (!R) continue;
        const loud = b.open ? (rt.data.shout > 0 ? 1 : 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.8 + tr.i))) : b.phase === "lunch" ? 0.1 : 0;
        let x = tr.x, z = tr.z, ry = tr.ry, walk = 0;
        if (b.phase === "after" || b.phase === "pre") { const u = (t * 0.25 + tr.seed * 7) % 1; x = tr.x + Math.sin(tr.i) * u * 1.5; z = tr.z - u * 2.5; ry = Math.PI; walk = 0.8; }
        const dc = cam ? Math.hypot(cam.x - x, cam.z - z) : 0, far = dc > EX.far;
        if (LOD && dc > EX.lod) { _m.compose(_v.set(x, 0, z), q3(0, ry, 0), _s.set(1, 1, 1)); LOD.add(tr, rt.data.cols[tr.i], _m); continue; }
        standPose(R, tr, rt.data.cols[tr.i], x, z, ry, loud > 0.3 ? loud : 0, t + tr.i, walk, far);
    }
    // the visitors + the clerks: any day the street is open, in the light hours (pointing at the floor when it's loud)
    if (b.phase !== "shut" && b.phase !== "night") for (const e of EXTRAS) { const R = rigs[e.look] || rigs.man; if (R) standPose(R, e, e.cols, e.x, e.z, e.ry, e.gal && b.open ? 0.35 + 0.2 * Math.sin(t * 0.5 + e.i) : 0, t + e.i * 3, 0, true, e.y || 0.02); }
    for (const R of Object.values(rigs)) R.end();
    if (LOD) LOD.end();
    // a shout now and then from a booth (a bubble at a booth's crown, only while it's open)
    if (b.open && ((rt.data.sT = (rt.data.sT || 3) - dt)) <= 0) {
        rt.data.sT = 5 + Math.random() * 5;
        if (!rt.busy) { const bo = pick(BOOTHS); if (!rt.data.at) { rt.data.at = new THREE.Object3D(); rt.set.add(rt.data.at); } rt.data.at.position.set(bo.x, 2.6, bo.z); rt.bubble(b.phase === "lunch" ? pick(L.lunch) : pick(L.shouts), rt.data.at, 2.2); }
    }
}
defineInterior({
    id: ROOMS.exchange, name: NAMES.exchange, short: "the exchange", emoji: "🔔", title: "🔔 THE GELT STREET EXCHANGE", tagline: "the bell · the board · three hundred people shouting",
    model: "wallst_exchangekit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#efe7d6", ceil: 6.5,
    bounds: { x0: -EX.W / 2 + 0.35, x1: EX.W / 2 - 0.35, z0: -EX.D / 2 + 0.4, z1: EX.D / 2 - 0.35 },
    cam: { dist: 7, height: 4.3, lookY: 0.8 },
    build(rt) { buildExchange(rt); emit("wallst:enter", { room: ROOMS.exchange, who: whoIs() }); },
    tick(rt, dt) { tickExchange(rt, dt); },
    dispose(rt) { for (const R of Object.values(rt.data.rigs || {})) R.dispose(); rt.data.rigs = {}; if (rt.data.lod) { rt.data.lod.dispose(); rt.data.lod = null; } },
});
export const exchangeDebug = { BOOTHS, TRADERS, boardArt, BOARD };
