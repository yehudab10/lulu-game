// features/stocks/broker.js — 📈 MENDY GELBART, "your broker, not your adviser": retail investing for a beginner.
// The same conversation at ci/wallst's brokerage desk (desk(rt, who): any interiors room's rt.say / rt.choose) and from 📱
// (phone(): core/dialog). Three sentences, an account (practice to learn, or real coins — both offered to everyone), an order (safest
// first; a first press never spends — he says the price + his fee and asks again), opinions that are often wrong (seeded).
import { ctx } from "../../core/ctx.js";
import { say, choose } from "../../core/dialog.js";
import { BROKER, OPINION, WHY, LIST, DEEP, BOOKS } from "./data.js";
import { h01 } from "./rules.js";

const ST = { practice: true, FORCE: [] };       // which account the orders go to; FORCE = scripted picks for tests
const S = () => ctx.stocks, X0 = S;
const pick = async (rt, who, text, opts, o) => (ST.FORCE.length ? ST.FORCE.shift() : rt.choose(who, text, opts, o));
const fmt = n => (Math.round(n * 100) / 100).toFixed(2);
const pct = c => `${c >= 0 ? "+" : "−"}${Math.abs(c * 100).toFixed(1)}%`;

/** Today's opinion about a ticker (seeded by the day: the same all day, a coin flip in truth). */
export function opinion(t, day = new Date().toDateString()) {
    const row = LIST.find(r => r.t === t), up = h01(`op:${day}:${t}`) < 0.5, list = up ? OPINION.up : OPINION.down;
    return list[Math.floor(h01(`opl:${day}:${t}`) * list.length)].replace(/\{s\}/g, row ? row.short : t);
}

async function order(rt, who, o, side) {
    const acct = ST.practice, H = S().holdings(acct).rows;
    const list = side === "buy" ? LIST : LIST.filter(r => H.some(h => h.t === r.t));
    if (!list.length) { await rt.say(who, WHY.shares, o); return; }
    const labels = list.map(r => { const q = S().quote(r.t); return q.dead ? `${r.mark} ${r.short} · 💀 bankrupt` : `${r.mark} ${r.short} · ${fmt(side === "buy" ? q.ask : q.bid)} (${pct(q.change)}) · ${BOOKS[r.books] || ""}`; });
    const i = await pick(rt, who, side === "buy" ? "Which one? Prices are per share, today's move in brackets." : "Which one are we selling?", labels.concat(["Never mind"]), o);
    if (i == null || i < 0 || i >= list.length) return;
    const t = list[i].t, held = (H.find(h => h.t === t) || { n: 0 }).n;
    const sizes = side === "buy" ? [1, 10, 100] : [...new Set([1, Math.min(5, held), held])].filter(n => n >= 1 && n <= held);
    const j = await pick(rt, who, side === "buy" ? "How many? Start small. Small is how you learn without crying." : `You have ${held}. How many?`, sizes.map(n => `${n} share${n === 1 ? "" : "s"}${side === "sell" && n === held ? " (all)" : ""}`).concat(["Never mind"]), o);
    if (j == null || j < 0 || j >= sizes.length) return;
    const n = sizes[j], fn = side === "buy" ? S().buy : S().sell, dry = fn(t, n, { practice: acct, dry: true });
    if (!dry.ok) { await rt.say(who, WHY[dry.why] || WHY.closed, o); return; }
    if (dry.dead) { X0().sell(t, n, { practice: acct }); await rt.say(who, `${list[i].short} went bust. Those shares are wallpaper now. I threw them out for you. No charge. I'm not a monster.`, o); return; }
    const money = acct ? "practice coins" : "coins";
    const ask = side === "buy" ? `${n} ${list[i].short} at ${fmt(dry.price)} a share on average, plus my ${dry.fee} — that's ${dry.paid} ${money}. Sure?` : `${n} ${list[i].short} at ${fmt(dry.price)} a share on average, minus my ${dry.fee} — you get ${dry.paid} ${money}. Sure?`;
    if (dry.deep) await rt.say(who, DEEP[side].replace(/\{s\}/g, list[i].short), o);
    const k = await pick(rt, who, ask, [side === "buy" ? "✅ Yes, buy" : "✅ Yes, sell", "No, wait"], o);
    if (k !== 0) { await rt.say(who, "Smart. Waiting is free. Everything else, I charge for.", o); return; }
    const r = fn(t, n, { practice: acct });
    await rt.say(who, r.ok ? (side === "buy" ? `Done. You own ${n} ${list[i].short}. ${BROKER.notAdvice}` : `Sold. ${r.paid} ${money} back to you. Mazel tov, or not, depending.`) : (WHY[r.why] || WHY.closed), o);
}

/** The conversation (any rt with say(who, text, o) + choose(who, text, labels, o) → index). */
export async function desk(rt, who = BROKER.name) {
    const X = S();
    if (!X || !X.on) return;
    const o = { emoji: BROKER.emoji, color: BROKER.color };
    if (who && typeof who === "object") { o.person = who; who = who.name || BROKER.name; }      // (wallst hands over the man at the desk himself: he was called "[object Object]")
    const acc = X.accounts();
    if (!acc.practice && !acc.real) {
        await rt.say(who, BROKER.hello, o);
        await rt.say(who, BROKER.explain.join(" "), o);
        const opts = ["📝 A practice account (paper shares — to learn)", "🪙 A real account (coins)", "Not now"];
        const i = await pick(rt, who, "Practice or real? Practice is the same market with paper — a good way to learn. Real is real.", opts, o);
        if (i === 0) { X.account(true); ST.practice = true; await rt.say(who, "Done. A thousand practice coins. Lose them all — that's what they're for.", o); }
        else if (i === 1) { X.account(false); ST.practice = false; await rt.say(who, "A real account. Real coins. I'll be gentle. The market won't.", o); }
        else return;
    }
    for (let n = 0; n < 8; n++) {
        const op = X.open();
        if (!op.open) { await rt.say(who, op.line || BROKER.closed.night, o); return; }
        const a = X.accounts(), rows = [];
        rows.push({ l: "📈 Buy", run: () => order(rt, who, o, "buy") });
        if (X.holdings(ST.practice).rows.length) rows.push({ l: "📉 Sell", run: () => order(rt, who, o, "sell") });
        rows.push({ l: "🤔 What do you think?", run: async () => { const t = LIST[Math.floor(h01("pk:" + Date.now()) * LIST.length)].t; await rt.say(who, opinion(t), o); await rt.say(who, BROKER.notAdvice, o); } });
        if (ST.practice) rows.push({ l: a.real ? "🪙 Use my real account" : "🪙 Open a real account (coins)", run: async () => { if (!a.real) X.account(false); ST.practice = false; await rt.say(who, "Real coins now. Same market. Same me.", o); } });
        if (!ST.practice) rows.push({ l: "📝 Use my practice account", run: async () => { if (!a.practice) X.account(true); ST.practice = true; await rt.say(who, "Paper. Good. Paper never cried.", o); } });
        const i = await pick(rt, who, ST.practice ? "Practice account. What are we doing?" : "Real account. What are we doing?", rows.map(r => r.l).concat(["Not now"]), o);
        if (i == null || i < 0 || i >= rows.length) return;
        await rows[i].run();
    }
}
/** From 📱: the same conversation on the game's dialog box. */
export const phone = () => desk({ say, choose }, BROKER.name);
export { ST };
