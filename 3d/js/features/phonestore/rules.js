// features/phonestore/rules.js — the money + what-she-has rules, PURE (no ctx, no DOM): tested on their own.
import { PHONES, BY_ID, CASES, CASE_BY_ID, ADDS, TUNE, HACK, HTUNE } from "./data.js";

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

/** What her phone does now: { cams, cops, car } (a model has its own + every one below it). */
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

// ── landing 2: 📡 the Remote (pure — the game is a little state machine the app ticks) ──
/** Her phone's tier (0 = the Mini). */
export const tierOf = s => (BY_ID[s.model] || BY_ID.mini).tier;
/** Can her phone even try `kind`? → "" | "tier" (needs a better phone) | "?" (not a Remote thing) */
export function hackWhy(s, kind) { const H = HACK[kind]; return !H ? "?" : tierOf(s) < H.lock ? "tier" : ""; }
/** The phone that's just good enough for `kind` (its PHONES row). */
export const phoneFor = kind => PHONES.find(p => HACK[kind] && p.tier >= HACK[kind].lock) || null;
/** A new round: her tier vs the thing's lock. rnd() → 0…1 (tests pass their own). */
export function game(kind, tier, rnd = Math.random) {
    const H = HACK[kind], over = Math.max(0, tier - H.lock);
    return {
        kind, need: HTUNE.taps + H.lock, got: 0,
        spin: HTUNE.spin + HTUNE.spinLock * H.lock,
        slice: Math.max(0.06, HTUNE.slice - HTUNE.sliceLock * H.lock + HTUNE.sliceTier * over),
        traceSec: HTUNE.trace * (1 + HTUNE.traceTier * over),
        a: 0, gap: 0.35 + rnd() * 0.5, trace: 0, done: "", misses: 0, rnd,
    };
}
/** Is a ring position (0…1) inside the green that starts at gap? */
export function inGreen(a, gap, slice) { const d = (((a - gap) % 1) + 1) % 1; return d <= slice; }
/** Time passes (s): the kumquat spins, the trace fills. → g */
export function tick(g, dt) {
    if (g.done) return g;
    g.a = (g.a + g.spin * dt) % 1;
    g.trace = Math.min(1, g.trace + dt / g.traceSec);
    if (g.trace >= 1) g.done = "traced";
    return g;
}
/** She taps. → "hit" | "miss" | "" (over) */
export function tap(g) {
    if (g.done) return "";
    if (inGreen(g.a, g.gap, g.slice)) {
        g.got++;
        if (g.got >= g.need) { g.done = "win"; return "hit"; }
        g.gap = (g.a + 0.3 + g.rnd() * 0.4) % 1;          // (the green jumps somewhere else)
        return "hit";
    }
    g.misses++;
    g.trace = Math.min(1, g.trace + HTUNE.miss);
    if (g.trace >= 1) g.done = "traced";
    return "miss";
}
