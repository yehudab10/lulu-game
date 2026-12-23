// features/decor/house-set.js — 🏠 IMA'S HOUSE, SET-DRESSED (ci/homedress): the first room every player walks into, made a
// warm, lived-in, slightly-too-full Brooklyn family home in the game's cartoon style (interiors/dress.js: merged
// vertex-coloured clusters per ~3 m unit + one painted atlas + light pools — cheap enough for a phone):
//   • the KITCHEN: cabinets above + below with handles, a counter with a subway-tile backsplash, the sink under a window
//     (the hour's sky), the fridge's door covered in magnets / drawings / the week (on the door that opens — `fridgeArt`),
//     the stove with THE pot (house.js steams it), oven mitts, a range hood, a round table in a plastic tablecloth with
//     four chairs, a fruit bowl, a challah board, the wall phone with its long curly cord, a whiteboard, a wall clock;
//   • the LIVING ROOM: a two-tone wall (chair rail), a photo wall in mismatched frames, a window with heavy drapes over a
//     radiator cover, a bookcase, the breakfront with the good dishes, a rug, a candy dish, a growth chart by the door;
//   • every room: baseboards, a crown line, doorway casings, a ceiling light with a warm pool.
// Nothing here is decorating (Ima's house is temporary — moveout.js), nothing holy is a prop, nothing stands on a ✋ spot
// or in a doorway (interiors/clear.js zones). Static: house.js does the steam + Ima at the stove.
//
// Room metres (house.js): the kitchen x −9.3…−3.1 (centre −6.2), the living room −3.1…3.1, her room 3.1…9.3; the back wall
// z = −2.8, the cut-away front z = +2.8; partitions at x = ±3.1 with a doorway at z −0.1…1.3; walls 2.7 high.
import { dresser, text, rrect, windowView } from "../interiors/dress.js";
import { ctx } from "../../core/ctx.js";

const WALLH = 2.7, BZ = -2.79;          // (decals sit a hair in front of the back wall's face at −2.8)
const TRIM = "#FFFDF7", CAB = "#F1E4CC", CABD = "#E3D2B4", HANDLE = "#9E8B73", TOP = "#D9CBB5", WOOD = "#8A5A3B", WOODD = "#5E3B26";
const SKIN = ["#F5D0B5", "#E8B896", "#F2C6A6", "#D9A27E"], HAIR = ["#5D4037", "#3E2723", "#8D6E63", "#212121", "#A1887F"];

/** A cartoon family photo: bg, then people [skin, hair, hat?] across. */
function photo(g, w, h, bg, people, { floor = null } = {}) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (floor) { g.fillStyle = floor; g.fillRect(0, h * 0.78, w, h * 0.22); }
    const n = people.length, s = Math.min(w / (n * 1.25 + 0.4), h * 0.34);
    people.forEach((p, i) => {
        const cx = w * (i + 0.5) / n + (n > 1 ? (i % 2 ? -1 : 1) * s * 0.04 : 0), cy = h * (p[3] || 0.46), r = s * 0.5 * (p[4] || 1);
        g.fillStyle = p[5] || "#4A6FA5"; g.beginPath(); g.ellipse(cx, cy + r * 2.15, r * 1.25, r * 1.2, 0, Math.PI, 0); g.fill();       // shoulders
        g.fillRect(cx - r * 1.25, cy + r * 2.12, r * 2.5, h);
        g.fillStyle = p[1]; g.beginPath(); g.arc(cx, cy, r * 1.08, 0, Math.PI * 2); g.fill();                                       // hair
        if (p[6]) { g.fillRect(cx - r * 1.08, cy, r * 2.16, r * 1.6); }                                                            // long hair
        g.fillStyle = p[0]; g.beginPath(); g.ellipse(cx, cy + r * 0.12, r * 0.86, r * 0.95, 0, 0, Math.PI * 2); g.fill();           // face
        g.fillStyle = p[1]; g.beginPath(); g.ellipse(cx, cy - r * 0.62, r * 0.9, r * 0.42, 0, 0, Math.PI * 2); g.fill();            // fringe
        g.fillStyle = "#2B1B14"; for (const d of [-1, 1]) { g.beginPath(); g.arc(cx + d * r * 0.32, cy + r * 0.12, r * 0.1, 0, 7); g.fill(); }
        g.strokeStyle = "#8E3B3B"; g.lineWidth = Math.max(1.5, r * 0.09); g.beginPath(); g.arc(cx, cy + r * 0.38, r * 0.3, 0.2, Math.PI - 0.2); g.stroke();
        g.fillStyle = "rgba(255,120,120,0.35)"; for (const d of [-1, 1]) { g.beginPath(); g.arc(cx + d * r * 0.55, cy + r * 0.4, r * 0.16, 0, 7); g.fill(); }
        if (p[2] === "hat") { g.fillStyle = "#1B1B1B"; g.fillRect(cx - r * 1.3, cy - r * 0.95, r * 2.6, r * 0.18); g.fillRect(cx - r * 0.78, cy - r * 1.75, r * 1.56, r * 0.85); }
        if (p[2] === "kippah") { g.fillStyle = "#1A237E"; g.beginPath(); g.ellipse(cx, cy - r * 0.92, r * 0.42, r * 0.2, 0, 0, 7); g.fill(); }
        if (p[2] === "veil") { g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.ellipse(cx, cy - r * 0.6, r * 1.35, r * 0.8, 0, Math.PI, 0); g.fill(); g.fillRect(cx - r * 1.35, cy - r * 0.6, r * 0.35, r * 2.6); g.fillRect(cx + r, cy - r * 0.6, r * 0.35, r * 2.6); }
        if (p[2] === "cap") { g.fillStyle = "#3949AB"; g.beginPath(); g.moveTo(cx - r * 1.3, cy - r * 0.95); g.lineTo(cx, cy - r * 1.35); g.lineTo(cx + r * 1.3, cy - r * 0.95); g.lineTo(cx, cy - r * 0.6); g.fill(); g.fillStyle = "#FDD835"; g.fillRect(cx + r * 0.9, cy - r * 0.95, r * 0.08, r * 0.8); }
        if (p[2] === "braces") { g.fillStyle = "#CFD8DC"; g.fillRect(cx - r * 0.25, cy + r * 0.5, r * 0.5, r * 0.08); }
        if (p[2] === "tooth") { g.fillStyle = "#FFFFFF"; g.fillRect(cx - r * 0.2, cy + r * 0.48, r * 0.14, r * 0.1); g.fillRect(cx + r * 0.06, cy + r * 0.48, r * 0.14, r * 0.1); }
    });
    // (a soft vignette + the old-photo warmth)
    const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.7);
    v.addColorStop(0, "rgba(255,240,210,0)"); v.addColorStop(1, "rgba(120,80,40,0.28)");
    g.fillStyle = v; g.fillRect(0, 0, w, h);
}

/** Dress Ima's house. B: house.js's numbers + helpers. → { pot, fridgeArt(pivot), dinaSeat } */
export function* dressHouse(rt, B) {
    const D = dresser(rt), low = D.low;
    const { KCX, LCX, RCX, W } = B;
    let hour = null; try { hour = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* */ }
    if (hour == null && ctx.atmos && typeof ctx.atmos.night === "number") hour = ctx.atmos.night > 0.5 ? 22 : 12;
    const out = {};

    // ═════════════════════════════════ the shell's trim: baseboards, crown, doorway casings ═════════════════════════════
    D.cluster("trim", { wall: true, ray: false });
    const x0 = KCX - W / 2 + 0.07, x1 = RCX + W / 2 - 0.07;
    D.box(x1 - x0, 0.13, 0.03, TRIM, (x0 + x1) / 2, 0.065, -2.785);               // back wall baseboard (all three rooms)
    D.box(x1 - x0, 0.09, 0.06, TRIM, (x0 + x1) / 2, WALLH - 0.045, -2.77);         // crown
    D.box(x1 - x0, 0.03, 0.035, "#EDE3D3", (x0 + x1) / 2, WALLH - 0.11, -2.78);
    for (const [x, s] of [[x0, 1], [x1, -1]]) {                                      // the two end walls
        D.box(0.03, 0.13, 5.5, TRIM, x + s * 0.015, 0.065, 0);
        D.box(0.06, 0.09, 5.5, TRIM, x + s * 0.03, WALLH - 0.045, 0);
    }
    for (const px of [B.X0 + W, B.X0 + 2 * W]) {                                      // partitions: both faces + the casing
        for (const s of [-1, 1]) {
            const fx = px + s * 0.065;
            for (const [za, zb] of [[-2.78, -0.1], [1.3, 2.75]]) D.box(0.03, 0.13, zb - za, TRIM, fx + s * 0.005, 0.065, (za + zb) / 2);
            D.box(0.06, 0.09, 5.5, TRIM, fx + s * 0.02, WALLH - 0.045, 0);
            for (const z of [-0.1 - 0.05, 1.3 + 0.05]) D.box(0.035, 2.45, 0.1, TRIM, fx + s * 0.012, 1.225, z);
            D.box(0.035, 0.12, 1.6, TRIM, fx + s * 0.012, 2.43, 0.6);
        }
        D.box(0.16, 2.4, 0.02, "#EFE6D6", px, 1.2, -0.1 + 0.01); D.box(0.16, 2.4, 0.02, "#EFE6D6", px, 1.2, 1.3 - 0.01);   // jamb
    }
    yield "dress";
    // the front's low cut-away wall gets a cap rail
    D.box(x1 - x0, 0.04, 0.16, "#F4EBDD", (x0 + x1) / 2, 0.52, 2.8);

    // ═════════════════════════════════ THE KITCHEN ═════════════════════════════════
    // ── the counter run along the back wall: x −8.6…−5.2, the sink at KCX (under the window) ──
    const cx0 = KCX - 2.4, cx1 = KCX + 1.0, cd = 0.62, ch = 0.88;
    const sinkX = KCX;
    out.sink = { x: sinkX, z: -2.45 };
    D.cluster("kitchenLower", { cast: false });
    const fz = -2.8 + cd + 0.006;
    yield "dress";
    // (two clusters, each ≤ ~2 m: the room camera may fade either one)
    for (const [a0, a1, nm] of [[cx0, sinkX - 0.31, "kitchenLower"], [sinkX - 0.31, cx1, "kitchenLower2"]]) {
        D.cluster(nm, { cast: false });
        D.box(a1 - a0, 0.1, cd - 0.08, "#6D5A48", (a0 + a1) / 2, 0.05, -2.8 + (cd - 0.08) / 2);                   // toe kick
        D.box(a1 - a0, ch - 0.1, cd, CAB, (a0 + a1) / 2, 0.1 + (ch - 0.1) / 2, -2.8 + cd / 2);                      // carcass
        D.box(a1 - a0 + 0.02, 0.045, cd + 0.04, TOP, (a0 + a1) / 2, ch + 0.02, -2.8 + cd / 2 + 0.02);             // counter top
        D.box(a1 - a0 + 0.02, 0.012, 0.012, "#BFAF96", (a0 + a1) / 2, ch + 0.002, -2.8 + cd + 0.035);              // its edge
    }
    for (let x = cx0 + 0.3; x < cx1 - 0.1; x += 0.57) {
        const isSink = Math.abs(x - sinkX) < 0.3;
        D.box(0.53, 0.5, 0.02, CABD, x, 0.38, fz);                    // door
        D.box(0.43, 0.4, 0.012, CAB, x, 0.38, fz + 0.012);            // its raised panel
        D.box(0.53, 0.14, 0.02, CABD, x, 0.75, fz);                   // the drawer
        D.box(0.016, 0.12, 0.022, HANDLE, x + 0.2, 0.43, fz + 0.022);
        if (!isSink) D.box(0.14, 0.018, 0.022, HANDLE, x, 0.75, fz + 0.022);
    }
    yield "dress";
    // the sink: a basin cut in (dark), the faucet, a dish rack with plates, the soap
    D.box(0.62, 0.012, 0.42, "#9AA5AD", sinkX, ch + 0.045, -2.48);
    D.box(0.54, 0.006, 0.34, "#5F6B73", sinkX, ch + 0.05, -2.48);
    D.cyl(0.02, 0.32, "#B8C2C9", sinkX, ch + 0.2, -2.72, { seg: 8 });
    D.box(0.03, 0.03, 0.22, "#B8C2C9", sinkX, ch + 0.35, -2.62);
    D.cyl(0.015, 0.06, "#B8C2C9", sinkX, ch + 0.32, -2.52, { seg: 6 });
    for (const s of [-1, 1]) D.cyl(0.025, 0.04, "#E0E0E0", sinkX + s * 0.13, ch + 0.08, -2.72, { seg: 8 });
    D.box(0.08, 0.16, 0.05, "#43A047", sinkX + 0.38, ch + 0.1, -2.7);           // dish soap
    D.box(0.03, 0.03, 0.03, "#E0E0E0", sinkX + 0.38, ch + 0.2, -2.7);
    yield "dress";
    // dish rack (left of the sink)
    { const x = sinkX - 0.62, z = -2.5;
      D.box(0.42, 0.03, 0.3, "#B0BEC5", x, ch + 0.06, z);
      for (let i = 0; i < 5; i++) D.cyl(0.11, 0.012, i % 2 ? "#FFFFFF" : "#BBDEFB", x - 0.14 + i * 0.07, ch + 0.17, z, { rz: Math.PI / 2, seg: 14 });
      D.cyl(0.04, 0.1, "#F06292", x + 0.15, ch + 0.13, z + 0.06, { seg: 8 }); }
    yield "dress";
    // the canisters, the toaster, the challah board, the knife block, the paper towels
    { const cols = ["#E57373", "#81C784", "#64B5F6"], hs = [0.24, 0.2, 0.16];
      for (let i = 0; i < 3; i++) { const x = cx0 + 0.18 + i * 0.17; D.cyl(0.07, hs[i], cols[i], x, ch + 0.045 + hs[i] / 2, -2.68, { seg: 12 }); D.cyl(0.075, 0.03, "#FAFAFA", x, ch + 0.06 + hs[i], -2.68, { seg: 12 }); } }
    D.box(0.26, 0.17, 0.15, "#CFD8DC", cx0 + 0.85, ch + 0.13, -2.66); for (const s of [-1, 1]) D.box(0.17, 0.01, 0.025, "#37474F", cx0 + 0.85, ch + 0.22, -2.66 + s * 0.035);
    D.box(0.012, 0.04, 0.02, "#455A64", cx0 + 0.99, ch + 0.15, -2.62);
    { const x = cx0 + 1.45, z = -2.42;                                      // the challah board (a loaf, a knife)
      D.box(0.5, 0.03, 0.3, "#A1693F", x, ch + 0.06, z);
      for (const [dx, sx] of [[-0.12, 0.9], [0, 1], [0.12, 0.85]]) D.sph(0.075, "#C8892F", x + dx, ch + 0.13, z, { sx: sx * 1.1, sy: 0.75, sz: 0.85 });
      D.sph(0.05, "#D9A050", x - 0.2, ch + 0.11, z, { sx: 1, sy: 0.7, sz: 0.8 }); D.sph(0.05, "#D9A050", x + 0.2, ch + 0.11, z, { sx: 1, sy: 0.7, sz: 0.8 });
      D.box(0.22, 0.008, 0.03, "#CFD8DC", x + 0.05, ch + 0.08, z + 0.11, { ry: 0.3 }); }
    D.box(0.1, 0.2, 0.13, WOODD, cx1 - 0.25, ch + 0.14, -2.7, { rx: -0.25 });
    for (let i = 0; i < 3; i++) D.box(0.015, 0.07, 0.02, "#212121", cx1 - 0.28 + i * 0.03, ch + 0.27, -2.73);
    yield "dress";
    // ── the uppers (left of the window), an open shelf of mugs (right of it), the hood over the stove ──
    D.cluster("kitchenUpper", { cast: false, wall: true });
    const ux0 = cx0, ux1 = sinkX - 0.68, uy0 = 1.6, uy1 = 2.35, ud = 0.34;
    D.box(ux1 - ux0, uy1 - uy0, ud, CAB, (ux0 + ux1) / 2, (uy0 + uy1) / 2, -2.8 + ud / 2);
    D.box(ux1 - ux0 + 0.04, 0.04, ud + 0.03, TRIM, (ux0 + ux1) / 2, uy1 + 0.02, -2.8 + ud / 2 + 0.01);
    for (let x = ux0 + 0.29; x < ux1; x += 0.575) {
        D.box(0.54, uy1 - uy0 - 0.06, 0.02, CABD, x, (uy0 + uy1) / 2, -2.8 + ud + 0.006);
        D.box(0.42, uy1 - uy0 - 0.2, 0.012, CAB, x, (uy0 + uy1) / 2, -2.8 + ud + 0.018);
        D.box(0.016, 0.12, 0.022, HANDLE, x + 0.21, uy0 + 0.12, -2.8 + ud + 0.028);
    }
    D.cyl(0.05, 0.26, "#FFFFFF", ux0 + 0.3, uy0 - 0.08, -2.62, { rz: Math.PI / 2, seg: 10 });       // paper towels
    D.box(0.02, 0.06, 0.02, "#B0BEC5", ux0 + 0.16, uy0 - 0.03, -2.62); D.box(0.02, 0.06, 0.02, "#B0BEC5", ux0 + 0.44, uy0 - 0.03, -2.62);
    yield "dress";
    // the shelf of mugs right of the window
    { const x = sinkX + 0.86;
      for (const y of [1.55, 1.95]) { D.box(0.38, 0.03, 0.2, WOOD, x, y, -2.7); D.box(0.02, 0.08, 0.15, "#795548", x, y - 0.05, -2.7); }
      ["#E91E63", "#FFC107", "#3F51B5"].forEach((c, i) => { D.cyl(0.04, 0.09, c, x - 0.12 + i * 0.12, 1.61, -2.68, { seg: 10 }); });
      ["#FFFFFF", "#80CBC4"].forEach((c, i) => D.cyl(0.06, 0.07, c, x - 0.08 + i * 0.16, 2.0, -2.68, { seg: 12 })); }
    yield "dress";
    // the stove: white enamel, a black top, 4 burners, knobs on a backguard, THE pot + a kettle; the hood above
    const sx = KCX + 1.4, sz = -2.42;
    D.cluster("kitchenStove", { cast: false });
    D.box(0.78, 0.86, 0.66, "#F7F7F5", sx, 0.43, sz - 0.02);
    D.box(0.8, 0.03, 0.68, "#2B2B2B", sx, 0.875, sz - 0.02);
    D.box(0.78, 0.2, 0.06, "#F7F7F5", sx, 0.99, -2.77);
    for (let i = 0; i < 4; i++) D.cyl(0.022, 0.025, "#37474F", sx - 0.27 + i * 0.18, 0.99, -2.735, { rx: Math.PI / 2, seg: 8 });
    D.box(0.12, 0.05, 0.01, "#4FC3F7", sx + 0.0, 1.03, -2.738);
    for (const [ox, oz] of [[-0.18, -0.15], [0.18, -0.15], [-0.18, 0.12], [0.18, 0.12]]) { D.cyl(0.1, 0.012, "#111111", sx + ox, 0.895, sz + oz - 0.02, { seg: 14 }); D.cyl(0.06, 0.014, "#3A3A3A", sx + ox, 0.897, sz + oz - 0.02, { seg: 10 }); }
    D.box(0.66, 0.02, 0.02, "#B0BEC5", sx, 0.62, sz + 0.34);       // the oven handle (the usable's door sits under it)
    const potX = sx + 0.18, potZ = sz - 0.17;
    D.cyl(0.17, 0.24, "#C62828", potX, 1.03, potZ, { seg: 18 }); D.cyl(0.175, 0.03, "#B71C1C", potX, 1.16, potZ, { seg: 18 }); D.sph(0.035, "#212121", potX, 1.19, potZ);
    for (const s of [-1, 1]) D.box(0.06, 0.03, 0.03, "#212121", potX + s * 0.19, 1.08, potZ);
    out.pot = { x: potX, y: 1.2, z: potZ };
    D.sph(0.11, "#FF7043", sx - 0.18, 0.99, sz + 0.1, { sy: 0.85 }); D.cyl(0.012, 0.1, "#212121", sx - 0.1, 1.05, sz + 0.1, { rz: -0.9, seg: 6 });   // the kettle
    D.box(0.12, 0.025, 0.04, "#212121", sx - 0.18, 1.1, sz + 0.1);
    D.cluster("kitchenUpper");
    D.box(0.86, 0.14, 0.5, "#ECEFF1", sx, 1.78, -2.55); D.box(0.5, 0.42, 0.3, "#ECEFF1", sx, 2.06, -2.65);
    D.box(0.86, 0.02, 0.02, "#B0BEC5", sx, 1.72, -2.3);
    if (!low) D.glow(0.5, 0.01, 0.2, sx, 1.705, -2.55);
    yield "dress";
    // oven mitts on a hook between the stove + the window (red check, painted on a box)
    for (const [dx, ry] of [[-0.04, 0.12], [0.08, -0.1]]) { D.box(0.12, 0.2, 0.03, dx < 0 ? "#D32F2F" : "#E57373", sx - 0.56 + dx, 1.26, -2.77, { rz: ry }); D.box(0.05, 0.07, 0.03, dx < 0 ? "#D32F2F" : "#E57373", sx - 0.56 + dx + 0.06, 1.23, -2.77, { rz: ry }); }
    D.box(0.2, 0.02, 0.03, "#B0BEC5", sx - 0.54, 1.38, -2.775);
    yield "dress";
    // ── the fridge (its door is the usable's — `fridgeArt` paints it): body, top cap, a cabinet over it, cereal on top ──
    const fx = KCX + 2.5, fzc = -2.4;
    D.cluster("kitchenFridge", { cast: false });
    D.box(0.8, 1.84, 0.68, "#EEF1F3", fx, 0.92, fzc - 0.03);
    D.box(0.8, 0.04, 0.02, "#B0BEC5", fx, 0.1, fzc + 0.32);
    D.box(0.82, 0.48, 0.36, CAB, fx, 2.1, -2.8 + 0.18); D.box(0.78, 0.4, 0.015, CABD, fx, 2.1, -2.8 + 0.37);
    D.box(0.1, 0.016, 0.022, HANDLE, fx, 1.94, -2.8 + 0.385);
    D.box(0.2, 0.28, 0.07, "#FFB300", fx - 0.2, 1.98, fzc - 0.12); D.box(0.18, 0.06, 0.072, "#E53935", fx - 0.2, 2.02, fzc - 0.12);
    D.box(0.16, 0.23, 0.07, "#8E24AA", fx + 0.0, 1.955, fzc - 0.12, { ry: 0.2 });
    D.box(0.24, 0.12, 0.2, "#A1887F", fx + 0.24, 1.9, fzc - 0.05);                                    // the bread box
    yield "dress";
    // ── the table: plastic tablecloth (a flared skirt + a painted top), four chairs, a fruit bowl ──
    const tx = KCX - 1.3, tz = 0.9;
    D.cluster("kitchenTable");
    D.cyl(0.06, 0.6, WOODD, tx, 0.36, tz, { seg: 10 }); D.cyl(0.3, 0.04, WOODD, tx, 0.02, tz, { seg: 16 });
    D.cyl(0.72, 0.14, "#F4EEE6", tx, 0.715, tz, { r2: 0.665, seg: 28 });
    D.cyl(0.725, 0.025, "#E57373", tx, 0.655, tz, { seg: 28 });
    yield "dress";
    // the fruit bowl
    D.cyl(0.17, 0.08, "#4DB6AC", tx + 0.28, 0.82, tz - 0.22, { r2: 0.11, seg: 14 });
    for (const [dx, dz, c] of [[-0.06, 0, "#E53935"], [0.06, 0.02, "#FB8C00"], [0, -0.07, "#C0CA33"], [0, 0.07, "#E53935"], [0.01, 0, "#FDD835"]])
        D.sph(dx === 0.01 ? 0.05 : 0.055, c, tx + 0.28 + dx, dx === 0.01 ? 0.92 : 0.875, tz - 0.22 + dz);
    D.box(0.12, 0.09, 0.05, "#BDBDBD", tx - 0.3, 0.83, tz - 0.25); D.box(0.1, 0.07, 0.04, "#FFFFFF", tx - 0.3, 0.84, tz - 0.25);   // napkins
    D.cyl(0.02, 0.07, "#FFFFFF", tx - 0.15, 0.82, tz - 0.32, { seg: 8 }); D.cyl(0.02, 0.07, "#5D4037", tx - 0.1, 0.82, tz - 0.32, { seg: 8 });
    yield "dress";
    // chairs: [x, z, ry] — two are the usables' seats (house.js ghosts), two more around the table
    const chair = (x, z, ry) => {
        const c = Math.cos(ry), s = Math.sin(ry), P = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
        D.box(0.44, 0.05, 0.44, WOOD, x, 0.46, z, { ry });
        D.box(0.4, 0.04, 0.4, "#C62828", x, 0.5, z, { ry });                     // red vinyl seat
        for (const [lx, lz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) { const p = P(lx, lz); D.box(0.04, 0.46, 0.04, WOODD, p[0], 0.23, p[1], { ry }); }
        for (const lx of [-0.19, 0.19]) { const p = P(lx, -0.2); D.box(0.04, 0.5, 0.04, WOODD, p[0], 0.73, p[1], { ry }); }
        { const p = P(0, -0.2); D.box(0.42, 0.12, 0.03, WOOD, p[0], 0.9, p[1], { ry }); D.box(0.38, 0.06, 0.025, WOOD, p[0], 0.68, p[1], { ry }); }
    };
    for (const [x, z, ry] of B.chairs) chair(x, z, ry);
    chair(tx + 0.85, tz, -Math.PI / 2); D.col(tx + 0.63, tx + 1.07, tz - 0.22, tz + 0.22, "chair3");
    chair(tx, tz - 0.85, 0); D.col(tx - 0.22, tx + 0.22, tz - 1.07, tz - 0.63, "chair4");
    yield "dress";
    // ── the wall phone + its long curly cord (on the partition's kitchen face, by the doorway) ──
    const phX = B.X0 + W - 0.075, phZ = -1.15, phY = 1.42;
    out.phone = { x: phX - 0.4, z: phZ };
    D.cluster("kitchenPhone", { cast: false, ray: false });
    D.box(0.05, 0.24, 0.13, "#EFE3C8", phX, phY, phZ);
    D.box(0.045, 0.24, 0.07, "#E6D7B5", phX - 0.04, phY + 0.01, phZ + 0.0);
    D.box(0.05, 0.06, 0.09, "#E6D7B5", phX - 0.05, phY + 0.13, phZ); D.box(0.05, 0.06, 0.09, "#E6D7B5", phX - 0.05, phY - 0.11, phZ);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) D.box(0.006, 0.018, 0.022, "#8D6E63", phX - 0.026, phY - 0.06 + r * 0.03, phZ + 0.035 - c * 0.032 + 0.045 - 0.045);
    yield "dress";
    // the cord: a coiled helix along a long droop (handset → almost the floor → back up to the base)
    { const path = t => { const a = phY - 0.15, sag = 0.92; return [phX - 0.05 - Math.sin(t * Math.PI) * 0.12, a - Math.sin(t * Math.PI) * sag, phZ - 0.02 + (t - 0.5) * 0.1]; };
      const turns = low ? 0 : 34, N = low ? 14 : 34 * 8;
      for (let i = 0; i <= N; i++) {
          const t = i / N, p = path(t), a = turns ? t * turns * Math.PI * 2 : 0;
          const r = turns ? 0.018 : 0;
          D.box(0.011, 0.011, 0.011, "#E6D7B5", p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.4, p[2] + Math.sin(a) * r);
      } }
    yield "dress";
    // ── a ceiling light + the warm pools ──
    D.cluster("lights", { cast: false, ray: false });
    for (const x of [KCX, LCX, RCX]) { D.cyl(0.24, 0.05, "#F5F5F5", x, WALLH - 0.03, 0.2, { seg: 16 }); D.cyl(0.08, 0.02, "#C9A227", x, WALLH - 0.005, 0.2, { seg: 10 }); }
    if (!low) for (const x of [KCX, LCX, RCX]) D.glowBall(0.14, x, WALLH - 0.1, 0.2);
    D.pool(KCX, 0.4, 1.9); D.pool(LCX - 0.3, 0.2, 2.0); D.pool(RCX, 0.3, 1.8);
    D.pool(KCX + 1.1, -1.9, 1.0);                 // (the hood's light on the counter + floor)

    // ── painted: the backsplash, the window, the mat, the whiteboard, kids' drawings, the tablecloth's print ──
    const subway = (g, w, h) => {
        g.fillStyle = "#EAF2F0"; g.fillRect(0, 0, w, h);
        const tw = 26, th = 13;
        for (let r = 0; r * th < h; r++) for (let c = -1; c * tw < w; c++) {
            const x = c * tw + (r % 2 ? tw / 2 : 0), y = r * th;
            g.fillStyle = (r * 7 + c * 3) % 11 === 0 ? "#D5ECE6" : "#F7FBFA"; g.fillRect(x + 1, y + 1, tw - 2, th - 2);
            g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(x + 2, y + 2, tw - 6, 2);
        }
        g.fillStyle = "#4DB6AC"; g.fillRect(0, h * 0.62, w, 5);           // a blue-green accent row
    };
    const bsA = D.paint("splashA", 512, 200, subway), bsB = D.paint("splashB", 340, 112, subway), bsC = D.paint("splashC", 340, 240, subway);
    D.decal(bsA, ux1 - cx0, 0.68, (cx0 + ux1) / 2, ch + 0.045 + 0.34, BZ + 0.002);
    D.decal(bsB, 1.12, 0.36, sinkX, ch + 0.045 + 0.18, BZ + 0.002);
    D.decal(bsC, (sx + 0.4) - (sinkX + 0.56), 0.82, (sx + 0.4 + sinkX + 0.56) / 2, ch + 0.045 + 0.41, BZ + 0.002);
    yield "dress";
    // the window over the sink (the hour's sky) + café curtains
    const kwin = D.paint("kitchenWin", 280, 230, (g, w, h) => {
        windowView(g, w, h, hour, { blinds: false, frame: "#FFFFFF" });
        g.fillStyle = "#F48FB1"; g.fillRect(0, 0, w, h * 0.16);
        g.fillStyle = "#FFFFFF"; for (let x = 0; x < w; x += 18) for (let y = 0; y < h * 0.16; y += 18) if (((x + y) / 18) % 2 < 1) g.fillRect(x, y, 9, 9);
        g.fillStyle = "#F8BBD0"; g.beginPath(); g.moveTo(0, h * 0.5); g.quadraticCurveTo(w * 0.28, h * 0.62, w * 0.16, h); g.lineTo(0, h); g.fill();
        g.beginPath(); g.moveTo(w, h * 0.5); g.quadraticCurveTo(w * 0.72, h * 0.62, w * 0.84, h); g.lineTo(w, h); g.fill();
        g.fillStyle = "#FFFFFF"; for (let y = h * 0.55; y < h; y += 14) { g.fillRect(4, y, w * 0.12, 4); g.fillRect(w - 4 - w * 0.12, y, w * 0.12, 4); }
    });
    D.decal(kwin, 1.1, 0.9, sinkX, 1.83, BZ + 0.003, { lit: true });
    D.cluster("trim");
    D.box(1.22, 0.05, 0.13, TRIM, sinkX, 1.36, -2.735); D.box(1.22, 0.06, 0.04, TRIM, sinkX, 2.31, -2.78);
    for (const s of [-1, 1]) D.box(0.06, 1.0, 0.04, TRIM, sinkX + s * 0.58, 1.83, -2.78);
    D.cluster("kitchenUpper");
    D.cyl(0.05, 0.08, "#8D6E63", sinkX - 0.4, 1.43, -2.72, { r2: 0.06, seg: 10 }); D.sph(0.07, "#66BB6A", sinkX - 0.4, 1.53, -2.72, { sy: 0.8 });   // a little plant on the sill
    D.cyl(0.04, 0.12, "#FFFFFF", sinkX + 0.38, 1.45, -2.72, { seg: 8 }); D.sph(0.04, "#FFD54F", sinkX + 0.38, 1.54, -2.72);                    // a ceramic bird
    yield "dress";
    // the whiteboard on the end wall by the table: how long it's been + the kids' drawings taped up
    const list = D.paint("daysSince", 260, 200, (g, w, h) => {
        g.fillStyle = "#FAFAFA"; g.fillRect(0, 0, w, h); g.strokeStyle = "#90A4AE"; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
        text(g, "DAYS SINCE", w / 2, 26, 26, "#C2185B", { maxW: w * 0.85 });
        [["Abba lost his keys", "0"], ["Dina ate a carrot", "212"], ["Lulu called Bubbe", "9"], ["I sat down", "?"]].forEach(([s, n], i) => { text(g, s, 18, 64 + i * 32, 21, i === 2 ? "#1565C0" : "#37474F", { align: "left", weight: 700, maxW: w - 74 }); text(g, n, w - 34, 64 + i * 32, 23, "#C2185B", { weight: 800 }); });
        g.strokeStyle = "#E53935"; g.lineWidth = 3; g.beginPath(); g.ellipse(w - 34, 64 + 2 * 32, 22, 15, 0, 0, 7); g.stroke();
    });
    const endX = B.X0 + 0.075;
    D.decal(list, 0.58, 0.45, endX, 1.45, -1.6, { ry: Math.PI / 2 });
    const drawing = (key, bg, fn) => D.paint(key, 140, 120, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineCap = "round"; g.lineWidth = 6; fn(g, w, h); g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(w * 0.35, 0, w * 0.3, 10); });
    const dr1 = drawing("draw1", "#FFFDE7", (g, w, h) => { g.strokeStyle = "#FB8C00"; g.beginPath(); g.arc(w * 0.78, h * 0.25, 14, 0, 7); g.stroke(); g.strokeStyle = "#E53935"; g.strokeRect(w * 0.2, h * 0.45, w * 0.4, h * 0.35); g.beginPath(); g.moveTo(w * 0.15, h * 0.47); g.lineTo(w * 0.4, h * 0.22); g.lineTo(w * 0.65, h * 0.47); g.stroke(); g.strokeStyle = "#43A047"; g.beginPath(); g.moveTo(0, h * 0.82); g.lineTo(w, h * 0.82); g.stroke(); });
    const dr2 = drawing("draw2", "#E3F2FD", (g, w, h) => { g.strokeStyle = "#8E24AA"; for (const x of [0.3, 0.62]) { g.beginPath(); g.arc(w * x, h * 0.35, 12, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * x, h * 0.45); g.lineTo(w * x, h * 0.75); g.moveTo(w * x - 14, h * 0.58); g.lineTo(w * x + 14, h * 0.58); g.stroke(); } text(g, "IMA ♥", w / 2, h * 0.88, 18, "#D81B60"); });
    D.decal(dr1, 0.3, 0.26, endX, 1.6, -0.75, { ry: Math.PI / 2 });
    D.decal(dr2, 0.28, 0.24, endX, 1.25, -0.95, { ry: Math.PI / 2 });
    yield "dress";
    // the clock over the table (features/alive's, its hands on the world clock)
    D.clock(endX + 0.02, 2.1, 0.9, Math.PI / 2);
    yield "dress";
    // the tablecloth's print (a plastic floral on white) + a braided mat by the sink
    const cloth = D.paint("tablecloth", 256, 256, (g, w, h) => {
        g.fillStyle = "#FBF7F1"; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
        g.save(); g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.clip();
        for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 18 + (i * 37) % 100, x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r;
            g.fillStyle = i % 3 ? "#EF9A9A" : "#90CAF9"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 6, y + Math.sin(k * 1.26) * 6, 5, 0, 7); g.fill(); }
            g.fillStyle = "#FFEE58"; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
            g.fillStyle = "#81C784"; g.beginPath(); g.ellipse(x + 10, y + 6, 6, 3, 0.6, 0, 7); g.fill(); }
        g.strokeStyle = "#E57373"; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, 0, 7); g.stroke();
        g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(w * 0.36, h * 0.3, w * 0.22, h * 0.07, -0.5, 0, 7); g.fill();   // plastic shine
        g.restore();
    });
    D.decal(cloth, 1.33, 1.33, tx, 0.789, tz, { rx: -Math.PI / 2 });
    const mat = D.paint("sinkMat", 220, 130, (g, w, h) => {
        const cols = ["#8D6E63", "#D7CCC8", "#E57373", "#A1887F", "#FFCC80"];
        for (let i = 0; i < 5; i++) { g.strokeStyle = cols[i]; g.lineWidth = 13; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 7 - i * 12, h / 2 - 7 - i * 12 * (h / w), 0, 0, 7); g.stroke(); }
    });
    D.decal(mat, 1.0, 0.6, sinkX, 0.014, -1.85, { rx: -Math.PI / 2 });

    // ── the fridge door's collage: painted now, hung on the usable's door after (house.js → out.fridgeArt(pivot)) ──
    const fridge = D.paint("fridgeDoor", 256, 520, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        const tape = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(255,255,240,0.75)"; g.fillRect(-16, -5, 32, 10); g.restore(); };
        const paper = (x, y, pw, ph, a, bg, fn) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(-pw / 2 + 3, -ph / 2 + 4, pw, ph); g.fillStyle = bg; g.fillRect(-pw / 2, -ph / 2, pw, ph); fn(g, pw, ph); g.restore(); };
        const magnet = (x, y, c) => { g.fillStyle = "rgba(0,0,0,0.2)"; g.beginPath(); g.arc(x + 2, y + 3, 9, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(x - 3, y - 3, 3, 0, 7); g.fill(); };
        // the week (a calendar), a crayon house, a report card, a school photo, a takeout menu, a dentist card, letters
        paper(80, 110, 120, 140, -0.05, "#FFFFFF", (g, pw, ph) => {
            g.fillStyle = "#C2185B"; g.fillRect(-pw / 2, -ph / 2, pw, 26); text(g, "DECEMBER", 0, -ph / 2 + 13, 16, "#FFFFFF", { maxW: pw - 10 });
            g.strokeStyle = "#CFD8DC"; g.lineWidth = 1.5;
            for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { g.strokeRect(-pw / 2 + 4 + c * 16, -ph / 2 + 32 + r * 20, 16, 20); }
            g.strokeStyle = "#E53935"; g.lineWidth = 2.5; for (const [c, r] of [[2, 1], [5, 2], [3, 3]]) { g.beginPath(); g.arc(-pw / 2 + 12 + c * 16, -ph / 2 + 42 + r * 20, 8, 0, 7); g.stroke(); }
        });
        magnet(80, 44, "#E91E63");
        paper(190, 92, 100, 88, 0.09, "#FFF9C4", (g, pw, ph) => { g.lineWidth = 4; g.strokeStyle = "#1E88E5"; g.strokeRect(-26, -6, 40, 30); g.beginPath(); g.moveTo(-32, -4); g.lineTo(-6, -28); g.lineTo(20, -4); g.stroke(); g.strokeStyle = "#FB8C00"; g.beginPath(); g.arc(32, -26, 9, 0, 7); g.stroke(); text(g, "DINA", 0, ph / 2 - 12, 13, "#8E24AA"); });
        tape(190, 50, 0.1);
        paper(70, 262, 104, 128, 0.04, "#E8F5E9", (g, pw, ph) => { text(g, "REPORT", 0, -ph / 2 + 16, 14, "#2E7D32"); text(g, "A+", 0, 4, 50, "#D32F2F"); text(g, "★ great work ★", 0, ph / 2 - 16, 11, "#455A64", { weight: 700 }); });
        magnet(70, 202, "#2196F3");
        paper(190, 238, 96, 120, -0.07, "#FFFFFF", (g, pw, ph) => { g.save(); g.translate(-pw / 2 + 8, -ph / 2 + 8); photo(g, pw - 16, ph - 30, ["#90CAF9", "#E3F2FD"], [[SKIN[0], HAIR[2], "braces", 0.45, 1.1, "#EC407A", true]]); g.restore(); text(g, "LULU — 9th", 0, ph / 2 - 11, 12, "#455A64", { weight: 700 }); });
        magnet(190, 180, "#FFC107");
        paper(78, 410, 122, 104, -0.1, "#FFEBEE", (g, pw, ph) => { text(g, "MENDY'S", 0, -ph / 2 + 18, 18, "#C62828"); text(g, "PIZZA • FALAFEL", 0, -ph / 2 + 40, 11, "#5D4037", { weight: 700 }); for (let i = 0; i < 3; i++) { g.fillStyle = "#BCAAA4"; g.fillRect(-pw / 2 + 12, -2 + i * 14, pw - 24, 4); } });
        magnet(48, 362, "#4CAF50");
        paper(196, 400, 92, 60, 0.12, "#E1F5FE", (g, pw, ph) => { text(g, "DR. FINK", 0, -10, 14, "#0277BD"); text(g, "DENTIST • TUE 4PM", 0, 10, 9, "#455A64", { weight: 700 }); });
        magnet(220, 372, "#9C27B0");
        // alphabet magnets across the bottom
        const L = "SHALOM", lc = ["#E53935", "#FB8C00", "#FDD835", "#43A047", "#1E88E5", "#8E24AA"];
        for (let i = 0; i < L.length; i++) text(g, L[i], 34 + i * 36, 488 + (i % 2) * 6, 34, lc[i], { stroke: "rgba(0,0,0,0.25)" });
    });
    out.fridgeRect = fridge;

    // ═════════════════════════════════ THE LIVING ROOM ═════════════════════════════════
    // ── two-tone walls: a darker wainscot below a chair rail, with panel moulding ──
    D.cluster("livingWall", { wall: true, ray: false });
    const lx0 = LCX - W / 2 + 0.07, lx1 = LCX + W / 2 - 0.07;
    D.box(lx1 - lx0, 0.9, 0.012, "#E2CFB2", LCX, 0.45, -2.793);
    D.box(lx1 - lx0, 0.05, 0.035, TRIM, LCX, 0.92, -2.78);
    for (const [a, b] of [[lx0 + 0.15, -2.05], [0.42, 1.92], [2.08, lx1 - 0.15]]) {
        const y0 = 0.22, y1 = 0.74, m = "#EFE3CE", t = 0.025;
        D.box(b - a, t, 0.015, m, (a + b) / 2, y0, -2.785); D.box(b - a, t, 0.015, m, (a + b) / 2, y1, -2.785);
        D.box(t, y1 - y0, 0.015, m, a, (y0 + y1) / 2, -2.785); D.box(t, y1 - y0, 0.015, m, b, (y0 + y1) / 2, -2.785);
    }
    yield "dress";
    // the side faces of the living room (the partitions) get the same rail
    for (const [px, s] of [[B.X0 + W, 1], [B.X0 + 2 * W, -1]]) {
        const fxx = px + s * 0.068;
        for (const [za, zb] of [[-2.78, -0.25], [1.45, 2.75]]) { D.box(0.012, 0.9, zb - za, "#E2CFB2", fxx, 0.45, (za + zb) / 2); D.box(0.035, 0.05, zb - za, TRIM, fxx + s * 0.01, 0.92, (za + zb) / 2); }
    }
    yield "dress";
    // ── the window (x 1.15) with heavy drapes, a valance, a rod; the radiator cover under it ──
    const wx = LCX + 1.15;
    const lwin = D.paint("livingWin", 300, 330, (g, w, h) => {
        windowView(g, w, h, hour, { blinds: true, frame: "#FFFFFF" });
        g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(0, h * 0.42, w, h * 0.58);                       // a sheer
        g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 3; for (let x = 8; x < w; x += 16) { g.beginPath(); g.moveTo(x, h * 0.42); g.lineTo(x + 3, h); g.stroke(); }
    });
    D.decal(lwin, 1.0, 1.1, wx, 1.62, BZ + 0.003, { lit: true });
    D.cluster("livingDrapes", { wall: true, cast: false });
    D.box(1.14, 0.06, 0.12, TRIM, wx, 1.04, -2.74); D.box(1.12, 0.05, 0.04, TRIM, wx, 2.19, -2.78);
    for (const s of [-1, 1]) D.box(0.05, 1.18, 0.04, TRIM, wx + s * 0.53, 1.62, -2.78);
    D.cyl(0.018, 1.9, "#C9A227", wx, 2.42, -2.66, { rz: Math.PI / 2, seg: 8 });
    for (const s of [-1, 1]) D.sph(0.04, "#C9A227", wx + s * 0.97, 2.42, -2.66);
    for (const s of [-1, 1]) {                       // each drape: folds in two tones, gathered by a tieback
        for (let i = 0; i < 6; i++) {
            const x = wx + s * (0.62 + i * 0.065), w = 0.075, top = 2.4, bot = 0.04;
            const lean = s * (i < 3 ? 0.0 : 0.0);
            D.box(w, top - bot, 0.06 + (i % 2) * 0.03, i % 2 ? "#7B1F2B" : "#952E3A", x + lean, (top + bot) / 2, -2.68 + (i % 2) * 0.015);
        }
        D.box(0.42, 0.06, 0.12, "#D4A73A", wx + s * 0.78, 1.0, -2.6);
    }
    D.box(2.06, 0.3, 0.16, "#7B1F2B", wx, 2.32, -2.6); D.box(2.08, 0.05, 0.17, "#D4A73A", wx, 2.18, -2.6);
    for (let i = 0; i < 9; i++) D.sph(0.025, "#D4A73A", wx - 0.96 + i * 0.24, 2.14, -2.52);
    D.cluster("livingRadiator", { cast: false });
    D.block(1.0, 0.72, 0.24, "#F3EEE6", wx, 0, -2.66);
    D.box(1.04, 0.04, 0.27, "#E7DFD2", wx, 0.74, -2.65);
    for (let i = 0; i < 11; i++) D.box(0.04, 0.46, 0.01, "#CFC6B7", wx - 0.4 + i * 0.08, 0.38, -2.535);
    D.box(0.16, 0.18, 0.08, "#8D6E63", wx - 0.3, 0.85, -2.62); D.sph(0.09, "#66BB6A", wx - 0.3, 1.0, -2.62);           // a plant on it
    D.box(0.22, 0.03, 0.15, "#FFFFFF", wx + 0.25, 0.77, -2.62, { ry: 0.2 }); D.box(0.2, 0.025, 0.14, "#90CAF9", wx + 0.25, 0.795, -2.62, { ry: -0.1 });   // the mail
    D.col(wx - 0.52, wx + 0.52, -2.8, -2.52, "radiator");
    yield "dress";
    // ── the photo wall above the couch: mismatched frames, stepping up toward the window ──
    const frames = [
        // [x, y, w, h, frame colour, bg, people]
        [-1.62, 1.55, 0.36, 0.46, "#C9A227", ["#B0BEC5", "#ECEFF1"], [[SKIN[1], HAIR[1], "hat", 0.42, 1, "#212121"], [SKIN[0], HAIR[0], "veil", 0.45, 1, "#FFFFFF", true]]],   // the wedding
        [-1.12, 1.82, 0.3, 0.24, "#212121", ["#FFE0B2", "#FFF3E0"], [[SKIN[2], HAIR[4], null, 0.45, 1, "#8D6E63"], [SKIN[2], "#ECEFF1", null, 0.42, 1.05, "#5D4037"]]],      // Bubbe + Zaidy
        [-1.1, 1.38, 0.26, 0.32, "#FFFFFF", ["#F8BBD0", "#FCE4EC"], [[SKIN[0], HAIR[0], null, 0.5, 1.2, "#F48FB1"]]],                                                      // baby Dina
        [-0.58, 1.6, 0.44, 0.34, "#8D6E63", ["#81D4FA", "#E1F5FE"], [[SKIN[1], HAIR[1], "kippah", 0.4, 1, "#37474F"], [SKIN[0], HAIR[0], null, 0.42, 1, "#7E57C2", true], [SKIN[0], HAIR[2], null, 0.5, 0.8, "#EC407A", true], [SKIN[2], HAIR[0], null, 0.56, 0.7, "#FFB300", true]], "#A5D6A7"],   // the family at the beach
        [-0.05, 1.95, 0.28, 0.36, "#C9A227", ["#3949AB", "#7986CB"], [[SKIN[0], HAIR[2], "cap", 0.45, 1, "#1A237E", true]]],                                              // Lulu's graduation
        [-0.08, 1.45, 0.24, 0.24, "#E91E63", ["#FFF59D", "#FFFDE7"], [[SKIN[2], HAIR[0], "tooth", 0.45, 1.1, "#FFB300", true]]],                                          // Dina, a missing tooth
        [0.24, 1.72, 0.18, 0.24, "#FFFFFF", ["#C5E1A5", "#F1F8E9"], [[SKIN[3], HAIR[3], "hat", 0.48, 1, "#212121"]]],                                                      // a rabbi uncle
    ];
    D.cluster("photoFrames", { wall: true, cast: false, ray: false });
    frames.forEach(([x, y, w, h, fc, bg, ppl, fl], i) => {
        const r = D.paint("photo" + i, Math.round(w * 400), Math.round(h * 400), (g, pw, ph) => photo(g, pw, ph, bg, ppl, { floor: fl || null }));
        const fw = 0.035, z = -2.775;
        D.box(w + fw * 2, h + fw * 2, 0.025, fc, x, y, z);
        if (fc !== "#212121") D.box(w + 0.01, h + 0.01, 0.01, "#FAF7F0", x, y, z + 0.012);         // a mat
        D.decal(r, w - 0.03, h - 0.03, x, y, z + 0.02);
    });
    yield "dress";
    // ── the bookcase (back-right corner) + the breakfront with the good dishes (the right partition) ──
    D.cluster("livingBooks");
    { const x = LCX + 2.5, w = 0.86, h = 2.0, d = 0.32, z = -2.8 + d / 2;
      D.block(w, h, 0.02, WOODD, x, 0, -2.79);
      for (const s of [-1, 1]) D.block(0.03, h, d, WOOD, x + s * (w / 2 - 0.015), 0, z);
      D.box(w + 0.04, 0.05, d + 0.03, WOOD, x, h + 0.025, z + 0.01);
      const shelves = [0.06, 0.48, 0.9, 1.32, 1.72];
      for (const y of shelves) D.box(w - 0.06, 0.025, d, WOOD, x, y, z);
      const cols = ["#7B1F2B", "#1A237E", "#1B5E20", "#4E342E", "#C9A227", "#37474F", "#6A1B9A", "#BF360C"];
      shelves.slice(0, 4).forEach((y, r) => {
          let bx = x - w / 2 + 0.06;
          for (let i = 0; bx < x + w / 2 - 0.1; i++) {
              const bw = 0.035 + ((i * 7 + r * 3) % 4) * 0.012, bh = 0.24 + ((i * 5 + r) % 5) * 0.025;
              if (r === 1 && i === 5) { D.box(0.2, 0.15, 0.2, "#90A4AE", bx + 0.1, y + 0.09, z, { ry: 0.2 }); bx += 0.24; continue; }   // a photo cube
              const lean = (i + r) % 9 === 8 ? 0.25 : 0;
              D.box(bw, bh, 0.22, cols[(i * 3 + r * 5) % cols.length], bx + bw / 2, y + 0.012 + bh / 2, z, { rz: lean });
              D.box(bw * 0.7, 0.02, 0.005, "#E6C76A", bx + bw / 2, y + bh * 0.75, z + 0.112);
              bx += bw + 0.004 + lean * 0.12;
          }
      });
      // the top: a vase + a stack of photo albums
      D.box(0.3, 0.12, 0.24, "#5D4037", x - 0.2, h + 0.11, z); D.box(0.28, 0.06, 0.22, "#8D6E63", x - 0.2, h + 0.2, z, { ry: 0.15 });
      D.col(x - w / 2, x + w / 2, -2.8, -2.8 + d + 0.05, "bookcase");
      out.bookcase = { x, z: -2.8 + d / 2 };
    }
    D.cluster("livingBreakfront");
    { const px = B.X0 + 2 * W - 0.065, d = 0.44, x = px - d / 2, z0 = -2.3, z1 = -0.6, zc = (z0 + z1) / 2, len = z1 - z0;
      D.block(d, 0.86, len, WOODD, x, 0, zc);                                   // the base cabinet
      D.box(d + 0.04, 0.04, len + 0.04, WOOD, x - 0.02, 0.88, zc);
      for (let i = 0; i < 3; i++) { const z = z0 + len * (i + 0.5) / 3; D.box(0.02, 0.62, len / 3 - 0.06, WOOD, px - d - 0.002, 0.42, z); D.box(0.02, 0.48, len / 3 - 0.18, "#7A4B30", px - d - 0.012, 0.42, z); D.sph(0.02, "#C9A227", px - d - 0.03, 0.55, z + (i === 1 ? 0 : (i ? -1 : 1) * (len / 6 - 0.08))); }
      const hd = 0.3, hx = px - hd / 2;                                        // the hutch (glass doors)
      D.block(hd, 1.2, 0.02, "#6D4630", hx, 0.9, z0); D.block(hd, 1.2, 0.02, "#6D4630", hx, 0.9, z1);
      D.block(0.02, 1.2, len, "#EADFCB", px - 0.01, 0.9, zc);                   // its back (a light lining, the dishes show)
      for (const y of [1.3, 1.7]) D.box(hd, 0.02, len, "#6D4630", hx, y, zc);
      D.box(hd + 0.08, 0.1, len + 0.1, WOOD, hx - 0.02, 2.15, zc); D.box(hd + 0.12, 0.04, len + 0.14, WOODD, hx - 0.03, 2.22, zc);
      D.box(hd - 0.1, 0.16, 0.5, WOOD, hx - 0.03, 2.33, zc);                    // the crest
      // the good dishes: plates on edge, teacups, a silver tray + a candy bowl
      for (let i = 0; i < 6; i++) D.cyl(0.13, 0.015, i % 2 ? "#FFFFFF" : "#F3E5F5", px - 0.06, 1.06 + 0.12, z0 + 0.18 + i * 0.26, { rz: Math.PI / 2 + 0.25, seg: 18 });
      for (let i = 0; i < 6; i++) { D.cyl(0.11, 0.008, "#C9A227", px - 0.058, 1.07 + 0.12, z0 + 0.18 + i * 0.26, { rz: Math.PI / 2 + 0.25, seg: 18 }); }
      for (let i = 0; i < 5; i++) { const z = z0 + 0.22 + i * 0.32; D.cyl(0.045, 0.06, "#FFFFFF", hx - 0.04, 1.34, z, { r2: 0.055, seg: 10 }); D.cyl(0.065, 0.008, "#FFFFFF", hx - 0.04, 1.31, z, { seg: 12 }); }
      D.cyl(0.18, 0.02, "#CFD8DC", px - 0.08, 1.92, zc - 0.35, { rz: Math.PI / 2 + 0.2, seg: 20 }); D.cyl(0.08, 0.14, "#E1F5FE", hx - 0.04, 1.79, zc + 0.3, { r2: 0.05, seg: 12 });
      D.cyl(0.05, 0.22, "#CFD8DC", hx - 0.04, 1.83, zc + 0.05, { r2: 0.03, seg: 10 });
      // on the base: a doily, a bowl of fruit (wax), framed photos
      D.cyl(0.2, 0.004, "#FFFFFF", x - 0.03, 0.905, zc, { seg: 16 });
      D.cyl(0.13, 0.07, "#C9A227", x - 0.05, 0.94, zc, { r2: 0.09, seg: 14 });
      for (const [dz, c] of [[-0.05, "#E53935"], [0.05, "#7CB342"], [0, "#FDD835"]]) D.sph(0.045, c, x - 0.05, 1.0, zc + dz);
      if (!low) for (let i = 0; i < 3; i++) D.glass(0.012, 1.18, len / 3 - 0.04, px - hd - 0.01, 1.5, z0 + len * (i + 0.5) / 3);
      for (let i = 0; i <= 3; i++) D.box(0.02, 1.2, 0.03, "#6D4630", px - hd - 0.01, 1.5, z0 + len * i / 3);
      D.col(px - d - 0.05, px + 0.1, z0 - 0.02, z1 + 0.02, "breakfront");
    }
    yield "dress";
    // ── the coffee table's candy dish, a pouf for Dina, a floor lamp's pool ──
    D.cluster("livingSmall", { cast: false });
    { const [x, y, z] = B.coffee;
      D.cyl(0.13, 0.05, "#B3E5FC", x + 0.25, y + 0.03, z + 0.05, { r2: 0.16, seg: 16 }); D.cyl(0.06, 0.03, "#B3E5FC", x + 0.25, y + 0.005, z + 0.05, { seg: 12 });
      const wc = ["#E53935", "#FDD835", "#43A047", "#1E88E5", "#8E24AA", "#FB8C00", "#EC407A"];
      for (let i = 0; i < 11; i++) { const a = i * 2.2, r = 0.03 + (i % 3) * 0.035; D.box(0.05, 0.022, 0.03, wc[i % wc.length], x + 0.25 + Math.cos(a) * r, y + 0.07 + (i > 7 ? 0.02 : 0), z + 0.05 + Math.sin(a) * r, { ry: a }); }
      D.box(0.05, 0.022, 0.03, "#FDD835", x + 0.47, y + 0.012, z + 0.18, { ry: 0.7 });                  // one escaped
      D.box(0.2, 0.02, 0.27, "#FFFFFF", x - 0.28, y + 0.01, z - 0.02, { ry: -0.2 }); D.box(0.2, 0.012, 0.27, "#1565C0", x - 0.28, y + 0.022, z - 0.02, { ry: -0.25 });   // a magazine
    }
    yield "dress";
    // the paper on the coffee table, open at the listings (Ima circled a few — "for fun")
    { const [x, y, z] = B.coffee;
      const paper = D.paint("listings", 300, 210, (g, w, h) => {
          g.fillStyle = "#F4F1EA"; g.fillRect(0, 0, w, h);
          text(g, "THE MIDWOOD TIMES", w / 2, 18, 20, "#212121", { maxW: w - 20 });
          g.fillStyle = "#212121"; g.fillRect(10, 32, w - 20, 2);
          text(g, "HOMES FOR SALE", 14, 50, 14, "#B71C1C", { align: "left" });
          for (let c = 0; c < 3; c++) for (let r = 0; r < 6; r++) { g.fillStyle = "#9E9E9E"; g.fillRect(14 + c * 96, 66 + r * 22, 80, 4); g.fillRect(14 + c * 96, 74 + r * 22, 60, 3); }
          g.strokeStyle = "#E53935"; g.lineWidth = 4;
          for (const [cx, cy] of [[54, 76], [150, 120], [246, 98], [54, 164]]) { g.beginPath(); g.ellipse(cx, cy, 46, 14, -0.05, 0, 7); g.stroke(); }
      });
      D.decal(paper, 0.42, 0.3, x - 0.05, y + 0.032, z + 0.08, { rx: -Math.PI / 2, rz: 0.25 }); }
    if (B.dinaSeat) { const s = B.dinaSeat; D.cyl(0.27, 0.3, "#FF8A65", s.x, 0.15, s.z, { seg: 16 }); D.cyl(0.24, 0.04, "#FFAB91", s.x, 0.31, s.z, { seg: 16 }); }
    D.pool(B.lamp[0] + 0.1, B.lamp[1] + 0.5, 1.1);
    yield "dress";
    // ── the rug (painted: an old Persian-ish one) + a growth chart by the kitchen door ──
    const rug = D.paint("livingRug", 520, 360, (g, w, h) => {
        g.fillStyle = "#8E2430"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#E8C77A"; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
        g.strokeStyle = "#1F3A5F"; g.lineWidth = 16; g.strokeRect(34, 34, w - 68, h - 68);
        g.fillStyle = "#E8C77A"; for (let x = 44; x < w - 44; x += 22) { g.beginPath(); g.arc(x, 34, 4, 0, 7); g.arc(x, h - 34, 4, 0, 7); g.fill(); }
        g.fillStyle = "#A8323E"; g.fillRect(56, 56, w - 112, h - 112);
        g.save(); g.translate(w / 2, h / 2);
        g.fillStyle = "#1F3A5F"; g.beginPath(); g.moveTo(-130, 0); g.lineTo(0, -95); g.lineTo(130, 0); g.lineTo(0, 95); g.closePath(); g.fill();
        g.fillStyle = "#E8C77A"; g.beginPath(); g.moveTo(-90, 0); g.lineTo(0, -64); g.lineTo(90, 0); g.lineTo(0, 64); g.closePath(); g.fill();
        g.fillStyle = "#8E2430"; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill();
        g.fillStyle = "#F3E5C0"; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(Math.cos(k * 0.785) * 18, Math.sin(k * 0.785) * 18, 6, 0, 7); g.fill(); }
        g.restore();
        for (const [cx, cy] of [[90, 90], [w - 90, 90], [90, h - 90], [w - 90, h - 90]]) { g.fillStyle = "#1F3A5F"; g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.fill(); g.fillStyle = "#E8C77A"; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); }
        g.fillStyle = "rgba(255,255,255,0.06)"; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
        g.fillStyle = "#F3E5C0"; for (let y = 4; y < h; y += 9) { g.fillRect(0, y, 7, 3); g.fillRect(w - 7, y, 7, 3); }      // fringe
    });
    D.decal(rug, 2.7, 1.86, B.rug[0], 0.013, B.rug[1], { rx: -Math.PI / 2 });
    yield "dress";
    // a runner from the front door in (walked on, never in the way)
    const runner = D.paint("hallRunner", 140, 420, (g, w, h) => {
        g.fillStyle = "#2E4A6B"; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#E8C77A"; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
        g.fillStyle = "#8E2430"; g.fillRect(22, 22, w - 44, h - 44);
        g.fillStyle = "#E8C77A"; for (let y = 50; y < h - 40; y += 56) { g.beginPath(); g.moveTo(w / 2, y - 18); g.lineTo(w / 2 + 22, y); g.lineTo(w / 2, y + 18); g.lineTo(w / 2 - 22, y); g.closePath(); g.fill(); }
        g.fillStyle = "#F3E5C0"; for (let x = 3; x < w; x += 9) { g.fillRect(x, 0, 3, 6); g.fillRect(x, h - 6, 3, 6); }
    });
    D.decal(runner, 0.8, 2.3, B.doorX, 0.012, 1.45, { rx: -Math.PI / 2 });
    const growth = D.paint("growth", 60, 520, (g, w, h) => {
        g.fillStyle = "#FFFDF7"; g.fillRect(0, 0, w, h);
        [["LULU 5", 0.68], ["DINA 4", 0.6], ["LULU 8", 0.5], ["DINA 6", 0.45], ["LULU 12", 0.3], ["DINA 8", 0.34], ["LULU 18!", 0.12]].forEach(([s, f], i) => {
            g.fillStyle = i % 2 ? "#8E24AA" : "#E91E63"; g.fillRect(4, f * h, w * 0.55, 3);
            text(g, s, w * 0.62, f * h - 8, 11, g.fillStyle, { maxW: w * 0.75, weight: 800 });
        });
    });
    D.decal(growth, 0.07, 0.6, B.X0 + W + 0.07, 1.0, -0.33, { ry: Math.PI / 2 });

    // ═════════════════════════════════ HER ROOM ═════════════════════════════════
    try { dressHerRoom(D, B, hour); } catch (e) { console.error("[homedress] her room", e); }

    yield "dress";
    D.finish();
    yield "dress";
    // (every dressing piece that isn't the wall may be faded by the room camera — each cluster is ≤ ~2.5 m)
    for (const m of (rt.built || [])) if (/^Dress_/.test(m.name) && m.userData.wallLike !== true) m.userData.fadeOk = true;
    out.D = D;
    return out;
}

/** HER ROOM (ci/homedress, landing 2): the teenager's room she's outgrowing — nothing here is DECORATING (the catalogue's
 *  slots keep Ima's first options, her bought things wait in moveout's boxes — the hero): a window over a desk (a lamp, a
 *  laptop, books, a swivel chair with her hoodie), a corkboard + a pennant + a poster, string lights, a laundry basket,
 *  sneakers, old trophies on the shelf unit. Its own dresser (the room's 2nd atlas would cost memory: it shares the one
 *  `dressHouse` started — call it before D.finish()). */
function dressHerRoom(D, B, hour) {
    const low = D.low, { RCX } = B;
    const px = B.X0 + 2 * B.W + 0.068;                 // the partition's face on her side
    // ── the window over the desk (sheer pink curtains, a valance) ──
    const wx = RCX + 0.45;
    const win = D.paint("herWin", 280, 300, (g, w, h) => {
        windowView(g, w, h, hour, { blinds: false, frame: "#FFFFFF" });
        g.fillStyle = "rgba(255,182,213,0.55)";
        g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.3, 0); g.quadraticCurveTo(w * 0.12, h * 0.5, w * 0.2, h); g.lineTo(0, h); g.fill();
        g.beginPath(); g.moveTo(w, 0); g.lineTo(w * 0.7, 0); g.quadraticCurveTo(w * 0.88, h * 0.5, w * 0.8, h); g.lineTo(w, h); g.fill();
        g.fillStyle = "#F48FB1"; g.fillRect(0, 0, w, h * 0.13);
        g.fillStyle = "#FFFFFF"; for (let x = 10; x < w; x += 24) { g.beginPath(); g.arc(x, h * 0.13, 7, 0, Math.PI); g.fill(); }
    });
    D.decal(win, 0.95, 1.02, wx, 1.66, BZ + 0.003, { lit: true });
    D.cluster("herWall", { wall: true, ray: false, cast: false });
    D.box(1.07, 0.05, 0.12, TRIM, wx, 1.13, -2.74); D.box(1.05, 0.05, 0.04, TRIM, wx, 2.19, -2.78);
    for (const s of [-1, 1]) D.box(0.05, 1.1, 0.04, TRIM, wx + s * 0.5, 1.66, -2.78);
    // string lights: a cord in sagging spans along the top of the back wall, little bulbs on it
    { const xa = px + 0.15, xb = RCX + B.W / 2 - 0.25, spans = 4, y0 = 2.5;
      for (let i = 0; i < spans * 10; i++) {
          const t = i / (spans * 10), x = xa + (xb - xa) * t, f = (t * spans) % 1, y = y0 - Math.sin(f * Math.PI) * 0.16;
          D.box((xb - xa) / (spans * 10) + 0.01, 0.008, 0.008, "#4E5A3A", x, y, -2.77);
          if (i % 2 === 0 && !low) D.glowBall(0.022, x, y - 0.03, -2.76);
      } }
    // the corkboard (her side of the partition, by the bed) + a pennant over it
    const cork = D.paint("cork", 360, 260, (g, w, h) => {
        g.fillStyle = "#C79A62"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? "rgba(90,55,25,0.22)" : "rgba(255,230,190,0.2)"; g.fillRect((i * 97) % w, (i * 53) % h, 2, 2); }
        g.strokeStyle = "#7A5230"; g.lineWidth = 16; g.strokeRect(0, 0, w, h);
        const pin = (x, y, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.arc(x - 2, y - 2, 2, 0, 7); g.fill(); };
        const card = (x, y, cw, ch, a, bg, fn, pc) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(-cw / 2 + 3, -ch / 2 + 4, cw, ch); g.fillStyle = bg; g.fillRect(-cw / 2, -ch / 2, cw, ch); fn(g, cw, ch); g.restore(); pin(x, y - ch / 2 + 8, pc); };
        card(70, 80, 96, 110, -0.08, "#FFFFFF", (g, cw, ch) => { g.save(); g.translate(-cw / 2 + 6, -ch / 2 + 6); photo(g, cw - 12, ch - 30, ["#F8BBD0", "#FCE4EC"], [[SKIN[0], HAIR[2], null, 0.45, 1, "#EC407A", true], [SKIN[1], HAIR[3], null, 0.47, 1, "#7E57C2", true]]); g.restore(); text(g, "me + Avigail ♥", 0, ch / 2 - 12, 11, "#AD1457"); }, "#E91E63");
        card(185, 70, 110, 70, 0.06, "#FFF59D", (g, cw, ch) => { text(g, "DOVID DOV", 0, -14, 15, "#4A148C"); text(g, "LIVE • ROW Q", 0, 6, 11, "#6A1B9A", { weight: 700 }); g.fillStyle = "#4A148C"; for (let i = -40; i < 40; i += 8) g.fillRect(i, 18, 4, 8); }, "#29B6F6");
        card(295, 95, 90, 120, 0.1, "#E3F2FD", (g, cw, ch) => { text(g, "TO DO", 0, -ch / 2 + 14, 14, "#1565C0"); ["☐ finals", "☑ hair", "☐ apartment??", "☐ call Bubbe"].forEach((s, i) => text(g, s, -cw / 2 + 8, -ch / 2 + 36 + i * 20, 11, "#263238", { align: "left", weight: 700, maxW: cw - 12 })); }, "#66BB6A");
        card(110, 200, 120, 70, 0.04, "#FFFFFF", (g, cw, ch) => { text(g, "MIDWOOD HIGH", 0, -18, 13, "#C62828"); text(g, "CLASS OF '26 ★", 0, 4, 12, "#37474F", { weight: 700 }); g.fillStyle = "#FFCDD2"; g.fillRect(-cw / 2 + 8, 16, cw - 16, 8); }, "#FFA726");
        card(245, 205, 100, 64, -0.12, "#F1F8E9", (g, cw, ch) => { text(g, "🍕", 0, -6, 22, "#000"); text(g, "MENDY'S PUNCH CARD", 0, 18, 8, "#33691E", { weight: 800 }); }, "#E53935");
    });
    D.decal(cork, 0.95, 0.69, px + 0.03, 1.5, -1.7, { ry: Math.PI / 2 });
    const pen = D.paint("pennant", 300, 100, (g, w, h) => {
        g.fillStyle = "#C62828"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h / 2); g.lineTo(0, h); g.closePath(); g.fill();
        g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 22, h);
        text(g, "MIDWOOD ★", w * 0.42, h / 2, 26, "#FFFFFF", { maxW: w * 0.55 });
    });
    D.decal(pen, 0.75, 0.25, px + 0.03, 2.12, -1.6, { ry: Math.PI / 2, rz: -0.06 });
    D.box(0.03, 0.73, 0.03, "#7A5230", px + 0.03, 1.5, -1.7 - 0.49);          // (the board's edge, seen from the side)
    // a poster on the front segment: a cartoon cat hanging on, HANG IN THERE (she's trying)
    const cat = D.paint("catPoster", 240, 330, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#81D4FA"); gr.addColorStop(1, "#E1F5FE"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
        g.strokeStyle = "#6D4C41"; g.lineWidth = 9; g.beginPath(); g.moveTo(w * 0.15, h * 0.18); g.quadraticCurveTo(w * 0.5, h * 0.12, w * 0.85, h * 0.2); g.stroke();
        g.fillStyle = "#FFB74D"; g.fillRect(w * 0.43, h * 0.15, 13, 40); g.fillRect(w * 0.53, h * 0.15, 13, 40);
        g.beginPath(); g.ellipse(w / 2, h * 0.42, 52, 46, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, h * 0.62, 44, 52, 0, 0, 7); g.fill();
        g.beginPath(); g.moveTo(w / 2 - 44, h * 0.34); g.lineTo(w / 2 - 30, h * 0.26); g.lineTo(w / 2 - 18, h * 0.34); g.fill(); g.beginPath(); g.moveTo(w / 2 + 44, h * 0.34); g.lineTo(w / 2 + 30, h * 0.26); g.lineTo(w / 2 + 18, h * 0.34); g.fill();
        g.fillStyle = "#212121"; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + d * 18, h * 0.42, 6, 11, 0, 0, 7); g.fill(); }
        g.strokeStyle = "#212121"; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, h * 0.47, 9, 0.3, Math.PI - 0.3); g.stroke();
        text(g, "HANG IN", w / 2, h * 0.84, 34, "#0D47A1"); text(g, "THERE", w / 2, h * 0.93, 30, "#0D47A1");
    });
    D.decal(cat, 0.5, 0.69, px + 0.03, 1.55, 2.0, { ry: Math.PI / 2 });
    D.cluster("herWall");
    for (const [z, w, h] of [[2.0, 0.5, 0.69]]) { D.box(0.015, h + 0.03, w + 0.03, "#FFFFFF", px + 0.02, 1.55, z); }
    // ── the desk under the window, a swivel chair (her hoodie on it), a lamp, a laptop, books ──
    D.cluster("herDesk");
    const dx = wx, dz = -2.52, dw = 1.1, dd = 0.52;
    D.box(dw, 0.04, dd, "#F5F0EA", dx, 0.74, dz);
    D.block(0.4, 0.72, dd - 0.04, "#EDE5DA", dx + dw / 2 - 0.22, 0, dz);                         // the drawer pedestal
    for (const y of [0.18, 0.42, 0.62]) { D.box(0.36, 0.005, 0.01, "#CFC4B6", dx + dw / 2 - 0.22, y + 0.06, dz + dd / 2 - 0.015); D.box(0.1, 0.02, 0.02, "#F48FB1", dx + dw / 2 - 0.22, y - 0.03, dz + dd / 2 - 0.005); }
    for (const sx of [-1]) for (const sz of [-1, 1]) D.box(0.04, 0.72, 0.04, "#EDE5DA", dx + sx * (dw / 2 - 0.04), 0.36, dz + sz * (dd / 2 - 0.04));
    // laptop (open), a mug, a pencil cup, books, a little mirror
    if (!(ctx.computer && ctx.computer.on)) {          // (features/computer: the real one stands here, and opens)
        D.box(0.34, 0.015, 0.24, "#B0BEC5", dx - 0.15, 0.768, dz + 0.06);
        D.box(0.34, 0.22, 0.012, "#90A4AE", dx - 0.15, 0.875, dz - 0.07, { rx: -0.25 });
    }
    D.cyl(0.04, 0.09, "#FF80AB", dx + 0.15, 0.805, dz + 0.12, { seg: 10 });
    D.cyl(0.035, 0.1, "#7E57C2", dx + 0.28, 0.81, dz - 0.12, { seg: 8 });
    for (const [c, o] of [["#E53935", -0.02], ["#FDD835", 0.0], ["#1E88E5", 0.02]]) D.box(0.008, 0.08, 0.008, c, dx + 0.28 + o, 0.89, dz - 0.12, { rz: o * 6 });
    [["#1A237E", 0.06], ["#00897B", 0.05], ["#F06292", 0.045]].reduce((y, [c, h]) => { D.box(0.24, h, 0.17, c, dx + 0.36, y + h / 2, dz + 0.04, { ry: 0.12 * (y * 20 % 3 - 1) }); return y + h; }, 0.76);
    // the desk lamp: a base, two arms, a shade (pink)
    { const lx = dx - 0.45, lz = dz - 0.1;
      D.cyl(0.07, 0.025, "#F48FB1", lx, 0.775, lz, { seg: 12 });
      D.box(0.02, 0.3, 0.02, "#F8BBD0", lx, 0.93, lz + 0.05, { rx: 0.35 });
      D.box(0.02, 0.26, 0.02, "#F8BBD0", lx + 0.06, 1.14, lz + 0.14, { rz: -0.9, rx: 0.2 });
      D.cyl(0.07, 0.11, "#F48FB1", lx + 0.17, 1.15, lz + 0.18, { r2: 0.03, rz: -0.6, seg: 12 });
      if (!low) D.glowBall(0.03, lx + 0.19, 1.11, lz + 0.19);
      D.pool(lx + 0.25, lz + 0.35, 0.55); }
    D.col(dx - dw / 2, dx + dw / 2, -2.8, dz + dd / 2 + 0.02, "desk");
    // the swivel chair (pulled out, turned a little), her hoodie over its back
    { const cx = dx + 0.05, cz = -1.92, ry = 0.35;
      for (let i = 0; i < 5; i++) { const a = i * 1.2566 + ry; D.box(0.3, 0.025, 0.04, "#455A64", cx + Math.sin(a) * 0.15, 0.06, cz + Math.cos(a) * 0.15, { ry: a }); D.sph(0.025, "#263238", cx + Math.sin(a) * 0.29, 0.03, cz + Math.cos(a) * 0.29); }
      D.cyl(0.025, 0.38, "#90A4AE", cx, 0.26, cz, { seg: 8 });
      D.cyl(0.22, 0.07, "#F06292", cx, 0.48, cz, { seg: 16 });
      const bx = cx - Math.sin(ry) * 0.2, bz = cz + Math.cos(ry) * 0.2;
      D.box(0.4, 0.42, 0.06, "#F06292", bx, 0.78, bz, { ry, rx: -0.1 });
      D.box(0.44, 0.3, 0.09, "#7E57C2", bx, 0.85, bz + 0.03, { ry, rx: -0.1 });                // the hoodie
      D.box(0.12, 0.34, 0.07, "#7E57C2", bx + Math.cos(ry) * 0.24, 0.68, bz - Math.sin(ry) * 0.24 + 0.05, { ry, rz: 0.15 });
      D.col(cx - 0.28, cx + 0.28, cz - 0.28, cz + 0.28, "deskChair"); }
    // ── the laundry basket (overflowing, a sock escaping), sneakers by the bed, trophies on the shelf unit ──
    D.cluster("herFloor");
    { const x = RCX + 2.6, z = 2.2;
      D.cyl(0.26, 0.5, "#ECEFF1", x, 0.25, z, { r2: 0.29, seg: 14 });
      for (let i = 0; i < 6; i++) D.box(0.02, 0.36, 0.02, "#B0BEC5", x + Math.cos(i) * 0.285, 0.27, z + Math.sin(i) * 0.285);
      for (const [ox, oy, oz, c, s] of [[0, 0.52, 0, "#7E57C2", 1.25], [0.1, 0.58, 0.06, "#F06292", 0.9], [-0.1, 0.56, -0.05, "#4FC3F7", 1], [0.05, 0.64, -0.08, "#FFFFFF", 0.8]]) D.sph(0.13 * s, c, x + ox, oy, z + oz, { sy: 0.55 });
      D.box(0.24, 0.04, 0.08, "#F48FB1", x - 0.32, 0.02, z + 0.12, { ry: 0.6 });
      D.col(x - 0.3, x + 0.3, z - 0.3, z + 0.3, "laundry"); }
    for (const [sx, sz, ry] of [[RCX - 0.85, -0.35, 0.3], [RCX - 0.62, -0.28, -0.2]]) { D.box(0.11, 0.07, 0.26, "#FFFFFF", sx, 0.035, sz, { ry }); D.box(0.11, 0.025, 0.26, "#EC407A", sx, 0.0125, sz, { ry }); }
    for (const [ox, h, c] of [[-0.3, 0.2, "#C9A227"], [-0.08, 0.15, "#B0BEC5"], [0.18, 0.24, "#C9A227"]]) {
        const x = RCX + 2.4 + ox, z = -2.6;
        D.box(0.08, 0.04, 0.08, "#5D4037", x, 1.69, z); D.cyl(0.012, h * 0.5, c, x, 1.71 + h * 0.25, z, { seg: 6 }); D.cyl(0.045, h * 0.4, c, x, 1.71 + h * 0.7, z, { r2: 0.06, seg: 10 });
    }
}

