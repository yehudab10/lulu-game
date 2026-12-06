// features/bank/rules.js — 🏦 THE MONEY RULES, pure (no DOM, no three, no ctx): the account, the debit card, the credit
// score. The game (index.js) and the economy test (scripts/tests3d/bankrules.js, in Node) run the very same functions.
//
// An account record A = { open, opened (the played day it opened), bal, seq, log: [{ t, k, n, why }] }.
// Every function moves only what exists: never below 0 on either side, only whole, finite, non-negative amounts.
import { ACCOUNT, SCORE, WORDS } from "./data.js";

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
