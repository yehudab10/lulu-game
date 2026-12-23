// features/broadway/house.js — 🎭 THE HOUSE: the lobby, a hundred and eighty red seats going down to the pit, two boxes, a balcony that is
// "closed for cleaning since 1961", the gold frame, the curtain, the lights, the people in the seats and the four in the pit.
// build(rt) → D = { curtain(k), lights(state), audience(…), … }. Everything here is still or a pure function of what it's given.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { flatSun } from "../interiors/roomkit.js";
import { crowd } from "../wallst/kit.js";
import { Bag, painted, glowTex, words, brush, own as owner, SERIF } from "./kit.js";
import { H, XS, ROWS, rowZ, floorAt, NAME } from "./data.js";

const RED = "#8E1626", DEEP = "#5A0E1B", GOLD = "#D9A93A", DGOLD = "#9A6F1E", WOOD = "#4A2A1B", CREAM = "#F1DFBF";
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
export const TUNE = { low: { people: 54, near: 20 }, medium: { people: 96, near: 34 }, high: { people: 140, near: 48 } };

/** The two masks over the stage: one kvetches, one says "nu?". */
function masks(g, w, h) {
    const face = (x, mood) => { g.fillStyle = "#F6D67A"; g.strokeStyle = "#6E4A10"; g.lineWidth = h * 0.03; g.beginPath(); g.moveTo(x - h * 0.3, h * 0.2); g.quadraticCurveTo(x, h * 0.08, x + h * 0.3, h * 0.2); g.quadraticCurveTo(x + h * 0.32, h * 0.75, x, h * 0.92); g.quadraticCurveTo(x - h * 0.32, h * 0.75, x - h * 0.3, h * 0.2); g.fill(); g.stroke();
        g.fillStyle = "#4A2C08"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * h * 0.13, h * 0.4, h * 0.07, h * (mood ? 0.05 : 0.035), 0, 0, 7); g.fill(); g.lineWidth = h * 0.035; g.beginPath(); g.moveTo(x + s * h * 0.05, h * (mood && s > 0 ? 0.24 : 0.31)); g.lineTo(x + s * h * 0.22, h * (mood ? (s > 0 ? 0.18 : 0.31) : 0.24)); g.stroke(); }
        g.lineWidth = h * 0.05; g.beginPath(); if (mood) { g.moveTo(x - h * 0.12, h * 0.66); g.quadraticCurveTo(x + h * 0.04, h * 0.7, x + h * 0.15, h * 0.58); } else g.arc(x, h * 0.8, h * 0.14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); };
    face(w * 0.32, false); face(w * 0.68, true);
}
function damask(g, w, h, a, b) { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = (x + (y % 2 ? 0.5 : 0)) * w / 4 + w / 8, cy = (y + 0.5) * h / 4, r = w / 11; g.beginPath(); g.moveTo(cx, cy - r); g.bezierCurveTo(cx + r, cy - r * 0.3, cx + r * 0.6, cy + r * 0.6, cx, cy + r); g.bezierCurveTo(cx - r * 0.6, cy + r * 0.6, cx - r, cy - r * 0.3, cx, cy - r); g.fill(); g.fillRect(cx - 1, cy + r, 2, r * 0.5); } }

