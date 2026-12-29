// features/fivemin/purse.js — ONE PURSE (engine.md 3). The story never writes her wallet. It keeps a LEDGER of its own: which coins she picked up (their numbers, data.js › COINS) and
// what she chose to buy. The regular game's door.js books it, once per number: `storyBooked` lies in luluSaveV2 beside totalCoins, so both go in with one write or neither does.
// No imports but the numbers: the story's page and the regular game both read this file.
import { COINS, SHOP } from "./data.js";
export const LEDGER = "luluStoryLedger", HERS = "luluSaveV2";
const parse = s => { try { const o = JSON.parse(s || "null"); return o && typeof o === "object" && !Array.isArray(o) ? o : null; } catch (e) { return null; } };
const nums = (id, l) => [...new Set(Array.isArray(l) ? l : [])].filter(i => Number.isInteger(i) && i >= 0 && i < (COINS[id] || []).length);
/** The ledger as it is on disk right now: { coins: { beat: [numbers] }, bought: [ids] }, only what data.js knows. */
export function ledger() {
    let o = null; try { o = parse(localStorage.getItem(LEDGER)); } catch (e) { /* no storage */ } const c = {}, src = (o && o.coins) || {};
    for (const id of Object.keys(COINS)) { const l = nums(id, src[id]); if (l.length) c[id] = l; } return { v: 1, coins: c, bought: (o && Array.isArray(o.bought) ? [...new Set(o.bought)] : []).filter(id => id in SHOP) };
}
const write = l => { try { const s = JSON.stringify(l); localStorage.setItem(LEDGER, s); return localStorage.getItem(LEDGER) === s; } catch (e) { return false; } };
/** She picked up coin `i` of a beat. "new": written down · "old": it had been already · false: it couldn't be written, so the coin stays where it is. */
export function pick(id, i) { if (!nums(id, [i]).length) return false; const l = ledger(), a = l.coins[id] || (l.coins[id] = []); if (a.includes(i)) return "old"; a.push(i); return write(l) ? "new" : false; }
/** What a saved game hasn't got yet out of a ledger: { coins, cost, new: { beat: [numbers] }, bought: [ids] }. */
export function due(l, save) {
    const b = (save && save.storyBooked) || {}, out = { coins: 0, cost: 0, new: {}, bought: [] };
    for (const [id, list] of Object.entries(l.coins)) { const had = new Set((b.coins && b.coins[id]) || []), n = list.filter(i => !had.has(i)); if (n.length) { out.new[id] = n; for (const i of n) out.coins += COINS[id][i]; } }
    for (const id of l.bought) if (!((b.bought || []).includes(id))) { out.bought.push(id); out.cost += SHOP[id]; } return out;
}
/** Books a ledger into a saved game (the object, inside one shared.update): what she found, then what she spent, never below nothing. Returns what changed, or null. */
export function book(l, save) {
    const d = due(l, save); if (!d.coins && !d.bought.length) return null;
    const b = save.storyBooked || (save.storyBooked = {}); b.coins = b.coins || {}; b.bought = b.bought || [];
    for (const [id, n] of Object.entries(d.new)) b.coins[id] = (b.coins[id] || []).concat(n).sort((x, y) => x - y); b.bought.push(...d.bought);
    save.totalCoins = Math.max(0, (Number.isFinite(save.totalCoins) ? save.totalCoins : 0) + d.coins - d.cost); return d;
}
/** What she has in the story: her own wallet, read only, and what isn't booked yet. */
export function balance() { let s = null; try { s = parse(localStorage.getItem(HERS)); } catch (e) { /* no storage */ } const d = due(ledger(), s); return Math.max(0, Math.floor((s && Number.isFinite(s.totalCoins) ? s.totalCoins : 0) + d.coins - d.cost)); }
/** She buys a story thing with what she has. */
export function buy(id) { const l = ledger(); if (!(id in SHOP) || l.bought.includes(id) || balance() < SHOP[id]) return false; l.bought.push(id); return write(l); }
