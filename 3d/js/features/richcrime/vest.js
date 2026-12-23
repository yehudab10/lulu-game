// features/richcrime/vest.js — 🦺 THE ORANGE VEST, the stick and the bag: one real clothes piece (like careers' uniforms), so a friend
// who sees her outfit sees it too. Given at the table, never sold; her own coat and extra come back when it comes off.
import { ctx } from "../../core/ctx.js";
import { PIECES } from "../clothes/data.js";
import { ACC_SHAPES } from "../clothes/wear.js";
import { S, saveSoon } from "./state.js";

export const VEST_ID = "rc_vest";
ACC_SHAPES.set("rc_vest", (p, K) => {
    const c = p.color, lime = "#E6FF3A", body = [], armR = [], armL = [];
    // the vest: a loose shell, open at the neck, two bright bands round it and two over the shoulders
    body.push(K.part(K.sph(1, 18, 12), c, { y: 1.1, sx: 0.236, sy: 0.255, sz: 0.186 }));
    for (const y of [1.17, 0.985]) body.push(K.part(K.tor(y > 1.1 ? 0.226 : 0.209, 0.017, Math.PI * 2, 5, 22), lime, { y, rx: Math.PI / 2, sy: 0.79 }));
    for (const s of [-1, 1]) for (const z of [0.168, -0.162]) body.push(K.part(K.box(0.036, 0.26, 0.016), lime, { x: s * 0.105, y: 1.2, z: z * 0.96, rz: -s * 0.12, rx: z > 0 ? -0.18 : 0.18 }));
    body.push(K.part(K.box(0.014, 0.36, 0.012), "#8A3B00", { y: 1.08, z: 0.186 }));
    // the stick (a grabber: a handle, the pole, two jaws)
    armR.push(K.part(K.cyl(0.02, 0.02, 0.13, 8), "#37474F", { y: -0.43, z: 0.02, rx: 0.5 }));
    armR.push(K.part(K.cyl(0.0105, 0.0105, 0.66, 7), "#B0BEC5", { y: -0.72, z: 0.17, rx: -0.5 }));
    for (const s of [-1, 1]) armR.push(K.part(K.box(0.012, 0.09, 0.02), "#E53935", { x: s * 0.02, y: -1.02, z: 0.335, rx: -0.5, rz: s * 0.28 }));
    // the bag over her other hand: clear green plastic, half full, tied at the neck
    armL.push(K.part(K.sph(1, 12, 9), "#4E8A4B", { x: 0.05, y: -0.68, z: 0.02, sx: 0.125, sy: 0.2, sz: 0.115 }));
    armL.push(K.part(K.cyl(0.05, 0.075, 0.09, 9), "#5FA05B", { x: 0.03, y: -0.48, z: 0.02 }));
    armL.push(K.part(K.box(0.07, 0.05, 0.06), "#F2EDE2", { x: 0.12, y: -0.6, z: 0.08, ry: 0.5, rz: 0.3 }));
    return { body, armR, armL };
});
if (!PIECES.some(p => p.id === VEST_ID)) PIECES.push({ id: VEST_ID, slot: "acc", shape: "rc_vest", shop: "work", prize: true, price: 0, color: "#FF6D00", brand: "Department of Sanitation", name: "The Orange Vest", icon: "🦺",
    line: "One size. It fits nobody. It's been worn by a mayor's nephew, and it remembers.", style: "uniform" });

export const wearing = () => { const C = ctx.clothes; return !!(C && C.current && C.current().acc === VEST_ID); };
export function vestOn() {
    const C = ctx.clothes; if (!C || !C.wear || !C.give) return false;
    const cur = C.current(); if (cur.acc === VEST_ID) return true;
    S.wore = { outer: cur.outer || "", acc: cur.acc || "" }; saveSoon(); C.give(VEST_ID);
    const o = Object.assign({}, cur, { acc: VEST_ID }); delete o.outer; C.wear(o, "richcrime"); return true;
}
/** Off: only what the vest took off goes back on. */
export function vestOff() {
    const C = ctx.clothes, was = S.wore || {}; if (!C || !C.wear) return false;
    const cur = C.current(); S.wore = null; saveSoon(); if (cur.acc !== VEST_ID) return false;
    const o = Object.assign({}, cur); delete o.acc; if (was.acc) o.acc = was.acc; if (was.outer && !o.outer) o.outer = was.outer; C.wear(o, "richcrime"); return true;
}
