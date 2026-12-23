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
// syms: the reel's symbols — keys of the DRAWN art in art.js (golden rule 12; the LAST one is the blank "—", it pays nothing), w: how many of each on a reel strip,
// pay3: three on the line pays bet × this, p1 / p2: one / two of the FIRST symbol anywhere on the line pays bet × this.
export const MACHINES = {
    pickle: {
        name: "Pickle Payout", emoji: "🥒", color: "#2E7D32", glow: "#B9F6CA",
        blurb: "The classic. Three reels, one pickle barrel, no mercy.",
        syms: ["pickle", "cherry", "bell", "star", "seven", "diamond", "—"],
        w: [4, 6, 5, 4, 2, 1, 10], pay3: [20, 20, 40, 75, 180, 900, 0], p1: 1, p2: 3,
    },
    cholent: {
        name: "Cholent Cash", emoji: "🍲", color: "#E65100", glow: "#FFE0B2",
        blurb: "Slow-cooked since Friday. Pays like it.",
        syms: ["potato", "carrot", "onion", "meat", "egg", "pot", "—"],
        w: [3, 6, 5, 4, 3, 1, 12], pay3: [50, 30, 40, 85, 170, 2000, 0], p1: 1, p2: 3,
    },
    minivan: {
        name: "Minivan Millions", emoji: "🚐", color: "#1565C0", glow: "#BBDEFB",
        blurb: "Seats eight. Pays rarely. Pays BIG.",
        syms: ["key", "tyre", "pump", "parking", "car", "minivan", "—"],
        w: [3, 5, 4, 3, 2, 1, 14], pay3: [80, 35, 65, 200, 650, 5000, 0], p1: 0, p2: 4,
    },
};
export const MACHINE_IDS = Object.keys(MACHINES);

// ── 🃏 blackjack (odds.js: the rules + the exact house edge) ──
export const BJ = {
    name: "Blackjack", bets: [2, 10, 20, 50, 100, 250],        // (even bets: 3 : 2 pays whole coins)
    deal: 0.35, dealer: 0.55,                                  // s between cards
};

// ── 🎲 craps (odds.js: pass line 1.41 %, field 2.78 %) ──
export const CRAPS = { bets: [5, 10, 25, 50, 100, 250], roll: 0.9 };

/** 🍽️ a plate at the buffet (a coin sink → 🍽️ fed) */
export const BUFFET_PRICE = 18;

// ── 🎡 roulette (odds.js: single zero, 2.70 % on every bet) — ONE wheel for the whole room on the shared clock ──
export const ROUL = {
    chips: [5, 10, 25, 50, 100, 250],
    cycle: 60, lock: 34, spin: 12,        // s: bets open for 34 s, then no more bets, the ball runs 12 s, the result shows till the next
    takeover: 2.0,                        // s: if the drawer's number hasn't come, the next bettor in line draws (AGENTS rule 11 exception)
    maxBets: 8,                           // her bets on one spin
};

// ── 🂡 Casino Hold'em (odds.js: each player vs the dealer; the ante paytable HOLDEM_PAY) ──
export const HOLDEM = { antes: [5, 10, 25, 50, 100], deal: 0.32 };

// ── 🥯 BAGEL DROP (bagel.js; a parody peg-board game — no real game's name, art or sound): a bagel drops through `rows` rows of
//    pegs and bounces into one of rows + 1 bins; each peg sends it left or right (an honest coin flip — odds.js › dropBin), so
//    the middle bins come up most. `pay` = bet × this per bin, left to right; the middle one is THE HOLE (pays nothing).
//    Return 92.2 % (odds.js › dropRtp — the test checks < 1). Bets are even so every half pays whole coins. ──
export const BAGEL = {
    name: "Bagel Drop", bets: [2, 10, 20, 50, 100], rows: 8,
    pay: [20, 3.5, 1.5, 0.5, 0, 0.5, 1.5, 3.5, 20],
    hop: 0.2,                          // s a bounce from one peg to the next
    color: "#C77B30", glow: "#FFE0A3",
};

