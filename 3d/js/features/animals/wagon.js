// features/animals/wagon.js — 🛻 Zalmen's animal wagon: a slatted wooden trailer with its ramp down. One vertex-coloured mesh (1 draw), built once.
import * as THREE from "three";
import { Geo } from "../farm/geo.js";
import { COL } from "../farm/data.js";

let GEO = null, SIGN = null, MAT = null;
export const BED = { y: 0.52, len: 3.6, w: 2.0, ramp: 1.9 };      // (+z = the front, the ramp goes down at −z)
/** The ramp's foot + a place in the bed, in the wagon's own metres. */
export const GATE = { x: 0, z: -(BED.len / 2 + BED.ramp + 0.35) };
export const place = i => ({ x: (i % 2 ? 0.45 : -0.45), z: BED.len / 2 - 0.55 - Math.floor(i / 2) * 1.0 });
function geo() {
    if (GEO) return GEO;
    const g = new Geo(5), { w, len, y, ramp } = BED, W = w / 2, Z = len / 2;
    g.box(-W, W, y - 0.12, y, -Z, Z, COL.woodDark, 0.1);
    for (let i = 0; i < 9; i++) g.box(-W + 0.04, W - 0.04, y, y + 0.02, -Z + i * 0.4 + 0.02, -Z + i * 0.4 + 0.36, i % 2 ? COL.wood : COL.woodLight, 0.12);
    for (const s of [-1, 1]) { for (const h of [0.28, 0.56, 0.84]) g.box(s * W - 0.04, s * W + 0.04, y + h - 0.09, y + h + 0.09, -Z, Z, h === 0.56 ? COL.barn : COL.barnDark, 0.1); for (const z of [-Z + 0.05, -Z / 3, Z / 3, Z - 0.05]) g.box(s * W - 0.07, s * W + 0.07, y - 0.1, y + 1.05, z - 0.05, z + 0.05, COL.trim); }
    for (const h of [0.28, 0.56, 0.84]) g.box(-W, W, y + h - 0.09, y + h + 0.09, Z - 0.04, Z + 0.04, h === 0.56 ? COL.barn : COL.barnDark, 0.1);
    // the ramp: planks + cleats, lying on the street
    const zb = -Z, ze = -Z - ramp; g.quad([-0.8, y, zb], [0.8, y, zb], [0.8, 0.03, ze], [-0.8, 0.03, ze], COL.woodLight, true);
    for (let i = 1; i < 6; i++) { const k = i / 6; g.box(-0.76, 0.76, y * (1 - k) + 0.01, y * (1 - k) + 0.06, zb - ramp * k - 0.04, zb - ramp * k + 0.04, COL.wood); }
    // straw, wheels, the drawbar
    for (let i = 0; i < 16; i++) g.chip((g.rnd() - 0.5) * 1.7, y + 0.03, (g.rnd() - 0.5) * 3.3, g.rnd() * 6, 0.06, 0.4, i % 2 ? COL.hay : COL.hayDark);
    for (const s of [-1, 1]) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283, x = s * (W + 0.17), P = (q, r) => [x, 0.42 + Math.sin(q) * r, Math.cos(q) * r]; g.quad(P(a, 0.42), P(b, 0.42), P(b, 0.3), P(a, 0.3), "#2b2b2e", true); g.tri([x, 0.42, 0], P(a, 0.3), P(b, 0.3), i % 2 ? COL.trim : COL.awning1); g.tri([x, 0.42, 0], P(b, 0.3), P(a, 0.3), i % 2 ? COL.trim : COL.awning1); g.quad([x - 0.09, P(a, 0.42)[1], P(a, 0.42)[2]], [x - 0.09, P(b, 0.42)[1], P(b, 0.42)[2]], [x + 0.09, P(b, 0.42)[1], P(b, 0.42)[2]], [x + 0.09, P(a, 0.42)[1], P(a, 0.42)[2]], "#232326", true); } }
    g.stick(-0.6, y - 0.1, Z, 0, 0.4, Z + 1.2, 0.09, COL.metal); g.stick(0.6, y - 0.1, Z, 0, 0.4, Z + 1.2, 0.09, COL.metal); g.box(-0.04, 0.04, 0, 0.42, Z + 1.1, Z + 1.18, COL.metal);
    return (GEO = g.geometry());
}
export function makeWagon() {
    MAT = MAT || new THREE.MeshLambertMaterial({ vertexColors: true });
    if (!SIGN) { const c = document.createElement("canvas"); c.width = 512; c.height = 96; const g = c.getContext("2d"); g.fillStyle = "#FBF3DC"; g.fillRect(0, 0, 512, 96); g.fillStyle = "#7a2a1c"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 52px Fredoka, 'Trebuchet MS', Arial, sans-serif"; g.fillText("KUGEL ACRES", 256, 50); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; SIGN = new THREE.MeshLambertMaterial({ map: t }); }
    const g = new THREE.Group(), m = new THREE.Mesh(geo(), MAT); g.name = "KugelWagon"; m.castShadow = true; g.add(m);
    const sg = new THREE.PlaneGeometry(1.9, 0.36), a = []; for (const s of [-1, 1]) { const q = new THREE.Mesh(sg, SIGN); q.position.set(s * (BED.w / 2 + 0.06), BED.y + 0.56, 0); q.rotation.y = s * Math.PI / 2; g.add(q); a.push(q); }
    return { group: g, dispose() { g.removeFromParent(); sg.dispose(); } };
}
