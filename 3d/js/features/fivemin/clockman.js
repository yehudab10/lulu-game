// features/fivemin/clockman.js — THE SMALL MAN WITH THE CLOCKS (season 2, chapter 5: 5.9 he runs out and hugs one of them, 5.10 he's having his supper). `await readyClockman()`, then clockman() → m, a Folk (acting.js). How he's made: 3d/blender/fivemin/clockman.py.
//   m.holds("clock" | "spoon" | null)   what he has with him, and the pose that goes with it: a clock in both arms, his cheek against it · a spoon in his right hand
//   m.pose("sash")                      both hands at the window's bottom rail, his head out · m.feel("content" | "glad" | "polite")   (polite: he's being disturbed, and he won't shout)
//   m.wear({ napkin: false })           when nobody has called him away from the table
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import { Folk } from "./acting.js";
import { Bag } from "./guests.js";
registerModels({ fiveClockman: "fivemin/clockman" });
export const readyClockman = () => ensureModels(["fiveClockman"]);
const both = f => ({ L: f(1), R: f(-1) }), PI = Math.PI, HIP = 0.660, X = 0.155, S0 = { spine: [0.02, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.062, 0, 0.015, 0.20, 0], fR: [-0.062, 0, -0.010, -0.22, 0] }, HANG = both(g => ({ h: [g * (X + 0.075), HIP + 0.03, 0.045], e: [g * 0.7, -0.1, -1], g: 0.28, free: true }));
// (both arms round it; his cheek on its rim)
const ROUND = { L: { h: [0.158, 0.945, 0.268], e: [1, -0.5, -0.2], f: [-0.62, 0.30, 0.62], p: [-0.55, -0.45, -0.70], g: 0.30 }, R: { h: [-0.120, 0.725, 0.262], e: [-1, -0.5, -0.3], f: [0.72, -0.10, 0.62], p: [0.25, 0.80, -0.55], g: 0.30 } };
const DEF = {
    name: "Clockman", still: "stand", seat: "sit", mood: "content", eager: 1, step: { stride: 0.44, lift: 0.034, bob: 0.012, sway: 0.012, roll: 0.030, wide: 0.044, out: 0.16, long: 0.35 },
    moods: { content: { smile: 0.55, squint: 0.10, browL: 0.30, browR: 0.30, head: [0, 0, 0.03] }, glad: { smile: 1, squint: 0.35, browL: 0.55, browR: 0.55, head: [-0.03, 0, 0.05] }, polite: { press: 0.30, wide: 0.45, browL: 0.70, browR: 0.45, mad: 0.25, head: [-0.05, 0, -0.03] } },
    poses: {
        stand: { ...S0, ...HANG }, walk: { ...S0, spine: [0.05, 0, 0], ...HANG },
        sit: { ...S0, sit: true, hips: [0, 0.525 - HIP, 0], fL: [0.070, 0, 0.32, 0.14, 0], fR: [-0.070, 0, 0.30, -0.14, 0], ...both(g => ({ h: [g * 0.09, 0.640, 0.24], e: [g, -0.2, -0.6], f: [-0.6 * g, -0.15, 0.7], p: [0, -1, -0.2], g: 0.3 })) },
        clock: { ...S0, spine: [-0.04, 0, 0], chest: [-0.02, 0, 0], head: [0.10, -0.12, -0.20], ...ROUND },
        spoon: { ...S0, head: [-0.02, 0.05, 0.02], L: HANG.L, R: { h: [-0.150, 0.925, 0.265], e: [-1, -0.6, -0.4], f: [0.45, 0.35, 0.82], p: [0.65, -0.55, -0.25], g: 0.75, th: 0.6 } },
        sash: { ...S0, spine: [0.10, 0, 0], chest: [0.10, 0, 0], head: [-0.16, 0, 0], L: { h: [0.175, 1.090, 0.300], e: [0.8, -1, -0.2], f: [-0.10, 0.75, 0.62], p: [0, -0.4, 0.9], g: 0.55 }, R: { h: [-0.175, 1.090, 0.300], e: [-0.8, -1, -0.2], f: [0.10, 0.75, 0.62], p: [0, -0.4, 0.9], g: 0.75, th: 0.6 } },
    },
};
/** one of his clocks: 34 cm across, looks along +z, its middle at 0. Eight o'clock */
export const clock = (b = new Bag(), x = 0, y = 0, z = 0) => { b.cyl(0.170, 0.170, 0.070, "#8a5a30", x, y, z, PI / 2, 0, 0, 28).cyl(0.148, 0.148, 0.074, "#c99a4c", x, y, z, PI / 2, 0, 0, 28).cyl(0.138, 0.138, 0.077, "#fffaf0", x, y, z, PI / 2, 0, 0, 28); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.box(i % 3 ? 0.006 : 0.011, 0.020, 0.004, "#3a2c28", x + Math.sin(a) * 0.118, y + Math.cos(a) * 0.118, z + 0.039, 0, 0, -a); } for (const [a, l, w] of [[0.03, 0.098, 0.009], [PI * 4 / 3, 0.066, 0.013]]) b.box(w, l, 0.004, "#3a2c28", x + Math.sin(a) * l * 0.42, y + Math.cos(a) * l * 0.42, z + 0.041, 0, 0, -a); return b.cyl(0.011, 0.011, 0.006, "#a8443a", x, y, z + 0.042, PI / 2, 0, 0, 10); };
const spoon = () => new Bag().rod([0, 0, -0.045], [0, 0.004, 0.105], 0.0052, "#d9dde2").ball(0.019, 0.007, 0.028, "#e6eaee", 0, 0.004, 0.128);
export function clockman() {
    const m = new Folk(models.fiveClockman, DEF), own = []; let has = null;
    m.holds = what => { if (has) { has.removeFromParent(); has = null; } if (!what) { m.pose("stand"); return m; } has = own.find(o => o.name === what); if (!has) { has = (what === "clock" ? clock() : spoon()).done(what); own.push(has); } const at = m.socket(what === "clock" ? "chest" : "handR"); at.add(has); if (what === "clock") { const c = m.at0.chest; has.position.set(0.010, 0.865 - c.y, 0.232 - c.z); has.rotation.set(-0.08, 0, 0.06); } else { has.position.set(0.012, -0.060, 0.022); has.rotation.set(0.5, 0, 0); } m.pose(what); return m; };
    m.dispose = () => { own.forEach(o => { o.removeFromParent(); o.geometry.dispose(); }); has = null; };
    return m;
}
