// 🔔 going public — every number (roadmap 77 A, ci/ipo; plan 3d/docs/next/ci-ipo.md). PURE data: the relay
// (server/stocks.mjs) and the game read the SAME numbers. No hard limits (golden rule 14): what limits her is the world —
// four weeks of books, the fees, depth, the float running dry, the Commission's growing risk.
export const SWITCH = { on: true };           // the client road — ON since the coordinator's deploy of WORLD.stocks (2026-12-21); still quiet if /stocks/config says off

export const DAY = 86400000, WEEK = 7 * DAY;

export const IPO = {
    shares: 1000,                 // every listing has 1,000 shares
    window: 28,                   // the books the auditor reads: the last 28 real days
    minAge: 28,                   // "Come back when you've got four weeks of books."
    oneBuyer: 0.2,                // no single customer counts above 20 % of the window ("one customer isn't a business")
    multBase: 8, multAge: 90, multMax: 4,    // value = (8 + min(4, age days / 90)) × 28-day clean margin (8–12 months of profit)
    payout: 0.075,                // 7.5 % of the float's share of each sale's margin is paid out as dividends; the rest stays
                                  //   in the shop (hers to run) — a holder's yield is ~9 % a year before the fees + the price move
    sells: [0.2, 0.3, 0.45],      // what she may sell at the bell (she keeps ≥ 55 % — "you keep control")
    pitch: { modest: 0.92, honest: 1, hype: 1.2 },   // the roadshow: what she says to each of the three funds
    rumourD: 0.05,                // a rumour before the roadshow lifts demand…
    uw: 0.07,                     // the underwriter (Kessler Brothers) — a sink
    fund: 0.01,                   // → the Commission's Restitution Fund
    fees: { file: 80, audit: 100, friendly: 300, lawyer: 150, consultant: 500 },   // paid on her phone (sinks)
    bell: 0.25,                   // a quarter of what she raised is hers at the bell…
    streamWeeks: 26,              // …the rest over half a year (× demand × cooked), each week's part scaled by how the shop is
                                  //   really doing against the day it listed (never above 1). Closing the doors with money still
                                  //   coming is a BREACH: everything the funds paid her, less what her dividends paid them back,
                                  //   becomes a debt (cut from any later sale) + a year's ban — so walking away is never ahead
    lockup: 28 * DAY,             // her own shares: not one sold for four weeks
    cook: [1, 1.3, 1.6],          // the friendly auditor's "some of next month is basically this month"
    depth: 800, depthFloat: 0.5,  // coins of shares near the price: half the float's value at the offering, ≥ 800 (a thin company)
    fadeBand: [0.85, 1.2],        // everything she DOES moves the price only inside −15 % … +20 % of what the books say (the funds
                                  //   step in) — and each repeat of a move counts half the last one (people stop believing)
    believe: 0.5, believeDays: 14,
    swing: { days: 3, gain: 0.05, heat: 2, perGain: 10 },   // a sale that profits from HER move within 3 days → the Commission reads it
    report: { heat: 1.5 },        // a player's report = the Commission's attention (heat + a look now), never a delisting
    payoutGuard: 10,              // last-resort arithmetic guard: no single sale pays more than 10 × the offering price a share
    flowCap: 0.25,                // everyone's order flow moves the shared price at most ±25 % (then it fades)
    pump: { pct: 0.06, days: 2 }, // a rumour after listing: +6 %, gone in two days
    divMove: { pct: 0.02, days: 7, min: 10 },        // a raised dividend: +2 %, fading over a week
    branch: 0.03, cut: -0.01,     // a second branch (+3 % for good) · a price cut (−1 % now)
    bar: { hit: 0.8, miss: 0.3, missDrop: 0.03, floor: 0.6 },   // the pitch premium on a results week
    fine: 0.25,                   // of the gross raised, after restitution
    letterAt: 0.7,                // the shareholders write when the price is 30 % under the offering
    delistAt: 0.25,               // a results week under 25 % of the offering → delisted, holders bought out
    ban: 365 * DAY,               // "Not in this building. Not for a year."
    heat: { cook: [0, 3, 6], cookWeek: [0, 0.75, 1.5], friendly: 1, rumour: 1.5, backdate: 3, pump: 2, cutRepeat: 0, hide: 3, dump: 4, wash: 2, consultant: 4, fade: 0.9, k: 20 },
    dumpDays: 2, dumpDrop: 0.1,   // selling her stake ≤ 2 days before a results week that falls ≥ 10 % = she knew
    // THE FUNDS' THIN BID — one invariant on the relay (server/stocks.mjs › pay): for each shop's LOT, every coin the market
    // ever credits (the bell, the escrow, her stake's sale, a holder's sale or buy-out, dividends, restitution) is ≤ the coins
    // that came IN for that lot (share buys, the float's dividend cut, till coins, clawbacks, debts paid) + alpha × the lot's
    // lifetime CLEAN margin of real sales (related parties + any one buyer over a fifth left out, per 28-day stretch).
    // alpha = 1/3 ≈ what an honest owner takes out in coins by selling her whole stake (the sim: 31–36 % of the shop's year).
    // A ring buying its own goods: per sale the ring loses price − 0.85·price + the goods' cost and adds at most
    // 0.85·price + a 10-coin tip − cost of margin; worst case (a balloon at 10 + a 10 tip) 12 margin for 8 lost → ≤ 1.5 margin
    // per coin lost → the room it buys is ≤ alpha × 1.5 = 0.5 of what it spent: it always loses. When there is no room the
    // world says so: "no buyers at this price today" (a sale fills partly or waits; the bell pays what there is, the rest later).
    ledger: { alpha: 1 / 3 },
    divSensible: 0.002,           // an extra dividend under 0.2 % of the company's value doesn't move the price at all
    branchAge: 28,                // a branch counts once it is four weeks old AND sold something in its last four weeks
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

// THE SWITCH: `?ipo=1` turns it on for a page (it still needs the relay's /stocks/* on — WORLD.stocks); a test page follows
// `&enable=…ipo…`. Nothing in Dina's mode; Gelt Street is in America (ctx.region).
{ const Q = typeof location !== "undefined" ? location.search : "", m = (Q.match(/[?&]ipo=([^&]*)/) || [])[1];
  if (m === "1" || m === "on") SWITCH.on = true; if (m === "0" || m === "off") SWITCH.on = false; }

/** Tickers come from a FIXED word list by shop kind (no new free text — the owner's rule): 6 letters, never a real listing. */
export const TICKERS = {
    kugel: ["KUGELZ", "LOKSHN", "POTATA", "KUGLER"], cake: ["RUGELA", "BABKAS", "CAKERY", "FROSTY"], sushi: ["MAKIRL", "SUSHIZ", "WASABE", "NORIZZ"],
    handy: ["HANDYZ", "FIXITZ", "TOOLZZ", "PLUNJR"], party: ["SIMCHA", "BALONZ", "PARTYZ", "LCHAIM"], carcare: ["SHINEZ", "WASHUP", "SUDSYZ", "BUFFIT"],
};

/** What people say (parody names; play money; never advice). */
export const LINES = {
    pin: "🔔 Going public",
    fine: "Play money of made-up shops · the Fairness Commission is a parody · nothing here is advice.",
    // Inspector Gittel at Window 3
    gHello: "Window 3. Going public. You have a business? A real one — a till, a shelf, customers who aren't your cousin?",
    gNoShop: "No shop, no stock. Come back with a business. Mr. Gelbfish rents storefronts. He'll tell you it's a bargain.",
    gForm: (fee) => `Form G-1, ${fee} coins. Then a man checks what your shop really sold. A lawyer writes it down. Kessler Brothers sell the shares. Then you ring the bell.`,
    gFiled: "Filed. An auditor will visit your shop — Mr. Shpitzer. Be behind your counter. He doesn't wait. He bills for waiting.",
    gAuditor: "Mr. Shpitzer is thorough. There is also… his nephew Yossi. Yossi is very flexible. Flexible is not a compliment in this building.",
    gWait: "The audit first. Mr. Shpitzer visits your shop. Stand behind your counter.",
    gLawyer: "Good, he's checked your books. Now a lawyer writes down what people are buying. That's Reb Feivel Lichtig, on the bench. After him, Kessler Brothers at the Exchange.",
    gReady: "Your papers are in order. Kessler Brothers, at the Exchange, rings the bell. Don't make me read about you.",
    gListed: (t) => `${t} is on the board. I read every trade. I'm not threatening you. I'm informing you. It feels the same.`,
    gBanned: "Not in this building. Not for a year. The Commission has a long memory and a short line.",
    consultant: "Mr. Pinsky, compliance consultant (on the bench)",
    consultAsk: (fee) => `Banned? Nobody's banned. People are… paused. ${fee} coins and I file you as a new person. A new, careful person.`,
    // the audit
    aHello: "Shpitzer, CPA. I've read your books. Not the ones you'd show me. The real ones. Every sale, every customer.",
    aNephew: "Yossi Shpitzer. Uncle's busy. I'm the flexible one.",
    aSheet: (b) => `In 28 days your shop made ${b.raw} coins. I take off ${b.rp} from people who own shares, and ${b.conc} because one customer bought too much. That leaves ${b.M}. The shop is ${b.age} ${+b.age === 1 ? "day" : "days"} old.`,
    aYoung: (need) => `Come back when you've got ${need} ${+need === 1 ? "day" : "days"} of books. Four weeks. A business isn't a weekend.`,
    aEmpty: "There's nothing here. No sales, no books. I can audit nothing. It's very fast. It's still a fee.",
    aDone: (v, mult) => `Clean books. A shop like this is worth about ${v} — ${mult} months of what it really makes. Take this to the Commission.`,
    aCook: "Some of next month is basically this month, no? I could write it… rounder.",
    aCookOpts: ["Leave it as it is", "Round it up — ×1.3", "A big month's coming — ×1.6"],
    aCooked: "Beautiful. Very round. Don't mention me. I won't mention you. That's the whole system.",
    // the lawyer
    lHello: "Reb Feivel Lichtig, Esq. I write the paper people read before they buy your shares. One question: what do we say about what could go wrong?",
    lOpts: ["The whole truth — it's a shop, shops have bad weeks", "The short version"],
    lTruth: "The whole truth. Unusual. Refreshing. Expensive to print, cheap in court.",
    lShort: "The short version. Short is good. Short is also what judges call 'misleading'. Noted.",
    // Kessler Brothers
    kHello: "Kessler Brothers. We sell shares of your shop to everybody. We take seven percent. We take the elevator — the stairs are for the Commission.",
    kNotYet: "Papers first. The Commission, the audit, the lawyer. Then me. I don't do the paperwork, I do the bell.",
    kSell: "How much of your shop do you sell? You keep the rest, and you stay the boss.",
    kSellOpts: (fs) => fs.map(f => `${Math.round(f * 100)} %`),
    kRumour: "A little noise before the big buyers come? My cousin at KVETCH could mention you. Nicely. Before Tuesday.",
    kRumourOpts: ["No noise. The books speak.", "A little noise (the cousin)"],
    kRoad: "Now you tell three big buyers about your shop, one after the other. We call it the roadshow. What you say, they remember.",
    pitchQ: ["Chutzpah Capital: \"Growth. Tell me about growth.\"", "The Cholent Fund: \"Will it be there next year? Slow and steady?\"", "Bubbe Raizy's Family Office: \"Is it a nice shop? Do people like it?\""],
    pitchOpts: ["Modest — \"a good little shop, honest numbers\"", "Honest — \"here's what it makes, here's what could go wrong\"", "Hype — \"this is the next Kumquat\""],
    pitchSaid: ["They nod. Nobody writes anything down. Nobody is disappointed later.", "They write it down. Honest numbers make boring headlines and good years.", "They LOVE it. They also write it down. Every word. With the date."],
    kLock: "One more thing. For four weeks you can't sell any of your own shares. That's called the lock-up. Kessler doesn't repeat himself. Kessler repeats himself.",
    kTicker: "The board needs a short name for your shop. Six letters. Pick one.",
    kBell: "🔔 Ring the bell",
    kRang: (r) => `DING. One share of ${r.t} costs ${r.p}. The buyers pay ${r.gross} coins. You get ${r.bell} now${r.later > 0 ? `, ${r.later} more as your shop sells more` : ""}, and the rest bit by bit over ${r.weeks} ${+r.weeks === 1 ? "week" : "weeks"}, if the shop keeps doing well. Mazel tov. Don't do anything stupid.`,
    kNo: { thin: "There aren't enough buyers today. The rest of your money comes when there are. Then you can collect it here.", short: "To take the shop back, you buy out everybody who owns a share. The shop's own money isn't enough for that yet.", young: "The shop's too young. Come back when it's four weeks old.", books: "The books are empty. Sell something first.", taken: "That name's taken. Pick another.", banned: "The Commission says no. I can't ring a bell the Commission unplugs.", listed: "That shop's already on the board.", ticker: "Six letters. Not a real one. Not one of the board's own.", text: "The Commission won't print that.", f: "You can sell 20, 30 or 45 percent. Pick one of those.", mine: "That's not your shop.", off: "The Exchange is dark today — the board isn't on.", offline: "The line's dead. Try again later." },
    // (📱: what the market says no with — its word for it is a code)
    no: { coins: "Not enough coins.", float: "Nobody's selling that many near this price.", halted: "Trading in it is stopped for today.", size: "Not that many at once.", own: "You can't buy your own shop's shares.",
        lockup: "Not yet. For the first four weeks you can't sell your own shares. Kessler repeats himself.", shares: "You don't have that many.", branch: "You announced that already.", shelf: "Your prices are still too high for that. Lower them in the shop first, then announce it.",
        till: "The till doesn't have that much. Anything it had is waiting for you below.", none: "It isn't on the board.", delisted: "It isn't on the board any more.", ticker: "It isn't on the board any more.", rate: "One at a time. A moment.",
        other: "Not now. Try again in a minute." },
    // her moves (📱)
    mBranch: "🏬 Announce a second branch", mCut: "🏷️ Announce a price cut", mDiv: (c) => `💸 Share out ${c} coins from the till`,
    mPump: "📣 Spread a rumor about your shop on KVETCH", mHide: "🙈 If next week is bad, hide it (that's illegal)",
    // letters
    did: { cook: "you made up numbers", backdate: "you changed a date", pump: "you spread a rumor", rumour: "you spread a rumor before the bell", hide: "you hid a bad week", dump: "you sold before the bad news", wash: "a friend of yours bought while your rumor went around", swing: "you pushed the price up and sold", consultant: "you came back under a new name" },   // (the server's codes in words)
    caseText: (c) => `SUBPOENA. The Fairness Commission against you, about ${c.t}: ${(c.kinds || []).map(k => LINES.did[k] || k).join(", ")}. You pay ${c.holders} ${+c.holders === 1 ? "shareholder" : "shareholders"} back first (${c.rest}), then a fine of ${c.fine}. Your shop is off the board. You can't sell shares again for a year. — Insp. Gittel`,
    holderText: (t, n) => `The Fairness Commission: ${t} was a fraud. You get your money back: ${n} coins are waiting on your phone, under 🔔 Going public.`,
    boardText: (t) => `Dear owner of ${t}: the shareholders are unhappy. The price is well under what we paid. We'd like a dividend: some coins from your till. Or an explanation. Or a dividend. — your board`,
    activist: (t) => `Mr. Kessler's cousin Ruvy here. I own a little ${t}. Two bad weeks. Pay a dividend or sell the shop — or I start writing letters to people who write letters.`,
    breachText: (t) => `The Fairness Commission: you closed ${t} while the buyers were still paying you for it. Now you owe that money back (we take it from your sales), and you can't sell shares again for a year.`,
    delisted: { fell: "The price fell too far. It's off the board, and everybody's shares were bought back.", gone: "The shop closed. It's off the board, and everybody's shares were bought back.", seized: "The shop was taken away. It's off the board, and everybody's shares were bought back.", reported: "People reported it. It's off the board.", case: "The Fairness Commission took it off the board.", private: "You bought it all back. It's only yours again." },
};
