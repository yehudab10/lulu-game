// features/jewels/rules.js — THE MONEY, as sums (no DOM, no ctx: tests/jewelsrules.js plays them ten thousand times). The STRAIGHT roads are a SINK (golden rule 5):
// none ends with more than it began on average. The two CROOKED ones (the coat's glass passed as real, his case) pay a girl who plays them well and cost one who doesn't (rule 5 > Work played WELL pays): crook() at the end. Prices are a piece's own (data.js); a day is a day she played.
export const N = {
    less: { p: 0.55, yes: 0.92, no: 1.05 },          // "ask for less", once a visit
    sell: { back: 0.55, loose: 0.10, glass: 0.01 },          // what he gives for a piece, of its price: − loose · glass, by weight (a piece with a history: hot)
    loan: { of: 0.40, fee: 0.12, days: 6, grace: 2 },          // he keeps the piece, she gets 40 %; back for 40 % + 12 % of it within six days (+ two while he sighs); then it's in his window
    insure: { premium: 0.03, days: 7, pays: 0.60, wait: 1 },          // Nebech Mutual, a week at a time; pays 60 % when a piece has been gone a day; then it's theirs
    repair: { of: 0.03, min: 15 }, loose: { perDay: 0.05 },          // a clasp comes loose, 1 day in 20 it's worn
    engrave: { base: 60, letter: 8, max: 18 }, look: 0,          // a look through the loupe is free. He enjoys it
    back: { of: 0.15 },          // a stolen piece that turned up in his hands: "I paid the boy, now you pay me"
    coat: { of: [0.04, 0.08], real: 0.12, good: 0.5 },          // the man with the coat: what he asks, how often it isn't glass (then it's somebody's), how often the glass is good (held to the light it shows)
    // the coat's glass sold to him as real. No papers: this share of its price, never more than `cap` (one drawer, for that). How often he sees it: `see`, − good glass, − a day he has his drops in, + for what he still remembers of her.
    // He remembers each one a little less every day (`fade` days); a caught one more. Caught while he likes her: he only laughs. Else a fine, at most `max`, and what she has
    pass: { share: 0.30, cap: 1350, see: 0.68, good: 0.26, drops: 0.22, again: 0.12, min: 0.07, most: 0.92, fade: 2.5, caught: 1.4, laughs: 0.5, fine: 0.10, max: 500 }, drops: 0.4,
    // a piece with a history (somebody's aunt's, or his own): what it brings while they're still looking for it, and once nobody is (`cool` days in a drawer); never more than `cap`: he has one envelope for that
    hot: { fresh: 0.12, cooled: 0.27, cool: 3, cap: 1500 },
    lift: { of: 6800, risk: 0.16, days: 3, ban: 5, fine: 700 },          // a piece out of his case: robbery's own risk on top of this; then a new lock for three days; caught: the court
};
export const sellFor = (price, { loose = false, glass = false } = {}) => Math.round(price * (glass ? N.sell.glass : N.sell.back - (loose ? N.sell.loose : 0)));
export const loanOf = price => Math.round(price * N.loan.of / 10) * 10, owedOn = price => Math.round(loanOf(price) * (1 + N.loan.fee)), premiumOf = price => Math.max(5, Math.round(price * N.insure.premium)), paysOut = price => Math.round(price * N.insure.pays);
export const repairOf = price => Math.max(N.repair.min, Math.round(price * N.repair.of)), engraveOf = text => N.engrave.base + N.engrave.letter * String(text).replace(/\s/g, "").length, backFor = price => Math.max(20, Math.round(price * N.back.of));
/** a loan `d` played days old → "open" · "late" (he waits, he sighs) · "his" */
export const loanAt = d => (d <= N.loan.days ? "open" : d <= N.loan.days + N.loan.grace ? "late" : "his");
const h01 = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; return (h >>> 0) / 4294967296; };
/** the coat, on played day `d`: what he asks for a piece · is the glass good? · Mr. Karatnik's drops are in today (Dovi says so) */
export const asksFor = (id, price, d) => Math.max(20, Math.round(price * (N.coat.of[0] + (N.coat.of[1] - N.coat.of[0]) * h01(`ask:${id}:${d}`)) / 5) * 5), goodGlass = (id, d) => h01(`good:${id}:${d}`) < N.coat.good, dropsDay = d => h01(`drops:${d}`) < N.drops;
/** what he still remembers after `days` */
export const fades = (v, days) => { const x = (v || 0) * Math.exp(-Math.max(0, days) / N.pass.fade); return x < 0.03 ? 0 : x; };
/** the chance he sees it's glass now · what he gives for it without papers · a piece with a history, `days` after it got one */
export const seesP = ({ good = false, drops = false, late = 0 } = {}) => Math.max(N.pass.min, Math.min(N.pass.most, N.pass.see - (good ? N.pass.good : 0) - (drops ? N.pass.drops : 0) + N.pass.again * late));
export const noPapers = price => Math.round(Math.min(price * N.pass.share, N.pass.cap)), passFine = price => Math.min(N.pass.max, Math.round(price * N.pass.fine)), hotFor = (price, days = 0) => Math.round(Math.min(price * (days >= N.hot.cool ? N.hot.cooled : N.hot.fresh), N.hot.cap));

