// features/highlife/rules.js — 💸 the high life's maths, PURE (no DOM, no ctx): Node runs it in highliferules.js.
// Every money path is a GAMBLE drawn when she hands the coins over (u1, u2 in [0, 1) — stored, a reload never re-rolls).
import { FUND, WORD, CASE, UPKEEP, ABOARD, EVE, TABLE, PARTY, PENT } from "./data.js";

const clamp01 = x => Math.max(0, Math.min(0.95, x));
/** Heat after `days` played days of fading (−1 every `fade`), never below 0. */
export const cool = (heat, days, fade) => Math.max(0, (Number(heat) || 0) - Math.floor(Math.max(0, days) / fade));

/** A small stable hash → [0, 1) (seeds who's aboard a flight). */
export function h01(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
/** Who asked for a lift on this flight: "" | "fund" | "council" | "family". */
export function aboard(seed) {
    if (h01(seed + ":any") >= ABOARD.chance) return "";
    let u = h01(seed + ":who"), tot = ABOARD.who.reduce((n, w) => n + w[1], 0);
    for (const [id, w] of ABOARD.who) { u -= w / tot; if (u < 0) return id; }
    return ABOARD.who[ABOARD.who.length - 1][0];
}

// ── 💼 the fund ──
/** p(the Commission reads the side pocket) at this heat. */
export const sideP = heat => clamp01(FUND.side.p0 + FUND.side.dp * Math.max(0, heat || 0));
/** A stake's fate (drawn NOW): { r, back, caught, fine }. stake ≥ 0 (the fee is already off: `stake` is what's IN).
 *  u1 picks the kind of quarter, u2 where in it, u3 the Commission (side only). */
export function fundFate(stake, u1, u2, side = false, heat = 0, u3 = 1) {
    stake = Math.max(0, Math.round(stake) || 0);
    let r;
    if (u1 < FUND.fold.p) r = FUND.fold.r;
    else if (u1 < FUND.fold.p + FUND.bad.p) r = FUND.bad.r;
    else r = FUND.mid + (u2 - 0.5) * 2 * FUND.spread + (side ? FUND.side.edge : 0);
    // depth: money past the fund's room earns half of a gain (a loss hits it in full)
    const inRoom = Math.min(stake, FUND.room), past = stake - inRoom;
    let gain = inRoom * r + past * (r > 0 ? r / 2 : r);
    if (side && u3 < sideP(heat)) {
        const fine = Math.round(stake * FUND.side.fine);
        return { r, back: Math.max(0, Math.round(stake + Math.min(0, gain))), caught: true, fine };
    }
    return { r, back: Math.max(0, Math.round(stake + gain)), caught: false, fine: 0 };
}
/** What she pays to put `n` in (the fee comes off what goes IN). → { inFund, fee } */
export function fundIn(n) { const fee = Math.round(n * FUND.fee); return { inFund: n - fee, fee }; }

// ── 🏛️ the quiet word ──
export const wordP = heat => clamp01(WORD.p0 + WORD.dp * Math.max(0, heat || 0));
/** → { found, pay, fine } (the envelope is already gone) */
export function wordFate(u, heat = 0) {
    return u < wordP(heat) ? { found: true, pay: 0, fine: WORD.fine } : { found: false, pay: WORD.pay, fine: 0 };
}

// ── 🧳 the case ──
export const caseP = heat => clamp01(CASE.p0 + CASE.dp * Math.max(0, heat || 0));
export function caseFate(u, heat = 0) {
    return u < caseP(heat) ? { found: true, pay: 0, fine: CASE.fine } : { found: false, pay: CASE.pay, fine: 0 };
}

// ── 🧾 the bills ──
/** A week's statement: { sum, lines: [[label, n]] } from what she keeps. k: { jet: bool, legs: n } */
export function statement(k = {}) {
    const lines = [];
    if (k.jet) lines.push(["The crew", UPKEEP.crew]);
    if (k.legs > 0) lines.push([`Fuel · ${k.legs} leg${k.legs === 1 ? "" : "s"}`, k.legs * UPKEEP.fuel]);
    for (const x of k.extra || []) if (x && x[1] > 0) lines.push(x);
    return { sum: lines.reduce((n, l) => n + l[1], 0), lines };
}
/** After a statement: covered → behind 0; not → behind+1 and what people do. → { behind, walk, repo } */
export function behindAfter(behind, covered) {
    const b = covered ? 0 : (behind | 0) + 1;
    return { behind: b, walk: b >= UPKEEP.crewWalks, repo: b >= UPKEEP.repo };
}

// ══ 🌃 one evening (landing 3) ══
/** A table of [p, multiple] → the multiple u lands on. */
export function oddsPick(odds, u) { for (const [p, m] of odds) { if (u < p) return m; u -= p; } return odds[odds.length - 1][1]; }
/** 🧊 cousin Shloimy's idea: → back (the stake is gone; this comes back in `days`). */
export const cousinFate = (n, u) => Math.round(Math.max(0, n) * oddsPick(EVE.cousin.odds, u));
/** 🏢 the CEO's private placement: → back. */
export function placeFate(n, u1, u2) {
    const P = EVE.place, r = u1 < P.bad.p ? P.bad.r : P.mid + (u2 - 0.5) * 2 * P.spread;
    return Math.max(0, Math.round(n * (1 + r)));
}
/** 🥒 the merger: City Hall signs (or not); an envelope buys a better chance and a risk that grows with her quiet words.
 *  → { ok, found, back, fine } (back = what she gets on the day; a fine comes on top when found) */
export const mergerP = heat => clamp01(EVE.merger.p0 + EVE.merger.dp * Math.max(0, heat || 0));
export function mergerFate(n, u1, u2, envelope = false, heat = 0) {
    const M = EVE.merger, ok = u1 < (envelope ? M.approveBought : M.approve);
    const found = envelope && u2 < mergerP(heat);
    if (found) return { ok: false, found: true, back: Math.round(n * M.down), fine: M.fine };
    return { ok, found: false, back: Math.round(n * (ok ? M.up : M.down)), fine: 0 };
}
/** 🧾 the cheque: p(somebody else snatches it) — a person's patience: rises with her reputation (she paid last time) + her standing. */
export function reachP(rep = 0, rung = 0) { const C = EVE.cheque.reach; return Math.max(0, Math.min(C.max, C.p0 + C.rep * Math.max(-2, rep) + C.rung * Math.max(0, rung))); }
export const expenseP = heat => clamp01(EVE.cheque.expense.p0 + EVE.cheque.expense.dp * Math.max(0, heat || 0));
/** The cheque by `how` (0 pay · 1 reach · 2 account · 3 expense) → { now (coins now), owe (on the statement), later: { caught, n } } */
export function chequeFate(how, u, { rep = 0, rung = 0, heat = 0 } = {}) {
    const C = EVE.cheque, n = C.n;
    if (how === 0) return { now: n, owe: 0, rep: 1 };
    if (how === 1) return u < reachP(rep, rung) ? { now: 0, owe: 0, rep: -1, beaten: true } : { now: Math.round(n * (1 + C.look)), owe: 0, rep: 0 };
    if (how === 2) return { now: 0, owe: Math.round(n * (1 + C.account)), rep: 0 };
    const caught = u < expenseP(heat);
    return { now: 0, owe: 0, rep: 0, later: { caught, n: caught ? n * C.expense.x : 0 } };
}
/** 🎩 one hand of high card (cards 2…14): → { me, them, win (coins back INCLUDING the stake) } */
export function hand(bet, u1, u2) {
    const me = 2 + Math.min(12, Math.floor(u1 * 13)), them = 2 + Math.min(12, Math.floor(u2 * 13));
    return { me, them, win: me > them ? bet * 2 : me === them ? Math.floor(bet / 2) : 0 };
}
/** The table's exact return (a real edge: < 1). */
export const tableRTP = () => (78 * 2 + 13 * 0.5) / 169;
/** 🤫 the quiet word between hands: → { back, caught, fine } */
export const tipP = heat => clamp01(TABLE.tip.p0 + TABLE.tip.dp * Math.max(0, heat || 0));
export function tipFate(n, u1, u3, heat = 0) {
    const T = TABLE.tip, right = u1 < T.right, back = Math.round(n * (right ? T.up : T.down));
    if (u3 < tipP(heat)) return { back: Math.min(n, back), caught: true, fine: Math.round(n * T.fine), right };
    return { back, caught: false, fine: 0, right };
}
/** 🥂 the party's bill (drawn when the party starts): → { bill, damage } */
export function partyFate(u1, u2) {
    const D = PARTY.damage, damage = u1 < D.p ? Math.round(D.lo + u2 * (D.hi - D.lo)) : 0;
    return { bill: PARTY.bill + damage, damage };
}
/** 🧻 the napkin deal: → { good, back } (its cost goes on the statement in the morning) */
export const napkinFate = u => (u < PARTY.napkin.good ? { good: true, back: PARTY.napkin.goodBack } : { good: false, back: PARTY.napkin.badBack });
/** 🤵 a slip for Mr. Faivel: → true (a table) | false (he keeps it) */
export const slipFate = u => u >= EVE.slip.keep;

// ══ 🏙️ the penthouse (landing 6) ══
/** The board's yes, given her money story → p in [min, max].
 *  { coins, need, heat (highlife's crooked heat, summed), warrants (money crimes on file), owing, tries (recent refusals), gift } */
export function boardP({ coins = 0, need = 0, heat = 0, warrants = 0, owing = 0, tries = 0, gift = false } = {}, row = PENT) {
    const B = row.board;
    let p = B.p0 + (coins >= need * 2 ? B.rich : 0) - B.heat * Math.max(0, heat) - B.warrant * Math.min(2, Math.max(0, warrants)) - (owing > 0 ? B.owing : 0) - B.tries * Math.max(0, tries);
    if (gift) p += row.gift.up;
    return Math.max(B.min, Math.min(B.max, p));
}
/** Why the board said no (the biggest weight in her story). */
export function boardWhy({ coins = 0, need = 0, heat = 0, warrants = 0, owing = 0, tries = 0 } = {}, row = PENT) {
    if (coins < need) return "broke";
    const B = row.board, w = [["warrant", B.warrant * Math.min(2, warrants)], ["heat", B.heat * heat], ["owing", owing > 0 ? B.owing : 0], ["tries", B.tries * tries]].sort((a, b) => b[1] - a[1]);
    return w[0][1] > 0 ? w[0][0] : "any";
}
/** p(the Shmooze finds the envelope) at this heat. */
export const giftP = (heat, row = PENT) => clamp01(row.gift.p0 + row.gift.dp * Math.max(0, heat || 0));
/** A night's cost: leased → the rent; bought → the maintenance + a tenth of it for every OTHER home she owns. */
export const nightCost = (kind, homes = 0, row = PENT) => kind === "buy" ? Math.round(row.maint * (1 + row.tax * Math.max(0, homes | 0))) : kind === "lease" ? row.night : 0;
/** What a sale brings back (never more than she paid): a sale through the board, or a forced one, less what she owes. */
export const saleBack = (paid, forced = false, owing = 0, row = PENT) => Math.max(0, Math.round(paid * (forced ? row.forced : row.sell)) - Math.max(0, owing | 0));
