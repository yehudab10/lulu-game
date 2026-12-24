// features/latelulu/sums.js — 🌊 THE LATE LULU as a system, the sums, pure (scripts/tests3d/latesums.js plays thousands of them). The owner: "way higher, and there should be some sort of system to it".
//   what she's worth → the policy (a slope, no top number) · how she went → × 1 / 2 / 3 · who collects → his share and his character · what she hid or sold just before → the file · again → the same file
// One number, `sus`, is what the file has against her. A careful first time is the great score; a careful second comes out about even; after that it's a hobby.
export const N = {
    face: { k: 1300, pow: 0.385, poor: 6000, rich: 0.085, from: 400000 },            // 1,300 × worth^0.385, less for somebody with nothing: 20,000 → ~45,000 · 700,000 → ~230,000 · 5,000,000 → ~490,000 (and how she went: × 1, 2, 3)
    premium: 0.035,                                       // of the policy, once (she may go from the next day she plays)
    days: 7,                                              // her worth is the LOWEST of the last seven days she played: borrowed for an afternoon counts for nothing
    again: [1, 0.16, 0.075], fade: 0.7,                     // the policy the 1st, 2nd, 3rd time; every one after that × 0.7
    againPremium: 1.6, againSus: 2.2, newLife: 150,                             // …and what the old file adds, each time
    big: { from: 100000, top: 900000, sus: 2, second: 150000 },          // the more it pays, the more eyes on it (evenly up to 900,000); from 150,000 Mr. Zweifel stands up when she signs
    hide: { free: 0.06, sus: 18, pow: 1.15 },             // the share of her things she kept back: a little is human
    stolen: 6,                                            // the car that went into the sea was somebody else's first: there's already a man looking for it
    sell: { free: 0.25, sus: 5 },                         // the share she sold in the last weeks before
    prove: { base: 0.012, step: 0.085, from: 2.8, max: 0.94 },
    fine: { share: 0.4, max: 1e9 },                     // proven: the money goes back, and this
    debtDays: 14,                                         // a loan younger than this many played days goes back out of the policy, twice
    back: { fee: 0.1 },                                   // coming back with a story: a finder's fee on what they paid
    auction: { open: 0.35, lo: 0.6, hi: 1.05, estate: 0.5 },           // where a lot opens, what the last neighbour would pay, and how much of the money reaches the one who collects (the auctioneer, the taxes, "a little something for the family")
};
/** How she went: × the policy, what it adds to the file, what thing of hers it takes (gone for good; its own policy pays for part). */
export const WAYS = { swan: { x: 1, sus: 0, cost: 60 }, car: { x: 2, sus: 1, thing: "car" }, ship: { x: 3, sus: 1, thing: "ship" } };
/** A small car is a small accident: × 1.2 for the cheapest on the lot, × 2 from 2,500 up. */
export const carX = price => Math.round((1.2 + 0.8 * Math.min(1, Math.max(0, price) / 2500)) * 20) / 20;
/** Who collects: cut = his share · sus = how it looks · gift = the chance he "thought it was a gift" and keeps half. */
export const WHO = { lou: { cut: 0, sus: 4.5, gift: 0 }, glick: { cut: 0.12, sus: 0, gift: 0 }, avigail: { cut: 0.16, sus: -1, gift: 0.15 }, gelt: { cut: 0.25, sus: -3, gift: 0 } };

