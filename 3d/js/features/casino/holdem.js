// features/casino/holdem.js — 🂡 THE POKER TABLE: Casino Hold'em at Faigy's table. Each player plays her own hand against the
// dealer (no coins ever move between players — friends sit at the same table in the shared room and play side by side).
// ANTE (purse.take) → her two cards + the flop, dealt onto the felt → CALL (2 × the ante, a second take) or FOLD → the
// turn + the river → Faigy turns her two → paid (purse.give + collect). The rules + the payouts: odds.js (a real 52-card deck
// shuffled from the crypto RNG every hand; the house keeps ~2 % with the best play, more with worse). Nothing hidden is
// saved: S.holdem keeps her cards + the flop + whether she called; a reload before the call = a fold (the ante was already
// gone), after the call = the rest is dealt fresh at the next boot and paid.
import { emit } from "../../core/ctx.js";
import { wallet, saveNow } from "../../core/save.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { HOLDEM, LINES, CAST } from "./data.js";
import { deck, best7, holdemPayout, CAT_NAME, qualifies } from "./odds.js";
import { S, take, give, collect, warnDue, BOOT } from "./purse.js";
import { tableCam, cardKit, chipKit, badgeKit } from "./table3d.js";
import { stripHtml, paintStrip, betButtons, printSlip, dropSlip, celebrate } from "./strip.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
/** The table: { A (ante), phase: "bet" | "deal" | "decide" | "show" | "done", mine, board, hers, dk (the deck), q, t, called } */
export const HE = { cur: null, lastAnte: 10, force: null };
const asCard = c => ({ r: c.r === 14 ? 1 : c.r, s: c.s });       // (art.js draws A as 1)

function say(text, secs = 2.4) { const c = HE.cur, rt = c && c.rt, d = rt && rt.byId && rt.byId.dealer2; if (d && !rt.disposed) rt.bubble(text, d.p.obj, secs); }
function buttons() {
    const c = HE.cur;
    if (c.phase === "decide") return [[
        { label: "CALL", cls: "primary cz-go", id: "heCall", action: () => decide(true) },
        { label: "FOLD", cls: "secondary cz-go", id: "heFold", action: () => decide(false) },
    ], "heCall"];
    return [betButtons({ label: "DEAL", id: "heDeal", action: () => deal() }, () => setAnte(-1), () => setAnte(1), () => { c.done = true; }), "heDeal"];
}
function show() {
    const c = HE.cur; const [b, focus] = buttons();
    H.showScreen(stripHtml("he"), b, { onBack: () => { if (c.phase === "bet" || c.phase === "done") c.done = true; else say("Finish the hand first."); }, cls: "cz-strip", focus });
    paint();
}
function paint() {
    const c = HE.cur; if (!c) return;
    paintStrip(c.called ? c.A * 3 : c.A, wallet.coins);
}
function setAnte(d) {
    const c = HE.cur; if (!c || (c.phase !== "bet" && c.phase !== "done")) return;
    const B = HOLDEM.antes, i = Math.max(0, B.indexOf(c.A));
    c.A = B[Math.max(0, Math.min(B.length - 1, i + d))]; HE.lastAnte = c.A; tone(600 + d * 80, 0.04, "square", 0.03); paint();
}
const saveHand = () => { const c = HE.cur; S.holdem = c && (c.phase === "deal" || c.phase === "decide" || c.phase === "show") ? { A: c.A, mine: c.mine, board: c.board.slice(0, 3), called: !!c.called } : null; saveNow(); };
// the card spots on the felt (her two at the front, the board across the middle, Faigy's two at the back)
function spot(c, who, i) { const T = c.at; return who === "me" ? { x: T.x - 0.18 + i * 0.3, z: T.z + 0.34 } : who === "her" ? { x: T.x - 0.18 + i * 0.3, z: T.z - 0.36 } : { x: T.x - 0.62 + i * 0.31, z: T.z - 0.01 }; }
function queue(who, card, faceUp = true) { HE.cur.q.push({ who, card, faceUp }); }

