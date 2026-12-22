// features/broadway/wardrobe.js — 🧵 THE WARDROBE: costume pieces sewn onto the game's own people (bodies: 1.75 m, head's middle at y 1.55, the hand
// 0.45 under the shoulder). WEAR[name](bag, o) draws one into the Bag of the limb it belongs to; one draw a limb, however much she wears.
import * as THREE from "three";
import { Bag } from "./kit.js";

const INK = "#1B1418";
/** name → [limb, draw(B, colour, colour 2)] */
export const WEAR = {
    curlers: ["Body", (B, c = "#FF8FB8") => { for (const [x, y, z, r] of [[0, 1.79, 0.06, 0], [0, 1.79, -0.08, 0], [0.13, 1.74, 0, 0.5], [-0.13, 1.74, 0, -0.5], [0.11, 1.72, 0.12, 0.4], [-0.11, 1.72, 0.12, -0.4], [0.15, 1.68, -0.12, 0.6], [-0.15, 1.68, -0.12, -0.6]]) B.cyl(c, x, y, z, 0.045, 0.12, { rz: Math.PI / 2 + r, seg: 8 }); }],
    // (Radiator Number Two: seven ribs round her middle, a valve on her head)
    radiator: ["Body", (B, c = "#D9DDE1", d = "#AEB5BD") => { for (const z of [0.21, -0.21]) for (let k = 0; k < 5; k++) { const x = -0.32 + k * 0.16; B.slab(k % 2 ? c : "#EEF1F4", x, 0.86, z, 0.13, 0.86, 0.13).cyl(c, x, 1.29, z, 0.065, 0.13, { rx: Math.PI / 2, seg: 10 }).cyl(c, x, 0.43, z, 0.065, 0.13, { rx: Math.PI / 2, seg: 10 }); } for (const s of [-1, 1]) B.slab(d, s * 0.36, 0.5, 0, 0.05, 0.1, 0.46).slab(d, s * 0.36, 1.18, 0, 0.05, 0.07, 0.46); B.cyl("#B87333", -0.46, 0.55, 0.1, 0.035, 0.2, { rz: Math.PI / 2, seg: 8 }).cyl("#B87333", 0, 1.8, 0, 0.05, 0.16, { seg: 8 }).cyl("#D32F2F", 0, 1.89, 0, 0.17, 0.045, { seg: 16 }).cyl("#FFF8E1", 0.12, 1.12, 0.285, 0.075, 0.03, { rx: Math.PI / 2, seg: 14 }).slab("#D32F2F", 0.12, 1.14, 0.305, 0.012, 0.06, 0.01, 0, 0, 0.6); }],
    robe: ["Body", (B, c = "#F48FB1", d = "#FCE4EC") => { B.cyl(c, 0, 0.72, 0, 0.34, 0.92, { r2: 0.22, seg: 16 }).cyl(c, 0, 1.24, 0, 0.23, 0.3, { r2: 0.19, seg: 14 }).cyl(d, 0, 0.28, 0, 0.352, 0.06, { r2: 0.345, seg: 16 }).cyl(d, 0, 0.99, 0, 0.245, 0.05, { seg: 16 }).slab(d, 0.055, 1.2, 0.19, 0.07, 0.4, 0.05, 0.1, 0, 0.2).slab(d, -0.055, 1.2, 0.19, 0.07, 0.4, 0.05, 0.1, 0, -0.2); }],
    gown: ["Body", (B, c = "#7B1FA2", d = "#FFD54F") => { B.cyl(c, 0, 0.52, 0, 0.62, 0.98, { r2: 0.2, seg: 20 }).cyl(d, 0, 0.06, 0, 0.635, 0.07, { seg: 20 }).cyl(d, 0, 1.0, 0, 0.215, 0.06, { seg: 16 }); for (let k = 0; k < 10; k++) { const a = k * 0.628; B.ball(d, Math.sin(a) * 0.44, 0.4 + (k % 2) * 0.12, Math.cos(a) * 0.44, 0.03, { seg: 6 }); } }],
    boa: ["Body", (B, c = "#FF80AB") => { for (let k = 0; k < 13; k++) { const a = -2.4 + k * 0.4; B.ball(c, Math.sin(a) * 0.21, 1.33 - 0.03 * Math.cos(a), Math.cos(a) * 0.17, 0.075, { seg: 7 }); } for (let k = 0; k < 5; k++) B.ball(c, -0.15 - k * 0.01, 1.24 - k * 0.1, 0.2 + 0.01 * k, 0.065, { seg: 7 }).ball(c, 0.15 + k * 0.01, 1.24 - k * 0.1, 0.2 + 0.01 * k, 0.065, { seg: 7 }); }],
    tiara: ["Body", (B, c = "#FFD54F") => { B.ring(c, 0, 1.72, 0.03, 0.165, 0.018, { rx: Math.PI / 2 - 0.25 }); for (let k = -3; k <= 3; k++) B.cyl(c, Math.sin(k * 0.28) * 0.17, 1.79 + (3 - Math.abs(k)) * 0.022, 0.02 + Math.cos(k * 0.28) * 0.16, 0.022, 0.1 + (3 - Math.abs(k)) * 0.035, { r2: 0.002, seg: 6 }); B.ball("#FF4081", 0, 1.8, 0.2, 0.026, { seg: 7 }); }],
    bun: ["Body", (B, c = "#5D3A1A") => { B.ball(c, 0, 1.83, -0.05, 0.11, { seg: 10 }); }],
    specs: ["Body", (B, c = INK) => { for (const s of [-1, 1]) B.ring(c, s * 0.082, 1.565, 0.205, 0.058, 0.012, { seg: 14 }); B.slab(c, 0, 1.57, 0.205, 0.05, 0.014, 0.014); }],
    brows: ["Body", (B, c = "#E8E3DC") => { for (const s of [-1, 1]) B.slab(c, s * 0.085, 1.655, 0.185, 0.1, 0.03, 0.04, 0, 0, s * -0.25); }],
    beard: ["Body", (B, c = "#8D8D8D") => { B.ball(c, 0, 1.4, 0.12, 0.13, { sy: 1.05, sz: 0.62, seg: 10 }).ball(c, 0.1, 1.47, 0.12, 0.06, { seg: 8 }).ball(c, -0.1, 1.47, 0.12, 0.06, { seg: 8 }); }],
    tash: ["Body", (B, c = "#3B2314") => { for (const s of [-1, 1]) B.ball(c, s * 0.055, 1.495, 0.195, 0.05, { sx: 1.35, sy: 0.55, sz: 0.5, seg: 8 }).ball(c, s * 0.12, 1.52, 0.18, 0.028, { seg: 7 }); }],
    cap: ["Body", (B, c = "#455A64") => { B.ball(c, 0, 1.66, 0, 0.215, { sy: 0.75, half: 1 }).cyl(c, 0, 1.665, 0.17, 0.13, 0.02, { seg: 14 }); }],
    tophat: ["Body", (B, c = "#17131B", d = "#D32F2F") => { B.cyl(c, 0, 1.72, 0, 0.27, 0.025, { seg: 20 }).cyl(c, 0, 1.89, 0, 0.165, 0.34, { r2: 0.185, seg: 18 }).cyl(d, 0, 1.76, 0, 0.17, 0.06, { seg: 18 }); }],
    bowler: ["Body", (B, c = "#4E342E", d = "#2B1A14") => { B.cyl(c, 0, 1.7, 0.01, 0.27, 0.025, { seg: 20 }).ball(c, 0, 1.7, 0, 0.19, { sy: 1.05, half: 1, seg: 16 }).cyl(d, 0, 1.735, 0, 0.196, 0.05, { seg: 18 }); }],
    fedora: ["Body", (B, c = "#20202A", d = "#B71C1C") => { B.cyl(c, 0, 1.71, 0, 0.33, 0.025, { seg: 22 }).cyl(c, 0, 1.83, 0, 0.18, 0.22, { r2: 0.15, seg: 16 }).cyl(d, 0, 1.75, 0, 0.187, 0.05, { seg: 16 }); }],
    chef: ["Body", (B, c = "#FFFFFF") => { B.cyl(c, 0, 1.79, 0, 0.175, 0.2, { seg: 16 }); for (let k = 0; k < 6; k++) B.ball(c, Math.cos(k * 1.047) * 0.12, 1.96, Math.sin(k * 1.047) * 0.12, 0.12, { seg: 9 }); B.ball(c, 0, 2.02, 0, 0.13, { seg: 9 }); }],
    scarf: ["Body", (B, c = "#43A047") => { B.geo(new THREE.SphereGeometry(0.236, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), c, 0, 1.575, -0.03, -0.72).ball(c, 0, 1.52, -0.21, 0.09, { seg: 8 }).slab(c, 0.05, 1.4, -0.24, 0.07, 0.2, 0.03, 0, 0, 0.3).slab(c, -0.05, 1.4, -0.24, 0.07, 0.2, 0.03, 0, 0, -0.3); }],
    nightcap: ["Body", (B, c = "#90CAF9") => { B.cyl(c, 0, 1.76, 0, 0.2, 0.2, { r2: 0.13, seg: 14 }).cyl(c, 0.09, 1.9, -0.05, 0.12, 0.24, { r2: 0.03, rz: -0.9, seg: 12 }).ball("#fff", 0.22, 1.93, -0.06, 0.055, { seg: 8 }); }],
    bigsweater: ["Body", (B, c = "#C62828", d = "#FFF3E0") => { for (let k = 0; k < 5; k++) B.cyl(k % 2 ? d : c, 0, 0.83 + k * 0.115, 0, 0.29 - k * 0.005, 0.118, { seg: 16 }); B.cyl(c, 0, 1.39, 0, 0.15, 0.13, { seg: 14 }); }],
    sleeveL: ["Arm_L", (B, c = "#C62828") => { B.cyl(c, 0, -0.27, 0, 0.1, 0.62, { r2: 0.09, seg: 10 }); }], sleeveR: ["Arm_R", (B, c = "#C62828") => { B.cyl(c, 0, -0.27, 0, 0.1, 0.62, { r2: 0.09, seg: 10 }); }],
    braces: ["Body", (B, c = "#B71C1C") => { for (const s of [-1, 1]) B.slab(c, s * 0.1, 1.16, 0.165, 0.035, 0.46, 0.015).slab(c, s * 0.1, 1.16, -0.165, 0.035, 0.46, 0.015); }],
    belly: ["Body", (B, c = "#FAFAFA") => { B.ball(c, 0, 1.05, 0.08, 0.2, { sz: 0.9, sy: 0.95 }); }],
    apron: ["Body", (B, c = "#FAFAFA") => { B.slab(c, 0, 0.92, 0.2, 0.34, 0.5, 0.02, -0.1).slab(c, 0, 1.2, 0.17, 0.24, 0.16, 0.02).cyl(c, 0, 1.12, 0, 0.21, 0.035, { seg: 14 }); }],
    tools: ["Body", (B, c = "#6D4C41") => { B.cyl(c, 0, 0.93, 0, 0.225, 0.06, { seg: 14 }); for (let k = 0; k < 4; k++) B.slab(k % 2 ? "#B0BEC5" : "#FFB300", 0.2 - k * 0.03, 0.84, 0.1 - k * 0.08, 0.025, 0.16, 0.025); for (let k = 0; k < 4; k++) B.ring("#FFD54F", -0.21, 0.86 - k * 0.03, 0.05 + k * 0.02, 0.03, 0.007, { ry: k, seg: 8 }); }],
    coat: ["Body", (B, c = "#33343F", d = "#5B5C68") => { B.cyl(c, 0, 0.75, 0, 0.31, 0.72, { r2: 0.225, seg: 16 }).cyl(c, 0, 1.25, 0, 0.235, 0.3, { r2: 0.2, seg: 14 }); for (const s of [-1, 1]) B.slab(d, s * 0.06, 1.22, 0.215, 0.08, 0.3, 0.03, 0.1, 0, s * 0.3); for (let k = 0; k < 3; k++) B.ball("#FFD54F", 0.03, 1.02 - k * 0.13, 0.245 + k * 0.02, 0.018, { seg: 6 }); }],
    fur: ["Body", (B, c = "#8D6E63") => { for (let k = 0; k < 12; k++) { const a = k * 0.5236; B.ball(c, Math.sin(a) * 0.21, 1.35, Math.cos(a) * 0.17, 0.085, { seg: 7 }); } }],
    // (one cloth: a grid round his back, wider at the hem, seen from both sides)
    cape: ["Body", (B, c = "#C62828", d = "#FFF8E1") => { const at = (k, j) => { const a = -0.15 + (k / 12) * (Math.PI + 0.3), r = 0.215 + j * 0.036 + (j ? 0.012 * Math.sin(k * 2.1 + j) : 0); return [Math.cos(a) * r * 1.08, 1.37 - j * 0.155, -Math.sin(a) * r * 0.95 + 0.015]; }; for (let k = 0; k < 12; k++) for (let j = 0; j < 8; j++) { const p = [at(k, j), at(k + 1, j), at(k + 1, j + 1), at(k, j + 1)], g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3], ...p[2], ...p[1], ...p[0], ...p[3], ...p[2], ...p[0]], 3)); g.computeVertexNormals(); B.geo(g, (k + j) % 2 ? c : d); } B.ring(c, 0, 1.38, 0, 0.175, 0.04, { rx: Math.PI / 2 }).slab(c, 0, 1.33, 0.17, 0.09, 0.05, 0.04); }],
    mask: ["Body", (B, c = "#FFFFFF") => { B.ball(c, 0.075, 1.6, 0.045, 0.19, { sx: 0.78, sy: 0.78, seg: 16 }).ball(INK, 0.09, 1.585, 0.183, 0.03, { sz: 0.5, seg: 8 }); for (let k = 0; k < 7; k++) B.slab("#CFD8DC", 0.09 + Math.cos(k * 0.9) * 0.085, 1.61 + Math.sin(k * 0.9) * 0.085, 0.175, 0.012, 0.03, 0.02, 0, 0, k * 0.9); }],
    raisin: ["Body", (B, c = "#4A148C") => { B.ball(c, -0.09, 1.775, 0.06, 0.042, { sy: 0.7, seg: 7 }).slab("#F6D98A", 0.02, 1.785, 0.03, 0.2, 0.02, 0.03, 0, 0.6, 0.15).slab("#F6D98A", -0.05, 1.775, 0.11, 0.14, 0.02, 0.03, 0, -0.5, -0.2); }],
    ruff: ["Body", (B, c = "#FAFAFA") => { for (let k = 0; k < 16; k++) { const a = k * 0.3927; B.ball(c, Math.sin(a) * 0.19, 1.355, Math.cos(a) * 0.17, 0.055, { sy: 0.7, seg: 6 }); } }],
    tutu: ["Body", (B, c = "#F8BBD0") => { for (let j = 0; j < 3; j++) B.cyl(c, 0, 0.82 - j * 0.04, 0, 0.5 - j * 0.04, 0.03, { r2: 0.3, seg: 18 }); }],
    flower: ["Body", (B, c = "#FF4081") => { for (let k = 0; k < 5; k++) B.ball(c, 0.16 + Math.cos(k * 1.257) * 0.045, 1.71 + Math.sin(k * 1.257) * 0.045, 0.12, 0.032, { seg: 6 }); B.ball("#FFEB3B", 0.16, 1.71, 0.145, 0.025, { seg: 6 }); }],
    // in the right hand / the left
    plunger: ["Arm_R", (B) => { B.cyl("#8D6E63", 0, -0.45, 0.2, 0.018, 0.6, { rx: Math.PI / 2, seg: 8 }).ball("#C62828", 0, -0.45, 0.52, 0.09, { half: 1, seg: 12 }); }],
    radio: ["Arm_L", (B) => { B.slab("#FFB300", 0, -0.5, 0.05, 0.13, 0.09, 0.05).cyl("#BDBDBD", 0.05, -0.4, 0.05, 0.005, 0.2, { seg: 5 }); }],
    needles: ["Arm_R", (B, c = "#7E57C2") => { B.slab(c, 0.05, -0.55, 0.05, 0.2, 0.3, 0.02).cyl("#CFD8DC", 0.02, -0.44, 0.06, 0.007, 0.34, { rz: 1.2, seg: 5 }); }],
    cane: ["Arm_R", (B, c = "#17131B") => { B.cyl(c, 0, -0.75, 0.05, 0.016, 0.75, { seg: 8 }).ball("#FFFFFF", 0, -0.37, 0.05, 0.03, { seg: 8 }); }],
    glass: ["Arm_R", (B) => { B.cyl("#5D4037", 0, -0.52, 0.03, 0.02, 0.2, { seg: 8 }).ring("#FFD54F", 0, -0.75, 0.03, 0.13, 0.02, { seg: 20 }).cyl("#D6F3FA", 0, -0.75, 0.03, 0.12, 0.01, { rx: Math.PI / 2, seg: 20 }); }],
    fork: ["Arm_R", (B, c = "#E6E9EE") => { B.cyl(c, 0, -0.66, 0.03, 0.018, 0.5, { seg: 8 }).slab(c, 0, -0.93, 0.03, 0.15, 0.05, 0.02); for (let k = -1; k <= 1; k++) B.slab(c, k * 0.055, -1.02, 0.03, 0.022, 0.18, 0.016); }],
    broom: ["Arm_R", (B) => { B.cyl("#A1887F", 0, -0.5, 0.05, 0.016, 1.3, { seg: 8 }).cyl("#FFD54F", 0, -1.15, 0.05, 0.13, 0.26, { r2: 0.04, seg: 10 }); }],
    spoon: ["Arm_R", (B) => { B.cyl("#A97142", 0, -0.62, 0.03, 0.018, 0.42, { seg: 8 }).ball("#A97142", 0, -0.87, 0.03, 0.065, { sz: 0.4, seg: 10 }); }],
    case: ["Arm_L", (B) => { B.slab("#5D4037", 0, -0.68, 0, 0.09, 0.28, 0.4).slab("#FFD54F", 0.05, -0.62, 0.05, 0.01, 0.05, 0.05).ring("#3E2723", 0, -0.52, 0, 0.05, 0.013, { ry: Math.PI / 2, seg: 10 }); }],
    clip: ["Arm_L", (B) => { B.slab("#FFF8E1", 0, -0.47, 0.13, 0.22, 0.02, 0.28).slab("#8D6E63", 0, -0.485, 0.13, 0.24, 0.015, 0.3); }],
    hanky: ["Arm_L", (B, c = "#FFFFFF") => { B.slab(c, 0, -0.55, 0.03, 0.17, 0.19, 0.01, 0, 0, 0.3); }],
};
/** Put them on person p: [name | [name, colour, colour 2]]. He is baked on the way: each limb ends up one mesh in its own colours, clothes and all
 *  (5 draws an actor instead of ~20), and the rig still turns the limbs as it always does. */
