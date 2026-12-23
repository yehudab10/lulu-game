// features/gallery/solids.js — 🗿 THE OBJECTS + THE FRAMES, modeled in code into ONE vertex-coloured mesh per room (make.js bakes them together: a room full of art is
// a few draws). `Geo` = a bag of triangles with a matrix stack. Local frame of a wall piece: its middle on the wall, +z out into the room, +y up. Of a floor piece:
// the floor under its middle, +z its front. SOLID[id](G, p, R) builds it still; MOVE[id] = the part of it that moves, made as a mesh of its own (kit.moving).
import * as THREE from "three";
import { rng } from "./paint.js";

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Matrix3(), _c = new THREE.Color();
const CACHE = new Map(), geo = (k, f) => { if (!CACHE.has(k)) { const g = f(); CACHE.set(k, g.index ? g.toNonIndexed() : g); } return CACHE.get(k); };
const BOX = () => geo("box", () => new THREE.BoxGeometry(1, 1, 1)), BALL = (a = 18, b = 12) => geo("ball" + a + "," + b, () => new THREE.SphereGeometry(0.5, a, b)), CYL = (n = 18, k = 1) => geo("cyl" + n + "," + k, () => new THREE.CylinderGeometry(0.5 * k, 0.5, 1, n)), RING = (t, n = 24) => geo("ring" + t + "," + n, () => new THREE.TorusGeometry(0.5, t, 8, n));
export class Geo {
    constructor() { this.pos = []; this.nor = []; this.col = []; this.rm = []; this.at = new THREE.Matrix4(); this.st = []; this.tris = 0; }
    push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { this.st.push(this.at.clone()); this.at.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s))); return this; }
    pop() { this.at = this.st.pop(); return this; }
    /** g (non-indexed) at (x, y, z) sized (w, h, d); shine: 0 matte … 1 polished metal. */
    add(g, c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, shine = 0, warp = null) {
        _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(w, h, d)).premultiply(this.at); _n.getNormalMatrix(_m); _c.set(c); const P = g.attributes.position, N = g.attributes.normal, p = new THREE.Vector3(), flip = _m.determinant() < 0;
        const V = []; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); if (warp) warp(p); V.push(p.x, p.y, p.z); }
        for (let i = 0; i < P.count; i++) {
            const j = flip ? i - (i % 3) + (2 - i % 3) : i; p.set(V[j * 3], V[j * 3 + 1], V[j * 3 + 2]).applyMatrix4(_m); this.pos.push(p.x, p.y, p.z);
            if (warp) { const t = j - (j % 3); const a = new THREE.Vector3(V[t * 3], V[t * 3 + 1], V[t * 3 + 2]), b = new THREE.Vector3(V[t * 3 + 3], V[t * 3 + 4], V[t * 3 + 5]), q = new THREE.Vector3(V[t * 3 + 6], V[t * 3 + 7], V[t * 3 + 8]); p.copy(b.sub(a).cross(q.sub(a))).lerp(new THREE.Vector3().fromBufferAttribute(N, j).multiplyScalar(p.length()), 0.6); } else p.fromBufferAttribute(N, j);
            p.applyMatrix3(_n).normalize(); this.nor.push(p.x, p.y, p.z); this.col.push(_c.r, _c.g, _c.b); this.rm.push(shine > 0.5 ? 0.28 : shine > 0 ? 0.5 : 0.82, shine > 0.5 ? 0.75 : 0);
        }
        this.tris += P.count / 3; return this;
    }
    box(c, x, y, z, w, h, d, o = {}) { return this.add(BOX(), c, x, y, z, w, h, d, o.rx, o.ry, o.rz, o.shine); }
    ball(c, x, y, z, w, h = w, d = w, o = {}) { return this.add(BALL(o.seg, o.seg ? Math.round(o.seg * 0.66) : undefined), c, x, y, z, w, h, d, o.rx, o.ry, o.rz, o.shine, o.warp); }
    /** A cylinder standing on y … y + h, d0 wide at the foot, k × that at the top. */
    cyl(c, x, y, z, d0, h, o = {}) { return this.add(CYL(o.seg || 18, o.k != null ? o.k : 1), c, x, y + (o.mid ? 0 : h / 2), z, d0, h, d0, o.rx, o.ry, o.rz, o.shine); }
    ring(c, x, y, z, d, t, o = {}) { return this.add(RING(Math.round(t / d * 100) / 100, o.seg), c, x, y, z, d, d, d, o.rx, o.ry, o.rz, o.shine); }
    /** A tube through points [[x, y, z], …]. */
    tube(c, pts, t, o = {}) { for (let i = 0; i + 1 < pts.length; i++) { const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]), l = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()), e = new THREE.Euler().setFromQuaternion(q); this.add(CYL(o.seg || 8, 1), c, mid.x, mid.y, mid.z, t, l + t * 0.4, t, e.x, e.y, e.z, o.shine); } return this; }
    geometry() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3)); g.setAttribute("aRM", new THREE.Float32BufferAttribute(this.rm, 2)); g.computeBoundingSphere(); return g; }
}

