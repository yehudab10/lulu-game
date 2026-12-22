// features/bigidea/props.js — 🥒 the things people bring to a fight or a feast (roadmap 88, step 2): little code-built models in one
// frame each (x = along the street from the board, z = in from it, y up), merged into ONE mesh a scene. build([ids]) → geometry.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const paint = (g, hex) => { if (g.index) g = g.toNonIndexed(); const n = g.attributes.position.count, k = new THREE.Color(hex), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g; };
const box = (w, h, d, x, y, z, c, ry = 0, rx = 0) => paint(new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateY(ry).translate(x, y, z), c);
const cyl = (r0, r1, h, x, y, z, c, seg = 10, rz = 0, ry = 0) => paint(new THREE.CylinderGeometry(r0, r1, h, seg).rotateZ(rz).rotateY(ry).translate(x, y, z), c);
const ball = (r, x, y, z, c, sy = 1) => paint(new THREE.SphereGeometry(r, 8, 6).scale(1, sy, 1).translate(x, y, z), c);
const table = (x, z, w = 1.3, top = "#FAFAFA") => [box(w, 0.05, 0.6, x, 0.74, z, top), ...[-1, 1].flatMap(s => [-1, 1].map(q => box(0.04, 0.72, 0.04, x + s * (w / 2 - 0.08), 0.36, z + q * 0.24, "#90A4AE")))];
const chair = (x, z, c = "#4FC3F7") => [box(0.42, 0.04, 0.4, x, 0.44, z, c), box(0.42, 0.4, 0.04, x, 0.72, z + 0.2, c), ...[-1, 1].flatMap(s => [-1, 1].map(q => box(0.03, 0.44, 0.03, x + s * 0.18, 0.22, z + q * 0.17, "#CFD8DC")))];
const barrel = (x, z, h = 0.86) => [cyl(0.3, 0.27, h, x, h / 2, z, "#8D5A2B", 12), cyl(0.31, 0.31, 0.05, x, h * 0.25, z, "#546E7A", 12), cyl(0.33, 0.33, 0.05, x, h * 0.72, z, "#546E7A", 12), cyl(0.26, 0.26, 0.03, x, h + 0.01, z, "#7CB342", 12), ...[0, 2.1, 4.2].map(a => cyl(0.05, 0.05, 0.24, x + Math.cos(a) * 0.12, h + 0.05, z + Math.sin(a) * 0.12, "#558B2F", 7, 1.3, a))];
const cone = (x, z) => [cyl(0.03, 0.15, 0.5, x, 0.27, z, "#FF6D00", 10), cyl(0.085, 0.11, 0.12, x, 0.32, z, "#FFFFFF", 10), box(0.36, 0.04, 0.36, x, 0.02, z, "#E65100")];
const pot = (x, y, z, c) => [cyl(0.2, 0.18, 0.24, x, y + 0.12, z, c, 12), cyl(0.21, 0.21, 0.03, x, y + 0.25, z, "#ECEFF1", 12), ball(0.03, x, y + 0.29, z, "#37474F"), box(0.5, 0.03, 0.05, x, y + 0.17, z, "#37474F")];
const papers = (x, y, z, n = 4) => Array.from({ length: n }, (_, i) => box(0.21, 0.012, 0.29, x + (i % 2 ? 0.02 : -0.02), y + i * 0.014, z, i % 2 ? "#FFFFFF" : "#FFF9C4", i * 0.17));
const fish = (x, y, z, a, c = "#90A4AE") => [paint(new THREE.SphereGeometry(0.13, 7, 5).scale(1.6, 0.5, 0.7).rotateY(a).translate(x, y, z), c), paint(new THREE.ConeGeometry(0.08, 0.13, 4).rotateZ(Math.PI / 2).translate(0.23, 0, 0).rotateY(a).translate(x, y, z), "#78909C")];
const letter = { N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]] };
const chalk = (ch, x, z, s, c) => letter[ch].map(([a, b, e, f]) => { const L = Math.hypot(e - a, f - b) * s, an = Math.atan2(f - b, e - a); return box(L + 0.1, 0.012, 0.13, x + (a + e) / 2 * s, 0.158, z + (b + f) / 2 * s, c, -an); });