export function dress(K, p, list) {
    const T = K.THREE, bags = {}, mat = K.wardrobe || (K.wardrobe = K.own(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }))), inv = new T.Matrix4(), m4 = new T.Matrix4();
    p.obj.updateMatrixWorld(true);
    for (const l in p.limbs) {
        const n = p.limbs[l], B = bags[l] = new Bag(), gone = []; inv.copy(n.matrixWorld).invert();
        n.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; if (o.material.name === "Mouth") { const g = o.geometry.clone().applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld)), c = new T.Vector3(); g.computeBoundingBox(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z); const m = p.mouth = new T.Mesh(K.own(g), K.mouth || (K.mouth = K.own(new T.MeshStandardMaterial({ color: "#7A1C2C", roughness: 0.6 })))); m.position.copy(c); gone.push(o); return; } B.base = m4.multiplyMatrices(inv, o.matrixWorld).clone(); B.geo(o.geometry.clone(), o.material.color); gone.push(o); });
        B.base = null; n.userData.gone = gone;
    }
    for (const w of list) { const [n, a, b] = [].concat(w), W = WEAR[n]; if (!W) { console.warn("[broadway] no such costume", n); continue; } if (bags[W[0]]) W[1](bags[W[0]], a, b); }
    for (const l in bags) { const n = p.limbs[l]; for (const o of n.userData.gone) if (o === n) { o.geometry = K.own(new T.BufferGeometry()); } else o.removeFromParent(); delete n.userData.gone; if (bags[l].P.length) n.add(bags[l].mesh(K.own, mat)); if (l === "Body" && p.mouth) n.add(p.mouth); }
}
