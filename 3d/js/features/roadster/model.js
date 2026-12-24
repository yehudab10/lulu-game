// features/roadster/model.js — 🛸 what the Luftmensch looks like: a white faceted wedge with no roof, ten brass nozzles, one light across
// the back. A KIT (car.js › KITS.luftmensch): it takes the convertible's body and wheels away and puts this one round the same Lulu, on the same
// anchors and wheel nodes, so every place that draws her car (the road, the kerb, the garage, friends, the impound) gets it by itself.
// The shapes are made once and shared by every copy; the paint is the car's own (materials named as on the convertible: carcare's dirt, the gold
// plate, the dents find them). Doors: two nodes, Door_FL / Door_FR (features/cardoors turns them).
import * as THREE from "three";
import { KITS } from "../../car.js";
import { findNodes } from "../../models.js";
import { canvasTex } from "../../world.js";
import { keep } from "../../core/kept.js";

/** The ten nozzles: where, and which way they blow. The first six lift, the last four steer (rear: push). */
export const NOZZLES = [
    [0.66, 0.17, 0.82, 0, -1, 0], [-0.66, 0.17, 0.82, 0, -1, 0], [0.66, 0.17, -0.82, 0, -1, 0], [-0.66, 0.17, -0.82, 0, -1, 0],
    [0.3, 0.5, -2.12, 0, -0.25, -1], [-0.3, 0.5, -2.12, 0, -0.25, -1],
    [0.845, 0.375, 1.8, 1, -0.3, 0.35], [-0.845, 0.375, 1.8, -1, -0.3, 0.35], [0.885, 0.46, -1.86, 1, -0.3, -0.25], [-0.885, 0.46, -1.86, -1, -0.3, -0.25],
];
export const DOOR = { z0: -0.84, z1: 0.52 };
const WHEEL = { r: 0.34, arch: 0.405, zs: [1.28, -1.28] };

/** Cross-sections, nose → tail (half of them; the other side is its mirror): rocker, crease, shoulder, the valley in the hood, the middle. */
const ST = [
    { z: 2.14, low: 0.25, xr: 0.46, xm: 0.6, ym: 0.36, xb: 0.56, yb: 0.45, xv: 0.3, yv: 0.45, yc: 0.47 },
    { z: 1.84, low: 0.2, xr: 0.8, xm: 0.92, ym: 0.43, xb: 0.84, yb: 0.6, xv: 0.46, yv: 0.545, yc: 0.575 },
    { z: 1.28, low: 0.19, xr: 0.9, xm: 0.975, ym: 0.58, xb: 0.885, yb: 0.815, xv: 0.52, yv: 0.665, yc: 0.7 },
    { z: 0.74, low: 0.19, xr: 0.9, xm: 0.96, ym: 0.56, xb: 0.9, yb: 0.83, xv: 0.6, yv: 0.8, yc: 0.83 },
    { z: 0.52, low: 0.19, xr: 0.9, xm: 0.96, ym: 0.56, xb: 0.905, yb: 0.835, xv: 0.6, yv: 0.82, yc: 0.84 },
    { z: -0.84, low: 0.2, xr: 0.92, xm: 0.99, ym: 0.6, xb: 0.925, yb: 0.9, xv: 0.6, yv: 0.9, yc: 0.9 },
    { z: -1.28, low: 0.21, xr: 0.93, xm: 1.0, ym: 0.62, xb: 0.93, yb: 0.95, xv: 0.55, yv: 0.905, yc: 0.89 },
    { z: -1.84, low: 0.28, xr: 0.87, xm: 0.95, ym: 0.62, xb: 0.87, yb: 0.93, xv: 0.5, yv: 0.885, yc: 0.87 },
    { z: -2.1, low: 0.37, xr: 0.74, xm: 0.86, ym: 0.62, xb: 0.8, yb: 0.87, xv: 0.46, yv: 0.85, yc: 0.84 },
];
const mix = (a, b, k) => a + (b - a) * k;
function at(z) {
    if (z >= ST[0].z) return ST[0]; const n = ST.length; if (z <= ST[n - 1].z) return ST[n - 1];
    let i = 0; while (z < ST[i + 1].z) i++; const a = ST[i], b = ST[i + 1], k = (a.z - z) / (a.z - b.z), o = { z }; for (const q of ["low", "xr", "xm", "ym", "xb", "yb", "xv", "yv", "yc"]) o[q] = mix(a[q], b[q], k); return o;
}

