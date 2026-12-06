// features/bank/data.js — 🏦 every number + every line of the bank (roadmap 56, ci/bank; the owner 2026-12-06: "bank
// accounts and credit cards … different versions of cards depending on credit, annual fee, rewards etc. … same thing
// with loans and cars and houses"). Pure data: Node imports it too (scripts/tests3d/bankrules.js).
//
// THE COIN RULE (AGENTS golden rule 5): the bank never PAYS her. No interest on savings, no sign-up bonus, rewards are
// never coins. Coins only move between her pocket and her account (and, later, to the bank as fees / interest — capped).

/** THE SWITCH: off until the owner has looked at it. `?bank=1` turns it on for a page, `?bank=0` off. */
export const SWITCH = { on: false };

/** The account. */
export const ACCOUNT = {
    openFee: 0,                // opening an account is free
    minOpen: 0,                // nothing to deposit to open one
    interest: 0,               // NO interest on savings (golden rule 5)
    deposit: [50, 200],        // the account card's quick amounts (+ "all")
    withdraw: [20, 100],       // (+ "all")
    foreignPct: 0.03,          // abroad: a debit purchase drawn from the account pays 3 % on top (≥ 1) — the TKA card has none
    foreignAtm: 3,             // abroad: a withdrawal at a foreign ATM costs 3 coins (ctx.bank.addAtm({ foreign: true }))
    log: 40,                   // rows of history kept
};

/** THE CREDIT SCORE: 300–850, from things the game already tracks + her record with the bank (rules.js › score). */
export const SCORE = {
    min: 300, max: 850,
    base: 600,                         // a new account: "a thin file"
    age: { per: 2, max: 60 },          // + per played day the account is open (≤ 30 days' worth)
    onTime: { per: 12, max: 150 },     // + per statement paid on time (landing 2)
    late: { per: -45, max: -180 },     // − per statement missed (landing 2; fades: lateFade played days)
    lateFade: 30,
    util: [[0.1, 40], [0.3, 20], [0.5, 0], [0.9, -30], [Infinity, -60]],   // how much of her card limits she uses (≤ share → pts)
    lien: -80,                         // a lien at City Hall (unpaid property tax)
    taxLate: -30,                      // property tax past its stern letter
    warrant: -60,                      // an open warrant on law's file (bench warrants included)
    camLate: { per: -25, max: -75 },   // a camera ticket past due
    repo: -120,                        // a repossession (landing 3; fades over repoFade played days)
    repoFade: 30,
    collections: -100,                 // a debt with the collector (landing 3)
    tiers: [[800, "Excellent"], [740, "Very good"], [670, "Good"], [580, "Fair"], [300, "Poor"]],
};

/** The two banks (they already stand: features/heist's BANK, one per town). The teller is a person of her own. */
export const BANKS = {
    lakewood: { short: "First Minivan", teller: "Gitty", tellerColor: "#00897B" },
    midwood: { short: "Savings & Bagel", teller: "Rhoda", tellerColor: "#6D4C41" },
};

/** Everything she hears / reads. */
export const LINES = {
    hand: "🏦 The teller — your account",
    atmHand: "🏧 USE THE ATM",
    // the teller (no account yet)
    pitch: {
        lakewood: ["You keep ALL of that in your pocket? On Route 9? Open an account, sweetie. A pickpocket can't reach in here.",
            "Every coin on you is a coin a moped can grab. An account is free. The toaster is still on back-order."],
        midwood: ["You walk around Avenue J with that in your coat? Open an account. Free. Nobody's grabbing it off a teller.",
            "An account, a debit card, done. Your money sits here, safe, bored, like my nephew."],
    },
    opened: {
        lakewood: "Done! Account open, debit card's in the mail — kidding, here it is. If you're short at a till, the card covers it from here.",
        midwood: "There. You got an account. Card's yours. Short at the register? It comes out of here by itself. No forms. Well, ONE form.",
    },
    hello: {
        lakewood: ["Lulu! Back again. Deposit, withdraw, or the lollipop?", "Next! Oh — it's you. The good kind of next."],
        midwood: ["Lulu. What can I do you for?", "You again. Good. The account missed you. I didn't. Kidding."],
    },
    noInterest: "Interest? Honey, the interest is that nobody steals it. That's the interest.",
    scoreAsk: "📈 My credit score",
    money: "💰 Deposit / withdraw",
    chat: "💬 Just chatting",
    open: "🏦 Open an account (free)",
    nah: "✖ Not today",
    scoreSay: (s, t, a, b) => `${s}. That's "${t}". ${a}${b ? ` ${b}` : ""}`,
    noFile: "No account, no file, no score. Open one and we'll start counting.",
    // the ATM
    atmNoCard: ["No card. The machine knows.", "INSERT CARD. I don't have a card. I have a lollipop.", "It wants a debit card. The teller gives those out."],
    atmBye: ["Take your card. Take your cash. Take a breath.", "*whirr* Have a day."],
    // the account card
    cardTitle: "Your account",
    onYou: "On you", inBank: "In the bank",
    safe: "Safe from pickpockets, snatchers and a night in a cell. The court can still reach it.",
    debit: "Short at a till? The debit card covers the rest from here.",
    foreign: n => `Abroad: ${n} % on top. The bank calls it "international". Everyone else calls it a fee.`,
    done: "Done",
    // 📱 💬 Messages › 💳 Wallet
    pinTitle: "Wallet",
    pinNone: "No account yet — any bank's teller opens one",
    pinNoneLong: "Open an account at a bank (Lakewood's First Minivan Bank, Midwood's Kings County Savings & Bagel) — the coins in it are safe from pickpockets and snatchers, and the debit card pays when your pocket is short.",
    score: "Credit score",
    scoreNone: "no score yet",
    moving: "What moves it most",
};

/** The score's parts in plain words (rules.js › score picks the two that move it most). */
export const WORDS = {
    age: n => `You've banked ${n} played day${n === 1 ? "" : "s"} with us`,
    ageNew: "A brand-new account: a thin file",
    onTime: n => `${n} statement${n === 1 ? "" : "s"} paid on time`,
    late: n => `${n} missed statement${n === 1 ? "" : "s"}`,
    utilLow: p => `You use only ${p} % of your card limits`,
    utilHigh: p => `You use ${p} % of your card limits`,
    lien: "A lien on your mailbox at City Hall",
    taxLate: "Property tax past its stern letter",
    warrant: "An open warrant on the police's file",
    camLate: n => `${n} camera ticket${n === 1 ? "" : "s"} past due`,
    repo: "A car taken back by the bank",
    collections: "A debt with the collector",
};
