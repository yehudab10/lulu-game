// features/homes — 🧺 WHAT'S IN A HOUSE FOLLOWS WHO LIVES THERE (roadmap 71 a). who.js says who they are (stage, trade, money,
// hobby, the house's state, a teenager); this dresses the house by it — as DATA, one entry per trade / hobby / state / …:
//
//   things   small things on the furniture + the walls + the floor (walk-through) — all into the type's ONE merged Kit
//            (types.js dress → house.js: 1–3 draw calls for every bit of clutter in the house, nothing new to compile)
//   pieces   at most a couple of SOLID pieces a house (the piano, the fish tank, the model railway, a programmer's desk,
//            the stepladder of a house mid-renovation) — through the placement pass (layout.js: the lane, the gaps, the
//            windows), so a dressed house still has room to walk; no room → the piece is left out, never squeezed in
//   uses     a piece can bring a ✋ thing to use (usables-house.js reads V.whoPieces)
//
// Seeded only by the house (its own dice R + the door's id) → the same house every visit, on a friend's screen too.
// Nothing holy is a prop, a gag or a reward (no trade / hobby here is one); nothing new is a pickup (no coins anywhere).
import { frameOf, LANE } from "./layout.js";

const BRIGHT = ["#E53935", "#1E88E5", "#FDD835", "#43A047", "#FB8C00", "#8E24AA", "#00ACC1", "#F06292"];
const WOOD = "#8D6E63", DARK = "#3E2723", METAL = "#B0BEC5", PAPER = "#FAFAFA";

/** Turn a local offset (dx right, dz forward = the way the piece faces) by ry → world. */
const at3 = (x, z, ry, dx, dz) => [x + Math.cos(ry) * dx + Math.sin(ry) * dz, z - Math.sin(ry) * dx + Math.cos(ry) * dz];
/** A drawing helper for a piece at x, z facing ry: box(w, h, d, col, dx, y, dz, o) in the piece's own frame. */
function P(k, x, z, ry = 0) {
    const f = (fn, dx, dz) => { const [wx, wz] = at3(x, z, ry, dx, dz); return [wx, wz]; };
    return {
        box(w, h, d, col, dx, y, dz, o = {}) { const [wx, wz] = f(null, dx, dz); k.box(w, h, d, col, wx, y, wz, Object.assign({}, o, { ry: (o.ry || 0) + ry })); },
        cyl(rt, rb, h, col, dx, y, dz, o = {}, seg) { const [wx, wz] = f(null, dx, dz); k.cyl(rt, rb, h, col, wx, y, wz, Object.assign({}, o, { ry: (o.ry || 0) + ry }), seg); },
        ball(r, col, dx, y, dz, o = {}, seg) { const [wx, wz] = f(null, dx, dz); k.ball(r, col, wx, y, wz, o, seg); },
        cone(r, h, col, dx, y, dz, o = {}, seg) { const [wx, wz] = f(null, dx, dz); k.cone(r, h, col, wx, y, wz, o, seg); },
        torus(R, r, col, dx, y, dz, o = {}) { const [wx, wz] = f(null, dx, dz); k.torus(R, r, col, wx, y, wz, Object.assign({}, o, { ry: (o.ry || 0) + ry }), o.arc || Math.PI * 2); },
    };
}

