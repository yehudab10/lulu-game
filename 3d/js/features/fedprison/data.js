// features/fedprison/data.js — every number, name and line of the federal prison (roadmap 78, ci/fedprison).
// The maths that uses them is rules.js (pure); the place is camp.js; the bus is bus.js; the glue is index.js.

import { restWord } from "../seasons/restword.js";
/** THE SWITCH (`?fedprison=0` turns it off for a page; tests: `&enable=…fedprison`). */
export const SWITCH = { on: true };

/** The parody place: its own name, its own look — never a real prison's. */
export const NAME = { full: "Shlufy Pines Federal Camp", short: "Shlufy Pines", nick: "Club Fed", sign: "SHLUFY PINES\nFEDERAL CAMP" };

/** WHICH CRIMES ARE FEDERAL: substrings of law's charge strings (the same matching as law's own addCharge keys).
 *  Ordinary crimes (speeding, a till, a pickpocket, the kugel fund) keep going to the town jail. `exact` ones match the
 *  whole charge only ("BRIBERY" = finance's official, never "ATTEMPTED BRIBERY (A FIXED TICKET)").
 *  SMUGGLING (coordinator + ci/trade, 2026-12-21): only "SMUGGLING (FEDERAL)" (trade's big load) is federal; a small load
 *  ("UNDECLARED GOODS (CUSTOMS FINE)") and highlife's cheese ("SMUGGLING (UNDECLARED CHEESE)", 2,500) stay a town matter. */
export const FEDERAL = {
    keys: ["SECURITIES FRAUD", "INSIDER TRADING", "MARKET MANIPULATION", "BRIBING A PUBLIC SERVANT", "ARMORED CAR ROBBERY",
        "ARMOURED CAR ROBBERY", "BANK ROBBERY", "BANK HEIST", "CASINO CAGE ROBBERY", "INSURANCE FRAUD", "SMUGGLING (FEDERAL)",
        "CARPET INSPECTOR", "MONEY LAUNDERING", "RACKETEERING", "CUSTOMS FRAUD", "WIRE FRAUD", "COUNTERFEIT"],
    exact: ["BRIBERY"],
};

/** THE SENTENCE in prison days. First time: `base`; each further federal charge on the sheet + each earlier federal
 *  sentence adds `per`; never past `cap`. A played day (SLOTS below) is 28 of them: 84 = three played days. */
export const SENTENCE = { base: 84, per: 28, perCharges: 2, cap: 224 };

/** THE DAY — what's up next, in order. Doing the slot that's up moves the calendar by `days`. Nothing waits on a clock. */
export const SLOTS = [
    { id: "count", days: 2, label: "Stand for the morning count", short: "Morning count", icon: "🧮" },
    { id: "breakfast", days: 3, label: "Breakfast in the mess hall", short: "Breakfast", icon: "🍳" },
    { id: "work", days: 8, label: "Work detail in the laundry", short: "Work detail", icon: "🧺" },
    { id: "yard", days: 4, label: "Yard time — walk a lap", short: "Yard time", icon: "🏃" },
    { id: "dinner", days: 3, label: "Dinner in the mess hall", short: "Dinner", icon: "🍲" },
    { id: "count", days: 2, label: "Stand for the evening count", short: "Evening count", icon: "🧮" },
    { id: "lights", days: 6, label: "Lights out — go to bed", short: "Lights out", icon: "🛏️" },
];
/** Good time: a day with no write-up takes `perDay` days off (said by CO Pinsky at lights out). */
export const GOOD = { perDay: 4 };

/** THE WAYS TO SHORTEN IT — every one a price or a risk, never a coin paid OUT (golden rule 5). `cut` = share of what's
 *  LEFT taken off. Prices climb, chances shrink with each use (golden rule 14 › No hard limits: no "once only"). */
export const SHORTEN = {
    appeal: { sessions: 3, stamps: 5, p: 0.35, pFall: 0.5, cut: 0.30 },          // 📚 the law library: p × pFall^(appeals filed)
    lawyer: { fee: 250, grow: 1.6, p: 0.6, cut: 0.40 },                          // 📞 her lawyer: fee × grow^uses; may fail
    guard: { price: 150, grow: 1.5, cut: 0.25, risk: 0.2, riskGrow: 0.15, caughtDays: 21 },   // 🍖 CO Brisket: risk + riskGrow × uses
    inform: { cut: 0.35 },                                                         // 🕴️ the agent: always works, costs her people
};

