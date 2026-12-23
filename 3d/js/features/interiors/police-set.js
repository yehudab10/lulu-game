// interiors/police-set.js — the precinct, SET-DRESSED (ci/roomdress): both towns' precincts (and Precinct 18½ on the
// highway) are the same Blender room (assets_interiors.py › build_police: the front desk, the fines window, the holding
// cell, the confession box, the coffee, the board); this dresses it so it reads as a police station at a glance and looks
// finished at phone size: a speckled vinyl floor with a WAIT HERE line, a navy stripe round the walls, the precinct's name
// painted big on the left wall over a badge, a glass partition on the front counter, a detectives' pod (desks, lamps, a
// typewriter, monitors, chairs), filing cabinets, a flag, a coat rack of caps, frosted office doors with lettering, windows
// with the hour's sky, more ceiling lights with pools on the floor, a booking corner (the height chart + a camera), a city
// map on the wall, a bunk + a bench in the cell. Static: nothing moves, nothing is a person.
//
// Coordinates are the room's (three.js): back wall z = −5, the open (camera) side z = +5, left wall x = −8, right x = +8;
// the Blender set's own spots + colliders stay as they were and nothing here stands on them (test roomdress).
import { dresser, text, rrect, windowView } from "./dress.js";
import { ctx } from "../../core/ctx.js";

const NAVY = "#22344A", GOLD = "#E8B83A", WOOD = "#6B4A33", WOODT = "#8A6446", STEEL = "#8C9AA6", STEELD = "#55636F", BEIGE = "#D9CFB8";

