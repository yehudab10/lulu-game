// features/yacht/room.js — 🛋️ BELOW… well, inside: the saloon (sofas, the table for eight, a wall of windows each side, the lamps that sway)
// and the bedroom past the arch. One room on the interiors engine, box-built + baked (wallst/kit.js). Its walls are hers: features/gallery
// (ctx.art) finds them by itself; until she hangs something, our own pictures hang there. Coordinates: the doors to the deck at z = −D/2,
// the bow is +z; on the way in the sea is on her right (−x), Coney Island on her left (+x).
import * as THREE from "three";
import { ctx, on, emit } from "../../core/ctx.js";
import { setState } from "../../core/ctx.js";
import { defineInterior } from "../interiors/engine.js";
import { drawLines, tone } from "../interiors/fx.js";
import { kit, shell, sign, redraw } from "../wallst/kit.js";
import { shore } from "../coney/ride.js";
import { SHARED } from "../together/rooms.js";
import { S, mine, live, next, pick } from "./index.js";
import { ROOM_SAY as T, bare } from "./data.js";
import { Y } from "./decks.js";
import { B, put } from "./berth.js";
import * as SND from "./sound.js";

export const ROOM = "yachtSaloon", RM = { W: 9.6, D: 18, H: 3.0, wall: 3.0 };
export const HERE = { rt: null, hooks: [], force: {} };          // hooks: [{ build(rt, K), tick?(rt, dt) }] — the family, the party, a stowaway
const C = { cream: "#F6F0E4", navy: "#1F3A5F", wood: "#7B4B2A", deep: "#4A2E1B", brass: "#C9A227", pink: "#F48FB1", white: "#FFFFFF", rug: "#E9DDC6" };
kit("yacht_saloon", RM.D);
if (SHARED && !SHARED[ROOM]) SHARED[ROOM] = () => (B.who && B.who.kind === "mine" ? "own:" + ((ctx.party && ctx.party.uid) || "me") : B.who && B.who.kind === "friend" ? "own:" + B.who.uid : null);
/** The table's seats, for whoever eats at it: i 0–3 on the sea side of the table looking at the shore, 4–7 the other way (hers is 5). */
export const TB = { x: 0.2, z: -0.6, w: 3.7, d: 1.15 };
export const chair = i => ({ x: TB.x + (((i % 4) - 1.5) * 0.9), z: TB.z + (i < 4 ? -0.98 : 0.98), ry: i < 4 ? 0 : Math.PI });
export const BED = { x: 0, z: 6.9 };

