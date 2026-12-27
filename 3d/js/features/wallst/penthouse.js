// features/wallst/penthouse.js — 🏙️ GELT STREET'S RESIDENCES AS ROOMS (roadmap 77 C, ci/highlife): ONE kit, four dressings.
// A residence's room is built from the same pieces with different parameters — size, which walls are glass, a terrace or
// none, what stands in it (an L-sofa or a loveseat, a table for eight or for two, a grand piano / an upright / a keyboard,
// a fire, a bar, a telescope, a bed, a stair), its palette and its VIEW (the skyline drawn by the hour from the height it's
// at: towers over her from a fifth-floor loft, under her from the crown; or an air shaft's brick wall). Box-built + baked
// like the Grill (a few draws a room, one room live at a time). Rooms:
//   penthouse  Chutzpah Tower · 70 (the classic: two walls of glass, the terrace + telescope, the piano, the fire) — as before
//   resShaft   Nickel & Dime's building, a one-bedroom at the back (the air shaft, a radiator, a keyboard, a bed)
//   resLoft    the Ticker Lofts over the Exchange (brick, factory windows, an upright, a kitchen island)
//   resCrown   the Crown, a glass duplex under the bank tower's gold crown (glass on two sides, a big terrace, a stair)
// The business is ci/highlife's (who lives here, the board, the bills, visitors, the after-party) through
// `addRoomHook(<room>, fn)` + the named spots; the street doors are on the lots (street.js), the doorman asks
// `gate("<room>Door")` before the elevator. A home: open on Shabbos; friends only (features/together: `def.privateHome`).
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input } from "../../input.js";
import { defineInterior } from "../interiors/engine.js";
import { drawLines, tone } from "../interiors/fx.js";
import { kit, shell, sign, redraw } from "./kit.js";
import { ROOMS, NAMES } from "./data.js";
import { runHooks, SPOTS } from "./hooks.js";

/** The looks (one row a residence). `at` = where pieces stand (room-local; the door at z = −D/2). */
export const LOOKS = {
    penthouse: { id: "wallstPenthouse", name: "the Chutzpah Tower penthouse", short: "the penthouse", emoji: "🏙️", title: "🏙️ THE PENTHOUSE", tagline: "Chutzpah Tower · the seventieth floor",
        W: 16, D: 12, H: 4.2, terrace: 2.5, rightGlass: true, view: "sky", sky: { scale: 1, bridge: true },
        pal: { floor: ["#efe9df", "#e2d9cc"], wall: "#f4f1ec", side: "#ece7df", front: "#d7ccc8", sofa: "#fafafa", cushion: "#c9a227", rug: "#d8cbb8", wood: "#3e2723", chair: "#eceff1", deck: "#a1785a", trim: "#37474f" },
        sofa: "L", seats: 8, piano: "grand", fire: true, bar: true, scope: true, loungers: true, art: "\"UNTITLED (EXPENSIVE)\"",
        at: { sofa: { x: -2.6, z: -0.4 }, view: { x: 5.6, z: -0.2 }, terrace: { x: 2.0, z: 4.2 }, scope: { x: 5.4, z: 4.6 }, phone: { x: -6.6, z: -4.4 }, bar: { x: -6.4, z: -1.6 }, piano: { x: -5.2, z: 3.6 }, table: { x: 3.6, z: -3.0 }, housekeeper: { x: 1.2, z: -4.2, ry: Math.PI * 0.9 }, party: { x: 0.4, z: 0.6 } },
        light: 4.5, music: "../story-relax.mp3" },
    resShaft: { id: "wallstResShaft", name: "the one-bedroom at Nickel & Dime's", short: "the one-bedroom", emoji: "🪟", title: "🪟 THE ONE-BEDROOM", tagline: "Over Nickel & Dime · the back, third floor",
        W: 9, D: 8, H: 2.9, terrace: null, rightGlass: false, view: "shaft",
        pal: { floor: ["#b9a58a", "#a8957a"], wall: "#e8dfc9", side: "#e0d6bd", front: "#cbbfa5", sofa: "#7b8a5c", cushion: "#c0763a", rug: "#8d6e63", wood: "#6d4c41", chair: "#a1887f", trim: "#5d4037" },
        sofa: "love", seats: 2, piano: "keys", fire: false, bar: false, scope: false, bed: true, radiator: true, art: "A POSTER OF A BEACH",
        at: { sofa: { x: -2.4, z: -0.6 }, view: { x: 0.2, z: 3.1 }, phone: { x: -3.6, z: -3.0 }, piano: { x: 3.2, z: 2.6 }, table: { x: 2.4, z: -1.6 }, bed: { x: -2.6, z: 2.4 }, housekeeper: { x: 2.6, z: -3.3, ry: -Math.PI * 0.6 }, party: { x: 0.4, z: 0.2 } },
        light: 2.6, music: "../story-relax.mp3" },
    resLoft: { id: "wallstResLoft", name: "the Ticker Lofts over the Exchange", short: "the loft", emoji: "🧱", title: "🧱 THE LOFT", tagline: "The Ticker Lofts · over the Exchange",
        W: 14, D: 11, H: 4.8, terrace: null, rightGlass: false, view: "loft", sky: { scale: 1.45, bridge: false },
        pal: { floor: ["#9e9e9e", "#8f8f8f"], wall: "#a5543a", side: "#9a4c34", front: "#8e4530", sofa: "#5d4037", cushion: "#ffb300", rug: "#455a64", wood: "#4e342e", chair: "#263238", trim: "#212121" },
        sofa: "L", seats: 6, piano: "upright", fire: false, bar: true, scope: false, island: true, art: "A TICKER, FRAMED",
        at: { sofa: { x: -2.4, z: 0.6 }, view: { x: 0.6, z: 4.4 }, phone: { x: -5.8, z: -4.0 }, bar: { x: 4.6, z: -2.6 }, piano: { x: -5.4, z: 3.4 }, table: { x: 2.8, z: 1.4 }, housekeeper: { x: 1.6, z: -3.8, ry: Math.PI }, party: { x: 0.2, z: 0.4 } },
        light: 4.2, music: "../story-relax.mp3" },
    resCrown: { id: "wallstResCrown", name: "the Crown, the glass duplex", short: "the Crown", emoji: "👑", title: "👑 THE CROWN", tagline: "Under the bank tower's gold crown · two floors of glass",
        W: 18, D: 13, H: 5.6, terrace: 2.2, rightGlass: true, view: "sky", sky: { scale: 0.55, bridge: true, clouds: true },
        pal: { floor: ["#a88d72", "#9a7f64"], wall: "#f3ece0", side: "#ece3d4", front: "#cfe3e0", sofa: "#f4efe6", cushion: "#1f9c90", rug: "#1d6f69", wood: "#5b3b2a", chair: "#e6dac6", deck: "#a88a72", trim: "#c9a227" },
        sofa: "L", seats: 10, piano: "white", fire: true, bar: true, island: true, scope: true, loungers: true, stairs: true, armchairs: true, leftGlass: true, art: "\"UNTITLED (MORE EXPENSIVE)\"",
        at: { sofa: { x: -1.2, z: -0.2 }, view: { x: 8.0, z: -1.4 }, terrace: { x: 2.4, z: 4.4 }, scope: { x: 6.2, z: 5.0 }, phone: { x: -7.6, z: -5.0 }, bar: { x: -3.4, z: -4.6 }, piano: { x: 5.8, z: 0.8 }, table: { x: 4.2, z: -3.4 }, housekeeper: { x: 1.4, z: -4.8, ry: Math.PI * 0.9 }, party: { x: 0.4, z: 0.4 } },
        light: 3.6, music: "../story-relax.mp3" },
};
ROOMS.penthouse = "wallstPenthouse"; NAMES.penthouse = "the Chutzpah Tower penthouse";
for (const [k, L] of Object.entries(LOOKS)) { ROOMS[k] = L.id; NAMES[k] = L.name; SPOTS[k] = Object.assign({ door: { x: 0, z: -L.D / 2 + 0.6 } }, L.at); }
export const PH = { W: 16, D: 12, H: 4.2, glassZ: 2.5 };          // (the classic penthouse's numbers, kept for old readers)