const cl = (v, a, b) => Math.max(a, Math.min(b, v)), whole = n => Math.max(0, Math.round(Number(n) || 0)), nice = n => { const s = n >= 1000000 ? 5000 : n >= 100000 ? 1000 : n >= 10000 ? 250 : 50; return Math.round(n / s) * s; };
/** Her worth over the days she played: the lowest of the last seven (fewer = as many as there are). */
export const steady = list => (list && list.length ? Math.min(...list.slice(-N.days).map(whole)) : 0);
/** The policy on her, before how she went. n = how many times she has been gone already. */
export const face = (worth, n = 0) => { const w = whole(worth); return nice((N.face.k * Math.pow(w, N.face.pow) * (w / (w + N.face.poor)) + N.face.rich * Math.max(0, w - N.face.from)) * (N.again[n] ?? N.again[2] * Math.pow(N.fade, n - 2))); };
export const premium = (f, n = 0) => whole(f * N.premium * Math.pow(N.againPremium, n));
export const pays = (f, way, x = 0) => whole(f * (x || (WAYS[way] || WAYS.swan).x));
/** What the file has against her before anybody noticed anything: hid, sold = shares (0…1) of what she had; used = the way or the witness was in the file already. */
export function start({ f = 0, n = 0, way = "swan", who = "lou", hid = 0, sold = 0, used = 0, stolen = 0 } = {}) {
    return N.big.sus * cl(Math.log(Math.max(1, pays(f, way)) / N.big.from) / Math.log(N.big.top / N.big.from), 0, 1) + n * N.againSus + WAYS[way].sus + WHO[who].sus + N.hide.sus * Math.pow(Math.max(0, hid - N.hide.free), N.hide.pow) + N.sell.sus * Math.max(0, sold - N.sell.free) + (used ? 40 : 0) + (stolen ? N.stolen : 0);
}
export const proves = sus => cl(N.prove.base + N.prove.step * Math.max(0, sus - N.prove.from), 0, N.prove.max);
/** Who gets what of the money: debts first (a fresh loan twice), then his share. → { debts, cut, hers } */
export function split(paid, who, { debts = 0, fresh = 0, gift = false } = {}) { const d = Math.min(whole(paid), whole(debts) + 2 * whole(fresh)), rest = whole(paid) - d, cut = whole(rest * (gift ? 0.5 : WHO[who].cut)); return { debts: d, cut, hers: rest - cut }; }
export const fine = paid => Math.min(N.fine.max, whole(paid * N.fine.share)), fee = paid => whole(paid * N.back.fee);
/** The auction: what a lot opens at, and the most the last neighbour gives (u = 0…1, his). */
export const opens = worth => Math.max(1, nice(worth * N.auction.open)), last = (worth, u) => Math.max(1, whole(worth * (N.auction.lo + (N.auction.hi - N.auction.lo) * u)));

// ── the sim: five sizes, three kinds of player ──
/** worth: everything; things: the share of it that isn't coins (coins in her pocket never enter the estate) · easy: the share of the things she can sell at nearly no loss (shares, a car) */
export const SIZES = { new: { worth: 1500, things: 0.4, easy: 0.4 }, ordinary: { worth: 20000, things: 0.5, easy: 0.4 }, comfortable: { worth: 90000, things: 0.55, easy: 0.4 }, big: { worth: 700000, things: 0.55, easy: 0.45 }, biggest: { worth: 5000000, things: 0.5, easy: 0.5 } };
export const STYLES = {      // seen: what people noticed on the way · keep: how much she hides · sold: how much she turns into coins first · buys: how much of what's left she bids for
    careful: { seen: [0, 2], hid: 0.1, sold: 0.35, buys: 0.6, who: "glick" }, careless: { seen: [2, 6], hid: 0.3, sold: 0.3, buys: 0.6, who: "avigail" }, greedy: { seen: [5, 10], hid: 0.75, sold: 0.2, buys: 0.2, who: "lou" } };
