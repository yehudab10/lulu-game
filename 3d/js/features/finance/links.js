// features/finance/links.js — 🔗 THE CONNECTIONS (landing 6; the owner: "fitting everything into what we have"). Small,
// guarded reads / emits on the OTHER features' documented hooks — nothing of theirs rewritten:
//   • THE ADVISOR KNOWS FIRST: a briefing in the mayor's office (careers' `careers:call` of role "advisor") puts the paving
//     contract on her desk before the town hears it — ctx.stocks.know("ASFALT") now, the contract's move on Feldstein's tape at
//     the next morning bell (`stocks:open`, or the next played day). Buying in between is INSIDE knowledge: the Commission's
//     tape check (crook.js › stocks:trade) reads it. A 4 % jump under ci/stocks' ~3.5 % round-trip fees: no faucet either way.
//   • THE GURU'S SEMINAR: Coach Brendan's hello list gets a "Kvell Your Portfolio™" line (careers' guru ROW.hi — pushed from here).
//   • THE REGULATOR'S CASES COME FROM REAL TAPES: today's biggest movers on ctx.stocks are the tickers her NPC cases are on.
//   • A CEO'S REAL QUARTER IS HER EARNINGS DAY: ci/stocks already moves her company on `corp:work` with `self: true` (a know mark
//     for her own deeds) — the Commission's tape check reads a buy ahead of it like any tip.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { ROW as GURU_ROW } from "../careers/guru.js";
import { SWITCH } from "./data.js";
import * as R from "./rules.js";

export const LK = { force: {}, stats: { briefs: 0, moved: 0 }, SAVE: null };
export const bindLinks = s => { LK.SAVE = s; };
export const LINKS = { brief: { t: "ASFALT", pct: 0.04, why: "the city's paving contract", odds: 0.35 }, guru: "This Wednesday: KVELL YOUR PORTFOLIO™. Step one: buy my portfolio. Step two: there is no step two. (Not advice. Nothing here is advice. Especially me.)" };

// the guru's line (additive: one more hello in the seminar's pool)
if (SWITCH.links && GURU_ROW && Array.isArray(GURU_ROW.hi) && !GURU_ROW.hi.includes(LINKS.guru)) GURU_ROW.hi.push(LINKS.guru);

const S = () => LK.SAVE;
const stocksOn = () => { try { return !!(ctx.stocks && ctx.stocks.on && ctx.stocks.know && ctx.stocks.move); } catch (e) { return false; } };
/** The advisor's briefing: when the city HAS a contract coming (seeded by the real day, about one day in three — the world's
 *  limit, not a counter), it's on her desk first; a contract can only be heard first once. */
export const contractToday = dk => LK.force.contract != null ? !!LK.force.contract : R.h01(`contract:${dk}`) < LINKS.brief.odds;
on("careers:call", e => {
    if (!SWITCH.links || !e || e.role !== "advisor" || !S() || !stocksOn()) return;
    const dk = R.dayKeyOf(Date.now());
    if (!contractToday(dk) || (S().tries.brief === dk && !LK.force.again)) return;
    S().tries.brief = dk;
    S().pend = { t: LINKS.brief.t, pct: LINKS.brief.pct, why: LINKS.brief.why, d: R.dayIndex(Date.now()) };
    try { ctx.stocks.know(LINKS.brief.t, "finance:brief"); } catch (e2) { /* */ }
    LK.stats.briefs++; saveSoon();
    emit("finance:link", { a: "brief", t: LINKS.brief.t });
});
/** The contract hits the tape: at the next bell, or the next played day (whichever she sees first). */
export function settle(force = false) {
    const p = S() && S().pend;
    if (!p || !stocksOn()) return false;
    if (!force && R.dayIndex(Date.now()) <= p.d) return false;
    S().pend = null; saveSoon();
    try { ctx.stocks.move(p.t, p.pct, p.why, { src: "finance" }); } catch (e) { /* */ }
    LK.stats.moved++;
    emit("finance:link", { a: "moved", t: p.t });
    return true;
}
on("stocks:open", () => settle(true));
on("boot", () => settle(false));

/** Today's movers (the regulator's cases are on them): ctx.stocks' tickers by |change today|, biggest first. */
export function movers(list) {
    if (!SWITCH.links || !stocksOn()) return list;
    try {
        const ch = t => { const q = ctx.stocks.quote(t); return q ? Math.abs(q.change || 0) : 0; };
        return list.slice().sort((a, b) => ch(b.t) - ch(a.t)).slice(0, Math.max(1, Math.min(3, list.length)));
    } catch (e) { return list; }
}
export const linksDebug = { LK, settle, movers, LINKS, contractToday };