const MAKE = {
    table: () => [...table(2.7, 1.5), ...papers(2.5, 0.77, 1.5, 6), ...papers(2.95, 0.77, 1.55, 3), cyl(0.012, 0.012, 0.16, 2.75, 0.79, 1.4, "#1565C0", 6, 1.4)],
    papers: () => [box(0.42, 0.3, 0.14, 2.5, 0.3, 1.3, "#5D4037"), box(0.14, 0.05, 0.04, 2.5, 0.48, 1.3, "#3E2723"), ...papers(2.95, 0.16, 1.5, 7)],
    sale: () => [...table(2.9, 1.4, 1.5, "#FFEB3B"), ...[0, 1, 2, 3].map(i => ball(0.1, 2.45 + i * 0.26, 0.87, 1.4, ["#E53935", "#FB8C00", "#43A047", "#FDD835"][i])), box(0.5, 0.34, 0.03, 2.9, 1.12, 1.15, "#E53935")],
    chairs: () => [...chair(1.9, 1.45), ...chair(2.65, 2.25, "#FFB74D"), ...chair(1.15, 2.25, "#AED581")],
    crate: () => [...[0, 1, 2].map(i => box(0.6, 0.09, 0.44, 1.9, 0.06 + i * 0.13 + 0.02, 1.35, i % 2 ? "#EF5350" : "#E53935"))],
    cones: () => [...cone(1.1, 0.75), ...cone(2.9, 0.75), ...cone(2.9, 2.6), box(1.8, 0.05, 0.02, 2, 0.46, 0.75, "#FDD835")],
    brick: () => [box(0.24, 0.1, 0.12, 2.5, 0.2, 1.3, "#BF360C", 0.4), box(0.16, 0.012, 0.12, 2.5, 0.26, 1.3, "#FFFFFF", 0.4)],
    herring: () => Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 0.9 * Math.sqrt(i / 34); return fish(3 + Math.cos(a) * r, 0.2 + (1 - r) * 0.34 * (0.6 + (i % 3) * 0.2), 1.6 + Math.sin(a) * r * 0.7, a, i % 3 ? "#90A4AE" : "#B0BEC5"); }).flat(),
    strollers: () => [0, 1, 2, 3, 4].flatMap(i => { const x = 0.9 + i * 0.85, z = 0.95, c = ["#EC407A", "#26A69A", "#5C6BC0", "#FFA726", "#8D6E63"][i]; return [box(0.44, 0.26, 0.6, x, 0.62, z, c), paint(new THREE.CylinderGeometry(0.24, 0.24, 0.44, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(x, 0.74, z - 0.16), c), ball(0.11, x, 0.8, z + 0.04, "#FFCCAA"), box(0.4, 0.03, 0.03, x, 0.98, z + 0.44, "#37474F"), box(0.03, 0.5, 0.03, x - 0.19, 0.74, z + 0.36, "#37474F", 0, 0.5), box(0.03, 0.5, 0.03, x + 0.19, 0.74, z + 0.36, "#37474F", 0, 0.5), ...[-1, 1].flatMap(s => [-1, 1].map(q => cyl(0.11, 0.11, 0.05, x + s * 0.2, 0.27, z + q * 0.24, "#212121", 10, Math.PI / 2)))]; }),
    chalk: () => [...chalk("N", 1.2, 0.7, 1.7, "#F48FB1"), ...chalk("O", 3.4, 0.7, 1.7, "#81D4FA"), ...[0, 1, 2, 3].map(i => cyl(0.02, 0.02, 0.12, 2.6 + i * 0.13, 0.17, 2.75, ["#F48FB1", "#81D4FA", "#FFF59D", "#A5D6A7"][i], 6, 1.5, i))],
    barrels: () => [0, 1, 2, 3, 4].flatMap(i => barrel(0.95 + i * 0.68, 0.75)).concat(barrel(1.4, 1.5, 0.8), barrel(4.4, 1.3, 0.8)),
    crumbs: () => Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = 1.1 * Math.sqrt(i / 22); const x = 2.6 + Math.cos(a) * r, z = 1.5 + Math.sin(a) * r * 0.8, y = 0.15; return i % 2 ? [box(0.04, 0.02, 0.04, x, y + 0.01, z, "#D7A86E")] : [paint(new THREE.SphereGeometry(0.1, 7, 5).scale(1, 0.8, 1.5).rotateY(a).translate(x, y + 0.13, z), i % 4 ? "#90A4AE" : "#78909C"), ball(0.055, x + Math.sin(a) * 0.14, y + 0.25, z + Math.cos(a) * 0.14, "#546E7A"), box(0.02, 0.08, 0.02, x, y + 0.03, z, "#FF7043")]; }).flat(),
    pots: () => [...table(3.2, 2.2, 2.4, "#E3F2FD"), ...["#E53935", "#1E88E5", "#8E24AA", "#43A047"].flatMap((c, i) => pot(2.35 + i * 0.56, 0.77, 2.2, c))],
    stage: () => [box(2.2, 0.3, 1.3, 3.2, 0.29, 2.4, "#6D4C41"), box(2.3, 0.05, 1.4, 3.2, 0.46, 2.4, "#8D6E63"), cyl(0.015, 0.015, 1.15, 3.2, 1.05, 1.95, "#263238", 6), ball(0.055, 3.2, 1.66, 1.95, "#424242"), ...[-1, 1].flatMap(s => [box(0.4, 0.72, 0.36, 3.2 + s * 1.42, 0.5, 2.2, "#212121"), cyl(0.13, 0.13, 0.02, 3.2 + s * 1.42, 0.62, 2.01, "#757575", 12).rotateX(0)])],
    rockets: () => [0, 1, 2, 3, 4].flatMap(i => { const x = 2.4 + i * 0.4, c = ["#E53935", "#1E88E5", "#FDD835", "#43A047", "#8E24AA"][i]; return [cyl(0.055, 0.055, 0.36, x, 0.62, 2.2, c, 8), cyl(0.001, 0.075, 0.13, x, 0.86, 2.2, "#FFFFFF", 8), cyl(0.01, 0.01, 0.5, x, 0.38, 2.2, "#8D6E63", 5)]; }).concat([box(2.2, 0.22, 0.3, 3.2, 0.25, 2.2, "#A1887F")]),
    longtable: () => { const L = [box(5.6, 0.05, 0.72, 4.5, 0.74, 1.8, "#FFFFFF"), box(5.62, 0.26, 0.02, 4.5, 0.62, 1.44, "#FFFFFF"), box(5.62, 0.26, 0.02, 4.5, 0.62, 2.16, "#FFFFFF")]; for (let i = 0; i < 6; i++) { const x = 2 + i * 1; L.push(box(0.04, 0.72, 0.6, x, 0.36, 1.8, "#90A4AE"), cyl(0.13, 0.13, 0.02, x + 0.4, 0.78, 1.62, "#E3F2FD", 12), cyl(0.13, 0.13, 0.02, x + 0.4, 0.78, 1.98, "#E3F2FD", 12), ball(0.1, x + 0.05, 0.84, 1.8, ["#C68642", "#8D6E63", "#FFB74D"][i % 3], 0.7)); } for (let i = 0; i < 5; i++) L.push(...chair(2.4 + i * 0.95, 1.05).map(g => g), ...chair(2.4 + i * 0.95, 2.6, "#FFB74D")); return L; },
};
const cache = {};
/** One mesh's worth of geometry for these props, or null. (kept: a scene comes and goes, its barrels don't need building twice) */
export function build(ids) {
    const key = ids.join("+"); if (key in cache) return cache[key];
    const L = ids.flatMap(id => (MAKE[id] ? MAKE[id]() : []));
    if (!L.length) return (cache[key] = null);
    const g = mergeGeometries(L, false); L.forEach(x => x.dispose()); return (cache[key] = g);
}
