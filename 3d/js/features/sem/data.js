// features/sem/data.js — 🍋 MIDRESHET TEQUILA (ci/sem; the owner, 2026-12-06: "Add Midreshet Tehila and parody it as
// Midreshet tequila sem in Jerusalem where Lulu is in sem somehow"): every name, number and line. The code reads nothing else.
//
// A PARODY by name and by the general feel of "a year in sem" — never a real staff name, logo or text. The joke of the name:
// it's named for its donors, the Tekilah family of Boca ("It's pronounced te-KEE-lah. It's a FAMILY name."); the sign painter
// spelled it the way he heard it and everybody is tired of explaining. NOBODY DRINKS — there is no alcohol anywhere in it
// (a lime-green logo is as far as it goes). Jokes are about people and sem life — never about Torah, prayer or anything
// holy; no holy text is ever shown, quoted or a prop. Warm: it's HER sem, a place she belongs, never a duty that nags.

/** THE SWITCH: ON for players since 2026-12-06 (it landed off; the coordinator looked at it, then switched it on).
 *  `?sem=0` turns it off for a page, `?sem=1` on; a test page only with `&enable=…sem…`. */
export const SWITCH = { on: true };

export const NAME = {
    name: "Midreshet Tequila", he: "מדרשת טקילה", short: "sem", emoji: "🍋",
    sign: ["MIDRESHET TEQUILA", "מדרשת טקילה"],
    small: ["* It's pronounced te-KEE-lah. It's a FAMILY name.", "the Tekilah family of Boca Raton · thank you"],
    lime: "#9CCC3C", limeDark: "#558B2F", ink: "#1F3B2C",
};

/** The campus in Jerusalem's LOCAL frame (metres; +x away from Yaffo St, +z north). Claimed in AGENTS.md › Town lots. */
export const LOT = {
    x0: 31, x1: 118, z0: -228, z1: -133,             // the walls
    lane: { x0: 9.6, x1: 31, z: -170, half: 3.2 },    // Yaffo's sidewalk → the gate (opposite Machane Yehuda St)
    gate: { x: 31, z: -170, half: 3.0 },
    booth: { x: 35.4, z: -163.6 },                     // the guard's booth, just inside, north of the gate
    guard: { x: 35.2, z: -166.8, ry: -Math.PI / 2 },   // Avi, at the booth's window, facing the gate
    main: { x0: 44, x1: 92, z0: -150, z1: -136, floors: 3, door: { x: 68, z: -150.4, ry: Math.PI } },     // office · class · dining
    dorm: { x0: 98, x1: 114, z0: -214, z1: -156, floors: 4, door: { x: 97.6, z: -185, ry: -Math.PI / 2 } },
    others: { x0: 44, x1: 92, z0: -224, z1: -210, floors: 3, doors: [{ x: 54, z: -209.6 }, { x: 68, z: -209.6 }, { x: 82, z: -209.6 }] },
    ganz: { x: 24.6, z: -166.7, ry: Math.PI },        // Mrs. Ganz's door: on the lane, outside the gate (the community)
};
/** "The other sems" sharing the campus (parody names; their doors are shut — they're never open when she's there). */
export const OTHERS = [
    { name: "NEVE NEXT DOOR", he: "נווה ליד", line: "Locked. A note: 'Neve Next Door — orientation, week nine. Please stop knocking, Tequila.'" },
    { name: "MICHLELET MINI-FRIDGE", he: "מכללת מקרר קטן", line: "Shut. Through the glass: forty mini-fridges in a row. Somebody's labeled every yogurt." },
    { name: "MACHON SNOOZE", he: "מכון נמנום", line: "'Machon Snooze — doors open 9:15 (9:30) (realistically 9:45).' Nobody's up yet." },
];

