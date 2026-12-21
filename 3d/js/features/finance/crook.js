// features/finance/crook.js — 🎩 THE CROOKED SIDE (landing 5; golden rule 5 › Corruption may pay: a gamble, never a faucet).
// Every play is OFFERED inside real work by a person (the little voice at the broker's desk, Hershel's cousin, the visitor
// from the company, the suspect with the envelope, the fund's new money) and goes through ONE risk ledger (rules.js › take):
//   not found → "some" coins THROUGH careers' cap (payCareer) — the market's edge for a real trade on a tip is the market's;
//   found → WHO found it says so (FOUND), the clawback (never below 0), a strike in that job, law's charge on file (INSIDER
//   TRADING / MARKET MANIPULATION / SECURITIES FRAUD — registered here with their court lines — or careers' BRIBERY /
//   RACKETEERING (CARTOON)), a floor ban for the floor's plays, a subpoena letter in 📱, react's crooked deed, page one of
//   the Shmooze (react's group chat). Mr. Shmeer can lose the file — for a price, and he can be wearing a wire.
// THE PONZI (the fund, from Partner): NPC marks only (never a charity, a shul, a school or a child's account); it ALWAYS ends
// (rules.js › ponziEnds) — the doors chained, everything clawed back + a fine — unless she winds it down first (pays half back).
// THE FAMILY'S WASH: a member with hot money (ctx.rob.hot) runs it through the fund at a better rate than Velvel's — and the
// Bureau is interested. Every case and mark is an NPC; nothing here touches another player.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { S as CS, payCareer, strike } from "../careers/engine.js";
import { CHAT_EXTRA } from "../react/index.js";
import { SWITCH, CROOK, FOUND, L5 } from "./data.js";
import * as R from "./rules.js";

export const CR = { force: {}, stats: { takes: 0, caught: 0, paid: 0, claw: 0 }, log: [], SAVE: null };
export const bindCrook = s => { CR.SAVE = s; };
const now = () => Date.now();
const di = () => R.dayIndex(now());
/** Is this play offered to her now (the switch + her rank in the play's job)? */
export function offered(play) {
    const P = CROOK.plays[play];
    if (!SWITCH.crook || !P || !CR.SAVE) return false;
    const rec = CS().roles[P.role];
    return !!rec && rec.rank >= (CROOK.from[play] || 1);
}
/** The play's charge on file + its consequences when found. `D` = the dialog look, `rt` = the room (or null: a letter). */
async function found(rt, play, x, D) {
    const P = CROOK.plays[play], F = FOUND[P.found] || { who: "someone", line: "We know." };
    CR.stats.caught++; CR.stats.claw += x.claw;
    const S = CR.SAVE;
    if (rt && !rt.disposed && !CR.force.quiet) await rt.say(F.who, F.line, Object.assign({}, D, { person: null }));
    // Mr. Shmeer can lose the file (a price, a gamble — BRIBERY on top when it goes wrong)
    let charges = [P.charge];
    if (rt && !rt.disposed && SWITCH.crook) {
        const price = CROOK.shmeer.price;
        const i = CR.force.shmeer != null ? CR.force.shmeer : CR.force.quiet ? 1 : await rt.choose("Mr. Shmeer", L5.shmeerAsk(price), L5.shmeerOpts(price), Object.assign({}, D, { person: null, emoji: "🕴️", color: "#455A64" }));
        if (i === 0 && wallet.spend(price)) {
            const ok = (CR.force.shmeerRoll != null ? CR.force.shmeerRoll : R.h01(`shmeer:${di()}:${S.caught.length}`)) < R.shmeerOdds((S.caught.length | 0) * 2);
            S.n.shmeer = (S.n.shmeer | 0) + 1;
            if (ok) charges = []; else charges.push("BRIBERY");
            if (!CR.force.quiet && !rt.disposed) await rt.say("Mr. Shmeer", ok ? L5.shmeerOk : L5.shmeerBad, Object.assign({}, D, { person: null, emoji: "🕴️" }));
        }
    }
    // the clawback (never below 0)
    const back = Math.min(x.claw, wallet.coins);
    if (back > 0) wallet.spend(back);
    try { H.toast(L5.caught(F.who, back), "red", { prio: 3, key: "finCrook" }); } catch (e) { /* */ }
    // the job: a strike (3 = fired), the floor ban
    try { strike(P.role, P.strike, "finance:" + play); } catch (e) { /* */ }
    if (P.ban) S.ban = di() + P.ban;
    // law's charge on file (a hearing), react's crooked deed, the subpoena in 📱, page one
    if (charges.length && ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant(charges); } catch (e) { /* */ }
    try { if (ctx.react && ctx.react.did) ctx.react.did("financeCrooked", { crooked: 2 }, ["kvetchman"], "street"); } catch (e) { /* */ }
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "The Fairness Commission", emoji: "📜", color: "#B71C1C", msg: L5.subpoena(play), thread: "The Fairness Commission", dur: 5 }); } catch (e) { /* */ }
    S.n.caughtAt = di(); S.n.caughtPlay = Object.keys(CROOK.plays).indexOf(play);
    saveSoon();
    emit("finance:caught", { play, claw: x.claw, back, charges });
}
/** THE TAKE: → { paid, caught, claw }. opts.pay overrides the play's pay; opts.noPay = the money came from elsewhere (the market). */
export async function crooked(rt, play, D = {}, opts = {}) {
    const S = CR.SAVE;
    if (!S) return { paid: 0, caught: false, claw: 0 };
    const roll = CR.force.roll != null ? CR.force.roll : R.h01(`${play}:${(S.takes[play] || []).length}:${S.caught.length}:${di()}`);
    const x = R.take(S, play, now(), roll, opts.pay);
    CR.stats.takes++;
    CR.log.push({ play, caught: x.caught, paid: x.paid, claw: x.claw, odds: x.odds }); if (CR.log.length > 40) CR.log.shift();
    saveSoon();
    if (!x.caught) {
        let n = 0;
        if (!opts.noPay && x.paid > 0) n = payCareer(x.paid, "finance:" + play).n;
        CR.stats.paid += n;
        if (rt && !rt.disposed && !CR.force.quiet) await rt.say("🤫", L5.paid(n || x.paid), Object.assign({}, D, { person: null, emoji: "🤫", color: "#37474F" }));
        emit("finance:crook", { play, caught: false, paid: n });
        return Object.assign({}, x, { paid: n });
    }
    await found(rt, play, x, D);
    emit("finance:crook", { play, caught: true, claw: x.claw });
    return x;
}
/** An offer inside work: the person's ask + [honest, crooked] → true when she took the crooked road (and it ran). */
export async function offer(rt, play, who, ask, opts2, D) {
    if (!offered(play)) return false;
    const i = CR.force.take != null ? (CR.force.take ? 1 : 0) : await rt.choose(who, ask, opts2, D);
    if (rt.disposed || i !== 1) return false;
    await crooked(rt, play, D);
    return true;
}

