// features/stocks/rules.js — 📈 the market's maths, PURE (Node test scripts/tests3d/stocksrules.js imports it).
//   THE TAPE: a random walk on the real clock (one step every TAPE.TICK), seeded by (ticker, step), built by the Brownian
//   midpoint construction (Lévy) so any instant costs ~LEVELS hashes: no Math.random, nothing stored, the same tape for
//   everyone. A random walk is a fair game; the −½σ² term makes the PRICE fair too (no drift to ride).
//   HER WORLD: event jumps (move()) on top — permanent for a drop, a declared fade only for a rise — squashed into ±CAP.total.
import { LIST, TAPE, FEES, CAP, HOURS, DEPTH, IMPACT, LIFE, NEWS, ADNEWS } from "./data.js";

export function h01(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return ((h >>> 0) + 0.5) / 4294967296;
}
/** A standard normal from a key (Box–Muller on two hashes). */
export function gauss(key) { return Math.sqrt(-2 * Math.log(h01(key + "|a"))) * Math.cos(2 * Math.PI * h01(key + "|b")); }

const N = 2 ** TAPE.LEVELS;
/** The unit-variance walk W(n) of a seed at step n (0 … N): W(0) = 0, Var W(n) = n. */
export function walk(seed, n) {
    n = Math.max(0, Math.min(N, Math.floor(n)));
    let a = 0, b = N, wa = 0, wb = Math.sqrt(N) * gauss(seed + ":end");
    while (b - a > 1) {
        if (n === a) return wa;
        if (n === b) return wb;
        const m = (a + b) / 2, wm = (wa + wb) / 2 + Math.sqrt((b - a) / 4) * gauss(seed + ":" + m);
        if (n < m) { b = m; wb = wm; } else { a = m; wa = wm; }
    }
    return n === a ? wa : wb;
}
export const stepOf = T => Math.max(0, Math.min(N, Math.floor((T - TAPE.EPOCH) / TAPE.TICK)));
export const rowOf = t => LIST.find(r => r.t === t) || null;
const sig = v => v / Math.sqrt(TAPE.perYear);

/** The shared part of a ticker's log price at step n (the market + its own walk − the ½σ² fairness term). */
export function tapeLog(row, n) {
    const sm = sig(TAPE.mvol) * row.beta, si = sig(row.vol);
    return sm * walk("mkt", n) + si * walk("own:" + row.t, n) - 0.5 * (sm * sm + si * si) * n;
}
/** Shows (a keynote's bow) that have happened by T since the tape's start. */
export const showsBy = (key, T) => Math.max(0, Math.floor((T - TAPE.EPOCH - key.at) / key.every) + 1);
/** A listing's keynote jumps by T: a walk by show number (fair: −½σ² a show). */
export function keyLog(row, T) { if (!row.key) return 0; const m = showsBy(row.key, T), s = row.key.sig; return s * walk("key:" + row.t, m) - 0.5 * s * s * m; }
/** 📺 The advertising figures that are out by T (one a week), and what they did to a listing's price: a fair walk by week number (−½σ² each).
 *  The seed ("ada:") is a choice: of four tried, one ("ads:") drew an 80-year path so unlucky that stocksrules' reader + insider lines fell just short. */
export const adWeeksBy = T => Math.max(0, Math.floor((T - ADNEWS.from - ADNEWS.at) / ADNEWS.every) + 1);
export function adLog(row, T) { if (!row.ads) return 0; const m = adWeeksBy(T); return m ? row.ads * walk("ada:" + row.t, m) - 0.5 * row.ads * row.ads * m : 0; }
/** How week m's figures (m = 1, 2 …) came out: a standard normal, > 0 = people liked it. */
export const adResult = (t, m) => (m > 0 ? walk("ada:" + t, m) - walk("ada:" + t, m - 1) : 0);
/** Her world's part at T from her event list [{ at, pct, fade }] (pct = a fraction; a fade in days, rises only). */
export function eventLog(evs, T) {
    let x = 0;
    for (const e of evs || []) {
        if (!(e.at <= T)) continue;
        let j = Math.log(1 + e.pct);
        if (e.fade > 0 && e.pct > 0) j *= Math.max(0, 1 - (T - e.at) / (e.fade * 86400000));
        else j *= NEWS.now + (1 - NEWS.now) * Math.min(1, (T - e.at) / (NEWS.lagDays * 86400000));     // (news lands part now, the rest over two days)
        x += j;
    }
    return CAP.total * Math.tanh(x / CAP.total);
}
const r2 = x => Math.round(x * 100) / 100;
const Y = LIFE.year;
/** A ticker's shared life in year y (seeded by the year: the same for everyone): a bust (the shares die), a boom, a crash —
 *  each at a seeded moment of that year. → [{ at, kind: "bust" | "boom" | "crash", j (log jump) }] */
