// features/buzz/data.js — every number and line of 🍺 SUBSTANCES WITH A PURPOSE (roadmap 60; the owner 2026-12-06: "alcohol and
// maybe some parody drugs should be a thing. Since the game is technically 18+. Things need more purpose").
//
// THE RULE: each substance = ONE upside for one kind of activity + ONE cost while it's on + an aftermath. She takes it
// because of where she is going next. Made-up, cartoon things only; nothing here is a real drug, brand, dose or how-to.
// Every substance COSTS coins and never pays any (golden rule 5). Minutes are REAL minutes (perks' clock).

/** THE SWITCH: ON for the web — and inside the iPhone app (`app`) — since 2026-12-07 (it landed off; the coordinator looked, then turned it on). `?buzz=1` / `?buzz=0` for a page; a test page only with
 *  `&enable=…buzz…`. Everything also sits behind THE 18+ SWITCH `ctx.adult` and is never in Dina's mode.
 *  `app`: the iPhone app (features/native › isNative) gets it only when this is true too. TRUE since 2026-12-07 (the owner: "I want
 *  iOS and the web to be the same") — the App Store's "Alcohol, Tobacco, or Drug Use or References" answer is his to match (store/OWNER_TODO.md). `?buzz=1` forces it on anywhere. */
export const SWITCH = { on: true, app: true };
export const ID = "buzz";

/** The boosts this feature adds to the perks engine (perks/data.js › BOOSTS format; `does` is the 📱 row's line). */
export const BOOSTS = {
    // the drink
    tipsy:    { emoji: "🥴", name: "Tipsy", mins: 25, does: "a little sway on foot · the car wanders — let it drive (⚡ AUTO)", short: "a little wobbly" },
    nerve:    { emoji: "💪", name: "Nerve", mins: 15, does: "on foot: the next knock costs no heart · bouncers back off", short: "one knock shrugged off" },
    drunk:    { emoji: "🍻", name: "Too many", mins: 30, does: "signs + small words blur · sloppy steering · Ima will notice", short: "everything's blurry" },
    hangover: { emoji: "🤕", name: "Hangover", mins: 30, does: "slower on foot — coffee or a meal fixes it", short: "slow + sorry" },
    // Shvitz
    shvitz:   { emoji: "⚡", name: "Shvitz", mins: 6, does: "runs 20% faster · nitro refills 3× · jittery hands: timing is harder", short: "zoom zoom" },
    crash:    { emoji: "🐌", name: "Shvitz crash", mins: 4, does: "slower on foot for a bit (the shot's bill)", short: "running on fumes" },
    // the brownies
    mellow:   { emoji: "🍫", name: "Mellow", mins: 12, does: "slow-motion timing: hotwiring + darts are easier · hungry · her list reads funny", short: "everything's slow" },
    hungry:   { emoji: "🤤", name: "Hungry", mins: 12, does: "walks slower until she eats something", short: "must… eat…" },
    sleepy:   { emoji: "😪", name: "Sleepy", mins: 10, does: "Rested wears off early", short: "yawning" },
    // Zoom
    zoom:     { emoji: "💊", name: "Zoom", mins: 120, does: "no sleep needed · no jet lag after a flight", short: "wide awake" },
    dud:      { emoji: "💊", name: "Zoom?", mins: 20, does: "…nothing's happening. Was that a breath mint?", short: "nothing" },
    // landing 4 — overdoing a good thing / the habit
    jitters:  { emoji: "🫨", name: "Jitters", mins: 5, does: "too much coffee: timing is harder", short: "vibrating" },
    coma:     { emoji: "🥱", name: "Food coma", mins: 3, does: "ate too much: walks slower", short: "so full" },
    craving:  { emoji: "🌀", name: "Craving", mins: 600, does: "she misses it: a little under normal at the thing it helped", short: "missing it" },
};
/** Which boosts make her IMPAIRED at the wheel (the wander + a DUI if stopped): how hard the car wanders (0–1). Not on ⚡ AUTO. */
export const IMPAIRED = { tipsy: 0.18, drunk: 0.42, mellow: 0.22, zoom: 0.14 };
/** How the wander feels: the steering drift (× the strength above), its slow sway (rad/s), and drunk's late hands. */
export const WANDER = { steer: 0.55, slow: 0.55, fast: 1.7, lag: 0.25 };
/** The sway on foot (radians of lean, how fast) by boost. */
export const SWAY = { tipsy: 0.07, drunk: 0.15, mellow: 0.04, rate: 2.1 };
/** Speed on foot (foot/bounds' SLOW / FAST lists). */
export const FOOT = { shvitz: 1.2, hangover: 0.85, crash: 0.85, hungry: 0.9, coma: 0.85 };
/** Shvitz at the wheel: the nitro refills this many times as fast (core's 0.012 /s). */
export const NITRO = { mul: 3, base: 0.012 };
/** Timing mini-games (hotwiring, darts): the needle's speed × and the target's size ×. */
export const TIMING = { shvitz: { speed: 1.3, zone: 0.75 }, jitters: { speed: 1.2, zone: 0.85 }, mellow: { speed: 0.6, zone: 1.4 } };
/** Sleepy: Rested can't last longer than this (min) while it's on. */
export const SLEEPY = { restedLeft: 3 };

