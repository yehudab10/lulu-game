// features/casino/blackjack.js — 🃏 BLACKJACK at Dovi's table: ✋ at the table → she sits, the camera comes over the felt
// (table3d.js: drawn cards dealt from the shoe and turned over, a chip stack on her spot), a slim strip at the bottom
// (touch / pad / keys): pick the bet → DEAL (the bet leaves the wallet first — purse.take) → HIT / STAND / DOUBLE → Dovi turns her second card and draws to
// 17 → the hand is settled (purse.give) and paid when it shows (purse.collect). The rules + the exact house edge: odds.js.
// Every card is drawn fresh from the crypto RNG when it is dealt; the dealer's second card only after Lulu is done (no hole
// card — so a 💾 save code made mid-hand holds nothing to peek at). The hand in progress is saved (S.hand: her cards, the
// dealer's up card, the bet): a reload mid-hand finishes it as a STAND at the next boot and pays what it pays — the
// outcome can't be re-rolled, the bet can't be taken back.
import { emit } from "../../core/ctx.js";
import { wallet, saveNow } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { BJ, LINES, CAST } from "./data.js";
import { card, handValue, dealerPlay, bjPayout } from "./odds.js";
import { tableCam, cardKit, chipKit, badgeKit, slideStack } from "./table3d.js";
import { stripHtml, paintStrip, betButtons, printSlip, dropSlip, celebrate } from "./strip.js";
import { S, take, give, collect, warnDue, BOOT } from "./purse.js";


const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
/** The table she's at: { bet, phase: "bet" | "deal" | "play" | "dealer" | "done", p, d, dbl, q (cards still to show), t, msg, warn, r } */
export const BJT = { cur: null, lastBet: 10, force: null };
/** Tests: a list of ranks dealt in order (player, dealer up, player, then hits / the dealer's) instead of the RNG. */
const draw = () => (BJT.force && BJT.force.length ? { r: BJT.force.shift(), s: 0 } : card());

