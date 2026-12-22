// features/adspend/boss.js — 💼 THE AD BUDGET, decided in the meeting room (ctx.corp.addWork: director + CEO, corporate's own staging, seat and pay). Three ways: a
// sensible screen, the giant corner, or a claim nobody can prove (the company's ONE risk ledger). The books pay every day it's up; two days later
// the figures come in: income, name, her copy of the share price — and trading on what she knows is what it always was (stocks: `self`).
import { ctx, on } from "../../core/ctx.js";
import { saveNow } from "../../core/save.js";
import { BOSS, DAY, COMPANIES } from "./data.js";
import * as R from "./rules.js";
import * as AD from "./index.js";

const O = (t, q, say, x) => Object.assign({ t, q, say }, x || {});
const WHO = { aba: ["Mr. Gelt (the board)", "boss"], nebech: ["Mr. Plotkin (the board)", "boss"], shtark: ["Mrs. Shtark (the board)", "boss"], paving: ["the board", "boss"] };
const ASK = { aba: "Advertising. Everybody's on those screens. Even the seltzer. Do WE go up there? And don't say 'synergy'.", nebech: "The marketing budget. Last year we bought four hundred umbrellas. It didn't rain. What do we do this year?", shtark: "I own the building the screen hangs on. Explain to me why I should also RENT it.", paving: "My sons want us on the big screens. My sons also wanted a jet ski. You decide." };
const id = co => "ad_budget_" + co;
function wire() {
    const C = ctx.corp; if (!C || !C.addWork) return;
    for (const co of Object.keys(WHO)) if (C.company && C.company(co)) {
        const b = C.books(co).income, d = k => Math.round(b * BOSS[k].cost);
        C.addWork(co, 4, { id: id(co), kind: "boardroom", emoji: "📺", name: "The ad budget", at: "meetHer", who: WHO[co][0], staff: WHO[co][1], ask: ASK[co], opts: [
            O("📺 'One good screen, a clear picture, one line'", "well", "One screen. One line. I can say it to my mother and she'd understand it. Approved.", { fx: { costs: d("sensible") } }),
            O("🚫 'Not this quarter. Fix the phones first.'", "okay", "No screens. Hm. Everybody else is up there. But fine. The phones ARE broken.", {}),
            O("🌃 'The GIANT corner. Go big.'", "bad", "The giant corner! Do you know what that COSTS? …Do it. If it works I approved it. If not, you did.", { fx: { costs: d("splash") } }),
            O("🩺 'Nine out of ten doctors. We'll find the doctors later.'", "bad", "(Nobody writes 'which doctors?' in the minutes. Everybody thinks it.)", { crook: "cook" }),
        ] });
    }
}
on("boot", () => { try { if (AD.SWITCH_ON()) wire(); } catch (e) { console.warn("[adspend] boss", e); } });
/** What she decided goes up, and waits for its figures. */
on("corp:work", e => {
    if (!e || e.id !== id(e.co) || !AD.live()) return;
    const kind = e.q === "well" ? "sensible" : e.q === "bad" ? "splash" : null, c = COMPANIES.find(x => x.co === e.co); if (!kind || !c) return;
    const S = AD.S, T = AD.now(); (S.boss || (S.boss = [])).push({ co: e.co, kind, at: T, due: T + BOSS.days * DAY, seed: `${e.co}:${S.n}:${Math.floor(T / 1000)}` }); if (S.boss.length > 8) S.boss.shift();
    AD.buyFor(c.id, BOSS[kind].tier);
});
const LINE = { hit: n => `The figures are in from the screens. ${n} is up. The board clapped. One of them was asleep, but he clapped.`, flop: n => `The figures are in from the screens. People saw ${n}. That's all they did. They saw it.` };
export function bossTick() {
    const S = AD.S, T = AD.now(), due = (S.boss || []).filter(b => T >= b.due); if (!due.length || !ctx.corp) return 0;
    for (const b of due) {
        S.boss.splice(S.boss.indexOf(b), 1); const row = ctx.corp.company(b.co), bk = ctx.corp.books(b.co); if (!row || !bk) continue;
        const r = R.bossResult(b.kind, b.seed); ctx.corp.effect(b.co, { income: Math.round(bk.income * r.income), rep: r.rep }, "ad:" + r.kind);
        const c = COMPANIES.find(x => x.co === b.co); try { if (c && c.t && ctx.stocks && ctx.stocks.on) ctx.stocks.move(c.t, r.kind === "hit" ? 0.015 : -0.012, "the ad figures", { src: "adspend", self: r.kind === "hit" }); } catch (e) { /* */ }
        try { ctx.phone.text({ from: row.short, emoji: row.icon, color: row.colors.ink, msg: LINE[r.kind](row.short), thread: row.short, need: true, dur: 5 }); } catch (e) { /* */ }
    }
    saveNow(); return due.length;
}
