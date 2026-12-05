// features/casino/data.js — 🎰 RESORTS WHIRLED: every name, line and number (tune here).
// A parody of the big casino out by JFK / the racetrack — its own name, no real marks. Cartoon, wholesome-silly: jokes
// about people only, nothing holy as a prop, nothing sexual. 18+ is for the betting (ctx.adult — core/ctx.js).

export const ID = "casino";
export const NAME = "Resorts Whirled";
export const FULL = "Resorts Whirled Casino";
export const TAG = "CASINO · BUFFET · VALET";

// WHERE: JFK's landside (features/airport — the owner's other account's feature: we only READ its public
// ctx.airport.at(f, r)), on the empty island between the west leg (f −150) and the parking lot (f −105), north of the
// lot's main aisle (r 110). Footprint in the airport frame: f −140 … −112, r 120 … 150; the door faces the aisle (its canopy reaches r 114.5).
// (AGENTS.md › Town lots: "jfk landside west island" — claimed by ci/casino.)
export const SITE = { f: -126, r: 135, w: 28, d: 30, h: 11, canopy: 5.5 };

export const TUNE = {
    bets: [1, 5, 10, 25, 50, 100],     // a slot spin
    spin: 1.25,                        // s the reels spin before the first stops (then 0.3 s each)
    warnAt: 0.8,                       // lost over 80 % of the coins she walked in with → the joke "responsible gaming" notice
    warnMin: 40,                       // …only when she walked in with at least this much (a 5-coin visit isn't a "session")
    jackpotX: 100,                     // a win of ≥ 100 × the bet rings the room's bell (everyone in the casino hears it)
};

// ── the slot machines (odds.js does the maths: every machine has a REAL house edge — the test checks RTP < 1) ──
// syms: the reel's symbols (the LAST one is the blank "—", it pays nothing), w: how many of each on a reel strip,
// pay3: three on the line pays bet × this, p1 / p2: one / two of the FIRST symbol anywhere on the line pays bet × this.
export const MACHINES = {
    pickle: {
        name: "Pickle Payout", emoji: "🥒", color: "#2E7D32", glow: "#B9F6CA",
        blurb: "The classic. Three reels, one pickle barrel, no mercy.",
        syms: ["🥒", "🍒", "🔔", "⭐", "7️⃣", "💎", "—"],
        w: [4, 6, 5, 4, 2, 1, 10], pay3: [20, 20, 40, 75, 180, 900, 0], p1: 1, p2: 3,
    },
    cholent: {
        name: "Cholent Cash", emoji: "🍲", color: "#E65100", glow: "#FFE0B2",
        blurb: "Slow-cooked since Friday. Pays like it.",
        syms: ["🥔", "🥕", "🧅", "🥩", "🥚", "🍲", "—"],
        w: [3, 6, 5, 4, 3, 1, 12], pay3: [50, 30, 40, 85, 170, 2000, 0], p1: 1, p2: 3,
    },
    minivan: {
        name: "Minivan Millions", emoji: "🚐", color: "#1565C0", glow: "#BBDEFB",
        blurb: "Seats eight. Pays rarely. Pays BIG.",
        syms: ["🔑", "🛞", "⛽", "🅿️", "🚗", "🚐", "—"],
        w: [3, 5, 4, 3, 2, 1, 14], pay3: [80, 35, 65, 200, 650, 5000, 0], p1: 0, p2: 4,
    },
};
export const MACHINE_IDS = Object.keys(MACHINES);

// ── the people ──
export const CAST = {
    host: { name: "Lenny", full: "Lenny Lefkowitz, casino host", key: "npcMan", colors: { Shirt: "#4A148C", Pants: "#212121" } },
    guard: { name: "Big Shmuel", key: "npcMan", colors: { Shirt: "#263238", Pants: "#263238" } },
    feder: { name: "Mrs. Feder", key: "npcWoman", colors: { Top: "#F8BBD0", Skirt: "#5D4037" } },
    change: { name: "Gittel", key: "npcWoman", colors: { Top: "#FFC107", Skirt: "#3E2723" } },
    cage: { name: "Mr. Weintraub", key: "npcMan", colors: { Shirt: "#ECEFF1", Pants: "#37474F" } },
};

