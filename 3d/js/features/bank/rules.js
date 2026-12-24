// features/bank/rules.js — 🏦 THE MONEY RULES, pure (no DOM, no three, no ctx): the account, the debit card, the credit
// score. The game (index.js) and the economy test (scripts/tests3d/bankrules.js, in Node) run the very same functions.
//
// An account record A = { open, opened (the played day it opened), bal, seq, log: [{ t, k, n, why }] }.
// Every function moves only what exists: never below 0 on either side, only whole, finite, non-negative amounts.
import { ACCOUNT, SCORE, WORDS, STMT, REFUSE, SECURED, LOAN } from "./data.js";

const whole = n => (typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

export function blankAccount() { return { open: false, opened: 0, bal: 0, seq: 0, log: [] }; }
/** A saved record from an older / broken save → a sane one. */
export function sane(A) {
    const B = blankAccount();
    if (!A || typeof A !== "object") return B;
    B.open = !!A.open; B.opened = whole(A.opened); B.bal = whole(A.bal); B.seq = whole(A.seq);
    B.log = Array.isArray(A.log) ? A.log.slice(-ACCOUNT.log) : [];
    return B;
}
function note(A, k, n, why = "") {
    A.seq++;
    A.log.push({ s: A.seq, k, n, why });
    if (A.log.length > ACCOUNT.log) A.log.shift();
}

/** Open the account (free) on played day `day`. → true when it opened now. */
export function openAccount(A, day) {
    if (A.open) return false;
    A.open = true; A.opened = whole(day); A.bal = 0;
    note(A, "open", 0);
    return true;
}
/** Deposit up to `n` of the `have` coins she has on her. → what moved (the caller takes it from the wallet). */
export function deposit(A, have, n) {
    if (!A.open) return 0;
    const k = Math.min(whole(n), whole(have));
    if (!k) return 0;
    A.bal += k; note(A, "dep", k);
    return k;
}
/** Withdraw up to `n` (less a fee — a foreign ATM's). → { cash (to her pocket), fee } — nothing when the account can't cover the fee. */
export function withdraw(A, n, fee = 0) {
    if (!A.open) return { cash: 0, fee: 0 };
    fee = whole(fee);
    const k = Math.min(whole(n), A.bal - fee);
    if (k <= 0) return { cash: 0, fee: 0 };
    A.bal -= k + fee; note(A, "wd", k, fee ? "fee " + fee : "");
    return { cash: k, fee };
}
/** The fee on `short` coins drawn abroad (0 at home, or with a card that has none). */
export function foreignFee(short, abroad) { return abroad && short > 0 ? Math.max(1, Math.ceil(short * ACCOUNT.foreignPct)) : 0; }
/** THE DEBIT CARD: her pocket is `short` coins short at a till → the account covers it (all or nothing; abroad + the fee).
 *  → { ok, take (leaves the account), give (goes to her pocket = short), fee } */
export function cover(A, short, abroad = false) {
    short = whole(short);
    if (!A.open || !short) return { ok: false, take: 0, give: 0, fee: 0 };
    const fee = foreignFee(short, abroad), take = short + fee;
    if (A.bal < take) return { ok: false, take: 0, give: 0, fee: 0 };
    A.bal -= take; note(A, "debit", take, fee ? "fee " + fee : "");
    return { ok: true, take, give: short, fee };
}
/** What the LAW takes from the account (a court fine her pocket couldn't cover): up to `n`, never below 0. → taken */
export function levy(A, n, why = "court") {
    if (!A.open) return 0;
    const k = Math.min(whole(n), A.bal);
    if (!k) return 0;
    A.bal -= k; note(A, "levy", k, why);
    return k;
}

// ── THE CREDIT SCORE ──────────────────────────────────────────────────────
/** facts = { open, age (played days the account is open), onTime, late, lateAgo (played days since the last miss),
 *  util (0…1+ of her card limits, null = no card), lien, taxLate, warrant, camLate, repo, repoAgo, collections }
 *  → { score (null = no file), tier, parts: [{ id, pts, words }], top: the two that move it most } */
export function score(f = {}) {
    if (!f.open) return { score: null, tier: "", parts: [], top: [] };
    const S = SCORE, parts = [];
    const add = (id, pts, words) => { if (pts) parts.push({ id, pts: Math.round(pts), words }); };
    const age = whole(f.age);
    add("age", Math.min(S.age.max, age * S.age.per), age ? WORDS.age(age) : "");
    if (!age) parts.push({ id: "new", pts: 0, words: WORDS.ageNew });
    const on = whole(f.onTime);
    add("onTime", Math.min(S.onTime.max, on * S.onTime.per), WORDS.onTime(on));
    const late = whole(f.late);
    if (late) {
        const fade = f.lateAgo != null ? Math.max(0, 1 - whole(f.lateAgo) / S.lateFade) : 1;
        add("late", Math.max(S.late.max, late * S.late.per) * Math.max(0.25, fade), WORDS.late(late));
    }
    if (f.util != null && Number.isFinite(f.util)) {
        const u = Math.max(0, f.util), row = S.util.find(r => u <= r[0]), p = Math.round(u * 100);
        add("util", row ? row[1] : 0, row && row[1] > 0 ? WORDS.utilLow(p) : WORDS.utilHigh(p));
    }
    if (f.lien) add("lien", S.lien, WORDS.lien);
    else if (f.taxLate) add("taxLate", S.taxLate, WORDS.taxLate);
    if (f.warrant) add("warrant", S.warrant, WORDS.warrant);
    const cam = whole(f.camLate);
    if (cam) add("camLate", Math.max(S.camLate.max, cam * S.camLate.per), WORDS.camLate(cam));
    if (f.repo) add("repo", S.repo * (f.repoAgo != null ? Math.max(0.25, 1 - whole(f.repoAgo) / S.repoFade) : 1), WORDS.repo);
    if (f.collections) add("collections", S.collections, WORDS.collections);
    const raw = S.base + parts.reduce((a, p) => a + p.pts, 0);
    const sc = Math.max(S.min, Math.min(S.max, Math.round(raw)));
    const top = parts.filter(p => p.pts).slice().sort((a, b) => (Math.abs(b.pts) - Math.abs(a.pts)) || (a.pts - b.pts)).slice(0, 2);
    if (top.length < 2) { const n = parts.find(p => p.id === "new"); if (n) top.push(n); }
    return { score: sc, tier: tierOf(sc), parts, top };
}
export function tierOf(sc) { for (const [m, t] of SCORE.tiers) if (sc >= m) return t; return SCORE.tiers[SCORE.tiers.length - 1][1]; }

// ── CREDIT CARDS (landing 2) ──────────────────────────────────────────────
// A book B = { cards: { id: { id, limit, bal, borrowed, extra, pts, held, opened, annualAt, stmtBal, paidSince } },
//              stmt: { n, at, due, total, min, paid, ok, late, read } | null, last (the played day of the last statement),
//              seq, onTime, late, lateAt, missed (in a row), autopay, payWith ("cash" | "debit" | a card id) }
// The hard limits: a card's balance never passes its limit (interest + fees included); interest is SIMPLE, a rate a
// statement on what she carried; ALL interest + late fees on a card stop at STMT.cap (25 %) of what was borrowed on it.
// Nothing here ever gives coins: a charge buys a thing, points buy perks, a payment only lowers what she owes.
export function blankBook() { return { cards: {}, loans: {}, stmt: null, last: 0, seq: 0, onTime: 0, late: 0, lateAt: -1, missed: 0, autopay: false, payWith: "debit" }; }
export function saneBook(B) {
    const N = blankBook();
    if (!B || typeof B !== "object") return N;
    for (const k of ["last", "seq", "onTime", "late", "missed"]) N[k] = whole(B[k]);
    N.lateAt = Number.isFinite(B.lateAt) ? B.lateAt : -1;
    N.autopay = !!B.autopay; N.payWith = typeof B.payWith === "string" ? B.payWith : "debit";
    if (B.cards && typeof B.cards === "object") for (const [id, c] of Object.entries(B.cards)) {
        if (!c || typeof c !== "object") continue;
        N.cards[id] = { id, limit: whole(c.limit), bal: whole(c.bal), borrowed: whole(c.borrowed), extra: whole(c.extra), pts: whole(c.pts), held: whole(c.held),
            opened: whole(c.opened), annualAt: whole(c.annualAt), stmtBal: whole(c.stmtBal), paidSince: whole(c.paidSince) };
    }
    if (B.stmt && typeof B.stmt === "object") N.stmt = { n: whole(B.stmt.n), at: whole(B.stmt.at), due: whole(B.stmt.due), total: whole(B.stmt.total), min: whole(B.stmt.min),
        paid: whole(B.stmt.paid), ok: !!B.stmt.ok, late: !!B.stmt.late, read: !!B.stmt.read, loanDue: whole(B.stmt.loanDue), lchk: !!B.stmt.lchk };
    if (B.loans && typeof B.loans === "object") for (const [id, L] of Object.entries(B.loans)) {
        if (!L || typeof L !== "object") continue;
        const o = { id, kind: String(L.kind || "car"), what: String(L.what || ""), label: String(L.label || ""), lender: String(L.lender || "bank") };
        for (const k of ["principal", "fee", "total", "paid", "per", "terms", "n", "due", "missed", "extra", "opened", "planAt"]) o[k] = whole(L[k]);
        o.lien = !!L.lien; o.repo = L.repo ? String(L.repo) : ""; o.plan = !!L.plan; o.carried = !!L.carried; o.court = !!L.court;
        N.loans[id] = o;
    }
    return N;
}
export const isFrozen = B => B.missed >= STMT.freezeAt || inDefault(B);
export const owedCards = B => Object.values(B.cards).reduce((a, c) => a + c.bal, 0);
export const limits = B => Object.values(B.cards).reduce((a, c) => a + c.limit, 0);
export const utilOf = B => { const L = limits(B); return L > 0 ? owedCards(B) / L : null; };
export const minOf = total => (total <= 0 ? 0 : Math.min(total, Math.max(STMT.minAbs, Math.ceil(total * STMT.minPct))));
/** Room left under the 25 % cap and the limit for interest / a fee on card c → what is charged. */
function capFit(c, x) {
    const k = Math.max(0, Math.min(whole(x), Math.floor(c.borrowed * STMT.cap) - c.extra, c.limit - c.bal));
    c.extra += k; c.bal += k;
    return k;
}
function post1(c, n) { c.bal += n; c.borrowed += n; }

/** Apply for card `def` with the facts f (score, flownTka, hotelStay, mazelati, age, homeowner) on played day `day`;
 *  a secured card takes `deposit` from the account A. → { ok, why, limit } */
export function apply(B, A, def, f, day, deposit = 0) {
    if (!def) return { ok: false, why: "unknown" };
    if (!A || !A.open) return { ok: false, why: "account" };
    if (B.cards[def.id]) return { ok: false, why: "held" };
    if (isFrozen(B)) return { ok: false, why: "frozen" };
    const s = f.score | 0;
    if (s < (def.min | 0)) return { ok: false, why: "score" };
    const need = def.needs ? def.needs(f) : "";
    if (need) return { ok: false, why: need };
    let limit, held = 0;
    if (def.secured) {
        held = Math.min(SECURED.max, whole(deposit));
        if (held < SECURED.min || A.bal < held) return { ok: false, why: "deposit" };
        A.bal -= held; limit = held;
    } else limit = Math.max(0, Math.floor(def.limit(s, f) || 0));
    if (!limit) return { ok: false, why: "score" };
    if (!Object.keys(B.cards).length) B.last = whole(day);
    const c = B.cards[def.id] = { id: def.id, limit, bal: 0, borrowed: 0, extra: 0, pts: 0, held, opened: whole(day), annualAt: whole(day), stmtBal: 0, paidSince: 0 };
    if (def.annual > 0) post1(c, Math.min(def.annual, limit));
    return { ok: true, limit };
}
/** Charge `n` coins of kind `kind` on card `def` (abroad = a foreign fee unless the card has none).
 *  → { ok, why, cost (what she owes for it), off (a store discount), fx, pts } */
export function charge(B, def, n, kind = "buy", abroad = false) {
    n = whole(n);
    const c = def && B.cards[def.id];
    if (!c) return { ok: false, why: "none" };
    if (REFUSE.includes(kind)) return { ok: false, why: "kind" };
    if (isFrozen(B)) return { ok: false, why: "frozen" };
    if (!n) return { ok: false, why: "zero" };
    const off = def.discount && def.discount.kind === kind ? Math.floor(n * def.discount.pct) : 0;
    const cost = n - off, fx = abroad && !def.noFx ? Math.max(1, Math.ceil(cost * ACCOUNT.foreignPct)) : 0;
    if (c.bal + cost + fx > c.limit) return { ok: false, why: "limit" };
    post1(c, cost + fx);
    const pts = Math.floor(cost * Math.max(0, def.pts ? def.pts(kind) : 0));
    c.pts += pts;
    return { ok: true, cost: cost + fx, off, fx, pts };
}
/** A new statement once STMT.every played days have passed (interest first on what she carried, annual fees). → stmt | null */
export function post(B, defs, day) {
    day = whole(day);
    const ids = Object.keys(B.cards), loans = Object.values(B.loans || {});
    if ((!ids.length && !loans.length) || day < B.last + STMT.every) return null;
    for (const id of ids) {
        const c = B.cards[id], def = defs(id);
        if (!def) continue;
        const carried = Math.max(0, c.stmtBal - c.paidSince);
        if (carried > 0 && B.stmt) capFit(c, Math.ceil(carried * def.rate));
        if (def.annual > 0 && day >= c.annualAt + STMT.annualEvery) { c.annualAt = day; post1(c, Math.min(def.annual, Math.max(0, c.limit - c.bal))); }
        c.stmtBal = c.bal; c.paidSince = 0;
    }
    B.last = day;
    const total = owedCards(B);
    const loanDue = loanPost(B);
    B.stmt = { n: ++B.seq, at: day, due: day + STMT.due, total, min: minOf(total), paid: 0, ok: total === 0, late: false, read: total === 0 && !loanDue, loanDue, lchk: false };
    return B.stmt;
}
/** The due day passed without the minimum: late (a late fee on each card with a balance, under the cap); in a row →
 *  frozen. → { late, frozen } | null */
export function overdue(B, defs, day) {
    const st = B.stmt;
    if (!st || st.ok || st.late || whole(day) < st.due) return null;
    st.late = true; B.missed++; B.late++; B.lateAt = whole(day);
    for (const c of Object.values(B.cards)) { const def = defs(c.id); if (c.bal > 0 && def) capFit(c, def.late); }
    return { late: true, frozen: isFrozen(B) };
}
/** Pay `n` toward the cards (the highest rate first). → what was used (≤ n, ≤ what she owes). */
export function payCards(B, defs, n) {
    let left = whole(n), used = 0;
    const order = Object.values(B.cards).filter(c => c.bal > 0).sort((a, b) => ((defs(b.id) || {}).rate || 0) - ((defs(a.id) || {}).rate || 0));
    for (const c of order) { const k = Math.min(left, c.bal); c.bal -= k; c.paidSince += k; left -= k; used += k; if (!left) break; }
    const st = B.stmt;
    if (st && used) {
        st.paid += used;
        if (!st.ok && st.paid >= st.min) { st.ok = true; if (!st.late) B.onTime++; B.missed = 0; }
    }
    return used;
}
/** Still to pay on the statement: { min (to be on time / catch up), full (the statement's balance left) }. */
export function stmtLeft(B) {
    const st = B.stmt;
    if (!st) return { min: 0, full: 0 };
    return { min: st.ok ? 0 : Math.max(0, st.min - st.paid), full: Math.min(owedCards(B), Math.max(0, st.total - st.paid)) };
}
/** Points → a reward (never coins), from the cards that may pay for it. → true when spent. */
export function redeem(B, r) {
    const ok = id => !r.cards || r.cards.includes(id);
    if (points(B, r.cards) < r.pts) return false;
    let left = r.pts;
    for (const c of Object.values(B.cards)) { if (!ok(c.id) || !left) continue; const k = Math.min(left, c.pts); c.pts -= k; left -= k; }
    return true;
}
export const points = (B, only = null) => Object.values(B.cards).filter(c => !only || only.includes(c.id)).reduce((a, c) => a + c.pts, 0);
/** Close a card with nothing owed (a secured card's deposit goes back to the account). → true */
export function closeCard(B, A, id) {
    const c = B.cards[id];
    if (!c || c.bal > 0) return false;
    if (c.held) A.bal += c.held;
    delete B.cards[id];
    return true;
}

// ── LOANS (landing 3) ─────────────────────────────────────────────────────
// B.loans = { id: { id, kind ("car" | "home" | "shop"), what (the car key / the home id), label, lender, principal (what
//   she borrowed), fee (the flat fee, set on signing), total (principal + fee + late fees), paid, per (each statement),
//   terms, n (payments made), due (owed NOW — this statement's part + anything behind), missed (statements behind, in a row),
//   extra (late fees), opened, lien, repo (the car's key while it's held), plan (a court's payment plan), carried } }
// THE RULES: one flat fee by score + term, never more than LOAN.feeMax of the loan; the fee + every late fee ≤ LOAN.cap of
// the principal; she can never owe more than principal + that cap; paying early waives half of the fee not yet earned.
/** The tier for a score: { min, down, fee } | null (declined). */
export function loanTier(sc) {
    for (const [m, down, fee] of LOAN.tiers) if ((sc | 0) >= m) return { min: m, down, fee };
    return null;
}
/** What a lender offers her for a thing costing `price`: o = { score, price, kind, lender, first, term (index) } →
 *  { ok, why, need, down, loan, fee, total, per, terms, share } */
export function loanQuote(o = {}) {
    const t = loanTier(o.score);
    const lowest = LOAN.tiers[LOAN.tiers.length - 1][0];
    if (!t) return { ok: false, why: "score", need: lowest };
    const price = whole(o.price), kind = LOAN.terms[o.kind] ? o.kind : "car";
    const list = LOAN.terms[kind], i = Math.max(0, Math.min(list.length - 1, whole(o.term)));
    const share = o.first ? Math.min(t.down, LOAN.first) : t.down;
    const down = Math.min(price, Math.ceil(price * share / 50) * 50), loan = price - down;
    if (loan < LOAN.min) return { ok: false, why: "min" };
    const add = (LOAN.lenders[o.lender] || LOAN.lenders.bank).add;
    const fee = Math.round(loan * Math.min(LOAN.feeMax, (t.fee + add) * LOAN.termFee[i]));
    const terms = list[i], total = loan + fee;
    return { ok: true, price, down, loan, fee, total, per: Math.ceil(total / terms), terms, share, term: i, kind, lender: o.lender || "bank" };
}
export const loanOwed = L => Math.max(0, L.total - L.paid);
export const loansOwed = B => Object.values(B.loans || {}).reduce((a, L) => a + loanOwed(L), 0);
export const loansDue = B => Object.values(B.loans || {}).reduce((a, L) => a + Math.min(L.due, loanOwed(L)), 0);
/** Behind enough that the bank says no to anything new (and the cards are frozen). */
export const inDefault = B => Object.values(B.loans || {}).some(L => L.missed >= LOAN.ladder.freeze);
/** Sign: q from loanQuote; meta { id, kind, what, label, day }. No coins move here (the down payment is the caller's). */
export function openLoan(B, q, meta = {}) {
    if (!q || !q.ok) return { ok: false, why: "quote" };
    if (!B.loans) B.loans = {};
    if (inDefault(B) || isFrozen(B)) return { ok: false, why: "frozen" };
    const id = String(meta.id || (meta.kind || q.kind) + ":" + (meta.what || "") + ":" + (B.seq + Object.keys(B.loans).length));
    if (B.loans[id]) return { ok: false, why: "has" };
    if (!Object.keys(B.cards).length && !Object.keys(B.loans).length) B.last = whole(meta.day);
    B.loans[id] = { id, kind: meta.kind || q.kind, what: String(meta.what || ""), label: String(meta.label || ""), lender: q.lender || "bank",
        principal: q.loan, fee: q.fee, total: q.total, paid: 0, per: q.per, terms: q.terms, n: 0, due: 0, missed: 0, extra: 0, opened: whole(meta.day),
        lien: false, repo: "", plan: false, planAt: 0, carried: !!meta.carried, court: false };
    return { ok: true, loan: B.loans[id] };
}
/** A statement: each loan's next payment comes due (on top of anything behind). → what's due in all */
export function loanPost(B) {
    let due = 0;
    for (const L of Object.values(B.loans || {})) { if (loanOwed(L) > 0) L.due = Math.min(loanOwed(L), L.due + L.per); due += L.due; }
    return due;
}
/** Pay `n` toward the loans (what's due first — the most behind first; then, with `id`, extra off that loan's balance).
 *  → { used, caught: [ids that are caught up now], done: [ids paid off] } */
export function loanPay(B, n, id = null) {
    let left = whole(n), used = 0;
    const caught = [], done = [];
    const list = Object.values(B.loans || {}).filter(L => !id || L.id === id).sort((a, b) => b.missed - a.missed);
    for (const L of list) {
        const k = Math.min(left, L.due, loanOwed(L));
        if (k > 0) { L.paid += k; L.due -= k; left -= k; used += k; L.n++; }
        if (L.due === 0 && (L.missed > 0 || L.plan || L.lien || L.repo)) caught.push(L.id);
        if (!left) break;
    }
    if (id && left > 0 && B.loans[id]) { const L = B.loans[id]; const k = Math.min(left, loanOwed(L)); L.paid += k; left -= k; used += k; }
    for (const L of Object.values(B.loans || {})) if (loanOwed(L) <= 0) { L.due = 0; done.push(L.id); }
    return { used, caught, done };
}
/** Paying it all off today: what's left, less LOAN.early of the fee not yet earned (late fees aren't waived). */
export function payoffOf(L) {
    const left = loanOwed(L), base = Math.max(1, L.total - L.extra);
    const unearned = Math.max(0, Math.floor(L.fee * Math.max(0, left - L.extra) / base));
    return Math.max(0, left - Math.floor(unearned * LOAN.early));
}
/** Close a loan paid off early (the caller took payoffOf(L) from her). */
export function payOffLoan(B, id) { const L = B.loans && B.loans[id]; if (!L) return false; L.paid = L.total; L.due = 0; return true; }
/** The statement's due day passed: every loan with something still due misses (a late fee — capped — and the ladder
 *  steps up); a loan paid in full this time is on time. → [{ id, missed }] for the ones that missed */
export function loanCheck(B, day) {
    const st = B.stmt;
    if (!st || st.lchk || whole(day) < st.due) return [];
    st.lchk = true;
    const out = [];
    for (const L of Object.values(B.loans || {})) {
        if (loanOwed(L) <= 0) continue;
        if (L.due > 0) {
            L.missed++; B.late++; B.lateAt = whole(day);
            const room = Math.max(0, Math.floor(L.principal * LOAN.cap) - L.fee - L.extra);
            const f = Math.min(room, Math.max(LOAN.late.min, Math.ceil(L.per * LOAN.late.pct)));
            if (f > 0) { L.extra += f; L.total += f; L.due += f; }
            out.push({ id: L.id, missed: L.missed });
        } else if (L.n > 0) B.onTime++;
    }
    return out;
}
/** A realestate mortgage (the old per-day plan) carried over to the bank at what's left: the same coins owed, the same
 *  fee, the rest in statements (no new fee, nothing forgiven, nothing added). m = realestate's record. */
export function carryOver(B, id, m, day) {
    if (!B.loans) B.loans = {};
    const owed = Math.max(0, whole(m.total) - whole(m.paid));
    if (!owed) return null;
    const daysLeft = Math.max(1, whole(m.days) - whole(m.n)), terms = Math.max(1, Math.ceil(daysLeft / STMT.every));
    if (!Object.keys(B.cards).length && !Object.keys(B.loans).length) B.last = whole(day);
    const L = B.loans[id] = { id, kind: m.kind === "shop" || String(id).startsWith("shop:") ? "shop" : "home", what: String(id), label: String(m.address || "a home"), lender: "bank",
        principal: whole(m.loan) || owed, fee: whole(m.fee), total: whole(m.total), paid: whole(m.paid), per: Math.ceil(owed / terms), terms, n: whole(m.n),
        due: m.due ? Math.min(owed, Math.ceil(owed / terms)) : 0, missed: Math.min(whole(m.missed), LOAN.ladder.collector), extra: 0, opened: whole(day),
        lien: false, repo: "", plan: false, planAt: 0, carried: true, court: false };
    return L;
}

// ── NET WORTH (roadmap 58 stands on it): what she has, at what she paid; no market invented ──
/** w = { coins, banked, held, debt, homes: [paid], cars: [paid], things: [paid] (a ship, a helicopter, stones, pictures, a house that's falling down), score } → { …, net } */
export function worth(w = {}) {
    const coins = whole(w.coins), banked = whole(w.banked) + whole(w.held), debt = whole(w.debt);
    const homes = (w.homes || []).reduce((a, p) => a + whole(p), 0), cars = (w.cars || []).reduce((a, p) => a + whole(p), 0), things = (w.things || []).reduce((a, p) => a + whole(p), 0);
    const sc = w.score == null ? null : w.score;
    return { coins, banked, debt, score: sc, tier: sc == null ? "" : tierOf(sc), homes, cars, things, net: coins + banked + homes + cars + things - debt };
}
