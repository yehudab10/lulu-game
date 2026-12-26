// features/yacht/hull.js — 🛥️ the ship itself, built in code: one function, three lengths (decks.js › SHIPS), any colours. Everything that
// stands still is merged into one mesh a material (jerusalem/geo.js › Parts: town/detail.js leaves its small pieces out from far off, a cell
// at a time), so the whole ship is 6–7 draws: solid · shiny · glass · bulbs · teak · the rails' panes · the name.
// Frame: x = u (stern → bow), y up from the water, z = v (decks.js).
import { readBoth } from "../../core/twoway.js";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx } from "../../core/ctx.js";
import { Parts, nightK } from "../coney/kit.js";
import { SHIPS, halfAt, Y, POOL, HELM, PAD } from "./decks.js";

const _c = new THREE.Color(), _d = new THREE.Color();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export const PAINTS = {
    broker: { hull: "#F7F7F2", line: "#1E5A8A", house: "#FFFFFF", trim: "#C9A227", boot: "#8E2F2A" },
    lulu: { hull: "#FFFFFF", line: "#FF4FA3", house: "#FFFFFF", trim: "#FF4FA3", boot: "#7A1F4B" },
    neighbor: { hull: "#22314A", line: "#C9A227", house: "#F3EEE2", trim: "#C9A227", boot: "#5B100C" },
};

