// features/fedprison/schemes.js — 🤫 SLICE 4: SCHEMES PLOTTED INSIDE, PAID OFF OUTSIDE (through features that already exist).
//
//   inside: a contact (slice 2) with a scheme gets a "🤫 Plan something" row on his ✋ (state.js › inmateTalk asks PLAN.rows):
//     he pitches it, she takes it or not; taking it can be OVERHEARD (a CO: a write-up + days — data.js › SCHEMES.overheard).
//     Not on Shabbos / Yom Tov (he says so). Once a term each.
//   outside:
//     📈 Marty — at release his letter names a ticker (ctx.stocks.know marks it: a buy now is "on a tip", and finance's
//        Fairness Commission reads her tape — INSIDER TRADING); ~15 min later its news lands (ctx.stocks.move, her world's
//        tape): up or down, 50/50, the same size. Worth 0 before costs; the Commission only makes it worse.
//     🧮 Sal — a row at Velvel's shack (ctx.underworld.velvelRow): her hot money (ctx.rob.hot) washed through his cousin's
//        books at 80 instead of 60, with an audit risk that grows each wash: caught → that hot money frozen (gone) + a
//        MONEY LAUNDERING warrant (federal: the next arrest is Shlufy Pines).
//     📦 Hershy — at release his manifest comes in the mail: ONE load of trade's past JFK's desk (ctx.trade.manifest).
//   rules.js › simSchemes proves each pays ≤ the road she'd take without it (golden rule 5). No coin is ever paid by this
//   file: the payoff is robbery's own wash / the market's own tape.
import { ctx, on } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { SCHEMES, SCHEME_LINES, INMATES } from "./data.js";
import * as R from "./rules.js";
import { S, T, note, live, chipShow, PLAN } from "./state.js";
import { crewRows, evening, released } from "./carpet.js";

if (!S.plans || typeof S.plans !== "object") S.plans = {};
if (!S.sal || typeof S.sal !== "object") S.sal = { uses: 0 };
/** Test knobs: rolls (0–1) for the next overheard / sal / marty. */
export const SFORCE = {};
const roll = k => { const v = SFORCE[k]; if (v != null) { delete SFORCE[k]; return v; } return Math.random(); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const holy = () => { try { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return SFORCE.shabbos != null ? !!SFORCE.shabbos : !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
const termNo = () => S.priors | 0;
export const planned = id => !!(S.plans[id] && S.plans[id].term === termNo());

// ── inside: the row + the plan ──
const smallRows = id => (SCHEMES[id] && S.contacts[id] && (id !== "hershy" || (ctx.trade && ctx.trade.manifest)) ? ["🤫 Plan something"] : []);
PLAN.rows = id => [...smallRows(id), ...crewRows(id).map(r => r.label)];
PLAN.evening = evening;
PLAN.run = async (rt, id, S_, k = 0) => {
    const t = T(); if (!t) return;
    const big = crewRows(id)[k - smallRows(id).length];      // (🧶 the carpet job — carpet.js)
    if (big) return holy() ? rt.say(INMATES[id].name, SCHEME_LINES.notShabbos, S_) : big.run(rt, S_);
    const I = INMATES[id], L = SCHEME_LINES[id];
    if (holy()) return rt.say(I.name, SCHEME_LINES.notShabbos, S_);
    if (planned(id)) return rt.say(I.name, SCHEME_LINES.planned, S_);
    const i = await rt.choose(I.name, L.pitch, [`🤝 Deal — ${SCHEMES[id].name}`, "Not for me"], S_);
    if (i !== 0) { note("planNo", { id }); return; }
    if (roll("overheard") < SCHEMES.overheard.p) {
        t.total += SCHEMES.overheard.days; t.clean = false; t.writeups = (t.writeups | 0) + 1; saveSoon(); chipShow(true);
        note("overheard", { id, days: SCHEMES.overheard.days });
        return rt.say("CO Pinsky", SCHEME_LINES.overheard.replace("{d}", SCHEMES.overheard.days), { emoji: "👮", color: "#455a64", person: rt.byId.pinsky });
    }
    S.plans[id] = { term: termNo(), day: t.day }; saveSoon();
    note("plan", { id });
    await rt.say(I.name, L.deal, S_);
};

// ── outside: 📈 Marty's letter at release, his news a while later ──
/** 📦 Hershy's manifest comes in the mail: trade's customs desk takes it (one load). */
function manifestOut(term) {
    const p = S.plans.hershy;
    if (!p || p.term !== term || S.informed.includes("hershy") || !(ctx.trade && ctx.trade.manifest)) return;
    delete S.plans.hershy; saveSoon();
    if (!ctx.trade.manifest(true)) return;
    const I = INMATES.hershy;
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: I.name, emoji: I.emoji, color: I.color, msg: SCHEME_LINES.hershy.letter, thread: I.name, need: true }); } catch (e) { /* no phone */ }
    note("manifest", {});
}
PLAN.release = term => {
    released();
    manifestOut(term);
    const p = S.plans.marty;
    if (!p || p.term !== term || S.informed.includes("marty")) return;
    const St = ctx.stocks;
    if (!St || !St.on || !St.tickers || !St.know) return;
    const list = St.tickers(); if (!list.length) return;
    const k = list[Math.floor(roll("martyPick") * list.length) % list.length];
    S.tip = { t: k.t, name: k.name, at: Date.now() + SCHEMES.marty.after, sign: R.martyMove(roll("marty")) > 0 ? 1 : -1, done: false };
    delete S.plans.marty; saveSoon();
    try { St.know(k.t, "tip:marty", undefined, "fedprison"); } catch (e) { /* */ }
    const I = INMATES.marty;
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: I.name, emoji: I.emoji, color: I.color, msg: SCHEME_LINES.marty.letter(k.name, k.t), thread: I.name, need: true }); } catch (e) { /* no phone */ }
    note("tip", { t: k.t });
};
function tipTick() {
    const tp = S.tip;
    if (!tp || tp.done || Date.now() < tp.at || !live()) return;
    const St = ctx.stocks; if (!St || !St.move) return;
    tp.done = true; saveSoon();
    const pct = tp.sign * SCHEMES.marty.move;
    let r = null; try { r = St.move(tp.t, pct, tp.sign > 0 ? "a quiet deal" : "a quiet problem", { src: "fedprison" }); } catch (e) { r = null; }
    note("news", { t: tp.t, pct: r ? r.pct : 0 });
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from: "📈 Stocks", emoji: "📈", color: "#2e7d32", msg: `${tp.name} (${tp.t}) ${tp.sign > 0 ? SCHEME_LINES.marty.news.up : SCHEME_LINES.marty.news.down}`, thread: "📈 Stocks" }); } catch (e) { /* */ }
}
setInterval(tipTick, 5000);
on("boot", () => setTimeout(tipTick, 2000));