/** Triangles by material, flat-shaded; `out` = which way the outside is. */
class Panels {
    constructor() { this.m = {}; }
    face(mat, pts, out) {
        const [a, b, c] = pts, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, p = nx * out[0] + ny * out[1] + nz * out[2] < 0 ? pts.slice().reverse() : pts, l = this.m[mat] || (this.m[mat] = []);
        for (let i = 1; i + 1 < p.length; i++) l.push(...p[0], ...p[i], ...p[i + 1]); return this;
    }
    /** Both sides of the car. */
    both(mat, pts, out) { this.face(mat, pts, out); return this.face(mat, pts.map(p => [-p[0], p[1], p[2]]), [-out[0], out[1], out[2]]); }
    /** A ready geometry, moved. */
    geo(mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
        const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
        const l = this.m[mat] || (this.m[mat] = []), a = q.attributes.position.array; for (let i = 0; i < a.length; i++) l.push(a[i]); return this;
    }
    box(mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { return this.geo(mat, new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz); }
    build() { const o = {}; for (const k in this.m) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.m[k], 3)); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox(); o[k] = keep(g, "kits"); } return o; }
}

/** One stretch of the car's side (front to back): rocker → crease → shoulder; the lower edge rises over a wheel. `dz` moves it into a door's own frame. */
function side(P, zs, both, dz = 0, dx = 0) {
    const low = z => { let y = at(z).low; for (const c of WHEEL.zs) { const d = Math.abs(z - c); if (d < WHEEL.arch) y = Math.max(y, WHEEL.r + Math.sqrt(WHEEL.arch ** 2 - d * d)); } return y; };
    for (let i = 0; i + 1 < zs.length; i++) {
        const a = at(zs[i]), b = at(zs[i + 1]), la = low(zs[i]), lb = low(zs[i + 1]), ya = Math.max(a.ym, la + 0.02), yb = Math.max(b.ym, lb + 0.02);
        const xr = (s, l) => mix(s.xr, s.xm, Math.min(1, Math.max(0, (l - s.low) / Math.max(0.01, s.ym - s.low)))), xc = (s, y) => (y <= s.ym ? s.xm : mix(s.xm, s.xb, (y - s.ym) / (s.yb - s.ym)));
        const p = (x, y, z) => [x - dx, y, z - dz], f = both ? (m, q) => P.both(m, q, [1, 0, 0]) : (m, q) => P.face(m, q, [1, 0, 0]);
        f("Body", [p(xr(a, la), la, zs[i]), p(xr(b, lb), lb, zs[i + 1]), p(xc(b, yb), yb, zs[i + 1]), p(xc(a, ya), ya, zs[i])]);
        f("BodyLight", [p(xc(a, ya), ya, zs[i]), p(xc(b, yb), yb, zs[i + 1]), p(b.xb, b.yb, zs[i + 1]), p(a.xb, a.yb, zs[i])]);
    }
}
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
/** Where the side is cut: closely over the wheels, wide in between. */
const cuts = (z0, z1) => [...new Set([z0, ...ST.map(s => s.z).filter(z => z < z0 && z > z1), ...WHEEL.zs.flatMap(c => range(c + WHEEL.arch, c - WHEEL.arch, 10)).filter(z => z < z0 && z > z1), z1].map(z => +z.toFixed(4)))].sort((a, b) => b - a);

