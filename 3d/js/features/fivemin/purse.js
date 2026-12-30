// features/fivemin/purse.js — ONE PURSE, the story's side (engine.md 3): what she has while she plays, and what she buys. The ledger itself and its booking are in door.js.
import { SHOP, HERS, parse, ledger, write, due, homeDue } from "./door.js";
export { LEDGER, HERS, ledger, pick, due, book } from "./door.js";
/** What she has in the story: her own wallet, read only, and what isn't booked yet. */
export function balance() { let s = null; try { s = parse(localStorage.getItem(HERS)); } catch (e) { /* no storage */ } const l = ledger(), d = due(l, s), h = homeDue(l, s); return Math.max(0, Math.floor((s && Number.isFinite(s.totalCoins) ? s.totalCoins : 0) + d.coins - d.cost - (h ? h.paid : 0))); }
/** She buys a story thing with what she has. */
export function buy(id) { const l = ledger(); if (!(id in SHOP) || l.bought.includes(id) || balance() < SHOP[id]) return false; l.bought.push(id); return write(l); }
