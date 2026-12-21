// 🔔 going public — every number (roadmap 77 A, ci/ipo; plan 3d/docs/next/ci-ipo.md). PURE data: the relay
// (server/stocks.mjs) and the game read the SAME numbers. No hard limits (golden rule 14): what limits her is the world —
// four weeks of books, the fees, depth, the float running dry, the Commission's growing risk.
export const SWITCH = { on: false };          // the client road — ON with the coordinator's deploy of WORLD.stocks

export const DAY = 86400000, WEEK = 7 * DAY;

export const IPO = {
    shares: 1000,                 // every listing has 1,000 shares
    window: 28,                   // the books the auditor reads: the last 28 real days
    minAge: 28,                   // "Come back when you've got four weeks of books."
    oneBuyer: 0.2,                // no single customer counts above 20 % of the window ("one customer isn't a business")
    multBase: 8, multAge: 90, multMax: 4,    // value = (8 + min(4, age days / 90)) × 28-day clean margin (8–12 months of profit)
    payout: 0.25,                 // a quarter of the float's share of each sale's margin is paid out as dividends; the rest stays
                                  //   in the shop (hers to run) — a holder's yield is ~25–40 % a year, a rate on capital over time
    sells: [0.2, 0.3, 0.45],      // what she may sell at the bell (she keeps ≥ 55 % — "you keep control")
    pitch: { modest: 0.92, honest: 1, hype: 1.2 },   // the roadshow: what she says to each of the three funds
    rumourD: 0.05,                // a rumour before the roadshow lifts demand…
    uw: 0.07,                     // the underwriter (Kessler Brothers) — a sink
    fund: 0.01,                   // → the Commission's Restitution Fund
    fees: { file: 80, audit: 100, friendly: 300, lawyer: 150, consultant: 500 },   // paid on her phone (sinks)
    bell: 0.25,                   // a quarter of what she raised is hers at the bell…
    weeksPer: 11,                 // …the rest over (11 × the multiple × demand × cooked) real weeks — no faster than the float's
                                  //   dividends pay the funds back (0.75 × 0.92 × mult ÷ (payout ÷ 4) ≈ 11 × mult) — each week's part scaled
                                  //   by how the shop is really doing against the day it listed (never above 1): the funds
                                  //   pay as the shop pays them — so taking the money and walking away is never ahead
    lockup: 28 * DAY,             // her own shares: not one sold for four weeks
    cook: [1, 1.3, 1.6],          // the friendly auditor's "some of next month is basically this month"
    depth: 800, depthFloat: 0.5,  // coins of shares near the price: half the float's value at the offering, ≥ 800 (a thin company)
    flowCap: 0.25,                // everyone's order flow moves the shared price at most ±25 % (then it fades)
    pump: { pct: 0.06, days: 2 }, // a rumour after listing: +6 %, gone in two days
    divMove: { pct: 0.02, days: 7, min: 10 },        // a raised dividend: +2 %, fading over a week
    branch: 0.03, cut: -0.01,     // a second branch (+3 % for good) · a price cut (−1 % now)
    bar: { hit: 0.8, miss: 0.3, missDrop: 0.03, floor: 0.6 },   // the pitch premium on a results week
    fine: 0.25,                   // of the gross raised, after restitution
    letterAt: 0.7,                // the shareholders write when the price is 30 % under the offering
    delistAt: 0.25,               // a results week under 25 % of the offering → delisted, holders bought out
    ban: 365 * DAY,               // "Not in this building. Not for a year."
    heat: { cook: [0, 3, 6], cookWeek: [0, 0.75, 1.5], friendly: 1, rumour: 1.5, pump: 2, hide: 3, dump: 4, wash: 2, consultant: 4, fade: 0.9, k: 20 },
    dumpDays: 2, dumpDrop: 0.1,   // selling her stake ≤ 2 days before a results week that falls ≥ 10 % = she knew
};

/** The people (parody names, made-up firms). */
export const WHO = {
    gittel: "Inspector Gittel",           // ci/finance's AGENCY.boss — the Fairness Commission
    auditor: "Mr. Shpitzer, CPA",
    nephew: "Yossi Shpitzer (the nephew)",
    lawyer: "Reb Feivel Lichtig, Esq.",
    uw: "Kessler Brothers",
    funds: ["Chutzpah Capital", "the Cholent Fund", "Bubbe Raizy's Family Office"],
    activist: "Mr. Kessler's cousin Ruvy",
};
