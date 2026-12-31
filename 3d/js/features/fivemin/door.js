// features/fivemin/door.js — THE REGULAR GAME'S ONE DOOR TO STORY MODE (engine.md 3): the switch, the second button on the title, the ledger, and what she brings home. The one file of this folder
// the regular game imports (scripts/pack.js stops at any other), so it stands on its own: core and switch.js, nothing else from its neighbors. They read the switch, the coins and the ledger from here (data.js, purse.js).
import { ctx, on, emit, addMenuItem } from "../../core/ctx.js";
import { TILE_FIRST, showTitle } from "../../core/screens.js";
import { shared, ownSave, flushShared, saveNow } from "../../core/save.js";
import { SWITCH, open } from "./switch.js";
export { SWITCH, open };

/** The coins of the story, beat by beat: what each one is worth, by its number. A coin pays ONCE per saved game, whoever plays the chapter how often (golden rule 5): the ledger holds
 *  numbers, and only numbers that stand here count. Take none away and move none once players have it; new ones go at the end. */
const row = (n, v = 1) => Array(n).fill(v);
export const COINS = { "1.1": [...row(8), ...row(8), ...row(8, 2), ...row(12), ...row(8), ...row(8), ...row(56)],
    "1.2": row(9), "5.1": row(8) };      // (eight along the kerb of East 15th, the ninth on Bubbe's step)
/** What the story sells: story things only, nothing the regular game buys back (engine.md › One purse). { id: price } */
export const SHOP = Object.fromEntries(Array.from({ length: 8 }, (_, i) => ["own" + (i + 1), 1]));      // (row.js: eight single coins, each once)

// ── the ledger ── ONE PURSE: the story never writes her wallet. It keeps a list of its own: which coins she picked up (their numbers) and what she chose to buy. It is booked here, once per number:
// `storyBooked` lies in luluSaveV2 beside totalCoins, so both go in with one write or neither does.
export const LEDGER = "luluStoryLedger", HERS = "luluSaveV2";
export const parse = s => { try { const o = JSON.parse(s || "null"); return o && typeof o === "object" && !Array.isArray(o) ? o : null; } catch (e) { return null; } };
const nums = (id, l) => [...new Set(Array.isArray(l) ? l : [])].filter(i => Number.isInteger(i) && i >= 0 && i < (COINS[id] || []).length);
const FLAT = /^midwood:9\d{3}:[1-6]$/, WHO = /^[A-Z2-7]{16}$/;
/** The apartment she was handed over there, waiting to go into her save: { n: the how manieth, id, who: which player, paid: 0 | 1, reg: the relay knows, at } or null. */
const flatOf = h => (h && typeof h === "object" && FLAT.test(h.id) && WHO.test(h.who) && Number.isInteger(h.n) && h.n > 0 ? { n: h.n, id: h.id, who: h.who, paid: h.paid === 1 ? 1 : 0, reg: h.reg === true, at: +h.at || 0 } : null);
/** What she brought home there and where she put it, waiting for her save: { n, id, who, got: [names], at: { name: [cm, cm, degrees …] }, moved, decor: { slot: option }, when } or null. (Which names there are: features/apartments/stuff.js.) */
const NAME = /^[a-z0-9]{2,12}$/, WORD = /^[a-z0-9_]{1,24}$/, dict = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === "object" && !Array.isArray(o) ? o : {}).filter(([k, v]) => NAME.test(k) && ok(v)).slice(0, 40));
const thingsOf = t => (t && typeof t === "object" && FLAT.test(t.id) && WHO.test(t.who) && Number.isInteger(t.n) && t.n > 0 ? { n: t.n, id: t.id, who: t.who, got: (Array.isArray(t.got) ? [...new Set(t.got)] : []).filter(k => typeof k === "string" && NAME.test(k)).slice(0, 40), at: dict(t.at, v => Array.isArray(v) && v.length >= 3 && v.length <= 5 && v.every(x => Number.isFinite(x) && Math.abs(x) < 2000)), moved: t.moved === true, decor: dict(t.decor, v => typeof v === "string" && WORD.test(v)), when: +t.when || 0 } : null);
/** How season one ended for her, the first time: { how: "lulu" | "them" (state.js › facts().went), at } or null. */
const endOf = e => (e && typeof e === "object" && (e.how === "lulu" || e.how === "them") ? { how: e.how, at: +e.at || 0 } : null);
/** The ledger as it is on disk right now: { coins: { beat: [numbers] }, bought: [ids], home, things, ended }, only what data.js knows. (Whoever writes it begins with this: a new part has to be read here, or the next coin takes it out.) */
export function ledger() {
    let o = null; try { o = parse(localStorage.getItem(LEDGER)); } catch (e) { /* no storage */ } const c = {}, src = (o && o.coins) || {};
    for (const id of Object.keys(COINS)) { const l = nums(id, src[id]); if (l.length) c[id] = l; } const h = flatOf(o && o.home), t = thingsOf(o && o.things), e = endOf(o && o.ended); return Object.assign({ v: 1, coins: c, bought: (o && Array.isArray(o.bought) ? [...new Set(o.bought)] : []).filter(id => id in SHOP) }, h && { home: h }, t && { things: t }, e && { ended: e });
}
export const write = l => { try { const s = JSON.stringify(l); localStorage.setItem(LEDGER, s); return localStorage.getItem(LEDGER) === s; } catch (e) { return false; } };
/** She picked up coin `i` of a beat. "new": written down · "old": it had been already · false: it couldn't be written, so the coin stays where it is. */
export function pick(id, i) { if (!nums(id, [i]).length) return false; const l = ledger(), a = l.coins[id] || (l.coins[id] = []); if (a.includes(i)) return "old"; a.push(i); return write(l) ? "new" : false; }
/** Season one is over: written down once. The first ending stays, however often she plays it again. (how: unknown counts as "lulu") */
export function finish(how) { const l = ledger(); if (l.ended) return false; l.ended = { how: how === "them" ? "them" : "lulu", at: Date.now() }; return write(l); }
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