/** DEAL: the ante is taken, then the cards. */
export function deal() {
    const c = HE.cur; if (!c || (c.phase !== "bet" && c.phase !== "done")) return false;
    if (wallet.coins < c.A * 3) { say(wallet.coins >= c.A ? "Keep enough for the call, sweetheart." : "No chips, no cards."); tone(180, 0.1, "square", 0.04); return false; }
    if (!take(c.A, "holdem")) return false;
    c.dk = HE.force ? HE.force.slice() : deck();
    c.mine = [c.dk.pop(), c.dk.pop()]; c.board = [c.dk.pop(), c.dk.pop(), c.dk.pop()]; c.hers = []; c.called = false;
    c.q = []; c.t = 0; c.phase = "deal"; c.herCards = []; c.flipped = false; c.flipT = 0;
    c.cards.clear(); c.chips.stack.position.set(0, 0, 0); c.chips.set(c.A); c.badge.set(null, 0, 0);
    c.mine.forEach(x => queue("me", x)); queue("her", null, false); queue("her", null, false); c.board.forEach(x => queue("board", x));
    saveHand(); show();
    tone(260, 0.06, "triangle", 0.05);
    emit("casino:deal", { game: "holdem", ante: c.A });
    return true;
}
/** CALL (2 × the ante) or FOLD. */
export function decide(call) {
    const c = HE.cur; if (!c || c.phase !== "decide") return false;
    if (call) {
        if (!take(c.A * 2, "holdem")) { say("Not enough to call."); return false; }
        c.called = true; c.chips.set(c.A * 3); tone(300, 0.05, "triangle", 0.05);
        // the turn + the river, then Faigy's two (drawn now — after the call)
        c.board.push(c.dk.pop(), c.dk.pop()); c.hers = [c.dk.pop(), c.dk.pop()];
        queue("board", c.board[3]); queue("board", c.board[4]);
        c.phase = "show"; saveHand(); show();
        return true;
    }
    // fold: the ante is gone (taken at the deal); the cards are swept
    S.holdem = null; saveNow();
    c.phase = "done"; say(pick(LINES.he.fold)); c.chips.set(0); tone(220, 0.1, "sine", 0.04, 160);
    emit("casino:bet", { game: "holdem", bet: c.A, win: 0 });
    show();
    return true;
}
function settle(rt) {
    const c = HE.cur;
    const mine = [...c.mine, ...c.board], hers = [...c.hers, ...c.board];
    const win = holdemPayout(c.A, mine, hers);
    const P = best7(mine), D = best7(hers), q = qualifies(D);
    S.holdem = null; saveNow();
    const r = { win: give(win, "holdem"), paid: false };
    collect(r);
    c.phase = "done";
    c.badge.set(CAT_NAME[P.cat].replace(/^An? /, "").toUpperCase().slice(0, 10), c.at.x - 0.75, c.at.z + 0.34, win > c.A * 3 ? "#2E7D32" : "#2B1B2E");
    say(!q ? LINES.he.noQual : win > c.A * 3 ? `${CAT_NAME[P.cat]}. ${pick(LINES.he.win)}` : win === c.A * 3 ? LINES.he.push : `${CAT_NAME[D.cat]}. ${pick(LINES.he.lose)}`, 3);
    if (win > c.A * 3) { celebrate(P.cat >= 5 ? 2 : 1); c.chips.set(win, 2); } else if (!win) { tone(220, 0.12, "sine", 0.04, 160); c.chips.set(0); }
    emit("casino:bet", { game: "holdem", bet: c.A * 3, win });
    if (warnDue()) { emit("casino:warn", {}); printSlip("RESPONSIBLE GAMING NOTICE", pick(LINES.warn).replace(/^📢 [^:]*: /, ""), 8); }
    show();
}
function step(rt, dt) {
    const c = HE.cur;
    c.cards.tick(dt);
    if (c.phase === "show" && !c.q.length && !c.flipped) {
        c.flipped = true;
        c.hers.forEach((x, i) => { if (c.herCards[i]) c.cards.turnUp(c.herCards[i], asCard(x)); });
        c.flipT = 0.9;
    }
    if (c.flipT > 0) { c.flipT -= dt; if (c.flipT <= 0) { c.flipped = false; settle(rt); } return; }
    if (!c.q.length) return;
    c.t += dt;
    if (c.t < HOLDEM.deal) return;
    c.t = 0;
    const e = c.q.shift(), list = e.who === "me" ? c.mine : e.who === "her" ? null : c.board;
    const i = e.who === "her" ? c.herCards.length : list.indexOf(e.card);
    const card = c.cards.deal(e.faceUp ? asCard(e.card) : null, spot(c, e.who, i), { x: c.at.x + 1.0, z: c.at.z - 0.35 });
    if (e.who === "her") c.herCards.push(card);
    tone(520, 0.04, "square", 0.04);
    if (!c.q.length && c.phase === "deal") { c.phase = "decide"; show(); }
}

