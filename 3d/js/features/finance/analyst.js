// features/finance/analyst.js — 🔍 RESEARCH (landing 2): a shift is a report on a company the game REALLY has. Someone from
// the company walks in with the binder and sits across the desk; THE BOOKS are on the sheet (ctx.corp.books + history —
// the same numbers her office job and the mayor's contracts move); she asks them ONE question (a hint by the books), then
// writes BUY / HOLD / SELL in ink. Paid by how well the call reads the books (rules.js › fairRating / rateQ). The call is
// kept with the price that day (ctx.stocks.quote, guarded) and the REAL tape judges it a couple of played days later (the
// boss says right or wrong at her next shift — a fair tape, so being right later is mostly luck, and the boss says so too).
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { S as CS, K as CK, endShift, pushResult, INDOOR, addSp } from "../careers/engine.js";
import { VISIT, L2, RATE, FALLBACK } from "./data.js";
import * as R from "./rules.js";
import { offer } from "./crook.js";
import { L5 } from "./data.js";
import { walkIn, walkOut, seatHer, standHer, sheet, hideSheet, paper, line, stamp, act } from "./stage.js";

export const AN = { force: {}, stats: { reports: 0, well: 0, okay: 0, bad: 0, judged: 0, right: 0 }, cur: null, log: [], SAVE: null };
export const bindSave = s => { AN.SAVE = s; };

/** The companies she can cover: ctx.corp's companies that have a ticker (ctx.stocks) — guarded both ways. */
export function covered() {
    const out = [];
    let tk = [];
    try { tk = ctx.stocks && ctx.stocks.tickers ? ctx.stocks.tickers() : []; } catch (e) { tk = []; }
    if (!tk.length) tk = FALLBACK.map(x => ({ t: x.t, co: x.co, short: x.short, mark: x.mark }));
    for (const x of tk) {
        if (!x.co || !VISIT[x.co]) continue;
        let b = null; try { b = ctx.corp && ctx.corp.books ? ctx.corp.books(x.co) : null; } catch (e) { b = null; }
        if (!b) continue;
        out.push({ co: x.co, t: x.t, short: x.short, mark: x.mark });
    }
    return out;
}
const priceOf = t => { try { const q = ctx.stocks && ctx.stocks.quote ? ctx.stocks.quote(t) : null; return q ? q.price : 0; } catch (e) { return 0; } };

function drawBooks(c) {
    return (g, w, h) => {
        paper(g, w, h, L2.booksHead(c.t), "#4527A0");
        const b = c.books, f = n => Math.round(n).toLocaleString("en-US");
        line(g, "INCOME / DAY", f(b.income), 84, w);
        line(g, "COSTS / DAY", f(b.costs), 114, w);
        line(g, "LEFT OVER", f(b.income - b.costs), 144, w, { color: b.income >= b.costs ? "#2E7D32" : "#C62828" });
        line(g, "REPUTATION", `${Math.round(b.rep)} / 100`, 174, w);
        // the income line over the history (oldest first)
        const hs = c.hist || [], xs = hs.map(x => x.income || 0);
        if (xs.length >= 2) {
            const lo = Math.min(...xs), hi = Math.max(...xs), Y = v => 246 - (hi > lo ? (v - lo) / (hi - lo) : 0.5) * 44;
            g.strokeStyle = "#4527A0"; g.lineWidth = 3; g.beginPath();
            xs.forEach((v, i) => { const x = 18 + i / (xs.length - 1) * (w - 36); if (i) g.lineTo(x, Y(v)); else g.moveTo(x, Y(v)); });
            g.stroke();
            g.fillStyle = "#8D6E63"; g.font = "700 10px Fredoka, Arial, sans-serif"; g.textAlign = "left"; g.fillText(`INCOME, LAST ${xs.length} DAYS`, 14, 196);
        }
        if (c.heard) { g.fillStyle = "#5D4037"; g.font = "700 12px 'Comic Sans MS', Fredoka, cursive"; g.textAlign = "center"; g.fillText(c.heard, w / 2, 272); }
        g.fillStyle = "#9E9E9E"; g.font = "700 9px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.fillText(`${c.t} · PLAY MONEY · NOT ADVICE`, w / 2, h - 12);
        if (c.rate) stamp(g, L2.rates[c.rate].replace(/^\S+\s/, ""), w / 2 + 18, 230, c.rate === "buy" ? "#2E7D32" : c.rate === "sell" ? "#C62828" : "#5D4037");
    };
}
/** What the company's person says to her question — a hint from the books (never the answer in so many words). */
function answer(c, qi) {
    const b = c.books, margin = (b.income - b.costs) / Math.max(1, b.income), up = (c.hist && c.hist.length >= 2) ? (c.hist[c.hist.length - 1].income - c.hist[0].income) : 0;
    if (qi === 0) return up > 0 ? "Busy! Busier than last week. We bought a second coffee machine." : up < 0 ? "Quiet. Quieter than last week. The coffee machine has feelings about it." : "Same as always. Same coffee, same Tuesday.";
    if (qi === 1) return margin > 0.12 ? "Honestly? There's money left at the end of the month. We don't know what to do with it. We bought a plant." : margin < 0.03 ? "Where does it go? Out. Mostly out. Some of it comes back as invoices." : "In, out, a little left over. Like a good kugel: not much, but there.";
    return b.rep >= 65 ? "Worry? People like us. A man sent a fruit basket. To US." : b.rep < 45 ? "(A long pause.) …Have you read the Shmooze this week? Don't." : "The usual. A letter here, a complaint there. Nobody's picketing.";
}