/** One life through the shop by a plan, `rnd` its dice → coins at the end minus coins at the start, everything sold off at the best honest price. What test jewelsrules averages. */
export function life(plan, price, rnd, n = 20) {
    let c = 0; for (let k = 0; k < n; k++) {
        const ask = plan.haggle ? price * (rnd() < N.less.p ? N.less.yes : N.less.no) : price;
        if (plan.id === "flip") { c -= ask; c += sellFor(price); }
        else if (plan.id === "loanAndRun") { c -= ask; c += loanOf(price); }
        else if (plan.id === "loanBack") { c -= ask; c += loanOf(price) - owedOn(price); c += sellFor(price); }
        else if (plan.id === "insured") { c -= ask; let gone = false; for (let w = 0; w < 4 && !gone; w++) { c -= premiumOf(price); if (rnd() < plan.theft) { gone = true; c += paysOut(price); } } if (!gone) c += sellFor(price); }
        else if (plan.id === "stolenBack") { c -= ask; c -= backFor(price); c += sellFor(price); }
    } return c;
}
export const PLANS = [{ id: "flip" }, { id: "flip", haggle: true }, { id: "loanAndRun", haggle: true }, { id: "loanBack", haggle: true }, { id: "insured", haggle: true, theft: 0.05 }, { id: "insured", haggle: true, theft: 1 }, { id: "stolenBack", haggle: true }];

/** THE THREE PLAYERS (features/robbery/players.js) on the two crooked roads; everything that differs is something she DOES. wait: days between two · light: holds the glass to it and takes the good one, the one that leaves
 *  the most · drops: comes when he has them in · cool: a piece with a history lies in a drawer first, then goes to Velvel (his own piece shown to HIM: caught) · cased: looks at the case first · slip: slides while he looks up */
export const PLAY = {
    careful: { wait: 5, light: true, drops: true, cool: true, cased: true, change: true, slip: 0.04 }, careless: { wait: 2, slip: 0.16 }, reckless: { wait: 0, dear: true, back: 0.5, slip: 0.35 },
};
/** `n` in a row like `who` → coins a job. road: "glass" | "case". goods / case: prices. K = robbery's own sums { riskOf, alertNow, alertAfter, caught (a chase that ends in an arrest), ride, court (all a booking costs), clawed (the
 *  part of it a verdict can bring back), P (its three players) } */
