// features/casino/blackjack.js — 🃏 BLACKJACK at Dovi's table: ✋ at the table → a card (touch / pad / keys): pick the
// bet → DEAL (the bet leaves the wallet first — purse.take) → HIT / STAND / DOUBLE → Dovi turns her second card and draws to
// 17 → the hand is settled (purse.give) and paid when it shows (purse.collect). The rules + the exact house edge: odds.js.
// Every card is drawn fresh from the crypto RNG when it is dealt; the dealer's second card only after Lulu is done (no hole
// card — so a 💾 save code made mid-hand holds nothing to peek at). The hand in progress is saved (S.hand: her cards, the
// dealer's up card, the bet): a reload mid-hand finishes it as a STAND at the next boot and pays what it pays — the
// outcome can't be re-rolled, the bet can't be taken back.
import { ctx, css, emit } from "../../core/ctx.js";
import { wallet, saveNow } from "../../core/save.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { BJ, LINES, CAST } from "./data.js";
import { card, handValue, dealerPlay, bjPayout } from "./odds.js";
import { S, take, give, collect, warnDue, BOOT } from "./purse.js";

css("casino-bj", `
#screenCard.bj-card { width: min(600px, 100%); padding: 10px 14px 8px; background: #0E3B22; color: #F1F8E9; border: 3px solid #E0B23A; }
.bj-head { font-weight: 700; font-size: 17px; color: #FFD54F; text-align: center; }
.bj-row { display: flex; align-items: center; gap: 10px; margin: 6px 0; min-height: 70px; }
.bj-who { width: 70px; font-size: 13px; font-weight: 700; text-align: right; opacity: .9; }
.bj-who b { display: block; font-size: 20px; color: #FFD54F; }
.bj-cards { display: flex; gap: 5px; flex-wrap: wrap; }
.bj-c { width: 46px; height: 66px; border-radius: 7px; background: #FFFDF5; color: #212121; display: flex; flex-direction: column;
  align-items: center; justify-content: center; font-weight: 800; font-size: 20px; line-height: 1; box-shadow: 0 2px 0 rgba(0,0,0,.35); }
.bj-c i { font-style: normal; font-size: 22px; }
.bj-c.red { color: #C62828; }
.bj-c.back { background: repeating-linear-gradient(45deg, #6A1B9A 0 6px, #4A148C 6px 12px); border: 3px solid #FFFDF5; }
.bj-msg { min-height: 20px; text-align: center; font-weight: 700; font-size: 15px; color: #FFD54F; margin: 2px 0; }
.bj-bet { text-align: center; font-size: 14px; } .bj-bet b { color: #FFD54F; font-size: 16px; }
.bj-rules { text-align: center; font-size: 11px; opacity: .75; }
#screenCard.bj-card .menu { flex-direction: row; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
#screenCard.bj-card .menu .btn { width: auto; flex: 0 1 auto; padding: 8px 14px; }
#screenCard.bj-card .menu .btn.bj-main { min-width: 140px; flex: 1 1 140px; max-width: 220px; }
@media (max-height: 460px) { #screenCard.bj-card { padding: 6px 10px 5px; } .bj-row { min-height: 54px; margin: 3px 0; } .bj-c { width: 36px; height: 52px; font-size: 16px; }
  .bj-c i { font-size: 17px; } .bj-rules { display: none; } #screenCard.bj-card .menu { margin-top: 4px; } #screenCard.bj-card .menu .btn { padding: 5px 12px; font-size: 14px; } }
body.tv #screenCard.bj-card { width: min(820px, 100%); } body.tv .bj-c { width: 70px; height: 100px; font-size: 30px; } body.tv .bj-c i { font-size: 34px; }
body.tv .bj-msg, body.tv .bj-bet { font-size: 22px; } body.tv .bj-head { font-size: 26px; }
`);

const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
const RANK = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], SUIT = ["♠", "♥", "♦", "♣"];
/** The table she's at: { bet, phase: "bet" | "deal" | "play" | "dealer" | "done", p, d, dbl, q (cards still to show), t, msg, warn, r } */
export const BJT = { cur: null, lastBet: 10, force: null };
/** Tests: a list of ranks dealt in order (player, dealer up, player, then hits / the dealer's) instead of the RNG. */
const draw = () => (BJT.force && BJT.force.length ? { r: BJT.force.shift(), s: 0 } : card());