const WHITE = "#F4F2EE", INK = "#22222A", BRASS = "#C79A3A", GOLD = "#C9973A", GOLD2 = "#8F6420", OAK = "#9A6A3C", STEEL = "#9AA3A8", BRONZE = "#8A5E36";
/** A white plinth w × d, h high. */
export const plinth = (G, w, h, d) => { G.box("#EFEDE8", 0, h / 2, 0, w, h, d); G.box("#D9D6CF", 0, 0.02, 0, w + 0.01, 0.04, d + 0.01); };
/** How far a frame reaches past the picture on every side (metres). */
export const FRAME_W = { none: 0, thin: 0.022, white: 0.05, oak: 0.055, gold: 0.1, box: 0.05 };
/** The frame round a w × h picture (the picture itself lies at z = FRAME_Z[frame]). */
export const FRAME_Z = { none: 0.045, thin: 0.022, white: 0.026, oak: 0.028, gold: 0.034, box: 0.02 };
export function frame(G, kind, w, h) {
    const side = (c, t, z0, z1, o = 0, shine = 0) => { const z = (z0 + z1) / 2, d = z1 - z0; for (const s of [-1, 1]) { G.box(c, 0, s * (h / 2 + o + t / 2), z, w + (o + t) * 2, t, d, { shine }); G.box(c, s * (w / 2 + o + t / 2), 0, z, t, h + o * 2, d, { shine }); } };
    if (kind === "none") { G.box("#E9E4D8", 0, 0, 0.0215, w - 0.002, h - 0.002, 0.043); return; }
    if (kind === "thin") return side(INK, 0.022, 0, 0.036, 0, 0.3);
    if (kind === "white") { side("#FAF9F6", 0.05, 0, 0.042); return; }
    if (kind === "oak") { side(OAK, 0.045, 0, 0.05, 0.01); side("#C79A62", 0.01, 0, 0.036); return; }
    if (kind === "box") { side("#F5F3EE", 0.05, 0, 0.11); G.box("#E6DFCF", 0, 0, 0.008, w, h, 0.016); return; }
    side(GOLD2, 0.1, 0, 0.034, 0, 1); side(GOLD, 0.052, 0.02, 0.066, 0.02, 1); side("#E8C878", 0.013, 0.02, 0.05, 0.002, 1);
    for (const x of [-1, 1]) for (const y of [-1, 1]) { G.ball(GOLD, x * (w / 2 + 0.05), y * (h / 2 + 0.05), 0.055, 0.11, 0.11, 0.05, { seg: 10, shine: 1 }); G.ball("#E8C878", x * (w / 2 + 0.05), y * (h / 2 + 0.05), 0.078, 0.045, 0.045, 0.03, { seg: 8, shine: 1 }); }
    for (const y of [-1, 1]) G.ball(GOLD, 0, y * (h / 2 + 0.052), 0.055, 0.2, 0.08, 0.05, { seg: 10, shine: 1 }); for (const x of [-1, 1]) G.ball(GOLD, x * (w / 2 + 0.052), 0, 0.055, 0.08, 0.2, 0.05, { seg: 10, shine: 1 });
}
/** The little brass lamp over a picture. */
export function lamp(G, y, w) { const l = Math.min(0.5, w * 0.42); G.box(BRASS, 0, y + 0.02, 0.01, 0.07, 0.05, 0.02, { shine: 1 }); G.tube(BRASS, [[0, y + 0.02, 0.01], [0, y + 0.1, 0.07], [0, y + 0.115, 0.15]], 0.012, { shine: 1 }); G.add(CYL(12, 1), BRASS, 0, y + 0.108, 0.165, 0.045, l, 0.045, 0, 0, Math.PI / 2, 1); G.add(BOX(), "#FFF2CC", 0, y + 0.088, 0.162, l * 0.92, 0.006, 0.026); }