// ── the people ──
export const CAST = {
    guard: { name: "Avi (the guard)", colors: { Shirt: "#37474F", Pants: "#263238", Hair: "#3E2723" } },
    menaheles: { name: "Mrs. Pomerantz (the menaheles)", colors: { Shirt: "#283593", Pants: "#1A237E", Hair: "#4E342E" } },
    eim: { name: "Miriam (the Eim Bayit)", colors: { Shirt: "#8E24AA", Pants: "#4A148C", Hair: "#5D4037" } },
    teacher: { name: "Mrs. Feldblum", colors: { Shirt: "#00695C", Pants: "#263238", Hair: "#3E2723" } },
    cook: { name: "Yaffa (the kitchen)", colors: { Shirt: "#ECEFF1", Pants: "#455A64", Hair: "#212121" } },
    ganz: { name: "Mrs. Ganz (next door)", colors: { Shirt: "#B0BEC5", Pants: "#546E7A", Hair: "#ECEFF1" } },
    // her three roommates
    tzippy: { name: "Tzippy (on the phone)", colors: { Shirt: "#F06292", Pants: "#263238", Hair: "#8D6E63" } },
    shira: { name: "Shira (three highlighters)", colors: { Shirt: "#FDD835", Pants: "#1A237E", Hair: "#3E2723" } },
    bracha: { name: "Bracha (Shana Bet)", colors: { Shirt: "#455A64", Pants: "#212121", Hair: "#212121" } },
};

/** Lulu's in sem "somehow": Ima signed her up. The first time she walks in, she's on the list. */
export const LIST = {
    office: "Lulu! You're on the list. You're also eleven weeks late. Your Ima signed you up — she said you'd 'figure it out'. Welcome!",
    dorm: "LULU! The office called. You're on my list. You're also eleven weeks late. Your bed's made. Your roommates are… awake. Welcome home!",
    guardFirst: "Name? …Lulu! You're on my list! Your Ima called me. Me. The guard. Go in, go in — the office is straight ahead.",
    lulu: ["I'm in SEM? Ima signed me up? …Ima signed me up.", "Eleven weeks late. A personal best.", "Okay. I'm a sem girl now. I should buy the sweatshirt."],
};

/** By the hour on the street (ctx.il.ilHour — the sky's): curfew, the classes, meals. Hours are fractional (23.5 = 11:30 pm). */
export const CLOCK = {
    curfew: 23.5, curfewThu: 24.5, wakeup: 6,         // Thursday night: half past midnight (everybody's at Ben Yehuda)
    onTime: 18,                                        // from here till curfew, walking into the dorm is "on time"
    // classes Sun–Thu (day 0–4): the morning + the afternoon, never Friday / Shabbos
    classes: [{ id: "am", from: 9.25, to: 12.5, name: "the morning class" }, { id: "pm", from: 15, to: 17, name: "the afternoon class" }],
    meals: [{ id: "lunch", from: 12.5, to: 14.5 }, { id: "supper", from: 18.5, to: 20.5 }],
};

/** What each thing GIVES — all existing boosts (features/perks), none of it coins. */
export const GIVES = {
    classPerk: "coffee",        // ☕ the urn at the back of the classroom (three cups, to stay awake through the tangent)
    mealPerk: "fed",            // 🍽️ the schnitzel
    chessedPerk: "fed",         // 🍰 Mrs. Ganz's cake
    restedMins: 150,            // 😴 her own bunk (ilhotel's RESTED.dorm)
};
/** The chessed commitment: Mrs. Ganz next door, once an Israel day. The FIRST visit is earn's small first (once for good, under
 *  earn's own daily cap); after that it pays in standing (her name on the board, the menaheles notices) + Mrs. Ganz's cake. */
export const CHESSED = { first: ["semChessed", "Your first chessed visit"], perDay: 1 };

/** The menaheles' desk: she asks what Lulu needs (golden rule 13). */
export const OFFICE = {
    hello: ["What do you need, motek? I have four minutes and a meeting with the Tekilahs.", "Lulu! Sit. Don't sit. What do you need?"],
    opts: { today: "What do I have today?", chessed: "My chessed", name: "About the name…", hi: "Just saying hi" },
    name: [
        "It's pronounced te-KEE-lah. The Tekilahs of Boca. Wonderful people. The sign painter was… from somewhere else.",
        "We tried to fix the sign. Twice. The second painter spelled it with an X. We kept the first one.",
        "Every year a father calls: 'Is this place appropriate?' I say: sir, it's a FAMILY name. He says: which family? I hang up.",
    ],
    hi: ["Hi! Go to class. I mean — hi. Then class.", "Lovely to see you. Eat something. The schnitzel is… there.", "You look tired. Good! That's sem."],
    chessed: "Your chessed is Mrs. Ganz, the door on the lane outside the gate. She needs a hand, a visit, a person. Once a day is perfect.",
    chessedDone: n => `Mrs. Ganz called. She says you're 'a doll'. That's ${n} visit${n === 1 ? "" : "s"}. I put you on the board.`,
};
/** "What do I have today?" — the parts of the answer (index.js puts them together from the clock). */
export const TODAY = {
    classNow: c => `${c} is on right now — run! Well, walk in quietly. Then run to your seat.`,
    classNext: (c, h) => `${c} at ${h}. Be on time. Be on time-ish.`,
    noClass: "No classes today — it's not a class day. Rest. Eat. Call your mother.",
    chessed: done => (done ? "Chessed: done today. Mrs. Ganz is telling the whole building." : "Chessed: Mrs. Ganz, next door. She's waiting. She's always waiting."),
    curfew: h => `Curfew tonight: ${h}. The Eim Bayit sees everything. Everything.`,
    meal: (m, h) => (m ? `${m} is out now in the dining room.` : `Supper's at ${h}. It's schnitzel. It's always schnitzel.`),
};