/** Sit at Faigy's table. Resolves when she gets up. */
export async function playHoldem(rt) {
    const at = rt.data.heTable || { x: 0, z: 0 };
    await rt.walkTo(at.x, at.z + 1.1, 2.5);
    if (rt.disposed) return;
    rt.lulu.obj.rotation.y = Math.PI;
    HE.cur = { A: HOLDEM.antes.includes(HE.lastAnte) ? HE.lastAnte : 10, phase: "bet", mine: [], board: [], hers: [], q: [], t: 0, done: false, at, rt, herCards: [] };
    const c = HE.cur;
    c.cards = cardKit(rt); c.chips = chipKit(rt, { x: at.x + 0.62, z: at.z + 0.4 }); c.badge = badgeKit(rt);
    const baseCam = rt.updateCamera;
    rt.updateCamera = (dt, snap) => (HE.cur === c ? tableCam(rt, at, dt, snap, { back: 1.55, hw: 1.15 }) : baseCam.call(rt, dt, snap));
    rt.lulu.obj.visible = false;                      // (she's at the table: the camera is her eyes)
    c.unset = () => { rt.lulu.obj.visible = true; rt.updateCamera = baseCam; c.cards.clear(); c.chips.drop(); c.badge.drop(); dropSlip(); };
    show(); say(pick(LINES.he.hello));
    emit("casino:sit", { machine: "holdem" });
    await rt.runMode({
        update(r2, dt, P) {
            if (!H.screenOpen() || !H.screenCard().querySelector(".cz-he")) { if (c.phase === "bet" || c.phase === "done") c.done = true; }
            step(r2, dt);
            if (!c.q.length && c.phase !== "show") H.menuInput(P);
            if (r2.leaving && (c.phase === "bet" || c.phase === "done")) c.done = true;
            return c.done && (c.phase === "bet" || c.phase === "done");
        },
        stop() { finishNow(); if (H.screenOpen() && H.screenCard().querySelector(".cz-he")) H.hideScreen(); if (c.unset) { c.unset(); c.unset = null; } },
    });
    finishNow();
    if (H.screenOpen() && H.screenCard().querySelector(".cz-he")) H.hideScreen();
    if (c.unset) { c.unset(); c.unset = null; }
    HE.cur = null;
}
/** Leaving mid-hand: before the call = a fold; after it = the rest dealt and paid now (quietly). */
function finishNow() {
    const c = HE.cur; if (!c || c.phase === "bet" || c.phase === "done") return;
    if (!c.called) { S.holdem = null; saveNow(); c.phase = "done"; emit("casino:bet", { game: "holdem", bet: c.A, win: 0 }); return; }
    while (c.board.length < 5) c.board.push(c.dk.pop());
    if (c.hers.length < 2) c.hers = [c.dk.pop(), c.dk.pop()];
    const win = holdemPayout(c.A, [...c.mine, ...c.board], [...c.hers, ...c.board]);
    S.holdem = null; saveNow();
    collect({ win: give(win, "holdem"), paid: false });
    c.phase = "done";
}
// ── a hand left open by a reload: called → the rest dealt fresh (from the cards nobody has seen) and paid; not called → a fold ──
(function finishSaved() {
    const h = S.holdem; S.holdem = null;
    if (!h || !h.called || !Array.isArray(h.mine) || !Array.isArray(h.board)) { saveNow(); return; }
    const seen = new Set([...h.mine, ...h.board].map(x => x.r + ":" + x.s));
    const d = deck().filter(x => !seen.has(x.r + ":" + x.s));
    const board = [...h.board, d.pop(), d.pop()], hers = [d.pop(), d.pop()];
    const r = { win: give(holdemPayout(h.A, [...h.mine, ...board], [...hers, ...board]), "holdem"), paid: false };
    BOOT.held += r.win; collect(r); saveNow();
})();
export const heDebug = { HE, deal, decide };
