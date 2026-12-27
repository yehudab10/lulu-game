// features/railway — 🚂 THE MODEL RAILWAY RUNS (ci/playable-in, the owner 2026-12-27: "make them playable"). It stands in every house whose family's hobby is trains
// (homes/who.js, 1 in 12). She has the lever and two sets of points; little wooden people wait at four stations, each under the sign of where they want to go. Hold
// to drive, let go in time to stop at the platform; the short ways have tight corners; at noon the family's own train comes out. A day is two minutes.
//
//   ctx.railway.board(rt) → the table (a Group, its front +z): 3 draws      ctx.railway.add(rt, P) → { label, open }
//        P: { id, set, x, z (where she stands), house { V, bang } }
//   ctx.railway.play → play.js once it's fetched, beside one (tests)
//
// Nothing pays. Shabbos / Yom Tov: the current is off. Dina's mode: none. Save: store("railway") { best, n (home, all told), days, perfect }.
// A friend drives the other train (d.x.rw). Event: railway:over { n, perfect, falls, two }. ARCHITECTURE › The model railway; tests `railwayrules`, `railway`, `railwaypair`.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { store } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { restWord } from "../seasons/restword.js";
import { WAYS, COLORS, BW, BD, GAUGE, at } from "./rules.js";

export const S = store("railway", { best: 0, n: 0, days: 0, perfect: 0 });
export const TOP = 0.6;
let M = null, coming = null;
const load = () => coming || (coming = import("./play.js").then(m => (ctx.railway.play = M = m), e => { coming = null; throw e; }));

