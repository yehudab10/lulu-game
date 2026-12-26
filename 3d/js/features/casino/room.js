// features/casino/room.js — 🎰 THE CASINO FLOOR: a room on the interiors engine (one shared room for everyone at JFK —
// together/rooms.js SHARED.casino), built from boxes merged by colour (a handful of draw calls): the loud carpet, three
// banks of slot machines (Pickle Payout · Cholent Cash · Minivan Millions — each bank one ✋), the cage (Mr. Weintraub),
// Dovi's blackjack table, the roped-off corner ("coming soon" — roulette, craps land one by one), the buffet's door, Lenny the
// host, Big Shmuel by the door, Mrs. Feder on her lucky stool, Gittel and her change cart. No windows, no clocks.
// The people's lines run on the room's shared clock (rt.every) — everyone in the casino hears the same moment.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { canvasPlane, drawLines } from "../interiors/fx.js";
import { NAME, FULL, MACHINES, MACHINE_IDS, CAST, LINES } from "./data.js";
import { drawSymbol } from "./art.js";
import { TRACK } from "../../score.js";
import { bagelBuild } from "./bagel.js";
import { wheelBuild } from "./wheel.js";

/** The buffet's counter (its middle). */
export const BUFFET = { x: 8.55, z: -5.9 };
const W = 20, ZBACK = -13, ZFRONT = 8, CEIL = 4.2;
export const DOOR = { x: 0, z: ZFRONT - 0.3 };
export const CAGE = { x: -8.6, z: 0 };
/** The three banks: x of the bank's middle, the aisle spot in front of it (where she plays). */
export const BANKS = MACHINE_IDS.map((id, i) => ({ id, x: -5 + i * 5, z: -2.5 }));
/** Dovi's blackjack table (open) + the roped-off corner where the next tables wait under covers. */
export const BJ_TABLE = { x: -4.2, z: -9.6 };
export const TABLES = { x0: -1.4, x1: 2.4, z0: -12, z1: -8.2 };
/** Faigy's poker table — Casino Hold'em (the front-left corner, by the door). */
export const HE_TABLE = { x: -6.0, z: 5.1 };
/** Pinny's roulette table (open). */
export const ROUL_TABLE = { x: 0.4, z: -10.2 };
/** Shloimy's craps table (open). */
export const CRAPS_TABLE = { x: 5.0, z: -9.8 };
const V = { rt: null, build: null, tick: null, dispose: null };
export const roomV = V;

function roomKit() {
    const g = new THREE.Group(); g.name = "CasinoRoomKit";
    const d = new THREE.Object3D(); d.name = "Spot_door"; d.position.set(DOOR.x, 0, DOOR.z); d.rotation.y = Math.PI; g.add(d);
    const l = new THREE.Object3D(); l.name = "Spot_lulu"; l.position.set(DOOR.x, 0, DOOR.z - 2.2); g.add(l);
    return g;
}
models.casino_roomkit = models.casino_roomkit || roomKit();

export function kit(rt) {
    const groups = new Map();
    const api = {
        box(w, h, d, color, x, y, z, o = {}) {
            const g = new THREE.BoxGeometry(w, h, d); if (o.ry) g.rotateY(o.ry); g.translate(x, y, z);
            const key = color + (o.e ? "*" : "");
            if (!groups.has(key)) groups.set(key, { color, o, list: [] });
            groups.get(key).list.push(g.index ? g.toNonIndexed() : g);
            return api;
        },
        finish() {
            for (const { color, o, list } of groups.values()) {
                const merged = mergeGeometries(list, false); for (const g of list) g.dispose();
                const m = rt.own(o.e ? new THREE.MeshBasicMaterial({ color, toneMapped: false })
                    : new THREE.MeshStandardMaterial({ color, roughness: o.rough != null ? o.rough : 0.7, metalness: o.metal || 0 }));
                const mesh = new THREE.Mesh(rt.own(merged), m); mesh.receiveShadow = !o.e; mesh.name = "casino_" + color;
                rt.add(mesh);
            }
            groups.clear();
        },
    };
    return api;
}
function carpet(rt) {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#5B0F2E"; g.fillRect(0, 0, 256, 256);
    let s = 7; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const cols = ["#E0B23A", "#1E88E5", "#00897B", "#FF7043"];
    for (let i = 0; i < 46; i++) {
        g.strokeStyle = cols[i % 4]; g.lineWidth = 4; g.globalAlpha = 0.8;
        const x = R() * 256, y = R() * 256, r = 6 + R() * 12;
        g.beginPath();
        if (i % 3 === 0) g.arc(x, y, r, 0, 7);
        else if (i % 3 === 1) { g.moveTo(x - r, y); g.lineTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.closePath(); }
        else { g.moveTo(x, y); g.bezierCurveTo(x + r, y - r * 1.5, x + r * 2, y + r, x + r * 3, y); }
        g.stroke();
    }
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
    return rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
}
/** A bank's lit top sign (its name), one canvas plane. */
function bankSign(rt, m, x, z) {
    const s = canvasPlane(rt.set, 3.6, 0.8, (g, w, h) => {
        g.fillStyle = "#14081F"; g.fillRect(0, 0, w, h);
        g.strokeStyle = m.color; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
        drawLines(g, m.name.toUpperCase(), w / 2 + h * 0.3, h / 2, Math.round(h / 2.6), "#FFD54F", { maxW: w * 0.78 });
        drawSymbol(g, m.syms[5], h * 0.62, h / 2, h * 0.66);
    }, { px: 512 });
    s.mesh.position.set(x, 2.95, z + 0.05); rt.add(s.mesh);
    return s;
}

