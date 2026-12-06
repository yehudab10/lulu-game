// features/bank/ui.js — 🏦 the bank's two pieces of screen: THE ACCOUNT CARD (the teller's window + the ATM — one card)
// and 📱 💬 Messages › 💳 WALLET (a pinned row's view). The house card language (ci/cardui2): drawn icons, never emoji as
// a button's picture; every control ≥ 44 × 40; the sentences that explain stay short; fits a phone upright + sideways.
import { ctx, css } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { icon } from "../../core/icons.js";
import * as H from "../../hud.js";
import { ui } from "../../core/uisfx.js";
import { ACCOUNT, LINES, SCORE, CARD_LINES as CL, REDEEM } from "./data.js";
import * as R from "./rules.js";
import { defOf, payBill, payWith, setPayWith, redeem, redeemables } from "./cards.js";
import { saveSoon } from "../../core/save.js";
import { S, deposit, withdraw, score, live } from "./index.js";

const fmt = n => Math.round(n).toLocaleString("en-US");
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

css("bank-ui", `
.card.bk-card { width: min(560px, 100%); max-height: 94vh; max-height: 94dvh; overflow-y: auto; padding: 14px 16px 12px; text-align: left; }
.bk-top { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.bk-ic { width: 44px; height: 44px; border-radius: 50%; flex: none; display: inline-flex; align-items: center; justify-content: center; background: #DDF2EA; box-shadow: inset 0 -3px 0 rgba(0, 77, 64, .12); }
.bk-ic .ic { width: 28px; height: 28px; }
.bk-top h2 { margin: 0; font-size: 21px; line-height: 1.15; }
.bk-top small { display: block; font-size: 13px; opacity: .7; }
.bk-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.bk-tile { border-radius: 14px; padding: 8px 12px 9px; background: #FFF6D6; box-shadow: inset 0 -3px 0 rgba(122, 90, 0, .14); }
.bk-tile.bank { background: #DDF2EA; box-shadow: inset 0 -3px 0 rgba(0, 77, 64, .14); }
.bk-tile .bk-l { display: flex; align-items: center; gap: 6px; font: 700 13px var(--font); opacity: .8; }
.bk-tile .bk-l .ic { width: 20px; height: 20px; }
.bk-tile b { display: block; font: 800 30px/1.1 var(--font); font-variant-numeric: tabular-nums; }
.bk-tile.bump b { animation: bk-bump .45s cubic-bezier(.3, 1.6, .5, 1); }
@keyframes bk-bump { 0% { transform: scale(.8); } 100% { transform: none; } }
.bk-fine { margin: 8px 2px 0; font-size: 13px; line-height: 1.35; opacity: .78; }
.bk-debit { position: relative; height: 74px; margin: 10px 0 0; border-radius: 12px; padding: 10px 14px; color: #E8F5E9; overflow: hidden;
  background: linear-gradient(135deg, #00695C 0%, #004D40 60%, #00352C 100%); box-shadow: 0 3px 8px rgba(0, 0, 0, .25); font: 700 13px var(--font); letter-spacing: .06em; }
.bk-debit .chip { position: absolute; left: 14px; top: 26px; width: 34px; height: 25px; border-radius: 5px; background: linear-gradient(135deg, #F4E3A1, #C9A646); }
.bk-debit .nm { position: absolute; left: 60px; top: 31px; font-size: 15px; letter-spacing: .14em; }
.bk-debit .kd { position: absolute; right: 14px; top: 10px; font-size: 12px; opacity: .85; }
.bk-debit .no { position: absolute; right: 14px; bottom: 9px; font: 700 13px ui-monospace, monospace; opacity: .9; }
.bk-debit::after { content: ""; position: absolute; right: -30px; top: -40px; width: 140px; height: 140px; border-radius: 50%; background: rgba(255, 255, 255, .07); }
.card.bk-card .menu { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 12px; }
.card.bk-card .menu .btn { width: 100%; min-height: 48px; min-width: 0; margin: 0; padding: 4px 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; }
.card.bk-card .menu .btn small { font-size: 12px; font-weight: 700; opacity: .85; } .card.bk-card .menu .btn.dep small { color: #00695C; } .card.bk-card .menu .btn.wd small { color: #8D5A00; }
.card.bk-card .menu .btn b { font-size: 18px; }
.card.bk-card .menu .btn.dim { opacity: .42; }
.card.bk-card .menu .btn.bk-done { grid-column: 1 / -1; min-height: 46px; }
.card.bk-card.atm { background: #F2FBF7; }
@media (max-height: 460px) { .card.bk-card { padding: 8px 14px 8px; } .bk-top { margin-bottom: 6px; } .bk-ic { width: 36px; height: 36px; } .bk-top h2 { font-size: 18px; }
  .bk-tile b { font-size: 24px; } .bk-debit, .bk-fine { display: none; } .card.bk-card .menu { grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); margin-top: 8px; gap: 6px; } .bk-letter { margin: 2px 0 4px; padding: 4px 8px; font-size: 13px; }
  .card.bk-card .menu .btn.bk-done { grid-column: auto; } }
body.tv .card.bk-card { width: min(900px, 100%); } body.tv .bk-tile b { font-size: 48px; } body.tv .bk-top h2 { font-size: 34px; }
@media (prefers-reduced-motion: reduce) { .bk-tile.bump b { animation: none; } }
.bk-cc { position: relative; width: 100%; aspect-ratio: 1.586; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 5px rgba(0,0,0,.25); font: 800 13px var(--font); letter-spacing: .04em; }
.bk-cc.sm { width: 64px; flex: none; border-radius: 6px; font-size: 7px; }
.bk-cc .is { position: absolute; left: 8%; top: 9%; opacity: .8; font-weight: 700; } .bk-cc .nm { position: absolute; left: 8%; bottom: 9%; }
.bk-cc .chip { position: absolute; left: 8%; top: 36%; width: 17%; height: 18%; border-radius: 3px; background: linear-gradient(135deg, #F4E3A1, #C9A646); }
.bk-cc .no { position: absolute; right: 8%; top: 9%; font: 700 1em ui-monospace, monospace; opacity: .85; } .bk-cc.sm .no, .bk-cc.sm .is { display: none; }
.bk-cc.metal { background: linear-gradient(135deg, #3a3a3a, #0d0d0d 55%, #2b2b2b) !important; }
.bk-rows { display: flex; flex-direction: column; gap: 6px; margin: 4px 0 2px; }
.bk-row { display: flex; align-items: center; gap: 10px; margin: 4px 0; } .bk-rt { flex: 1; min-width: 0; display: flex; flex-direction: column; text-align: left; line-height: 1.2; }
.bk-rt small { font-size: 12px; opacity: .75; font-weight: 600; } .bk-rn { font: 800 18px var(--font); font-variant-numeric: tabular-nums; }
.bk-letter { margin: 4px 0 8px; padding: 8px 10px; border-left: 4px solid #C62828; background: #FFF3F0; border-radius: 6px; font-size: 14px; }
.card.bk-stc .cn-stamp { margin-left: auto; } .cn-stamp.paid { color: #2E7D32; } .cn-stamp.frozen { color: #1565C0; }
.bk-pw { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0; }
.bk-ph .btn { width: auto; min-height: 44px; min-width: 44px; font-size: 14px; padding: 6px 12px; }
.bk-ph .bk-pwb.on { background: #00695C; color: #fff; box-shadow: 0 3px 0 #004D40; }
.bk-ph .bk-acts { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; } .bk-ph .bk-auto.on { background: #DDF2EA; }
.bk-ph .bk-rd { width: 100%; display: flex; gap: 8px; margin: 4px 0; justify-content: flex-start; } .bk-ph .btn.dim { opacity: .45; }
.bk-frz { font: 800 11px var(--font); color: #1565C0; border: 2px solid currentColor; border-radius: 6px; padding: 0 5px; margin-left: 6px; }
.bk-msg { background: #FFF8E1 !important; font-weight: 700; }
/* 📱 Wallet */
.bk-ph .bk-box { display: block; background: #FFFFFF; color: #263238; border-radius: 14px; padding: 9px 11px; margin-bottom: 8px; box-shadow: 0 1px 3px rgba(0,0,0,.14); font-size: 13px; line-height: 1.35; }
.bk-ph h4 { margin: 0 0 4px; font-size: 14px; display: flex; align-items: center; gap: 6px; }
.bk-ph h4 .ic { width: 18px; height: 18px; }
.bk-ph .bk-debit { margin: 0 0 8px; }
.bk-ph .bk-two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.bk-ph .bk-two div { background: #F5F7F6; border-radius: 10px; padding: 5px 9px; }
.bk-ph .bk-two b { display: block; font: 800 20px/1.1 var(--font); font-variant-numeric: tabular-nums; }
.bk-gauge { position: relative; height: 12px; border-radius: 6px; margin: 8px 2px 4px; background: linear-gradient(90deg, #E53935, #FB8C00 35%, #FDD835 55%, #7CB342 75%, #2E7D32); }
.bk-gauge i { position: absolute; top: -4px; width: 6px; height: 20px; margin-left: -3px; border-radius: 3px; background: #263238; box-shadow: 0 0 0 2px #fff; }
.bk-score { display: flex; align-items: baseline; gap: 8px; } .bk-score b { font: 800 28px/1 var(--font); } .bk-score span { font-weight: 700; opacity: .75; }
.bk-why { display: flex; align-items: center; gap: 6px; margin-top: 3px; } .bk-why .ic { width: 16px; height: 16px; flex: none; }
.bk-why.up { color: #1B5E20; } .bk-why.dn { color: #B71C1C; }
.bk-ph .lp-fine { display: block; font-size: 11px; opacity: .7; }
`);

