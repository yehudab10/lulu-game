// features/bank/loans.js — 🏦 LOANS (landing 3): a car at Sal's F&I · Tushla's tablet · Refael's "guy", a home or a shop
// building at the bank's loan officer (realestate's mortgage desk — ONE mortgage system: realestate's own per-day
// mortgages carry over to this at what's left, mortgage.js › tick asks `carry`). The rules are pure in rules.js (loanQuote ·
// openLoan · loanPost · loanPay · loanCheck · payoffOf · carryOver); every number in data.js › LOAN.
//   • the FINANCING SCREEN (ui.js › showLoan): the lender's offer for each term — down now, borrowed, the fee (all of it),
//     each statement, paid back in all — Sign / Not now. Down payments are cash or debit, never a card.
//   • payments come due on her statement (every 7 played days); on the due day the bank takes what's due from the account,
//     then her pocket (never below 0). Short → missed → the ladder (data.js › LOAN.ladder): a letter · the cards frozen + no new
//     loans · Mendy the polite collector (a call ≤ 1 a played day, never abroad) + a car loan's car REPOSSESSED to the dealer
//     (ctx.cars kind "repo" — never while she's in it, never her last car) / a home loan's LIEN (no buying or selling homes) ·
//     a hearing in Courtroom 2B → the payment plan (a tenth of what she earns). Caught up → all of it undone.
//   • the bank NEVER takes a home, her last car, or coins she doesn't have.
//   • THE LEDGER: a note in this device's storage (not the 💾 save code) of the cards' + loans' state; a restored older save
//     code on this device gets the newer debts back at boot (casino/purse.js's pattern) — nobody un-borrows by restoring.
import { ctx, on, emit } from "../../core/ctx.js";
import { saveSoon, saveNow, wallet, flushShared, shared } from "../../core/save.js";
import { LOAN, LOAN_LINES as LL, LOAN_COURT as LC } from "./data.js";
import * as R from "./rules.js";
import { S, live, score, note, GARN, held } from "./index.js";
import * as FI_ from "./file.js";
import { showLoan } from "./ui.js";
import { SKINS } from "../../car.js";

const B = () => S.book;
const fmt = n => Math.round(n).toLocaleString("en-US");
const pick = a => a[Math.floor(Math.random() * a.length)];
const abroad = () => !!(ctx.region && ctx.region.abroad);
export const loans = () => Object.values(B().loans || {});
export const open = () => loans().filter(L => R.loanOwed(L) > 0);
export const lienOn = () => live() && loans().some(L => L.lien);
/** Everything due right now: the loans' payments + the cards' minimum still to pay. */
export const dueNow = () => (live() ? R.loansDue(B()) + R.stmtLeft(B()).min : 0);

// ── can she borrow? ──────────────────────────────────────────────────────
/** "" (yes) | "account" | "frozen" | "hold" (the Bureau's timed hold) | "lien" | "one" | "off" */
export function blocked(kind = "car") {
    if (!live()) return "off";
    if (!S.acct.open) return "account";
    if (R.isFrozen(B())) return "frozen";
    if (held()) return "hold";
    if ((kind === "home" || kind === "shop") && lienOn()) return "lien";
    if (kind === "car" && open().some(L => L.kind === "car")) return "one";
    return "";
}
export const blockLine = (why, q) => (why === "score" ? LL.no.score(score().score | 0, q && q.need) : why === "down" ? LL.no.down(fmt((q && q.down) || 0)) : typeof LL.no[why] === "string" && LL.no[why] ? LL.no[why] : LL.no.frozen);
/** Every term's quote for a price: o = { lender, kind, price, first } → [q] (q.ok false → q.why) */
export function quotes(o) {
    const n = (LOAN.terms[o.kind] || LOAN.terms.car).length, sc = FI_.floor(score().score | 0);   // (ci/freedom: Bubbe cosigned → the worst tier, file.js)
    const out = [];
    for (let i = 0; i < n; i++) out.push(R.loanQuote({ score: sc, price: o.price, kind: o.kind, lender: o.lender, first: !!o.first, term: i }));
    return out;
}
/** Would she be offered financing on this at all (for a menu row)? */
export function canFinance(kind, price) { if (blocked(kind)) return false; const q = quotes({ kind, price, lender: "bank" })[0]; return !!(q && q.ok); }
/** The down payment: her pocket, then the account (the debit card) — never a card. → paid? */
export function payDown(n) {
    n = Math.max(0, Math.floor(n) || 0);
    if (!n) return true;
    if (wallet.coins < n && ctx.bank && ctx.bank.cover) ctx.bank.cover(n - Math.floor(wallet.coins), "down");
    return wallet.coins >= n && wallet.spend(n);
}
/** Can she cover a down payment of n right now (pocket + account)? */
export const canDown = n => wallet.coins + (live() && S.acct.open ? S.acct.bal : 0) >= n;

