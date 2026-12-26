// features/secretary — 🗂️ A SECRETARY (roadmap 66, ci/scandal). Every number + every line. Plan: 3d/docs/next/ci-scandal.md.
// A secretary is a PERSON with a character: `leak` 0–1 (loyal ↔ leaky) and `sharp` 0–1 (sloppy ↔ sharp). Read in the
// world (what she says, what she notices, what gets out), never shown as a number.

import { restWord } from "../seasons/restword.js";
export const SWITCH = { on: true };

/** The officials' secretaries (NPCs at their doors). City Hall's are features/cityhall's own people (TOWNS[t].secretary) —
 *  this only gives them a character. `of`: the official (features/scandal › OFFICIALS). */
export const AT_DOORS = {
    midwood: { name: "Mrs. Rivky Fein", of: "marxdani", leak: 0.62, sharp: 0.38 },
    lakewood: { name: "Mrs. Tziporah Gold", of: "kugelman", leak: 0.22, sharp: 0.82 },
};

/** The mayor's calendar (a person in the way — golden rule 14: a price, a wait, a crooked road; never a rung). */
export const MEET = {
    wait: [1, 2],                // played days to the honest slot (seeded by the week: some weeks he's busier)
    fund: 180,                   // ☕ "for the scheduling fund" — today, a sink (≈ 11 min of the bar, 951/h: the price of not waiting a day or two)
    risk: 0.22, grow: 0.12, cap: 0.85,    // …the chance it comes out (a story about HER through power's door); grows with use
};

/** Asking her what's going on: a leaky one talks (dirt → features/scandal), a loyal one doesn't. Her patience: once she's
 *  said something today, she's said enough ("I've said too much already"). A peek at the desk: a sharp one notices. */
export const TALK = { spill: 1.0, peekCaught: 0.75 };

/** Hiring her own (when Lulu is a boss: a shop, a route, the mayor's office, a listed company, a CEO). `wage` a played day
 *  (a sink, paid from her pocket; can't pay → she walks). */
export const CANDIDATES = [
    { id: "blumi", name: "Blumi Katz", leak: 0.12, sharp: 0.85, wage: 85, line: "I keep a list of my lists. I don't talk about the lists." },
    { id: "zissy", name: "Zissy Pollak", leak: 0.55, sharp: 0.7, wage: 60, line: "I know EVERYBODY. Everybody knows me. That's the job, no?" },
    { id: "henny", name: "Henny Rubin", leak: 0.25, sharp: 0.35, wage: 40, line: "I'm very loyal. I'm also very… where did I put my glasses?" },
    { id: "shprintza", name: "Shprintza Wolf", leak: 0.75, sharp: 0.9, wage: 70, line: "I notice things. Then I tell people. I mean I tell YOU. Mostly you." },
    { id: "goldie", name: "Goldie Berger", leak: 0.08, sharp: 0.55, wage: 65, line: "What happens in the office stays in the office. Also my lunch. Don't touch my lunch." },
    { id: "raizy", name: "Raizy Fish", leak: 0.4, sharp: 0.5, wage: 50, line: "Typing, filing, answering, lying for you a little — included." },
];
export const HIRE = {
    show: 3,                     // candidates on the agency's list this played week
    raise: 15,                   // a raise (a played day): loyalty up
    raiseLeak: 0.15,             // …the leak it takes off (never below `floor`)
    floor: 0.04,
    leakDay: 0.09,               // a played day: leak × this × her crooked level (0–3) → she sells your calendar to the paper
    quitLeak: 0.5,               // let go: a leaky one may talk on the way out (× leak)
    books: 0.6,                  // a sharp one notices the route helper's skim (× sharp) — the books
};