// ── a REAL trade on a fresh tip (ctx.stocks' `knew` marks): the Commission's pattern check reads her tape ──
on("stocks:trade", e => {
    if (!e || e.practice || e.side !== "buy" || !CR.SAVE || !SWITCH.crook) return;
    const knew = e.knew || [];
    if (!knew.length) return;
    const edge = Math.max(1, Math.round((e.paid || 0) * CROOK.tape.edge));
    crooked(null, "insider", {}, { pay: edge, noPay: true }).catch(() => {});
});

// ── the court: the three charges with their own lines (law.addCharge; her tape read out in court) ──
on("boot", () => {
    const L = ctx.law;
    if (!L || !L.addCharge) return;
    L.addCharge({ key: "INSIDER TRADING", name: "INSIDER TRADING", weight: 2,
        cop: ["You bought the day before the news. The Fairness Commission would like a word. Several words.", "Your tape, ma'am. It has a very good nose for news."],
        lulu: ["It was a HUNCH!", "I read it in the stars. The stars are very well informed."],
        defense: "Your Honour, my client buys things all the time. Shoes. Kugel. Sometimes, by coincidence, a stock — the day before the news.",
        court: [
            { who: "BAILIFF", p: "bailiff", text: "Exhibit A: the defendant's tape. *unrolls it. It keeps going. It reaches the door.*" },
            { who: "PROSECUTOR", p: "prosecutor", text: "Tuesday, 3:58 p.m.: BUY. Wednesday, 9:00 a.m.: the news. Thursday: a new handbag. I rest my case on the handbag." },
            { who: "JUDGE", p: "judge", text: "Play money or not, the court does not like a crystal ball. Order." },
        ] });
    L.addCharge({ key: "MARKET MANIPULATION", name: "MARKET MANIPULATION", weight: 2,
        cop: ["'To the moon'? You're going to the precinct.", "KVETCH screenshots. Forty of them. Your rocket emoji is in every one."],
        lulu: ["It was a figure of speech!", "Everybody posts rockets!"],
        defense: "Your Honour, my client merely expressed enthusiasm. Loudly. Then sold. Quietly.",
        court: [
            { who: "BAILIFF", p: "bailiff", text: "Exhibit A: a post. 'TO THE MOON 🚀🚀🚀'. Exhibit B: the sell order, thirty-eight minutes later." },
            { who: "PROSECUTOR", p: "prosecutor", text: "The moon, your honour, is 384,000 kilometres away. The stock went 2 % and came back. She did not." },
            { who: "JUDGE", p: "judge", text: "Three rockets. In MY court. Order." },
        ] });
    L.addCharge({ key: "SECURITIES FRAUD", name: "SECURITIES FRAUD", weight: 3,
        cop: ["The fund that paid itself. You're coming with me. Bring the folding chair guy, he's a witness.", "Nine trades, one client, nine commissions. Let's go."],
        lulu: ["The new money WAS for the old money! That's… circular!", "I was being THOROUGH."],
        defense: "Your Honour, my client's fund returned money to every investor. Some of them were the same money. That's efficiency.",
        court: [
            { who: "BAILIFF", p: "bailiff", text: "The court calls… everyone outside the chained doors. *the gallery fills. Someone brought sandwiches.*" },
            { who: "PROSECUTOR", p: "prosecutor", text: "Her tape, read out: 'new money in — old money out — new money in.' It's not a fund, your honour. It's a revolving door." },
            { who: "JUDGE", p: "judge", text: "The court will now pay the court with the court's money. No. Order." },
        ] });
});