/** Is that apartment still on its way into this saved game? */
export const homeDue = (l, save) => (l.home && l.home.n > ((save && save.storyBooked && save.storyBooked.home) || 0) ? l.home : null);

/** Has she put something somewhere since this saved game was last told? */
export const thingsDue = (l, save) => (l.things && l.things.n > ((save && save.storyBooked && save.storyBooked.things) || 0) ? l.things : null);

// ── the regular game's side ──
let MOVING = null;
/** The apartment she was handed over there: into her save first (features/apartments › take: never a second one, never somebody's), then its number and its coin in ONE write, then what she paid is written on it. Whatever stops in between goes on from there the next time. */
function bringHome() {
    const A = ctx.apartments, me = ctx.player && ctx.player.id(), h = homeDue(ledger(), shared.peek()); if (MOVING || !h || !A || !A.take || h.who !== me || !ownSave()) return MOVING;
    return MOVING = (async () => {
        const r = await A.take(h); if (!r || !ownSave()) return null; flushShared(); let paid = 0;
        shared.update(s => { const b = s.storyBooked || (s.storyBooked = {}); if ((b.home || 0) >= h.n) return void (paid = -1); b.home = h.n; paid = r.had ? -1 : Math.min(h.paid, Math.max(0, Math.floor(s.totalCoins || 0))); if (paid > 0) s.totalCoins -= paid; });
        let there = false; try { there = parse(localStorage.getItem(HERS)).storyBooked.home >= h.n; } catch (e) { /* no storage */ } if (there && paid > 0) A.paidFor(r.id, paid); return r.id;
    })().catch(e => { console.error("[story] home", e); return null; }).finally(() => { MOVING = null; });
}
/** Her things, after the apartment they stand in: into her save (features/apartments › stuff: the same things twice are the same things), and when they lie there, their number. */
function bringThings() {
    const A = ctx.apartments, l = ledger(), t = thingsDue(l, shared.peek()); if (!t || !A || !A.stuff || !ctx.player || t.who !== ctx.player.id() || !ownSave() || homeDue(l, shared.peek())) return false;
    if (!A.stuff(t)) return false; let there = false; try { const X = parse(localStorage.getItem("lulu3dSave")).f.realestate.stuff; there = t.got.every(k => X.got.includes(k)); } catch (e) { /* no storage */ } if (!there) return false;
    shared.update(s => { const b = s.storyBooked || (s.storyBooked = {}); b.things = Math.max(b.things || 0, t.n); }); return true;
}
/** How it ended, once she has finished it: for whatever the regular game has for her then (ctx.storyDoor.ended(), from her save, as often as one likes). It lies beside the coins, so it goes along with a save code. */
const ended = () => { const b = shared.peek().storyBooked; return endOf(b && b.ended); };
function bringEnd() { const e = ledger().ended; if (!e || ended() || !ownSave()) return; shared.update(s => { (s.storyBooked || (s.storyBooked = {})).ended = e; }); emit("story:ended", { ...e }); }
/** What she picked up over there goes into her wallet: once per coin, only in the tab that owns the save, in one write together with the list of what's in already. */
export function bring() {
    try { bringEnd(); } catch (e) { console.error("[story] ended", e); }
    try { const h = bringHome(); if (h) h.then(bringThings).catch(e => console.error("[story] things", e)); else bringThings(); } catch (e) { console.error("[story] home", e); }
    try { const l = ledger(), d = due(l, shared.peek()); if ((!d.coins && !d.bought.length) || !ownSave()) return 0; let r = null; shared.update(s => { r = book(l, s); }); return r ? r.coins : 0; } catch (e) { console.error("[story] purse", e); return 0; }
}
/** Out of the game and into the story. First: is its page there? Without a line the browser would show an empty page of its own, and in a game that's installed there's no way back from that. She's told on the button instead.
 *  Asked past the browser's own cache: a page and a switch from before today (ten minutes is what the site allows) would send her straight back to the title. (Put together here, so that scripts/copy-web.js doesn't look for it in the iPhone app.) */
