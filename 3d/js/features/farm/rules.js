// features/farm/rules.js — 🐐 HER PEN, as pure rules (no game imports: runs in Node — test `farmrules`).
//
// The save (3D save › "farm"): { v, list: [{ k: "chick" | "kid", n: name index, d: the day she got it, from }],
//   basket: eggs collected + not yet sold, laid: the day the nests were last emptied, sold: { d: day, c: coins that day },
//   tot: { eggs, coins }, cat: the barn cat went home with her, seen: the last day she visited, visits }
// A "day" is a whole number: the local calendar day (dayNo). `rest(day)` → true on Shabbos / Yom Tov (the caller's
// calendar): nothing needs doing then — no collecting, the stand is shut — and nothing is lost: the eggs wait.
import { PEN } from "./data.js";

export const dayNo = (date = new Date()) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
export const blank = () => ({ v: 1, list: [], basket: 0, laid: -1, sold: { d: -1, c: 0 }, tot: { eggs: 0, coins: 0 }, cat: false, seen: -1, visits: 0 });
const int = (v, lo, hi, d = lo) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.floor(+v))) : d);

/** Mend whatever came out of the save: unknown kinds go, the caps hold, numbers are whole and in range. */
export function mend(S) {
    const B = blank();
    if (!S || typeof S !== "object") return B;
    const list = [], per = {};
    for (const a of Array.isArray(S.list) ? S.list : []) {
        const K = a && PEN.kinds[a.k];
        if (!K || list.length >= PEN.max || (per[a.k] || 0) >= K.max) continue;
        per[a.k] = (per[a.k] || 0) + 1;
        list.push({ k: a.k, n: int(a.n, 0, PEN.names[a.k].length - 1, 0), d: int(a.d, 0, 1e7, 0), from: a.from === "store" ? "store" : "yankel" });
    }
    S.v = 1; S.list = list;
    S.basket = int(S.basket, 0, PEN.basket, 0);
    S.laid = int(S.laid, -1, 1e7, -1);
    S.sold = { d: int(S.sold && S.sold.d, -1, 1e7, -1), c: int(S.sold && S.sold.c, 0, PEN.dayCap + PEN.basket * PEN.eggPrice, 0), h: int(S.sold && S.sold.h, 0, 1e6, 0) };
    S.tot = { eggs: int(S.tot && S.tot.eggs, 0, 1e9, 0), coins: int(S.tot && S.tot.coins, 0, 1e9, 0) };
    S.cat = !!S.cat; S.seen = int(S.seen, -1, 1e7, -1); S.visits = int(S.visits, 0, 1e9, 0);
    return S;
}

/** How grown one of hers is today: { grown, kind (what it is now: chick | hen | kid | goat), days, left }. */
export function stage(a, today) {
    const K = PEN.kinds[a.k], days = Math.max(0, today - a.d), grown = days >= K.growDays;
    return { grown, kind: grown ? K.grown : a.k, days, left: Math.max(0, K.growDays - days), t: Math.min(1, days / K.growDays) };
}
export const nameOf = a => PEN.names[a.k][a.n] || PEN.names[a.k][0];
export const count = (S, k) => S.list.filter(a => a.k === k).length;
export const hens = (S, today) => S.list.filter(a => PEN.kinds[a.k].eggs > 0 && stage(a, today).grown);

/** May she take one more? { ok, price } | { ok: false, why: "unknown" | "full" | "kind" | "poor", price } */
export function canAdd(S, k, coins = Infinity, free = false) {
    const K = PEN.kinds[k];
    if (!K) return { ok: false, why: "unknown", price: 0 };
    const price = free ? 0 : K.price;
    if (S.list.length >= PEN.max) return { ok: false, why: "full", price };
    if (count(S, k) >= K.max) return { ok: false, why: "kind", price };
    if (coins < price) return { ok: false, why: "poor", price };
    return { ok: true, price };
}
/** Put one in her pen (the caller has taken the coins). → the animal, or null. */
export function add(S, k, today, from = "yankel") {
    if (!canAdd(S, k, Infinity, true).ok) return null;
    const used = new Set(S.list.filter(a => a.k === k).map(a => a.n));
    let n = 0;
    while (used.has(n) && n < PEN.names[k].length - 1) n++;
    const a = { k, n, d: today, from: from === "store" ? "store" : "yankel" };
    S.list.push(a);
    return a;
}

/** Eggs waiting in the nests right now. One day's worth at most: they don't pile up, and they don't spoil. */
export function waiting(S, today, rest = () => false) {
    if (rest(today) || S.laid === today) return 0;
    return hens(S, today).reduce((n, a) => n + PEN.kinds[a.k].eggs, 0);
}
/** Collect what's in the nests into her basket. → how many went in (the rest stay in the nests for later today). */
export function collect(S, today, rest = () => false) {
    const w = waiting(S, today, rest), n = Math.min(w, PEN.basket - S.basket);
    if (n <= 0) return 0;
    S.basket += n;
    if (n === w) S.laid = today;
    else S.laid = today;         // (a full basket: today's are counted as laid — she sells, tomorrow there are more)
    S.tot.eggs += n;
    return n;
}
/** Coins the stand has paid her today. */
export const soldToday = (S, today) => (S.sold.d === today ? S.sold.c : 0);
/** What the k-th egg past the day's room (0-based) fetches: × PEN.ease each, never under PEN.halfPrice. */
export const overPrice = k => PEN.eggPrice * Math.max(PEN.halfPrice / PEN.eggPrice, Math.pow(PEN.ease, k + 1));
/** Coins for `n` eggs past the room when `h0` were already sold past it today (rounded on the day's running total). */
export function overCoins(h0, n) { let a = 0, b = 0; for (let k = 0; k < h0 + n; k++) { const p = overPrice(k); if (k < h0) a += p; b += p; } return Math.round(b) - Math.round(a); }
/** What the stand would give for the basket now: { eggs, coins, half, left: today's full-price room, why? } — up to
 *  PEN.dayCap a day at the full price; past it Feivel takes the rest a little cheaper each egg, down to PEN.halfPrice (the
 *  block's fridges are filling — golden rule 14 › No hard limits + › More never makes less, ci/limits). The eggs themselves
 *  only come from her hens: that is the real limit. */
