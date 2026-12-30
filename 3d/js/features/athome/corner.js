// features/athome/corner.js — THE BACK AND THE SIDE OF THE FIRST ROW HOUSE PAST 280 (season 2, chapter 2: 2.5, 2.7): the town has its fronts around the corner and leaves these two walls blank, since nobody ever looks at them for long. Here somebody does: windows, a few of them lit, a downpipe, a cornice, and a hedge along the sidewalk.
//   root.add(corner(own))   the town's own meters
import * as THREE from "three";
import { build } from "./towtruck.js";
/** its two walls: the side on the Parkway (x), the back (z), and how high */
const W = { x: -226.2, z: 219.5, end: 232.5, back: -205.4, top: 7.4 }, FRAME = "#CFC3A8", DARK = "#26324A", LIT = ["#FFD28A", "#FFC46E", "#FFE0A8"];
export function corner(own) {
    const P = [], win = (side, u, y, w, h, lit) => {          // (u along the wall)
        const box = (a, b, c, d, e, f, col, s) => P.push(side ? ["box", W.x - c, b, a, f, e, d, col, s] : ["box", a, b, W.z - c, d, e, f, col, s]), c = lit ? LIT[lit % 3] : DARK, s = lit ? 1.25 : 1;
        box(u, y, 0.03, w + 0.20, h + 0.20, 0.06, FRAME); box(u, y, 0.055, w, h, 0.05, c, s); box(u, y, 0.085, w, 0.06, 0.03, FRAME); box(u, y - h / 2 - 0.13, 0.08, w + 0.34, 0.08, 0.16, "#BDB196"); if (lit) for (const q of [-1, 1]) box(u + q * w * 0.37, y, 0.082, w * 0.24, h - 0.02, 0.01, lit === 2 ? "#F1D9B8" : "#E9C7A0", 1.1); };
    [[221.6, 1.8, 2], [225.0, 1.8, 0], [227.6, 1.8, 0], [230.6, 1.8, 1], [221.6, 5.3, 0], [225.0, 5.3, 3], [227.6, 5.3, 3], [230.6, 5.3, 0]].forEach(([z, y, l]) => win(true, z, y, 1.0, 1.45, l)); for (let i = 0; i < 2; i++) { const o = -226.2 + i * 10.4; [[1.7, 1.8, i ? 0 : 1], [4.9, 1.8, 0], [8.2, 1.8, i ? 2 : 0], [1.7, 5.3, 0], [4.9, 5.3, i ? 0 : 2], [8.2, 5.3, 0]].forEach(([u, y, l]) => win(false, o + u, y, 1.05, 1.45, l)); }
    const len = W.end - W.z, wide = W.back - W.x; P.push(["box", W.x - 0.10, W.top - 0.12, W.z + len / 2, 0.24, 0.30, len + 0.3, "#B9A98A"], ["box", W.x + wide / 2, W.top - 0.12, W.z - 0.10, wide + 0.2, 0.30, 0.24, "#B9A98A"], ["box", W.x - 0.03, 3.62, W.z + len / 2, 0.08, 0.16, len, "#A8987A"], ["box", W.x + wide / 2, 3.62, W.z - 0.03, wide, 0.16, 0.08, "#A8987A"], ["drum", W.x - 0.10, 3.6, W.z + 6.9, 0.06, 7.1, "#6D7378", 1, "y", 8]);
    for (let i = 0; i < 24; i++) P.push(["tuft", W.x - 0.72 + 0.05 * Math.sin(i * 2.7), 0.44 + 0.03 * Math.sin(i * 4.1), W.z - 0.4 + i * 0.57, 0.46, ["#2F5A35", "#37663A", "#2A5231"][i % 3], 1, 1.12]); for (let i = 0; i < 16; i++) P.push(["tuft", W.x + 0.3 + i * 0.6, 0.42 + 0.03 * Math.sin(i * 3.3), W.z - 0.75, 0.46, ["#2F5A35", "#37663A", "#2A5231"][i % 3], 1, 1.08]);
    const m = new THREE.Mesh(own(build(P)), own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }))); m.name = "smCorner";
    // (what's lit is lit by itself, whatever the evening does)
    m.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb * smoothstep(0.98, 1.10, max(vColor.r, max(vColor.g, vColor.b))) * 0.75;"); }; m.material.customProgramCacheKey = () => "smCorner"; return m;
}