// ── the pieces (solid, through the layout): w × d at ry 0, a view, the rooms they like, how to draw them ─────────────
export const PIECES = {
    piano: { w: 1.5, d: 0.62, view: "low", rooms: ["living", "dining"], use: "piano", draw(p) {
        p.box(1.5, 1.2, 0.55, "#2B1B12", 0, 0.6, -0.04); p.box(1.52, 0.05, 0.6, "#1B110B", 0, 1.22, -0.03);
        p.box(1.36, 0.05, 0.22, "#F5F5F5", 0, 0.76, 0.3); for (let i = 0; i < 9; i++) p.box(0.05, 0.03, 0.12, "#212121", -0.55 + i * 0.14, 0.8, 0.26);
        p.box(1.3, 0.04, 0.1, "#1B110B", 0, 0.74, 0.36); p.box(0.4, 0.28, 0.02, PAPER, 0, 1.05, 0.21, { rx: -0.25 });
        p.box(0.9, 0.46, 0.36, "#3E2723", 0, 0.23, 0.62 - 0.05, { sy: 1 }); } },
    keyboard: { w: 1.3, d: 0.5, view: "low", rooms: ["living", "dining", "bedroom", "kids"], use: "piano", draw(p) {
        for (const sx of [-0.45, 0.45]) { p.box(0.04, 0.75, 0.04, "#212121", sx, 0.37, -0.12, { rz: 0.35 }); p.box(0.04, 0.75, 0.04, "#212121", sx, 0.37, 0.12, { rz: -0.35 }); }
        p.box(1.25, 0.09, 0.32, "#263238", 0, 0.8, 0); p.box(1.1, 0.02, 0.12, "#FAFAFA", 0, 0.855, 0.06); for (let i = 0; i < 10; i++) p.box(0.04, 0.02, 0.07, "#111", -0.48 + i * 0.105, 0.87, 0.03);
        p.box(0.4, 0.42, 0.3, "#212121", 0.55, 0.21, -0.05); p.box(0.3, 0.3, 0.01, "#424242", 0.55, 0.24, 0.105); p.cyl(0.08, 0.08, 0.01, "#616161", 0.55, 0.26, 0.112, { rx: Math.PI / 2 }); } },
    fishTank: { w: 1.0, d: 0.42, view: "low", rooms: ["living", "dining"], use: "fish", draw(p) {
        p.box(1.0, 0.7, 0.4, WOOD, 0, 0.35, 0); p.box(0.96, 0.5, 0.36, "#4FC3F7", 0, 0.97, 0, { m: "glow" }); p.box(1.0, 0.56, 0.4, "#E1F5FE", 0, 0.98, 0, { m: "glass" });
        p.box(1.02, 0.06, 0.42, "#263238", 0, 1.28, 0); for (let i = 0; i < 4; i++) p.ball(0.04, ["#FF7043", "#FFD54F", "#FF7043", "#BA68C8"][i], -0.3 + i * 0.2, 0.9 + (i % 2) * 0.12, 0.05, { sx: 1.6 }, 6);
        for (let i = 0; i < 3; i++) p.cyl(0.015, 0.02, 0.25, "#43A047", -0.38 + i * 0.35, 0.86, -0.08, {}, 5); p.box(0.9, 0.04, 0.3, "#D7CCC8", 0, 0.74, 0); } },
    railway: { w: 1.5, d: 0.85, view: "low", rooms: ["living", "kids", "dining", "bedroom"], use: "train", draw(p) {
        for (const [sx, sz] of [[-0.68, -0.36], [0.68, -0.36], [-0.68, 0.36], [0.68, 0.36]]) p.box(0.05, 0.55, 0.05, WOOD, sx, 0.27, sz);
        p.box(1.5, 0.05, 0.85, "#7CB342", 0, 0.57, 0); p.torus(0.42, 0.02, "#5D4037", -0.2, 0.6, 0, { rx: Math.PI / 2, sz: 0.75 }); p.torus(0.25, 0.015, "#5D4037", 0.45, 0.6, -0.05, { rx: Math.PI / 2 });
        p.box(0.16, 0.1, 0.08, "#C62828", 0.2, 0.65, 0.05); p.box(0.12, 0.09, 0.08, "#1565C0", 0.04, 0.645, 0.15, { ry: 0.6 }); p.cyl(0.025, 0.025, 0.07, "#212121", 0.26, 0.72, 0.05);
        p.cone(0.12, 0.25, "#6D4C41", -0.55, 0.7, -0.25); p.cone(0.09, 0.2, "#2E7D32", 0.55, 0.69, 0.25); p.box(0.18, 0.15, 0.14, "#FFF8E1", -0.15, 0.66, -0.25); p.cone(0.13, 0.1, "#B71C1C", -0.15, 0.78, -0.25, {}, 4); } },
    birdcage: { w: 0.45, d: 0.45, view: "", small: true, rooms: ["living", "kitchen", "dining"], use: "bird", draw(p) {
        p.cyl(0.02, 0.02, 1.0, "#5D4037", 0, 0.5, 0, {}, 6); p.cyl(0.18, 0.2, 0.03, "#5D4037", 0, 0.02, 0);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; p.cyl(0.006, 0.006, 0.4, "#D4AF37", Math.cos(a) * 0.17, 1.22, Math.sin(a) * 0.17, { m: "shiny" }, 4); }
        p.torus(0.17, 0.01, "#D4AF37", 0, 1.02, 0, { rx: Math.PI / 2, m: "shiny" }); p.cone(0.18, 0.14, "#D4AF37", 0, 1.48, 0, { m: "shiny" });
        p.ball(0.05, "#81C784", 0.02, 1.15, 0, { sy: 1.3 }, 6); p.ball(0.03, "#FFEB3B", 0.05, 1.21, 0.02, {}, 5); } },
    desk2: { w: 1.25, d: 0.62, view: "low", rooms: ["bedroom", "living", "dining", "kids"], use: "computer", draw(p) {
        p.box(1.25, 0.04, 0.62, "#ECEFF1", 0, 0.74, 0); for (const sx of [-0.58, 0.58]) p.box(0.04, 0.72, 0.56, "#90A4AE", sx, 0.36, 0);
        for (const [sx, r] of [[-0.3, 0.2], [0.3, -0.2]]) { p.box(0.55, 0.33, 0.03, "#212121", sx, 1.04, -0.12, { ry: r }); p.box(0.5, 0.28, 0.01, "#4FC3F7", sx, 1.04, -0.1, { ry: r, m: "glow" }); p.box(0.05, 0.14, 0.05, "#424242", sx, 0.82, -0.15); }
        p.box(0.45, 0.02, 0.15, "#37474F", 0, 0.77, 0.12); p.cyl(0.05, 0.04, 0.1, "#FFFFFF", 0.45, 0.81, 0.15);
        p.cyl(0.26, 0.26, 0.06, "#263238", 0, 0.48, 0.55); p.box(0.45, 0.5, 0.06, "#263238", 0, 0.78, 0.78); p.cyl(0.03, 0.03, 0.42, METAL, 0, 0.24, 0.55); } },
    mannequin: { w: 0.5, d: 0.5, view: "", small: true, rooms: ["living", "dining", "bedroom"], draw(p) {
        p.cyl(0.2, 0.22, 0.03, "#5D4037", 0, 0.015, 0); p.cyl(0.015, 0.015, 0.9, "#5D4037", 0, 0.47, 0, {}, 6);
        p.ball(0.19, "#F8BBD0", 0, 1.2, 0, { sy: 1.5 }, 10); p.cone(0.28, 0.5, "#AD1457", 0, 1.0, 0, {}, 12); p.cyl(0.05, 0.06, 0.1, "#F8BBD0", 0, 1.52, 0); p.box(0.16, 0.02, 0.01, "#FFD54F", 0.1, 1.25, 0.18, { rz: 0.3 }); } },
    stepladder: { w: 0.6, d: 0.55, view: "", small: true, rooms: ["living", "dining", "kitchen", "kids"], draw(p) {
        for (const sx of [-0.24, 0.24]) { p.box(0.05, 1.6, 0.05, "#B0BEC5", sx, 0.78, 0.12, { rx: -0.16 }); p.box(0.05, 1.6, 0.05, "#B0BEC5", sx, 0.78, -0.12, { rx: 0.16 }); }
        for (let i = 0; i < 4; i++) p.box(0.48, 0.03, 0.12, "#90A4AE", 0, 0.35 + i * 0.36, 0.2 - i * 0.04); p.box(0.5, 0.04, 0.24, "#78909C", 0, 1.56, 0);
        p.cyl(0.09, 0.09, 0.13, "#FFFFFF", 0.12, 1.64, 0); p.box(0.04, 0.01, 0.02, "#90A4AE", 0.12, 1.71, 0); } },
    boxes: { w: 0.8, d: 0.6, view: "low", rooms: ["living", "dining", "bedroom", "kitchen", "kids"], draw(p, R) {
        let y = 0; for (let i = 0; i < 3; i++) { const w = 0.55 + R() * 0.2, h = 0.3 + R() * 0.15; p.box(w, h, 0.45, i % 2 ? "#C8A26B" : "#B98E57", (R() - 0.5) * 0.12, y + h / 2, (R() - 0.5) * 0.1); p.box(w + 0.01, 0.01, 0.07, "#D9C9A0", 0, y + h + 0.004, 0); y += h; }
        p.box(0.3, 0.12, 0.01, PAPER, 0, 0.22, 0.24); } },
    toolbox: { w: 0.55, d: 0.32, view: "", small: true, rooms: ["living", "kitchen", "porch", "hall"], use: "toolbox", door: true, draw(p) {
        p.box(0.52, 0.24, 0.28, "#C62828", 0, 0.12, 0); p.box(0.52, 0.04, 0.28, "#B71C1C", 0, 0.26, 0); p.box(0.25, 0.03, 0.03, "#212121", 0, 0.32, 0); p.box(0.03, 0.06, 0.03, "#212121", -0.11, 0.29, 0); p.box(0.03, 0.06, 0.03, "#212121", 0.11, 0.29, 0);
        p.box(0.3, 0.03, 0.05, METAL, 0.05, 0.3, 0.06, { m: "shiny", ry: 0.4 }); } },
    flowers: { w: 0.7, d: 0.4, view: "", small: true, rooms: ["living", "kitchen", "porch", "hall"], door: true, draw(p, R) {
        for (let i = 0; i < 3; i++) { const sx = -0.22 + i * 0.22; p.cyl(0.1, 0.08, 0.28, "#78909C", sx, 0.14, 0); for (let j = 0; j < 5; j++) { p.cyl(0.006, 0.006, 0.35, "#558B2F", sx + (R() - 0.5) * 0.1, 0.45, (R() - 0.5) * 0.1, {}, 4); p.ball(0.045, BRIGHT[(i * 3 + j) % 8], sx + (R() - 0.5) * 0.14, 0.64 + R() * 0.06, (R() - 0.5) * 0.12, {}, 6); } } } },
    tire: { w: 0.62, d: 0.25, view: "", small: true, rooms: ["living", "porch", "hall", "kitchen"], draw(p) {
        p.torus(0.25, 0.09, "#212121", 0, 0.33, 0); p.cyl(0.16, 0.16, 0.12, "#9E9E9E", 0, 0.33, 0, { rx: Math.PI / 2, m: "shiny" }); } },
    signs: { w: 0.7, d: 0.3, view: "", small: true, rooms: ["living", "porch", "hall"], door: true, draw(p) {
        for (let i = 0; i < 3; i++) { p.box(0.6, 0.42, 0.02, "#FFFFFF", 0, 0.5, -0.08 + i * 0.05, { rx: -0.2 }); p.box(0.56, 0.12, 0.022, "#C62828", 0, 0.62, -0.08 + i * 0.05, { rx: -0.2 }); }
        p.box(0.03, 0.9, 0.03, WOOD, -0.25, 0.45, 0.1, { rx: -0.25 }); } },
    stock: { w: 0.75, d: 0.55, view: "low", rooms: ["living", "kitchen", "dining", "hall"], draw(p, R) {
        for (let i = 0; i < 4; i++) p.box(0.34, 0.26, 0.24, i % 2 ? "#FFE082" : "#FFCC80", -0.18 + (i % 2) * 0.36, 0.13 + Math.floor(i / 2) * 0.27, (R() - 0.5) * 0.08);
        p.box(0.3, 0.02, 0.01, "#1E88E5", -0.18, 0.2, 0.125); p.box(0.3, 0.02, 0.01, "#1E88E5", 0.18, 0.47, 0.125); } },
    globe: { w: 0.42, d: 0.42, view: "", small: true, rooms: ["living", "dining"], use: "globe", draw(p) {
        p.cyl(0.14, 0.18, 0.05, WOOD, 0, 0.025, 0); p.cyl(0.02, 0.02, 0.8, WOOD, 0, 0.42, 0, {}, 6); p.ball(0.2, "#4FC3F7", 0, 0.95, 0, {}, 14);
        p.ball(0.12, "#66BB6A", 0.08, 1.0, 0.1, { sy: 0.7, sx: 0.8 }, 8); p.ball(0.1, "#66BB6A", -0.12, 0.9, 0.08, { sy: 0.9 }, 8); p.torus(0.23, 0.012, "#D4AF37", 0, 0.95, 0, { rz: 0.4, m: "shiny" }); } },
    plants3: { w: 0.9, d: 0.45, view: "", small: true, rooms: ["living", "dining", "kitchen", "porch"], draw(p, R) {
        for (let i = 0; i < 3; i++) { const sx = -0.3 + i * 0.3, h = 0.25 + R() * 0.25; p.cyl(0.11, 0.09, 0.22, ["#BF6E3A", "#ECEFF1", "#6D4C41"][i], sx, 0.11, 0);
            for (let j = 0; j < 5; j++) p.ball(0.1, ["#2E7D32", "#388E3C", "#43A047"][j % 3], sx + (R() - 0.5) * 0.14, 0.28 + h * R(), (R() - 0.5) * 0.14, { sy: 1.4 }, 6); } } },
    guitar: { w: 0.42, d: 0.3, view: "", small: true, rooms: ["kids", "bedroom"], use: "guitar", own: true, draw(p) {
        p.ball(0.17, "#E65100", 0, 0.28, 0.04, { sz: 0.35, sy: 1.1 }, 10); p.ball(0.13, "#E65100", 0, 0.52, 0.04, { sz: 0.35 }, 10); p.cyl(0.05, 0.05, 0.01, "#3E2723", 0, 0.38, 0.1, { rx: Math.PI / 2 });
        p.box(0.05, 0.55, 0.03, "#5D4037", 0, 0.88, 0.02); p.box(0.08, 0.12, 0.03, "#3E2723", 0, 1.2, 0.02); } },
    recliner: { w: 0.95, d: 0.95, view: "low", rooms: ["living"], use: "recliner", draw(p) {
        p.box(0.9, 0.42, 0.85, "#6D4C41", 0, 0.21, 0); p.box(0.9, 0.7, 0.22, "#6D4C41", 0, 0.62, -0.34, { rx: -0.2 }); for (const sx of [-0.42, 0.42]) p.box(0.14, 0.28, 0.8, "#5D4037", sx, 0.52, 0);
        p.box(0.7, 0.08, 0.6, "#8D6E63", 0, 0.46, 0.04); p.box(0.6, 0.06, 0.3, "#795548", 0, 0.3, 0.5, { rx: 0.4 }); p.box(0.7, 0.05, 0.5, "#E57373", 0.05, 0.75, -0.1, { rx: -0.4 }); } },
};