/** The substances. price in coins; `gives` = the boosts a dose gives; `after` = the aftermath when the first `gives` ends. */
export const SUBS = {
    drink:   { name: "A drink", emoji: "🍺", price: 12, hotel: 15, gives: ["charm", "tipsy"], too: ["nerve", "drunk"], after: "hangover", habitAt: "charm" },
    shvitz:  { name: "Shvitz", emoji: "⚡", price: 9, gives: ["shvitz"], after: "crash", habitAt: "shvitz" },
    brownie: { name: "Bubbe's \"special\" brownie", emoji: "🍫", price: 18, gives: ["mellow", "hungry"], after: "sleepy", habitAt: "mellow" },
    zoom:    { name: "Zoom", emoji: "💊", price: 40, pack: 2, fake: 0.35, gives: ["zoom"], after: null, habitAt: "zoom" },
};
/** Drinks in a row: counted within `window` minutes; this many and it's "too many" (Nerve + blur + the hangover). */
export const DRINK = { window: 90, too: 3 };
/** Tolerance: a dose of the same thing when `n` were already taken in the last `window` min gives only `mul` of the time. */
export const TOL = { window: 30, n: 2, mul: 0.2 };

// ── at the wheel ──
/** DUI stops: while she drives impaired (on the highway, not on ⚡ AUTO), every `every` s (random in the range) a stop with
 *  chance `chance`; never in a chase / an activity. */
export const DUI = { every: [40, 75], chance: 0.55, first: 20, charge: "DRIVING UNDER THE INFLUENCE" };
/** Possession: a cop searches her at any stop with this chance (a DUI stop: always); the airport's scanner: always. */
export const POSS = { search: 0.6, charge: "POSSESSION OF ZOOM PILLS", airport: "POSSESSION OF ZOOM PILLS (AT AN AIRPORT)" };

// ── landing 4: overdoing it in one go (the ceilings) ──
export const CEIL = {
    drink: 6,          // the 6th drink in DRINK.window → the night ends (a blackout)
    shvitz: 3,         // the 3rd shot in 20 min → her heart races → a check-up
    shvitzWindow: 20,
    brownie: 2,        // a 2nd brownie while still Mellow → she falls asleep where she is
    zoom: 2,           // a 2nd real Zoom while one is on → the ER, and they find the rest
    drinkER: 8,        // …this many in the window (she kept going past the cut: the hotel bar after the Scholar) → the ER instead
    receipt: { min: 15, max: 60, cap: 60 },   // the blackout's receipt of daft buys (a sink, ≤ cap, never below 0)
    receiptItems: 2,   // how many daft buys the receipt lists
};

// ── landing 4: the habit (a hidden meter per substance, by real day) ──
export const HABIT = {
    up: 1.0,           // first dose of a day, the day after a dose day
    upGap: 0.5,        // first dose of a day after a day off
    down: 0.8,         // each day with no dose
    stages: [1, 3, 6], // ≥ 1 "likes it" · ≥ 3 "a habit" · ≥ 6 "hooked"
    max: 9,
    give: [1, 0.6, 0.3],      // stage 2 / 3: the dose gives this share of its time (stage 0–1: 1)
    price: [1, 1.25, 1.6],    // …and costs this × the price (the regulars' price)
    without: 0.92,            // stage 2+ without it: a little under normal at the thing it helped (× the boost's number)
    clean: 5,                 // played days clean after stage 2+ → a lasting mark + people's lines change
    help: { ima: 1, clinic: 1.5, line: 0.7, meeting: 2.5 },  // how much each kind of help winds the meter down (once a real day each; the meeting once a week)
};
/** DUI escalation: a 2nd conviction within `window` real days → licence suspended `suspend` played days; a 3rd → the meetings. */
export const LICENCE = { window: 14, suspend: 3, every: [35, 70], chance: 0.5, first: 25, charge: "DRIVING WITH A SUSPENDED LICENCE" };
/** Too much of a good thing (existing perks): a 3rd coffee within `window` min → jitters; eating again while Fed → a food coma. */
export const GOOD = { coffee: 3, window: 20 };
/** Where each habit pinches without it (stage 2+, the substance not on): drink → people open up less at a door (talk odds
 *  + this); Shvitz + Zoom → slower on foot (× HABIT.without); brownies → timing a touch harder (the needle ÷ HABIT.without). */
