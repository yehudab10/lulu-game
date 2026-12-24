// ─────────────────────────────────────────────────────────────────────────
//  features/bank — 🏦 BANK ACCOUNTS (+ later CARDS and LOANS) — roadmap 56, ci/bank; the owner 2026-12-06: "bank
//  accounts and credit cards … different versions of cards depending on credit … same thing with loans and cars and
//  houses". Plan + every decision: 3d/docs/next/ci-bank.md. Behind its own switch (data.js › SWITCH; ?bank=1).
//
//  Built ON what stands: features/heist's bank in each town (the lobby, the teller at her window) and useit's ATM out
//  front. No second bank.
//   • the TELLER (a person, her own lines — Gitty in Lakewood, Rhoda in Midwood): ✋ at her window → open an account
//     (free), 💰 deposit / withdraw on the account card, 📈 her score in plain words
//   • the ATM (useit › town.js asks ctx.bank.atm): the same account card
//   • the DEBIT CARD: garage/buy.js › pay() asks ctx.bank.cover(short) when her pocket is short — the account tops it up,
//     no prompt (the calm budget). Abroad + 3 % (ACCOUNT.foreignPct)
//   • what reaches the account: a COURT FINE (law/rules.js › levyCoins → ctx.bank.levy). What doesn't: pickpockets,
//     snatchers, bail, the release fee, the ER (they take what's in her pocket) — see the notes
//   • the CREDIT SCORE (rules.js › score) from what the game already tracks; 📱 💬 Messages › 💳 Wallet (one pinned row)
//   • the teller reacts to her standing through ctx.connect rows (never a number in a toast)
//  Nothing pays her (golden rule 5): no interest, no bonus. Dina's mode: none of it.
//
//  ctx.bank { on, open, balance, score(), cover(short, why), levy(n, why), deposit(n), withdraw(n), atm(where), addAtm(def),
//             account(), debug }
//  Events: bank:open · bank:move {k: dep | wd | debit | levy, n} · bank:score
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet, flushShared, shared } from "../../core/save.js";
import { current } from "../interiors/engine.js";
import { icon } from "../../core/icons.js";
import { SWITCH, ACCOUNT, BANKS, LINES } from "./data.js";
import { BANK as HB } from "../heist/data.js";
import * as R from "./rules.js";
import { showAccount, pinHtml, pinRow, pinWire, showStatement } from "./ui.js";
import * as CA from "./cards.js";
import { CARD_LINES as CL, LOAN_LINES as LL } from "./data.js";
import * as LO from "./loans.js";
import * as FI_ from "./file.js";
import { FILE } from "./data.js";

// ── the switch (the abroad/region.js way) ────────────────────────────────
const Q = typeof location !== "undefined" ? location.search : "";
const QB = new URLSearchParams(Q).get("bank");
if (QB === "1" || QB === "on") SWITCH.on = true;
if (QB === "0" || QB === "off") SWITCH.on = false;
// (other features' tests: off unless asked — ?bank=1 or &enable=…bank… named explicitly, never by "all")
if (ctx.TEST && QB == null) SWITCH.on = /[?&]enable=[^&]*\bbank\b/.test(Q);

export const S = store("bank", { v: 1, acct: R.blankAccount(), played: 0, day: null, book: R.blankBook(), mail: [], pitched: {}, called: -1, repoAt: -1, lid: "", lseq: 0 });
S.acct = R.sane(S.acct);
S.book = R.saneBook(S.book);
if (!Array.isArray(S.mail)) S.mail = [];
if (!S.pitched || typeof S.pitched !== "object") S.pitched = {};
if (typeof S.played !== "number") S.played = 0;
/** (loans.js' payment plan skips the coins the bank itself hands her) */
export const GARN = { skip: false };

const pick = a => a[Math.floor(Math.random() * a.length)];
export const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
const abroad = () => !!(ctx.region && ctx.region.abroad);
export const townId = () => (ctx.town && ctx.town.active && ctx.town.id) || "lakewood";
export const bankOf = (town = townId()) => BANKS[town] || BANKS.lakewood;
export const bankName = (town = townId()) => (HB[town] || HB.lakewood).name;
export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 60) LOG.shift(); };

// ── the played-day clock (only days she plays count — City Hall's property-tax rule; its own counter) ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) {
    if (S.day === d) return false;
    S.day = d; S.played++;
    try { CA.cardDay(); } catch (e) { console.error("[bank] cards day", e); }
    saveSoon();
    emit("bank:day", { played: S.played });
    return true;
}
let tickT = 0;
hook("hud", dt => {
    if (!live() || (tickT += dt) < 1) return;
    tickT = 0;
    if ((ctx.state === "playing" || ctx.state === "footRun") && !ctx.paused) newDay();
    try { LO.collectorTick(1); } catch (e) { /* */ }
});