// ── the trades: { piece?, things(api, T) } — a piece from PIECES; things are small, into the Kit ──────────────────────
export const TRADE_DRESS = {
    plumber: { piece: "toolbox", things(a) { a.onTop("Counter", (p) => { p.cyl(0.03, 0.03, 0.5, "#B87333", -0.2, 0.06, 0.05, { rz: Math.PI / 2, m: "shiny" }); p.cyl(0.04, 0.04, 0.08, "#B87333", 0.08, 0.06, 0.05, { m: "shiny" }); });
        a.wall(["kitchen", "living"], 0.42, 0.55, (p) => { p.box(0.42, 0.55, 0.02, PAPER, 0, 0, 0); p.box(0.42, 0.12, 0.022, "#1565C0", 0, 0.21, 0); for (let i = 0; i < 12; i++) p.box(0.05, 0.04, 0.023, i % 5 ? "#E0E0E0" : "#E53935", -0.15 + (i % 4) * 0.1, 0.08 - Math.floor(i / 4) * 0.08, 0); }); } },
    electrician: { piece: "toolbox", things(a) { a.onTop("KitchenTable", (p) => { p.torus(0.11, 0.025, "#F9A825", 0, 0.03, 0, { rx: Math.PI / 2 }); p.torus(0.08, 0.02, "#E53935", 0.25, 0.025, 0.1, { rx: Math.PI / 2 }); });
        a.wall(["living", "kitchen"], 0.3, 0.3, (p) => { p.box(0.3, 0.3, 0.03, "#ECEFF1", 0, 0, 0); for (let i = 0; i < 6; i++) p.box(0.04, 0.08, 0.035, i % 2 ? "#212121" : "#FDD835", -0.1 + (i % 3) * 0.1, i < 3 ? 0.06 : -0.06, 0); }); } },
    contractor: { piece: "toolbox", things(a) { a.floor(["living", "hall", "porch"], 0.5, 0.4, (p) => { for (let i = 0; i < 3; i++) p.cyl(0.04, 0.04, 0.7, ["#90CAF9", "#FFFFFF", "#90CAF9"][i], -0.1 + i * 0.09, 0.4, 0, { rz: 0.08 }); p.cyl(0.13, 0.13, 0.32, "#455A64", 0, 0.16, 0); });
        a.onTop("CoatRack", (p) => { p.ball(0.15, "#FDD835", 0, 1.78, 0, { sy: 0.7 }, 10); }); } },
    baker: { things(a) { a.onTop("Counter", (p) => { p.box(0.5, 0.02, 0.36, METAL, -0.35, 0.01, 0.02, { m: "shiny" }); for (let i = 0; i < 6; i++) p.ball(0.06, "#D7A35B", -0.52 + (i % 3) * 0.16, 0.05, -0.08 + Math.floor(i / 3) * 0.17, { sy: 0.6 }, 8);
            p.cyl(0.11, 0.09, 0.2, "#ECEFF1", 0.5, 0.1, 0); p.box(0.18, 0.32, 0.16, "#E53935", 0.75, 0.16, -0.05); p.cyl(0.07, 0.06, 0.14, METAL, 0.75, 0.24, 0.08, { m: "shiny" }); });
        a.floor(["kitchen"], 0.42, 0.32, (p) => { p.box(0.4, 0.55, 0.28, "#F5F0E1", 0, 0.27, 0); p.box(0.3, 0.12, 0.01, "#795548", 0, 0.35, 0.141); }); } },
    caterer: { things(a) { a.onTop("Counter", (p) => { for (let i = 0; i < 6; i++) p.box(0.36, 0.05, 0.26, "#CFD8DC", -0.4, 0.025 + i * 0.05, 0, { m: "shiny" }); p.cyl(0.18, 0.15, 0.14, METAL, 0.4, 0.07, 0, { m: "shiny" }); });
        a.onTop("ShabbosTable", (p) => { p.box(0.6, 0.12, 0.35, METAL, -0.8, 0.06, 0, { m: "shiny" }); p.cyl(0.03, 0.03, 0.06, "#1E88E5", -0.55, 0.03, 0.12, { m: "glow" }); }); } },
    musicTeacher: { piece: "piano", things(a) { a.floor(["living", "dining"], 0.45, 0.4, (p) => { p.cyl(0.015, 0.015, 1.1, "#212121", 0, 0.55, 0); p.box(0.42, 0.3, 0.02, "#212121", 0, 1.12, 0.02, { rx: -0.3 }); p.box(0.36, 0.26, 0.01, PAPER, 0, 1.13, 0.04, { rx: -0.3 }); }); } },
    weddingBand: { piece: "keyboard", things(a) { a.floor(["living", "hall", "porch"], 0.6, 0.45, (p) => { p.box(0.55, 0.4, 0.4, "#212121", 0, 0.2, 0); p.box(0.5, 0.35, 0.38, "#212121", 0.02, 0.58, 0); p.box(0.2, 0.05, 0.02, METAL, 0, 0.42, 0.21, { m: "shiny" }); }); } },
    teacher: { things(a) { a.onTop(["ShabbosTable", "KitchenTable"], (p) => { for (let i = 0; i < 7; i++) p.box(0.22, 0.012, 0.3, BRIGHT[i % 8], -0.5, 0.006 + i * 0.013, 0, { ry: (i % 3 - 1) * 0.08 }); p.box(0.015, 0.015, 0.14, "#E53935", -0.25, 0.01, 0.05, { ry: 0.5 }); });
        a.wall(["kitchen", "dining", "living"], 0.7, 0.5, (p) => { p.box(0.7, 0.5, 0.02, "#FFFFFF", 0, 0, 0); p.box(0.72, 0.52, 0.015, METAL, 0, 0, -0.005); p.box(0.4, 0.015, 0.022, "#1E88E5", -0.05, 0.1, 0); p.box(0.3, 0.015, 0.022, "#E53935", -0.1, 0.0, 0); p.box(0.45, 0.015, 0.022, "#43A047", 0, -0.1, 0); }); } },
    taxi: { things(a) { a.onTop("Counter", (p) => { p.box(0.2, 0.1, 0.16, "#212121", 0.6, 0.05, 0); p.cyl(0.004, 0.004, 0.2, METAL, 0.66, 0.2, -0.03); p.box(0.12, 0.05, 0.02, "#76FF03", 0.6, 0.07, 0.081, { m: "glow" }); });
        a.wall(["kitchen", "living"], 0.5, 0.18, (p) => { p.box(0.5, 0.18, 0.04, "#FFEB3B", 0, 0, 0); p.box(0.4, 0.07, 0.042, "#212121", 0, 0, 0); }); } },
    travelAgent: { piece: "globe", things(a) { a.wall(["living", "dining"], 1.1, 0.7, (p, R) => { p.box(1.1, 0.7, 0.02, "#B3E5FC", 0, 0, 0); for (let i = 0; i < 5; i++) p.ball(0.13, "#A5D6A7", -0.4 + i * 0.2, (R() - 0.5) * 0.3, 0.01, { sy: 0.8, sz: 0.1 }, 6); for (let i = 0; i < 6; i++) p.ball(0.018, "#E53935", (R() - 0.5) * 0.9, (R() - 0.5) * 0.5, 0.03, {}, 5); }); } },
    accountant: { piece: "stock", things(a) { a.onTop(["ShabbosTable", "KitchenTable"], (p) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) p.box(0.24, 0.025, 0.32, ["#FFE082", "#90CAF9", "#FFFFFF", "#A5D6A7"][i], -0.6 + i * 0.3, 0.012 + j * 0.026, 0);
            p.box(0.18, 0.05, 0.22, "#424242", 0.45, 0.025, 0.05); p.box(0.14, 0.01, 0.06, "#C5E1A5", 0.45, 0.055, -0.02, { m: "glow" }); }); } },
    nurse: { things(a) { a.onTop("CoatRack", (p) => { p.box(0.4, 0.55, 0.12, "#80CBC4", 0.08, 1.3, 0.08); p.box(0.18, 0.04, 0.02, "#ECEFF1", 0.08, 1.45, 0.15); });
        a.onTop("Counter", (p) => { p.cyl(0.06, 0.06, 0.3, "#263238", 0.7, 0.15, 0.05); p.box(0.26, 0.2, 0.14, "#1E88E5", 0.95, 0.1, 0); });
        a.wall(["living", "kitchen"], 0.5, 0.2, (p) => { p.box(0.5, 0.2, 0.02, "#FFF59D", 0, 0, 0); p.box(0.42, 0.04, 0.022, "#212121", 0, 0.03, 0); p.box(0.3, 0.03, 0.022, "#212121", 0, -0.04, 0); }); } },
    dentist: { things(a) { a.onTop(["CoffeeTable", "KitchenTable"], (p) => { p.box(0.3, 0.12, 0.2, "#E1F5FE", 0, 0.06, 0); for (let i = 0; i < 8; i++) p.box(0.015, 0.16, 0.015, BRIGHT[i], -0.1 + (i % 4) * 0.06, 0.15, -0.05 + Math.floor(i / 4) * 0.08); });
        a.wall(["living", "kitchen"], 0.32, 0.42, (p) => { p.box(0.32, 0.42, 0.02, "#FFFFFF", 0, 0, 0); p.ball(0.08, "#FFFFFF", 0, 0.06, 0.03, { sy: 1.2 }, 8); p.ball(0.04, "#FFFFFF", -0.04, -0.06, 0.03, { sy: 1.4 }, 6); p.ball(0.04, "#FFFFFF", 0.04, -0.06, 0.03, { sy: 1.4 }, 6); }); } },
    salesman: { things(a) { a.wall(["living", "dining"], 0.55, 0.45, (p) => { p.box(0.55, 0.45, 0.03, "#D4AF37", 0, 0, 0, { m: "shiny" }); p.box(0.45, 0.35, 0.032, "#FFFFFF", 0, 0, 0); p.ball(0.07, "#FFCC80", 0, 0.05, 0.03, {}, 8); p.box(0.3, 0.04, 0.034, "#C62828", 0, -0.11, 0); });
        a.onTop("CoffeeTable", (p) => { for (let i = 0; i < 4; i++) p.box(0.2, 0.01, 0.28, ["#E53935", "#1E88E5", "#212121", "#FDD835"][i], -0.3 + i * 0.2, 0.005, 0, { ry: (i - 1.5) * 0.15 }); }); } },
    programmer: { piece: "desk2", things(a) { a.onTop("CoffeeTable", (p) => { p.box(0.3, 0.02, 0.22, "#90A4AE", 0, 0.01, 0); p.box(0.3, 0.2, 0.01, "#263238", 0, 0.11, -0.1, { rx: -0.3 }); }); } },
    shopkeeper: { piece: "stock", things(a) { a.onTop("Counter", (p) => { p.box(0.24, 0.12, 0.08, "#FDD835", 0.6, 0.06, 0.05, { rz: 0.3 }); p.cyl(0.05, 0.05, 0.06, PAPER, 0.85, 0.03, 0); }); } },
    tailor: { piece: "mannequin", things(a) { a.onTop(["ShabbosTable", "KitchenTable"], (p) => { p.box(0.36, 0.22, 0.2, "#ECEFF1", -0.4, 0.11, 0); p.box(0.1, 0.12, 0.2, "#ECEFF1", -0.25, 0.27, 0); p.cyl(0.03, 0.03, 0.08, "#E53935", -0.48, 0.28, 0.04);
            for (let i = 0; i < 3; i++) p.cyl(0.06, 0.06, 0.5, ["#AD1457", "#1565C0", "#FDD835"][i], 0.3, 0.06 + i * 0.12, 0.1 - i * 0.05, { rz: Math.PI / 2 }); }); } },
    florist: { piece: "flowers", things(a) { a.onTop(["ShabbosTable", "KitchenTable"], (p, R) => { for (let i = 0; i < 9; i++) { p.cyl(0.006, 0.006, 0.4, "#558B2F", -0.3 + i * 0.07, 0.01, 0, { rx: Math.PI / 2 }, 4); p.ball(0.05, BRIGHT[i % 8], -0.3 + i * 0.07, 0.03, 0.22, {}, 6); } });
        a.wall(["living", "kitchen"], 0.45, 0.45, (p) => { p.torus(0.18, 0.06, "#2E7D32", 0, 0, 0.02); for (let i = 0; i < 6; i++) p.ball(0.04, BRIGHT[i], Math.cos(i) * 0.18, Math.sin(i) * 0.18, 0.06, {}, 6); }); } },
    mechanic: { piece: "tire", things(a) { a.onTop(["KitchenTable", "CoffeeTable"], (p) => { p.box(0.5, 0.005, 0.36, "#ECEFF1", 0, 0.003, 0); p.cyl(0.08, 0.08, 0.1, "#616161", 0, 0.05, 0, { m: "shiny" }); p.cyl(0.03, 0.03, 0.14, "#616161", 0.13, 0.04, 0.05, { rz: Math.PI / 2, m: "shiny" }); }); } },
    realtor: { piece: "signs", things(a) { a.onTop("CoffeeTable", (p) => { for (let i = 0; i < 5; i++) p.box(0.2, 0.01, 0.28, "#FFFFFF", -0.35 + i * 0.12, 0.005, 0, { ry: (i - 2) * 0.12 }); p.box(0.12, 0.012, 0.08, "#1A237E", -0.35, 0.012, 0); }); } },
    retired: { piece: "recliner", things(a) { a.onTop("CoffeeTable", (p) => { p.box(0.28, 0.006, 0.36, PAPER, -0.15, 0.003, 0); for (let i = 0; i < 4; i++) p.box(0.2, 0.002, 0.005, "#212121", -0.15, 0.007, -0.1 + i * 0.06); p.torus(0.03, 0.006, "#5D4037", 0.15, 0.01, 0.05, { rx: Math.PI / 2 }); p.torus(0.03, 0.006, "#5D4037", 0.22, 0.01, 0.05, { rx: Math.PI / 2 }); }); } },
};

