// features/playershops/data.js — 🏪 EVERY NUMBER for player-owned shops (roadmap 44; the plan: 3d/docs/playershops-plan.md).
// The owner's reactions should be one-line changes here. Stage 1 is client only: nobody buys from her shop yet ("Opening
// soon"); stage 2 (the relay's /shops/*) waits for the owner's OK.

export const ID = "playershops";

// ── how many shops a player may hold (homes don't count; never more than TOTAL) ──
/** Shops per player (ci/shops2 stage 1, the owner 2026-11-29: "less limits" — was Midwood 1 / Lakewood 3 / 4 in all). */
export const CAP = { midwood: 3, lakewood: 5 };
export const TOTAL = 8;
/** 🧾 Mayor Marxdani's PEOPLE'S PRICE CEILING (Midwood; the edict no longer caps how many shops — it caps PRICES): the top
 *  of the band is `top` × cost there until Courtroom 2B strikes it down (cityhall EDICTS id "shops"). Client-side: the
 *  relay keeps the town-wide band (1.2–1.8 ×). */
export const CEILING = { town: "midwood", top: 1.5 };
/** How many plain storefronts in a town stand FOR LEASE at any time (the rest stay what they are). */
export const FOR_LEASE = { midwood: 4, lakewood: 6 };

// ── leasing from the landlord (cheap to start, can be lost) ──
export const LEASE = {
    deposit: 300,         // paid when she signs; back in full when she hands the keys back (or the landlord changes the locks)
    perDay: 60,           // per PLAYED day, taken like a mortgage payment the moment she has the coins
    missLetter: 1,        // played days unpaid in a row → a note under the door
    missLocks: 3,         //  … → the landlord changes the locks (her stock goes into boxes at home, the deposit back)
};
// ── buying the building (cash or the bank's mortgage desk — the same plans as a home, never the first-home plan) ──
export const BUY = { lakewood: 14000, midwood: 18000 };
export const BUY_TERMS = [{ days: 20, fee: 0.10 }, { days: 30, fee: 0.15 }];
export const BUY_DOWN = [0.2, 0.35, 0.5];
export const SELL_FEE = 0.10;     // selling the building back (the same 10 % as a home)

// ── the government ──
export const PERMIT_KIND = "shop";        // features/cityhall's permits (the three-window errand; never blocking)
export const TAX_RATE = 0.002;            // of the building's price per played day — inside City Hall's daily tax cap (homes + shops)
/** Midwood: Mayor Marxdani's edict (his voice). Lakewood: Mayor Kugelman's (the opposite). */
export const EDICT = {
    midwood: {
        title: "The People's Price Ceiling",
        poster: ["PEOPLE'S PRICE", "CEILING", "NOTHING OVER 1½ × COST", "— Mayor Marxdani"],
        refuse: "Three shops in Midwood. That's the limit. Mayor Marxdani says a fourth would be a MALL, and malls are how it starts.",
        sign: "Mayor Marxdani's office stamps the lease: 'Welcome. Your prices belong to the People now. Nothing over one and a half times cost. The People are watching. Also me.'",
    },
    lakewood: {
        title: "Mayor Kugelman's Open For Business Order",
        poster: ["OPEN FOR BUSINESS", "BUY A SHOP!", "SHOPS = PARKING FEES", "— Mayor Kugelman"],
        refuse: "Five shops is the limit even here. Mayor Kugelman wanted no limit, but the parking authority ran out of meters.",
        sign: "Mayor Kugelman sends a fruit basket: 'Welcome to business! Customers need parking. Parking needs meters. You see where this is going.'",
    },
};