export function yearEvents(row, y) {
    const out = [], base = TAPE.EPOCH + y * Y, k = `${row.t}:${y}`;
    if (row.boom && h01("boom:" + k) < row.boom) { const [a, b] = LIFE.boom; out.push({ at: base + h01("boomT:" + k) * Y, kind: "boom", j: Math.log(1 + a + (b - a) * h01("boomS:" + k)) }); }
    if (row.crash && h01("crash:" + k) < row.crash) { const [a, b] = LIFE.crash; out.push({ at: base + h01("crashT:" + k) * Y, kind: "crash", j: Math.log(1 - a - (b - a) * h01("crashS:" + k)) }); }
    if (row.bust && h01("bust:" + k) < row.bust) out.push({ at: base + h01("bustT:" + k) * Y, kind: "bust", j: 0 });
    return out.sort((p, q) => p.at - q.at);
}
/** What the year's busts / booms / crashes take away on average, given back as growth to the survivors (a market prices
 *  its risks: the expected year is still `mu` — a bust is a holder's loss, not a drift on everyone). */
export function lifeComp(row) {
    const mb = (LIFE.boom[0] + LIFE.boom[1]) / 2, mc = (LIFE.crash[0] + LIFE.crash[1]) / 2;
    return -Math.log((1 - (row.bust || 0)) * (1 + (row.boom || 0) * mb) * (1 - (row.crash || 0) * mc));
}
/** Which listing ("era") of a ticker is trading at T: { e, start, dead (bankrupt and dark), p0 }. A bust ends an era; after
 *  LIFE.dark a new listing starts at a fresh price. */
export function eraAt(row, T) {
    let e = 0, start = TAPE.EPOCH, dead = false;
    const yT = Math.floor((T - TAPE.EPOCH) / Y);
    for (let y = 0; y <= yT; y++) for (const ev of yearEvents(row, y)) {
        if (ev.kind !== "bust" || ev.at < start || ev.at > T) continue;
        if (T < ev.at + LIFE.dark) { dead = true; start = ev.at; }
        else { e++; start = ev.at + LIFE.dark; }
    }
    const [a, b] = LIFE.relist, p0 = e ? row.p0 * (a + (b - a) * h01(`relist:${row.t}:${e}`)) : row.p0;
    return { e, start, dead, p0 };
}
/** Dividend days (quarterly from the tape's start) in (a, b]. */
export function exDates(a, b) { const q = Y / LIFE.quarters, out = []; for (let k = Math.floor((a - TAPE.EPOCH) / q) + 1; TAPE.EPOCH + k * q <= b; k++) out.push(TAPE.EPOCH + k * q); return out; }
/** THE STATE of a row at T with her events: { price, era, dead }. The price = the listing's start price × the shared tape
 *  since it listed (−½σ²: fair) × its growth (mu) × the year's booms / crashes × the dividends paid out (the price drops by
 *  each) × her world's news. */
export function stateAt(row, T, evs) {
    const E = eraAt(row, T);
    if (E.dead) return { price: 0, era: E.e, dead: true };
    const n = stepOf(T), n0 = stepOf(E.start), dt = (T - E.start) / Y;
    let x = Math.log(E.p0) + tapeLog(row, n) - tapeLog(row, n0) + keyLog(row, T) - keyLog(row, E.start) + adLog(row, T) - adLog(row, E.start) + (Math.log(1 + (row.mu || 0)) + lifeComp(row)) * dt;
    for (let y = Math.floor((E.start - TAPE.EPOCH) / Y); y <= Math.floor((T - TAPE.EPOCH) / Y); y++) for (const ev of yearEvents(row, y)) if (ev.kind !== "bust" && ev.at > E.start && ev.at <= T) x += ev.j;
    if (row.div) x += exDates(E.start, T).length * Math.log(1 - row.div / LIFE.quarters);
    x += eventLog((evs || []).filter(e => e.at >= E.start), T);
    return { price: Math.max(0.05, r2(Math.exp(x))), era: E.e, dead: false };
}
/** THE PRICE (coins, 2 decimals; 0 while bankrupt). */
export function priceAt(row, T, evs) { return stateAt(row, T, evs).price; }
/** The dividends a holder of ONE share from a to b gets (same listing only): [{ at, per }] — per = the price just before × div / 4. */
export function divsBetween(row, a, b, evs) {
    if (!row.div) return [];
    const out = [];
    for (const x of exDates(a, b)) { const s = stateAt(row, x - 1, evs), s2 = stateAt(row, a, evs); if (s.dead || s.era !== s2.era) continue; out.push({ at: x, per: s.price * row.div / LIFE.quarters }); }
    return out;
}
/** The shared market's own index at T (no events: the same number for everyone). */
export function indexAt(T, base = 1000) { const sm = sig(TAPE.mvol), n = stepOf(T); return r2(base * Math.exp(sm * walk("mkt", n) - 0.5 * sm * sm * n)); }

