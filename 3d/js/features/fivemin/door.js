// features/fivemin/door.js — THE REGULAR GAME'S ONE DOOR TO STORY MODE (engine.md 3): the switch, the second button on the title, the ledger, and what she brings home. The one file of this folder
// the regular game imports (scripts/pack.js stops at any other), so it stands on its own: core and switch.js, nothing else from its neighbors. They read the switch, the coins and the ledger from here (data.js, purse.js).
import { ctx, on, emit, addMenuItem } from "../../core/ctx.js";
import { TILE_FIRST, showTitle } from "../../core/screens.js";
import { shared, ownSave, flushShared, saveNow } from "../../core/save.js";
import { isNative } from "../native/cap.js";
import { SITE } from "../../core/far.js";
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
const plain = o => !!o && typeof o === "object" && !Array.isArray(o), disk = k => { try { return parse(localStorage.getItem(k)); } catch (e) { return null; } };
const nums = (id, l) => [...new Set(Array.isArray(l) ? l : [])].filter(i => Number.isInteger(i) && i >= 0 && i < (COINS[id] || []).length);
const FLAT = /^midwood:9\d{3}:[1-6]$/, WHO = /^[A-Z2-7]{16}$/;
/** The apartment she was handed over there, waiting to go into her save: { n: the how manieth, id, who: which player, paid: 0 | 1, reg: the relay knows, at } or null. */
const flatOf = h => (h && typeof h === "object" && FLAT.test(h.id) && WHO.test(h.who) && Number.isInteger(h.n) && h.n > 0 ? { n: h.n, id: h.id, who: h.who, paid: h.paid === 1 ? 1 : 0, reg: h.reg === true, at: +h.at || 0 } : null);
/** What she brought home there and where she put it, waiting for her save: { n, id, who, got: [names], at: { name: [cm, cm, degrees …] }, moved, decor: { slot: option }, when } or null. (Which names there are: features/apartments/stuff.js.) */
const NAME = /^[a-z0-9]{2,12}$/, WORD = /^[a-z0-9_]{1,24}$/, dict = (o, ok) => Object.fromEntries(Object.entries(o && typeof o === "object" && !Array.isArray(o) ? o : {}).filter(([k, v]) => NAME.test(k) && ok(v)).slice(0, 40));
const thingsOf = t => (t && typeof t === "object" && FLAT.test(t.id) && WHO.test(t.who) && Number.isInteger(t.n) && t.n > 0 ? { n: t.n, id: t.id, who: t.who, got: (Array.isArray(t.got) ? [...new Set(t.got)] : []).filter(k => typeof k === "string" && NAME.test(k)).slice(0, 40), at: dict(t.at, v => Array.isArray(v) && v.length >= 3 && v.length <= 5 && v.every(x => Number.isFinite(x) && Math.abs(x) < 2000)), moved: t.moved === true, decor: dict(t.decor, v => typeof v === "string" && WORD.test(v)), when: +t.when || 0 } : null);
/** How season one ended for her, the first time: { how: "lulu" | "them" (state.js › facts().went), at } or null. */
const endOf = e => (e && typeof e === "object" && (e.how === "lulu" || e.how === "them") ? { how: e.how, at: +e.at || 0 } : null);
/** FOUR THINGS THAT ARE HERS OVER THERE, TOO, for good: a place to park, a lamp, somebody to ask, one step up. Each once per saved game, none of them worth a coin or to be had for one (golden rule 5: test `homegifts`
 *  plays it a thousand times over). What each is: features/apartments/spot.js · apartments/stuff.js › MORE · power/index.js › neighbor · power/rules.js › titled. In a save: storyBooked.gifts = { id: when, sign: the words on the spot's sign }. */
