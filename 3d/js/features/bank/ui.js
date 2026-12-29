// features/bank/ui.js — 🏦 the bank's two pieces of screen: THE ACCOUNT CARD (the teller's window + the ATM — one card)
// and 📱 💬 Messages › 💳 WALLET (a pinned row's view). The house card language (ci/cardui2): drawn icons, never emoji as
// a button's picture; every control ≥ 44 × 40; the sentences that explain stay short; fits a phone upright + sideways.
import { ctx, css } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { icon } from "../../core/icons.js";
import * as H from "../../hud.js";
import { ui } from "../../core/uisfx.js";
import { ACCOUNT, LINES, SCORE, CARD_LINES as CL, REDEEM, LOAN, LOAN_LINES as LL } from "./data.js";
import * as R from "./rules.js";
import { defOf, payBill, payWith, setPayWith, redeem, redeemables } from "./cards.js";
import { saveSoon } from "../../core/save.js";
import { S, deposit, withdraw, score, live, held } from "./index.js";
import * as LO from "./loans.js";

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
.card.bk-card .menu .btn.bk-done, .card.bk-card .menu .btn.bk-sign { grid-column: 1 / -1; min-height: 46px; }
.card.bk-card.atm { background: #F2FBF7; }
@media (max-height: 460px) { .card.bk-card { padding: 8px 14px 8px; } .bk-top { margin-bottom: 6px; } .bk-ic { width: 36px; height: 36px; } .bk-top h2 { font-size: 18px; }
  .bk-tile b { font-size: 24px; } .bk-debit, .bk-fine { display: none; } .card.bk-card .menu { grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); margin-top: 8px; gap: 6px; } .bk-letter { margin: 2px 0 4px; padding: 4px 8px; font-size: 13px; }
  .card.bk-card .menu .btn.bk-done { grid-column: auto; }
  .card.bk-card:not(.bk-loanc) .menu:has(.wd) { grid-template-columns: repeat(7, minmax(0, 1fr)); } .card.bk-card:not(.bk-loanc) .menu:has(.wd) .btn { padding: 6px 3px; min-width: 0; } .card.bk-card:not(.bk-loanc) .menu:has(.wd) .btn small { font-size: 11px; }
  .card.bk-loanc .bk-lrs { display: grid; grid-template-columns: 1fr 1fr; column-gap: 22px; } .card.bk-loanc .menu { grid-template-columns: 1fr 1fr; } .card.bk-loanc .menu .btn.bk-sign { grid-column: auto; } }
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
.bk-ic.sm { width: 36px; height: 36px; } .bk-ic.sm .ic { width: 22px; height: 22px; } .bk-late { color: #C62828; }
.bk-letter.good { border-left-color: #2E7D32; background: #EEF8EF; }
.bk-what { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 17px; margin: 2px 0 8px; } .bk-what span { font: 800 20px var(--font); font-variant-numeric: tabular-nums; }
.bk-terms { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; } .card.bk-loanc .bk-term { min-height: 44px; flex: 1; font-size: 14px; padding: 6px 10px; }
.card.bk-loanc .bk-term.on { background: #00695C; color: #fff; box-shadow: 0 3px 0 #004D40; }
.bk-lrs { border-radius: 12px; background: #F3FAF7; padding: 6px 12px; margin-bottom: 6px; }
.bk-lr { display: flex; justify-content: space-between; padding: 3px 0; font-size: 15px; border-bottom: 1px dashed rgba(0,77,64,.15); } .bk-lr:last-child { border-bottom: 0; }
.bk-lr b { font-variant-numeric: tabular-nums; } .bk-lr.big b { font-size: 19px; }
.lp-hic .ic { width: 1em; height: 1em; vertical-align: -0.12em; }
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
const V = { opts: null, bump: "", msg: "", arm: null };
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
    const owe = R.owedCards(S.book) + R.loansDue(S.book);
    if (owe > 0) B.push({ id: "bkBill", cls: "alt bk-done", label: `<small>Pay my bill</small><b>${fmt(LO.dueNow() || R.owedCards(S.book))}</b>`, action: () => showStatement({ back: o }) });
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
    const ldue0 = R.loansDue(b), lbehind = LO.open().some(L => L.missed > 0 && L.due > 0);
    const stamp = R.isFrozen(b) ? ["FROZEN", "frozen"] : (st && st.late && !st.ok) || lbehind ? ["LATE", "late"] : st && st.ok && !ldue0 ? ["PAID", "paid"] : [st || ldue0 ? "TO PAY" : "", ""];
    const rows = cards.map(c => { const d = defOf(c.id) || { name: c.id, color: "#555", ink: "#fff", issuer: "", id: c.id }; return `<div class="bk-row">${cardArt(d, c, true)}<span class="bk-rt"><b>${esc(d.name)}</b><small>${fmt(c.bal)} of ${fmt(c.limit)}${c.pts ? ` · ${fmt(c.pts)} pts` : ""}</small></span><b class="bk-rn">${fmt(c.bal)}</b></div>`; }).join("");
    const letters = (o.letters || []).map(m => (typeof m === "string" ? { k: m } : m)).filter(m => m.k !== "stmt").map(m => `<p class="bk-letter${/Off|Back|Done/.test(m.k) ? " good" : ""}">${letterOf(m)}</p>`).join("");
    const lrows = LO.open().map(L => `<div class="bk-row"><span class="bk-ic sm">${icon(L.kind === "car" ? "car" : "home")}</span><span class="bk-rt"><b>${esc(L.label || "A loan")}</b><small>${fmt(R.loanOwed(L))} left · ${fmt(L.per)} every 7 days${L.missed ? ` · <b class="bk-late">${L.missed} behind</b>` : ""}${L.repo ? " · car held" : ""}${L.lien ? " · LIEN" : ""}${L.plan ? " · on a plan" : ""}</small></span><b class="bk-rn">${fmt(L.due)}</b></div>`).join("");
    const ldue = R.loansDue(S.book);
    const chips = (cards.length ? `<span class="cn-chip fine">${icon("coin")}${fmt(st ? Math.min(owed, st.total) : owed)}</span>` : "")
        + (ldue > 0 ? `<span class="cn-chip">${icon("bank")}loans ${fmt(ldue)}</span>` : "")
        + (left.min > 0 ? `<span class="cn-chip">${icon("check")}min ${fmt(left.min)}</span>` : "")
        + (st && !st.ok ? `<span class="cn-chip${due <= 0 ? " late" : ""}">${icon("calendar")}${due > 0 ? `${due} day${due === 1 ? "" : "s"}` : "Due now"}</span>` : "");
    const html = `<div class="bk bk-st"><div class="bk-top"><span class="bk-ic">${icon("mail")}</span><div><h2>${CL.stmtTitle}</h2><small>${st ? `No. ${st.n} · ${S.book.autopay ? "autopay on" : "pay at the teller, an ATM or 📱"}` : CL.stmtNone}</small></div>${stamp[0] ? `<span class="cn-stamp ${stamp[1]}">${stamp[0]}</span>` : ""}</div>`
        + letters + `<div class="bk-rows">${rows}${lrows}</div><div class="cn-chips">${chips}</div></div>`;
    const full = st ? Math.max(left.full, 0) : owed, can = S.acct.bal + Math.floor(wallet.coins);
    const back = () => { if (o.back) showAccount(o.back); else H.hideScreen(); };
    const payN = n => () => { const k = payBill(n); ui(k ? "chaching" : "nope"); showStatement(Object.assign({}, o, { letters: [] })); };
    const B = [];
    const dn = LO.dueNow();
    if (ldue > 0) B.push({ id: "bkPayDue", cls: "alt" + (can >= dn ? "" : " dim"), label: `<small>Pay what's due</small><b>${fmt(dn)}</b>`, action: () => { const k = LO.payDue(); ui(k ? "chaching" : "nope"); showStatement(Object.assign({}, o, { letters: [] })); } });
    if (full > 0) B.push({ id: "bkPayFull", cls: "alt" + (can >= full ? "" : " dim"), label: `<small>Pay in full</small><b>${fmt(full)}</b>`, action: can >= full ? payN(full) : () => ui("nope") });
    if (left.min > 0 && left.min < full && !(ldue > 0)) B.push({ id: "bkPayMin", cls: "alt" + (can >= left.min ? "" : " dim"), label: `<small>Pay the minimum</small><b>${fmt(left.min)}</b>`, action: can >= left.min ? payN(left.min) : () => ui("nope") });
    B.push({ id: "bkStDone", cls: "ghost bk-done", label: o.back ? "Back" : "Done", action: back });
    // (the ring starts on something she CAN press: with 25 coins it stood on "Pay what's due · 1,660")
    H.showScreen(html, B, { onBack: back, focus: Math.max(0, B.findIndex(x => !/ dim/.test(x.cls))), cls: "bk-card bk-stc icons" });
    return true;
}

function letterOf(m) {
    const w = m.what || "your loan";
    switch (m.k) {
        case "frozen": return CL.frozenLetter;
        case "late": return CL.letter;
        case "loanLate": return LL.letter(w, "a payment");
        case "loanFreeze": return LL.freeze;
        case "repo": return LL.repo(w, "the dealer");
        case "repoBack": return LL.repoBack(w);
        case "lien": return LL.lien(w);
        case "lienOff": return LL.lienOff;
        case "court": return LL.court;
        case "plan": return LL.plan;
        case "planDone": return LL.planDone;
        default: return CL.letter;
    }
}

// ── 🏦 THE FINANCING SCREEN (Sal's F&I, the bank's loan officer, Tushla, Refael's guy — one screen) ──
/** o = { quotes: [q] (one a term), lender, kind, label, price, who: { name, title } } → Promise<q | null> */
export function showLoan(o) {
    return new Promise(done => {
        const qs = (o.quotes || []).filter(q => q.ok);
        if (!qs.length) { done(null); return; }
        let k = Math.min(qs.length - 1, 1);
        const lender = (LOAN.lenders[o.lender] || LOAN.lenders.bank).name;
        const finish = q => { H.hideScreen(); done(q); };
        const paint = () => {
            const q = qs[k];
            const row = (l, v, cls = "") => `<div class="bk-lr${cls ? " " + cls : ""}"><span>${l}</span><b>${v}</b></div>`;
            const html = `<div class="bk bk-loan"><div class="bk-top"><span class="bk-ic">${icon(o.kind === "car" ? "car" : o.kind === "shop" ? "store" : "home")}</span><div><h2>${LL.screen}</h2><small>${esc(o.who && o.who.name ? `${o.who.name} · ${lender}` : lender)}</small></div></div>`
                + `<div class="bk-what"><b>${esc(o.label || "")}</b><span>${fmt(q.price)}</span></div>`
                + `<div class="bk-terms">${qs.map((x, i) => `<button class="btn alt bk-term${i === k ? " on" : ""}" data-t="${i}">${LL.terms(x.terms)}</button>`).join("")}</div>`
                + `<div class="bk-lrs">${row(LL.down, fmt(q.down), "big")}${row(LL.borrow, fmt(q.loan))}${row(LL.fee, fmt(q.fee))}${row(LL.per, fmt(q.per), "big")}${row(LL.total, fmt(q.down + q.total))}</div>`
                + `<span class="lp-fine">${LL.fine}</span></div>`;
            const card = H.showScreen(html, [
                { id: "bkSign", cls: "alt bk-sign", label: `<small>${LL.sign}</small><b>pay ${fmt(q.down)} now</b>`, action: () => finish(q) },
                { id: "bkLoanBack", cls: "ghost bk-done", label: LL.back, action: () => finish(null) },
            ], { onBack: () => finish(null), cls: "bk-card bk-loanc icons" });
            if (card) card.querySelectorAll(".bk-term").forEach(b => b.addEventListener("click", () => { k = +b.dataset.t; ui("pick"); paint(); }));
        };
        paint();
    });
}

// ── 📱 💬 Messages › 💳 Wallet ───────────────────────────────────────────
export function pinRow() {
    if (!S.acct.open) return { icon: "💳", color: "#00695C", title: LINES.pinTitle, sub: `${fmt(wallet.coins)} on you · ${LINES.pinNone}` };
    const s = score(), st = S.book.stmt, left = R.stmtLeft(S.book);
    const dn = LO.dueNow(), due = dn > 0 ? ` · ${fmt(dn)} due` : "";
    return { icon: "💳", color: "#00695C", title: LINES.pinTitle, sub: `${fmt(wallet.coins)} on you · ${fmt(S.acct.bal)} in the bank · score ${s.score}${due}`, badge: S.mail.filter(m => !m.read).length || 0 };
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
        h += `<div class="bk-box"><h4>${icon("cards")}Cards${R.isFrozen(b) ? ` <span class="bk-frz">FROZEN</span>` : held() ? ` <span class="bk-frz">❄️ Frozen until ${new Date(S.hold.until).toLocaleTimeString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}</span>` : ""}</h4>` + cards.map(c => { const d = defOf(c.id) || {}; return `<div class="bk-row">${cardArt(d, c, true)}<span class="bk-rt"><b>${esc(d.name)}</b><small>${fmt(c.bal)} of ${fmt(c.limit)}${c.pts ? ` · ${fmt(c.pts)} pts` : ""}${c.held ? ` · ${fmt(c.held)} held` : ""}</small></span></div>`; }).join("")
            + `<div class="lp-fine" style="margin-top:4px">${st ? `Bill No. ${st.n}: ${fmt(st.total)}${st.ok ? " · paid ✓" : ` · min ${fmt(left.min)} · ${st.due - S.played > 0 ? `pay it in the next ${st.due - S.played === 1 ? "day" : `${st.due - S.played} days`} you play` : "due now"}`}` : CL.stmtNone}</div>`
            + `<div class="bk-acts">${owed > 0 ? `${left.min > 0 ? `<button class="btn alt bk-pay" data-n="${left.min}">Pay min · ${fmt(left.min)}</button>` : ""}<button class="btn alt bk-pay" data-n="${owed}">Pay all · ${fmt(owed)}</button>` : ""}`
            + `<button class="btn alt bk-auto${b.autopay ? " on" : ""}">${CL.autopay}: ${b.autopay ? "on" : "off"}</button></div></div>`;
        const rd = redeemables().filter(r => r.have > 0 || r.ok);
        if (rd.length) h += `<div class="bk-box"><h4>${icon("star")}${CL.redeem}</h4>` + rd.map(r => `<button class="btn alt bk-rd${r.ok ? "" : " dim"}" data-r="${r.id}"><span class="bk-rt"><b>${esc(r.name)}</b><small>${esc(r.what)}</small></span><b class="bk-rn">${fmt(r.pts)}</b></button>`).join("") + `</div>`;
    }
    const ls = LO.open();
    if (ls.length) {
        h += `<div class="bk-box"><h4>${icon("bank")}Loans</h4>` + ls.map(L => `<div class="bk-row"><span class="bk-ic sm">${icon(L.kind === "car" ? "car" : "home")}</span><span class="bk-rt"><b>${esc(L.label || "A loan")}</b><small>${fmt(R.loanOwed(L))} left · ${fmt(L.per)} every 7 days${L.due ? ` · ${fmt(L.due)} due` : ""}${L.missed ? ` · ${L.missed} behind` : ""}${L.repo ? " · car held at the dealer" : ""}${L.lien ? " · LIEN" : ""}${L.plan ? " · on a plan" : ""}</small></span></div>`
            + `<div class="bk-acts">${L.due > 0 ? `<button class="btn alt bk-lpay" data-id="${esc(L.id)}" data-n="${L.due}">Pay due · ${fmt(L.due)}</button>` : ""}<button class="btn alt bk-loff" data-id="${esc(L.id)}">Pay off · ${fmt(R.payoffOf(L))}</button></div>`).join("") + `</div>`;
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
    el.querySelectorAll(".bk-lpay").forEach(b => b.addEventListener("click", () => { const k = LO.payLoans(+b.dataset.n, null); V.msg = k ? `Paid ${fmt(k)}.` : CL.cantPay; ui(k ? "chaching" : "nope"); re(); }));
    el.querySelectorAll(".bk-loff").forEach(b => b.addEventListener("click", () => { if (V.arm !== b.dataset.id) { V.arm = b.dataset.id; V.msg = "Tap Pay off again to pay it all now."; ui("pick"); re(); return; } V.arm = null; const k = LO.payOff(b.dataset.id); V.msg = k ? "Paid off. Free and clear." : CL.cantPay; ui(k ? "reward" : "nope"); re(); }));
    el.querySelectorAll(".bk-rd").forEach(b => b.addEventListener("click", () => { const r = redeem(b.dataset.r); const def = REDEEM.find(x => x.id === b.dataset.r); V.msg = r.ok ? CL.redeemed(def) : r.why === "noflight" ? "No booked TKA flight to upgrade yet." : r.why === "points" ? "Not enough points yet." : "Not right now."; ui(r.ok ? "reward" : "nope"); re(); }));
}
const ctxAbroad = () => !!(ctx.region && ctx.region.abroad);