/** (ci/artpass2) The walls in a casino wallpaper (gold damask on plum, a darker dado under the rail) instead of flat paint:
 *  the merged wall mesh gets world-scaled UVs + one canvas texture. */
function wallpaper(rt) {
    const mesh = rt.set.scene.getObjectByName("casino_#2A1840"); if (!mesh) return;
    const cv = document.createElement("canvas"); cv.width = cv.height = 256;
    const g = cv.getContext("2d");
    g.fillStyle = "#3B1E57"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(0,0,0,.12)"; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 2, 256);
    // (a small repeating gold diamond-and-dot trellis: reads as wallpaper at any distance, never as a creature)
    g.strokeStyle = "rgba(224,178,58,.32)"; g.lineWidth = 3;
    for (let k = -1; k <= 2; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k * 128 + 256, 0); g.lineTo(k * 128, 256); g.stroke(); }
    g.fillStyle = "rgba(224,178,58,.45)";
    for (const [x, y] of [[0, 0], [128, 128], [256, 0], [0, 256], [256, 256], [128, 0], [0, 128], [256, 128], [128, 256]]) {
        const big = (x + y) % 256 === 0;
        g.beginPath(); if (big) { g.moveTo(x, y - 14); g.lineTo(x + 10, y); g.lineTo(x, y + 14); g.lineTo(x - 10, y); g.closePath(); } else g.arc(x, y, 5, 0, 7); g.fill();
    }
    const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
    const geo = mesh.geometry, P = geo.attributes.position, N = geo.attributes.normal, uv = new Float32Array(P.count * 2), S = 0.9;
    for (let i = 0; i < P.count; i++) {
        const side = Math.abs(N.getX(i)) > 0.5;
        uv[i * 2] = (side ? P.getZ(i) : P.getX(i)) / S; uv[i * 2 + 1] = P.getY(i) / S;
    }
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    mesh.material.map = tex; mesh.material.color.set("#FFFFFF"); mesh.material.needsUpdate = true;
}

/** (ci/artpass2) Every cabinet's screen: ONE canvas atlas (a column per machine: its name, three reels with its own symbols,
 *  the payline, a row of bulbs) on ONE merged mesh of 12 planes — the floor reads as slot machines, not lit boxes. */
function attractScreens(rt) {
    const ids = BANKS.map(b => b.id), CW = 256, CHh = 184;
    const cv = document.createElement("canvas"); cv.width = CW * ids.length; cv.height = CHh;
    const g = cv.getContext("2d");
    ids.forEach((id, k) => {
        const m = MACHINES[id], x0 = k * CW;
        g.fillStyle = "#14081F"; g.fillRect(x0, 0, CW, CHh);
        g.fillStyle = m.color; g.fillRect(x0, 0, CW, 36);
        g.fillStyle = "#FFF8E1"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 22px Fredoka, Arial, sans-serif";
        g.fillText(m.name.toUpperCase(), x0 + CW / 2, 19, CW - 20);
        const syms = [m.syms[4], m.syms[5], m.syms[3]];
        for (let r = 0; r < 3; r++) {
            const rx = x0 + 22 + r * 74;
            g.fillStyle = "#FFFDF5"; g.fillRect(rx, 48, 64, 92);
            drawSymbol(g, syms[r], rx + 32, 94, 44);
            g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(rx, 48, 64, 12); g.fillRect(rx, 128, 64, 12);
            g.strokeStyle = "#E0B23A"; g.lineWidth = 4; g.strokeRect(rx, 48, 64, 92);
        }
        g.strokeStyle = "#FF1744"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 12, 94); g.lineTo(x0 + CW - 12, 94); g.stroke();
        for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#FFD54F" : m.glow; g.beginPath(); g.arc(x0 + 20 + i * 27, 162, 6, 0, 7); g.fill(); }
    });
    const tex = rt.own(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const list = [];
    BANKS.forEach((b, k) => {
        for (let i = 0; i < 4; i++) {
            const pg = new THREE.PlaneGeometry(0.78, 0.55);
            const uv = pg.attributes.uv;
            for (let j = 0; j < uv.count; j++) uv.setX(j, (k + uv.getX(j)) / ids.length);
            pg.translate(b.x - 1.65 + i * 1.1, 1.15, b.z - 0.9 + 0.41);
            list.push(pg);
        }
    });
    const merged = mergeGeometries(list, false); for (const x of list) x.dispose();
    const mesh = new THREE.Mesh(rt.own(merged), rt.own(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })));
    mesh.name = "casino_attract"; rt.add(mesh);
    return mesh;
}

// ── the printed felts (one canvas plane each, lying on the table) ──
/** A dealing shoe (not a black block): a burgundy box, a gold rim, the deck's red backs at its mouth facing the player, a
 *  cream finger slot. y = the felt's height. */
