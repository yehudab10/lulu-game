// features/misrad/props.js — 🪟 the thing everybody in the line brought with them (one merged mesh a person, on the person: it walks to the window too).
// Drawn on a sitting body: the lap is at y ≈ 0.62, z ≈ 0.3; a tall thing stands beside the right knee.
import { Bag } from "../works/parts.js";

const T = Math.PI;
/** id → fn(b: Bag) in the person's own frame (faces +z). */
export const PROPS = {
    watermelon: b => { b.ball(0.24, "#2E7D32", 0, 0.98, 0.36, { sz: 1.3 }, 16); for (let i = 0; i < 6; i++) { const a = i * T / 3; b.box(0.03, 0.03, 0.44, "#A5D66B", Math.cos(a) * 0.235, 0.98 + Math.sin(a) * 0.235, 0.36, { rz: a }); } b.cyl(0.012, 0.02, 0.07, "#7A5C34", 0, 1.0, 0.7, { rx: T / 2 }); },
    ladder: b => { for (const s of [-1, 1]) b.beam([0.42 + s * 0.19, 0, 0.2], [0.42 + s * 0.13, 2.35, -0.12], 0.05, "#FFB300", 0.07); for (let i = 0; i < 7; i++) { const k = (i + 0.6) / 7.4; b.box(0.36 - k * 0.1, 0.04, 0.06, "#E68A00", 0.42, 2.35 * k, 0.2 - 0.32 * k); } },
    accordion: b => { for (const s of [-1, 1]) { b.box(0.09, 0.4, 0.24, "#B71C1C", s * 0.24, 1.02, 0.36); b.box(0.03, 0.36, 0.2, "#F5F5F5", s * 0.29, 1.02, 0.36); } for (let i = 0; i < 9; i++) b.box(0.026, i % 2 ? 0.34 : 0.4, i % 2 ? 0.18 : 0.24, i % 2 ? "#212121" : "#ECE3D0", -0.176 + i * 0.044, 1.02, 0.36); for (let i = 0; i < 6; i++) b.box(0.012, 0.045, 0.09, "#17131B", 0.308, 0.88 + i * 0.056, 0.4); },
    fern: b => { b.cyl(0.19, 0.14, 0.26, "#C1713A", 0.46, 0.13, 0.25); b.cyl(0.17, 0.17, 0.02, "#4E342E", 0.46, 0.265, 0.25); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.34 + (i % 3) * 0.13, h = 1.15 + (i % 4) * 0.2; b.beam([0.46, 0.26, 0.25], [0.46 + Math.cos(a) * r * 0.5, h, 0.25 + Math.sin(a) * r * 0.5], 0.022, "#33691E"); b.beam([0.46 + Math.cos(a) * r * 0.5, h, 0.25 + Math.sin(a) * r * 0.5], [0.46 + Math.cos(a) * r * 1.25, h - 0.24, 0.25 + Math.sin(a) * r * 1.25], 0.13, i % 2 ? "#558B2F" : "#7CB342", 0.02); } },
    birdcage: b => { b.cyl(0.21, 0.21, 0.04, "#D4A92A", 0, 0.74, 0.38, {}, 16); for (let i = 0; i < 12; i++) { const a = i * T / 6; b.beam([Math.cos(a) * 0.2, 0.75, 0.38 + Math.sin(a) * 0.2], [Math.cos(a) * 0.2, 1.08, 0.38 + Math.sin(a) * 0.2], 0.012, "#E8C65A"); b.beam([Math.cos(a) * 0.2, 1.08, 0.38 + Math.sin(a) * 0.2], [0, 1.26, 0.38], 0.012, "#E8C65A"); } b.torus(0.04, 0.01, "#D4A92A", 0, 1.3, 0.38, {}, T * 2, 10); b.box(0.24, 0.015, 0.015, "#8D6E63", 0, 0.95, 0.38); },
    lamp: b => { b.cyl(0.17, 0.19, 0.04, "#5D4037", 0.45, 0.02, 0.22); b.cyl(0.02, 0.02, 1.72, "#C9A646", 0.45, 0.88, 0.22); b.cyl(0.13, 0.27, 0.32, "#FFE0A3", 0.45, 1.84, 0.22, { m: "glow" }, 16); b.torus(0.27, 0.014, "#C62828", 0.45, 1.69, 0.22, { rx: T / 2 }, T * 2, 18); },
    fishing: b => { b.beam([0.4, 0.05, 0.2], [0.62, 2.3, 0.75], 0.03, "#8D5A33"); b.beam([0.62, 2.3, 0.75], [0.64, 1.35, 0.86], 0.008, "#ECEFF1"); b.cyl(0.05, 0.05, 0.07, "#37474F", 0.45, 0.6, 0.35, { rz: T / 2 }); b.ball(0.05, "#E53935", 0.64, 1.33, 0.86); b.ball(0.04, "#FFFFFF", 0.64, 1.29, 0.86); },
    trophy: b => { b.box(0.22, 0.1, 0.22, "#3E2723", 0, 0.76, 0.36); b.cyl(0.03, 0.06, 0.14, "#C0C6CC", 0, 0.88, 0.36, { m: "shiny" }); b.cyl(0.17, 0.07, 0.25, "#CFD8DC", 0, 1.07, 0.36, { m: "shiny" }, 16); for (const s of [-1, 1]) b.torus(0.08, 0.016, "#CFD8DC", s * 0.18, 1.08, 0.36, { m: "shiny" }, T * 2, 12); b.box(0.09, 0.11, 0.012, "#90A4AE", 0, 1.07, 0.53); },
    pillow: b => { b.ball(0.3, "#FAFAFA", 0, 0.98, 0.36, { sy: 0.85, sz: 0.45 }, 14); for (let i = 0; i < 4; i++) b.box(0.03, 0.4 - Math.abs(i - 1.5) * 0.08, 0.02, "#90CAF9", -0.15 + i * 0.1, 0.98, 0.495); },
    cake: b => { b.cyl(0.27, 0.27, 0.02, "#ECEFF1", 0, 0.76, 0.38, {}, 18); b.cyl(0.22, 0.22, 0.14, "#F8BBD0", 0, 0.84, 0.38, {}, 18); b.cyl(0.15, 0.15, 0.11, "#FFF8E1", 0, 0.965, 0.38, {}, 16); for (let i = 0; i < 9; i++) b.ball(0.026, "#C2185B", Math.cos(i * 0.7) * 0.2, 0.92, 0.38 + Math.sin(i * 0.7) * 0.2, {}, 6); for (let i = 0; i < 5; i++) { const x = Math.cos(i * 1.26) * 0.09, z = 0.38 + Math.sin(i * 1.26) * 0.09; b.cyl(0.011, 0.011, 0.1, ["#4FC3F7", "#FFD54F", "#81C784"][i % 3], x, 1.07, z, {}, 6); b.ball(0.02, "#FFB300", x, 1.135, z, { m: "glow" }); } },
    goldfish: b => { b.ball(0.2, "#4FB3D9", 0, 0.92, 0.37, { sy: 0.85 }, 16); b.cyl(0.13, 0.13, 0.03, "#B3E5FC", 0, 1.08, 0.37, {}, 16); b.ball(0.075, "#FF7043", 0.02, 0.95, 0.53, { sx: 1.5, sz: 0.7 }, 10); b.cone(0.06, 0.09, "#FF8A65", -0.13, 0.95, 0.52, { rz: -T / 2 }); b.ball(0.015, "#17131B", 0.1, 0.97, 0.575, {}, 6); },
};
/** Put his thing on person p. → take it off again */
export function carry(p, id) {
    const fn = PROPS[id]; if (!fn) return () => { };
    const b = new Bag(); fn(b); const o = b.build("Prop_" + id, {}); p.obj.add(o);
    p.obj.userData.portraitHide = [o];          // (what they hold in front of them isn't their face: in the talk box she was a trophy)
    return () => { delete p.obj.userData.portraitHide; o.removeFromParent(); o.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); };
}
