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

// ── 🂡 CASINO HOLD'EM (each player against the dealer — no coins between players): an ANTE; her two cards + the flop →
//    CALL (2 × the ante) or FOLD (the ante is gone); the turn + the river; the dealer turns her two. The dealer QUALIFIES
//    with a pair of 4s or better; if not, the ante is paid by the table below and the call pushes; if she does and Lulu's
//    best five beat hers, the ante is paid by the table and the call 1 : 1; a tie pushes both; else both are lost.
//    A real 52-card deck, shuffled from the crypto RNG for every hand. ──
export const HOLDEM_PAY = { royal: 100, sflush: 20, quads: 10, full: 3, flush: 2, other: 1 };
/** A shuffled deck of 52 { r: 2…14, s: 0…3 } (crypto). */
export function deck(r = rand01) {
    const d = [];
    for (let s = 0; s < 4; s++) for (let k = 2; k <= 14; k++) d.push({ r: k, s });
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
}
/** A five-card hand's score: a number — bigger is better (category × 15^5 + kickers). */
function score5(c) {
    const rs = c.map(x => x.r).sort((a, b) => b - a), flush = c.every(x => x.s === c[0].s);
    const cnt = {}; for (const r of rs) cnt[r] = (cnt[r] || 0) + 1;
    const groups = Object.entries(cnt).map(([r, n]) => [n, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const uniq = [...new Set(rs)];
    let straight = 0;
    if (uniq.length === 5) { if (rs[0] - rs[4] === 4) straight = rs[0]; else if (rs[0] === 14 && rs[1] === 5) straight = 5; }
    const K = (cat, ks) => ks.reduce((a, k) => a * 15 + k, cat);
    if (straight && flush) return K(8, [straight, 0, 0, 0, 0]);
    if (groups[0][0] === 4) return K(7, [groups[0][1], groups[1][1], 0, 0, 0]);
    if (groups[0][0] === 3 && groups[1][0] === 2) return K(6, [groups[0][1], groups[1][1], 0, 0, 0]);
    if (flush) return K(5, rs);
    if (straight) return K(4, [straight, 0, 0, 0, 0]);
    if (groups[0][0] === 3) return K(3, [groups[0][1], ...groups.slice(1).map(g => g[1]), 0]);
    if (groups[0][0] === 2 && groups[1][0] === 2) return K(2, [groups[0][1], groups[1][1], groups[2][1], 0, 0]);
    if (groups[0][0] === 2) return K(1, [groups[0][1], ...groups.slice(1).map(g => g[1]), 0]);
    return K(0, rs);
}
/** The best five of seven: { score, cat (0 high card … 8 straight flush), royal, best (the 5 cards) }. */
export function best7(cards) {
    let best = -1, bc = null;
    for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) {
        const five = cards.filter((_, i) => i !== a && i !== b), sc = score5(five);
        if (sc > best) { best = sc; bc = five; }
    }
    const cat = Math.floor(best / 15 ** 5);
    return { score: best, cat, royal: cat === 8 && bc.some(x => x.r === 14) && bc.some(x => x.r === 13), best: bc };
}
export const CAT_NAME = ["High card", "A pair", "Two pair", "Three of a kind", "A straight", "A flush", "A full house", "Four of a kind", "A straight flush"];
/** The ante's multiple for her hand. */
export function antePays(h) { return h.royal ? HOLDEM_PAY.royal : h.cat === 8 ? HOLDEM_PAY.sflush : h.cat === 7 ? HOLDEM_PAY.quads : h.cat === 6 ? HOLDEM_PAY.full : h.cat === 5 ? HOLDEM_PAY.flush : HOLDEM_PAY.other; }
/** Does the dealer qualify (a pair of 4s or better)? */
export function qualifies(h) { if (h.cat >= 2) return true; if (h.cat === 1) return Math.floor(h.score / 15 ** 4) % 15 >= 4; return false; }
/** Coins back (incl. the stakes) for a called hand: ante A, call 2A. */
export function holdemPayout(A, mine, hers) {
    const P = best7(mine), D = best7(hers);
    if (!qualifies(D)) return A + A * antePays(P) + 2 * A;
    if (P.score > D.score) return A + A * antePays(P) + 4 * A;
    if (P.score === D.score) return 3 * A;
    return 0;
}

// ── 🥯 BAGEL DROP (data.js BAGEL): `rows` honest left / right bounces → bin k = how many went right (0 … rows). ──
const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
/** The chance of bin k with `rows` rows of pegs. */
export const dropP = (rows, k) => choose(rows, k) / 2 ** rows;
/** Where the bagel lands (the bin), drawn AFTER the bet left the wallet. */
export function dropBin(rows, r = rand01) { let k = 0; for (let i = 0; i < rows; i++) if (r() < 0.5) k++; return k; }
/** A path into bin k: one left (−1) / right (+1) per row, k rights in a random order (what the bagel shows on the way down). */
export function dropPath(rows, k, r = rand01) {
    const p = Array.from({ length: rows }, (_, i) => (i < k ? 1 : -1));
    for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    return p;
}
/** The exact return to player of a pay row (bet × pay[k] for bin k). */
export function dropRtp(B) { let e = 0; for (let k = 0; k <= B.rows; k++) e += dropP(B.rows, k) * B.pay[k]; return e; }

// ── 🎡 THE WHEEL OF KUGEL (data.js WHEEL): a money wheel; every stop equally likely. ──
/** The wheel's stops in order (spot indices), spread out evenly (a smooth weighted round-robin — the same every time). */
export function wheelLayout(W) {
    const total = W.spots.reduce((a, s) => a + s.n, 0), cur = W.spots.map(() => 0), out = [];
    for (let k = 0; k < total; k++) {
        let best = 0;
        W.spots.forEach((s, i) => { cur[i] += s.n; if (cur[i] > cur[best]) best = i; });
        cur[best] -= total; out.push(best);
    }
    return out;
}
/** The stop the clapper lands on, drawn AFTER the bet left the wallet. */
export const wheelStop = (n, r = rand01) => Math.floor(r() * n);
/** The coins back on `bet` on spot `i` when the wheel stops on spot `hit` (the bet included; 0 = lost). */
export const wheelPay = (W, i, hit, bet) => (i === hit ? bet * (W.spots[i].pay + 1) : 0);
/** Spot i's exact return to player. */
export function wheelRtp(W, i) { const total = W.spots.reduce((a, s) => a + s.n, 0); return W.spots[i].n * (W.spots[i].pay + 1) / total; }
