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

// ── CREDIT CARDS (landing 2) ──────────────────────────────────────────────
/** The statement and what debt may cost (the owner's decision, AGENTS roadmap 56). */
export const STMT = {
    every: 7,           // a statement every 7 PLAYED days
    due: 3,             // due 3 played days after it comes
    minPct: 0.10,       // the minimum: 10 % of the balance …
    minAbs: 10,         // … at least 10 (or the whole balance when it's less)
    cap: 0.25,          // ALL interest + late fees ever charged on a card stop at 25 % of what was borrowed on it
    freezeAt: 2,        // missed statements in a row → the cards are frozen
    annualEvery: 364,   // played days between annual fees (the first on approval)
};
/** What a card is NEVER for (the state / the casino want cash; borrowing a deposit is how debt spirals). */
export const REFUSE = ["bet", "bail", "fine", "tax", "card", "down", "loan", "home", "cash"];
/** Where the dealer card earns triple. */
const DEALER_KINDS = ["car", "carOption", "nonsense", "subscription"];
/** Where the TKA card earns five times. */
const TKA_KINDS = ["ticket", "rebook", "passport", "hotel"];
const round50 = n => Math.floor(n / 50) * 50;

/** THE CARDS — ctx.bank.addCard(row) adds more (the King Dovid's card, later). A row:
 *  { id, name, issuer, at: [places that offer it: "bank" | "clothes" | "sal" | "tka" | "hotel"], color, ink, min (score),
 *    needs(f) → "" | why-not (a fact about her), limit(score, f) → coins, annual, rate (simple interest a statement on
 *    what she carried), late (fee), pts(kind) → points a coin, noFx (no foreign fee), discount { kind, pct } (only on
 *    things she can't sell back), lounge (the Kugel Lounge with any TKA ticket), secured, gives (one line) } */
export const CARDS = [
    { id: "secured", name: "Kugel Starter", issuer: "your bank", at: ["bank"], color: "#5C6BC0", ink: "#E8EAF6", min: 0, secured: true,
      needs: () => "", limit: () => 0, annual: 0, rate: 0.03, late: 10, pts: () => 0,
      gives: "Your own deposit is the limit. Pay on time and your score grows — how everybody starts." },
    { id: "plain", name: "Plain Bagel", issuer: "your bank", at: ["bank"], color: "#F4E3A1", ink: "#3E2723", min: 640,
      needs: () => "", limit: s => Math.min(1500, round50(300 + 4 * (s - 640))), annual: 0, rate: 0.035, late: 15, pts: () => 1,
      gives: "No annual fee. A point a coin." },
    { id: "tka", name: "TKA Kugel Miles", issuer: "Trans Kugel Airlines", at: ["tka", "hotel"], color: "#1A237E", ink: "#E3F2FD", min: 670,
      needs: f => (f.flownTka || f.hotelStay ? "" : "trip"), limit: s => Math.min(3000, round50(600 + 6 * (s - 670))), annual: 95, rate: 0.04, late: 20,
      pts: k => (TKA_KINDS.includes(k) ? 5 : 2), noFx: true, lounge: true,
      gives: "Two points a coin, five on TKA. No foreign fee. The Kugel Lounge with any ticket. Points: business class, a night at the TKA Hotel." },
    { id: "store", name: "Clothes Club", issuer: "Shmatta Financial", at: ["clothes"], color: "#AD1457", ink: "#FCE4EC", min: 520,
      needs: () => "", limit: s => (s >= 700 ? 400 : 250), annual: 0, rate: 0.07, late: 25, pts: () => 0, discount: { kind: "clothes", pct: 0.10 },
      gives: "10 % off clothes when you pay with it. The rate is… let's not talk about the rate." },
    { id: "dealer", name: "Mazelati Financial", issuer: "Mazelati of Monsey", at: ["sal"], color: "#1B1B1B", ink: "#E6C66A", min: 720,
      needs: f => (f.mazelati ? "" : "mazelati"), limit: s => Math.min(9000, round50(3000 + 50 * (s - 720))), annual: 250, rate: 0.025, late: 25,
      pts: k => (DEALER_KINDS.includes(k) ? 3 : 1), concierge: true,
      gives: "A big limit. Three points a coin at the dealers. Sal's concierge: you're never kept waiting." },
    { id: "black", name: "The Onyx", issuer: "Onyx Kugel & Sons, Private", at: ["bank"], color: "#111111", ink: "#BDBDBD", min: 800,
      needs: f => ((f.age | 0) < 60 ? "age" : !f.homeowner ? "home" : ""), limit: () => 12000, annual: 500, rate: 0.02, late: 25, pts: () => 3, noFx: true, lounge: true,
      gives: "Metal. Heavy. People treat you differently. Three points a coin, no foreign fee, the Kugel Lounge." },
];
/** A secured card's deposit (taken from the account, held, given back when it closes): its limit. */
export const SECURED = { min: 50, max: 500, steps: [100, 250, 500] };

/** POINTS → never coins: perks, an upgrade, a stay (through those features' own calls). `cards`: whose points (none = any). */
export const REDEEM = [
    { id: "coffee", name: "A coffee on us", what: "☕ faster on foot for 8 min", pts: 150, give: "perk:coffee" },
    { id: "rested", name: "A spa-nap voucher", what: "😴 one crash forgiven", pts: 300, give: "perk:rested" },
    { id: "charm", name: "A shopping-day glow", what: "😎 10 % off for 15 min", pts: 1500, give: "perk:charm" },
    { id: "upgrade", name: "Upgrade to Business", what: "✈️ on your booked TKA flight", pts: 1200, give: "upgrade", cards: ["tka", "black"] },
    { id: "night", name: "A night at the TKA Hotel", what: "🛎️ a free stay", pts: 2000, give: "night", cards: ["tka", "black"] },
];

