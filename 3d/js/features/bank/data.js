// features/bank/data.js — 🏦 every number + every line of the bank (roadmap 56, ci/bank; the owner 2026-12-06: "bank
// accounts and credit cards … different versions of cards depending on credit, annual fee, rewards etc. … same thing
// with loans and cars and houses"). Pure data: Node imports it too (scripts/tests3d/bankrules.js).
//
// THE COIN RULE (AGENTS golden rule 5): the bank never PAYS her. No interest on savings, no sign-up bonus, rewards are
// never coins. Coins only move between her pocket and her account (and, later, to the bank as fees / interest — capped).

/** THE SWITCH: ON for players since 2026-12-06 (the three landings looked at: accounts, cards, loans). `?bank=0` turns it
 *  off for a page, `?bank=1` on; in the test page it is on only with `&enable=…bank…` (index.js). */
export const SWITCH = { on: true };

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
    hand: "🏦 Talk to the teller — your account",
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
    pinNone: "no bank account yet",
    pinNoneLong: "Open an account at a bank (Lakewood's First Minivan Bank, Midwood's Kings County Savings & Bagel) — the coins in it are safe from pickpockets and snatchers, and the debit card pays when your pocket is short.",
    score: "Credit score",
    scoreNone: "no score yet",
    moving: "What moves it most",
};

