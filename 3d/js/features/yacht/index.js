// features/yacht — 🛥️ THE YACHT THAT'S TOO BIG (roadmap 95, ci/yacht; the owner, 2026-12-23: "A yacht that's too big also sounds good and
// should be done and fit in with connections and integration as well"). Plan + hand-over: 3d/docs/next/ci-yacht.md.
//
//   data.js    every number + word            decks.js   where she can stand (pure)        rules.js   the money (pure)
//   hull.js    the ship, built in code        berth.js   it lies off Coney Island: which ship, the decks under her feet, the ✋s
//   people.js  Mr. Knotkin, the captain, the crew, what the boardwalk says                 broker.js  buying, the name, selling
//   room.js    below deck: the saloon and the bedroom        sound.js   the horn and what answers it
//
// ctx.yacht = { on, owned, tier, name, aboard, towed, shut(), artSpots(), debug }
// Events: yacht:bought { tier, name, price } · yacht:sold { tier, back, how } · yacht:aboard { on } · yacht:crew { gone } · yacht:towed { on }.
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, L, PRICE, KEEP, TOW_FEE, bare } from "./data.js";
import { SHIPS } from "./decks.js";
import * as R from "./rules.js";

const Q = typeof location !== "undefined" ? location.search : "", QP = new URLSearchParams(Q).get("yacht");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\byacht\b/.test(Q);

/** own: which ship (0–2) or null · nights / trips / repairs: since the last statement · dents: what the paint remembers */
export const S = store("yacht", { v: 1, own: null, name: "", paid: 0, nights: 0, trips: 0, repairs: 0, dents: 0, crewGone: false, towed: false, day: null, duck: 0, met: {}, sailed: 0, sold: 0, since: 0 });
for (const k of ["met"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
if (S.own != null && !SHIPS[S.own]) S.own = null;
export const FORCE = { holy: null };
export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 60) LOG.shift(); };
export const pick = a => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a);
/** The next of a list, never the same twice running, everything once before anything twice. */
const BAG = new Map();
export function next(key, list) { let b = BAG.get(key); if (!b || !b.length) { b = list.map((_, i) => i); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } if (BAG.has(key) && b.length > 1 && b[0] === BAG.get(key).last) b.push(b.shift()); BAG.set(key, b); } const i = b.shift(); b.last = i; return list[i]; }
export const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
export const shut = () => (FORCE.holy != null ? !!FORCE.holy : holyNow());
export const mine = () => S.own != null;
export const shipOf = () => SHIPS[S.own == null ? 0 : S.own];
export function letter(from, msg, emoji = "🛥️", color = "#1E5A8A") { try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from, emoji, color, msg, thread: from, need: true }); } catch (e) { /* no phone */ } note("letter", { from, msg }); }
export const changed = () => { saveSoon(); emit("yacht:changed", {}); };

// ── hers ──
export function buy(tier, name) {
    const was = S.own, price = R.priceOf(tier, was);
    if (!(tier > (was == null ? -1 : was)) || wallet.coins < price || !wallet.spend(price)) return false;
    Object.assign(S, { own: tier, name, paid: (S.paid | 0) + price, dents: 0, crewGone: false, towed: false, since: Date.now() });
    note("buy", { tier, price }); changed(); emit("yacht:bought", { tier, name, price }); emit("stat", { id: "yachts", n: 1 });
    return true;
}
/** → what came back. how: "knotkin" | "auction" */
export function letGo(how = "knotkin", back = R.sellFor(S.own, S.dents)) {
    if (S.own == null) return 0;
    const tier = S.own; if (back > 0) wallet.add(back);
    Object.assign(S, { own: null, paid: 0, dents: 0, crewGone: false, towed: false }); S.sold++;
    note("sold", { tier, back, how }); changed(); emit("yacht:sold", { tier, back, how });
    return back;
}

// ── 🧾 THE BILLS (features/highlife's Mr. Zeitlin): the dock and the crew by the night, the fuel by the trip ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) { if (S.day === d) return false; const first = S.day == null; S.day = d; if (S.own != null && !S.towed && !first) S.nights++; saveSoon(); emit("yacht:day", {}); return true; }
const KEEPER = {
    id: "yacht", owns: () => live() && (S.own != null || S.repairs > 0),
    lines: () => (live() ? R.lines(S, L.bill) : []),
    rows: () => (live() && S.own != null ? [[`The ${bare(S.name)}`, S.towed ? "with the harbor" : `${(KEEP.dock[S.own] + (S.crewGone ? 0 : KEEP.crew[S.own])).toLocaleString("en-US")} a week`]] : []),
    billed() { S.nights = 0; S.trips = 0; S.repairs = 0; saveSoon(); },
    behind(k) {
        if (!live() || S.own == null) return;
        const a = R.act(k); note("behind", { k, a });
        if (a === "letter") letter(L.from.captain, L.behind1, "🧭", "#0D47A1");
        else if (a === "crew" && !S.crewGone) { S.crewGone = true; letter(L.from.captain, L.crewGone, "🧭", "#0D47A1"); changed(); emit("yacht:crew", { gone: true }); }
        else if (a === "tow" && !S.towed) { S.crewGone = true; S.towed = true; if (ctx.highlife && ctx.highlife.owe) ctx.highlife.owe(TOW_FEE, "the harbor"); letter(L.from.harbor, L.towed, "⚓", "#37474F"); changed(); emit("yacht:towed", { on: true }); }
        else if (a === "auction") { const H = ctx.highlife, q = R.auction(S.own, H ? H.owing : 0); if (H && H.settle) H.settle(q.off); letGo("auction", q.back); letter(L.from.harbor, L.auction(q.back), "⚓", "#37474F"); }
    },
    paid() {
        if (S.own == null) return; const t = S.towed, c = S.crewGone; if (!t && !c) return;
        S.towed = false; S.crewGone = false; letter(t ? L.from.harbor : L.from.captain, t ? L.back : L.crewBack, t ? "⚓" : "🧭", "#0D47A1"); changed(); if (t) emit("yacht:towed", { on: false }); emit("yacht:crew", { gone: false });
    },
};
on("boot", () => { if (ctx.highlife && ctx.highlife.addKeep) ctx.highlife.addKeep(KEEPER); });
if (typeof setInterval === "function") setInterval(() => { try { if (live() && (ctx.state === "playing" || ctx.state === "footRun") && !ctx.paused) newDay(); } catch (e) { /* */ } }, 2000);

ctx.yacht = {
    get on() { return live(); },
    get owned() { return S.own != null; }, get tier() { return S.own; }, get name() { return S.name; }, get towed() { return !!S.towed; }, get crewGone() { return !!S.crewGone; },
    aboard: false,                 // (berth.js: she's standing on a ship's deck or its plank right now)
    shut,
    price: t => PRICE[t],
    debug: { S, SWITCH, FORCE, LOG, R, SHIPS, buy, letGo, newDay, KEEPER, nights(k) { S.nights += k; saveSoon(); } },
};
