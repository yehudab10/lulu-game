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
export const SWITCH = { on: true, broker: true, trader: false, analyst: false, fund: false, regulator: false, crook: false, links: false };

export const DAY = 86400000;

/** The names (ONE place: agreed with ci/wallst + ci/stocks — change them here and every line follows). */
export const NAMES = {
    street: "Gelt Street",
    firm: "Nachas & Gelt Securities", firmShort: "Nachas & Gelt",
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

/** Pay a shift by rank (inside careers' CAREER_DAY, 500 a real day for ALL careers): the commission. */
export const PAY = {
    broker: [[50, 70], [70, 95], [90, 120], [115, 150], [150, 200]],
};

/** THE LICENCE: a fee (a sink, never refunded), one sitting a real day; passed = a mock client handled well. */
export const LICENCE = { fee: 120 };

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
    desk: "📈 The investment desk",
    deskShut: "A card on the desk: BACK MONDAY AT 9. THE MARKET IS ALSO BACK MONDAY AT 9.",
    deskNight: "A card on the desk: CLOSED. THE MARKET IS CLOSED. GO HOME. (signed) FEIVISH.",
    greet: "Nachas & Gelt, at your service. Coins only, play money only, and nothing I say is advice. I say that a lot. It's on my mug.",
    greetBroker: rk => `Ah, ${rk}! Your chair's warm. I warmed it. The clients are on their way.`,
    chat: [
        "The market goes up, the market goes down. Mostly it goes to lunch.",
        "Rule one: don't put all your eggs in one basket. Rule two: don't put your basket on KVETCH.",
        "Fifty years at this desk. I've seen it all. Mostly I've seen people check their phones.",
        "Not advice! Never advice. I'm a man at a desk. With a mug.",
    ],
    row: "💼 Ask about being a broker",
    rowHeld: r => `💼 My broker job (${r})`,
    needLicence: "To sit in this chair you need the licence. The exam's right here: one mock client, I watch. 120 coins. One try a day.",
    examRow: fee => `📜 Take the licence exam (${fee} 💰)`,
    examTomorrow: "You sat the exam today. The exam needs a rest. So do I. Tomorrow.",
    examBroke: fee => `The exam is ${fee} coins. The exam does not take IOUs. I asked.`,
    examHi: "Okay. I'm the client. Pretend I'm a nervous man with an envelope. (He holds up an envelope. It's his lunch.)",
    examPass: "Licensed! Welcome to Nachas & Gelt. You get the chair. The mug is mine.",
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
