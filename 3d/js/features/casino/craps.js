// features/casino/craps.js — 🎲 CRAPS at Shloimy's table: ✋ at the table → a card (touch / pad / keys). Two bets:
//   • PASS LINE — the bet is taken (purse.take), then the come-out roll: 7 / 11 wins, 2 / 3 / 12 loses, anything else is the
//     POINT; then ROLL until the point (win) or a 7 (lose). Even money. House edge 1.41 % (odds.js › crapsEdge).
//   • FIELD — one roll: 3 4 9 10 11 pay 1 : 1, 2 pays 2 : 1, 12 pays 3 : 1, 5 6 7 8 lose. House edge 2.78 %.
// Every roll is fresh from the crypto RNG after the bet is in. A pass bet riding on a point is saved (S.craps: the bet + the
// point): a reload finishes it at the next boot (the dice keep rolling until it's decided) and pays what it pays; leaving
// the room mid-point does the same at once. Nothing can be taken back or re-rolled.
import { css, emit } from "../../core/ctx.js";
import { wallet, saveNow } from "../../core/save.js";
import { glyph } from "../../input.js";
import * as H from "../../hud.js";
import { tone } from "../interiors/fx.js";
import { CRAPS, LINES, CAST } from "./data.js";
import { die, passStep, fieldPay } from "./odds.js";
import { S, take, give, collect, warnDue, BOOT } from "./purse.js";

css("casino-craps", `
#screenCard.cr-card { width: min(560px, 100%); padding: 10px 14px 8px; background: #123B2A; color: #F1F8E9; border: 3px solid #E0B23A; }
.cr-head { font-weight: 700; font-size: 17px; color: #FFD54F; text-align: center; }
.cr-dice { display: flex; justify-content: center; gap: 14px; margin: 8px 0 4px; }
.cr-die { width: 64px; height: 64px; border-radius: 12px; background: #FFFDF5; display: grid; grid-template: repeat(3, 1fr) / repeat(3, 1fr); padding: 7px;
  box-shadow: 0 3px 0 rgba(0,0,0,.35); box-sizing: border-box; }
.cr-die i { width: 12px; height: 12px; border-radius: 50%; background: #B71C1C; align-self: center; justify-self: center; visibility: hidden; }
.cr-die i.on { visibility: visible; }
.cr-dice.rolling .cr-die { transform: rotate(8deg); }
.cr-point { text-align: center; font-size: 14px; } .cr-point b { color: #FFD54F; font-size: 18px; }
.cr-msg { min-height: 20px; text-align: center; font-weight: 700; font-size: 15px; color: #FFD54F; margin: 3px 0; }
.cr-bet { text-align: center; font-size: 14px; } .cr-bet b { color: #FFD54F; font-size: 16px; }
.cr-rules { text-align: center; font-size: 11px; opacity: .75; }
#screenCard.cr-card .menu { flex-direction: row; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
#screenCard.cr-card .menu .btn { width: auto; flex: 0 1 auto; padding: 8px 14px; }
#screenCard.cr-card .menu .btn.cr-main { min-width: 140px; flex: 1 1 140px; max-width: 220px; }
@media (max-height: 460px) { #screenCard.cr-card { padding: 6px 10px 5px; } .cr-die { width: 50px; height: 50px; padding: 5px; } .cr-die i { width: 9px; height: 9px; }
  .cr-rules { display: none; } #screenCard.cr-card .menu { margin-top: 4px; } #screenCard.cr-card .menu .btn { padding: 5px 12px; font-size: 14px; } }
body.tv #screenCard.cr-card { width: min(800px, 100%); } body.tv .cr-die { width: 100px; height: 100px; padding: 12px; } body.tv .cr-die i { width: 18px; height: 18px; }
body.tv .cr-msg, body.tv .cr-bet, body.tv .cr-point { font-size: 22px; } body.tv .cr-head { font-size: 26px; }
`);

const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** The table: { bet, kind: "" | "pass" | "field", point, dice: [a, b], shown, t, rolling, msg, warn, done } */
export const CR = { cur: null, lastBet: 10, force: null };
const roll = () => (CR.force && CR.force.length ? CR.force.shift() : die());