function cardHtml(c, hidden) {
    if (hidden) return `<span class="bj-c back"></span>`;
    return `<span class="bj-c${c.s === 1 || c.s === 2 ? " red" : ""}">${RANK[c.r]}<i>${SUIT[c.s]}</i></span>`;
}
function html() {
    return `<div class="bj"><div class="bj-head">🃏 ${BJ.name} · ${CAST.dealer.full}</div>
<div class="bj-row"><div class="bj-who">${CAST.dealer.name}<b class="bj-dv"></b></div><div class="bj-cards bj-d"></div></div>
<div class="bj-row"><div class="bj-who">You<b class="bj-pv"></b></div><div class="bj-cards bj-p"></div></div>
<div class="bj-msg"></div><div class="cz-warn"></div><div class="bj-bet"></div>
<div class="bj-rules">Blackjack pays 3 : 2 · dealer stands on 17 · double on any two cards</div></div>`;
}
function buttons() {
    const c = BJT.cur;
    if (c.phase === "play") {
        const out = [
            { label: "👆 Hit", cls: "secondary bj-main", id: "bjHit", action: () => act("hit") },
            { label: "✋ Stand", cls: "primary bj-main", id: "bjStand", action: () => act("stand") },
        ];
        if (c.p.length === 2 && wallet.coins >= c.bet) out.push({ label: `✌️ Double · ${c.bet}`, cls: "secondary", id: "bjDouble", action: () => act("double") });
        return [out, "bjStand"];
    }
    return [[
        { label: "➖ Bet less", cls: "secondary", action: () => setBet(-1) },
        { label: `🃏 Deal · ${c.bet}`, cls: "primary bj-main", id: "bjDeal", action: () => deal() },
        { label: "➕ Bet more", cls: "secondary", action: () => setBet(1) },
        { label: `Get up ${glyph("back")}`, cls: "secondary", action: () => { c.done = true; } },
    ], "bjDeal"];
}
function show() {
    const c = BJT.cur;
    const [b, focus] = buttons();
    c.btnKey = c.phase === "play" ? `play${c.p.length}` : "bet";
    H.showScreen(html(), b, { onBack: () => back(), cls: "bj-card", focus });
    paint();
}
function back() {
    const c = BJT.cur; if (!c) return;
    if (c.phase === "bet" || c.phase === "done") { c.done = true; return; }
    c.msg = LINES.bj.midHand; paint();
}
function paint() {
    const c = BJT.cur; if (!c || !H.screenOpen()) return;
    const card_ = H.screenCard();
    if (!card_.querySelector(".bj")) return;
    const shownP = c.p.slice(0, c.p.length - c.q.filter(x => x.who === "p").length);
    const shownD = c.d.slice(0, c.d.length - c.q.filter(x => x.who === "d").length);
    const dHidden = c.phase === "deal" || c.phase === "play";
    card_.querySelector(".bj-p").innerHTML = shownP.map(x => cardHtml(x)).join("");
    card_.querySelector(".bj-d").innerHTML = shownD.map(x => cardHtml(x)).join("") + (dHidden && shownD.length === 1 ? cardHtml(null, true) : "");
    card_.querySelector(".bj-pv").textContent = shownP.length ? handValue(shownP).total : "";
    card_.querySelector(".bj-dv").textContent = shownD.length ? handValue(shownD).total : "";
    card_.querySelector(".bj-msg").textContent = c.msg || "";
    card_.querySelector(".cz-warn").textContent = c.warn || "";
    card_.querySelector(".bj-bet").innerHTML = `Bet <b>${c.bet}${c.dbl ? " × 2" : ""}</b> · You have <b>${fmt(wallet.coins)}</b> 💰`;
    const dl = card_.querySelector("#bjDeal"); if (dl) dl.innerHTML = `🃏 Deal · ${c.bet}`;
}
function setBet(d) {
    const c = BJT.cur; if (!c || (c.phase !== "bet" && c.phase !== "done")) return;
    const B = BJ.bets, i = Math.max(0, B.indexOf(c.bet));
    c.bet = B[Math.max(0, Math.min(B.length - 1, i + d))];
    BJT.lastBet = c.bet; c.msg = ""; tone(600 + d * 80, 0.04, "square", 0.03);
    paint();
}
const saveHand = () => { const c = BJT.cur; S.hand = c && (c.phase === "deal" || c.phase === "play") ? { bet: c.bet, p: c.p, d: c.d.slice(0, 1), dbl: !!c.dbl } : null; saveNow(); };
function queue(who, n = 1) { const c = BJT.cur; for (let i = 0; i < n; i++) { const x = draw(); (who === "p" ? c.p : c.d).push(x); c.q.push({ who, x }); } }