let SHAPES = null;
function shapes() {
    if (SHAPES) return SHAPES;
    const P = new Panels();
    side(P, cuts(ST[0].z, DOOR.z1), true); side(P, cuts(DOOR.z0, ST[8].z), true);
    // the top: the hood's two folds, the shoulders beside the seats, the deck
    const top = (i, j) => { const a = ST[i], b = ST[j]; P.both("BodyLight", [[a.xb, a.yb, a.z], [b.xb, b.yb, b.z], [b.xv, b.yv, b.z], [a.xv, a.yv, a.z]], [0, 1, 0]); P.both("Body", [[a.xv, a.yv, a.z], [b.xv, b.yv, b.z], [0, b.yc, b.z], [0, a.yc, a.z]], [0, 1, 0]); };
    top(0, 1); top(1, 2); top(2, 3); top(3, 4); top(5, 6); top(6, 7); top(7, 8);
    // two blades of black glass along the hood's valleys, an intake at the foot of the windshield
    { const v = (i, dx, dy) => [ST[i].xv + dx, ST[i].yv + dy, ST[i].z], w = (a, b, k) => a.map((q, j) => mix(q, b[j], k)), a0 = v(1, 0, 0.006), b0 = v(2, 0, 0.006), a1 = v(1, 0.05, 0.016), b1 = v(2, 0.075, 0.04); P.both("DarkTrim", [w(a0, b0, 0.25), w(a1, b1, 0.55), w(a1, b1, 0.98), w(a0, b0, 0.98)], [0, 1, 0]); }
    P.both("DarkTrim", [[0, 0.8, 0.95], [0.5, 0.782, 0.92], [0.56, 0.822, 0.76], [0, 0.836, 0.76]], [0, 1, 0]);
    // the nose: a wide black mouth, a splitter, the two slits that are its eyes
    const n = ST[0]; P.both("Body", [[0, n.yc, n.z], [n.xb, n.yb, n.z], [n.xm, n.ym, n.z], [0, 0.385, n.z + 0.02]], [0, 0, 1]); P.both("DarkTrim", [[0, 0.385, n.z + 0.02], [n.xm, n.ym, n.z], [n.xr, n.low, n.z], [0, 0.25, n.z + 0.02]], [0, 0, 1]);
    P.box("BodyDark", 1.34, 0.022, 0.34, 0, 0.205, 1.99); P.both("BodyDark", [[0.67, 0.2, 2.16], [0.95, 0.2, 1.72], [0.6, 0.2, 1.72]], [0, 1, 0]);
    P.both("DarkTrim", [[0.3, 0.485, 2.128], [0.86, 0.605, 1.852], [0.905, 0.5, 1.885], [0.575, 0.43, 2.152]], [0.4, 0.3, 1]);
    const eye = (x0, z0, y0, x1, z1, y1, h) => P.both("HeadlightLens", [[x0, y0, z0], [x1, y1, z1], [x1 + 0.012, y1 - h, z1 + 0.012], [x0 + 0.012, y0 - h, z0 + 0.03]], [0.4, 0.3, 1]);
    eye(0.33, 2.15, 0.48, 0.868, 1.88, 0.588, 0.03); eye(0.6, 2.158, 0.456, 0.905, 1.905, 0.522, 0.014);
    // the tail: the light from side to side, a black panel, the diffuser's fins
    const t = ST[8]; P.both("BodyDark", [[0, t.yc, t.z], [t.xb, t.yb, t.z], [t.xm, t.ym, t.z], [0, t.ym, t.z - 0.03]], [0, 0, -1]); P.both("DarkTrim", [[0, t.ym, t.z - 0.03], [t.xm, t.ym, t.z], [t.xr, t.low, t.z], [0, 0.34, t.z]], [0, 0, -1]);
    P.box("Taillight", 1.58, 0.034, 0.03, 0, 0.765, t.z - 0.022); for (const s of [-1, 1]) P.box("Taillight", 0.03, 0.15, 0.03, s * 0.8, 0.7, t.z - 0.005);
    for (const x of [-0.56, -0.14, 0.14, 0.56]) P.box("BodyDark", 0.022, 0.16, 0.3, x, 0.33, t.z + 0.1);
    // the floor and the wells the wheels turn in
    P.box("BodyDark", 1.5, 0.03, 3.7, 0, 0.205, 0.02); for (const x of [-0.46, 0, 0.46]) P.box("Rim", 0.09, 0.02, 1.5, x, 0.186, 0); P.box("Nozzle", 1.2, 0.018, 0.08, 0, 0.186, 0.82); P.box("Nozzle", 1.2, 0.018, 0.08, 0, 0.186, -0.82); for (const z of WHEEL.zs) { const h = z > 0 ? 0.3 : 0.52; for (const s of [-1, 1]) P.box("DarkTrim", 0.03, h, 0.84, s * 0.62, 0.21 + h / 2, z); P.box("DarkTrim", 1.24, 0.03, z > 0 ? 0.5 : 0.8, 0, z > 0 ? 0.51 : 0.6, z > 0 ? z - 0.15 : z); }
    // along the sill a black blade, ahead of the rear wheel the mouth that fills the tank
    P.both("BodyDark", [[0.915, 0.185, 0.84], [0.935, 0.2, -0.86], [1.0, 0.215, -0.84], [0.985, 0.2, 0.7]], [0, 1, 0]); P.both("BodyDark", [[0.985, 0.2, 0.7], [1.0, 0.215, -0.84], [0.96, 0.29, -0.84], [0.93, 0.25, 0.8]], [1, 0, 0]);
    // the cabin: a tub, a slab of a dash, a big screen and two small ones, a spine between the seats
    P.both("Carpet", [[0.74, 0.3, 0.6], [0.74, 0.3, -0.9], [0.8, 0.84, -0.9], [0.8, 0.82, 0.6]], [-1, 0, 0]); P.face("Carpet", [[-0.76, 0.3, 0.6], [0.76, 0.3, 0.6], [0.76, 0.3, -0.9], [-0.76, 0.3, -0.9]], [0, 1, 0]); P.face("Carpet", [[-0.8, 0.3, -0.88], [0.8, 0.3, -0.88], [0.8, 0.9, -0.88], [-0.8, 0.9, -0.88]], [0, 0, 1]);
    P.both("BodyDark", [[0.905, 0.836, 0.5], [0.925, 0.902, -0.84], [0.79, 0.88, -0.84], [0.79, 0.83, 0.5]], [0, 1, 0]);
    P.box("DarkTrim", 1.58, 0.13, 0.3, 0, 0.765, 0.55, 0.18); P.box("Seat", 1.5, 0.03, 0.2, 0, 0.69, 0.42, 0.5); P.box("DarkTrim", 0.2, 0.22, 1.2, 0, 0.44, -0.14); P.box("Nozzle", 0.1, 0.012, 0.42, 0, 0.556, -0.1);
    P.box("DarkTrim", 0.4, 0.25, 0.02, 0, 0.89, 0.36, -0.28); P.box("Screen", 0.37, 0.22, 0.006, 0, 0.892, 0.348, -0.28);
    for (const x of [-1, 1]) {
        const c = x * 0.38; P.box("Seat", 0.46, 0.13, 0.5, c, 0.5, -0.32, -0.12); P.box("Seat", 0.44, 0.66, 0.11, c, 0.84, -0.72, -0.2); P.box("SeatPiping", 0.24, 0.5, 0.02, c, 0.84, -0.655, -0.2); P.box("Seat", 0.24, 0.15, 0.09, c, 1.24, -0.82, -0.2);
        for (const s of [-1, 1]) { P.box("SeatPiping", 0.05, 0.1, 0.46, c + s * 0.23, 0.57, -0.32, -0.12); P.box("SeatPiping", 0.05, 0.42, 0.12, c + s * 0.22, 0.8, -0.69, -0.2); }
        // the hump behind each head: a fin of the jet it would like to be
        const a = [c - 0.26, 0.9, -0.9], b = [c + 0.26, 0.9, -0.9], u = [c - 0.13, 1.2, -0.98], v = [c + 0.13, 1.2, -0.98], e = [c - 0.05, 0.89, -1.9], f = [c + 0.05, 0.89, -1.9];
        P.face("DarkTrim", [a, b, v, u], [0, 0.2, 1]); P.face("BodyLight", [u, v, f, e], [0, 1, -0.3]); P.face("Body", [a, u, e], [-1, 0.4, 0]); P.face("Body", [b, v, f], [1, 0.4, 0]);
    }
    // the windshield: a visor, bent round the front of the seats; its rim
    const G = [[0, 0.83, 0.8, 0, 1.27, 0.3], [0.5, 0.82, 0.72, 0.44, 1.26, 0.24], [0.885, 0.835, 0.36, 0.78, 1.16, 0.02], [0.9, 0.85, -0.06, 0.84, 0.99, -0.16]];
    for (let i = 0; i < 3; i++) { const a = G[i], b = G[i + 1]; P.both("Glass", [[a[0], a[1], a[2]], [b[0], b[1], b[2]], [b[3], b[4], b[5]], [a[3], a[4], a[5]]], [0.3, 0.4, 1]); P.both("BodyDark", [[a[3], a[4], a[5]], [b[3], b[4], b[5]], [b[3], b[4] + 0.022, b[5] - 0.02], [a[3], a[4] + 0.022, a[5] - 0.02]], [0.2, 0.2, 1]); P.both("BodyDark", [[a[3], a[4], a[5] - 0.012], [b[3], b[4], b[5] - 0.012], [b[3], b[4] + 0.022, b[5] - 0.03], [a[3], a[4] + 0.022, a[5] - 0.03]], [-0.2, -0.2, -1]); }
    // two little cameras where mirrors would be
    for (const s of [-1, 1]) { P.box("BodyDark", 0.16, 0.02, 0.05, s * 0.96, 0.87, 0.42); P.box("BodyDark", 0.05, 0.05, 0.13, s * 1.04, 0.885, 0.4); }
    // the nozzles: a brass bell and the dark inside it
    for (const [x, y, z, dx, dy, dz] of NOZZLES) {
        const R = Math.abs(dz) === 1 ? 0.105 : dy === -1 ? 0.075 : 0.06, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(dx, dy, dz).normalize()), m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
        P.geo("Nozzle", new THREE.CylinderGeometry(R * 0.6, R, 0.1, 10, 1, true).applyMatrix4(m)); P.geo("Nozzle", new THREE.TorusGeometry(R, 0.014, 4, 12).rotateX(Math.PI / 2).translate(0, -0.05, 0).applyMatrix4(m)); P.geo("DarkTrim", new THREE.CircleGeometry(R * 0.93, 10).rotateX(Math.PI / 2).translate(0, -0.03, 0).applyMatrix4(m));
    }
    const D = new Panels(); side(D, [DOOR.z1, 0.18, -0.2, -0.55, DOOR.z0], false, DOOR.z1, 0.93); { const a = at(DOOR.z1), b = at(DOOR.z0), l = b.z - a.z; D.face("Carpet", [[a.xr - 0.96, 0.22, 0], [b.xr - 0.96, 0.24, l], [b.xb - 0.97, 0.86, l], [a.xb - 0.97, 0.8, 0]], [-1, 0, 0]); D.box("BodyDark", 0.012, 0.02, 0.2, 0.0, 0.73, -1.05, 0.05); }
    const W = new Panels(), prof = [[0.2, -0.125], [0.318, -0.122], [0.34, -0.09], [0.34, 0.09], [0.318, 0.122], [0.2, 0.125]].map(p => new THREE.Vector2(...p)); W.geo("Tire", new THREE.LatheGeometry(prof, 26), 0, 0, 0, 0, 0, Math.PI / 2);
    // the wheel: a black disc with seven bent blades and a brass hub (+X is the outside)
    W.geo("DarkTrim", new THREE.CylinderGeometry(0.262, 0.262, 0.02, 22), 0.088, 0, 0, 0, 0, Math.PI / 2); W.geo("Nozzle", new THREE.CylinderGeometry(0.045, 0.06, 0.05, 7), 0.12, 0, 0, 0, 0, -Math.PI / 2); W.geo("Rim", new THREE.TorusGeometry(0.268, 0.012, 5, 26), 0.112, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, p = (r, d, x) => [x, Math.cos(a + d) * r, Math.sin(a + d) * r]; W.face("Rim", [p(0.055, -0.5, 0.122), p(0.055, 0.5, 0.122), p(0.262, 0.42, 0.11)], [1, 0, 0]); W.face("Rim", [p(0.055, -0.5, 0.122), p(0.262, 0.42, 0.11), p(0.262, 0.02, 0.1)], [1, 0, 0]); }
    const V = new Panels(); V.box("BodyDark", 1.5, 0.018, 0.26, 0, 0.0, 0, -0.06); for (const s of [-1, 1]) { V.box("BodyDark", 0.02, 0.09, 0.3, s * 0.76, 0.0, 0); V.box("DarkTrim", 0.03, 0.26, 0.06, s * 0.42, -0.13, 0.02); }
    const Y = new Panels(); Y.box("DarkTrim", 0.3, 0.03, 0.05, 0, 0, 0); for (const s of [-1, 1]) { Y.box("DarkTrim", 0.036, 0.034, 0.17, s * 0.165, 0, -0.02); Y.box("Nozzle", 0.05, 0.02, 0.03, s * 0.09, 0.022, 0.0); }
    return (SHAPES = { body: P.build(), door: D.build(), wheel: W.build(), wing: V.build(), yoke: Y.build() });
}