/** One folding chair: a seat, a back, crossed legs (open) or flat. */
function folding(G, c, open = 1, slim = 1) {
    const t = 0.022, q = c; if (open) { for (const s of [-1, 1]) { G.tube(STEEL, [[s * 0.2, 0.01, 0.2], [s * 0.2, 0.42, -0.06], [s * 0.2, 0.86, -0.2]], t, { shine: 1 }); G.tube(STEEL, [[s * 0.18, 0.01, -0.22], [s * 0.18, 0.44, 0.16]], t, { shine: 1 }); } G.tube(STEEL, [[-0.2, 0.2, 0.09], [0.2, 0.2, 0.09]], t * 0.8, { shine: 1 }); G.box(q, 0, 0.45, 0.02, 0.4, 0.03, 0.38); G.box(q, 0, 0.75, -0.165, 0.42, 0.2, 0.025, { rx: -0.35 }); return; }
    for (const s of [-1, 1]) { G.tube(STEEL, [[s * 0.2, 0, 0], [s * 0.2, 0.94, 0]], t, { shine: 1 }); G.tube(STEEL, [[s * 0.17, 0.02, 0.03], [s * 0.17, 0.6, 0.03]], t, { shine: 1 }); } G.box(q, 0, 0.44, 0.035 * slim, 0.36, 0.4, 0.026); G.box(q, 0, 0.8, 0.005, 0.42, 0.2, 0.025); G.tube(STEEL, [[-0.2, 0.93, 0], [0.2, 0.93, 0]], t, { shine: 1 });
}
function potato(G, y, s, R, c = "#B98A52") {
    const a = R() * 9, warp = p => { const k = 1 + 0.1 * Math.sin(p.x * 7 + a) * Math.cos(p.y * 6 + a) + 0.07 * Math.sin(p.z * 9 + p.y * 5 + a) + 0.05 * Math.cos(p.x * 13 - p.z * 8); p.multiplyScalar(k); }; G.ball(c, 0, y, 0, s, s * 0.76, s * 0.7, { seg: 26, rz: 0.22, warp });
    for (let i = 0; i < 15; i++) { const t = R() * 6.28, u = Math.acos(1 - 2 * R()), x = Math.sin(u) * Math.cos(t), yy = Math.cos(u), z = Math.sin(u) * Math.sin(t); G.ball(i % 3 ? "#8A5F33" : "#D9B077", x * s * 0.51, y + yy * s * 0.39 + x * s * 0.1, z * s * 0.365, s * (0.04 + R() * 0.045), s * 0.03, s * 0.035, { seg: 6 }); }
}
const spoon = (G, y, l, c = "#C9CED2") => { G.box(c, 0, y - l * 0.36, 0, l * 0.05, l * 0.66, l * 0.02, { shine: 1 }); G.ball(c, 0, y - l * 0.82, 0, l * 0.22, l * 0.34, l * 0.07, { seg: 12, shine: 1 }); };

