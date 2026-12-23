// features/jewels/rules.js — THE MONEY, as sums (no DOM, no ctx: tests/jewelsrules.js plays them ten thousand times). Everything here is a SINK (golden rule 5): no road through this shop, straight or crooked, ends
// with more than it began on average. Prices are a piece's own (data.js); a day is a day she played.
export const N = {
    less: { p: 0.55, yes: 0.92, no: 1.05 },          // "ask for less", once a visit
    sell: { back: 0.55, loose: 0.10, hot: 0.22, glass: 0.01 },          // what he gives for a piece, of its price: − loose · "where did you get this?" · glass, by weight
    loan: { of: 0.40, fee: 0.12, days: 6, grace: 2 },          // he keeps the piece, she gets 40 %; back for 40 % + 12 % of it within six days (+ two while he sighs); then it's in his window
    insure: { premium: 0.03, days: 7, pays: 0.60, wait: 1 },          // Nebech Mutual, a week at a time; pays 60 % when a piece has been gone a day; then it's theirs
    repair: { of: 0.03, min: 15 }, loose: { perDay: 0.05 },          // a clasp comes loose, 1 day in 20 it's worn
    engrave: { base: 60, letter: 8, max: 18 }, look: 0,          // a look through the loupe is free. He enjoys it
    back: { of: 0.15 },          // a stolen piece that turned up in his hands: "I paid the boy, now you pay me"
    coat: { of: [0.06, 0.14], real: 0.18 },          // the man with the coat: what he asks, and how often it isn't glass (then it's somebody's)
    pass: { p: 0.12, half: 0.6, fine: 0.30, max: 2500 },          // the coat's glass sold to him as real: how often he misses it, less each time; caught the first time he only laughs, then it is a fine: a third of the price (at most `max`, and what she has)
    lift: { of: 6800, win: 0.75, less: 0.15, days: 3, ban: 5, fine: 900 },          // a piece out of his case: the dearest there; how often a careful pair of hands gets it (jewelsrules' long run), less each time; then a new lock for three days; caught: the court
};
export const sellFor = (price, { loose = false, hot = false, glass = false } = {}) => Math.round(price * (glass ? N.sell.glass : hot ? N.sell.hot : N.sell.back - (loose ? N.sell.loose : 0)));
export const loanOf = price => Math.round(price * N.loan.of / 10) * 10, owedOn = price => Math.round(loanOf(price) * (1 + N.loan.fee)), premiumOf = price => Math.max(5, Math.round(price * N.insure.premium)), paysOut = price => Math.round(price * N.insure.pays);
export const repairOf = price => Math.max(N.repair.min, Math.round(price * N.repair.of)), engraveOf = text => N.engrave.base + N.engrave.letter * String(text).replace(/\s/g, "").length, backFor = price => Math.max(20, Math.round(price * N.back.of));
/** a loan `d` played days old → "open" · "late" (he waits, he sighs) · "his" */
export const loanAt = d => (d <= N.loan.days ? "open" : d <= N.loan.days + N.loan.grace ? "late" : "his");
export const passP = uses => N.pass.p * N.pass.half ** Math.max(0, uses);

/** One life through the shop by a plan, `rnd` its dice → coins at the end minus coins at the start, everything sold off at the best honest price. What test jewelsrules averages. */
export function life(plan, price, rnd, n = 20) {
    let c = 0; for (let k = 0; k < n; k++) {
        const ask = plan.haggle ? price * (rnd() < N.less.p ? N.less.yes : N.less.no) : price;
        if (plan.id === "flip") { c -= ask; c += sellFor(price); }
        else if (plan.id === "loanAndRun") { c -= ask; c += loanOf(price); }
        else if (plan.id === "loanBack") { c -= ask; c += loanOf(price) - owedOn(price); c += sellFor(price); }
        else if (plan.id === "insured") { c -= ask; let gone = false; for (let w = 0; w < 4 && !gone; w++) { c -= premiumOf(price); if (rnd() < plan.theft) { gone = true; c += paysOut(price); } } if (!gone) c += sellFor(price); }
        else if (plan.id === "stolenBack") { c -= ask; c -= backFor(price); c += sellFor(price); }
        else if (plan.id === "coat") { const paid = price * (N.coat.of[0] + (N.coat.of[1] - N.coat.of[0]) * rnd()), real = rnd() < N.coat.real; c -= paid; c += sellFor(price, real ? { hot: true } : { glass: true }); }
        else if (plan.id === "coatPass") { const paid = price * (N.coat.of[0] + (N.coat.of[1] - N.coat.of[0]) * rnd()), real = rnd() < N.coat.real; c -= paid; if (real) c += sellFor(price, { hot: true }); else if (rnd() < passP(k)) c += sellFor(price); else if (k) c -= price * N.pass.fine; }
        else if (plan.id === "lift") { if (rnd() < Math.max(0.05, N.lift.win - N.lift.less * k)) c += sellFor(plan.avg, { hot: true }); else c -= N.lift.fine; }
    } return c;
}
export const PLANS = [{ id: "flip" }, { id: "flip", haggle: true }, { id: "loanAndRun", haggle: true }, { id: "loanBack", haggle: true }, { id: "insured", haggle: true, theft: 0.05 }, { id: "insured", haggle: true, theft: 1 }, { id: "stolenBack", haggle: true }, { id: "coat" }, { id: "coatPass" }, { id: "lift", avg: 2400 }];
