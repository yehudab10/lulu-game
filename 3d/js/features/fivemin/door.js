// features/fivemin/door.js — THE REGULAR GAME'S ONE DOOR TO STORY MODE (engine.md 3): the switch, the second button on the title, the ledger, and what she brings home. The one file of this folder
// the regular game imports (scripts/pack.js stops at any other), so it stands on its own: core only, nothing from its neighbors. They read the switch, the coins and the ledger from here (data.js, purse.js).
import { ctx, on, addMenuItem } from "../../core/ctx.js";
import { TILE_FIRST } from "../../core/screens.js";
import { shared, ownSave, flushShared, saveNow } from "../../core/save.js";

/** THE SWITCH: off until the owner has played it. `?storymode=1` opens it for one page (the public word: what the story is called is a secret until the end of chapter 3, so no address, title, loading text or card may say it). */
export const SWITCH = false;
export function open() { const q = new URLSearchParams(location.search).get("storymode"); return SWITCH ? q !== "0" : q === "1"; }
/** The coins of the story, beat by beat: what each one is worth, by its number. A coin pays ONCE per saved game, whoever plays the chapter how often (golden rule 5): the ledger holds
 *  numbers, and only numbers that stand here count. Take none away and move none once players have it; new ones go at the end. */
const row = (n, v = 1) => Array(n).fill(v);
export const COINS = { "1.1": [...row(8), ...row(8), ...row(8, 2), ...row(12), ...row(8), ...row(8), ...row(56)],
    "1.2": row(9) };      // (eight along the kerb of East 15th, the ninth on Bubbe's step)
/** What the story sells: story things only, nothing the regular game buys back (engine.md › One purse). { id: price } */
export const SHOP = {};

// ── the ledger ── ONE PURSE: the story never writes her wallet. It keeps a list of its own: which coins she picked up (their numbers) and what she chose to buy. It is booked here, once per number:
// `storyBooked` lies in luluSaveV2 beside totalCoins, so both go in with one write or neither does.
export const LEDGER = "luluStoryLedger", HERS = "luluSaveV2";
export const parse = s => { try { const o = JSON.parse(s || "null"); return o && typeof o === "object" && !Array.isArray(o) ? o : null; } catch (e) { return null; } };
const nums = (id, l) => [...new Set(Array.isArray(l) ? l : [])].filter(i => Number.isInteger(i) && i >= 0 && i < (COINS[id] || []).length);
/** The ledger as it is on disk right now: { coins: { beat: [numbers] }, bought: [ids] }, only what data.js knows. */
export function ledger() {
    let o = null; try { o = parse(localStorage.getItem(LEDGER)); } catch (e) { /* no storage */ } const c = {}, src = (o && o.coins) || {};
    for (const id of Object.keys(COINS)) { const l = nums(id, src[id]); if (l.length) c[id] = l; } return { v: 1, coins: c, bought: (o && Array.isArray(o.bought) ? [...new Set(o.bought)] : []).filter(id => id in SHOP) };
}
export const write = l => { try { const s = JSON.stringify(l); localStorage.setItem(LEDGER, s); return localStorage.getItem(LEDGER) === s; } catch (e) { return false; } };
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

// ── the regular game's side ──
/** What she picked up over there goes into her wallet: once per coin, only in the tab that owns the save, in one write together with the list of what's in already. */
export function bring() {
    try { const l = ledger(), d = due(l, shared.peek()); if ((!d.coins && !d.bought.length) || !ownSave()) return 0; let r = null; shared.update(s => { r = book(l, s); }); return r ? r.coins : 0; } catch (e) { console.error("[story] purse", e); return 0; }
}
function go() { flushShared(); saveNow(); location.href = "storymode.html" + (new URLSearchParams(location.search).has("storymode") ? "?storymode=1" : ""); }
/** Inside the iPhone app the story's page and its files aren't packed (scripts/copy-web.js), so there's no button there and nothing to bring home, switch or no switch. */
const inApp = () => { try { const c = window.Capacitor; return !!(c && c.isNativePlatform && c.isNativePlatform()); } catch (e) { return false; } };
if (open() && !window.__luluSave && !inApp()) {      // (the story's own page reads this file, too: there it is only the numbers)
    TILE_FIRST.unshift("storymode"); addMenuItem("title", { id: "storymode", order: 7, group: "play", label: "Story Mode", action: go });
    on("boot", bring); document.addEventListener("visibilitychange", () => { if (!document.hidden) bring(); }); window.addEventListener("pageshow", e => { if (e.persisted) bring(); });
    ctx.storyDoor = { bring };
}