/** Every BUY → SELL loop in the game (the rule-5 proof — scripts/tests3d/bankrules.js runs a player on each, with each card).
 *  kind: what pay() is told · viaPay: bought through garage/buy.js › pay() (so a card / the debit card CAN pay for it) ·
 *  back(price): the most coins she can ever get back for it. */
export const LOOPS = [
    { id: "home", what: "a home (the realtor; sold at the office for today's value − the 10 % fee; value drifts ≤ 7.3 %)", kind: "home", viaPay: false, back: p => Math.round(p * 1.073 * 0.9) },
    { id: "homeRent", what: "a home's rent (1 % of its value a day into its mailbox, ≤ 150 a day for all her homes)", kind: "home", viaPay: false, back: p => p * 0.9 + 150 * 90 },
    { id: "mortgage", what: "a home on a mortgage (the down payment is cash, never a card — REFUSE has down)", kind: "down", viaPay: false, back: p => p },
    { id: "car", what: "a car (Refael's lot, Mazelati, Tushla) — nobody buys a car back (dealers' tradeIn number is unused)", kind: "car", viaPay: true, back: () => 0 },
    { id: "carExtras", what: "car options, F&I packages, car care, tires, mufflers, the Full Schlep subscription", kind: "carOption", viaPay: true, back: () => 0 },
    { id: "velvel", what: "Velvel's no-questions garage (a paint job / plates — a service; he never buys)", kind: "good", viaPay: false, back: () => 0 },
    { id: "chop", what: "Shmuel's chop shop pays for a STOLEN car (a capped job) — never one she bought", kind: "car", viaPay: false, back: () => 0 },
    { id: "stock", what: "player-shop stock (Feldman's depot, cash at the dock) → her shelves / orders (≤ 450 profit a day)", kind: "stock", viaPay: false, back: p => p },
    { id: "items", what: "items, horns, decorations, clothes, shop goods, fuel, coach fares, hotel extras — no resale anywhere", kind: "item", viaPay: true, back: () => 0 },
    { id: "lottery", what: "lottery tickets (a wager, returns 0.5–0.71; the machine takes coins only)", kind: "bet", viaPay: false, back: p => p * 0.71 },
    { id: "casino", what: "the casino (a wager, every game < 1; purse.take is the pocket only)", kind: "bet", viaPay: false, back: p => p * 0.99 },
];

/** The words of the cards. */
export const CARD_LINES = {
    apply: "💳 Apply for a card",
    payBill: n => `💳 Pay my statement · ${n}`,
    yes: (c, limit) => `Approved! The ${c.name}${limit ? `, a ${limit.toLocaleString("en-US")} limit` : ""}. Spend it like it's yours. It isn't. It's ours.`,
    no: {
        account: "First an account, sweetheart. At a bank — any bank. Then come back.",
        score: (c, s) => `I'd love to, I really would. The ${c.name} wants a score of ${c.min}; yours is ${s}. Pay things on time a while and come back.`,
        trip: "This one's for people who fly with us. Or stay with us. Fly first, then we talk.",
        mazelati: "My friend. This card is for Mazelati OWNERS. Buy the car — then the card finds YOU.",
        age: "The Onyx doesn't open for a new account. Sixty played days with us, minimum. They're very old-fashioned.",
        home: "The Onyx people want to see a deed. A HOME, sweetie. Your own.",
        held: "You've already got that one!",
        frozen: "Your cards are frozen till you catch up on the statement. Pay that first.",
        deposit: "The starter card needs a deposit from your account. A little something in there first.",
    },
    pitch: {
        bank: "Want a card? The starter one builds your score; the Plain Bagel has no fee. The Onyx… we'll see.",
        clothes: "Before you go — the Clothes Club card! Ten percent off today, ten percent off forever! The rate? The rate is a NUMBER. Everything's a number.",
        tka: "Fly with us a lot? The TKA Kugel Miles card: points on everything, the lounge, no foreign fee.",
        sal: "You drive a Mazelati. You should CARRY a Mazelati. Mazelati Financial — the card, the concierge, the respect.",
    },
    applyFor: c => `💳 Apply: ${c.name}`,
    noThanks: "✖ No thanks",
    securedAsk: "The starter card: your deposit is the limit. How much from your account?",
    securedClose: "💳 Close the starter card (deposit back)",
    payWith: "Pay with",
    cash: "Cash", debit: "Debit",
    stmtTitle: "Your statement",
    stmtNone: "No statement yet — one comes every 7 played days.",
    autopay: "Autopay from the account",
    letter: "A letter from the bank: your statement is LATE. A late fee went on. Pay the minimum and it's forgotten.",
    frozenLetter: "A letter from the bank: your cards are FROZEN until you catch up.",
    mailHand: "📬 MAIL FROM THE BANK",
    paidAll: "Paid in full. The bank is almost disappointed.",
    paidMin: "The minimum's paid. The rest waits for next time.",
    cantPay: "Not enough on you or in the account for that.",
    redeem: "Spend points",
    redeemed: r => `${r.name}: done. Points well spent.`,
};
