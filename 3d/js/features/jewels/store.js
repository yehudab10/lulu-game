// features/jewels/store.js — WHAT SHE OWNS AND WHAT SHE HAS ON. One save (store("jewels")); worn.js draws it; clothes/wear.js carries the code to friends (outfit › jw).
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { SWITCH, PIECES, pieceOf, placeOf } from "./data.js";
import { PLACES, codeOf } from "./worn.js";

/** own: { id: { paid, … } } (a piece can be away: `at` = "held" at the jeweler's, "gone" with a thief) · on: { place: id } · sets: [{ place: id }] (≤ 6) */
export const S = store("jewels", { own: {}, on: {}, sets: [], spent: 0, visits: 0, tried: 0 });
for (const k of ["own", "on"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {}; if (!Array.isArray(S.sets)) S.sets = [];
export const dina = () => !!(ctx.G && ctx.G.mode === "dina");
export const on = () => SWITCH.on && !dina();
export const has = id => !!(pieceOf(id) && S.own[id]);
/** it's hers and it's in her box (not at the jeweler's, not with somebody else) */
export const here = id => has(id) && !S.own[id].at;
export const owned = () => PIECES.filter(p => has(p.id));
/** What she has on now: { place: id } (only what's really in her box) */
export function worn() { const o = {}; for (const p of PLACES) if (S.on[p] && placeOf(S.on[p]) === p && here(S.on[p])) o[p] = S.on[p]; return o; }
const nums = o => Object.fromEntries(Object.entries(o).map(([p, id]) => [p, +id.slice(1)]));
/** …as the short code: "n3e2", "" = nothing */
export const code = (o = worn()) => (on() ? codeOf(nums(o)) : "");
let redress = () => { };
export const onRedress = f => { redress = f; };
/** Put on a whole set ({ place: id }): what isn't hers stays in the case. */
export function wear(o, why = "box") { const w = {}; for (const p of PLACES) if (o && o[p] && placeOf(o[p]) === p && here(o[p])) w[p] = o[p]; S.on = w; saveSoon(); redress(); emit("jewels:changed", { on: { ...w }, why }); return w; }
export const putOn = (id, why) => wear({ ...worn(), [placeOf(id)]: id }, why);
export function takeOff(place, why) { const w = worn(); delete w[place]; return wear(w, why); }
/** It's hers now. */
export function give(id, paid = 0, more = null) { if (!pieceOf(id)) return false; const was = S.own[id]; S.own[id] = Object.assign({}, was || {}, { paid: paid | 0 }, more || {}); if (paid > 0) S.spent += paid; saveSoon(); emit("jewels:own", { id, paid }); return true; }
export function lose(id, why = "sold") { if (!S.own[id]) return false; delete S.own[id]; if (S.on[placeOf(id)] === id) delete S.on[placeOf(id)]; S.sets = S.sets.map(s => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== id))).filter(s => Object.keys(s).length); saveSoon(); redress(); emit("jewels:lost", { id, why }); return true; }
export const MAX_SETS = 6;
export function saveSet(o = worn()) { if (!Object.keys(o).length) return false; const k = codeOf(nums(o)); if (S.sets.some(s => codeOf(nums(s)) === k)) return false; S.sets.push({ ...o }); while (S.sets.length > MAX_SETS) S.sets.shift(); saveSoon(); return true; }
/** what she has on is worth, as the street sees it (a price tag's worth: nobody on the street has a loupe) */
export const worth = (o = worn()) => Object.values(o).reduce((a, id) => a + (pieceOf(id) ? pieceOf(id).price : 0), 0);
export const carats = (o = worn()) => Object.values(o).reduce((a, id) => a + (pieceOf(id) ? pieceOf(id).ct : 0), 0);
/** 0 nothing · 1 nice · 2 people notice · 3 people stare · 4 people stop talking */
export const shine = (v = worth()) => (v <= 0 ? 0 : v < 2000 ? 1 : v < 12000 ? 2 : v < 50000 ? 3 : 4);