// ── the account card ─────────────────────────────────────────────────────
const V = { opts: null, bump: "", msg: "" };
const debitArt = () => `<div class="bk-debit" aria-hidden="true"><span class="kd">DEBIT</span><span class="chip"></span><span class="nm">LULU</span><span class="no">•••• ${String(1000 + (S.acct.opened * 37 + 4242) % 9000).slice(-4)}</span></div>`;
/** Open the account card: o = { kind: "teller" | "atm", name, who?, foreign? }. */
export function showAccount(o = V.opts || {}, focus = 0) {
    if (!live() || !S.acct.open) return false;
    V.opts = o;
    const cash = Math.floor(wallet.coins), bal = S.acct.bal, fee = o.foreign ? ACCOUNT.foreignAtm : 0;
    const head = `<div class="bk-top"><span class="bk-ic">${icon("bank")}</span><div><h2>${esc(o.name || LINES.cardTitle)}</h2><small>${o.kind === "atm" ? (o.foreign ? `ATM · ${fee} coins a withdrawal` : "ATM · your own bank, no fee") : `${esc(o.who || "The teller")} at the window`}</small></div></div>`;
    const tiles = `<div class="bk-tiles"><div class="bk-tile${V.bump === "cash" ? " bump" : ""}"><span class="bk-l">${icon("coin")}${LINES.onYou}</span><b>${fmt(cash)}</b></div>`
        + `<div class="bk-tile bank${V.bump === "bank" ? " bump" : ""}"><span class="bk-l">${icon("bank")}${LINES.inBank}</span><b>${fmt(bal)}</b></div></div>`;
    const html = `<div class="bk">${head}${tiles}${o.kind === "teller" ? debitArt() : ""}<p class="bk-fine">${o.kind === "atm" ? LINES.debit : LINES.safe}</p></div>`;
    V.bump = "";
    const btn = (id, verb, n, can, act) => ({ id, cls: "alt " + (verb === "Deposit" ? "dep" : "wd") + (can ? "" : " dim"), label: `<small>${verb}</small><b>${n === "all" ? "All" : fmt(n)}</b>`, action: () => { if (!can) { ui("nope"); return; } act(); showAccount(o, id); } });
    const dep = n => () => { if (deposit(n === "all" ? wallet.coins : n)) { V.bump = "bank"; ui("spend"); } };
    const wd = n => () => { if (withdraw(n === "all" ? Math.max(0, S.acct.bal - fee) : n, fee)) { V.bump = "cash"; ui("coin"); } };
    const B = [];
    for (const n of ACCOUNT.deposit) B.push(btn("bkDep" + n, "Deposit", n, cash >= n, dep(n)));
    B.push(btn("bkDepAll", "Deposit", "all", cash > 0, dep("all")));
    for (const n of ACCOUNT.withdraw) B.push(btn("bkWd" + n, "Withdraw", n, bal >= n + fee, wd(n)));
    B.push(btn("bkWdAll", "Withdraw", "all", bal > fee, wd("all")));
    const close = () => { V.opts = null; H.hideScreen(); };
    const owe = R.owedCards(S.book);
    if (owe > 0) B.push({ id: "bkBill", cls: "alt bk-done", label: `<small>Pay my statement</small><b>${fmt(R.stmtLeft(S.book).min || owe)}</b>`, action: () => showStatement({ back: o }) });
    B.push({ id: "bkDone", cls: "ghost bk-done", label: LINES.done, action: close });
    H.showScreen(html, B, { onBack: close, focus, cls: "bk-card icons" + (o.kind === "atm" ? " atm" : "") });
    return true;
}
export const cardOpen = () => !!V.opts;