export const SOLID = {
    paper(G, p, R) { let y = 0; for (let i = 0; y < p.h; i++) { const t = 0.035 + R() * 0.075, k = R(); G.box(k < 0.12 ? "#E8B23A" : k < 0.2 ? "#C96A5A" : k < 0.28 ? "#7FA3B5" : i % 2 ? "#F4F0E4" : "#E6E0D0", (R() - 0.5) * 0.05, y + t / 2, (R() - 0.5) * 0.05, 0.42 + R() * 0.07, t - 0.004, 0.52 + R() * 0.07, { ry: (R() - 0.5) * 0.3 }); if (R() < 0.2) G.box("#fff", 0.2, y + t / 2, 0.24, 0.16, 0.004, 0.14, { ry: R(), rz: 0.2 }); y += t; } G.box("#B3202E", 0.06, 0.19, 0.03, 0.44, 0.05, 0.54, { ry: 0.32 }); G.cyl("#F6F2E8", 0.05, y, 0.02, 0.085, 0.1); G.ring("#F6F2E8", 0.11, y + 0.05, 0.02, 0.06, 0.012, { seg: 12 }); },
    goose(G) {
        plinth(G, 0.5, 0.62, 0.5); const c = BRONZE, o = { shine: 1 }; G.push(0, 0.62, 0); for (const s of [-1, 1]) { G.cyl("#7A4E2A", s * 0.06, 0, 0.02, 0.022, 0.14, o); G.box("#7A4E2A", s * 0.06, 0.008, 0.06, 0.07, 0.016, 0.12, { ry: s * 0.2, shine: 1 }); }
        G.ball(c, 0, 0.27, -0.03, 0.27, 0.27, 0.46, { shine: 1, rx: -0.15 }); G.ball("#9A6B40", 0.115, 0.29, -0.06, 0.07, 0.19, 0.36, { shine: 1, rx: -0.2 }); G.ball("#9A6B40", -0.115, 0.29, -0.06, 0.07, 0.19, 0.36, { shine: 1, rx: -0.2 }); G.ball(c, 0, 0.36, -0.27, 0.12, 0.07, 0.16, { shine: 1, rx: 0.6 });
        // the neck turns back: she has heard something
        G.tube(c, [[0, 0.33, 0.13], [0, 0.46, 0.19], [0.01, 0.6, 0.17], [0.03, 0.7, 0.13]], 0.085, { seg: 12, shine: 1 }); G.ball(c, 0.045, 0.745, 0.12, 0.115, 0.11, 0.15, { shine: 1, ry: 1.1 }); G.ball("#C98A3A", 0.13, 0.73, 0.085, 0.13, 0.04, 0.06, { shine: 1, ry: 0.35 }); G.ball(INK, 0.085, 0.765, 0.165, 0.018, 0.018, 0.018, { seg: 6 }); G.ball(INK, 0.05, 0.765, 0.06, 0.018, 0.018, 0.018, { seg: 6 }); G.box("#3A2A20", 0.077, 0.785, 0.17, 0.045, 0.008, 0.01, { ry: 1.1, rz: 0.3 }); G.pop();
    },
    shoe(G) {
        plinth(G, 0.4, 1.05, 0.4); G.push(0, 1.05, 0, 0, 0.6, 0); const c = "#2A1C20"; G.box("#5A3A24", 0, 0.012, 0.02, 0.1, 0.024, 0.29); G.box("#3A2418", 0, 0.012, -0.095, 0.09, 0.05, 0.07); G.ball(c, 0, 0.055, 0.09, 0.115, 0.085, 0.2, { shine: 0.4 }); G.ball(c, 0, 0.07, -0.05, 0.105, 0.13, 0.2, { shine: 0.4 }); G.ring(c, 0, 0.125, -0.06, 0.085, 0.018, { rx: Math.PI / 2, shine: 0.4 }); G.cyl("#120C0E", 0, 0.105, -0.06, 0.075, 0.022); for (let i = 0; i < 4; i++) G.box("#D8CBB0", 0, 0.1 + i * 0.006, 0.055 - i * 0.022, 0.06, 0.006, 0.006, { ry: i % 2 ? 0.3 : -0.3 });
        for (let i = 0; i < 9; i++) { const a = i * 2.4; G.ball("#A3163F", Math.cos(a) * 0.05, 0.085 + Math.sin(a * 2) * 0.025, 0.08 + Math.sin(a) * 0.07, 0.03, 0.014, 0.026, { seg: 6, shine: 0.4 }); } G.ball("#A3163F", 0.03, 0.003, 0.17, 0.12, 0.008, 0.08, { seg: 12, shine: 0.4 }); G.box("#F2D34A", -0.11, 0.05, 0.1, 0.004, 0.09, 0.06, { ry: 0.3, rx: -0.2 }); G.pop();
    },
    label(G, p) { G.box("#FFFFFF", 0, 0, 0.005, p.w, p.h, 0.01); },
    frame(G) { void G; },
    bench(G, p) { G.box("#FBFAF7", 0, p.h - 0.035, 0, p.w, 0.07, p.d); for (const s of [-1, 1]) G.box("#FBFAF7", s * (p.w / 2 - 0.05), (p.h - 0.07) / 2, 0, 0.06, p.h - 0.07, p.d - 0.04); G.box("#E9E6DF", 0, p.h * 0.35, 0, p.w - 0.12, 0.035, 0.05); },
    potato(G, p, R) { plinth(G, 0.95, 0.62, 0.8); G.cyl("#33333A", 0, 0.62, 0, 0.3, 0.09, { k: 0.7 }); potato(G, 1.12, 1.08, R); },
    kugel(G, p, R, it) {
        G.box("#EFE6D0", 0, 0, 0.007, p.w * 0.98, p.h * 0.98, 0.012); if (it && it.eaten) { G.box("#D9BE8A", 0, 0, 0.0145, 0.33, 0.26, 0.003, { rz: 0.05 }); G.cyl("#8E979C", 0, 0.015, 0.05, 0.014, 0.09, { rx: Math.PI / 2, mid: true, shine: 1 }); G.cyl("#B4BCC0", 0, 0.015, 0.096, 0.036, 0.008, { rx: Math.PI / 2, mid: true, shine: 1 }); G.ball("#C98A3A", 0.015, 0.02, 0.03, 0.07, 0.06, 0.04, { seg: 8 }); for (let i = 0; i < 16; i++) G.ball(i % 3 ? "#E9BC5C" : "#A8651F", (R() - 0.5) * 0.32, (R() - 0.5) * 0.24 - (i % 4 ? 0 : 0.06), 0.02, 0.012 + R() * 0.02, 0.012 + R() * 0.012, 0.01, { seg: 6 }); return; } G.box("#C98A3A", 0, 0, 0.045, 0.34, 0.27, 0.07, { rz: 0.05 }); G.box("#A8651F", 0, 0, 0.083, 0.345, 0.275, 0.012, { rz: 0.05 });
        for (let i = 0; i < 46; i++) { const x = (R() - 0.5) * 0.3, y = (R() - 0.5) * 0.23, a = R() * 3.14, l = 0.03 + R() * 0.05; G.box(["#F3D487", "#E9BC5C", "#D99B3A", "#FBE7B0"][i % 4], x, y, 0.09 + R() * 0.012, l, 0.011, 0.009, { rz: a, ry: (R() - 0.5) * 0.5 }); }
        for (const [x, y] of [[-0.1, 0.06], [0.09, -0.05], [-0.06, -0.075], [0.11, 0.075]]) { G.cyl("#F7E9A8", x, y, 0.098, 0.062, 0.014, { rx: Math.PI / 2, mid: true, seg: 14 }); G.cyl("#E2C25A", x, y, 0.102, 0.03, 0.014, { rx: Math.PI / 2, mid: true, seg: 10 }); }
        G.cyl("#8E979C", 0.0, 0.015, 0.125, 0.014, 0.07, { rx: Math.PI / 2, mid: true, shine: 1 }); G.cyl("#B4BCC0", 0.0, 0.015, 0.16, 0.036, 0.008, { rx: Math.PI / 2, mid: true, shine: 1 }); for (let i = 0; i < 4; i++) G.ball("#E9BC5C", -0.12 + i * 0.08, -0.16 - R() * 0.02, 0.03, 0.02, 0.012, 0.014, { seg: 6 });
    },
    sock(G) {
        // (a sock, cut out and padded: the leg, the heel, the toe)
        const B = geo("sock", () => { const h = new THREE.Shape(); h.moveTo(-0.075, 0.23); h.lineTo(0.065, 0.23); h.lineTo(0.06, -0.02); h.quadraticCurveTo(0.075, -0.075, 0.14, -0.1); h.quadraticCurveTo(0.215, -0.135, 0.185, -0.2); h.quadraticCurveTo(0.15, -0.235, 0.06, -0.225); h.lineTo(-0.02, -0.215); h.quadraticCurveTo(-0.11, -0.2, -0.095, -0.1); h.lineTo(-0.075, 0.02); return new THREE.ExtrudeGeometry(h, { depth: 0.018, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 8 }); });
        G.add(B, "#F2EDE2", -0.04, 0, 0.026, 1, 1, 1); for (let i = 0; i < 5; i++) G.box("#D8546A", -0.045, 0.2 - i * 0.052, 0.054, 0.152 - i * 0.002, 0.024, 0.005); G.ball("#D8546A", 0.1, -0.165, 0.052, 0.12, 0.1, 0.012, { seg: 14, rz: -0.4 }); G.ball("#D8546A", -0.095, -0.155, 0.052, 0.09, 0.11, 0.012, { seg: 14, rz: 0.5 });
        G.cyl("#C0392B", -0.04, 0.215, 0.065, 0.022, 0.03, { rx: Math.PI / 2, mid: true, shine: 0.5 });
    },
    spoons(G) { G.cyl("#2E2E36", 0, 0, 0, 0.56, 0.05, { seg: 28 }); G.cyl("#2E2E36", 0, 0.05, 0, 0.035, 1.72, { shine: 0.4 }); G.tube("#2E2E36", [[0, 1.76, 0], [0.12, 1.88, 0], [0.26, 1.91, 0]], 0.026, { shine: 0.4 }); G.ball("#2E2E36", 0, 1.77, 0, 0.06); },
    hum(G) { G.box("#F6F4EF", 0, 0.8, 0, 0.62, 1.52, 0.58); G.box("#D8D4CB", 0, 1.13, 0.292, 0.6, 0.012, 0.012); G.box("#C8CDD0", 0.24, 1.32, 0.315, 0.025, 0.26, 0.03, { shine: 1 }); G.box("#C8CDD0", 0.24, 0.85, 0.315, 0.025, 0.4, 0.03, { shine: 1 }); for (const x of [-0.24, 0.24]) for (const z of [-0.2, 0.2]) G.cyl(INK, x, 0, z, 0.05, 0.05); G.box("#5A5F66", 0, 0.09, 0.27, 0.5, 0.07, 0.03); for (let i = 0; i < 8; i++) G.box("#2B2D33", -0.21 + i * 0.06, 0.09, 0.288, 0.03, 0.05, 0.006); G.box("#C62828", -0.17, 1.42, 0.293, 0.1, 0.05, 0.008); G.box("#FFF7E3", 0.02, 1.36, 0.293, 0.14, 0.18, 0.004, { rz: 0.08 }); G.ball("#F2B705", 0.02, 1.44, 0.3, 0.03, 0.03, 0.014, { seg: 8 }); G.push(0.05, 1.56, 0, 0, 0.3, 0); G.box("#C99A5B", 0, 0.05, 0, 0.3, 0.1, 0.2); G.box("#E9DFC8", 0, 0.05, 0, 0.06, 0.103, 0.203); G.pop(); },
    cube(G) { plinth(G, 0.62, 0.72, 0.62); G.cyl("#33333A", 0, 0.72, 0, 0.16, 0.05); },
    chairs(G, p, R) { const C = ["#C9B08A", "#B8A07C", "#D4BE9A", "#A3202E"], at = [[0, 0, 0, 0.2, 0, 0], [0.1, 0.44, 0.02, 1.4, 0.18, 0.1], [-0.1, 0.8, -0.05, 2.6, 2.9, 0.2], [0.04, 0.95, 0.1, 0.5, 0.35, -0.5], [0.02, 1.2, -0.04, 3.9, -0.2, 0.5]]; at.forEach(([x, y, z, ry, rx, rz], i) => { G.push(x, y, z, rx, ry, rz); if (i === 2) G.push(0, -0.5, 0); folding(G, C[i % 4], 1); if (i === 2) G.pop(); G.pop(); }); G.box("#FFFFFF", 0.1, 0.6, 0.26, 0.3, 0.01, 0.25, { rx: 1.2, ry: 0.4 }); void R; },
    chair(G) { G.box("#2E2E36", 0, 0.02, 0, 0.5, 0.04, 0.36); G.push(0, 0.04, 0.1, -0.12, 0, 0); folding(G, "#B9A07A", 0); G.pop(); G.box("#F2D34A", 0.13, 0.62, 0.095, 0.12, 0.05, 0.008, { rz: 0.3 }); },
    door(G, p) { const w = p.w, h = p.h; G.box("#EFEAE0", 0, 0, 0.012, w, h, 0.024); for (const s of [-1, 1]) G.box("#3F6B5C", s * (w / 2 - 0.04), 0, 0.035, 0.08, h, 0.05); G.box("#3F6B5C", 0, h / 2 - 0.04, 0.035, w, 0.08, 0.05); G.box("#4F8272", 0, -0.03, 0.045, w - 0.17, h - 0.1, 0.04); for (const [y, hh] of [[0.42, 0.62], [-0.42, 0.72]]) for (const s of [-1, 1]) { G.box("#3A6354", s * 0.165, y, 0.067, 0.24, hh, 0.008); G.box("#5E9482", s * 0.165, y, 0.072, 0.18, hh - 0.07, 0.008); } G.ball(BRASS, w / 2 - 0.14, -0.05, 0.1, 0.06, 0.06, 0.06, { seg: 12, shine: 1 }); G.cyl(BRASS, w / 2 - 0.14, -0.05, 0.072, 0.07, 0.012, { rx: Math.PI / 2, mid: true, shine: 1 }); G.box(BRASS, 0, 0.0, 0.08, 0.2, 0.05, 0.01, { shine: 1 }); G.box("#C9B08A", 0.03, -0.62, 0.09, 0.42, 0.44, 0.025, { rz: 0.1 }); G.box("#F7F2E4", -0.02, 0.3, 0.079, 0.15, 0.1, 0.004, { rz: -0.06 }); },
    ext(G) { const r = "#C81E2B"; G.box("#8E979C", 0, 0.1, 0.012, 0.09, 0.32, 0.02, { shine: 0.4 }); G.push(0, -0.29, 0.1); G.cyl(r, 0, 0.02, 0, 0.17, 0.4, { shine: 0.4, seg: 22 }); G.ball(r, 0, 0.42, 0, 0.17, 0.12, 0.17, { shine: 0.4 }); G.cyl("#22222A", 0, 0, 0, 0.172, 0.03, { seg: 22 }); G.box("#FFFFFF", 0, 0.24, 0.083, 0.11, 0.13, 0.008); G.box("#C81E2B", 0, 0.28, 0.088, 0.09, 0.02, 0.004); for (let i = 0; i < 4; i++) G.box("#33333A", 0, 0.255 - i * 0.017, 0.088, 0.085, 0.006, 0.003); G.cyl("#22222A", 0, 0.47, 0, 0.05, 0.05, { shine: 0.4 }); G.box("#22222A", 0.035, 0.54, 0, 0.14, 0.018, 0.03, { rz: 0.25 }); G.box("#22222A", 0.035, 0.51, 0, 0.12, 0.016, 0.03, { rz: -0.1 }); G.ring("#F2D34A", -0.045, 0.53, 0.01, 0.045, 0.006, { shine: 0.4, seg: 12 }); G.tube("#22222A", [[-0.03, 0.5, 0], [-0.13, 0.46, 0.02], [-0.13, 0.25, 0.03], [-0.11, 0.12, 0.04]], 0.024); G.cyl("#22222A", -0.11, 0.05, 0.04, 0.05, 0.09, { k: 0.5 }); G.pop(); },
    ficus(G, p, R) { G.cyl("#C4683F", 0, 0, 0, 0.3, 0.32, { k: 1.2 }); G.cyl("#D27A50", 0, 0.29, 0, 0.38, 0.05); G.cyl("#3A2A20", 0, 0.32, 0, 0.32, 0.025); G.tube("#7A5A3C", [[0, 0.3, 0], [0.03, 0.62, 0.02], [-0.02, 0.95, 0], [0.03, 1.2, 0.03]], 0.045); G.tube("#7A5A3C", [[0.02, 0.7, 0.02], [0.17, 0.98, 0.06]], 0.026); G.tube("#7A5A3C", [[0, 0.85, 0], [-0.17, 1.12, -0.06]], 0.026); for (let i = 0; i < 74; i++) { const t = R() * 6.28, u = Math.acos(1 - 2 * R()), q = 0.2 + R() * 0.14, x = Math.sin(u) * Math.cos(t) * q * 1.15, y = 1.26 + Math.cos(u) * q * 1.3, z = Math.sin(u) * Math.sin(t) * q * 1.1; G.ball(["#3E7D3A", "#2F6530", "#57964A", "#4A8A42"][i % 4], x, y, z, 0.15, 0.025, 0.075, { seg: 6, ry: -t, rz: (R() - 0.5) * 1.6 - 0.4, shine: 0.3 }); } for (let i = 0; i < 4; i++) G.ball("#B08A3A", Math.cos(i * 2) * 0.24, 0.01, Math.sin(i * 2) * 0.22 + 0.02, 0.12, 0.012, 0.06, { seg: 6, ry: i }); },
};
/** The part of a piece that moves: → { y: its pivot's height, build(G, R), tick(o, dt, t, her) } (o = its mesh; her = { x, z } in the piece's own frame, or null). */
export const MOVE = {
    spoons: { y: 1.89, x: 0.26, build(G) { G.box("#2E2E36", 0, -0.09, 0, 0.008, 0.18, 0.008); G.cyl("#2E2E36", 0, -0.2, 0, 0.6, 0.02, { seg: 28, shine: 0.4 }); for (let i = 0; i < 11; i++) { const a = i / 12 * 6.283, l = 0.34 + (i % 3) * 0.07; G.push(Math.cos(a) * 0.27, -0.2, Math.sin(a) * 0.27, 0, -a, 0); G.box("#8E979C", 0, -0.05, 0, 0.004, 0.1, 0.004); spoon(G, -0.1, l, i % 4 ? "#C9CED2" : "#D9B65A"); G.pop(); } }, tick(o, dt, t, her) { o.userData.v = (o.userData.v || 0.12) + ((her && Math.hypot(her.x, her.z) < 2 ? 1.1 : 0.16) - (o.userData.v || 0.12)) * Math.min(1, dt * 1.2); o.rotation.y += o.userData.v * dt; o.rotation.z = Math.sin(t * 1.3) * 0.02; } },
    cube: { y: 1.31, build(G) { G.push(0, 0, 0, 0.6155, 0, Math.PI / 4); G.box("#E4572E", 0, 0, 0, 0.6, 0.6, 0.6); for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) G.box(x + y + z > 0 ? "#F06A3E" : "#C9431F", x * 0.301, y * 0.301, z * 0.301, x ? 0.004 : 0.5, y ? 0.004 : 0.5, z ? 0.004 : 0.5); G.pop(); G.ball("#22222A", 0.12, 0.02, 0.415, 0.05, 0.05, 0.03); G.ball("#22222A", -0.12, 0.02, 0.415, 0.05, 0.05, 0.03); G.box("#22222A", 0, -0.12, 0.4, 0.16, 0.022, 0.03, { rz: 0.1 }); }, tick(o, dt, t, her) { const a = her && Math.hypot(her.x, her.z) < 3.2 ? Math.atan2(her.x, her.z) + Math.PI : Math.sin(t * 0.4) * 0.6; let d = a - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * 3.4); } },
    hum: { y: 0, build(G) { G.ball("#6EE07A", 0.24, 1.5, 0.297, 0.018, 0.018, 0.01, { seg: 8 }); }, tick(o, dt, t) { o.visible = Math.sin(t * 5) > -0.6; } },
};
export const seed = id => rng("solid:" + id);