// ── hobbies ──────────────────────────────────────────────────────────────────────────────────────────────────────
const shelf = (p, w, items) => { p.box(w, 0.04, 0.2, WOOD, 0, -0.1, 0.1); p.box(0.03, 0.12, 0.16, WOOD, -w / 2 + 0.06, -0.16, 0.07); p.box(0.03, 0.12, 0.16, WOOD, w / 2 - 0.06, -0.16, 0.07); items(p); };
export const HOBBY_DRESS = {
    snowglobes: { things(a) { a.wall(["living", "dining"], 1.0, 0.5, (p) => shelf(p, 1.0, q => { for (let i = 0; i < 5; i++) { q.cyl(0.05, 0.06, 0.05, WOOD, -0.38 + i * 0.19, -0.055, 0.1); q.ball(0.07, "#E1F5FE", -0.38 + i * 0.19, 0.03, 0.1, { m: "glass" }, 10); q.cone(0.03, 0.06, BRIGHT[i], -0.38 + i * 0.19, 0.0, 0.1, {}, 5); } })); } },
    clocks: { things(a) { for (let n = 0; n < 3; n++) a.wall(["living", "dining", "kitchen"], 0.36, 0.36, (p, R) => { const r = 0.12 + R() * 0.06; p.cyl(r, r, 0.04, ["#FFFFFF", "#FFF8E1", "#ECEFF1"][n], 0, 0, 0.01, { rx: Math.PI / 2 }); p.torus(r, 0.015, ["#5D4037", "#D4AF37", "#212121"][n], 0, 0, 0.03);
        p.box(0.012, r * 0.7, 0.005, "#212121", 0, r * 0.3, 0.035, { rz: R() * 6 }); p.box(0.01, r * 0.9, 0.005, "#212121", 0, 0, 0.037, { rz: R() * 6 }); }); } },
    trains: { piece: "railway" },
    teapots: { things(a) { a.wall(["kitchen", "dining", "living"], 1.0, 0.5, (p) => shelf(p, 1.0, q => { for (let i = 0; i < 4; i++) { const x = -0.33 + i * 0.22, c = ["#F48FB1", "#90CAF9", "#FFFFFF", "#A5D6A7"][i]; q.ball(0.075, c, x, -0.01, 0.1, { sy: 0.85 }, 10); q.cyl(0.012, 0.018, 0.08, c, x + 0.08, 0.0, 0.1, { rz: -0.8 }); q.torus(0.035, 0.01, c, x - 0.08, 0.0, 0.1); q.ball(0.02, c, x, 0.07, 0.1, {}, 5); } })); } },
    puzzles: { things(a) { a.onTop(["CoffeeTable", "ShabbosTable", "KitchenTable"], (p, R) => { p.box(0.7, 0.008, 0.45, "#5D4037", 0, 0.004, 0); for (let i = 0; i < 24; i++) p.box(0.07, 0.01, 0.07, ["#64B5F6", "#81C784", "#FFF176", "#4DB6AC"][i % 4], -0.3 + (i % 6) * 0.075, 0.01, -0.15 + Math.floor(i / 6) * 0.075);
        p.box(0.3, 0.06, 0.22, "#E53935", 0.5, 0.03, 0.05, { ry: 0.3 }); }); } },
    knitting: { things(a) { a.floor(["living"], 0.42, 0.42, (p) => { p.cyl(0.18, 0.15, 0.22, "#A1887F", 0, 0.11, 0); for (let i = 0; i < 4; i++) p.ball(0.08, ["#E91E63", "#9C27B0", "#03A9F4", "#FFEB3B"][i], -0.08 + (i % 2) * 0.16, 0.24 + Math.floor(i / 2) * 0.05, (i % 2 ? 0.05 : -0.05), {}, 8);
        p.cyl(0.006, 0.006, 0.35, "#ECEFF1", 0.05, 0.35, 0, { rz: 0.6, m: "shiny" }); p.cyl(0.006, 0.006, 0.35, "#ECEFF1", -0.02, 0.35, 0.02, { rz: -0.5, m: "shiny" }); });
        a.onTop("Couch", (p) => { p.box(0.5, 0.03, 0.18, "#E91E63", 0.5, 0.02, 0.15, { ry: 0.3 }); }); } },
    fish: { piece: "fishTank" },
    bird: { piece: "birdcage" },
    plants: { piece: "plants3", things(a) { a.wall(["living", "kitchen", "dining"], 0.4, 0.6, (p) => { p.cyl(0.005, 0.005, 0.4, "#795548", 0, 0.2, 0.2); p.cyl(0.12, 0.09, 0.14, "#BF6E3A", 0, -0.05, 0.2); for (let i = 0; i < 6; i++) p.ball(0.07, "#388E3C", (i % 3 - 1) * 0.09, -0.12 - (i > 2 ? 0.12 : 0), 0.2 + (i % 2 ? 0.05 : -0.05), { sy: 1.6 }, 6); }); } },
    chess: { things(a) { a.board(["CoffeeTable", "KitchenTable", "ShabbosTable"]); } },
    radios: { things(a) { a.wall(["living", "kitchen", "dining"], 1.0, 0.5, (p) => shelf(p, 1.0, q => { for (let i = 0; i < 3; i++) { const x = -0.3 + i * 0.3; q.box(0.24, 0.16, 0.12, ["#8D6E63", "#C62828", "#FFF8E1"][i], x, -0.0, 0.1); q.cyl(0.04, 0.04, 0.01, "#212121", x - 0.05, 0.0, 0.165, { rx: Math.PI / 2 }); q.box(0.06, 0.06, 0.005, "#D4AF37", x + 0.06, 0.0, 0.163); } })); } },
    photos: { things(a) { for (let n = 0; n < 3; n++) a.wall(["living", "dining", "kitchen"], 0.4, 0.32, (p, R) => { p.box(0.4, 0.3, 0.02, "#212121", 0, 0, 0); p.box(0.36, 0.26, 0.022, ["#90CAF9", "#FFCC80", "#A5D6A7", "#CE93D8"][Math.floor(R() * 4)], 0, 0, 0); p.ball(0.05, "#FFF59D", 0.1, 0.06, 0.012, {}, 6); });
        a.onTop(["Bookcase", "CoffeeTable"], (p) => { p.box(0.14, 0.09, 0.08, "#212121", 0, 0.05, 0); p.cyl(0.035, 0.035, 0.05, "#424242", 0, 0.05, 0.06, { rx: Math.PI / 2 }); }); } },
};

