// features/jewels/box.js — HER JEWELRY BOX: it stands in her closet (clothes/closet.js has the button once she owns a piece). What she wears today, place by place, on her in the mirror as she picks, and her sets.
import { ctx } from "../../core/ctx.js";
import { dress } from "../clothes/wear.js";
import { openCard, cardTick, closeCard, cardOpen, cardSay, cardFocus } from "../shops/card.js";
import { PLACES, pieceOf, placeOf } from "./data.js";
import { S, owned, here, worn, wear, saveSet, carats } from "./store.js";
import { codeOf, loadPieces } from "./worn.js";
import { picture } from "./show.js";
import { lens } from "./mirror.js";
const code = o => codeOf(Object.fromEntries(Object.entries(o).map(([p, id]) => [p, +id.slice(1)])));
const pic = id => { const u = picture(id, x => { for (const i of document.querySelectorAll(`img[data-jwpic="${id}"]`)) i.src = x; }); return `<img data-jwpic="${id}" alt="" src="${u || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"}">`; };
/** extra words on a piece (what it's engraved with, that it's loose…): fn(id) → html or "" */
export const NOTES = [];
export async function openBox(rt) {
    await loadPieces().catch(() => null); if (rt.disposed) return; const list = owned(), base = ctx.clothes.current(); let look = worn(), keep = false, at = "n"; const o = rt.lulu.obj, show = () => dress(o, { ...base, jw: code(look) }), tiles = [];
    S.sets.forEach((s, i) => tiles.push({ id: "set" + i, icon: pic(Object.values(s).sort((a, b) => pieceOf(b).price - pieceOf(a).price)[0]), name: `Set ${i + 1}`, desc: () => Object.values(s).map(id => pieceOf(id).name).join(", "), state: () => "owned", tag: () => (code(look) === code(s) ? "On" : ""), act: () => { look = Object.fromEntries(Object.entries(s).filter(([, id]) => here(id))); show(); } }));
    for (const P of PLACES) { const mine = list.filter(p => placeOf(p.id) === P.id); if (!mine.length) continue; for (const p of mine) tiles.push({ id: p.id, icon: pic(p.id), name: p.name, desc: () => { const x = NOTES.map(f => f(p.id)).filter(Boolean).join(" "); return (here(p.id) ? p.line : "It isn't in the box right now.") + (x ? " " + x : ""); }, state: () => (here(p.id) ? "owned" : "none"), tag: () => (look[P.id] === p.id ? "On" : here(p.id) ? "" : "Away"), act: () => { if (!here(p.id)) return; if (look[P.id] === p.id) delete look[P.id]; else look[P.id] = p.id; show(); } }); }
    if (!tiles.length) return; tiles.push({ id: "none", icon: "✕", name: "Nothing today", desc: () => "Just me. Lighter.", state: () => "owned", tag: () => (Object.keys(look).length ? "" : "On"), act: () => { look = {}; show(); } }); const focus = tiles.find(t => t.id === look.n || t.id === Object.values(look)[0]) || tiles[0]; let stop = null;
    await rt.runMode({ start() { openCard({ title: "💎 My jewelry box", tiles, focus: focus.id, cls: "closet-card", onFocus: id => { const p = pieceOf(id) ? placeOf(id) : null; if (p) at = p; }, buttons: [{ id: "on", label: "💎 Wear it", action: () => { keep = true; closeCard(true); } }, { id: "save", label: "💾 Save as a set", visible: () => Object.keys(look).length > 1, action: () => cardSay(saveSet(look) ? "Saved. It's the first thing in the box next time." : "That one's in the box already.") }] }); stop = lens(rt, () => (cardOpen() ? document.querySelector("#screenCard") : null), () => at, 0); show(); }, update(r, dt, P) { return !cardTick(P); }, stop() { if (cardOpen()) closeCard(true); if (stop) stop(); } });
    if (rt.disposed) return; if (keep) { wear(look, "box"); const c = carats(); if (Object.keys(look).length) rt.bubble(c > 60 ? "I need a chair. And a guard." : c > 15 ? "Who paid for this? I did. ME." : "Just a little something.", o, 2.2); } else dress(o); void cardFocus;
}
