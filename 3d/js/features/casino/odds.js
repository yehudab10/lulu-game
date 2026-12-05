// features/casino/odds.js — the maths of every game, PURE (no DOM, no ctx): the tests import it in Node too.
// Every outcome is drawn AFTER the bet has left the wallet (purse.js) from the browser's crypto RNG — never from a
// seed in the save, so reloading / a save code / another device can't replay or re-roll anything.

/** A uniform number in [0, 1) — crypto when there is one (tests may pass their own). */
export function rand01() {
    try { const a = new Uint32Array(1); globalThis.crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); }
}
/** One reel stop: the index of a symbol, drawn by its weight. */
export function stop(m, r = rand01) {
    const total = m.w.reduce((a, b) => a + b, 0);
    let x = r() * total;
    for (let i = 0; i < m.w.length; i++) { x -= m.w[i]; if (x < 0) return i; }
    return m.w.length - 1;
}
/** A spin: three reel stops. */
export const spin = (m, r = rand01) => [stop(m, r), stop(m, r), stop(m, r)];
/** What the line pays, as a multiple of the bet (0 = nothing). */
export function payOf(m, reels) {
    const [a, b, c] = reels;
    if (a === b && b === c) return m.pay3[a] || 0;
    const n = (a === 0) + (b === 0) + (c === 0);
    return n === 2 ? m.p2 : n === 1 ? m.p1 : 0;
}
/** The machine's exact return to player (0.92 = the house keeps 8 % of everything bet, in the long run) + hit rate. */
export function rtp(m) {
    const S = m.w.reduce((a, b) => a + b, 0), n = m.w.length;
    let e = 0, hit = 0;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) {
        const p = (m.w[a] * m.w[b] * m.w[c]) / (S * S * S), pay = payOf(m, [a, b, c]);
        e += p * pay; if (pay > 0) hit += p;
    }
    return { rtp: e, hit };
}
/** The pay table's lines, best first: [{ k (symbol index), n (3 = three on the line, 2 / 1 = that many of the first
 *  symbol anywhere), x (pays bet × x) }]. */
export function table(m) {
    const out = [];
    m.pay3.forEach((x, i) => { if (x > 0) out.push({ k: i, n: 3, x }); });
    out.sort((a, b) => b.x - a.x);
    if (m.p2) out.push({ k: 0, n: 2, x: m.p2 });
    if (m.p1) out.push({ k: 0, n: 1, x: m.p1 });
    return out;
}

// ── 🃏 BLACKJACK (the house's rules: an endless shoe — every card drawn fresh, so nothing to count; the dealer gets her
//    SECOND card only after Lulu is done (no hole card: nothing in the save to peek at) and stands on all 17; blackjack
//    pays 3 : 2; double down on any first two cards; no split, no insurance; a dealer blackjack takes every bet on the
//    table (doubles too); Lulu's blackjack against hers is a push. bjEdge() computes the house edge EXACTLY (best play). ──
/** A card: { r: 1 (A) … 13 (K), s: 0…3 } — fresh from the crypto RNG. */
export const card = (r = rand01) => ({ r: 1 + Math.floor(r() * 13), s: Math.floor(r() * 4) });
const cv = c => Math.min(10, c.r);
/** A hand's value: { total (best), soft (an ace counted as 11), bust, bj (two cards, 21) }. */
export function handValue(cards) {
    let t = 0, ace = false;
    for (const c of cards) { t += cv(c); if (c.r === 1) ace = true; }
    const soft = ace && t + 10 <= 21, total = soft ? t + 10 : t;
    return { total, soft, bust: total > 21, bj: cards.length === 2 && total === 21 };
}
/** The dealer plays from her up card: draw (→ a card) until she has 17 or more. */
export function dealerPlay(cards, draw) {
    const out = cards.slice();
    while (handValue(out).total < 17) out.push(draw());
    return out;
}
/** Coins back (INCLUDING the stake) for a finished hand. stake = the bet (× 2 when doubled). */
export function bjPayout(bet, player, dealer, doubled = false) {
    const P = handValue(player), D = handValue(dealer), stake = doubled ? bet * 2 : bet;
    if (P.bj && !doubled) return D.bj ? bet : Math.floor(bet * 2.5);
    if (P.bust) return 0;
    if (D.bj) return 0;
    if (D.bust || P.total > D.total) return stake * 2;
    return P.total === D.total ? stake : 0;
}
/** The exact house edge of these rules with perfect play (0.006 = the house keeps 0.6 % of every bet, in the long run). */
export function bjEdge() {
    const pv = v => (v === 10 ? 4 : 1) / 13;
    const best = (t, a) => (a && t + 10 <= 21 ? t + 10 : t);
    let ev = 0;
    for (let up = 1; up <= 10; up++) {
        const D = { 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, bust: 0, bj: 0 };
        const deal = (t, a, n, p) => {
            const b = best(t, a);
            if (n === 2 && b === 21) { D.bj += p; return; }
            if (b > 21) { D.bust += p; return; }
            if (b >= 17) { D[b] += p; return; }
            for (let v = 1; v <= 10; v++) deal(t + v, a || v === 1, n + 1, p * pv(v));
        };
        deal(up, up === 1, 1, 1);
        const stand = b => { let e = D.bust - D.bj; for (const d of [17, 18, 19, 20, 21]) e += D[d] * (b > d ? 1 : b < d ? -1 : 0); return e; };
        const memo = new Map();
        const play = (t, a, first) => {
            const b = best(t, a);
            if (b > 21) return -1;
            const k = `${t}|${a}|${first}`;
            if (memo.has(k)) return memo.get(k);
            let hit = 0, dbl = 0;
            for (let v = 1; v <= 10; v++) {
                hit += pv(v) * play(t + v, a || v === 1, false);
                if (first) { const b2 = best(t + v, a || v === 1); dbl += pv(v) * (b2 > 21 ? -2 : 2 * stand(b2)); }
            }
            const e = Math.max(stand(b), hit, first ? dbl : -Infinity);
            memo.set(k, e);
            return e;
        };
        let e = 0;
        for (let c1 = 1; c1 <= 10; c1++) for (let c2 = 1; c2 <= 10; c2++) {
            const p = pv(c1) * pv(c2), a = c1 === 1 || c2 === 1;
            e += p * (best(c1 + c2, a) === 21 ? (1 - D.bj) * 1.5 : play(c1 + c2, a, true));
        }
        ev += pv(up) * e;
    }
    return -ev;
}