/** The financing screen. o = { lender, kind, what, label, price, first, who } → the signed-for quote | { ok: false, why } |
 *  null (Not now). Nothing is paid or signed here: the seller delivers the thing, then calls `sign(q, meta)`. */
export async function offer(o) {
    const why = blocked(o.kind);
    if (why) return { ok: false, why };
    const qs = quotes(o);
    if (!qs[0].ok) return { ok: false, why: qs[0].why, need: qs[0].need };
    const q = await showLoan(Object.assign({ quotes: qs }, o));
    if (!q) return null;
    if (!canDown(q.down)) return { ok: false, why: "down", down: q.down };
    return q;
}
/** Sign it (after the seller delivered): meta = { kind, what, label, id? }. → the loan | null */
export function sign(q, meta = {}) {
    if (!live()) return null;
    const r = R.openLoan(B(), q, Object.assign({ day: S.played }, meta));
    if (!r.ok) return null;
    saveSoon(); writeLedger();
    note("loan", { id: r.loan.id, n: q.loan, fee: q.fee, kind: r.loan.kind });
    emit("bank:loan", { id: r.loan.id, phase: "signed", n: q.loan, fee: q.fee, kind: r.loan.kind, lender: q.lender });
    emit("stat", { id: "bankLoans", n: 1 });
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "🏦 The bank", emoji: "🏦", color: "#00695C", msg: LL.signed(r.loan.label || "It", fmt(r.loan.per), r.loan.terms), thread: "bank", dur: 4 }); } catch (e) { /* no phone */ }
    return r.loan;
}

// ── paying ───────────────────────────────────────────────────────────────
/** Pay `n` toward the loans (what's due first; with `id`, the rest off that loan): from the account, then her pocket.
 *  → paid */
export function payLoans(n, id = null) {
    if (!live()) return 0;
    const owe = id ? R.loanOwed(B().loans[id] || { total: 0, paid: 0 }) : R.loansDue(B());
    n = Math.min(Math.floor(n) || 0, owe, S.acct.bal + Math.floor(wallet.coins));
    if (n <= 0) return 0;
    const fromAcct = Math.min(n, S.acct.bal), fromPocket = n - fromAcct;
    if (fromPocket > 0 && !wallet.spend(fromPocket)) return 0;
    S.acct.bal -= fromAcct;
    const r = R.loanPay(B(), n, id);
    if (r.used < n) S.acct.bal += Math.min(fromAcct, n - r.used);
    after(r);
    flushShared(); saveSoon(); writeLedger();
    note("loanPay", { n: r.used, id }); emit("bank:pay", { n: r.used, loan: true });
    return r.used;
}
/** Everything due now (the loans, then the cards' minimum). → paid */
export function payDue() {
    let k = 0;
    const ld = R.loansDue(B());
    if (ld > 0) k += payLoans(ld);
    const m = R.stmtLeft(B()).min;
    if (m > 0 && ctx.bank && ctx.bank.payBill) k += ctx.bank.payBill(m);
    return k;
}
/** Pay a loan off today (what's left, half the unearned fee waived). → paid */
export function payOff(id) {
    const L = B().loans[id];
    if (!live() || !L) return 0;
    const amt = R.payoffOf(L);
    if (S.acct.bal + Math.floor(wallet.coins) < amt) return 0;
    const fromAcct = Math.min(amt, S.acct.bal), fromPocket = amt - fromAcct;
    if (fromPocket > 0 && !wallet.spend(fromPocket)) return 0;
    S.acct.bal -= fromAcct;
    R.payOffLoan(B(), id);
    after({ caught: [id], done: [id] });
    flushShared(); saveSoon(); writeLedger();
    note("payoff", { id, n: amt }); emit("bank:loan", { id, phase: "paidOff", n: amt });
    return amt || 1;
}
/** The loan on `what` (a car key / a home id) — or null. */
export const loanOn = what => open().find(L => L.what === String(what)) || null;
export const payoffFor = what => { const L = loanOn(what); return L ? R.payoffOf(L) : 0; };
/** A financed home is sold (realestate): the proceeds `n` pay the loan off first. → { ok, paid, short } — short > 0: the
 *  sale doesn't cover it; nothing happens (she brings the rest, or keeps the home). */