// ── a card, drawn (the issuer's colours) ─────────────────────────────────
export function cardArt(def, c, small = false) {
    const no = String(1000 + ((c.opened | 0) * 53 + def.id.length * 977) % 9000).slice(-4);
    return `<div class="bk-cc${small ? " sm" : ""}${def.id === "black" ? " metal" : ""}" style="background:${def.color};color:${def.ink}" aria-hidden="true"><span class="is">${esc(def.issuer === "your bank" ? "" : def.issuer)}</span><span class="nm">${esc(def.name)}</span><span class="chip"></span><span class="no">•••• ${no}</span></div>`;
}

// ── 📬 the statement (the mailbox, the teller, the ATM, 📱) ─────────────────
/** o = { letters: ["stmt" | "late" | "frozen"], back: account-card opts to return to } */
export function showStatement(o = {}) {
    if (!live()) return false;
    const b = S.book, st = b.stmt, left = R.stmtLeft(b), owed = R.owedCards(b);
    const cards = Object.values(b.cards);
    const due = st ? st.due - S.played : 0;
    const stamp = R.isFrozen(b) ? ["FROZEN", "frozen"] : st && st.late && !st.ok ? ["LATE", "late"] : st && st.ok ? ["PAID", "paid"] : ["STATEMENT", ""];
    const rows = cards.map(c => { const d = defOf(c.id) || { name: c.id, color: "#555", ink: "#fff", issuer: "", id: c.id }; return `<div class="bk-row">${cardArt(d, c, true)}<span class="bk-rt"><b>${esc(d.name)}</b><small>${fmt(c.bal)} of ${fmt(c.limit)}${c.pts ? ` · ${fmt(c.pts)} pts` : ""}</small></span><b class="bk-rn">${fmt(c.bal)}</b></div>`; }).join("");
    const letters = (o.letters || []).filter(k => k !== "stmt").map(k => `<p class="bk-letter">${k === "frozen" ? CL.frozenLetter : CL.letter}</p>`).join("");
    const chips = `<span class="cn-chip fine">${icon("coin")}${fmt(st ? Math.min(owed, st.total) : owed)}</span>`
        + (left.min > 0 ? `<span class="cn-chip">${icon("check")}min ${fmt(left.min)}</span>` : "")
        + (st && !st.ok ? `<span class="cn-chip${due <= 0 ? " late" : ""}">${icon("calendar")}${due > 0 ? `${due} day${due === 1 ? "" : "s"}` : "Due now"}</span>` : "");
    const html = `<div class="bk bk-st"><div class="bk-top"><span class="bk-ic">${icon("mail")}</span><div><h2>${CL.stmtTitle}</h2><small>${st ? `No. ${st.n} · ${S.book.autopay ? "autopay on" : "pay at the teller, an ATM or 📱"}` : CL.stmtNone}</small></div>${stamp[0] ? `<span class="cn-stamp ${stamp[1]}">${stamp[0]}</span>` : ""}</div>`
        + letters + `<div class="bk-rows">${rows}</div><div class="cn-chips">${chips}</div></div>`;
    const full = st ? Math.max(left.full, 0) : owed, can = S.acct.bal + Math.floor(wallet.coins);
    const back = () => { if (o.back) showAccount(o.back); else H.hideScreen(); };
    const payN = n => () => { const k = payBill(n); ui(k ? "chaching" : "nope"); showStatement(Object.assign({}, o, { letters: [] })); };
    const B = [];
    if (full > 0) B.push({ id: "bkPayFull", cls: "alt" + (can >= full ? "" : " dim"), label: `<small>Pay in full</small><b>${fmt(full)}</b>`, action: can >= full ? payN(full) : () => ui("nope") });
    if (left.min > 0 && left.min < full) B.push({ id: "bkPayMin", cls: "alt" + (can >= left.min ? "" : " dim"), label: `<small>Pay the minimum</small><b>${fmt(left.min)}</b>`, action: can >= left.min ? payN(left.min) : () => ui("nope") });
    B.push({ id: "bkStDone", cls: "ghost bk-done", label: o.back ? "Back" : "Done", action: back });
    H.showScreen(html, B, { onBack: back, cls: "bk-card bk-stc icons" });
    return true;
}