// ── licences: how many shops of each kind a town allows (so the street doesn't repeat) ──
export const KINDS = {
    kugel: { name: "kugel shop", emoji: "🥘", bake: true, color: "#F9A825", goods: ["kugel", "kugelSweet"] },
    cake: { name: "bakery", emoji: "🎂", bake: true, color: "#EC407A", goods: ["cake", "rugelach"] },
    sushi: { name: "sushi bar", emoji: "🍣", bake: false, color: "#26A69A", goods: ["sushi"] },
    handy: { name: "handy things", emoji: "🧰", bake: false, color: "#5D4037", goods: ["pan", "seltzer", "pillow", "blower"] },
    party: { name: "party goods", emoji: "🎉", bake: false, color: "#7E57C2", goods: ["balloon", "chicken", "giftbox"] },
    carcare: { name: "car care", emoji: "🔧", bake: false, color: "#1565C0", goods: ["washToken", "airFresh"] },
};
/** "A kugel shop", "A party goods shop" (not "A party goods"). */
export const aShop = k => `A ${KINDS[k].name}${/ (shop|bar)$|bakery/.test(KINDS[k].name) ? "" : " shop"}`;
export const LICENCES = {
    midwood: { kugel: 5, sushi: 4, carcare: 4, party: 4, handy: 4, cake: 4 },
    lakewood: { kugel: 6, sushi: 5, carcare: 5, party: 5, handy: 5, cake: 5 },
};

// ── goods: a houseitems item where one exists (the buyer gets THAT item — ci/houseitems' verbs); `item: null` = a
//    request to ci/houseitems / ci/carcare, shown on the shelf, sold in stage 2 once it exists. `cost` = per unit from
//    the depot (or the ingredients for a baked one); a box holds `box` units. ──
export const GOODS = {
    kugel: { name: "potato kugel", emoji: "🥘", item: "kugel", cost: 12, box: 4, baked: true, stale: 3 },
    kugelSweet: { name: "lokshen kugel", emoji: "🍮", item: "kugel", cost: 14, box: 4, baked: true, stale: 3 },
    cake: { name: "honey cake", emoji: "🍰", item: null, cost: 14, box: 4, baked: true, stale: 3 },
    rugelach: { name: "rugelach", emoji: "🥐", item: null, cost: 10, box: 6, baked: true, stale: 3 },
    sushi: { name: "sushi tray", emoji: "🍣", item: null, cost: 22, box: 4, stale: 2, jfk: true },
    pan: { name: "frying pan", emoji: "🍳", item: "pan", cost: 30, box: 2 },
    seltzer: { name: "seltzer bottle", emoji: "🍾", item: "seltzer", cost: 12, box: 4 },
    pillow: { name: "pillow", emoji: "🛏️", item: "pillow", cost: 18, box: 2 },
    blower: { name: "leaf blower", emoji: "🍂", item: "blower", cost: 40, box: 1 },
    balloon: { name: "water balloons", emoji: "🎈", item: "balloon", cost: 6, box: 6 },
    chicken: { name: "rubber chicken", emoji: "🐔", item: "chicken", cost: 10, box: 4 },
    giftbox: { name: "gift box", emoji: "🎁", item: null, cost: 20, box: 3 },
    washToken: { name: "car-wash token", emoji: "🧽", item: null, cost: 15, box: 5 },
    airFresh: { name: "air freshener", emoji: "🌲", item: null, cost: 8, box: 6 },
};
/** Her price must sit inside cost × [min, max] (baked: the top rises with the stars). */
export const BAND = { min: 1.2, max: 1.8, starTop: [1.5, 1.65, 1.8] };
/** The 15 % the town keeps of every sale (stage 2). */
export const SALES_TAX = 0.15;

// ── the 📦 Wholesale Depot (at every rest area) + what her car carries ──
export const DEPOT = { name: "Feldman's Wholesale Depot", emoji: "📦", who: "Mr. Feldman", sellsBaked: "ingredients", perVisit: 12 };
/** 🧾 ci/freedom (golden rule 14): "wholesale is for shop owners" — Shmerel's forged resale certificate (a cost; Feldman may
 *  spot it: banned from the depot for `ban` real days + a react mark). Good for that visit only; the boxes are the depot's
 *  own (same prices, car limit, per-visit limit) — without a shop they wait in her car. Never on Shabbos / Yom Tov. */