/** rows: [[x, y, z] …] lists of the same length → one smooth skin between them; col(i, j) → a colour. */
function skin(P, rows, col, look = "solid", flip = false) {
    const n = rows[0].length, pos = [], cl = [], idx = [];
    rows.forEach((r, i) => r.forEach((p, j) => { pos.push(p[0], p[1], p[2]); _c.set(typeof col === "function" ? col(i, j) : col); cl.push(_c.r, _c.g, _c.b); }));
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
    let g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3));
    g = g.toNonIndexed(); (P.lists[look] || (P.lists[look] = [])).push(g); P.tris += idx.length / 3;
    return g;
}
/** A flat plate with an outline of [u, v] points (and holes), its top at y; t thick: its rim + underside too. */
function plate(P, pts, y, t, hex, { holes = [], look = "solid", under = null, rim = null } = {}) {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], -p[1]))));
    const top = new THREE.ShapeGeometry(s); top.rotateX(-Math.PI / 2); top.translate(0, y, 0); if (hex) P.add(top, hex, look);
    if (!t) return;
    const bot = new THREE.ShapeGeometry(s); bot.rotateX(Math.PI / 2); bot.scale(1, 1, -1); bot.translate(0, y - t, 0); bot.computeVertexNormals(); { const N = bot.attributes.normal; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, -1, 0); if (bot.index) { const I = bot.index.array, p = bot.attributes.position; const ax = p.getX(I[1]) - p.getX(I[0]), az = p.getZ(I[1]) - p.getZ(I[0]), bx = p.getX(I[2]) - p.getX(I[0]), bz = p.getZ(I[2]) - p.getZ(I[0]); if (az * bx - ax * bz > 0) for (let i = 0; i < I.length; i += 3) { const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } } } P.add(bot, under || hex, under ? "bulb" : look);
    for (const loop of [pts, ...holes]) for (let i = 0; i < loop.length; i++) { const a = loop[i], b = loop[(i + 1) % loop.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 0.01) continue; const g = new THREE.PlaneGeometry(l, t); g.rotateY(Math.atan2(-dz, dx)); g.translate((a[0] + b[0]) / 2, y - t / 2, (a[1] + b[1]) / 2); const q = g.clone(); q.rotateY(0); const I = q.index.array; for (let k = 0; k < I.length; k += 3) { const z = I[k]; I[k] = I[k + 1]; I[k + 1] = z; } const N = q.attributes.normal; for (let k = 0; k < N.count; k++) N.setXYZ(k, -N.getX(k), 0, -N.getZ(k)); P.add(g, rim || hex); P.add(q, rim || hex); }
}
/** The outline of a deck house: straight sides, a round front. */
function plan(u0, u1, hw, r, n = 12) {
    const p = [[u0, -hw], [u1 - r, -hw]];
    for (let i = 1; i < n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; p.push([u1 - r + Math.cos(a) * r, Math.sin(a) * hw]); }
    p.push([u1 - r, hw], [u0, hw]);
    return p;
}
function house(P, u0, u1, hw, r, y0, y1, rake, hex, win) {
    const A = plan(u0, u1, hw, r), B = plan(u0, u1 - rake, hw - 0.12, r), at = (k, o = 0) => A.map((a, i) => { const x = a[0] + (B[i][0] - a[0]) * k, z = a[1] + (B[i][1] - a[1]) * k, m = Math.hypot(Math.max(0, x - (u1 - r)), z) || 1; return [x + (x > u1 - r ? (x - (u1 - r)) / m * o : 0), y0 + (y1 - y0) * k, z + z / m * o]; });
    skin(P, [at(0), at(1)], hex);
    if (win) { const k = y => (y - y0) / (y1 - y0), ym = (win[0] + win[1]) / 2; skin(P, [at(k(win[0]), 0.04), at(k(ym), 0.04), at(k(win[1]), 0.04)], i => ["#16303F", "#2B5C78", "#8FC3DC"][i], "glass");
        for (let u = u0 + 2.2; u < u1 - r - rake * 0.5; u += 2.6) for (const s of [-1, 1]) P.box(0.16, win[1] - win[0] + 0.06, 0.14, u, ym, s * (hw - 0.03), hex); }
    // the back wall
    P.box(0.14, y1 - y0, hw * 2, u0 + 0.07, (y0 + y1) / 2, 0, hex);
}
/** A gold anchor hanging from (x, y, z), 4.4 m of it. */
export function anchor(P, x, y, z, s = 1, hex = "#D9A92E") {
    const o = { look: "shiny" }, T = (g, dx, dy) => { g.scale(s, s, s); g.translate(x + dx, y + dy * s, z); P.add(g, hex, "shiny"); };
    P.cyl(0.15 * s, 0.2 * s, 3.5 * s, x, y - 2.1 * s, z, hex, 8, o); P.box(1.9 * s, 0.26 * s, 0.26 * s, x, y - 0.8 * s, z, hex, o);
    T(new THREE.TorusGeometry(0.34, 0.1, 6, 14), 0, -0.02); { const g = new THREE.TorusGeometry(1.5, 0.19, 7, 16, Math.PI); g.rotateZ(Math.PI); T(g, 0, -2.35); }
    for (const q of [-1, 1]) { const g = new THREE.ConeGeometry(0.42 * s, 0.95 * s, 4); g.rotateZ(-q * 0.35); g.translate(x + q * 1.5 * s, y - 2.15 * s, z); P.add(g, hex, "shiny"); }
}
/** Steps from (u0, y0) up to (u1, y1), v0 … v1, with side cheeks. */
function steps(P, u0, u1, v0, v1, y0, y1, hex = "#FFFFFF", tread = "#B98A55") {
    const n = Math.max(3, Math.round((y1 - y0) / 0.22)), du = (u1 - u0) / n, dy = (y1 - y0) / n, m = (v0 + v1) / 2, w = v1 - v0;
    for (let i = 0; i < n; i++) { const y = y0 + dy * (i + 1); P.box(du, 0.12, w, u0 + du * (i + 0.5), y - 0.08, m, hex); P.box(du * 0.92, 0.03, w - 0.1, u0 + du * (i + 0.5), y - 0.005, m, tread); }
    const L = Math.hypot(u1 - u0, y1 - y0), a = Math.atan2(y1 - y0, u1 - u0);
    for (const v of [v0 - 0.03, v1 + 0.03]) P.box(L, 0.34, 0.07, (u0 + u1) / 2, (y0 + y1) / 2 - 0.06, v, hex, { rz: a });
    return { L, a };
}
const PANES = [];
/** A rail along points [u, v] at deck height y: panes of glass, a bright bar on top, a post at every joint. */
function rail(P, pts, y, h = 0.98) {
    for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]], y0 = a[2] != null ? a[2] : y, y1 = b[2] != null ? b[2] : y, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.1)), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
        for (let k = 0; k <= n; k++) { const q = k / n; P.box(0.05, h, 0.05, a[0] + (b[0] - a[0]) * q, y0 + (y1 - y0) * q + h / 2, a[1] + (b[1] - a[1]) * q, "#E3E9EC", { look: "shiny" }); }
        P.box(Math.hypot(L, y1 - y0) + 0.05, 0.06, 0.09, (a[0] + b[0]) / 2, (y0 + y1) / 2 + h, (a[1] + b[1]) / 2, "#E9EEF0", { look: "shiny", rz: Math.atan2(y1 - y0, L), ry });
        const g = new THREE.BufferGeometry(), A = [a[0], y0 + 0.1, a[1]], B = [b[0], y1 + 0.1, b[1]], t = h - 0.18; g.setAttribute("position", new THREE.Float32BufferAttribute([...A, ...B, B[0], B[1] + t, B[2], ...A, B[0], B[1] + t, B[2], A[0], A[1] + t, A[2]], 3)); g.computeVertexNormals(); PANES.push(g);
    }
}
function tile() {
    const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d"), W = ["#C1925C", "#B98851", "#CB9E69", "#B4824C"];
    for (let k = 0; k < 8; k++) { g.fillStyle = W[(k * 3) % 4]; g.fillRect(0, k * 16, 128, 16); g.fillStyle = "rgba(255,235,200,.13)"; g.fillRect((k * 53) % 90, k * 16 + 5, 40, 2); g.fillStyle = "rgba(40,26,14,.72)"; g.fillRect(0, k * 16, 128, 1.6); g.fillRect((k * 47) % 128, k * 16, 1.6, 16); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** The materials a ship is made of (made for one visit; free() them). */
export function shipMats() {
    const hi = !ctx.gfx || ctx.gfx.tier !== "low", Std = o => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true }, o)), t = tile();
    return {
        solid: hi ? Std({ roughness: 0.42 }) : new THREE.MeshLambertMaterial({ vertexColors: true }),
        shiny: Std({ roughness: 0.25, metalness: 0.45 }),
        glass: Std({ roughness: 0.12, metalness: 0.35, emissive: new THREE.Color("#FFC46B"), emissiveIntensity: 0 }),
        bulb: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
        teak: new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: new THREE.Color("#FFB56B"), emissiveMap: t, emissiveIntensity: 0 }),
        pane: new THREE.MeshStandardMaterial({ color: "#CDEBF5", roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false }),
        water: new THREE.MeshStandardMaterial({ color: "#2FC3D6", roughness: 0.12, emissive: new THREE.Color("#1FB6CC"), emissiveIntensity: 0.12 }),
        free() { t.dispose(); for (const k of ["solid", "shiny", "glass", "bulb", "teak", "pane", "water"]) this[k].dispose(); },
    };
}
/** After dark: warm windows, the bulbs on, the pool lit from below. */
export function lights(M, k = nightK()) { M.glass.emissiveIntensity = 0.75 * k; M.teak.emissiveIntensity = 0.4 * k; const b = 0.62 + 0.75 * k; M.bulb.color.setRGB(b, b, b * 0.96); M.water.emissiveIntensity = 0.12 + 0.9 * k; }

