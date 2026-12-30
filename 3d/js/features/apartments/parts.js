// features/apartments/parts.js — the inside of the building in pieces, made from code: the lobby, one floor's hallway, the elevator's cab. Only what a page
// needs to DRAW them: nothing here asks the wallet, the phone, the police or the relay, so Story Mode's own page builds the same rooms from the same
// numbers (own(x) = whatever frees geometry and materials there: a Room, a makeSet). Every piece is a group in ONE set of coordinates: the shaft stands
// behind z = −4, the lobby and the hallway in front of it, so a ride only swaps what is on the other side of the doors.
//   → { g: Group, cols: [{ id, x0, x1, z0, z1 }], bounds, … }
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { LETTERS, FRONT, UNITS, HOUSE, PENTHOUSE } from "./data.js";

export const SHAFT = { hw: 1.2, z0: -6.15, z1: -4.0, h: 2.6, door: 0.95, doorH: 2.15 };
export const LOBBY = { x0: -6.5, x1: 6.5, z0: -4, z1: 5, h: 3.5 };
export const HALL = { x0: -12, x1: 12, z0: -4, z1: -1.1, h: 2.65 };
const DARK = "#141210";

/** Boxes and panes into one mesh with their colors on the corners; `walls: true` = the camera stops at it. */
function pot() {
    const L = [], C = new THREE.Color(), put = (g, c) => { const n = g.index ? g.toNonIndexed() : g, k = n.attributes.position.count, a = new Float32Array(k * 3); C.set(c); for (let i = 0; i < k; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; } n.setAttribute("color", new THREE.BufferAttribute(a, 3)); n.deleteAttribute("uv"); L.push(n); };
    return {
        box(c, w, h, d, x, y, z, ry = 0, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); put(g, c); },
        pane(c, w, h, x, y, z, ry = 0, rx = 0) { const g = new THREE.PlaneGeometry(w, h); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); put(g, c); },
        can(c, r0, r1, h, x, y, z, n = 12) { const g = new THREE.CylinderGeometry(r1, r0, h, n); g.translate(x, y, z); put(g, c); },
        ball(c, r, x, y, z) { const g = new THREE.SphereGeometry(r, 10, 7); g.translate(x, y, z); put(g, c); },
        mesh(own, { walls = false, rough = 0.85, metal = 0, glow = 0 } = {}) {
            if (!L.length) return new THREE.Group();
            const m = own(glow ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal }));
            const o = new THREE.Mesh(own(mergeGeometries(L, false)), m); o.receiveShadow = !glow; o.userData.fadeOk = !walls; if (walls) o.userData.wallLike = true; o.matrixAutoUpdate = false; o.updateMatrix(); return o;
        },
    };
}
/** A drawn plane: draw(g, w, h) in pixels. */
export function plate(own, w, h, px, draw, { lit = true } = {}) {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.max(4, Math.round(px * h / w)); const g = c.getContext("2d"), t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const o = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(lit ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }) : new THREE.MeshBasicMaterial({ map: t }))); o.userData.keepClear = true;
    o.userData.redraw = d => { g.clearRect(0, 0, c.width, c.height); (d || draw)(g, c.width, c.height); t.needsUpdate = true; }; o.userData.redraw(); return o;
}
const text = (g, s, x, y, px, c, font = "Fredoka, Arial, sans-serif", w = 700) => { g.fillStyle = c; g.font = `${w} ${px}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, x, y); };
/** The wall the shaft is in, with the hole for the doors, and the brass around it (the lobby's and every hallway's). */
function shaftWall(W, T, { x0, x1, z0, h }, wall) {
    const { door: a, doorH: b } = SHAFT;
    W.box(wall, -a - x0, h, 0.16, (x0 - a) / 2, h / 2, z0 - 0.08); W.box(wall, x1 - a, h, 0.16, (x1 + a) / 2, h / 2, z0 - 0.08); W.box(wall, a * 2, h - b, 0.16, 0, (h + b) / 2, z0 - 0.08);
    for (const s of [-1, 1]) T.box("#B8923F", 0.12, b + 0.12, 0.26, s * (a + 0.06), (b + 0.12) / 2, z0 - 0.02); T.box("#B8923F", a * 2 + 0.24, 0.12, 0.26, 0, b + 0.06, z0 - 0.02);
}
const shaftCols = (x0, x1) => [-1, 1].flatMap(s => [[SHAFT.door, -4.3, -3.98], [SHAFT.hw, -9, -4.3]].map(([e, z0, z1], i) => ({ id: "shaft" + s + i, x0: s < 0 ? x0 - 1 : e, x1: s < 0 ? -e : x1 + 1, z0, z1 })));

/** The lobby: checkered floor, wood to the shoulder, the mailboxes, a bench, the super's desk and his key board. → { spots } too. mail: true: the mailboxes are a group of their own (.mail), somebody wants to push them aside. */
export function buildLobby(own, { units = [], mail = false } = {}) {
    const g = new THREE.Group(); g.name = "AptLobby"; const { x0, x1, z0, z1, h } = LOBBY, W = pot(), T = pot(), F = pot(), G = pot();
    const cream = "#EADFC8", wood = "#6E4630", woodD = "#54331F", brass = "#B8923F";
    F.box("#E9E2D2", x1 - x0, 0.08, z1 - z0, 0, -0.04, (z0 + z1) / 2); for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) F.pane("#2F4B43", 1, 1, x0 + 0.5 + i, 0.004, z0 + 0.5 + j, 0, -Math.PI / 2);
    F.box("#7C2430", 1.9, 0.014, z1 - z0 - 0.6, 0, 0.012, (z0 + z1) / 2 + 0.2); for (const s of [-1, 1]) F.box(brass, 0.06, 0.018, z1 - z0 - 0.6, s * 0.88, 0.013, (z0 + z1) / 2 + 0.2);
    shaftWall(W, T, LOBBY, cream); W.box(cream, 0.16, h, z1 - z0, x0 - 0.08, h / 2, (z0 + z1) / 2); W.box(cream, 0.16, h, z1 - z0, x1 + 0.08, h / 2, (z0 + z1) / 2);
    for (const s of [-1, 1]) W.box(cream, x1 - 1.0, h, 0.16, s * (1.0 + x1) / 2, h / 2, z1 + 0.08); W.box(cream, 2.0, h - 2.5, 0.16, 0, (h + 2.5) / 2, z1 + 0.08); W.box("#F4EDDD", x1 - x0 + 0.3, 0.1, z1 - z0 + 0.3, 0, h + 0.05, (z0 + z1) / 2);
    // wood to the shoulder, a rail, a crown
    const run = (c, y0, y1, t) => { const hh = y1 - y0, y = (y0 + y1) / 2; for (const s of [-1, 1]) { T.box(c, x1 - 1.1, hh, t, s * (x1 + 1.1) / 2, y, z0 + t / 2); T.box(c, t, hh, z1 - z0, s * (x1 - t / 2), y, (z0 + z1) / 2); T.box(c, x1 - 1.1, hh, t, s * (x1 + 1.1) / 2, y, z1 - t / 2); } };
    run(wood, 0, 1.25, 0.05); run(woodD, 0, 0.18, 0.08); run(woodD, 1.25, 1.33, 0.1); run("#D8CBAF", h - 0.22, h - 0.02, 0.12);
    // the street door: brass and glass, daylight in it
    T.box(brass, 2.2, 0.14, 0.24, 0, 2.5, z1 + 0.04); for (const s of [-1, 1]) T.box(brass, 0.12, 2.5, 0.24, s * 1.04, 1.25, z1 + 0.04); T.box(brass, 0.1, 2.4, 0.12, 0, 1.2, z1 + 0.08); T.box(brass, 2.0, 0.4, 0.1, 0, 0.2, z1 + 0.08); for (const s of [-1, 1]) { T.box(brass, 0.05, 0.6, 0.12, s * 0.14, 1.2, z1); G.pane("#CFE3EC", 0.92, 1.95, s * 0.5, 1.4, z1 + 0.07, Math.PI); }
    // the mailboxes on the left wall: one little brass door each
    const mx = x0 + 0.1, mz = -0.4, cols = 14, rows = 12; const M = mail ? pot() : T; M.box(woodD, 0.14, 1.72, cols * 0.2 + 0.24, mx, 1.42, mz); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { M.box((r + c * 3) % 17 === 0 ? "#D7B768" : "#C09A46", 0.05, 0.12, 0.175, mx + 0.08, 0.7 + r * 0.131, mz - (cols - 1) * 0.1 + c * 0.2); if ((r * 5 + c * 7) % 13 === 0) M.box("#F6F1E4", 0.07, 0.03, 0.12, mx + 0.12, 0.74 + r * 0.131, mz - (cols - 1) * 0.1 + c * 0.2, 0, 0.3); }
    const ms = plate(own, 1.5, 0.26, 512, (q, w, hh) => { q.fillStyle = "#2F4B43"; q.fillRect(0, 0, w, hh); text(q, "MAIL", w / 2, hh / 2, hh * 0.62, "#F3E3B4"); }); ms.position.set(mx + 0.09, 2.47, mz); ms.rotation.y = Math.PI / 2; g.add(ms);
    // the super's desk, his lamp, his board of keys
    const dx = 4.6, dz = -1.6; T.box(wood, 2.4, 1.05, 0.7, dx, 0.53, dz); T.box(woodD, 2.6, 0.07, 0.86, dx, 1.09, dz); T.box("#F6F1E4", 0.42, 0.03, 0.3, dx - 0.4, 1.14, dz + 0.08, 0.2); T.can("#2F6B4F", 0.2, 0.12, 0.16, dx + 0.85, 1.55, dz); T.can(brass, 0.03, 0.03, 0.4, dx + 0.85, 1.3, dz, 6); T.can("#F2EDE2", 0.05, 0.05, 0.12, dx + 0.1, 1.18, dz - 0.1, 8);
    T.box(woodD, 1.9, 1.15, 0.06, dx, 2.0, z0 + 0.06); for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) if ((r * 7 + c * 4) % 5) { T.box(brass, 0.035, 0.12, 0.03, dx - 0.8 + c * 0.2, 2.4 - r * 0.2, z0 + 0.11); T.box(["#C0392B", "#2E86AB", "#E3B23C", "#5B8C5A"][(r + c) % 4], 0.07, 0.07, 0.02, dx - 0.8 + c * 0.2, 2.32 - r * 0.2, z0 + 0.11); }
    // a bench nobody sits on, a rubber plant, an umbrella stand, lamps
    T.box("#8A2F3B", 1.8, 0.16, 0.6, -5.6, 0.5, 3.3, Math.PI / 2); T.box("#8A2F3B", 1.8, 0.6, 0.14, -5.95, 0.85, 3.3, Math.PI / 2); for (const s of [-1, 1]) T.box(woodD, 0.5, 0.42, 0.1, -5.6, 0.21, 3.3 + s * 0.8);
    for (const [px, pz] of [[-2.6, -3.4], [5.7, 4.1]]) { T.can("#A65A3A", 0.24, 0.32, 0.5, px, 0.25, pz); T.can("#5B4632", 0.04, 0.03, 0.9, px, 0.9, pz, 6); for (let k = 0; k < 7; k++) { const a = k * 0.9, r = 0.28; T.box(k % 2 ? "#3F7A45" : "#4F8F52", 0.62, 0.03, 0.2, px + Math.cos(a) * r, 0.95 + k * 0.11, pz + Math.sin(a) * r, -a, 0.55); } }
    for (const [lx, lz] of [[-3.2, 0.8], [3.2, 0.8]]) { T.can(brass, 0.02, 0.02, 0.5, lx, h - 0.25, lz, 6); G.ball("#FFE9B8", 0.2, lx, h - 0.6, lz); T.can(brass, 0.22, 0.1, 0.08, lx, h - 0.42, lz); }
    const nm = plate(own, 2.6, 0.5, 768, (q, w, hh) => { q.fillStyle = "#1B4A35"; q.fillRect(0, 0, w, hh); q.strokeStyle = "#C9A24A"; q.lineWidth = 10; q.strokeRect(10, 10, w - 20, hh - 20); text(q, HOUSE.name, w / 2, hh * 0.52, hh * 0.44, "#F3E3B4"); }); nm.position.set(-3.8, 2.35, z0 + 0.02); g.add(nm);
    const no = plate(own, 1.0, 0.72, 512, (q, w, hh) => { q.fillStyle = "#FBF8F0"; q.fillRect(0, 0, w, hh); text(q, "NO BALL PLAYING", w / 2, hh * 0.24, hh * 0.15, "#7C2430"); text(q, "NO RUNNING", w / 2, hh * 0.46, hh * 0.15, "#7C2430"); text(q, "NO STANDING (SIT)", w / 2, hh * 0.68, hh * 0.15, "#7C2430"); text(q, "the board", w / 2, hh * 0.88, hh * 0.11, "#5A5148"); }); no.position.set(2.05, 1.95, z0 + 0.02); g.add(no);
    g.add(F.mesh(own, { walls: true, rough: 0.55 }), W.mesh(own, { walls: true }), T.mesh(own), G.mesh(own, { glow: 1 }));
    const boxes = mail ? new THREE.Group() : null; if (boxes) { boxes.add(M.mesh(own)); g.add(boxes); }
    return { g, mail: boxes, bounds: { x0: x0 + 0.35, x1: x1 - 0.35, z0: SHAFT.z0 + 0.45, z1: z1 - 0.3 }, h,
        cols: [...shaftCols(x0, x1), { id: "desk", x0: dx - 1.3, x1: dx + 1.3, z0: dz - 0.42, z1: dz + 0.42 }, { id: "bench", x0: -6.4, x1: -5.25, z0: 2.4, z1: 4.2 }, { id: "p1", x0: -2.9, x1: -2.3, z0: -3.7, z1: -3.1 }, { id: "p2", x0: 5.4, x1: 6.1, z0: 3.8, z1: 4.5 }],
        spots: { door: { x: 0, z: z1 - 0.5 }, mail: { x: mx + 0.8, z: mz }, super: { x: dx, z: dz - 0.85 }, desk: { x: dx, z: dz + 0.95 }, lift: { x: 0, z: z0 + 0.85 } } };
}

/** Where a floor's doors are: the front six (A–F) on the Parkway's side, the back six (G–M) either side of the elevator. ry = the way the door looks. */
export const DOORS = LETTERS.map((_, i) => (i < FRONT ? { unit: i + 1, x: -10 + i * 4, z: HALL.z1, side: 1 } : { unit: i + 1, x: [-10.2, -6.8, -3.4, 3.4, 6.8, 10.2][i - FRONT], z: HALL.z0, side: -1 }));
export const CLOSET = { x: HALL.x0, z: -2.55 };          // the door without a number, at the hallway's end
const DOORC = ["#4B2F24", "#5A2A2A", "#2F4B43", "#33415C", "#6B4A2B"], MATC = ["#8C6B45", "#6B7F5E", "#8A3B3B", "#4F5D75", "#B08B4F"];
const dice = s => { let x = (s * 2654435761) >>> 0; return () => ((x = (Math.imul(x ^ (x >>> 15), 2246822519) + 1013904223) >>> 0) / 4294967296); };
/** What stands along the back wall between the doors: every floor its own three. (own numbers only: the same floor looks the same tomorrow) */
const THINGS = [
    (T, x, z) => { T.can("#3E4A5A", 0.15, 0.18, 0.55, x, 0.28, z, 10); [["#B23A48", -0.05, 0.1], ["#2F6B4F", 0.05, -0.12], ["#E3B23C", 0, 0.05]].forEach(([c, d, r]) => { T.box(c, 0.05, 0.8, 0.05, x + d, 0.62, z, 0, r); T.box("#2B2B2B", 0.12, 0.04, 0.04, x + d - r * 0.4, 1.02, z); }); },
    (T, x, z) => { T.box("#4A5D8A", 0.72, 0.42, 0.42, x, 0.62, z); T.box("#37476B", 0.4, 0.34, 0.44, x - 0.18, 0.92, z, 0, 0.3); T.box("#C8CDD4", 0.05, 0.62, 0.05, x + 0.48, 0.82, z, 0, -0.5); T.box("#C8CDD4", 0.6, 0.05, 0.4, x, 0.32, z); for (const e of [-1, 1]) for (const f of [-1, 1]) T.can("#2B2B2B", 0.11, 0.11, 0.05, x + e * 0.27, 0.11, z + f * 0.18, 10); T.ball("#F4E3C3", 0.1, x + 0.05, 0.88, z); },
    (T, x, z, w) => { for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; T.box("#C9A24A", 0.05, 0.15, 0.03, x + Math.cos(a) * 0.3, 1.62 + Math.sin(a) * 0.3, w + 0.05, 0, a + 0.6); T.ball("#D7B768", 0.045, x + Math.cos(a) * 0.3, 1.62 + Math.sin(a) * 0.3, w + 0.06); } T.box("#7C2430", 0.26, 0.1, 0.04, x, 1.32, w + 0.07, 0, 0.12); },
    (T, x, z) => { T.box("#7B4F30", 1.1, 0.08, 0.36, x, 0.46, z); for (const e of [-1, 1]) T.box("#5E3B22", 0.08, 0.44, 0.34, x + e * 0.48, 0.22, z); T.box("#E9E4D6", 0.36, 0.14, 0.28, x - 0.22, 0.57, z, 0.15); T.box("#D8D0BE", 0.34, 0.06, 0.27, x - 0.2, 0.67, z, -0.1); T.box("#3B7D57", 0.2, 0.26, 0.12, x + 0.3, 0.63, z); },
    (T, x, z) => { T.box("#B9BEC4", 0.44, 0.62, 0.36, x, 0.56, z); T.box("#8A9098", 0.5, 0.04, 0.42, x, 0.88, z); T.box("#D26A3A", 0.18, 0.4, 0.08, x - 0.08, 1.0, z, 0, 0.2); T.box("#6FA05A", 0.1, 0.34, 0.1, x + 0.1, 1.02, z, 0, -0.2); for (const e of [-1, 1]) T.can("#2B2B2B", 0.12, 0.12, 0.05, x + e * 0.18, 0.12, z + 0.1, 10); T.box("#8A9098", 0.05, 0.5, 0.05, x + 0.3, 1.02, z, 0, -0.35); },
    (T, x, z, w) => { T.box("#8C6A35", 0.86, 0.7, 0.05, x, 1.62, w + 0.03); T.box("#DCE6EC", 0.72, 0.56, 0.06, x, 1.62, w + 0.035); T.ball("#7F8A99", 0.15, x, 1.58, w + 0.06); T.ball("#6C7787", 0.085, x + 0.1, 1.74, w + 0.07); T.box("#E09A3E", 0.07, 0.03, 0.05, x + 0.2, 1.73, w + 0.1); T.box("#B8923F", 0.3, 0.07, 0.03, x, 1.22, w + 0.05); },
    (T, x, z, w) => { T.can("#C62828", 0.09, 0.09, 0.42, x, 1.12, w + 0.12, 10); T.can("#1E1E1E", 0.03, 0.05, 0.1, x, 1.38, w + 0.12, 8); T.box("#1E1E1E", 0.03, 0.3, 0.03, x + 0.11, 1.2, w + 0.12, 0, 0.2); T.box("#F6F1E4", 0.32, 0.2, 0.02, x, 1.68, w + 0.03); T.box("#C62828", 0.26, 0.05, 0.025, x, 1.71, w + 0.035); },
    (T, x, z) => { T.box("#E07B39", 0.7, 0.05, 0.05, x, 0.52, z, 0, 0.35); T.box("#E07B39", 0.05, 0.4, 0.05, x - 0.18, 0.6, z); T.box("#2B2B2B", 0.22, 0.06, 0.12, x - 0.2, 0.82, z); T.box("#C8CDD4", 0.05, 0.5, 0.05, x + 0.3, 0.68, z, 0, 0.15); T.box("#2B2B2B", 0.05, 0.05, 0.4, x + 0.27, 0.94, z); for (const e of [-0.36, 0.36]) { T.box("#222", 0.5, 0.05, 0.05, x + e, 0.28, z); T.box("#222", 0.05, 0.5, 0.05, x + e, 0.28, z); T.box("#222", 0.36, 0.05, 0.05, x + e, 0.28, z, 0, Math.PI / 4); T.box("#222", 0.36, 0.05, 0.05, x + e, 0.28, z, 0, -Math.PI / 4); } },
];
/** The door of somebody's flat, dressed: marks[unit] = { sale } a sign hangs on it · { held } the Council's notice · { mine, color, by } hers: its paint and what she
 *  put next to it (features/decor's "door" and "porch" choices). */
function dress(T, G, d, m, sheet) {
    const s = d.side, z = d.z - s * 0.02, f = z - s * 0.06, out = d.z - s * 0.34, o = d.x + s * 0.86, by = m.by;
    if (m.sale) sheet(d, 0, 0.56, 0.4, 1.34); if (m.held) sheet(d, 1, 0.5, 0.64, 1.28);
    if (!m.mine) return; T.box("#F48FB1", 0.86, 0.03, 0.5, d.x, 0.026, d.z - s * 0.44); T.box("#FFFFFF", 0.7, 0.034, 0.05, d.x, 0.027, d.z - s * 0.44);
    if (by === "mat") { T.box("#C9A06A", 0.9, 0.045, 0.54, d.x, 0.03, d.z - s * 0.45); for (const e of [-0.12, 0.02, 0.14]) T.box("#5B3A22", 0.62, 0.05, 0.05, d.x, 0.031, d.z - s * (0.45 + e)); }
    if (by === "baskets") for (const e of [0, 1]) { const x = o + (e ? 0.36 * s : 0); T.can("#A65A3A", 0.13, 0.18, 0.28, x, 0.14, out, 9); for (let k = 0; k < 5; k++) T.ball(["#EC407A", "#F48FB1", "#AB47BC", "#4F8F52", "#EC407A"][k], 0.1, x + Math.cos(k * 1.3) * 0.12, 0.38 + (k % 3) * 0.07, out + Math.sin(k * 1.3) * 0.1); }
    if (by === "rockers") { T.box("#8A5A34", 0.46, 0.06, 0.42, o, 0.42, out); T.box("#8A5A34", 0.46, 0.6, 0.05, o, 0.74, d.z - s * 0.14); for (const e of [-1, 1]) { T.box("#6E4630", 0.05, 0.4, 0.05, o + e * 0.19, 0.22, out); T.box("#6E4630", 0.05, 0.05, 0.6, o + e * 0.2, 0.03, out); } T.box("#F8BBD0", 0.4, 0.07, 0.38, o, 0.48, out); }
    if (by === "lights") { const L = []; for (let k = 0; k <= 9; k++) L.push([d.x - 0.56, 0.2 + k * 0.215], [d.x + 0.56, 0.2 + k * 0.215]); for (let k = 0; k < 6; k++) L.push([d.x - 0.46 + k * 0.184, 2.26]); L.forEach(([x, y], k) => G.ball(["#FFE28A", "#FF9FC2", "#9FE0FF", "#C2F0A0"][k % 4], 0.034, x, y, f)); }
    if (by === "balloons") for (let k = 0; k < 15; k++) { const a = Math.PI * k / 14, x = d.x - Math.cos(a) * 0.72, y = 0.5 + Math.sin(a) * 1.78; T.ball(["#EC407A", "#FFD54F", "#4FC3F7", "#AED581", "#BA68C8"][k % 5], 0.13, x, y, f - s * 0.06); }
}
/** One floor's hallway (floor = a number, or "PH": one door). marks: { unit: … } what dress() hangs on a door. */
export function buildHall(own, floor, marks = null) {
    const g = new THREE.Group(), ph = floor === PENTHOUSE.label; g.name = "AptHall" + floor; const { x0, x1, z0, z1, h } = HALL, W = pot(), T = pot(), F = pot(), G = pot(), R = dice(ph ? 77 : floor * 31 + 5), mid = (z0 + z1) / 2;
    const paper = ph ? "#2E3B4E" : ["#E6D9BC", "#D8DFD0", "#E5D3CB", "#D5DCE4"][floor % 4], dado = ph ? "#1C2430" : ["#7A5A3A", "#51685A", "#83524C", "#4F6076"][floor % 4], rug = ph ? "#151B26" : ["#7C2430", "#2F5B4C", "#5B3A6B", "#28486B"][floor % 4], brass = "#B8923F";
    F.box("#B79C78", x1 - x0, 0.08, z1 - z0, 0, -0.04, mid); F.box(rug, x1 - x0, 0.014, 1.7, 0, 0.01, mid); for (const s of [-1, 1]) F.box("#D7B768", x1 - x0, 0.017, 0.06, 0, 0.011, mid + s * 0.76); for (let x = x0 + 1; x < x1; x += 2) F.box("#D7B768", 0.28, 0.017, 0.28, x, 0.011, mid, Math.PI / 4);
    shaftWall(W, T, HALL, paper); W.box(paper, x1 - x0, h, 0.16, 0, h / 2, z1 + 0.08); W.box(paper, 0.16, h, z1 - z0, x0 - 0.08, h / 2, mid); W.box(paper, 0.16, h, z1 - z0, x1 + 0.08, h / 2, mid); W.box("#EFE8DA", x1 - x0 + 0.3, 0.1, z1 - z0 + 0.3, 0, h + 0.05, mid);
    // wood to the hip + a rail, between the doors
    const at = ph ? [{ unit: 1, x: 0, z: z1, side: 1 }] : DOORS, gaps = (list, a, b) => { const o = []; let p = a; for (const x of list) { if (x - 0.62 > p) o.push([p, x - 0.62]); p = x + 0.62; } if (b > p) o.push([p, b]); return o; };
    const strip = (a, b, z, s) => { const w = b - a, x = (a + b) / 2; T.box(dado, w, 0.95, 0.03, x, 0.475, z - s * 0.015); T.box("#F1E9D8", w, 0.05, 0.06, x, 0.97, z - s * 0.03); };
    for (const [a, b] of gaps(at.filter(d => d.side > 0).map(d => d.x), x0, x1)) strip(a, b, z1, 1); const bk = at.filter(d => d.side < 0).map(d => d.x); for (const [a, b] of [...gaps(bk.filter(x => x < 0), x0, -1.07), ...gaps(bk.filter(x => x > 0), 1.07, x1)]) strip(a, b, z0, -1);
    // the doors: a frame, the leaf, a knob, a peephole, the number; a mat here, an umbrella there
    const M = [], C = document.createElement("canvas"); C.width = 512; C.height = 512; const q = C.getContext("2d");
    // (the lower half of the same sheet: FOR SALE, and the Council's notice)
    const DR = [[0, 200, 252, 180], [256, 200, 220, 282]]; { q.fillStyle = "#FBF8F0"; q.fillRect(0, 200, 252, 180); q.strokeStyle = "#C2185B"; q.lineWidth = 12; q.strokeRect(8, 208, 236, 164); text(q, "FOR SALE", 126, 262, 46, "#C2185B"); text(q, "see the realtor", 126, 312, 27, "#5A5148"); text(q, "or just knock", 126, 344, 27, "#5A5148"); q.fillStyle = "#FFF8E1"; q.fillRect(256, 200, 220, 282); q.fillStyle = "#455A64"; q.fillRect(256, 200, 220, 46); text(q, "TOWN COUNCIL", 366, 224, 23, "#FFFFFF"); text(q, "SEIZED", 366, 300, 48, "#B71C1C"); text(q, "Municipal", 366, 362, 26, "#37474F"); text(q, "Kugel Storage", 366, 394, 26, "#37474F"); }
    const sheet = (d, i, w, hh, y) => { const s = d.side, [a, b, c, e] = DR[i], n = new THREE.PlaneGeometry(w, hh), uv = n.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (a + uv.getX(k) * c) / 512, 1 - (b + (1 - uv.getY(k)) * e) / 512); if (s > 0) n.rotateY(Math.PI); n.translate(d.x, y, d.z - s * 0.085); M.push(n); };
    at.forEach((d, i) => {
        const s = d.side, z = d.z - s * 0.02, mk = (marks && marks[d.unit]) || {}, col0 = DOORC[Math.floor(R() * DOORC.length)], col = ph ? "#0F1319" : mk.color || col0, wd = ph ? 0.75 : 0.46;
        for (const e of [-1, 1]) T.box("#F1E9D8", 0.12, 2.16, 0.1, d.x + e * (wd + 0.07), 1.08, z); T.box("#F1E9D8", wd * 2 + 0.26, 0.12, 0.1, d.x, 2.16, z); T.box(col, wd * 2, 2.1, 0.06, d.x, 1.05, z);
        for (const [py, ph2] of [[0.55, 0.62], [1.5, 0.72]]) T.box(new THREE.Color(col).multiplyScalar(0.8), wd * 1.35, ph2, 0.075, d.x, py, z);
        T.ball(brass, 0.045, d.x + 0.34 * s, 1.02, z - s * 0.08); T.can("#222", 0.02, 0.02, 0.02, d.x, 1.72, z - s * 0.05, 6);
        T.box("#E8E2D3", 0.035, 0.15, 0.04, d.x + s * -(wd + 0.07), 1.55, z - s * 0.06, 0, 0.35);          // (the mezuzah: on the right as she goes in)
        if (ph) return;
        // the number: one drawn sheet for the floor, a little plane a door
        const cx = (i % 4) * 128, cy = Math.floor(i / 4) * 64; q.fillStyle = "#B8923F"; q.fillRect(cx, cy, 128, 64); q.fillStyle = "#1E1A15"; q.fillRect(cx + 4, cy + 4, 120, 56); text(q, floor + LETTERS[d.unit - 1], cx + 64, cy + 34, 44, "#F3E3B4");
        const n = new THREE.PlaneGeometry(0.3, 0.15), uv = n.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (cx + uv.getX(k) * 128) / 512, 1 - (cy + (1 - uv.getY(k)) * 64) / 512); if (s > 0) n.rotateY(Math.PI); n.translate(d.x, 1.88, z - s * 0.045); M.push(n);
        dress(T, G, d, mk, sheet);
        const r = R(), mz = d.z - s * 0.42; if (r < 0.75 && !mk.mine) F.box(MATC[Math.floor(R() * MATC.length)], 0.78, 0.022, 0.44, d.x, 0.022, mz);
        const w = R(), ox = d.x + (R() < 0.5 ? -1 : 1) * 0.82; if (mk.mine || mk.sale) return; if (w < 0.13) { T.can("#4A5568", 0.1, 0.12, 0.5, ox, 0.25, d.z - s * 0.2, 8); T.box("#B23A48", 0.05, 0.75, 0.05, ox, 0.5, d.z - s * 0.2, 0, 0.12); } else if (w < 0.24) { T.box("#E07B39", 0.6, 0.06, 0.14, ox, 0.1, d.z - s * 0.24); T.box("#4A5568", 0.04, 0.8, 0.04, ox + 0.26, 0.48, d.z - s * 0.24, 0, 0.12); } else if (w < 0.36) for (let k = 0; k < 3; k++) T.box(["#2B2B2B", "#6B4A2B", "#B23A48"][k], 0.11, 0.1, 0.28, ox - 0.16 + k * 0.17, 0.05, d.z - s * 0.24); else if (w < 0.44) T.box("#B08B5A", 0.42, 0.34, 0.34, ox, 0.17, d.z - s * 0.24, 0.2); else if (w < 0.52) { T.can("#A65A3A", 0.13, 0.17, 0.26, ox, 0.13, d.z - s * 0.24, 8); T.ball("#4F8F52", 0.2, ox, 0.42, d.z - s * 0.24); }
    });
    if (M.length) { const t = own(new THREE.CanvasTexture(C)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const o = new THREE.Mesh(own(mergeGeometries(M, false)), own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }))); o.name = "AptNumbers"; g.add(o); }
    // …and three things that are only on this floor, between the doors along the back
    const extra = []; if (!ph) { const o = THINGS.map((_, i) => i), xs = [-8.5, -5.1, 5.1, 8.5]; for (let k = o.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } xs.splice(Math.floor(R() * 4), 1); xs.forEach((x, k) => { THINGS[o[k]](T, x, z0 + 0.34, z0); if (![2, 5, 6].includes(o[k])) extra.push({ id: "thing" + k, x0: x - 0.42, x1: x + 0.42, z0: z0 - 0.1, z1: z0 + 0.52 }); }); }
    // the far end: a window and the radiator under it. The other end: a door without a number
    G.pane("#CFE3EC", 1.1, 1.3, x1 - 0.005, 1.55, mid, -Math.PI / 2); for (const e of [-1, 1]) T.box("#F1E9D8", 0.08, 1.5, 0.1, x1 - 0.03, 1.55, mid + e * 0.6); for (const y of [0.85, 1.55, 2.25]) T.box("#F1E9D8", 0.08, 0.08, 1.3, x1 - 0.03, y, mid); for (let k = 0; k < 7; k++) T.box("#DAD4C6", 0.16, 0.6, 0.08, x1 - 0.12, 0.36, mid - 0.45 + k * 0.15);
    if (!ph) { const c = CLOSET; for (const e of [-1, 1]) T.box("#F1E9D8", 0.1, 2.1, 0.1, x0 + 0.03, 1.05, c.z + e * 0.46); T.box("#F1E9D8", 0.1, 0.1, 1.02, x0 + 0.03, 2.1, c.z); T.box("#8B8578", 0.06, 2.05, 0.82, x0 + 0.02, 1.02, c.z); T.ball(brass, 0.04, x0 + 0.09, 1.0, c.z - 0.3); }
    for (const x of ph ? [-6, 0, 6] : [-9, -4.5, 0, 4.5, 9]) { G.can("#FFEFC9", 0.13, 0.19, 0.1, x, h - 0.1, mid); T.can(brass, 0.2, 0.2, 0.05, x, h - 0.03, mid); }
    g.add(F.mesh(own, { walls: true }), W.mesh(own, { walls: true }), T.mesh(own), G.mesh(own, { glow: 1 }));
    return { g, floor, h, doors: at, bounds: { x0: x0 + 0.35, x1: x1 - 0.35, z0: SHAFT.z0 + 0.45, z1: z1 - 0.3 }, cols: shaftCols(x0, x1).concat(extra) };
}

/** The elevator: the cab (wood, a brass rail, the panel), its two doors, the number over them inside and out.
 *  → { g, open(0..1), num(text, arrow), glow(0..1) } */
export function buildCab(own) {
    const g = new THREE.Group(); g.name = "AptCab"; const { hw, z0, z1, h, door: a, doorH: b } = SHAFT, W = pot(), T = pot(), G = pot(), mz = (z0 + z1) / 2, d = z1 - z0 - 0.2, zf = z1 - 0.2, brass = "#B8923F";
    // (panes that look inward: the lens of a ride stands behind the cab and sees through its back wall)
    W.pane("#8A2F3B", hw * 2, d, 0, 0.002, mz - 0.1, 0, -Math.PI / 2); W.pane("#E9DFC9", hw * 2, d, 0, h, mz - 0.1, 0, Math.PI / 2); W.pane("#7A4E33", d, h, -hw, h / 2, mz - 0.1, Math.PI / 2); W.pane("#7A4E33", d, h, hw, h / 2, mz - 0.1, -Math.PI / 2); W.pane("#7A4E33", hw * 2, h, 0, h / 2, z0, 0);
    for (const s of [-1, 1]) W.pane("#7A4E33", hw - a, h, s * (hw + a) / 2, h / 2, zf, Math.PI); W.pane("#7A4E33", a * 2, h - b, 0, (h + b) / 2, zf, Math.PI);
    for (const s of [-1, 1]) { T.box("#54331F", 0.03, h, 0.05, s * (hw - 0.01), h / 2, mz - 0.4); T.box("#54331F", 0.03, h, 0.05, s * (hw - 0.01), h / 2, mz + 0.4); T.box(brass, 0.05, 0.05, d - 0.3, s * (hw - 0.07), 0.95, mz - 0.1); }
    // what that lens sees to the left and the right of the cab on a wide screen: the cab's wood goes on, with its rail, and the notices nobody reads. Over it and under it: the shaft
    for (const s of [-1, 1]) { W.pane("#7A4E33", 8, h, s * (hw + 3.97), h / 2, z0 - 0.01, Math.PI); for (let k = 0; k < 9; k++) T.box("#54331F", 0.05, h, 0.03, s * (hw + 0.02 + k * 0.72), h / 2, z0 - 0.02); T.box(brass, 7.6, 0.06, 0.05, s * (hw + 3.9), 0.95, z0 - 0.06); T.box("#54331F", 7.8, 0.16, 0.03, s * (hw + 3.95), 0.08, z0 - 0.025); T.box("#54331F", 7.8, 0.1, 0.03, s * (hw + 3.95), h - 0.05, z0 - 0.025); }
    for (const [w, hh, x, y] of [[17.5, 6, 0, h + 2.99], [17.5, 6, 0, -3.01]]) W.pane(DARK, w, hh, x, y, z0 - 0.012, Math.PI);
    const cert = plate(own, 0.62, 0.8, 384, (q, w, hh) => { q.fillStyle = "#F4EBD2"; q.fillRect(0, 0, w, hh); q.strokeStyle = "#B8923F"; q.lineWidth = 16; q.strokeRect(8, 8, w - 16, hh - 16); text(q, "ELEVATOR", w / 2, hh * 0.17, hh * 0.09, "#2B1B0E"); text(q, "INSPECTED", w / 2, hh * 0.29, hh * 0.09, "#2B1B0E"); text(q, "1974", w / 2, hh * 0.5, hh * 0.18, "#7C2430"); text(q, "It passed.", w / 2, hh * 0.7, hh * 0.075, "#5A5148"); text(q, "Don't jump.", w / 2, hh * 0.82, hh * 0.075, "#5A5148"); });
    cert.position.set(hw + 0.66, 1.62, z0 - 0.05); cert.rotation.y = Math.PI; g.add(cert);
    const note = plate(own, 0.6, 0.46, 384, (q, w, hh) => { q.fillStyle = "#FFFFFF"; q.fillRect(0, 0, w, hh); text(q, "LOST:", w / 2, hh * 0.2, hh * 0.15, "#7C2430"); text(q, "one glove. Left.", w / 2, hh * 0.45, hh * 0.12, "#2B1B0E"); text(q, "FOUND: also one glove.", w / 2, hh * 0.64, hh * 0.1, "#2B1B0E"); text(q, "Also left.", w / 2, hh * 0.82, hh * 0.1, "#2B1B0E"); });
    note.position.set(-hw - 0.7, 1.66, z0 - 0.05); note.rotation.set(0, Math.PI, 0.04); g.add(note);
    // the panel by the doors: buttons in two rows
    T.box(brass, 0.24, 0.72, 0.03, a + 0.125, 1.22, zf - 0.02); for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) G.can(r === 0 && c ? "#E07B5A" : "#FFF1C9", 0.026, 0.026, 0.02, a + 0.075 + c * 0.1, 0.95 + r * 0.078, zf - 0.04, 8);
    G.pane("#FFF3D6", 1.1, 0.7, 0, h - 0.01, mz - 0.1, 0, Math.PI / 2);
    g.add(W.mesh(own), T.mesh(own), G.mesh(own, { glow: 1 }));
    const leafM = own(new THREE.MeshStandardMaterial({ color: "#C6A55A", roughness: 0.38, metalness: 0.35 })), leaves = [-1, 1].map(s => { const o = new THREE.Mesh(own(new THREE.BoxGeometry(a, b, 0.05)), leafM); o.position.set(s * a / 2, b / 2, z1 - 0.13); o.userData.fadeOk = false; g.add(o); return o; });
    // light through the crack while it passes a floor
    const slit = new THREE.Mesh(own(new THREE.PlaneGeometry(0.035, 0.5)), own(new THREE.MeshBasicMaterial({ color: "#FFF3D0", transparent: true, opacity: 0.9 }))); slit.rotation.y = Math.PI; slit.position.set(0, 1, z1 - 0.165); slit.visible = false; g.add(slit);
    const S = { t: "1", d: 0 }, face = (q, w, hh) => { q.fillStyle = "#1A1410"; q.fillRect(0, 0, w, hh); text(q, S.t, w * (S.d ? 0.6 : 0.5), hh * 0.54, hh * 0.72, "#FFB347", "'Courier New', monospace", 700); if (S.d) { q.fillStyle = "#FFB347"; q.beginPath(); const x = w * 0.24, y = hh / 2, r = hh * 0.2 * S.d; q.moveTo(x, y - r); q.lineTo(x + hh * 0.2, y + r * 0.8); q.lineTo(x - hh * 0.2, y + r * 0.8); q.fill(); } };
    const p1 = plate(own, 0.62, 0.3, 256, face, { lit: false }), p2 = new THREE.Mesh(p1.geometry, p1.material); p2.userData.keepClear = true; p1.position.set(0, b + 0.24, z1 + 0.02); p2.rotation.y = Math.PI; p2.position.set(0, b + 0.23, zf - 0.01); g.add(p1, p2);
    return { g, slit,
        open(k) { leaves.forEach((o, i) => { o.position.x = (i ? 1 : -1) * (a / 2 + k * (a - 0.07)); }); this.k = k; }, k: 0,
        num(t, dir = 0) { t = String(t); if (t === S.t && dir === S.d) return; S.t = t; S.d = dir; p1.userData.redraw(); },
        pass(k) { slit.visible = k >= 0 && k <= 1; slit.position.y = 2.0 - k * 1.8; } };
}