/** The way a careful Lulu of that size goes: with the thing she can afford to lose. thing = what it cost her. */
const GOES = { new: [{ way: "swan" }, { way: "car", x: 1.25, thing: 150 }], ordinary: [{ way: "car", x: 1.7, thing: 1500 }, { way: "swan" }], comfortable: [{ way: "car", x: 2, thing: 2500 }, { way: "swan" }], big: [{ way: "ship" }, { way: "car", x: 2, thing: 5000 }], biggest: [{ way: "ship" }, { way: "car", x: 2, thing: 5000 }] };          // (the same way never works twice: after that it is a swan and a car)
const KEYS = Object.keys(SIZES), FROM = [0, 5000, 50000, 300000, 2000000];
/** Any worth between the five: what a player of that size has in things, how she goes. */
export function sizeOf(w) { const A = KEYS.map(k => SIZES[k]), u = v => Math.log(Math.max(1, v)); let i = 0; while (i < A.length - 2 && w > A[i + 1].worth) i++; const a = A[i], b = A[i + 1], k = cl((u(w) - u(a.worth)) / (u(b.worth) - u(a.worth)), 0, 1), mix = f => a[f] + (b[f] - a[f]) * k; return { worth: w, things: mix("things"), easy: mix("easy"), as: KEYS[FROM.filter(q => w >= q).length - 1] }; }
/** One time through, against staying home. → coins and things, before / after */
export function play(size, style, n, R, o = {}) {
    const Z = typeof size === "number" ? sizeOf(size) : SIZES[size], Y = STYLES[style], go = (GOES[Z.as || size] || [])[n] || {}, way = o.way || go.way || "swan", thing = o.thing ?? go.thing ?? 0, x = o.x || go.x || 0, who = o.who || Y.who, T = Z.worth * Z.things * (n ? 0.15 : 1),          /* (who has been through an auction keeps her worth in coins the next time) */ f = face(o.worth ?? Z.worth, n), paid = pays(f, way, x), hid = o.hid ?? Y.hid, sold = Math.min(1 - hid, o.sold ?? Y.sold);
    const sus = start({ f, n, way, who, hid, sold, used: o.used, stolen: o.stolen }) + Y.seen[0] + R() * (Y.seen[1] - Y.seen[0]);
    const lossSell = T * (Math.min(sold, Z.easy) * 0.03 + Math.max(0, sold - Z.easy) * 0.3), left = T * Math.max(0, 1 - hid - sold), costs = premium(f, n) + n * N.newLife + (WAYS[way].cost || 0) + 4 * 30 + thing;
    if (R() < proves(sus)) return { net: -(costs + lossSell + fine(paid) + left * 0.25), caught: true, paid };              // (proven: her things come back, but the auctioneer keeps his quarter)
    const s = split(paid, who, { debts: o.debts, fresh: o.fresh, gift: R() < WHO[who].gift }), back = left * Y.buys, price = back * (N.auction.lo + (N.auction.hi - N.auction.lo) * R());
    const all = left * (N.auction.lo + N.auction.hi) / 2 * N.auction.estate, got = split(all, who, {}).hers;
    return { net: s.hers + whole(o.fresh) - costs - lossSell - left + back - price + got, caught: false, paid };
}
export function many(size, style, n, o = {}, times = 4000, seed = 11) { let x = seed; const R = () => (x = (x * 16807) % 2147483647) / 2147483647; let sum = 0, c = 0, p = 0; for (let i = 0; i < times; i++) { const r = play(size, style, n, R, o); sum += r.net; c += r.caught ? 1 : 0; p = r.paid; } return { mean: Math.round(sum / times), caught: +(c / times).toFixed(2), paid: p }; }

/** TWENTY ROUNDS, one after the other, careful every time: her ship, her car, the swan, and then what's left of the ways (the file knows them all). plan:
 *   "stage"  just that · "insure"  Nebech's own policies on a car and a ship as well (they pay for dents, tows and repairs: a thing that's gone brings nothing, and every policy ends the day she goes)
 *   "thief"  …and she goes in a car she took off somebody's floor, a new one every time (`lot`: what the auction would think it's worth: 0, since estate/items.js asks what she PAID)
 *   "buyers" …and the evening after, she takes everything that was sold back out of the neighbors' hands. NOTHING IN THE GAME DOES THIS; `knows` = the chance that one of them recognizes her (then she's proven, after the envelope)
 *  → the coins after 1, 2, … n rounds (the mean) */
export function rounds(size, plan, { n = 20, week = 0, weeks = 2, lot = 0, knows = 0, times = 3000, seed = 5 } = {}) {
    const Z = typeof size === "number" ? sizeOf(size) : SIZES[size], ORDER = [{ way: "ship" }, (GOES[Z.as || size] || []).find(g => g.way === "car"), { way: "swan" }], thief = plan === "thief", sum = Array(n).fill(0);
    for (let t = 0; t < times; t++) for (let i = 0, a = 0; i < n; i++) {
        let s = seed + t * 7919 + i * 104729; const R = () => { s = s + 0x6D2B79F5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };          // (the same dice for every plan)
        const G = ORDER[i % 3], car = G.way === "car", r = play(size, "careful", i, R, { ...G, x: G.x || 0, thing: car && !thief ? G.thing : 0, used: i >= 3, stolen: car && thief, worth: Z.worth + (thief ? lot : 0) }); a += r.net;
        if (plan !== "stage") a -= week * weeks; if (thief && lot) a += r.caught ? -lot * 0.25 : lot * (N.auction.lo + N.auction.hi) / 2 * N.auction.estate;
        if (plan === "buyers" && !r.caught) { const sold = Z.worth * Z.things * (i ? 0.15 : 1) * (1 - STYLES.careful.hid - STYLES.careful.sold) * (1 - STYLES.careful.buys); a += R() < knows ? -(r.paid + fine(r.paid)) : sold; }
        sum[i] += a;
    }
    return sum.map(v => Math.round(v / times));
}
/** How often a neighbor has to recognize her before taking it all back stops being worth it (the first round, the best one). */
export function mustKnow(size, o = {}) { const plain = rounds(size, "stage", { ...o, n: 1 })[0]; let a = 0, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (rounds(size, "buyers", { ...o, n: 1, knows: m })[0] > plain) a = m; else b = m; } return +b.toFixed(2); }