function shoe(K, x, y, z) {
    K.box(0.22, 0.1, 0.3, "#7B1F2E", x, y + 0.05, z)
     .box(0.23, 0.02, 0.31, "#E0B23A", x, y + 0.11, z)
     .box(0.18, 0.07, 0.012, "#C62828", x, y + 0.055, z + 0.152)
     .box(0.18, 0.012, 0.012, "#FFF8E1", x, y + 0.095, z + 0.153)
     .box(0.08, 0.018, 0.05, "#FFF8E1", x, y + 0.03, z + 0.17);
}
function felt(rt, x, y, z, w, d, draw) {
    const p = canvasPlane(rt.set, w, d, draw, { px: 1024 });
    p.mesh.rotation.x = -Math.PI / 2; p.mesh.position.set(x, y, z); p.mesh.material = rt.own(new THREE.MeshStandardMaterial({ map: p.mesh.material.map, roughness: 0.95 }));
    p.mesh.receiveShadow = true; rt.add(p.mesh);
    return p;
}
function drawBJFelt(g, w, h) {
    g.fillStyle = "#1B5E20"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#E0B23A"; g.lineWidth = 6;
    g.beginPath(); g.ellipse(w / 2, -h * 0.55, w * 0.62, h * 1.25, 0, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke();
    g.fillStyle = "#FFE082"; g.textAlign = "center"; g.textBaseline = "middle";
    // (the cards land in the middle — the dealer's high, hers low; the print keeps to the sides, never under a card)
    g.font = "800 34px Fredoka, Arial, sans-serif"; g.fillText("BLACKJACK", w * 0.14, h * 0.8); g.fillText("PAYS 3 TO 2", w * 0.14, h * 0.9);
    g.font = "600 22px Fredoka, Arial, sans-serif"; g.fillText("DEALER STANDS ON 17", w * 0.8, h * 0.6); g.fillText("INSURANCE: NOT A THING", w * 0.8, h * 0.67);
    g.strokeStyle = "#FFE082"; g.lineWidth = 4;
    for (const x of [0.32, 0.5, 0.68]) { g.beginPath(); g.ellipse(w * x, h * 0.84, 46, 30, 0, 0, 7); g.stroke(); }
}
function drawHEFelt(g, w, h) {
    // (the dealer's cards land in the top middle, hers in the bottom middle, her chips bottom right — the print keeps to the
    //  corners so nothing is ever printed under a card)
    g.fillStyle = "#1B5E20"; g.fillRect(0, 0, w, h);
    g.textBaseline = "middle"; g.strokeStyle = "#FFE082"; g.lineWidth = 4;
    for (let i = 0; i < 5; i++) g.strokeRect(w * 0.18 + i * w * 0.135, h * 0.38, w * 0.11, h * 0.26);       // (the board's five)
    g.fillStyle = "#FFE082"; g.textAlign = "left";
    g.font = "800 40px Fredoka, Arial, sans-serif"; g.fillText("CASINO", w * 0.04, h * 0.09); g.fillText("HOLD'EM", w * 0.04, h * 0.18);
    g.font = "600 22px Fredoka, Arial, sans-serif"; g.fillText("DEALER QUALIFIES", w * 0.04, h * 0.84); g.fillText("WITH 4s OR BETTER", w * 0.04, h * 0.9);
    g.textAlign = "right"; g.font = "700 21px Fredoka, Arial, sans-serif";      // (between the dealer's cards and the shoe)
    ["ANTE PAYS", "ROYAL 100", "STR. FLUSH 20", "FOUR 10", "FULL HOUSE 3", "FLUSH 2 · ELSE 1"].forEach((t, i) => g.fillText(t, w * 0.86, h * (0.05 + i * 0.058)));
}
function drawCrapsFelt(g, w, h) {
    g.fillStyle = "#1B5E20"; g.fillRect(0, 0, w, h);
    g.textAlign = "center"; g.textBaseline = "middle";
    // the point boxes along the back
    const pts = [4, 5, 6, 8, 9, 10], bw = w * 0.11;
    pts.forEach((n, i) => { const x = w * 0.2 + i * bw; g.strokeStyle = "#FFFFFF"; g.lineWidth = 4; g.strokeRect(x, h * 0.06, bw, h * 0.22); g.fillStyle = "#FFFFFF"; g.font = "900 64px Fredoka, Arial, sans-serif"; g.fillText(String(n), x + bw / 2, h * 0.17); });
    // the field
    g.strokeRect(w * 0.2, h * 0.34, w * 0.66, h * 0.24);
    g.fillStyle = "#FFE082"; g.font = "800 38px Fredoka, Arial, sans-serif"; g.fillText("FIELD   2 · 3 · 4 · 9 · 10 · 11 · 12", w * 0.53, h * 0.42);
    g.font = "600 26px Fredoka, Arial, sans-serif"; g.fillText("2 PAYS DOUBLE · 12 PAYS TRIPLE", w * 0.53, h * 0.51);
    // the pass line (a band round the front)
    g.strokeStyle = "#FFFFFF"; g.strokeRect(w * 0.06, h * 0.64, w * 0.88, h * 0.18);
    g.fillStyle = "#FFFFFF"; g.font = "900 52px Fredoka, Arial, sans-serif"; g.fillText("PASS LINE", w / 2, h * 0.73);
    g.fillStyle = "#FFE082"; g.font = "700 28px Fredoka, Arial, sans-serif"; g.fillText("RESORTS WHIRLED · SHLOIMY'S TABLE", w / 2, h * 0.92);
}

/** The way out: two glass doors in brass with the evening behind them (it was a white hole in the wall). */
function wayOut(rt) {
    const s = canvasPlane(rt.set, 3.2, 2.8, (g, w, h) => {
        const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#1d2a55"); q.addColorStop(0.55, "#b5627a"); q.addColorStop(0.72, "#f4a867"); q.addColorStop(0.74, "#3a3346"); q.addColorStop(1, "#55495c"); g.fillStyle = q; g.fillRect(0, 0, w, h);
        g.fillStyle = "#2a2540"; for (const [x, y, a] of [[0.04, 0.5, 0.12], [0.18, 0.42, 0.1], [0.62, 0.46, 0.14], [0.8, 0.54, 0.16]]) g.fillRect(x * w, y * h, a * w, (0.74 - y) * h);      // (the terminal, the tower)
        g.fillRect(0.345 * w, 0.3 * h, 0.03 * w, 0.44 * h); g.fillRect(0.315 * w, 0.27 * h, 0.09 * w, 0.06 * h); g.fillStyle = "#ffd98a"; for (let i = 0; i < 22; i++) g.fillRect((0.05 + (i * 37 % 90) / 100) * w, (0.55 + (i * 13 % 16) / 100) * h, w * 0.012, h * 0.014);
        g.fillStyle = "#F2B632"; g.beginPath(); g.moveTo(0.52 * w, 0.8 * h); g.lineTo(0.56 * w, 0.73 * h); g.lineTo(0.68 * w, 0.73 * h); g.lineTo(0.73 * w, 0.8 * h); g.lineTo(0.8 * w, 0.81 * h); g.lineTo(0.8 * w, 0.87 * h); g.lineTo(0.48 * w, 0.87 * h); g.lineTo(0.48 * w, 0.81 * h); g.fill(); g.fillStyle = "#222"; for (const x of [0.55, 0.73]) { g.beginPath(); g.arc(x * w, 0.875 * h, 0.028 * w, 0, 7); g.fill(); }      // (a taxi, waiting)
        g.fillStyle = "rgba(255,255,255,.1)"; for (const x of [0.08, 0.58]) { g.beginPath(); g.moveTo(x * w, h); g.lineTo((x + 0.22) * w, 0); g.lineTo((x + 0.31) * w, 0); g.lineTo((x + 0.09) * w, h); g.fill(); }
        g.strokeStyle = "#C99A36"; g.lineWidth = w * 0.035; g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h * 1.1); g.fillStyle = "#C99A36"; g.fillRect(w * 0.48, 0, w * 0.04, h); g.fillRect(0, h * 0.95, w, h * 0.05);
        g.fillStyle = "#F0CE7A"; for (const x of [0.43, 0.545]) g.fillRect(x * w, h * 0.42, w * 0.025, h * 0.24);
    }, { px: 512 });
    s.mesh.position.set(0, 1.4, ZFRONT - 0.02); s.mesh.rotation.y = Math.PI; s.mesh.name = "casino_wayout"; rt.add(s.mesh);
}
/** Three framed "winners" down the empty wall, between its lamps: one picture, one draw. */
function winners(rt) {
    const s = canvasPlane(rt.set, 1.9, 4.5, (g, w, h) => {
        const ch = h / 3, P = [["SHIA · WON 4 COINS", "1987 · still talks about it", "#7a2436"], ["THE ONE WHO WENT HOME", "nobody got his name", "#1f4a5e"], ["MRS. FEDER'S FIRST STOOL", "retired with honors", "#4a3a6e"]];
        P.forEach(([a, b, bg], i) => {
            const y = i * ch, cy = y + ch * 0.4, cx = w / 2, u = ch / 100; g.fillStyle = "#8a6420"; g.fillRect(0, y, w, ch); g.fillStyle = "#E0B23A"; g.fillRect(w * 0.015, y + ch * 0.02, w * 0.97, ch * 0.96); g.fillStyle = "#6b4c16"; g.fillRect(w * 0.045, y + ch * 0.065, w * 0.91, ch * 0.87); g.fillStyle = bg; g.fillRect(w * 0.055, y + ch * 0.08, w * 0.89, ch * 0.84);
            const lit = g.createRadialGradient(cx, cy, 4, cx, cy, ch * 0.6); lit.addColorStop(0, "rgba(255,225,170,.4)"); lit.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = lit; g.fillRect(w * 0.055, y + ch * 0.08, w * 0.89, ch * 0.84);
            if (i === 0) { g.fillStyle = "#263238"; g.beginPath(); g.ellipse(cx, cy + 26 * u, 26 * u, 15 * u, 0, Math.PI, 0); g.fill(); g.fillStyle = "#EDBE98"; g.beginPath(); g.arc(cx, cy, 14 * u, 0, 7); g.fill(); g.fillStyle = "#1c1c1c"; g.fillRect(cx - 20 * u, cy - 11 * u, 40 * u, 3.5 * u); g.fillRect(cx - 12 * u, cy - 24 * u, 24 * u, 14 * u); for (const d of [-5, 5]) { g.beginPath(); g.arc(cx + d * u, cy - 1 * u, 1.7 * u, 0, 7); g.fill(); } g.strokeStyle = "#8a3b2e"; g.lineWidth = 2 * u; g.beginPath(); g.arc(cx, cy + 3 * u, 6 * u, 0.3, 2.84); g.stroke(); g.fillStyle = "#FFD54F"; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(cx + 40 * u, cy + (22 - k * 5) * u, 8 * u, 3 * u, 0, 0, 7); g.fill(); g.strokeStyle = "#A9781C"; g.lineWidth = u; g.stroke(); } }
            else if (i === 1) { g.fillStyle = "#0e2630"; g.fillRect(cx - 20 * u, cy - 24 * u, 40 * u, 50 * u); g.fillStyle = "#ffe0a0"; g.fillRect(cx - 17 * u, cy - 21 * u, 34 * u, 47 * u); g.fillStyle = "#1a2a33"; g.beginPath(); g.arc(cx, cy - 8 * u, 6.5 * u, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx, cy + 12 * u, 10 * u, 16 * u, 0, 0, 7); g.fill(); g.fillRect(cx - 10 * u, cy - 14 * u, 20 * u, 2.5 * u); }
            else { g.fillStyle = "#C62828"; g.beginPath(); g.ellipse(cx, cy - 8 * u, 20 * u, 6 * u, 0, 0, 7); g.fill(); g.fillRect(cx - 20 * u, cy - 8 * u, 40 * u, 5 * u); g.strokeStyle = "#CFD8DC"; g.lineWidth = 3 * u; g.beginPath(); for (const d of [-14, 14]) { g.moveTo(cx + d * 0.7 * u, cy - 2 * u); g.lineTo(cx + d * u, cy + 26 * u); } g.moveTo(cx - 12 * u, cy + 14 * u); g.lineTo(cx + 12 * u, cy + 14 * u); g.stroke(); }
            drawLines(g, a, cx, y + ch * 0.77, Math.round(ch * 0.085), "#FFE9B0", { maxW: w * 0.84 }); drawLines(g, b, cx, y + ch * 0.87, Math.round(ch * 0.06), "#F3E5D0", { maxW: w * 0.84 });
        });
    }, { px: 512 });
    const m = s.mesh, parts = [3.9, 0.7, -2.5].map((z, i) => { const g = new THREE.PlaneGeometry(1.9, 1.5), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setY(k, (uv.getY(k) + 2 - i) / 3); g.rotateY(-Math.PI / 2); g.translate(W / 2 - 0.12, 2.0, z); return g; });
    m.geometry = rt.own(mergeGeometries(parts, false)); for (const g of parts) g.dispose(); m.position.set(0, 0, 0); m.name = "casino_winners"; rt.add(m);
}
/** The ceiling between its lights: wine-red coffers in gilded frames (it was black: over a third of an upright phone's picture). Its own light. */
function coffers(rt) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.fillStyle = "#4a2030"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#2c1222"; g.fillRect(9, 9, 110, 110);
    const q = g.createRadialGradient(64, 64, 6, 64, 64, 74); q.addColorStop(0, "#5a2438"); q.addColorStop(1, "#351627"); g.fillStyle = q; g.fillRect(16, 16, 96, 96);
    g.strokeStyle = "#a97f32"; g.lineWidth = 2.5; g.strokeRect(14.5, 14.5, 99, 99); g.strokeStyle = "#7a5a26"; g.lineWidth = 1.5; g.strokeRect(23, 23, 82, 82);
    g.fillStyle = "#b98d3c"; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 4 : 11; g[k ? "lineTo" : "moveTo"](64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill();
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.round(W / 2.4), Math.round((ZFRONT - ZBACK) / 2.4)); t.anisotropy = 4;
    return rt.own(new THREE.MeshBasicMaterial({ map: t }));
}