export function crook(road, who, rnd, K, { n = 15, goods, stock }) {
    const Y = PLAY[who], W = K.P[who], DAY = 86400000; let c = 0, day = Math.floor(rnd() * 1e6), late = 0, at = day, rec = null, look = 0; const booked = () => K.court - K.clawed * W.back + W.lawyer;
    // (somebody's piece: a drawer and Velvel, or straight to whoever; stopped on the way with it on her = gone)
    const sold = (price, his) => { if (his && Y.back && rnd() < Y.back) return -booked(); return rnd() < K.ride * W.ride ? 0 : hotFor(price, Y.cool ? N.hot.cool : 0); };
    for (let k = 0; k < n; k++) {
        if (k) day += Y.wait;
        if (road === "glass") {
            const l = () => { const o = []; for (let i = 0; i < 3; i++) o.push(goods[(day * 3 + i * 4) % goods.length]); return o; }, left = g => noPapers(g.price) - asksFor(g.id, g.price, day); let g = null;
            for (let t = 0; Y.light && t < 9 && !g; t++) { g = l().filter(x => goodGlass(x.id, day) && left(x) > 250).sort((a, b) => left(b) - left(a))[0]; if (!g) day++; } g = g || (Y.dear ? l().sort((a, b) => b.price - a.price)[0] : l()[Math.floor(rnd() * 3)]);
            const good = goodGlass(g.id, day); c -= asksFor(g.id, g.price, day); if (rnd() < N.coat.real) { c += sold(g.price, false); continue; }
            for (let t = 0; Y.drops && t < 9 && !dropsDay(day); t++) day++; late = fades(late, day - at); at = day;
            if (rnd() < seesP({ good, drops: dropsDay(day), late })) { if (late >= N.pass.laughs) { c -= passFine(g.price); day += 2; } late += N.pass.caught; } else { c += noPapers(g.price); late++; }
        } else {
            const now = day * DAY, a = K.alertNow(rec, now, look), p = 1 - (1 - K.riskOf(N.lift.risk, { alert: a, cased: !!Y.cased })) * (1 - Y.slip), wrong = rnd() < p; rec = K.alertAfter(rec, wrong, now, look);
            if (wrong) { if (rnd() < K.caught * W.chase) c -= booked(); day += N.lift.ban; if (Y.change) look++; } else { c += sold(stock[Math.floor(rnd() * stock.length)], true); day += N.lift.days; }
        }
    } return c / n;
}
export const CROOK_MINS = 9;          // one of either, done properly: the way there, a look, the wait at the counter, and Velvel's shack or the second visit
/** The three players side by side, for the tests and scripts/money-benchmark.mjs: → { once, careful, careless, reckless, clean } coins a job. RR / RD / P3 = features/robbery's rules.js, data.js, PLAYERS; pieceOf, PIECES: data.js; GOODS: the coat's */
export function three(road, { RR, RD, P3, PIECES, GOODS, careers = 5000, n = 15, seed = 5 }) {
    const calm = RD.RISK.placeCalm, K = { riskOf: RR.riskOf, alertNow: (r, now, l) => RR.alertNow(r, now, calm, l), alertAfter: (r, seen, now, l) => RR.alertAfter(r, seen, now, calm, l), caught: RD.RISK.caught, ride: RD.HOT.ride, court: 39 + N.lift.fine + RR.JAIL_COST, clawed: N.lift.fine, P: P3 };
    const goods = PIECES.filter(p => GOODS.includes(p.id)), stock = PIECES.filter(p => p.price <= N.lift.of && p.price >= 900).map(p => p.price), run = (who, k) => { const r = RR.rng(seed); let a = 0; for (let i = 0; i < careers; i++) a += crook(road, who, r, K, { n: k, goods, stock }); return a / careers; };
    const clean = road === "glass" ? Math.max(...goods.map(g => noPapers(g.price) - Math.round(g.price * N.coat.of[0]))) : Math.max(...stock.map(p => hotFor(p, N.hot.cool)));
    return { once: run("careful", 1), careful: run("careful", n), careless: run("careless", n), reckless: run("reckless", n), clean };
}