/** DEAL: the bet is taken, then the cards. → false (can't cover it / not now). */
export function deal() {
    const c = BJT.cur; if (!c || (c.phase !== "bet" && c.phase !== "done")) return false;
    if (!take(c.bet, "blackjack")) { c.msg = wallet.coins > 0 ? `Not enough for ${c.bet} — try a smaller bet.` : LINES.broke; tone(180, 0.1, "square", 0.04); paint(); return false; }
    c.p = []; c.d = []; c.q = []; c.dbl = false; c.msg = ""; c.r = null; c.t = 0; c.phase = "deal";
    queue("p"); queue("d"); queue("p");
    saveHand();
    show();
    emit("casino:deal", { bet: c.bet });
    return true;
}
/** HIT / STAND / DOUBLE (the buttons, tests). */
export function act(what) {
    const c = BJT.cur; if (!c || c.phase !== "play" || c.q.length) return false;
    if (what === "double") {
        if (c.p.length !== 2 || !take(c.bet, "blackjack")) { c.msg = "Not enough to double."; paint(); return false; }
        c.dbl = true; queue("p"); saveHand(); c.after = "stand"; show(); return true;
    }
    if (what === "hit") { queue("p"); saveHand(); c.after = "check"; paint(); return true; }
    if (what === "stand") { toDealer(); return true; }
    return false;
}
function toDealer() {
    const c = BJT.cur;
    c.phase = "dealer";
    const P = handValue(c.p);
    // (the dealer turns her second card; she draws to 17 only when Lulu's hand is still alive — a bust / a blackjack is settled as it stands)
    queue("d");
    if (!P.bust && !(P.bj && !c.dbl)) { const full = dealerPlay(c.d, draw); for (let i = c.d.length; i < full.length; i++) { c.d.push(full[i]); c.q.push({ who: "d", x: full[i] }); } }
    show();
}
function settle(rt, quiet = false) {
    const c = BJT.cur;
    const win = bjPayout(c.bet, c.p, c.d, c.dbl);
    const r = { win: give(win, "blackjack"), bet: c.bet * (c.dbl ? 2 : 1), paid: false };
    S.hand = null; saveNow();
    collect(r);
    c.phase = "done"; c.r = r;
    const P = handValue(c.p), D = handValue(c.d), stake = c.bet * (c.dbl ? 2 : 1);
    c.msg = P.bj && !c.dbl && !D.bj ? `${pick(LINES.bj.bj)} +${fmt(win)} 💰`
        : P.bust ? pick(LINES.bj.bust)
            : D.bj ? LINES.bj.theirBJ
                : win > stake ? `${D.bust ? pick(LINES.bj.dealerBust) : pick(LINES.bj.win)} +${fmt(win)} 💰`
                    : win === stake ? pick(LINES.bj.push) : pick(LINES.bj.lose);
    if (quiet) { /* (she's gone: no sound, no card) */ } else if (win > stake) { for (let i = 0; i < 3; i++) tone(660 + i * 220, 0.12, "triangle", 0.08, 0, i * 0.1); if (rt && rt.burst) rt.burst({ x: rt.lulu.obj.position.x, y: 1.6, z: rt.lulu.obj.position.z - 0.6 }, ["#FFD54F", "#FFFFFF", "#43A047"], 10, 2, 0.05); }
    else if (!win) tone(220, 0.12, "sine", 0.04, 160);
    emit("casino:bet", { game: "blackjack", bet: stake, win });
    emit("casino:hand", { win, bet: stake, player: P.total, dealer: D.total });
    if (warnDue()) { c.warn = pick(LINES.warn); emit("casino:warn", {}); }
    if (!quiet) show();
}
/** One frame of the table (the mode's update): cards turn over one by one, then the next step. */
function step(rt, dt) {
    const c = BJT.cur;
    if (!c.q.length) return;
    c.t += dt;
    const gap = c.phase === "dealer" ? BJ.dealer : BJ.deal;
    if (c.t < gap) return;
    c.t = 0;
    c.q.shift();
    tone(c.q.length ? 520 : 600, 0.04, "square", 0.04);
    paint();
    if (c.q.length) return;
    // everything shown: what's next
    if (c.phase === "deal") {
        const P = handValue(c.p);
        if (P.bj) { toDealer(); return; }
        c.phase = "play"; show(); return;
    }
    if (c.phase === "play") {
        const P = handValue(c.p);
        if (c.after === "stand" || P.bust || P.total === 21) { c.after = null; toDealer(); return; }
        c.after = null;
        if (c.btnKey !== `play${c.p.length}`) show();     // (no more DOUBLE after a hit)
        return;
    }
    if (c.phase === "dealer") settle(rt);
}