export const WITHOUT = { talk: -0.06 };

// ── landing 4: the lines (the way back is warm — the jokes are about chairs and coffee, never about her) ──
export const HL = {
    what: { drink: "a drink", shvitz: "Shvitz", brownie: "Bubbe's brownies", zoom: "\"Zoom\"" },
    blackout: {
        couch: "…Ima's couch. A blanket. A note: \"Water's on the table. We'll talk. — Ima\" 🛋️",
        bench: "…a bench outside the bakery. A pigeon is judging her. It's morning. 🐦",
    },
    receipt: "🧾 A receipt in her pocket: {items} — 💰{n}. She remembers none of it.",
    daft: ["a karaoke song (twice)", "a hat shaped like a fish", "seven pickles", "a ukulele lesson", "a portrait of a stranger's dog", "a raffle ticket for a raffle that ended in 2019", "a very large balloon"],
    erDrink: "You came in singing. Then you came in NOT singing. Water. Bed. Fewer. — the ER",
    shvitzHeart: "Your heart was doing a drum solo. Three of those things in twenty minutes? Water. A vegetable. Sleep. — the ER",
    brownieSleep: "She fell asleep right there, a brownie in her hand. It's morning. A pigeon ate the brownie. 🐦",
    zoomER: "Two \"Zoom\"s at once and your eyes went like a cartoon. Also, the police would like a word about the rest. — the ER",
    // the habit: people notice (one line each)
    solUsual: "The usual? I don't even have to ask anymore. …That's not a compliment, hon.",
    fixerRegular: "Regulars pay more. That's how you know you're a regular.",
    fixerClean: "Haven't seen you in a while. Honestly? Good for you.",
    imaHabit: {
        drink: "The bar AGAIN? Sit. Eat. We'll talk. — Ima",
        shvitz: "Your hands are shaking over the soup. What ARE you drinking, rocket fuel? — Ima",
        brownie: "You ate the whole kugel and then asked where the kugel went. Talk to me. — Ima",
        zoom: "You haven't slept in your bed in days. I checked. I'm your mother. — Ima",
    },
    imaHelp: "Sit. Tea. We don't have to talk. (We're going to talk.) Love you. — Ima",
    craving: "she misses {what}: a little under normal at the thing it helped",
    // the way back
    clinic: "And how much {what} are we having? …Mm-hm. Fewer. Start with fewer. Here's a pamphlet with a cartoon owl on it.",
    lineRow: { icon: "☎️", label: "I just need to talk", sub: "a volunteer · a thermos of bad coffee" },
    line: "📞 It's Mendy from Hatzalah. I'm not hanging up. Tell me about your day — I've got a whole thermos of bad coffee.",
    meetingHot: "🪑 Room 4B · the weekly meeting",
    meetingDone: "🪑 Room 4B · see you next week",
    meeting: [
        ["Room 4B", "Folding chairs in a circle. A coffee urn older than the building. A plate of slightly sad rugelach."],
        ["Chair lady", "Welcome! Coffee's terrible. Sit anywhere. Not that one — it folds."],
        ["Mr. Feldstein", "Day forty. Also I fixed my gutter. One thing at a time."],
        ["Lulu", "Hi. I'm Lulu. I… mostly came for the coffee."],
        ["Everyone", "Hi, Lulu."],
        ["Chair lady", "Same time next week. Bring a friend. Not THAT kind of friend."],
    ],
    clean: "{n} days, mamaleh. I noticed. I'm making your favourite. — Ima",
    badge: { id: "buzzClean", icon: "🪑", name: "Folding Chair", desc: "Kick a habit (and survive the coffee)" },
    // DUI escalation
    suspended: "🪪 Licence SUSPENDED for {n} days. The bus, the coach, Q's taxi — or the Tushla's ⚡ AUTO (it has its own licence, apparently).",
    licenceBack: "🪪 Licence back. Drive like Ima's in the passenger seat.",
    courtOrder: "Third time?! I'm not sending you to the clink — I'm sending you to Room 4B at City Hall. Folding chairs. Every week. GO.",
    licenceBeat: [["cop", "Licence and registration."], ["lulu", "…Does a library card count?"], ["cop", "Suspended. Your car's going on a little vacation. To the impound."]],
    // too much of a good thing
    jitters: "Three coffees. I can see SOUND.",
    coma: "Ate again. So… full… walking… is… a lot.",
};

