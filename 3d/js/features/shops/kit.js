// features/shops/kit.js — 🛍️ THE SHOP KIT (ci/shops3, the owner: "improved shops in every way"): the pieces every small
// shop shares, written ONCE and called by the makolet, Shmerel's van, the pizza shop and the bakery (counter.js, rooms.js).
//
//   the day's stock   special(place, ids) → today's SPECIAL: one good at a real discount, seeded from the DATE + the place
//                     (two friends on one day see the same one); rareOn(place) → the weekly RARE good is on today (seeded
//                     from the week); left(place, id) / took(place, id) → a few a day, then SOLD OUT · back tomorrow.
//   the punch card    punches(place) / stamp(place) → 5 paid buys, the 6th is FREE (a coin sink that pays in goods,
//                     never coins; the free one is a good up to the price of the cheapest stamp's good).
//   hours             open(place) / doorLine(place): the world clock (storefronts/hours.js) + Shabbos / Yom Tov.
//   the room          bell() on the door, till() on a buy.
//   the keeper        react(person, place, ev, say) — a line + a gesture (core/people.js GESTURES) for enter / buy / poor /
//                     special / bye / nothing (walking out with nothing); watch(person, x, z, dt) — the head follows her.
// Every number + line: data.js › KIT. Save: store("shops3") { day: { key, took: { "place:id": n } }, punch: { place: n } }.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { now as calNow } from "../seasons/calendar.js";
import { openAt, nextOpen, todayText } from "../storefronts/hours.js";
import { sfx, tone } from "../interiors/fx.js";
import { heal } from "../../core/driving.js";
import { ITEMS } from "../garage/data.js";
import { buyItem, buyExtra, giveMissiles, owns, countOf } from "../garage/buy.js";
import { KIT, GOODS, STOCK, ITEM_DOES } from "./data.js";

const S = store("shops3", { day: { key: "", took: {} }, punch: {} });
const pick = a => a[Math.floor(Math.random() * a.length)];