/** The Eim Bayit (the dorm mother) — knows everything. Curfew is HER door. */
export const EIM = {
    hello: ["Lulu! You look thin. You look tired. You look wonderful. Go to bed early.", "Your Ima called. Again. I said you're eating. Are you eating?", "Shira's lost a highlighter. If you see a green one, she'll pay in gratitude."],
    onTime: ["Home before curfew! Who are you and what have you done with Lulu?", "Early! I'm writing it on the board. In pen.", "On time! Tea's in the kitchen. You earned the good mug."],
    lateSeen: "LULU. It's after curfew. Sit. No — sit. I'm making tea.",
    ownUp: "You came to me yourself. I respect that. Sit. Tea. Then bed.",
    talk: [
        "Where were you? …Ben Yehuda. Of course. Everybody's at Ben Yehuda. Ben Yehuda is not a dorm.",
        "Do you know who I'd have to call? Your mother. Do you know who'd call ME back eleven times? Your mother.",
        "Curfew isn't a punishment, motek. It's so I can sleep. I can't sleep until all forty of you are in. I'm forty years older because of curfew.",
    ],
    tea: "Here. Tea. Two sugars, I know. Now go to bed. We'll discuss it never.",
    opts: { bed: "My bed tonight", hi: "Just saying hi" },
    booked: name => `You're booked at ${name} tonight? One bed a night, motek — even for a sem girl.`,
    bedOk: "Your bed's made. It's always made. I make it when you're out. Don't tell anyone.",
    shabbos: "Shabbat shalom! The dorm's quiet, the urn's on, half the girls are at families. Rest.",
};

/** Lulu sneaking in after curfew (the Eim Bayit's chair faces the hall; crouch to sneak). */
export const SNEAK = {
    see: 5.6, cone: 0.85,            // the Eim Bayit's view: range (m), half-angle (rad) — homes' mom (6.2 / 0.85), a touch kinder
    gain: 1.1, fall: 0.6,            // her "?" meter: per second while she's seen / back down while she isn't
    turn: [5, 9],                    // seconds between looks down the hall / back at the door
    doze: [7, 11], dozeFor: [3.2, 4.6],   // she nods off now and then (no cone)
    hint: "🤫 It's after curfew. Crouch to sneak to your room — or own up to the Eim Bayit.",
    made: ["Made it. My heart is going like a tram bell.", "In. Silent. Like a ninja. A tired ninja.", "Nobody saw. …Did anybody see? Nobody saw."],
    almost: "?",
    lulu: ["(tiptoe… tiptoe…)", "(don't creak, floor, please don't creak)"],
};

/** The class (the comedy is the FORM — the tangent, "is this on the test", the highlighters, the phone; never the Torah, never
 *  a holy text shown or joked about). The board says only the class number and the tangent's diagram. */
