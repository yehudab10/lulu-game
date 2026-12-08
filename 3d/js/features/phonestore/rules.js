// features/phonestore/rules.js — the money + what-she-has rules, PURE (no ctx, no DOM): tested on their own.
import { PHONES, BY_ID, CASES, CASE_BY_ID, ADDS, TUNE, HACK, HTUNE } from "./data.js";

/** A fresh save: the Mini in her hand (the phone she has today), no case. */
export const blank = () => ({ model: "mini", owned: ["mini"], case: "none", cases: ["none"], bought: 0, spent: 0, seen: false, hacks: 0, traced: 0 });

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
    o.hacks = Math.max(0, o.hacks | 0); o.traced = Math.max(0, o.traced | 0);      // (stage 2: the 📡 Remote's counts — the scrapbook + the Bureau)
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

/** What her phone does now: { cams, cops, radar, needs } (a model has its own + every one below it). */
export function abilities(s) {
    const t = (BY_ID[s.model] || BY_ID.mini).tier, out = {};
    for (const k of Object.keys(ADDS)) out[k] = false;
    for (const p of PHONES) if (p.tier <= t) { if (p.adds) out[p.adds] = true; for (const k of p.also || []) out[k] = true; }
    return out;
}
/** A case: its price now (owned → 0). */
export function casePrice(s, id) { const c = CASE_BY_ID[id]; return !c ? null : s.cases.includes(id) ? 0 : c.price; }
export function takeCase(s, id, paid) { if (!s.cases.includes(id)) s.cases.push(id); s.case = id; s.spent += Math.max(0, paid | 0); return s; }
export const caseHex = s => (CASE_BY_ID[s.case] || CASES[0]).hex;

// ── stage 2: 📡 the Remote (pure: the little game is a state machine the Map ticks) ──
/** Her phone's tier (0 = the Mini). */
export const tierOf = s => (BY_ID[s && s.model] || BY_ID.mini).tier;
/** Can her phone even try `kind`? → "" | "tier" (needs a better phone) | "?" (not a Remote thing) */
export function hackWhy(s, kind) { const H = HACK[kind]; return !H ? "?" : tierOf(s) < H.lock ? "tier" : ""; }
/** The phone that's just good enough for `kind` (its PHONES row). */
export const phoneFor = kind => PHONES.find(p => HACK[kind] && p.tier >= HACK[kind].lock) || null;
/** Seconds for the trace bar to fill: a better phone than the lock needs is harder to trace (the bar's speed × traceTier a tier). */
export function traceSec(kind, tier) { const H = HACK[kind]; const over = Math.max(0, tier - (H ? H.lock : 0)); return HTUNE.trace / Math.pow(HTUNE.traceTier, over); }
/** A new round: her tier vs the thing's lock. rnd() → 0…1 (tests pass their own). */
export function game(kind, tier, rnd = Math.random) {
    const H = HACK[kind];
    return {
        kind, need: HTUNE.taps + H.lock, got: 0,
        spin: HTUNE.spin + HTUNE.spinLock * H.lock,
        slice: Math.max(HTUNE.sliceMin, HTUNE.slice - HTUNE.sliceLock * H.lock),
        traceSec: traceSec(kind, tier),
        a: 0, gap: 0.35 + rnd() * 0.5, trace: 0, lock: 0, done: "", misses: 0, rnd,
    };
}
/** Is a ring position (0…1) inside the green slice that starts at gap? */
export function inGreen(a, gap, slice) { const d = (((a - gap) % 1) + 1) % 1; return d <= slice; }
/** Time passes (s): the kumquat spins, the trace fills, a miss's lock runs out. → g */
export function tick(g, dt) {
    if (g.done || !(dt > 0)) return g;
    g.a = (g.a + g.spin * dt) % 1;
    g.lock = Math.max(0, g.lock - dt);
    g.trace = Math.min(1, g.trace + dt / g.traceSec);
    if (g.trace >= 1) g.done = "traced";
    return g;
}
/** She taps. → "hit" | "miss" | "wait" (just missed: taps don't count yet) | "" (it's over) */
export function tap(g) {
    if (g.done) return "";
    if (g.lock > 0) return "wait";
    if (inGreen(g.a, g.gap, g.slice)) {
        g.got++;
        if (g.got >= g.need) { g.done = "win"; return "hit"; }
        g.gap = (g.a + 0.3 + g.rnd() * 0.4) % 1;          // (the green jumps somewhere else)
        return "hit";
    }
    g.misses++;
    g.lock = HTUNE.missLock;
    return "miss";
}