// ── money moves (the wallet is her pocket; S.acct the account) ────────────
function toPocket(n) { if (n > 0) { GARN.skip = true; try { wallet.add(n); } finally { GARN.skip = false; } flushShared(); } }
export function openAccount() {
    if (!live() || S.acct.open) return false;
    R.openAccount(S.acct, S.played);
    saveSoon(); note("open"); emit("bank:open", {}); emit("stat", { id: "bankOpened", n: 1 });
    return true;
}
export function deposit(n) {
    if (!live()) return 0;
    const k = Math.min(Math.floor(n) || 0, wallet.coins);
    if (!S.acct.open || !(k > 0) || !wallet.spend(k)) return 0;
    R.deposit(S.acct, k, k);
    saveSoon(); note("dep", { n: k }); emit("bank:move", { k: "dep", n: k });
    return k;
}
export function withdraw(n, fee = 0) {
    if (!live()) return 0;
    const r = R.withdraw(S.acct, n, fee);
    if (!r.cash) return 0;
    toPocket(r.cash);
    saveSoon(); note("wd", { n: r.cash, fee: r.fee }); emit("bank:move", { k: "wd", n: r.cash, fee: r.fee });
    return r.cash;
}
/** THE DEBIT CARD — garage/buy.js › pay(): her pocket is `short` coins short → the account covers it (all or nothing). */
export function cover(short, why = "buy") {
    if (!live() || !S.acct.open || CA.payWith() === "cash") return false;
    const r = R.cover(S.acct, short, abroad());
    if (!r.ok) return false;
    toPocket(r.give);
    saveSoon(); note("debit", { n: r.take, fee: r.fee, why }); emit("bank:move", { k: "debit", n: r.take, fee: r.fee });
    return true;
}
/** What the LAW takes from the account (law/rules.js › levyCoins: a court fine her pocket couldn't cover). → taken */
export function levy(n, why = "court") {
    if (!live()) return 0;
    const k = R.levy(S.acct, n, why);
    if (k) { saveSoon(); note("levy", { n: k, why }); emit("bank:move", { k: "levy", n: k }); }
    return k;
}

// ── the credit score: from what the game already tracks ──────────────────
export function facts() {
    const b = S.book;
    const f = { open: S.acct.open, age: Math.max(0, S.played - S.acct.opened), onTime: b.onTime, late: b.late, lateAgo: b.lateAt >= 0 ? S.played - b.lateAt : null, util: R.utilOf(b) };
    try { const T = ctx.cityhall && ctx.cityhall.tax; if (T) { f.lien = !!(T.lienOn && T.lienOn()); f.taxLate = !!(T.ledger && T.ledger.letter); } } catch (e) { /* no city hall */ }
    try { f.warrant = ((shared.get().wanted) || []).length > 0; } catch (e) { /* */ }
    const ls = Object.values(b.loans || {});
    if (S.repoAt >= 0) { f.repo = true; f.repoAgo = S.played - S.repoAt; }
    f.collections = ls.some(L => L.missed >= 3 && L.due > 0);
    try { if (ctx.cameras && ctx.cameras.tickets) f.camLate = ctx.cameras.tickets().filter(t => (t.stage === "late" || t.stage === "summons") && t.owed > 0).length; } catch (e) { /* */ }
    return f;
}
export const score = () => R.score(facts());

// ── the ATMs: the towns' (useit › town.js) + later ones (abroad's cities: ctx.bank.addAtm) ──
const ATMS = [];
/** Another ATM: { id, name, foreign } — its own ✋ calls ctx.bank.atm(id). */
export function addAtm(def) { if (def && def.id && !ATMS.some(a => a.id === def.id)) ATMS.push(def); return def; }
/** The ATM card (or the machine's dry line when there's no account) — `where` an addAtm id, or a town's own. */
export function atm(where = "") {
    if (!live()) return false;
    const A = ATMS.find(a => a.id === where) || null;
    if (!S.acct.open) return false;
    showAccount({ kind: "atm", foreign: !!(A && A.foreign), name: A ? A.name : bankName() });
    return true;
}