/** The commissary (a coin SINK: favours for slice 2's contacts). */
export const COMMISSARY = [
    { id: "ramen", name: "Ramen", icon: "🍜", price: 6 },
    { id: "coffee", name: "Instant coffee", icon: "☕", price: 10 },
    { id: "stamps", name: "Stamps", icon: "✉️", price: 4 },
    { id: "socks", name: "Wool socks", icon: "🧦", price: 5 },
];

/** The people. Inmates wear khaki; the COs grey-blue. (Slice 2 turns the inmates into contacts.) */
export const KHAKI = { Top: "#c9b98c", Bottom: "#a8996c" };
export const CO = { Top: "#5c6f86", Bottom: "#2f3b4a" };
export const INMATES = {
    marty: { name: "Marty Fishbein", trade: "the fund man", emoji: "📈", color: "#2e7d32", hair: "#9e9e9e",
        lines: ["I ran a fund. A very successful fund. On paper. The paper was also mine.",
            "Insider trading is a strong word. I prefer 'early'.",
            "The eggs here are powdered. So were my quarterly results.",
            "You want a tip? Diversify. And never write anything down. That second one I learned late."] },
    yossel: { name: "Yossel the Pen", trade: "the forger", emoji: "🖋️", color: "#6a1b9a", hair: "#3e2723",
        lines: ["I run the library. Books in, books out. Everything signed. Beautifully.",
            "My handwriting got me in here. My handwriting is also how I'll get out. Legally! An appeal. Probably.",
            "A signature is a little drawing of a person's soul. I just draw other people's.",
            "Need a form filled in? I don't do that any more. Mostly."] },
    sal: { name: "Sal Moskowitz", trade: "the family's accountant", emoji: "🧮", color: "#455a64", hair: "#212121",
        lines: ["I kept books for some people. Very good books. Two of each.",
            "The yard's nice. I count the laps. I count everything. Occupational.",
            "Don't ask me who I worked for. I don't remember. I've been told I don't remember.",
            "Here's the thing about numbers, kid: they always add up. People don't."] },
    hershy: { name: "Hershy Tarif", trade: "the customs broker", emoji: "📦", color: "#bf360c", hair: "#5d4037",
        lines: ["Customs broker. Thirty years. Paperwork for every crate in the port. Some crates had TWO sets.",
            "Laundry's not bad. It's like a port: things come in dirty, go out clean, nobody asks.",
            "The trick with a manifest is: nobody reads page four.",
            "I'll be out in a year. The crates will still be there. They're very patient crates."] },
};

/** CONTACTS (slice 2): time beside an inmate — his table at a meal, the laundry beside him, a lap with him, a talk (once a
 *  prison day), a favour from the commissary (worth `gift`) — adds up; at `need` he's a contact for good (📱 Contacts). */
export const BOND = { need: 3, gift: 2 };
export const CONTACT_LINES = {
    marty: { made: "You're alright, Bruck. When we're both out, call me. I hear things. Early things.", card: "The fund man. Met him at Shlufy Pines. He hears things early.", letter: "Out yet? Me neither. When you are — I've got a feeling about something. Call me. — M.F." },
    yossel: { made: "You have nice handwriting. I mean that as a compliment. Professionally. Look me up when you're out.", card: "The forger. Runs the library at Shlufy Pines. Beautiful handwriting.", letter: "Your appeal brief was a joy to read. If you ever need a document… read, I mean. Read. — Y." },
    sal: { made: "You walk like somebody who counts the laps. I like that. Outside, if you need a number looked at — Sal.", card: "The family's accountant. Counted the laps with him at Shlufy Pines.", letter: "Kid. The books balance out here too. Mostly. Call if you need something added up. — Sal" },
    hershy: { made: "You fold a towel like a professional, Bruck. Outside, if a crate ever needs paperwork — Hershy.", card: "The customs broker. Folded towels beside him at Shlufy Pines.", letter: "The port says hello. The crates say nothing. They never do. That's what I like about them. — H.T." },
};