// ── 🎡 THE WHEEL OF KUGEL (wheel.js; a parody money wheel — its own name + drawn art): a tall wheel on the left wall with
//    54 stops; she puts her chip on ONE spot, the wheel spins, the clapper stops on a stop. `n` = how many stops show that spot,
//    a win pays bet × pay ON TOP of the bet back. Each spot's return = n × (pay + 1) / 54 (odds.js › wheelRtp — the test
//    checks every one < 1: 76 … 89 %, the house's edge is the long shots'). Yanky runs it. ──
export const WHEEL = {
    name: "The Wheel of Kugel", bets: [5, 10, 25, 50, 100],
    spots: [
        { key: "1", pay: 1, n: 24, color: "#FFF8E1" },
        { key: "2", pay: 2, n: 15, color: "#90CAF9" },
        { key: "5", pay: 5, n: 7, color: "#A5D6A7" },
        { key: "10", pay: 10, n: 4, color: "#CE93D8" },
        { key: "20", pay: 20, n: 2, color: "#FFAB91" },
        { key: "kugel", pay: 40, n: 1, color: "#FFD54F" },
        { key: "pickle", pay: 40, n: 1, color: "#C5E1A5" },
    ],
    spin: 5.2,                         // s the wheel turns before it stops
    turns: 3,                          // whole turns at least
};

// ── 🤵 the host notices high rollers (host.js): her all-time bets (casino.bet) → a tier; a big night at a high tier → now and
//    then an invitation to stay at the hotel next door (ctx.hotel.comp — features/hotel, ci/hotel), ≤ once in `inviteDays`
//    real days. Nothing here pays coins. ──
export const HOST = {
    tiers: [
        { at: 0, name: "", card: "" },
        { at: 1500, name: "Bronze Bagel", card: "🥯" },          // Lenny knows her name
        { at: 6000, name: "Silver Shmear", card: "🥈" },          // …and invites her (a room)
        { at: 25000, name: "Platinum Pickle", card: "🥒" },       // …the suite, two nights
    ],
    inviteTier: 2, inviteNight: 600, inviteDays: 3,
};

// ── the people ──
export const CAST = {
    host: { name: "Lenny", full: "Lenny Lefkowitz, casino host", key: "npcMan", colors: { Top: "#4A148C", Bottom: "#212121" } },
    guard: { name: "Big Shmuel", key: "npcMan", colors: { Top: "#263238", Bottom: "#263238" } },
    feder: { name: "Mrs. Feder", key: "npcWoman", colors: { Top: "#F8BBD0", Bottom: "#5D4037" } },
    change: { name: "Gittel", key: "npcWoman", colors: { Top: "#FFC107", Bottom: "#3E2723" } },
    dealer: { name: "Dovi", full: "Dovi the dealer", key: "npcMan", colors: { Top: "#FAFAFA", Bottom: "#212121" } },
    stick: { name: "Shloimy", full: "Stickman Shloimy", key: "npcMan", colors: { Top: "#B71C1C", Bottom: "#212121" } },
    croupier: { name: "Pinny", full: "Pinny the croupier", key: "npcWoman", colors: { Top: "#FAFAFA", Bottom: "#1A237E", Hair: "#212121" } },
    dealer2: { name: "Faigy", full: "Faigy the poker dealer", key: "npcWoman", colors: { Top: "#FAFAFA", Bottom: "#4A148C", Hair: "#4E342E" } },
    wheel: { name: "Yanky", full: "Yanky at the wheel", key: "npcMan", colors: { Top: "#C62828", Bottom: "#212121" } },
    ladle: { name: "Mrs. Lefkowitz", key: "npcWoman", colors: { Top: "#FFFFFF", Bottom: "#6D4C41", Hair: "#9E9E9E" } },
    cage: { name: "Mr. Weintraub", key: "npcMan", colors: { Top: "#ECEFF1", Bottom: "#37474F" } },
};

