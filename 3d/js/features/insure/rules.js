// features/insure/rules.js — ☂️ NEBECH MUTUAL'S SUMS, pure (node plays them: scripts/tests3d/insurerules.js). Two rules keep it honest (golden rule 5):
//   1. no payout is ever more than what she really lost (a dent's price, a tow, a repair), so nothing can be farmed;
//   2. the price of a week = a small base + 1.15 × what they lately paid her for it (the file: `avg`, only cooled by weeks she's insured). Whatever goes wrong, over a
//      long run they get a little more than they gave, and whoever drives clean pays only the base. "Nebech has never lost money on anybody." It's true.
// A week = 7 days she PLAYED. Nothing here moves while she's away.
export const WEEK = 7;
export const N = {
    car: { flat: 14, root: 0.6, more: 0.2 },              // 14 + 0.6 × √price of the dearest car, + 0.2 × √price of each other one
    home: { flat: 12, share: 0.0011, floor: 0.35 },       // a home: 12 + 0.11 % of its price a week; the second one and on cost 35 % of that
    ship: { share: 0.0004 },                              // 0.04 % of the ship a week
    file: { take: 0.2, load: 1.15 },                      // how fast the file learns, and what they put on top
    pays: { dent: 0.6, tow: 1, home: 0.9, ship: 0.7, er: 0.6 },     // of what it cost her
    argue: [1, 0.75, 0.5], offer: 0.5,                    // found the line at once · second try · third; "take what they offer"
    claimDays: 14,                                        // then they send the offer by themselves: nothing is lost for not walking in
    ima: { days: 14, tell: 3, poor: 200, more: 7 },       // everybody starts on Ima's policy; a word three days before; under 200 coins Ima keeps her on a week longer
    dealer: { days: 7 },                                  // the paper in the window of a car somebody just sold her
    ask: { hers: 0.35, ima: 0.25, fake: 0.45, none: 0.5 },           // how often an officer asks for the card, by what she'd show him
    ticket: { base: 40, step: 15, max: 100, poor: 150, share: 0.12 },         // no card: 40, +15 for each earlier one, and never more than 12 % of what she has
    tow: { from: 2, p: 0.25 },                            // from the second ticket on: one in four times the car goes along
    other: { base: 15, step: 5, max: 35, poor: 150 },     // a knock-out with another car, no card: what the other driver wants
    fake: { price: 25, see: 0.24, again: 0.10, good: -0.12, bad: 0.2, max: 0.85, fine: 150 },       // Berel's card: how often it's seen through, by use, by how she hands it over
    leak: { days: 12, p: 0.06, share: [0.008, 0.016], min: 90, max: 900, rich: 600 },              // a pipe at home: at most one in 12 played days, only when she could carry it
};
const whole = n => Math.max(0, Math.round(Number(n) || 0)), root = p => Math.sqrt(Math.max(0, p));
/** The base of a week, before the file. prices: her cars' · her homes' · the ship's */
export const base = {
    car: prices => { const l = [...prices].sort((a, b) => b - a); return whole(N.car.flat + l.reduce((s, p, i) => s + root(p) * (i ? N.car.more : N.car.root), 0)); },
    home: prices => { const l = [...prices].sort((a, b) => b - a); return whole(l.reduce((s, p, i) => s + (N.home.flat + p * N.home.share) * (i ? N.home.floor : 1), 0)); },
    ship: price => whole(price * N.ship.share),
};
/** What a week costs with that file. */
export const weekly = (b, avg = 0) => whole(b + N.file.load * Math.max(0, avg));
/** A week closed: the file learns what they paid in it. */
export const learn = (avg, paid) => { const v = Math.max(0, avg) * (1 - N.file.take) + Math.max(0, paid) * N.file.take; return v < 0.5 ? 0 : Math.round(v * 100) / 100; };
/** What a claim of `cost` can bring · what she gets at her n-th try (0, 1, 2) · what they offer unasked. */
export const covered = (kind, cost) => Math.min(whole(cost), whole(cost * N.pays[kind])), argued = (n, tries) => whole(n * N.argue[Math.min(2, Math.max(0, tries))]), offer = n => whole(n * N.offer);
/** The ticket for no card, by how many she had, by what she has: a poor girl gets a talking-to (0). */
export const ticket = (had, coins) => (coins < N.ticket.poor ? 0 : Math.min(N.ticket.max, N.ticket.base + N.ticket.step * Math.max(0, had), whole(coins * N.ticket.share)));
export const wants = (had, coins) => (coins < N.other.poor ? 0 : Math.min(N.other.max, N.other.base + N.other.step * Math.max(0, had)));
/** How likely he sees that the card is a lunch menu. how: "good" | "bad" | "kept" (the moment she hands it over) */
export const seesFake = (used, how = "") => Math.max(0.05, Math.min(N.fake.max, N.fake.see + N.fake.again * Math.max(0, used) + (how === "good" ? N.fake.good : how === "bad" ? N.fake.bad : 0)));
/** The super, called while it's still a spot: about a third of what the pipe will be. */
export const superCost = n => Math.max(40, Math.round(n * 0.35 / 5) * 5);
export const leakCost = (price, u) => Math.max(N.leak.min, Math.min(N.leak.max, whole(price * (N.leak.share[0] + (N.leak.share[1] - N.leak.share[0]) * u))));

