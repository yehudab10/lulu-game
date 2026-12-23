// features/bigshot/props.js — 🥤 the cup, the dark glasses, and what the fourth one carries today: a handful of small shapes each, made once,
// shared by whoever holds one. A prop hangs on a limb of a Person (core/people.js): its frame is the person's own.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const G = new Map(); let MAT = null;
const mat = () => MAT || (MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
function tint(g, hex) { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; }
const box = (w, h, d, x, y, z, c) => tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c);
const cyl = (a, b, h, x, y, z, c, s = 12) => tint(new THREE.CylinderGeometry(a, b, h, s).translate(x, y, z), c);
const ball = (r, x, y, z, c) => tint(new THREE.SphereGeometry(r, 10, 7).translate(x, y, z), c);
const MAKE = {
    // (big: it has to read on a phone, from six meters)
    cup: () => [cyl(0.115, 0.08, 0.26, 0, 0.13, 0, "#FF4F93", 16), cyl(0.118, 0.112, 0.07, 0, 0.17, 0, "#FFFFFF", 16), cyl(0.125, 0.125, 0.025, 0, 0.27, 0, "#F8BBD0", 16), cyl(0.012, 0.012, 0.24, 0.03, 0.38, 0, "#D50000", 6), cyl(0.012, 0.012, 0.09, 0.07, 0.49, 0, "#D50000", 6)],
    cup2: () => [cyl(0.085, 0.06, 0.2, 0, 0.1, 0, "#26A69A", 14), cyl(0.092, 0.092, 0.02, 0, 0.205, 0, "#E0F2F1", 14), cyl(0.01, 0.01, 0.17, 0.02, 0.28, 0, "#FFFFFF", 6)],
    hat: () => [cyl(0.24, 0.26, 0.04, 0, 0, 0, "#6D4C41", 18), cyl(0.15, 0.17, 0.12, 0, 0.07, 0, "#8D6E63", 18), cyl(0.115, 0.08, 0.26, 0, 0.26, 0, "#FF4F93", 16), cyl(0.125, 0.125, 0.025, 0, 0.4, 0, "#F8BBD0", 16), cyl(0.012, 0.012, 0.24, 0.03, 0.5, 0, "#D50000", 6)],
    glasses: () => [box(0.15, 0.085, 0.02, -0.095, 0, 0, "#0A0A0C"), box(0.15, 0.085, 0.02, 0.095, 0, 0, "#0A0A0C"), box(0.06, 0.02, 0.02, 0, 0.02, 0, "#0A0A0C"), box(0.02, 0.02, 0.2, -0.175, 0.015, -0.1, "#0A0A0C"), box(0.02, 0.02, 0.2, 0.175, 0.015, -0.1, "#0A0A0C")],
    tie: () => [box(0.17, 0.2, 0.02, 0, 0, 0, "#F5F5F5"), box(0.055, 0.05, 0.025, 0, 0.07, 0.008, "#8E1E1E"), box(0.05, 0.24, 0.02, 0, -0.06, 0.012, "#B71C1C")],
    ladder: () => [box(0.05, 2.1, 0.05, -0.2, 0, 0, "#C9A227"), box(0.05, 2.1, 0.05, 0.2, 0, 0, "#C9A227"), ...[-0.85, -0.5, -0.15, 0.2, 0.55, 0.9].map(y => box(0.4, 0.045, 0.035, 0, y, 0, "#A67C1E"))],
    cone: () => [box(0.36, 0.04, 0.36, 0, 0, 0, "#263238"), cyl(0.03, 0.14, 0.5, 0, 0.26, 0, "#FF6D00", 14), cyl(0.075, 0.1, 0.1, 0, 0.28, 0, "#FFFFFF", 14)],
    plant: () => [cyl(0.15, 0.1, 0.22, 0, 0.1, 0, "#B5623A", 12), ...[[0, 0.42, 0, 0.17], [0.12, 0.35, 0.06, 0.12], [-0.12, 0.36, -0.04, 0.12], [0.02, 0.56, -0.02, 0.1]].map(([x, y, z, r]) => ball(r, x, y, z, "#4F8A3A"))],
    umbrella: () => [cyl(0.014, 0.014, 0.95, 0, 0.1, 0, "#4E342E", 6), cyl(0.03, 0.055, 0.6, 0, 0.18, 0, "#283593", 10), cyl(0.05, 0.02, 0.05, 0, -0.4, 0, "#4E342E", 8)],
    clipboard: () => [box(0.26, 0.36, 0.02, 0, 0, 0, "#8D6E63"), box(0.22, 0.29, 0.012, 0, -0.015, 0.014, "#FFFFFF"), box(0.1, 0.035, 0.03, 0, 0.165, 0.012, "#B0BEC5"), ...[0.07, 0.03, -0.01, -0.05, -0.09].map(y => box(0.15, 0.01, 0.004, 0, y, 0.022, "#90A4AE"))],
};
export function prop(name) {
    let g = G.get(name);
    if (!g) { g = mergeGeometries(MAKE[name]().map(x => { x.deleteAttribute("uv"); return x; })); G.set(name, g); }
    const m = new THREE.Mesh(g, mat()); m.name = "bigshot:" + name; m.castShadow = false; return m;
}