export const LINES = {
    // at the door
    ask: (n, of) => `${n}: "Yes? You want ${of}? Everybody wants ${of}. What's it about?"`,
    rows: {
        meet: "📅 Get on the mayor's calendar",
        meetNow: "📅 He'll see me now",
        talk: "🗞️ Ask how his week's going",
        peek: "👀 Read the desk while she's on the phone",
        other: "Something else",
        nah: "Not now",
    },
    meetAsk: (days, fund) => `"He's very busy. Next opening: ${days === 1 ? "tomorrow" : "in " + days + " days"}. Or — there's the scheduling fund. ${fund}, and he's free right after lunch. People talk, though."`,
    meetOpts: (days, fund, odds) => [`🗓️ Book the slot (${days === 1 ? "tomorrow" : days + " days"})`, `☕ ${fund} for the scheduling fund · ${odds}`, "Not now"],
    booked: d => `"Written in. In pen. ${d === 1 ? "Tomorrow" : "In " + d + " days"} — come to City Hall and I'll walk you in."`,
    bought: "\"Lovely. He'll see you right now. I'll pretend I didn't see that envelope. I saw it.\"",
    notYet: d => `"Your slot is ${d === 1 ? "tomorrow" : "in " + d + " days"}. He's busy. I'm busy. Everybody's busy."`,
    nowIn: "\"He'll see you now. Five minutes. He says three.\"",
    meetDone: "\"Next time, book. Or don't. I'll be here either way.\"",
    spill: (n, what) => `${n}, quietly: "You didn't hear it from me — ${what}. You didn't hear it from ANYBODY."`,
    loyal: ["\"His week is fine. Everybody's week is fine. Next.\"", "\"I don't gossip. I file.\"", "\"If you want news, there's a newspaper. Across the street. Usually.\""],
    dry: "\"Nothing new. He's been very boring this month. I'm almost worried.\"",
    said: "\"I've said too much already today. Come back tomorrow, I'll say too much again.\"",
    peekOk: "She turns to the phone. A folder on the desk, open. You read fast.",
    peekCaught: n => `${n}: "EXCUSE me. That's the mayor's. Out of my sight before I call somebody who carries a clipboard."`,
    cold: n => `${n} doesn't look up. "Busy."`,
    shabbos: "\"Shabbos. Nobody's here. Not even me, and I'm always here.\"",
    // her own
    row: "🗂️ Your secretary",
    rowNew: "A secretary",
    rowNone: "Hire someone to keep your calendar",
    agency: "The Kvetch Temp Agency sends three this week:",
    hire: c => `Hire ${c.name} · ${c.wage} a day`,
    hired: c => `${c.name} starts tomorrow. Actually today. She's already here. She brought a plant.`,
    raise: n => `💵 A raise (+${n} a day)`,
    let: n => `Let ${n} go`,
    raised: n => `${n}: "For me? …I'll guard your calendar with my LIFE. Well. With my stapler."`,
    gone: n => `${n} packs her plant. "It was an honor. Mostly."`,
    walked: n => `${n} walked out: two days unpaid. She took the stapler.`,
    leaked: n => `${n.toUpperCase()}'S OWN SECRETARY: "I JUST KEEP THE CALENDAR. THE CALENDAR IS VERY INTERESTING."`,
    leakedOut: n => `FORMER SECRETARY TELLS ALL ABOUT ${n.toUpperCase()}. "ALL" TURNS OUT TO BE A LOT.`,
    calendar: "Your calendar",
    nothing: "Nothing on the calendar. She's alphabetising the plant.",
    trait: c => (c.sharp >= 0.7 ? "Never misses a number." : c.sharp <= 0.4 ? "Misplaces things. Sometimes the things are important." : "Gets things done.") + " " + (c.leak >= 0.5 ? "Knows everybody. Talks to everybody." : c.leak <= 0.15 ? "A vault." : "Mostly discreet."),
    books: (h, n) => `📒 The books: ${h} is short about ${n} since your last visit.`,
};

/** MORE DOORS (part 2): each a PERSON in the way with a character (leak: loyal ↔ leaky, sharp: sloppy ↔ sharp — read in
 *  what she says and notices, never shown), an official road and a crooked one that can go wrong (golden rule 14: no
 *  greyed rows, no counters — a row is there when its business is). doors.js; `of` = the official (features/scandal). */
