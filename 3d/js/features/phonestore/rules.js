// features/phonestore/rules.js — the money + what-she-has rules, PURE (no ctx, no DOM): tested on their own.
import { PHONES, BY_ID, CASES, CASE_BY_ID, ADDS, TUNE } from "./data.js";

/** A fresh save: the Mini in her hand (the phone she has today), no case. */
export const blank = () => ({ model: "mini", owned: ["mini"], case: "none", cases: ["none"], bought: 0, spent: 0, seen: false });

/** Repair a save (old / hand-edited): the Mini is always hers, the model one she owns, the case one she has. */
export function sane(s) {
    const o = Object.assign(blank(), s || {});
    o.owned = Array.isArray(o.owned) ? o.owned.filter(id => BY_ID[id]) : [];
    if (!o.owned.includes("mini")) o.owned.unshift("mini");
    if (!BY_ID[o.model] || !o.owned.includes(o.model)) o.model = o.owned.reduce((a, id) => (BY_ID[id].tier > BY_ID[a].tier ? id : a), "mini");
    o.cases = Array.isArray(o.cases) ? o.cases.filter(id => CASE_BY_ID[id]) : [];
    if (!o.cases.includes("none")) o.cases.unshift("none");
    if (!CASE_BY_ID[o.case] || !o.cases.includes(o.case)) o.case = "none";
    o.bought = Math.max(0, o.bought | 0); o.spent = Math.max(0, o.spent | 0);
    return o;
}

/** The trade-in: the phone in her hand is worth TUNE.tradeIn of its price OFF the new one — capped at the new one's price,
 *  never coins back. → coins off */
export function tradeIn(s, id) {
    const cur = BY_ID[s.model], nu = BY_ID[id];
    if (!cur || !nu || nu.tier <= cur.tier) return 0;
    return Math.min(nu.price, Math.round(cur.price * TUNE.tradeIn));
}
/** What model `id` costs her now: its price less the trade-in. Already hers → 0. */
export function priceFor(s, id) {
    const p = BY_ID[id];
    if (!p) return null;
    if (s.owned.includes(id)) return 0;
    return Math.max(0, p.price - tradeIn(s, id));
}
/** Can she buy it? → "" or why not: "unknown" | "owned" | "lower" (she has a better one — no going down for money). */
export function whyNot(s, id) {
    const p = BY_ID[id];
    if (!p) return "unknown";
    if (s.owned.includes(id)) return "owned";
    if (p.tier < BY_ID[s.model].tier) return "lower";
    return "";
}
/** She paid: the new one is in her hand (the old one went in as the trade-in, so it isn't hers any more —
 *  except the Mini, which is always hers: the phone she started with is never taken away). Mutates + returns s. */
export function take(s, id, paid) {
    const old = s.model;
    s.model = id;
    if (!s.owned.includes(id)) s.owned.push(id);
    if (old !== "mini" && old !== id && BY_ID[old] && BY_ID[old].tier < BY_ID[id].tier) s.owned = s.owned.filter(x => x !== old);
    s.bought++; s.spent += Math.max(0, paid | 0);
    return s;
}
/** Switch to a phone she owns (the Mini is always there). → bool */
export function use(s, id) { if (!s.owned.includes(id)) return false; s.model = id; return true; }

/** What her phone does now: { cams, cops, radar } (a model has its own + every one below it). */
export function abilities(s) {
    const t = (BY_ID[s.model] || BY_ID.mini).tier, out = {};
    for (const k of Object.keys(ADDS)) out[k] = false;
    for (const p of PHONES) if (p.tier <= t && p.adds) out[p.adds] = true;
    return out;
}
/** A case: its price now (owned → 0). */
export function casePrice(s, id) { const c = CASE_BY_ID[id]; return !c ? null : s.cases.includes(id) ? 0 : c.price; }
export function takeCase(s, id, paid) { if (!s.cases.includes(id)) s.cases.push(id); s.case = id; s.spent += Math.max(0, paid | 0); return s; }
export const caseHex = s => (CASE_BY_ID[s.case] || CASES[0]).hex;