const phase = () => { const n = (ctx.atmos && ctx.atmos.night) || 0; return n > 0.65 ? 2 : n > 0.2 ? 1 : 0; };
const seeded = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
/** What's in the windows: Coney Island across the water, or the open sea with the neighbor's ship on it. */
function out(land, P) {
    return (g, w, h) => {
        g.save(); g.scale(w / 1024, h / 256); const sky = [["#4BA3DE", "#CFE9F6"], ["#5C3B78", "#F6A15F"], ["#0C1433", "#2A3B69"]][P], q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, sky[0]); q.addColorStop(1, sky[1]); g.fillStyle = q; g.fillRect(0, 0, 1024, 256);
        const R = seeded(land ? 9 : 4); if (P === 2) { g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect(R() * 1024, R() * 90, 2, 2); } else { g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 5; i++) { const x = R() * 1024, y = 20 + R() * 50; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 17, y - (k % 2) * 6, 24, 10, 0, 0, 7); g.fill(); } } }
        if (land) { g.save(); g.translate(0, -60); g.save(); g.beginPath(); g.rect(0, 0, 1024, 256); g.clip(); shore(g, R, P === 2, false); g.restore(); g.restore(); const s = g.createLinearGradient(0, 184, 0, 256); s.addColorStop(0, P === 2 ? "#1A2C4E" : "#7CC7CF"); s.addColorStop(1, P === 2 ? "#0F1B33" : "#2E86B5"); g.fillStyle = s; g.fillRect(0, 182, 1024, 80); }
        else { const s = g.createLinearGradient(0, 126, 0, 256); s.addColorStop(0, ["#2E86B5", "#6B4A6E", "#1A2C4E"][P]); s.addColorStop(1, ["#1B5688", "#3E3A66", "#0F1B33"][P]); g.fillStyle = s; g.fillRect(0, 126, 1024, 130); if (P === 1) { g.fillStyle = "#FFE9A8"; g.beginPath(); g.arc(700, 118, 26, Math.PI, 0); g.fill(); } g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(240, 128); g.lineTo(240, 88); g.lineTo(268, 124); g.fill(); g.fillStyle = "#8D5A33"; g.fillRect(228, 126, 40, 5); }
        for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.1 + R() * 0.3})`; g.fillRect(R() * 1024, (land ? 188 : 132) + R() * 66, 8 + R() * 26, 1.6); }
        g.restore();
    };
}
const PICS = {
    self(g, w, h) { g.fillStyle = "#BFE3F7"; g.fillRect(0, 0, w, h); g.fillStyle = "#2B85B4"; g.fillRect(0, h * 0.66, w, h); g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(w * 0.08, h * 0.52); g.lineTo(w * 0.94, h * 0.52); g.lineTo(w * 0.86, h * 0.7); g.lineTo(w * 0.1, h * 0.7); g.fill(); g.fillRect(w * 0.2, h * 0.38, w * 0.46, h * 0.14); g.fillRect(w * 0.27, h * 0.27, w * 0.3, h * 0.12); g.fillStyle = "#1F3A5F"; g.fillRect(w * 0.22, h * 0.42, w * 0.42, h * 0.05); g.fillRect(w * 0.29, h * 0.3, w * 0.26, h * 0.04); g.fillStyle = "#FF4FA3"; g.fillRect(w * 0.1, h * 0.55, w * 0.82, h * 0.02); g.fillStyle = "#E6D2A4"; g.fillRect(0, h * 0.86, w, h); for (const x of [0.2, 0.5, 0.75]) { g.fillStyle = "#4E342E"; g.beginPath(); g.arc(w * x, h * 0.85, h * 0.03, 0, 7); g.fill(); g.fillRect(w * x - h * 0.02, h * 0.87, h * 0.04, h * 0.1); } },
    chart(g, w, h) { g.fillStyle = "#EFE3C2"; g.fillRect(0, 0, w, h); g.fillStyle = "#A9CBD6"; g.beginPath(); g.moveTo(0, h * 0.42); g.bezierCurveTo(w * 0.3, h * 0.3, w * 0.6, h * 0.55, w, h * 0.4); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.strokeStyle = "#B23A22"; g.lineWidth = h * 0.014; g.setLineDash([h * 0.04, h * 0.03]); g.beginPath(); g.ellipse(w * 0.48, h * 0.66, w * 0.3, h * 0.16, 0, 0, 7); g.stroke(); g.setLineDash([]); drawLines(g, "THE PIER", w * 0.2, h * 0.5, h * 0.06, "#4E342E"); drawLines(g, "OUT", w * 0.5, h * 0.9, h * 0.06, "#4E342E"); drawLines(g, "AND BACK", w * 0.76, h * 0.52, h * 0.06, "#4E342E"); drawLines(g, "ALL OUR VOYAGES", w * 0.5, h * 0.13, h * 0.085, "#5B100C"); },
    wave(g, w, h) { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#FBD9E5"); q.addColorStop(1, "#F9B9CF"); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { g.fillStyle = ["#1F3A5F", "#2E6E9E", "#5FB0CF", "#BFE3F7"][k]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= 20; x++) g.lineTo(w * x / 20, h * (0.45 + k * 0.13) + Math.sin(x * 0.9 + k) * h * 0.05); g.lineTo(w, h); g.fill(); } g.fillStyle = "#FFD93B"; g.beginPath(); g.ellipse(w * 0.62, h * 0.47, h * 0.08, h * 0.055, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w * 0.62 + h * 0.06, h * 0.4, h * 0.042, 0, 7); g.fill(); g.fillStyle = "#FF8F00"; g.fillRect(w * 0.62 + h * 0.095, h * 0.4, h * 0.035, h * 0.018); },
};
/** Our own pictures: [id, w, h, x, y, z, ry, title]. (Where she hangs her own, ours comes down: rt.data.pics.) */
export const FRAMES = [["self", 1.7, 1.05, -2.9, 1.75, RM.wall - 0.1, Math.PI, "THE SHIP, LOOKING AT PEOPLE WHO CAN'T SEE THE SEA"], ["chart", 1.7, 1.05, 2.9, 1.75, RM.wall - 0.1, Math.PI, "ALL OUR VOYAGES"], ["wave", 2.1, 1.0, 0, 2.15, RM.D / 2 - 0.05, Math.PI, "THE GREAT WAVE OFF CONEY, WITH DUCK"]];

function build(rt) {
    const { W, D, H, wall: PW } = RM, d = rt.data, P = phase(), K = shell(rt, { W, D, H, floor: ["#8A5A36", "#7A4E2E"], wall: C.cream, side: C.cream, front: C.white, frontGlass: true, strips: false, shine: false, tileM: 1.3, dado: false, skirt: false }), b = K.box, cy = K.cyl;
    HERE.rt = rt; d.t = 0; d.lamps = []; d.own = !!(B.who && B.who.kind === "mine");
    { // walnut boards the way the ship runs, a painted ceiling with beams (seen from below only)
        const f = sign(rt, W, D, 0, 0.004, 0, 0, (g, w, h) => { const R = seeded(3); for (let i = 0; i < 24; i++) { const x = i * w / 24; g.fillStyle = ["#8A5736", "#7E4E2F", "#946040", "#855233"][i % 4]; g.fillRect(x, 0, w / 24 + 1, h); g.fillStyle = "rgba(30,16,8,.5)"; g.fillRect(x, 0, 1.6, h); for (let k = 0; k < 4; k++) g.fillRect(x, R() * h, w / 24, 1.6); for (let k = 0; k < 7; k++) { g.fillStyle = "rgba(255,220,180,.09)"; g.fillRect(x + R() * w / 26, R() * h, 1.4, 60 + R() * 120); } } }, false, 1024); f.mesh.rotation.x = -Math.PI / 2; f.mesh.material.roughness = 0.4; f.mesh.receiveShadow = true;
        const c = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, D)), rt.own(new THREE.MeshStandardMaterial({ color: "#FBF6EC", roughness: 0.9, emissive: "#FFF3DC", emissiveIntensity: P === 2 ? 0.12 : 0.3 }))); c.rotation.x = Math.PI / 2; c.position.y = H + 0.02; rt.add(c);
        for (let z = -7.6; z < 9; z += 2.6) { const g = rt.own(new THREE.PlaneGeometry(W, 0.16)), m = new THREE.Mesh(g, K.M(C.wood)); m.rotation.x = Math.PI / 2; m.position.set(0, H, z); rt.add(m); } }
    // ── the windows: the picture first, then the frame round it, a walnut ledge, portholes in the bedroom ──
    d.views = []; const zw = [-D / 2 + 0.9, PW - 0.5], L = zw[1] - zw[0], zm = (zw[0] + zw[1]) / 2;
    for (const s of [-1, 1]) {
        const v = sign(rt, L, 1.3, s * (W / 2 - 0.02), 1.62, zm, -s * Math.PI / 2, out(s > 0, P), false, 1024); d.views.push(v.mesh);
        K.group("trim" + s); const x0 = s > 0 ? W / 2 - 0.12 : -W / 2, x1 = x0 + 0.12; b(C.white, x0, x1, 0.9, 0.98, zw[0], zw[1]); b(C.white, x0, x1, 2.24, 2.34, zw[0], zw[1]); for (let k = 0; k <= 6; k++) { const z = zw[0] + L * k / 6; b(C.white, x0, x1, 0.92, 2.3, z - 0.06, z + 0.06); }
        b(C.wood, s > 0 ? W / 2 - 0.3 : -W / 2, s > 0 ? W / 2 : -W / 2 + 0.3, 0.8, 0.9, zw[0] - 0.2, zw[1] + 0.2); b(C.navy, x0, x1, 0, 0.12, -D / 2, D / 2); b(C.brass, x0 + 0.02, x1 - 0.02, 2.5, 2.54, -D / 2, D / 2);
        for (const z of [4.6, 6.3, 8.0]) { const p = sign(rt, 0.78, 0.78, s * (W / 2 - 0.03), 1.6, z, -s * Math.PI / 2, (g, w, h) => { g.save(); g.translate(-w * (z - 4), 0); g.scale(5, 1); out(s > 0, P)(g, w, h); g.restore(); }, false, 128); p.mesh.geometry.dispose(); p.mesh.geometry = rt.own(new THREE.CircleGeometry(0.36, 22)); const r = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.38, 0.05, 7, 22)), K.M(C.brass, { metalness: 0.6, roughness: 0.3 })); r.position.set(s * (W / 2 - 0.04), 1.6, z); r.rotation.y = Math.PI / 2; rt.add(r); }
    }
    // ── the wall between, with its round arch; the ceiling's beams ──
    K.group("arch"); for (const s of [-1, 1]) { b(C.cream, s > 0 ? 1.15 : -W / 2, s > 0 ? W / 2 : -1.15, 0, H, PW - 0.08, PW + 0.08); K.col("arch" + s, s > 0 ? 1.05 : -W, s > 0 ? W : -1.05, PW - 0.22, PW + 0.22); b(C.wood, s * 1.15 - 0.07, s * 1.15 + 0.07, 0, 2.3, PW - 0.12, PW + 0.12); } b(C.cream, -1.15, 1.15, 2.3, H, PW - 0.08, PW + 0.08); b(C.wood, -1.22, 1.22, 2.24, 2.36, PW - 0.12, PW + 0.12);
    // ── the sofas (on the shore side), the low table, a rug ──
    K.group("sofas"); b(C.rug, 0.4, 4.2, 0, 0.02, -7.9, -3.2); b(C.navy, 0.5, 4.1, 0.004, 0.022, -7.8, -7.7); b(C.navy, 0.5, 4.1, 0.004, 0.022, -3.4, -3.3);
    b(C.white, 3.45, 4.4, 0, 0.3, -7.6, -3.5); b(C.cream, 3.4, 4.35, 0.3, 0.46, -7.6, -3.5); b(C.cream, 4.15, 4.45, 0.46, 0.92, -7.6, -3.5); b(C.white, 1.3, 3.45, 0, 0.3, -7.6, -6.75); b(C.cream, 1.3, 3.5, 0.3, 0.46, -7.6, -6.7); b(C.cream, 1.3, 4.3, 0.46, 0.92, -7.75, -7.5);
    for (const [x, z, c] of [[4.0, -6.9, C.pink], [4.0, -5.4, C.navy], [4.0, -4.0, C.pink], [2.0, -7.35, C.navy]]) b(c, x - 0.12, x + 0.16, 0.46, 0.8, z - 0.24, z + 0.24); K.col("sofa1", 3.3, W, -7.8, -3.4); K.col("sofa2", 1.2, W, -8, -6.6);
    cy(C.white, 2.3, -5.1, 0.62, 0.62, 0.36, 0.42, 24); cy(C.brass, 2.3, -5.1, 0.12, 0.3, 0, 0.36, 14); K.col("low", 1.65, 2.95, -5.75, -4.45); b("#F5F5F5", 2.1, 2.5, 0.42, 0.46, -5.3, -5.0); b(C.navy, 2.05, 2.4, 0.46, 0.49, -5.25, -4.95); cy("#B3E5FC", 2.65, -4.85, 0.05, 0.04, 0.42, 0.56, 10);
    // ── the bar on the sea side: bottles, a coffee machine, three stools ──
    K.group("bar"); b(C.wood, -4.15, -3.5, 0, 1.02, -7.0, -4.0); b(C.white, -4.25, -3.35, 1.02, 1.08, -7.1, -3.9); for (let z = -6.8; z < -4.1; z += 0.4) b(C.deep, -3.49, -3.47, 0.1, 0.92, z, z + 0.32); K.col("bar", -W, -3.25, -7.15, -3.85); for (const z of [-6.4, -5.5, -4.6]) { cy(C.navy, -2.95, z, 0.2, 0.2, 0.68, 0.76, 16); cy(C.brass, -2.95, z, 0.03, 0.03, 0.04, 0.68, 8); cy(C.brass, -2.95, z, 0.17, 0.19, 0, 0.04, 14); }
    ["#C62828", "#2E7D32", "#F9A825", "#1565C0", "#8E24AA", "#EF6C00"].forEach((c, i) => { cy(c, -4.0, -6.8 + i * 0.22, 0.05, 0.055, 1.08, 1.34, 10); cy(c, -4.0, -6.8 + i * 0.22, 0.02, 0.025, 1.34, 1.44, 8); }); b("#B0BEC5", -4.1, -3.7, 1.08, 1.5, -4.75, -4.3); b("#263238", -3.72, -3.68, 1.2, 1.42, -4.68, -4.37);
    // ── the table for eight ──
    K.group("table"); b(C.wood, TB.x - TB.w / 2, TB.x + TB.w / 2, 0.72, 0.78, TB.z - TB.d / 2, TB.z + TB.d / 2); b(C.white, TB.x - TB.w / 2 + 0.2, TB.x + TB.w / 2 - 0.2, 0.78, 0.785, TB.z - 0.2, TB.z + 0.2); for (const q of [-1, 1]) { cy(C.brass, TB.x + q * 1.15, TB.z, 0.09, 0.09, 0.05, 0.72, 12); cy(C.brass, TB.x + q * 1.15, TB.z, 0.32, 0.36, 0, 0.05, 18); } K.col("table", TB.x - TB.w / 2 - 0.1, TB.x + TB.w / 2 + 0.1, TB.z - 0.72, TB.z + 0.72);
    for (let i = 0; i < 8; i++) { const c = chair(i), s = i < 4 ? -1 : 1; b(C.navy, c.x - 0.23, c.x + 0.23, 0.42, 0.49, c.z - 0.22, c.z + 0.22); b(C.navy, c.x - 0.23, c.x + 0.23, 0.49, 1.0, c.z + s * 0.2 - 0.03, c.z + s * 0.2 + 0.03); for (const a of [-0.19, 0.19]) for (const e of [-0.18, 0.18]) b(C.brass, c.x + a - 0.015, c.x + a + 0.015, 0, 0.42, c.z + e - 0.015, c.z + e + 0.015); }
    cy(C.white, TB.x, TB.z, 0.09, 0.06, 0.785, 0.96, 14); for (let k = 0; k < 7; k++) cy([C.pink, "#FFFFFF", "#FFB74D"][k % 3], TB.x + Math.cos(k * 2.4) * 0.09, TB.z + Math.sin(k * 2.4) * 0.09, 0.055, 0.03, 0.98 + (k % 3) * 0.05, 1.06 + (k % 3) * 0.05, 8);
    // ── the bedroom: the round bed, the shell behind it, two night tables, the vanity ──
    K.group("bed"); cy(C.rug, BED.x, BED.z - 0.3, 2.3, 2.3, 0, 0.02, 32); cy(C.wood, BED.x, BED.z, 1.32, 1.38, 0, 0.26, 30); cy(C.white, BED.x, BED.z, 1.25, 1.25, 0.26, 0.5, 30); cy(C.pink, BED.x, BED.z - 0.12, 1.12, 1.2, 0.5, 0.56, 30); for (const s of [-0.45, 0.45]) b(C.white, BED.x + s - 0.34, BED.x + s + 0.34, 0.5, 0.68, BED.z + 0.52, BED.z + 0.95); b(C.navy, BED.x - 0.26, BED.x + 0.26, 0.56, 0.72, BED.z + 0.28, BED.z + 0.52);
    for (let k = -4; k <= 4; k++) { const h = 1.45 - Math.abs(k) * 0.12; b(k % 2 ? C.cream : C.pink, BED.x + k * 0.33 - 0.165, BED.x + k * 0.33 + 0.165, 0.2, h, D / 2 - 0.24, D / 2 - 0.06); } K.col("bed", BED.x - 1.3, BED.x + 1.3, BED.z - 1.2, D / 2); for (const s of [-1, 1]) { b(C.wood, s * 1.95 - 0.25, s * 1.95 + 0.25, 0, 0.5, 8.3, 8.8); cy(C.brass, s * 1.95, 8.55, 0.03, 0.09, 0.5, 0.75, 10); cy("#FFF3DC", s * 1.95, 8.55, 0.12, 0.19, 0.75, 0.98, 14); K.col("nt" + s, s * 1.95 - 0.3, s * 1.95 + 0.3, 8.2, 9); }
    b(C.wood, 3.7, 4.6, 0.7, 0.76, 4.1, 5.6); for (const z of [4.2, 5.5]) b(C.wood, 4.35, 4.55, 0, 0.7, z - 0.04, z + 0.04); cy(C.pink, 3.35, 4.85, 0.24, 0.26, 0.36, 0.46, 18); cy(C.brass, 3.35, 4.85, 0.05, 0.2, 0, 0.36, 12); K.col("vanity", 3.65, W, 4.0, 5.7);
    b(C.white, -4.6, -4.0, 0, 2.3, 3.4, 4.0); b(C.brass, -4.0, -3.98, 1.0, 1.3, 3.66, 3.7); K.col("ward", -W, -3.9, 3.2, 4.1);
    K.bake();
    { const m = new THREE.Mesh(rt.own(new THREE.CircleGeometry(0.42, 26)), rt.own(new THREE.MeshStandardMaterial({ color: "#DDEBF2", roughness: 0.05, metalness: 0.8 }))); m.position.set(4.62, 1.4, 4.85); m.rotation.y = -Math.PI / 2; rt.add(m); }
    // ── the pictures, the clock that keeps ship's time ──
    d.pics = FRAMES.map(([id, w, h, x, y, z, ry, title]) => { const f = sign(rt, w, h, x, y, z, ry, PICS[id], true, 512), g = new THREE.Mesh(rt.own(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.05)), K.M(id === "wave" ? C.brass : C.deep)); g.position.set(x - Math.sin(ry) * 0.035, y, z - Math.cos(ry) * 0.035); rt.add(g); return { id, title, x, y, z, ry, w, h, meshes: [f.mesh, g] }; });
    // ── the lamps: brass, on a chain; they swing with the sea ──
    for (const [x, z, on] of [[2.3, -5.1, 1], [TB.x, TB.z, 1], [0, 5.3, 1]]) { const g = new THREE.Group(); g.position.set(x, H, z); const M = K.M(C.brass, { metalness: 0.55, roughness: 0.3 }), c = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 5)), M); c.position.y = -0.35; const s = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.2, 18, 9, 0, 6.3, 0, 1.6)), M); s.position.y = -0.8; const u = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.1, 12, 8)), K.M("#FFF3D0", { emissive: "#FFDFA0", emissiveIntensity: 1 })); u.position.y = -0.83; g.add(c, s, u); rt.add(g); d.lamps.push(g); if (on) rt.pointLight("l" + z, "#FFE2B8", 3.4, 8.5, 1.7, x > 2).position.set(x, H - 1.05, z); }
    rt.set.hemi.intensity = P === 2 ? 1.0 : 1.35;
    // ── what there is to do ──
    const U = ctx.usables && ctx.usables.attach; if (U) {
        for (const [i, z] of [-6.2, -5.1, -4.1].entries()) U(rt, { id: "sofa" + i, kind: "sit", what: "couch", label: s => (s ? "Stand up" : "Sit on the sofa"), x: 3.0, z, r: 0.6, seat: { x: 3.72, y: 0.06, z, ry: -Math.PI / 2 }, col: "sofa1" });
        U(rt, { id: "bed", kind: "lie", what: "bed", x: -1.75, z: BED.z - 0.5, r: 0.7, seat: { x: BED.x - 0.2, z: BED.z, ry: Math.PI, y: 0.06 }, col: "bed", onUse: (r, u, st) => { if (st && ctx.perks && ctx.perks.once && ctx.perks.once("yachtNap")) ctx.perks.give("rested", { mins: 60, from: "a nap that rocks" }); } });
        U(rt, { id: "coffee", kind: "pour", what: "coffee", x: -2.95, z: -4.05, r: 0.7 });
    }
    rt.hot({ id: "yWinSea", x: -3.9, z: 1.2, r: 1.1, label: "🪟 Look at the open sea", action: r => r.say("Lulu", next("winSea", T.sea), { emoji: "🌊" }) });
    rt.hot({ id: "yWinLand", x: 3.9, z: 1.2, r: 1.1, label: "🪟 Look at Coney Island", action: r => r.say("Lulu", next("winLand", d.own ? T.land : T.landSale), { emoji: "🎡" }) });
    rt.hot({ id: "yPort", x: -3.9, z: 6.3, r: 0.9, label: "Look out of the porthole", action: r => r.say("Lulu", next("port", T.port), { emoji: "🐟" }) });
    for (const p of d.pics) rt.hot({ id: "yPic" + p.id, x: p.x + (p.id === "wave" ? 2.0 : 0), z: p.z - (p.id === "wave" ? 1.2 : 0.9), r: 0.8, label: "🖼️ Look at the picture", enabled: () => p.meshes[0].visible, action: r => r.say("", `${p.title}. ${pick(T.pics)}`, { emoji: "🖼️", color: C.deep }) });
    if (S.duck && d.own) { /* (the duck stays in the pool. She has the better room) */ }
    rt.wait(0.9).then(() => { if (!rt.disposed && !rt.busy && !d.quiet) rt.bubble(S.met.room ? next("roomBack", T.back) : T.first, rt.lulu.obj, 3); S.met.room = 1; });
    rt.every(17, 30, r => { SND.creak(); }, { mine: true });
    for (const h of HERE.hooks) { try { if (h.build) h.build(rt, K); } catch (e) { console.error("[yacht] room hook", e); } }
    emit("yacht:room", { rt });
}
function tick(rt, dt) {
    const d = rt.data; d.t += dt; const a = Math.sin(d.t * 0.75) * 0.05, y = Math.sin(d.t * 0.42) * 0.012;
    d.lamps.forEach((g, i) => { g.rotation.z = a * (0.8 + i * 0.15); g.rotation.x = Math.sin(d.t * 0.6 + i) * 0.03; });
    d.views.forEach((m, i) => { m.material.map.offset.y = y; m.material.map.offset.x = Math.sin(d.t * 0.2) * 0.003 * (i ? 1 : -1); });          // (the horizon goes up and down a little)
    if ((d.artT = (d.artT || 0) - dt) < 0) { d.artT = 0.3; d.art = artHere(rt); } const hung = !!d.art; if (d.pics && (hung || d.hung)) { d.hung = hung; for (const p of d.pics) for (const m of p.meshes) m.visible = !hung; }          // (every tick while they're down: the lens's fading puts back what it thinks it hid)
    for (const h of HERE.hooks) if (h.tick) { try { h.tick(rt, dt); } catch (e) { console.error("[yacht] room tick", e); h.tick = null; } }
}
/** Has she art in here, on a wall or still in its parcel? (then ours make room: theirs are the best walls) */
function artHere(rt) { try { return !!(rt.data.own && ctx.art && ctx.art.on && ctx.art.owned && ctx.art.owned().some(o => !o.place || o.place === "yacht:saloon")); } catch (e) { return false; } }

defineInterior({
    id: ROOM, get name() { const w = B.who; return w && w.kind !== "broker" && w.name ? `The ${w.name}`.replace(/^The The /i, "The ") : "The yacht"; }, short: "the yacht", emoji: "🛥️",
    get title() { return `🛥️ ${this.name.toUpperCase()}`; }, get tagline() { return B.who && B.who.kind === "broker" ? "For sale · shoes off" : "Inside · it rocks a little"; },
    model: "yacht_saloon", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#BFE3F7", privateHome: true,
    bounds: { x0: -RM.W / 2 + 0.35, x1: RM.W / 2 - 0.35, z0: -RM.D / 2 + 0.4, z1: RM.D / 2 - 0.35 }, cam: { dist: 3.8, height: 2.0 }, ceil: RM.H - 0.1,
    build, tick, dispose(rt) { if (HERE.rt === rt) HERE.rt = null; },
});
/** Through the glass doors from the deck; out again onto the deck, facing the stern. */
export function enter() {
    const I = ctx.interiors[ROOM]; if (!I || !ctx.foot) return false; const F = ctx.foot.debug.F; if (F) F.handoff = "interior";
    return I.enter({ from: "foot", door: ROOM, exit() { setState("footRun", { resume: "interior" }); put(19.9, 0.2, Y.main, -Math.PI / 2); } });
}
on("boot", () => {
    if (ctx.art && ctx.art.addPlace) ctx.art.addPlace({ id: "yacht", room: ROOM, key: rt => (rt && rt.data && rt.data.own ? "yacht:saloon" : null), list: () => (live() && mine() && !S.towed ? [{ key: "yacht:saloon", name: `the ${bare(S.name)}` }] : []),
        crate: () => ({ x: -1.6, z: -7.2, ry: 0 }) });
});
/** The walls that can hold a picture, for whoever asks (room metres; ry = the way the picture faces). */
ctx.yacht.artSpots = () => FRAMES.map(([id, w, h, x, y, z, ry]) => ({ id, room: ROOM, x, y, z, ry, w, h, name: { self: "by the arch, sea side", chart: "by the arch, shore side", wave: "over the bed" }[id] }));
Object.assign(ctx.yacht.debug, { ROOM, HERE, enter });
export { redraw, tone };