const html = () => stripHtml("bj");
function buttons() {
    const c = BJT.cur;
    if (c.phase === "play") {
        const out = [
            { label: "HIT", cls: "secondary cz-go", id: "bjHit", action: () => act("hit") },
            { label: "STAND", cls: "primary cz-go", id: "bjStand", action: () => act("stand") },
        ];
        if (c.p.length === 2 && wallet.coins >= c.bet) out.push({ label: "DOUBLE", cls: "secondary cz-go", id: "bjDouble", action: () => act("double") });
        return [out, "bjStand"];
    }
    return [betButtons({ label: "DEAL", id: "bjDeal", action: () => deal() }, () => setBet(-1), () => setBet(1), () => { c.done = true; }), "bjDeal"];
}
function show() {
    const c = BJT.cur;
    const [b, focus] = buttons();
    c.btnKey = c.phase === "play" ? `play${c.p.length}` : "bet";
    H.showScreen(html(), b, { onBack: () => back(), cls: "cz-strip", focus });
    paint();
}
function back() {
    const c = BJT.cur; if (!c) return;
    if (c.phase === "bet" || c.phase === "done") { c.done = true; return; }
    say(LINES.bj.midHand);
}
/** Dovi says it (one short line over his head) — the table's only words. */
function say(text, secs = 2.4) {
    const c = BJT.cur; if (!c) return;
    c.msg = text;
    const rt = c.rt, d = rt && rt.byId && rt.byId.dealer;
    if (d && !rt.disposed) rt.bubble(text, d.p.obj, secs);
}
/** Dovi's body: a clap (her win), a shrug-point (his), a nod. */
function gesture(kind) {
    const c = BJT.cur, d = c && c.rt && c.rt.byId.dealer; if (!d) return;
    d.pose = kind === "clap" ? { cheer: true } : kind === "point" ? { point: true } : { talk: true };
    c.rt.timers.push({ once: true, t: 1.4, gate: false, fn: () => { d.pose = {}; } });
}
function paint() {
    const c = BJT.cur; if (!c) return;
    const shownP = c.p.slice(0, c.p.length - c.q.filter(x => x.who === "p").length);
    const shownD = c.d.slice(0, c.d.length - c.q.filter(x => x.who === "d").length);
    if (c.badgeP) {
        const T = c.at, P = handValue(shownP), D = handValue(shownD);
        c.badgeP.set(shownP.length ? P.total : null, T.x - 0.55, T.z + 0.24, P.bust ? "#C62828" : P.total === 21 ? "#2E7D32" : "#2B1B2E");
        c.badgeD.set(shownD.length ? D.total : null, T.x - 0.55, T.z - 0.2, D.bust ? "#C62828" : "#2B1B2E");
    }
    paintStrip(c.bet * (c.dbl ? 2 : 1), wallet.coins);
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
    if (!take(c.bet, "blackjack")) { say(wallet.coins > 0 ? "Smaller bet, sweetheart." : "No chips, no cards."); tone(180, 0.1, "square", 0.04); paint(); return false; }
    c.p = []; c.d = []; c.q = []; c.dbl = false; c.msg = ""; c.r = null; c.t = 0; c.phase = "deal";
    if (c.cards) c.cards.clear();
    if (c.chips) { c.chips.stack.position.set(0, 0, 0); c.chips.set(c.bet); c.rake = null; }
    tone(260, 0.06, "triangle", 0.05); tone(320, 0.05, "triangle", 0.04, 0, 0.05);      // (her chips go out onto the circle)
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
        if (c.p.length !== 2 || !take(c.bet, "blackjack")) { say("Not enough to double."); paint(); return false; }
        c.dbl = true; if (c.chips) c.chips.set(c.bet * 2); queue("p"); saveHand(); c.after = "stand"; show(); return true;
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
    const line = P.bj && !c.dbl && !D.bj ? pick(LINES.bj.bj)
        : P.bust ? pick(LINES.bj.bust)
            : D.bj ? LINES.bj.theirBJ
                : win > stake ? (D.bust ? pick(LINES.bj.dealerBust) : pick(LINES.bj.win))
                    : win === stake ? pick(LINES.bj.push) : pick(LINES.bj.lose);
    if (!quiet) {
        say(line);
        if (win > stake) {
            gesture("clap");
            celebrate(P.bj && !c.dbl ? 2 : 1);
            if (c.chips) c.chips.set(win, 2);            // (he pays: the stack grows on her circle)
            if (rt && rt.burst) rt.burst({ x: c.at.x + 0.5, y: 1.0, z: c.at.z + 0.42 }, ["#FFD54F", "#FFFFFF", "#43A047"], 10, 1.2, 0.04);
        } else if (!win) { gesture("point"); tone(220, 0.12, "sine", 0.04, 160); if (c.chips) c.rake = { t: 0 }; }      // (he rakes her chips into the tray)
        else gesture("nod");
    }
    emit("casino:bet", { game: "blackjack", bet: stake, win });
    emit("casino:hand", { win, bet: stake, player: P.total, dealer: D.total });
    if (warnDue()) { c.warn = pick(LINES.warn); emit("casino:warn", {}); if (!quiet) printSlip("RESPONSIBLE GAMING NOTICE", c.warn.replace(/^📢 [^:]*: /, ""), 8); }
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
    const shown = c.q.shift();
    if (c.cards && shown) {
        const list = shown.who === "p" ? c.p : c.d, i = list.indexOf(shown.x), T = c.at;
        c.cards.deal(shown.x, { x: T.x - 0.32 + i * 0.17, z: T.z + (shown.who === "p" ? 0.24 : -0.2) }, { x: T.x + 0.85, z: T.z - 0.35 });
    }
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
    const at = rt.data.bjTable || { x: 0, z: 0 };
    await rt.walkTo(at.x, at.z + 1.05, 2.5);
    if (rt.disposed) return;
    rt.lulu.obj.rotation.y = Math.PI;
    BJT.cur = { bet: BJ.bets.includes(BJT.lastBet) ? BJT.lastBet : 10, phase: "bet", p: [], d: [], q: [], dbl: false, t: 0, msg: "", warn: "", done: false, at, rt };
    const c = BJT.cur;
    c.cards = cardKit(rt); c.chips = chipKit(rt, { x: at.x + 0.5, z: at.z + 0.42 }); c.badgeP = badgeKit(rt); c.badgeD = badgeKit(rt);
    const baseCam = rt.updateCamera;
    rt.updateCamera = (dt, snap) => (BJT.cur === c ? tableCam(rt, at, dt, snap) : baseCam.call(rt, dt, snap));
    rt.lulu.obj.visible = false;                      // (she's at the table: the camera is her eyes)
    c.unset = () => { rt.lulu.obj.visible = true; rt.updateCamera = baseCam; c.cards.clear(); c.chips.drop(); c.badgeP.drop(); c.badgeD.drop(); dropSlip(); };
    show();
    emit("casino:sit", { machine: "blackjack" });
    await rt.runMode({
        update(r2, dt, P) {
            if (!H.screenOpen() || !H.screenCard().querySelector(".cz-bj")) { if (c.phase === "play" && !c.q.length) toDealer(); else if (c.phase === "bet" || c.phase === "done") c.done = true; }
            step(r2, dt);
            if (c.cards) c.cards.tick(dt);
            if (c.rake) { c.rake.t += dt; if (slideStack(c.chips.stack, { x: 0, z: 0 }, { x: -0.5, z: -0.92 }, c.rake.t, 0.55)) { c.chips.set(0); c.chips.stack.position.set(0, 0, 0); c.rake = null; } }
            if (!c.q.length && c.phase !== "dealer") H.menuInput(P);
            if (r2.leaving && (c.phase === "bet" || c.phase === "done")) c.done = true;
            return c.done && (c.phase === "bet" || c.phase === "done");
        },
        stop() { finishNow(); if (H.screenOpen() && H.screenCard().querySelector(".cz-bj")) H.hideScreen(); if (c.unset) { c.unset(); c.unset = null; } },
    });
    finishNow();
    if (H.screenOpen() && H.screenCard().querySelector(".cz-bj")) H.hideScreen();
    if (c.unset) { c.unset(); c.unset = null; }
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
