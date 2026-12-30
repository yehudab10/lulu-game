// features/fivemin/drkit.js — THE THINGS OF CHAPTER 3's DRIVE (drive.js), built in code: Getz's truck, the cake tower that leans and never falls, a cardboard box, the kitchen timer, the chair in a parking spot, the washing on a line,
// a low wall, the coins that are chocolate, the steel door of a kitchen. Lengths in metres; +z is where a thing looks.
import * as THREE from "three";
import { coinParts } from "../../world.js";
import * as P from "./props.js";
import { fuse } from "./props.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), M = P.M, G = () => new THREE.Group();
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), cyl = (a, b, h, x = 0, y = 0, z = 0, n = 18) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);
const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
/** What a thing has of its own goes with it. */
export function drop(g) { if (!g) return; g.removeFromParent(); g.traverse(o => { if (!o.isMesh && !o.isSprite || o.userData.shared) return; if (!o.isSprite) o.geometry.dispose(); for (const m of [].concat(o.material)) { if (m.map) m.map.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); }

// ── the truck ──
/** Small, old, cream; its left back door doesn't stay shut. .door: 0 … 1 · .wheels(m): so many metres on · .cargo: what one sees inside */
export function truck() {
    const g = G(), b = G(), cream = "#efe3c4", red = "#a8402f", dark = "#23211f", W = 2.05, y0 = 0.62; g.name = "smTruck"; g.add(b);
    const wing = (z0, z1, y, h, s) => box(0.05, h, z1 - z0, s * W / 2, y + h / 2, (z0 + z1) / 2);
    b.add(fuse([[box(W, 0.12, 3.5, 0, y0, -1.15), "#57504a"], [wing(-2.9, 0.6, y0, 2.0, 1), cream], [wing(-2.9, 0.6, y0, 2.0, -1), cream], [box(W, 0.06, 3.5, 0, y0 + 2.02, -1.15), "#f7efd9"], [box(W, 2.0, 0.06, 0, y0 + 1.0, 0.58), cream], [box(W + 0.03, 0.16, 3.52, 0, y0 + 0.16, -1.15), red], [box(0.07, 2.0, 0.07, W / 2 - 0.02, y0 + 1, -2.9), red], [box(0.07, 2.0, 0.07, -W / 2 + 0.02, y0 + 1, -2.9), red],
        // the cab: a hood, a nose, a roof
        [box(1.86, 0.62, 1.5, 0, 0.86, 1.42), red], [box(1.74, 0.42, 0.85, 0, 1.02, 2.4), red], [box(1.76, 0.1, 1.12, 0, 1.98, 1.16), red], [box(0.09, 0.86, 0.1, 0.83, 1.56, 0.68), red], [box(0.09, 0.86, 0.1, -0.83, 1.56, 0.68), red], [box(0.07, 0.86, 0.07, 0.83, 1.56, 1.72), red], [box(0.07, 0.86, 0.07, -0.83, 1.56, 1.72), red],
        [box(1.94, 0.16, 0.16, 0, 0.58, 2.86), "#c9c6bd"], [box(1.0, 0.3, 0.06, 0, 0.98, 2.84), "#c9c6bd"], [box(1.98, 0.14, 0.14, 0, 0.56, -2.96), "#8d8a84"], [box(0.4, 0.13, 0.03, 0.55, 0.72, -2.99), "#e8d9a0"]], { roughness: 0.55 }));
    b.add(fuse([[cyl(0.13, 0.13, 0.05, 0, 0, 0).rotateX(Math.PI / 2).translate(0.7, 0.98, 2.84), "#fff3cf"], [cyl(0.13, 0.13, 0.05, 0, 0, 0).rotateX(Math.PI / 2).translate(-0.7, 0.98, 2.84), "#fff3cf"], [box(0.12, 0.16, 0.04, 0.9, 0.9, -2.95), "#d23b2e"], [box(0.12, 0.16, 0.04, -0.9, 0.9, -2.95), "#d23b2e"]], { roughness: 0.3 }));
    const glass = new THREE.Mesh(box(1.68, 0.78, 1.06, 0, 1.56, 1.2), M("#3b4a55", { roughness: 0.15, metalness: 0.1 })); b.add(glass);
    const t = canvas(1024, 480, (x, w, h) => { x.fillStyle = cream; x.fillRect(0, 0, w, h); x.fillStyle = red; x.textAlign = "center"; x.font = "italic 900 210px Georgia, serif"; x.fillText("Getz", w / 2, 230); x.fillStyle = "#4b4038"; x.font = "700 62px Georgia, serif"; x.fillText("WEDDINGS · SWEET TABLES", w / 2, 340); x.fillStyle = red; x.fillRect(180, 372, w - 360, 6); }), sm = M("#ffffff", { map: t, roughness: 0.6 });
    for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.36), sm); p.position.set(s * (W / 2 + 0.03), y0 + 1.18, -1.15); p.rotation.y = s * Math.PI / 2; b.add(p); }
    const cargo = new THREE.Mesh(box(W - 0.12, 1.9, 0.02, 0, y0 + 1, 0.5), M("#4a4038", { roughness: 1 })); b.add(cargo); const load = fuse([[box(0.7, 0.55, 0.6, 0.5, y0 + 0.36, -0.4), "#e9e2d2"], [box(0.6, 0.5, 0.6, -0.5, y0 + 0.33, -0.2), "#c99a62"], [box(0.6, 0.4, 0.5, 0.45, y0 + 0.86, -0.4), "#c99a62"], [box(0.8, 0.9, 0.5, -0.45, y0 + 1.0, 0.1), "#ded5c0"], [box(0.12, 1.6, 2.6, 0.92, y0 + 0.9, -1.2), "#6a5d50"]], { roughness: 0.9 }); b.add(load);
    // two doors at the back: one holds
    const leaf = s => { const h = G(), m = new THREE.Mesh(box(W / 2 - 0.05, 1.92, 0.05, s * -(W / 2 - 0.05) / 2, 0.98, 0), M(cream, { roughness: 0.55 })), q = new THREE.Mesh(box(0.05, 0.5, 0.05, s * -(W / 2 - 0.16), 0.9, -0.05), M("#8d8a84", { metalness: 0.4, roughness: 0.4 })); m.castShadow = true; h.add(m, q); h.position.set(s * (W / 2 - 0.02), y0, -2.92); b.add(h); return h; }; const L = leaf(1), R = leaf(-1); void R;
    const wheel = fuse([[cyl(0.36, 0.36, 0.24).rotateZ(Math.PI / 2), dark], [cyl(0.2, 0.2, 0.26).rotateZ(Math.PI / 2), "#b9b4a8"], [box(0.27, 0.07, 0.26), "#7f7a70"]], { roughness: 0.8 }), wheels = [[0.86, 1.98], [-0.86, 1.98], [0.88, -1.9], [-0.88, -1.9]].map(([x, z]) => { const w = new THREE.Mesh(wheel.geometry, wheel.material); w.userData.shared = true; w.position.set(x, 0.36, z); w.castShadow = true; g.add(w); return w; });
    g.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); let k = 0; const A = { g, body: b, load, get door() { return k; }, set door(v) { k = v; L.rotation.y = -v * 2.0; }, wheels(m) { for (const w of wheels) w.rotation.x += m / 0.36; }, dispose() { wheel.geometry.dispose(); wheel.material.dispose(); drop(g); } }; return A;
}
// ── the cake ──
/** Four tiers and a sugar flower. .lean(x, z): how far over it is, x to its left and z forward, −1 … 1: every tier leans on the one below, so it's a curve and not a stick. It never falls. */
export function tower() {
    const g = G(), R = [0.200, 0.160, 0.122, 0.085], H = [0.23, 0.21, 0.19, 0.16], tiers = []; let at = g, y = 0.015; g.name = "smTower"; const white = "#fffaf0", pink = "#f3b7c2", gold = "#e3b94f"; g.add(new THREE.Mesh(cyl(0.235, 0.235, 0.022, 0, 0.0, 0, 30), M("#d8b04a", { metalness: 0.45, roughness: 0.35 })));
    R.forEach((r, i) => {
        const q = G(), h = H[i], L = [[cyl(r, r, h, 0, h / 2, 0, 30), white]]; const beads = (yy, n, s, c) => { for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2; L.push([new THREE.IcosahedronGeometry(s, 1).translate(Math.cos(a) * r, yy, Math.sin(a) * r), c]); } }; beads(0.012, Math.round(r * 120), 0.017, white); beads(h - 0.004, Math.round(r * 90), 0.014, i % 2 ? gold : pink);
        for (let j = 0; j < 7 - i; j++) { const a = j / (7 - i) * Math.PI * 2 + i; for (let e = -2; e <= 2; e++) L.push([new THREE.IcosahedronGeometry(0.0085, 0).translate(Math.cos(a + e * 0.09) * (r + 0.004), h * 0.62 - 0.028 * (1 - (e / 2) ** 2), Math.sin(a + e * 0.09) * (r + 0.004)), i % 2 ? pink : gold]); } if (i === 3) { for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; L.push([new THREE.IcosahedronGeometry(0.030, 1).scale(1, 0.55, 1).translate(Math.cos(a) * 0.034, h + 0.022, Math.sin(a) * 0.034), pink]); } L.push([new THREE.IcosahedronGeometry(0.021, 1).translate(0, h + 0.036, 0), gold]); }
        q.position.y = y; q.add(fuse(L, { roughness: 0.5 })); at.add(q); at = q; y = h; tiers.push(q);
    }); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    return Object.assign(g, { high: H.reduce((s, h) => s + h, 0.05), lean(x, z) { tiers.forEach((q, i) => { const k = i ? 0.16 : 0.05; q.rotation.z = -x * k; q.rotation.x = z * k; }); } });
}
/** White cardboard and a string around it. */
export function carton(w = 0.46, h = 0.26, d = 0.40) { const m = fuse([[box(w, h, d, 0, h / 2, 0), "#f2eee4"], [box(w + 0.012, 0.05, d + 0.012, 0, h - 0.025, 0), "#e4ddcc"], [box(0.014, h + 0.012, d + 0.02, 0, h / 2, 0), "#b8483c"], [box(w + 0.02, h + 0.012, 0.014, 0, h / 2, 0), "#b8483c"], [new THREE.TorusGeometry(0.035, 0.007, 6, 14).translate(0.03, h + 0.02, 0), "#b8483c"], [new THREE.TorusGeometry(0.035, 0.007, 6, 14).translate(-0.03, h + 0.02, 0), "#b8483c"]], { roughness: 0.85 }); m.receiveShadow = true; m.name = "smCarton"; return m; }
/** A kitchen timer one winds up, ten minutes round (round: 3600, an hour). .set(seconds): the dial turns under the notch. */
export function timer(round = 600) {
    const g = G(), t = canvas(256, 256, (x, w) => { x.fillStyle = "#fffdf4"; x.beginPath(); x.arc(128, 128, 127, 0, 7); x.fill(); x.fillStyle = "#26221f"; x.textAlign = "center"; x.textBaseline = "middle"; for (let i = 0; i < (round > 600 ? 60 : 40); i++) { x.save(); x.translate(128, 128); x.rotate(i / (round > 600 ? 60 : 40) * Math.PI * 2); x.fillRect(-1.5, -122, i % (round > 600 ? 5 : 4) ? 2 : 5, i % (round > 600 ? 5 : 4) ? 10 : 18); x.restore(); } x.font = "900 40px Arial, sans-serif"; const n = round > 600 ? 12 : 10; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; x.save(); x.translate(128 + Math.sin(a) * 82, 128 - Math.cos(a) * 82); x.rotate(a); x.fillText(String(round > 600 ? i * 5 : i), 0, 0); x.restore(); } });
    const body = fuse([[cyl(0.064, 0.072, 0.044, 0, 0, 0, 26).rotateX(Math.PI / 2).translate(0, 0.066, -0.012), "#c43c31"], [box(0.10, 0.022, 0.062, 0, 0.004, -0.006), "#c43c31"], [new THREE.ConeGeometry(0.010, 0.018, 4).rotateX(Math.PI).translate(0, 0.137, 0.012), "#fffdf4"]], { roughness: 0.35 }), dial = new THREE.Mesh(new THREE.CircleGeometry(0.058, 30), M("#ffffff", { map: t, roughness: 0.5 })), knob = new THREE.Mesh(box(0.012, 0.056, 0.016), M("#c43c31", { roughness: 0.35 })); dial.position.set(0, 0.066, 0.0115); knob.position.z = 0.008; dial.add(knob); g.add(body, dial); g.name = "smTimer"; g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return Object.assign(g, { set(sec) { dial.rotation.z = cl(sec / round) * Math.PI * 2; } });
}
/** Chrome legs and a yellow seat: it's been standing there since the morning. */
export function chair() { const c = "#c9ccd0", y = "#e2b53c", L = [[box(0.42, 0.06, 0.42, 0, 0.46, 0), y], [box(0.40, 0.24, 0.05, 0, 0.80, -0.20), y]]; for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) L.push([cyl(0.013, 0.013, 0.46, a * 0.18, 0.23, b * 0.18, 8), c]); for (const a of [1, -1]) L.push([cyl(0.013, 0.013, 0.48, a * 0.17, 0.70, -0.19, 8), c]); const m = fuse(L, { roughness: 0.4 }); m.receiveShadow = true; m.name = "smChair"; return m; }
/** Knee high, brick, a stone on top; along x. */
export function wall(len = 3) { const t = canvas(256, 64, (x, w, h) => { x.fillStyle = "#b9a898"; x.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let i = -1; i < 9; i++) { x.fillStyle = ["#9a4a38", "#8d4233", "#a5543f", "#934a3c"][(i * 3 + r * 5 + 8) % 4]; x.fillRect(i * 32 + (r % 2) * 16 + 1, r * 16 + 1, 30, 14); } }); t.wrapS = THREE.RepeatWrapping; t.repeat.x = len / 1.1; const g = G(), a = new THREE.Mesh(box(len, 0.44, 0.2, 0, 0.22, 0), M("#ffffff", { map: t, roughness: 0.95 })), b = P.box(len + 0.06, 0.07, 0.28, "#cfc7b6", 0, 0.475, 0); a.castShadow = a.receiveShadow = b.receiveShadow = true; g.add(a, b); g.name = "smWall"; return g; }