// ── the teller: heist's "💬 Talk to the teller" becomes her account window (the room is heist's; one hotspot changes) ──
on("interior:enter", ({ id }) => {
    if (id !== "bank" || !live()) return;
    const rt = current();
    if (!rt || rt.def.id !== "bank") return;
    const h = rt.hots.find(x => x.id === "teller");
    if (!h || h.bank) return;
    const chat = h.action;
    h.bank = true; h.label = LINES.hand;
    h.action = r => teller(r, chat);
});
async function teller(rt, chat) {
    if (ctx.late && ctx.late.gone) return rt.say(bankOf(townId()).teller, ctx.late.debug.L.bank, { emoji: "🏦", person: rt.byId.teller });          // 🌊 (features/latelulu: that account is very sorry)
    const town = townId(), B = bankOf(town), who = rt.byId.teller;
    const opts = { emoji: "🏦", color: B.tellerColor, person: who };
    const sayT = l => rt.say(B.teller, l, opts), chooseT = (q, o) => rt.choose(B.teller, q, o, opts);
    if (!S.acct.open) {
        const i = await chooseT(pick(LINES.pitch[town] || LINES.pitch.lakewood), [LINES.open, LINES.chat, LINES.nah]);
        if (rt.disposed || i < 0 || i === 2) return;
        if (i === 1) return chat(rt);
        openAccount();
        await sayT(LINES.opened[town] || LINES.opened.lakewood);
        if (rt.disposed) return;
        showAccount({ kind: "teller", name: bankName(town), who: B.teller });
        return;
    }
    const line = (ctx.connect && ctx.connect.greet && ctx.connect.greet("bank")) || pick(LINES.hello[town] || LINES.hello.lakewood);
    const owe = CA.owedCards(), sec = S.book.cards.secured, due = LO.dueNow();
    // (golden rule 13: what she owes is ONE row on the menu — never a gate in front of what she came for)
    const ops = [[LINES.money, "money"]];
    if (due > 0) ops.push([LL.dueRow(CA.fmt(due)), "bill"]);
    else if (owe > 0) ops.push([CL.payBill(CA.fmt(owe)), "bill"]);
    ops.push([CL.apply, "apply"]);
    if (sec && sec.bal === 0) ops.push([CL.securedClose, "close"]);
    if (FI_.loanRow()) ops.push([FILE.lines.row, "cosign"]);       // (ci/freedom: a loan's score — a cosigner, file.js)
    ops.push([LINES.scoreAsk, "score"], [LINES.chat, "chat"], [LINES.nah, "nah"]);
    const k = await chooseT(line, ops.map(o => o[0]));
    const a = k >= 0 && ops[k] ? ops[k][1] : "nah";
    if (rt.disposed || a === "nah") return;
    if (a === "chat") return chat(rt);
    if (a === "bill") { showStatement({}); return; }
    if (a === "apply") { await CA.offerAt("bank", { say: sayT, choose: chooseT }); return; }
    if (a === "cosign") { await FI_.loanCosign({ say: sayT, choose: chooseT }); return; }
    if (a === "close") { if (R.closeCard(S.book, S.acct, "secured")) { if (S.book.payWith === "secured") S.book.payWith = "debit"; saveSoon(); await sayT("Closed. Your deposit's back in the account, every coin. Look at you, graduating."); } return; }
    if (a === "score") {
        const s = score();
        await sayT(s.score == null ? LINES.noFile : LINES.scoreSay(s.score, s.tier, s.top[0] ? s.top[0].words + "." : "", s.top[1] ? s.top[1].words + "." : ""));
        return;
    }
    showAccount({ kind: "teller", name: bankName(town), who: B.teller });
}

// ── 📱 💬 Messages › 💳 Wallet (one pinned row) ───────────────────────────
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "bank", order: 58, head: "Wallet", headIcon: icon("cards"), visible: () => live() && !(ctx.party && ctx.party.active && !S.acct.open),
            row: pinRow, render(el, api) { el.innerHTML = pinHtml(); pinWire(el, api); } });
    } catch (e) { console.warn("[bank] phone", e); }
});

// ── the people who react to her standing (ctx.connect rows — a person, a line, never a number in a toast) ──
on("boot", () => {
    const C = ctx.connect;
    if (!C || !C.add) return;
    if (C.PEOPLE && !C.PEOPLE.teller) C.PEOPLE.teller = { name: "The teller", at: "the bank", icon: "🏦", color: "#00897B" };
    const sc = () => (live() ? score().score : null);
    C.add({ id: "bankGood", who: "teller", where: "greet:bank", cap: { days: 3 },
        when: () => sc() != null && sc() >= 740,
        line: () => "Look who it is — the most responsible customer we've got. The manager wants to shake your hand. He's at lunch. Since Tuesday.",
        effect: () => { }, knows: () => "a customer in very good standing" });
    C.add({ id: "bankWarrant", who: "teller", where: "greet:bank", cap: { days: 3 },
        when: () => live() && S.acct.open && facts().warrant,
        line: () => "Lulu. Sweetie. There's a… a POLICE thing on your file. I'm not judging. My cousin's on a poster too. It's bad for the score, that's all.",
        effect: () => { }, knows: () => "saw the police note on your file" });
});