/** Many small colored shapes as one mesh. */
export class Heap {
    constructor() { this.P = []; this.N = []; this.C = []; this.I = []; this.c = new THREE.Color(); this.m = new THREE.Matrix4(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); }
    add(g, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { g.applyMatrix4(this.m.makeRotationFromEuler(this.e.set(rx, ry, rz)).setPosition(x, y, z)); const b = this.P.length / 3, p = g.attributes.position, n = g.attributes.normal; this.c.set(color); for (let i = 0; i < p.count; i++) { this.P.push(p.getX(i), p.getY(i), p.getZ(i)); this.N.push(n.getX(i), n.getY(i), n.getZ(i)); this.C.push(this.c.r, this.c.g, this.c.b); } for (const i of g.index.array) this.I.push(i + b); g.dispose(); return this; }
    box(w, h, d, c, ...a) { return this.add(new THREE.BoxGeometry(w, h, d), c, ...a); }
    cyl(r0, r1, h, c, x, y, z, ry, rx, rz, n = 10) { return this.add(new THREE.CylinderGeometry(r0, r1, h, n), c, x, y, z, ry, rx, rz); }
    /** A flat band along a way: `off` to the side, `w` wide, from a to b metres. */
    band(e, off, w, y, color, a = 0, b = WAYS[e].len, step = 0.012) { const n = Math.max(1, Math.ceil((b - a) / step)), k = this.P.length / 3; this.c.set(color); for (let i = 0; i <= n; i++) { const [x, z, dx, dz] = at(e, a + (b - a) * i / n); for (const s of [off - w / 2, off + w / 2]) { this.P.push(x - dz * s, y, z + dx * s); this.N.push(0, 1, 0); this.C.push(this.c.r, this.c.g, this.c.b); } if (i) { const q = k + i * 2; this.I.push(q - 2, q - 1, q, q, q - 1, q + 1); } } return this; }
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.C, 3)); g.setIndex(this.I); return g; }
}
/** An engine or a coach, its nose to +x, standing on the rails. */
export function car(engine, color) {
    const h = new Heap(), dark = "#37474F"; for (const x of [-0.03, 0.03]) h.box(0.026, 0.02, 0.046, dark, x, 0.01, 0);
    if (engine) { h.box(0.1, 0.012, 0.044, dark, 0, 0.024, 0).cyl(0.019, 0.019, 0.062, color, 0.014, 0.048, 0, 0, 0, Math.PI / 2).box(0.036, 0.052, 0.046, color, -0.03, 0.056, 0).box(0.046, 0.007, 0.054, "#FFF3D6", -0.03, 0.085, 0).cyl(0.011, 0.007, 0.026, dark, 0.03, 0.078, 0).cyl(0.009, 0.009, 0.012, "#FFD54F", 0.004, 0.071, 0).cyl(0.012, 0.012, 0.005, "#FFE082", 0.046, 0.048, 0, 0, 0, Math.PI / 2); }
    else h.box(0.096, 0.02, 0.048, color, 0, 0.032, 0).box(0.096, 0.007, 0.052, "#FFF3D6", 0, 0.045, 0);
    return h.geo();
}
function board(rt) {
    const g = new THREE.Group(), own = rt.own.bind(rt), mat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })), h = new Heap(), wood = "#6D4C41"; g.name = "Railway";
    for (const x of [-0.68, 0.68]) for (const z of [-0.36, 0.36]) h.box(0.05, TOP - 0.05, 0.05, wood, x, (TOP - 0.05) / 2, z);
    h.box(BW, 0.05, BD, "#7CB342", 0, TOP - 0.03, 0).box(BW + 0.03, 0.07, 0.02, wood, 0, TOP - 0.03, BD / 2 + 0.01).box(BW + 0.03, 0.07, 0.02, wood, 0, TOP - 0.03, -BD / 2 - 0.01).box(0.02, 0.07, BD, wood, BW / 2 + 0.01, TOP - 0.03, 0).box(0.02, 0.07, BD, wood, -BW / 2 - 0.01, TOP - 0.03, 0);
    const y = TOP - 0.005; for (let e = 0; e < 4; e++) { h.band(e, 0, 0.066, y + 0.002 + e * 0.0002, "#C9B79C"); const n = Math.round(WAYS[e].len / 0.03); for (let i = 0; i < n; i++) { const s = (i + 0.5) * WAYS[e].len / n; h.band(e, 0, 0.052, y + 0.004, "#6D4C41", s - 0.005, s + 0.005); } for (const o of [-GAUGE / 2, GAUGE / 2]) h.band(e, o, 0.006, y + 0.006, "#78909C"); }
    // the platforms, inside of their track, in the station's color
    [[-0.268], [-0.045], [0.045], [0.268]].forEach(([z], i) => { h.box(0.34, 0.014, 0.05, "#CFD8DC", 0, y + 0.007, z).box(0.34, 0.016, 0.012, COLORS[i], 0, y + 0.008, z + [0.02, 0.02, -0.02, -0.02][i]); });
    // the country: the mountain, the village, the lake, the pickle works, trees
    h.add(new THREE.ConeGeometry(0.085, 0.1, 9), "#8D6E63", -0.36, y + 0.05, -0.215).add(new THREE.ConeGeometry(0.036, 0.043, 9), "#FFFFFF", -0.36, y + 0.081, -0.215).add(new THREE.ConeGeometry(0.06, 0.07, 8), "#A1887F", -0.27, y + 0.035, -0.2);
    [[-0.42, 0.01, "#FFF8E1", "#C62828"], [-0.33, -0.02, "#FFE0B2", "#1565C0"], [0.33, 0.02, "#E1F5FE", "#6A1B9A"], [0.43, -0.012, "#FFF8E1", "#EF6C00"]].forEach(([x, z, w, r]) => h.box(0.06, 0.05, 0.05, w, x, y + 0.025, z).add(new THREE.ConeGeometry(0.05, 0.035, 4), r, x, y + 0.067, z, Math.PI / 4).box(0.012, 0.02, 0.002, "#5D4037", x, y + 0.012, z + 0.026));
    h.add(new THREE.CylinderGeometry(0.1, 0.1, 0.002, 22).scale(1.35, 1, 0.62), "#4FC3F7", 0.36, y + 0.002, 0.215).add(new THREE.CylinderGeometry(0.02, 0.012, 0.01, 8).scale(1.7, 1, 0.8), "#EF5350", 0.32, y + 0.008, 0.21).box(0.13, 0.05, 0.075, "#A5D6A7", -0.36, y + 0.025, 0.215).box(0.14, 0.008, 0.085, "#2E7D32", -0.36, y + 0.053, 0.215).cyl(0.01, 0.013, 0.07, "#8D6E63", -0.4, y + 0.085, 0.215).cyl(0.016, 0.016, 0.03, "#66BB6A", -0.27, y + 0.015, 0.21, 0, 0, 0, 8);
    for (const [x, z, s] of [[-0.24, -0.23, 1], [0.24, -0.22, 1.1], [0.3, -0.2, 0.8], [0.4, -0.23, 1.2], [0.47, -0.2, 0.9], [-0.71, -0.39, 1], [0.71, -0.39, 1.1], [-0.71, 0.39, 0.9], [0.71, 0.39, 1], [0.5, 0.2, 0.8], [-0.5, 0.2, 0.9], [-0.24, 0.0, 0.8], [0.24, 0.0, 0.8]]) h.cyl(0.004, 0.005, 0.02, "#5D4037", x, y + 0.01, z, 0, 0, 0, 5).add(new THREE.ConeGeometry(0.022 * s, 0.055 * s, 7), "#2E7D32", x, y + 0.02 + 0.027 * s, z);
    const base = new THREE.Mesh(own(h.geo()), mat); base.castShadow = base.receiveShadow = true; g.add(base);
    const train = ["#D32F2F"].map(c => { const G = [new THREE.Mesh(own(car(true, c)), mat), new THREE.Mesh(own(car(false, c)), mat)]; G.forEach((m, k) => { m.castShadow = true; g.add(m); const [x, z, dx, dz] = at(3, 0.95 - k * 0.112); m.position.set(x, TOP + 0.002, z); m.rotation.y = Math.atan2(-dz, dx); }); return G; })[0];
    Object.assign(g.userData, { train, mat }); rt.add(g); return g;
}
function add(rt, P) {
    if (!rt || !P || !P.set || (ctx.G && ctx.G.mode === "dina")) return null; const L = rt.data.railways || (rt.data.railways = []); L.push(P);
    if (L.length === 1) rt.timers.push({ min: 0, max: 0, t: 0.6, gate: false, mine: true, fn: () => { if (!(ctx.party && ctx.party.active)) return; if (M) M.watch(rt, L); else load().catch(() => 0); } });
    return { label: () => { load().catch(() => 0); return M ? M.label(rt, P, S) : "🚂 Drive the train"; }, open: () => holyNow() ? rt.bubble(restWord("It's Shabbos. The trains are resting too."), rt.lulu.obj, 3) : load().then(m => m.drive(rt, P, S), e => console.warn("[railway]", e)) };
}
ctx.railway = { board, add, S, load, play: null };
