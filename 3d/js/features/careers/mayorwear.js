// features/careers/mayorwear.js — the election's two drawn pieces (golden rule 12: a uniform is drawn, not a recolour;
// built by clothes' own shape kit like uniforms.js, so a friend who sees her outfit id draws the same thing):
//   career_candidate — a red-white-and-blue ROSETTE on her lapel (its two ribbon tails) + the petition CLIPBOARD in her
//                      left hand (a sheet with signature lines, the steel clip)
//   career_mayor     — the CHAIN OF OFFICE: gold links round her shoulders, the town seal hanging on her chest
import { ACC_SHAPES } from "../clothes/wear.js";

const GOLD = "#E0B84A", RED = "#C62828", BLUE = "#1565C0";

ACC_SHAPES.set("career_candidate", (p, K) => {
    const body = [], armL = [];
    // the rosette: three discs (blue, white, red) and two tails
    body.push(K.part(K.cyl(0.05, 0.05, 0.01, 14), BLUE, { x: 0.09, y: 1.22, z: 0.166, rx: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.034, 0.034, 0.012, 12), "#FFFFFF", { x: 0.09, y: 1.22, z: 0.171, rx: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.02, 0.02, 0.014, 10), RED, { x: 0.09, y: 1.22, z: 0.176, rx: Math.PI / 2 }));
    for (const s of [-1, 1]) body.push(K.part(K.box(0.022, 0.07, 0.006), s < 0 ? RED : BLUE, { x: 0.09 + s * 0.016, y: 1.16, z: 0.165, rz: s * 0.25 }));
    // the clipboard in her left hand
    armL.push(K.part(K.box(0.02, 0.26, 0.19), "#8D6E63", { x: 0.06, y: -0.42, z: 0.08 }));
    armL.push(K.part(K.box(0.024, 0.22, 0.16), "#FAFAFA", { x: 0.062, y: -0.43, z: 0.08 }));
    for (let k = 0; k < 4; k++) armL.push(K.part(K.box(0.026, 0.006, 0.12), "#90A4AE", { x: 0.063, y: -0.36 - k * 0.04, z: 0.08 }));
    armL.push(K.part(K.box(0.03, 0.03, 0.07), "#B0BEC5", { x: 0.062, y: -0.3, z: 0.08 }));
    return { body, armL };
});

ACC_SHAPES.set("career_mayor", (p, K) => {
    const body = [];
    // the chain: a gold torus lying on her shoulders, dipping to the chest; the seal (a disc with a blue middle)
    body.push(K.part(K.tor(0.14, 0.012, Math.PI * 2, 6, 26), GOLD, { y: 1.29, z: 0.02, rx: Math.PI / 2 - 0.42 }));
    body.push(K.part(K.cyl(0.05, 0.05, 0.014, 18), GOLD, { y: 1.12, z: 0.172, rx: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.032, 0.032, 0.016, 14), BLUE, { y: 1.12, z: 0.178, rx: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.012, 0.012, 0.018, 8), "#F5E6B8", { y: 1.12, z: 0.182, rx: Math.PI / 2 }));
    return { body, armR: [], armL: [] };
});
