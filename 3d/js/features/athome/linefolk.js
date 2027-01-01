// features/athome/linefolk.js — WHO'S DOWN THERE AT THE CORNER IN 6.5 (chapter 6), seen from the top floor: the same figures as on the avenue (avenue.js), read off once (outfolk.js › reads), one mesh each, no bones.
//     const M = manOf(bake)       the man with the bag: M.walks(d) · M.is("stand" | "brings" | "sets", b, k) · M.bag(on)
//     const D = driverOf(bake)    the one who wants the gap: D.is("drive" | "asks" | "stand" | "folds" | "beams", b, k) · D.walks(d)
//     lineOf(bake, n)             n of them, barefoot, all the time in the world: [{ mesh, is("ahead" | "looks" | "hops") }]
import * as PP from "../fivemin/people.js";
import { Bag } from "../fivemin/guests.js";
import { reads } from "./outfolk.js";
const PI = Math.PI, SIZE = 1.22;
const passer = (n, style, wear, poses) => { const f = PP.passer(n), S = f.def.poses.stand; f.def = { ...f.def, style: { ...f.def.style, ...style }, poses: { ...f.def.poses, ...poses(S) } }; if (f.soaked) f.soaked(false); f.wear({ apron: false, laced: false, pumps: false, ...wear }); return f; }, both = f => ({ L: f(1), R: f(-1) });
export function manOf(bake) {
    const f = passer(1, { a: "#5f7fa8", d: "#4a4660", hair: "#5a4034" }, {}, S => { const bowl = (y, z) => both(g => ({ h: [g * 0.135, y, z], e: [g, -0.6, -0.3], f: [-g * 0.25, 0.15, 0.95], p: [-g * 0.75, 0.62, 0], g: 0.35 })); return { brings: { ...S, chest: [0.05, 0, 0], head: [0.12, 0, 0], ...bowl(0.98, 0.29) }, sets: { ...S, hips: [0, -0.30, -0.10], spine: [0.48, 0, 0], chest: [0.42, 0, 0], neck: [-0.10, 0, 0], head: [-0.20, 0, 0], fL: [0.10, 0, 0.12, 0.2, 0], fR: [-0.10, 0, -0.16, -0.2, 0], ...bowl(0.36, 0.46) } }; });
    f.update(0, {}); f.obj.updateMatrixWorld(true); const b = new Bag().box(0.13, 0.27, 0.26, "#e2bd82", 0, -0.20, 0).box(0.14, 0.05, 0.27, "#c09a62", 0, -0.09, 0).ball(0.05, 0.05, 0.05, "#d9984a", 0, -0.055, 0.05, 7).ball(0.05, 0.05, 0.05, "#c9853c", 0, -0.055, -0.05, 7).done("Bag"), H = f.B.handR; H.add(b); b.quaternion.copy(H.getWorldQuaternion(b.quaternion.clone()).invert()); b.position.set(0, 0, 0); f.obj.updateMatrixWorld(true);
    const p = reads(f, bake, { name: "BagMan", along: b, yaw: -PI / 2, size: SIZE, mood: "calm", walk: { pose: "walk", speed: 1.25 }, looks: { stand: { pose: "stand" }, brings: { pose: "brings" }, sets: { pose: "sets" } } }); b.geometry.dispose(); p.bag = p.goesAlong; return p;
}
export function driverOf(bake) {
    const f = passer(2, { a: "#8a9a5a", d: "#5a5048", hair: "#6a4a30" }, { beard: false }, S => { const E = (h, f, p, g = 0.3) => ({ h, f, p, g }); void E; return {
        drive: { ...S, ...both(g => ({ h: [g * 0.15, 1.02, 0.34], e: [g, -0.6, -0.3], f: [-g * 0.3, 0.5, 0.7], p: [-g * 0.3, -0.7, 0.4], g: 0.8 })) },
        // (both palms up, elbows in: where IS it?) · his arms crossed: this is his · and pleased
        asks: { ...S, head: [-0.10, 0, 0.10], ...both(g => ({ h: [g * 0.31, 1.06, 0.20], e: [g * 0.5, -1, -0.2], f: [g * 0.72, 0.15, 0.62], p: [-g * 0.2, 0.95, -0.1], g: 0.12 })) },
        folds: { ...S, chest: [-0.06, 0, 0], head: [-0.06, 0, 0], L: { h: [-0.085, 1.075, 0.205], e: [1, -0.5, 0.35], f: [-0.95, 0.12, 0.10], p: [0, 0.10, -1], g: 0.45 }, R: { h: [0.075, 1.015, 0.235], e: [-1, -0.5, 0.35], f: [0.95, 0.10, 0.05], p: [0, 0.10, -1], g: 0.45 } },
        beams: { ...S, chest: [-0.08, 0, 0], head: [0.05, 0, 0.12], ...both(g => ({ h: [g * 0.215, 0.955, 0.02], e: [g, 0.1, -0.7], f: [-g * 0.5, -0.45, 0.6], p: [-g, 0, 0.1], g: 0.6 })) } }; });
    return reads(f, bake, { name: "Parker", yaw: 0, size: SIZE, mood: "calm", walk: { pose: "walk", speed: 1.5 }, looks: { stand: { pose: "stand" }, drive: { pose: "drive" }, asks: { pose: "asks", feel: { browL: 0.9, browR: 0.9, wide: 0.6, open: 0.25 } }, folds: { pose: "folds", feel: { mad: 0.5, press: 0.7 } }, beams: { pose: "beams", feel: { smile: 0.8, squint: 0.3 } } } });
}
/** the first is the one who was right; he's still first */
const EIGHT = [[1, { a: "#7f9a76", d: "#6d6152", hair: "#9a8f84", skin: "#fbe2cf" }, { fedora: false }], [3, { a: "#c8705a" }, {}], [5, { a: "#5f7894", d: "#4d5664" }, {}], [7, {}, {}], [6, { a: "#b08a3e", hair: "#5a3a28" }, {}], [2, { d: "#6a5a7a" }, {}], [4, {}, {}], [0, { a: "#8a6fb0" }, {}]];
export function lineOf(bake, n = 8) {
    return EIGHT.slice(0, n).map(([i, style, wear]) => { const f = passer(i, style, wear, S => ({ ahead: { ...S }, looks: { ...S, turn: [0, 0.10, 0], chest: [0, 0.16, 0], neck: [0.04, 0.22, 0], head: [0.06, 0.42, 0.05] } })); return reads(f, bake, { name: "InLine", yaw: -PI / 2, size: SIZE, mood: { smile: 0.4 }, looks: { ahead: { pose: "ahead" }, looks: { pose: "looks" } } }); });
}