// ── 🎲 CRAPS (two dice, fresh from the crypto RNG every roll). PASS LINE: the come-out roll 7 / 11 wins even money, 2 / 3 /
//    12 loses ("craps"), anything else is the POINT — roll it again before a 7 to win even money, a 7 first loses. FIELD (one
//    roll): 3 4 9 10 11 pay 1 : 1, 2 pays 2 : 1, 12 pays 3 : 1, 5 6 7 8 lose. The exact house edges: crapsEdge(). ──
export const die = (r = rand01) => 1 + Math.floor(r() * 6);
/** P(two dice sum to n). */
const p2 = n => (6 - Math.abs(n - 7)) / 36;
/** One pass-line roll: { state: "win" | "lose" | "point", point } from the come-out (point = 0) or a point. */
export function passStep(point, sum) {
    if (!point) return sum === 7 || sum === 11 ? { state: "win", point: 0 } : sum === 2 || sum === 3 || sum === 12 ? { state: "lose", point: 0 } : { state: "point", point: sum };
    return sum === point ? { state: "win", point } : sum === 7 ? { state: "lose", point } : { state: "point", point };
}
/** Coins back (incl. the stake) for a field bet on this sum. */
export const fieldPay = (bet, sum) => (sum === 2 ? bet * 3 : sum === 12 ? bet * 4 : [3, 4, 9, 10, 11].includes(sum) ? bet * 2 : 0);
export function crapsEdge() {
    let pass = p2(7) + p2(11);
    for (const pt of [4, 5, 6, 8, 9, 10]) pass += p2(pt) * (p2(pt) / (p2(pt) + p2(7)));
    let field = 0;
    for (let n = 2; n <= 12; n++) field += p2(n) * fieldPay(1, n);
    return { pass: 1 - 2 * pass, field: 1 - field };
}

// ── 🎡 ROULETTE (one zero: 37 pockets). The bets ("targets") and what each pays back (incl. the stake) when n comes up. ──
export const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
/** The wheel's pockets in their real order round the wheel (single zero). */
export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
/** The targets she can bet on, in the strip's order: the even-money ones, the dozens, then every number. */
export const TARGETS = ["red", "black", "odd", "even", "low", "high", "d1", "d2", "d3", ...Array.from({ length: 37 }, (_, i) => "n" + i)];
export function covers(t, n) {
    if (t[0] === "n") return +t.slice(1) === n;
    if (n === 0) return false;
    switch (t) {
        case "red": return RED.has(n); case "black": return !RED.has(n);
        case "odd": return n % 2 === 1; case "even": return n % 2 === 0;
        case "low": return n <= 18; case "high": return n >= 19;
        case "d1": return n <= 12; case "d2": return n >= 13 && n <= 24; case "d3": return n >= 25;
        default: return false;
    }
}
/** Coins back for `amt` on target t when n comes up (0 = lost). */
export function roulPay(t, amt, n) {
    if (!covers(t, n)) return 0;
    return amt * (t[0] === "n" ? 36 : t[0] === "d" ? 3 : 2);
}
/** The house edge of every bet (all the same on a single-zero wheel: 1/37 ≈ 2.70 %). */
export function roulEdge(t) { let back = 0; for (let n = 0; n <= 36; n++) back += roulPay(t, 1, n); return 1 - back / 37; }
/** A pocket, from the crypto RNG. */
export const pocket = (r = rand01) => Math.floor(r() * 37);
/** WHO DRAWS a shared spin (the coordinator's rule): among the players with a bet down, the one longest in the room (the
 *  earliest join time; ties → the smaller id). `list` = [{ id, joined }]; → the ids in drawing order (the first draws, the
 *  next takes over if nothing arrives in time, and so on). Pure. */
export function drawOrder(list) {
    return list.slice().sort((a, b) => a.joined - b.joined || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map(x => x.id);
}
