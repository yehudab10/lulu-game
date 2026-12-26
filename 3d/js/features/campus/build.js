// features/campus/build.js — 🍊 KUMQUAT PARK, code-built: ONE model for the whole park, built once and cloned per lap copy.
//
// Meshes (one draw each): CampusStatic (vertex-coloured, flat-shaded: the ground, the buildings' solid parts, the trees,
// the sculpture, the benches) · CampusGlass (the glass + the lamps: vertex colour by day, a warm emissive × the night) ·
// CampusSigns (ONE 1024² canvas atlas: every sign in the park) · CampusTruck + CampusTruckSign (the food truck: shown at lunch).
// The same build returns the colliders: [x, z, r, kind] in model-local metres (+x along the road, +z toward the road).
import * as THREE from "three";
import { Geo, mulberry } from "../farm/geo.js";
import { seeThrough, LEAF_FLAG } from "../../core/seethrough.js";
import { drawKumquat } from "../phonestore/art.js";
import { COL, LOT, PLAZA, BOOTH, VISITOR, KEYNOTE, LAWN, RING, PATHS, ATRIUM, CAFE, LAB, SCULPT, MONUMENT, PLOTS, TRUCK, FOOT, GREEN } from "./data.js";

// ── the signs' atlas ───────────────────────────────────────────────────────────────────────────────────────────────────
const AT = 1024;
/** Atlas regions, canvas px [x, y, w, h]. */
const REG = {
    mon: [0, 0, 1024, 300], vis: [0, 300, 1024, 120], key: [0, 420, 512, 160], sec: [512, 420, 512, 160],
    park: [0, 580, 512, 120], plot: [512, 580, 512, 120], atr: [0, 700, 512, 120], cafe: [512, 700, 512, 120],
    lab: [0, 820, 512, 120], truck: [512, 820, 512, 120], logo: [0, 940, 84, 84], logo2: [84, 940, 84, 84], green: [172, 940, 512, 84],
};
const uvOf = k => { const [x, y, w, h] = REG[k]; return [(x + 2) / AT, 1 - (y + h - 2) / AT, (x + w - 2) / AT, 1 - (y + 2) / AT]; };
let ATLAS = null;
function atlas() {
    if (ATLAS) return ATLAS;
    const cv = document.createElement("canvas"); cv.width = cv.height = AT;
    const g = cv.getContext("2d");
    const font = (w, px) => `${w} ${px}px Fredoka, "Baloo 2", Arial, sans-serif`;
    const panel = (k, bg, fg, lines, opts = {}) => {
        const [x, y, w, h] = REG[k];
        g.fillStyle = bg; g.fillRect(x, y, w, h);
        if (opts.rule) { g.fillStyle = opts.rule; g.fillRect(x, y + h - 10, w, 10); }
        let lx = x + w / 2;
        if (opts.logo) { drawKumquat(g, x + h * 0.55, y + h * 0.55, h * 0.78); lx = x + h * 1.05 + (w - h * 1.05) / 2; }
        g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
        lines.forEach(([t, px, wt = 800], i) => {
            g.font = font(wt, px);
            const maxW = w - (opts.logo ? h * 1.15 : 30);
            let s = px; while (g.measureText(t).width > maxW && s > 10) { s -= 2; g.font = font(wt, s); }
            g.fillText(t, lx, y + h * (lines.length === 1 ? 0.5 : 0.36 + i * (0.5 / Math.max(1, lines.length - 1))));
        });
    };
    // the monument: the park's own name + the kumquat, warm white on stone
    { const [x, y, w, h] = REG.mon; const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#fbf8f2"); gr.addColorStop(1, "#ebe4d6"); g.fillStyle = gr; g.fillRect(x, y, w, h);
      drawKumquat(g, x + 150, y + h * 0.52, h * 0.86);
      g.fillStyle = "#3a2f2a"; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.font = font(800, 132); g.fillText("KUMQUAT", x + 300, y + 160);
      g.fillStyle = "#e8590c"; g.font = font(700, 74); g.fillText("P A R K", x + 306, y + 250);
      g.fillStyle = "#8a7f72"; g.font = font(600, 30); g.textAlign = "right"; g.fillText("visitors welcome · keynotes daily", x + w - 30, y + h - 26); }
    panel("vis", "#fbf8f2", "#3a2f2a", [["KUMQUAT · VISITOR CENTER & STORE", 64]], { logo: true, rule: "#ff8a3d" });
    panel("key", "#2b2f33", "#ffb27a", [["KEYNOTE HALL", 72], ["11 am · 3 pm · 7 pm", 38, 600]]);
    panel("sec", "#263238", "#ffffff", [["SECURITY", 70], ["← visitors   ·   badges →", 38, 600]]);
    panel("park", "#1565c0", "#ffffff", [["P  VISITOR PARKING", 58]]);
    panel("plot", "#fbf8f2", "#5d5348", [["AVAILABLE", 58], ["your company here", 34, 600]], { rule: "#ff8a3d" });
    panel("atr", "#fbf8f2", "#3a2f2a", [["THE ATRIUM", 66]], { logo: true });
    panel("cafe", "#ff8a3d", "#ffffff", [["THE PITH", 62], ["cafeteria · coffee", 32, 600]]);
    panel("lab", "#37474f", "#ffd180", [["LAB WING", 60], ["badge only · no phones out", 30, 600]]);
    panel("truck", "#fff3e0", "#e8590c", [["PITH & PEEL", 66], ["wraps · juice · kumquat everything", 28, 600]]);
    { const [x, y, w, h] = REG.logo; g.fillStyle = "#fbf8f2"; g.fillRect(x, y, w, h); drawKumquat(g, x + w / 2, y + h / 2 + 4, h * 0.86); }
    { const [x, y, w, h] = REG.logo2; g.fillStyle = "#2b2f33"; g.fillRect(x, y, w, h); drawKumquat(g, x + w / 2, y + h / 2 + 4, h * 0.86); }
    panel("green", "#2f5d3a", "#fffbf2", [["THE GREENHOUSE", 46], ["apps grown here", 25, 600]]);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return (ATLAS = tex);
}