export function settleSale(what, n) {
    const L = loanOn(what);
    if (!L) return { ok: true, paid: 0, short: 0 };
    const p = R.payoffOf(L);
    if (n < p) return { ok: false, paid: 0, short: p - Math.max(0, Math.floor(n)) };
    R.payOffLoan(B(), L.id);
    after({ caught: [L.id], done: [L.id] });
    saveSoon(); writeLedger();
    note("sold", { id: L.id, n: p }); emit("bank:loan", { id: L.id, phase: "sold", n: p });
    return { ok: true, paid: p, short: 0 };
}

// ── undoing the ladder when she's caught up / paid off ────────────────────
function after(r) {
    for (const id of r.caught || []) {
        const L = B().loans[id];
        if (!L || L.due > 0) continue;
        const was = L.missed;
        L.missed = 0;
        if (L.repo) { giveBack(L); }
        if (L.lien) { L.lien = false; mail("lienOff"); }
        if (L.plan) { L.plan = false; mail("planDone"); }
        L.court = false;
        if (was) emit("bank:loan", { id, phase: "caughtUp" });
    }
    for (const id of r.done || []) {
        const L = B().loans[id];
        if (!L) continue;
        if (L.repo) giveBack(L);
        delete B().loans[id];
        emit("stat", { id: "bankLoansPaid", n: 1 });
        try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: "🏦 The bank", emoji: "🏦", color: "#00695C", msg: LL.paidOff(L.label || "It"), thread: "bank", dur: 4 }); } catch (e) { /* */ }
    }
}
function mail(k, what = "") { S.mail.push({ k, n: B().stmt ? B().stmt.n : 0, read: false, what }); if (S.mail.length > 8) S.mail.shift(); }

// ── the played day (cards.js › cardDay calls this first) ──────────────────
/** On the statement's due day: take what's due (the account, then her pocket), then whatever's still due misses. */
export function loanDay() {
    const b = B(), st = b.stmt;
    if (!st || st.lchk || S.played < st.due) return;
    if (!open().length) { st.lchk = true; return; }
    const due = R.loansDue(b);
    if (due > 0) {
        const take = Math.min(due, S.acct.bal + Math.floor(wallet.coins));
        if (take > 0) payLoans(take);
    }
    const missed = R.loanCheck(b, S.played);
    for (const m of missed) step(b.loans[m.id]);
    saveSoon(); writeLedger();
}
/** One step down the ladder for loan L (it just missed). */
function step(L) {
    if (!L) return;
    const D = LOAN.ladder, what = L.label || "your loan";
    note("missed", { id: L.id, n: L.missed });
    emit("bank:loan", { id: L.id, phase: "missed", missed: L.missed });
    if (L.missed === D.letter) mail("loanLate", what);
    else if (L.missed === D.freeze) mail("loanFreeze", what);
    if (L.missed >= D.collector) {
        if (L.kind === "car") repo(L);
        else if (!L.lien) { L.lien = true; mail("lien", what); emit("bank:loan", { id: L.id, phase: "lien" }); }
    }
    if (L.missed >= D.court && !L.court && !L.plan) { L.court = true; mail("court", what); addCourtCase(L); }
}