export const GIFTS = ["spot", "lamp", "favor", "rung"];
const giftsOf = g => GIFTS.filter(id => Array.isArray(g) && g.includes(id)), signOf = s => (typeof s === "string" ? s.replace(/[^\p{L}\p{N} .,!?'’:\n-]/gu, "").trim().split("\n").slice(0, 3).map(x => x.trim().slice(0, 24)).join("\n") : "");
/** The ledger as it is on disk right now: { coins: { beat: [numbers] }, bought: [ids], home, things, ended, gifts, sign }, only what data.js knows. (Whoever writes it begins with this: a new part has to be read here, or the next coin takes it out.) */
export const ledger = () => clean(disk(LEDGER));
function clean(o) {
    const c = {}, src = (o && o.coins) || {};
    for (const id of Object.keys(COINS)) { const l = nums(id, src[id]); if (l.length) c[id] = l; } const h = flatOf(o && o.home), t = thingsOf(o && o.things), e = endOf(o && o.ended), g = giftsOf(o && o.gifts), w = g.length ? signOf(o.sign) : ""; return Object.assign({ v: 1, coins: c, bought: (o && Array.isArray(o.bought) ? [...new Set(o.bought)] : []).filter(id => id in SHOP) }, h && { home: h }, t && { things: t }, e && { ended: e }, g.length && { gifts: g }, w && { sign: w });
}
export const write = l => { try { const s = JSON.stringify(l); localStorage.setItem(LEDGER, s); return localStorage.getItem(LEDGER) === s; } catch (e) { return false; } };
/** She picked up coin `i` of a beat. "new": written down · "old": it had been already · false: it couldn't be written, so the coin stays where it is. */
export function pick(id, i) { if (!nums(id, [i]).length) return false; const l = ledger(), a = l.coins[id] || (l.coins[id] = []); if (a.includes(i)) return "old"; a.push(i); return write(l) ? "new" : false; }
/** Season one is over: written down once. The first ending stays, however often she plays it again. (how: unknown counts as "lulu") */
export function finish(how) { const l = ledger(); if (l.ended) return false; l.ended = { how: how === "them" ? "them" : "lulu", at: Date.now() }; return write(l); }
const had = (save, id) => { const b = save && save.storyBooked, g = b && b.gifts; return plain(g) && Object.hasOwn(g, id) && !!g[id]; };
/** All four are hers from now on: one line, at the very end. → the ids that weren't hers before ([]: she has them all already, nothing was written) · false: it couldn't be written down. As often as one likes.
 *  sign: the words on the spot's sign, up to three lines of 24 letters (they stand with whoever calls this, not here). */
export function give({ sign = "" } = {}) {
    const l = ledger(), was = l.gifts || [], save = disk(HERS), fresh = GIFTS.filter(id => !was.includes(id) && !had(save, id)); if (!fresh.length) return [];
    l.gifts = GIFTS.filter(id => was.includes(id) || fresh.includes(id)); const w = l.sign || signOf(sign); if (w) l.sign = w; return write(l) ? fresh : false;
}
/** (the regular game) Is that one hers? From her save, so it goes wherever the save goes. */
export const gift = id => !window.__luluSave && GIFTS.includes(id) && had(shared.peek(), id);
export const giftSign = () => (gift("spot") ? signOf(shared.peek().storyBooked.gifts.sign) : "");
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

// ── HER PLACE IN THE STORY TRAVELS WITH THE SAVE CODE (features/meta/screens.js: saveToCode, applySave) ── The story's own save and the ledger, in one part of the code beside the coins: `storymode`
// { v: 1, at: when it was made, f: everything the story has written down (every store of its own begins with "five"), l: the ledger }. What borrow() fetches again anyway (state.js) and the settings stay behind.
// Whoever can't read the part (Classic 2D, an iPhone app from before it) keeps it in luluSaveV2, where it lies until a page that can has put it in its place: arrived().
const STORY = "lulu3dSave:storymode", PART = "storymode", OWN = /^five[a-z0-9]{1,16}$/;
const fives = (f, yes) => Object.fromEntries(Object.entries(plain(f) ? f : {}).filter(([k, v]) => OWN.test(k) === yes && (!yes || plain(v))));
const chap = n => Number.isInteger(n) && n >= 0 && n < 100, lastOf = a => (Array.isArray(a) && chap(a[0]) && (a[1] == null || typeof a[1] === "string") ? [a[0], a[1]] : null);
/** A place in the story as it may stand in a save (state.js › S), whatever came in: what can't be right is as on the first day. null: it isn't one. */
function placeOf(q, deep = true) {
    if (!plain(q) || !chap(q.ch)) return null; const out = { ch: q.ch, beat: typeof q.beat === "string" ? q.beat.slice(0, 60) : "", facts: plain(q.facts) ? q.facts : {}, t: Number.isFinite(q.t) && q.t > 0 ? q.t : 0, after: lastOf(q.after) }; if (plain(q.know)) out.know = q.know;
    if (!deep) return out; out.kept = placeOf(q.kept, false); return out;
}
const flatIn = q => ({ id: FLAT.test(q.id) ? q.id : "", who: WHO.test(q.who) ? q.who : "", own: q.own === true, told: q.told === true });
function storyOf(f) {
    const o = fives(f, true), S = placeOf(o.fivemin); if (!S) return null; S.done = Array.isArray(o.fivemin.done) ? [...new Set(o.fivemin.done)].filter(chap) : []; S.at = {};
    for (const n of [1, 2]) { const q = placeOf(plain(o.fivemin.at) ? o.fivemin.at[n] : null); if (q) S.at[n] = q; }
    o.fivemin = S; if (o.fiveknow && !plain(o.fiveknow.facts)) delete o.fiveknow; if (o.fiveflat) o.fiveflat = flatIn(o.fiveflat); return o;
}
/** The part for a code, as things are on disk now · null: she hasn't begun, and has picked up nothing. */
export function pack() {
    const s = disk(STORY), f = fives(s && s.f, true), q = f.fivemin, l = ledger(), begun = !!q && !!(q.ch || q.after || q.kept || (q.done || []).length || Object.keys(q.at || {}).length);
    return begun || Object.keys(l).length > 3 || l.bought.length || Object.keys(l.coins).length ? Object.assign({ v: 1, at: Date.now() }, begun && { f }, { l }) : null;
}
/** Puts such a part in its place on this device: what was there lies beside it (…_bak), an open page of the story has nothing more to say (core/save.js: one tab owns the save), and she is the player the code brought.
 *  false: there's none, it isn't one, or there's no room; then nothing here has changed. */
export function unpack(p, who) {
    if (!plain(p) || p.v !== 1) return false; const f = storyOf(p.f), l = plain(p.l) ? clean(p.l) : null; if (!f && !l) return false;
    try {
        const put = (k, v) => (v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v)), a = localStorage.getItem(STORY), b = localStorage.getItem(LEDGER), was = parse(a) || {}, next = Object.assign({}, was, { carried: p.at });
        if (f) next.f = Object.assign(fives(was.f, false), f); if (plain(who) && WHO.test(who.id) && /^[A-Za-z0-9_-]{32}$/.test(who.secret)) next.player = { id: who.id, secret: who.secret, made: who.made, label: who.label, name: who.name };
        const all = () => { if (l) put(LEDGER, JSON.stringify(l)); put(STORY, JSON.stringify(next)); };
        put("lulu3dTab:storymode", "code" + Math.random().toString(36).slice(2));
        try { put(STORY + "_bak", a); put(LEDGER + "_bak", b); } catch (e) { /* full: the new one matters more */ }
        try { all(); } catch (e) { put(STORY + "_bak", null); put(LEDGER + "_bak", null); try { all(); } catch (e2) { put(LEDGER, b); console.error("[story] no room for what the code brought"); return false; } } return true;
    } catch (e) { return false; }          // (no storage)
}
/** A code came in where nobody could read this part: into its place, once. (Classic 2D may write it back out of its memory: the same part a second time only goes away.) */
function arrived() {
    const h = disk(HERS), p = h && h[PART]; if (!plain(p)) return false; const s = disk(STORY), twice = !!s && s.carried === p.at, d = disk("lulu3dSave"), done = !twice && unpack(p, (d && d.player) || (h.lulu3d && h.lulu3d.player));
    if (done || twice) try { const now = disk(HERS); if (now) { delete now[PART]; localStorage.setItem(HERS, JSON.stringify(now)); } } catch (e) { /* no storage */ } return done;
}
ctx.storyCarry = { part: PART, pack, unpack };
if (arrived() && window.__luluSave) location.reload();          // (the story's page has read its save already)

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
/** The four, each once: into her save with the moment it was. → the ids that went in */
export function bringGifts() {
    const l = ledger(), due = (l.gifts || []).filter(id => !had(shared.peek(), id)); if (!due.length || !ownSave()) return [];
    shared.update(s => { const b = s.storyBooked || (s.storyBooked = {}); if (!plain(b.gifts)) b.gifts = {}; for (const id of due) b.gifts[id] = Date.now(); if (l.sign && !b.gifts.sign) b.gifts.sign = l.sign; }); flushShared(); emit("story:gifts", { ids: due }); return due;
}
/** What she picked up over there goes into her wallet: once per coin, only in the tab that owns the save, in one write together with the list of what's in already. */
export function bring() {
    try { bringEnd(); } catch (e) { console.error("[story] ended", e); }
    try { bringGifts(); } catch (e) { console.error("[story] gifts", e); }
    try { const h = bringHome(); if (h) h.then(bringThings).catch(e => console.error("[story] things", e)); else bringThings(); } catch (e) { console.error("[story] home", e); }
    try { const l = ledger(), d = due(l, shared.peek()); if ((!d.coins && !d.bought.length) || !ownSave()) return 0; let r = null; shared.update(s => { r = book(l, s); }); return r ? r.coins : 0; } catch (e) { console.error("[story] purse", e); return 0; }
}
/** Out of the game and into the story. First: is its page there? Without a line the browser would show an empty page of its own, and in a game that's installed there's no way back from that. She's told on the button instead.
 *  Asked past the browser's own cache: a page and a switch from before today (ten minutes is what the site allows) would send her straight back to the title. (In the iPhone app the page is always there; what it needs from the website is asked for there: core/far.js.) */
const PAGE = "storymode.html", APP = isNative(), AT = [PAGE, (APP ? SITE : "") + ["js", "features", "fivemin", "switch.js"].join("/")], WAIT = 10; let going = false, says = "";
const there = () => (navigator.onLine === false ? Promise.resolve(false) : Promise.race([Promise.all(AT.map(u => fetch(u, { cache: "no-cache" }).then(r => r.ok))).then(l => l.every(Boolean), () => false), new Promise(r => setTimeout(() => r(false), WAIT * 1000))]));
const tell = s => { if (s === says) return; says = s; if (ctx.state === "title") showTitle(true); };
async function go() {
    if (going) return; going = true; const slow = setTimeout(() => tell("One moment…"), 600), ok = await there(); clearTimeout(slow); if (!ok || ctx.state !== "title") { going = false; return tell(ok ? "" : "It can't be reached right now. Try again in a moment."); }
    flushShared(); saveNow(); location.href = PAGE + (new URLSearchParams(location.search).has("storymode") ? "?storymode=1" : "");
}
if (open() && !window.__luluSave) {      // (the story's own page reads this file, too: there it is only the numbers)
    TILE_FIRST.unshift("storymode"); addMenuItem("title", { id: "storymode", order: 7, group: "play", label: "🌙 Story Mode", sub: () => says, action: go });
    on("boot", bring); document.addEventListener("visibilitychange", () => { if (!document.hidden) bring(); }); window.addEventListener("pageshow", e => { if (e.persisted) { going = false; tell(""); bring(); } });
    ctx.storyDoor = { bring, bringHome, bringThings, bringGifts, ended };
}