export const DOORS = {
    // the Fairness Commission's window on Gelt Street (features/wallst's Mr. Gornisht): his drawer about CEOs; her listing ban
    gornisht: { name: "Mr. Gornisht", leak: 0.5, sharp: 0.2, of: ["gelt", "plotkin", "shtark"],
        appeal: { wait: [2, 3], cut: 0.5 },                           // form 7-B: in a few played days the ban is cut by half
        pile: { price: 400, p: 0.3, grow: 0.15, cap: 0.85, charge: "BRIBING A PUBLIC SERVANT (FORM 7-B)" } },
    // the companies' receptionists (features/corporate's own people — wrapped, never replaced): the boss's calendar
    recep: {
        aba: { name: "Shaindy", leak: 0.35, sharp: 0.8 }, nebech: { name: "Chavi", leak: 0.7, sharp: 0.3 },
        shtark: { name: "Gitty", leak: 0.15, sharp: 0.9 }, paving: { name: "Raizy", leak: 0.6, sharp: 0.55 },
        wait: [1, 2], word: 4,                                         // played days to his opening · a good word: careers points (corp)
        flowers: { price: 150, p: 0.25, grow: 0.12, cap: 0.85 },
    },
    // the Don's: Aunt Frumie, knitting by the counter at Shpilkis Appetizing (careers' herring shop — frumie.js). Loyal + sharp.
    frumie: { name: "Aunt Frumie", leak: 0.1, sharp: 0.9, wait: [1, 2], word: 4,
        fund: { price: 180, p: 0.25, grow: 0.12, cap: 0.85, heat: 6 },    // the knitting fund (a sink): today — unless the cop across the street was looking
        cool: 15, coolKeep: 0.6, coolBack: 0.7 },                         // the Don has a word: street heat off · each ask is worth less · that wears off (× a played day)
};
/** 🧶 Aunt Frumie's words (frumie.js). */
export const FRUMIE = {
    hello: ["Sit. Did you eat? You didn't eat. What do you need?", "*click, click, click* Talk. I can knit and listen. I can knit and do anything.", "You're standing in my light, bubbele. Good. Now I can see who you are."],
    rows: { see: `🎩 "I need to see Zalman"`, now: "🎩 Zalman will see me now", kishke: `🗞️ "What do you hear about the Kishke brothers?"`, bag: "👀 Peek in the knitting bag", wool: "🧶 Hold the wool", nah: "Not now" },
    ask: (d, n) => `*doesn't look up* Everybody needs to see Zalman. Zalman needs to see the herring. After the Sunday delivery. That's ${d === 1 ? "tomorrow" : "in " + d + " days"}. Don't ask why Sunday is ${d === 1 ? "tomorrow" : "in " + d + " days"}. *click* Or there's the knitting fund. ${n}. For wool.`,
    opts: (d, n, odds) => [`🐟 Wait for the delivery (${d === 1 ? "tomorrow" : d + " days"})`, `🧶 ${n} for the knitting fund · ${odds}`, "Not now"],
    booked: "I'll tell him. Wear a sweater. Not that one.",
    notYet: d => `The truck comes ${d === 1 ? "tomorrow" : "in " + d + " days"}. You can't rush a herring.`,
    broke: n => `Wool costs ${n}. Good wool. What you have there buys a button.`,
    fund: "*the envelope goes into the bag and the bag closes by itself* So generous. Look how long the scarf is getting. ZALMAN! Somebody nice is here!",
    out: "*without looking up* There's a policeman across the street writing on a pad. He's got your name. He spelled it right. I'm sorry, bubbele.",
    head: n => `${n} HANDS ENVELOPE TO KNITTING FUND. SCARF NOW ELEVEN FEET LONG. POLICE ARE COUNTING THE STITCHES.`,
    talked: "Zalman doesn't know you. Zalman never knew you. *click* It's a shame. He liked you, before he never knew you.",
    don: "Frumie says you're all right. Frumie doesn't say that. So. One thing. What do you need?",
    donOpts: { cool: `🧊 "It's hot out there for me."`, word: `🕴️ "Put in a word for me."`, hi: `🐟 "I only came to say hello."` },
    cooled: "I'll make a call. *makes a call, says one word, it's 'herring'* Go home the long way. By the time you're there, nobody saw anything.",
    coolThin: "Again? *sighs* I'm running out of people who owe me a herring. I'll do what I can.",
    cold: "Hot? *looks out the window* It's nice out. You're fine. Have a herring.",
    word: "I'll tell the boys you're serious. *to the back room* SHE'S SERIOUS! *from the back room* OKAY!",
    hi: "Hello? *long silence* Nobody comes just to say hello. *wipes one eye with a napkin* Frumie. Give her the GOOD herring.",
    loyal: ["The Kishkes? I don't talk about the Kishkes. I pray they find a dentist.", "*knits louder*", "Ask me about Zalman and I'll ask your mother about you."],
    spill: w => `*leans in, needles still going* About Zalman I know nothing. About the Kishkes — ${w}. I drop stitches. I don't drop names.`,
    said: "I told you one already. One a day. It's like a vitamin.",
    dry: "The Kishkes were quiet this month. I don't like it. It's like when children are quiet.",
    bagOk: w => `She's counting stitches with her eyes shut. In the bag, under the wool, a card in very small writing: ${w}.`,
    bagCaught: "*a needle taps your hand, very gently, exactly once* That's cashmere. And it's none of your business. We'll talk tomorrow.",
    cross: "*click click click* She's knitting AT you.",
    wool: ["Hands up. Not like THAT. Like you're holding a big kugel. Good. *wraps wool round them* Now you can't touch anything. That's why everybody's on time here.",
        "Hold still. I made Zalman this scarf in '94. He's still not allowed to take it off.", "You've got good hands. Steady. You could've been a knitter. Or a dentist."],
};
export const DOOR_LINES = {
    talk: "🗞️ \"Anything interesting lately?\"",
    peek: "👀 Read the file on the counter",
    spill: (n, w) => `${n}, very low: "You didn't hear it from me — ${w}."`,
    loyal: n => [`${n}: "Interesting? Nothing is interesting. I make sure of it."`, `${n}: "I answer phones. I don't answer questions."`],
    said: n => `${n}: "I've said enough today. More than enough. Tomorrow I'll say more."`,
    dry: n => `${n}: "Honestly? A quiet month. I'm almost bored."`,
    peekOk: "Nobody's looking. You read fast. Some of it you can't un-read.",
    peekCaught: n => `${n}: "That is NOT for you. Out. And I'm telling the boss."`,
    cold: n => `${n} doesn't look up. "Busy."`,
    get shabbos() { return restWord("Closed for Shabbos. Even the files rest."); },
    // the Commission
    gAppeal: "📝 Appeal the ban (form 7-B)",
    gPile: (n, odds) => `📂 "Could my file go to the bottom of the pile?" · ${n} · ${odds}`,
    gAppealAsk: d => `Mr. Gornisht: "An appeal. Form 7-B, in triplicate. The committee meets in ${d} ${+d === 1 ? "day" : "days"}. They'll cut it in half. They always cut it in half. It's the only thing they agree on."`,
    gAppealOpts: ["📝 Fill in form 7-B", "Not now"],
    gFiled: d => `Mr. Gornisht stamps it three times. "${d} ${+d === 1 ? "day" : "days"}. Don't call. They hate calls."`,
    gWaiting: d => `Mr. Gornisht: "The committee meets in ${d === 1 ? "a day" : d + " days"}. Form 7-B is in a pile. A good pile."`,
    gCut: "Mr. Gornisht: \"The committee met. Your ban is cut in half. Congratulations, I think.\"",
    gPileAsk: (n, odds) => `Mr. Gornisht looks at the ceiling. "Files get lost. Files get… moved. ${n}, and yours goes under the cooler. ${odds}."`,
    gPileOpts: ["📂 Slide it across", "Not now"],
    gPileOk: "Mr. Gornisht: \"What file?\" The ban is gone. So is the file. So is the envelope.",
    gPileBad: "The inspector walks in as the envelope does. Mr. Gornisht: \"I've never seen this envelope in my life.\" That's a new charge. Bribing a public servant. With a form.",
    gPileHead: n => `${n} TRIED TO BRIBE THE FAIRNESS COMMISSION'S WINDOW. THE WINDOW SAID NO. (THE WINDOW SAID YES, THEN NO.)`,
    // the receptionists
    rMeet: b => `📅 A meeting with ${b}`,
    rMeetNow: b => `📅 ${b} will see me now`,
    rAsk: (n, b, d, price) => `${n}: "${b}? Next opening is ${d === 1 ? "tomorrow" : "in " + d + " days"}. Unless… there's a vase on my desk. It's very empty. ${price} of tulips and he's free at three."`,
    rOpts: (d, price, odds) => [`🗓️ Book the opening (${d === 1 ? "tomorrow" : d + " days"})`, `🌷 Tulips for the vase · ${price} · ${odds}`, "Not now"],
    rBooked: (n, d) => `${n}: "Written in. ${d === 1 ? "Tomorrow" : "In " + d + " days"}. Come back and I'll walk you in."`,
    rNotYet: (n, d) => `${n}: "Your meeting's ${d === 1 ? "tomorrow" : "in " + d + " days"}. He's in a meeting. About meetings."`,
    rTulips: n => `${n}: "Oh, they're BEAUTIFUL. He's free right now. What a coincidence."`,
    rTulipsHead: n => `${n} BRIBED A RECEPTIONIST WITH TULIPS. THE TULIPS HAVE BEEN QUESTIONED.`,
    rWord: (b, n) => `${b}: "Sit. Five minutes." … "I like you. I'll remember this at review time." (+${n} toward your next title)`,
    rHi: b => `${b}: "Sit. Five minutes." … "You're not on my payroll. Yet. I'll keep you in mind." He means it. Probably.`,
};