// ── 🚛 repossession (ctx.cars: the car's record becomes "repo" — at the dealer, until she's caught up) ──
const ownedCars = () => (shared.get().ownedSkins || []).filter(k => SKINS[k]);
function repo(L) {
    if (L.repo || !ctx.cars || !ctx.cars.live || !ctx.cars.where) return false;
    const k = L.what, r = ctx.cars.where(k);
    if (!r) return false;
    if (ownedCars().filter(x => x !== k).length < 1) return false;             // (never her last car)
    if (r.kind === "with" || (ctx.car && ctx.car.skinKey === k && ctx.state === "playing")) { L.repoWait = true; return false; }   // (never mid-drive: later)
    const where = (LOAN.lenders[L.lender] || LOAN.lenders.bank).name === "the bank" ? "the bank's lot" : L.lender === "sal" ? "Mazelati of Monsey" : L.lender === "tushla" ? "Tushla Motors" : "Uncle Refael's lot";
    ctx.cars.leaveAt(k, { kind: "repo", name: where, from: r.kind });
    L.repo = k; L.repoWait = false;
    S.repoAt = S.played;
    mail("repo", (SKINS[k] && SKINS[k].name) || "car");
    note("repo", { id: L.id, car: k });
    emit("bank:loan", { id: L.id, phase: "repo", car: k });
    return true;
}
function giveBack(L) {
    const k = L.repo;
    L.repo = ""; L.repoWait = false;
    if (!k || !ctx.cars || !ctx.cars.leaveAt) return;
    const r = ctx.cars.where(k);
    if (r && r.kind === "repo") ctx.cars.leaveAt(k, { kind: "home" });
    mail("repoBack", (SKINS[k] && SKINS[k].name) || "car");
    emit("bank:loan", { id: L.id, phase: "repoBack", car: k });
}
// (a repossession that waited for her to get out of the car: tried again when a car record changes)
on("cars:change", () => { if (!live()) return; for (const L of open()) if (L.repoWait && L.missed >= LOAN.ladder.collector) repo(L); });

// ── ⚖️ the hearing → the payment plan ─────────────────────────────────────
const CT = { added: new Set(), force: null };
function addCourtCase(L) {
    const C = ctx.civic && ctx.civic.courts;
    if (!C || !C.addCase || !L) return false;
    const cid = "bank:loan:" + L.id;
    if (CT.added.has(cid)) return true;
    CT.added.add(cid);
    C.addCase({
        id: cid, town: null, oneADay: false, solo: true, priority: 7, again: true,
        title: LC.title, label: LC.label, docket: () => LC.docket,
        available: () => { const x = B().loans[L.id]; return !!x && x.court && !x.plan && x.due > 0; },
        cast: { bank: Object.assign({ seat: "respCounsel", model: "npcMan", colors: { Top: "#004D40", Bottom: "#263238" } }, LC.counsel) },
        acts: { ruling: () => { const x = B().loans[L.id]; if (x) { x.plan = true; x.planAt = S.played; mail("plan", x.label); saveSoon(); writeLedger(); emit("bank:loan", { id: x.id, phase: "plan" }); } } },
        hearings: [{ title: "the bank's case", steps: [
            ["bailiff", LC.open], ["bank", pick(LC.bank)], { do: "gavel" }, ["judge", LC.judgeAsk], { do: "luluToStand" },
            { choose: { who: "lulu", text: "Your answer:", options: LC.defence.map(d => ({ label: d.label, then: [["judge", d.judge]] })) } },
            ["judge", LC.ruling], { do: "ruling" }, { do: "gavel" }, { do: "luluToGallery" },
        ] }],
    });
    return true;
}
// (the docket lives in memory: a hearing she was called to is put back on it after a reload)
const summoned = () => { if (live()) for (const L of open()) if (L.court && !L.plan) addCourtCase(L); };
on("boot", () => setTimeout(summoned, 0));
on("town:enter", summoned);
/** (tests / a hearing heard elsewhere) put a loan on the plan now. */
export function toPlan(id) { const L = B().loans[id]; if (!L) return false; L.plan = true; L.planAt = S.played; saveSoon(); return true; }