export function* dressPrecinct(rt) {
    const D = dresser(rt), low = D.low;
    D.hasClock();          // (the set has its own clock on the back wall: features/alive mustn't hang a second one)
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    const name = String(rt.def.name || "Precinct").replace(/^the\s+/i, "").toUpperCase();

    // ── the floor: speckled vinyl tiles (two tones), a darker border, the WAIT HERE line ──
    D.floor(-8, 8, -5, 5, 1.2, (g, p) => {
        const h = p / 2;
        for (const [x, y, c] of [[0, 0, "#A3ADB5"], [h, h, "#A3ADB5"], [h, 0, "#87939E"], [0, h, "#87939E"]]) {
            g.fillStyle = c; g.fillRect(x, y, h, h);
            for (let i = 0; i < 70; i++) {
                const v = (i * 97 + x * 3 + y * 7) % 101 / 101;
                g.fillStyle = v < 0.5 ? "rgba(40,48,56,0.3)" : "rgba(235,240,245,0.22)";
                g.fillRect(x + ((i * 53 + y) % h), y + ((i * 31 + x) % h), 2 + (i % 3), 2 + (i % 2));
            }
        }
        g.strokeStyle = "rgba(40,50,60,0.35)"; g.lineWidth = 2;
        g.strokeRect(1, 1, h - 2, h - 2); g.strokeRect(h + 1, 1, h - 2, h - 2); g.strokeRect(1, h + 1, h - 2, h - 2); g.strokeRect(h + 1, h + 1, h - 2, h - 2);
    });
    const line = D.paint("waitline", 512, 96, (g, w, h) => {
        g.fillStyle = "#F2C230"; g.fillRect(0, 0, w, h * 0.22);
        text(g, "PLEASE WAIT BEHIND THE LINE", w / 2, h * 0.64, h * 0.42, "#F2C230", { maxW: w * 0.94 });
    });
    D.decal(line, 3.0, 0.56, -3.0, 0.016, -0.12, { rx: -Math.PI / 2 });
    yield "dress";
    // the precinct's seal, painted big in the middle of the floor (in the open walking space: paint only)
    const seal = D.paint("floorSeal", 512, 512, (g, w, h) => {
        const c = w / 2;
        g.fillStyle = "rgba(34,52,74,0.92)"; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.fill();
        g.strokeStyle = GOLD; g.lineWidth = 12; g.beginPath(); g.arc(c, c, c - 22, 0, 7); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.arc(c, c, c - 92, 0, 7); g.stroke();
        g.fillStyle = GOLD; g.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 62 : 140; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); }
        g.closePath(); g.fill();
        g.font = "800 40px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#F4F1E6";
        const ring = (s, a0, flip) => { const n = s.length, step = 0.16; [...s].forEach((ch, i) => { const a = a0 + (i - (n - 1) / 2) * step * (flip ? -1 : 1);
            g.save(); g.translate(c + Math.cos(a) * (c - 57), c + Math.sin(a) * (c - 57)); g.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2)); g.fillText(ch, 0, 0); g.restore(); }); };
        ring(name.length > 18 ? "POLICE DEPT" : name, -Math.PI / 2, false);
        ring("EST. 1987", Math.PI / 2, true);
    });
    D.decal(seal, 2.4, 2.4, 0.5, 0.014, 2.3, { rx: -Math.PI / 2 });
    const mat = D.paint("doormat", 256, 360, (g, w, h) => {
        g.fillStyle = "#2B2F33"; rrect(g, 0, 0, w, h, 26); g.fill();
        g.strokeStyle = "#454B52"; g.lineWidth = 10; rrect(g, 14, 14, w - 28, h - 28, 18); g.stroke();
        g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); text(g, "WIPE YOUR FEET", 0, 0, 36, "#8C959E", { maxW: h * 0.8 }); g.restore();
    });
    D.decal(mat, 1.0, 1.4, 7.25, 0.016, 2.8, { rx: -Math.PI / 2 });

    // ── the walls: a navy band with a gold pinstripe all round (behind the frames) + the base skirting ──
    D.cluster("walls", { wall: true });
    D.box(15.96, 0.16, 0.02, NAVY, 0, 2.7, -4.985);
    D.box(15.96, 0.025, 0.022, GOLD, 0, 2.805, -4.984);
    for (const s of [-1, 1]) {
        D.box(0.02, 0.16, 9.98, NAVY, s * 7.985, 2.7, 0);
        D.box(0.022, 0.025, 9.98, GOLD, s * 7.984, 2.805, 0);
        D.box(0.03, 0.1, 9.98, "#26323C", s * 7.94, 0.05, 0);        // (the skirting)
    }
    D.box(15.9, 0.1, 0.03, "#26323C", 0, 0.05, -4.94);

    // the precinct's name, painted big on the left wall over a badge
    const mural = D.paint("mural", 1024, 256, (g, w, h) => {
        // a gold badge
        const bx = h * 0.5, by = h * 0.5, R = h * 0.42;
        g.fillStyle = "#C9962A"; g.beginPath();
        for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + i * Math.PI / 7, r = i % 2 ? R * 0.78 : R; g.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); }
        g.closePath(); g.fill();
        g.fillStyle = GOLD; g.beginPath(); g.arc(bx, by, R * 0.62, 0, 7); g.fill();
        g.fillStyle = NAVY; g.beginPath(); g.arc(bx, by, R * 0.46, 0, 7); g.fill();
        g.fillStyle = GOLD; g.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.15 : R * 0.36; g.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); }
        g.closePath(); g.fill();
        text(g, name, h + (w - h) / 2, h * 0.4, h * 0.36, "#F4F1E6", { maxW: (w - h) * 0.95, stroke: "#1A2736" });
        text(g, "TO PROTECT · TO SERVE · TO PARK LEGALLY", h + (w - h) / 2, h * 0.78, h * 0.13, GOLD, { maxW: (w - h) * 0.92, weight: 700 });
    });
    D.decal(mural, 4.4, 1.1, -7.97, 3.45, -1.4, { ry: Math.PI / 2 });

    // ── frosted office doors with lettering (left wall: DETECTIVES · back, behind the cell: CAPTAIN) ──
    const officeDoor = (key, label, sub) => D.paint(key, 256, 560, (g, w, h) => {
        g.fillStyle = "#7A5638"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#6A4930"; g.fillRect(w * 0.1, h * 0.62, w * 0.8, h * 0.3);
        const fr = g.createLinearGradient(0, h * 0.06, 0, h * 0.55);
        fr.addColorStop(0, "#E7EEF2"); fr.addColorStop(1, "#C3D0D8");
        g.fillStyle = fr; g.fillRect(w * 0.1, h * 0.06, w * 0.8, h * 0.5);
        g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.moveTo(w * 0.14, h * 0.5); g.lineTo(w * 0.4, h * 0.08); g.lineTo(w * 0.5, h * 0.08); g.lineTo(w * 0.24, h * 0.5); g.fill();
        text(g, label, w / 2, h * 0.24, 34, "#1E2B36", { maxW: w * 0.72 });
        text(g, sub, w / 2, h * 0.33, 19, "#3A4A57", { maxW: w * 0.72, weight: 600 });
        g.fillStyle = "#D8C27A"; g.beginPath(); g.arc(w * 0.8, h * 0.6, 11, 0, 7); g.fill();
    });
    D.decal(officeDoor("door1", "DETECTIVES", "knock. then wait."), 1.0, 2.2, -7.96, 1.1, -1.5, { ry: Math.PI / 2 });
    D.decal(officeDoor("door2", "CAPTAIN", "out to lunch since 2019"), 1.0, 2.2, 7.0, 1.1, -4.95);
    D.box(0.05, 2.32, 0.1, "#ECEFF1", -7.975, 1.16, -2.03); D.box(0.05, 2.32, 0.1, "#ECEFF1", -7.975, 1.16, -0.97); D.box(0.05, 0.1, 1.16, "#ECEFF1", -7.975, 2.27, -1.5);
    D.box(0.1, 2.32, 0.05, "#ECEFF1", 6.47, 1.16, -4.975); D.box(0.1, 2.32, 0.05, "#ECEFF1", 7.53, 1.16, -4.975); D.box(1.16, 0.1, 0.05, "#ECEFF1", 7.0, 2.27, -4.975);

    // ── windows with the hour's sky (lit: they glow) ──
    const win = D.paint("window", 320, 300, (g, w, h) => windowView(g, w, h, hour));
    D.decal(win, 1.3, 1.2, -7.965, 1.95, 3.6, { ry: Math.PI / 2, lit: true });
    D.decal(win, 1.2, 1.15, 7.965, 1.95, 4.25, { ry: -Math.PI / 2, lit: true });
    for (const [x, z, w, s] of [[-7.95, 3.6, 1.3, 1], [7.95, 4.25, 1.2, -1]]) {
        D.box(0.12, 0.06, w + 0.2, "#E9ECEF", x + s * 0.04, 1.32, z);        // (the sill)
        D.box(0.08, 0.06, w + 0.14, "#E9ECEF", x, 2.58, z);
    }

    // ── the city map with pins + string, between the board and the door ──
    const map = D.paint("citymap", 300, 340, (g, w, h) => {
        g.fillStyle = "#F3EBD3"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#D2C6A4"; g.lineWidth = 9;
        for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, h * i / 6 + (i % 2) * 8); g.lineTo(w, h * i / 6 - 6); g.stroke(); g.beginPath(); g.moveTo(w * i / 5, 0); g.lineTo(w * i / 5 + 10, h); g.stroke(); }
        g.fillStyle = "#9CC9E8"; g.beginPath(); g.ellipse(w * 0.2, h * 0.75, w * 0.16, h * 0.1, 0.4, 0, 7); g.fill();
        g.fillStyle = "#A8D08D"; g.fillRect(w * 0.62, h * 0.16, w * 0.22, h * 0.18);
        const pins = [[0.3, 0.3], [0.7, 0.5], [0.5, 0.8], [0.82, 0.78], [0.42, 0.55]];
        g.strokeStyle = "#C62828"; g.lineWidth = 3; g.beginPath(); pins.forEach(([x, y], i) => i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)); g.stroke();
        for (const [x, y] of pins) { g.fillStyle = "#E53935"; g.beginPath(); g.arc(x * w, y * h, 9, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x * w - 3, y * h - 3, 3, 0, 7); g.fill(); }
        text(g, "DOUBLE-PARKING HOTSPOTS", w / 2, h * 0.07, 22, "#4E342E", { maxW: w * 0.92 });
        g.strokeStyle = "#5D4037"; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
    });
    D.decal(map, 0.85, 0.96, 7.97, 1.75, 1.5, { ry: -Math.PI / 2 });

    // ── the booking corner (the nook right of the cell): the height chart + a camera on a tripod ──
    const chart = D.paint("height", 300, 460, (g, w, h) => {
        g.fillStyle = "#E9EDF0"; g.fillRect(0, 0, w, h);
        for (let i = 0; i <= 10; i++) {
            const y = h * (0.04 + i * 0.092);
            g.fillStyle = "#37474F"; g.fillRect(0, y - 2, w, i % 2 ? 2 : 5);
            if (!(i % 2)) text(g, `${7 - i * 0.5}'`.replace(".5'", "'6\""), w * 0.08, y + 14, 20, "#37474F", { align: "left", weight: 700 });
        }
        text(g, "BOOKING", w / 2, h * 0.96, 30, "#B71C1C", { maxW: w * 0.8 });
    });
    D.decal(chart, 1.25, 1.95, 7.97, 1.25, -3.65, { ry: -Math.PI / 2 });
    D.cluster("booking");
    if (!low) {
        for (const a of [0, 2.1, 4.2]) D.cyl(0.018, 1.32, "#2F363C", 6.62 + Math.cos(a) * 0.18, 0.62, -3.65 + Math.sin(a) * 0.18, { seg: 5, rz: Math.cos(a) * 0.26, rx: -Math.sin(a) * 0.26 });
        D.box(0.34, 0.24, 0.26, "#2F363C", 6.65, 1.36, -3.65);
        D.cyl(0.09, 0.16, "#1B1F22", 6.86, 1.37, -3.65, { seg: 12, rz: Math.PI / 2 });
        D.box(0.1, 0.08, 0.12, "#ECEFF1", 6.6, 1.53, -3.65);           // (the flash)
        D.col(6.4, 6.9, -3.9, -3.4);
    }

    // ── the front counter: a glass partition with aluminium posts, a pass-through slot ──
    D.cluster("counter");
    D.glass(3.5, 0.62, 0.025, -3.0, 1.6, -0.92);
    for (const x of [-4.75, -3.0, -1.25]) D.box(0.05, 0.72, 0.05, "#B0BEC5", x, 1.58, -0.92);
    D.box(3.56, 0.05, 0.07, "#B0BEC5", -3.0, 1.94, -0.92);
    D.box(3.5, 0.03, 0.12, "#B0BEC5", -3.0, 1.27, -0.9);
    const sign = D.paint("counterSign", 512, 120, (g, w, h) => {
        g.fillStyle = NAVY; rrect(g, 0, 0, w, h, 16); g.fill();
        g.strokeStyle = GOLD; g.lineWidth = 6; rrect(g, 6, 6, w - 12, h - 12, 12); g.stroke();
        text(g, "INFORMATION · REPORTS", w / 2, h * 0.52, h * 0.42, "#FFFFFF", { maxW: w * 0.9 });
    });
    D.decal(sign, 1.5, 0.35, -3.0, 2.2, -0.93);
    D.cyl(0.012, 0.3, "#90A4AE", -3.6, 2.5, -0.93, { seg: 4 }); D.cyl(0.012, 0.3, "#90A4AE", -2.4, 2.5, -0.93, { seg: 4 });

    // ── behind the desk: filing cabinets against the back wall, the flag, a coat rack, a sad plant, a bin ──
    D.cluster("backwall");
    for (const [k, x] of [[0, -3.27], [1, -2.65]]) {
        D.block(0.56, 1.36, 0.6, k ? "#7E8D99" : "#8796A1", x, 0, -4.66);
        for (let d = 0; d < 4; d++) {
            D.box(0.5, 0.02, 0.01, "#5C6973", x, 0.33 + d * 0.33, -4.355);
            D.box(0.14, 0.03, 0.03, "#C9D3DA", x, 0.24 + d * 0.33, -4.35);
        }
        D.box(0.4, 0.05, 0.34, k ? "#F5E6C8" : "#E3D3B0", x + 0.02, 1.39, -4.68, { ry: 0.12 * (k ? 1 : -1) });     // (paper on top)
    }
    D.col(-3.58, -2.34, -5, -4.33);
    D.cluster("flag");
    yield "dress";
    // the flag (a precinct flag: navy, a gold badge) on a pole with a gold ball
    D.block(0.36, 0.06, 0.36, "#3E2F24", -0.72, 0, -2.75);
    D.cyl(0.025, 2.35, "#C9A64B", -0.72, 1.2, -2.75, { seg: 6 });
    D.sph(0.05, "#E8C35A", -0.72, 2.41, -2.75);
    D.col(-0.92, -0.52, -2.95, -2.55);
    const flag = D.paint("flag", 300, 220, (g, w, h) => {
        g.fillStyle = "#1F3A6B"; g.fillRect(0, 0, w, h);
        g.fillStyle = GOLD; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
        const cx = w / 2, cy = h / 2, R = h * 0.3;
        g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill();
        g.fillStyle = "rgba(0,0,0,0.18)"; for (let x = w * 0.2; x < w; x += w * 0.25) g.fillRect(x, 0, w * 0.06, h);       // (the folds)
    });
    D.decal(flag, 0.8, 0.58, -0.3, 1.95, -2.74, { ry: -0.25 });
    if (!low) {
        D.cluster("backwall");
        // the coat rack with two caps (between the coffee and the back hallway)
        D.block(0.4, 0.04, 0.4, "#3E2F24", -0.55, 0, -4.6);
        D.cyl(0.03, 1.8, "#4E3B2C", -0.55, 0.9, -4.6, { seg: 6 });
        for (const a of [0.5, 2.6, 4.4]) D.box(0.22, 0.03, 0.03, "#4E3B2C", -0.55 + Math.cos(a) * 0.1, 1.72, -4.6 + Math.sin(a) * 0.1, { ry: -a, rz: 0.4 });
        for (const [dx, dz] of [[0.15, 0.05], [-0.13, -0.08]]) {
            D.cyl(0.13, 0.08, "#1A237E", -0.55 + dx, 1.82, -4.6 + dz, { seg: 12 });
            D.cyl(0.15, 0.02, "#111111", -0.55 + dx, 1.78, -4.6 + dz + 0.05, { seg: 12 });
            D.box(0.06, 0.04, 0.02, GOLD, -0.55 + dx, 1.84, -4.6 + dz + 0.13);
        }
        D.col(-0.78, -0.32, -4.85, -4.35);
        D.cyl(0.17, 0.42, "#5F6B74", -2.42, 0.21, -4.62, { seg: 10, r2: 0.19 });
        D.box(0.1, 0.08, 0.1, "#ECEFF1", -2.4, 0.43, -4.6, { ry: 0.5 });
        // a sad plant beside the confession box (the bin by the coffee: above)
        D.cluster("plant");
        D.cyl(0.2, 0.42, "#B5653A", -5.45, 0.21, -4.55, { seg: 10, r2: 0.24 });
        for (let i = 0; i < 7; i++) { const a = i * 0.9; D.box(0.06, 0.55 - (i % 3) * 0.1, 0.16, i % 2 ? "#6E8B3D" : "#8DA34E", -5.45 + Math.cos(a) * 0.08, 0.68, -4.55 + Math.sin(a) * 0.08, { ry: a, rz: Math.cos(a) * 0.5, rx: Math.sin(a) * 0.5 }); }
        D.box(0.12, 0.2, 0.1, "#C0A040", -5.6, 0.86, -4.5, { rz: 1.2 });                   // (one leaf has given up)
        D.col(-5.7, -5.2, -4.8, -4.3);
    }

    // ── the detectives' pod: two desks face to face, monitors, a typewriter, lamps, chairs ──
    D.cluster("pod");
    const desk = (x0, x1, z, face) => {
        const cx = (x0 + x1) / 2, w = x1 - x0;
        D.box(w, 0.05, 0.78, WOODT, cx, 0.76, z);
        D.block(0.42, 0.73, 0.7, WOOD, x0 + 0.24, 0, z);            // (a drawer pedestal)
        D.block(0.05, 0.73, 0.7, WOOD, x1 - 0.04, 0, z);             // (a leg panel)
        D.box(w - 0.1, 0.4, 0.03, WOOD, cx, 0.53, z - face * 0.36);   // (the modesty panel, the far side)
        for (let d = 0; d < 3; d++) D.box(0.1, 0.02, 0.02, "#D8C9A8", x0 + 0.24, 0.6 - d * 0.22, z + face * 0.36);
    };
    desk(1.45, 3.0, 0.62, 1); desk(3.1, 4.65, 0.62, 1);
    D.col(1.4, 4.7, 0.2, 1.05);
    yield "dress";
    // monitors facing the front (lit screens), one with a sticky note
    const scr = D.paint("screen", 200, 150, (g, w, h) => {
        g.fillStyle = "#0E2A22"; g.fillRect(0, 0, w, h);
        g.fillStyle = "#4CE08A";
        const L = ["> PLATE: LULU 1", "> MINIVAN: 412", "> STATUS: ???", "> COFFEE: LOW", "> _"];
        L.forEach((s, i) => text(g, s, 10, 18 + i * 26, 18, "#4CE08A", { align: "left", weight: 700, font: "monospace" }));
    });
    for (const x of [2.0, 4.1]) {
        D.block(0.5, 0.42, 0.42, BEIGE, x, 0.79, 0.52);
        D.box(0.42, 0.3, 0.06, "#CFC5AC", x, 1.02, 0.75);
        D.box(0.12, 0.04, 0.2, BEIGE, x, 0.81, 0.62);
        D.decal(scr, 0.38, 0.27, x, 1.02, 0.786, { lit: true });
        D.box(0.4, 0.02, 0.14, "#E6E0D0", x, 0.8, 0.88);               // (the keyboard)
    }
    D.box(0.09, 0.09, 0.005, "#FFF176", 2.2, 1.12, 0.79, { rz: 0.15 });
    if (!low) {
        // the typewriter (a classic) on the left desk, a page in it
        D.block(0.42, 0.12, 0.32, "#2E3A33", 2.65, 0.785, 0.7);
        D.box(0.38, 0.06, 0.16, "#3E4C44", 2.65, 0.93, 0.62, { rx: -0.35 });
        for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) D.box(0.035, 0.015, 0.03, "#ECEFF1", 2.52 + k * 0.052, 0.92 + r * 0.016, 0.8 - r * 0.045);
        D.cyl(0.035, 0.46, "#1C221E", 2.65, 0.95, 0.56, { seg: 8, rz: Math.PI / 2 });
        D.box(0.26, 0.3, 0.005, "#FFFFFF", 2.65, 1.1, 0.54, { rx: -0.2 });
        // banker's lamps (brass + a green shade), mugs, paper stacks, in-trays, a phone
        for (const [x, z] of [[1.65, 0.45], [4.45, 0.45]]) {
            D.cyl(0.07, 0.03, "#B8913A", x, 0.8, z, { seg: 10 });
            D.cyl(0.012, 0.3, "#B8913A", x, 0.95, z, { seg: 5 });
            D.box(0.3, 0.06, 0.12, "#1E6B3A", x, 1.11, z + 0.06, { rx: 0.2 });
            D.box(0.26, 0.012, 0.08, "#FFF3C4", x, 1.078, z + 0.06, { rx: 0.2 });
        }
        for (const [x, z, c] of [[3.35, 0.85, "#FFFFFF"], [1.7, 0.85, "#C62828"]]) { D.cyl(0.04, 0.09, c, x, 0.83, z, { seg: 10 }); D.box(0.02, 0.05, 0.03, c, x + 0.05, 0.83, z); }
        for (const [x, z, n] of [[3.55, 0.45, 5], [4.55, 0.85, 3], [1.6, 0.7, 4]]) for (let i = 0; i < n; i++) D.box(0.22, 0.012, 0.3, i % 2 ? "#F5F1E6" : "#FFFFFF", x, 0.792 + i * 0.013, z, { ry: (i % 3 - 1) * 0.08 });
        D.block(0.3, 0.06, 0.24, "#7A6A58", 3.85, 0.785, 0.4); D.block(0.3, 0.06, 0.24, "#7A6A58", 3.85, 0.865, 0.4);
        D.box(0.04, 0.1, 0.04, "#7A6A58", 3.72, 0.84, 0.3); D.box(0.04, 0.1, 0.04, "#7A6A58", 3.98, 0.84, 0.3);
        D.box(0.2, 0.08, 0.16, "#212B33", 3.0, 0.82, 0.78); D.box(0.22, 0.04, 0.06, "#212B33", 3.0, 0.88, 0.74);
    }
    yield "dress";
    // the chairs (on the far side, tucked in: the detectives are out)
    for (const x of [2.1, 3.95]) {
        const z = 0.1;
        D.box(0.48, 0.07, 0.46, "#2C3E50", x, 0.5, z);
        D.box(0.46, 0.5, 0.06, "#2C3E50", x, 0.82, z - 0.24, { rx: -0.08 });
        D.cyl(0.03, 0.38, "#90A4AE", x, 0.27, z, { seg: 6 });
        D.box(0.56, 0.03, 0.05, "#455A64", x, 0.05, z); D.box(0.05, 0.03, 0.56, "#455A64", x, 0.05, z);
    }

    // ── the cell: a bunk over the cot + a bench along its left wall, tally marks, a HANG IN THERE poster ──
    D.cluster("cell");
    for (const [x, z] of [[2.62, -4.83], [4.18, -4.83], [2.62, -4.17], [4.18, -4.17]]) D.box(0.05, 1.68, 0.05, "#4A5560", x, 0.84, z);
    D.box(1.62, 0.07, 0.72, "#4A5560", 3.4, 1.42, -4.5);
    D.box(1.5, 0.1, 0.62, "#90A4AE", 3.4, 1.5, -4.5);
    D.box(1.0, 0.07, 0.64, "#3949AB", 3.6, 1.56, -4.5);
    D.box(0.36, 0.09, 0.5, "#ECEFF1", 2.88, 1.58, -4.52);
    D.block(0.36, 0.06, 1.4, "#6D5A48", 2.7, 0.42, -3.2);
    D.block(0.05, 0.42, 0.05, "#3A4048", 2.7, 0, -3.8); D.block(0.05, 0.42, 0.05, "#3A4048", 2.7, 0, -2.6);
    const tally = D.paint("tally", 256, 140, (g, w, h) => {
        g.strokeStyle = "rgba(230,235,240,0.75)"; g.lineWidth = 5; g.lineCap = "round";
        for (let k = 0; k < 6; k++) { const x0 = 14 + (k % 3) * 80, y0 = 14 + Math.floor(k / 3) * 66;
            for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + i * 13, y0); g.lineTo(x0 + i * 13 + 2, y0 + 48); g.stroke(); }
            g.beginPath(); g.moveTo(x0 - 6, y0 + 40); g.lineTo(x0 + 50, y0 + 8); g.stroke(); }
    });
    D.decal(tally, 0.62, 0.34, 5.45, 1.55, -4.94);
    const hang = D.paint("hang", 200, 260, (g, w, h) => {
        g.fillStyle = "#FFF8E1"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#8D6E63"; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.2, h * 0.12); g.lineTo(w * 0.8, h * 0.12); g.stroke();
        g.fillStyle = "#FFB74D"; g.beginPath(); g.ellipse(w / 2, h * 0.45, w * 0.2, h * 0.2, 0, 0, 7); g.fill();
        g.beginPath(); g.moveTo(w * 0.34, h * 0.3); g.lineTo(w * 0.38, h * 0.18); g.lineTo(w * 0.45, h * 0.28); g.fill();
        g.beginPath(); g.moveTo(w * 0.66, h * 0.3); g.lineTo(w * 0.62, h * 0.18); g.lineTo(w * 0.55, h * 0.28); g.fill();
        g.fillStyle = "#FFB74D"; g.fillRect(w * 0.32, h * 0.13, w * 0.06, h * 0.12); g.fillRect(w * 0.62, h * 0.13, w * 0.06, h * 0.12);
        g.fillStyle = "#3E2723"; g.beginPath(); g.arc(w * 0.43, h * 0.42, 5, 0, 7); g.arc(w * 0.57, h * 0.42, 5, 0, 7); g.fill();
        text(g, "HANG IN", w / 2, h * 0.76, 30, "#5D4037"); text(g, "THERE", w / 2, h * 0.88, 30, "#5D4037");
    });
    D.decal(hang, 0.4, 0.52, 2.53, 1.7, -3.4, { ry: Math.PI / 2 });
    D.col(2.48, 2.92, -3.95, -2.45);

    // ── more ceiling lights (fixtures over the back) + pools of light on the floor under every one ──
    for (const [x, z] of [[-4.5, -3.3], [0.9, -3.3], [4.4, -3.3]]) {
        D.glow(1.8, 0.05, 0.22, x, 3.86, z);
        D.cluster("fixtures", { wall: true, cast: false });
        D.box(1.9, 0.08, 0.32, "#37474F", x, 3.92, z);
    }
    for (const [x, z, r] of [[-4.5, 0, 2.3], [3.5, 0, 2.3], [-4.5, -3.3, 1.7], [0.9, -3.3, 1.7], [4.4, -3.3, 1.5], [0.4, 2.8, 2.0]]) D.pool(x, z, r);

    yield "dress";
    return D.finish();
}