export function buildHouse(rt, posters) {
    const own = owner(rt), D = { t: 0 }, W2 = H.W / 2, T = TUNE[tier()] || TUNE.medium;
    rt.bounds = { x0: -W2 + 0.4, x1: W2 - 0.4, z0: H.z0 + 0.5, z1: H.rail - 0.45 }; rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const lobby = D.lobby = new THREE.Group(), house = D.house = new THREE.Group(), stage = D.stage = new THREE.Group(); lobby.name = "SchmaltzLobby"; house.name = "SchmaltzHouse"; stage.name = "SchmaltzStage"; rt.add(lobby); rt.add(house); rt.add(stage);
    const wallTex = (a, b, rx, ry) => { const c = document.createElement("canvas"); c.width = c.height = 256; damask(c.getContext("2d"), 256, 256, a, b); const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); };
    const plane = (g, mat, w, h, x, y, z, ry, rx = 0) => { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, "YXZ"); g.add(m); return m; };

    // ── the lobby ──
    const B = new Bag(), L2 = new Bag(), halos = [], A0 = H.aisle, LD = H.zw - H.z0, lm = (H.z0 + H.zw) / 2;
    { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); g.fillStyle = "#F2E8D5"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#2B1B1E"; g.beginPath(); g.moveTo(64, 0); g.lineTo(128, 64); g.lineTo(64, 128); g.lineTo(0, 64); g.fill(); const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(H.W / 1.3, LD / 1.3); t.anisotropy = 4;
      plane(lobby, own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 })), H.W, LD, 0, 0, lm, 0, -Math.PI / 2); }
    const lw = wallTex("#7A1626", "#8E2434", 8, 2);
    plane(lobby, lw, LD, H.lobbyH, -W2, H.lobbyH / 2, lm, Math.PI / 2); plane(lobby, lw, LD, H.lobbyH, W2, H.lobbyH / 2, lm, -Math.PI / 2);
    B.box(CREAM, -W2, W2, H.lobbyH, H.lobbyH + 0.1, H.z0, H.zw);
    for (const s of [-1, 1]) { B.box(WOOD, s < 0 ? -W2 : W2 - 0.1, s < 0 ? -W2 + 0.1 : W2, 0, 1.0, H.z0, H.zw); B.box(GOLD, s < 0 ? -W2 : W2 - 0.13, s < 0 ? -W2 + 0.13 : W2, 1.0, 1.06, H.z0, H.zw); }
    // the street side: gold frames round glass, night behind it
    B.box(WOOD, -W2, W2, H.lobbyH - 1.0, H.lobbyH, H.z0 - 0.1, H.z0 + 0.1);
    for (let x = -W2; x <= W2 + 0.01; x += H.W / 8) if (Math.abs(x) > 1) B.box(GOLD, x - 0.06, x + 0.06, 0, H.lobbyH - 1, H.z0 - 0.08, H.z0 + 0.08);
    B.box(WOOD, -W2, -1.15, 0, 0.5, H.z0 - 0.08, H.z0 + 0.08).box(WOOD, 1.15, W2, 0, 0.5, H.z0 - 0.08, H.z0 + 0.08);
    const street = painted(own, H.W, H.lobbyH - 1, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#1b1440"); q.addColorStop(1, "#5a2a6e"); g.fillStyle = q; g.fillRect(0, 0, w, h); const c = ["#ff5fa2", "#ffd54f", "#40c4ff", "#69f0ae", "#ff8a65"]; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.25 + r() * 0.6; g.fillStyle = c[Math.floor(r() * 5)]; const a = 6 + r() * 60; g.fillRect(r() * w, r() * h * 0.75, a, a * (0.3 + r())); } g.globalAlpha = 1; }, { px: 1024, lit: false });
    street.position.set(0, (H.lobbyH - 1) / 2, H.z0 - 0.2); lobby.add(street);
    col("f1", -W2, -1.1, H.z0 - 1, H.z0 + 0.2); col("f2", 1.1, W2, H.z0 - 1, H.z0 + 0.2);
    // the box office: a gold window in the right wall's corner, one woman in it
    B.box(WOOD, W2 - 1.9, W2, 0, 1.12, -17.9, -14.7).box(GOLD, W2 - 1.98, W2, 1.12, 1.2, -17.98, -14.62).box(WOOD, W2 - 1.9, W2, 2.75, 3.5, -17.9, -14.7);
    for (const z of [-17.85, -14.75]) B.box(GOLD, W2 - 1.93, W2 - 1.78, 1.2, 2.75, z - 0.08, z + 0.08);
    for (let k = 1; k < 9; k++) B.cyl(GOLD, W2 - 1.85, 2.45, -17.85 + k * 0.344, 0.018, 0.6, { seg: 6 });
    col("office", W2 - 2.0, W2, -18, -14.6);
    const oS = painted(own, 2.9, 0.62, (g, w, h) => { g.fillStyle = "#2B0E14"; g.fillRect(0, 0, w, h); g.strokeStyle = GOLD; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12); words(g, "BOX OFFICE", w / 2, h * 0.4, w * 0.85, h * 0.46, "#FFD777"); words(g, "exact change. exact manners.", w / 2, h * 0.78, w * 0.7, h * 0.18, "#F1DFBF", { weight: 400 }); }, { lit: false });
    oS.position.set(W2 - 1.94, 3.12, -16.3); oS.rotation.y = -Math.PI / 2; lobby.add(oS);
    // the candy counter on the left, the loudest candy in New York
    B.box(WOOD, -W2, -W2 + 1.5, 0, 1.0, -17.6, -14.4).box("#E9D9B8", -W2, -W2 + 1.6, 1.0, 1.06, -17.7, -14.3); col("candy", -W2, -W2 + 1.6, -17.8, -14.2);
    { const cs = ["#E53935", "#FDD835", "#43A047", "#1E88E5", "#EC407A", "#FB8C00"]; for (let j = 0; j < 4; j++) { const z = -17.2 + j * 0.82; B.cyl("#CFE8EE", -W2 + 0.8, 1.32, z, 0.21, 0.5, { seg: 14 }).cyl(GOLD, -W2 + 0.8, 1.6, z, 0.22, 0.07, { seg: 14 }); for (let i = 0; i < 12; i++) B.ball(cs[(i + j) % 6], -W2 + 0.8 + Math.cos(i * 2.4) * 0.17, 1.14 + (i % 5) * 0.085, z + Math.sin(i * 2.4) * 0.17, 0.055, { seg: 6 }); } }
    const cS = painted(own, 2.9, 0.6, (g, w, h) => { g.fillStyle = "#F1DFBF"; g.fillRect(0, 0, w, h); words(g, "VERY LOUD CANDY", w / 2, h * 0.38, w * 0.9, h * 0.44, "#8E1626"); words(g, "please unwrap before the sad part", w / 2, h * 0.78, w * 0.8, h * 0.2, "#4A2A1B", { weight: 400 }); });
    cS.position.set(-W2 + 0.08, 2.55, -16); cS.rotation.y = Math.PI / 2; lobby.add(cS);
    // posters in gold frames + a red runner + a round sofa with a palm (a theater lobby has one; nobody sits on it)
    posters.forEach((p, i) => { const [x, y, z, ry] = [[-6.6, 1.95, H.zw - 0.12, Math.PI], [6.6, 1.95, H.zw - 0.12, Math.PI], [0, 1.95, H.zw - 0.12, Math.PI], [-W2 + 0.12, 1.95, -12.7, Math.PI / 2]][i] || [0, 2, 0, 0]; const m = painted(own, 1.35, 2.0, p, { px: 320 }); m.position.set(x, y, z); m.rotation.y = ry; lobby.add(m); const nx = Math.sin(ry), nz = Math.cos(ry); B.slab(GOLD, x - nx * 0.03, y, z - nz * 0.03, 1.53, 2.18, 0.05, 0, ry); });
    B.box("#7C1424", -1.3, 1.3, 0.004, 0.012, H.z0, H.zw);
    B.cyl(RED, 0, 0.25, -14.6, 1.05, 0.44, { seg: 24 }).cyl(DEEP, 0, 0.75, -14.6, 0.42, 0.7, { r2: 0.3, seg: 18 }).cyl(GOLD, 0, 1.12, -14.6, 0.33, 0.08, { seg: 18 });
    // (fronds: a rib that bends, leaves getting shorter to the tip)
    for (let k = 0; k < 9; k++) { const a = k * 0.698 + 0.2, L_ = 1.0 + (k % 3) * 0.16; let x = 0, y = 1.12, px = x, py = y; for (let j = 1; j <= 7; j++) { const u = j / 7, r = L_ * u, yy = 1.12 + 1.15 * u - 1.25 * u * u * (0.7 + (k % 3) * 0.12); const mx = (px + r) / 2, my = (py + yy) / 2, len = Math.hypot(r - px, yy - py), an = Math.atan2(yy - py, r - px); B.at(0, 0, -14.6, a); B.slab((j + k) % 2 ? "#2F8F3E" : "#3BA24C", mx, my, 0, len + 0.03, 0.02, 0.27 * Math.sin(Math.min(1, u * 1.5 + 0.25) * Math.PI * 0.62) * (1.25 - u * 0.9), 0, 0, an).slab("#7CC36B", mx, my + 0.012, 0, len + 0.02, 0.012, 0.03, 0, 0, an); px = r; py = yy; } } B.at();
    // ropes by the doors, brass wall lamps, and the wall of people who complained here
    for (const s of [-1, 1]) for (const k of [-1, 1]) { const x = s * A0 + k * 1.75; B.cyl(GOLD, x, 0.48, H.zw - 1.0, 0.03, 0.96, { seg: 10 }).cyl(GOLD, x, 0.03, H.zw - 1.0, 0.17, 0.06, { seg: 16 }).ball(GOLD, x, 1.0, H.zw - 1.0, 0.06, { seg: 10 }); for (let j = 0; j < 6; j++) { const u = (j + 0.5) / 6; B.slab(RED, x, 0.86 - 0.22 * Math.sin(u * Math.PI), H.zw - 1.0 + u * 0.9, 0.05, 0.05, 0.17, (u - 0.5) * 0.9); } }
    for (const [x, z, n] of [[-W2 + 0.18, -18.2, 1], [-W2 + 0.18, -13.9, 1], [W2 - 0.18, -13.9, -1], [-1.75, H.zw - 0.2, 0], [1.75, H.zw - 0.2, 0]]) { B.cyl(GOLD, x, 2.25, z, 0.05, 0.4, { seg: 8 }).ball(GOLD, x, 2.02, z, 0.08, { seg: 8 }); L2.ball("#FFE3A6", x + n * 0.05, 2.52, z - (n ? 0 : 0.05), 0.13, { sy: 1.2, seg: 10 }); halos.push([x + n * 0.12, 2.52, z - (n ? 0 : 0.12), n]); }
    { const w = painted(own, 2.6, 1.5, (g, w_, h_) => { g.fillStyle = "#3A1A12"; g.fillRect(0, 0, w_, h_); words(g, "THEY COMPLAINED HERE", w_ / 2, h_ * 0.11, w_ * 0.8, h_ * 0.11, "#FFD777"); const H3 = ["#5A3A22", "#BDBDBD", "#2B1B12", "#8D3B1D", "#E8E3DC", "#C98F45", "#101014", "#6B3A1E", "#9E9E9E", "#3B2314"]; for (let k = 0; k < 10; k++) { const x = w_ * (0.12 + (k % 5) * 0.19), y = h_ * (0.4 + Math.floor(k / 5) * 0.38), r = h_ * 0.11; g.fillStyle = "#D9A93A"; g.fillRect(x - r * 1.35, y - r * 1.45, r * 2.7, r * 2.9); g.fillStyle = ["#CFE3DF", "#E9D7C2", "#D5D3E8"][k % 3]; g.fillRect(x - r * 1.15, y - r * 1.25, r * 2.3, r * 2.5); g.fillStyle = H3[k]; g.beginPath(); g.arc(x, y - r * 0.18, r * 0.8, 0, 7); g.fill(); g.fillStyle = "#F0C39A"; g.beginPath(); g.ellipse(x, y, r * 0.62, r * 0.72, 0, 0, 7); g.fill(); g.fillStyle = ["#8E1626", "#1A237E", "#1B5E20", "#4A148C"][k % 4]; g.fillRect(x - r * 0.8, y + r * 0.72, r * 1.6, r * 0.52); g.fillStyle = "#2B1B1E"; g.beginPath(); g.arc(x - r * 0.24, y - r * 0.05, r * 0.08, 0, 7); g.arc(x + r * 0.24, y - r * 0.05, r * 0.08, 0, 7); g.fill(); g.strokeStyle = "#8E1626"; g.lineWidth = 3; g.beginPath(); g.arc(x, y + r * 0.5, r * 0.2, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } }, { px: 640 }); w.position.set(W2 - 0.12, 2.05, -12.6); w.rotation.y = -Math.PI / 2; lobby.add(w); B.box(GOLD, W2 - 0.1, W2 - 0.02, 1.24, 2.86, -13.96, -11.24); }
    col("sofa", -1.1, 1.1, -15.7, -13.5);
    // ── the wall between: two double doorways (at the aisles), curtains on them
    const zw = H.zw, A = H.aisle, dw = 1.05;
    for (const [x0, x1] of [[-W2, -A - dw], [-A + dw, A - dw], [A + dw, W2]]) { B.box("#6E1424", x0, x1, 0, H.lobbyH, zw - 0.08, zw + 0.02); col("zw" + x0, x0, x1, zw - 0.2, zw + 0.2); B.box(WOOD, x0, x1, 0, 1.0, zw - 0.12, zw - 0.08).box(GOLD, x0, x1, 1.0, 1.06, zw - 0.14, zw - 0.08); }
    B.box("#6E1424", -W2, W2, 2.7, H.lobbyH, zw - 0.08, zw + 0.02);
    for (const s of [-1, 1]) { for (const k of [-1, 1]) B.box(GOLD, s * A + k * dw - 0.09, s * A + k * dw + 0.09, 0, 2.78, zw - 0.15, zw + 0.1); B.box(GOLD, s * A - dw - 0.09, s * A + dw + 0.09, 2.62, 2.8, zw - 0.15, zw + 0.1); for (const k of [-1, 1]) for (let j = 0; j < 4; j++) B.cyl(j % 2 ? RED : DEEP, s * A + k * (dw - 0.1 - j * 0.09), 1.3, zw + 0.04 + (j % 2) * 0.04, 0.06, 2.6, { seg: 8 }); }
    D.doors = [-1, 1].map(s => { const id = "door" + s, c = { id, x0: s * A - dw, x1: s * A + dw, z0: zw - 0.2, z1: zw + 0.2, on: false }; rt.cols.push(c); return c; });
    // (…and the two swing doors she sees shut when she's late)
    D.leaves = []; { const mat = own(new THREE.MeshStandardMaterial({ color: "#6B2B1E", roughness: 0.6 })), g = own(new THREE.BoxGeometry(dw, 2.6, 0.07).translate(dw / 2, 1.3, 0)), pg = own(new THREE.CircleGeometry(0.17, 20)), pm = own(new THREE.MeshBasicMaterial({ color: "#FFD98A" })); for (const s of [-1, 1]) for (const k of [-1, 1]) { const p = new THREE.Group(), m = new THREE.Mesh(g, mat); if (k > 0) m.rotation.y = Math.PI; p.position.set(s * A + k * dw, 0, zw - 0.04); p.add(m); const o = new THREE.Mesh(pg, pm); o.position.set(-k * dw * 0.55, 1.65, -0.045); o.rotation.y = Math.PI; p.add(o); p.userData.k = k; lobby.add(p); D.leaves.push(p); } }
    const lampM = own(new THREE.MeshBasicMaterial({ color: "#FFE3A6" }));
    { const g = new THREE.Group(), R = new Bag(); R.ring(GOLD, 0, 0, 0, 1.0, 0.05, { rx: Math.PI / 2, seg: 28 }).ring(GOLD, 0, 0.32, 0, 0.55, 0.04, { rx: Math.PI / 2 }).cyl(GOLD, 0, 0.55, 0, 0.03, 0.9, { seg: 6 }); g.add(R.mesh(own, own(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.35 })))); const L = new Bag(); for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7; L.ball("#FFE3A6", Math.cos(a), 0.1, Math.sin(a), 0.075, { seg: 8 }); if (k % 2) L.ball("#FFF3D0", Math.cos(a) * 0.55, 0.42, Math.sin(a) * 0.55, 0.06, { seg: 8 }); } g.add(L.mesh(own, own(new THREE.MeshBasicMaterial({ vertexColors: true })))); g.position.set(0, H.lobbyH - 0.95, -14.6); lobby.add(g); D.chand = g; }
    lobby.add(B.mesh(own)); lobby.add(L2.mesh(own, own(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))));
    { const gm = own(new THREE.MeshBasicMaterial({ map: glowTex(own), color: "#FFC46B", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })), pg2 = own(new THREE.PlaneGeometry(1.5, 1.5)); for (const [x, y, z, n] of halos) { const m = new THREE.Mesh(pg2, gm); m.position.set(x, y, z); m.rotation.y = n ? n * Math.PI / 2 : Math.PI; lobby.add(m); } }

    // ── the house ──
    const S = new Bag(), n = 14, hz0 = zw + 0.02, HL = H.lip - hz0;
    // the sloping floor (one strip a metre and a bit), the aisles' carpet
    { const P = [], I = [], C = [], c = new THREE.Color("#3A2220"), N = []; const quad = (x0, x1, dy, cc) => { c.set(cc); for (let i = 0; i < n; i++) { const z0 = hz0 + HL * i / n, z1 = hz0 + HL * (i + 1) / n, b = P.length / 3, y0 = floorAt(0, z0) + dy, y1 = floorAt(0, z1) + dy; P.push(x0, y0, z0, x1, y0, z0, x1, y1, z1, x0, y1, z1); for (let k = 0; k < 4; k++) { N.push(0, 1, 0); C.push(c.r, c.g, c.b); } I.push(b, b + 2, b + 1, b, b + 3, b + 2); } };
      quad(-W2, W2, 0, "#3A2220"); for (const s of [-1, 1]) { quad(s * A - 0.72, s * A + 0.72, 0.012, "#7C1424"); quad(s * A - 0.72, s * A - 0.64, 0.018, "#B98A2C"); quad(s * A + 0.64, s * A + 0.72, 0.018, "#B98A2C"); } quad(-W2, W2, 0.001, "#3A2220");
      const g = own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); house.add(new THREE.Mesh(g, own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })))); }
    const hw = wallTex("#5E1220", "#741B2B", 9, 5), hy = (H.houseH - 1.6) / 2, hh = H.houseH + 1.6;
    plane(house, hw, HL + 1, hh, -W2, hy, (hz0 + H.lip) / 2, Math.PI / 2); plane(house, hw, HL + 1, hh, W2, hy, (hz0 + H.lip) / 2, -Math.PI / 2);
    S.box("#5E1220", -W2, W2, H.lobbyH, H.houseH, zw - 0.05, zw + 0.02);
    // the ceiling: a painted sky with a crack in it, in a gold ring
    { const c = painted(own, H.W, HL + 1, (g, w, h) => { g.fillStyle = "#3A1420"; g.fillRect(0, 0, w, h); const q = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h * 0.42); q.addColorStop(0, "#5D86C9"); q.addColorStop(1, "#27396F"); g.fillStyle = q; g.beginPath(); g.arc(w / 2, h / 2, h * 0.4, 0, 7); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke(); g.fillStyle = "#FFE7A6"; let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * h * 0.38; g.beginPath(); g.arc(w / 2 + Math.cos(a) * d, h / 2 + Math.sin(a) * d, 1 + r() * 2, 0, 7); g.fill(); } g.strokeStyle = "rgba(20,10,20,.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.56, h * 0.2); g.lineTo(w * 0.6, h * 0.34); g.lineTo(w * 0.57, h * 0.42); g.lineTo(w * 0.62, h * 0.55); g.stroke(); }, { double: false }); c.rotation.x = Math.PI / 2; c.position.set(0, H.houseH, (hz0 + H.lip) / 2); house.add(c); }
    // gold pilasters + lamps down the walls
    const lamps = new Bag();
    for (const s of [-1, 1]) for (const z of [-9.4, -6.2, -3.0]) { const x = s * (W2 - 0.08), y = floorAt(0, z); S.box(DGOLD, x - 0.14, x + 0.14, y, 6.9, z - 0.24, z + 0.24).box(GOLD, x - 0.2, x + 0.2, 6.9, 7.3, z - 0.36, z + 0.36); if (z !== -3.0) { S.box(GOLD, s * (W2 - 0.34) - 0.05, s * (W2 - 0.34) + 0.05, y + 2.2, y + 2.5, z - 1.65, z - 1.55); lamps.ball("#FFE0A0", s * (W2 - 0.36), y + 2.62, z - 1.6, 0.11, { seg: 8 }); } }
    S.box(DGOLD, -W2, -W2 + 0.16, 7.3, 7.5, hz0, H.lip).box(DGOLD, W2 - 0.16, W2, 7.3, 7.5, hz0, H.lip);
    // the balcony: closed. A sign, a rail, a ladder somebody forgot
    S.box("#4B1420", -W2, W2, 3.35, 3.6, zw, -6.3).box("#6E1424", -W2, W2, 3.35, 4.45, -6.32, -6.1).box(GOLD, -W2, W2, 4.42, 4.52, -6.36, -6.06).box(GOLD, -W2, W2, 3.3, 3.42, -6.36, -6.06);
    for (let x = -W2 + 1.2; x < W2; x += 2.4) S.ball(GOLD, x, 3.92, -6.08, 0.24, { sz: 0.35, seg: 10 });
    { const b = painted(own, 3.2, 0.5, (g, w, h) => { g.fillStyle = "#F1DFBF"; g.fillRect(0, 0, w, h); words(g, "BALCONY CLOSED FOR CLEANING (1961)", w / 2, h / 2, w * 0.92, h * 0.5, "#4A2A1B"); }); b.position.set(0, 3.92, -6.02); b.rotation.set(0, 0, 0.04); house.add(b); }
    // the boxes: gold tubs hanging on the side walls, with their own little curtains
    for (const s of [-1, 1]) { const y = H.box.y, x0 = s < 0 ? -W2 : 7.45, x1 = s < 0 ? -7.45 : W2, z0 = H.box.z - 1.35, z1 = H.box.z + 1.35, f = s < 0 ? x1 : x0; S.box("#4B1420", x0, x1, y - 0.22, y, z0, z1).box("#7C1424", f - 0.07, f + 0.07, y - 0.4, y + 0.82, z0, z1).box("#7C1424", x0, x1, y - 0.4, y + 0.82, z1 - 0.1, z1).box(GOLD, f - 0.12, f + 0.12, y + 0.8, y + 0.9, z0, z1 + 0.05).box(GOLD, x0, x1, y + 0.8, y + 0.9, z1 - 0.12, z1 + 0.05).box(GOLD, f - 0.1, f + 0.1, y - 0.46, y - 0.34, z0, z1);
        S.ball(GOLD, f, y + 0.2, H.box.z, 0.3, { sx: 0.35 }).ball(GOLD, (x0 + x1) / 2, y - 0.4, H.box.z, 0.5, { sy: 0.6, half: -1, seg: 14 }); for (let k = 0; k < 5; k++) S.cyl(k % 2 ? RED : DEEP, s * (W2 - 0.1), y + 1.5, z0 + 0.12 + k * 0.1, 0.08, 3.0, { seg: 8 }).cyl(k % 2 ? RED : DEEP, s * (W2 - 0.1), y + 1.5, z1 - 0.12 - k * 0.1, 0.08, 3.0, { seg: 8 }); S.box(GOLD, x0, x1, y + 2.95, y + 3.15, z0, z1); }
    // the pit: a rail, music stands, its lamps
    { const y = floorAt(0, H.rail), z = H.rail; S.box("#4A1420", -6.6, 6.6, y, y + 0.85, z - 0.06, z + 0.06).box(GOLD, -6.7, 6.7, y + 0.85, y + 0.93, z - 0.1, z + 0.1).box("#170B10", -W2, W2, y - 0.9, y - 0.8, z, H.lip); col("rail", -W2, W2, z - 0.15, z + 0.3); for (const x of [-4.6, -1.9, 1.9, 4.6]) { S.cyl("#222", x, y - 0.25, z + 0.55, 0.02, 1.1, { seg: 6 }).slab("#111", x, y + 0.32, z + 0.55, 0.5, 0.34, 0.03, -0.5); lamps.slab("#FFF1C4", x, y + 0.34, z + 0.57, 0.36, 0.24, 0.02, -0.5); } }
    house.add(S.mesh(own)); const lampMesh = lamps.mesh(own, own(new THREE.MeshBasicMaterial({ vertexColors: true }))); house.add(lampMesh); D.lampMesh = lampMesh;
    // the seats
    { const G = new Bag(); G.box("#B3263A", -0.27, 0.27, 0.36, 0.47, -0.22, 0.26).slab("#A81F33", 0, 0.8, -0.27, 0.54, 0.76, 0.09, -0.1).box(DGOLD, -0.29, 0.29, 1.16, 1.2, -0.37, -0.29); for (const s of [-1, 1]) G.box("#3B1A14", s * 0.3 - 0.03, s * 0.3 + 0.03, 0, 0.62, -0.25, 0.2);
      const m0 = G.mesh(own), im = new THREE.InstancedMesh(m0.geometry, m0.material, ROWS * XS.length), M = new THREE.Matrix4(); let i = 0; for (let r = 0; r < ROWS; r++) for (const x of XS) im.setMatrixAt(i++, M.makeTranslation(x, floorAt(0, rowZ(r)), rowZ(r))); im.frustumCulled = false; house.add(im); D.seats = im; }
    for (const [x0, x1] of [[-7.5, -4.3], [-2.6, 2.6], [4.3, 7.5]]) col("seats" + x0, x0, x1, rowZ(0) - 0.55, rowZ(ROWS - 1) + 0.35);
    for (const s of [-1, 1]) col("box" + s, s < 0 ? -W2 : 7.5, s < 0 ? -7.5 : W2, H.box.z - 1.5, H.rail);

    // ── the stage house: boards, the gold frame, black masking, footlights ──
    const F = new Bag(), sy = H.stage, pw = H.open, ph = sy + H.openH;
    for (let k = 0; k < 14; k++) F.box(k % 2 ? "#8A5A34" : "#7E5130", -W2 + k * H.W / 14, -W2 + (k + 1) * H.W / 14 - 0.015, sy - 0.12, sy, H.lip, H.back); F.box("#2B0E14", -W2, W2, sy - 1.6, sy - 0.04, H.lip - 0.02, H.lip + 0.05).box(GOLD, -W2, W2, sy - 0.13, sy - 0.03, H.lip - 0.06, H.lip + 0.02);
    F.box("#5E1220", -W2, -pw - 0.7, sy - 1.5, H.houseH, H.pros - 0.1, H.pros + 0.15).box("#5E1220", pw + 0.7, W2, sy - 1.5, H.houseH, H.pros - 0.1, H.pros + 0.15).box("#5E1220", -W2, W2, ph + 0.7, H.houseH, H.pros - 0.1, H.pros + 0.15);
    for (const s of [-1, 1]) { const x = s * (pw + 0.35); F.box(DGOLD, x - 0.36, x + 0.36, sy, ph + 0.72, H.pros - 0.2, H.pros + 0.2).cyl(GOLD, x, sy + H.openH / 2, H.pros - 0.2, 0.22, H.openH, { seg: 14 }).cyl(GOLD, x, sy + 0.2, H.pros - 0.2, 0.36, 0.4, { seg: 14, r2: 0.28 }).cyl(GOLD, x, ph - 0.1, H.pros - 0.2, 0.26, 0.4, { seg: 14, r2: 0.4 }); for (let k = 0; k < 5; k++) F.ring("#F0C557", x, sy + 0.9 + k * 1.05, H.pros - 0.2, 0.235, 0.03, { rx: Math.PI / 2, seg: 14 }); }
    F.box(DGOLD, -pw - 0.72, pw + 0.72, ph, ph + 0.72, H.pros - 0.2, H.pros + 0.2).box(GOLD, -pw - 0.85, pw + 0.85, ph + 0.66, ph + 0.82, H.pros - 0.32, H.pros + 0.2).box(GOLD, -pw, pw, ph - 0.02, ph + 0.1, H.pros - 0.3, H.pros + 0.2);
    for (let k = -11; k <= 11; k++) if (Math.abs(k) > 2) F.ball("#F0C557", k * 0.5, ph + 0.38, H.pros - 0.2, 0.13, { sz: 0.6, seg: 8 });
    const VEL = ["#3A0C18", "#1E060D"]; for (const [z, x0, h] of [[2.6, 0.15, 8], [5.0, 0.45, 8.5], [7.4, 0.8, 9]]) for (const s of [-1, 1]) for (let k = 0; k < 12; k++) F.cyl(VEL[k % 2], s * (pw + x0 + k * 0.32), sy + h / 2, H.pros + z + (k % 2) * 0.1, 0.2, h, { seg: 8 });
    F.box("#0C070B", -W2, W2, sy, H.houseH + 4, H.back, H.back + 0.1).box("#1E060D", -W2, W2, ph + 0.3, H.houseH, H.pros + 1.4, H.pros + 1.5);
    stage.add(F.mesh(own));
    { const m = painted(own, 2.9, 1.5, masks, { px: 512, cut: true }); m.position.set(0, ph + 0.75, H.pros - 0.42); m.rotation.y = Math.PI; stage.add(m); }
    const foot = new Bag(); for (let k = 0; k < 13; k++) { const x = -5.4 + k * 0.9; foot.ball("#FFD98A", x, sy + 0.07, H.lip + 0.2, 0.09, { seg: 8 }); } D.foot = foot.mesh(own, own(new THREE.MeshBasicMaterial({ vertexColors: true }))); stage.add(D.foot);

    // the curtain: two halves that gather as they part, and the valance that never moves
    const drape = (w, h, folds, amp, hem) => { const cols = folds * 6, g = own(new THREE.PlaneGeometry(1, h, cols, 1)); g.translate(0.5, h / 2, 0); const p = g.attributes.position, c = new Float32Array(p.count * 3), base = new THREE.Color("#A5172C"), dark = new THREE.Color("#4E0A18"), gold = new THREE.Color("#E2B54A"), q = new THREE.Color();
        for (let i = 0; i < p.count; i++) { const s = Math.sin(p.getX(i) * folds * Math.PI * 2); q.copy(dark).lerp(base, 0.5 + 0.5 * s); if (hem && p.getY(i) < 0.01) q.lerp(gold, 0.35); c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b; } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.userData = { folds, amp }; return g; };
    const cmat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }));
    D.halves = [-1, 1].map(s => { const m = new THREE.Mesh(drape(1, H.openH + 0.2, 15, 0.13, true), cmat); m.position.set(s * (pw + 0.35), sy + 0.02, H.pros + 0.55); m.scale.x = -s; stage.add(m); return m; });
    { const g = drape(1, 1.05, 34, 0.1, true), m = new THREE.Mesh(g, cmat), p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setZ(i, Math.sin(p.getX(i) * 34 * Math.PI * 2) * 0.1); if (p.getY(i) < 0.01) p.setY(i, 0.28 * Math.abs(Math.sin(p.getX(i) * Math.PI * 7)) - 0.05); } g.computeVertexNormals(); m.scale.x = pw * 2 + 0.6; m.position.set(-pw - 0.3, ph - 0.95, H.pros + 0.28); stage.add(m); }
    let last = -1, lastW = 0;
    /** k: 0 shut … 1 open; w = the air in it (s). Its folds close up as it goes: the same cloth, less room. */
    D.curtain = (k, w = 0) => {
        if (k === last && (k > 0.98 || Math.abs(w - lastW) < 0.05)) return; last = k; lastW = w;
        const full = pw + 0.5, wide = full * (1 - k) + 0.75 * k;
        D.halves.forEach((m, j) => { m.scale.x = (j ? -1 : 1) * wide; const p = m.geometry.attributes.position, amp = 0.1 + 0.16 * k; for (let i = 0; i < p.count; i++) { const x = p.getX(i), low = p.getY(i) < 0.01; p.setZ(i, Math.sin(x * 15 * Math.PI * 2) * amp + (low ? Math.sin(x * 9 + w * 1.1 + j) * 0.07 : 0)); } p.needsUpdate = true; m.geometry.computeVertexNormals(); });
    };
    D.curtain(0);

    // ── the lights: the house's own (hemisphere + key, dimmed), the stage's wash, one colour from above, the follow spot ──
    const wash = new THREE.SpotLight("#FFE2B8", 0, 40, 0.52, 0.55, 0); wash.position.set(0, 7.6, -7); wash.target.position.set(0, sy + 1.6, 9); rt.set.add(wash, wash.target);
    const tint = new THREE.PointLight("#FF8A50", 0, 16, 1.0); tint.position.set(0, sy + 5.2, 9.5); rt.set.add(tint);
    const spot = new THREE.SpotLight("#FFF6E0", 0, 40, 0.1, 0.35, 0); spot.position.set(0, 8.4, -9.5); rt.set.add(spot, spot.target);
    const gt = glowTex(own), addM = o => own(new THREE.MeshBasicMaterial(Object.assign({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }, o)));
    const pool = new THREE.Mesh(own(new THREE.CircleGeometry(1.15, 28)), addM({ color: "#FFF0CC", opacity: 0 })); pool.rotation.x = -Math.PI / 2; stage.add(pool);
    const beam = new THREE.Mesh(own(new THREE.CylinderGeometry(0.12, 1.0, 1, 20, 1, true).translate(0, -0.5, 0)), own(new THREE.MeshBasicMaterial({ color: "#FFF0CC", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide, toneMapped: false }))); beam.position.copy(spot.position); house.add(beam);
    { const g = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(0.8, 0.8)), addM({ color: "#FFB65C", opacity: 0.5 }), 13), M = new THREE.Matrix4(); for (let k = 0; k < 13; k++) g.setMatrixAt(k, M.makeRotationY(Math.PI).setPosition(-5.4 + k * 0.9, sy + 0.12, H.lip + 0.12)); g.frustumCulled = false; stage.add(g); D.footGlow = g; }
    const set = rt.set; flatSun(set);
    const BASE = { hemi: set.hemi.intensity, sun: set.sun.intensity, key: set.keyLevel, fill: set.fill.intensity }, _d = new THREE.Vector3(), _u = new THREE.Vector3(0, -1, 0), _c = new THREE.Color();
    /** o: { house 0…1, wash 0…1.4, washC, tint 0…1, tintC, spot: {x, z, y} | null, spotK } — what the light board shows now. */
    D.lights = o => {
        const h = o.lobby ? 1.32 : o.house; if (o.lobby) { tint.position.set(0, 3.2, -15); tint.distance = 15; } else { tint.position.set(0, sy + 5.2, 9.5); tint.distance = 16; } set.hemi.intensity = BASE.hemi * (0.1 + 0.62 * h); set.sun.intensity = BASE.sun * 0.35 * h; set.keyLevel = BASE.key * (0.12 + 0.8 * h); set.fill.intensity = BASE.fill * (0.25 + 0.75 * h);
        wash.intensity = 2.6 * o.wash; wash.color.set(o.washC); tint.intensity = 9 * o.tint; tint.color.set(o.tintC);
        D.foot.visible = D.footGlow.visible = o.wash > 0.03; D.footGlow.material.opacity = 0.45 * Math.min(1, o.wash);
        lampMesh.material.color.setScalar(0.25 + 0.75 * h); D.halves[0].material.emissive.set("#3A0610").multiplyScalar(0.5 * h);
        const s = o.spot && o.spotK > 0.01 ? o.spot : null; spot.intensity = s ? 4.6 * o.spotK : 0; pool.visible = beam.visible = !!s;
        if (s) { spot.target.position.set(s.x, s.y + 0.95, s.z); spot.target.updateMatrixWorld(); pool.position.set(s.x, s.y + 0.02, s.z); pool.material.opacity = 0.4 * o.spotK; _d.set(s.x, s.y, s.z).sub(spot.position); const len = _d.length(); beam.quaternion.setFromUnitVectors(_u, _d.normalize()); beam.scale.set(1, len, 1); beam.material.opacity = 0.035 * o.spotK; }
    };
    D.lights({ house: 1, wash: 0, washC: "#fff", tint: 0, tintC: "#fff", spot: null, spotK: 0 });

    // ── the people in the seats + the band ──
    const rig = crowd(rt, T.people, "schmaltz"), kinds = Object.values(rig), rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const seats = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < XS.length; c++) seats.push({ r, c, x: XS[c], z: rowZ(r), k: rnd(r * 31 + c, 1) - (r > 3 && r < 9 ? 0.25 : 0) }); seats.sort((a, b) => a.k - b.k); seats.length = Math.min(seats.length, T.people - 5);
    const TOPS = ["#37474F", "#5D4037", "#283593", "#6A1B9A", "#AD1457", "#00695C", "#C62828", "#EF6C00", "#455A64", "#F5E6C8", "#1B5E20", "#212121"], HAIR = ["#2B1B12", "#5A3A22", "#9E7B4F", "#BDBDBD", "#E8E3DC", "#101014", "#8D3B1D"];
    const P = seats.map((s, i) => ({ s, i, R: kinds[i % kinds.length], colors: { top: new THREE.Color(TOPS[Math.floor(rnd(i, 2) * TOPS.length)]), bot: new THREE.Color(["#263238", "#3E2723", "#1A237E", "#4E342E"][i % 4]), hair: new THREE.Color(HAIR[Math.floor(rnd(i, 3) * HAIR.length)]) }, ph: rnd(i, 4) * 6.28, late: rnd(i, 5), v: 0.7 + rnd(i, 6) * 0.6 }));
    const BAND = [[-4.6, 0.95, "#1A1A1A"], [-1.9, 0.95, "#1A1A1A"], [1.9, 0.95, "#1A1A1A"], [4.6, 0.95, "#1A1A1A"], [0, 0.28, "#101010"]].map(([x, dz, top], i) => ({ x, z: H.rail + dz, y: floorAt(0, H.rail) - 0.85, R: kinds[0], boss: i === 4, ph: i, colors: { top: new THREE.Color(top), bot: new THREE.Color("#111"), hair: new THREE.Color(HAIR[(i * 3) % 7]) } }));
    // (in the lobby: pairs who are telling each other about parking)
    const STAND = [[-4.6, -15.8, 0.9], [-3.7, -15.1, -2.2], [5.1, -13.2, 2.3], [5.9, -13.9, -0.9], [-6.4, -13.2, 0.3], [-6.1, -12.2, 3.3], [3.0, -17.2, 1.9], [4.0, -17.5, -1.3]].slice(0, T.people < 60 ? 6 : 8).map(([x, z, ry], i) => ({ x, z, ry, i, R: kinds[(i + 1) % kinds.length], ph: i * 1.7, colors: { top: new THREE.Color(TOPS[(i * 5 + 2) % TOPS.length]), bot: new THREE.Color("#263238"), hair: new THREE.Color(HAIR[(i * 3 + 1) % 7]) } }));
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), O = new THREE.Vector3(1, 1, 1), a = {};
    /**
     * The house now. o: { fill 0…1, t (the clock's seconds), beat (a float, or null), clap, laugh, gasp, stand (0…1 each), look {x} (where it's
     * all happening), skip(x, z) → true = somebody real sits there, eye (Vector3: near people get the full figure), rows (hide) }
     */
    D.audience = o => {
        for (const R of kinds) R.begin();
        const come = o.fill * P.length, t = o.t; let near = 0;
        for (const p of P) {
            // (each in his turn: ~9 s from the doors, down the aisle, along the row, down)
            const k = Math.max(0, Math.min(1, (come - p.i) / Math.max(3, P.length * 0.09))); if (k <= 0 && o.fill < 1) continue; if (o.skip && o.skip(p.s.x, p.s.z)) continue;
            let x = p.s.x, z = p.s.z, ry = 0, sit = 1, walk = 0;
            if (k < 1) { const ax = (x < 0 ? -1 : 1) * H.aisle, z0 = H.zw - 1.5, L1 = z - z0, L2 = Math.abs(x - ax), d = (o.going ? 1 : 1) * Math.min(1, k / 0.92) * (L1 + L2); sit = Math.max(0, (k - 0.92) / 0.08); if (d < L1) { x = ax + Math.sin(p.ph) * 0.3; z = z0 + d; ry = o.going ? Math.PI : 0; } else { const e = d - L1; x = ax + Math.sign(x - ax) * e; ry = e < L2 - 0.01 ? Math.sign(p.s.x - ax) * Math.PI / 2 * (o.going ? -1 : 1) : 0; } walk = k < 0.92 ? 1 : 0; }
            if (walk && o.her) { const hx = x - o.her.x, hz = z - o.her.z; if (Math.abs(hz) < 1.9 && Math.abs(hx) < 0.8) x = o.her.x + (hx < 0 ? -0.8 : 0.8) * (1 - (Math.abs(hz) / 1.9) ** 3) + hx * (Math.abs(hz) / 1.9) ** 3; if (z < o.her.z && z > o.eye.z - 0.5 && Math.abs(x - o.her.x) < 0.75 && o.her.z - z < 6) continue; }
            const y = floorAt(0, z), dx = x - o.eye.x, dz = z - o.eye.z, dd = dx * dx + dz * dz; if (dd < 0.8) continue;
            const far = dd > 34 || near >= T.near; if (!far) near++;
            const st = Math.max(0, Math.min(1, (o.stand || 0) * 1.6 - p.late * 0.6)), up = 1 - sit * (1 - st), q = p.ph + t;
            a.legL = a.legR = -1.4 * (1 - up); a.bodyDy = -0.35 * (1 - up); a.bodyX = 0.02 * Math.sin(q * p.v); a.armL = a.armR = -0.45 * (1 - up); a.armLz = 0.05; a.armRz = -0.05; a.kneeL = a.kneeR = 1.4 * (1 - up);
            if (walk) { const s = Math.sin(q * 6); a.legL = s * 0.45; a.legR = -s * 0.45; a.armL = -s * 0.35; a.armR = s * 0.35; a.kneeL = a.kneeR = 0; a.bodyDy = 0; }
            else {
                const lag = p.late * 0.35, cl = Math.max(0, Math.min(1, (o.clap || 0) * 1.4 - p.late * 0.5)), la = (o.laugh || 0) * (p.late < 0.85 ? 1 : 0.2), ga = Math.max(0, (o.gasp || 0) - lag * 0.3);
                if (cl > 0) { const b = o.beat != null ? Math.abs(Math.sin((o.beat + (p.late - 0.5) * 0.16) * Math.PI)) : 0.5 + 0.5 * Math.sin(q * (11 + p.v * 4)); a.armL = a.armL * (1 - cl) - 1.35 * cl; a.armR = a.armR * (1 - cl) - 1.35 * cl; a.armLz = 0.05 + cl * (-0.42 + b * 0.62); a.armRz = -a.armLz; a.bodyDy += cl * 0.02 * b; }
                if (la > 0) { a.bodyX += la * (0.16 * Math.sin(q * 2.1) - 0.08); a.bodyDy += la * 0.035 * Math.abs(Math.sin(q * 9)); }
                if (ga > 0) { a.bodyX -= 0.2 * ga; a.armR = a.armR * (1 - ga) - 2.1 * ga; a.armRz = 0.5 * ga; }
                ry += Math.max(-0.35, Math.min(0.35, ((o.look ? o.look.x : 0) - x) * 0.045)) + 0.05 * Math.sin(q * 0.7); if (o.turn) { const w = Math.min(1, o.turn.k * 1.3 - p.late * 0.3); if (w > 0) { let g = Math.atan2(o.turn.x - x, o.turn.z - z); ry += g * w; } }
            }
            const i = p.R.add(p, p.colors, far); if (i < 0) continue;
            M.compose(V.set(x, y, z + (up < 1 ? 0.03 : 0)), Q.setFromEuler(E.set(0, ry, 0)), O);
            if (p.R.skinned) p.R.posePerson(i, M, a); else { p.R.pose(i, "Body", M, Q.setFromEuler(E.set(a.bodyX, 0, 0)), V.set(0, a.bodyDy, 0)); p.R.pose(i, "Arm_L", M, Q.setFromEuler(E.set(a.armL, 0, a.armLz)), V); p.R.pose(i, "Arm_R", M, Q.setFromEuler(E.set(a.armR, 0, a.armRz)), V); p.R.pose(i, "Leg_L", M, Q.setFromEuler(E.set(a.legL, 0, 0)), V); p.R.pose(i, "Leg_R", M, Q.setFromEuler(E.set(a.legR, 0, 0)), V); if (p.R.parts._rest) p.R.pose(i, "_rest", M); }
        }
        if (o.lobby && o.fill > 0.1 && !o.going) for (const p of STAND) { if (o.fill > 0.97 && o.showing) break; const hx = p.x - o.her.x, hz = p.z - o.her.z; if (hx * hx + hz * hz < 0.5) continue; const i = p.R.add(p, p.colors, false); if (i < 0) continue; const w = Math.sin(t * 1.3 + p.ph), g = Math.max(0, Math.sin(t * 0.55 + p.ph * 2 + (p.i % 2) * Math.PI)); a.legL = a.legR = a.kneeL = a.kneeR = 0; a.bodyDy = 0; a.bodyX = 0.03 * w; a.armL = -0.25 - 0.9 * g + 0.2 * g * Math.sin(t * 5); a.armR = -0.2 - 0.6 * g - 0.25 * g * Math.sin(t * 4.1); a.armLz = 0.08 + 0.2 * g; a.armRz = -0.1; M.compose(V.set(p.x, 0, p.z), Q.setFromEuler(E.set(0, p.ry + 0.12 * w, 0)), O); if (p.R.skinned) p.R.posePerson(i, M, a); else if (p.R.parts._rest) p.R.pose(i, "_rest", M); }
        // the band: they sway while they play; the conductor means every beat of it
        for (const b of BAND) { const i = b.R.add(b, b.colors, true); if (i < 0) continue; const w = o.beat != null ? o.beat * Math.PI : t * 0.8, pl = o.beat != null ? 1 : 0; a.legL = a.legR = a.kneeL = a.kneeR = 0; a.bodyDy = 0; if (b.boss) { a.armR = -1.9 + Math.sin(w) * 0.55 * pl; a.armRz = -0.25 + Math.cos(w) * 0.3 * pl; a.armL = -1.6 - Math.sin(w) * 0.35 * pl; a.armLz = 0.3; if (!pl) { a.armR = a.armL = -0.2; } a.bodyX = 0.06 * Math.sin(w); } else { a.armL = -1.2; a.armR = -1.25 + Math.sin(w + b.ph) * 0.3 * pl; a.armLz = -0.25; a.armRz = 0.25; a.bodyX = 0.05 * Math.sin(w * 0.5 + b.ph) * (0.3 + pl); } M.compose(V.set(b.x, b.y + (b.boss ? 0.25 : 0), b.z), Q.setFromEuler(E.set(0, b.boss ? 0 : (b.x < 0 ? 0.5 : -0.5) + Math.PI, 0)), O); if (b.R.skinned) b.R.posePerson(i, M, a); else if (b.R.parts._rest) b.R.pose(i, "_rest", M); }
        for (const R of kinds) R.end();
        D.near = near;
    };
    D.dispose = () => { for (const R of kinds) R.dispose(); };
    return D;
}