const dieHtml = n => `<span class="cr-die">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i class="${PIPS[n].includes(i) ? "on" : ""}"></i>`).join("")}</span>`;
function html() {
    return `<div class="cr"><div class="cr-head">🎲 Craps · ${CAST.stick.full}</div><div class="cr-dice"></div><div class="cr-point"></div>
<div class="cr-msg"></div><div class="cz-warn"></div><div class="cr-bet"></div>
<div class="cr-rules">Pass line: 7 or 11 wins, 2 · 3 · 12 loses, else roll the point again before a 7 · Field: one roll</div></div>`;
}
function show() {
    const c = CR.cur;
    const b = c.kind === "pass" && c.point
        ? [{ label: "🎲 Roll", cls: "primary cr-main", id: "crRoll", action: () => rollPoint() }]
        : [{ label: "➖ Bet less", cls: "secondary", action: () => setBet(-1) },
            { label: `🎲 Pass line · ${c.bet}`, cls: "primary cr-main", id: "crPass", action: () => bet("pass") },
            { label: `🌾 Field · ${c.bet}`, cls: "secondary", id: "crField", action: () => bet("field") },
            { label: "➕ Bet more", cls: "secondary", action: () => setBet(1) },
            { label: `Get up ${glyph("back")}`, cls: "secondary", action: () => { c.done = true; } }];
    c.btnKey = c.kind === "pass" && c.point ? "roll" : "bet";
    H.showScreen(html(), b, { onBack: () => { if (!(c.kind === "pass" && c.point)) c.done = true; else { c.msg = LINES.craps.midPoint; paint(); } }, cls: "cr-card", focus: b.find(x => x.id) ? b.find(x => x.id).id : 0 });
    paint();
}
function paint() {
    const c = CR.cur; if (!c || !H.screenOpen()) return;
    const card = H.screenCard(); if (!card.querySelector(".cr")) return;
    const d = card.querySelector(".cr-dice");
    d.innerHTML = dieHtml(c.shown[0]) + dieHtml(c.shown[1]); d.classList.toggle("rolling", !!c.rolling);
    card.querySelector(".cr-point").innerHTML = c.kind === "pass" && c.point ? `POINT <b>${c.point}</b> — roll it again before a 7` : "";
    card.querySelector(".cr-msg").textContent = c.msg || "";
    card.querySelector(".cz-warn").textContent = c.warn || "";
    card.querySelector(".cr-bet").innerHTML = `Bet <b>${c.bet}</b> · You have <b>${fmt(wallet.coins)}</b> 💰`;
    for (const [id, what] of [["crPass", "🎲 Pass line"], ["crField", "🌾 Field"]]) { const e = card.querySelector("#" + id); if (e) e.innerHTML = `${what} · ${c.bet}`; }
}
function setBet(dd) {
    const c = CR.cur; if (!c || c.rolling || (c.kind === "pass" && c.point)) return;
    const B = CRAPS.bets, i = Math.max(0, B.indexOf(c.bet));
    c.bet = B[Math.max(0, Math.min(B.length - 1, i + dd))];
    CR.lastBet = c.bet; c.msg = ""; tone(600 + dd * 80, 0.04, "square", 0.03);
    paint();
}
const saveRide = () => { const c = CR.cur; S.craps = c && c.kind === "pass" && c.point ? { bet: c.bet, point: c.point } : null; saveNow(); };
/** Place a bet (pass / field): the stake is taken, then the dice roll. → false (can't cover / busy). */
export function bet(kind) {
    const c = CR.cur; if (!c || c.rolling || (c.kind === "pass" && c.point)) return false;
    if (!take(c.bet, "craps")) { c.msg = wallet.coins > 0 ? `Not enough for ${c.bet} — try a smaller bet.` : LINES.broke; tone(180, 0.1, "square", 0.04); paint(); return false; }
    c.kind = kind; c.point = 0; c.msg = ""; c.stake = c.bet;
    throwDice();
    return true;
}
/** Roll again for the point. */
export function rollPoint() {
    const c = CR.cur; if (!c || c.rolling || !(c.kind === "pass" && c.point)) return false;
    throwDice(); return true;
}
function throwDice() {
    const c = CR.cur;
    c.dice = [roll(), roll()]; c.rolling = true; c.t = 0;
    tone(180, 0.2, "triangle", 0.05, 420);
    paint();
}
/** The dice landed: decide the bet (pure), pay it, the stickman's line. */
function landed(rt, quiet = false) {
    const c = CR.cur, sum = c.dice[0] + c.dice[1];
    c.rolling = false; c.shown = c.dice.slice();
    let win = -1;
    if (c.kind === "field") { win = fieldPay(c.stake, sum); c.msg = win ? `${sum}! ${pick(LINES.craps.field)} +${fmt(win)} 💰` : `${sum}. ${pick(LINES.craps.fieldLose)}`; c.kind = ""; }
    else if (c.kind === "pass") {
        const st = passStep(c.point, sum);
        if (st.state === "point") { const fresh = !c.point; c.point = st.point; c.msg = fresh ? LINES.craps.point(sum) : pick(LINES.craps.again(sum)); saveRide(); if (!quiet) show(); return; }
        win = st.state === "win" ? c.stake * 2 : 0;
        c.msg = st.state === "win" ? `${sum}! ${c.point ? LINES.craps.hit : pick(LINES.craps.natural)} +${fmt(win)} 💰` : `${sum}. ${c.point ? LINES.craps.seven : pick(LINES.craps.craps)}`;
        c.kind = ""; c.point = 0; S.craps = null; saveNow();
    }
    if (win < 0) return;
    const r = { win: give(win, "craps"), paid: false };
    collect(r);
    if (!quiet) { if (win) for (let i = 0; i < 3; i++) tone(660 + i * 220, 0.12, "triangle", 0.08, 0, i * 0.1); else tone(220, 0.12, "sine", 0.04, 160); }
    emit("casino:bet", { game: "craps", bet: c.stake, win });
    if (warnDue()) { c.warn = pick(LINES.warn); emit("casino:warn", {}); }
    if (!quiet) show();
}
function step(rt, dt) {
    const c = CR.cur;
    if (!c.rolling) return;
    c.t += dt;
    if (Math.floor(c.t * 14) !== Math.floor((c.t - dt) * 14)) { c.shown = [die(), die()]; paint(); }
    if (c.t >= CRAPS.roll) landed(rt);
}
/** Leaving mid-point: the dice keep rolling (no picture) until the pass bet is decided, and it's paid. */
function finishNow() {
    const c = CR.cur;
    if (!c) return;
    if (c.rolling) landed(null, true);
    let n = 0;
    while (c.kind === "pass" && c.point && n++ < 999) { c.dice = [roll(), roll()]; landed(null, true); }
}

/** Sit down at Shloimy's table. Resolves when she gets up. */
export async function playCraps(rt) {
    CR.cur = { bet: CRAPS.bets.includes(CR.lastBet) ? CR.lastBet : 10, kind: "", point: 0, dice: [6, 1], shown: [6, 1], stake: 0, t: 0, rolling: false, msg: "", warn: "", done: false };
    const c = CR.cur;
    show();
    emit("casino:sit", { machine: "craps" });
    await rt.runMode({
        update(r2, dt, P) {
            const riding = c.rolling || (c.kind === "pass" && c.point);
            if (!H.screenOpen() || !H.screenCard().querySelector(".cr")) { if (riding && !c.rolling) show(); else if (!riding) c.done = true; }
            step(r2, dt);
            if (!c.rolling) H.menuInput(P);
            if (r2.leaving && !riding) c.done = true;
            return c.done && !c.rolling && !(c.kind === "pass" && c.point);
        },
        stop() { finishNow(); if (H.screenOpen() && H.screenCard().querySelector(".cr")) H.hideScreen(); },
    });
    finishNow();
    if (H.screenOpen() && H.screenCard().querySelector(".cr")) H.hideScreen();
    CR.cur = null;
}

// ── a pass bet left riding by a reload: decided at boot (the dice roll on until a point or a 7) and paid ──
(function finishSaved() {
    const h = S.craps;
    S.craps = null;
    if (!h || !h.bet || !h.point) return;
    let st = { state: "point", point: h.point }, n = 0;
    while (st.state === "point" && n++ < 999) st = passStep(h.point, die() + die());
    const r = { win: give(st.state === "win" ? h.bet * 2 : 0, "craps"), paid: false };
    BOOT.held += r.win;
    collect(r);
    saveNow();
})();
export const crapsDebug = { CR, bet, rollPoint, paint };
