// features/fedprison/wear.js — THE CAMP KHAKIS (fix A.2): inmates wear khaki (data.js › KHAKI), so does she while she
// serves. Two real clothes pieces (like careers' uniforms — earned, never sold; a souvenir in her closet afterwards): on at
// the gate, and at release her OWN outfit goes back on (saved in her fedprison save, so a reload mid-sentence keeps it).
// Nothing she bought is ever lost: wearing only changes what's on, never what she owns.
import { ctx } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { PIECES } from "../clothes/data.js";
import { KHAKI } from "./data.js";

export const KHAKIS = [
    { id: "fp_shirt", slot: "top", color: KHAKI.Top, name: "Camp khaki shirt", icon: "👚", line: "Shlufy Pines issue. Long sleeves, a number over the pocket, ironed by somebody on the work detail. Probably you." },
    { id: "fp_skirt", slot: "skirt", color: KHAKI.Bottom, name: "Camp khaki skirt", icon: "👗", line: "Long, khaki, two pockets. Federal property. Well — yours now. They didn't want it back." },
];
const IDS = new Set(KHAKIS.map(k => k.id));
for (const k of KHAKIS) if (!PIECES.some(p => p.id === k.id))
    PIECES.push({ id: k.id, slot: k.slot, shop: "work", prize: true, price: 0, color: k.color, brand: "Shlufy Pines", name: k.name, icon: k.icon, line: k.line, style: "uniform" });

/** On at the gate: keeps what she had (once — a re-entry after a reload doesn't overwrite it with khaki), no coat, no extra. */
export function khakisOn(S) {
    const C = ctx.clothes;
    if (!C || !C.wear || !C.current || !C.give) return false;
    const cur = C.current();
    if (!S.wore) { S.wore = Object.assign({}, cur); saveSoon(); }
    for (const k of KHAKIS) C.give(k.id);
    if (cur.top === "fp_shirt" && cur.skirt === "fp_skirt" && !cur.outer && !cur.acc) return true;
    const o = Object.assign({}, cur, { top: "fp_shirt", skirt: "fp_skirt" });
    delete o.outer; delete o.acc;
    C.wear(o, "fedprison");
    return true;
}
/** Out: her own clothes back (only the slots the camp changed; anything else she changed stays). */
export function khakisOff(S) {
    const C = ctx.clothes, was = S.wore;
    S.wore = null; saveSoon();
    if (!was || !C || !C.wear || !C.current) return false;
    const cur = C.current(), o = Object.assign({}, cur);
    for (const k of ["top", "skirt"]) if (IDS.has(cur[k])) { if (was[k]) o[k] = was[k]; else delete o[k]; }
    for (const k of ["outer", "acc"]) if (!cur[k] && was[k]) o[k] = was[k];         // (the coat + the extra the gate kept)
    C.wear(o, "fedprison");
    return true;
}
export const wearing = () => { const C = ctx.clothes; if (!C || !C.current) return false; const c = C.current(); return c.top === "fp_shirt" && c.skirt === "fp_skirt"; };