// ── 📱 💬 Messages › 💳 Wallet ───────────────────────────────────────────
export function pinRow() {
    if (!S.acct.open) return { icon: "💳", color: "#00695C", title: LINES.pinTitle, sub: LINES.pinNone };
    const s = score(), st = S.book.stmt, left = R.stmtLeft(S.book);
    const due = st && !st.ok && left.min > 0 ? ` · ${fmt(left.min)} due` : "";
    return { icon: "💳", color: "#00695C", title: LINES.pinTitle, sub: `${fmt(S.acct.bal)} in the bank · score ${s.score}${due}`, badge: S.mail.filter(m => !m.read).length || 0 };
}
export function pinHtml() {
    if (!S.acct.open) return `<div class="bk-ph"><div class="bk-box"><h4>${icon("bank")}${LINES.pinTitle}</h4>${LINES.pinNoneLong}</div></div>`;
    const s = score(), pos = Math.round(((s.score - SCORE.min) / (SCORE.max - SCORE.min)) * 100), b = S.book;
    const why = s.top.map(p => `<div class="bk-why ${p.pts > 0 ? "up" : p.pts < 0 ? "dn" : ""}">${icon(p.pts > 0 ? "up" : p.pts < 0 ? "down" : "dot")}<span>${esc(p.words)}</span></div>`).join("");
    const cards = Object.values(b.cards);
    let h = `<div class="bk-ph">${debitArt()}`;
    h += `<div class="bk-box"><div class="bk-two"><div>${LINES.onYou}<b>${fmt(wallet.coins)}</b></div><div>${LINES.inBank}<b>${fmt(S.acct.bal)}</b></div></div>`
        + `<span class="lp-fine" style="margin-top:5px">${LINES.safe}</span></div>`;
    // pay with: one setting, no prompt at a till
    const pw = payWith(), opt = [["cash", CL.cash], ["debit", CL.debit]].concat(cards.map(c => [c.id, (defOf(c.id) || {}).name || c.id]));
    h += `<div class="bk-box"><h4>${icon("cards")}${CL.payWith}</h4><div class="bk-pw">${opt.map(([v, n]) => `<button class="btn alt bk-pwb${pw === v ? " on" : ""}" data-pw="${esc(v)}">${esc(n)}</button>`).join("")}</div>`
        + `<span class="lp-fine">${pw === "cash" ? "Only what's on you." : pw === "debit" ? "What's on you, then the account." : "Everything on the card (not bets, fines, bail, taxes or a down payment)."}</span></div>`;
    if (cards.length) {
        const st = b.stmt, left = R.stmtLeft(b), owed = R.owedCards(b);
        h += `<div class="bk-box"><h4>${icon("cards")}Cards${R.isFrozen(b) ? ` <span class="bk-frz">FROZEN</span>` : ""}</h4>` + cards.map(c => { const d = defOf(c.id) || {}; return `<div class="bk-row">${cardArt(d, c, true)}<span class="bk-rt"><b>${esc(d.name)}</b><small>${fmt(c.bal)} of ${fmt(c.limit)}${c.pts ? ` · ${fmt(c.pts)} pts` : ""}${c.held ? ` · ${fmt(c.held)} held` : ""}</small></span></div>`; }).join("")
            + `<div class="lp-fine" style="margin-top:4px">${st ? `Statement No. ${st.n}: ${fmt(st.total)}${st.ok ? " · paid ✓" : ` · min ${fmt(left.min)} · ${st.due - S.played > 0 ? `due in ${st.due - S.played} played day${st.due - S.played === 1 ? "" : "s"}` : "due now"}`}` : CL.stmtNone}</div>`
            + `<div class="bk-acts">${owed > 0 ? `${left.min > 0 ? `<button class="btn alt bk-pay" data-n="${left.min}">Pay min · ${fmt(left.min)}</button>` : ""}<button class="btn alt bk-pay" data-n="${owed}">Pay all · ${fmt(owed)}</button>` : ""}`
            + `<button class="btn alt bk-auto${b.autopay ? " on" : ""}">${CL.autopay}: ${b.autopay ? "on" : "off"}</button></div></div>`;
        const rd = redeemables().filter(r => r.have > 0 || r.ok);
        if (rd.length) h += `<div class="bk-box"><h4>${icon("star")}${CL.redeem}</h4>` + rd.map(r => `<button class="btn alt bk-rd${r.ok ? "" : " dim"}" data-r="${r.id}"><span class="bk-rt"><b>${esc(r.name)}</b><small>${esc(r.what)}</small></span><b class="bk-rn">${fmt(r.pts)}</b></button>`).join("") + `</div>`;
    }
    h += `<div class="bk-box"><h4>${icon("chart")}${LINES.score}</h4><div class="bk-score"><b>${s.score}</b><span>${esc(s.tier)}</span></div>`
        + `<div class="bk-gauge" aria-hidden="true"><i style="left:${pos}%"></i></div>`
        + (why ? `<div class="lp-fine" style="margin-top:4px">${LINES.moving}</div>${why}` : "") + `</div>`;
    if (V.msg) h += `<div class="bk-box bk-msg">${esc(V.msg)}</div>`;
    h += `<span class="lp-fine" style="text-align:center">${LINES.noInterest}${ctxAbroad() ? " " + LINES.foreign(Math.round(ACCOUNT.foreignPct * 100)) : ""}</span></div>`;
    V.msg = "";
    return h;
}
/** The Wallet's buttons. */
export function pinWire(el, api) {
    const re = () => { if (api && api.refresh) api.refresh(); else el.innerHTML = pinHtml(), pinWire(el, api); };
    el.querySelectorAll(".bk-pwb").forEach(b => b.addEventListener("click", () => { setPayWith(b.dataset.pw); ui("pick"); re(); }));
    el.querySelectorAll(".bk-pay").forEach(b => b.addEventListener("click", () => { const k = payBill(+b.dataset.n); V.msg = k ? (k >= +b.dataset.n && R.owedCards(S.book) === 0 ? CL.paidAll : CL.paidMin) : CL.cantPay; ui(k ? "chaching" : "nope"); re(); }));
    const a = el.querySelector(".bk-auto");
    if (a) a.addEventListener("click", () => { S.book.autopay = !S.book.autopay; saveSoon(); ui("pick"); re(); });
    el.querySelectorAll(".bk-rd").forEach(b => b.addEventListener("click", () => { const r = redeem(b.dataset.r); const def = REDEEM.find(x => x.id === b.dataset.r); V.msg = r.ok ? CL.redeemed(def) : r.why === "noflight" ? "No booked TKA flight to upgrade yet." : r.why === "points" ? "Not enough points yet." : "Not right now."; ui(r.ok ? "reward" : "nope"); re(); }));
}
const ctxAbroad = () => !!(ctx.region && ctx.region.abroad);