/** Sit down at Dovi's table (rt: the casino room). Resolves when she gets up. */
export async function playBlackjack(rt) {
    BJT.cur = { bet: BJ.bets.includes(BJT.lastBet) ? BJT.lastBet : 10, phase: "bet", p: [], d: [], q: [], dbl: false, t: 0, msg: "", warn: "", done: false };
    const c = BJT.cur;
    show();
    emit("casino:sit", { machine: "blackjack" });
    await rt.runMode({
        update(r2, dt, P) {
            if (!H.screenOpen() || !H.screenCard().querySelector(".bj")) { if (c.phase === "play" && !c.q.length) toDealer(); else if (c.phase === "bet" || c.phase === "done") c.done = true; }
            step(r2, dt);
            if (!c.q.length && c.phase !== "dealer") H.menuInput(P);
            if (r2.leaving && (c.phase === "bet" || c.phase === "done")) c.done = true;
            return c.done && (c.phase === "bet" || c.phase === "done");
        },
        stop() { finishNow(); if (H.screenOpen() && H.screenCard().querySelector(".bj")) H.hideScreen(); },
    });
    finishNow();
    if (H.screenOpen() && H.screenCard().querySelector(".bj")) H.hideScreen();
    BJT.cur = null;
}
/** She left mid-hand (the room closed under her): the hand plays out as a STAND, now, and is paid. */
function finishNow() {
    const c = BJT.cur;
    if (!c || c.phase === "bet" || c.phase === "done") return;
    c.q.length = 0;
    if (c.phase !== "dealer") { c.phase = "dealer"; const P = handValue(c.p); c.d.push(draw()); if (!P.bust && !(P.bj && !c.dbl)) { const f = dealerPlay(c.d, draw); c.d.length = 0; c.d.push(...f); } }
    c.q.length = 0;
    settle(null, true);
}

// ── a hand left open by a reload / a closed tab: it finishes as a STAND at boot (the dealer's cards drawn now) and is
//    paid with the casino's other held winnings (the cage mentions it) ──
(function finishSaved() {
    const h = S.hand;
    if (!h || !Array.isArray(h.p) || !Array.isArray(h.d) || !h.bet) { S.hand = null; return; }
    const P = handValue(h.p), d = h.d.slice(0, 1);
    d.push(card());
    const D = !P.bust && !(P.bj && !h.dbl) ? dealerPlay(d, () => card()) : d;
    const win = bjPayout(h.bet, h.p, D, !!h.dbl);
    S.hand = null;
    const r = { win: give(win, "blackjack"), paid: false };
    BOOT.held += r.win;
    collect(r);
    saveNow();
})();
export const bjDebug = { BJT, deal, act, paint };