// ── helpers ────────────────────────────────────────────────────────────────────────────────────────────────────────────
const ell = (rx, rz, th, cx = RING.x, cz = RING.z) => [cx + Math.sin(th) * rx, cz + Math.cos(th) * rz];
const rad = d => d * Math.PI / 180;
/** Colliders along a rectangle's walls (r 0.8 ring) + a row of big ones down its middle; `gap` = [x0, x1] left open on the z1 face. */
function rectSolid(S, x0, x1, z0, z1, kind = "building", gap = null) {
    const r = 0.8, step = r * 1.6;
    const edge = (xa, za, xb, zb, skip) => { const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, zb - za) / step)); for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, z = za + (zb - za) * i / n; if (skip && x > skip[0] && x < skip[1]) continue; S.solid.push([x, z, r, kind]); } };
    edge(x0 + r, z0 + r, x1 - r, z0 + r); edge(x0 + r, z1 - r, x1 - r, z1 - r, gap); edge(x0 + r, z0 + r, x0 + r, z1 - r); edge(x1 - r, z0 + r, x1 - r, z1 - r);
    const w = x1 - x0, d = z1 - z0, thin = Math.min(w, d);
    if (thin > 2.4) {
        const ri = thin / 2 - 0.4, long = w >= d, a0 = (long ? x0 : z0) + thin / 2, a1 = (long ? x1 : z1) - thin / 2, n = Math.max(1, Math.ceil((a1 - a0) / ri));
        for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; if (long) S.solid.push([t, (z0 + z1) / 2 - (gap ? 0.6 : 0), ri, kind]); else S.solid.push([(x0 + x1) / 2, t, ri, kind]); }
    }
}
function tree(G, S, x, z, s = 1, rnd) {
    const h = (3.2 + rnd() * 1.4) * s, cr = (1.9 + rnd() * 0.7) * s, c0 = G.col.length;
    G.prim("cyl", x, 0, z, 0, 0.18 * s, h * 0.55, 0.18 * s, COL.trunk);
    G.prim("ico1", x, h * 0.55 + cr * 0.65, z, rnd() * 6, cr, cr * 0.95, cr, rnd() < 0.5 ? COL.leaf : COL.leaf2, 0.14);
    for (let i = c0; i < G.col.length; i += 3) G.col[i] += LEAF_FLAG;          // (cut away between the lens and her, like every tree of the towns: core/seethrough.js)
    S.solid.push([x, z, 0.35, "tree"]);
}
function bench(G, S, x, z, rot) {
    const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
    G.rbox(x, 0.42, z, rot, 1.8, 0.08, 0.5, COL.trunk);
    const b = at(0, -0.24); G.rbox(b[0], 0.5, b[1], rot, 1.8, 0.42, 0.07, COL.trunk);
    for (const u of [-0.75, 0.75]) { const p = at(u, 0); G.rbox(p[0], 0, p[1], rot, 0.08, 0.42, 0.45, COL.dark); }
    S.solid.push([x, z, 0.5, "bench"]);
    S.benches.push({ x, z, rot });
}
function lamp(G, GL, S, x, z) {
    G.prim("cyl", x, 0, z, 0, 0.07, 4.2, 0.07, COL.dark);
    G.box(x - 0.05, x + 0.05, 4.1, 4.2, z - 0.4, z + 0.05, COL.dark);
    GL.box(x - 0.18, x + 0.18, 3.95, 4.12, z - 0.55, z - 0.2, "#fff4d6");
    S.lamps.push([x, 4.0, z - 0.38]);
    S.solid.push([x, z, 0.12, "pole"]);
}

// ── the glass: panes in frames, a room behind each (ci/glowup2: every window band was one blank blue strip, and at night one
//    blank cream slab). A 4 × 4-pane picture wrapped round every glass face by its own metres: by day frames, blinds + a little
//    sky in the panes; at night some rooms are lit, some dim, some dark ──
const PANE = { w: 1.6, h: 3.2 };          // (one pane + its room, metres)
const PANES = [];
function panes(night) {
    if (PANES[night]) return PANES[night];
    const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), q = N / 4, R = mulberry(77);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const x = i * q, y = j * q, r = R(), first = !i && !j, lit = first || r < 0.5 ? 1 : r < 0.72 ? 0.42 : 0.1, blind = R() < 0.35 && !first ? 0.2 + R() * 0.4 : 0, desk = R();
        if (night) {
            const v = Math.round(255 * lit), gr = g.createLinearGradient(0, y, 0, y + q);
            gr.addColorStop(0, `rgb(${v},${Math.round(v * 0.96)},${Math.round(v * 0.86)})`); gr.addColorStop(1, `rgb(${Math.round(v * 0.72)},${Math.round(v * 0.62)},${Math.round(v * 0.5)})`);
            g.fillStyle = gr; g.fillRect(x, y, q, q);
            g.fillStyle = "rgba(40,26,12,0.32)";          // (a desk, a screen, a plant against the light)
            g.fillRect(x + q * (0.12 + desk * 0.3), y + q * 0.74, q * 0.42, q * 0.26); g.fillRect(x + q * (0.2 + desk * 0.3), y + q * 0.6, q * 0.16, q * 0.12);
        } else {
            const gr = g.createLinearGradient(x, y, x + q * 0.5, y + q), b = 0.82 + R() * 0.18, tone = (i + j) % 2 ? [150, 205, 230] : [118, 180, 208], f = k => `rgb(${tone.map(c => Math.round(c * b * k)).join(",")})`;
            gr.addColorStop(0, f(1)); gr.addColorStop(0.55, f(0.86)); gr.addColorStop(1, f(0.66));
            g.fillStyle = gr; g.fillRect(x, y, q, q);
        }
        if (blind) { g.fillStyle = night ? "rgba(90,62,34,0.45)" : "rgba(255,252,244,0.6)"; g.fillRect(x, y, q, q * blind); }
        g.fillStyle = night ? "#000" : "#56646c"; g.fillRect(x, y, q, 6); g.fillRect(x, y, 5, q); g.fillRect(x + q - 5, y, 5, q); g.fillRect(x, y + q * 0.3, q, 3);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    return (PANES[night] = t);
}
/** Every glass face's picture by its own metres (along the wall × up); a lamp's little head = the middle of one lit pane. */
function glassUv(GL) {
    const P = GL.pos, U = GL.uv;
    for (let i = 0, k = 0; i < P.length; i += 9, k += 6) {
        const ux = P[i + 3] - P[i], uy = P[i + 4] - P[i + 1], uz = P[i + 5] - P[i + 2], vx = P[i + 6] - P[i], vy = P[i + 7] - P[i + 1], vz = P[i + 8] - P[i + 2];
        let nx = uy * vz - uz * vy, nz = ux * vy - uy * vx; const L = Math.hypot(nx, nz), small = Math.hypot(ux, uy, uz) < 0.7;
        if (small || L < 1e-5) { for (let j = 0; j < 6; j += 2) { U[k + j] = LIT[0]; U[k + j + 1] = LIT[1]; } continue; }
        nx /= L; nz /= L;
        for (let j = 0; j < 3; j++) { U[k + j * 2] = (P[i + j * 3] * nz - P[i + j * 3 + 2] * nx) / (PANE.w * 4); U[k + j * 2 + 1] = (P[i + j * 3 + 1] - 0.6) / (PANE.h * 4); }
    }
}
const LIT = [0.12, 0.95];          // (inside the first pane: always lit)

