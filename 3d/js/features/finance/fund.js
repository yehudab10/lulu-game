// features/finance/fund.js — 🏦 THE FUND (landing 3): Chutzpah Capital, from Junior to running one (Founder: "Lulu Kapital").
// The money is NPC investors' (SAVE.fund.aum — paper, never a coin of hers or a player's); its NAV follows the REAL tape of
// what she holds (rules.js › navOf over ctx.stocks.quote — guarded: without the market the NAV stands still). A shift is
// three of: THE MORNING MEETING (the boss wants "alpha": where does the money go this week — the books-backed pick, spread
// it, or all in on the hot one; the weights are set and the tape does the rest), AN INVESTOR across the desk (the NAV well
// under its high mark: one wants out — pay him, talk him round, or "it's tied up"; otherwise a new one wants in — the real
// numbers, the good months, or "we never lose"), THE QUARTERLY LETTER (once a quarter: honest, mush, or a lie — the first
// line on the drawn letter). Paid by careers (the band), never from the fund. The crooked versions (a Ponzi, the family's
// wash) are landing 5.
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { S as CS, K as CK, endShift, pushResult, INDOOR, payCareer } from "../careers/engine.js";
import { INVESTORS, FUND, FUND_NAME, L3, FALLBACK } from "./data.js";
import * as R from "./rules.js";
import { covered } from "./analyst.js";
import { offered, ponziWeek, ponziStart, washOffered, washRun } from "./crook.js";
import { L5 } from "./data.js";
import { walkIn, walkOut, seatHer, standHer, sheet, hideSheet, paper, line, stamp, act } from "./stage.js";

export const FD = { force: {}, stats: { meetings: 0, investors: 0, letters: 0, out: 0, in: 0 }, cur: null, log: [], SAVE: null };
export const bindFund = s => { FD.SAVE = s; };
const quote = t => { try { const q = ctx.stocks && ctx.stocks.quote ? ctx.stocks.quote(t) : null; return q ? q.price : 0; } catch (e) { return 0; } };
const F = () => FD.SAVE.fund;
/** The NAV now (and the high mark follows it up). */
export function nav() { const f = F(), n = R.navOf(f, quote); if (n > (f.hi || 0)) { f.hi = n; saveSoon(); } return n; }
const fundName = () => ((CS().roles.fund || { rank: 1 }).rank >= 5 ? FUND_NAME.mine : FUND_NAME.fund);
const boss = () => ((CS().roles.fund || { rank: 1 }).rank >= 5 ? "Lulu (in the mirror)" : FUND_NAME.boss);