export const CLASS = {
    board: ["CLASS 4 (CONTINUED FROM CLASS 3)", "(CONTINUED FROM CLASS 2)"],
    tangent: ["My SISTER-IN-LAW'S KITCHEN", "fridge ← here · island?? · NO"],
    beats: [
        { who: "teacher", line: "Okay, girls! Today we finish what we started last week. Which we started the week before. Notebooks out!" },
        { who: "shira", line: "(uncaps the yellow highlighter. Then the pink. Then the green. Lines them up.)" },
        { who: "teacher", line: "Which reminds me — my sister-in-law is redoing her kitchen. You will NOT believe where she put the fridge." },
        { who: "teacher", line: "So the contractor says, 'an island'. An ISLAND. In a Har Nof kitchen. I'm drawing it for you." },
        { who: "girl", line: "Is this on the test?" },
        { who: "teacher", line: "There's no test. There has never been a test. …Write it down anyway." },
        { who: "tzippy", line: "(her phone buzzes. It's her mother. In Teaneck. It's 3 am in Teaneck.)" },
        { who: "teacher", line: "And THAT, girls, is why you always measure twice. We'll finish the actual class next week." },
    ],
    lulu: ["I have three pages of notes. Two are the kitchen.", "That was amazing. What was it about? The fridge. It was about the fridge.", "I'm so awake. It's the coffee. It's ALL the coffee."],
    urn: "☕ The urn at the back: three cups, to stay awake through the tangent.",
    none: h => `No class now. The board says: NEXT CLASS ${h} (realistically ten past).`,
    noneDay: "No classes today. The chairs are up. A highlighter rolls off a desk, all by itself.",
    already: "I already sat through this class today. I know where the fridge goes. Everybody knows where the fridge goes.",
};

/** The dining room: the same schnitzel, lovingly. */
export const DINING = {
    open: ["Schnitzel! Again! I love it. I'm going to dream about it. Again.", "Yaffa piles it on: 'Eat, you're in sem, you're growing.' I'm not growing. I'm eating.", "Schnitzel, rice, a salad that's mostly cabbage. Perfect. Fed."],
    shut: "The schnitzel from lunch, under foil, 'for whoever'. I'm whoever. Fed.",
    done: "I've had my schnitzel today. I am more schnitzel than girl now.",
    cook: ["Eat! It's schnitzel. It's always schnitzel. Some day it will be chicken. Today, schnitzel.", "You girls come for a year and leave knowing two things: Jerusalem, and my schnitzel."],
};

/** Her room: the three roommates, the bunk, the closet, the window. */
export const ROOM = {
    tzippy: ["Ma, I'm FINE. …I'm eating. …Ma. MA. I have to go, my roommate's here. …No, the new one. LULU. Say hi to my mother.", "(on the phone) Yes, Ma, the sweater. No, Ma, it's not cold. It's Jerusalem. …Okay it's a little cold.", "My mother says hi. My mother says you look thin. My mother has never seen you."],
    shira: ["Yellow is for main ideas. Pink is for quotes. Green is for things I'll never read again.", "Have you seen a green highlighter? I had a green highlighter. I had a LIFE.", "I color-coded the dorm's chore chart. Nobody reads it. It's beautiful."],
    bracha: ["Shana Bet. I've seen things, Lulu. The Shabbos the urn broke. The week of only schnitzel. That was every week.", "Your first year, everything's new. Your second year, you know where the good cups are. That's all wisdom is.", "Curfew? I know a way. …I'm not going to tell you. That's your journey."],
    closet: ["The closet. It's the size of a closet's closet. I put in one sweater. The sweater is full.", "I opened the closet. Tzippy's suitcase fell on me. Tzippy said 'sorry' into the phone."],
    window: ["Jerusalem out my window. Stone, hills, a man on a roof fixing a solar tank. Home.", "The hills go pink at sunset. Even the laundry lines look pretty. Especially the laundry lines."],
    bunk: "My bunk! Bottom bunk. Bracha has the top. Bracha snores like a tram bell. (She says she doesn't.)",
    sleep: ["Lights out. Tzippy whispers into her phone. Shira dreams in three colors.", "Bottom bunk, a sem blanket, three roommates. I'm asleep before Tzippy hangs up."],
    morning: ["Good morning, sem! Tzippy's already on the phone. It's 1 am in Teaneck.", "I slept! Shira's highlighting her alarm clock.", "Rested. Ready for class. Ready-ish."],
};

/** Mrs. Ganz next door: her chessed commitment. One small visit an Israel day — a different little job by the day. */
export const GANZ = {
    label: "💛 MRS. GANZ (your chessed)",
    hello: "Lulu, mamele! Come in, come in. You're my sem girl. The others had sem girls too. Mine's the best. Don't tell them.",
    jobs: [
        { id: "letter", ask: "My grandson in Lakewood sent a letter. My glasses are… somewhere. Read it to me?", done: "He's eating, he's learning, he's 'thinking of getting a minivan'. Oy. Thank you, mamele." },
        { id: "phone", ask: "My phone is making a noise. Not a ring. A NOISE. Can you make it stop?", done: "You pressed one button and it stopped? You're a genius. My son pressed forty." },
        { id: "groceries", ask: "The bags from the makolet are by the door. Up on the counter for me?", done: "Strong girl! In sem they feed you. Here — cake. Take two pieces. Take the plate." },
    ],
    cake: "Here — honey cake. I make it for my sem girl. Eat it here, I want to watch.",
    again: "You came already today, mamele. Come tomorrow. I'll be here. I'm always here.",
    later: "Okay, okay, go — you're young, you're busy. Come back!",
    opts: { help: "Help her", later: "Not now" },
};