// ── the ground ─────────────────────────────────────────────────────────────────────────────────────────────────────────
function ground(G, T, GL, S, rnd) {
    // the visitor lot: asphalt, two rows of stalls facing away from the road, an island at each end, the blue P sign
    G.box(LOT.x0, LOT.x1, 0, 0.05, LOT.z0, LOT.z1, COL.asphalt, 0.04);
    for (let x = LOT.x0 + 4; x <= LOT.x1 - 4 + 0.01; x += LOT.stallW) {
        G.box(x - 0.06, x + 0.06, 0.05, 0.062, LOT.stallZ0, LOT.stallZ1, COL.line);
    }
    G.box(LOT.x0 + 4, LOT.x1 - 4, 0.05, 0.062, LOT.stallZ1 - 0.06, LOT.stallZ1 + 0.06, COL.line);
    G.box(LOT.x0, LOT.x1, 0, 0.16, LOT.z0, LOT.z0 + 0.4, COL.kerb);         // the kerb along the plaza
    for (const sx of [-1, 1]) {
        const x0 = sx < 0 ? LOT.x0 : LOT.x1 - 4, x1 = x0 + 4;
        G.box(x0, x1, 0, 0.18, LOT.stallZ0, LOT.stallZ1, COL.kerb);
        G.box(x0 + 0.2, x1 - 0.2, 0.18, 0.22, LOT.stallZ0 + 0.2, LOT.stallZ1 - 0.2, COL.lawn2);
        tree(G, S, (x0 + x1) / 2, (LOT.stallZ0 + LOT.stallZ1) / 2, 1.1, rnd);
    }
    // a low hedge along the shoulder, open in the middle: the way in (the exit lane is the lot's mouth)
    for (const [x0, x1] of [[LOT.x0, -LOT.mouth], [LOT.mouth, LOT.x1]]) {
        G.box(x0, x1, 0, 0.25, 56.2, 58.4, COL.kerb);
        for (let x = x0 + 0.7; x < x1 - 0.3; x += 1.3) G.prim("ico0", x, 0.15, 57.3, x, 0.85, 0.75, 0.7, (Math.round(x * 3) % 2) ? COL.hedge : COL.leaf2, 0.1);
        for (let x = x0 + 0.8; x < x1; x += 1.6) S.solid.push([x, 57.3, 0.8, "rail"]);
    }
    // lamp posts down the lot's middle
    for (let x = LOT.x0 + 10; x < LOT.x1; x += 24) if (Math.abs(x) > 4) lamp(G, GL, S, x, 33.2);
    // the P sign at the lot's mouth
    { const x = -LOT.mouth - 6, z = 59.2; G.prim("cyl", x - 1.2, 0, z, 0, 0.06, 3.2, 0.06, COL.dark); G.prim("cyl", x + 1.2, 0, z, 0, 0.06, 3.2, 0.06, COL.dark);
      const uv = uvOf("park"); T.face([x - 1.6, 2.2, z + 0.05], [x + 1.6, 2.2, z + 0.05], [x + 1.6, 3.0, z + 0.05], [x - 1.6, 3.0, z + 0.05], uv, true); S.solid.push([x - 1.2, z, 0.1, "pole"], [x + 1.2, z, 0.1, "pole"]); }
    // the plaza: pale paving in bands, a darker border
    for (let z = PLAZA.z0, i = 0; z < PLAZA.z1; z += 4, i++) G.box(PLAZA.x0, PLAZA.x1, 0, 0.04, z, Math.min(PLAZA.z1, z + 4), i % 2 ? COL.paving : COL.paving2);
    // the lawn ("the Peel") + the ring walk + the spine + the sculpture's circle
    // (the lawn is the world's own grass: a flat green disc lay over it here, plainer than what it hid — ci/glowup2)
    { const P = PATHS.ring, n = 72;
      for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
          const [ax0, az0] = ell(P.rx - P.w / 2, P.rz - P.w / 2, a), [bx0, bz0] = ell(P.rx - P.w / 2, P.rz - P.w / 2, b), [ax1, az1] = ell(P.rx + P.w / 2, P.rz + P.w / 2, a), [bx1, bz1] = ell(P.rx + P.w / 2, P.rz + P.w / 2, b);
          G.quad([ax0, 0.045, az0], [ax1, 0.045, az1], [bx1, 0.045, bz1], [bx0, 0.045, bz0], i % 2 ? COL.paving : COL.paving2);
      } }
    G.box(PATHS.spine.x - PATHS.spine.w / 2, PATHS.spine.x + PATHS.spine.w / 2, 0, 0.05, PATHS.spine.z0, PATHS.spine.z1, COL.paving);
    G.disc(SCULPT.x, 0.055, SCULPT.z, 8, 8, COL.paving2, 24);
    // the back + sides beyond the ring: a gravel service ring so the park reads as one place
    G.disc(ATRIUM.x, 0.04, ATRIUM.z, ATRIUM.r + 5, ATRIUM.r + 5, COL.paving2, 24);
    // trees: a line along the lot's back kerb, groves outside the ring, a few on the lawn's edge
    for (let x = LOT.x0 + 6; x < LOT.x1 - 4; x += 12) if (Math.abs(x) > 6 && (x < GREEN.x0 - 3 || x > GREEN.x1 + 1)) tree(G, S, x, LOT.z0 - 1.6, 0.9, rnd);          // (nothing between the lot and the greenhouse)
    for (let i = 0; i < 26; i++) {
        const th = rad(i / 26 * 360 + rnd() * 6), [x, z] = ell(RING.rx + RING.depth / 2 + 5 + rnd() * 9, RING.rz + RING.depth / 2 + 5 + rnd() * 7, th);
        if (z > -4 || Math.abs(x) > FOOT.x1 - 4 || z < FOOT.z0 + 4) continue;
        if (Math.hypot(x - ATRIUM.x, z - ATRIUM.z) < ATRIUM.r + 7) continue;
        if (Math.abs(z - CAFE.z) < CAFE.d / 2 + 4 && Math.abs(Math.abs(x) - CAFE.x) < CAFE.w / 2 + 5) continue;
        if (PLOTS.some(p => Math.abs(x - p.x) < p.w / 2 + 3 && Math.abs(z - p.z) < p.d / 2 + 3)) continue;
        tree(G, S, x, z, 1 + rnd() * 0.3, rnd);
    }
    for (let i = 0; i < 10; i++) { const th = rad(20 + i * 36 + rnd() * 8), [x, z] = ell(LAWN.rx - 7, LAWN.rz - 6, th); tree(G, S, x, z, 0.85, rnd); }
    // benches along the ring walk (facing the lawn) + lamps
    for (let i = 0; i < 12; i++) {
        const th = rad(i * 30 + 15), [x, z] = ell(PATHS.ring.rx - PATHS.ring.w / 2 - 0.9, PATHS.ring.rz - PATHS.ring.w / 2 - 0.9, th);
        bench(G, S, x, z, th + Math.PI);
    }
    for (let i = 0; i < 16; i++) { const th = rad(i * 22.5), [x, z] = ell(PATHS.ring.rx + PATHS.ring.w / 2 + 0.5, PATHS.ring.rz + PATHS.ring.w / 2 + 0.5, th); lamp(G, GL, S, x, z); }
    for (const z of [-20, -38, -78, -92]) { lamp(G, GL, S, PATHS.spine.x + 3.4, z); }
    for (let x = PLAZA.x0 + 8; x < PLAZA.x1; x += 20) lamp(G, GL, S, x, PLAZA.z1 - 1.2);
}

// ── the buildings ──────────────────────────────────────────────────────────────────────────────────────────────────────
/** The doorway itself, from its glass (z) in: a wall for her lens. The gap that lets her up to the door let the lens into the building: whoever came out saw a wall, not herself. */
function doorSolid(S, x, z, w = 2) { for (let k = -w; k <= w + 0.01; k += 0.8) S.solid.push([x + k, z - 0.85, 0.9, "building"]); }
function visitorCentre(G, GL, T, S) {
    const V = VISITOR, h = V.h;
    G.box(V.x0 - 0.6, V.x1 + 0.6, 0, 0.35, V.z0 - 0.6, V.z1 + 0.6, COL.stone);                       // the plinth
    // glass on all four sides (the door's frame is darker glass)
    GL.box(V.x0, V.x1, 0.35, h - 0.8, V.z0, V.z1, COL.glass);
    G.box(V.x0 - 1.6, V.x1 + 1.6, h - 0.8, h, V.z0 - 1.6, V.z1 + 2.6, COL.white);                    // the roof slab: a deep overhang over the door
    G.box(V.x0 - 1.5, V.x1 + 1.5, h - 0.82, h - 0.78, V.z0 - 1.5, V.z1 + 2.5, COL.white2);
    for (let x = V.x0 + 2; x < V.x1 - 1; x += 3) if (Math.abs(x - V.door.x) > 2.2) G.box(x - 0.14, x + 0.14, 0.35, h - 0.8, V.z1 + 0.02, V.z1 + 0.5, COL.orange);   // fins
    G.box(V.door.x - 1.9, V.door.x + 1.9, 0.35, 3.3, V.z1 + 0.01, V.z1 + 0.06, COL.glassDark);
    G.box(V.door.x - 0.06, V.door.x + 0.06, 0.35, 3.3, V.z1 + 0.06, V.z1 + 0.12, COL.metal);
    const uv = uvOf("vis"), y0 = h - 2.4, y1 = h - 0.95, x0 = V.x0 + 4, x1 = V.x1 - 4;
    T.face([x0, y0, V.z1 + 0.55], [x1, y0, V.z1 + 0.55], [x1, y1, V.z1 + 0.55], [x0, y1, V.z1 + 0.55], uv);
    rectSolid(S, V.x0, V.x1, V.z0, V.z1, "building", [V.door.x - 1.8, V.door.x + 1.8]); doorSolid(S, V.door.x, V.z1);
    for (let x = V.x0 + 1; x < V.x1 - 0.5; x += 1) if (Math.abs(x - V.door.x) > 2.4) S.solid.push([x, V.z1 - 0.2, 0.8, "building"]);          // (its orange fins stand out half a meter: the lens stays before them)
}
function keynoteHall(G, GL, T, S) {
    const K = KEYNOTE;
    G.prim("cyl12", K.x, 0, K.z, 0, K.r + 0.5, 0.4, K.r + 0.5, COL.stone);
    G.prim("cyl12", K.x, 0.4, K.z, 0, K.r, K.drum, K.r, COL.white);
    GL.prim("cyl12", K.x, K.drum + 0.4, K.z, 0, K.r - 0.1, 1.2, K.r - 0.1, COL.glassDark);
    G.prim("dome", K.x, K.drum + 1.6, K.z, 0, K.r, K.dome, K.r, COL.white2);
    // orange ribs on the dome
    for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2; let px = null;
        for (let k = 0; k <= 6; k++) { const t = k / 6 * Math.PI / 2, x = K.x + Math.sin(a) * Math.cos(t) * (K.r + 0.06), y = K.drum + 1.6 + Math.sin(t) * (K.dome + 0.06), z = K.z + Math.cos(a) * Math.cos(t) * (K.r + 0.06); if (px) G.stick(px[0], px[1], px[2], x, y, z, 0.22, COL.orange); px = [x, y, z]; }
    }
    // the logo on top: a small kumquat crown
    G.prim("ico1", K.x, K.drum + 1.6 + K.dome - 0.3, K.z, 0, 1.2, 1.4, 1.2, COL.orange, 0.1);
    // the portal toward the plaza + its marquee
    const pz = K.z + K.r - 1.2;
    G.box(K.x - 4.2, K.x + 4.2, 0, 4.6, pz, K.door.z - 0.6, COL.white);
    G.box(K.x - 4.8, K.x + 4.8, 4.6, 5.1, pz, K.door.z + 0.6, COL.white2);
    G.box(K.x - 2.2, K.x + 2.2, 0.05, 3.3, K.door.z - 0.62, K.door.z - 0.56, COL.glassDark);
    T.face([K.x - 4.2, 5.12, K.door.z + 0.62], [K.x + 4.2, 5.12, K.door.z + 0.62], [K.x + 4.2, 7.12, K.door.z + 0.62], [K.x - 4.2, 7.12, K.door.z + 0.62], uvOf("key"));
    G.box(K.x - 4.3, K.x + 4.3, 5.05, 7.25, K.door.z + 0.38, K.door.z + 0.6, COL.white2);
    // colliders: a ring round the drum + a big middle + the portal's sides
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, x = K.x + Math.sin(a) * (K.r - 0.6), z = K.z + Math.cos(a) * (K.r - 0.6); if (Math.abs(x - K.x) < 4.4 && z > K.z) continue; S.solid.push([x, z, 0.8, "building"]); }
    S.solid.push([K.x, K.z - 1, K.r - 3, "building"]);
    rectSolid(S, K.x - 4.2, K.x - 2.3, pz, K.door.z - 0.6); rectSolid(S, K.x + 2.3, K.x + 4.2, pz, K.door.z - 0.6); doorSolid(S, K.x, K.door.z - 0.6);
}
function rind(G, GL, T, S) {
    const R = RING, fh = R.h / R.floors, ri = [R.rx - R.depth / 2, R.rz - R.depth / 2], ro = [R.rx + R.depth / 2, R.rz + R.depth / 2];
    for (const [d0, d1] of R.wings) {
        const n = Math.max(4, Math.round((d1 - d0) / 3));
        for (let i = 0; i < n; i++) {
            const a = rad(d0 + (d1 - d0) * i / n), b = rad(d0 + (d1 - d0) * (i + 1) / n);
            const [oax, oaz] = ell(ro[0], ro[1], a), [obx, obz] = ell(ro[0], ro[1], b), [iax, iaz] = ell(ri[0], ri[1], a), [ibx, ibz] = ell(ri[0], ri[1], b);
            for (let f = 0; f < R.floors; f++) {
                const y0 = f * fh, yg0 = y0 + 0.95, yg1 = y0 + fh - 0.6, y1 = y0 + fh;
                // outer face, inner face (seen from the lawn) — the glass is one-sided: each pane's quad runs counter-clockwise as SEEN
                G.quad([obx, y0, obz], [oax, y0, oaz], [oax, yg0, oaz], [obx, yg0, obz], COL.white);
                GL.quad([oax, yg0, oaz], [obx, yg0, obz], [obx, yg1, obz], [oax, yg1, oaz], f % 2 ? COL.glass : COL.glassDark);
                G.quad([obx, yg1, obz], [oax, yg1, oaz], [oax, y1, oaz], [obx, y1, obz], COL.white2);
                G.quad([iax, y0, iaz], [ibx, y0, ibz], [ibx, yg0, ibz], [iax, yg0, iaz], COL.white);
                GL.quad([ibx, yg0, ibz], [iax, yg0, iaz], [iax, yg1, iaz], [ibx, yg1, ibz], f % 2 ? COL.glassDark : COL.glass);
                G.quad([iax, yg1, iaz], [ibx, yg1, ibz], [ibx, y1, ibz], [iax, y1, iaz], COL.white2);
            }
            // the green roof + the parapets
            G.quad([iax, R.h, iaz], [ibx, R.h, ibz], [obx, R.h, obz], [oax, R.h, oaz], COL.roofGreen);
            G.quad([obx, R.h, obz], [oax, R.h, oaz], [oax, R.h + 0.7, oaz], [obx, R.h + 0.7, obz], COL.white);
            G.quad([iax, R.h, iaz], [ibx, R.h, ibz], [ibx, R.h + 0.7, ibz], [iax, R.h + 0.7, iaz], COL.white);
            G.quad([oax, R.h + 0.7, oaz], [obx, R.h + 0.7, obz], [ibx, R.h + 0.7, ibz], [iax, R.h + 0.7, iaz], COL.white2);
            // an orange fin on the outer face every other bay, and on the inner face between
            if (i % 2 === 0) { const nx = (oax - iax), nz = (oaz - iaz), L = Math.hypot(nx, nz) || 1; G.stick(oax + nx / L * 0.3, 0.2, oaz + nz / L * 0.3, oax + nx / L * 0.3, R.h + 0.4, oaz + nz / L * 0.3, 0.3, COL.orange); }
            else { const nx = (iax - oax), nz = (iaz - oaz), L = Math.hypot(nx, nz) || 1; G.stick(iax + nx / L * 0.25, 0.2, iaz + nz / L * 0.25, iax + nx / L * 0.25, R.h + 0.4, iaz + nz / L * 0.25, 0.22, COL.orange); }
            // colliders: big circles down the middle of the wing
            const [mx, mz] = ell(R.rx, R.rz, (a + b) / 2);
            S.solid.push([mx, mz, R.depth / 2 - 0.3, "building"]);
            if (i % 2 === 0) { const [ox, oz] = ell(ro[0] - 0.8, ro[1] - 0.8, a), [ix, iz] = ell(ri[0] + 0.8, ri[1] + 0.8, a); S.solid.push([ox, oz, 0.8, "building"], [ix, iz, 0.8, "building"]); }
        }
        // the wing's end walls
        for (const d of [d0, d1]) {
            const a = rad(d), [ox, oz] = ell(ro[0], ro[1], a), [ix, iz] = ell(ri[0], ri[1], a), s = d === d0 ? 1 : -1;
            const P = s > 0 ? [[ix, 0, iz], [ox, 0, oz], [ox, R.h + 0.7, oz], [ix, R.h + 0.7, iz]] : [[ox, 0, oz], [ix, 0, iz], [ix, R.h + 0.7, iz], [ox, R.h + 0.7, oz]];
            G.quad(P[0], P[1], P[2], P[3], COL.white2, true);
            const [ex, ez] = ell(R.rx, R.rz, a); S.solid.push([ex, ez, R.depth / 2 - 0.3, "building"]);
        }
    }
}
function atrium(G, GL, T, S) {
    const A = ATRIUM;
    G.prim("cyl12", A.x, 0, A.z, 0, A.r + 0.6, 0.4, A.r + 0.6, COL.stone);
    GL.prim("cyl12", A.x, 0.4, A.z, 0, A.r, A.h - 1.6, A.r, COL.glass);
    for (let y = 4.2; y < A.h - 1.2; y += 4.2) G.prim("cyl12", A.x, y, A.z, 0, A.r + 0.08, 0.3, A.r + 0.08, COL.white);
    G.prim("cyl12", A.x, A.h - 1.2, A.z, 0, A.r + 1.4, 0.9, A.r + 1.4, COL.white);
    G.prim("cyl12", A.x, A.h - 0.3, A.z, 0, A.r + 1.4, 0.3, A.r + 1.4, COL.orange);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0) continue; G.stick(A.x + Math.sin(a) * (A.r + 0.15), 0.4, A.z + Math.cos(a) * (A.r + 0.15), A.x + Math.sin(a) * (A.r + 0.15), A.h - 1.2, A.z + Math.cos(a) * (A.r + 0.15), 0.26, COL.white2); }
    // the canopy over the door + the name
    const dz = A.z + A.r;
    G.box(A.x - 4, A.x + 4, 3.6, 3.9, dz - 1, dz + 3, COL.white);
    G.box(A.x - 1.8, A.x + 1.8, 0.4, 3.3, dz + 0.05, dz + 0.12, COL.glassDark);
    T.face([A.x - 3.6, 4.2, dz + 0.5], [A.x + 3.6, 4.2, dz + 0.5], [A.x + 3.6, 5.9, dz + 0.5], [A.x - 3.6, 5.9, dz + 0.5], uvOf("atr"));
    G.box(A.x - 3.7, A.x + 3.7, 4.1, 6.0, dz + 0.3, dz + 0.48, COL.white2);
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, x = A.x + Math.sin(a) * (A.r - 0.6), z = A.z + Math.cos(a) * (A.r - 0.6); if (Math.abs(x - A.x) < 2 && z > A.z) continue; S.solid.push([x, z, 0.8, "building"]); }
    S.solid.push([A.x, A.z - 1.5, A.r - 2.5, "building"]); doorSolid(S, A.x, dz);
}
function cafe(G, GL, T, S, rnd) {
    const C = CAFE, x0 = C.x - C.w / 2, x1 = C.x + C.w / 2, z0 = C.z - C.d / 2, z1 = C.z + C.d / 2;
    G.box(x0 - 0.4, x1 + 0.4, 0, 0.3, z0 - 0.4, z1 + 0.4, COL.stone);
    GL.box(x0, x1, 0.3, C.h - 0.5, z0, z1, COL.glass);
    G.box(x0 - 7, x1 + 1, C.h - 0.5, C.h, z0 - 1, z1 + 1, COL.white);                  // the roof: a deep canopy toward the lawn
    for (const z of [z0 - 0.5, z1 + 0.5]) G.prim("cyl", x0 - 6.5, 0, z, 0, 0.12, C.h - 0.5, 0.12, COL.white2);
    G.box(C.door.x + 0.4, C.door.x + 0.48, 0.3, 3.2, C.door.z - 1.6, C.door.z + 1.6, COL.glassDark);
    T.face([x0 + 0.42, C.h - 2.2, C.door.z + 3.8], [x0 + 0.42, C.h - 2.2, C.door.z - 3.8], [x0 + 0.42, C.h - 0.7, C.door.z - 3.8], [x0 + 0.42, C.h - 0.7, C.door.z + 3.8], uvOf("cafe"));
    // tables + orange umbrellas on the terrace under the canopy and beyond
    for (const [tx, tz] of [[x0 - 3.6, z0 + 3], [x0 - 3.6, z1 - 3], [x0 - 10.5, C.z - 4.5], [x0 - 10.5, C.z + 4.5]]) {
        G.prim("cyl", tx, 0, tz, 0, 0.5, 0.74, 0.5, COL.white); G.prim("cyl", tx, 0, tz, 0, 0.05, 2.3, 0.05, COL.dark);
        if (tx < x0 - 7) G.prim("cone", tx, 2.0, tz, 0, 1.6, 0.7, 1.6, COL.orange);
        for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4; G.prim("cyl", tx + Math.sin(a) * 0.95, 0, tz + Math.cos(a) * 0.95, 0, 0.2, 0.45, 0.2, COL.orange2); }
        S.solid.push([tx, tz, 0.6, "bench"]);
    }
    rectSolid(S, x0, x1, z0, z1, "building");
}
/** The greenhouse: white ribs, panes, a pitched glass roof, raised beds out front where apps come up like flowers. */
function greenhouse(G, GL, T, S) {
    const B = GREEN, w = B.wall, r = B.ridge, mx = (B.x0 + B.x1) / 2, D = B.door;
    G.box(B.x0 - 0.3, B.x1 + 0.3, 0, 0.12, B.z0 - 0.3, B.z1 + 0.5, COL.stone);
    G.box(B.x0, B.x1, 0.1, 0.62, B.z0, B.z1, "#b5654a", 0.04);                                             // the brick foot
    GL.box(B.x0 + 0.06, B.x1 - 0.06, 0.62, w, B.z0 + 0.06, B.z1 - 0.06, COL.glass);
    // the roof: two panes of glass, the gables, the ribs
    GL.quad([B.x0, w, B.z1], [mx, r, B.z1], [mx, r, B.z0], [B.x0, w, B.z0], COL.glass, true); GL.quad([B.x1, w, B.z0], [mx, r, B.z0], [mx, r, B.z1], [B.x1, w, B.z1], COL.glass, true);
    for (const z of [B.z0, B.z1]) GL.quad([B.x0, w, z], [B.x1, w, z], [mx, r, z], [mx, r, z], COL.glassDark, true);
    const rib = "#fbf8f2", n = 5;
    for (let i = 0; i <= n; i++) {
        const z = B.z0 + (B.z1 - B.z0) * i / n;
        for (const x of [B.x0, B.x1]) { G.box(x - 0.08, x + 0.08, 0.6, w, z - 0.08, z + 0.08, rib); G.stick(x, w, z, mx, r, z, 0.13, rib); }
    }
    for (const x of [B.x0, B.x1]) G.box(x - 0.1, x + 0.1, w - 0.08, w + 0.08, B.z0, B.z1, rib);
    for (const z of [B.z0, B.z1]) { G.box(B.x0, B.x1, w - 0.08, w + 0.08, z - 0.09, z + 0.09, rib); for (const x of [B.x0 + 2.4, B.x1 - 2.4]) G.box(x - 0.07, x + 0.07, 0.6, w + (r - w) * 0.45, z - 0.08, z + 0.08, rib); }
    G.box(mx - 0.14, mx + 0.14, r - 0.06, r + 0.16, B.z0 - 0.15, B.z1 + 0.15, COL.orange);
    G.prim("ico1", mx, r + 0.1, B.z1 - 0.2, 0, 0.42, 0.46, 0.42, COL.orange, 0.06); G.prim("ico0", mx + 0.12, r + 0.92, B.z1 - 0.2, 0, 0.24, 0.1, 0.12, COL.leaf);
    // the door + the name over it
    G.box(D.x - 1.15, D.x + 1.15, 0.1, 2.5, D.z + 0.02, D.z + 0.1, rib); G.box(D.x - 0.98, D.x - 0.03, 0.2, 2.38, D.z + 0.1, D.z + 0.13, "#7fb08a"); G.box(D.x + 0.03, D.x + 0.98, 0.2, 2.38, D.z + 0.1, D.z + 0.13, "#7fb08a");
    G.box(D.x - 2.35, D.x + 2.35, 2.62, 3.44, D.z + 0.12, D.z + 0.2, "#2f5d3a");
    T.face([D.x - 2.3, 2.66, D.z + 0.22], [D.x + 2.3, 2.66, D.z + 0.22], [D.x + 2.3, 3.4, D.z + 0.22], [D.x - 2.3, 3.4, D.z + 0.22], uvOf("green"));
    // what grows inside, up against the panes
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = B.z0 + 0.7 + i * 1.12, hh = 0.75 + ((i * 5 + (s > 0 ? 2 : 0)) % 4) * 0.24; G.prim("ico0", mx + s * ((B.x1 - B.x0) / 2 - 0.05), hh, z, i, 0.09, 0.42, 0.5, i % 2 ? COL.leaf : COL.leaf2, 0.1); }
    for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, k = i % 3; G.prim("ico0", mx + s * (1.7 + k * 1.25), 0.72 + ((i * 3) % 4) * 0.2, B.z1 - 0.03, i, 0.52, 0.45, 0.08, i % 2 ? COL.leaf : COL.leaf2, 0.1); }
    // raised beds: stems with little app tiles for flowers
    const tiles = ["#f26b5b", "#e8b93c", "#4a90d9", "#7a6fd6", "#58b368", "#c264b8"];
    for (const [x0, x1] of [[B.x0 + 0.1, D.x - 1.7], [D.x + 1.7, B.x1 - 0.1]]) {
        G.box(x0, x1, 0, 0.5, D.z + 0.35, D.z + 1.25, "#8d6e4a", 0.05); G.box(x0 + 0.1, x1 - 0.1, 0.5, 0.54, D.z + 0.45, D.z + 1.15, "#4e3626");
        for (let i = 0; i < 5; i++) {
            const x = x0 + 0.35 + (x1 - x0 - 0.7) * i / 4, z = D.z + 0.62 + (i % 2) * 0.36, h = 0.55 + ((i * 7) % 3) * 0.2, c = tiles[(i + (x0 > D.x ? 3 : 0)) % 6];
            G.box(x - 0.025, x + 0.025, 0.5, 0.5 + h, z - 0.025, z + 0.025, COL.leaf2); G.prim("ico0", x + 0.12, 0.5 + h * 0.4, z, i, 0.17, 0.06, 0.1, COL.leaf); G.prim("ico0", x - 0.12, 0.5 + h * 0.62, z, i, 0.17, 0.06, 0.1, COL.leaf2);
            G.box(x - 0.16, x + 0.16, 0.5 + h, 0.82 + h, z - 0.035, z + 0.035, c); G.box(x - 0.07, x + 0.07, 0.59 + h, 0.73 + h, z + 0.035, z + 0.05, "#ffffff");
        }
        for (let x = x0 + 0.5; x < x1; x += 0.9) S.solid.push([x, D.z + 0.8, 0.5, "bench"]);
    }
    rectSolid(S, B.x0, B.x1, B.z0, B.z1, "building", [D.x - 1.2, D.x + 1.2]);
}
function lab(G, GL, T, S) {
    const B = LAB, x0 = B.x - B.w / 2, x1 = B.x + B.w / 2, z0 = B.z - B.d / 2, z1 = B.z + B.d / 2;
    G.box(x0, x1, 0, B.h, z0, z1, COL.lab);
    G.box(x0 - 0.3, x1 + 0.3, B.h, B.h + 0.5, z0 - 0.3, z1 + 0.3, COL.lab2);
    for (let y = 2.2; y < B.h - 1; y += 3) GL.box(x1 + 0.01, x1 + 0.05, y, y + 0.6, z0 + 2, z1 - 2, COL.glassDark);    // slit windows toward the lawn
    G.box(x1 + 0.01, x1 + 0.06, 0, 2.6, B.door.z - 1.1, B.door.z + 1.1, COL.dark);                                   // the badge door (shut)
    G.box(x1 + 0.06, x1 + 0.1, 1.2, 1.5, B.door.z + 1.3, B.door.z + 1.6, "#ff5252");                                    // the badge reader's light
    T.face([x1 + 0.12, 3.0, B.door.z + 3], [x1 + 0.12, 3.0, B.door.z - 3], [x1 + 0.12, 4.4, B.door.z - 3], [x1 + 0.12, 4.4, B.door.z + 3], uvOf("lab"));
    // the hedge + its gate (the gate stays shut: the lab's badge gate)
    const gx = B.gate.x, hz0 = z0 - 1, hz1 = z1 + 1;
    G.box(gx - 0.6, gx + 0.6, 0, 1.6, hz0, B.gate.z - 1.6, COL.hedge, 0.1); G.box(gx - 0.6, gx + 0.6, 0, 1.6, B.gate.z + 1.6, hz1, COL.hedge, 0.1);
    G.box(gx - 0.6, x0, 0, 1.6, hz0 - 1.2, hz0, COL.hedge, 0.1); G.box(gx - 0.6, x0, 0, 1.6, hz1, hz1 + 1.2, COL.hedge, 0.1);
    for (const z of [B.gate.z - 1.6, B.gate.z + 1.6]) G.box(gx - 0.15, gx + 0.15, 0, 2.0, z - 0.15, z + 0.15, COL.dark);
    for (let z = B.gate.z - 1.4; z < B.gate.z + 1.5; z += 0.28) G.box(gx - 0.03, gx + 0.03, 0.1, 1.8, z - 0.03, z + 0.03, COL.metal);
    rectSolid(S, x0, x1, z0, z1, "building");
    rectSolid(S, gx - 0.6, gx + 0.6, hz0, hz1, "rail");
}
function sculpture(G, S) {
    const P = SCULPT;
    G.prim("cyl12", P.x, 0, P.z, 0, 2.4, P.plinth, 2.4, COL.stone);
    G.prim("cyl12", P.x, P.plinth, P.z, 0, 2.6, 0.18, 2.6, COL.stoneDark);
    G.prim("ico1", P.x, P.plinth + 0.18 + P.r * 0.92, P.z, 0.3, P.r * 0.86, P.r * 0.98, P.r * 0.86, COL.orange, 0.12);
    G.stick(P.x, P.plinth + P.r * 1.9, P.z, P.x + 0.2, P.plinth + P.r * 2.15, P.z + 0.1, 0.16, COL.trunk);
    G.prim("ico0", P.x + 1.2, P.plinth + P.r * 2.05, P.z + 0.3, 0.6, 1.5, 0.22, 0.7, COL.leaf, 0, [0.2, -0.5]);
    S.solid.push([P.x, P.z, 2.6, "building"]);
}
function monument(G, T, S) {
    const M = MONUMENT, z = M.z;
    G.box(M.x - M.w / 2 - 0.4, M.x + M.w / 2 + 0.4, 0, M.base, z - 0.9, z + 0.9, COL.stoneDark);
    G.box(M.x - M.w / 2, M.x + M.w / 2, M.base, M.base + M.h, z - 0.5, z + 0.5, COL.stone);
    T.face([M.x - M.w / 2 + 0.3, M.base + 0.3, z + 0.52], [M.x + M.w / 2 - 0.3, M.base + 0.3, z + 0.52], [M.x + M.w / 2 - 0.3, M.base + M.h - 0.3, z + 0.52], [M.x - M.w / 2 + 0.3, M.base + M.h - 0.3, z + 0.52], uvOf("mon"));
    T.face([M.x + M.w / 2 - 0.3, M.base + 0.3, z - 0.52], [M.x - M.w / 2 + 0.3, M.base + 0.3, z - 0.52], [M.x - M.w / 2 + 0.3, M.base + M.h - 0.3, z - 0.52], [M.x + M.w / 2 - 0.3, M.base + M.h - 0.3, z - 0.52], uvOf("mon"));
    for (let i = 0; i < 9; i++) G.prim("ico0", M.x - M.w / 2 + 0.6 + i * (M.w - 1.2) / 8, 0, z + 1.4, i, 0.55, 0.5, 0.45, i % 2 ? COL.hedge : COL.leaf2, 0.1);
    rectSolid(S, M.x - M.w / 2, M.x + M.w / 2, z - 0.6, z + 0.6, "building");
}
function booth(G, GL, T, S) {
    const B = BOOTH, x0 = B.x - B.w / 2, x1 = B.x + B.w / 2, z0 = B.z - B.d / 2, z1 = B.z + B.d / 2;
    G.box(x0, x1, 0, 1.0, z0, z1, COL.booth);
    GL.box(x0 + 0.05, x1 - 0.05, 1.0, B.h - 0.35, z0 + 0.05, z1 - 0.05, COL.glass);
    G.box(x0 - 0.5, x1 + 0.5, B.h - 0.35, B.h, z0 - 0.5, z1 + 0.5, COL.white2);
    G.box(x0 - 0.5, x1 + 0.5, B.h - 0.35, B.h - 0.15, z0 - 0.5, z1 + 0.5, COL.orange);
    T.face([x0 - 0.3, B.h + 0.02, z1 + 0.52], [x1 + 0.3, B.h + 0.02, z1 + 0.52], [x1 + 0.3, B.h + 1.0, z1 + 0.52], [x0 - 0.3, B.h + 1.0, z1 + 0.52], uvOf("sec"));
    G.box(x0 - 0.3, x1 + 0.3, B.h, B.h + 1.04, z1 + 0.38, z1 + 0.5, COL.dark);
    S.solid.push([B.x, B.z, 1.5, "building"]);
}
function plots(G, T, S) {
    for (const P of PLOTS) {
        const x0 = P.x - P.w / 2, x1 = P.x + P.w / 2, z0 = P.z - P.d / 2, z1 = P.z + P.d / 2;
        G.box(x0, x1, 0, 0.08, z0, z1, COL.stone);
        G.box(x0 + 0.3, x1 - 0.3, 0.08, 0.09, z0 + 0.3, z1 - 0.3, COL.paving2);
        G.box(P.door.x - 2, P.door.x + 2, 0, 0.12, P.door.z - 1, P.door.z + 1.5, COL.paving);           // the door's step (where a company's door goes)
        // the blank sign frame by the walk
        const sx = P.x, sz = z1 + 2.2;
        for (const dx of [-1.9, 1.9]) G.box(sx + dx - 0.08, sx + dx + 0.08, 0, 2.6, sz - 0.08, sz + 0.08, COL.dark);
        G.box(sx - 2.0, sx + 2.0, 1.2, 2.6, sz - 0.06, sz + 0.06, COL.white);
        T.face([sx - 1.85, 1.3, sz + 0.08], [sx + 1.85, 1.3, sz + 0.08], [sx + 1.85, 2.5, sz + 0.08], [sx - 1.85, 2.5, sz + 0.08], uvOf("plot"));
        S.solid.push([sx - 1.9, sz, 0.12, "pole"], [sx + 1.9, sz, 0.12, "pole"]);
    }
}
/** The staff's parked cars in the stalls (a seeded ~half; the middle stalls by the walk stay free for visitors). */
function carsModel(S) {
    const G = new Geo(91), rnd = mulberry(91), PAINT = ["#e53935", "#1e88e5", "#fdd835", "#ffffff", "#424242", "#90a4ae", "#43a047", "#ff8a3d", "#5e35b1", "#212121"];
    for (let x = LOT.x0 + 4 + LOT.stallW / 2; x < LOT.x1 - 4; x += LOT.stallW) {
        if (Math.abs(x) < 12 || rnd() > 0.55) continue;
        const z = (LOT.stallZ0 + LOT.stallZ1) / 2 + 0.6, c = PAINT[Math.floor(rnd() * PAINT.length)], tall = rnd() < 0.3;
        G.box(x - 0.9, x + 0.9, 0.32, 0.95, z - 2.15, z + 2.15, c, 0.05);
        G.box(x - 0.78, x + 0.78, 0.95, tall ? 1.75 : 1.45, z - 1.0 + (tall ? 0.6 : 0), z + 1.15, c, 0.05);
        G.box(x - 0.8, x + 0.8, 1.02, tall ? 1.6 : 1.36, z - 0.95 + (tall ? 0.6 : 0), z + 1.2, COL.glassDark);
        for (const [dx, dz] of [[-0.9, -1.35], [0.9, -1.35], [-0.9, 1.35], [0.9, 1.35]]) G.prim("cyl", x + dx * 0.92, 0, z + dz, 0, 0.36, 0.22, 0.36, COL.wheel, 0, [0, Math.PI / 2]);
        S.solid.push([x, z - 1.3, 1.0, "car"], [x, z + 1.3, 1.0, "car"]);
    }
    return G;
}
function truckModel() {
    const G = new Geo(77), T = new Geo(78), x = TRUCK.x, z = TRUCK.z, r = TRUCK.rot;
    const c = Math.cos(r), s = Math.sin(r), at = (u, v) => [x + u * c + v * s, z - u * s + v * c];
    // a box truck: cab + body + a serving hatch with an awning, along its local +v
    const body = at(0, -0.6), cab = at(0, 2.4);
    G.rbox(body[0], 0.55, body[1], r, 2.3, 2.4, 4.2, COL.truck);
    G.rbox(body[0], 2.95, body[1], r, 2.36, 0.12, 4.26, COL.truck2);
    G.rbox(cab[0], 0.55, cab[1], r, 2.2, 1.6, 1.6, COL.truck2);
    const ws = at(0, 3.2); G.rbox(ws[0], 1.35, ws[1], r, 1.9, 0.7, 0.06, COL.glassDark);
    for (const [u, v] of [[-1.05, 1.9], [1.05, 1.9], [-1.05, -1.6], [1.05, -1.6]]) { const p = at(u, v); G.prim("cyl", p[0], 0.0, p[1], r, 0.42, 0.28, 0.42, COL.wheel, 0, [0, Math.PI / 2]); }
    const hatch = at(1.16, -0.6); G.rbox(hatch[0], 1.25, hatch[1], r, 0.05, 1.0, 2.6, COL.dark);
    const awn = at(1.6, -0.6); G.rbox(awn[0], 2.3, awn[1], r, 1.0, 0.08, 2.9, COL.orange, 0, null);
    // the name on both sides
    const nameAt = (u, flip) => { const a = at(u, -2.4), b = at(u, 1.2); const y0 = 1.65, y1 = 2.75; return flip ? [[b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]]] : [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]; };
    const f1 = nameAt(1.17, false), f2 = nameAt(-1.17, true), uv = uvOf("truck");
    T.face(f1[0], f1[1], f1[2], f1[3], uv); T.face(f2[0], f2[1], f2[2], f2[3], uv);
    return { G, T };
}

