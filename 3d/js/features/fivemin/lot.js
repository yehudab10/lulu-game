// features/fivemin/lot.js — the municipal parking lot on East 8th Street, where Mirel's house was (story.md 2.1 and 2.3). The regular town leaves the ground there empty for features/parking, which isn't on this
// page: here it's a plain piece of old asphalt, with its lines nearly gone. Night (eighth.js) and morning (drying.js) stand on the same one. What's left of the house: the outline of its walls, patched, with a gap
// in front; and in the gap a doorstep nobody took out, with a little green paint on it. In the morning a puddle lies there, and in the puddle is a green door.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";

const W = 26, D = 20;
/** In the lot's own metres (x along the street, z out to it): the house, the gap in its front wall, the doorstep, the booth (turned toward the lot), and where one drives in. */
export const LOT = { w: W, d: D, house: [-5.2, 4.4, -8.2, 1.0], gap: 1.5, sill: [1.5, 0.76], booth: [-9.4, -5.6, 0.75], way: 1 };
function ground() {
    const c = document.createElement("canvas"); c.width = 832; c.height = 640; const x = c.getContext("2d"), k = 32; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    x.fillStyle = "#4b4746"; x.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 9000; i++) { const v = 52 + r() * 48; x.fillStyle = `rgba(${v | 0},${v | 0},${v * 0.98 | 0},.5)`; x.fillRect(r() * c.width, r() * c.height, 1 + r() * 2, 1 + r() * 2); }
    for (let i = 0; i < 7; i++) { x.fillStyle = `rgba(${i % 2 ? "38,36,38" : "88,84,82"},.35)`; x.beginPath(); x.ellipse(r() * c.width, r() * c.height, 30 + r() * 80, 20 + r() * 40, r() * 3, 0, 7); x.fill(); }
    // (somebody has patched a long piece: where the walls stood)
    { const [a, b, e, f] = LOT.house, wall = (x0, z0, x1, z1) => x.fillRect((x0 + W / 2) * k, (z0 + D / 2) * k, (x1 - x0) * k, (z1 - z0) * k), g = 0.72; x.fillStyle = "rgba(26,24,27,.72)"; wall(a, e, b, e + 0.45); wall(a, e, a + 0.45, f); wall(b - 0.45, e, b, f); wall(a, f - 0.45, LOT.gap - g, f); wall(LOT.gap + g, f - 0.45, b, f); wall(-0.9, e, -0.55, -3.2); }
    x.strokeStyle = "#1f1d1f"; x.lineWidth = 1.6; for (let i = 0; i < 9; i++) { let a = r() * c.width, b = r() * c.height; x.beginPath(); x.moveTo(a, b); for (let n = 0; n < 9; n++) { a += (r() - 0.5) * 70; b += (r() - 0.4) * 50; x.lineTo(a, b); } x.stroke(); }
    for (let i = 0; i <= 9; i++) for (let y = 0; y < 5 * k; y += 5) if (r() > 0.28) { x.fillStyle = `rgba(226,222,208,${0.3 + r() * 0.45})`; x.fillRect((1.7 + i * 2.5) * k, y + 14, 3.6, 5); x.fillRect((1.7 + i * 2.5) * k, c.height - y - 90, 3.6, 5); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** The lot, laid into the world where the town left room for it: { g, dispose } (null: there's none in this town). */
export function lot() {
    const s = ctx.town && ctx.town.spot && ctx.town.spot("parkLot"); if (!s || s.lotX == null) return null; const g = new THREE.Group(), t = ground(), gone = [t], own = (geo, mat) => { gone.push(geo, mat); return new THREE.Mesh(geo, mat); }; g.name = "smLot";
    const ox = s.lotX, oz = s.lotZ; g.position.set(ox - s.nx * D / 2, 0, oz - s.nz * D / 2); g.rotation.y = Math.atan2(s.nx, s.nz);        // (+z: out to the street)
    const pad = own(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); pad.position.y = 0.05; pad.receiveShadow = true; g.add(pad);
    const stone = new THREE.MeshStandardMaterial({ color: "#a9a398", roughness: 0.95 }), kerb = own(new THREE.BoxGeometry(W, 0.16, 0.24), stone); kerb.position.set(0, 0.1, -D / 2); g.add(kerb); for (const q of [-1, 1]) { const e = own(new THREE.BoxGeometry(0.24, 0.16, D), stone); e.position.set(q * W / 2, 0.1, 0); g.add(e); }
    const post = new THREE.CylinderGeometry(0.09, 0.1, 0.95, 8), yellow = new THREE.MeshStandardMaterial({ color: "#c9a13a", roughness: 0.7 }), posts = new THREE.InstancedMesh(post, yellow, 6), m = new THREE.Matrix4(); gone.push(post, yellow); for (let i = 0; i < 6; i++) posts.setMatrixAt(i, m.makeTranslation(-W / 2 + 1.6 + i * (W - 3.2) / 5, 0.48, -D / 2 + 0.5)); posts.castShadow = true; g.add(posts);
    // over the sidewalk, where the kerb is let down
    const way = own(new THREE.PlaneGeometry(6, 5.6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#5d5956", roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); way.position.set(LOT.way, 0.055, D / 2 + 2.7); way.receiveShadow = true; g.add(way);
    const worn = own(new THREE.BoxGeometry(1.34, 0.1, 0.36), new THREE.MeshStandardMaterial({ color: "#d6cfbf", roughness: 0.55 })); worn.position.set(LOT.sill[0], 0.06, LOT.sill[1]); g.add(worn);
    const left = own(chips(), new THREE.MeshStandardMaterial({ color: "#2f7d4d", roughness: 0.5 })); left.position.copy(worn.position); g.add(left);
    // (and of the frame around it two short ends, sawn off)
    const jamb = new THREE.MeshStandardMaterial({ color: "#2f7d4d", roughness: 0.55 }), cut = new THREE.MeshStandardMaterial({ color: "#b79a70", roughness: 0.8 }); for (const [dx, h] of [[-0.74, 0.34], [0.74, 0.2]]) { const o = own(new THREE.BoxGeometry(0.13, h, 0.17), jamb); o.position.set(LOT.sill[0] + dx, 0.03 + h / 2, LOT.sill[1]); o.castShadow = true; const q = own(new THREE.BoxGeometry(0.125, 0.012, 0.165), cut); q.position.set(o.position.x, 0.037 + h, LOT.sill[1]); g.add(o, q); }
    const hut = booth(gone); hut.g.position.set(LOT.booth[0], 0.05, LOT.booth[1]); hut.g.rotation.y = LOT.booth[2]; g.add(hut.g);
    ctx.scene.add(g); return { hut, jamb, g, w: W, d: D, dispose() { g.removeFromParent(); posts.dispose(); for (const q of new Set(gone)) q.dispose(); } };
}
/** What's left of the green paint: a few flakes along the doorstep. */
function chips() {
    const p = [], ix = [], q = (x, z, w, d) => { const i = p.length / 3; p.push(x, 0.052, z, x + w, 0.052, z + d * 0.3, x + w * 0.8, 0.052, z + d, x - w * 0.1, 0.052, z + d * 0.8); ix.push(i, i + 2, i + 1, i, i + 3, i + 2); }, f = (x, w, y, h) => { const i = p.length / 3; p.push(x, y, 0.182, x + w, y + 0.008, 0.182, x + w * 0.9, y + h, 0.182, x + 0.02, y + h * 0.8, 0.182); ix.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    q(-0.66, -0.17, 0.3, 0.13); q(-0.3, -0.16, 0.14, 0.06); q(0.34, -0.17, 0.3, 0.16); q(0.02, -0.165, 0.1, 0.05); q(0.55, 0.02, 0.09, 0.08); f(-0.64, 0.34, -0.03, 0.07); f(-0.1, 0.16, 0, 0.04); f(0.3, 0.33, -0.04, 0.08); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/** The booth: a small house for one person and a stool. pane: the part of the window that slides (x). */
function booth(gone) {
    const g = new THREE.Group(), S = (c, r = 0.85, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, o)); gone.push(m); return m; }, B = (m, x, y, z, w, h, d) => { const q = new THREE.BoxGeometry(w, h, d); gone.push(q); const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, wall = S("#7d8f86"), trim = S("#d9d2c0"), dark = S("#0c1016", 0.25), glass = S("#16202b", 0.12), roof = S("#4a4e52"); g.name = "smBooth";
    B(wall, 0, 0.5, 0, 1.5, 1.0, 1.4); B(wall, -0.7, 1.55, 0, 0.1, 1.1, 1.4); B(wall, 0.7, 1.55, 0, 0.1, 1.1, 1.4); B(wall, 0, 1.55, -0.65, 1.5, 1.1, 0.1); B(roof, 0, 2.16, 0.06, 1.8, 0.12, 1.75); B(trim, 0, 1.03, 0.74, 1.56, 0.06, 0.24); B(trim, 0, 2.06, 0.7, 1.5, 0.08, 0.08); B(dark, 0, 1.55, -0.5, 1.3, 1.0, 0.04); B(glass, 0.33, 1.55, 0.66, 0.66, 0.98, 0.03); const pane = B(glass, -0.33, 1.55, 0.69, 0.66, 0.98, 0.03);
    const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#e9e3d2"; x.fillRect(0, 0, 256, 128); x.fillStyle = "#26425c"; x.textAlign = "center"; x.font = "900 40px Arial, sans-serif"; x.fillText("MUNICIPAL", 128, 50, 236); x.fillText("PARKING", 128, 98, 236); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; gone.push(t); const sg = new THREE.PlaneGeometry(1.1, 0.55); gone.push(sg); const sign = new THREE.Mesh(sg, S("#fff", 0.8, { map: t })); sign.position.set(0, 0.6, 0.71); g.add(sign);
    return { g, pane, lit: [wall, trim] };
}