function build(rt) {
    V.rt = rt;
    rt.lulu.obj.rotation.y = Math.PI;
    rt.bounds = { x0: -W / 2 + 0.4, x1: W / 2 - 0.4, z0: ZBACK + 0.4, z1: ZFRONT - 0.3 };
    rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const K = kit(rt);
    // the shell: the carpet, dark walls with gold rails, a ceiling of lit coffers (no windows, no clocks)
    const fl = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, ZFRONT - ZBACK)), carpet(rt));
    fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.001, (ZFRONT + ZBACK) / 2); fl.receiveShadow = true; rt.add(fl);
    for (const s of [-1, 1]) K.box(0.2, CEIL, ZFRONT - ZBACK, "#2A1840", s * W / 2, CEIL / 2, (ZFRONT + ZBACK) / 2);
    K.box(W, CEIL, 0.2, "#2A1840", 0, CEIL / 2, ZBACK);
    K.box(W / 2 - 1.6, CEIL, 0.2, "#2A1840", -(W / 2 + 1.6) / 2, CEIL / 2, ZFRONT).box(W / 2 - 1.6, CEIL, 0.2, "#2A1840", (W / 2 + 1.6) / 2, CEIL / 2, ZFRONT);
    K.box(3.2, CEIL - 2.8, 0.2, "#2A1840", 0, (CEIL + 2.8) / 2, ZFRONT);
    K.box(W, 0.1, ZFRONT - ZBACK, "#160C22", 0, CEIL + 0.05, (ZFRONT + ZBACK) / 2);
    { const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, ZFRONT - ZBACK)), coffers(rt)); m.rotation.x = Math.PI / 2; m.position.set(0, CEIL - 0.002, (ZFRONT + ZBACK) / 2); m.name = "casino_ceiling"; rt.add(m); }
    for (const s of [-1, 1]) K.box(0.06, 0.08, ZFRONT - ZBACK - 0.6, "#E0B23A", s * (W / 2 - 0.13), 1.0, (ZFRONT + ZBACK) / 2, { metal: 0.6, rough: 0.35 });
    for (let x = -7.5; x <= 7.5; x += 5) for (let z = 5; z > ZBACK + 1; z -= 4.5) K.box(2.2, 0.03, 1.4, "#FFE9B0", x, CEIL - 0.01, z, { e: true });
    // (ci/artpass2) wall sconces down both long walls + the back: warm lit shades on a gold bracket — the walls aren't a void
    for (const sx of [-1, 1]) for (let z = 5.5; z > ZBACK + 1; z -= 3.2) {
        K.box(0.08, 0.3, 0.1, "#E0B23A", sx * (W / 2 - 0.14), 2.35, z, { metal: 0.6, rough: 0.35 }).box(0.16, 0.22, 0.3, "#FFD9A0", sx * (W / 2 - 0.2), 2.55, z, { e: true });
    }
    for (let x = -8; x <= 8.01; x += 4) if (Math.abs(x) > 4.5) K.box(0.3, 0.22, 0.16, "#FFD9A0", x, 2.55, ZBACK + 0.2, { e: true });
    col("front1", -W, -1.6, ZFRONT - 0.15, ZFRONT + 1); col("front2", 1.6, W, ZFRONT - 0.15, ZFRONT + 1);
    // the slot banks: 4 cabinets each, back to back with a lit top sign; the screens glow in the machine's colour
    V.banks = [];
    for (const b of BANKS) {
        const m = MACHINES[b.id];
        for (let i = 0; i < 4; i++) {
            const x = b.x - 1.65 + i * 1.1, z = b.z - 0.9;
            // (ci/artpass2) a real cabinet, not a box with a glowing pane: the body, side panels in the machine's colour with a
            // chrome edge, a lit attract screen (one atlas for every cabinet — attractScreens), a button deck with lit buttons,
            // a chrome coin tray, a lit topper — all merged by colour (a handful of draws for the whole floor)
            K.box(0.95, 1.5, 0.75, "#1C1C24", x, 0.75, z, { metal: 0.3, rough: 0.5 });
            for (const sx of [-1, 1]) {
                K.box(0.05, 1.42, 0.72, m.color, x + sx * 0.49, 0.75, z, { rough: 0.4 });
                K.box(0.02, 1.42, 0.02, "#CFD8DC", x + sx * 0.5, 0.75, z + 0.37, { metal: 0.8, rough: 0.25 });
            }
            K.box(0.84, 0.6, 0.04, "#E0B23A", x, 1.15, z + 0.385, { metal: 0.7, rough: 0.3 });        // (the screen's gold bezel)
            K.box(0.8, 0.12, 0.3, m.color, x, 0.82, z + 0.48);
            K.box(0.82, 0.03, 0.3, "#2B2B36", x, 0.895, z + 0.48);                                     // (the deck's top)
            for (const [bx, col] of [[-0.22, "#FF5252"], [0, "#FFD740"], [0.22, "#69F0AE"]]) K.box(0.12, 0.03, 0.08, col, x + bx, 0.92, z + 0.5, { e: true });
            K.box(0.5, 0.1, 0.16, "#B0BEC5", x, 0.36, z + 0.42, { metal: 0.85, rough: 0.25 });          // (the coin tray)
            K.box(0.44, 0.04, 0.12, "#37474F", x, 0.39, z + 0.43);
            K.box(0.9, 0.06, 0.7, "#E0B23A", x, 1.52, z, { metal: 0.7, rough: 0.3 });
            K.box(0.95, 0.3, 0.75, m.color, x, 1.68, z);
            K.box(0.86, 0.18, 0.02, m.glow, x, 1.68, z + 0.38, { e: true });                         // (the lit topper)
            K.box(0.5, 0.45, 0.5, "#3A2A10", x, 0.22, z + 1.05);            // a stool
            K.box(0.54, 0.08, 0.54, "#8E1B3A", x, 0.48, z + 1.05);          // (its red seat)
        }
        K.box(4.6, 0.12, 0.2, "#E0B23A", b.x, 2.5, b.z - 0.9, { metal: 0.6, rough: 0.3 });
        for (const sx of [-1, 1]) K.box(0.05, CEIL - 2.5, 0.05, "#E0B23A", b.x + sx * 2.26, (CEIL + 2.5) / 2, b.z - 0.9, { metal: 0.6, rough: 0.3 });      // (it hangs from the ceiling)
        bankSign(rt, m, b.x, b.z - 0.9);
        col("bank" + b.id, b.x - 2.25, b.x + 2.25, b.z - 1.3, b.z - 0.5);
        V.banks.push({ id: b.id, x: b.x, z: b.z });
    }
    attractScreens(rt);
    // the cage (left wall): a counter, gold bars, the window sign
    K.box(1.2, 1.15, 4.4, "#4E342E", CAGE.x, 0.57, CAGE.z).box(1.3, 0.06, 4.5, "#D7CCC8", CAGE.x, 1.18, CAGE.z);
    for (let z = CAGE.z - 2; z <= CAGE.z + 2.01; z += 0.4) K.box(0.05, 1.5, 0.05, "#E0B23A", CAGE.x + 0.5, 1.95, z, { metal: 0.8, rough: 0.3 });
    col("cage", -W, CAGE.x + 0.65, CAGE.z - 2.3, CAGE.z + 2.3);
    const cs = canvasPlane(rt.set, 3.4, 0.7, (g, w, h) => { g.fillStyle = "#14081F"; g.fillRect(0, 0, w, h); drawLines(g, "THE CAGE · COINS IN · COINS OUT", w / 2, h / 2, Math.round(h / 3), "#FFD54F", { maxW: w * 0.94 }); }, { px: 512 });
    cs.mesh.position.set(-W / 2 + 0.12, 3.0, CAGE.z); cs.mesh.rotation.y = Math.PI / 2; rt.add(cs.mesh);
    rt.person("cage", CAST.cage.key, { x: CAGE.x - 0.7, z: CAGE.z, ry: Math.PI / 2 }, { name: CAST.cage.name, colors: CAST.cage.colors });
    // the table area at the back: Dovi's BLACKJACK table is open (felt, a chip rack, his stool behind it); the others stay
    // under covers behind a velvet rope — they open one by one (roulette, craps)
    const T = TABLES, BJT = BJ_TABLE;
    rt.data.bjTable = BJ_TABLE; rt.data.crTable = CRAPS_TABLE; rt.data.rlTable = ROUL_TABLE; rt.data.heTable = HE_TABLE;
    // Faigy's POKER table (Casino Hold'em): a long table, the felt with the ante paytable, the dealer behind it
    { const P = HE_TABLE;
      K.box(2.4, 0.85, 1.3, "#3E2723", P.x, 0.42, P.z).box(2.3, 0.04, 1.2, "#1B5E20", P.x, 0.87, P.z);
      shoe(K, P.x + 1.0, 0.89, P.z - 0.35);
      col("holdem", P.x - 1.25, P.x + 1.25, P.z - 0.7, P.z + 0.7);
      felt(rt, P.x, 0.893, P.z, 2.3, 1.2, drawHEFelt);
      rt.person("dealer2", CAST.dealer2.key, { x: P.x, z: P.z - 1.0, ry: 0 }, { name: CAST.dealer2.name, colors: CAST.dealer2.colors }); }
    K.box(2.2, 0.85, 1.2, "#3E2723", BJT.x, 0.42, BJT.z).box(2.1, 0.06, 1.1, "#1B5E20", BJT.x, 0.88, BJT.z);
    K.box(1.0, 0.05, 0.16, "#4E342E", BJT.x, 0.93, BJT.z - 0.5);                  // (the chip tray, low and at the dealer's edge)
    shoe(K, BJT.x + 0.85, 0.91, BJT.z - 0.35);                                        // (the shoe)
    felt(rt, BJT.x, 0.912, BJT.z, 2.1, 1.1, drawBJFelt);
    for (const dx of [-0.6, 0, 0.6]) K.box(0.42, 0.5, 0.42, "#3A2A10", BJT.x + dx, 0.25, BJT.z + 1.05);
    col("bj", BJT.x - 1.15, BJT.x + 1.15, BJT.z - 0.65, BJT.z + 0.65);
    // Pinny's ROULETTE table (open): a long table — the wheel at its left end, the betting layout (roulette.js) on the felt
    const RT = ROUL_TABLE;
    K.box(2.8, 0.85, 1.25, "#3E2723", RT.x, 0.42, RT.z).box(2.7, 0.04, 1.15, "#1B5E20", RT.x, 0.87, RT.z);
    col("roulette", RT.x - 1.45, RT.x + 1.45, RT.z - 0.7, RT.z + 0.7);
    // Shloimy's CRAPS table (open): a long tub with a rail, the felt, the stickman behind it
    const CT = CRAPS_TABLE;
    K.box(3.0, 0.8, 1.5, "#3E2723", CT.x, 0.4, CT.z).box(2.8, 0.05, 1.3, "#1B5E20", CT.x, 0.83, CT.z);
    for (const dz of [-0.72, 0.72]) K.box(3.0, 0.16, 0.1, "#5D4037", CT.x, 0.95, CT.z + dz);
    for (const dx of [-1.47, 1.47]) K.box(0.1, 0.16, 1.5, "#5D4037", CT.x + dx, 0.95, CT.z);
    felt(rt, CT.x, 0.857, CT.z, 2.8, 1.3, drawCrapsFelt);
    col("craps", CT.x - 1.55, CT.x + 1.55, CT.z - 0.8, CT.z + 0.8);
    rt.person("stick", CAST.stick.key, { x: CT.x, z: CT.z - 1.15, ry: 0 }, { name: CAST.stick.name, colors: CAST.stick.colors });
    void T;
    const ts = canvasPlane(rt.set, 7.0, 0.8, (g, w, h) => { g.fillStyle = "#14081F"; g.fillRect(0, 0, w, h); drawLines(g, LINES.tables, w / 2, h / 2, Math.round(h / 3.4), "#FF80AB", { maxW: w * 0.95 }); }, { px: 768 });
    ts.mesh.position.set(0, 3.1, ZBACK + 0.12); rt.add(ts.mesh);
    rt.person("dealer", CAST.dealer.key, { x: BJT.x, z: BJT.z - 1.0, ry: 0 }, { name: CAST.dealer.name, colors: CAST.dealer.colors });
    wayOut(rt); winners(rt);
    // 🍽️ the buffet along the right wall (ci/polish-away; it was a painted door that said "opening soon"): a counter with a glass sneeze
    // guard, five trays under heat lamps, a stack of plates, Mrs. Lefkowitz behind it with the ladle
    {
        const bx = BUFFET.x, bz = BUFFET.z, len = 4.0;
        K.box(0.9, 0.9, len, "#5D2A3C", bx, 0.45, bz).box(1.0, 0.07, len + 0.12, "#E0B23A", bx, 0.93, bz, { metal: 0.6, rough: 0.35 });
        ["#E8A33D", "#6B3E1E", "#F3E3B0", "#C9502E", "#7FA84A"].forEach((c, i) => {
            const z = bz - 1.5 + i * 0.66;
            K.box(0.62, 0.06, 0.54, "#CFD8DC", bx, 0.99, z, { metal: 0.7, rough: 0.3 }).box(0.52, 0.09, 0.44, c, bx, 1.03, z)
                .box(0.2, 0.08, 0.16, c, bx + (i % 2 ? 0.08 : -0.1), 1.1, z + (i % 2 ? 0.07 : -0.06))
                .box(0.3, 0.1, 0.3, "#FFB74D", bx, 1.92, z);
        });
        K.box(0.06, 0.06, len - 0.4, "#E0B23A", bx, 2.0, bz, { metal: 0.6, rough: 0.35 });
        for (const e of [-1, 1]) K.box(0.06, 1.08, 0.06, "#E0B23A", bx, 1.48, bz + e * (len / 2 - 0.22), { metal: 0.6, rough: 0.35 });
        for (let i = 0; i < 5; i++) K.box(0.3, 0.03, 0.3, i % 2 ? "#FFFFFF" : "#ECEFF1", bx, 0.99 + i * 0.035, bz + 1.78);
        col("buffet", bx - 0.55, W, bz - len / 2 - 0.1, bz + len / 2 + 0.1);
        rt.person("ladle", CAST.ladle.key, { x: bx + 0.75, z: bz + 0.1, ry: -Math.PI / 2 }, { name: CAST.ladle.name, colors: CAST.ladle.colors });
    }
    const bs = canvasPlane(rt.set, 3.2, 0.8, (g, w, h) => { g.fillStyle = "#FFF8E1"; g.fillRect(0, 0, w, h); drawLines(g, "THE WHIRLED BUFFET\nall you can eat · once", w / 2, h / 2, Math.round(h / 4.4), "#6D4C41", { maxW: w * 0.94 }); }, { px: 512 });
    bs.mesh.position.set(W / 2 - 0.12, 2.95, BUFFET.z); bs.mesh.rotation.y = -Math.PI / 2; rt.add(bs.mesh);
    // Gittel's change cart, Lenny's podium by the door
    K.box(0.7, 0.9, 1.1, "#B0BEC5", 7.2, 0.45, 2.6, { metal: 0.5, rough: 0.4 }).box(0.6, 0.12, 1.0, "#E0B23A", 7.2, 0.96, 2.6, { metal: 0.7, rough: 0.3 });
    col("cart", 6.8, 7.6, 2.0, 3.2);
    K.box(0.9, 1.1, 0.6, "#3A1F5C", 3.6, 0.55, 5.2).box(1.0, 0.06, 0.7, "#E0B23A", 3.6, 1.12, 5.2);
    col("podium", 3.1, 4.1, 4.9, 5.5);
    // 🥯 the parody corner (back right, past the craps table): Bagel Drop's two cabinets (bagel.js)
    bagelBuild(rt, K, col);
    // 🎡 …and the back-left one, past Dovi's table: the Wheel of Kugel on the wall, Yanky beside it (wheel.js)
    wheelBuild(rt, K, col);
    K.finish();
    wallpaper(rt);
    // the people
    rt.person("host", CAST.host.key, { x: 3.6, z: 4.5, ry: Math.PI }, { name: CAST.host.name, colors: CAST.host.colors });
    rt.person("guard", CAST.guard.key, { x: -2.6, z: 6.6, ry: Math.PI * 0.8 }, { name: CAST.guard.name, colors: CAST.guard.colors });
    rt.person("feder", CAST.feder.key, { x: BANKS[0].x - 0.55, z: BANKS[0].z + 0.25, ry: Math.PI }, { name: CAST.feder.name, colors: CAST.feder.colors, pose: { sit: true }, stool: true });
    rt.person("change", CAST.change.key, { x: 7.2, z: 3.5, ry: Math.PI }, { name: CAST.change.name, colors: CAST.change.colors });
    rt.def.ceil = CEIL - 0.15;
    if (V.build) V.build(rt);
}

export const CASINO_DEF = defineInterior({
    id: "casino", name: FULL, short: "the casino", emoji: "🎰", title: `🎰 ${NAME.toUpperCase()}`, model: "casino_roomkit",
    tagline: "", models: ["npcWoman", "npcMan", "luluPerson"], light: "indoor", ceil: CEIL - 0.15, music: TRACK.bowling,      // (the lounge twist: until the casino has a track of its own)
    cam: { dist: 7.0, height: 4.2, lookY: 0.9, clampX: 3 }, walkSpeed: 3.6,
    build: r => build(r),
    tick: (r, dt) => { if (V.tick) V.tick(r, dt); },
    dispose(r) { if (V.dispose) V.dispose(r); V.rt = null; },
});
export { pick, emit };