// ── the date (the seasons calendar's: tests pin it) ─────────────────────
export function dayKey(d = calNow()) { return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
const dayNo = (d = calNow()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
/** A small stable hash → 0..1 (the same on every device for the same string). */
export function seed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
function today() { const k = dayKey(); if (S.day.key !== k) { S.day = { key: k, took: {} }; saveSoon(); } return S.day; }

// ── the day's stock ──────────────────────────────────────────────────────
/** Today's special at `place` among `ids` → { id, pct } | null (seeded from the date: the same for everyone). */
export function special(place, ids) {
    if (!ids || !ids.length) return null;
    const r = seed(`${place}|${dayKey()}`), id = ids[Math.floor(r * ids.length) % ids.length];
    const P = KIT.special.pcts, pct = P[Math.floor(seed(`${place}|pct|${dayKey()}`) * P.length) % P.length];
    return { id, pct };
}
/** Is the weekly rare good on at `place` today? (KIT.rare.days days a week, seeded from the week) */
export function rareOn(place) {
    const n = dayNo(), wk = Math.floor((n + 4) / 7), dow = (n + 4) % 7;      // (day 0 = Thu 1970-01-01 → +4 = a Sun-start week)
    const days = new Set();
    for (let i = 0; days.size < KIT.rare.days && i < 20; i++) days.add(Math.floor(seed(`${place}|rare|${wk}|${i}`) * 7));
    return days.has(dow);
}
/** How many of `id` are left today at `place` (max = the day's limit; null = no limit). */
export function left(place, id, max) { if (max == null) return null; return Math.max(0, max - ((today().took[`${place}:${id}`]) | 0)); }
export function took(place, id) { const t = today(); const k = `${place}:${id}`; t.took[k] = (t.took[k] | 0) + 1; saveSoon(); }


// ── the punch card ───────────────────────────────────────────────────────
export const PUNCH = () => KIT.punch.n;
/** Stamps on her card at `place` (0..n−1); at n−1 the next good is free. */
export function punches(place) { return Math.min(KIT.punch.n - 1, S.punch[place] | 0); }
export const freeNext = place => punches(place) >= KIT.punch.n - 1;
/** After a PAID buy: one stamp. After the free one: the card starts again. → the new count */
export function stamp(place, wasFree) {
    S.punch[place] = wasFree ? 0 : Math.min(KIT.punch.n - 1, (S.punch[place] | 0) + 1);
    saveSoon();
    if (wasFree) emit("stat", { id: "shopsPunchFree", n: 1 });
    return S.punch[place];
}
/** The card's punch row (html). */
export function punchRow(place) {
    const n = KIT.punch.n, k = punches(place);
    // (ci/artpass: drawn stamps + a gift at the end, not "○○○○○ 5 more → the 6th free"; the words stay as hidden text)
    let dots = "";
    for (let i = 0; i < n - 1; i++) dots += `<i class="${i < k ? "on" : ""}"></i>`;
    return `<span class="sp-punch" title="punch card">🎟️ <span class="sp-stamps">${dots}</span>${freeNext(place) ? ` <b>FREE next</b>` : ` 🎁<span class="ic-vh"> ${n - 1 - k} more → the ${n}th free</span>`}</span>`;
}

// ── hours ────────────────────────────────────────────────────────────────
export function hoursOf(place) { return (KIT.hours[place] || {})[(ctx.town && ctx.town.id) || "lakewood"] || (KIT.hours[place] || {}).all || null; }
/** Is `place` open right now (the world clock + Shabbos)? */
export function open(place) { return openAt(hoursOf(place)); }
/** At a shut door: she says so. → true (it's shut) */
export function shutSay(place) { if (open(place)) return false; const L = KIT.shutDry; if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, L[Math.floor(Math.random() * L.length)], 2.6); return true; }
/** "CLOSED · opens 7 am" (for the ✋ label) */
export function closedLine(place) { const n = nextOpen(hoursOf(place)); return `CLOSED${n ? " · " + n : ""}`; }
/** "Open today 7 am–1 am" (the door sign / the card's head) */
export function todayLine(place) { return todayText(hoursOf(place)).replace(/^12 am–12 am$/, "open all day"); }

// ── the room ─────────────────────────────────────────────────────────────
export function bell() { sfx.bell(); }
/** Ka-ching: the drawer + the bell. */
export function till() { tone(1568, 0.05, "square", 0.06); tone(2093, 0.18, "triangle", 0.09, 0, 0.06); tone(220, 0.08, "sawtooth", 0.05, 120, 0.02); }

// ── the keeper ───────────────────────────────────────────────────────────
const GEST = { enter: null, buy: "thanks", free: "give", poor: "flinch", special: "show", nothing: "lean", bye: null, sold: "flinch" };
const last = new WeakMap();          // (weak: it kept every keeper she had met, and the whole room behind them)
/**
 * The keeper reacts: a line from KIT.keeper[place][ev] (or the place's own `lines`), a gesture on top, and a short wave on
 * `enter` / `bye` (the caller's update draws it: `waving(person)`). `say(text)` shows the line (the room's bubble / foot's).
 */
export function react(person, place, ev, say, lines = null) {
    // (features/bigidea: walking in, the keeper says why the prices are what they are)
    const law = ev === "enter" && EATS[place] && ctx.bigidea && ctx.bigidea.price ? ctx.bigidea.price(EATS[place]).say : "";
    if (law && say) say(law);
    const L = law ? null : (lines && lines[ev]) || (KIT.keeper[place] || {})[ev] || KIT.keeper.any[ev];
    if (L && L.length && say) say(pick(L));
    if (person) {
        const g = GEST[ev];
        if (g && person.act) person.act(g);
        if (ev === "enter" || ev === "bye") last.set(person, (ctx.time || 0) + 1.6);
    }
    emit("shops:keeper", { place, ev });
}
/** Is this keeper mid-wave (for person.update(dt, { wave }))? */
export const waving = person => (last.get(person) || 0) > (ctx.time || 0);
/** Turn the keeper's head to her (the whole person, slowly — like a shopkeeper who looks up). */
export function watch(person, x, z, dt, rate = 3) { if (person && person.face) person.face(x, z, dt, rate); }

// ── the goods → the one buy card's tiles ─────────────────────────────────
const itemDef = id => ITEMS.find(i => i.id === id) || null;
/** One good, wherever it comes from: the garage catalogue (ITEMS) or GOODS. names = the place's own names / jokes. */
export function goodOf(id, names = {}) {
    const it = itemDef(id), g = GOODS[id], nm = names[id] || {};
    if (it) return { id, kind: "item", icon: it.icon, name: nm.name || it.title, price: it.price, does: ITEM_DOES[id] || "", joke: nm.desc || it.desc || "", count: it.count, unlock: id === "distracted", look: id };
    if (g) return { id, kind: "good", icon: g.icon, name: nm.name || g.name, price: g.price, does: g.does, joke: nm.desc || "", def: g, look: g.look };
    return null;
}
/** The goods on sale at `place` today: its stock + the weekly rare one (on its days). */
export function stockToday(place) {
    const st = STOCK[place];
    if (!st) return [];
    const out = st.rare && rareOn(place) ? [...st.goods, st.rare] : st.goods.slice();
    for (const f of EXTRA) { try { for (const id of f(place) || []) if (GOODS[id] && !out.includes(id)) out.push(id); } catch (e) { /* not theirs */ } }
    return out;
}
/** Reasons a keeper won't sell right now, from another file (lift.js: she owes him): fns (place, gd) → "" | a why. */
export const BLOCK = [];
/** Goods another feature puts on a place's shelf while it says so (features/buzz: Shvitz at the makolet): fns (place) → [GOODS ids]. */
export const EXTRA = [];
const isRare = (place, id) => !!(STOCK[place] && STOCK[place].rare === id);
const full = () => !!(ctx.G && ctx.G.shopsSnack);
/** What she HAS of it now (the card's third line) — "" when nothing to say. */
export function hasLine(gd) {
    if (gd.kind === "item") {
        if (gd.unlock) return owns("item", gd.id) ? "✓ yours already" : "";
        return `you have ${countOf(gd.id)}`;
    }
    const g = gd.def;
    if (g.heal) return full() ? "you're full for now" : ctx.G && ctx.G.hearts != null ? `hearts ${ctx.G.hearts}/${ctx.G.maxHearts || 3}` : "";
    if (g.perk && ctx.perks && ctx.perks.list) { const b = ctx.perks.list().find(x => x.id === g.perk); if (b) return `${b.emoji} on now — ${Math.ceil(b.left / 60)} min left (this tops it up)`; }
    if (g.missiles) return `you have ${countOf("missile")} missiles`;
    return "";
}
/** Today's state of a good at a place → { price, was, chip, sold, free, special } */
export function offer(place, gd) {
    const st = STOCK[place] || {};
    if (isRare(place, gd.id) && left(place, gd.id, KIT.rare.max) <= 0) return { price: gd.price, was: null, chip: "SOLD OUT", sold: true };
    // (features/bigidea: a law about food, or what the town's food costs this week — the same number on the card and at the till)
    const law = EATS[place] && gd.kind === "good" && (gd.def.heal || gd.def.perk === "fed" || gd.def.perk === "coffee") && ctx.bigidea && ctx.bigidea.till ? ctx.bigidea.till(gd.price, EATS[place]) : null;
    const base = law ? law.n : gd.price;
    let price = base, was = law && law.was, chip = law ? law.tag : "", special = false;
    const sp = special_(place, st.special);
    if (sp && sp.id === gd.id && base > 0 && left(place, "special:" + gd.id, KIT.special.max) > 0) { price = Math.max(1, Math.round(base * (1 - sp.pct / 100))); was = gd.price; chip = `TODAY −${sp.pct}%`; special = true; }
    if (isRare(place, gd.id)) chip = chip || "★ RARE";
    const owned = gd.unlock && owns("item", gd.id);
    const free = !owned && base > 0 && freeNext(place) && price <= KIT.punch.cap && !(gd.def && gd.def.heal && full());
    if (free) { was = gd.price; price = 0; chip = "🎟️ FREE"; }
    return { price, was, chip, sold: false, free, special };
}
/** The shops that sell something to eat → the price each listens to (bigidea/feel.js › KEYS). */
const EATS = { pizza: "slice", bakery: "bagels", makolet: "food", kumquat: "food" };
const special_ = (place, ids) => special(place, ids);
/** What a good DOES once it's hers (a boost, fireworks, a heart) — after the till (buyGood) or without it (lift.js: an
 *  item from the garage catalogue goes through garage/buy.js › giveItem there). */
export function applyGood(place, gd) {
    const g = gd.def;
    if (!g) return;
    if (g.perk && ctx.perks && ctx.perks.give) ctx.perks.give(g.perk, { mins: g.mins, from: place });
    if (g.missiles) giveMissiles(g.missiles);
    if (g.heal && ctx.G) {
        ctx.G.shopsSnack = true;
        if (ctx.G.hearts != null && ctx.G.hearts < (ctx.G.maxHearts || 3)) heal(1);
    }
}
/**
 * Buy good `gd` at `place` at today's price (two presses happened in the card). Pays through garage/buy.js (never below
 * 0; 😎 Charm still takes its bit), gives what it does, marks the special / the rare one taken, stamps the punch card.
 * → { ok, why?, free, special, gd }
 */
export function buyGood(place, gd) {
    const o = offer(place, gd);
    if (o.sold) return { ok: false, why: "sold", gd };
    if (gd.def && gd.def.heal && full()) return { ok: false, why: "full", gd };
    // (a good with its own "not now": def.cant() → "" | a short tag — features/purpose: her suitcase is full. Nothing is charged.)
    if (gd.def && gd.def.cant) { const w = gd.def.cant(); if (w) return { ok: false, why: "cant", tag: w, gd }; }
    // (ci/freedom: the keeper won't sell to someone who owes him for a good she pocketed — lift.js says so in his words)
    for (const f of BLOCK) { try { const w = f(place, gd); if (w) return { ok: false, why: w, gd }; } catch (e) { /* not theirs */ } }
    let r;
    if (gd.kind === "item") r = buyItem(gd.id, { price: o.price });
    else r = buyExtra("good", gd.id, o.price);
    if (!r || !r.ok) return Object.assign({ ok: false, why: (r && r.why) || "poor" }, { gd });
    applyGood(place, gd);
    if (o.special) took(place, "special:" + gd.id);
    if (isRare(place, gd.id)) took(place, gd.id);
    if (o.price > 0 || o.free) stamp(place, o.free);      // (a slice that's free by law stamps nothing)
    emit("stat", { id: "shopsItems", n: 1 });
    emit("shops:good", { place, id: gd.id, price: o.price, free: o.free, special: o.special });
    return { ok: true, free: o.free, special: o.special, price: o.price, gd };
}
/**
 * The card's tiles for `place` (the one buy card, card.js): every good today with its price / chip / DOES / HAS.
 * opts: names (the place's own names), onBuy(res) after a buy (the keeper reacts), onFail(res), act(id) for a free press.
 */
export function goodsTiles(place, opts = {}) {
    return stockToday(place).map(id => {
        const gd = goodOf(id, opts.names);
        if (!gd) return null;
        return {
            id, icon: gd.icon, name: gd.name,
            price: () => offer(place, gd).price,
            was: () => offer(place, gd).was,
            state: () => { const o = offer(place, gd); return o.sold || (gd.def && gd.def.heal && full()) ? "na" : gd.unlock && owns("item", id) ? "placed" : "buy"; },
            tag: () => { const o = offer(place, gd); if (o.sold) return "SOLD OUT"; if (gd.def && gd.def.heal && full()) return "Full"; if (gd.unlock && owns("item", id)) return "✓ Yours"; if (gd.def && gd.def.cant) return gd.def.cant() || ""; return ""; },
            chip: () => offer(place, gd).chip,
            does: gd.does, has: () => hasLine(gd), joke: gd.joke,
            act: () => { const o = offer(place, gd); if (opts.act) opts.act(id, o.sold ? "sold" : gd.def && gd.def.heal && full() ? "full" : "owned"); },
            buy: () => { const r = buyGood(place, gd); if (r.ok) { till(); if (opts.onBuy) opts.onBuy(r); } else if (opts.onFail) opts.onFail(r); return r; },
        };
    }).filter(Boolean);
}

export const kitDebug = { S, stock: p => (STOCK[p] || {}).special || [], special, rareOn, left, took, punches, stamp, freeNext, open, hoursOf, dayKey, seed, offer, goodOf, stockToday, buyGood };