// ── page one of the Shmooze (react's group chat), the week she was found out ──
export function chatFin(day) {
    const S = CR.SAVE;
    if (!S || !SWITCH.crook || !S.n.caughtAt || di() - S.n.caughtAt > 7) return [];
    const play = Object.keys(CROOK.plays)[S.n.caughtPlay | 0];
    return [{ day: Math.max(0, day | 0), who: "kvetchman", text: L5.pageOne(play), paper: true }];
}
CHAT_EXTRA.push(chatFin);
export const crookDebug = { CR };

// ── THE PONZI's week (a fund shift opens with it while one is running) → "ended" | "kept" | "wound" | null ──
export async function ponziWeek(rt, D) {
    const S = CR.SAVE, pz = S && S.ponzi;
    if (!pz) return null;
    const roll = CR.force.ponziEnd != null ? CR.force.ponziEnd : R.h01(`ponzi:${pz.at}:${pz.n}`);
    if (pz.n > 0 && R.ponziEnds(pz.n, roll)) {
        // the new money ran out: the doors chained, everything back + a fine
        const claw = Math.max(CROOK.min, Math.round(CROOK.claw * pz.took)) + CROOK.ponzi.fine;
        S.ponzi = null; S.heat.ponzi = { h: 0, d: di() }; S.takes.ponzi = [];
        S.caught.push([now(), "ponzi", claw]); if (S.caught.length > 20) S.caught.shift();
        CR.log.push({ play: "ponzi", caught: true, paid: 0, claw }); saveSoon();
        await found(rt, "ponzi", { claw }, D);
        emit("finance:crook", { play: "ponzi", caught: true, claw, ended: true });
        return "ended";
    }
    const i = CR.force.ponziKeep != null ? (CR.force.ponziKeep ? 0 : 1) : await rt.choose("🔁 The fund", L5.ponziAsk, L5.ponziOpts, D);
    if (rt.disposed) return null;
    if (i === 1) {
        const back = Math.min(wallet.coins, Math.round(pz.took * CROOK.ponzi.windDown));
        if (back > 0) wallet.spend(back);
        S.ponzi = null; saveSoon();
        if (!CR.force.quiet) await rt.say("🔁 The fund", L5.ponziWound(back), D);
        emit("finance:crook", { play: "ponzi", wound: back });
        return "wound";
    }
    const x = await crooked(rt, "ponzi", D);
    if (S.ponzi && !x.caught) { S.ponzi.n++; S.ponzi.took += x.paid; } else S.ponzi = null;
    saveSoon();
    return x.caught ? "ended" : "kept";
}
/** Start one (at a redemption: "pay him with the new investors' money"). */
export async function ponziStart(rt, D) {
    const S = CR.SAVE;
    if (!S || S.ponzi) return null;
    S.ponzi = { n: 0, took: 0, at: now() };
    const x = await crooked(rt, "ponzi", D);
    if (x.caught) S.ponzi = null; else { S.ponzi.n = 1; S.ponzi.took = x.paid; if (!CR.force.quiet && !rt.disposed) await rt.say("🔁 The fund", L5.ponziKeep, D); }
    saveSoon();
    return x;
}
/** THE FAMILY'S WASH through the fund: is it on offer (a member, hot money in her purse)? */
export function washOffered() {
    if (!offered("wash")) return false;
    try { const fam = ctx.careers && ctx.careers.family; return !!(fam && fam.member && fam.member() && ctx.rob && (ctx.rob.hot | 0) > 0); } catch (e) { return false; }
}
export async function washRun(rt, D) {
    let r = { back: 0 };
    try { r = ctx.rob.wash(CROOK.plays.wash.rate, "fund"); } catch (e) { /* */ }
    if (!CR.force.quiet && !rt.disposed) await rt.say("🧺 The fund", L5.washSay(r.back | 0), D);
    // (the edge over Velvel's rate is the take; the Bureau's interest is the risk)
    return crooked(rt, "wash", D, { pay: Math.round((r.n | 0) * 0.1), noPay: true });
}