/** The skyline (day → dusk → night): towers in three rows, lit windows by night, the bridge, the water. `scale` = how tall
 *  the towers stand in the view (1 = level with them; > 1 they tower over her; < 1 she's above them, `clouds` below her). */
const TOWERS = (() => { const out = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let row = 0; row < 3; row++) for (let x = -0.02; x < 1.02;) { const w = 0.03 + r() * 0.05; out.push({ row, x, w, h: (0.25 + r() * 0.45) * (1 - row * 0.18), seed: r() }); x += w + 0.004 + r() * 0.01; } return out; })();
export function skyline(g, w, h, phase = "day", { bridge = true, scale = 1, clouds = false } = {}) {
    const sky = { day: ["#8ecdf2", "#d7eef9"], dusk: ["#3b2c5f", "#f08a4b"], night: ["#060b1f", "#1a2348"] }[phase];
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (phase === "dusk") { g.fillStyle = "rgba(255,200,120,.8)"; g.beginPath(); g.arc(w * 0.78, h * 0.62, h * 0.07, 0, 7); g.fill(); }
    if (phase === "night") { g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) g.fillRect((i * 97 % 100) / 100 * w, (i * 37 % 40) / 100 * h, 2, 2); }
    const base = h * (scale < 1 ? 0.92 : 0.86);
    for (const T of TOWERS) {
        const shade = [["#5c7d99", "#9fb6c9", "#c4d3df"], ["#4a4f6a", "#6d6a8a", "#8e86a6"], ["#10162b", "#1a2140", "#252d52"]][phase === "day" ? 0 : phase === "dusk" ? 1 : 2][2 - T.row];
        const x0 = T.x * w, tw = T.w * w, th = Math.min(base, T.h * h * scale);
        g.fillStyle = shade; g.fillRect(x0, base - th, tw, th);
        if (T.seed > 0.7) { g.fillRect(x0 + tw * 0.4, base - th - h * 0.05 * scale, tw * 0.2, h * 0.05 * scale); }
        if (T.row === 2 || phase !== "day") {
            g.fillStyle = phase === "night" ? "rgba(255,214,120,.85)" : phase === "dusk" ? "rgba(255,200,140,.55)" : "rgba(255,255,255,.35)";
            for (let y = base - th + 6; y < base - 4; y += 9) for (let x = x0 + 3; x < x0 + tw - 3; x += 7) if (((x * 13 + y * 7 + T.seed * 999) | 0) % 5 < (phase === "night" ? 2 : 3)) g.fillRect(x, y, 3, 4);
        }
    }
    g.fillStyle = phase === "night" ? "#0b1530" : phase === "dusk" ? "#6b4a6e" : "#5d8fb3"; g.fillRect(0, base, w, h - base);
    if (bridge) {
        g.strokeStyle = phase === "night" ? "#ffe082" : "#455a64"; g.lineWidth = 2;
        const bx0 = w * 0.08, bx1 = w * 0.46, by = base + (h - base) * 0.3;
        g.beginPath(); g.moveTo(bx0, by); g.lineTo(bx1, by); g.stroke();
        for (const tx of [w * 0.17, w * 0.37]) { g.fillStyle = phase === "night" ? "#2a3350" : "#78909c"; g.fillRect(tx - 4, by - h * 0.16 * Math.min(1, scale + 0.3), 8, h * 0.16 * Math.min(1, scale + 0.3)); g.beginPath(); g.moveTo(tx, by - h * 0.16); g.quadraticCurveTo((w * 0.27), by - h * 0.02, w * 0.37 === tx ? bx1 : bx0, by); g.stroke(); }
    }
    if (clouds) { g.fillStyle = phase === "night" ? "rgba(120,130,170,.35)" : phase === "dusk" ? "rgba(255,190,160,.55)" : "rgba(255,255,255,.75)"; for (let i = 0; i < 9; i++) { const cx = ((i * 0.137 + 0.05) % 1) * w, cy = h * (0.62 + (i % 3) * 0.08); for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(cx + k * w * 0.025, cy + (k % 2) * 4, w * 0.035, h * 0.025, 0, 0, 7); g.fill(); } } }
}
/** The air shaft: a brick wall an arm's length away, a neighbour's window, a pigeon, a slice of sky up top. */
export function shaftView(g, w, h, phase = "day") {
    g.fillStyle = phase === "day" ? "#cfe8f6" : phase === "dusk" ? "#f0a070" : "#0c1230"; g.fillRect(0, 0, w, h * 0.12);
    g.fillStyle = phase === "night" ? "#4a2a22" : "#8a4a36"; g.fillRect(0, h * 0.12, w, h);
    g.fillStyle = phase === "night" ? "#2b1914" : "#6e3a2a";
    for (let y = h * 0.12, r = 0; y < h; y += 14, r++) { g.fillRect(0, y, w, 2); for (let x = (r % 2) * 22; x < w; x += 44) g.fillRect(x, y, 2, 14); }
    g.fillStyle = phase === "night" ? "#ffd27a" : "#4f6b7a"; g.fillRect(w * 0.58, h * 0.35, w * 0.22, h * 0.3);
    g.strokeStyle = "#e0d6bd"; g.lineWidth = 6; g.strokeRect(w * 0.58, h * 0.35, w * 0.22, h * 0.3); g.beginPath(); g.moveTo(w * 0.69, h * 0.35); g.lineTo(w * 0.69, h * 0.65); g.stroke();
    if (phase === "night") { g.fillStyle = "rgba(60,40,30,.8)"; g.fillRect(w * 0.6, h * 0.42, w * 0.06, h * 0.2); }
    g.fillStyle = "#9e9e9e"; g.beginPath(); g.ellipse(w * 0.28, h * 0.7, w * 0.05, h * 0.045, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w * 0.33, h * 0.66, h * 0.03, 0, 7); g.fill();
    g.fillStyle = "#ff9800"; g.fillRect(w * 0.355, h * 0.66, w * 0.015, h * 0.008);
    g.fillStyle = "#5d4037"; g.fillRect(w * 0.18, h * 0.74, w * 0.25, h * 0.02);
}
/** The loft's factory windows: the city close + tall, behind a black steel grid. */
function loftView(g, w, h, phase, o) { skyline(g, w, h, phase, o); g.fillStyle = "#1c1c1c"; for (let x = 0; x <= w; x += w / 8) g.fillRect(x - 3, 0, 6, h); for (let y = 0; y <= h; y += h / 4) g.fillRect(0, y - 3, w, 6); g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h); }
const viewDraw = (L, P, side) => (g, w, h) => L.view === "shaft" ? shaftView(g, w, h, P) : L.view === "loft" ? loftView(g, w, h, P, L.sky) : skyline(g, w, h, P, side ? Object.assign({}, L.sky, { bridge: false }) : L.sky);
/** (tests) force.phase = "day" | "dusk" | "night" */
export const PHF = { phase: null };
const phaseNow = () => { if (PHF.phase) return PHF.phase; const n = (ctx.atmos && ctx.atmos.night) || 0; return n > 0.65 ? "night" : n > 0.2 ? "dusk" : "day"; };