// ── outside: 🧮 Sal's cousin's books at Velvel's shack ──
/** What robbery's own wash would hand back at Sal's rate (its big-load taper included), for the row's label. */
const backOf = n => { try { const W = ctx.rob.debug && ctx.rob.debug.R && ctx.rob.debug.R.washed; if (W) return W(n, SCHEMES.sal.rate); } catch (e) { /* */ } return Math.floor(n * SCHEMES.sal.rate); };
const salOpen = () => live() && !!S.plans.sal && !S.informed.includes("sal") && !!(ctx.rob && ctx.rob.live) && (ctx.rob.hot | 0) > 0;
export async function salAct(D) {
    const n = ctx.rob.hot | 0, uses = R.salUses(S.sal.uses | 0, S.sal.at);      // (the books rest while she leaves them alone)
    if (n <= 0) return;
    const r = R.salWash(n, uses, roll("sal"));
    S.sal.uses = uses + 1; S.sal.at = Date.now(); saveSoon();
    if (r.ok) {
        const w = ctx.rob.wash(SCHEMES.sal.rate, "sal");
        r.back = w ? w.back | 0 : 0;                                   // (robbery's own wash: its big-load taper included)
        note("salWash", { n, back: r.back, risk: r.risk });
        if (D) await D.say("velvel", pick(SCHEME_LINES.sal.ok));
        return r;
    }
    ctx.rob.wash(0, "salFrozen");                                   // (frozen: the hot money's gone — robbery's own purse)
    try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([SCHEMES.sal.charge]); } catch (e) { /* no law */ }
    note("salCaught", { n, risk: r.risk });
    if (D) await D.say("velvel", SCHEME_LINES.sal.caught);
    return r;
}
on("boot", () => {
    const add = () => {
        if (!ctx.underworld || !ctx.underworld.velvelRow) return false;
        ctx.underworld.velvelRow({ id: "fpSal",
            label: () => (salOpen() ? SCHEME_LINES.sal.row(ctx.rob.hot | 0, backOf(ctx.rob.hot | 0), R.salRisk(R.salUses(S.sal.uses | 0, S.sal.at))) : null),
            act: D => salAct(D) });
        return true;
    };
    if (!add()) setTimeout(add, 0);
});
export const schemesDebug = { SFORCE, planned, salAct, salOpen, tipTick };
