// features/casino/slots.js — 🎰 A SLOT MACHINE: ✋ at a bank → a card with three reels (one card for touch, pad and
// keys: ➖ / ➕ the bet, 🎰 SPIN, ○ / B / Esc leaves). A spin = purse.wager (the bet leaves the wallet first, the outcome
// is drawn after) → the reels roll on the game clock (they stop one by one) → collect (the win into the wallet). The
// joke "responsible gaming" notice shows INSIDE the card (no extra pop-up). A jackpot (≥ 100 × the bet) rings the bell
// for everyone in the casino (one small event — ctx.mp.event "cjack").
import { ctx, css, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { MACHINES, TUNE, LINES } from "./data.js";
import { spin, payOf, table } from "./odds.js";
import { wager, collect, warnDue } from "./purse.js";

css("casino-slots", `
#screenCard.cz-card { width: min(560px, 100%); padding: 10px 14px 8px; background: #1A0E2E; color: #F3E5F5; border: 3px solid #E0B23A; }
.cz-head { font-weight: 700; font-size: 18px; color: #FFD54F; text-align: center; margin-bottom: 2px; }
.cz-blurb { font-size: 12px; text-align: center; opacity: .8; margin-bottom: 6px; }
.cz-reels { display: flex; justify-content: center; gap: 8px; margin: 4px 0 6px; }
.cz-reels span { width: 76px; height: 76px; border-radius: 12px; background: #FFF8E1; display: flex; align-items: center; justify-content: center;
  font-size: 46px; box-shadow: inset 0 -6px 0 rgba(0,0,0,.15), 0 0 0 3px var(--cz-c, #E0B23A); }
.cz-reels span.rolling { filter: blur(1.2px); }
.cz-reels.win span { animation: cz-pop .5s ease 2; }
@keyframes cz-pop { 50% { transform: scale(1.12); } }
.cz-pay { display: flex; flex-wrap: wrap; justify-content: center; gap: 3px 10px; font-size: 12px; opacity: .9; }
.cz-pay b { color: #FFD54F; }
.cz-msg { min-height: 20px; text-align: center; font-weight: 700; font-size: 15px; margin: 5px 0 2px; color: #FFD54F; }
.cz-warn { background: #FFF59D; color: #3E2723; border-radius: 10px; padding: 6px 10px; font-size: 13px; margin: 4px 0; }
.cz-warn:empty { display: none; }
.cz-bet { text-align: center; font-size: 14px; }
.cz-bet b { color: #FFD54F; font-size: 16px; }
#screenCard.cz-card .menu { flex-direction: row; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
#screenCard.cz-card .menu .btn { width: auto; flex: 0 1 auto; padding: 8px 14px; }
#screenCard.cz-card .menu .btn.cz-spin { min-width: 150px; flex: 1 1 150px; max-width: 220px; }
.cz-reels span.blank { color: #BCAAA4; font-weight: 700; }
@media (max-height: 460px) { #screenCard.cz-card { padding: 6px 10px 5px; } .cz-reels span { width: 60px; height: 60px; font-size: 36px; } .cz-blurb { display: none; }
  .cz-pay { font-size: 11px; } .cz-msg { margin: 2px 0; } #screenCard.cz-card .menu { margin-top: 4px; } #screenCard.cz-card .menu .btn { padding: 5px 12px; font-size: 14px; } }
body.tv #screenCard.cz-card { width: min(780px, 100%); } body.tv .cz-reels span { width: 120px; height: 120px; font-size: 74px; } body.tv .cz-head { font-size: 28px; }
body.tv .cz-pay, body.tv .cz-bet { font-size: 20px; } body.tv .cz-msg { font-size: 22px; }
`);

const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
/** The machine she's at: { id, m, bet, r (the spin in flight), t, stopAt[], shown[], done, msg, warn } */
export const SL = { cur: null, lastBet: 5, force: null };

function html(id) {
    const m = MACHINES[id];
    const pays = table(m).slice(0, 6).map(p => `<span>${p.syms} <b>×${p.x}</b></span>`).join("");
    return `<div class="cz" style="--cz-c:${m.color}"><div class="cz-head">${m.emoji} ${m.name}</div><div class="cz-blurb">${m.blurb}</div>
<div class="cz-reels"><span>${m.syms[5]}</span><span>${m.syms[5]}</span><span>${m.syms[5]}</span></div>
<div class="cz-pay">${pays}</div><div class="cz-msg"></div><div class="cz-warn"></div><div class="cz-bet"></div></div>`;
}
function paint() {
    const c = SL.cur; if (!c || !H.screenOpen()) return;
    const card = H.screenCard(), m = c.m;
    const reels = card.querySelectorAll(".cz-reels span");
    reels.forEach((e, i) => { const k = c.shown[i], blank = k === m.syms.length - 1; e.textContent = blank ? "—" : m.syms[k]; e.classList.toggle("blank", blank); e.classList.toggle("rolling", !!c.r && !c.stopped[i]); });
    const msg = card.querySelector(".cz-msg"); if (msg) msg.textContent = c.msg || "";
    const w = card.querySelector(".cz-warn"); if (w) w.textContent = c.warn || "";
    const bet = card.querySelector(".cz-bet"); if (bet) bet.innerHTML = `Bet <b>${c.bet}</b> · You have <b>${fmt(wallet.coins)}</b> 💰`;
    const sp = card.querySelector(".cz-spin"); if (sp) sp.innerHTML = c.r ? "🎰 …" : `🎰 Spin · ${c.bet}`;
    card.querySelector(".cz-reels").classList.toggle("win", !c.r && c.lastWin > 0);
}
function setBet(d) {
    const c = SL.cur; if (!c || c.r) return;
    const B = TUNE.bets, i = Math.max(0, B.indexOf(c.bet));
    c.bet = B[Math.max(0, Math.min(B.length - 1, i + d))];
    SL.lastBet = c.bet; c.msg = ""; tone(600 + d * 80, 0.04, "square", 0.03);
    paint();
}
/** One spin (the button / tests). → the result, or null (can't cover the bet / one in flight). */
export function doSpin() {
    const c = SL.cur; if (!c || c.r) return null;
    const m = c.m;
    const r = wager(c.bet, () => { const reels = SL.force ? SL.force.slice() : spin(m); return { reels, win: c.bet * payOf(m, reels) }; }, "slots:" + c.id);
    if (!r) { c.msg = wallet.coins > 0 ? `Not enough for ${c.bet} — try a smaller bet.` : LINES.broke; tone(180, 0.1, "square", 0.04); paint(); return null; }
    c.r = r; c.t = 0; c.stopped = [false, false, false]; c.msg = ""; c.lastWin = 0;
    c.stopAt = [TUNE.spin, TUNE.spin + 0.3, TUNE.spin + 0.6];
    tone(300, 0.08, "triangle", 0.05, 500);
    paint();
    return r;
}
function settle(rt) {
    const c = SL.cur, r = c.r;
    collect(r);
    c.r = null; c.lastWin = r.win;
    if (r.win > 0) {
        c.msg = r.win >= c.bet * TUNE.jackpotX ? LINES.jackpot(fmt(r.win), c.m.name) : pick(LINES.win(fmt(r.win)));
        for (let i = 0; i < 3; i++) tone(660 + i * 220, 0.12, "triangle", 0.08, 0, i * 0.1);
        if (rt && rt.burst) rt.burst({ x: rt.lulu.obj.position.x, y: 1.8, z: rt.lulu.obj.position.z }, ["#FFD54F", "#FFFFFF", c.m.color], r.win >= c.bet * 10 ? 24 : 10, 2.2, 0.06);
        if (r.win >= c.bet * TUNE.jackpotX) {
            emit("casino:jackpot", { machine: c.id, win: r.win });
            try { if (ctx.mp && ctx.mp.event) ctx.mp.event("cjack", { m: c.id }); } catch (e) { /* offline */ }
        }
    } else { c.msg = pick(LINES.lose); tone(220, 0.12, "sine", 0.04, 160); }
    if (warnDue()) { c.warn = pick(LINES.warn); emit("casino:warn", {}); }
    paint();
}

/** Sit down at machine `id` (rt: the casino room). Resolves when she gets up. */
export async function playSlots(rt, id) {
    const m = MACHINES[id]; if (!m) return;
    SL.cur = { id, m, bet: TUNE.bets.includes(SL.lastBet) ? SL.lastBet : 5, r: null, t: 0, stopAt: [], stopped: [true, true, true], shown: [5, 5, 5], msg: "", warn: "", lastWin: 0, done: false };
    const c = SL.cur;
    H.showScreen(html(id), [
        { label: "➖ Bet less", cls: "secondary", action: () => setBet(-1) },
        { label: `🎰 Spin · ${c.bet}`, cls: "primary cz-spin", id: "czSpin", action: () => doSpin() },
        { label: "➕ Bet more", cls: "secondary", action: () => setBet(1) },
        { label: `Get up ${glyph("back")}`, cls: "secondary", action: () => { c.done = true; } },
    ], { onBack: () => { c.done = true; }, cls: "cz-card", focus: "czSpin" });
    paint();
    emit("casino:sit", { machine: id });
    await rt.runMode({
        update(r2, dt, P) {
            if (!H.screenOpen() || !H.screenCard().querySelector(".cz")) c.done = true;
            if (c.r) {
                c.t += dt;
                for (let i = 0; i < 3; i++) {
                    if (c.stopped[i]) continue;
                    if (c.t >= c.stopAt[i]) { c.stopped[i] = true; c.shown[i] = c.r.reels[i]; tone(420 + i * 40, 0.05, "square", 0.05); }
                    else if (Math.floor(c.t * 16) !== Math.floor((c.t - dt) * 16)) c.shown[i] = Math.floor(Math.random() * m.syms.length);
                }
                paint();
                if (c.stopped.every(Boolean)) settle(r2);
            } else if (!c.done) H.menuInput(P);
            if (r2.leaving) c.done = true;
            return c.done && !c.r;
        },
        stop() { if (c.r) { collect(c.r); c.r = null; } if (H.screenOpen() && H.screenCard().querySelector(".cz")) H.hideScreen(); },
    });
    if (c.r) { collect(c.r); c.r = null; }          // (left mid-spin: the outcome stands, the win is paid)
    if (H.screenOpen() && H.screenCard().querySelector(".cz")) H.hideScreen();
    SL.cur = null;
}
export const slotsDebug = { SL, doSpin, setBet, paint };
