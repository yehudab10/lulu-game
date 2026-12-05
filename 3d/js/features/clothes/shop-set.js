// features/clothes/shop-set.js — the clothing shops, SET-DRESSED (ci/roomdress): Avenue J'adore + Simcha's are one box-built
// room (shop.js: the counter + its sign, the fitting room, two racks + the accessories table, the mannequin, a bench, a hat
// stand, a standing mirror) on bare one-colour walls; this gives it a boutique's walls — a damask paper above a panelled
// wainscot in the shop's trim colour, a crown line, wall shelves of folded stock + shoe boxes on the left wall, a fashion
// print, a tall window to the street, pendant lamps + pools of light, a round rug, shopping bags by the counter, a plant
// by the door. Placed clear of every spot, ✋ and collider. Static; drawn.
//
// Room coordinates (shop.js): W 10 × D 7.2, back wall z = −3.6, side walls x = ±5, the open front z = +3.6, door x = 3.2.
import * as THREE from "three";
import { dresser, text, rrect, windowView } from "../interiors/dress.js";
import { ctx } from "../../core/ctx.js";

const W = 10, D = 7.2, WALL = 3.0;
const shade = (hex, f) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f); return "#" + c.getHexString(); };

export function dressClothes(rt, R) {
    const Dz = dresser(rt), low = Dz.low;
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    const trim = R.trim, paperC = shade(R.wall, -0.05), motif = shade(R.wall, -0.12);
    const pts = [...Object.values(rt.spots || {}), ...(rt.hots || [])].filter(p => p && p.x != null);
    const clear = (x, z, r) => !pts.some(p => Math.hypot(p.x - x, p.z - z) < r) && !rt.cols.some(c => x > c.x0 - r * 0.5 && x < c.x1 + r * 0.5 && z > c.z0 - r * 0.5 && z < c.z1 + r * 0.5);

    // ── damask paper above a panelled wainscot (paint), a crown line ──
    const paper = Dz.paint("damask", 256, 256, (g, w, h) => {
        g.fillStyle = paperC; g.fillRect(0, 0, w, h); g.fillStyle = motif;
        for (const [cx, cy] of [[w / 2, h / 2], [0, 0], [w, 0], [0, h], [w, h]]) {
            g.beginPath(); g.ellipse(cx, cy, 22, 40, 0, 0, 7); g.fill();
            for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 26, cy + 10, 14, 24, s * 0.6, 0, 7); g.fill(); }
            g.beginPath(); g.arc(cx, cy - 50, 8, 0, 7); g.fill();
        }
    });
    const wain = Dz.paint("wainscot", 256, 140, (g, w, h) => {
        g.fillStyle = shade(trim, 0.38); g.fillRect(0, 0, w, h);
        g.strokeStyle = shade(trim, 0.2); g.lineWidth = 6; for (let x = 10; x < w; x += 82) g.strokeRect(x, 16, 70, h - 32);
        g.fillStyle = trim; g.fillRect(0, 0, w, 10);
    });
    for (let x = -4; x <= 4; x += 2) { Dz.decal(paper, 2.0, 1.85, x, 2.0, -D / 2 + 0.006); Dz.decal(wain, 2.0, 1.1, x, 0.55, -D / 2 + 0.006); }
    for (const s of [-1, 1]) for (let z = -2.7; z <= 2.7; z += 1.8) { Dz.decal(paper, 1.8, 1.85, s * (W / 2 - 0.075), 2.0, z, { ry: -s * Math.PI / 2 }); Dz.decal(wain, 1.8, 1.1, s * (W / 2 - 0.075), 0.55, z, { ry: -s * Math.PI / 2 }); }
    Dz.cluster("walls", { wall: true });
    Dz.box(W - 0.1, 0.1, 0.06, trim, 0, WALL - 0.05, -D / 2 + 0.03);
    for (const s of [-1, 1]) Dz.box(0.06, 0.1, D - 0.1, trim, s * (W / 2 - 0.1), WALL - 0.05, 0);

    // ── wall shelves of folded stock + shoe boxes (left wall, behind the racks: off her walking line) ──
    if (clear(-4.85, 0.9, 0.5)) {
        Dz.cluster("shelves", { wall: true });
        const COLS = ["#E8A0B4", "#90CAF9", "#FFF59D", "#A5D6A7", "#CE93D8", "#FFCC80", "#B0BEC5"];
        for (const y of [1.25, 1.75, 2.25]) {
            Dz.box(0.32, 0.04, 1.6, trim, -W / 2 + 0.2, y, 0.9);
            for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) Dz.box(0.26, 0.05, 0.3, COLS[(i * 3 + k + y * 7 | 0) % COLS.length], -W / 2 + 0.2, y + 0.045 + k * 0.05, 0.3 + i * 0.4);
        }
    }
    // ── a fashion print + a tall window (the hour's street) on the right wall, past the fitting room ──
    const print = Dz.paint("print", 220, 320, (g, w, h) => {
        g.fillStyle = "#2B2B2B"; g.fillRect(0, 0, w, h); g.fillStyle = "#FAFAFA"; g.fillRect(12, 12, w - 24, h - 24);
        g.fillStyle = trim; g.beginPath(); g.moveTo(w / 2, 70); g.lineTo(w / 2 + 50, 240); g.lineTo(w / 2 - 50, 240); g.fill();     // (a dress)
        g.fillStyle = "#F1C9A5"; g.beginPath(); g.arc(w / 2, 52, 22, 0, 7); g.fill();
        g.fillStyle = "#3E2723"; g.beginPath(); g.arc(w / 2, 46, 24, Math.PI, 0); g.fill();
        text(g, "THE SEASON", w / 2, 272, 22, "#2B2B2B", { maxW: w - 30 }); text(g, "(it's always coming)", w / 2, 296, 13, "#757575", { weight: 600 });
    });
    Dz.decal(print, 0.55, 0.8, W / 2 - 0.08, 1.85, 1.3, { ry: -Math.PI / 2 });
    const win = Dz.paint("window", 260, 320, (g, w, h) => windowView(g, w, h, hour, { blinds: false, frame: "#FAFAFA" }));
    Dz.decal(win, 1.0, 1.4, W / 2 - 0.06, 1.85, 2.6, { ry: -Math.PI / 2, lit: true });

    // ── pendant lamps (brass + glass globes) + pools, a round rug in the middle ──
    Dz.cluster("pendants", { wall: true, cast: false });
    for (const [x, z] of [[-2.2, 0.8], [0.6, 0.2], [-0.6, -2.4]]) { Dz.cyl(0.01, 0.6, trim, x, WALL - 0.3, z, { seg: 4 }); Dz.cyl(0.08, 0.06, trim, x, WALL - 0.62, z, { seg: 8 }); Dz.glowBall(0.13, x, WALL - 0.75, z); Dz.pool(x, z, 1.6); }
    const rug = Dz.paint("rug", 256, 256, (g, w) => { const c = w / 2; g.fillStyle = shade(trim, 0.15); g.beginPath(); g.arc(c, c, c - 2, 0, 7); g.fill(); g.fillStyle = shade(R.wall, -0.02); g.beginPath(); g.arc(c, c, c - 18, 0, 7); g.fill();
        g.strokeStyle = shade(trim, 0.25); g.lineWidth = 6; g.beginPath(); g.arc(c, c, c - 50, 0, 7); g.stroke(); });
    Dz.decal(rug, 2.6, 2.6, -1.4, 0.013, 0.3, { rx: -Math.PI / 2 });

    // ── shopping bags by the counter, a plant by the door ──
    if (!low) {
        Dz.cluster("bags");
        const cx = (rt.byId.clerk ? rt.byId.clerk.home.x : -1) + 1.9;
        if (clear(cx, -2.6, 0.5)) for (let i = 0; i < 3; i++) { const x = cx + i * 0.28; Dz.block(0.24, 0.32, 0.12, i % 2 ? trim : shade(R.wall, -0.2), x, 0, -2.75); Dz.box(0.14, 0.1, 0.01, "#212121", x, 0.38, -2.75); }
        Dz.cluster("plant");
        if (clear(4.4, 2.9, 0.5)) { Dz.cyl(0.2, 0.42, trim, 4.4, 0.21, 2.95, { seg: 10, r2: 0.24 }); Dz.sph(0.38, "#3F8F3F", 4.4, 0.85, 2.95, { sy: 1.3 }); Dz.col(4.15, 4.65, 2.7, 3.2); }
    }
    return Dz.finish();
}