export function quote(S, today, rest = () => false) {
    if (rest(today)) return { eggs: 0, coins: 0, half: 0, left: 0, why: "rest" };
    const left = Math.max(0, PEN.dayCap - soldToday(S, today)), h0 = S.sold.d === today ? S.sold.h | 0 : 0;
    const full = Math.min(S.basket, Math.floor(left / PEN.eggPrice)), half = PEN.halfPrice > 0 ? S.basket - full : 0, eggs = full + half;
    return { eggs, coins: full * PEN.eggPrice + overCoins(h0, half), half, left, why: !S.basket ? "empty" : !eggs ? "cap" : "" };
}
/** Sell the basket at the stand. → { eggs, coins, half } — the caller pays `coins`. Past the room each egg a little cheaper (overPrice). */
export function sell(S, today, rest = () => false) {
    const q = quote(S, today, rest);
    if (!q.eggs) return { eggs: 0, coins: 0, half: 0, why: q.why };
    if (S.sold.d !== today) S.sold = { d: today, c: 0, h: 0 };
    S.sold.c += q.coins; S.sold.h = (S.sold.h | 0) + q.half; S.basket -= q.eggs; S.tot.coins += q.coins;
    return { eggs: q.eggs, coins: q.coins, half: q.half, why: "" };
}
/** She came by: → days since the last visit (0 = already today, -1 = the first time ever). */
export function visit(S, today) {
    const gap = S.seen < 0 ? -1 : Math.max(0, today - S.seen);
    if (S.seen !== today) { S.seen = today; S.visits++; }
    return gap;
}

/** Her pen for other players, in a few characters: one letter per animal + its name index — "c0h1h2g0" (c chick ·
 *  h hen · k kid · g goat). Never trusts the sender: fromWire keeps what's valid, capped. */
const LET = { chick: "c", hen: "h", kid: "k", goat: "g" }, KIND = { c: ["chick", 0], h: ["chick", 1], k: ["kid", 0], g: ["kid", 1] };
export function toWire(S, today) { return S.list.map(a => LET[stage(a, today).kind] + a.n).join(""); }
export function fromWire(str) {
    const out = [], per = {};
    for (const m of String(str || "").slice(0, 24).matchAll(/([chkg])(\d)/g)) {
        const [k, grown] = KIND[m[1]], K = PEN.kinds[k];
        if (out.length >= PEN.max || (per[k] || 0) >= K.max) continue;
        per[k] = (per[k] || 0) + 1;
        out.push({ k, grown: !!grown, kind: grown ? K.grown : k, n: Math.min(+m[2], PEN.names[k].length - 1) });
    }
    return out;
}

// ── HER PEN ON THE RELAY (so it is there when she isn't — pens.js; the contract is server/farmpens.mjs') ─────────────
/** One row: 1–4 animals, comma-separated, each `<k><n>.<d>` — k = c (a chick → a hen) | k (a goat kid → a goat), n = its
 *  picked-name index, d = the day she got it. No free text; what it has GROWN into is the viewer's sum (stage + ITS today). */
export const ROW_RE = /^[ck]\d\.\d{4,6}(,[ck]\d\.\d{4,6}){0,3}$/;
const ROW_K = { chick: "c", kid: "k" }, ROW_KIND = { c: "chick", k: "kid" };
export function toRow(S) { return S.list.slice(0, PEN.max).map(a => ROW_K[a.k] + Math.min(9, a.n) + "." + Math.max(1000, Math.min(999999, a.d))).join(","); }
/** A row from the relay → [{ k, n, d, kind (what it is today), grown, name }] — never trusts it: the shape, the caps, a
 *  day in the future (it is born "today" then), a name index off the list. */
export function fromRow(w, today) {
    const out = [], per = {};
    if (typeof w !== "string" || w.length > 47 || !ROW_RE.test(w)) return out;
    for (const part of w.split(",")) {
        const k = ROW_KIND[part[0]], K = PEN.kinds[k], n = Math.min(+part[1], PEN.names[k].length - 1), d = Math.min(+part.slice(3), today);
        if (out.length >= PEN.max || (per[k] || 0) >= K.max) continue;
        per[k] = (per[k] || 0) + 1;
        const a = { k, n, d }, st = stage(a, today);
        out.push({ k, n, d, kind: st.kind, grown: st.grown, name: nameOf(a) });
    }
    return out;
}
/** The relay's answer → the pens to draw: valid rows only, a username that looks like one, never her own name, never one
 *  who is here live (her animals are already on screen), at most `max`. → [{ u, list }] */
export function pickPens(pens, today, { max = 6, skip = [] } = {}) {
    const out = [], seen = new Set(skip.map(s => String(s).toLowerCase()));
    for (const p of Array.isArray(pens) ? pens : []) {
        if (out.length >= max) break;
        const u = p && typeof p.u === "string" ? p.u : "";
        if (!/^[A-Za-z0-9_ .\-]{2,20}$/.test(u) || seen.has(u.toLowerCase())) continue;
        const list = fromRow(p.w, today);
        if (!list.length) continue;
        seen.add(u.toLowerCase());
        out.push({ u, list });
    }
    return out;
}