// ── A YEAR OF IT (52 played weeks): what each kind of player pays with a policy and without one. The bad days are the game's: a dent 25, a tow 10 … 30, a stop now and then ──
export const DRIVERS = {        // a played week: dents fixed · knock-outs · of those with another car · stops at her window
    clean: { dents: 0.5, ko: 0.4, other: 0.5, stops: 0.4 }, usual: { dents: 2, ko: 2, other: 0.6, stops: 1.5 }, wild: { dents: 5, ko: 6, other: 0.7, stops: 4 },
};
const seeded = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const times = (rate, R) => { let n = 0, x = Math.exp(-rate), p = R(); while (p > x && n < 40) { n++; p *= R(); } return n; };
/** → { premiums, paid, tickets, others, loss } in coins over `weeks`; insured or not (or on Berel's card: tickets = the fines + the cards) */
export function carYear(who, how = "insured", { prices = [0], weeks = 52, coins = 2000, seed = 7 } = {}) {
    const D = DRIVERS[who], R = seeded(seed), out = { premiums: 0, paid: 0, tickets: 0, others: 0, loss: 0, caught: 0 }; let avg = 0, had = 0, used = 0, card = false;
    for (let w = 0; w < weeks; w++) {
        const b = base.car(prices); let paid = 0; if (how === "insured") out.premiums += weekly(b, avg); else if (how === "fake" && !card) { card = true; used = 0; out.tickets += N.fake.price; }
        for (let i = times(D.dents, R); i > 0; i--) { out.loss += 25; paid += covered("dent", 25); }
        for (let i = times(D.ko, R); i > 0; i--) { const tow = 10 + 5 * Math.floor(R() * 5), o = R() < D.other; out.loss += tow; paid += covered("tow", tow); if (o && how !== "insured") out.others += wants(Math.floor(R() * 3), coins); }
        for (let i = times(D.stops, R); i > 0; i--) {
            if (how === "none" && R() < N.ask.none) { out.tickets += ticket(had, coins); if (had >= N.tow.from - 1 && R() < N.tow.p) out.tickets += 60; had = Math.min(had + 1, 4); }
            if (how === "fake" && card && R() < N.ask.fake) { if (R() < seesFake(used, R() < 0.66 ? "good" : "bad")) { out.tickets += N.fake.fine; out.caught++; card = false; } else used++; }
        }
        if (how === "insured") { out.paid += paid; avg = learn(avg, paid); }
    }
    return out;
}
/** A home or a ship: a bad day costs `cost` with chance `p` a week. → { premiums, paid, loss } */
export function thingYear(kind, b, p, cost, { weeks = 52, seed = 3, tries = 0 } = {}) { const R = seeded(seed), out = { premiums: 0, paid: 0, loss: 0 }; let avg = 0; for (let w = 0; w < weeks; w++) { out.premiums += weekly(b, avg); let paid = 0; if (R() < p) { out.loss += cost; paid = argued(covered(kind, cost), tries); } out.paid += paid; avg = learn(avg, paid); } return out; }
