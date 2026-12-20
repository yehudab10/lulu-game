// features/corporate/uniform.js — 🪪 the office job's drawn piece (golden rule 12: never an emoji): a navy lanyard with
// the company's gold badge (a photo square, a name bar) and a slim leather portfolio in her left hand. Registered in
// clothes' ACC_SHAPES (clothes/wear.js: name → fn(piece, kit) → { body, armL }) like careers' uniforms — friends see it.
import { ACC_SHAPES } from "../clothes/wear.js";

ACC_SHAPES.set("career_corp", (p, K) => {
    const c = p.color, body = [], armL = [];
    for (const s of [-1, 1]) body.push(K.part(K.box(0.012, 0.25, 0.008), "#1E3A5F", { x: s * 0.05, y: 1.2, z: 0.166, rz: s * 0.2, rx: -0.08 }));
    body.push(K.part(K.box(0.085, 0.115, 0.01), "#FFFFFF", { y: 1.05, z: 0.176 }));
    body.push(K.part(K.box(0.085, 0.022, 0.012), c, { y: 1.097, z: 0.178 }));
    body.push(K.part(K.box(0.034, 0.04, 0.012), "#F2C9A6", { x: -0.017, y: 1.052, z: 0.178 }));
    body.push(K.part(K.box(0.03, 0.008, 0.012), "#1E3A5F", { x: 0.02, y: 1.06, z: 0.178 }));
    body.push(K.part(K.box(0.03, 0.008, 0.012), "#90A4AE", { x: 0.02, y: 1.045, z: 0.178 }));
    // the portfolio (brown leather, a gold corner) in her left hand
    armL.push(K.part(K.box(0.022, 0.3, 0.23), "#5D4037", { x: 0.07, y: -0.5, z: 0.04 }));
    armL.push(K.part(K.box(0.024, 0.04, 0.04), c, { x: 0.072, y: -0.37, z: 0.13 }));
    return { body, armL };
});