/** The ship → a Group. S = one of SHIPS; o: { paint, name, M (shipMats), lite: only what's seen from far (the neighbor's, a small copy) } */
export function buildShip(S, o = {}) {
    const g = new THREE.Group(), P = new Parts(), C = PAINTS[o.paint] || PAINTS.broker, M = o.M || shipMats(), { L } = S, b0 = L - S.bow, lite = !!o.lite; PANES.length = 0;
    g.name = "Yacht_" + S.id; g.userData.S = S; g.userData.M = M;
    // ── the hull: a skin in bands (the red under the water line, white, the colour, a stripe, the cap) ──
    const sheer = u => 2.52 + 2.0 * Math.pow(clamp((u - (L - 36)) / 36, 0, 1), 1.7), ST = []; for (let u = 3.2; u < b0; u += 4) ST.push(u); for (let k = 0; k <= 14; k++) ST.push(b0 + S.bow * k / 14);
    const pt = (u, y, s) => { const top = sheer(u), n = clamp(y / top, -0.3, 1), k = clamp((u - b0) / S.bow, 0, 1); return [u - (1 - n) * 7 * Math.pow(k, 1.6), y, s * halfAt(S, u) * (1 - (1 - n) * (0.07 + 0.62 * k))]; };
    const band = (a, b, hex, look, n = 1) => { for (const s of [-1, 1]) { const rows = []; for (let i = 0; i <= n; i++) rows.push(ST.map(u => { const A = typeof a === "function" ? a(u) : a, B = typeof b === "function" ? b(u) : b; return pt(u, A + (B - A) * i / n, s); })); skin(P, rows, hex, look, s > 0 ? true : false); } };
    band(-0.5, 0.3, C.boot); band(0.3, 0.42, "#FFFFFF"); band(0.42, u => sheer(u) - 0.62, C.hull, "solid", 3); band(u => sheer(u) - 0.62, u => sheer(u) - 0.42, C.line); band(u => sheer(u) - 0.42, sheer, C.hull);
    for (const s of [-1, 1]) {          // the cap on top, and the inside of the wall round the foredeck
        skin(P, [ST.map(u => pt(u, sheer(u), s)), ST.map(u => { const p = pt(u, sheer(u), s); return [p[0] - 0.02, p[1], s * Math.max(0, Math.abs(p[2]) - 0.24)]; })], "#FFFFFF", "solid", s > 0);
        const F = ST.filter(u => u > L - 40); skin(P, [F.map(u => { const p = pt(u, sheer(u), s); return [p[0] - 0.02, p[1], s * Math.max(0, Math.abs(p[2]) - 0.24)]; }), F.map(u => { const p = pt(u, sheer(u), s); const q = pt(u, Y.main, s); return [q[0] - 0.02, Y.main, s * Math.max(0, Math.abs(q[2]) - 0.2)]; })], "#F2F2EC", "solid", s > 0);
        // portholes, and long dark windows amidships
        for (let u = 9; u < b0 - 12.5; u += (u > 24 && u < b0 - 12 ? 5.2 : 3.1)) { const long = u > 24 && u < b0 - 12, p = pt(u, 1.35, s), q = new THREE.CircleGeometry(0.34, 14); if (long) q.scale(4.6, 1, 1); if (s < 0) q.rotateY(Math.PI); q.translate(p[0], p[1], p[2] + s * 0.05); P.add(q, "#2A4F66", "glass"); const r = new THREE.TorusGeometry(0.36, 0.045, 4, 16); if (long) r.scale(4.45, 1, 1); r.translate(p[0], p[1], p[2] + s * 0.05); P.add(r, "#C9D3D6", "shiny"); }
        anchor(P, L - 12.5, sheer(L - 12.5) - 0.75, s * (halfAt(S, L - 12.5) + 0.3), 1.15);
        P.box(0.9, 0.5, 0.2, L - 12.5, sheer(L - 12.5) - 0.2, s * (halfAt(S, L - 12.5) * 0.97), "#37474F");
    }
    // the stern: the transom, the bathing platform, the two stairs up
    const wT = halfAt(S, 3.2); P.box(0.3, 1.9, 8.8, 3.9, 1.5, 0, C.hull); P.box(0.34, 0.16, 8.9, 3.9, 2.42, 0, "#FFFFFF"); for (const s of [-1, 1]) P.box(3.6, 2.1, 0.3, 4.9, 1.45, s * (wT - 0.16), C.hull);
    P.box(3.7, 0.5, 12.5, 1.5, 0.3, 0, "#FFFFFF"); P.box(3.8, 0.1, 12.6, 1.5, 0.12, 0, C.line);
    for (const s of [-1, 1]) steps(P, 2.9, 6.5, s < 0 ? -5.9 : 4.5, s < 0 ? -4.5 : 5.9, Y.swim, Y.main);
    // ── the houses, one on the other, each with its roof ──
    const H1 = L - 18, H2 = L - 22;
    house(P, 21, H1, 5.0, 4.6, Y.main, 5.0, 1.9, C.house, [3.05, 4.55]);
    { const pl = plan(18.8, H1 + 0.6, 5.6, 5.2); plate(P, pl, Y.upper - 0.01, 0.24, C.house, { holes: [[[18.95, 2.95], [20.4, 2.95], [20.4, 4.75], [18.95, 4.75]]], under: "#C9C3B4", rim: C.trim }); }
    house(P, 26.9, H2, 4.4, 4.2, Y.upper, 7.76, 2.2, C.house, [5.95, 7.3]);
    plate(P, plan(26.3, H2 + 0.7, 4.75, 4.6), Y.fly - 0.01, 0.24, C.house, { under: "#C9C3B4", rim: C.trim });
    // the glass doors of the saloon and of the suite above it
    for (const [u, y, w] of [[20.93, Y.main, 7.4], [26.83, Y.upper, 5.6]]) { for (let k = 0; k < 4; k++) { const d = new THREE.PlaneGeometry(w / 4 - 0.1, 2.15); d.rotateY(-Math.PI / 2); d.translate(u - 0.02, y + 1.1, (k - 1.5) * w / 4); P.add(d, k === 1 || k === 2 ? "#4E87A4" : "#2B5C78", "glass"); P.box(0.08, 2.3, 0.08, u - 0.03, y + 1.15, (k - 1.5) * w / 4 - w / 8, "#E3E9EC", { look: "shiny" }); } P.box(0.1, 0.12, w, u - 0.03, y + 2.28, 0, C.trim, { look: "shiny" }); for (const q of [-0.1, 0.1]) P.box(0.05, 0.5, 0.05, u - 0.08, y + 1.05, q, C.trim, { look: "shiny" }); }
    steps(P, 15.2, 20.4, 3.2, 4.5, Y.main, Y.upper); steps(P, 21.6, 26.9, -4.5, -3.2, Y.upper, Y.fly);
    // ── the top: the hard roof over the wheel, the arch, the domes, the flag ──
    for (const s of [-1, 1]) { P.box(0.34, 2.8, 0.2, 28.4, 9.35, s * 3.3, C.house, { rz: -0.22 }); P.box(0.26, 2.6, 0.18, 35.2, 9.3, s * 3.2, C.house, { rz: 0.34 }); }
    plate(P, plan(27.4, 36.4, 3.9, 3.4), 10.75, 0.22, C.house, { rim: C.trim, under: "#CFC6B2" });
    for (const s of [-1, 1]) P.box(0.5, 2.6, 0.24, 30.4, 11.9, s * 1.5, C.house, { rz: -0.3, rx: s * 0.16 }); P.box(1.3, 0.24, 3.0, 30.0, 13.1, 0, C.house);
    for (const s of [-1, 1]) { P.sphere(0.72, 32.6, 11.35, s * 1.7, "#FFFFFF", { seg: 12 }); P.cyl(0.45, 0.5, 0.3, 32.6, 10.85, s * 1.7, "#E3E9EC", 12); } P.box(0.2, 0.2, 2.4, 29.9, 13.5, 0, "#E3E9EC"); P.cyl(0.05, 0.08, 3.2, 29.7, 14.7, 0, "#ECEFF1", 6); P.sphere(0.12, 29.7, 16.35, 0, "#FF5252", { look: "bulb", seg: 6 }); for (const s of [-1, 1]) P.cyl(0.02, 0.04, 3.4, 30.2, 14.6, s * 1.2, "#B0BEC5", 5);
    // the wheel's desk + its glass, the couch
    P.box(1.1, 1.05, 3.0, 34.5, Y.fly + 0.52, 0, "#FFFFFF"); P.box(1.0, 0.1, 3.1, 34.35, Y.fly + 1.08, 0, "#5D3A22", { rz: 0.24 }); P.box(0.06, 0.36, 0.7, 34.62, Y.fly + 1.35, -0.75, "#263238", { rz: 0.24 }); P.box(0.02, 0.28, 0.6, 34.58, Y.fly + 1.36, -0.75, "#4FC3F7", { rz: 0.24, look: "bulb" }); P.box(0.06, 0.36, 0.7, 34.62, Y.fly + 1.35, 0.85, "#263238", { rz: 0.24 }); P.box(0.02, 0.28, 0.6, 34.58, Y.fly + 1.36, 0.85, "#A5D6A7", { rz: 0.24, look: "bulb" });
    P.cyl(0.04, 0.05, 0.42, 34.0, Y.fly + 1.32, 1.35, "#B0BEC5", 6, { look: "shiny" }); P.sphere(0.09, 34.0, Y.fly + 1.55, 1.35, "#C62828", { seg: 8 });
    P.box(1.1, 0.42, 3.0, 28.7, Y.fly + 0.21, 2.15, "#FFFFFF"); P.box(1.05, 0.14, 2.9, 28.72, Y.fly + 0.48, 2.15, C.trim === "#C9A227" ? "#1E5A8A" : "#F8BBD0"); P.box(0.2, 0.5, 3.0, 28.2, Y.fly + 0.66, 2.15, "#FFFFFF");
    // ── the long ones: what else is there to put on a roof ──
    if (H2 > 50) { const hx = PAD.u, cx = PAD.chair.u, cz = PAD.chair.v; P.cyl(6.0 * 0.76, 4.56, 0.1, hx, Y.fly + 0.05, 0, "#546E7A", 28); { const r = new THREE.RingGeometry(3.7, 4.0, 32); r.rotateX(-Math.PI / 2); r.translate(hx, Y.fly + 0.12, 0); P.add(r, "#FFFFFF"); } for (const s of [-1, 1]) P.box(0.45, 0.02, 3.4, hx + s * 1.1, Y.fly + 0.12, 0, "#FFFFFF"); P.box(2.0, 0.02, 0.45, hx, Y.fly + 0.12, 0, "#FFFFFF");
        // (the lawn chair stood on the H, till somebody came who owns a helicopter)
        for (const s of [-0.3, 0.3]) P.box(0.05, 0.5, 0.05, cx + s, Y.fly + 0.25, cz, "#B0BEC5"); P.box(0.7, 0.06, 0.6, cx, Y.fly + 0.45, cz, "#66BB6A"); P.box(0.7, 0.7, 0.06, cx, Y.fly + 0.8, cz - 0.3, "#66BB6A", { rx: -0.2 }); }
    if (H2 > 80 && !o.child) { const t1 = H2 - 10, y = 10.5; house(P, 58, t1, 3.9, 3.8, Y.fly, y - 0.24, 1.9, C.house, [8.6, 9.9]); plate(P, plan(57.4, t1 + 0.6, 4.3, 4.1), y, 0.24, C.house, { under: "#C9C3B4", rim: C.trim }); const c = buildShip(SHIPS[0], { paint: o.paint, M, lite: true, child: true }); c.scale.setScalar(0.3); c.position.set(74, y + 0.55, 0); g.add(c); for (const q of [80, 90]) P.box(0.5, 0.8, 4.4, q, y + 0.4, 0, "#8D6E63"); }          // (a yacht on the yacht)
    // ── the main deck: the pool, the beds, the bar, the umbrella ──
    if (!lite) deck(P, C);
    // ── teak underfoot ──
    const T = [], tk = (pts, y, holes = []) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], -p[1])))); const q = new THREE.ShapeGeometry(s); q.rotateX(-Math.PI / 2); q.translate(0, y, 0); const uv = q.attributes.uv, p = q.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.6, p.getZ(i) / 1.05); T.push(q.toNonIndexed()); };
    const up = [], dn = []; for (const u of [4.0, 6.4, ...ST.filter(u => u > 6.4)]) { const w = Math.max(0.02, (u < 6.4 ? 4.4 : halfAt(S, u) * (1 - (1 - Y.main / sheer(u)) * (0.07 + 0.62 * clamp((u - b0) / S.bow, 0, 1))) - 0.16)), x = u - (1 - Y.main / sheer(u)) * 7 * Math.pow(clamp((u - b0) / S.bow, 0, 1), 1.6); up.push([x, -w]); dn.unshift([x, w]); }
    tk(up.concat(dn), Y.main); tk([[-0.25, -6.1], [3.2, -6.1], [3.2, 6.1], [-0.25, 6.1]], Y.swim - 0.02);
    tk([[19.0, -5.4], [26.9, -5.4], [26.9, 5.4], [19.0, 5.4]], Y.upper + 0.01, [[[18.99 + 0.01, 2.95], [20.4, 2.95], [20.4, 4.75], [19.0, 4.75]]]); tk([[26.4, -4.5], [35.6, -4.5], [35.6, 4.5], [26.4, 4.5]], Y.fly + 0.01);
    if (T.length) { const m = new THREE.Mesh(mergeGeometries(T), M.teak); for (const q of T) q.dispose(); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = "Yacht_teak"; g.add(m); }
    // ── rails ──
    const e = u => halfAt(S, u) - 0.2;
    if (!o.child) {
        for (const s of [-1, 1]) { const q = [6.6, 14, 21, 30, Math.min(b0, L - 32)].concat(L > 70 ? [b0 - 2] : []).filter((x, i, a) => !i || x > a[i - 1] + 1); rail(P, q.map(u => [u, s * e(u)]), Y.main + 0.1); rail(P, [[18.95, s * 5.35], [26.9, s * 5.35], [27.1, s * 4.6]], Y.upper); rail(P, [[26.6, s * 4.5], [35.4, s * 4.5]], Y.fly); }
        rail(P, [[4.05, -4.35], [4.05, 4.35]], Y.main); rail(P, [[18.95, -5.35], [18.95, 2.85], [20.4, 2.85]], Y.upper); rail(P, [[18.95, 4.85], [18.95, 5.35]], Y.upper); rail(P, [[26.6, -3.05], [26.6, 4.5]], Y.fly); rail(P, [[35.4, -4.5], [36.0, -2], [36.0, 1.65]], Y.fly, 1.15); rail(P, [[35.72, 3.1], [35.4, 4.5]], Y.fly, 1.15);
        rail(P, [[15.3, 3.1, Y.main], [20.3, 3.1, Y.upper]], 0, 0.9); rail(P, [[21.8, -3.1, Y.upper], [26.6, -3.1, Y.fly]], 0, 0.9);
        const G = mergeGeometries(PANES); for (const q of PANES) q.dispose(); PANES.length = 0; const m = new THREE.Mesh(G, M.pane); m.matrixAutoUpdate = false; m.renderOrder = 3; m.name = "Yacht_panes"; g.add(m); g.userData.panes = m;
    }
    // little lights: along the decks' edges, down the stairs, in the water by the platform
    if (!lite) { for (let u = 8; u < b0; u += 3.2) for (const s of [-1, 1]) P.sphere(0.07, u, Y.main + 0.24, s * (e(u) - 0.12), "#FFE9B0", { look: "bulb", seg: 4 }); for (let v = -5; v <= 5; v += 1.25) { P.sphere(0.06, 18.8, Y.upper - 0.14, v, "#FFE9B0", { look: "bulb", seg: 4 }); P.sphere(0.06, 26.3, Y.fly - 0.14, v * 0.85, "#FFE9B0", { look: "bulb", seg: 4 }); } P.box(0.05, 0.05, 10, 3.38, 0.7, 0, "#9BE7FF", { look: "bulb" }); }
    // the foredeck: pads to lie on, two winches, the hatch, the jackstaff
    { const f = H1 + 3.2; if (!o.child) { for (const s of [-1, 1]) { P.box(3.6, 0.34, 1.9, f + 1.2, Y.main + 0.17, s * 1.25, "#FFFFFF"); P.box(3.5, 0.12, 1.8, f + 1.2, Y.main + 0.4, s * 1.25, C.trim === "#C9A227" ? "#1E5A8A" : "#F8BBD0"); P.cyl(0.3, 0.36, 0.55, L - 10.4, Y.main + 0.28, s * 1.0, "#B0BEC5", 10, { look: "shiny" }); } P.box(1.1, 0.16, 1.1, L - 12.6, Y.main + 0.08, 0, "#ECEFF1"); } P.cyl(0.04, 0.06, 2.6, L - 1.4, sheer(L - 1.4) + 1.2, 0, "#ECEFF1", 6); }
    P.cyl(0.04, 0.06, 2.3, 5.6, Y.main + 1.0, -6.3, "#C9A227", 6, { rz: 0.5, look: "shiny" });          // (the flag's staff at the stern, her pennant)
    { const f = new THREE.PlaneGeometry(1.5, 0.8, 6, 1), p = f.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 4) * 0.12); f.rotateZ(-0.5); f.translate(4.2, Y.main + 1.45, -6.3); const b = f.clone(), I = b.index.array; for (let k = 0; k < I.length; k += 3) { const q = I[k]; I[k] = I[k + 1]; I[k + 1] = q; } P.add(f, C.line); P.add(b, C.line); }
    const out = P.build(g, M);
    for (const m of out) { if (m.material === M.glass || m.material === M.bulb) m.castShadow = false; if (lite) m.castShadow = false; if (o.child) m.matrixAutoUpdate = false; }
    if (!o.child && o.name) nameBoards(g, S, o.name, C, sheer, pt);
    return g;
}
function deck(P, C) {
    const y = Y.main, p = POOL, soft = C.trim === "#C9A227" ? "#1E5A8A" : "#F48FB1";
    // the pool: a white rim, blue tiles, a ladder nobody needs, and its sign
    for (const s of [-1, 1]) { P.box(p.w + 0.7, 0.42, 0.35, p.u, y + 0.21, p.v + s * (p.d / 2 + 0.17), "#FFFFFF"); P.box(0.35, 0.42, p.d, p.u + s * (p.w / 2 + 0.17), y + 0.21, p.v, "#FFFFFF"); }
    P.box(p.w, 0.05, p.d, p.u, y + 0.04, p.v, "#4DD0E1"); for (const s of [-0.22, 0.22]) { P.cyl(0.03, 0.03, 0.9, p.u + s, y + 0.75, -p.d / 2 - 0.05, "#ECEFF1", 6, { look: "shiny" }); P.cyl(0.03, 0.03, 0.4, p.u + s, y + 1.2, -p.d / 2 - 0.22, "#ECEFF1", 6, { rx: Math.PI / 2, look: "shiny" }); }
    // the sunbeds, with rolled towels
    for (const s of [-1, 1]) for (const k of [0, 1]) { const v = s * (2.35 + k * 1.75); P.box(2.0, 0.22, 1.2, 8.75, y + 0.3, v, "#FFFFFF"); P.box(1.95, 0.13, 1.12, 8.78, y + 0.46, v, soft); P.box(0.75, 0.12, 1.12, 8.05, y + 0.62, v, soft, { rz: -0.5 }); P.cyl(0.13, 0.13, 0.7, 9.5, y + 0.62, v, "#FFF8E1", 9, { rx: Math.PI / 2 }); for (const q of [7.95, 9.5]) P.box(0.08, 0.22, 1.0, q, y + 0.11, v, "#8D6E63"); }
    // the umbrella over them
    for (const s of [-1, 1]) { P.cyl(0.05, 0.05, 2.7, 7.4, y + 1.35, s * 3.2, "#F5F5F5", 7); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, q = new THREE.ConeGeometry(1.75, 0.62, 10, 1, true, a, Math.PI / 5); q.translate(7.4, y + 2.85, s * 3.2); P.add(q, k % 2 ? "#FFFFFF" : soft); } }
    // the bar
    P.box(1.1, 1.05, 2.0, 19.0, y + 0.52, -3.7, "#7B4B2A"); P.box(1.4, 0.08, 2.3, 18.95, y + 1.09, -3.7, "#FFF8E1", { look: "shiny" }); for (const v of [-4.4, -3.7, -3.0]) { P.cyl(0.22, 0.22, 0.1, 17.95, y + 0.75, v, soft, 10); P.cyl(0.04, 0.04, 0.72, 17.95, y + 0.36, v, "#CFD8DC", 6, { look: "shiny" }); P.cyl(0.18, 0.2, 0.04, 17.95, y + 0.03, v, "#CFD8DC", 9, { look: "shiny" }); }
    ["#C62828", "#2E7D32", "#F9A825", "#1565C0", "#8E24AA"].forEach((c, i) => { P.cyl(0.06, 0.07, 0.3, 19.15, y + 1.28, -4.4 + i * 0.32, c, 8); P.cyl(0.025, 0.03, 0.12, 19.15, y + 1.48, -4.4 + i * 0.32, c, 6); }); P.sphere(0.16, 18.7, y + 1.24, -2.85, "#FFB300", { seg: 8 }); P.sphere(0.12, 18.75, y + 1.2, -3.1, "#EF6C00", { seg: 8 });
    // the table upstairs, laid for eight
    const Y2 = Y.upper; P.box(2.6, 0.07, 1.3, 23.4, Y2 + 0.78, 2.4, "#8D5A33"); for (const q of [-1, 1]) P.cyl(0.1, 0.24, 0.75, 23.4 + q * 0.8, Y2 + 0.38, 2.4, "#CFD8DC", 9, { look: "shiny" }); for (const u of [22.55, 23.4, 24.25]) for (const s of [-1, 1]) { P.cyl(0.17, 0.17, 0.02, u, Y2 + 0.83, 2.4 + s * 0.38, "#FFFFFF", 12); P.cyl(0.035, 0.03, 0.15, u + 0.25, Y2 + 0.9, 2.4 + s * 0.3, "#B3E5FC", 7, { look: "shiny" }); }
    P.cyl(0.11, 0.08, 0.2, 23.4, Y2 + 0.92, 2.4, "#FFFFFF", 9); for (let k = 0; k < 6; k++) P.sphere(0.1, 23.4 + Math.cos(k) * 0.12, Y2 + 1.12 + (k % 2) * 0.07, 2.4 + Math.sin(k) * 0.12, ["#F06292", "#FFB74D", "#FFFFFF"][k % 3], { seg: 6 });
    // pots by the doors, life rings
    for (const v of [-5.0, 5.0]) { P.cyl(0.32, 0.24, 0.6, 20.3, y + 0.3, v * 0.995 + (v > 0 ? 0.1 : -0.1), "#455A64", 10); P.sphere(0.5, 20.3, y + 0.98, v, "#3E8E41", { seg: 8, sy: 1.15 }); }
    for (const s of [-1, 1]) { const t = new THREE.TorusGeometry(0.34, 0.1, 7, 16); t.translate(12.5, y + 0.62, s * 6.62); P.add(t, "#FF7043"); }
}
/** Her name, painted: across the stern, big on both bows. One small sheet, one draw. */
function nameBoards(g, S, name, C, sheer, pt) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, emissive: new THREE.Color("#FFFFFF"), emissiveMap: t, emissiveIntensity: 0.1 }), L = [];
    const put = (w, h, y0, y1, place) => { const q = new THREE.PlaneGeometry(w, h, 10, 1), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) ? 1 - y0 : 1 - y1); place(q); L.push(q); };
    put(7.6, 1.25, 0, 0.66, q => { q.rotateY(-Math.PI / 2); q.translate(3.72, 1.68, 0); }); put(4.6, 0.34, 0.7, 1, q => { q.rotateY(-Math.PI / 2); q.translate(3.72, 0.92, 0); });
    const u0 = S.L - S.bow - 11, len = 13; for (const s of [-1, 1]) put(len, 1.5, 0, 0.66, q => { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = u0 + len / 2 + p.getX(i) * s, y = sheer(u0 + len / 2) - 1.45 + p.getY(i), k = pt(u + 1.5, y, s); p.setXYZ(i, k[0], y, k[2] + s * 0.06); } q.computeVertexNormals(); });
    const m = new THREE.Mesh(mergeGeometries(L), mat); for (const q of L) q.dispose(); m.matrixAutoUpdate = false; m.name = "Yacht_name"; g.add(m); g.userData.nameMat = mat;
    g.userData.rename = (nm, port = "NEW YORK-ISH") => { const x = c.getContext("2d"); x.clearRect(0, 0, 1024, 256); x.textAlign = "center"; x.textBaseline = "middle"; const ink = C.hull === "#22314A" ? "#F3D37A" : C.line; let z = 150; do { x.font = `italic 800 ${z}px Fredoka, Georgia, serif`; z -= 6; } while (x.measureText(nm).width > 960 && z > 30); x.lineJoin = "round"; x.lineWidth = 10; x.strokeStyle = C.hull === "#22314A" ? "#16202F" : "#FFFFFF"; x.strokeText(nm, 512, 86); x.fillStyle = ink; x.fillText(nm, 512, 86); x.font = "700 54px Fredoka, Arial, sans-serif"; x.fillText(port, 512, 218); t.needsUpdate = true; };
    g.userData.rename(name); g.userData.freeName = () => { t.dispose(); mat.dispose(); };
}