// ── the washing ──
/** A line between two posts, along x, with sheets on it. sheets: [[from, to, colour], …] · .tick(dt, who): the wind, and whoever runs through ({ x, z } in its own metres) */
export function washing(len, sheets) {
    const g = G(), post = "#e9e6de", hi = 2.02; g.name = "smWashing"; g.add(fuse([[cyl(0.035, 0.04, hi + 0.12, len / 2, hi / 2, 0, 10), post], [cyl(0.035, 0.04, hi + 0.12, -len / 2, hi / 2, 0, 10), post], [box(0.05, 0.05, 0.5, len / 2, hi, 0), post], [box(0.05, 0.05, 0.5, -len / 2, hi, 0), post]])); const rope = new THREE.Mesh(cyl(0.006, 0.006, len, 0, 0, 0, 5).rotateZ(Math.PI / 2).translate(0, hi, 0), M("#d9d3c3")); g.add(rope);
    const S = sheets.map(([a, b, c], i) => { const w = b - a, q = new THREE.PlaneGeometry(w, 1.62, 12, 9).translate(0, -0.81, 0), m = new THREE.Mesh(q, M(c, { roughness: 0.9, side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.32 })), pegs = fuse([[box(0.02, 0.07, 0.03, -w / 2 + 0.06, 0.0, 0), "#c99a62"], [box(0.02, 0.07, 0.03, 0, 0.0, 0), "#c99a62"], [box(0.02, 0.07, 0.03, w / 2 - 0.06, 0.0, 0), "#c99a62"]]); m.position.set((a + b) / 2, hi, 0); m.castShadow = m.receiveShadow = true; m.add(pegs); g.add(m); return { m, w, x: (a + b) / 2, p0: q.attributes.position.array.slice(), push: 0, v: 0, hit: false, i }; }); let t = 0;
    return { g, sheets: S, tick(dt, who) {
        t += dt; let hit = null; for (const s of S) {
            const near = who && Math.abs(who.x - s.x) < s.w / 2 + 0.25, d = near ? who.z : 9, to = near && Math.abs(d) < 0.9 ? (d >= 0 ? 1 : -1) * (0.9 - Math.abs(d)) * -1.0 : 0; if (near && Math.abs(d) < 0.35 && !s.hit) { s.hit = true; hit = s; s.v += (who.v || 1) * 2.2; } if (!near) s.hit = false;
            s.v += ((to - s.push) * 46 - s.v * 5.5) * dt; s.push = cl(s.push + s.v * dt, -1.1, 1.1); const a = s.m.geometry.attributes.position; for (let j = 0; j < a.count; j++) { const x = s.p0[j * 3], y = s.p0[j * 3 + 1], k = -y / 1.62, u = near ? Math.exp(-(((who.x - s.x - x) / 0.55) ** 2)) : 0.5; a.setZ(j, k * (0.10 * Math.sin(t * 1.7 + x * 1.9 + s.i) + 0.035 * Math.sin(t * 4.1 + x * 5) + s.push * (0.35 + 0.9 * u))); a.setY(j, y + Math.abs(s.push) * k * k * 0.42 * (0.4 + u)); } a.needsUpdate = true; s.m.geometry.computeVertexNormals();
        } return hit;
    } };
}