export const LINES = {
    hello: [
        "Welcome to Resorts Whirled! No windows, no clocks. Time is a rumor here.",
        "Welcome, welcome! The slots are hot, the buffet is lukewarm, the carpet is a crime.",
        "Come in, come in! You look lucky. I say that to everyone. Statistically, I'm right sometimes.",
    ],
    closed: "🚧 CLOSED FOR RENOVATIONS. (A sign taped to the glass: 'Reopening soon. Probably. — Management')",
    closedBubble: [
        "Closed for renovations? They're renovating a building with no windows. What's there to see?",
        "…just a lot of carpet in there. A LOT of carpet.",
    ],
    broke: "No coins. The machine wants coins. I have vibes.",
    feder: [
        "This machine owes me since 1994. I'm collecting.",
        "Don't sit there, sweetheart. That's my LUCKY stool. And that one. And that one.",
        "I came for the buffet. That was Tuesday.",
    ],
    change: [
        "Change! Coins! Advice I didn't ask for!",
        "You want a tip? Don't. That's the tip.",
        "I've been pushing this cart thirty years. It's never once pushed me back. Respect.",
    ],
    guard: [
        "No running. No photos. No telling the machines they're ugly.",
        "I'm watching. Not you specifically. Everybody. It's a lot.",
    ],
    cage: [
        "The cage. You give me coins, I give you coins. It's a very simple business.",
        "Cashing out? Cashing in? Cashing sideways? We do it all. Mostly we hold it.",
    ],
    host: [
        "Having fun? Fun is free. Everything else is a little extra.",
        "Try the Wheel of Kugel. Yanky spins it himself. He insists.",
    ],
    tables: "BLACKJACK · ROULETTE · CRAPS · HOLD'EM",
    bj: {
        hello: ["Blackjack pays three to two. Sit.", "Fresh cards. Every one of them.", "No splitting. No insurance. No uncles."],
        bj: ["Blackjack! Beautiful.", "Three to two. Mazel tov."],
        win: ["Your hand.", "You win. Enjoy it."],
        lose: ["House.", "Dealer wins. Sorry. Not sorry."],
        push: ["Push.", "A tie. Nobody cries."],
        bust: ["Too many.", "Bust. Like the cholent."],
        dealerBust: ["I bust! Don't tell Lenny.", "Dealer busts."],
        theirBJ: "Blackjack. Sorry, sweetheart.",
        midHand: "Finish the hand first.",
    },

    // 🍽️ the buffet (ci/polish-away: it had been "opening soon" since the casino opened): one plate at a time
    buffet: {
        who: "Mrs. Lefkowitz (the ladle)",
        ask: ["All you can eat. All I can lift. What'll it be?", "Back again! Take a plate. Take a bigger plate."],
        plates: [
            ["🍜 Kugel, a corner piece", "The corner! She knows. The middle is for people who don't have opinions."],
            ["🍲 Cholent, from the bottom", "From the bottom of the pot. It has been there since Thursday. It has seen things."],
            ["🍽️ A little of everything", "Kugel on cholent on herring on a waffle. Security is looking at the plate."],
        ],
        no: "Fine. The kugel will remember this.",
        poor: "The plate is {n}, mamaleh. The smell is free.",
        full: "You just ate! Sit. Digest. Then lose something at the wheel.",
        yum: "Lukewarm. Exactly as promised.",
    },
    /** 💵 the cage: how the night is going (n = what the games owe her, + up / − down) */
    night: n => (n > 0 ? `You're UP ${n.toLocaleString("en-US")} tonight. I counted twice. Walk, don't run, to the door.`
        : n < 0 ? `You're down ${(-n).toLocaleString("en-US")} tonight. We're keeping it warm for you.` : "You're exactly even. Do you know how rare that is? Frame it."),
    win: n => [`Ding ding ding! +${n} coins!`, `+${n} coins! The machine is as surprised as you are.`, `+${n} coins. Don't tell Mrs. Feder.`],
    lose: ["Nothing. The reels shrug.", "So close. (Not close.)", "The machine thanks you for your donation.", "Bloop.", "Nothing. Lenny waves anyway."],
    jackpot: (n, m) => `JACKPOT on ${m}! +${n} coins — the whole floor turns to look`,
    jackpotThem: m => `🔔 DING DING DING — somebody hit the jackpot on ${m}!`,
    /** THE JOKE "responsible gaming" notice (the owner: "an in-game warning joke parody if a player spent over 80 % of the
     *  coins they came in with") — once per visit, inside the slot card (no extra pop-up). */
    warn: [
        "📢 RESPONSIBLE GAMING NOTICE: You've lost over 80 % of what you walked in with. Studies show the other 20 % also wants to leave. Have you considered… the parking lot? It's lovely this time of year.",
        "📢 A MESSAGE FROM THE DEPARTMENT OF MAYBE STOP: Your coins have filed a missing-persons report. Ima has been notified. (She has not. But she will KNOW.)",
        "📢 RESPONSIBLE GAMING TIP #1: The house always wins. TIP #2: You are not the house. TIP #3: The exit is the door you came in through.",
    ],
    craps: {
        hello: ["Dice are hot. It's the lamps.", "Pass line or the field, sweetheart."],
        natural: ["Winner! A natural!", "Front line winner!"],
        craps: ["Craps. Line away.", "Craps. The dice don't know you."],
        point: n => `The point is ${n}.`,
        again: n => [`${n}. No seven…`, `${n}. Keep rolling.`],
        hit: "Point's back! Winner!",
        seven: "Seven out.",
        field: ["Field winner!", "In the field!"],
        fieldLose: ["Field loses.", "Not in the field."],
        midPoint: "Roll the point out first.",
    },

    wheel: {
        hello: ["Round and round! Pick a spot.", "Step right up! The wheel doesn't bite. It nibbles."],
        spin: ["Round she goes!", "Spinning!", "Where she stops, nobody knows. Mostly me. I don't know either."],
        win: ["We have a winner!", "Mazel tov! Pay the lady!"],
        big: ["THE KUGEL! Forty to one!", "A PICKLE! Somebody call Lenny!"],
        lose: ["Ooh. Next time.", "The wheel is not personal. Mostly."],
    },
    he: {
        hello: ["Hold'em. You against me. Ante up.", "Two cards, five on the board. Call or fold."],
        fold: ["Folded. Next hand.", "Smart. Or scared. Next hand."],
        noQual: "I don't qualify. Ante pays, call pushes.",
        win: ["Your pot.", "You win."],
        lose: ["My pot.", "House wins."],
        push: "A tie. Nobody wins.",
    },
    roul: {
        open: ["Place your bets.", "Bets, please.", "The wheel is hungry."],
        closed: "No more bets.",
        result: (n, col) => `${n}, ${col}.`,
        win: ["Winner!", "Lovely."],
        lose: ["Next spin.", "The wheel giveth. Mostly not."],
        late: "Next spin, sweetheart.",
        full: "That's enough chips for one spin.",
    },
    host2: {
        byName: n => [`${n}! My favorite! Don't tell the others. They're also my favorite.`, `${n}! The usual? We don't have a usual. But for you, we'd invent one.`, `${n} is in the building! Somebody tell the machines to behave.`],
        tierUp: (n, t) => `${n}! Congratulations — you're ${t} now. It's a card. It does nothing. Everybody wants one.`,
        psst: n => `Psst — ${n}! A word, when you have a minute?`,
        invite: (n, hotel, nights, suite) => `${n}, between us: you've been very good to this building. So — ${suite ? "the SUITE" : "a room"} at ${hotel}, ${nights > 1 ? nights + " nights" : "tonight"}, on the house. Room service, the pool over the runway. Live a little.`,
        yes: "Done! Tell the front desk Lenny sent you. They'll pretend to know me.",
        no: "No pressure! The offer is like the buffet — it'll be there. Lukewarm, but there.",
        soon: n => `${n}, between us: the hotel next door isn't taking guests yet. The minute it opens, you're on my list. Top of the list. It's a short list.`,
        promised: "Remember my promise? The hotel's open now. A room on the house — just tell the desk.",
        card: (t, total) => `💳 WHIRLED REWARDS — ${t || "no tier yet"}. Played here so far: ${total} 💰. Perks: Lenny's undivided attention. Mostly divided.`,
    },
    restored: "We remember every coin, sweetheart. Old save codes don't un-lose a bet.",
    held: n => `You left in the middle of a spin — the cage held your winnings: +${n} coins.`,
};