/** Lines, in the game's voice. */
export const LINES = {
    judge: ["This is a FEDERAL matter. The marshals take it from here. 🏛️", "Federal charges, federal time. Next!"],
    bus: ["The marshals' bus. Air conditioning. Leather seats. Bars on the windows.", "Next stop: Shlufy Pines. Last stop: also Shlufy Pines."],
    search: ["*BEEEP* — that's your belt buckle. And your earrings. And… is that a bobby pin? Bin.", "Arms out. *wand goes beep-boop* Okay, you're clean. Welcome to Club Fed.",
        "Shoes off. The tray. No — the OTHER tray. Thank you."],
    welcome: "Shlufy Pines. A real bed, a desk, a window. Don't get used to it. And don't get comfortable.",
    pinsky: ["Count's at the line. Toes on the yellow. Every time.", "Nobody leaves Shlufy Pines early. Except people who leave early.",
        "I've been a CO here nineteen years. The pines are older. Barely."],
    brisket: ["*eats a brisket sandwich* What?", "I'm on mess hall duty. The brisket is mine. Don't look at the brisket.",
        "Paperwork gets lost here all the time. Funny thing, paperwork."],
    agent: ["Agent Feinkuchen. Bureau. I'm here if you ever want to have a conversation. About people.",
        "No pressure. Just a conversation. Names, mostly."],
    locked: ["The gate's locked. It's a federal gate. It takes it personally.", "CO Pinsky shakes his head. \"You're not on the list today.\""],
    cell: ["A real bed. A real blanket. A window on the pines. It's nicer than my room at Ima's. Don't tell Ima.",
        "My desk has a lamp. My desk has a LAMP."],
    count: ["\"…forty-one, forty-two — Bruck. Forty-three.\" Counted.", "\"Bruck, toes on the line. …Good.\" Counted."],
    meal: ["Powdered eggs. Powdered toast. I didn't know you could powder toast.", "Meatloaf Monday. It's Thursday. It's still meatloaf.",
        "A tray, a spork, a mystery. Dinner."],
    work: ["Fold, press, fold. The laundry smells like hot sheets and regret.", "Three hundred towels. I am now a towel expert."],
    // slice 3: other players inside (words only — what they do never changes her day)
    newFace: ["\"New face in the yard — {n}. Be nice, Bruck.\"", "\"Count's going up. Welcome to Pines, {n}.\"", "\"{n}, khakis are in the laundry. Everybody's are.\""],
    lapWith: ["{n}'s walking the lap with me. Two khaki skirts and a lot of razor wire.", "Side by side with {n}. The tower's watching both of us now."],
    lapDone: n => `The lap with ${n}. We talked the whole way. About what? Plans. Nice, legal plans. Mostly.`,
    yard: ["One lap. The pines smell nice. The razor wire does not smell like anything.", "A lap round the yard. Somebody's doing push-ups at me."],
    lights: ["Lights out. The bed is real. The sleep is real. Tomorrow is also real.", "Lights out. The pines whisper. Probably about me."],
    notNow: "That's not what's up right now.",
    goodTime: n => `CO Pinsky: "Clean day, Bruck. ${n} ${+n === 1 ? "day" : "days"} good time."`,
    out: ["Time served. Your things, in a bag. Don't come back.", "That's it, Bruck. Out you go. Your ride's… well, you'll find a ride."],
};

/** The letter at mail call. */
export const MAIL = {
    zeitlin: { from: "Mr. Zeitlin", emoji: "📞", color: "#37474F" },
    ima: { from: "Ima", emoji: "💌", color: "#C2185B",
        lines: ["Bubbeleh. I'm not angry. I'm DISAPPOINTED. Eat something. Love, Ima.", "Your room is exactly as you left it. I cleaned it. It is no longer as you left it. Love, Ima."] },
};