/** One report → "well" | "okay" | "bad" | null. `pickCo` = the call's company (the call id). */
export async function report(rt, co, S, o = {}) {
    const f = AN.force.rate;
    const cov = covered(), x = cov.find(c => c.co === co) || cov[0];
    if (!x) return "okay";
    let books = null, hist = [];
    try { books = ctx.corp.books(x.co); hist = ctx.corp.history ? ctx.corp.history(x.co, 7) : []; } catch (e) { /* */ }
    if (!books) return "okay";
    const V = VISIT[x.co];
    const rec = await walkIn(rt, "finVisit", V.cast, V.who, V.colors, S);
    if (rt.disposed) return null;
    const D = Object.assign({}, o, { person: rec, emoji: x.mark || "🔍", color: "#4527A0" });
    const c = { co: x.co, t: x.t, short: x.short, books, hist, heard: "", rate: "" };
    AN.cur = c;
    try {
        act(rec, "wave");
        sheet(drawBooks(c));
        const qi = f ? 0 : await rt.choose(V.who, L2.askVisit(V.who.split(",")[0]), L2.visitQs.concat(["📝 Skip it — straight to the report"]), D);
        if (rt.disposed || qi == null || qi < 0) return null;
        if (qi < 3) { const a = answer(c, qi); act(rec, "gab"); if (!f) await rt.say(V.who, a, D); c.heard = `"${a.split(/[.!?]/)[0].slice(0, 34)}…"`; sheet(drawBooks(c)); }
        // 🎩 the visitor's tip (a shift only): "buy before it's out" — C's know() marks it for the Commission's tape check
        if (o.shift && !o.shift.tipped) { o.shift.tipped = 1; if (await offer(rt, "insider", V.who, L5.insiderAsk(V.who.split(",")[0]), L5.insiderOpts, D)) { try { if (ctx.stocks && ctx.stocks.know) ctx.stocks.know(x.t, "finance:tip"); } catch (e) { /* */ } } if (rt.disposed) return null; }
        const fair = R.fairRating(books, hist);
        const keys = ["buy", "hold", "sell"];
        let ri;
        if (f) ri = keys.findIndex(k => R.rateQ(k, fair) === f);
        else ri = await rt.choose("🔍 The report", L2.rateAsk, keys.map(k => L2.rates[k]).concat(["Not now"]), D);
        if (rt.disposed || ri == null || ri < 0 || ri >= 3) return null;
        c.rate = keys[ri]; sheet(drawBooks(c));
        const q = R.rateQ(c.rate, fair);
        act(rec, q === "well" ? "nod" : q === "bad" ? "facepalm" : "shrug");
        if (!f) await rt.say(V.who, q === "well" ? L2.rateWell : q === "okay" ? L2.rateOkay : L2.rateBad, D);
        // the call kept, with the price today: the tape judges it later
        const p = priceOf(x.t), sv = AN.SAVE;
        if (sv && p > 0) { sv.calls.push({ co: x.co, t: x.t, r: c.rate, p, d: R.dayIndex(Date.now()), at: Date.now(), done: false, right: false }); if (sv.calls.length > 12) sv.calls.shift(); saveSoon(); }
        AN.stats.reports++; AN.stats[q]++;
        AN.log.push({ co: x.co, r: c.rate, fair, q }); if (AN.log.length > 30) AN.log.shift();
        emit("finance:report", { co: x.co, t: x.t, rate: c.rate, fair, q });
        return q;
    } finally { hideSheet(); AN.cur = null; walkOut(rt, rec, S); }
}

/** The boss reads her old calls against the tape (≥ judgeDays played days old) → the lines to say. +1 service point a right one. */
export function judgeCalls(day = R.dayIndex(Date.now())) {
    const sv = AN.SAVE, out = [];
    if (!sv) return out;
    for (const c of sv.calls) {
        if (c.done || day - c.d < RATE.judgeDays) continue;
        const p1 = priceOf(c.t);
        if (!(p1 > 0)) continue;
        c.done = true; c.right = R.judge(c.r, c.p, p1);
        AN.stats.judged++; if (c.right) AN.stats.right++;
        const nm = (covered().find(x => x.co === c.co) || { short: c.co }).short;
        out.push(c.right ? L2.judgedRight(nm, L2.rates[c.r].replace(/^\S+\s/, "")) : L2.judgedWrong(nm, L2.rates[c.r].replace(/^\S+\s/, "")));
        if (c.right) try { addSp("analyst", 1); } catch (e) { /* */ }
    }
    if (out.length) saveSoon();
    return out;
}

INDOOR.analyst = async function analystShift(rt, r, o) {
    const sh = CS().shift;
    if (!sh || sh.role !== "analyst") return;
    const S = o.S;
    rt.lock = true; CK.indoor = true;
    seatHer(rt, S.her);
    try {
        for (const ln of judgeCalls()) { if (rt.disposed || AN.force.rate) break; await rt.say(o.name || "The boss", ln, o); }
        while (sh.i < sh.calls.length && !rt.disposed && CS().shift === sh) {
            const q = await report(rt, sh.calls[sh.i].id, S, Object.assign({}, o, { shift: sh }));
            if (rt.disposed) break;
            if (q !== "well" && q !== "okay" && q !== "bad") { await rt.say(o.name || r.home.who, r.L.early, o); break; }
            pushResult(q);
        }
    } catch (e) { console.error("[finance] analyst shift", e); }
    finally {
        rt.lock = false; CK.indoor = false;
        standHer(rt);
        const s2 = CS().shift;
        if (s2 && s2.role === "analyst") endShift(s2.back ? "done" : "walked");
    }
};
export const analystDebug = { AN };