// ── 💰 the payment plan: a tenth of what she earns goes to the loan until she's caught up ──
on("wallet", e => {
    if (!live() || GARN.skip || !e || !(e.delta > 0)) return;
    const L = open().find(x => x.plan && x.due > 0);
    if (!L) return;
    const k = Math.min(L.due, Math.floor(e.delta * LOAN.garnish));
    if (k <= 0) return;
    GARN.skip = true;
    try {
        flushShared();
        if (!wallet.spend(k)) return;
        const r = R.loanPay(B(), k, null);
        after(r);
        saveSoon(); writeLedger();
        note("garnish", { id: L.id, n: k });
        emit("bank:pay", { n: k, garnish: true });
    } finally { GARN.skip = false; }
});

// ── 📞 Mendy, the polite collector (≤ once a played day, never abroad, never in Dina's mode / a busy phone) ──
let callT = 0;
export function collectorTick(dt) {
    if ((callT += dt) < 5) return;
    callT = 0;
    if (!live() || abroad() || S.called === S.played) return;
    if (!(ctx.state === "playing" || ctx.state === "footRun") || ctx.paused) return;
    const L = open().find(x => x.missed >= LOAN.ladder.collector && x.due > 0);
    if (!L || !ctx.phone || !ctx.phone.call || (ctx.phone.busy && ctx.phone.busy())) return;
    S.called = S.played; saveSoon();
    const lines = pick(LL.collector).map(l => l.replace("{what}", L.label || "your loan").replace("{n}", fmt(L.due)));
    try { ctx.phone.call({ from: LL.collectorWho, emoji: "🙋‍♂️", color: "#00695C", lines, ring: 6, talk: Math.max(5, lines.length * 2.2), flip: false, declinable: true }); } catch (e) { /* */ }
    note("collector", { id: L.id });
    emit("bank:loan", { id: L.id, phase: "collector" });
}

// ── the realestate carry-over (ONE mortgage system) ───────────────────────
/** realestate/mortgage.js › tick hands each of its mortgages over while the bank is on. → true when the bank took it */
export function carry(id, m) {
    if (!live() || !m) return false;
    if (B().loans[id]) return true;
    const L = R.carryOver(B(), id, m, S.played);
    if (!L) return true;              // (nothing owed: just drop it)
    saveSoon(); writeLedger();
    note("carry", { id, owed: R.loanOwed(L) });
    emit("bank:loan", { id, phase: "carried", n: R.loanOwed(L) });
    return true;
}

// ── THE LEDGER (this device; casino/purse.js's pattern) ───────────────────
const LEDGER = "luluBankLedger";
const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export function writeLedger() {
    if (!S.lid) S.lid = newId();
    S.lseq = (S.lseq | 0) + 1;
    try { localStorage.setItem(LEDGER, JSON.stringify({ id: S.lid, seq: S.lseq, cards: B().cards, loans: B().loans, missed: B().missed, stmt: B().stmt })); } catch (e) { /* full / private */ }
}
/** Boot: a save code older than this device's ledger gets the newer debts back. → true when it restored */
export function reconcile() {
    let L = null;
    try { L = JSON.parse(localStorage.getItem(LEDGER) || "null"); } catch (e) { L = null; }
    if (!L || !L.id || L.id !== S.lid || !((L.seq | 0) > (S.lseq | 0))) { if (!S.lid) { S.lid = newId(); S.lseq = 0; } return false; }
    const fixed = R.saneBook(Object.assign({}, B(), { cards: L.cards, loans: L.loans, missed: L.missed, stmt: L.stmt }));
    B().cards = fixed.cards; B().loans = fixed.loans; B().missed = fixed.missed; B().stmt = fixed.stmt;
    S.lseq = L.seq | 0;
    note("ledger", { restored: true });
    saveNow();
    return true;
}
on("boot", () => { try { reconcile(); } catch (e) { console.error("[bank] ledger", e); } });
