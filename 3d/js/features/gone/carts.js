// features/gone/carts.js — 🛒 what the vanished stand behind: eight little carts and tables, code-built, one or two draws each; and what they wear so nobody knows them.
import * as THREE from "three";
import { Parts, mats } from "../jerusalem/geo.js";

const wheels = (P, c = "#3E2723") => { for (const s of [-1, 1]) { P.cyl(0.3, 0.3, 0.07, s * 0.86, 0.3, 0.12, c, 14, { rz: Math.PI / 2 }); P.cyl(0.07, 0.07, 0.1, s * 0.88, 0.3, 0.12, "#CFD8DC", 8, { rz: Math.PI / 2 }); } P.box(0.07, 0.3, 0.07, -0.7, 0.15, -0.3, c); P.box(0.07, 0.3, 0.07, 0.7, 0.15, -0.3, c); };
const cart = (P, body, trim) => { wheels(P); P.box(1.6, 0.5, 0.74, 0, 0.62, 0, body); P.box(1.68, 0.06, 0.82, 0, 0.9, 0, "#E0DCD2"); for (let k = 0; k < 5; k++) P.box(0.2, 0.4, 0.02, -0.62 + k * 0.31, 0.62, 0.38, k % 2 ? trim : "#FFFFFF"); };
const roof = (P, a, b, y = 2.18) => { for (const s of [-1, 1]) P.cyl(0.025, 0.025, y - 0.9, s * 0.74, (y + 0.9) / 2, -0.3, "#B0BEC5", 6); for (let k = 0; k < 6; k++) { P.box(0.3, 0.04, 1.1, -0.75 + k * 0.3, y, 0.02, k % 2 ? a : b, { rx: 0.12 }); P.box(0.3, 0.14, 0.02, -0.75 + k * 0.3, y - 0.13, 0.56, k % 2 ? a : b); } };
const table = (P, cloth) => { P.box(1.7, 0.05, 0.75, 0, 0.8, 0, "#EFEBE9"); P.box(1.74, 0.42, 0.02, 0, 0.62, 0.38, cloth); for (const x of [-0.75, 0.75]) for (const z of [-0.3, 0.3]) P.box(0.05, 0.8, 0.05, x, 0.4, z, "#78909C"); };
const BUILD = {
    corn(P) { cart(P, "#F9A825", "#2E7D32"); roof(P, "#FDD835", "#FFFFFF"); P.cyl(0.3, 0.26, 0.34, -0.38, 1.08, 0, "#90A4AE", 14); P.cyl(0.27, 0.27, 0.02, -0.38, 1.24, 0, "#D7ECF2", 14); for (let k = 0; k < 5; k++) P.cyl(0.045, 0.05, 0.3, -0.5 + k * 0.07, 1.3, -0.08 + (k % 2) * 0.14, "#FFD54F", 7, { rz: 0.35 - k * 0.17 });
        for (let k = 0; k < 6; k++) { P.cyl(0.045, 0.05, 0.27, 0.16 + (k % 3) * 0.16, 0.98 + (k > 2 ? 0.08 : 0), 0.05, "#FFCA28", 7, { rx: Math.PI / 2 }); P.cone(0.05, 0.14, 0.16 + (k % 3) * 0.16, 0.98 + (k > 2 ? 0.08 : 0), -0.14, "#7CB342", 5); } },
    juice(P) { cart(P, "#FB8C00", "#FFE0B2"); roof(P, "#FF7043", "#FFFFFF"); for (let k = 0; k < 14; k++) P.sphere(0.085, 0.2 + (k % 5) * 0.13 + (k > 9 ? 0.07 : 0), 1.0 + (k > 9 ? 0.13 : 0), -0.12 + (Math.floor(k / 5) % 2) * 0.17, k % 3 ? "#FB8C00" : "#FFA726", { seg: 7 }); P.box(0.22, 0.44, 0.22, -0.42, 1.14, 0, "#CFD8DC"); P.cyl(0.03, 0.03, 0.5, -0.42, 1.44, 0.12, "#455A64", 6, { rx: 1.1 }); for (let k = 0; k < 3; k++) P.cyl(0.05, 0.04, 0.15, -0.68, 1.0, -0.2 + k * 0.17, "#FFB74D", 8); },
    hats(P) { table(P, "#26A69A"); P.cyl(0.03, 0.03, 1.5, 0.72, 1.5, -0.2, "#795548", 6); const C = ["#FFF59D", "#F48FB1", "#FFFFFF", "#81D4FA", "#FFCC80", "#CE93D8"]; for (let k = 0; k < 6; k++) { const x = k < 4 ? -0.62 + k * 0.4 : 0.72, y = k < 4 ? 0.85 : 1.6 + (k - 4) * 0.45, z = k < 4 ? 0.02 : -0.05; P.cyl(0.2, 0.2, 0.02, x, y, z, C[k], 14); P.cyl(0.1, 0.12, 0.12, x, y + 0.07, z, C[k], 12); P.cyl(0.123, 0.125, 0.03, x, y + 0.03, z, "#37474F", 12); } },
    flowers(P) { cart(P, "#6D8F5E", "#F8BBD0"); const C = ["#EC407A", "#FFEB3B", "#FFFFFF", "#AB47BC", "#FF7043"]; for (let b = 0; b < 5; b++) { const x = -0.64 + b * 0.32, z = (b % 2) * 0.16 - 0.06; P.cyl(0.13, 0.1, 0.26, x, 1.05, z, "#90A4AE", 10); for (let k = 0; k < 6; k++) { const a = k * 1.05, r = k ? 0.1 : 0; P.cyl(0.008, 0.008, 0.26, x + Math.sin(a) * r * 0.6, 1.26, z + Math.cos(a) * r * 0.6, "#558B2F", 4); P.sphere(0.06, x + Math.sin(a) * r, 1.42 + (k % 2) * 0.05, z + Math.cos(a) * r, C[b], { seg: 6 }); } } },
    tea(P) { cart(P, "#00838F", "#B2EBF2"); roof(P, "#00897B", "#E0F2F1"); P.cyl(0.2, 0.22, 0.42, -0.34, 1.15, 0, "#D4A017", 14); P.cone(0.18, 0.16, -0.34, 1.44, 0, "#C28F0E", 14); P.sphere(0.04, -0.34, 1.54, 0, "#5D4037"); P.box(0.05, 0.05, 0.16, -0.34, 1.05, 0.27, "#C28F0E"); for (let k = 0; k < 6; k++) { P.cyl(0.045, 0.035, 0.12, 0.14 + (k % 3) * 0.17, 0.99, -0.08 + (k > 2 ? 0.2 : 0), "#A1662F", 8); P.sphere(0.03, 0.14 + (k % 3) * 0.17, 1.06, -0.08 + (k > 2 ? 0.2 : 0), "#66BB6A", { seg: 5 }); } },
    socks(P) { table(P, "#5C6BC0"); const C = ["#EF5350", "#FFCA28", "#66BB6A", "#42A5F5", "#AB47BC", "#FFFFFF", "#8D6E63"]; for (let k = 0; k < 14; k++) { const x = -0.7 + (k % 7) * 0.23, z = k > 6 ? 0.18 : -0.14; P.box(0.09, 0.04, 0.26, x, 0.85, z, C[(k * 3) % 7]); P.box(0.09, 0.04, 0.07, x + 0.05, 0.85, z + 0.12, C[(k * 3) % 7]); } for (const s of [-1, 1]) P.cyl(0.02, 0.02, 1, s * 0.8, 1.3, -0.3, "#78909C", 5); P.box(1.6, 0.015, 0.015, 0, 1.78, -0.3, "#ECEFF1"); for (let k = 0; k < 6; k++) P.box(0.1, 0.28, 0.03, -0.62 + k * 0.25, 1.63, -0.3, C[(k * 2 + 1) % 7]); },
    umbrellas(P) { table(P, "#EF6C00"); const C = ["#212121", "#C62828", "#1565C0", "#2E7D32", "#6A1B9A"]; for (let k = 0; k < 7; k++) { P.cyl(0.03, 0.045, 0.62, -0.66 + k * 0.17, 0.86, 0, C[k % 5], 6, { rx: Math.PI / 2 }); P.cyl(0.012, 0.012, 0.14, -0.66 + k * 0.17, 0.86, 0.37, "#8D6E63", 5, { rx: Math.PI / 2 }); } P.cyl(0.018, 0.018, 1.5, 0.7, 1.5, -0.2, "#8D6E63", 6); P.cone(0.72, 0.32, 0.7, 2.28, -0.2, "#E91E63", 10); P.sphere(0.03, 0.7, 2.46, -0.2, "#8D6E63"); },
    kugel(P) { cart(P, "#8D5A2B", "#FFE0B2"); roof(P, "#B71C1C", "#FFF8E1"); for (const s of [-1, 1]) { P.box(0.62, 0.09, 0.46, s * 0.37, 0.97, 0, "#B0BEC5"); P.box(0.56, 0.05, 0.4, s * 0.37, 1.02, 0, s > 0 ? "#D9A441" : "#A8651F"); for (let k = 0; k < 3; k++) P.box(0.012, 0.055, 0.4, s * 0.37 - 0.14 + k * 0.14, 1.022, 0, "#7A4A1C"); } },
};
export const KINDS = Object.keys(BUILD);
/** A cart, its front to +z. → a Group (the caller drops it: geo.js › drop) */
export function cartOf(kind) { const P = new Parts(), g = new THREE.Group(); (BUILD[kind] || BUILD.hats)(P); P.build(g, mats()); g.name = "Gone_" + kind; return g; }