// ── the coins ──
/** Coins somebody has lost, in the town's metres: put([{ x, z, n }]) lays some out (n: which note), fall(x, z, n, v) lets one drop out of something. tick(dt, who, reach) → the ones she has just picked up. They're chocolate: no purse hears of them. */
export class Coins {
    constructor(root, V, cap = 90) { const p = coinParts(); this.V = V; this.L = []; this.t = 0; this.m = new THREE.InstancedMesh(p.geo, p.mat, cap); this.m.userData.shared = true; this.m.name = "smChocolate"; this.m.frustumCulled = false; this.m.castShadow = true; this.m.count = 0; this.cap = cap; root.add(this.m); this.M_ = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.s = new THREE.Vector3(); this.p = new THREE.Vector3(); }
    put(list, k = 0.62) { for (const c of list) this.L.push({ x: c.x, z: c.z, n: c.n, y: 0.62, k: c.k || k, t: c.wait ? -c.wait : 1, got: -1, row: c.row }); }
    fall(x, z, n, v = [0, 0], k = 0.62, up = 1.5) { this.L.push({ x, z, n, y: 1.3, k, vx: v[0], vz: v[1], vy: up, air: true, t: 1, got: -1 }); }
    tick(dt, who, reach) {
        this.t += dt; const out = []; let i = 0; for (const c of this.L) {
            if (c.t < 1) { c.t += dt; if (c.t < 0) continue; } if (c.air) { c.vy -= 13 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; if (c.y < 0.3 && c.vy < 0) { c.vy *= -0.5; c.vx *= 0.55; c.vz *= 0.55; c.y = 0.3; c.hop = (c.hop || 0) + 1; if (c.hop > 3) { c.air = false; c.rise = 0; } } } else if (c.rise != null) { c.rise += dt; c.y += (0.62 - c.y) * Math.min(1, dt * 4); }
            if (c.got < 0 && who && (!c.air || c.hop > 1) && Math.hypot(who.x - c.x, who.z - c.z) < reach) { c.got = 0; out.push(c); } let y = c.y + (c.air ? 0 : 0.05 * Math.sin(this.t * 2.6 + c.x + c.z)), k = c.k * cl(c.t < 1 ? c.t * 5 : 1, 0.01, 1); if (c.got >= 0) { c.got += dt * 3.2; const u = Math.min(1, c.got); y += Math.sin(u * Math.PI) * 0.7 + u * 0.4; k *= 1 - u * u; if (who) { c.x += (who.x - c.x) * u * 0.4; c.z += (who.z - c.z) * u * 0.4; } }
            if (c.got >= 1 || i >= this.cap) continue; this.e.set(c.air ? this.t * 9 : 0, this.t * (c.got >= 0 ? 14 : 2.1) + c.x * 0.4 + c.z * 0.4, 0); this.m.setMatrixAt(i++, this.M_.compose(this.p.set(c.x, y, c.z), this.q.setFromEuler(this.e), this.s.setScalar(k)));
        } this.m.count = i; this.m.instanceMatrix.needsUpdate = true; this.L = this.L.filter(c => c.got < 1); return out;
    }
    dispose() { this.m.removeFromParent(); this.m.dispose(); }
}

// ── the kitchen ──
/** Two steel doors in a white frame, a lamp over them, and light behind. Stands against a wall, opens toward +z. .opens(0 … 1) */
export function kitchen() {
    const g = G(), steel = M("#aeb4b8", { metalness: 0.35, roughness: 0.4 }), w = 0.92, h = 2.16; g.name = "smKitchen"; g.add(fuse([[box(0.12, h + 0.12, 0.6, w + 0.06, (h + 0.12) / 2, -0.2), "#e7e2d6"], [box(0.12, h + 0.12, 0.6, -w - 0.06, (h + 0.12) / 2, -0.2), "#e7e2d6"], [box(w * 2 + 0.24, 0.12, 0.6, 0, h + 0.06, -0.2), "#e7e2d6"], [box(2.6, 0.12, 1.2, 0, 0.0, 0.5), "#bcb5a6"], [box(0.3, 0.1, 0.6, 0, h + 0.34, 0.0), "#3a3d42"]]));
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w * 2, h).translate(0, h / 2 + 0.06, 0.02), new THREE.MeshBasicMaterial({ color: "#ffe9bd" })), lampe = new THREE.Mesh(box(0.2, 0.05, 0.2, 0, h + 0.27, 0.14), new THREE.MeshBasicMaterial({ color: "#fff2cc" })); g.add(back, lampe);
    const leaf = s => { const q = G(), m = new THREE.Mesh(box(w, h, 0.05, -s * w / 2, h / 2 + 0.06, 0), steel), r = new THREE.Mesh(cyl(0.12, 0.12, 0.056, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(-s * w / 2, 1.55, 0), M("#ffe9bd", { emissive: "#ffdf9f", emissiveIntensity: 0.7 })); m.castShadow = true; q.add(m, r); q.position.set(s * w, 0, 0.08); g.add(q); return q; }, A = leaf(1), B = leaf(-1); let k = 0;
    return Object.assign(g, { opens(v) { k = v; A.rotation.y = v * 1.95; B.rotation.y = -v * 1.95; }, isOpen: () => k > 0.9 });
}
/** Soft round white, for steam. */
let puff = null; export const steam = () => { puff = puff || canvas(64, 64, x => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,.85)"); r.addColorStop(0.5, "rgba(255,255,255,.32)"); r.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = r; x.fillRect(0, 0, 64, 64); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 })); s.userData.shared = true; return s; };