/** Hang the fridge collage on the fridge door (the usable's hinged pivot, so it swings with it). One small mesh, the room's
 *  atlas texture (found on the dressing's painted mesh). */
export function fridgeArt(rt, THREE, pivot, rect, doorW = 0.78, doorH = 1.62) {
    if (!pivot || !rect) return null;
    const paint = rt.set && rt.set.scene && rt.set.scene.getObjectByName("Dress_paint");
    const map = paint && paint.material && paint.material.map;
    if (!map) return null;
    const A = 2048, AH = paint.userData.sheetH || A;
    const w = 0.68, h = w * rect.h / rect.w;
    const g = new THREE.PlaneGeometry(w, Math.min(h, doorH - 0.05));
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, (rect.x + u * rect.w) / A, 1 - (rect.y + (1 - v) * rect.h) / AH); }
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.75, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    if (paint.userData.sheet) paint.userData.sheet.use(m);          // (it changes over with the room's sheet: core/packtex.js)
    const mesh = new THREE.Mesh(rt.own(g), rt.own(m));
    mesh.position.set(doorW / 2 + 0.01, 0.8, 0.03);
    mesh.raycast = () => { };
    pivot.add(mesh);
    // the door's handle (on the opening side)
    const hg = rt.own(new THREE.BoxGeometry(0.035, 0.55, 0.04));
    const hm = rt.own(new THREE.MeshStandardMaterial({ color: "#B0BEC5", roughness: 0.35, metalness: 0.4 }));
    const hdl = new THREE.Mesh(hg, hm); hdl.position.set(doorW - 0.06, 1.0, 0.05); pivot.add(hdl);
    return mesh;
}
