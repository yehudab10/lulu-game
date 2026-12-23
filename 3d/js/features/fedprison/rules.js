// features/fedprison/rules.js — the pure maths (no DOM, no ctx): which charges are federal, how long, the day's
// schedule, good time, the ways to shorten it, and a long-run sim that proves nothing here pays coins out.
import { CUSTOMS, GREEN, BAGS } from "../trade/data.js";
import * as TR from "../trade/rules.js";
import { SCHEMES, FEDERAL, SENTENCE, SLOTS, GOOD, SHORTEN } from "./data.js";

const EXTRA = new Set();        // other features' tags (ctx.fedprison.tag)
export function tag(key) { if (key && typeof key === "string") EXTRA.add(key.toUpperCase()); return true; }
/** Is this ONE charge federal? */
export function isFederal(charge) {
    const c = String(charge || "").toUpperCase();
    if (!c) return false;
    if (FEDERAL.exact.includes(c)) return true;
    for (const k of FEDERAL.keys) if (c.includes(k)) return true;
    for (const k of EXTRA) if (c.includes(k)) return true;
    return false;
}
/** The federal charges on a sheet. */
export const federalOf = charges => (charges || []).filter(isFederal);

/** How many prison days: base, + per extra federal charge (up to perCharges), + per earlier federal sentence; capped. */
export function sentenceFor(charges, priors = 0) {
    const n = federalOf(charges).length;
    const extra = Math.min(SENTENCE.perCharges, Math.max(0, n - 1)) + Math.max(0, priors | 0);
    return Math.min(SENTENCE.cap, SENTENCE.base + SENTENCE.per * extra);
}

/** A fresh term. */
export function newTerm(charges, priors = 0) {
    const total = sentenceFor(charges, priors);
    return { charges: federalOf(charges).slice(0, 4), total, served: 0, good: 0, cut: 0, day: 1, slot: 0, clean: true,
        appealWork: 0, appeals: 0, lawyer: 0, guard: 0, informed: [], writeups: 0, bag: {}, mail: 0, searched: false };
}
/** Days still to do (never below 0). */
export const left = T => Math.max(0, T.total - T.served - T.good - T.cut);
export const done = T => left(T) <= 0;
export const slotOf = T => SLOTS[T.slot % SLOTS.length];

/** She did what's up: the calendar moves. Lights out closes the day (good time for a clean one). → { days, good, newDay } */
export function advance(T) {
    const s = slotOf(T);
    T.served += s.days;
    const out = { days: s.days, good: 0, newDay: false, id: s.id };
    T.slot += 1;
    if (T.slot >= SLOTS.length) {
        T.slot = 0; T.day += 1; out.newDay = true;
        if (T.clean) { T.good += GOOD.perDay; out.good = GOOD.perDay; }
        T.clean = true;
    }
    return out;
}
/** Played days a term takes with nothing shortened (good time included). */
export function playedDays(total) {
    const T = { total, served: 0, good: 0, cut: 0, slot: 0, day: 1, clean: true };
    let n = 0;
    while (!done(T) && n < 10000) { advance(T); n++; }
    return { actions: n, days: T.day - 1 + (T.slot ? T.slot / SLOTS.length : 0) };
}

// ── the ways out early ──
const cutLeft = (T, share) => { const c = Math.round(left(T) * share); T.cut += c; return c; };
export const appealP = T => SHORTEN.appeal.p * Math.pow(SHORTEN.appeal.pFall, T.appeals | 0);
/** 📚 File the appeal (after `sessions` of research). r = a random 0–1. → { ok, cut } */
export function fileAppeal(T, r) {
    const p = appealP(T);
    T.appeals = (T.appeals | 0) + 1; T.appealWork = 0;
    if (r < p) return { ok: true, cut: cutLeft(T, SHORTEN.appeal.cut) };
    return { ok: false, cut: 0 };
}
export const lawyerFee = T => Math.round(SHORTEN.lawyer.fee * Math.pow(SHORTEN.lawyer.grow, T.lawyer | 0));
/** 📞 Her lawyer's motion (the fee is taken BEFORE). → { ok, cut } */
export function lawyerMotion(T, r) {
    T.lawyer = (T.lawyer | 0) + 1;
    if (r < SHORTEN.lawyer.p) return { ok: true, cut: cutLeft(T, SHORTEN.lawyer.cut) };
    return { ok: false, cut: 0 };
}
export const guardPrice = T => Math.round(SHORTEN.guard.price * Math.pow(SHORTEN.guard.grow, T.guard | 0));
export const guardRisk = T => Math.min(0.95, SHORTEN.guard.risk + SHORTEN.guard.riskGrow * (T.guard | 0));
/** 🍖 CO Brisket "loses the paperwork" (the price is taken BEFORE) — or he was being watched. → { ok, cut, caught, added } */
export function bribeGuard(T, r) {
    const risk = guardRisk(T);
    T.guard = (T.guard | 0) + 1;
    if (r < risk) { T.total += SHORTEN.guard.caughtDays; T.clean = false; T.writeups = (T.writeups | 0) + 1; return { ok: false, caught: true, added: SHORTEN.guard.caughtDays, cut: 0 }; }
    return { ok: true, caught: false, cut: cutLeft(T, SHORTEN.guard.cut) };
}
/** 🕴️ Name someone to the agent: always works; the name is remembered (an enemy outside, a cold yard inside). */
export function inform(T, who) {
    if (!T.informed.includes(who)) T.informed.push(who);
    return { ok: true, cut: cutLeft(T, SHORTEN.inform.cut) };
}