/** 🤫 SCHEMES (slice 4): plotted inside with a contact, paid off OUTSIDE through what exists — each a visible gamble, never a
 *  faucet (golden rule 5; rules.js › simSchemes proves EV ≤ the honest / usual road). Planning itself can go wrong: a CO
 *  overhears → more time + a write-up (the world says no). No plan on Shabbos / Yom Tov.
 *   📈 marty: "early" — at release a letter names a ticker and says UP; a while later ITS news comes (ctx.stocks.move, her world's
 *      tape): he's right 3 times in 4 (`right`), wrong it falls as far; the buy carries stocks' `know` mark, so finance's
 *      Fairness Commission reads her tape (INSIDER TRADING — a federal charge). The honest road (no tip) is the same tape
 *      without the Commission.
 *   🧮 sal: "my cousin's books" — a row at Velvel's shack: her hot money washed at `rate` (Velvel: 60) but each wash an
 *      audit risk that GROWS (risk + riskGrow × washes, ≤ riskMax): caught → that hot money frozen (gone) + a MONEY
 *      LAUNDERING warrant (federal: her next arrest is Shlufy Pines). The books get thin again (`rest` real days a wash): a wash
 *      a week beats Velvel, one after another loses to him. */
export const SCHEMES = {
    overheard: { p: 0.15, days: 10 },
    marty: { icon: "📈", name: "Marty's early tip", move: 0.12, right: 0.75, after: 15 * 60000, fees: 0.018 },
    sal: { icon: "🧮", name: "Sal's cousin's books", rate: 0.8, risk: 0.1, riskGrow: 0.14, riskMax: 0.85, rest: 6, charge: "MONEY LAUNDERING (SAL'S BOOKS)" },
    //   📦 hershy: one manifest for one load of trade's at JFK (trade/data.js › GREEN.ways.manifest: rarely stopped — and then
    //      it's always SMUGGLING (FEDERAL) and a double fine). rules.js › manifestEv: a few coins either way, once a plan.
    hershy: { icon: "📦", name: "Hershy's manifest" },
};
export const SCHEME_LINES = {
    marty: { pitch: "Here's the thing. I still hear things. When you're out, I'll write you a name. Something good's coming for it. I'm usually right. Usually. You buy, you don't buy, I never said anything.",
        deal: "*taps his nose* Early, Bruck. Always early.",
        letter: (name, t) => `Kid. ${name} (${t}). Something good. Soon. Three times out of four I'm right about these. The fourth time I'm in here. Don't write back. — M.F.`,
        news: { up: "had good news. Marty was early. And right.", down: "had bad news. Marty was early. And wrong." } },
    sal: { pitch: "Velvel gives you sixty for every hundred? An insult. My cousin keeps books — real ones, mostly. Eighty. But every time you use him, the books get a little thicker, and thick books get audited. Leave them alone a week, they get thin again. Your call.",
        deal: "*writes a number on his palm, then licks it off* You never saw that.",
        row: (n, back, risk) => `🧮 Sal's cousin's books (${n} → ${back}, caught ${Math.round(risk * 100)} times in 100)`,
        ok: ["Sal's cousin called. The books are open. *counts* Eighty for every hundred. Don't tell anybody I'm this nice.", "Sal's books. Clean as a whistle. A whistle somebody else blew."],
        caught: "Bad news. Sal's cousin got audited. The money's frozen — gone. And there's paper on you now, kid. Money laundering. Federal.",
        cold: "*Sal shakes his head* You named a guy to the agent. I don't do business with people who name guys." },
    hershy: { pitch: "You ever bring anything home from a trip? Dishes? Halva? I write you a manifest. One load. Four pages. Page one is beautiful. Nobody ever got to page four. If somebody does get to page four… don't have been there.",
        deal: "*writes on a paper towel, very small* It'll be in your mailbox. Fold it in thirds. Customs loves thirds.",
        letter: "Bruck. It's in the envelope. One load, JFK, the customs desk. Hand it over with a sigh. Everybody with real paperwork sighs. — H.T." },
    get notShabbos() { return restWord("Not today, Bruck. Shabbos. We talk business after havdalah. I'm a crook, I'm not an animal."); },
    overheard: "*CO Pinsky leans in* Planning something, ladies and gentlemen? A write-up and {d} more days. Enjoy the laundry.",
    planned: "That's planned already. Now we wait. Patience is a federal skill.",
};