export const RESALE = {
    fee: 30, spot: 0.4, more: 0.2, max: 0.9, ban: 7,
    opts: { ok: "‹ Okay, okay", cert: n => `🧾 Show him a resale certificate (Shmerel's) · ${n} 💰` },
    show: "*you slide Shmerel's certificate across the counter. It is still warm from the laminator.*",
    ok: "…'Lulu's Fine Goods, Est. Tuesday.' Hm. Fine. A license is a license. What'll it be?",
    spotted: ["This certificate is for a shop called 'A SHOP'. The stamp is a BOTTLE CAP. Out. And don't come back for a week.", "Shmerel. SHMEREL made this. I can smell the pickles on it. Banned, young lady. A week."],
    banned: "Not you. Not after that certificate. Come back in a week — with a REAL shop.",
    broke: "Shmerel wants thirty for the paper. You don't have thirty.",
};
/** ⚖️ ci/freedom: the appeal's "try again in N days" is the clerk's — and she can be hurried (a filing fee) or tipped. */
export const APPEAL = {
    fee: 60, env: 20, report: 0.35, more: 0.15, max: 0.85,
    who: "The court clerk", emoji: "🗂️", color: "#4E342E",
    opts: { wait: "‹ I'll wait", fee: n => `📨 Pay to expedite · ${n} 💰`, env: n => `✉️ Slip the clerk an envelope · ${n} 💰` },
    feeOk: "Expedited. Stamped, filed, back on the docket. The court thanks you for your… urgency.",
    envOk: "*the envelope vanishes into a drawer* …Would you look at that. A slot opened up. Courtroom 2B.",
    envNo: "An ENVELOPE? To a court officer? I'm writing this down. In PEN.",
    charge: "BRIBING A COURT OFFICIAL",
};
/** Boxes her car holds, by the car's marque / skin / name (first match wins). Swap in ctx.cars when ci/cars lands. */
export const CARRY = [
    { match: /minivan|ima/i, n: 12 },
    { match: /mazelati/i, n: 2 },
    { match: /tushla/i, n: 5 },
    { match: /.*/, n: 6 },
];
/** Boxes she can carry on foot from the car to the shop at once (the rest wait in the car). */
export const HANDS = 3;

// ── the shop inside ──
export const SHELF = { slots: 36, perSlot: 6 };     // 6 shelf units × 6 spots × up to 6 units each (shops2: was 24 × 4)
export const STOCKROOM = 60;                        // boxes the back room holds (shops2: was 30)
export const BAKE = { secs: 30, perBatch: 4, steps: 3 };   // one ingredients box → 4 baked units, 1–3 ⭐

// ── stage 2 (the relay — waiting for the owner's OK; the numbers the server would keep) ──
export const SALES = {
    ownerDayProfit: 750,   // an owner earns at most this a real day across all her shops (shops2: was 300)
    buyerPerOwner: 400,    // a buyer spends at most this a real day at one owner's shops (was 150)
    buysPerShop: 8,        // … and buys at most this many times a day in one shop (was 3)
    minDays: 3,            // a buyer needs a username + this many played days
    clerkShare: 0.10,      // the clerk is paid this share of the day's sales (no sales → no wage)
    selfUse: 3,            // the owner may take this many of her own goods a day, at cost
    idleDays: 14, holdDays: 7,   // the homes rule: unseen → "under renovation" → back on the market
};