// ── a timed HOLD on her credit cards (features/phonestore's Bureau of Beeps, roadmap 59 (c)) ──
// While it lasts: no card payments, no new card, no new loan — exactly the freeze's effect, but NOT the freeze's cause: her
// credit score and her missed payments are untouched, and her debit card + cash keep working. Lifts by itself (real clock).
/** A hold on her cards for `ms` (from now; a longer one already on wins). → its end (ms) */
export function hold(ms, why = "") {
    const until = Date.now() + Math.max(0, +ms || 0);
    if (!S.hold || !(S.hold.until >= until)) S.hold = { until, why: String(why || "").slice(0, 24) };
    saveSoon(); note("hold", { until: S.hold.until, why: S.hold.why });
    emit("bank:hold", { until: S.hold.until, why: S.hold.why });
    return S.hold.until;
}
/** Is a hold on now? */
export const held = () => !!(S.hold && S.hold.until > Date.now());

// ── the service ──────────────────────────────────────────────────────────
ctx.bank = {
    get on() { return live(); },
    get open() { return live() && S.acct.open; },
    /** Coins in the account (0 when off / no account). */
    get balance() { return live() && S.acct.open ? S.acct.bal : 0; },
    get played() { return S.played; },
    score, facts, cover, levy, deposit, withdraw, atm, addAtm, openAccount,
    /** A timed hold on her credit cards (the Bureau): hold(ms, why) → its end · held() · heldUntil (ms | 0). */
    hold, held, get heldUntil() { return held() ? S.hold.until : 0; },
    // ── cards (landing 2) ──
    offerable: CA.offerable, charge: CA.charge, canPay: CA.canPay, payWith: CA.payWith, setPayWith: CA.setPayWith, applyFor: CA.applyFor, offerAt: CA.offerAt,
    addCard: CA.addCard, payBill: CA.payBill, redeem: CA.redeem, lounge: CA.lounge, readMail: CA.readMail, worth: CA.worth, things: CA.things,
    get owed() { return live() ? CA.owedCards() : 0; },
    cards: () => (live() ? Object.values(S.book.cards).map(c => Object.assign({ name: (CA.defOf(c.id) || {}).name }, c)) : []),
    get statement() { return live() && S.book.stmt ? Object.assign({ left: R.stmtLeft(S.book) }, S.book.stmt) : null; },
    // ── loans (landing 3) ──
    /** Is the loans' world on (the switch + an account)? realestate's mortgage desk + its tick ask. */
    loansOn: () => live(),
    loans: () => (live() ? LO.loans().map(L => Object.assign({ owed: R.loanOwed(L), payoff: R.payoffOf(L) }, L)) : []),
    get debt() { return live() ? R.owedCards(S.book) + R.loansOwed(S.book) : 0; },
    get due() { return LO.dueNow(); },
    blocked: LO.blocked, blockLine: LO.blockLine, quotes: LO.quotes, canFinance: LO.canFinance, canDown: LO.canDown, payDown: LO.payDown,
    loanScreen: LO.offer, sign: LO.sign, payLoans: LO.payLoans, payDue: LO.payDue, payOff: LO.payOff,
    loanOn: LO.loanOn, payoffFor: LO.payoffFor, settleSale: LO.settleSale, lien: LO.lienOn, carry: LO.carry,
    account: () => (live() ? { open: S.acct.open, bal: S.acct.bal, opened: S.acct.opened, log: S.acct.log.slice() } : null),
    ACCOUNT,
    debug: {
        S, LOG, R, SWITCH, ATMS, newDay, teller, showAccount, pinHtml, CA, showStatement, LO,
        on(v = true) { SWITCH.on = !!v; },
        /** Move the played-day clock on n days (tests). */
        days(n = 1) { for (let k = 0; k < n; k++) { S.day = null; S.played++; try { CA.cardDay(); } catch (e) { console.error(e); } } saveSoon(); return S.played; },
        reset() { S.acct = R.blankAccount(); S.book = R.blankBook(); S.mail = []; S.pitched = {}; S.played = 0; S.day = null; S.called = -1; S.repoAt = -1; S.hold = null; saveSoon(); },
    },
};