/** A long run of sentences, every road out taken as often as she can pay: the coins only ever go OUT (golden rule 5).
 *  → { terms, coinsIn, coinsOut, perTerm, maxIn } — coinsIn is what the prison ever paid her (must be 0). */
export function simulate({ terms = 2000, seed = 7 } = {}) {
    let a = seed >>> 0;
    const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let coinsIn = 0, coinsOut = 0, actions = 0;
    for (let i = 0; i < terms; i++) {
        const T = newTerm(["SECURITIES FRAUD"], i % 4);
        let guard = 0;
        while (!done(T) && actions < 1e7) {
            const k = rnd();
            if (k < 0.05) { coinsOut += lawyerFee(T); lawyerMotion(T, rnd()); }
            else if (k < 0.1 && guard < 4) { coinsOut += guardPrice(T); bribeGuard(T, rnd()); guard++; }
            else if (k < 0.15) { coinsOut += SHORTEN.appeal.stamps; fileAppeal(T, rnd()); }
            else advance(T);
            actions++;
        }
    }
    return { terms, coinsIn, coinsOut, perTerm: coinsOut / terms, actions };
}

// ── 🤫 slice 4: the schemes (pure) ──
/** How thick Sal's books are now: her washes, one less every SCHEMES.sal.rest real days she leaves them alone (`at`: the last). */
export const salUses = (uses, at, now = Date.now()) => Math.max(0, (uses || 0) - (at ? Math.max(0, now - at) / 86400000 / SCHEMES.sal.rest : 0));
/** Sal's audit risk at her `uses`-th wash. */
export const salRisk = uses => Math.min(SCHEMES.sal.riskMax, SCHEMES.sal.risk + SCHEMES.sal.riskGrow * Math.max(0, +uses || 0));
/** One wash through Sal's books: r (0–1) → { ok, back, frozen }. */
export function salWash(n, uses, r) {
    const risk = salRisk(uses);
    if (r < risk) return { ok: false, back: 0, frozen: n, risk };
    return { ok: true, back: Math.floor(n * SCHEMES.sal.rate), frozen: 0, risk };
}
/** Marty's news: r (0–1) → the move. He says "up", and he's right SCHEMES.marty.right of the time (knowing early is the crime —
 *  the Commission reads her tape —, not a law of the market: her world's one ticker, once a plan). */
export const martyMove = r => (r < SCHEMES.marty.right ? 1 : -1) * SCHEMES.marty.move;
/** What the tip is worth on average, as a share of the buy, over the same trade without it. */
export const martyEdge = () => (2 * SCHEMES.marty.right - 1) * SCHEMES.marty.move;
/** 📦 Hershy's manifest on a load she paid `paid` for (kg `kg`), against declaring it: the duty saved, less a stop's double fine
 *  (the duty is owed then too) and the federal time (`camp` coins of her time). → coins, once a plan. */
export function manifestEv(paid, kg, { heat = 0, camp = 665 } = {}) {
    const duty = Math.max(0, (paid - CUSTOMS.allowance) * CUSTOMS.rate), p = TR.greenStop(GREEN, { bags: Math.max(1, Math.ceil(kg / BAGS.kg)), heat, way: "manifest" });
    return duty * (1 - p) - p * (TR.caught(GREEN, paid, "manifest").fine + camp);
}
/** THE LONG RUN (golden rule 5): every scheme against the road she'd take without it.
 *  sal: `careers` careers of `washes` washes of `hot` coins each, `gapDays` real days apart — back per hot coin vs Velvel's 60: a wash
 *  a week (the books rest) beats him, one after another loses to him (ci/paywell). marty: a buy before the news, sold after — the mean return vs holding without the tip (0 − the same fees),
 *  BEFORE the Commission's own risk (which only lowers it). */
export function simSchemes({ careers = 4000, washes = 8, gapDays = 7, hot = 500, tips = 40000, seed = 11 } = {}) {
    let x = seed >>> 0; const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
    let salBack = 0, velBack = 0, salIn = 0, frozen = 0, caught = 0;
    const perWash = Array(washes).fill(0);
    for (let c = 0; c < careers; c++) for (let u = 0, thick = 0; u < washes; u++) {
        if (u) thick = salUses(thick, 1, 1 + gapDays * 86400000);
        const r = salWash(hot, thick, rnd());
        thick++;
        salBack += r.back; salIn += hot; frozen += r.frozen; if (!r.ok) caught++;
        velBack += Math.floor(hot * 0.6); perWash[u] += r.back / hot / careers;
    }
    let ret = 0, up = 0;
    for (let i = 0; i < tips; i++) { const m = martyMove(rnd()); if (m > 0) up++; ret += m - SCHEMES.marty.fees; }
    return { sal: { perCoin: salBack / salIn, velvel: velBack / salIn, caughtShare: caught / (careers * washes), perWash, frozen },
        marty: { mean: ret / tips, honest: -SCHEMES.marty.fees, upShare: up / tips } };
}
