// features/jewels/thieves.js — THIEVES NOTICE TOO: underworld's pickpocket (features/underworld/pickpocket.js asks ctx.jewels.thief) may go for a piece she's wearing instead of her coins: the same tail, the same warning,
// the same window and the same four ways to stop him; run him down, shout, or call the Shomrim and it goes straight back on. Got away with it → "gone": the next played day it has turned up at Karatnik's (business.js), or
// Nebech Mutual pays. It is never simply lost.
import { ctx, emit } from "../../core/ctx.js";
import { pick } from "../interiors/engine.js";
import { saveSoon } from "../../core/save.js";
import { S, worn, wear, putOn, shine } from "./store.js";
import { pieceOf, placeOf } from "./data.js";
import { THIEF as L } from "./lines.js";
/** the chance he goes for the jewelry and not the pocket, by how much it shines (0 … 4) */
export const T = { goes: [0, 0.12, 0.35, 0.55, 0.7], more: 0.35, loose: 1.6, force: null };
const the = n => (/^(the|a|mrs\.|who|every|say|time|fashionably|green|mostly|two|three)\b/i.test(n) ? n : "the " + n), fill = (t, n) => t.replace(/\{p\}/g, the(n)).replace(/\{P\}/g, n.replace(/^the /i, "").toUpperCase());
/** which one: the dearest is likeliest, a loose clasp likelier still */
function mark(E) { if (E.eye) return pieceOf(E.eye) && worn()[placeOf(E.eye)] === E.eye ? pieceOf(E.eye) : null; const l = Object.values(worn()).map(pieceOf).filter(Boolean); if (!l.length) return null; const go = T.force != null ? T.force : Math.random() < T.goes[shine()]; if (!go) { E.eye = "-"; return null; } let sum = 0; const w = l.map(p => { const x = Math.sqrt(p.price) * (S.own[p.id].loose ? T.loose : 1); sum += x; return x; }); let r = Math.random() * sum, i = 0; while (i < l.length - 1 && (r -= w[i]) > 0) i++; E.eye = l[i].id; return l[i]; }
export const thief = {
    tempt: () => 1 + T.more * shine(),
    warn(E) { const p = mark(E); return p ? fill(pick(L.warn), p.name) : ""; },
    title(E, k) { const p = E.jewel ? pieceOf(E.jewel.id) : mark(E); return p ? fill(L[k], p.name) : ""; },
    lift(E) { const p = mark(E); if (!p) return null; const w = worn(); delete w[placeOf(p.id)]; Object.assign(S.own[p.id], { at: "gone", since: S.days | 0 }); delete S.own[p.id].found; delete S.own[p.id].paid2; wear(w, "stolen"); saveSoon(); emit("jewels:stolen", { id: p.id }); emit("stat", { id: "jewelsStolen", n: 1 }); return { id: p.id, name: p.name, heavy: !!p.heavy }; },
    hers: E => fill(pick(L.hers), pieceOf(E.jewel.id).name),
    back(id, by) { const o = S.own[id]; if (!o || o.at !== "gone") return false; delete o.at; delete o.since; delete o.found; putOn(id, "back"); emit("jewels:back", { id, by }); const F = ctx.foot; setTimeout(() => { try { if (F && F.obj && F.say) F.say(F.obj, fill(L.back[by] || L.back.other, pieceOf(id).name), 3); } catch (e) { /* she got in a car */ } }, 1300); return true; },
};
/** …and so do the cops: a new coat fools nobody under THAT (features/purpose/look.js) → her line, or "" */
export const giveaway = () => { const w = Object.values(worn()).map(pieceOf).filter(p => p && p.price >= 20000).sort((a, b) => b.price - a.price)[0]; return w ? fill(pick(L.cops), w.name) : ""; };
export const thievesDebug = { T, mark };