/** The score's parts in plain words (rules.js › score picks the two that move it most). */
export const WORDS = {
    age: n => `You've been with us for ${n} ${n === 1 ? "day" : "days"} of playing`,
    ageNew: "Your account is brand new",
    onTime: n => `${n} bill${n === 1 ? "" : "s"} paid on time`,
    late: n => `${n} missed bill${n === 1 ? "" : "s"}`,
    utilLow: p => `You use only ${p} % of your card limits`,
    utilHigh: p => `You use ${p} % of your card limits`,
    lien: "You owe City Hall, so there's a lien on your mailbox",
    taxLate: "Your property tax is very late",
    warrant: "The police are looking for you (a warrant)",
    camLate: n => `${n} camera ticket${n === 1 ? "" : "s"} past due`,
    repo: "A car taken back by the bank",
    collections: "A debt the bank's collector is calling about",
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
    payBill: n => `💳 Pay my bill · ${n}`,
    yes: (c, limit) => `Approved! ${/^The /.test(c.name) ? "" : "The "}${c.name}${limit ? `, a ${limit.toLocaleString("en-US")} limit` : ""}. Spend it like it's yours. It isn't. It's ours.`,
    no: {
        account: "First an account, sweetheart. At a bank — any bank. Then come back.",
        score: (c, s) => `I'd love to, I really would. The ${c.name} wants a score of ${c.min}; yours is ${s}. Pay things on time a while and come back.`,
        trip: "This one's for people who fly with us. Or stay with us. Fly first, then we talk.",
        mazelati: "My friend. This card is for Mazelati OWNERS. Buy the car — then the card finds YOU.",
        age: "The Onyx doesn't open for a new account. Sixty days of playing, minimum. They're very old-fashioned.",
        home: "The Onyx people want to see a deed. A HOME, sweetie. Your own.",
        held: "You've already got that one!",
        frozen: "Your cards are frozen till you catch up on the bill. Pay that first.",
        hold: "There's a hold on your cards from some… Bureau. It lifts by itself tomorrow. Your debit card still works.",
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
    stmtTitle: "Your bill",
    stmtNone: "No bill yet. One comes every 7 days you play.",
    autopay: "Autopay from the account",
    letter: "A letter from the bank: your bill is LATE, so there's a late fee on it. Pay at least the minimum and all is well.",
    frozenLetter: "A letter from the bank: your cards are FROZEN until you catch up.",
    mailHand: "📬 MAIL FROM THE BANK",
    paidAll: "Paid in full. The bank is almost disappointed.",
    paidMin: "The minimum's paid. The rest waits for next time.",
    cantPay: "Not enough on you or in the account for that.",
    redeem: "Spend points",
    redeemed: r => `${r.name}: done. Points well spent.`,
};

// ── LOANS (landing 3) ────────────────────────────────────────────────────
/** Every loan: a car (Sal's F&I · Tushla's tablet · Refael "knows a guy"), a home or a shop building (the bank's loan
 *  officer — realestate's mortgage desk). SIMPLE and CAPPED: one flat fee on the day she signs (by her score and the term),
 *  paid back in equal parts on her statements (every STMT.every played days); the fee + every late fee together never pass
 *  `cap` of what she borrowed. Paying early: what's left, less `early` of the fee not yet earned — never a penalty. */
export const LOAN = {
    // by score: [at least, the down payment share, the flat fee on the loan]; below the last → declined
    tiers: [[740, 0.10, 0.06], [670, 0.20, 0.09], [600, 0.30, 0.12], [540, 0.40, 0.15]],
    first: 0.10,                      // a FIRST home: never more than 10 % down (realestate's old promise, kept)
    terms: { car: [4, 8], home: [4, 8, 12], shop: [4, 8, 12] },   // statements (× 7 played days)
    termFee: [1, 1.2, 1.4],           // the fee × this for the 1st / 2nd / 3rd term offered
    feeMax: 0.20,                     // the flat fee alone never passes this (room left under the cap for late fees)
    cap: 0.25,                        // fee + late fees ≤ this share of what she borrowed (the house rule; STMT.cap too)
    min: 200,                         // the smallest loan worth the paperwork
    early: 0.5,                       // paying off early: half the fee not yet earned is waived
    late: { pct: 0.05, min: 5 },      // a missed payment's late fee (capped)
    // the ladder — missed payments IN A ROW on one loan: 1 a letter · 2 the cards frozen + no new loans · 3 the collector
    // (calls ≤ 1 a played day, never abroad) + a car loan's car repossessed / a home loan's LIEN · 4 a hearing in 2B →
    // a payment plan (a tenth of what she earns goes to the loan until she's caught up). Caught up = all of it undone
    // (the car comes back to the dealer's lot, the lien lifts); the score remembers.
    ladder: { letter: 1, freeze: 2, collector: 3, court: 4 },
    garnish: 0.10,
    lenders: {
        bank: { name: "the bank", add: 0 },
        sal: { name: "Mazelati Financial", add: 0 },
        tushla: { name: "Tushla Credit", add: 0 },
        refael: { name: "Feivel (Refael's guy)", add: 0.05 },     // "knows a guy": a worse rate, same caps
    },
};
export const LOAN_LINES = {
    screen: "The paperwork",
    down: "You pay now", borrow: "You borrow", fee: "The fee (all of it)", per: "Every 7 days you play", total: "You pay in all",
    terms: n => `${n} ${+n === 1 ? "payment" : "payments"} · ${n * 7} days of playing`,
    fine: "One fee, nothing on top of it. Pay it all back early and you save part of the fee. Pay late: another fee, then your cards freeze, then a polite collector calls.",
    sign: "Sign", back: "Not now",
    finance: (n, down) => `🏦 Take a loan — pay ${down} now`,
    no: {
        account: "You'll need a bank account first, my friend. Any bank. They're free.",
        score: (s, need) => `Your score is ${s}; a loan needs ${need}. Pay a few things on time and come back.`,
        frozen: "The bank's got you on hold — a payment's behind. Catch up first (the teller, an ATM or 📱), then we talk.",
        hold: "A Bureau put a hold on your cards. No new loans till it lifts — tomorrow. Nothing to do with your score, sweetie.",
        dina: "",
        min: "That's too small to bother the bank with. Pay cash, sweetheart.",
        down: n => `You have to pay ${n} right away, from your pocket or your account. Not with a card.`,
        lien: "There's a lien on your file. Nobody can buy or sell a home till it's settled. Pay what's due and it lifts.",
        one: "One loan on a car at a time.",
    },
    signed: (what, per, n) => `Signed. ${what} is yours. You pay ${per} every 7 days you play, ${n} times. The bank sends a calendar. It's a calendar of you owing them.`,
    paidOff: what => `Paid off! ${what} is yours free and clear. The bank sends a framed letter. You frame it. You hang it in the bathroom.`,
    dueRow: n => `💸 Pay what's due · ${n}`,
    loanRow: n => `🏦 My loans (${n})`,
    letter: (what, n) => `A letter from the bank: your payment on ${what} is LATE (${n} behind). A late fee went on. Pay at the teller, an ATM or 📱.`,
    freeze: "A second letter: two payments behind. Your cards are frozen and no new loans until you catch up.",
    repo: (car, where) => `Tuvia's Towing took your ${car} back to ${where} for the bank. It waits there until the loan's caught up — then it's yours again, same as before.`,
    repoBack: car => `Caught up! Tuvia's Towing brought your ${car} home. They washed it. Nobody mention it.`,
    lien: what => `You're behind on ${what}, so the bank put a LIEN on it: you can't buy or sell a home until you've caught up. The house stays yours.`,
    lienOff: "Caught up — the lien is lifted. The bank sends a note. The note is mostly a logo.",
    court: "A summons: Courtroom 2B, the bank's case. It's not a trial — a judge sets a payment plan.",
    plan: "The payment plan: a tenth of what you earn goes to the loan until you're caught up. Nothing more. Nothing you don't have.",
    planDone: "The payment plan's done — you're caught up. The judge would be proud. The judge doesn't know you.",
    collector: [
        ["Hi, it's Mendy — Gitty's cousin? From the bank's, um, collections. Is this a bad time?", "You're a little behind on {what}. {n}. No rush! Some rush. Whenever you're near an ATM.", "OK. Great talk. Love to the family."],
        ["Mendy again! Don't hang up. My mother says I'm very good at this.", "{what}: {n} behind. The teller can take it, the ATM can take it, your phone can take it.", "I'll put you down for 'soon'. Soon is a date. Bye!"],
    ],
    collectorWho: "Mendy (collections)",
    sold: (what, n) => `The sale paid the bank first: ${n} to close the loan on ${what}.`,
    soldShort: (n) => `The sale doesn't cover the loan — ${n} short. Bring that from the account or your pocket and it's done.`,
};
/** The bank's Courtroom 2B case at the ladder's last step (ctx.civic.courts.addCase — data only). */
export const LOAN_COURT = {
    label: "⚖️ The bank's case (your loan)",
    docket: "📋 2B — FIRST MINIVAN SAVINGS & BAGEL v. LULU · a payment plan",
    title: "THE BANK v. LULU — THE LATE PAYMENTS",
    counsel: { name: "THE BANK'S LAWYER", emoji: "👔", color: "#00695C" },
    open: "All rise. The bank's matter. It's a payment plan. Nobody's going anywhere. Sit.",
    bank: ["Your Honor, the defendant owes us. We're not angry. We're disappointed. We're also a little angry.", "Your Honor, the bank would like its money. That's the whole case. We printed it in a nice font."],
    judgeAsk: "Young lady. Can you pay a little at a time?",
    defence: [
        { label: "\"Yes, Your Honor.\"", judge: "Good. Then that's what we'll do." },
        { label: "\"Define 'a little'.\"", judge: "A tenth. Of whatever you earn. Until you're caught up. That's 'a little'." },
        { label: "\"Can I pay in rugelach?\"", judge: "The court has rugelach. The court needs coins." },
    ],
    ruling: "The plan: a tenth of what she earns goes to the bank until she's caught up. Not a coin she doesn't have. Next case.",
};

/** 🗂️ ci/freedom (golden rule 14) — HER FILE (file.js). The Onyx's "sixty played days" and a loan's "your score is X" were
 *  rules she couldn't argue with. Now the banker READS her file, family can cosign, and a doctored file can be had — no
 *  rate, limit or loan amount changes (those are the owner's): a cosign only lets the bank say yes at its own worst tier. */
export const FILE = {
    thick: 5000,                 // her account's balance that makes a thin file thick (with a deed: the Onyx's own "home" ask)
    forgeFee: 40,                // Shmerel's "paperwork" (a cost, never a source)
    audit: [3, 7],               // played days until the bank's audit reads the doctored file
    found: 0.65,                 // the audit's odds of catching it (and again at the next audit if it doesn't)
    charge: "BANK FRAUD (A DOCTORED FILE)",
    lines: {
        read: "*the banker leafs through your file* …Short. Very short. The Onyx people like a long file — sixty days of playing, they say.",
        thick: "*the banker leafs through your file* …Short. But a DEED, and a balance like that? I'll call it a long file. Don't tell them.",
        opts: { fine: "‹ Fair enough", bubbe: "👵 \"My Bubbe will sign with me.\"", forge: n => `📁 A fake file — Shmerel does paperwork · ${n} 💰` },
        bubbeYes: "Bubbe Bruck on the line — she says yes. She also says, and I quote, \"If she's late, you call ME.\"",
        bubbeNo: "I called your Bubbe. She says, and I quote, \"Not after LAST time.\" Sorry, sweetie.",
        forgeIn: "*Shmerel's envelope slides across the desk* …My. Look at this file. Eleven years with us? I don't remember you. Approved.",
        broke: "Shmerel doesn't do paperwork for free, and neither do I. Forty, sweetie.",
        loanAsk: "Your score is too low for a loan. If somebody in your family signs with you, the bank says yes. You'll pay its highest price for the loan.",
        loanOpts: { no: "‹ Never mind", bubbe: "📞 Ask Bubbe to sign with me" },
        loanYes: "Bubbe signed for you, so the bank will say yes to any loan now: a car, a house. It'll cost you more, the way it does with a poor score.",
        row: "👵 Can somebody sign with me?",
    },
    bubbe: {
        from: "👵 Bubbe", emoji: "👵", color: "#8D6E63",
        covered: "The bank CALLED me, Lulu. I covered your payment from YOUR account — I have the password, I'm your Bubbe. We'll talk about it at Shabbos.",
        broke: "The bank called me. You're late and your account is EMPTY. I'm off the paper, mamele. We'll talk at Shabbos.",
        onyx: "…and that black card? I told them to cut it up. Heavy metal for a girl who pays late.",
    },
    auditLine: { found: "🏦 The bank checked your file, and it's a fake. You can't buy anything with the Onyx now, and the police know.", clean: "" },
};