export const LINES = {
    // the bar
    solMenu: "🍺 A drink · {n} 💰",
    solTooMany: "🍺 Another one · {n} 💰 (that's a lot)",
    sol: ["One house special — a Thirsty Scholar, light on the scholar.", "Here. Sip it like it owes you money.", "There you go, mamaleh. Slowly — this isn't seltzer."],
    solToo: ["That's your third. I'm writing it on a napkin so you remember.", "Okay. But you're WALKING home. Or the car is.", "You know the room's spinning less than you are, right?"],
    solAuto: "Let the car drive, mamaleh. That Tushla's got ⚡ AUTO — it drives straighter than you can stand.",
    solPoor: "{n} for a drink. You've got less. The seltzer's free, hon.",
    solCut: "That's enough for tonight, sweetheart. Sit. Have a pickle.",
    schlomoBack: "*steps aside* …Okay, okay. You look like you'd win.",
    hotelMenu: "🍸 Something stronger · {n} 💰",
    hotelSid: ["Since 1962 I've poured one of these. Here's another.", "On the rocks, like the old propeller plane's landing."],
    // aftermaths + people
    hangover: ["Why is the sun so LOUD.", "Never again. (Said everyone, always.)"],
    imaDrunk: "I can smell the bar from the KITCHEN. Sit. Eat. We'll talk tomorrow. — Ima",
    imaHung: "You look like a wet challah. Coffee's on the counter. — Ima",
    // Shvitz / brownies / Zoom
    shvitz: ["*glug* …I can hear colours.", "Okay. OKAY. Let's GO."],
    crash: "…and there's the crash. I'm a phone at 2%.",
    brownie: ["Bubbe's recipe. Bubbe has… a garden.", "Mmm. Everything is so… slow… and nice…"],
    hungry: "I could eat a whole kugel. A WHOLE one. Sideways.",
    ate: "Oh thank goodness. Food.",
    sleepy: "*yaaawn* …who made the day so long?",
    zoomBuy: "🕶️ Two little \"Zoom\"s. Don't fly with them. Don't get stopped with them. Don't tell your mother.",
    zoomTake: ["*gulp* …I'm awake. I'm SO awake.", "Down the hatch. Sleep is for people with time."],
    zoomDud: "…nothing. Was that a breath mint? The Fixer sold me a BREATH MINT.",
    zoomPoor: "🕶️ {n} for the pack. Come back when you're liquid.",
    zoomNone: "🕶️ Out of stock. Try never.",
    // law
    beat: [["cop", "Evening. You've been drifting like a shopping cart. Blow into this."], ["lulu", "*fwoooo* …is it supposed to play a kazoo tune?"], ["cop", "It plays a polka when you're over. It's playing the polka AND the encore."]],
    searched: [["cop", "Mind if I look in the glovebox? …Well, well. 'Zoom'?"], ["lulu", "They're… breath mints. Very strong breath mints."]],
    airport: "BEEP-BEEP-BEEP… Rex sits down. Rex NEVER sits down. \"Ma'am, step over here, please.\"",
    autoDui: "⚡ The car drove. You just sat there, legally. Smart.",
    // the 📱
    pocketTitle: "In her pocket",
    take: "💊 Take one",
    flush: "🚽 Get rid of them",
    fixerTag: "🕶️ the Fixer · knows a guy",
};
/** Court lines for the new charges (law.addCharge — DUI's own live in law/data.js with its weight). */
export const CHARGES = {
    zoom: { key: "POSSESSION OF ZOOM", name: POSS.charge, weight: 2,
        cop: ["Little pills called 'Zoom', Ms. Bruck. From a man in sunglasses.", "Breath mints don't come in a baggie labelled ZOOM."],
        lulu: ["I didn't even TAKE them! …that time.", "They could be fake! He's a very dishonest man!"],
        defense: "my client was sold, at best, a very expensive breath mint — there is no proof the 'Zoom' ever zoomed." },
    licence: { key: "SUSPENDED LICENCE", name: LICENCE.charge, weight: 2,
        cop: ["Your licence is suspended, Ms. Bruck. That means YOU don't drive. The car can't vouch for you."],
        lulu: ["The bus smells like egg salad!", "It was only a LITTLE bit of driving."],
        defense: "my client was driving to her meeting. Which this court ordered. Your Honor, it's a paradox." },
};
