// features/timessq/place.js — 🏙️ THE SQUARE ITSELF, built once a visit: the fourteen fronts round the bow-tie, the theater's marquee, the
// narrow tower, the shops' windows + boards (one painted atlas), the paved plaza + the island, the red steps with the ticket booth in
// their back, bollards, lamps, tables, planters. Merged: a draw for what is solid, one for glass, one for what shines, one for what is painted, one for
// the paving. The screens are screens.js'. Everything in Manhattan's town-local metres.
import * as THREE from "three";
import { Geo, mulberry } from "../farm/geo.js";
import { ctx } from "../../core/ctx.js";
import { seeThrough, LEAF_FLAG } from "../../core/seethrough.js";
import { SEGS, BUILDINGS, DEPTH, SCREENS, BLADES, BULBS, TICK, TOWER, THEATER, STEPS, PLAZA, ISLAND, plazaX, islandX, on, aveX, BX, CURB_M, SEC, NORTH, ELBOW } from "./layout.js";
import { SHOPS } from "./data.js";
import { words } from "./art.js";
import { pieces, meet } from "./screens.js";

// ── the painted atlas: shop boards, shop windows, the theater ──
const AW = 1024, AH = 2048, REG = {};
const reg = (id, x, y, w, h) => { REG[id] = [x, y, w, h]; };
SHOPS.forEach((s, i) => reg("shop" + i, (i % 2) * 512, Math.floor(i / 2) * 80, 512, 80));
["globes", "hats", "bags", "food"].forEach((k, i) => reg(k, (i % 2) * 512, 480 + Math.floor(i / 2) * 192, 512, 192));
reg("marquee", 0, 864, 1024, 128); reg("marqueeSide", 0, 992, 256, 192); reg("booth", 256, 992, 768, 192); reg("posters", 0, 1184, 1024, 256); reg("schmaltz", 0, 1440, 128, 608); reg("doors", 128, 1440, 512, 256); reg("midtown", 128, 1696, 896, 192); reg("steps", 640, 1440, 384, 128); reg("subway", 128, 1888, 512, 128);
const BOLD = s => `900 ${s}px "Fredoka", "Arial Black", Arial, sans-serif`;
function windowOf(kind, g, w, h) {
    const bg = { globes: ["#FFF3E0", "#FFCC80"], hats: ["#E8EAF6", "#9FA8DA"], bags: ["#E0F7FA", "#80DEEA"], food: ["#FFFDE7", "#FFD54F"] }[kind], G = g.createLinearGradient(0, 0, 0, h);
    G.addColorStop(0, bg[0]); G.addColorStop(1, bg[1]); g.fillStyle = G; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(80,50,30,.8)"; g.fillRect(0, h * 0.44, w, 7); g.fillRect(0, h * 0.93, w, 14);
    const O = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 4; g.strokeStyle = "#2A1A30"; g.stroke(); };
    for (let i = 0; i < 9; i++) for (const [row, y] of [[0, h * 0.44], [1, h * 0.93]]) {
        const x = 30 + i * 56 + row * 6, c = ["#E53935", "#1E88E5", "#43A047", "#FDD835", "#8E24AA", "#FB8C00"][(i * 5 + row * 2) % 6]; g.lineWidth = 4; g.strokeStyle = "#2A1A30";
        if (kind === "globes") { O(x, y - 32, 21, "#B3E5FC"); g.fillStyle = c; g.fillRect(x - 5, y - 46, 10, 24); g.fillStyle = "#6D4C41"; g.fillRect(x - 17, y - 14, 34, 14); }
        else if (kind === "hats") { g.fillStyle = i % 3 ? "#1B1B1F" : "#6D4C41"; g.fillRect(x - 15, y - 34, 30, 26); g.beginPath(); g.ellipse(x, y - 8, 26, 7, 0, 0, 7); g.fill(); g.fillStyle = c; g.fillRect(x - 15, y - 17, 30, 5); }
        else if (kind === "bags") { g.fillStyle = c; g.beginPath(); g.roundRect(x - 20, y - 42, 40, 42, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 8, y - 42); g.lineTo(x - 8, y - 56); g.lineTo(x + 8, y - 56); g.lineTo(x + 8, y - 42); g.stroke(); }
        else { O(x, y - 22, 20, i % 2 ? "#FFB74D" : "#E57373"); O(x, y - 22, 6, i % 2 ? "#FFF3E0" : "#FFF176"); }
    }
}
const PAINT = {
    marquee(g, w, h) { g.fillStyle = "#FFF6DC"; g.fillRect(0, 0, w, h); for (let y = h / 3; y < h; y += h / 3) { g.fillStyle = "rgba(150,110,60,.35)"; g.fillRect(0, y, w, 2); } words(g, "KVETCH THE MUSICAL", w / 2, h * 0.36, w * 0.9, h * 0.52, "#C2185B", 1, "#FFFFFF"); words(g, "TONIGHT · IT'S COLD IN HERE · SOMEBODY SAY SOMETHING", w / 2, h * 0.8, w * 0.92, h * 0.26, "#1B1020", 1, "#FFF6DC"); },
    marqueeSide(g, w, h) { g.fillStyle = "#FFF6DC"; g.fillRect(0, 0, w, h); words(g, "KVETCH TONIGHT", w / 2, h / 2, w * 0.86, h * 0.8, "#C2185B", 2, "#FFFFFF"); },
    booth(g, w, h) { g.fillStyle = "#B71C1C"; g.fillRect(0, 0, w, h); words(g, "HALF-PRICE TICKETS", w / 2, h * 0.36, w * 0.92, h * 0.5, "#FFFFFF", 1); words(g, "(TO HALF THE SHOW)", w / 2, h * 0.78, w * 0.7, h * 0.26, "#FFE082", 1); },
    steps(g, w, h) { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); words(g, "SIT. EVERYBODY'S SITTING.", w / 2, h / 2, w * 0.9, h * 0.8, "#C62828", 2, "#FFFFFF"); },
    posters(g, w, h) {
        [["KVETCH", "THE MUSICAL", "#880E4F", "#FFE57F"], ["THE PHANTOM OF THE KUGEL", "IT WAS HIM", "#1A237E", "#FFB74D"], ["TWELVE ANGRY MECHUTANIM", "NO WINDOWS", "#4E342E", "#FFFFFF"], ["\"I SAT. I STOOD. I LEFT.\"", "THE SHMOOZE", "#FFF8E1", "#B71C1C"]].forEach(([a, b, bg, ink], i) => {
            const x = i * 256; g.fillStyle = "#C9A227"; g.fillRect(x, 0, 256, h); g.fillStyle = bg; g.fillRect(x + 10, 10, 236, h - 20); words(g, a, x + 128, h * 0.4, 216, h * 0.6, ink, 4); words(g, b, x + 128, h * 0.85, 200, h * 0.14, ink, 1);
        });
    },
    schmaltz(g, w, h) { g.fillStyle = "#7B0F24"; g.fillRect(0, 0, w, h); g.strokeStyle = "#FFC94D"; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#FFF2CC"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = BOLD(76); "SCHMALTZ".split("").forEach((c, i) => g.fillText(c, w / 2, 48 + i * 73)); },
    doors(g, w, h) { g.fillStyle = "#3B0A14"; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const x = 8 + i * 126; g.fillStyle = "#E6C766"; g.fillRect(x, 6, 118, h); const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, "#FFF1C2"); G.addColorStop(1, "#E89B4B"); g.fillStyle = G; g.fillRect(x + 9, 16, 100, h - 40); g.fillStyle = "#8D6E1F"; g.fillRect(x + (i % 2 ? 14 : 94), h * 0.5, 9, 44); } },
    midtown(g, w, h) { g.fillStyle = "#F57C00"; g.fillRect(0, 0, w, h); words(g, "MIDTOWN — UNDER CONSTRUCTION", w / 2, h * 0.38, w * 0.92, h * 0.46, "#111111", 1, "#F57C00"); words(g, "(the rest of it. be patient. it's Manhattan.)", w / 2, h * 0.76, w * 0.8, h * 0.24, "#FFFFFF", 1, "#7A3B00"); },
    subway(g, w, h) { g.fillStyle = "#111"; g.fillRect(0, 0, w, h); words(g, "SUBWAY", w / 2, h / 2, w * 0.8, h * 0.7, "#FFFFFF", 1, "#111111"); },
};
function atlas() {
    const c = document.createElement("canvas"); c.width = AW; c.height = AH;
    const g = c.getContext("2d");
    for (const [id, [x, y, w, h]] of Object.entries(REG)) {
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
        if (id.startsWith("shop")) { const [t, bg, ink] = SHOPS[+id.slice(4)]; g.fillStyle = bg; g.fillRect(0, 0, w, h); words(g, t, w / 2, h / 2, w * 0.92, h * 0.72, ink, 1, bg); }
        else if (PAINT[id]) PAINT[id](g, w, h); else windowOf(id, g, w, h);
        g.restore();
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
const uvOf = (id, k0 = 0, k1 = 1) => { const [x, y, w, h] = REG[id]; return [(x + 1 + k0 * (w - 2)) / AW, 1 - (y + h - 1) / AH, (x + 1 + k1 * (w - 2)) / AW, 1 - (y + 1) / AH]; };

/** The paving's picture: dark granite with pale joints, a few lighter stones. 4 m a tile. */
function paving() {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), R = mulberry(9);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const k = R(); g.fillStyle = k < 0.1 ? "#A9A6A8" : k < 0.45 ? "#77757C" : k < 0.75 ? "#6E6C73" : "#7F7D84"; g.fillRect(((x + (y % 2) * 0.5) % 8) * 32, y * 32, 32, 32); if (y % 2 && x === 7) g.fillRect(-16, y * 32, 32, 32); }
    g.strokeStyle = "rgba(38,36,44,.55)"; g.lineWidth = 2; for (let y = 0; y <= 8; y++) { g.beginPath(); g.moveTo(0, y * 32); g.lineTo(256, y * 32); g.stroke(); for (let x = 0; x < 9; x++) { g.beginPath(); g.moveTo((x + (y % 2) * 0.5) * 32, y * 32); g.lineTo((x + (y % 2) * 0.5) * 32, y * 32 + 32); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
}

/** Everything that stands: → { group, cols: [[x, z, r]] (town-local), tick(night, quiet), dispose() , tris }. */
export function buildPlace({ cheap = false } = {}) {
    const group = new THREE.Group(); group.name = "TimesSqPlace";
    const G = new Geo(3), GL = new Geo(4), LT = new Geo(5), NW = new Geo(8), T = new Geo(6), R = mulberry(85), cols = [];
    const P3 = (s, u, b, y) => { const p = on(s, u, b); return [p.x, y, p.z]; };
    /** A box on a front: u0 … u1 along it, y0 … y1, b0 … b1 out from it. */
    const bx = (B, s, u0, u1, y0, y1, b0, b1, c) => { const S = SEGS[s], p = on(s, (u0 + u1) / 2, (b0 + b1) / 2); B.rbox(p.x, y0, p.z, Math.atan2(S.nx, S.nz), Math.abs(u1 - u0), y1 - y0, Math.abs(b1 - b0), c); };
    /** A flat quad on a front, seen from the street (left foot, right foot). */
    const lr = (s, u0, u1) => (SEGS[s].side > 0 ? [u1, u0] : [u0, u1]);
    const pane = (B, s, u0, u1, y0, y1, b, c) => { const [l, r] = lr(s, u0, u1); B.quad(P3(s, l, b, y0), P3(s, r, b, y0), P3(s, r, b, y1), P3(s, l, b, y1), c); };
    const pic = (id, s, u0, u1, y0, y1, b, k0, k1) => { const [l, r] = lr(s, u0, u1); T.face(P3(s, l, b, y0), P3(s, r, b, y0), P3(s, r, b, y1), P3(s, l, b, y1), uvOf(id, k0, k1)); };
    const hidden = (s, u, y) => SCREENS.some(S => y > S.y0 - 1.6 && y < S.y1 + 0.6 && S.parts.some(([q, a, b]) => q === s && u > a - 1.2 && u < b + 1.2));
    /** A floor plan's walls (its street sides counter-clockwise from above, seen from outside) + its flat roof. */
    const prism = (pts, h, c, roof) => {
        let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
        const L = area > 0 ? pts.slice().reverse() : pts;        // (+x east, +z north: seen from outside the wall runs left → right this way round)
        L.forEach((p, i) => { const q = L[(i + 1) % L.length]; G.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], c); });
        G.poly(L.map(p => [p[0], h, p[1]]), roof);
    };
    const wallCols = pts => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), cx = pts.reduce((a, b) => a + b[0], 0) / pts.length, cz = pts.reduce((a, b) => a + b[1], 0) / pts.length; for (let u = 0; u <= len; u += 2.4) { const x = p[0] + (q[0] - p[0]) * u / len, z = p[1] + (q[1] - p[1]) * u / len, d = Math.hypot(cx - x, cz - z) || 1; cols.push([x + (cx - x) / d * 1.5, z + (cz - z) / d * 1.5, 1.6]); } });

    // ── the fronts ──
    const WINLIT = ["#FFE0A3", "#FFD180", "#FFF3D0", "#B3E5FC", "#FFCC80"], DISP = ["globes", "hats", "bags", "food"];
    let di = 0;
    for (const B of BUILDINGS) {
        const F = B.front, pts = [on(F[0][0], F[0][1])]; for (const [s, , u1] of F) pts.push(on(s, u1));
        const last = F[F.length - 1], back = [on(last[0], last[2], -DEPTH)];
        if (F.length > 1 && !B.elbow) { const a = on(F[0][0], F[0][1], -DEPTH); back.push(a); } else back.push(on(F[0][0], F[0][1], -DEPTH));
        const poly = pts.concat(back).map(p => [p.x, p.z]);
        prism(poly, B.h, B.wall, "#5B5560"); wallCols(poly);
        for (const [s, u0, u1] of F) {
            bx(G, s, u0, u1, B.h, B.h + 1.3, -0.6, 0.55, B.trim); bx(G, s, u0, u1, B.h - 2.2, B.h - 1.8, 0, 0.3, B.trim); bx(G, s, u0, u1, 7.3, 7.7, 0, 0.5, B.trim);
            for (const u of [u0 + 0.35, u1 - 0.35]) bx(G, s, u - 0.35, u + 0.35, 0, B.h - 2, 0, 0.35, B.trim);
            // the windows: a pane each (a warm one behind it that comes on after dark), none behind a screen
            const n = Math.max(2, Math.round((u1 - u0 - 2) / 2.7)), w = (u1 - u0 - 2) / n;
            for (let y = 9; y < B.h - 4; y += 3.4) { bx(G, s, u0 + 0.7, u1 - 0.7, y - 0.55, y - 0.3, 0, 0.16, B.trim); for (let i = 0; i < n; i++) { const u = u0 + 1 + (i + 0.5) * w; if (hidden(s, u, y + 1.1)) continue; pane(GL, s, u - w * 0.36, u + w * 0.36, y, y + 2.2, 0.06, R() < 0.5 ? "#6E93AB" : "#7FA6BD"); if (R() < 0.42) pane(NW, s, u - w * 0.36, u + w * 0.36, y, y + 2.2, 0.09, WINLIT[Math.floor(R() * 5)]); } }
            if (B.theater) continue;
            // the shops
            const m = Math.max(1, Math.round((u1 - u0) / 11)), sw = (u1 - u0) / m;
            for (let i = 0; i < m; i++) {
                const a = u0 + i * sw + 0.5, b = a + sw - 1, k = B.shops[(i + (s === F[0][0] ? 0 : 2)) % B.shops.length], c = SHOPS[k][1], door = a + (b - a) * 0.5;
                bx(G, s, a - 0.5, a, 0, 5.6, 0, 0.5, B.trim); bx(G, s, b, b + 0.5, 0, 5.6, 0, 0.5, B.trim); bx(G, s, a, b, 0, 0.5, 0, 0.35, "#3A3440");
                pic(DISP[di++ % 4], s, a, door - 0.95, 0.5, 3.5, 0.3, 0, 0.8); pic(DISP[di % 4], s, door + 0.95, b, 0.5, 3.5, 0.3, 0.1, 0.9);
                bx(G, s, door - 0.95, door + 0.95, 0, 3.5, 0, 0.12, "#241C2A"); pane(LT, s, door - 0.72, door + 0.72, 0.1, 2.7, 0.16, "#FFE9B8"); bx(G, s, door + 0.42, door + 0.52, 1.0, 1.7, 0.16, 0.26, "#C9A227");
                bx(G, s, a - 0.2, b + 0.2, 3.7, 5.4, 0, 0.55, c); pic("shop" + k, s, a + 0.2, b - 0.2, 3.85, 5.25, 0.58);
                if (i % 2 === 0) { const [l, r] = lr(s, a, b), sh = new THREE.Color(c).offsetHSL(0, 0, 0.08).getStyle(); G.quad(P3(s, l, 2.0, 3.05), P3(s, r, 2.0, 3.05), P3(s, r, 0.5, 3.75), P3(s, l, 0.5, 3.75), sh, true); }
            }
        }
        // on the roof: a water tower or a box of machines
        const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]);
        if (R() < 0.5) { for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) G.rbox(c[0] + x, B.h, c[1] + z, 0, 0.2, 2.6, 0.2, "#4E342E"); G.prim("cyl12", c[0], B.h + 2.6, c[1], 0, 1.9, 3.2, 1.9, "#6D4C41"); G.prim("cone12", c[0], B.h + 5.8, c[1], 0, 2.1, 1.3, 2.1, "#4E342E"); }
        else G.rbox(c[0], B.h, c[1], 0.4, 6, 2.6, 5, "#8A8790");
    }

    // ── the theater's front: gold doors, posters, the marquee over the pavement, its name down the side ──
    { const s = THEATER.seg, a = THEATER.u0 + 0.7, b = THEATER.u1 - 0.7, m = THEATER.door;
      bx(G, s, a, b, 0, 4.9, 0, 0.12, "#5A1322"); pic("doors", s, m - 5.2, m + 5.2, 0, 4.2, 0.2); pic("posters", s, a + 0.6, m - 5.8, 0.6, 4.1, 0.2, 0, 0.5); pic("posters", s, m + 5.8, b - 0.6, 0.6, 4.1, 0.2, 0.5, 1);
      bx(G, s, a - 0.2, b + 0.2, 4.95, 8.6, 0, 3.55, "#7B0F24"); bx(G, s, a - 0.4, b + 0.4, 8.6, 9.0, 0, 3.8, "#E6C766"); pane(LT, s, a, b, 4.95, 4.95, 0, "#FFF1C2");
      pic("marquee", s, a + 0.2, b - 0.2, 5.6, 7.95, 3.6);
      const S = SEGS[s]; for (const [u, k] of [[a - 0.25, -1], [b + 0.25, 1]]) { const A = P3(s, u, k * S.side < 0 ? 0.2 : 3.4, 5.6), C = P3(s, u, k * S.side < 0 ? 3.4 : 0.2, 5.6); T.face(k > 0 ? C : C, k > 0 ? A : A, [A[0], 7.95, A[2]], [C[0], 7.95, C[2]], uvOf("marqueeSide"), true); }
      { const l = on(s, a, 0.1), r = on(s, b, 0.1), l2 = on(s, a, 3.5), r2 = on(s, b, 3.5); LT.quad([l.x, 4.93, l.z], [l2.x, 4.93, l2.z], [r2.x, 4.93, r2.z], [r.x, 4.93, r.z], "#FFE7B0", true); }
      bx(G, s, a - 0.6, a - 0.25, 10, 27, 0.1, 3.0, "#5A1322"); { const A = P3(s, a - 0.64, 0.2, 10.2), C = P3(s, a - 0.64, 2.9, 10.2), A2 = P3(s, a - 0.21, 0.2, 10.2), C2 = P3(s, a - 0.21, 2.9, 10.2), up = p => [p[0], 26.8, p[2]]; T.face(A, C, up(C), up(A), uvOf("schmaltz")); T.face(C2, A2, up(A2), up(C2), uvOf("schmaltz")); } }

    // ── the tower at the head of the square ──
    { const t = TOWER; prism(t.pts, t.h, "#2B2B33", "#3A3A44"); wallCols(t.pts);
      for (const [s, len] of [["towerS", SEGS.towerS.L], ["towerW", SEGS.towerW.L], ["towerE", SEGS.towerE.L]]) {
          bx(G, s, 0, len, t.h, t.h + 1.4, -0.4, 0.5, "#C9A227"); bx(G, s, 0, len, 8.3, 8.8, 0, 0.6, "#C9A227"); bx(G, s, 0, len, 0, 0.6, 0, 0.3, "#17171C"); for (const u of [0.3, len - 0.3]) bx(G, s, u - 0.3, u + 0.3, 0, t.h, 0, 0.45, "#4A4A55");
          pane(LT, s, 0.8, len - 0.8, 0.7, 5.2, 0.12, "#FFE3A6"); for (let u = 0.8; u < len - 0.5; u += 2.3) bx(G, s, u - 0.08, u + 0.08, 0.6, 5.3, 0.1, 0.24, "#17171C");
          for (let y = 11; y < t.h - 3; y += 3.4) for (let u = 1.6; u < len - 1; u += 2.6) if (!hidden(s, u, y + 1)) { pane(GL, s, u - 0.9, u + 0.9, y, y + 2.1, 0.08, "#5E87A6"); if (R() < 0.4) pane(NW, s, u - 0.9, u + 0.9, y, y + 2.1, 0.1, "#FFE0A3"); } }
      const cx = t.cx, cz = t.z0 + 7; G.rbox(cx, t.h, cz + 2, 0, 9, 3, 8, "#3A3A44"); G.prim("cyl12", cx, t.h + 3, cz, 0, 0.32, t.pole, 0.32, "#CFD8DC"); for (const a of [0, 1, 2, 3]) G.stick(cx + Math.cos(a * 1.571 + 0.785) * 3, t.h + 3, cz + Math.sin(a * 1.571 + 0.785) * 3, cx, t.h + 8, cz, 0.16, "#90A4AE"); }

    // ── what holds the screens: a dark frame round each, a cabinet behind it ──
    const frame = (parts, y0, y1, b, c) => { const P = pieces(parts); P.list.forEach((p, i) => {
        const n = P.list[i + 1], q = P.list[i - 1], b0 = 0.05, b1 = b - 0.03, A0 = q ? meet(q, p, b0) : on(p.s, p.l, b0), A1 = q ? meet(q, p, b1) : on(p.s, p.l, b1), B0 = n ? meet(p, n, b0) : on(p.s, p.r, b0), B1 = n ? meet(p, n, b1) : on(p.s, p.r, b1), e = 0.28;
        G.quad([A1.x, y1 + e, A1.z], [B1.x, y1 + e, B1.z], [B0.x, y1 + e, B0.z], [A0.x, y1 + e, A0.z], c); G.quad([A0.x, y0 - e, A0.z], [B0.x, y0 - e, B0.z], [B1.x, y0 - e, B1.z], [A1.x, y0 - e, A1.z], c); G.quad([A1.x, y0 - e, A1.z], [B1.x, y0 - e, B1.z], [B1.x, y1 + e, B1.z], [A1.x, y1 + e, A1.z], c);
        if (!q) G.quad([A0.x, y0 - e, A0.z], [A1.x, y0 - e, A1.z], [A1.x, y1 + e, A1.z], [A0.x, y1 + e, A0.z], c); if (!n) G.quad([B1.x, y0 - e, B1.z], [B0.x, y0 - e, B0.z], [B0.x, y1 + e, B0.z], [B1.x, y1 + e, B1.z], c); }); };
    for (const S of SCREENS) frame(S.parts, S.y0, S.y1, S.b, "#15131A");
    for (const K of TICK) frame(K.parts, K.y, K.y + K.h, K.b, "#15131A");
    for (const [s, u, y0, y1, out] of BLADES) bx(G, s, u - 0.13, u + 0.13, y0 - 0.3, y1 + 0.3, 0.1, out + 0.62, "#15131A");
    for (const [s, u0, u1, y, h, b] of BULBS) if (b < 3) bx(G, s, u0, u1, y - 0.06, y + h + 0.06, 0.1, b - 0.02, "#4A0E1A");

    // ── the ground: the plaza + the island, a step up from the road ──
    const PV = new Geo(7), slab = (z0, z1, X) => { const n = Math.ceil((z1 - z0) / 6); for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, [ax, bx1] = X(a), [cx, dx] = X(b), p = [[bx1, 0.075, a], [ax, 0.075, a], [cx, 0.075, b], [dx, 0.075, b]]; for (const k of [0, 1, 2, 0, 2, 3]) PV._v(...p[k], 1, 1, 1, p[k][0] / 5, p[k][2] / 5); G.quad([ax, 0, a], [cx, 0, b], [cx, 0.13, b], [ax, 0.13, a], "#D8D4CC", true); G.quad([bx1, 0, a], [dx, 0, b], [dx, 0.13, b], [bx1, 0.13, a], "#D8D4CC", true);
        for (const [x0, z0b, x1, z1b, w] of [[ax, a, cx, b, 0.35], [dx, b, bx1, a, 0.35]]) { const L = Math.hypot(x1 - x0, z1b - z0b), nx = (z1b - z0b) / L * w, nz = -(x1 - x0) / L * w; G.quad([x0, 0.13, z0b], [x1, 0.13, z1b], [x1 + nx, 0.13, z1b + nz], [x0 + nx, 0.13, z0b + nz], "#D8D4CC", true); } } };
    slab(PLAZA.z0, PLAZA.z1, plazaX); slab(ISLAND.z0, ISLAND.z1, islandX);

    // ── the red steps (they look north) + the ticket booth in their back, facing Canal St ──
    { const S = STEPS, x0 = S.x - S.w / 2, x1 = S.x + S.w / 2, top = S.n * S.rise;
      for (let i = 0; i < S.n; i++) { const z = S.z0 + i * S.run, y = top - i * S.rise; G.box(x0, x1, 0, y, z, z + S.run, "#C62828"); LT.quad([x1, y - S.rise + 0.04, z + S.run + 0.012], [x0, y - S.rise + 0.04, z + S.run + 0.012], [x0, y - 0.05, z + S.run + 0.012], [x1, y - 0.05, z + S.run + 0.012], i % 2 ? "#FF5A4D" : "#FF7A66"); }
      for (const x of [x0 - 0.12, x1]) for (let i = 0; i < S.n; i++) G.box(x, x + 0.12, 0, top - i * S.rise + 0.75, S.z0 + i * S.run, S.z0 + (i + 1) * S.run, "#8E1B1B");
      G.box(x0, x1, top, top + 0.9, S.z0 - 0.2, S.z0, "#8E1B1B"); G.box(x0 - 0.3, x1 + 0.3, 0, 0.9, S.z0 - 0.5, S.z0, "#7F1515"); G.box(x0 - 0.5, x1 + 0.5, 3.0, 3.2, S.z0 - 2.0, S.z0, "#7F1515");
      const f = (id, a, b, y0, y1, z) => T.face([b, y0, z], [a, y0, z], [a, y1, z], [b, y1, z], uvOf(id)); f("booth", x0 + 0.5, x1 - 0.5, 3.2, 5.6, S.z0 - 0.22); f("steps", x0 + 0.2, x0 + 3.2, 0.2, 1.1, S.z0 - 0.52);
      for (let i = 0; i < 6; i++) { const a = x0 + 1 + i * 3, c = a + 2.2; LT.quad([c, 1.0, S.z0 - 0.02], [a, 1.0, S.z0 - 0.02], [a, 2.8, S.z0 - 0.02], [c, 2.8, S.z0 - 0.02], "#FFE9B8"); G.box(a - 0.1, a, 0.9, 2.9, S.z0 - 0.12, S.z0, "#3A0A0A"); G.box(c, c + 0.1, 0.9, 2.9, S.z0 - 0.12, S.z0, "#3A0A0A"); G.box(a, c, 1.55, 1.62, S.z0 - 0.1, S.z0, "#3A0A0A"); }
      for (let x = x0; x <= x1; x += 1.8) cols.push([x, S.z0 + 0.8, 1.1]); for (let z = S.z0 + 1; z < S.z0 + S.n * S.run; z += 1.5) cols.push([x0, z, 0.5], [x1, z, 0.5]); }

    // ── bollards: nothing on wheels gets onto the plaza ──
    const post = (x, z) => { G.rbox(x, 0.07, z, 0.4, 0.3, 0.85, 0.3, "#2F2B36"); G.rbox(x, 0.92, z, 0.4, 0.36, 0.1, 0.36, "#C9A227"); cols.push([x, z, 0.32]); };
    const along = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 2.3); for (let i = 0; i <= n; i++) post(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n); };
    { const a = 208, b = 304, m = 0.9; along(plazaX(a)[0] + m * SEC, a, plazaX(b)[0] + m * SEC, b); along(plazaX(a)[1] - m, a, plazaX(b)[1] - m, b); along(plazaX(206.3)[0] + 2, 206.3, plazaX(206.3)[1] - 2, 206.3);
      const c = 356, d = 394; along(islandX(c)[0] + m, c, islandX(d)[0] + m, d); along(islandX(c)[1] - m * SEC, c, islandX(d)[1] - m * SEC, d); }

    // ── lamps with two arms, red tables, planters, bins (clear of the steps, the kerbs and the middle of the walk) ──
    // (the lamps and the little trees are cut away between the lens and her, like every town's: core/seethrough.js)
    const thin = fn => { const a = G.col.length; fn(); for (let i = a; i < G.col.length; i += 3) G.col[i] += LEAF_FLAG; };
    const lamps = [];
    for (const [x, z] of [[-122, 230], [-90, 226], [-90, 250], [-112, 250], [-90, 274], [-99.5, 274], [-88.6, 296], [-71.5, 372], [-68.5, 388], [-160, 210.8], [-60, 210.8], [-73, 240], [-73, 262], [-73, 300], [-73, 322], [-87, 345], [-87, 372], [-87, 400]]) {
        thin(() => { G.prim("cyl", x, 0, z, 0, 0.13, 6.6, 0.13, "#2F2B36"); G.prim("cyl", x, 0, z, 0, 0.3, 0.6, 0.3, "#2F2B36"); }); G.rbox(x, 6.5, z, 0, 3.0, 0.14, 0.14, "#2F2B36"); for (const k of [-1, 1]) { LT.prim("ico1", x + k * 1.4, 6.1, z, 0, 0.34, 0.34, 0.34, "#FFF3D0"); } lamps.push([x, z]); cols.push([x, z, 0.32]);
    }
    for (const [x, z, k] of [[-120, 236, 0], [-115.5, 239.5, 1], [-99, 232, 2], [-95, 236.5, 0], [-108, 243, 1], [-97, 246, 2], [-104, 256, 0], [-96, 262, 1]]) {
        G.prim("cyl12", x, 0.78, z, 0, 0.62, 0.05, 0.62, "#E53935"); G.prim("cyl", x, 0.07, z, 0, 0.05, 0.72, 0.05, "#37323E"); G.prim("cyl", x, 0.07, z, 0, 0.3, 0.05, 0.3, "#37323E");
        for (let i = 0; i < 3; i++) { const a = i * 2.09 + k, cx = x + Math.sin(a) * 1.05, cz = z + Math.cos(a) * 1.05; G.rbox(cx, 0.48, cz, a, 0.42, 0.05, 0.42, "#D32F2F"); G.rbox(cx + Math.sin(a) * 0.2, 0.5, cz + Math.cos(a) * 0.2, a, 0.42, 0.5, 0.05, "#D32F2F"); for (const q of [-0.16, 0.16]) G.rbox(cx + Math.cos(a) * q, 0.07, cz - Math.sin(a) * q, a, 0.04, 0.42, 0.34, "#8E1B1B"); }
        cols.push([x, z, 0.7]);
    }
    for (const [x, z] of [[-126.5, 224], [-93.5, 220], [-90.5, 262], [-107.5, 264.5], [-90, 285], [-68, 380]]) { G.prim("cyl12", x, 0.07, z, 0, 1.0, 0.75, 1.0, "#8A8790"); G.prim("cyl12", x, 0.8, z, 0, 0.86, 0.05, 0.86, "#4E342E"); thin(() => { G.prim("cyl", x, 0.8, z, 0, 0.1, 1.7, 0.1, "#6D4C41"); G.prim("ico1", x, 3.0, z, 0.5, 1.05, 1.1, 1.05, "#3E8E41", 0.2); G.prim("ico1", x + 0.5, 2.5, z + 0.3, 0.2, 0.65, 0.6, 0.65, "#57A85A", 0.2); }); cols.push([x, z, 1.05]); }
    for (const [x, z] of [[-91.5, 240], [-119, 226.5], [-101, 270], [-70.5, 378]]) { G.prim("cyl", x, 0.07, z, 0, 0.34, 0.95, 0.34, "#2E7D32"); G.prim("ico0", x + 0.05, 1.08, z, 1, 0.3, 0.2, 0.3, "#ECEFF1"); G.prim("ico0", x + 0.25, 0.12, z + 0.45, 2, 0.13, 0.1, 0.13, "#FFCC80"); cols.push([x, z, 0.42]); }

    // ── the far end: Midtown's still being built, north of the block's own street ──
    { const z = NORTH + 7.4, x0 = -100, x1 = -4; for (let x = x0; x < x1; x += 4) G.box(x, x + 3.9, 0, 2.8, z, z + 0.2, (x / 4) % 2 ? "#F57C00" : "#ECEFF1"); T.face([-46, 3.0, z - 0.02], [-68, 3.0, z - 0.02], [-68, 7.6, z - 0.02], [-46, 7.6, z - 0.02], uvOf("midtown")); for (const x of [-46.5, -67.5]) G.rbox(x, 0, z + 0.2, 0, 0.25, 7.6, 0.25, "#5D4037"); for (let x = x0; x <= x1; x += 2.2) cols.push([x, z + 0.6, 1.1]);
      // a crane that hasn't moved since 1987
      G.rbox(-30, 0, z + 14, 0, 1.6, 46, 1.6, "#F9A825"); G.rbox(-40, 45, z + 14, 0, 44, 1.2, 1.2, "#F9A825"); G.rbox(-13, 42.6, z + 14, 0, 3.4, 2.6, 2, "#546E7A"); G.rbox(-56, 26, z + 14, 0, 0.12, 19, 0.12, "#263238"); G.rbox(-56, 24, z + 14, 0.5, 3, 2, 3, "#8D6E63"); }

    // ── the meshes ──
    const tex = atlas(), pave = paving(), own = [];
    const mk = (geo, mat, name) => { const m = new THREE.Mesh(geo.geometry(), mat); m.name = "TimesSq_" + name; m.matrixAutoUpdate = false; group.add(m); own.push(m); return m; };
    // (LOW: matte. The walls + the paving fill the picture, and a shiny pixel costs a slow phone twice a matte one)
    const Std = o => { if (!cheap) return new THREE.MeshStandardMaterial(o); const { roughness, metalness, ...q } = o; return new THREE.MeshLambertMaterial(q); };
    const M = {
        solid: seeThrough(Std({ vertexColors: true, roughness: 0.86 })), glass: Std({ vertexColors: true, roughness: 0.25, metalness: 0.2 }),
        lit: new THREE.MeshBasicMaterial({ vertexColors: true }), painted: Std({ map: tex, roughness: 0.7, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.3 }),
        pave: Std({ map: pave, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), night: null,
    };
    M.night = new THREE.MeshBasicMaterial({ vertexColors: true });
    const solid = mk(G, M.solid, "solid"); mk(GL, M.glass, "glass"); mk(LT, M.lit, "lit"); const nw = mk(NW, M.night, "nightWindows"); mk(T, M.painted, "painted"); const pv = mk(PV, M.pave, "paving");
    pv.receiveShadow = true; solid.receiveShadow = true; nw.visible = false;
    // (drawn first: the town's ground under the paving and the skyline behind the fronts are then hidden before they cost a pixel)
    solid.renderOrder = -3; pv.renderOrder = -2;
    return {
        group, cols, lamps, mats: M, tris: G.tris + GL.tris + LT.tris + NW.tris + T.tris + PV.tris,
        tick(night, quiet, wet) {
            const k = quiet ? 0.5 : 1, l = (0.72 + 0.5 * night) * (quiet ? 0.6 : 1); M.lit.color.setRGB(l, l, l); nw.visible = night > 0.12; const n = Math.min(1, night * 1.2) * k; M.night.color.setRGB(n, n, n * 0.95); M.painted.emissiveIntensity = (0.28 + 0.62 * night) * k;
            const r = 0.8 - 0.55 * (wet || 0); if (!cheap && Math.abs(M.pave.roughness - r) > 0.02) M.pave.roughness = r; const d = 1 - 0.3 * (wet || 0); M.pave.color.setRGB(d, d, d);
        },
        /** Paint a region of the atlas again (features/broadway: tonight's title on the marquee): fn(g, w, h, words). */
        repaint(id, fn) { const R = REG[id], c = tex.image; if (!R || !c || !c.getContext) return false; const g = c.getContext("2d"); g.save(); g.beginPath(); g.rect(...R); g.clip(); g.translate(R[0], R[1]); fn(g, R[2], R[3], words); g.restore(); tex.needsUpdate = true; return true; },
        dispose() { for (const m of own) { m.geometry.dispose(); if (m.parent) m.parent.remove(m); } for (const m of Object.values(M)) m.dispose(); tex.dispose(); pave.dispose(); },
    };
}