const PAGE = "storymode.html", AT = [PAGE, ["js", "features", "fivemin", "switch.js"].join("/")], WAIT = 10; let going = false, says = "";
const there = () => (navigator.onLine === false ? Promise.resolve(false) : Promise.race([Promise.all(AT.map(u => fetch(u, { cache: "no-cache" }).then(r => r.ok))).then(l => l.every(Boolean), () => false), new Promise(r => setTimeout(() => r(false), WAIT * 1000))]));
const tell = s => { if (s === says) return; says = s; if (ctx.state === "title") showTitle(true); };
async function go() {
    if (going) return; going = true; const slow = setTimeout(() => tell("One moment…"), 600), ok = await there(); clearTimeout(slow); if (!ok || ctx.state !== "title") { going = false; return tell(ok ? "" : "It can't be reached right now. Try again in a moment."); }
    flushShared(); saveNow(); location.href = PAGE + (new URLSearchParams(location.search).has("storymode") ? "?storymode=1" : "");
}
/** Inside the iPhone app the story's page and its files aren't packed (scripts/copy-web.js), so there's no button there and nothing to bring home, switch or no switch. */
const inApp = () => { try { const c = window.Capacitor; return !!(c && c.isNativePlatform && c.isNativePlatform()); } catch (e) { return false; } };
if (open() && !window.__luluSave && !inApp()) {      // (the story's own page reads this file, too: there it is only the numbers)
    TILE_FIRST.unshift("storymode"); addMenuItem("title", { id: "storymode", order: 7, group: "play", label: "🌙 Story Mode", sub: () => says, action: go });
    on("boot", bring); document.addEventListener("visibilitychange", () => { if (!document.hidden) bring(); }); window.addEventListener("pageshow", e => { if (e.persisted) { going = false; tell(""); bring(); } });
    ctx.storyDoor = { bring, bringHome, bringThings, ended };
}