// ── what they wear ──
/** How much higher (m) this figure's face is than the crowd's (its eyes at 1.56). */
const UP = { homesDad: 0.09, homesBubbe: -0.11 };
const WEAR = {
    mustache(P) { for (const s of [-1, 1]) { P.sphere(0.036, s * 0.032, 1.492, 0.186, "#2B1B12", { sy: 0.55, seg: 8 }); P.sphere(0.024, s * 0.078, 1.488, 0.176, "#2B1B12", { sy: 0.55, seg: 7 }); P.sphere(0.014, s * 0.108, 1.5, 0.162, "#2B1B12", { seg: 6 }); } },
    shades(P) { for (const s of [-1, 1]) { P.box(0.1, 0.062, 0.02, s * 0.063, 1.562, 0.202, "#15151A"); P.box(0.012, 0.014, 0.2, s * 0.196, 1.572, 0.08, "#15151A"); P.box(0.08, 0.012, 0.012, s * 0.15, 1.58, 0.186, "#15151A"); } P.box(0.04, 0.014, 0.02, 0, 1.572, 0.204, "#15151A"); },
    straw(P) { P.cyl(0.36, 0.37, 0.02, 0, 1.7, -0.01, "#E8CF8F", 18); P.cyl(0.17, 0.215, 0.17, 0, 1.79, -0.01, "#EBD59B", 16); P.cyl(0.217, 0.22, 0.045, 0, 1.728, -0.01, "#D84315", 16); },
    apron(P) { P.box(0.36, 0.4, 0.02, 0, 0.98, 0.2, "#FFFFFF"); P.box(0.24, 0.2, 0.02, 0, 1.2, 0.185, "#FFFFFF"); P.box(0.17, 0.12, 0.012, 0, 0.94, 0.215, "#E3F2FD"); },
};
export const WEARS = Object.keys(WEAR);
/** Put it on them (a mustache, sunglasses, a straw hat, an apron): rides on the figure's body. → what was put on */
export function dress(p, wear = []) {
    const body = (p.limbs && p.limbs.Body) || p.obj, up = UP[p.obj.userData.personKey] || 0, on = wear.filter(w => WEAR[w]); if (!on.length) return on;
    const P = new Parts(), g = new THREE.Group(); for (const w of on) WEAR[w](P); P.build(g, mats()); g.position.y = up; g.name = "Gone_wear"; body.add(g); return on;
}
/** …and off again: call it with whoever leaves the street (what they wear was made for them; the figure itself is shared). */
export function undress(p) { if (!p || !p.obj) return; const L = []; p.obj.traverse(o => { if (o.name === "Gone_wear") L.push(o); }); for (const g of L) { g.removeFromParent(); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } }
