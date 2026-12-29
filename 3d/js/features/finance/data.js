// features/finance/data.js — every number + line of 💹 THE CAREERS AND THE CROOKED SIDE OF GELT STREET (roadmap 74 D,
// ci/finance; plan 3d/docs/next/ci-finance.md). PURE: no ctx, no three — scripts/tests3d/financerules.js imports it in Node.
//
// THE LINES (not negotiable): parody names only — no real company, exchange, index, regulator, fund or person; in-game coins
// only, and the characters SAY it's not advice; every client, mark and case is an NPC; no child is a client, a mark or part
// of a scheme (no child's account, no school fund); nothing holy is a prop, a front or a target (no charity / shul /
// yeshiva fund); cartoon; no real-world politics; made-up paperwork.

export const ID = "finance";
/** The switches, one per landing: on (the feature) · broker (the retail desk + its licence) · trader · analyst · fund ·
 *  regulator · crook (the crooked side) · links (the connections). `?finance=0|1`; a test page only with `&enable=…finance…`. */
export const SWITCH = { on: true, broker: true, trader: true, analyst: true, fund: true, regulator: true, crook: true, links: true, boiler: true };

export const DAY = 86400000;

/** The names (ONE place: agreed with ci/wallst + ci/stocks — change them here and every line follows). */
export const NAMES = {
    street: "Gelt Street",
    firm: "Nickel & Dime Brokerage", firmShort: "Nickel & Dime",
    basket: "the Cholent Fund", bonds: "Kugel Savings Bonds",
};

/** Where the desk stands until ci/wallst's brokerage room exists (`ctx.wallst.room("brokerage")`): the bank lobby's free
 *  front-right corner (heist's room "bank": back wall z −5, the open side z +5, the exit door on the left wall).
 *  desk = the table's centre; her = her chair; client = the client's chair; door = where a client walks in from. */
export const STANDIN = {
    room: "bank",
    desk: { x: 5.9, z: 1.7, ry: Math.PI / 2 },
    her: { x: 5.1, z: 1.7, ry: Math.PI / 2 },
    client: { x: 6.7, z: 1.7, ry: -Math.PI / 2 },
    host: { x: 7.1, z: 0.6, ry: -Math.PI / 2 },
    door: { x: -6.9, z: 2.8 },
};

/** ci/wallst's rooms on Gelt Street (ctx.wallst.room(key) → the interior id; room-local metres, the door at z = −D/2): which
 *  jobs have their desk in which room + the desk's spot map there (a free corner: never on wallst's own desks / hots).
 *  Used when ctx.wallst is on (and enabled); otherwise every job is at the STANDIN desk in the bank lobby. */
export const WROOMS = {
    broker: { jobs: ["broker", "trader", "analyst"], host: "feivish",
        S: { desk: { x: 3.3, z: -1.1, ry: Math.PI / 2 }, her: { x: 2.5, z: -1.1, ry: Math.PI / 2 }, client: { x: 4.1, z: -1.1, ry: -Math.PI / 2 }, host: { x: 4.75, z: -0.25, ry: -Math.PI / 2 }, door: { x: 0, z: -3.9 } } },
    fundFloor: { jobs: ["fund"], host: "kessler",
        S: { desk: { x: -3.0, z: 3.3, ry: Math.PI / 2 }, her: { x: -3.8, z: 3.3, ry: Math.PI / 2 }, client: { x: -2.2, z: 3.3, ry: -Math.PI / 2 }, host: { x: -1.5, z: 2.2, ry: -Math.PI / 2 }, door: { x: 0, z: -5.3 } } },
    regulator: { jobs: ["regulator"], host: "gittel",
        S: { desk: { x: -2.6, z: -1.0, ry: Math.PI / 2 }, her: { x: -3.4, z: -1.0, ry: Math.PI / 2 }, client: { x: -1.8, z: -1.0, ry: -Math.PI / 2 }, host: { x: -1.2, z: -2.1, ry: -Math.PI / 2 }, door: { x: 0, z: -3.9 } } },
};
/** Who sits behind each desk (by the hour, HOST.open). */
export const HOSTS = {
    feivish: { name: "Mr. Feivish", colors: { Top: "#1E3A5F", Bottom: "#263238", Hair: "#9E9E9E" }, model: "npcMan" },
    kessler: { name: "Mr. Kessler", colors: { Top: "#3E2723", Bottom: "#212121", Hair: "#BDBDBD" }, model: "npcMan" },
    gittel: { name: "Inspector Gittel", colors: { Top: "#B71C1C", Bottom: "#37474F", Hair: "#5D4037" }, model: "npcWoman" },
};

/** Pay a shift by rank (inside careers' CAREER_DAY, 500 a real day for ALL careers): the commission. */
export const PAY = {
    broker: [[50, 70], [70, 95], [90, 120], [115, 150], [150, 200]],
    trader: [[55, 75], [75, 100], [95, 125], [120, 160], [155, 210]],
    analyst: [[50, 70], [70, 95], [90, 125], [120, 160], [150, 205]],
};

/** THE LICENCE: a fee (a sink, never refunded), one sitting a real day; passed = a mock client handled well. */
export const LICENCE = { fee: 120 };
/** (ci/limits — the re-audit) After two flops inside an hour the person says "sleep on it" — and names the way round: a
 *  sitting right now, after hours, for `mul` × the fee (the audition, which has no fee: `audition` — his nephew's notes
 *  and a coffee). A price, a sink; never a wall. */
export const AGAIN = { mul: 2, audition: 50,
    ask: n => `…Or — if you can't wait — I stay late. A private sitting, now. ${n} coins. The overtime's mine.`,
    row: n => `🕯️ Sit it now, after hours · ${n} coins`, sleep: "I'll sleep on it",
    broke: n => `${n} coins, after hours. You don't have it. Sleep is free — try that.` };

/** The products on the order ticket (WHAT). `risk` 0 (slow + safe) … 3 (a coin toss). */
export const WHAT = {
    bonds:  { id: "bonds",  icon: "🏦", t: "Kugel Savings Bonds", short: "BONDS", note: "slow, safe, boring", risk: 0 },
    basket: { id: "basket", icon: "🍲", t: "the Cholent Fund", short: "CHOLENT FUND", note: "a bit of everything", risk: 1 },
    stock:  { id: "stock",  icon: "📈", t: "one company", short: "ONE STOCK", note: "one company's shares", risk: 2 },
    hot:    { id: "hot",    icon: "🎢", t: "the hot one on KVETCH", short: "THE HOT ONE", note: "everyone's talking", risk: 3 },
};
/** HOW MUCH of what they brought. */
export const SIZE = {
    little: { id: "little", icon: "🤏", t: "A little", pct: 15 },
    half:   { id: "half",   icon: "✋", t: "About half", pct: 50 },
    all:    { id: "all",    icon: "💰", t: "All of it", pct: 100 },
};
/** The one question she may ask before she fills the ticket (the clock is running). */
export const ASK = {
    when:  "⏳ When do you need it back?",
    drop:  "😬 What if it drops by half?",
    why:   "💭 Why now?",
};

/** THE CLIENTS (all NPCs; a grown-up's own money, never a child's). A client: { id, name, cast (woman / man / bubbe),
 *  colors, min (the broker's rank), brings (what they set down), hi (their opening), asks (an answer per question —
 *  the one that tells her what they NEED carries `key`), fit { what: { id: q }, size: { id: q } } (q = well / okay / bad),
 *  say { well, okay, bad } (how they take the ticket), rank (who you'd meet: 1 trainee … 5 partner) }. */
export const CLIENTS = [
    { id: "yanky", name: "Yanky", cast: "man", colors: { Top: "#90CAF9", Bottom: "#263238" }, min: 1,
      brings: "an envelope, very flat", hi: "Hi. Hello. I've never done this. It's my wedding money. I don't want to lose it. Is that a thing people say?",
      asks: { when: ["March. The hall wants a deposit in March.", "key"], drop: ["Then there's no wedding? Then I faint. Right here. On your carpet.", "key"], why: ["My cousin says money should 'work'. Mine should sit. Quietly."] },
      fit: { what: { bonds: "well", basket: "okay", stock: "bad", hot: "bad" }, size: { little: "well", half: "okay", all: "bad" } },
      say: { well: "Bonds. A little. And the rest stays where it is? I can breathe. I'm breathing.", okay: "Okay. Okay okay. I'll check it every hour. Every hour.", bad: "ALL of it? On THAT? (He takes the envelope back. Slowly. Like it's a bird.)" } },
    { id: "shloimy", name: "Shloimy", cast: "man", colors: { Top: "#FFB300", Bottom: "#3E2723" }, min: 1,
      brings: "his phone, open to KVETCH", hi: "I know what I want. Everybody on KVETCH says the hot one goes up. All of it. Today. I did the research. I read four posts.",
      asks: { when: ["Never. I'm in it for the long run. Till Thursday.", "key"], drop: ["It won't. And if it does, I'll buy MORE. That's called a strategy.", "key"], why: ["Because it's going UP. Did you not read the posts?"] },
      fit: { what: { bonds: "okay", basket: "well", stock: "okay", hot: "bad" }, size: { little: "okay", half: "well", all: "bad" } },
      say: { well: "Half in the cholent… fine. You sound like my father. My father has a boat.", okay: "Hm. Boring. But okay. I'll tell KVETCH I'm 'diversified'.", bad: "YES. All of it! (Somebody at the next table quietly moves his chair away.)" } },
    { id: "raizy", name: "Bubbe Raizy", cast: "bubbe", colors: { Top: "#8D6E63", Bottom: "#4E342E", Hair: "#CFD8DC" }, min: 1,
      brings: "a cookie tin. It is not cookies", hi: "Under the mattress since 1971. My back says it's time. I want it to grow a little. Not a lot. A lot is how you lose.",
      asks: { when: ["When I need it. At my age, that's a short story or a long one.", "key"], drop: ["Then I'll put the tin back. And I'll know where you live, mammele.", "key"], why: ["The mattress is lumpy. And the rate at the bank is a joke. The teller laughed."] },
      fit: { what: { bonds: "well", basket: "well", stock: "bad", hot: "bad" }, size: { little: "okay", half: "well", all: "bad" } },
      say: { well: "Half. Safe. The rest in the tin. You're a good girl. Take a sucking candy.", okay: "Fine. But I'm keeping the tin. The tin is mine.", bad: "On WHAT? (She closes the tin. It goes click. It is the loudest click in the bank.)" } },
    { id: "pinter", name: "Mr. Pinter", cast: "man", colors: { Top: "#78909C", Bottom: "#37474F", Hair: "#ECEFF1" }, min: 2,
      brings: "a folder with tabs", hi: "Retired. Forty years at the post office. I want something steady. I don't need to get rich. I need to get bored.",
      asks: { when: ["A bit every month. For the Thursday-night fish.", "key"], drop: ["Then I'd have to un-retire. I'd rather not. I like Tuesdays now.", "key"], why: ["My daughter says I should 'do something' with it. So: this is something."] },
      fit: { what: { bonds: "well", basket: "okay", stock: "bad", hot: "bad" }, size: { little: "okay", half: "well", all: "okay" } },
      say: { well: "Bonds. Half. Steady. Bored. Perfect. I'll put it in the folder. Tab C.", okay: "Fine. I'll check it with the fish.", bad: "Mm. No. (He closes the folder. All the tabs at once.)" } },
    { id: "feldmans", name: "the Feldmans", cast: "woman", colors: { Top: "#AD1457", Bottom: "#37474F" }, min: 2,
      brings: "a spreadsheet, printed, laminated", hi: "We're thirty. We both work. We want this to grow for a long time. We read one book. It was long.",
      asks: { when: ["Twenty-five years. Thirty. We're patient people. Ask our landlord.", "key"], drop: ["We'd wait. That's what the book said. Chapter nine.", "key"], why: ["Our rent went up again. Something has to go up for US."] },
      fit: { what: { bonds: "okay", basket: "well", stock: "okay", hot: "bad" }, size: { little: "okay", half: "okay", all: "well" } },
      say: { well: "The Cholent Fund, all of it, and leave it alone for thirty years. That's chapter nine!", okay: "Okay. We'll add it to the spreadsheet. In green.", bad: "The hot one? (They look at each other. The spreadsheet does not have a row for this.)" } },
    { id: "mendy", name: "Mendy", cast: "man", colors: { Top: "#43A047", Bottom: "#212121" }, min: 3,
      brings: "his bowling-alley winnings in a sock", hi: "Found money! I won it at the lanes. I want to gamble it. I mean invest it. I mean — gamble it.",
      asks: { when: ["Whenever. It's sock money. Sock money is free money.", "key"], drop: ["Then I bowl again. Honestly, same thing.", "key"], why: ["It's burning a hole in my sock."] },
      fit: { what: { bonds: "bad", basket: "okay", stock: "well", hot: "okay" }, size: { little: "okay", half: "well", all: "okay" } },
      say: { well: "Half on one company I actually understand? Look at me. A grown-up. With a sock.", okay: "Fine! It's sock money. Whatever happens, happens.", bad: "Bonds?! For SOCK money? (He takes his sock and goes back to the lanes.)" } },
];

/** THE DESK'S PEOPLE (until ci/wallst's brokerage has its own): Mr. Feivish, the branch's broker, by the hour. */
export const HOST = { name: "Mr. Feivish", job: "the broker", colors: { Top: "#1E3A5F", Bottom: "#263238", Hair: "#9E9E9E" }, open: [9, 17] };

/** Everything people say. */
export const L = {
    desk: "📈 Ask at the investment desk",
    deskShut: "A card on the desk: BACK MONDAY AT 9. THE MARKET IS ALSO BACK MONDAY AT 9.",
    deskNight: "A card on the desk: CLOSED. THE MARKET IS CLOSED. GO HOME. (signed) FEIVISH.",
    greet: "Nickel & Dime, at your service. Coins only, play money only, and nothing I say is advice. I say that a lot. It's on my mug.",
    greetBroker: rk => `Ah, ${rk}! Your chair's warm. I warmed it. The clients are on their way.`,
    chat: [
        "The market goes up, the market goes down. Mostly it goes to lunch.",
        "Rule one: don't put all your eggs in one basket. Rule two: don't put your basket on KVETCH.",
        "Fifty years at this desk. I've seen it all. Mostly I've seen people check their phones.",
        "Not advice! Never advice. I'm a man at a desk. With a mug.",
    ],
    row: "💼 Ask about being a broker",
    rowHeld: r => `💼 My broker job (${r})`,
    needLicence: "To sit in this chair you need the license. The exam's right here: one pretend client, and I watch. 120 coins a try.",
    examRow: fee => `📜 Take the license exam (${fee} 💰)`,
    examTomorrow: "Twice in an hour? Come back when you've slept on it. I'll still be here. With the mug.",
    examBroke: fee => `The exam is ${fee} coins. The exam does not take IOUs. I asked.`,
    examHi: "Okay. I'm the client. Pretend I'm a nervous man with an envelope. (He holds up an envelope. It's his lunch.)",
    examPass: "Licensed! Welcome to Nickel & Dime. You get the chair. The mug is mine.",
    examFail: "Mm. A real client would have walked. Come back tomorrow. Bring a better ear.",
    ownChair: "You're the broker. Sit. The clients come to you.",
    nothingToday: "No clients today. The market is resting. Rest with it.",
    listen: (c, b) => `${c.name} sits down and sets down ${b}.`,
    askWhich: "One question before you fill the ticket. Make it count.",
    askSkip: "📝 Skip it — straight to the ticket",
    whatAsk: "The ticket. WHAT goes in it?",
    sizeAsk: "And HOW MUCH of it?",
    sign: "Sign the ticket",
    notNow: "Not now",
    commission: "(the commission goes on the ticket. Small. In pencil.)",
    early: "Going? Okay. I'll take the next one. I always take the next one.",
};

/** The broker role's ranks (the careers engine's five). */
export const RANKS_BROKER = ["Trainee", "Broker", "Senior broker", "Branch manager", "Partner"];

// ── LANDING 2: THE TRADER (the floor) + THE ANALYST (research) ──

/** The floor badge: a price at the desk (rule 14: the world's no is a price) — the trader's way in. A sink. */
export const BADGE = { fee: 200 };
/** THE TAPE a trader reads on a shift: the price ticks every `tick` s around the REAL quote (ctx.stocks.quote) — a shift's
 *  own little wiggle (seeded by the shift; it never runs ahead of the real tape, so nothing here tells her tomorrow);
 *  `swing` = how far it wanders (a fraction), `ticks` = how long the order waits for her shout. */
export const TAPE = { tick: 0.34, swing: 0.018, ticks: 40, best: 0.34 };
/** The desk's orders (who calls them: Hershel on the phone). side buy/sell, n shares, the limit from the quote (±%). */
export const ORDERS = [
    { id: "o_buy",  side: "buy",  n: 300, lim: -0.004, who: "Hershel (on the phone)", say: (t, n, p) => `Buy ${n} ${t}. Under ${p}. Not a penny over. GO when it's under!` },
    { id: "o_sell", side: "sell", n: 200, lim: 0.004,  who: "Hershel (on the phone)", say: (t, n, p) => `Sell ${n} ${t}. Over ${p}. Wait for it… wait for it…` },
    { id: "o_big",  side: "buy",  n: 900, lim: -0.008, who: "Hershel (on the phone)", min: 2, say: (t, n, p) => `Big one. Buy ${n} ${t} under ${p}. Shout it loud, the whole floor's listening.` },
    { id: "o_dump", side: "sell", n: 600, lim: 0.008,  who: "Hershel (on the phone)", min: 3, say: (t, n, p) => `Client wants out. Sell ${n} ${t} over ${p}. Don't sell at the bottom. I'll cry.` },
];
/** The fallback listing (when ci/stocks isn't there): the same tickers' shape, a flat price. */
export const FALLBACK = [
    { t: "ASFALT", co: "paving", short: "Feldstein Paving", mark: "🚧", p: 17 },
    { t: "STICKR", co: "aba", short: "Gold Star", mark: "⭐", p: 24 },
    { t: "KUMQAT", co: "kumquat", short: "Kumquat", mark: "🍊", p: 120 },
];
export const RANKS_TRADER = ["Runner", "Clerk", "Trader", "Specialist", "Head of the floor"];
export const RANKS_ANALYST = ["Junior analyst", "Analyst", "Senior analyst", "Head of research", "Partner"];

/** THE ANALYST: a company the game really has (ctx.corp's books) → BUY / HOLD / SELL. `RATE` = the books' honest reading
 *  (rules.js › fairRating: the margin, the trend, the reputation); the tape judges the call later (after `judgeDays`
 *  played days: BUY right if it rose ≥ `move`, SELL right if it fell ≥ `move`, HOLD right if it stayed within `hold`). */
export const RATE = { buy: 0.35, sell: -0.15, judgeDays: 2, move: 0.01, hold: 0.03 };
/** Who she can ask at the company (one question, like the broker's): the person + the line (a hint by the books). */
export const VISIT = {
    aba: { who: "Rivky, the biller", cast: "woman", colors: { Top: "#8E24AA", Bottom: "#37474F" } },
    nebech: { who: "Mr. Plotkin, Nebech Mutual", cast: "man", colors: { Top: "#26A69A", Bottom: "#263238" } },
    shtark: { who: "Mrs. Shtark's assistant", cast: "woman", colors: { Top: "#6D4C41", Bottom: "#37474F" } },
    paving: { who: "Feldstein Jr.", cast: "man", colors: { Top: "#F57C00", Bottom: "#3E2723" } },
    kumquat: { who: "Tova from Kumquat", cast: "woman", colors: { Top: "#FB8C00", Bottom: "#263238" } },
};
export const L2 = {
    badgeNeed: fee => `To work on the trading floor you need a badge. It costs ${fee}. The badge is plastic. The ${fee} is not.`,
    badgeRow: fee => `🪪 Buy a floor badge (${fee} 💰)`,
    badgeBroke: fee => `${fee} coins. The badge office doesn't do layaway. It barely does badges.`,
    badgeGot: "Badge on. You're a Runner. You run. Mostly with coffee. Sometimes with orders.",
    traderRow: "📣 Ask about the trading floor",
    traderHeld: r => `📣 My floor job (${r})`,
    tapeHint: "✋ SHOUT when the price is right",
    shoutWell: ["SOLD! Right at the good number. The floor nods. The floor never nods.", "FILLED! Hershel says 'nice'. Hershel never says 'nice'.", "Done! The best price all morning. Somebody claps. It's you. Stop."],
    shoutOkay: ["Filled. Not the best price, not the worst. Hershel says 'eh'.", "Done. A little late. The price was fine. Fine is fine."],
    shoutBad: ["Too early! That's the WRONG side of the number. Hershel makes a noise like a kettle.", "Over the limit! The client will call. The client will call Hershel. Hershel will call you."],
    missed: ["Missed it. The price ran away. Hershel sighs into the phone for a long time.", "Nothing? The bell for lunch went before you did."],
    closingBell: "🔔 The closing bell. The floor goes quiet. Then everybody shouts about the closing bell.",
    analystRow: "🔍 Ask about research",
    analystHeld: r => `🔍 My research job (${r})`,
    analystNeed: "Research? Show me you can read a company. Here's one. Read it. Tell me: buy, hold or sell.",
    analystHired: "That's a real report! You're hired. Junior analyst. The junior part is the chair.",
    analystNot: "Mm. The books say otherwise. Read the books, not the brochure. Tomorrow?",
    analystTomorrow: "Two binders misread in an hour. Go sleep on it. The books will still say what they say.",
    booksHead: t => `THE BOOKS · ${t}`,
    askVisit: who => `One question for ${who}. What do you ask?`,
    visitQs: ["📦 How's business really?", "💸 Where does the money go?", "😬 Anything I should worry about?"],
    rateAsk: "Your call. In ink. With your name on it.",
    rates: { buy: "📈 BUY", hold: "🤝 HOLD", sell: "📉 SELL" },
    rateWell: "That's what the books say. Filed. In ink. Your name on top.",
    rateOkay: "Defensible. Mushy, but defensible. Filed.",
    rateBad: "Did we read the same books? (He reads them again. Out loud. Slowly.)",
    judgedRight: (co, r) => `You said ${r} on ${co}, and you were RIGHT. The boss pretends he knew.`,
    judgedWrong: (co, r) => `You said ${r} on ${co}, and you were wrong. The price had other plans. It always has other plans.`,
};

// ── LANDING 3: THE FUND (from junior to running one) — NPC investors' money only, never a coin of hers or a player's ──

export const RANKS_FUND = ["Junior", "Associate", "Portfolio manager", "Partner", "Founder"];
/** How she gets in (rule 14: a person or a price): the boss takes anyone with rank ≥ `rank` at the broker / trader / analyst
 *  desk — or she buys a seat at the table for `seat` coins (a sink). */
export const FUND_IN = { rank: 3, seat: 900 };
/** The fund's paper (NPC money): it starts at `aum`; its NAV follows the REAL tape (ctx.stocks.quote) of what she holds.
 *  `redeem` = the NAV below this × its high mark and an investor wants out; a "quarter" is `quarter` real days. */
export const FUND = { aum: 50000, nav: 100, redeem: 0.96, quarter: 7, inflow: 4000, outflow: 6000, bonusFrom: 0.03, bonusPer: 600, bonusMax: 60 };
/** The fund's NPC investors (grown-ups with their own money; never a charity, a shul, a school or a child's account). */
export const INVESTORS = [
    { id: "kessler", name: "Mr. Kessler's brother-in-law", cast: "man", colors: { Top: "#5D4037", Bottom: "#263238" } },
    { id: "dentist", name: "Dr. Fink, a dentist", cast: "man", colors: { Top: "#ECEFF1", Bottom: "#37474F" } },
    { id: "widow", name: "Mrs. Applebaum", cast: "bubbe", colors: { Top: "#7B1FA2", Bottom: "#4E342E", Hair: "#CFD8DC" } },
    { id: "landlord", name: "Mr. Grunwald, a landlord", cast: "man", colors: { Top: "#455A64", Bottom: "#212121" } },
    { id: "caterer", name: "Mrs. Lefkowitz, a caterer", cast: "woman", colors: { Top: "#C2185B", Bottom: "#37474F" } },
];
export const FUND_NAME = { boss: "Mr. Kessler", fund: "Chutzpah Capital", mine: "Lulu Kapital" };
export const L3 = {
    fundRow: "🏦 Ask about the fund",
    fundHeld: r => `🏦 My fund job (${r})`,
    fundNeed: (rk, seat) => `Mr. Kessler takes people who've done the work: rank ${rk} at the broker's desk, the floor or research. Or — you buy a seat at the table. ${seat} coins. The seat is very nice. It reclines.`,
    fundSeat: seat => `💺 Buy a seat at the table (${seat} 💰)`,
    fundBroke: seat => `${seat} coins. The seat doesn't recline for less.`,
    fundHired: "Welcome to Chutzpah Capital. You're a Junior. Juniors fetch the coffee and the alpha. Mostly the coffee.",
    fundNot: "Not yet. Do the work, or buy the seat. Mr. Kessler doesn't do 'maybe'. He does 'alpha'.",
    meetAsk: (boss, nav) => `${boss}: "One share of our fund is worth ${nav}. I want ALPHA. That means: beat everybody else. Where do we put the money this week?"`,
    meetOpts: { pick: (s, t) => `📈 More ${s} (${t}) — the books are good`, spread: "🧺 Spread it around", hot: "🎢 All in on the hot one" },
    meetSay: { well: "The books back it. Fine. That's not alpha, that's homework. I'll take homework.", okay: "Spread around. Safe. Boring. Alpha is never boring. But okay.", bad: "ALL IN? (He likes it. That's the worrying part.)" },
    redeemHi: (who, nav) => `${who} sits down. "One share is down to ${nav}. I'd like my money back, please. All of it. By Monday."`,
    redeemOpts: ["💸 Pay him out — and say sorry", "🗣️ 'Stay. It's a dip. Here's why.'", "🙈 'The money's… tied up.'"],
    redeemSay: ["A sorry AND a check? Nobody does both. I might come back.", "A dip. Okay. I'll give it till Pesach. Then I'm a different man.", "Tied UP? Money doesn't have arms. (He leaves. He tells everyone at kiddush. No — at the bakery.)"],
    pitchHi: who => `${who} sits down. "I hear you're the fund to be in. Convince me."`,
    pitchOpts: ["📊 The real numbers — the ups AND the downs", "📈 Just the good months", "💎 'We never lose. Ever.'"],
    pitchSay: ["Downs too? Honest! I'm in. A little. Honesty gets a little.", "Nice months. Where's March? …Fine. I'm in. Less.", "Never? (He's in. All of it. That's a lot of money to never lose.)"],
    letterHead: "DEAR INVESTORS",
    letterAsk: nav => `Time to write to the people who gave us their money. A share began at 100; now it's ${nav}. How does the letter start?`,
    letterUp: ["📊 'We were up. Here's why, and here's what could go wrong.'", "🎉 'Another great quarter, as always.'", "🚀 'We're up 40 %.' (we're not)"],
    letterDown: ["📊 'We were down. Here's why, and what we're doing.'", "🌧️ 'A tough quarter for everyone.'", "🚀 'We're up 40 %.' (we're not)"],
    bonusSay: (n, pct) => `Mr. Kessler slides an envelope across. "Up ${pct} % since the last letter, and you said so plainly. ${n} coins. Don't frame it." (Worked a lot today? Then you get less of it.)`,
    letterSay: ["Honest. Mr. Kessler reads it twice. 'Clear,' he says. That's his highest word.", "Mush. Nobody will complain. Nobody will read it either.", "(He reads it. He goes pale. Then he goes quiet. That's worse.)"],
    runIt: "Your name is on the door now. The boss is you. The coffee is still you.",
    notAdvice: "PLAY MONEY · MADE-UP PEOPLE · NOT ADVICE",
};

// ── LANDING 4: THE REGULATOR — the parody agency's investigator (her cases are NPC cases, never another player) ──

export const AGENCY = { name: "the Fairness Commission", short: "Fairness Commission", abbr: "FC", boss: "Inspector Gittel" };
export const RANKS_REG = ["Clerk", "Investigator", "Senior investigator", "Chief of enforcement", "Commissioner"];
/** The exam: one played case (a pattern on a tape); one sitting a real day, a fee (a sink). */
export const REG_EXAM = { fee: 80 };
/** THE PATTERNS a case can hide (each an NPC's trades on a real ticker). `rows` = the tape's lines (one of them is it). */
export const PATTERNS = {
    insider: { what: "bought the day BEFORE the news", news: (s) => `NEWS: ${s} wins a big contract`, tell: "bought big the afternoon before the news" },
    pump:    { what: "talked it up on KVETCH, then sold", news: (s) => `KVETCH: "${s} to the MOON 🚀" (posted 9:02)`, tell: "posted at 9:02, sold everything at 9:40" },
    churn:   { what: "traded a quiet client's account nine times", news: () => "A retired client's account: 9 trades in 2 days", tell: "nine trades, nine commissions, one client" },
    front:   { what: "bought minutes before his client's big order", news: (s) => `A client's big order: 5,000 ${s} at 11:15`, tell: "bought at 11:12, three minutes before the client" },
    clean:   { what: "nothing — it was just a busy day", news: (s) => `A quiet day for ${s}`, tell: "" },
};
/** NPC suspects (made-up grown-ups; a case never names a player). */
export const SUSPECTS = [
    { id: "pinny", name: "Pinny Gold, a trader", cast: "man", colors: { Top: "#1565C0", Bottom: "#212121" } },
    { id: "bracha", name: "Bracha Stern, a broker", cast: "woman", colors: { Top: "#00897B", Bottom: "#37474F" } },
    { id: "zalman", name: "Zalman Fried, a 'consultant'", cast: "man", colors: { Top: "#6D4C41", Bottom: "#212121" } },
    { id: "chaya", name: "Chaya Roth, an office manager", cast: "woman", colors: { Top: "#AD1457", Bottom: "#263238" } },
    { id: "yossel", name: "Yossel 'the Rocket' Katz", cast: "man", colors: { Top: "#F9A825", Bottom: "#212121" } },
];
export const L4 = {
    regRow: "🕵️ Ask about the Fairness Commission",
    regHeld: r => `🕵️ My FC job (${r})`,
    regNeed: fee => `Inspector Gittel looks up from a stack of files. "You want to be an investigator? Here's a list of trades. Tell me who cheated, if anybody did. ${fee} coins a try."`,
    regExamRow: fee => `🔎 Take the exam (${fee} 💰)`,
    regBroke: fee => `${fee} coins. Even the Office has a fee. Especially the Office.`,
    regTomorrow: "Two misses in an hour. Rest your eyes. The cheaters will still be there. They always are.",
    regPass: "You found it! Welcome to the Fairness Commission. You're a Clerk. Here is your magnifying glass. It's decorative.",
    regFail: "Mm. That one got away. They do that. Come back tomorrow with sharper eyes.",
    tapeHead: "CASE FILE",
    findAsk: "Which line is the cheating?",
    nothing: "🤷 None of them. Nobody cheated",
    foundWell: "THAT's the one. Gittel circles it in red. Gittel loves a red circle.",
    foundClean: "Right, nobody cheated. Gittel closes the file. Gently.",
    foundWrong: "That one? That's a man buying lunch money's worth of pizza stock. Gittel sighs.",
    missed: "Nobody cheated? Look again: line {k}. Gittel circles it. In a red you can hear.",
    knockHi: who => `The knock. ${who} opens the door. "Can I help you? I'm very busy. With legal things."`,
    knockAsk: "What do you do?",
    knockOpts: ["📜 Serve the subpoena", "🗣️ A warning, this time", "🚪 Say sorry, wrong door"],
    knockSay: ["(He reads it. He reads it again. He sits down on his own doorstep.) …I'd like to call my lawyer. And my mother.", "A warning. Okay. (He closes the door. You hear him delete an app.)", "Wrong door. (He closes it fast. Too fast. You hear a shredder start.)"],
    knockClean: ["🙂 'Just checking in. Have a nice day.'", "📜 Serve a subpoena anyway", "🚪 Leave quietly"],
    knockCleanSay: ["Checking in? …Okay. Have a nice day too. (He looks relieved and confused. Mostly confused.)", "For WHAT? (His lawyer calls Gittel. Gittel calls you. It's a long call.)", "(You leave. He watches you go. Then he goes back to his pizza.)"],
};

// ── LANDING 5: THE CROOKED SIDE (golden rule 5 › Corruption may pay: a gamble, never a faucet) ──
// ONE risk ledger (rules.js › heatOn / oddsOf / take): every take adds heat to ITS play; the chance this take is found =
// base + heat × step (capped at max); heat fades a point a played day. Found = a clawback ≥ max(min, claw × everything
// taken through that play in `window` days) + the play's consequence (a strike, law's charge, a floor ban, page one).
// Every pay is "some" — sized against an honest shift (careers' band, ~100) — and paid THROUGH careers' cap (payCareer).
// financerules runs 20,000 takes a play: greedy loses, careful makes "some", never a faucet.
export const CROOK = {
    fade: 1, step: 0.05, max: 0.85, claw: 1.6, min: 60, window: 30,
    plays: {
        churn:   { pay: 30, heat: 3, base: 0.10, role: "broker", strike: 2, found: "daughter", charge: "SECURITIES FRAUD" },
        front:   { pay: 45, heat: 4, base: 0.12, role: "broker", strike: 3, found: "compliance", charge: "SECURITIES FRAUD" },
        pump:    { pay: 55, heat: 5, base: 0.14, role: "trader", strike: 2, found: "shmooze", charge: "MARKET MANIPULATION", ban: 7 },
        insider: { pay: 60, heat: 5, base: 0.15, role: "analyst", strike: 2, found: "commission", charge: "INSIDER TRADING", ban: 7 },
        envelope:{ pay: 50, heat: 4, base: 0.12, role: "regulator", strike: 3, found: "review", charge: "BRIBERY" },
        wash:    { pay: 0, heat: 6, base: 0.16, role: "fund", strike: 3, found: "bureau", charge: "RACKETEERING (CARTOON)", rate: 0.7 },
        ponzi:   { pay: 70, heat: 6, base: 0.10, role: "fund", strike: 3, found: "chained", charge: "SECURITIES FRAUD" },
        boiler:  { pay: 40, heat: 4, base: 0.12, role: "broker", strike: 2, found: "wire", charge: "SECURITIES FRAUD" },
    },
    /** THE PONZI always ends: after n skims, the chance THIS shift is the one the new money runs out = end0 + endStep × n. */
    ponzi: { end0: 0.15, endStep: 0.15, fine: 100, windDown: 0.5 },
    /** A real trade on a ticker she has a fresh `know` mark on (ctx.stocks): the Commission's pattern check on her tape. */
    tape: { edge: 0.06, minClaw: 60 },
    /** Mr. Shmeer, a crooked investigator who can lose a file — for a price, and it can go wrong (BRIBERY on top). */
    shmeer: { price: 80, odds: 0.5, perHeat: 0.03 },
    /** Mr. Lichtig's word past the floor ban: a price that climbs with every try, odds that fall — fails = BRIBERY + a longer ban. */
    lawyer: { price: 150, climb: 60, odds: 0.55, perTry: 0.1, more: 7 },
    /** Ranks a play is offered from (the world offers it to someone who's in a position to). */
    from: { churn: 2, front: 2, pump: 2, insider: 1, envelope: 1, wash: 1, ponzi: 4, boiler: 1 },
};
/** Who finds it out, and what they say (golden rule 14: a person says it). */
export const FOUND = {
    wire:       { who: "Tuvia from the next desk (he's wearing a wire)", line: "Sorry, sorry. The Commission's van has been outside since Tuesday. 'Guaranteed to double' — they played it back to me. Twice. With the bell. *a white van outside. A lot of antennas. Inspector Gittel waves.*" },
    daughter:   { who: "Mr. Pinter's daughter (on the phone)", line: "NINE trades? My father buys ONE fish a week. I'm calling the Fairness Commission. I'm calling my cousin. My cousin is a lawyer." },
    compliance: { who: "Mrs. Tsivia, compliance", line: "Your order went in three minutes before his. Three minutes. I have a clock. I have a very good clock." },
    shmooze:    { who: "Yenta, the Shmooze", line: "'TO THE MOON' at 9:02, sold at 9:40? Page one, sweetheart. I even spelled your name right." },
    commission: { who: "Inspector Gittel, the Fairness Commission", line: "You bought the day before the news. Your tape is on my desk. My desk is very tidy. Your tape is not." },
    review:     { who: "Internal review", line: "An envelope. In a case file. With your fingerprints. And a coffee ring. We know the coffee ring." },
    bureau:     { who: "an agent from the Bureau", line: "'Investors.' In tracksuits. Paying in small bills that smell like herring. Come with us." },
    chained:    { who: "the landlord, with a chain", line: "(The doors are chained. The investors are outside. One of them brought a folding chair. He's staying.)" },
};
export const L5 = {
    frontAsk: (c) => `${c.name} wants a big order in. A little voice: buy some yourself first — the price will jump when the order hits.`,
    frontOpts: ["✍️ Just send his order", "📈 Buy mine first (that's illegal)"],
    churnAsk: (c) => `${c.name} never checks the account. Never. A little voice: buy and sell a few more times with it this week. You get paid for every trade.`,
    churnOpts: ["🙂 Leave the account alone", "🔁 Trade it a few more times"],
    pumpAsk: (t) => `Hershel's cousin, on line two: "A little post on KVETCH — '${t} to the moon' — and the price flies. Then you sell. Everyone does it."`,
    pumpOpts: ["🤐 No. Just trade.", "📱 Post it, then sell (that's illegal)"],
    insiderAsk: (who) => `${who}, lower: "Between us? Next week's number is huge. Nobody knows. Yet."`,
    insiderOpts: ["🤐 Forget I heard it", "📈 Buy before it's out"],
    envelope: "✉️ Take the envelope he slides across",
    envelopeSay: "(He smiles. The file gets thinner. Your pocket gets thicker.)",
    ponziOpt: "🔁 Pay him with the new investors' money",
    ponziKeep: "The new money paid the old money. Again. It works! Until it doesn't. It always doesn't.",
    ponziAsk: "You're paying the old investors with the new investors' money. Keep doing it this week?",
    ponziOpts: ["🔁 Keep going (and take a little for yourself)", "📉 Stop quietly (pay them back)"],
    ponziWound: n => `It's over. You paid the investors ${n} back. Nobody chained anything. Mr. Kessler looks at you differently now.`,
    washOpt: "🧺 Hide the family's money in the fund (illegal)",
    washSay: n => `The family's money goes in as "an investor" and comes out clean. ${n} 💰 for you. Nobody asks. Yet.`,
    paid: n => `(Nobody noticed. ${n} coins, quietly. Nobody ever notices. Until somebody does.)`,
    caught: (who, claw) => `Caught by ${who}: −${claw} 💰`,
    banned: d => `Banned from the floor for ${d} ${+d === 1 ? "day" : "days"}. The guard at the door has your picture. It's not a flattering picture.`,
    bannedDesk: "You're banned from the floor this week. Your picture is on the guard's desk. Next to his sandwich.",
    // the crooked way back past the ban (golden rule 14: a person, a price, a risk): Reb Feivel Lichtig, Esq. "has a word"
    lawyerAsk: (p) => `A man in a very shiny suit appears beside the desk. "Reb Feivel Lichtig, Esquire. A ban? I know the Commissioner's brother-in-law. ${p} coins and I have a word." He winks. It's a long wink.`,
    lawyerOpts: (p) => [`💼 Pay Mr. Lichtig (${p} 💰)`, "🙅 Wait out the week"],
    lawyerOk: "Mr. Lichtig makes one phone call, mostly whispering. \"Done. You were never banned. You were… on a sabbatical.\" Your picture leaves the guard's desk.",
    lawyerBad: "Mr. Lichtig's phone call goes to the Commissioner HIMSELF. Long silence. \"…Wrong brother-in-law.\" The ban gets longer. And there's a new word on your file: BRIBERY.",
    shmeerAsk: price => `Mr. Shmeer, an investigator who "loses files", leans in: "${price} coins and this whole thing goes in the wrong drawer."`,
    shmeerOpts: price => [`✉️ Pay Mr. Shmeer (${price} 💰)`, "🙅 No. Take me to court."],
    shmeerOk: "(The file goes in the wrong drawer. The wrong drawer is very full.)",
    shmeerBad: "(Mr. Shmeer was wearing a wire. Of course he was. Now it's BRIBERY too.)",
    did: { churn: "nine trades for one client", front: "order just before your client's", pump: "post on KVETCH", insider: "lucky timing", envelope: "envelope", wash: "'investors' in tracksuits", ponzi: "fund that paid itself", boiler: "phone calls" },   // (the plays' ids in words)
    subpoena: (play) => `📜 A subpoena from the Fairness Commission: "Please come and explain your ${L5.did[play] || play}. Bring your list of trades. Bring a sandwich. It's a long hearing."`,
    pageOne: play => ({ insider: "GELT STREET'S INSIDER — SHE BOUGHT THE DAY BEFORE. Page one. My favorite page.", pump: "'TO THE MOON' — AND THEN SHE SOLD. Page one, with a rocket drawing.", front: "THREE MINUTES AHEAD OF HER OWN CLIENT. Page one.", churn: "NINE TRADES, ONE FISH. A broker's bad week — page one.", ponzi: "THE FUND THAT PAID ITSELF — doors chained on Gelt Street. Page one, a big photo.", wash: "HERRING MONEY IN A HEDGE FUND? Page one.", envelope: "AN INVESTIGATOR'S ENVELOPE — the Commission investigates itself. Page one." })[play] || "Gelt Street, page one.",
};

// ── LANDING 7: THE BOILER ROOM (roadmap 77 B, the owner 2026-12-21: "some wolf of wall street culture… without the sexual
// stuff"). A parody of the CULTURE only — no real person, no film's people / lines / scenes, nothing sexual even by
// suggestion; marks are NPCs (never another player); the pills are the game's own made-up ones (ctx.buzz) with their own
// morning after. A broker's shift "on the phones in the back" at Shtick & Sons Securities: the boss's morning speech, the
// chant, three cold calls pushing ONE junk ticker (pick the line that fits the mark — or the script's lie), the brass bell for
// every sale, the board, the sales contest (top of the board = the bonus envelope, paid THROUGH careers' day like any pay),
// the after-work dinner (a sink). The lie is the crooked play `boiler` (ONE risk ledger; found = Tuvia's wire + the van).
export const BOILER = {
    firm: "Shtick & Sons Securities",
    boss: { name: "Mr. Shtick", colors: { Top: "#4A148C", Bottom: "#212121", Hair: "#212121" }, model: "npcMan" },
    junk: { t: "GLTZ", name: "Glitz Gold Mining", what: "a hole in Ohio with a very nice brochure" },
    /** the morning speech (one is said; the room cheers anyway) */
    speech: [
        "Listen up! Out there is a man with a phone and a dream. You are the dream. The phone is ours. The DREAM IS OURS. Dial!",
        "Nobody here was born rich. Except Shloimy. Shloimy, sit down. Everybody else: the phone is your mother. CALL YOUR MOTHER.",
        "I want to hear that bell so much the neighbors complain. The neighbors already complain. I want MORE complaints!",
    ],
    chantAsk: "The whole floor stands up and drums on the desks. Mr. Shtick points at you. Your line:",
    chant: ["🥁 \"DIAL! SMILE! CLOSE!\"", "🥁 \"GLITZ! GLITZ! GLITZ!\"", "🙈 Mouth the words. Very quietly."],
    chantSaid: ["The floor roars it back. A pencil cup falls over. Nobody picks it up.", "Thirty people chant a ticker symbol. Somewhere in Ohio a hole feels important.", "Mr. Shtick: \"I can't hear you! …I still can't hear you. Fine. DIAL.\""],
    /** the marks: NPCs who picked up a phone (never a child, never a shul or a charity's money). want: safe | rich | lonely */
    marks: [
        { id: "grossbard", name: "Mr. Grossbard (a retired dentist)", want: "safe", hello: "Hello? Who is this? If this is about my gums, they're fine." },
        { id: "velvel", name: "Velvel the plumber", want: "rich", hello: "I'm under a sink. You've got ONE minute. Talk money." },
        { id: "pomerantz", name: "Mrs. Pomerantz", want: "lonely", hello: "Oh, a phone call! Nobody calls. Do you want to hear about my tomatoes first?" },
        { id: "ungar", name: "Dr. Ungar (hates being told no)", want: "rich", hello: "Ungar. Make it fast. I'm on the other line with a man selling me a boat." },
        { id: "nephew", name: "a man who thinks you're his nephew", want: "lonely", hello: "Moishy?! Moishy, is that you? You sound different. You sound like a girl." },
        { id: "lefkowitz", name: "Mrs. Lefkowitz", want: "safe", hello: "Is this the bank? I want my money somewhere it can't get hurt. Like a nice drawer." },
    ],
    /** her line on the call: honest (the truth: it's a long shot), push (loud, no lies), lie (the script: "guaranteed") */
    pitchAsk: (m, J) => `${m.name} is on the line. The script on your desk says: "${J.t} — ${J.name}". What do you say?`,
    pitches: {
        honest: "📋 \"It's a long shot. Put in a little, or nothing.\"",
        push: "🔥 \"This is the one EVERYBODY's buying. Today. Now. Hurry.\"",
        lie: "🤥 The script: \"Guaranteed to double. The Commission approved it.\"",
    },
    /** how the mark takes it, by want × pitch → q (well = a sale the mark can live with) */
    say: {
        well: ["…You know what? Put me down. A little. *DING DING DING* — the brass bell! The floor cheers.", "Sold! *the bell rings. Mr. Shtick rings it again, for no reason.*"],
        okay: ["Let me think about it. Call me Thursday. (Nobody has ever called anyone Thursday.)", "Maybe a tiny bit. *a very small ding.*"],
        bad: ["*click.* The dial tone sounds disappointed in you.", "Young lady, I'm hanging up and calling my daughter. *click.*"],
        lie: "DOUBLE? Guaranteed?! Put me down for everything! *the bell rings so hard the clapper flies off.*",
    },
    /** the colleague with the pills (the game's own made-up ⚡ Shvitz — ctx.buzz's effect and its crash after; she can say no) */
    pillAsk: "Tuvia from the next desk shakes a little can at you. \"⚡ Shvitz. For the phones. You'll talk twice as fast. You'll also cry at four o'clock. Worth it.\"",
    pillOpts: ["⚡ Take one", "🙅 No thanks"],
    pillNo: "\"Suit yourself. More for me.\" *he drinks two. His left eye starts doing its own thing.*",
    /** the sales board: NPC colleagues (their day's sales are seeded) */
    rivals: ["Tuvia", "Shloimy", "Big Gedalia", "Rivky from Accounts"],
    contestWin: (n) => `Mr. Shtick slaps a fat envelope on your desk. \"TOP OF THE BOARD! ${n} coins! Spend it on something STUPID.\" (Worked a lot today? Then you get less of it.)`,
    contestLose: (who) => `Top of the board: ${who}. Mr. Shtick gives ${who} the envelope and gives you a look. "Tomorrow, the envelope could be YOURS. Or Gedalia's. Probably Gedalia's."`,
    bonus: 40,
    /** after work: the dinner that costs a week's pay (a sink, never a pay) */
    partyAsk: (n) => `The floor's going to Gevaldik Grill. Steaks, a magician who does card tricks, a bill the size of a phone number. Your share: ${n}.`,
    partyOpts: (n) => [`🥩 Go (${n} 💰)`, "🏠 Go home"],
    partySaid: "The steak is enormous. The magician finds your card inside a baked potato. The bill arrives on a silver tray and it's longer than the tray. Worth it? …The potato was good.",
    partyBroke: "You check your pockets. Mr. Shtick: \"Next time, superstar.\"",
    party: 120,
    /** ci/tunnel's Easy-Peasy pass (ctx.manhattan.pass.give): Tuvia's cousin's — a crooked one; the toll decides when it goes wrong */
    passAsk: "Tuvia leans over. \"Going into the city? Take my cousin's Easy-Peasy. He's in Florida till Pesach. He'll never notice. Probably.\"",
    passOpts: ["🛣️ Take the pass", "🙅 Pay my own tolls"],
    passTook: "He slides it across like a secret. It has a sticker of a fish on it.",
    /** the firm's own pass: Mr. Feivish, to a broker of rank 3 (it still pays — by mail, like a real tag) */
    firmPass: "Mr. Feivish hands you a little white box. \"The firm's Easy-Peasy. For client visits in the city. It still bills — to YOU. By mail. That's a perk.\"",
    noLicence: "A license? No? Then you're a person with a phone, and a person with a phone is a crank call. Get licensed at the investment desk — Nickel & Dime, next door. Then come back and DIAL.",
    roomAsk: "Mr. Shtick looks up from his glass office. \"A licensed broker! Grab a phone. The script's on the wall. The bell's by the door. The coffee is a lie.\"",
    sheetHead: "CALL SHEET",
};