// ── stage 4: MIDWOOD'S HEARING — a second shop in Midwood means striking Mayor Marxdani's Retail Fairness Edict down in
//    Courtroom 2B (the Midwood courthouse). She files it with the landlord when he turns her away; the judge decides. ──
export const HEARING = {
    edict: "shops",                  // (cityhall/data.js › EDICTS: striking it lifts Midwood's price ceiling)
    win: 0.5,                        // the court's odds
    retryDays: 7,                    // lose → she may try again after this many real days
    title: "SHOPKEEPER v. THE PEOPLE'S PRICE CEILING",
    label: "⚖️ Appeal the price ceiling",
    docket: "📋 NOW: a shopkeeper v. the People's Price Ceiling (nothing over 1½ × cost)",
    counsel: { name: "THE PEOPLE'S LAWYER", emoji: "📢", color: "#8E2B2B" },
    open: "Case 2B: a shopkeeper asks the court to strike down the People's Price Ceiling. Nothing in Midwood may cost more than one and a half times what it cost. All rise. At a fair price.",
    people: ["Your honor, a kugel is a kugel. Why should one kugel cost more than another kugel? Because it's BETTER? That's how it starts.",
        "The mayor asks the court to note: he once paid two dollars for a bagel. It changed him. He doesn't want that for anyone."],
    ask: "So. The People say one and a half times cost is plenty. Why should you charge more?",
    args: [
        { label: "🥘 \"My kugel has three stars. The People's kugel has one.\"", judge: "The court has tasted both. The court… understands." },
        { label: "🧾 \"Feldman raised his prices. Is Feldman under the ceiling?\"", judge: "Feldman is on the highway. The highway is not Midwood. But it's a point." },
        { label: "📜 \"The ceiling says 'cost'. Whose cost? My time costs too.\"", judge: "…The court's time also costs. Briefly, then." },
    ],
    win_: "The court strikes down the People's Price Ceiling. Midwood's shops may charge what the town allows everywhere else. Not more. Don't push it.",
    lose: "The ceiling stands. For now. The court suggests the shopkeeper try again next week, with better kugel.",
    filed: "Fine. FINE. Take it to the judge — Courtroom 2B, the Midwood courthouse. If you win, charge what you like. Within reason. If you lose, I have tissues.",
    file: "⚖️ Take the price ceiling to court (Courtroom 2B, Midwood)",
    wait: d => `The court just said no. The clerk says try again in ${d} day${d === 1 ? "" : "s"}. "Judges forget. Eventually."`,
    /** 📋 the licence waiting list (shops2): Mr. Gelbfish's line in 📱 💬 Messages when a licence frees — never a pop-up */
    waitFrom: "MR. GELBFISH", waitThread: "gelbfish",
    waitAdd: k => `Every ${k} license in town is taken. I'll put you on the list — the minute one frees up, I'll text you. Don't call me. I'll call you. I mean text.`,
    waitText: (k, town) => `A ${k} license just freed up in ${town}. It's yours if you want it — come see me at any FOR LEASE door. Don't dawdle. Lists move.`,
};

