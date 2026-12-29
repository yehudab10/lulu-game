// features/ipo/road.js — 🔔 THE ROAD TO THE BELL, played through people (golden rule 14: a person, a price, a paper — never a
// menu gate). Each step is a conversation on ANY rt ({ say(who, line, o), choose(who, line, opts, o) → index }): an interiors
// room (ci/wallst's Fairness Commission counter + bench, the Exchange; her own shop's counter for the audit) or core/dialog.
// The relay decides every number (server/stocks.mjs): the books, the price, yes / no. Fees are sinks, paid on her phone
// before the step (a first press never spends: each fee is said with its price and asked).
import { ctx, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { IPO, WHO, LINES, TICKERS } from "./data.js";
import * as N from "./net.js";

export const RD = { S: null, force: {}, quiet: false, last: null };
const D = { emoji: "🪟", color: "#455A64" };
const say = (rt, who, line, o = {}) => (RD.quiet ? Promise.resolve() : rt.say(who, line, Object.assign({}, D, o)));
async function pick(rt, key, who, line, opts, o = {}) {
    const f = RD.force[key];
    if (f != null) { RD.last = { key, f }; return Array.isArray(f) ? f.shift() : f; }
    return rt.choose(who, line, opts, Object.assign({}, D, o));
}
const road = () => RD.S.road;
function pay(n) { if (wallet.coins < n) return false; return wallet.spend(n); }

/** Which of her shops (the relay's own list) — asked when there are several. */
async function whichShop(rt, who) {
    const mine = await N.shops();
    if (!mine.length) return null;
    if (mine.length === 1) return mine[0];
    const i = await pick(rt, "shop", who, "Which one?", mine.map(s => `${s.n || s.k} — ${s.id}`));
    return mine[i] || null;
}

/** WINDOW 3 — Inspector Gittel (the Fairness Commission's counter). */
export async function commission(rt) {
    const g = WHO.gittel, R = road();
    if (!await N.probe()) return say(rt, g, LINES.kNo.off);
    const m = await N.mine(true) || {};
    if (m.listing && m.listing.state && m.listing.state !== "delisted") return say(rt, g, LINES.gListed(m.listing.t));
    if (m.ban > 0 && !R.consultant) {
        await say(rt, g, LINES.gBanned);
        const fee = IPO.fees.consultant;
        const i = await pick(rt, "consult", LINES.consultant, LINES.consultAsk(fee), [`Pay Mr. Pinsky ${fee}`, "Walk away"], { emoji: "🕴️" });
        if (i === 0 && pay(fee)) { R.consultant = 1; emit("ipo:road", { step: "consultant" }); }
        return;
    }
    if (R.filed) {          // (that shop isn't hers any more: its papers are worth nothing, she starts again)
        const have = await N.shops(), id = x => String(x || "").replace(/^shop:/, "");
        if (have.length && !have.some(s => id(s.id) === id(R.ref))) for (const k of Object.keys(R)) delete R[k];
    }
    if (!R.filed) {
        await say(rt, g, LINES.gHello);
        const sh = await whichShop(rt, g);
        if (!sh) return say(rt, g, LINES.gNoShop);
        const i = await pick(rt, "file", g, LINES.gForm(IPO.fees.file), [`📝 File Form G-1 · ${IPO.fees.file} 💰`, "Not today"]);
        if (i !== 0 || !pay(IPO.fees.file)) return;
        Object.assign(R, { filed: Date.now(), ref: sh.id, kind: sh.k || "kugel" });
        emit("ipo:road", { step: "filed", ref: sh.id });
        await say(rt, g, LINES.gFiled);
    }
    if (!R.audit && !R.auditBooked) {          // (its own step: filed and paid, then called away before she had picked one)
        const j = await pick(rt, "auditor", g, LINES.gAuditor, [`Mr. Shpitzer · ${IPO.fees.audit} 💰`, `Yossi, the nephew · ${IPO.fees.friendly} 💰`]);
        R.friendly = j === 1 ? 1 : 0; R.auditBooked = 1;
        return;
    }
    if (!R.audit) return say(rt, g, LINES.gWait);
    if (!R.lawyer) return say(rt, g, LINES.gLawyer);
    return say(rt, g, LINES.gReady);
}

/** Reb Feivel Lichtig, Esq. — the prospectus (on the Commission's bench). */
export async function lawyer(rt) {
    const w = WHO.lawyer, R = road();
    if (!R.audit) return say(rt, w, "The audit first. I write about numbers; I don't make them up. Not for this fee.", { emoji: "⚖️" });
    if (R.lawyer) return say(rt, w, "Your paper is done. Now go to Kessler Brothers, at the Exchange.", { emoji: "⚖️" });
    if (!R.lawyerPaid) {          // (paid, then called away before the question: he doesn't charge twice)
        const i = await pick(rt, "lawyerPay", w, `${LINES.lHello} (${IPO.fees.lawyer})`, [`Hire him · ${IPO.fees.lawyer} 💰`, "Not now"], { emoji: "⚖️" });
        if (i !== 0 || !pay(IPO.fees.lawyer)) return;
        R.lawyerPaid = 1;
    }
    const j = await pick(rt, "risks", w, LINES.lHello, LINES.lOpts, { emoji: "⚖️" });
    R.lawyer = 1; R.risks = j === 1 ? "short" : "truth";
    emit("ipo:road", { step: "lawyer", risks: R.risks });
    return say(rt, w, j === 1 ? LINES.lShort : LINES.lTruth, { emoji: "⚖️" });
}

/** THE AUDIT — the auditor visits her shop (her counter, owner mode). */
export async function audit(rt, ref) {
    const R = road(), who = R.friendly ? WHO.nephew : WHO.auditor, o = { emoji: "🧮", color: "#5D4037" };
    if (!R.auditBooked || (ref && R.ref && ref !== R.ref)) return false;
    await say(rt, who, R.friendly ? LINES.aNephew : LINES.aHello, o);
    const fee = R.friendly ? IPO.fees.friendly : IPO.fees.audit;
    if (!R.auditPaid) {          // (paid, then called away before he was done: he goes on, he doesn't charge twice)
        const i = await pick(rt, "auditPay", who, `${fee} coins, before I open the binder.`, [`Pay ${fee}`, "Not now"], o);
        if (i !== 0 || !pay(fee)) return true;
        R.auditPaid = 1;
    }
    const b = await N.audit(R.ref);
    if (!b || !b.ok) { R.auditPaid = 0; wallet.add(fee); await say(rt, who, LINES.kNo[b && b.why] || LINES.kNo.offline, o); return true; }
    R.lastBooks = b;
    await say(rt, who, LINES.aSheet(b), Object.assign({ sheet: b }, o));
    if (!b.ready || b.M <= 0) R.auditPaid = 0;          // (that visit is done)
    if (!b.ready) return say(rt, who, LINES.aYoung(IPO.minAge), o).then(() => true);
    if (b.M <= 0) return say(rt, who, LINES.aEmpty, o).then(() => true);
    if (R.friendly) {
        const c = await pick(rt, "cook", who, LINES.aCook, LINES.aCookOpts, o);
        R.cook = c === 1 || c === 2 ? c : 0;
        if (R.cook) await say(rt, who, LINES.aCooked, o);
    }
    R.audit = { M: b.M, at: Date.now(), V: b.V, mult: b.mult };
    emit("ipo:road", { step: "audit", M: b.M, cook: R.cook | 0 });
    await say(rt, who, LINES.aDone(b.V, b.mult), o);
    return true;
}

/** Kessler Brothers at the Exchange: the underwriter, the roadshow, the lock-up, the ticker — and THE BELL. */
export async function kessler(rt) {
    const k = WHO.uw, R = road(), o = { emoji: "🔔", color: "#1B5E20" };
    if (!await N.probe()) return say(rt, k, LINES.kNo.off, o);
    if (!R.audit || !R.lawyer) return say(rt, k, LINES.kNotYet, o);
    await say(rt, k, LINES.kHello, o);
    const fi = await pick(rt, "f", k, LINES.kSell, LINES.kSellOpts(IPO.sells), o);
    R.f = IPO.sells[fi] || IPO.sells[1];
    const ru = await pick(rt, "rumour", k, LINES.kRumour, LINES.kRumourOpts, o);
    R.rumour = ru === 1 ? 1 : 0;
    await say(rt, k, LINES.kRoad, o);
    R.pitches = [];
    for (let n = 0; n < 3; n++) {
        const p = await pick(rt, "pitch" + n, WHO.funds[n], LINES.pitchQ[n], LINES.pitchOpts, { emoji: "💼", color: "#263238" });
        const key = ["modest", "honest", "hype"][p] || "honest";
        R.pitches.push(key);
        await say(rt, WHO.funds[n], LINES.pitchSaid[["modest", "honest", "hype"].indexOf(key)], { emoji: "💼" });
    }
    await say(rt, k, LINES.kLock, o);
    const words = (TICKERS[R.kind] || TICKERS.kugel).slice();
    const ti = await pick(rt, "ticker", k, LINES.kTicker, words, o);
    R.t = words[ti] || words[0];
    const go = await pick(rt, "bell", k, "Ready?", [LINES.kBell, "Not today"], o);
    if (go !== 0) return;
    const r = await N.list({ t: R.t, ref: R.ref, kind: "shop", f: R.f, pitches: R.pitches, cook: R.cook | 0, friendly: !!R.friendly, rumour: !!R.rumour, consultant: !!R.consultant });
    if (!r || !r.ok) return say(rt, k, LINES.kNo[r && r.why] || LINES.kNo.offline, o);
    const c = await N.collect();
    if (c && c.coins > 0) wallet.add(c.coins);
    RD.S.listed = { t: r.t, at: Date.now(), p: r.p, gross: r.gross, bell: r.bell, weeks: r.weeks, cook: R.cook | 0 };
    RD.S.road = { };                         // (the road is walked; the next listing starts at Window 3 again)
    emit("ipo:bell", { t: r.t, p: r.p });
    try { if (ctx.mp && ctx.mp.event) ctx.mp.event("ipobell", { t: r.t }); } catch (e) { /* friends hear it when they can */ }
    try { if (ctx.react && ctx.react.did) ctx.react.did("ipoListed", { flashy: 1 }, [], "street"); } catch (e) { /* */ }
    await say(rt, k, LINES.kRang(r), o);
    return r;
}