/** The guard (Avi): knows every girl by name. */
export const GUARD = {
    label: "🛡️ AVI (the guard)",
    lines: [
        "Lulu! Good morning! Shira went out at eight, Tova's still asleep, Rivky's mother called me. Me. The guard.",
        "Forty girls, forty names, forty mothers who call. I know all of them. The mothers too.",
        "You look like you're going to Ben Yehuda. Everybody looks like they're going to Ben Yehuda. Back by curfew!",
        "The other sems' girls? Also mine. I'm a guard with eleven daughters. Ten. One graduated.",
    ],
    night: "Lulu! It's late, motek. The Eim Bayit's waiting up. She's ALWAYS waiting up.",
    pass: ["Shalom, Avi!", "Avi waves without looking up. He knows it's me by my walk."],
};

/** Calling home: Ima about sem (📱 Messages), and Dodah Ruchie on "the sem girls". */
export const HOME = {
    ima: {
        first: "Lulu! The office says you came! I knew you'd figure it out. Eat. Sleep. Go to class. Don't tell your father about the sign.",
        daily: [
            "Did you go to class? Don't answer. I'll call the menaheles. I already called the menaheles.",
            "Mrs. Ganz is a lovely lady. I know. I called her too.",
            "Are you eating? The Eim Bayit says you're eating. I want to hear it from you. Are you eating?",
            "Tzippy's mother called me. We're friends now. We talk every night. About you girls. Sleep well!",
        ],
        late: "The Eim Bayit called. I'm not angry. I'm not happy. I'm TIRED. Go to sleep.",
    },
    ruchie: [
        "The sem girls! You're a sem girl now! They come here for Shabbos, eight at a time — they eat like birds and leave like a tornado.",
        "My sem girls always bring flowers. Then they eat everything. The flowers are for the guilt. I love it.",
        "Midreshet Tequila? The one with the sign? Oy. Good girls. Terrible sign.",
    ],
    ruchieNew: "The sem girls? YOU'RE a sem girl! Your mother signed you up — Midreshet Tequila, up the lane across from the shuk. Go! They're expecting you!",
};

/** The notice board in the main building's hall: news is a note on the board. */
export const BOARD = {
    title: "📌 The board",
    notes: [
        "LOST: one highlighter (green). If found, return to Shira. Reward: gratitude.",
        "SHABBOS: sign up for families by Wednesday. Dodah Ruchie says she'll take eight. She'll take twelve.",
        "THE URN IS NOT A KETTLE. Stop putting noodles in the urn. — the kitchen",
        "Tekilah Family Dinner, Boca: thank you notes due Thursday. Spell it right. PLEASE.",
    ],
    chessed: n => `CHESSED THIS YEAR — Lulu: ${"✓".repeat(Math.min(12, n))}${n > 12 ? ` (${n})` : ""}`,
    curfew: "Caught after curfew, a girl gets TEA. (The Eim Bayit wants you to know this is a threat.)",
};

/** Her lines walking past / onto the campus. */
export const LULU = {
    sign: ["Midreshet… Tequila. Oh no. Oh NO. Ima signed me up HERE?", "'It's pronounced te-KEE-lah.' Sure it is.", "The small sign is doing a LOT of work."],
    gate: ["My sem. MY sem. In Jerusalem. On a hill. With a guard who knows my name."],
};

/** 📍 The 📱 Map: what you get here (read from the code that does it). */
export const GOOD = "🛏️ your own bunk, free · 😴 Rested · ☕ a class on its hours → Coffee · 🍽️ the schnitzel → Fed · 💛 your chessed next door";
export const PIN = { id: "sem:campus", name: "Midreshet Tequila — your sem", icon: "🍋", sub: "your sem · the office · your dorm room" };

/** The ilhotel stays engine's place for her bed (Jerusalem's `beds` row says WHERE; this says WHO). */
export const BED = { id: "jerusalem:sem", name: "Midreshet Tequila — the dorm", he: "מדרשת טקילה", emoji: "🍋" };