export const LINES = {
    hello: [
        "Welcome to Resorts Whirled! No windows, no clocks. Time is a rumour here.",
        "Welcome, welcome! The slots are hot, the buffet is lukewarm, the carpet is a crime.",
        "Come in, come in! You look lucky. I say that to everyone. Statistically, I'm right sometimes.",
    ],
    closed: "🚧 CLOSED FOR RENOVATIONS. (A sign taped to the glass: 'Reopening soon. Probably. — Management')",
    closedBubble: [
        "Closed for renovations? They're renovating a building with no windows. What's there to see?",
        "*peeks through the glass* …just a lot of carpet. A LOT of carpet.",
    ],
    broke: "*pats her pockets* …the machine wants coins. She has vibes.",
    feder: [
        "*Mrs. Feder, 81* This machine owes me since 1994. I'm collecting.",
        "*Mrs. Feder* Don't sit there, sweetheart. That's my LUCKY stool. And that one. And that one.",
        "*Mrs. Feder* I came for the buffet. That was Tuesday.",
    ],
    change: [
        "*Gittel with the change cart* Change! Coins! Advice I didn't ask for!",
        "*Gittel* You want a tip? Don't. That's the tip.",
        "*Gittel* I've been pushing this cart thirty years. It's never once pushed me back. Respect.",
    ],
    guard: [
        "*Big Shmuel, arms folded* No running. No photos. No telling the machines they're ugly.",
        "*Big Shmuel* I'm watching. Not you specifically. Everybody. It's a lot.",
    ],
    cage: [
        "The cage. You give me coins, I give you coins. It's a very simple business.",
        "Cashing out? Cashing in? Cashing sideways? We do it all. Mostly we hold it.",
    ],
    host: [
        "*Lenny, from across the floor* Having fun? Fun is free. Everything else is a little extra.",
        "*Lenny* The tables open soon. I've been saying that since Sukkos.",
    ],
    tables: "TABLE GAMES · BLACKJACK · ROULETTE · CRAPS — COMING SOON",
    buffet: "THE WHIRLED BUFFET — opening soon (the kugel is still setting)",
    win: n => [`*ding ding ding* +${n} 💰!`, `+${n} 💰! The machine is as surprised as you are.`, `+${n} 💰. Don't tell Mrs. Feder.`],
    lose: ["*the reels shrug*", "So close. (Not close.)", "The machine thanks you for your donation.", "*bloop*", "Nothing. Lenny waves anyway."],
    jackpot: (n, m) => `🎰 JACKPOT on ${m}! +${n} 💰 — the whole floor turns to look`,
    jackpotThem: m => `🔔 *DING DING DING* — somebody hit the jackpot on ${m}!`,
    /** THE JOKE "responsible gaming" notice (the owner: "an in-game warning joke parody if a player spent over 80 % of the
     *  coins they came in with") — once per visit, inside the slot card (no extra pop-up). */
    warn: [
        "📢 RESPONSIBLE GAMING NOTICE: You've lost over 80 % of what you walked in with. Studies show the other 20 % also wants to leave. Have you considered… the parking lot? It's lovely this time of year.",
        "📢 A MESSAGE FROM THE DEPARTMENT OF MAYBE STOP: Your coins have filed a missing-persons report. Ima has been notified. (She has not. But she will KNOW.)",
        "📢 RESPONSIBLE GAMING TIP #1: The house always wins. TIP #2: You are not the house. TIP #3: The exit is the door you came in through.",
    ],
    restored: "*Mr. Weintraub, from the cage* We remember every coin, sweetheart. Old save codes don't un-lose a bet.",
    held: n => `*Mr. Weintraub* You left in the middle of a spin — the cage held your winnings: +${n} 💰.`,
};