/** Build a residence from its look (one kit). */
function buildResidence(rt, key) {
    const L = LOOKS[key], { W, D, H } = L, C = L.pal, A = L.at, glassZ = L.terrace == null ? D / 2 : L.terrace;
    const S = shell(rt, { W, D, H, floor: C.floor, wall: C.wall, side: C.side, front: C.front, frontGlass: false, shine: key !== "resShaft", strips: false, tileM: key === "resShaft" ? 1.2 : 2, dado: false, skirt: key === "resShaft" });
    const P = phaseNow(); rt.data.phase = P; rt.data.look = key;
    // ── the views (drawn by the hour)
    rt.data.views = [];
    if (L.view === "shaft") rt.data.views.push(sign(rt, 2.4, 1.5, A.view.x, 1.55, D / 2 - 0.05, Math.PI, viewDraw(L, P), false, 512));
    else rt.data.views.push(sign(rt, W - 0.3, H - 0.1, 0, H / 2, D / 2 - 0.05, Math.PI, viewDraw(L, P), false, 1024));
    if (L.leftGlass) rt.data.views.push(sign(rt, D - 0.6, H - 1.7, -W / 2 + 0.05, (H + 1.6) / 2, 0, Math.PI / 2, viewDraw(L, P, true), false, 1024));      // the duplex: glass above the mezzanine too
    if (L.rightGlass) rt.data.views.push(sign(rt, glassZ + D / 2 - 0.4, H - 0.3, W / 2 - 0.05, H / 2 + 0.05, (glassZ - D / 2) / 2 + 0.1, -Math.PI / 2, viewDraw(L, P, true), false, 1024));
    S.group("glass");
    const pane = rt.own(new THREE.MeshStandardMaterial({ color: "#cfe8f3", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.18, depthWrite: false }));
    if (L.rightGlass) {
        for (let z = -D / 2 + 1.6; z < glassZ; z += 2.0) S.box(C.trim, W / 2 - 0.16, W / 2 - 0.06, 0, H, z - 0.05, z + 0.05);
        S.box(C.trim, W / 2 - 0.16, W / 2 - 0.06, 0, 0.12, -D / 2, glassZ); S.box(C.trim, W / 2 - 0.16, W / 2 - 0.06, H - 0.14, H, -D / 2, glassZ);
    }
    if (L.terrace != null) {
        // the sliding wall to the terrace (panes, an open bay), the decking, a glass balustrade, planters, loungers
        const b0 = W * 0.1625, b1 = W * 0.3;
        for (const [x0, x1] of [[-W / 2, b0], [b1, W / 2]]) { S.box(pane, x0, x1, 0.05, H - 0.1, glassZ - 0.03, glassZ + 0.03, true); S.col("glass" + x0, x0, x1, glassZ - 0.15, glassZ + 0.15); }
        for (let x = -W / 2 + 2; x < W / 2; x += 2.2) if (x < b0 - 0.1 || x > b1 + 0.1) S.box(C.trim, x - 0.04, x + 0.04, 0, H, glassZ - 0.05, glassZ + 0.05);
        S.box(C.trim, -W / 2, W / 2, H - 0.14, H, glassZ - 0.06, glassZ + 0.06);
        S.group("terrace");
        S.box(C.deck, -W / 2, W / 2, 0, 0.03, glassZ + 0.06, D / 2);
        for (let x = -W / 2 + 0.6; x < W / 2; x += 0.6) S.box("#8d6748", x - 0.01, x + 0.01, 0.03, 0.035, glassZ + 0.06, D / 2);
        S.box(pane, -W / 2, W / 2, 0.03, 1.1, D / 2 - 0.4, D / 2 - 0.36, true); S.box("#b0bec5", -W / 2, W / 2, 1.1, 1.14, D / 2 - 0.44, D / 2 - 0.32);
        S.col("rail", -W, W, D / 2 - 0.6, D / 2 + 1);
        for (const f of [-0.4125, -0.2, 0.025, 0.4375]) { const x = f * W; S.box("#5d4037", x - 0.5, x + 0.5, 0.03, 0.6, D / 2 - 1.2, D / 2 - 0.6); S.cyl("#2e7d32", x, D / 2 - 0.9, 0.45, 0.35, 0.6, 1.3, 8); S.col("pl" + x, x - 0.6, x + 0.6, D / 2 - 1.3, D / 2 - 0.5); }
        if (L.loungers) { const lz = glassZ + 0.9; for (const x of [-1.4, 0.0]) { S.box("#fafafa", x - 0.35, x + 0.35, 0.25, 0.38, lz, lz + 1.6); S.box("#fafafa", x - 0.35, x + 0.35, 0.38, 0.85, lz + 1.35, lz + 1.6); S.box("#90a4ae", x - 0.3, x + 0.3, 0.03, 0.25, lz + 0.1, lz + 1.5); S.col("lounge" + x, x - 0.4, x + 0.4, lz - 0.1, lz + 1.7); } }
    } else if (L.view === "loft") {
        S.box(C.trim, -W / 2, W / 2, 0, 0.6, D / 2 - 0.2, D / 2 - 0.06);          // the sill under the factory windows
    } else if (L.view === "shaft") {
        S.box("#e0d6bd", A.view.x - 1.35, A.view.x + 1.35, 0.72, 0.8, D / 2 - 0.25, D / 2 - 0.05);   // the window's sill
    }
    // ── the living room: a sofa (L or a loveseat), a coffee table, a rug, a lamp
    S.group("living");
    const sx = A.sofa.x, sz = A.sofa.z;
    S.box(C.rug, sx - 2.0, sx + 2.4, 0.0, 0.02, sz - 2.0, sz + 2.0);
    if (L.sofa === "L") {
        S.box(C.sofa, sx - 1.8, sx - 1.0, 0, 0.45, sz - 1.6, sz + 1.8); S.box(C.sofa, sx - 1.8, sx - 1.4, 0.45, 1.0, sz - 1.6, sz + 1.8);
        S.box(C.sofa, sx - 1.8, sx + 1.2, 0, 0.45, sz + 1.4, sz + 2.0); S.box(C.sofa, sx - 1.8, sx + 1.2, 0.45, 1.0, sz + 1.8, sz + 2.0);
        for (const z of [-1.0, 0.0, 1.0]) S.box(C.cushion, sx - 1.35, sx - 1.15, 0.45, 0.8, sz + z - 0.3, sz + z + 0.3);
        S.col("sofaA", sx - 2.0, sx - 0.9, sz - 1.7, sz + 2.1); S.col("sofaB", sx - 2.0, sx + 1.3, sz + 1.3, sz + 2.1);
        S.box("#263238", sx, sx + 1.0, 0.35, 0.42, sz - 0.6, sz + 0.6); S.box(C.cushion, sx + 0.05, sx + 0.95, 0, 0.35, sz - 0.55, sz + 0.55); S.col("coffee", sx - 0.1, sx + 1.1, sz - 0.7, sz + 0.7);
        S.cyl(C.cushion, sx - 1.6, sz - 2.2, 0.03, 0.03, 0, 1.6, 6); S.cyl("#fff3e0", sx - 1.6, sz - 2.2, 0.22, 0.3, 1.6, 1.9, 12);
    } else {
        S.box(C.sofa, sx - 0.4, sx + 0.4, 0, 0.45, sz - 1.0, sz + 1.0); S.box(C.sofa, sx - 0.4, sx - 0.15, 0.45, 0.95, sz - 1.0, sz + 1.0);
        for (const z of [-0.45, 0.45]) S.box(C.cushion, sx - 0.15, sx + 0.05, 0.45, 0.75, sz + z - 0.28, sz + z + 0.28);
        S.col("sofaA", sx - 0.5, sx + 0.5, sz - 1.1, sz + 1.1);
        S.box("#4e342e", sx + 0.9, sx + 1.5, 0.3, 0.36, sz - 0.4, sz + 0.4); S.box("#4e342e", sx + 1.15, sx + 1.25, 0, 0.3, sz - 0.05, sz + 0.05); S.col("coffee", sx + 0.8, sx + 1.6, sz - 0.5, sz + 0.5);
    }
    // the dining table (seats × chairs)
    S.group("dining");
    const T = A.table, n = Math.max(2, L.seats | 0), per = Math.ceil(n / 2), tw = Math.max(0.9, per * 0.9);
    S.box(C.wood, T.x - tw / 2 - 0.3, T.x + tw / 2 + 0.3, 0.72, 0.78, T.z - 0.6, T.z + 0.6); S.box(C.wood, T.x - tw / 2, T.x + tw / 2, 0, 0.72, T.z - 0.08, T.z + 0.08);
    for (let i = 0; i < per; i++) for (const sz2 of [-1, 1]) { const x = T.x - tw / 2 + 0.45 + i * 0.9, z = T.z + sz2 * 0.95; S.box(C.chair, x - 0.22, x + 0.22, 0.44, 0.5, z - 0.22, z + 0.22); for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) S.box(C.chair, x + a - 0.02, x + a + 0.02, 0, 0.44, z + b - 0.02, z + b + 0.02); S.box(C.chair, x - 0.22, x + 0.22, 0.5, 1.05, z + sz2 * 0.17, z + sz2 * 0.22); }
    S.col("dining", T.x - tw / 2 - 0.5, T.x + tw / 2 + 0.5, T.z - 1.2, T.z + 1.2);
    if (n >= 6) for (let i = 0; i < 3; i++) S.cyl("#c9a227", T.x - 1 + i, T.z, 0.04, 0.06, 0.78, 1.1, 6);
    // the piano: a grand (black or white), an upright against a wall, or a keyboard on a stand
    S.group("piano");
    const pp = A.piano;
    if (L.piano === "grand" || L.piano === "white") { const c = L.piano === "white" ? "#fafafa" : "#111111", k = L.piano === "white" ? "#212121" : "#fafafa"; S.box(c, pp.x - 1.2, pp.x + 1.0, 0.62, 0.95, pp.z - 1.0, pp.z + 0.6); S.box(c, pp.x - 1.1, pp.x + 0.9, 0, 0.62, pp.z - 0.3, pp.z - 0.15); S.box(k, pp.x - 1.1, pp.x + 0.9, 0.82, 0.9, pp.z - 1.15, pp.z - 0.98); S.box(c, pp.x - 1.2, pp.x + 1.0, 0.95, 1.6, pp.z + 0.5, pp.z + 0.6); S.col("piano", pp.x - 1.4, pp.x + 1.2, pp.z - 1.3, pp.z + 0.8); }
    else if (L.piano === "upright") { S.box("#3e2723", pp.x - 0.8, pp.x + 0.8, 0, 1.3, pp.z, pp.z + 0.6); S.box("#fafafa", pp.x - 0.75, pp.x + 0.75, 0.72, 0.78, pp.z - 0.25, pp.z); S.col("piano", pp.x - 0.9, pp.x + 0.9, pp.z - 0.3, pp.z + 0.7); }
    else if (L.piano === "keys") { S.box("#212121", pp.x - 0.6, pp.x + 0.6, 0.72, 0.8, pp.z - 0.18, pp.z + 0.18); S.box("#fafafa", pp.x - 0.55, pp.x + 0.55, 0.8, 0.82, pp.z - 0.15, pp.z + 0.05); for (const dx of [-0.45, 0.45]) S.box("#424242", pp.x + dx - 0.03, pp.x + dx + 0.03, 0, 0.72, pp.z - 0.03, pp.z + 0.03); S.col("piano", pp.x - 0.7, pp.x + 0.7, pp.z - 0.3, pp.z + 0.3); }
    if (L.piano !== "keys") { const z = pp.z - (L.piano === "upright" ? 0.72 : 1.6), c = L.piano === "white" ? "#212121" : L.piano === "upright" ? "#3e2723" : "#111111"; S.box("#7a1f25", pp.x - 0.42, pp.x + 0.42, 0.4, 0.47, z - 0.17, z + 0.17); for (const dx of [-0.36, 0.36]) S.box(c, pp.x + dx - 0.03, pp.x + dx + 0.03, 0, 0.4, z - 0.14, z + 0.14); S.col("pianoBench", pp.x - 0.45, pp.x + 0.45, z - 0.2, z + 0.2); }
    // the fireplace on the left wall + the bar (or a kitchen island)
    S.group("fire");
    if (L.fire) { S.box("#cfc6bb", -W / 2 + 0.06, -W / 2 + 0.6, 0, 1.4, -0.2, 2.0); S.box("#2b2b2b", -W / 2 + 0.55, -W / 2 + 0.62, 0.25, 1.0, 0.2, 1.6); S.box("#cfc6bb", -W / 2 + 0.06, -W / 2 + 0.75, 1.4, 1.5, -0.3, 2.1); S.col("fire", -W / 2, -W / 2 + 0.8, -0.3, 2.1); }
    if (L.bar && !L.island) { const b = A.bar; S.box("#3e2723", -W / 2 + 0.06, -W / 2 + 0.7, 0, 1.08, b.z - 1.2, b.z + 0.8); S.box("#c9a227", -W / 2 + 0.06, -W / 2 + 0.8, 1.08, 1.12, b.z - 1.25, b.z + 0.85); S.col("bar", -W / 2, -W / 2 + 0.9, b.z - 1.3, b.z + 0.9); for (let i = 0; i < 6; i++) S.cyl(["#1b5e20", "#4a148c", "#bf360c"][i % 3], -W / 2 + 0.3, b.z - 1.0 + i * 0.3, 0.05, 0.06, 1.12, 1.42, 8); }
    if (L.island) { const b = A.bar; S.box("#37474f", b.x - 1.4, b.x + 1.4, 0, 0.95, b.z - 0.5, b.z + 0.5); S.box("#eceff1", b.x - 1.5, b.x + 1.5, 0.95, 1.0, b.z - 0.6, b.z + 0.6); for (const dx of [-0.8, 0, 0.8]) S.cyl("#ffb300", b.x + dx, b.z, 0.12, 0.12, 2.6, 2.9, 8); S.col("bar", b.x - 1.6, b.x + 1.6, b.z - 0.7, b.z + 0.7); }
    // the one-bedroom: the bed behind a half wall, the radiator under the window, a kitchenette
    if (L.bed) { const b = A.bed; S.box("#8d6e63", b.x - 1.0, b.x + 1.0, 0, 0.4, b.z - 1.0, b.z + 1.0); S.box("#eceff1", b.x - 0.95, b.x + 0.95, 0.4, 0.55, b.z - 0.95, b.z + 0.95); S.box("#c0763a", b.x - 0.95, b.x + 0.95, 0.55, 0.6, b.z - 0.95, b.z + 0.2); S.box("#fafafa", b.x - 0.8, b.x + 0.8, 0.55, 0.7, b.z + 0.55, b.z + 0.9); S.box("#5d4037", b.x - 1.0, b.x + 1.0, 0, 1.0, b.z + 0.95, b.z + 1.05); S.col("bed", b.x - 1.1, b.x + 1.1, b.z - 1.1, b.z + 1.1);
        S.box(C.side, b.x + 1.2, b.x + 1.3, 0, 1.6, b.z - 1.2, b.z + 1.2); S.col("half", b.x + 1.15, b.x + 1.35, b.z - 1.2, b.z + 1.2); }
    if (L.radiator) { S.box("#e0e0e0", A.view.x - 0.8, A.view.x + 0.8, 0.1, 0.7, D / 2 - 0.3, D / 2 - 0.12); for (let x = -0.7; x <= 0.7; x += 0.14) S.box("#bdbdbd", A.view.x + x - 0.02, A.view.x + x + 0.02, 0.1, 0.7, D / 2 - 0.32, D / 2 - 0.1);
        S.box("#eceff1", W / 2 - 0.7, W / 2 - 0.06, 0, 0.9, -D / 2 + 0.6, -D / 2 + 2.4); S.box("#9e9e9e", W / 2 - 0.7, W / 2 - 0.06, 0.9, 0.94, -D / 2 + 0.6, -D / 2 + 2.4); S.col("kitch", W / 2 - 0.8, W / 2, -D / 2 + 0.5, -D / 2 + 2.5); }
    // the duplex: a stair up to the mezzanine along the left back + the mezzanine's glass rail
    if (L.armchairs) for (const dz of [-0.9, 0.9]) { const x = sx + 2.7, z = sz + dz; S.box(C.sofa, x - 0.4, x + 0.4, 0, 0.45, z - 0.4, z + 0.4); S.box(C.sofa, x + 0.2, x + 0.45, 0.45, 1.0, z - 0.4, z + 0.4); S.box(C.cushion, x - 0.1, x + 0.2, 0.45, 0.7, z - 0.3, z + 0.3); S.col("arm" + dz, x - 0.5, x + 0.5, z - 0.5, z + 0.5); }
    if (L.stairs) { S.box("#fafafa", -W / 2 + 0.4, -W / 2 + 2.6, 2.9, 3.3, -D / 2 + 5.0, -D / 2 + 6.8); S.box(C.cushion, -W / 2 + 0.5, -W / 2 + 2.5, 3.3, 3.42, -D / 2 + 5.1, -D / 2 + 6.7); S.box(pane, -W / 2 + 4.95, -W / 2 + 5.0, 2.9, 3.8, -D / 2 + 4.8, -D / 2 + 7.4, true); S.box(C.trim, -W / 2 + 4.94, -W / 2 + 5.01, 3.78, 3.84, -D / 2 + 4.8, -D / 2 + 7.4); S.box(C.trim, -W / 2 + 1.4, -W / 2 + 5.0, 3.78, 3.84, -D / 2 + 7.34, -D / 2 + 7.41); }
    if (L.stairs) { for (let i = 0; i < 10; i++) S.box("#eceff1", -W / 2 + 0.2, -W / 2 + 1.4, i * 0.27, i * 0.27 + 0.06, -D / 2 + 1.6 + i * 0.32, -D / 2 + 1.9 + i * 0.32); S.box("#fafafa", -W / 2, -W / 2 + 5.0, 2.7, 2.9, -D / 2 + 4.8, -D / 2 + 7.4); S.box(pane, -W / 2 + 1.4, -W / 2 + 5.0, 2.9, 3.8, -D / 2 + 7.35, -D / 2 + 7.4, true); S.col("stair", -W / 2, -W / 2 + 1.5, -D / 2 + 1.4, -D / 2 + 5.0); }
    // the house phone on a stand by the elevator + the elevator's brass doors
    S.group("phone");
    const ph = A.phone;
    S.box("#3e2723", ph.x - 0.3, ph.x + 0.3, 0, 1.0, ph.z - 0.6, ph.z - 0.2); S.box("#c9a227", ph.x - 0.15, ph.x + 0.15, 1.0, 1.1, ph.z - 0.5, ph.z - 0.3); S.col("phone", ph.x - 0.4, ph.x + 0.4, ph.z - 0.7, ph.z - 0.1);
    S.box("#c9a227", -1.1, -0.9, 0, Math.min(2.6, H - 0.2), -D / 2 + 0.06, -D / 2 + 0.14); S.box("#c9a227", 0.9, 1.1, 0, Math.min(2.6, H - 0.2), -D / 2 + 0.06, -D / 2 + 0.14);
    rt.pointLight("pent", L.view === "shaft" ? "#ffe9c4" : "#fff4e0", L.light, Math.max(W, D) + 4).position.set(0, H - 0.7, -1.2);
    if (L.terrace != null) rt.pointLight("terrace", "#ffe0b2", 2.0, 9).position.set(1, 2.6, glassZ + 1.9);
    S.bake();
    // the fire (two flames that dance), the telescope (turns, slowly), the beacons on the drawn towers
    if (L.fire) { const fm = S.M("#ff8f00", { emissive: "#ff6d00", emissiveIntensity: 1.2 }); const fl = [];
        for (const z of [0.6, 1.1]) { const c = new THREE.Mesh(rt.own(new THREE.ConeGeometry(0.16, 0.5, 8)), fm); c.position.set(-W / 2 + 0.45, 0.5, z); rt.add(c); fl.push(c); }
        rt.data.flames = fl; rt.data.fireLight = rt.pointLight("fire", "#ff9e40", 1.4, 5); rt.data.fireLight.position.set(-W / 2 + 1.1, 0.8, 0.85); }
    if (L.scope && A.scope) { const g = new THREE.Group(); g.position.set(A.scope.x, 0, A.scope.z + 0.4); const brass = S.M("#c9a227", { metalness: 0.7, roughness: 0.3 });
        for (const a of [0, 2.1, 4.2]) { const leg = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 5)), brass); leg.position.set(Math.cos(a) * 0.22, 0.55, Math.sin(a) * 0.22); leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); g.add(leg); }
        const tube = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.07, 0.1, 0.9, 10)), brass); tube.rotation.z = Math.PI / 2.4; tube.position.y = 1.25; const head = new THREE.Group(); head.add(tube); g.add(head);
        g.name = "Telescope"; rt.add(g); rt.data.scope = head; }
    if (L.view === "sky" || L.view === "loft") { const bm = S.M("#ff1744", { emissive: "#ff1744", emissiveIntensity: 1.5 }); const b = [];
        for (const [f, y] of [[-0.275, 0.76], [0.08, 0.83], [0.35, 0.71]]) { const s = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.05, 6, 4)), bm); s.position.set(f * W, y * H, D / 2 - 0.12); rt.add(s); b.push(s); }
        rt.data.beacons = b; }
    // the one-bedroom: the washing dries on a line over the radiator, and the warm air never lets it hang still
    if (L.view === "shaft") {
        const y = 2.05, z = D / 2 - 0.24, w = [];
        const line = new THREE.Mesh(rt.own(new THREE.BoxGeometry(2.3, 0.012, 0.012)), S.M("#8d8d8d")); line.position.set(A.view.x, y, z); rt.add(line);
        const piece = (shape, color, dx) => { const g = new THREE.Shape(shape.map(([px, py]) => new THREE.Vector2(px, py))), geo = rt.own(new THREE.ShapeGeometry(g));
            const m = new THREE.Mesh(geo, S.M(color, { side: THREE.DoubleSide, roughness: 0.9 })); m.name = "Washing"; m.position.set(A.view.x + dx, y, z); rt.add(m); w.push(m); };
        // (each hangs from its top edge, y 0: a shirt, a towel, one sock — the other one is a mystery)
        piece([[-0.13, 0], [-0.3, -0.12], [-0.24, -0.24], [-0.15, -0.18], [-0.16, -0.58], [0.16, -0.58], [0.15, -0.18], [0.24, -0.24], [0.3, -0.12], [0.13, 0], [0, -0.06]], "#90caf9", -0.72);
        piece([[-0.2, 0], [-0.2, -0.5], [0.2, -0.5], [0.2, 0]], "#ffcc80", 0.05);
        piece([[-0.05, 0], [-0.05, -0.24], [-0.17, -0.3], [-0.15, -0.37], [0.05, -0.34], [0.05, 0]], "#ef9a9a", 0.62);
        rt.data.washing = w;
    }
    // the loft: an old factory fan turning under the beams (by day the tower beacons are off, and nothing else moved)
    if (L.view === "loft") {
        const steel = S.M("#37474f", { roughness: 0.6 }), wood = S.M("#6d4c41"), g = new THREE.Group(); g.name = "CeilingFan"; g.position.set(0.8, H - 1.05, 3.3);
        const rod = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6)), steel); rod.position.y = 0.53; g.add(rod);
        const hub = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.13, 0.1, 0.16, 10)), steel); g.add(hub);
        const blade = rt.own(new THREE.BoxGeometry(2.4, 0.025, 0.2)); for (const r of [0, Math.PI / 2]) { const b = new THREE.Mesh(blade, wood); b.rotation.y = r; b.position.y = -0.03; g.add(b); }
        rt.add(g); rt.data.fan = g;
    }
    // the painting on the left wall
    sign(rt, 1.6, 0.9, -W / 2 + 0.08, Math.min(2.4, H - 0.8), L.fire ? 0.9 : -1.6, Math.PI / 2, (g, w, h) => { g.fillStyle = "#f5f0e6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c9a227"; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = "#26a69a"; g.fillRect(w * 0.15, h * 0.2, w * 0.3, h * 0.55); g.fillStyle = "#ef5350"; g.beginPath(); g.arc(w * 0.66, h * 0.48, h * 0.24, 0, 7); g.fill(); drawLines(g, L.art, w / 2, h * 0.9, h * 0.08, "#5d4037"); });
    // ✋ the view · the telescope · the sofa (sit / stand) · the piano (a few notes) — anyone in the room may (a visitor too)
    rt.hot({ id: "phView", x: A.view.x, z: A.view.z, r: 1.4, label: L.view === "shaft" ? "🪟 Look at the view (of a wall)" : "🌆 Look at the view", action: r2 => r2.say("", pickLine(key, "view"), { emoji: L.view === "shaft" ? "🪟" : "🌆", color: "#263238" }) });
    if (rt.data.scope) rt.hot({ id: "phScope", x: A.scope.x, z: A.scope.z, r: 1.1, label: "🔭 Look through the telescope", action: r2 => r2.say("", pickLine(key, "scope"), { emoji: "🔭", color: "#263238" }) });
    rt.hot({ id: "phSofa", x: sx + 0.6, z: sz, r: 1.3, label: () => (rt.luluPose && rt.luluPose.sit ? "🛋️ Stand up" : "🛋️ Sit on the sofa"), action: r2 => sit(r2, key) });
    // (🎹 really played: features/piano)
    const PX = ctx.piano && ctx.piano.add(rt, { id: "ph", kind: L.piano === "keys" ? "keys" : "piano", name: { keys: "The keyboard", white: "The white grand", grand: "The grand" }[L.piano] || "The piano", stand: L.piano === "keys", seat: { x: pp.x, z: pp.z - (L.piano === "upright" ? 0.72 : L.piano === "keys" ? 0.52 : 1.6), ry: 0 }, cols: ["piano", "pianoBench"] });
    rt.hot({ id: "phPiano", x: pp.x, z: pp.z - (L.piano === "upright" ? 1.2 : L.piano === "keys" ? 0.8 : 2.1), r: 1.2, label: PX ? PX.label : "🎹 Play the piano", action: r2 => (PX ? PX.open() : piano(r2, key)) });
    runHooks(key, rt);
}
/** Sit on the sofa (a pose the room shares with friends: features/together draws it) / stand up. */
function sit(rt, key) {
    const me = rt.lulu && rt.lulu.obj, A = LOOKS[key].at; if (!me) return;
    if (rt.luluPose && rt.luluPose.sit) return stand(rt);
    // (the sofa is solid: it pushed her off its own seat, in the walk-up onto nothing beside the loveseat. Solid again when she gets up. Between two cushions)
    const L = LOOKS[key].sofa === "L", d = rt.data, S = d.phSit = { x: A.sofa.x + (L ? -1.12 : 0.12), z: A.sofa.z + (L ? 0.5 : 0), x0: me.position.x, z0: me.position.z, cols: rt.cols.filter(c => /^(sofa[AB]|coffee)$/.test(c.id) && c.on) }; for (const c of S.cols) c.on = false;
    me.position.set(S.x, 0, S.z); me.rotation.y = Math.PI / 2; rt.vel.set(0, 0, 0); rt.faceTo = null; rt.luluPose = { sit: true };
    // (the stick and ○ get her up, as from every seat: pushed, she slid about the room sitting)
    const hold = () => { if (rt.disposed || d.phSit !== S) return; if (!rt.luluPose || !rt.luluPose.sit) return stand(rt); const push = Math.hypot(input.moveX || 0, input.moveY || 0); if (push < 0.3) S.armed = true; if (S.armed && push > 0.5 || (input.pressed && input.pressed.back)) return stand(rt); me.position.x = S.x; me.position.z = S.z; rt.vel.set(0, 0, 0); rt.timers.push({ once: true, t: 0, gate: false, fn: hold }); }; hold();
    rt.say("", pickLine(key, "sofa"), { emoji: "🛋️", color: "#5d4037" });
}
function stand(rt) {
    const S = rt.data.phSit, me = rt.lulu.obj; rt.luluPose = null; if (!S) return; rt.data.phSit = null; for (const c of S.cols) c.on = true; me.position.set(S.x0, 0, S.z0);
}
/** The piano: a little phrase (the room's own synth) + a line. */
export const TUNES = [[523, 659, 784, 659, 523], [392, 440, 494, 523, 587, 523], [659, 587, 523, 494, 523]];
function piano(rt, key) {
    const t = TUNES[Math.floor(Math.random() * TUNES.length)];
    try { t.forEach((f, i) => tone(f, 0.22, "triangle", 0.1, 0, i * 0.2)); } catch (e) { /* (no audio) */ }
    rt.data.played = (rt.data.played | 0) + 1;
    rt.say("", pickLine(key, "piano"), { emoji: "🎹", color: "#263238" });
}
/** Lines the rooms say themselves (ci/highlife puts its own in `LINES[key]`). */
export const LINES = {
    view: ["Seventy floors of glass. The city, all of it, and none of it can see in."], sofa: ["The sofa is white. You sit very carefully."],
    scope: ["Through the telescope: a man on the ferry eating a knish. He doesn't know he's being watched. The knish does."],
    piano: ["Plink. Plonk. Plink. The piano has never been happier.", "You play the only song you know. Twice. It's better the second time. A little."],
};
const pickLine = (key, k) => { const a = (LINES[key] && LINES[key][k]) || LINES[k] || [""]; return a[Math.floor(Math.random() * a.length)]; };
for (const [key, L] of Object.entries(LOOKS)) {
    kit(L.id === "wallstPenthouse" ? "wallst_penthousekit" : `wallst_${key}kit`, L.D);
    defineInterior({
        id: L.id, name: L.name, short: L.short, emoji: L.emoji, title: L.title, tagline: L.tagline, privateHome: true,
        model: L.id === "wallstPenthouse" ? "wallst_penthousekit" : `wallst_${key}kit`, models: ["npcMan", "npcWoman"], music: L.music, light: "indoor", sky: "#1a2348", ceil: L.H - 0.3,
        bounds: { x0: -L.W / 2 + 0.35, x1: L.W / 2 - 0.35, z0: -L.D / 2 + 0.4, z1: L.D / 2 - 0.35 },
        cam: key === "resShaft" ? { dist: 5.2, height: 2.6, lookY: 0.4 } : key === "resCrown" ? { dist: 4.8, height: 2.0, lookY: 1.5 } : { dist: 6.8, height: 3.9, lookY: 0.4 },
        build(rt) { buildResidence(rt, key); },
        tick(rt, dt) {
            const t = (rt.t || 0);
            if (rt.data.fan) rt.data.fan.rotation.y = t * 1.6;
            if (rt.data.washing) rt.data.washing.forEach((m, i) => { m.rotation.x = -0.05 + Math.sin(t * (1.1 + i * 0.23) + i * 1.7) * 0.07; m.rotation.z = Math.sin(t * (0.8 + i * 0.17) + i) * 0.035; });
            if (rt.data.flames) { rt.data.flames.forEach((f, i) => { const s = 0.8 + Math.sin(t * (7 + i * 3)) * 0.15 + Math.sin(t * 13.7 + i) * 0.08; f.scale.set(1, s, 1); }); rt.data.fireLight.intensity = 1.2 + Math.sin(t * 9) * 0.25 + Math.sin(t * 23) * 0.12; }
            if (rt.data.scope) rt.data.scope.rotation.y = Math.sin(t * 0.15) * 0.6;
            if (rt.data.beacons) { const on = (t % 1.6) < 0.5; for (const b of rt.data.beacons) b.visible = on && rt.data.phase !== "day"; }
            // the sky outside follows the hour (redrawn only when the phase changes)
            rt.data.skyT = (rt.data.skyT || 0) + dt;
            if (rt.data.skyT > 3) { rt.data.skyT = 0; const P = phaseNow(); if (P !== rt.data.phase && rt.data.views) { rt.data.phase = P; rt.data.views.forEach((v, i) => redraw(v, viewDraw(L, P, i === 1))); } }
        },
    });
}
export const penthouseDebug = { PH, PHF, skyline, shaftView, phaseNow, LINES, LOOKS, TUNES };
