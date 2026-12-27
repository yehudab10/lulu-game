// features/lottery/data.js — 🎟️ THE TRI-STATE MAZEL LOTTERY: every name, line and number (tune here).
// A parody state lottery — its own name, its own games, no real lottery's name, logo or slogan. 18+ (ctx.adult).
// Cartoon, warm: jokes about people only, nothing holy as a prop.
//
// THE RULES (AGENTS golden rule 5's recorded casino exception, the owner 2026-12-04): a ticket is a wager — the price
// leaves the wallet BEFORE anything shows, the outcome is drawn then and SAVED (purse.js), every game's return is well
// under 1 (scripts/tests3d/lottery.js checks each from these tables — odds.js › rtp / drawRtp), never below 0.

import { restWord } from "../seasons/restword.js";
export const NAME = "Tri-State Mazel Lottery";
export const SHORT = "MAZEL LOTTO";
export const SLOGAN = "You gotta be in it to kvetch about it.";

export const TUNE = {
    big: 500,          // a prize of this much or more is claimed at City Hall (the Taxes window), not at a machine
    fee: 0.1,          // …and the city keeps a "processing fee" of this much of it
    perDraw: 10,       // Kvetch 5 tickets she can hold for one night's draw (the machine's paper roll, it says)
    keep: 30,          // settled tickets kept in her bag's history (the 📱 list)
};

// ── 🪙 the scratch-offs ──
// kind: how the card is printed (odds.js › layout) — "match3": three of the same amount wins that amount ·
//   "find": a 🥘 under a spot wins the prize printed under it · "lucky": one of YOUR SPOTS matches a LUCKY SPOT.
// tiers: [prize in coins, weight] — the chance of a tier is weight / N (everything else loses). show: the amounts the
// printer may use for decoys on a losing card (never a winning pattern).
export const GAMES = {
    gefilte: {
        name: "Gefilte Gold", emoji: "🐟", price: 2, kind: "match3", cells: 6, color: "#0277BD", ink: "#E1F5FE",
        rule: "Match 3 amounts — win that amount", blurb: "It's not fish. It's not gold. It's a ticket.",
        N: 1000, tiers: [[2, 250], [4, 100], [10, 25], [50, 3], [100, 1]],
        show: [1, 2, 4, 10, 20, 50, 100],
    },
    kugel: {
        name: "Find the Kugel", emoji: "🥘", price: 5, kind: "find", cells: 6, color: "#E65100", ink: "#FFF3E0",
        rule: "Find a 🥘 kugel — win the prize under it", blurb: "Six pans. One kugel. Maybe. Bubbe isn't saying.",
        N: 10000, tiers: [[5, 2000], [10, 800], [25, 280], [100, 50], [250, 10], [1000, 3]],
        show: [5, 10, 25, 50, 100, 250, 1000],
        decoys: ["🥔", "🧅", "🍞", "🥕", "🧈", "🥚"],
    },
    mazel: {
        name: "Mazel Millions", emoji: "💰", price: 20, kind: "match3", cells: 9, color: "#2E7D32", ink: "#E8F5E9",
        rule: "Match 3 amounts — win that amount", blurb: "Not actual millions. Actual mazel, maybe.",
        N: 100000, tiers: [[20, 20000], [40, 8000], [100, 3000], [500, 300], [2000, 50], [25000, 2]],
        show: [10, 20, 40, 100, 200, 500, 2000, 25000],
    },
    parking: {
        name: "Alternate Side Parking", emoji: "🅿️", price: 50, kind: "lucky", cells: 8, lucky: 2, color: "#6A1B9A", ink: "#F3E5F5",
        rule: "Match a LUCKY SPOT — win the prize under it", blurb: "Find a spot in Midwood. Ha. Ha ha.",
        N: 100000, tiers: [[50, 24000], [100, 10000], [250, 2000], [500, 600], [1000, 200], [5000, 30], [100000, 1]],
        show: [50, 100, 250, 500, 1000, 5000, 100000],
    },
};
export const ORDER = ["gefilte", "kugel", "mazel", "parking"];

// ── 🌙 the nightly draw: KVETCH 5 — five numbers of 1–32, quick pick only (the machine picks hers at random) ──
// One draw a real day at DRAW.hour New York time; the winning numbers are a hash of that date (odds.js › drawNumbers),
// so every player and friend sees the same draw. pay: coins for 2 / 3 / 4 / 5 numbers matched.
export const DRAW = {
    name: "Kvetch 5", emoji: "🌙", price: 10, pick: 5, of: 32, hour: 21, tz: "America/New_York",
    pay: { 2: 13, 3: 120, 4: 900, 5: 100000 },
    host: "Shimmy Glick",
};

export const LINES = {
    machine: "🎟️ LOTTO",
    out: "🚧 Lotto — out of order",
    outBubble: ["*a sign taped on it* OUT OF ORDER. Since 2019. Probably.", "*taps the screen* …it shows a screensaver of a fish.", "*the machine hums* It's thinking about it. It has been thinking about it for years."],
    get shabbos() { return restWord("🕯️ Lotto — closed for Shabbos"); },
    shabbosBubble: ["A paper bag over the screen: \"CLOSED. GO HOME. EAT.\"", "*the machine is covered with a tablecloth* Even the lotto rests."],
    welcome: ["The machine wakes up and plays a tiny fanfare. Then a tinier one.", "\"PLEASE PLAY RESPONSIBLY,\" it says. Then: \"PLEASE PLAY.\"", "The screen says GOOD LUCK in six fonts at once."],
    broke: "Not enough coins. The machine looks at her. She looks at the machine.",
    full: n => `The machine's paper roll only does ${n} Kvetch 5 tickets a night. (It says that. It's a machine.)`,
    win: w => [`🎉 +${w}! The machine plays the fanfare. The good one.`, `🎉 ${w} coins! She looks around like someone's going to take it back.`, `🎉 ${w}! A neighbor nods slowly. Respect.`],
    lose: ["Nothing. The silver was the best part.", "Not a winner. \"Next time,\" says the card, smugly.", "Nope. Somewhere, a kugel laughs.", "Nothing. Still — she scratched it beautifully."],
    big: w => `🏛️ ${w}! That's a big one — claim it at City Hall (the Taxes window).`,
    keep: "She folds it into her bag. It'll wait — scratch it at any lotto machine.",
    drawBought: (nums, when) => `🌙 Kvetch 5 — her numbers: ${nums}. Drawn ${when}. The 📱 shows it live (🔑 My stuff › 🎟️).`,
    checked: (n, w) => w ? `🧾 ${n} ticket${n === 1 ? "" : "s"} checked — +${w} paid. The machine prints a receipt the length of a tallis bag.` : `🧾 ${n} ticket${n === 1 ? "" : "s"} checked. Nothing this time. The machine is sorry. (It isn't.)`,
    // 🏛️ City Hall
    claimOpts: (w, fee) => [`🎟️ Claim ${w} (${fee} goes to the city)`, "💬 Never mind"],
    claimAsk: (w) => `A winning ticket? For ${w}? *pulls out four forms and a stamp the size of a brick* The city keeps a small processing fee. For processing.`,
    claimDone: (net, fee) => `*stamp* *stamp* *staaamp* There. ${net} for you, ${fee} for the city's processing. We processed it. Mazel tov.`,
    claimLater: "Fine. The ticket keeps. We're not going anywhere. Ever.",
    // 📱
    pinTitle: "Lotto tickets",
    hostLines: ["Good evening, Tri-State! It's Kvetch 5 time!", "The balls are mixing… the balls are… still mixing…", "Remember: you gotta be in it to kvetch about it!"],
};
