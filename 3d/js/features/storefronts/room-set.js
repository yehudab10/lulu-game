// features/storefronts/room-set.js — the one-joke shop's room, SET-DRESSED (ci/roomdress): every storefront walk-in is the
// same small box-built room (room.js) recoloured from the shop's row; this adds what makes it read as a little neighbourhood
// shop whatever it sells: a wainscot + rail in the shop's own colours, a cash register + a tip jar + a bell on the counter,
// a lamp over the display table, a clock, a calendar, the framed first dollar, crates by the shelves, a plant by the door, a
// doormat, pools of light. Shop-agnostic: nothing says what the shop sells (the sign + the shelves do). Static.
//
// Room coordinates (as built): the door at z = −2.9 (the camera's side), the back wall z = +3 (the shelves + the sign),
// side walls x = ±4; the counter x ±1.1 at z 1.15 … 1.65 (the owner behind it at z 2.1), the display table x −3.6 … −2.2.
import * as THREE from "three";
import { dresser, text, rrect, streetView } from "../interiors/dress.js";
import { ctx } from "../../core/ctx.js";

/** A shop's KIND from its data row (its emoji): what its shelves hold + its floor. Unknown → "goods" (boxes, room.js). */
import { WARES } from "./room-wares.js";
const KINDS = { books: "📚📖", deli: "🐟🥩🍲🍣🥘👑", bakery: "🥐🥯☕", grocery: "🛒🥑💐🌿", style: "💇👕👓" };
export function shopKind(row) {
    const e = String((row && row.emoji) || "");
    for (const k of Object.keys(KINDS)) if ([...KINDS[k]].some(ch => ch.length > 0 && e.includes(ch))) return k;
    return "goods";
}

const shade = (hex, f) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, f); return "#" + c.getHexString(); };