// ── 📋 ORDERS FROM THE WORLD (ci/shops2 stage 3; the owner 2026-11-29: "more potential to earn in different ways") ──────
// The shelves stay real-players-only; these are ORDERS a shopkeeper fulfils herself with her own stock, her hands and her
// car: accept (📱 💼 Jobs or her counter) → ✋ LOAD IT at her shop door (the car parked nearby) → drive → ✋ DELIVER at the
// door. Pay = units × cost × mult × her reputation + a fee; what it cost her came from Feldman's (the sink). Deadlines in
// REAL minutes. Never on Shabbos / Yom Tov / a fast. Solo pay, offline, never in Dina's mode. Every number here.
export const ORDERS = {
    dayProfit: 700,              // all orders together: full PROFIT (pay − what the units cost) up to this a real day; past it
    unit: 150,                   //   past it each `unit` of profit keeps 0.8 of the last (earn's gentle slope, a floor, never nothing — ci/limits)
    haggle: "It's late in the day — they haggle. Your regulars already have theirs.",      // said on an order past the day's full-margin ones
    late: 0.5,                   // a late delivery pays this share of its profit (special orders: SPECIAL.late)
    expire: 2,                   // × its minutes and it's called off (the goods stay in her car)
    loadReach: 30,               // her car within this (m) of the door she loads / delivers at
    at: 3.2,                     // ✋ reach at the door (m)
    rep: { steps: [0, 5, 15, 30, 60], mult: [1, 1.05, 1.1, 1.18, 1.25] },     // 👍 + orders on time → pay ×
    // 💍 catering — once each a real day; `kinds` = shop kinds that can do it; `at` = a town spot + how far along it the
    //    delivery door is (the kiddush room's side door — never inside the shul; the hall's kitchen; the yeshiva's kitchen)
    catering: {
        ballroom: { name: "the Avenue M Ballroom", short: "the ballroom", emoji: "💍", towns: { midwood: { spot: "simchaHall", along: -6 } }, when: "wedding",
            kinds: ["kugel", "cake", "sushi"], n: [12, 16], mult: 1.7, fee: 30, mins: 45,
            ask: "The Avenue M Ballroom: a wedding tonight and the caterer's van broke down. They need trays. Lots of trays.",
            done: "The caterer hugs you. The mother of the bride hugs you. Someone you don't know hugs you. Mazel tov!" },
        kiddush: { name: "the kiddush", short: "the kiddush room", emoji: "🕍", towns: { midwood: { spot: "shul", along: 7 }, lakewood: { spot: "yeshiva", along: 7 } }, when: "erevShabbos",
            kinds: ["kugel", "cake"], n: [12, 14], mult: 1.7, fee: 30, mins: 60,
            ask: "The shul's kiddush committee: the kugel sponsor forgot. Trays to the kiddush room's side door, before Shabbos.",
            done: "The kiddush committee signs for it. Three times. Committees.", door: "🚪 KIDDUSH ROOM — DELIVERIES" },
        yeshiva: { name: "the yeshiva's lunch", short: "the yeshiva kitchen", emoji: "🎓", towns: { lakewood: { spot: "campus", along: 9 } }, when: "weekday",
            kinds: ["kugel", "sushi"], n: [14, 16], mult: 1.65, fee: 25, mins: 45,
            ask: "The yeshiva's cook is out. A hundred and fifty bochurim, one hour, and they will eat anything. Please bring something.",
            done: "The cook's assistant takes the trays and says 'finally'. Somewhere, a hundred and fifty bochurim stop being hungry." },
    },
    // 🚪 standing orders: households in her shop's town (homes' lived-in doors) — the same 2 things, every day
    standing: { perDay: 3, n: 2, mult: 1.95, fee: 34, mins: 40,      // (perDay: full-margin ones a day; past it ½ the margin each — ci/limits)
        lines: ["The {fam}' usual: two of your {good}. They pay on the porch.", "The {fam} want their {good} again. 'Same as always,' they say. They say that a lot."] },
    // ⏱️ special orders: a set number by a set time (real minutes); early = full pay, late = SPECIAL.late of it
    special: { perDay: 2, n: [4, 6], mult: 1.8, late: 0.9, fee: 55, mins: [20, 40],
        lines: ["{n} {good} for a bris at the {fam}'. In {m} minutes. A bris does not wait.", "{n} {good} for the {fam}' simcha. In {m} minutes — the guests are already parking.",
            "The {fam} need {n} {good}. In {m} minutes. Don't ask why. They didn't say."] },
    // 🧺 the Friday stall / a seasonal market: neighbours' PRE-ORDERS — a fixed list at a fixed price, collected at her
    //    stall outside her shop (not open shelves: the owner approved it as an order, 2026-11-29)
    stall: { n: 8, pick: 4, mult: 1.6, fee: 20, fridayBefore: 13, seasons: ["purimPrep", "purim", "chanukah", "pesachPrep"],
        names: ["Mrs. Gross", "the Katzes", "Rivky", "Mr. Blum", "the Weisses", "Chaya Sara", "Mrs. Lerner", "the Rosens"] },
    // 🛠️ upgrades (sinks; two presses at the keys): more orders, orders from the other town, a bigger back room
    upgrades: {
        counter: { name: "a second counter", emoji: "🛎️", cost: 1500, blurb: "+1 standing order and +1 special order a day" },
        sign: { name: "a bigger sign", emoji: "🪧", cost: 2000, blurb: "orders from the other town too" },
        stockroom: { name: "a bigger back room", emoji: "📦", cost: 800, blurb: "twice the boxes" },
    },
    lookCost: [0, 300, 900],     // the three looks per kind (look.js › LOOKS): the first is free
};