let BUILT = null;
export function buildPark() {
    if (BUILT) return BUILT;
    const rnd = mulberry(2745);
    const G = new Geo(2745), GL = new Geo(5), T = new Geo(6), S = { solid: [], benches: [], lamps: [] };
    ground(G, T, GL, S, rnd); visitorCentre(G, GL, T, S); keynoteHall(G, GL, T, S); rind(G, GL, T, S); atrium(G, GL, T, S);
    cafe(G, GL, T, S, rnd); lab(G, GL, T, S); greenhouse(G, GL, T, S); sculpture(G, S); monument(G, T, S); booth(G, GL, T, S); plots(G, T, S);
    const group = new THREE.Group(); group.name = "KumquatPark";
    const mesh = (name, geo, mat, cast = false) => { const m = new THREE.Mesh(geo.geometry(), mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
    const flat = o => Object.assign(new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, flatShading: true, roughness: 0.9 }, o)), { name: o.name });
    mesh("CampusStatic", G, seeThrough(flat({ name: "CampusStatic", side: THREE.DoubleSide })), true);
    glassUv(GL);
    // (the same kind of material as the signs — a picture + a night picture, one-sided —, so the glass brings no shader of its own)
    mesh("CampusGlass", GL, Object.assign(new THREE.MeshStandardMaterial({ map: panes(0), roughness: 0.3, metalness: 0.05, color: new THREE.Color(1.35, 1.35, 1.35), emissive: "#ffd59a", emissiveMap: panes(1), emissiveIntensity: 0.0 }), { name: "CampusGlass" }));
    const signMat = Object.assign(new THREE.MeshStandardMaterial({ map: atlas(), roughness: 0.7, emissive: "#ffffff", emissiveMap: atlas(), emissiveIntensity: 0.0 }), { name: "CampusSigns" });
    mesh("CampusSigns", T, signMat);
    mesh("CampusCars", carsModel(S), flat({ name: "CampusCars" }), true);
    const tr = truckModel();
    const truck = mesh("CampusTruck", tr.G, flat({ name: "CampusTruck" }), true);
    const tsign = mesh("CampusTruckSign", tr.T, signMat);
    truck.visible = tsign.visible = false;
    BUILT = { group, lamps: S.lamps, solid: S.solid, benches: S.benches, tris: { static: G.tris, glass: GL.tris, signs: T.tris, truck: tr.G.tris + tr.T.tris, cars: group.getObjectByName("CampusCars").geometry.attributes.position.count / 3 } };
    return BUILT;
}
export { uvOf, atlas };
