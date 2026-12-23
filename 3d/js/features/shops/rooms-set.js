// features/shops/rooms-set.js — the pizza shop + the bakery, SET-DRESSED (ci/roomdress): rooms.js builds them from boxes
// (the counter, the oven / the display case, the menu board, three tables, the fridge, the gumball machine); this gives the
// bare walls a tiled (pizza) / beadboard (bakery) wainscot, a painted mural on the left wall, pendant lamps over the counter,
// backs on the block chairs, shakers on the tables, a stack of pizza boxes / a basket of rolls, a doormat, pools of light.
// Static; drawn, never emoji.
//
// Room coordinates (rooms.js): back wall z = −3.6 (the counter at z ≈ −2.1, x −4.1 … 1.7; the menu board x −3 … 0.6),
// the open side z = +3.6 (the door at x 3.2), side walls x = ±5; the tables at (−3.4, 1.2) (−0.8, 1.9) (1.6, 0.9), their
// chairs 0.85 m either side.
import { ctx } from "../../core/ctx.js";
import { dresser, text, rrect, streetView } from "../interiors/dress.js";

export function* dressShopRoom(rt, kind, R) {
    const D = dresser(rt), low = D.low, pizza = kind === "pizza";
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    if (hour == null && ctx.atmos && typeof ctx.atmos.night === "number") hour = ctx.atmos.night > 0.5 ? 22 : 12;
    const W = 10, DEP = 7.2;

    // ── the wainscot: white subway tile with a red stripe (pizza) · warm beadboard (bakery) ──
    const wain = D.paint("wainscot", 512, 280, (g, w, h) => {
        if (pizza) {
            g.fillStyle = "#F4F1EA"; g.fillRect(0, 0, w, h);
            const tw = w / 8, th = h / 7;
            g.strokeStyle = "rgba(120,110,100,0.35)"; g.lineWidth = 3;
            for (let r = 0; r < 7; r++) for (let c = -1; c < 9; c++) g.strokeRect(c * tw + (r % 2) * tw / 2, r * th, tw, th);
            g.fillStyle = "#C62828"; g.fillRect(0, 0, w, h * 0.07); g.fillStyle = "#2E7D32"; g.fillRect(0, h * 0.07, w, h * 0.035);
        } else {
            g.fillStyle = "#B78A5C"; g.fillRect(0, 0, w, h);
            for (let x = 0; x < w; x += 32) { g.fillStyle = "rgba(60,35,15,0.35)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(255,230,190,0.18)"; g.fillRect(x + 4, 0, 3, h); }
            g.fillStyle = "#7A5230"; g.fillRect(0, 0, w, h * 0.08);
        }
    });
    for (let x = -4; x <= 4; x += 2) D.decal(wain, 2.0, 1.1, x, 0.55, -DEP / 2 + 0.005);
    for (const s of [-1, 1]) for (let z = -2.7; z <= 2.7; z += 1.8) D.decal(wain, 1.8, 1.1, s * (W / 2 - 0.075), 0.55, z, { ry: -s * Math.PI / 2 });

    // ── the left wall's mural ──
    const mural = D.paint("mural", 640, 400, (g, w, h) => {
        g.fillStyle = pizza ? "#FFF3E0" : "#FBEFD9"; rrect(g, 0, 0, w, h, 24); g.fill();
        g.strokeStyle = pizza ? "#C62828" : "#8D6E63"; g.lineWidth = 12; rrect(g, 8, 8, w - 16, h - 16, 18); g.stroke();
        if (pizza) {     // a big slice
            const cx = w * 0.3, cy = h * 0.55;
            g.fillStyle = "#E8A33D"; g.beginPath(); g.moveTo(cx - 110, cy - 90); g.quadraticCurveTo(cx, cy - 130, cx + 110, cy - 90); g.lineTo(cx, cy + 120); g.closePath(); g.fill();
            g.fillStyle = "#FFD54F"; g.beginPath(); g.moveTo(cx - 95, cy - 72); g.quadraticCurveTo(cx, cy - 105, cx + 95, cy - 72); g.lineTo(cx, cy + 100); g.closePath(); g.fill();
            g.fillStyle = "#C62828"; for (const [dx, dy] of [[-35, -40], [30, -30], [0, 20], [-10, -75], [40, -70]]) { g.beginPath(); g.arc(cx + dx, cy + dy, 16, 0, 7); g.fill(); }
        } else {         // a braided loaf
            const cx = w * 0.3, cy = h * 0.55;
            g.fillStyle = "#B8722C"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(cx - 100 + i * 50, cy + (i % 2 ? -8 : 8), 42, 34, (i % 2 ? 0.5 : -0.5), 0, 7); g.fill(); }
            g.fillStyle = "#E0A050"; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(cx - 104 + i * 50, cy - 6 + (i % 2 ? -8 : 8), 24, 14, (i % 2 ? 0.5 : -0.5), 0, 7); g.fill(); }
            g.fillStyle = "#FFF8E1"; for (let i = 0; i < 26; i++) g.fillRect(cx - 120 + (i * 37) % 240, cy - 30 + (i * 23) % 50, 4, 3);
        }
        text(g, pizza ? "HAND-TOSSED" : "BAKED FRESH", w * 0.68, h * 0.38, 54, pizza ? "#C62828" : "#6D4C41", { maxW: w * 0.55 });
        text(g, pizza ? "SINCE 1979" : "EVERY MORNING", w * 0.68, h * 0.58, 40, pizza ? "#2E7D32" : "#A1887F", { maxW: w * 0.55 });
        text(g, pizza ? "(the oven is older)" : "(except Shabbos)", w * 0.68, h * 0.74, 26, "#8D6E63", { maxW: w * 0.55, weight: 600 });
    });
    D.decal(mural, 2.6, 1.62, -W / 2 + 0.08, 2.1, 1.2, { ry: Math.PI / 2 });

    // ── pendant lamps over the counter (high: the menu board stays clear) + pools of light ──
    D.cluster("pendants", { wall: true, cast: false });
    for (const x of [-3.55, 1.15]) {          // (either side of the menu board: never across its lettering)
        D.cyl(0.01, 0.42, "#37474F", x, 2.8, -2.4, { seg: 4 });
        D.cyl(0.2, 0.16, pizza ? "#C62828" : "#B08A4A", x, 2.55, -2.4, { seg: 12, r2: 0.07 });
        D.glowBall(0.09, x, 2.46, -2.4);
    }
    for (const [x, z, r] of [[-1.2, -1.6, 2.6], [-3.55, -1.7, 1.2], [1.15, -1.7, 1.2], [-3.4, 1.2, 1.3], [-0.8, 1.9, 1.3], [1.6, 0.9, 1.3]]) D.pool(x, z, r);

    // ── backs on the block chairs (pizza) · the bakery's café bistro sets: a marble top on a cast-iron foot, bentwood chairs
    //    (rooms.js builds the pizza shop's tables; the bakery's are all here — ci/lookpass3) ──
    // (one cluster per TABLE: furniture-sized, so the room camera fades a set that stands right at the lens — one cluster
    //  across the room was too big to ever fade)
    const TABLES = [[-3.4, 1.2], [-0.8, 1.9], [1.6, 0.9]];
    if (pizza) TABLES.forEach(([x, z], k) => {
        D.cluster("chairs" + k);
        D.cyl(0.55, 0.06, "#8D6E63", x, 0.76, z, { seg: 18 }); D.cyl(0.06, 0.74, "#8D6E63", x, 0.37, z, { seg: 8 });
        for (const sd of [-1, 1]) { D.box(0.42, 0.45, 0.42, R.chair, x + sd * 0.85, 0.23, z); D.box(0.06, 0.55, 0.42, R.chair, x + sd * 1.04, 0.72, z); }
    });
    else {
        const IRON = "#2B2B2B", MARBLE = "#EEEAE2", BENT = "#6B4426";
        for (const [x, z] of TABLES) {
            D.cluster("bistro" + x);
            D.cyl(0.5, 0.045, MARBLE, x, 0.77, z, { seg: 20 }); D.cyl(0.505, 0.015, "#C9C2B6", x, 0.742, z, { seg: 20 });
            D.cyl(0.035, 0.72, IRON, x, 0.38, z, { seg: 8 }); D.cyl(0.24, 0.03, IRON, x, 0.02, z, { seg: 12, r2: 0.28 });
            for (const sd of [-1, 1]) {
                const cx = x + sd * 0.85;
                D.cyl(0.21, 0.04, BENT, cx, 0.46, z, { seg: 14 });
                for (const [lx, lz] of [[0.14, 0.14], [-0.14, 0.14], [0.14, -0.14], [-0.14, -0.14]]) D.cyl(0.016, 0.45, BENT, cx + lx, 0.225, z + lz, { seg: 5 });
                // the bentwood back: two uprights + a top rail + a middle rail, on the side away from the table
                const bx = cx + sd * 0.19;
                for (const bz of [-0.15, 0.15]) D.cyl(0.016, 0.5, BENT, bx, 0.72, z + bz, { seg: 5 });
                D.box(0.035, 0.06, 0.34, BENT, bx, 0.96, z); D.box(0.025, 0.035, 0.3, BENT, bx, 0.74, z);
            }
        }
    }
    if (!low) {
        for (const [x, z] of [[-3.4, 1.2], [-0.8, 1.9]]) {
            D.cluster(pizza ? "chairs" + TABLES.findIndex(q => q[0] === x) : "bistro" + x);      // (with their own table's set)
            D.cyl(0.035, 0.11, pizza ? "#E53935" : "#FFFFFF", x - 0.12, 0.85, z - 0.08, { seg: 8 });
            D.cyl(0.035, 0.11, pizza ? "#F5F0E1" : "#C8B58E", x + 0.02, 0.85, z - 0.12, { seg: 8 });
            D.cyl(0.036, 0.02, "#B0BEC5", x - 0.12, 0.915, z - 0.08, { seg: 8 }); D.cyl(0.036, 0.02, "#B0BEC5", x + 0.02, 0.915, z - 0.12, { seg: 8 });
        }
        // a stack of pizza boxes / a basket of rolls at the counter's right end
        D.cluster("counterEnd");
        if (pizza) for (let i = 0; i < 5; i++) D.box(0.46, 0.05, 0.46, i % 2 ? "#E8D4B0" : "#DCC39A", 1.32, 1.11 + i * 0.052, -2.12, { ry: (i % 3 - 1) * 0.06 });
        else { D.cyl(0.22, 0.12, "#8D5A2B", -3.75, 1.14, -2.1, { seg: 12, r2: 0.25 }); for (let i = 0; i < 5; i++) D.sph(0.07, "#D9973F", -3.75 + Math.cos(i * 1.3) * 0.11, 1.22, -2.1 + Math.sin(i * 1.3) * 0.11, { sy: 0.75 }); }
    }

    // ── the upper walls (ci/lookpass3: on a phone held upright the top half of the picture was bare wall) ──
    // a cornice along both side walls (the back wall has its trim) + a high shelf of stock along the right wall
    D.cluster("cornice", { wall: true, cast: false });
    for (const sx of [-1, 1]) { D.box(0.1, 0.16, DEP, R.trim || "#5D4037", sx * (W / 2 - 0.12), 2.88, 0); D.box(0.05, 0.05, DEP, R.trim || "#5D4037", sx * (W / 2 - 0.1), 2.3, 0); }
    yield "dress";
    // (three runs, each furniture-sized and NOT part of the wall: walked up to the right wall, the lens sat by the shelf and
    //  its tins came out huge — a run there fades like any piece at the lens)
    const SX = W / 2 - 0.2, SY = 2.48, seg = z => D.cluster("highShelf" + (z < -1.35 ? 0 : z < 0.15 ? 1 : 2), { cast: false });
    for (const [z0, z1] of [[-3.0, -1.35], [-1.35, 0.15], [0.15, 1.6]]) {
        seg((z0 + z1) / 2);
        D.box(0.3, 0.04, z1 - z0 - 0.02, pizza ? "#6D4C41" : "#8D6E4F", SX, SY, (z0 + z1) / 2);
        D.box(0.05, 0.22, 0.05, "#3E2723", W / 2 - 0.09, SY - 0.12, (z0 + z1) / 2);
    }
    yield "dress";
    // (each prop goes into the run it stands on: seg(z) before it)
    if (!low) {
        if (pizza) {
            // tomato cans, olive-oil tins, a jar of peppers, two pizza peels on hooks below the shelf
            for (let i = 0; i < 6; i++) { const z = -2.7 + i * 0.32; seg(z); D.cyl(0.07, 0.17, "#C62828", SX, SY + 0.105, z, { seg: 10 }); D.cyl(0.071, 0.06, "#F5F0E1", SX, SY + 0.1, z, { seg: 10 }); }
            for (let i = 0; i < 3; i++) { const z = -0.6 + i * 0.36; seg(z); D.box(0.16, 0.3, 0.12, "#2E7D32", SX, SY + 0.17, z); D.box(0.161, 0.08, 0.121, "#F9A825", SX, SY + 0.2, z); D.cyl(0.02, 0.05, "#F9A825", SX, SY + 0.345, z, { seg: 6 }); }
            for (let i = 0; i < 2; i++) { seg(0.6); D.cyl(0.08, 0.2, "#FBC02D", SX, SY + 0.12, 0.6 + i * 0.22, { seg: 10 }); }
            for (const pz of [0.95, 1.35]) { seg(pz); D.box(0.02, 0.62, 0.26, "#C49A6C", W / 2 - 0.1, 1.95, pz); D.cyl(0.13, 0.02, "#C49A6C", W / 2 - 0.1, 2.32, pz, { seg: 12, rz: Math.PI / 2 }); }
        } else {
            // flour sacks, copper pots, glass jars of sprinkles + raisins
            for (let i = 0; i < 3; i++) { const z = -2.65 + i * 0.42; seg(z); D.box(0.24, 0.32, 0.3, "#F3EEE2", SX, SY + 0.18, z); D.sph(0.13, "#F3EEE2", SX, SY + 0.32, z, { sy: 0.45 }); D.box(0.241, 0.06, 0.301, "#8D6E63", SX, SY + 0.12, z); }
            for (let i = 0; i < 3; i++) { const z = -1.2 + i * 0.4; seg(z); D.cyl(0.12 - i * 0.015, 0.16, "#B5652A", SX, SY + 0.1, z, { seg: 12 }); D.box(0.2, 0.025, 0.03, "#B5652A", SX, SY + 0.17, z + 0.16); }
            for (let i = 0; i < 3; i++) { const z = 0.25 + i * 0.3; seg(z); D.cyl(0.075, 0.2, ["#F48FB1", "#6D4C41", "#FFF59D"][i], SX, SY + 0.12, z, { seg: 10 }); D.cyl(0.08, 0.03, "#B0BEC5", SX, SY + 0.235, z, { seg: 10 }); }
        }
    }
    yield "dress";
    // a window onto the street by the door, on the right wall: the hour's sky + the houses across the way, a white frame
    const street = D.paint("streetWin", 300, 360, (g, w, h) => streetView(g, w, h, hour));
    D.decal(street, 1.1, 1.35, W / 2 - 0.075, 1.62, 2.65, { ry: -Math.PI / 2, lit: true });
    D.cluster("streetWinFrame", { wall: true, cast: false });
    for (const dz of [-0.58, 0.58]) D.box(0.08, 1.5, 0.07, "#FAFAFA", W / 2 - 0.1, 1.62, 2.65 + dz);
    for (const dy of [-0.7, 0.7]) D.box(0.08, 0.07, 1.23, "#FAFAFA", W / 2 - 0.1, 1.62 + dy, 2.65);
    D.box(0.05, 1.35, 0.04, "#FAFAFA", W / 2 - 0.1, 1.62, 2.65); D.box(0.05, 0.04, 1.1, "#FAFAFA", W / 2 - 0.1, 1.62, 2.65);
    D.box(0.16, 0.05, 1.3, "#FAFAFA", W / 2 - 0.13, 0.92, 2.65);                       // the sill
    yield "dress";
    // (the shop's gilt lettering faces the street: from inside, just its gold edge line along the glass)
    D.decal(D.paint("winGold", 256, 32, (g, w, h) => { g.fillStyle = pizza ? "#E8B04A" : "#C9A15B"; g.fillRect(0, h * 0.35, w, h * 0.3); }), 1.0, 0.04, W / 2 - 0.07, 1.25, 2.65, { ry: -Math.PI / 2, lit: true });

    if (!pizza) {
        // ── the bread rack (back left): an open wooden frame, four shelves of loaves — challahs, round loaves, baguettes ──
        D.cluster("breadRack");
        const RX = -4.0, RZ = -DEP / 2 + 0.4, WOODR = "#7A5230";
        for (const dx of [-0.78, 0.78]) for (const dz of [-0.22, 0.22]) D.box(0.05, 1.85, 0.05, WOODR, RX + dx, 0.925, RZ + dz);
        for (let k = 0; k < 4; k++) {
            const y = 0.22 + k * 0.44;
            D.box(1.6, 0.03, 0.48, WOODR, RX, y, RZ);
            if (low && k % 2) continue;
            for (let i = 0; i < 5; i++) {
                const x = RX - 0.6 + i * 0.3, kind2 = (i + k) % 3;
                if (kind2 === 0) { for (let b = 0; b < 3; b++) D.sph(0.07, b % 2 ? "#C68B3E" : "#B5752F", x - 0.08 + b * 0.08, y + 0.07, RZ + (b % 2 ? 0.02 : -0.02), { sx: 0.9, sy: 0.6, sz: 1.5 }); }   // a challah, braided
                else if (kind2 === 1) D.sph(0.12, "#A0632B", x, y + 0.06, RZ, { sy: 0.55 });                                                                     // a round loaf
                else D.cyl(0.045, 0.26, "#D7A35A", x, y + 0.05, RZ, { seg: 8, rx: Math.PI / 2 });                                                             // a baguette
            }
        }
        D.box(1.66, 0.04, 0.52, WOODR, RX, 1.86, RZ);
        // ── the coffee station (back right, where the pizza shop has its soda fridge): a cabinet, a silver urn, cups ──
        D.cluster("coffee");
        const CX = 2.7, CZ = -DEP / 2 + 0.38;
        D.box(0.86, 0.9, 0.58, "#6D4C41", CX, 0.45, CZ); D.box(0.9, 0.04, 0.62, "#D7CCC8", CX, 0.92, CZ);
        D.box(0.4, 0.3, 0.02, "#5D4037", CX - 0.2, 0.5, CZ + 0.3); D.box(0.4, 0.3, 0.02, "#5D4037", CX + 0.2, 0.5, CZ + 0.3);
        D.cyl(0.17, 0.46, "#B0BEC5", CX - 0.12, 1.17, CZ - 0.05, { seg: 14 }); D.sph(0.17, "#90A4AE", CX - 0.12, 1.4, CZ - 0.05, { sy: 0.35 });
        D.cyl(0.03, 0.04, "#263238", CX - 0.12, 1.47, CZ - 0.05, { seg: 8 });
        D.box(0.05, 0.05, 0.1, "#263238", CX - 0.12, 1.05, CZ + 0.15);
        for (const sd of [-1, 1]) D.box(0.04, 0.1, 0.04, "#263238", CX - 0.12 + sd * 0.15, 1.1, CZ - 0.05);
        for (let i = 0; i < 4; i++) D.cyl(0.045, 0.05, "#FFFFFF", CX + 0.25, 0.965 + i * 0.045, CZ, { seg: 10, r2: 0.035 });
        D.box(0.16, 0.12, 0.1, "#E0E0E0", CX + 0.25, 1.0, CZ - 0.18);
        const coffeeSign = D.paint("coffeeSign", 256, 120, (g, w, h) => { g.fillStyle = "#2E2420"; rrect(g, 0, 0, w, h, 14); g.fill(); text(g, "COFFEE", w / 2, h * 0.42, 40, "#FFE0B2"); text(g, "1 · pour your own", w / 2, h * 0.76, 22, "#BCAAA4", { weight: 600 }); });
        D.decal(coffeeSign, 0.6, 0.28, CX, 1.75, -DEP / 2 + 0.02);
    }

    // ── the bare band above the tile: a lit sign right of the menu board + the wall of fame continued along the right wall ──
    const neon = D.paint("neon", 300, 200, (g, w, h) => {
        g.fillStyle = "#1B1B1B"; rrect(g, 0, 0, w, h, 18); g.fill();
        g.lineJoin = "round"; g.lineCap = "round";
        const glow = (c, wdt) => { g.shadowColor = c; g.shadowBlur = 18; g.strokeStyle = c; g.lineWidth = wdt; };
        if (pizza) { glow("#FFB300", 8); g.beginPath(); g.moveTo(w * 0.2, h * 0.22); g.quadraticCurveTo(w * 0.5, h * 0.08, w * 0.8, h * 0.22); g.lineTo(w * 0.5, h * 0.82); g.closePath(); g.stroke();
            glow("#FF5252", 6); for (const [x, y] of [[0.42, 0.32], [0.58, 0.36], [0.5, 0.52]]) { g.beginPath(); g.arc(w * x, h * y, 10, 0, 7); g.stroke(); } }
        else { glow("#FFB300", 8); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(w * (0.26 + i * 0.16), h * 0.48 + (i % 2 ? -8 : 8), 26, 20, i % 2 ? 0.5 : -0.5, 0, 7); g.stroke(); } }
        g.shadowBlur = 0;
        text(g, pizza ? "HOT" : "FRESH", w / 2, h * 0.9, 28, pizza ? "#FF5252" : "#FFD180");
    });
    D.decal(neon, 0.9, 0.6, 1.5, 2.05, -DEP / 2 + 0.02, { lit: true });
    const fame = (k) => D.paint("fame" + k, 200, 240, (g, w, h) => {
        g.fillStyle = "#5D4037"; g.fillRect(0, 0, w, h); g.fillStyle = "#FFFFFF"; g.fillRect(12, 12, w - 24, h - 24);
        g.fillStyle = ["#90CAF9", "#FFCC80", "#C5E1A5"][k]; g.fillRect(22, 22, w - 44, h - 90);
        const cx = w / 2, cy = 90; g.fillStyle = "#F1C9A5"; g.beginPath(); g.arc(cx, cy, 28, 0, 7); g.fill();
        g.fillStyle = ["#3E2723", "#212121", "#8D6E63"][k]; g.beginPath(); g.arc(cx, cy - 12, 28, Math.PI, 0); g.fill();
        g.fillStyle = ["#1565C0", "#C62828", "#2E7D32"][k]; g.beginPath(); g.ellipse(cx, cy + 62, 44, 30, 0, Math.PI, 0); g.fill();
        g.strokeStyle = "#263238"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy + 6, 10, 0.2, Math.PI - 0.2); g.stroke();
        text(g, ["A CANTOR", "A RABBI'S COUSIN", "THE MAYOR (ONCE)"][k], w / 2, h - 44, 18, "#3E2723", { maxW: w - 30 });
        text(g, "ate here", w / 2, h - 22, 14, "#8D6E63", { weight: 600 });
    });
    for (let k = 0; k < 3; k++) D.decal(fame(k), 0.55, 0.66, W / 2 - 0.08, 1.75, -0.9 + k * 1.05, { ry: -Math.PI / 2 });

    // ── the room's clock on the back wall, right (features/alive's own would land on the menu board) ──
    D.clock(4.2, 2.3, -DEP / 2 + 0.03, 0);

    // ── a doormat at the door ──
    const mat = D.paint("doormat", 300, 180, (g, w, h) => {
        g.fillStyle = "#3B3330"; rrect(g, 0, 0, w, h, 18); g.fill();
        g.strokeStyle = "#5A4E48"; g.lineWidth = 8; rrect(g, 12, 12, w - 24, h - 24, 12); g.stroke();
        text(g, pizza ? "COME IN · WE'RE HOT" : "COME IN · IT'S WARM", w / 2, h / 2 + 2, 30, "#9C8F86", { maxW: w * 0.84 });
    });
    D.decal(mat, 1.2, 0.72, 3.2, 0.014, 2.85, { rx: -Math.PI / 2 });
    yield "dress";
    const out = D.finish();
    yield "dress";
    // (the high shelf's runs fade whenever the lens has them nearer than her — over the lens, its tins came out huge)
    rt.set.scene.traverse(m => { if (m.isMesh && /^Dress_highShelf/.test(m.name)) m.userData.fadeNear = true; });
    return out;
}