function drawFund(x) {
    return (g, w, h) => {
        paper(g, w, h, fundName().toUpperCase(), "#3E2723");
        const f = F(), n = nav();
        line(g, "INVESTORS' MONEY", Math.round(f.aum).toLocaleString("en-US"), 84, w);
        line(g, "A SHARE (began at 100)", n.toFixed(2), 114, w, { color: n >= 100 ? "#2E7D32" : "#C62828" });
        line(g, "HIGHEST SO FAR", (f.hi || n).toFixed(2), 144, w);
        const ks = Object.keys(f.w || {});
        line(g, "HOLDING", ks.length ? ks.slice(0, 3).join(" · ") : "cash", 174, w, { hand: true });
        if (x && x.letter) {
            g.fillStyle = "#3E2723"; g.font = "800 13px Fredoka, Arial, sans-serif"; g.textAlign = "left"; g.fillText(L3.letterHead + ",", 14, 212);
            g.font = "700 12px 'Comic Sans MS', Fredoka, cursive"; g.fillStyle = "#5D4037";
            const words = x.letter.replace(/^\S+\s/, "").replace(/[‘’']/g, "").split(" ");
            let ln = "", y = 232;
            for (const wd of words) { if ((ln + " " + wd).length > 30) { g.fillText(ln, 14, y); y += 16; ln = wd; } else ln = ln ? ln + " " + wd : wd; }
            if (ln) g.fillText(ln, 14, y);
        }
        g.fillStyle = "#9E9E9E"; g.font = "700 9px Fredoka, Arial, sans-serif"; g.textAlign = "center"; g.fillText(L3.notAdvice, w / 2, h - 12);
        if (x && x.stamp) stamp(g, x.stamp, w / 2 + 16, 280, x.stampC || "#5D4037");
    };
}
const D0 = o => Object.assign({}, o, { emoji: "🏦", color: "#3E2723" });

/** THE MORNING MEETING → q. The books-backed pick is the covered company the books rate best (analyst.js). */
async function meeting(rt, o, f) {
    const cov = covered();
    let best = null, bestSc = -1e9;
    for (const c of cov) { let b = null, hst = []; try { b = ctx.corp.books(c.co); hst = ctx.corp.history ? ctx.corp.history(c.co, 7) : []; } catch (e) { /* */ } const sc = R.bookScore(b, hst); if (sc > bestSc) { bestSc = sc; best = c; } }
    let tks = []; try { tks = ctx.stocks && ctx.stocks.tickers ? ctx.stocks.tickers().map(x => x.t) : []; } catch (e) { tks = []; }
    if (!tks.length) tks = FALLBACK.map(x => x.t);
    const hot = tks.slice().sort((a, b) => { const qa = ctx.stocks && ctx.stocks.quote(a), qb = ctx.stocks && ctx.stocks.quote(b); return Math.abs((qb && qb.change) || 0) - Math.abs((qa && qa.change) || 0); })[0] || tks[0];
    const opts = [], keys = [];
    if (best) { opts.push(L3.meetOpts.pick(best.short, best.t)); keys.push("pick"); }
    opts.push(L3.meetOpts.spread); keys.push("spread");
    opts.push(L3.meetOpts.hot); keys.push("hot");
    if (washOffered()) { opts.push(L5.washOpt); keys.push("wash"); }
    sheet(drawFund());
    const n0 = nav();
    const qmap = { pick: "well", spread: "okay", hot: "bad" };
    const i = f ? keys.indexOf(Object.keys(qmap).find(k => qmap[k] === f && keys.includes(k)) || "spread") : await rt.choose(boss(), L3.meetAsk(boss(), n0.toFixed(2)), opts.concat(["Not now"]), D0(o));
    if (rt.disposed || i == null || i < 0 || i >= keys.length) return null;
    if (keys[i] === "wash") { await washRun(rt, D0(o)); return "bad"; }
    const k = keys[i], w = {};
    if (k === "pick") { w[best.t] = 0.6; const rest = tks.filter(x => x !== best.t); for (const t of rest) w[t] = 0.4 / rest.length; }
    else if (k === "spread") for (const t of tks) w[t] = 1 / tks.length;
    else w[hot] = 1;
    R.setWeights(F(), w, quote); saveSoon();
    sheet(drawFund({ stamp: k === "hot" ? "ALL IN" : "SET", stampC: k === "hot" ? "#C62828" : "#2E7D32" }));
    const q = qmap[k];
    act(rt.lulu, q === "bad" ? "shrug" : "nod");
    if (!f) await rt.say(boss(), L3.meetSay[q], D0(o));
    FD.stats.meetings++;
    emit("finance:fund", { a: "weights", k, w });
    return q;
}
/** AN INVESTOR across the desk: out (the NAV well under its high mark) or in. → q */
async function investor(rt, o, f, S, seed) {
    const n = nav(), out = R.wantsOut(F(), n) || FD.force.out;
    const who = INVESTORS[Math.floor(R.h01(`inv:${seed}`) * INVESTORS.length)];
    const rec = await walkIn(rt, "finInvestor", who.cast, who.name, who.colors, S);
    if (rt.disposed) return null;
    const D = Object.assign({}, o, { person: rec, emoji: "💼", color: "#3E2723" });
    try {
        sheet(drawFund());
        if (!f) await rt.say(who.name, out ? L3.redeemHi(who.name, n.toFixed(2)) : L3.pitchHi(who.name), D);
        if (rt.disposed) return null;
        const pz = out && offered("ponzi") && !FD.SAVE.ponzi;
        const opts = (out ? L3.redeemOpts : L3.pitchOpts).concat(pz ? [L5.ponziOpt] : []), qs = ["well", "okay", "bad"];
        const i = FD.force.ponzi && pz ? 3 : f ? qs.indexOf(f) : await rt.choose(who.name, out ? "What do you tell him?" : "What do you pitch?", opts.concat(["Not now"]), D);
        if (rt.disposed || i == null || i < 0 || i >= opts.length) return null;
        if (i === 3) { act(rec, "nod"); await ponziStart(rt, D); return "bad"; }
        const q = qs[i], fd = F();
        // the fund's paper moves (NPC money only)
        if (out) { if (i === 0) { fd.aum = Math.max(0, fd.aum - FUND.outflow); fd.out++; FD.stats.out++; } }
        else { fd.aum += Math.round(FUND.inflow * (i === 0 ? 0.5 : i === 1 ? 0.75 : 1.5)); fd.inv++; FD.stats.in++; }
        saveSoon();
        sheet(drawFund({ stamp: out ? (i === 0 ? "PAID OUT" : i === 1 ? "STAYED" : "TIED UP?") : "IN", stampC: q === "bad" ? "#C62828" : "#2E7D32" }));
        act(rec, q === "well" ? "nod" : q === "bad" ? "facepalm" : "shrug");
        if (!f) await rt.say(who.name, (out ? L3.redeemSay : L3.pitchSay)[i], D);
        FD.stats.investors++;
        emit("finance:fund", { a: out ? "redeem" : "pitch", q, who: who.id });
        return q;
    } finally { hideSheet(); walkOut(rt, rec, S); }
}
/** THE QUARTERLY LETTER (once a quarter — another quarter's letter is already out: a meeting instead). → q */
async function letter(rt, o, f) {
    const fd = F(), qk = R.quarterOf(Date.now());
    if (fd.q === qk && !FD.force.letter) return meeting(rt, o, f);
    const n = nav(), up = n >= 100;
    const opts = up ? L3.letterUp : L3.letterDown, qs = ["well", "okay", "bad"];
    sheet(drawFund({ letter: " " }));
    const i = f ? qs.indexOf(f) : await rt.choose("✍️ The letter", L3.letterAsk(n.toFixed(2)), opts.concat(["Not now"]), D0(o));
    if (rt.disposed || i == null || i < 0 || i >= 3) return null;
    fd.q = qk; saveSoon();
    sheet(drawFund({ letter: opts[i], stamp: i === 2 ? "!!" : "SENT", stampC: i === 2 ? "#C62828" : "#5D4037" }));
    if (!f) await rt.say(boss(), L3.letterSay[i], D0(o));
    FD.stats.letters++;
    emit("finance:fund", { a: "letter", q: qs[i], lie: i === 2 });
    // 🎁 A GOOD QUARTER, told straight: Mr. Kessler's bonus — the NAV's rise since the LAST letter (the real tape: it can as well
    //  fall), paid through careers' day (thin after a long one; ci/highlife hooks finance:bonus). A lying letter earns nothing.
    const base = fd.qn > 0 ? fd.qn : FUND.nav, gain = (n - base) / base;
    fd.qn = Math.round(n * 100) / 100; saveSoon();
    if (i === 0 && gain >= FUND.bonusFrom) {
        const pay = Math.min(FUND.bonusMax, Math.round(gain * FUND.bonusPer));
        const got = payCareer(pay, "finance:bonus").n;
        FD.stats.bonus = (FD.stats.bonus | 0) + got;
        if (!f) await rt.say(boss(), L3.bonusSay(got, Math.round(gain * 1000) / 10), D0(o));
        emit("finance:bonus", { n: got, from: "fund", gain });
    }
    return qs[i];
}

INDOOR.fund = async function fundShift(rt, r, o) {
    const sh = CS().shift;
    if (!sh || sh.role !== "fund") return;
    const S = o.S, f = FD.force.pick;
    rt.lock = true; CK.indoor = true;
    seatHer(rt, S.her);
    try {
        if ((CS().roles.fund || {}).rank >= 5 && !f) await rt.say(boss(), L3.runIt, D0(o));
        if (FD.SAVE.ponzi) { const r0 = await ponziWeek(rt, D0(o)); FD.log.push({ id: "ponzi", q: r0 }); if (r0 === "ended" && CS().shift !== sh) return; }
        while (sh.i < sh.calls.length && !rt.disposed && CS().shift === sh) {
            const c = sh.calls[sh.i];
            let q = null;
            try {
                const cid = FD.force.only || c.id;       // (tests: every call this kind)
                q = cid === "f_meet" ? await meeting(rt, o, f) : cid === "f_letter" ? await letter(rt, o, f) : await investor(rt, o, f, S, c.pick);
            } finally { hideSheet(); }
            if (rt.disposed) break;
            if (q !== "well" && q !== "okay" && q !== "bad") { await rt.say(o.name || r.home.who, r.L.early, o); break; }
            FD.log.push({ id: c.id, q }); if (FD.log.length > 30) FD.log.shift();
            pushResult(q);
        }
    } catch (e) { console.error("[finance] fund shift", e); }
    finally {
        rt.lock = false; CK.indoor = false;
        standHer(rt);
        const s2 = CS().shift;
        if (s2 && s2.role === "fund") endShift(s2.back ? "done" : "walked");
    }
};
export const fundDebug = { FD, nav };
