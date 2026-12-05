// features/storefronts/room-set.js — the one-joke shop's room, SET-DRESSED (ci/roomdress): every storefront walk-in is the
// same small box-built room (room.js) recoloured from the shop's row; this adds what makes it read as a little neighbourhood
// shop whatever it sells: a wainscot + rail in the shop's own colours, a cash register + a tip jar + a bell on the counter,
// a lamp over the display table, a clock, a calendar, the framed first dollar, crates by the shelves, a plant by the door, a
// doormat, pools of light. Shop-agnostic: nothing says what the shop sells (the sign + the shelves do). Static.
//
// Room coordinates (as built): the door at z = −2.9 (the camera's side), the back wall z = +3 (the shelves + the sign),
// side walls x = ±4; the counter x ±1.1 at z 1.15 … 1.65 (the owner behind it at z 2.1), the display table x −3.6 … −2.2.
import * as THREE from "three";
import { dresser, text, rrect } from "../interiors/dress.js";

const shade = (hex, f) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f); return "#" + c.getHexString(); };

export function dressShop(rt, { wallC, shelfC, accent, W, D, WALL }) {
    const Dz = dresser(rt), low = Dz.low;
    const wain = shade(wallC, -0.14), rail = shade(accent, 0.2);

    // ── the walls: a wainscot + a rail in the shop's colours ──
    Dz.cluster("walls", { wall: true });
    for (const s of [-1, 1]) { Dz.box(0.03, 1.0, D - 0.1, wain, s * (W / 2 - 0.02), 0.5, 0); Dz.box(0.05, 0.06, D - 0.1, rail, s * (W / 2 - 0.035), 1.02, 0); }
    Dz.box(W - 0.1, 0.06, 0.05, rail, 0, WALL - 0.36, D / 2 - 0.035);

    // ── on the counter: a register, a tip jar, a bell ──
    Dz.cluster("counter");
    Dz.block(0.42, 0.16, 0.34, "#3E4A52", 0.62, 1.05, 1.42);
    Dz.box(0.36, 0.12, 0.05, "#2B3338", 0.62, 1.3, 1.5, { rx: -0.4 });
    Dz.box(0.4, 0.05, 0.2, "#59666E", 0.62, 1.24, 1.36, { rx: 0.25 });
    Dz.box(0.44, 0.05, 0.36, "#2B3338", 0.62, 1.04, 1.42);
    const reg = Dz.paint("register", 128, 48, (g, w, h) => { g.fillStyle = "#0C2A1C"; g.fillRect(0, 0, w, h); text(g, "0.00", w - 10, h / 2 + 2, 30, "#5CF08F", { align: "right", font: "monospace" }); });
    Dz.decal(reg, 0.3, 0.1, 0.62, 1.31, 1.47, { ry: Math.PI, rx: 0.4 });
    if (!low) {
        Dz.cyl(0.08, 0.17, "#DCEFF5", -0.7, 1.135, 1.38, { seg: 12 });
        Dz.cyl(0.085, 0.02, "#90A4AE", -0.7, 1.23, 1.38, { seg: 12 });
        Dz.box(0.06, 0.03, 0.04, "#7CB342", -0.68, 1.1, 1.36); Dz.box(0.05, 0.02, 0.05, "#FFD54F", -0.73, 1.08, 1.4);
        Dz.cyl(0.06, 0.04, "#C9A646", -0.25, 1.07, 1.3, { seg: 10 }); Dz.sph(0.025, "#C9A646", -0.25, 1.11, 1.3);
        const tip = Dz.paint("tips", 120, 50, (g, w, h) => { g.fillStyle = "#FFFFFF"; rrect(g, 0, 0, w, h, 8); g.fill(); text(g, "TIPS :)", w / 2, h / 2 + 2, 26, "#37474F"); });
        Dz.decal(tip, 0.16, 0.07, -0.7, 1.13, 1.295, { ry: Math.PI });
    }

    // ── a lamp over the display table (brass rod + a glowing globe) + pools of light ──
    Dz.cluster("lamp", { wall: true, cast: false });
    Dz.cyl(0.01, 0.6, "#8D6E3C", -2.9, WALL - 0.3, 0.25, { seg: 4 });
    Dz.cyl(0.18, 0.12, shade(accent, 0.1), -2.9, WALL - 0.62, 0.25, { seg: 12, r2: 0.06 });
    Dz.glowBall(0.1, -2.9, WALL - 0.72, 0.25);
    Dz.pool(0, 0.4, 2.4); Dz.pool(-2.9, 0.25, 1.2);

    // ── the side walls: a clock + a calendar (right), the framed first dollar (left) ──
    const clock = Dz.paint("clock", 140, 140, (g, w) => {
        const c = w / 2;
        g.fillStyle = "#FBF8F0"; g.beginPath(); g.arc(c, c, c - 3, 0, 7); g.fill();
        g.strokeStyle = accent; g.lineWidth = 9; g.beginPath(); g.arc(c, c, c - 7, 0, 7); g.stroke();
        g.fillStyle = "#37474F"; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillRect(c + Math.cos(a) * 48 - 3, c + Math.sin(a) * 48 - 3, 6, 6); }
        g.strokeStyle = "#37474F"; g.lineCap = "round"; g.lineWidth = 6; g.beginPath(); g.moveTo(c, c); g.lineTo(c + 20, c + 14); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.moveTo(c, c); g.lineTo(c - 4, c - 44); g.stroke();
    });
    Dz.decal(clock, 0.42, 0.42, W / 2 - 0.04, 2.25, 1.6, { ry: -Math.PI / 2 });
    const cal = Dz.paint("calendar", 160, 220, (g, w, h) => {
        g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h);
        g.fillStyle = accent; g.fillRect(0, 0, w, 44);
        text(g, "THIS MONTH", w / 2, 24, 20, "#FFFFFF", { maxW: w * 0.9 });
        g.fillStyle = "#B0BEC5"; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) g.fillRect(8 + k * 21, 56 + r * 30, 17, 24);
        g.strokeStyle = "#E53935"; g.lineWidth = 4; g.beginPath(); g.arc(8 + 4 * 21 + 8, 56 + 2 * 30 + 12, 13, 0, 7); g.stroke();
    });
    Dz.decal(cal, 0.4, 0.55, W / 2 - 0.04, 1.75, 0.4, { ry: -Math.PI / 2 });
    const dollar = Dz.paint("firstDollar", 220, 170, (g, w, h) => {
        g.fillStyle = "#6D4C41"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#F5F0E1"; g.fillRect(12, 12, w - 24, h - 24);
        g.fillStyle = "#A5C99A"; g.fillRect(30, 34, w - 60, 62);
        g.strokeStyle = "#5E8B54"; g.lineWidth = 3; g.strokeRect(36, 40, w - 72, 50);
        g.fillStyle = "#5E8B54"; g.beginPath(); g.arc(w / 2, 65, 16, 0, 7); g.fill();
        text(g, "1", 50, 65, 22, "#3E6B36"); text(g, "1", w - 50, 65, 22, "#3E6B36");
        text(g, "OUR FIRST DOLLAR", w / 2, 124, 17, "#4E342E", { maxW: w - 40 });
    });
    Dz.decal(dollar, 0.6, 0.46, -W / 2 + 0.04, 1.8, 1.4, { ry: Math.PI / 2 });

    // ── a doormat, crates by the right shelves, a plant by the door ──
    const mat = Dz.paint("doormat", 300, 180, (g, w, h) => {
        g.fillStyle = "#3B3330"; rrect(g, 0, 0, w, h, 18); g.fill();
        g.strokeStyle = "#5A4E48"; g.lineWidth = 8; rrect(g, 12, 12, w - 24, h - 24, 12); g.stroke();
        text(g, "WELCOME", w / 2, h / 2 + 2, 46, "#9C8F86", { maxW: w * 0.8 });
    });
    Dz.decal(mat, 1.2, 0.72, 0, 0.014, -2.35, { rx: -Math.PI / 2, rz: Math.PI });
    if (!low) {
        Dz.cluster("crates");
        for (const [x, y, z, r] of [[3.45, 0, 1.75, 0.05], [3.45, 0.42, 1.75, -0.08], [3.0, 0, 1.95, 0.2]]) {
            Dz.block(0.5, 0.4, 0.4, "#B58A5A", x, y, z, { ry: r });
            Dz.box(0.52, 0.04, 0.42, "#8D6534", x, y + 0.38, z, { ry: r });
        }
        Dz.col(2.7, 3.75, 1.5, 2.2);
        Dz.cluster("plant");
        Dz.cyl(0.2, 0.36, shade(accent, -0.1), 3.4, 0.18, -2.35, { seg: 10, r2: 0.24 });
        Dz.sph(0.38, "#3F8F3F", 3.4, 0.75, -2.35, { sy: 1.2 });
        Dz.sph(0.24, "#4CAF50", 3.5, 1.05, -2.45);
        Dz.col(3.15, 3.65, -2.6, -2.1);
    }
    return Dz.finish();
}