// ── the house's state, money, stage, a teenager ──────────────────────────────────────────────────────────────────────
export const STATE_DRESS = {
    moving: { pieces: ["boxes", "boxes"], things(a) { a.floor(["living", "bedroom", "dining"], 0.3, 1.3, (p) => { p.cyl(0.13, 0.13, 1.3, "#C0504D", 0, 0.13, 0, { rx: Math.PI / 2 }); p.cyl(0.135, 0.135, 0.05, "#F2C14E", 0, 0.13, 0.5, { rx: Math.PI / 2 }); }); } },
    reno: { piece: "stepladder", things(a) { a.floor(["living", "dining", "kitchen"], 0.5, 0.35, (p) => { for (let i = 0; i < 2; i++) { p.cyl(0.11, 0.11, 0.2, "#ECEFF1", -0.12 + i * 0.24, 0.1, 0); p.cyl(0.112, 0.112, 0.03, ["#4DB6AC", "#F06292"][i], -0.12 + i * 0.24, 0.19, 0); } p.box(0.3, 0.02, 0.06, WOOD, 0, 0.22, 0.1, { ry: 0.5 }); });
        a.paintBand(["living", "dining"]);
        a.onTop("Armchair", (p) => { p.box(1.0, 0.9, 0.95, "#ECEFF1", 0, 0.0, 0, { m: "solid" }); }); } },
    spotless: { things(a) { a.floor(["living"], 0.32, 0.32, (p) => { p.cyl(0.15, 0.15, 0.08, "#37474F", 0, 0.04, 0, {}, 16); p.cyl(0.03, 0.03, 0.01, "#4FC3F7", 0, 0.085, 0.06, { m: "glow" }); }, { lane: true });
        a.wall(["living", "hall", "porch"], 0.36, 0.16, (p) => { p.box(0.36, 0.16, 0.02, "#FFFFFF", 0, 0, 0); p.box(0.3, 0.03, 0.022, "#C62828", 0, 0.03, 0); p.box(0.24, 0.02, 0.022, "#212121", 0, -0.03, 0); }); } },
    lived: { things(a) { a.onTop("Couch", (p, R) => { for (let i = 0; i < 6; i++) p.box(0.32, 0.06, 0.26, BRIGHT[(i * 3) % 8], -0.6 + R() * 0.3, 0.02 + i * 0.04, 0.05, { ry: R() * 2 }); });
        a.onTop(["ShabbosTable", "KitchenTable"], (p, R) => { for (let i = 0; i < 6; i++) p.box(0.22, 0.004, 0.3, PAPER, 0.3 + R() * 0.2, 0.003 + i * 0.004, (R() - 0.5) * 0.2, { ry: R() }); p.cyl(0.04, 0.035, 0.09, "#FFFFFF", 0.1, 0.045, 0.1); }); } },
};
export const MONEY_DRESS = {
    wellOff: { things(a) { a.wall(["living", "dining"], 1.0, 0.75, (p) => { p.box(1.0, 0.75, 0.04, "#C9A227", 0, 0, 0, { m: "shiny" }); p.box(0.86, 0.6, 0.042, "#3E5C76", 0, 0, 0); p.box(0.86, 0.25, 0.044, "#E8A87C", 0, -0.17, 0); p.ball(0.08, "#FFE082", 0.2, 0.12, 0.02, {}, 8); });
        a.ceiling(["dining", "living"], (p) => { p.cyl(0.005, 0.005, 0.45, "#D4AF37", 0, 0.22, 0); p.torus(0.25, 0.02, "#D4AF37", 0, 0, 0, { rx: Math.PI / 2, m: "shiny" }); for (let i = 0; i < 6; i++) { const ang = i / 6 * Math.PI * 2; p.ball(0.045, "#FFF8E1", Math.cos(ang) * 0.25, 0.06, Math.sin(ang) * 0.25, { m: "glow" }, 6); } }); } },
    tight: { things(a) { a.floor(["kitchen"], 0.32, 0.32, (p) => { p.cyl(0.14, 0.12, 0.26, "#90A4AE", 0, 0.13, 0); p.cyl(0.125, 0.125, 0.01, "#4FC3F7", 0, 0.2, 0, { m: "glass" }); }, { lane: false }); } },
    comfortable: null,
};
export const STAGE_DRESS = {
    newlyweds: { things(a) { a.wall(["living", "dining"], 0.7, 0.55, (p) => { p.box(0.7, 0.55, 0.03, "#FFFFFF", 0, 0, 0); p.box(0.6, 0.45, 0.032, "#B0BEC5", 0, 0, 0); p.ball(0.07, "#FFFFFF", -0.08, 0.02, 0.025, { sy: 1.3 }, 8); p.ball(0.07, "#263238", 0.08, 0.03, 0.025, { sy: 1.3 }, 8); });
        a.onTop(["ShabbosTable", "KitchenTable"], (p) => { p.cyl(0.07, 0.05, 0.25, "#E1F5FE", 0, 0.12, 0, { m: "glass" }); for (let i = 0; i < 7; i++) p.ball(0.045, ["#FFFFFF", "#F8BBD0", "#FFFFFF"][i % 3], (i % 3 - 1) * 0.06, 0.3 + (i > 3 ? 0.05 : 0), (i % 2 ? 0.04 : -0.04), {}, 6);
            for (let i = 0; i < 6; i++) p.box(0.14, 0.004, 0.1, "#FFF8E1", 0.35 + (i % 3) * 0.05, 0.003 + i * 0.004, 0.1); }); } },
    young: { things(a) { a.floor(["living", "kids"], 1.1, 1.1, (p) => { p.box(1.1, 0.012, 1.1, "#B2EBF2", 0, 0.006, 0); for (let i = 0; i < 4; i++) p.box(0.27, 0.014, 0.27, BRIGHT[i * 2], -0.28 + (i % 2) * 0.55, 0.008, -0.28 + Math.floor(i / 2) * 0.55); p.torus(0.25, 0.02, "#F06292", 0, 0.5, 0, { rz: Math.PI / 2 }); p.box(0.02, 0.5, 0.02, "#F06292", -0.25, 0.25, 0); p.box(0.02, 0.5, 0.02, "#F06292", 0.25, 0.25, 0); }, { lane: false });
        a.onTop("Counter", (p) => { for (let i = 0; i < 3; i++) { p.cyl(0.03, 0.03, 0.14, "#FFFFFF", 0.3 + i * 0.08, 0.07, 0.05); p.cyl(0.015, 0.02, 0.04, "#FFB74D", 0.3 + i * 0.08, 0.16, 0.05); } }); } },
    three: { things(a) { a.floor(["living"], 0.2, 0.2, (p) => { p.cyl(0.012, 0.012, 0.9, "#5D4037", 0, 0.45, 0, { rz: 0.12 }); p.torus(0.05, 0.012, "#5D4037", 0.06, 0.9, 0, { arc: Math.PI }); });
        a.onTop("KitchenTable", (p) => { p.box(0.28, 0.04, 0.08, "#BA68C8", -0.2, 0.02, 0.1); for (let i = 0; i < 7; i++) p.box(0.03, 0.005, 0.03, "#FFFFFF", -0.32 + i * 0.04, 0.043, 0.1); }); } },
    family: null, big: null, bubbe: null,
};
export const TEEN_DRESS = { things(a) {
    a.wall(["kids"], 0.5, 0.7, (p) => { p.box(0.5, 0.7, 0.01, "#212121", 0, 0, 0); p.box(0.4, 0.4, 0.012, "#7E57C2", 0, 0.08, 0); p.box(0.36, 0.06, 0.012, "#FFEB3B", 0, -0.24, 0); });
    a.wall(["kids"], 0.5, 0.7, (p) => { p.box(0.5, 0.7, 0.01, "#0D47A1", 0, 0, 0); p.ball(0.12, "#FF7043", 0, 0.1, 0.01, {}, 10); p.box(0.36, 0.05, 0.012, "#FFFFFF", 0, -0.2, 0); });
    a.lights(["kids"]);
    a.onTop(["Desk", "BunkBed"], (p) => { p.torus(0.08, 0.02, "#212121", 0, 0.08, 0, { arc: Math.PI }); p.ball(0.04, "#212121", -0.08, 0.06, 0, { sz: 0.6 }, 6); p.ball(0.04, "#212121", 0.08, 0.06, 0, { sz: 0.6 }, 6); });
    a.doorSign("kids", (p) => { p.box(0.28, 0.12, 0.01, "#FFEB3B", 0, 0, 0); p.box(0.22, 0.03, 0.012, "#C62828", 0, 0.015, 0); p.box(0.18, 0.02, 0.012, "#212121", 0, -0.025, 0); });
} };