/** The plank from the pier over its rail to the bathing platform, with ropes and a sign (decks.js: plank1 … 3). */
export function buildPlank(M, sign) {
    const g = new THREE.Group(), P = new Parts(); g.name = "Yacht_plank";
    steps(P, -8.7, -6.7, -0.66, 0.66, 0.02, 1.32, "#ECEFF1"); P.box(1.44, 0.12, 1.4, -6.0, 1.26, 0, "#ECEFF1"); P.box(1.4, 0.03, 1.2, -6.0, 1.325, 0, "#B98A55");
    { const L = Math.hypot(5.4, 0.72), a = -Math.atan2(0.72, 5.4); P.box(L, 0.1, 1.3, -2.6, 0.93, 0, "#ECEFF1", { rz: a }); for (let k = 0; k < 14; k++) P.box(0.3, 0.03, 1.16, -5.15 + k * 0.392, 1.31 - k * 0.0523, 0, k % 2 ? "#B98A55" : "#A87A47", { rz: a }); }
    for (const s of [-0.7, 0.7]) { const top = [[-8.6, 0.05], [-6.7, 1.32], [-5.3, 1.32], [-2.6, 0.95], [0, 0.6]]; top.forEach(([u, y]) => { P.cyl(0.03, 0.035, 0.95, u, y + 0.47, s, "#C9A227", 6, { look: "shiny" }); P.sphere(0.055, u, y + 0.97, s, "#C9A227", { look: "shiny", seg: 6 }); }); for (let i = 0; i < 4; i++) { const [a, b] = [top[i], top[i + 1]], c = new THREE.CatmullRomCurve3([new THREE.Vector3(a[0], a[1] + 0.9, s), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.76, s), new THREE.Vector3(b[0], b[1] + 0.9, s)]); P.add(new THREE.TubeGeometry(c, 6, 0.024, 4), "#F5F5F5"); } }
    P.cyl(0.05, 0.05, 1.9, -8.9, 0.95, -1.15, "#ECEFF1", 6); P.build(g, M);
    const c = document.createElement("canvas"); c.width = 512; c.height = 192; const x = c.getContext("2d"); x.fillStyle = "#1E5A8A"; x.fillRect(0, 0, 512, 192); x.strokeStyle = "#FFFFFF"; x.lineWidth = 9; x.strokeRect(9, 9, 494, 174); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#FFFFFF"; x.font = "800 62px Fredoka, Arial, sans-serif"; x.fillText(sign[0], 256, 76, 470); x.font = "600 34px Fredoka, Arial, sans-serif"; x.fillStyle = "#BFE3F7"; x.fillText(sign[1], 256, 138, 470);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const mt = readBoth(new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide, emissive: new THREE.Color("#FFFFFF"), emissiveMap: t, emissiveIntensity: 0.14 })), m = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.51), mt); m.rotation.y = -Math.PI / 2; m.position.set(-8.96, 1.72, -1.15); g.add(m);
    g.userData.free = () => { t.dispose(); mt.dispose(); };
    return g;
}
/** The dark under it on the water: a soft plate of shade, longer than the ship. */
export function shadowOf(S) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d"), d = g.createImageData(256, 64);
    for (let i = 0; i < 256; i++) for (let j = 0; j < 64; j++) { const u = i / 255 * (S.L + 12) - 6, v = (j / 63 - 0.5) * (S.w * 2 + 12), w = u < 0 || u > S.L ? 0 : halfAt(S, u) * 0.86, e = Math.max(0, Math.abs(v) - w, -u, u - S.L + 4), k = Math.max(0, 1 - e / 5.5); d.data[(j * 256 + i) * 4 + 3] = 165 * k * k; d.data[(j * 256 + i) * 4 + 2] = 28; d.data[(j * 256 + i) * 4 + 1] = 14; }
    g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c), q = new THREE.PlaneGeometry(S.L + 12, S.w * 2 + 12); q.rotateX(-Math.PI / 2); q.translate(S.L / 2, 0.1, 0);
    const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })); m.renderOrder = 1; m.name = "Yacht_shade"; m.userData.free = () => { t.dispose(); m.material.dispose(); };
    return m;
}