export function dressShop(rt, { wallC, shelfC, accent, W, D, WALL, kind = "goods", sig = "", rnd = Math.random }) {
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
    Dz.clock(W / 2 - 0.03, 2.25, 1.6, -Math.PI / 2, () => Dz.decal(clock, 0.42, 0.42, W / 2 - 0.04, 2.25, 1.6, { ry: -Math.PI / 2 }));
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

    // ── the floor for the kind (general goods keep room.js's checker in the shop's colours) ──
    const FLOOR = {
        books: (g, p) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#8A5A36" : "#7A4E2D"; g.fillRect(0, i * p / 8, p, p / 8); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(((i * 97) % 5) * p / 5, i * p / 8, 3, p / 8); g.fillRect(0, i * p / 8, p, 2); } },
        deli: (g, p) => { const n = 8, q = p / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? "#F2F2F2" : "#2B2B2B"; g.fillRect(i * q, j * q, q, q); } },
        bakery: (g, p) => { const n = 4, q = p / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i * 3 + j) % 4 ? "#C4703F" : "#B5643A"; g.fillRect(i * q + 2, j * q + 2, q - 4, q - 4); } g.globalCompositeOperation = "destination-over"; g.fillStyle = "#E8D9C0"; g.fillRect(0, 0, p, p); g.globalCompositeOperation = "source-over"; },
        grocery: (g, p) => { g.fillStyle = "#B9C1C4"; g.fillRect(0, 0, p, p); for (let i = 0; i < 140; i++) { g.fillStyle = i % 2 ? "rgba(60,70,75,0.25)" : "rgba(255,255,255,0.4)"; g.fillRect((i * 131) % p, (i * 71) % p, 3, 3); } g.strokeStyle = "rgba(60,70,75,0.3)"; g.lineWidth = 2; g.strokeRect(0, 0, p, p); },
        style: (g, p) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#E6D3BE" : "#DCC6AE"; g.fillRect(0, i * p / 6, p, p / 6); g.fillStyle = "rgba(90,60,40,0.2)"; g.fillRect(0, i * p / 6, p, 2); g.fillRect(((i * 53) % 4) * p / 4, i * p / 6, 2, p / 6); } },
    };
    if (FLOOR[kind]) Dz.floor(-W / 2, W / 2, -D / 2, D / 2, kind === "deli" ? 1.2 : 1.6, FLOOR[kind], { rough: kind === "deli" ? 0.35 : 0.6 });

    // ── the shelves' stock for the kind (both units: x −3.7 … −1.2 and 1.2 … 3.7, boards at y 0.55 / 1.15 / 1.75, z 2.55 … 2.9) ──
    if (kind !== "goods") {

        const BOOK = ["#7B1F24", "#1F3A5F", "#2E5D3A", "#5D4037", "#3E2723", "#8D6E3C", "#283593", "#4E342E"];
        const FRUIT = ["#E53935", "#7CB342", "#FB8C00", "#FDD835", "#8E24AA", "#43A047"];
        for (const [x0, x1] of [[-3.64, -1.26], [1.26, 3.64]]) for (const y of [0.55, 1.15, 1.75]) {
            Dz.cluster("stock" + x0);        // (per shelf unit, furniture-sized: the camera fades it with its shelf)
            let x = x0 + 0.04;
            if (kind === "books") while (x < x1 - 0.06) { const w = 0.04 + rnd() * 0.04, h = 0.22 + rnd() * 0.14; Dz.box(w, h, 0.28, BOOK[(rnd() * BOOK.length) | 0], x + w / 2, y + h / 2, 2.72); x += w + 0.004; if (rnd() < 0.06) x += 0.12; }
            else if (kind === "deli") while (x < x1 - 0.12) { const tall = rnd() < 0.5; Dz.cyl(0.055, tall ? 0.18 : 0.12, tall ? "#D7CCC8" : shade(accent, (rnd() - 0.5) * 0.3), x + 0.06, y + (tall ? 0.09 : 0.06), 2.72, { seg: 8 }); Dz.cyl(0.058, 0.025, accent, x + 0.06, y + (tall ? 0.19 : 0.13), 2.72, { seg: 8 }); x += 0.15; }
            else if (kind === "bakery") while (x < x1 - 0.2) { Dz.sph(0.1, rnd() < 0.5 ? "#C68B3E" : "#B5722E", x + 0.12, y + 0.06, 2.72, { sx: 1.4, sy: 0.6, sz: 0.9 }); x += 0.27; }
            else if (kind === "grocery") while (x < x1 - 0.3) { Dz.block(0.32, 0.12, 0.3, "#B58A5A", x + 0.16, y, 2.72); const c = FRUIT[(rnd() * FRUIT.length) | 0]; for (let k = 0; k < 4; k++) Dz.sph(0.05, c, x + 0.08 + (k % 2) * 0.16, y + 0.16, 2.65 + Math.floor(k / 2) * 0.14); x += 0.37; }
            else if (kind === "style") while (x < x1 - 0.2) { if (rnd() < 0.5) { Dz.cyl(0.02, 0.12, "#ECEFF1", x + 0.1, y + 0.06, 2.72, { seg: 6 }); Dz.sph(0.09, "#F3E0CF", x + 0.1, y + 0.2, 2.72, { sy: 1.15 }); Dz.sph(0.095, shade(accent, (rnd() - 0.3) * 0.4), x + 0.1, y + 0.25, 2.73, { sy: 0.8 }); }
                else for (let k = 0; k < 3; k++) Dz.box(0.22, 0.05, 0.22, shade(accent, (rnd() - 0.5) * 0.5), x + 0.1, y + 0.03 + k * 0.05, 2.72); x += 0.28; }
        }
    }

    // ── the display table's wares (room.js's table, x −3.65 … −2.15, z −0.75 … 0.25, top at 0.84): the shop's own goods,
    //    modelled by kind (ci/lookpass3: they were five random dark blocks) ──
    {
        Dz.cluster("display");
        const TX = -2.9, TZ = -0.25, TY = 0.84;
        if (WARES[sig]) {
            // (🪑 the shop's OWN thing — room-wares.js: on the table, and a piece on the floor right of the door)
            const F = { x: 2.75, z: -0.25 };
            WARES[sig](Object.assign(Object.create(Dz), { cluster() { /* one cluster */ } }), F, { x: TX, y: TY, z: TZ }, accent);
            rt.cols.push({ id: "sig", x0: F.x - 0.8, x1: F.x + 0.8, z0: F.z - 0.5, z1: F.z + 0.5, on: true });
        } else if (kind === "grocery") {
            for (const [dx, dz, c] of [[-0.45, -0.18, "#E53935"], [0.0, 0.15, "#7CB342"], [0.45, -0.15, "#FB8C00"]]) {
                Dz.block(0.36, 0.14, 0.3, "#B58A5A", TX + dx, TY, TZ + dz); Dz.box(0.37, 0.02, 0.31, "#8D6534", TX + dx, TY + 0.13, TZ + dz);
                if (!low) for (let k = 0; k < 6; k++) Dz.sph(0.055, c, TX + dx - 0.11 + (k % 3) * 0.11, TY + 0.18, TZ + dz - 0.06 + Math.floor(k / 3) * 0.12);
            }
            for (let k = 0; k < 4; k++) Dz.cyl(0.03, 0.22, "#FDD835", TX + 0.1 + k * 0.035, TY + 0.06, TZ - 0.32, { seg: 6, rz: Math.PI / 2 - 0.3 + k * 0.05 });
        } else if (kind === "books") {
            for (const [dx, n, c0] of [[-0.5, 5, 0], [-0.15, 3, 3], [0.45, 4, 5]]) for (let k = 0; k < n; k++) Dz.block(0.28 - (k % 2) * 0.03, 0.05, 0.2, ["#7B1F24", "#1F3A5F", "#2E5D3A", "#5D4037", "#8D6E3C", "#283593", "#4E342E"][(c0 + k) % 7], TX + dx, TY + k * 0.05, TZ + 0.05, { ry: (k % 3 - 1) * 0.08 });
            for (const sd of [-1, 1]) Dz.box(0.18, 0.012, 0.26, "#F5F0E1", TX + 0.15 + sd * 0.09, TY + 0.03, TZ - 0.2, { rz: sd * 0.12 });
        } else if (kind === "deli") {
            for (let k = 0; k < 5; k++) { const x = TX - 0.5 + k * 0.22; Dz.cyl(0.06, 0.18, "#D7CCC8", x, TY + 0.09, TZ + 0.18, { seg: 10 }); Dz.cyl(0.063, 0.03, accent, x, TY + 0.195, TZ + 0.18, { seg: 10 }); }
            Dz.cyl(0.2, 0.14, "#F2C94C", TX + 0.2, TY + 0.07, TZ - 0.18, { seg: 16 }); Dz.box(0.5, 0.025, 0.32, "#8D6534", TX - 0.3, TY + 0.012, TZ - 0.18);
            if (!low) for (let k = 0; k < 3; k++) Dz.sph(0.06, "#E57373", TX - 0.42 + k * 0.13, TY + 0.05, TZ - 0.18, { sy: 0.5, sz: 1.4 });
        } else if (kind === "bakery") {
            for (const dz of [-0.2, 0.18]) { Dz.box(0.9, 0.025, 0.32, "#8D6534", TX, TY + 0.012, TZ + dz); for (let k = 0; k < 3; k++) Dz.sph(0.1, k % 2 ? "#C68B3E" : "#B5722E", TX - 0.3 + k * 0.3, TY + 0.07, TZ + dz, { sx: 1.4, sy: 0.6, sz: 0.9 }); }
        } else if (kind === "style") {
            for (const [dx, c] of [[-0.45, accent], [0.0, shade(accent, 0.25)], [0.42, shade(accent, -0.2)]]) for (let k = 0; k < 3; k++) Dz.block(0.3, 0.05, 0.26, k % 2 ? shade(c, 0.12) : c, TX + dx, TY + k * 0.05, TZ);
            Dz.cyl(0.11, 0.1, "#3E2723", TX + 0.05, TY + 0.2, TZ - 0.3, { seg: 14 }); Dz.cyl(0.19, 0.015, "#3E2723", TX + 0.05, TY + 0.15, TZ - 0.3, { seg: 16 });
        } else {
            // general goods: gift-wrapped boxes with ribbon bands, a little tower of them
            for (const [dx, dz, w, h, d, c] of [[-0.45, -0.1, 0.32, 0.22, 0.3, accent], [0.02, 0.12, 0.26, 0.18, 0.26, shade(accent, 0.3)], [0.42, -0.12, 0.36, 0.26, 0.28, shade(accent, -0.15)], [-0.45, -0.1, 0.22, 0.14, 0.2, shade(accent, 0.4)]]) {
                const y = TY + (w === 0.22 ? 0.22 : 0);
                Dz.block(w, h, d, c, TX + dx, y, TZ + dz); Dz.block(w + 0.01, h + 0.01, 0.04, "#FAFAFA", TX + dx, y, TZ + dz); Dz.block(0.04, h + 0.01, d + 0.01, "#FAFAFA", TX + dx, y, TZ + dz);
            }
        }
    }

    // ── a window to the street on the left wall, by the hour ──
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    const win = Dz.paint("window", 300, 240, (g, w, h) => streetView(g, w, h, hour));      // (the street, at street level — ci/lookpass3)
    Dz.decal(win, 1.3, 1.05, -W / 2 + 0.04, 1.95, -0.85, { ry: Math.PI / 2, lit: true });
    Dz.cluster("walls");
    Dz.box(0.1, 0.06, 1.45, "#F3EEE2", -W / 2 + 0.05, 1.4, -0.85);
    // (its frame: a casing all round, a cross of glazing bars — a flat picture of the sky on the wall read as a poster;
    //  ci/lookpass3)
    for (const dz of [-0.69, 0.69]) Dz.box(0.08, 1.2, 0.08, "#F3EEE2", -W / 2 + 0.06, 1.95, -0.85 + dz);
    Dz.box(0.08, 0.08, 1.46, "#F3EEE2", -W / 2 + 0.06, 2.51, -0.85);
    Dz.box(0.05, 1.05, 0.04, "#F3EEE2", -W / 2 + 0.06, 1.95, -0.85); Dz.box(0.05, 0.04, 1.3, "#F3EEE2", -W / 2 + 0.06, 1.95, -0.85);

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