/** The tops of the furniture (y = the surface) where small things can stand — by the kit piece's name. */
const TOPS = { Counter: 0.92, KitchenTable: 0.78, ShabbosTable: 0.8, CoffeeTable: 0.43, Couch: 0.48, Desk: 0.72, BunkBed: 0.62, Bookcase: 1.98, CoatRack: 0, Armchair: 0.46 };

/**
 * Dress a house by who lives there. api: types.js dress's (k, rooms, room, D, wall, doorX, R, layout, at, solid…) + from
 * house.js: who, wallUsed (the back wall's taken spans: windows, pictures, posters), whoPieces (out: the solid pieces placed,
 * for usables-house.js). Returns the list of what it put where (tests).
 */
export function dressWho(api, who) {
    if (!who) return [];
    const { k, D, wall: WALL } = api, bz = -D / 2, R = api.R, done = [];
    const roomsOf = list => api.rooms.filter(r => [].concat(list).includes(r.type));
    const LY = api.layout;
    const a = {
        /** Small things on top of a placed piece (the first of the names that's in the house). */
        onTop(names, draw) {
            for (const n of [].concat(names)) {
                const pc = api.at(n); if (!pc) continue;
                const y = TOPS[n] != null ? TOPS[n] : 0.8;
                draw(P(k, pc.x, pc.z, pc.ry || 0), R, y);
                // (shift y: every helper draws relative to the top)
                done.push("top:" + n);
                return true;
            }
            return false;
        },
        /** ♟️ The chess set on the first of these tables: a real game (features/chess), so its pieces aren't part of the merged mesh; usables-house.js builds it. */
        board(names) { for (const n of names) { const pc = api.at(n); if (!pc) continue; api.whoPieces.push({ id: "chess", x: pc.x - (n === "CoffeeTable" ? 0.31 : 0),          // (beside the fruit bowl)
             z: pc.z, y: TOPS[n], ry: 0, room: pc.room || null, use: "chess" }); done.push("top:" + n); return true; } return false; },
        /** A thing hung on the back wall of one of these rooms, where the wall is free (w × h, its middle at ~1.6 m). */
        wall(list, w, h, draw) {
            for (const r of roomsOf(list).sort(() => R() - 0.5)) {
                const used = api.wallUsed.filter(u => u.room === r.type);
                for (let t = 0; t < 8; t++) {
                    const x = r.x0 + 0.3 + w / 2 + R() * Math.max(0, r.w - 0.6 - w), y = Math.min(WALL - 0.25 - h / 2, 1.45 + R() * 0.45);
                    if (used.some(u => x + w / 2 > u.x0 - 0.08 && x - w / 2 < u.x1 + 0.08 && y + h / 2 > u.y0 - 0.08 && y - h / 2 < u.y1 + 0.08)) continue;
                    api.wallUsed.push({ room: r.type, x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 });
                    draw(P(k, x, bz + 0.03, 0), R, y);
                    done.push("wall:" + r.type);
                    return true;
                }
            }
            return false;
        },
        /** A walk-through thing on the floor (never in the lane unless o.lane) — reserved so others don't land on it. */
        floor(list, w, d, draw, o = {}) {
            for (const r of roomsOf(list)) {
                const F = frameOf(LY, r, api.doorX), at = [];
                for (let i = 0; i < 6; i++) at.push({ x: r.x0 + 0.3 + w / 2 + R() * Math.max(0, r.w - 0.6 - w), z: R() < 0.5 ? F.wz(d) + 0.05 : Math.max(LANE.z1 + d / 2 + 0.05, F.fz - d / 2 - 0.05) });
                const p = LY.place({ id: "who:" + done.length, name: "who", room: r, w, d, small: true, solid: true, at, slide: 0.6, inLane: !!o.lane });
                if (!p) continue;
                draw(P(k, p.x, p.z, 0), R, 0);
                done.push("floor:" + r.type);
                return true;
            }
            return false;
        },
        /** A solid piece (PIECES) through the placement pass: against a back wall first, then the front side. → placed | null */
        piece(id) {
            const pc = PIECES[id]; if (!pc) return null;
            const rooms = roomsOf(pc.rooms);
            for (const r of rooms.sort(() => R() - 0.5)) {
                const F = frameOf(LY, r, api.doorX), at = [];
                if (pc.door && api.doorX >= r.x0 && api.doorX < r.x1) at.push({ x: api.doorX - 1.15, z: F.fz - pc.d / 2 - 0.02, ry: Math.PI }, { x: api.doorX + 1.15, z: F.fz - pc.d / 2 - 0.02, ry: Math.PI });
                for (let i = 0; i < 4; i++) at.push({ x: r.x0 + 0.3 + pc.w / 2 + R() * Math.max(0, r.w - 0.6 - pc.w), z: F.wz(pc.d), ry: 0, lockZ: true });
                for (let i = 0; i < 2; i++) at.push({ x: r.x0 + 0.3 + pc.w / 2 + R() * Math.max(0, r.w - 0.6 - pc.w), z: F.fz - pc.d / 2 - 0.02, ry: Math.PI });
                const p = LY.place({ id: "who_" + id, name: id, room: r, w: pc.w, d: pc.d, view: pc.view || "", small: !!pc.small && Math.max(pc.w, pc.d) < 0.6, at, slide: 0.9 });
                if (!p) continue;
                if (!pc.own) pc.draw(P(k, p.x, p.z, p.ry), R);          // (own: a thing she takes away with her can't be part of the one merged mesh; usables-house.js builds it)
                api.addCol("who_" + id, p.rect.x0, p.rect.x1, p.rect.z0, p.rect.z1, pc.view || "", true);
                const rec = { id, x: p.x, z: p.z, ry: p.ry, room: r.type, use: pc.use || null };
                api.whoPieces.push(rec);
                done.push("piece:" + id + "@" + r.type);
                return rec;
            }
            done.push("-piece:" + id);
            return null;
        },
        /** A band of fresh paint halfway along a back wall (the renovation), with the blue tape at its edge. */
        paintBand(list) {
            const r = roomsOf(list)[0]; if (!r) return;
            const x0 = r.x0 + 0.1, x1 = r.cx + (R() - 0.5);
            k.box(x1 - x0, WALL - 0.2, 0.01, ["#B2DFDB", "#F8BBD0", "#FFE0B2"][Math.floor(R() * 3)], (x0 + x1) / 2, (WALL - 0.2) / 2 + 0.1, bz + 0.012);
            k.box(0.04, WALL - 0.2, 0.012, "#42A5F5", x1, (WALL - 0.2) / 2 + 0.1, bz + 0.014);
            done.push("paint:" + r.type);
        },
        /** Something under the ceiling in the middle of a room (a chandelier). */
        ceiling(list, draw) { const r = roomsOf(list)[0]; if (!r) return; const T = r.type === "dining" && api.at("ShabbosTable", "dining"); draw(P(k, T ? T.x : r.cx, T ? T.z : -0.4, 0), R, WALL - 0.55); done.push("ceiling:" + r.type); },
        /** String lights along the top of a room's back wall. */
        lights(list) { const r = roomsOf(list)[0]; if (!r) return; for (let i = 0; i < 14; i++) { const x = r.x0 + 0.3 + i * (r.w - 0.6) / 13; k.ball(0.035, BRIGHT[i % 8], x, WALL - 0.35 - Math.sin(i / 13 * Math.PI * 3) * 0.06, bz + 0.05, { m: "glow" }, 6); } k.cyl(0.004, 0.004, r.w - 0.6, "#424242", r.cx, WALL - 0.33, bz + 0.05, { rz: Math.PI / 2 }); done.push("lights:" + r.type); },
        /** A sign on the doorway's frame into a room (the teenager's KNOCK FIRST). */
        // (on the OTHER side of the wall, beside the doorway: the wall from the gap's end to the front — z 1.3 … D / 2)
        doorSign(type, draw) { const i = api.rooms.findIndex(r => r.type === type); if (i < 0) return; const r = api.rooms[i], first = i === 0, x = first ? r.x1 + 0.075 : r.x0 - 0.075; draw(P(k, x, 1.75, first ? Math.PI / 2 : -Math.PI / 2), R, 1.75); done.push("sign:" + type); },
    };
    // (each helper draws relative to a y: the wrappers below lift the drawing to it — onTop's surface, a wall's height)
    for (const key of ["onTop", "wall", "ceiling", "doorSign"]) {
        const f = a[key];
        a[key] = (...args) => {
            const di = args.findIndex(x => typeof x === "function");
            const draw = args[di];
            args[di] = (p, R2, y) => draw(lift(p, y || 0), R2);
            return f(...args);
        };
    }
    const run = (D0) => { if (!D0) return; for (const id of [].concat(D0.pieces || D0.piece || [])) a.piece(id); if (D0.things) { try { D0.things(a); } catch (e) { console.error("[homes] who dress", e); } } };
    run(TRADE_DRESS[who.trade]);
    // (a musical family has a piano, whatever they live from: features/piano)
    if (who.musical && !(TRADE_DRESS[who.trade] && /^(piano|keyboard)$/.test(TRADE_DRESS[who.trade].piece))) a.piece("piano");
    run(HOBBY_DRESS[who.hobby]);
    run(STATE_DRESS[who.state]);
    run(MONEY_DRESS[who.money]);
    run(STAGE_DRESS[who.stage]);
    if (who.teen && api.room("kids")) { run(TEEN_DRESS); a.piece("guitar"); }
    return done;
}
/** A drawing helper raised by y (everything the inner draw says is above a surface / at a height on the wall). */
function lift(p, y) {
    return {
        box: (w, h, d, c, dx, yy, dz, o) => p.box(w, h, d, c, dx, yy + y, dz, o), cyl: (a1, b, h, c, dx, yy, dz, o, s) => p.cyl(a1, b, h, c, dx, yy + y, dz, o, s),
        ball: (r, c, dx, yy, dz, o, s) => p.ball(r, c, dx, yy + y, dz, o, s), cone: (r, h, c, dx, yy, dz, o, s) => p.cone(r, h, c, dx, yy + y, dz, o, s),
        torus: (R, r, c, dx, yy, dz, o) => p.torus(R, r, c, dx, yy + y, dz, o),
    };
}