/** What a trade costs: bid / ask around the price, the commission. */
export const askOf = p => r2(p * (1 + FEES.spread));
export const bidOf = p => r2(p * (1 - FEES.spread));
export const feeOf = value => Math.max(FEES.min, Math.ceil(value * FEES.rate));
/** Coins out for a buy of n at price p (rounded for the house), coins in for a sell. */
export function buyCost(p, n) { const v = n * askOf(p), fee = feeOf(v); return { value: v, fee, paid: Math.ceil(v) + fee }; }
export function sellGot(p, n) { const v = n * bidOf(p), fee = feeOf(v); return { value: v, fee, paid: Math.max(0, Math.floor(v) - fee) }; }

/** Clamp a move: one jump ≤ CAP.move, the ticker's day ≤ CAP.day (dayUsed = |jumps| already today), her own deed ≤ CAP.self. */
export function clampMove(pct, dayUsed = 0, self = false) {
    let p = Math.max(-CAP.move, Math.min(CAP.move, +pct || 0));
    if (self && p > 0) p = Math.min(p, CAP.self);
    const room = Math.max(0, CAP.day - dayUsed);
    return Math.sign(p) * Math.min(Math.abs(p), room);
}

/** "0-5 9-17" → is a Date inside the hours (weekday + the hour; Shabbos / Yom Tov is `holy`)? → { open, why } */
export function hoursAt(date, holy = null) {
    if (holy) return { open: false, why: holy };
    const wd = date.getDay(), h = date.getHours() + date.getMinutes() / 60;
    const m = HOURS.match(/^(\d)-(\d) ([\d.]+)-([\d.]+)$/), d0 = +m[1], d1 = +m[2], a = +m[3], b = +m[4];
    if (wd < d0 || wd > d1) return { open: false, why: wd === 6 ? "shabbos" : "sunday" };
    if (h < a || h >= b) return { open: false, why: "night" };
    return { open: true, why: "open" };
}

// ── depth: her own orders walk the price (no hard limits — golden rule 14) ──
export const depthOf = t => DEPTH[t] || 1000;
/** Her pressure on one side of a ticker now: { x (coins at the mid she took on that side), at }, fading with IMPACT.half. */
export function pressure(p, T) { if (!p || !p.x) return 0; return p.x * Math.pow(0.5, Math.max(0, T - (p.at != null ? p.at : T)) / IMPACT.half); }
/** The price multiplier at pressure x (coins at the mid price) on a ticker of depth D: a·x/D, and past the float b more
 *  per depth (much steeper — "nobody's selling any more near this price"). Finite at any size. */
export function impact(x, D) { const u = x / D, over = Math.max(0, Math.abs(u) - 1); return Math.exp(Math.max(-40, Math.min(40, IMPACT.a * u + Math.sign(u) * IMPACT.b * over))); }
/** The spread on a day that moved `dayChange` (a fraction): wider on a wild day. */
export const spreadOf = dayChange => FEES.spread * (1 + Math.min(IMPACT.wildMax, IMPACT.wild * Math.abs(dayChange || 0)));
/**
 * Fill an order of n shares at mid price `mid`. Buying eats the offers above the price, selling hits the bids below it —
 * two sides with their own pressure (x0 ≥ 0: coins at the mid already taken on THAT side, fading): every share a little
 * worse than the last, and what she pushed up on one side never pays her on the other (a whale who buys big and sells
 * after a tip sells into the bids, not into her own climb). → { avg, value, fee, paid, x (that side's pressure after), deep }.
 */
export function fill(t, mid, side, n, x0 = 0, dayChange = 0, D = depthOf(t)) {
    const sp = spreadOf(dayChange), buy = side === "buy", steps = Math.min(n, IMPACT.chunks);
    let x = Math.max(0, x0), value = 0, left = n, deep = false;
    for (let i = 0; i < steps; i++) {
        const k = i === steps - 1 ? left : Math.floor(n / steps), dx = k * mid, m = impact(x + dx / 2, D);
        left -= k;
        value += buy ? k * mid * (1 + sp) * m : k * mid * (1 - sp) / m;
        x += dx;
        if (x > D) deep = true;
    }
    const fee = feeOf(value), paid = buy ? Math.ceil(value) + fee : Math.max(0, Math.floor(value) - fee);
    return { avg: r2(value / n), value, fee, paid, x, deep };
}