const MATS = {};
const own = (k, o) => MATS[k] || (MATS[k] = Object.assign(new THREE.MeshStandardMaterial(o), { name: k }));
const FALL = {
    Nozzle: { color: "#D9A648", metalness: 0.45, roughness: 0.32, emissive: "#5A3A08", emissiveIntensity: 0.45 }, Screen: { color: "#0E2A38", emissive: "#46C8F0", emissiveIntensity: 0.55, roughness: 0.3 }, DarkTrim: { color: "#17181B", roughness: 0.5, metalness: 0.25 }, Rim: { color: "#E4E7EA", metalness: 0.3, roughness: 0.3 },
    Tire: { color: "#1B1B1D", roughness: 0.9 }, Seat: { color: "#F1F0EC", roughness: 0.6 }, SeatPiping: { color: "#8E9297", roughness: 0.8 }, Carpet: { color: "#2B2D31", roughness: 0.95, side: THREE.DoubleSide }, HeadlightLens: { color: "#FFFFFF", emissive: "#E8F6FF", emissiveIntensity: 1.6, roughness: 0.2 },
    Glass: { color: "#20262C", transparent: true, opacity: 0.42, roughness: 0.06, metalness: 0.5, side: THREE.DoubleSide, depthWrite: false }, Taillight: { color: "#FF2A2A", emissive: "#FF1A1A", emissiveIntensity: 1.2 },
};
const PLAIN = new Set(["Nozzle", "Screen", "DarkTrim", "Rim", "Tire", "Seat", "SeatPiping", "Carpet", "HeadlightLens", "Glass"]);
let PLATE = null;
function plate() {
    if (!PLATE) PLATE = { g: keep(new THREE.PlaneGeometry(0.42, 0.13), "kits"), m: keep(Object.assign(new THREE.MeshStandardMaterial({ map: canvasTex(256, 80, (c, w, h) => { c.fillStyle = "#FBF3DC"; c.fillRect(0, 0, w, h); c.strokeStyle = "#3A3A3A"; c.lineWidth = 5; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = "#23364D"; c.font = "800 44px Fredoka, Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("NOT A CAR", w / 2, h / 2 + 3, w - 26); }, false), roughness: 0.6 }), { name: "LuftPlate" }), "shared") };
    const p = new THREE.Mesh(PLATE.g, PLATE.m); p.position.set(0, 0.67, -2.137); p.rotation.y = Math.PI; return p;
}

/** Is this copy wearing it? */
export const worn = model => !!(model && model.userData.luft);
KITS.luftmensch = (model, anchors) => {
    const S = shapes(), was = {}, parts = []; let body = null;
    model.traverse(o => { if (o.name === "LuluCar_body" || (!body && /^LuluCar_body/.test(o.name))) body = o; });
    const wheels = findNodes(model, "Wheel_"), sw = findNodes(model, "SteeringWheel")[0];
    // its paint: the copy's own Body / Light / Dark and brake light, so whoever repaints or dirties it finds them
    model.traverse(o => { if (o.isMesh && o.material && !was[o.material.name]) was[o.material.name] = o.material; if (o.isMesh) parts.push(o); });
    const mat = k => (!PLAIN.has(k) && was[k]) || own(k, FALL[k] || { color: "#F4F5F2" }), low = parts.some(o => o.castShadow);
    const put = (to, set) => { for (const k in set) { const m = new THREE.Mesh(set[k], mat(k)); m.name = "Luft_" + k; m.castShadow = low && k !== "Glass" && k !== "Screen"; m.receiveShadow = k !== "Glass"; if (k === "Glass") m.renderOrder = 1; to.add(m); } return to; };
    // the convertible goes: everything that isn't Lulu, her hair or a mark for hanging things on
    const holds = o => { for (let p = o; p && p !== model; p = p.parent) if (/^(Driver|Hair_|Anchor_)/.test(p.name)) return true; return false; };
    for (const m of parts) if (!holds(m)) { if (m === body || wheels.includes(m) || m === sw) { m.geometry = EMPTY; m.castShadow = false; } else m.removeFromParent(); }
    const root = (body && body.parent) || model, B = new THREE.Group(); B.name = "LuluCar_body"; if (body && body !== root) { if (body.isMesh) body.name = "Luft_was"; else body.name = "Luft_was"; }
    put(B, S.body); B.add(plate()); root.add(B);
    for (const s of [1, -1]) { const d = new THREE.Group(); d.name = s > 0 ? "Door_FL" : "Door_FR"; d.position.set(s * 0.93, 0, DOOR.z1); const i = new THREE.Group(); if (s < 0) i.scale.x = -1; put(i, S.door); d.add(i); B.add(d); }
    for (const w of wheels) { const i = new THREE.Group(); put(i, S.wheel); if (w.position.x < 0) i.rotation.y = Math.PI; w.add(i); }
    const wing = new THREE.Group(); wing.name = "Luft_Wing"; put(wing, S.wing); wing.position.set(0, 0.875, -1.94); B.add(wing);
    if (sw) put(sw, S.yoke);
    const a = (k, x, y, z) => { const n = anchors && anchors[k]; if (n && n.parent) n.position.set(x, y, z); }; a("hood", 0, 0.71, 1.25); a("deck", 0, 0.9, -1.4); a("front", 0, 0.5, 2.02); a("dash", 0, 0.86, 0.5); a("rear", 0, 0.62, -2.12); a("mirrorL", 1.04, 0.9, 0.4); a("mirrorR", -1.04, 0.9, 0.4);
    model.userData.luft = 1;
};
const EMPTY = keep(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([], 3)), "kits"); EMPTY.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0); EMPTY.boundingBox = new THREE.Box3(new THREE.Vector3(), new THREE.Vector3());
const WING = new WeakMap();
/** The wing: 0 down … 1 up. */
export function wing(model, k) { if (!worn(model)) return; let w = WING.get(model); if (!w) { w = model.getObjectByName("Luft_Wing"); if (!w) return; WING.set(model, w); } w.position.y = 0.875 + 0.2 * k; w.rotation.x = 0.16 * k; }
