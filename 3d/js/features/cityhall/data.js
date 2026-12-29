// features/cityhall — the words and the numbers. Cartoon, wholesome + silly (12+). No real politicians, no real parties,
// no real-world politics: the mayors are made up and every issue is a LOCAL, absurd one.
// (The one exception: roadmap 38's two parodies at the end of this file — the owner's request, with its guardrails.)

export const ID = "cityhall";

/** Midwood's mayor (roadmap 31): a communist-wannabe planner — POLICY satire only; the name is a pun on politics (the owner
 *  asked for one that rhymes with a real mayor's; no religion / ethnicity / looks, nobody singled out, every edict lands on
 *  everyone equally). ONE constant: swap the name here and everything follows. */
export const MIDWOOD_MAYOR = { name: "Mayor Marxdani", short: "Mayor Marxdani", last: "Marxdani" };

/** Per town: the building, its mayor, the colours. */
export const TOWNS = {
    lakewood: {
        name: "Lakewood City Hall", short: "city hall",
        title: "🏛️ LAKEWOOD CITY HALL", tagline: "Please take a number",
        sign: ["LAKEWOOD CITY HALL", "permits · taxes · complaints · ribbons"],
        signBg: "#F7F3EA", signFg: ["#1F2D63", "#6D4C41"],
        tints: { Walls: "#E9DFC9", Trim: "#FBF8F0", Roof: "#5D6B78", Accent: "#1F2D63" },
        mayor: {
            name: "Mayor Fishel Kugelman", short: "Mayor Kugelman", emoji: "🎩",
            colors: { Top: "#263238", Bottom: "#212121", Hair: "#9E9E9E" },
        },
        secretary: { name: "Mrs. Tziporah Gold", colors: { Top: "#7E57C2", Bottom: "#37474F", Hair: "#4E342E" } },
    },
    midwood: {
        name: "Midwood City Hall", short: "city hall",
        title: "🏛️ MIDWOOD CITY HALL", tagline: "Now serving: 37",
        sign: ["MIDWOOD CITY HALL", "est. whenever · now serving 37"],
        signBg: "#1B3A2B", signFg: ["#E8C766", "#F5F1E6"],
        tints: { Walls: "#C9B9A0", Trim: "#EDE6D8", Roof: "#3F6B4F", Accent: "#1B3A2B" },
        mayor: {
            name: MIDWOOD_MAYOR.name, short: MIDWOOD_MAYOR.short, emoji: "📢",
            colors: { Top: "#8E2B2B", Bottom: "#263238", Hair: "#3E2723" },
        },
        secretary: { name: "Mrs. Rivky Fein", colors: { Top: "#00897B", Bottom: "#263238", Hair: "#212121" } },
    },
};

/** Lulu walking past the building (once a visit, a light bubble). */
export const PASS = [
    "City hall. Where forms go to have more forms.",
    "The clock on the tower says ten to five. It always says ten to five.",
    "There's a statue of the mayor out front. The mayor paid for it. The mayor unveiled it.",
    "I could pay my parking tickets in there. Or I could keep walking. Keep walking.",
];

// ── the lobby ──
export const TICKET = {
    nowServing: 37,
    pulls: [
        "You're number {n}. They're on 37.",
        "Number {n}. The sign still says 37.",
        "Number {n}. A man next to you says he's been 38 since Chanukah.",
        "Number {n}. The machine also gives you a little paper cut.",
    ],
    tooMany: "The machine is out of paper. It blames you.",
};
export const WINDOWS = [
    { id: "permits", label: "PERMITS", emoji: "📝" },
    { id: "taxes", label: "TAXES", emoji: "💰" },
    { id: "complaints", label: "COMPLAINTS", emoji: "📣" },
];
export const CLOSED = [
    "The sign says BACK IN 5 MINUTES. The sign is very dusty.",
    "BACK IN 5 MINUTES. Someone wrote 'since 2009' under it.",
    "You knock. A voice says 'five minutes'. Nobody's there.",
];
export const CLERKS = {
    permits: [
        "Permits! What would you like to do? Wait — don't tell me. You need a permit to ask.",
        "Form 14-C is for porches. 14-D is for porches that WANT to be decks.",
        "Want to paint your door? Permit. Change the color back? Second permit.",
        "We stamp. It's what we do. *stamp*",
    ],
    taxes: [
        "Taxes window. No, you can't pay in kugel. We asked.",
        "If you owned a home, I'd have a bill for you. You'd love it.",
        "We take coins, coins, or coins. Exact change is appreciated.",
        "The mayor says taxes are LOW. The mayor doesn't pay them.",
    ],
    complaints: [
        "Complaints. Take a form. Write small, we're running out of paper.",
        "Your complaint goes in the box. The box goes to the mayor. The mayor goes to lunch.",
        "Is it about the geese? It's always about the geese.",
        "We get a lot of complaints about the complaints window. I file those too.",
    ],
};
/** "📣 File a complaint" → the options + what the clerk says back. */
/** 🕯️ Shabbos + Yom Tov: the building is open to walk about in, no window does anything (taxes can be paid from the 📱 the day before or after). */
export const RESTS = ["Closed for {day}. Even the take-a-number machine is resting.", "A sign: \"{day}. Come back after. The forms will still be here. The forms are always here.\""];
export const COMPLAINTS = [
    { opt: "🦢 The geese", reply: "The geese. Yes. Number 4,112 this year. The geese have a lawyer now." },
    { opt: "🚗 Double parking", reply: "Double parking! Noted. The man who takes these notes is double-parked right now." },
    { opt: "🕳️ The pothole on my street", reply: "The mayor cut a ribbon for that pothole. It's an official pothole now." },
    { opt: "📢 This window", reply: "A complaint about Complaints. I'll file it under 'brave'." },
];
export const BOARD = {
    lakewood: [
        "📌 NOTICE: The geese on Lake Dr are NOT to be fed. The geese have been told.",
        "📌 Ribbon cutting Tuesday: the new bench outside the bakery. Bring scissors (we lost ours).",
        "📌 Lost: one minivan, silver. Last seen: everywhere.",
        "📌 Town meeting moved to Thursday. Then Wednesday. Then nobody knows.",
        "📌 Reminder: the Kugel Ordinance is a real thing. Ask at the Taxes window.",
    ],
    midwood: [
        "📌 Alternate-side parking: Tuesdays and Fridays. And some Mondays. Good luck.",
        "📌 The mayor's office hours: whenever the People need him. (Tuesdays, 10 to 10:05.)",
        "📌 FOUND: a stroller on Avenue J. It's a double. It's huge. Please collect it.",
        "📌 The Q train is late. This is not news. This is a lifestyle.",
        "📌 Pizza tasting committee seeks volunteers. Many volunteers. Very many.",
    ],
};
/** The people waiting on the benches (two per visit). */
export const WAITING = [
    { name: "A man holding ticket 38", line: "Thirty-eight. Since Chanukah. I've made friends here. I've LOST friends here.", colors: { Top: "#5C6BC0" } },
    { name: "A lady knitting", line: "I'm on my third scarf. The line is on its first person.", colors: { Top: "#EF9A9A" } },
    { name: "A man with a folder", line: "I need a permit to apply for a permit. This folder is the application for the application.", colors: { Top: "#8D6E63" } },
    { name: "A bubbe with a thermos", line: "I brought soup. I'm not sharing. I'm here till Pesach.", colors: { Top: "#AB47BC" } },
];
export const SECRETARY = [
    "The mayor is VERY busy. He's in there. Being busy.",
    "Do you have an appointment? Nobody does. Go on in.",
    "If he offers you a pen with his name on it, take it. He has nine thousand.",
    "He's practicing his ribbon cutting. Knock first.",
];
export const OUT_CUTTING = "The mayor's out. Ribbon cutting. He'll be back when the ribbon's cut.";

// ── the mayors ──
export const MAYOR = {
    lakewood: {
        hello: ["Ah! A voter! Or a future voter. Or a friend of a voter. Welcome!", "Fishel Kugelman. Mayor. Ribbon cutter. You've seen my statue?"],
        done: [
            "What have I done for this town? I cut the ribbon on the new pothole on Route 9. A beautiful pothole.",
            "I opened a bench. A BENCH. People sit on it every day. You're welcome.",
            "I named a speed bump after my mother. She's very proud. She drives around it.",
            "Have you SEEN Midwood's new mayor? One cabbage! Suddenly my ribbons look like a golden age.",
        ],
        selfie: "A selfie? Wait — my good side. That's the other side. Hold on. *turns* Perfect.",
        bye: ["Remember: Kugelman! It's like kugel, but a man!", "Tell your friends. Tell your friends' friends. Mostly tell their parents."],
        poster: ["RE-ELECT", "MAYOR KUGELMAN", "He cut it. He'll cut it again."],
    },
    midwood: {
        hello: [`${MIDWOOD_MAYOR.last}! Mayor of the People! You're a People! Welcome, comrade-constituent!`, "Come in! Mind the line. Everything has a line now. It's fairer that way."],
        done: [
            "What have I done? The People's Grocery! Everyone gets the same thing. Today it's a cabbage. One. We're sharing it.",
            "Free buses! Totally free. Free to ride, free to wait for. Mostly free to wait for.",
            "A Five-Year Plan for the pothole on Avenue L. Year one: we look at it. Very carefully.",
            "I froze the rent! And the boilers, by accident. The People are… very cool about it.",
        ],
        selfie: "A selfie? For the People's Archive! Hold it level — every photo the same height. Equality!",
        bye: ["Go in solidarity! And in a line. Single file.", "Remember: what's mine is yours. What's yours is… under review."],
        poster: ["THE PEOPLE'S MAYOR", MIDWOOD_MAYOR.last.toUpperCase(), "Everything for everyone (eventually)"],
    },
};

// ── ribbon cuttings out in town (ribbon.js) ──
/** What the mayor is opening today (absurd, tiny, local). */
export const RIBBONS = {
    lakewood: [
        { what: "the new pothole", speech: "This pothole will serve our town for many years!" },
        { what: "a bench", speech: "A bench! For sitting! On! Today we sit as one!" },
        { what: "a speed bump", speech: "I name this speed bump… Bump Kugelman!" },
        { what: "a parking meter", speech: "A meter! Feed it coins! It is always hungry, like our town!" },
    ],
    midwood: [
        { what: "the People's Empty Lot", speech: "Nothing here! And it belongs to EVERYONE. Nothing for all!" },
        { what: "the People's Bus Stop", speech: "A free bus stops here! Will stop here. In the Five-Year Plan." },
        { what: "the People's Bench", speech: "We removed the old bench so everyone gets this one. It arrives in the spring!" },
        { what: "the People's Pothole", speech: "Year one of the plan: we honor the pothole. Year two: we discuss it." },
    ],
};
export const RIBBON_CROWD = ["👏", "Mazel tov!", "Speech!", "*polite clapping*", "Is there food?", "Is that it?"];
export const RIBBON_LULU = [
    "He's cutting a ribbon for a pothole. Our tax money at work.",
    "Is that… the mayor? Opening a trash can? Iconic.",
    "Somebody give that man smaller scissors.",
];
export const RIBBON_HELP = {
    ask: "You! Young lady! Hold the other end of the ribbon! For the town!",
    opts: ["🎀 Hold the ribbon", "📸 Take a photo", "🚶‍♀️ Keep walking"],
    held: "*SNIP* — and the crowd goes mild!",
    photo: "Got it. The mayor, mid-snip, eyes closed. Perfect.",
    walk: "She keeps walking. The mayor cuts it himself. With some difficulty.",
    // 🎩 roadmap 58 (features/power): the mayor's favour — SHE cuts this one
    hersAsk: "Our friend is here! Ladies and gentlemen — the scissors go to HER. Careful, they're heavier than they look.",
    hersOpts: ["✂️ Cut the ribbon", "Not yet"],
    hersCut: "*SNIP* — made possible by a friend of the town. Three people clap. One of them is the mayor.",
};
/** Timing: one ribbon cutting at most every `gap` s on foot in town, ≤ perRun a run. */
export const RIBBON_TUNE = { gap: [150, 260], firstAfter: 45, perRun: 2, near: [22, 40], life: 40 };

// ── stage 2: property tax, silly fees, the lien (tax.js, fees.js) ────────────────────────────────────────────────
// A GENTLE coin sink: billed only on days she actually plays, never taken by itself (she pays at the Taxes window or
// from the 📞 Phone), never below 0, never takes a home away (real estate's Abandoned Kugel Ordinance is the only thing
// that touches ownership). Unpaid bills only get letters, a silly lien notice and — if she likes — a day in court.
export const TAX = {
    rate: 0.002,          // of a home's listed price, per played day (a 7,000 rowhouse ≈ 14 · a 16,000 house ≈ 32)
    dayCap: 50,           // at most this much tax a played day across ALL her homes (scaled down to fit)
    owedCapDays: 7,       // unpaid tax stops growing at this many days' worth (the town gets bored)
    letterAt: 3,          // played days a tax bill can sit unpaid before the stern letter
    lienAt: 6,            // … before the lien notice (+ the lien fee below, and a case in Courtroom 2B)
    lienFee: 10,          // "lien processing" (a silly fee on the lien; the court can waive it)
};
/** Silly fees: tiny, jokes, at most FEE_CAP a real day in total, mailed to the 📱 inbox quietly. Unpaid ones simply expire
 *  after `expire` played days ("the city lost the paperwork") — no letters, no lien, nothing else. */
export const FEE_CAP = 10;
export const FEES = {
    honk: { what: "🔊 Loud-honk surcharge", amount: 2, why: "We counted six honks in thirty seconds. That's a lot of honk." },
    hydrant: { what: "🚒 Parking near a hydrant (in spirit)", amount: 3, why: "There was no hydrant. But there COULD have been." },
    porch: { what: "🪑 Porch-sitting license", amount: 3, why: "You own a porch. Sitting on it requires a license. You're welcome." },
    complaint: { what: "📣 Complaint filing fee", amount: 1, why: "Your complaint has been received. So has this fee." },
    inspection: { what: "📋 Inspection finding", amount: 3, why: "Inspector's note: see attached. (Nothing is attached.)" },
};
export const FEE_TUNE = { expire: 7, honkN: 6, honkWindow: 30, hydrantChance: 0.3, porchChance: 0.4 };
export const TAX_LINES = {
    from: "City Hall", emoji: "🏛️", color: "#455A64",
    bill: (n, homes, all = n) => `Your property tax for today: ${n} coins for ${homes === 1 ? "your home" : homes + " homes"}.${all > n ? ` With what was still open, you owe ${all} coins.` : ""} Pay at the Taxes window, or call City Hall on your phone.`,
    fee: f => `${f.what}: ${f.amount} coins. ${f.why}`,
    letter: n => `A STERN LETTER. You owe ${n} coins in property tax. Please pay soon. We're not angry. We're disappointed.`,
    lien: (n, fee) => `LIEN NOTICE. You still owe ${n} coins, so the town now has a claim on your mailbox flag until you pay. That's a lien, and it cost you ${fee} of those coins. Pay, or fight it in Courtroom 2B.`,
    paid: n => `Thank you! ${n} coins received. The mayor will spend it wisely. (He won't.)`,
    lifted: "Good news: the lien on your mailbox flag is lifted. The flag may go up again.",
    expired: "We lost the paperwork on some of your fees. Consider them forgiven. Please don't tell anyone.",
};
/** The Taxes window (and the phone contact) when there's something to pay. */
export const TAX_WINDOW = {
    nothing: ["You don't owe the town a thing! That's rare. I'm going to frame this moment.", "All paid up. Go enjoy your town. It's partly yours now."],
    owe: (n, k) => `You owe ${n} coins — ${k} ${k === 1 ? "bill" : "bills"}. Would you like to pay?`,
    payAll: n => `💰 Pay it all — ${n} 💰`,
    payPart: n => `💰 Pay what I can — ${n} 💰`,
    confirm: n => `✍️ Pay — ${n} 💰`,
    list: "📋 What are these for?",
    later: "‹ Not today",
    broke: "You can't cover even one bill right now. That's okay. The town will wait. The town is very patient. Mostly.",
    done: ["*stamp* PAID. Look at you. A model citizen.", "*stamp stamp* Done! The stamp is my favorite part."],
};
/** ⚖️ Fighting the lien in Courtroom 2B (one hearing; won = the lien fee waived + the lien lifted; lost = pay the bills
 *  now — only as much as she has). */
export const LIEN_COURT = {
    counsel: { name: "THE TOWN ATTORNEY", emoji: "📁", color: "#455A64" },
    open: "Case number 412: The Town versus Lulu, about the lien on her mailbox flag. If she wins, it's gone. If she loses, she pays today.",
    town: ["Your honor, the defendant owes property tax. We have a spreadsheet. It has COLORS.", "Your honor, the town needs this money. The mayor has ribbons to buy."],
    judgeAsk: "Young lady. What do you have to say about this lien?",
    defence: [
        { label: "📬 \"A lien on my mailbox FLAG? Is that even a thing?\"", judge: "…I'll be honest. I had to look it up." },
        { label: "🥧 \"I'll pay. I was busy. I brought kugel.\"", judge: "The court does not accept kugel. The court would like to see the kugel." },
        { label: "🧾 \"The city lost my paperwork. Twice.\"", judge: "That does sound like the city." },
    ],
    won: "The lien is GONE, and so is the fee for it. Pay your tax when you can. Next case!",
    lost: (n, all) => `The lien stays. The defendant pays ${n} coins today${all ? "" : " — what she has — and the rest when she can"}. Next case!`,
    nothing: "There's nothing to rule on. The lien has been paid. Why are we all here? Go home, everybody.",
    docket: "📋 NOW: The Town v. Lulu — the mailbox-flag lien",
    label: "⚖️ Fight the lien on your mailbox flag",
    win: 0.5,
};
export const CONTACT = { name: "City Hall", tag: "Pay property tax and fees" };

// ── stage 3: permits + inspectors (permits.js, inspect.js) ───────────────────────────────────────────────────────
// A permit is never needed BEFORE she does something (nothing is ever blocked): when she does a thing the town has a form
// for, a quiet note asks her to come in. The errand is three short steps: fill in the form (two silly questions) at
// PERMITS → a stamp at TAXES (or COMPLAINTS, when Taxes is "back in 5 minutes") → back to PERMITS: granted. Free.
// An unpermitted thing just makes the inspector's visit a bit more likely (a tiny finding fee, within the fee cap).
export const PERMITS = {
    tenant: { form: "Form 12-T", what: "renting out your home", why: "You got a tenant! Lovely. The town has a form for that." },
    shop: { form: "Form 40-S", what: "opening a shop", why: "A shop! Commerce! The town LOVES commerce. The town also loves forms about commerce." },
    porch: { form: "Form 14-C", what: "changing your porch", why: "Your porch looks different. The town noticed. The town always notices." },
    door: { form: "Form 9-D", what: "a new front door", why: "A new front door! Doors need permits. Ask anyone. Ask the door." },
    mailbox: { form: "Form 2-M", what: "a new mailbox", why: "A new mailbox. The post office is fine with it. The town is not. Yet." },
    yard: { form: "Form 31-Y", what: "changing your front yard", why: "Something's new in your yard. The town would like to know what." },
};
/** decor's outside slots that need a permit (decor:place {slot}). */
export const PERMIT_SLOTS = { porch: "porch", door: "door", mailbox: "mailbox", lawn: "yard" };
export const PERMIT_LINES = {
    note: p => `📝 You need a permit for ${p.what} (${p.form}). No rush. Come to City Hall's Permits window when you can.`,
    start: p => `${p.form}! In triplicate. Two questions. Pens are on a string. The string is short.`,
    questions: [
        { q: "Question 1: Is the thing taller than a goose?", a: ["🦢 Taller", "🦢 Shorter", "🦢 It IS a goose"] },
        { q: "Question 2: Did your neighbor complain?", a: ["😇 Not yet", "😬 Loudly", "🤷 Which neighbor?"] },
        { q: "Question 3: Will it be finished before Pesach?", a: ["✅ Yes", "🙏 Please", "😂 Which Pesach?"] },
    ],
    toStamp: windowName => `Lovely. Now take it to the ${windowName} window for a stamp. Then come back to me.`,
    stampLabel: "🖃 Get your form stamped",
    stamp: ["*STAMP* There. That's a good stamp. One of my best.", "*stamp… stamp… STAMP* Sorry, the first two were practice."],
    borrowed: "Taxes is out, so the stamp's here today. Don't tell Taxes.",
    backLabel: "📝 Hand in your stamped form",
    granted: p => `PERMIT GRANTED! ${p.form}, for ${p.what}. Frame it. Laminate it. Love it.`,
    none: "No forms for you today! Unless you'd like one. We have so many.",
};
export const INSPECTOR = {
    pinchas: { name: "Inspector Pinchas", key: "hustle_detective", fallback: "npcMan", colors: { Coat: "#455A64" }, emoji: "📋" },
    pnina: { name: "Inspector Pnina", key: "npcWoman", fallback: "npcWoman", colors: { Top: "#1565C0", Bottom: "#0D47A1" }, emoji: "📋" },
};
export const FINDINGS = [
    "Your doorbell rings in the wrong key. Violation 7-B.",
    "This step is a quarter-inch taller than the other steps. I measured. Twice.",
    "Your welcome mat says WELCOME. Did you get a permit to be welcoming?",
    "The grass is TOO green. Suspiciously green.",
    "Your house number is in a font the town doesn't recognize.",
    "There's a squirrel living in your gutter. Does it pay rent? It should pay rent.",
];
export const INSPECT_LINES = {
    hello: "Inspection! Don't mind me. Just inspecting. Inspect-inspect.",
    opts: ["📄 Show my permit", "🙄 Fine, write it up", "🍩 A small \"donation\"?", "👋 Walk away"],
    permit: ["A permit. In order. Hmph. Fine. Everything's fine. *leaves, disappointed*", "Stamped AND signed? …Have a lovely day, I suppose."],
    noPermit: "Show me what? There's no permit on file. Tsk.",
    writeUp: "Written up! A small finding fee. It'll be in your phone. Have a nice day!",
    donation: ["What donation? I didn't see a donation. I didn't see anything. *pockets it* Everything's PERFECT.", "For the Inspectors' Benevolent Kugel Fund? How generous. No violations here!"],
    pnina: "Bribes? I'm Pnina. I'm by the book. The book says: finding fee.",
    walk: "Walking away won't fix the doorbell, young lady!",
    nervous: "Oh — it's YOU. Everything's fine! Perfect house! Bye!",
    broke: "No coins? Then no donation. Then — a finding.",
};
/** Shops the inspector inspects as she walks by (bubbles only): spot key → lines. */
export const SHOP_INSPECT = {
    pizza: ["This pizza is TOO round. Who approved this roundness?", "Cheese level: excessive. I'll allow it. *takes a slice*"],
    makolet: ["These pickles are too pickled. Write it up!", "Expiry date: tomorrow. Suspicious. Very suspicious."],
    bakery: ["The challah has six strands. The code says six. …Fine. *takes one anyway*", "This babka is too chocolatey. I'll confiscate a sample."],
};
export const INSPECT_TUNE = { near: 30, chance: 0.6, findingFee: 3, donation: 3, shopGap: [120, 240], shopPerRun: 1 };

// ── stage 4: protests about absurd LOCAL issues (protest.js) ─────────────────────────────────────────────────────
// Never real-world politics, never a real group, nothing mean — neighbours with hand-written signs. One a town at a time,
// on the sidewalk in front of its spot, during the town's protest hours; the topic follows the real day.
export const PROTESTS = [
    { id: "eruv", at: "cityhall", signs: ["THE ERUV WIRE IS CROOKED", "STRAIGHTEN IT!", "WE CAN SEE THE SAG"], chant: ["WHAT DO WE WANT?", "A STRAIGHT WIRE!", "WHEN DO WE WANT IT?", "BEFORE SHABBOS!"],
        about: "The eruv wire on the corner sags. Only a little. They've been here since Tuesday." },
    { id: "sauce", at: "pizza", signs: ["BRING BACK THE OLD SAUCE", "TOO SWEET!", "WE WANT TANGY"], chant: ["WHAT DO WE WANT?", "THE OLD SAUCE!", "WHEN DO WE WANT IT?", "BY DINNER!"],
        about: "The pizza shop changed its sauce. It's sweeter now. The neighborhood has FEELINGS about it." },
    { id: "parking", at: "cityhall", signs: ["ALTERNATE-SIDE = ALTERNATE SANITY", "PICK A SIDE!", "TUESDAYS ARE CHAOS"], chant: ["WHICH SIDE?", "THIS SIDE!", "WHICH DAY?", "NOBODY KNOWS!"],
        about: "Alternate-side parking. Nobody knows which side. Nobody knows which day. Everyone's angry at the sign." },
    { id: "kugel", at: "cityhall", signs: ["REPEAL THE KUGEL ORDINANCE", "HANDS OFF OUR HOMES", "KUGEL IS NOT A CRIME"], chant: ["WHAT DO WE WANT?", "OUR HOUSES!", "WHAT DO WE BRING?", "KUGEL!"],
        about: "The Abandoned Kugel Ordinance! Two weeks away and the town takes your house. They brought a kugel to make a point." },
    { id: "strollers", at: "cityhall", signs: ["SHARE THE SIDEWALK", "DOUBLE STROLLERS = DOUBLE TROUBLE", "SINGLE FILE PLEASE"], chant: ["WHOSE SIDEWALK?", "OUR SIDEWALK!", "HOW MANY WIDE?", "ONE STROLLER!"],
        about: "Double strollers on the sidewalk. Half of them are pushing double strollers right now. It's complicated." },
];
/** When Lulu caused it: she got the loud-honk surcharge today → the town protests HER honking (a marcher points). */
export const PROTEST_HONK = { id: "honk", at: "cityhall", signs: ["STOP THE HONKING", "HONKING IS NOT A LANGUAGE", "WE KNOW IT'S YOU"], chant: ["WHAT DO WE WANT?", "QUIET!", "WHO'S HONKING?", "SHE IS!"],
    about: "They're protesting all the honking. They keep looking at you." };
export const PROTEST_HOURS = { lakewood: [[10, 13], [15, 19]], midwood: [[11, 14], [16, 20]] };
export const PROTEST_LINES = {
    spot: "🪧 THE PROTEST",
    opts: ["🪧 Join in", "📢 What's it about?", "🚶‍♀️ Walk on"],
    join: "Grab a sign! Chant with us! When the word lights up, press ✕!",
    great: ["Now THAT's a chant! Somebody get her a megaphone!", "She's a natural! Next week, the geese!"],
    ok: ["Not bad! A little off the beat. Like the eruv wire.", "Good enough! Passion counts!"],
    bad: ["…we'll work on it. Passion counts. Mostly.", "Was that a chant or a sneeze? Either way, welcome."],
    honk: ["HONK IF YOU AGREE!", "SHE HONKED! SHE AGREES!", "*cheering*"],
    pointHonk: "IT'S HER! THE HONKER!",
    lulu: ["A protest about the eruv wire. This town, I swear.", "Hand-written signs. Somebody's bubbe made those.", "They brought folding chairs to a protest. Of course they did."],
    // (ci/protest-sync: she walks into the picket line / drives up onto it — a bump, never a hurt)
    bump: ["Excuse me! This is a PICKET line!", "Watch the sign, it's laminated!", "Join or go around, sweetie!", "Single file, please!"],
    carBump: ["HEY! We have a PERMIT!", "This is a SIDEWALK!", "Honk, don't park!", "We're not moving! …okay we're moving a little."],
};
export const PROTEST_TUNE = { marchers: 9, beat: 0.95, window: 0.32 };

// ── stage 5: the corruption thread (story.js) ────────────────────────────────────────────────────────────────────
// Per town, a small story: the PERMIT EXPEDITER on the lobby bench ("skip the line"), the PAVING CONTRACT on the notice
// board (one bid: the mayor's brother-in-law), his crew repaving the perfectly smooth street in front of city hall — and
// Lulu can EXPOSE it (📸 a photo → 📰 the local paper or 🕵️ Internal Affairs) or PROFIT a little (a cut, hush money),
// with a risk (now and then it's a sting). Every payout is once per town and capped per real day (STORY_PAY.dayCap).
export const STORY = {
    lakewood: { firm: "Feivish Asphalt", boss: "Feivish", rel: "the mayor's brother-in-law", paper: "The Lakewood Kvetch", street: "Minivan Way" },
    midwood: { firm: "The People's Paving Collective", boss: "Comrade Feld", rel: "the mayor's campaign manager", paper: "The Midwood Kvetch", street: "Avenue K" },
};
export const STORY_PAY = { expedite: 5, cut: 45, hush: 50, paper: 60, ia: 60, dayCap: 120, sting: 0.15 };
export const STORY_LINES = {
    expediter: { name: "Shmuly the Expediter", emoji: "🕴️" },
    expHello: "Psst. Permits? Lines? Forms? I make them go away. For a small fee. Very small. Tiny.",
    expOffer: n => `Your permit, granted today, no stamps, no questions. ${n} coins. Cash. Well — coins.`,
    expOpts: n => [`💸 Do it your way · ${n} 💰`, "📝 I'll do it the normal way", "🤨 Who ARE you?"],
    expWho: s => `Me? I'm a friend of ${s.boss}. ${s.boss} is ${s.rel}. Everybody's somebody's somebody.`,
    expDone: "Done! Your permit is in the system. Which system? THE system. Don't worry about it.",
    expNone: "No forms waiting? Then I'm just a man on a bench. Nice day, isn't it?",
    board: s => `📌 PAVING CONTRACT AWARDED: ${s.firm}. Number of bids: 1. (${s.boss} is ${s.rel}. Pure coincidence.)`,
    boardLulu: "One bid? ONE? I've seen more bids at a kiddush auction.",
    crewSpot: s => `🚧 ${s.firm.toUpperCase()}`,
    crewLines: s => [`Repaving ${s.street}! Again! Fourth time this year!`, "It was smooth. Now it'll be SMOOTHER.", "Smile! You're standing on a government contract!"],
    crewOpts: ["📸 Snap a photo", "🤝 \"Need a hand? For a cut.\"", "🚶‍♀️ Walk on"],
    snapped: "Got it. A perfectly smooth road, being repaved. With the mayor's brother-in-law's name on the truck.",
    cut: s => `${s.boss} hands her a few coins to "hold a cone". Nobody asks why a cone needs holding.`,
    sting: "Internal Affairs! That was a sting, miss. The cone was a camera.",
    capped: "That's enough cones for one day.",
    // the City Hall phone contact, with the photo
    phoneHave: s => `📸 You have a photo of ${s.firm} repaving a smooth street.`,
    phoneOpts: s => [`📰 Send it to ${s.paper} (+${STORY_PAY.paper} 💰)`, `🕵️ Send it to Internal Affairs (+${STORY_PAY.ia} 💰)`, `💰 Sell it back to ${s.boss} (+${STORY_PAY.hush} 💰)`],
    paper: s => `${s.paper.toUpperCase()}: "ROAD REPAVED FOR FOURTH TIME; ROAD 'FINE BEFORE', SAY NEIGHBOURS." ${s.firm}'s contract is cancelled.`,
    ia: s => `Internal Affairs: thank you. ${s.boss} has been reassigned to pothole duty. Real potholes. Many of them.`,
    hush: s => `${s.boss}: "What photo? There's no photo. Here's some coins. There's no coins either."`,
    after: {
        exposed: { lakewood: "The paper? THE PAPER? …I've decided to cut fewer ribbons for a while. Maybe one a week.", midwood: "The paper printed it? The People's Paper? …I'll have a committee look at the paper." },
        partner: { lakewood: "Ah, my brother-in-law's friend! Wonderful person. Very discreet. Like a speed bump.", midwood: "Ah, a friend of the Collective! Wonderful. Everything we have is shared. Except that photo." },
    },
};

// ── roadmap 31: Midwood's mayor's edicts (mayor.js) ───────────────────────────────────────────────────────────────
// One is "today's" (the real day); Midwood's protests, the notice board, the Complaints window and a Courtroom 2B case are
// about it. Every edict lands on EVERYONE equally (the joke is a one-size-fits-all planner who doesn't know the
// neighbourhood). Striking one down in court (mayor.js) is a small win for the residents: it stays struck for good.
export const EDICTS = [
    { id: "grocery", title: "The People's Grocery", notice: "📜 EDICT 1: The People's Grocery is OPEN. Today's selection: one cabbage. Please share.",
        signs: ["MORE THAN ONE CABBAGE", "THE LINE GOES TO QUEENS", "WE WANT CHOICES"], chant: ["WHAT DO WE WANT?", "TWO CABBAGES!", "WHEN DO WE WANT THEM?", "BEFORE DINNER!"],
        about: "The People's Grocery has one cabbage. The line is four blocks long. Nobody's sure who gets the cabbage." },
    { id: "buses", title: "Free buses", notice: "📜 EDICT 2: All buses are now FREE. Bus arrival times are also free (to imagine).",
        signs: ["FREE BUSES THAT EXIST", "WE'VE BEEN HERE SINCE TUESDAY", "A BUS. ANY BUS."], chant: ["WHAT DO WE WANT?", "A BUS!", "WHEN DO WE WANT IT?", "EVER!"],
        about: "The buses are free now. They also stopped coming. Somebody brought a folding chair. Then a tent." },
    { id: "rent", title: "The rent freeze", notice: "📜 EDICT 3: Rent is FROZEN. (Note: boilers also frozen. Unrelated. Under review.)",
        signs: ["UNFREEZE THE BOILERS", "WE CAN SEE OUR BREATH", "FROZEN RENT, FROZEN TOES"], chant: ["WHAT DO WE WANT?", "HEAT!", "WHEN DO WE WANT IT?", "BEFORE WINTER!"],
        about: "He froze the rent so hard the boilers froze too. Everyone's wearing three coats indoors." },
    { id: "pothole", title: "The Five-Year Plan for one pothole", notice: "📜 EDICT 4: The Five-Year Plan for the pothole on Avenue L. Year 1: observing the pothole.",
        signs: ["FILL IT THIS YEAR", "IT'S ONE POTHOLE", "WE HAVE A SHOVEL"], chant: ["ONE POTHOLE!", "FIVE YEARS!", "ONE SHOVEL!", "FIVE MINUTES!"],
        about: "A Five-Year Plan for one pothole. Year one is 'looking at it'. Someone offered to fill it with a shovel. Not approved." },
    { id: "kugel", title: "The People's Kugel Kitchen", notice: "📜 EDICT 5: All kugel will now be made in ONE People's Kugel Kitchen. One flavor. For fairness.",
        signs: ["LET US PICK OUR KUGEL", "ONE FLAVOR IS NOT A FLAVOR", "HANDS OFF MY RECIPE"], chant: ["WHOSE KUGEL?", "OUR KUGEL!", "HOW MANY FLAVORS?", "ALL OF THEM!"],
        about: "He 'seized the means of kugel production'. Now there's one kitchen and one flavor. It's beige." },
    { id: "avenue", title: "Avenue K-for-Kollective", notice: "📜 EDICT 6: Avenue K is renamed 'Avenue K-for-Kollective'. All maps are now wrong. Thank you.",
        signs: ["WE LIKED AVENUE K", "THE DELIVERY GUY IS LOST", "IT'S ONE LETTER"], chant: ["WHAT'S IT CALLED?", "AVENUE K!", "JUST K?", "JUST K!"],
        about: "He renamed Avenue K to 'Avenue K-for-Kollective'. Every delivery in the neighborhood went to the wrong place." },
    { id: "bench", title: "The People's Bench", notice: "📜 EDICT 7: The old bench is removed so everyone can share the People's Bench. Arriving: spring (which spring: TBD).",
        signs: ["WHERE DO WE SIT", "GIVE US BACK THE OLD BENCH", "STANDING IS NOT A PLAN"], chant: ["WHERE DO WE SIT?", "NOWHERE!", "WHERE'S THE BENCH?", "SPRING!"],
        about: "He took away the old bench so everyone could share a new one. The new one hasn't come. The bubbes are standing. They're not happy." },
    { id: "tickets", title: "The parking-ticket quota", notice: "📜 EDICT 8: A parking-ticket quota 'for the collective'. Every car gets one. Even the parked ones. ESPECIALLY the parked ones.",
        signs: ["TICKETS ARE NOT A HARVEST", "I WAS PARKED LEGALLY", "THE QUOTA IS SILLY"], chant: ["WHO GETS A TICKET?", "EVERYONE!", "IS THAT FAIR?", "NO!"],
        about: "A ticket quota 'for the collective'. Malka the meter maid says even SHE thinks it's too much." },
    { id: "umbrella", title: "One umbrella per block", notice: "📜 EDICT 9: To save resources: one shared umbrella per block. Please take turns. Quickly.",
        signs: ["ONE UMBRELLA PER BLOCK?!", "IT'S RAINING ON 40 PEOPLE", "WE OWN UMBRELLAS"], chant: ["HOW MANY UMBRELLAS?", "ONE!", "HOW MANY PEOPLE?", "WET ONES!"],
        about: "One shared umbrella per block. Today it rained. Forty people under one umbrella. It went badly." },
    { id: "bread", title: "The People's Loaf", notice: "📜 EDICT 10: All bread in the borough will now be one standard shape: the People's Loaf (a brick).",
        signs: ["BREAD SHOULD NOT BE A BRICK", "LET BAKERS BAKE", "SHAPES ARE GOOD"], chant: ["WHAT DO WE WANT?", "SHAPES!", "WHAT DO WE GET?", "BRICKS!"],
        about: "Every bakery now has to bake the same shape: a brick. The bakers are furious. The bread is also furious." },
    { id: "shops", title: "The People's Price Ceiling", notice: "📜 EDICT: The People's Price Ceiling. Nothing in a Midwood shop may cost more than one and a half times what it cost. A kugel is a kugel.",
        signs: ["MY KUGEL HAS THREE STARS", "A KUGEL IS NOT JUST A KUGEL", "LET ME CHARGE FOR CRISPY EDGES"], chant: ["WHAT'S THE PRICE?", "TOO LOW!", "WHO SAYS SO?", "THE PEOPLE!"],
        about: "The mayor says no Midwood shop may charge more than one and a half times what a thing cost. The shopkeepers want a judge to throw it out." },
];
export const MAYOR31 = {
    complaint: { opt: "📜 The mayor's latest edict", reply: e => `About "${e.title}"? You and the whole neighborhood. This window got four hundred today. Fine — yours goes to Courtroom 2B. The judge will hear you. Bring the neighbors.` },
    struckNotice: e => `📜 STRUCK DOWN BY THE COURT: "${e.title}". (The mayor says he will appeal to the People. The People said no.)`,
    staff: ["*sighs* Another edict came down this morning. I'm out of stamps that say EDICT.", "Off the record? I miss Pickleman. He only cut ribbons."],
    lulu: ["'The People's' everything. The People never asked.", "One cabbage. For the whole neighborhood. That's the plan.", `${MIDWOOD_MAYOR.short}'s face is on every lamppost. Even the broken ones.`],
};
/** Pickleman lost by 3 votes: a pickle stand outside Borough Hall, demanding a recount every single day. */
export const PICKLEMAN = {
    name: "Hershel Pickleman", emoji: "🥒", colors: { Top: "#3E4A3D", Bottom: "#1B1B1B", Hair: "#5D4037" },
    spot: "🥒 PICKLEMAN'S RECOUNT",
    lines: [
        "Three votes! I lost by THREE votes! I demand a recount. Again. Today's recount: I lost by three votes.",
        "Pickle? Free pickle with every signature. Sign here: 'RECOUNT'. No, the pickle's not a bribe. It's a pickle.",
        "Under me you had ribbons. RIBBONS! Now you have one cabbage. Think about it.",
        "I called the Board of Elections. They said 'not you again'. That's practically a yes.",
        "My nephew counted the votes. He got four. Recounted. Three. We're going to court. Small claims. Very small.",
    ],
    hello: ["RECOUNT! …oh, hi Lulu. Pickle?", "Three votes, Lulu. THREE."],
};
/** ⚖️ Courtroom 2B (Midwood): Lulu gets today's edict struck down. One hearing a real day; nothing pays. */
export const EDICT_COURT = {
    counsel: { name: "THE PEOPLE'S LAWYER", emoji: "📢", color: "#8E2B2B" },
    title: e => `THE NEIGHBORS v. THE PEOPLE'S MAYOR — "${e.title}"`,
    label: "⚖️ Challenge the mayor's edict",
    docket: e => `📋 NOW: The Neighbors v. the People's Mayor — "${e.title}"`,
    open: e => `Case 2B: the neighborhood challenges the edict known as "${e.title}". All rise. Or sit. Equally.`,
    people: ["Your honor, the edict is for EVERYONE. Everyone hates it equally. That's fairness.", "The mayor asks the court to note: he means well. He also meant well the last nine times."],
    judgeAsk: "Young lady. You've brought half the neighborhood with you. Why should this edict go?",
    defence: [
        { label: "📏 \"It treats everyone the same — badly.\"", judge: "Equal misery is still misery. Noted." },
        { label: "🗳️ \"Nobody asked the neighbors.\"", judge: "Did ANYONE ask the neighbors? …No hands. Interesting." },
        { label: "🥒 \"Even Pickleman wouldn't do this.\"", judge: "That's a low bar. And yet. Here we are, under it." },
    ],
    ruling: e => `The court strikes down "${e.title}". The neighborhood may go home. Single file is NOT required.`,
    lulu: "We won! Small win. Still a win.",
    allStruck: "📋 2B — every edict is struck down this week. The mayor is drafting new ones. Rest while you can.",
};

// ══ roadmap 38 — the owner's two requested parodies (2026-11-27). The ONE exception to "never real-world politics", with
//    guardrails written in (ARCHITECTURE › City hall): the joke is the BEHAVIOUR — blaming a neighbourhood shop for a foreign
//    conflict; conspiracy cranks at a town meeting — never a people. No ethnic, national or religious markers on anyone; no
//    flags; no real slogans; nothing about any war; nobody is "the enemy"; nothing pays; no pop-ups. Rates are ONE number each.
/** 🪧 "THE WRONG ADDRESS" — Midwood, lunchtime: a small, confused crowd has decided a shop "sells land in Israel". */
export const WRONG_ADDRESS = {
    rate: 0.5,                          // ← the share of eligible real days it happens on (the owner: about 1 day in 2)
    hours: [11.5, 15], town: "midwood",
    leaveEvery: 45,                     // s (while she's within 60 m): one more protester gives up and buys lunch
    shops: {
        pizza: { spot: "pizza", name: "Slice of Sinai", kind: "PIZZA PLACE", owner: "Moishe", emoji: "🍕", goods: "pizza", sample: "a garlic knot",
            item: "a slice", price: 3, after: "(after this slice)", chant: "A SLICE!", crowd: 4.2, counter: -10.5 },
        bakery: { spot: "bakery", name: "Challah-Day Inn", kind: "BAKERY", owner: "Mrs. Feldman", emoji: "🥐", goods: "challah and babka", sample: "a piece of babka",
            item: "a babka", price: 4, after: "(after this babka)", chant: "BABKA!", crowd: 4.2, counter: 8.8 },
        makolet: { spot: "makolet", name: "Yanky's makolet", kind: "MAKOLET", owner: "Yanky", emoji: "🥒", goods: "pickles, milk and lottery tickets", sample: "a pickle",
            item: "a pickle", price: 1, after: "(after this pickle)", chant: "PICKLES!", crowd: -4.2, counter: 5.2 },
    },
    // the premise: the crowd's own photocopied flyer (the only place the subject appears; nothing argues it either way)
    flyer: [["THIS SHOP SELLS", "LAND IN ISRAEL"], ["THIS SHOP SELLS LAND", "…PICKLES? (?)"]],
    signs: [
        ["BOYCOTT THIS {KIND}", "{AFTER}"], ["I DROVE 2 HOURS", "TO YELL AT A {KIND}"], ["REAL ESTATE OUT OF OUR…", "wait, is this a {KIND}?"],
        ["DOWN WITH", "(see other side)"], ["SHAME ON THE", "MANAGMENT ^E"], ["HONK IF YOU KNOW", "WHERE WE ARE"], ["I'M ONLY HERE", "FOR THE SAMPLES"],
        ["WE WILL NOT BE MOVED", "(until 3 — dentist)"], ["NO JUSTICE, NO…", "what was the rest?"], ["MY OTHER SIGN", "IS ALSO CONFUSED"],
        ["WHAT DO WE WANT?", "STILL DECIDING"], ["SOLIDARITY WITH", "[marker ran out]"], ["HANDS OFF OUR…", "{GOODS}?"], ["THIS IS A", "PEACEFUL LUNCH"],
    ],
    // archetypes — never an ethnicity, a nationality or a religion: just the people every protest has
    people: {
        clipboard: { name: "The Clipboard", look: "woman", colors: { Top: "#5C6BC0", Bottom: "#37474F", Hair: "#4E342E" }, lines: [
            "Sign the petition! It's against… hold on, page two.", "We have four signatures. Two are mine. One is a dog.", "I'm doing this for credit. For a class. About protests."] },
        regular: { name: "The Regular", look: "man", colors: { Top: "#8D6E63", Bottom: "#263238", Hair: "#9E9E9E" }, lines: [
            "Yesterday it was the library. Tuesday, the weather. I'm consistent.", "I protest everything. Equally. It's a lifestyle.", "Four hundred protests. This one smells the best."] },
        lost: { name: "Lady Who Thought This Was The Line", look: "woman", colors: { Top: "#F06292", Bottom: "#455A64", Hair: "#6D4C41" }, lines: [
            "Is this the line for {SHOP}? No? Then why does everyone have a sign?", "I just wanted {ITEM}. Now I'm in a movement.", "Somebody handed me a sign. I'm too polite to put it down."] },
        streamer: { name: "The Livestreamer", look: "man", colors: { Top: "#00ACC1", Bottom: "#212121", Hair: "#3E2723" }, lines: [
            "Chat, we are LIVE. Hi Mom. …Just Mom. Hi Mom.", "Smash that like button. Mom? Mom, smash it.", "Zero viewers. The algorithm is SCARED of us."] },
        megaphone: { name: "Megaphone Guy", look: "man", colors: { Top: "#FB8C00", Bottom: "#37474F", Hair: "#212121" }, lines: [
            "*tap tap* Is this on? The batteries are in the car. The car is in Jersey.", "WHAT DO WE WANT? …Guys? Guys.", "My megaphone is louder than THEIR megaphone. When it works."] },
        fixer: { name: "The Sign Fixer", look: "woman", colors: { Top: "#43A047", Bottom: "#263238", Hair: "#212121" }, lines: [
            "Hold still, I'm fixing the E.", "Who spelled 'management' with one E? …Me. It was me.", "I brought markers for everyone. Nobody asked what for."] },
        hungry: { name: "Guy Who Smelled The Kitchen", look: "man", colors: { Top: "#E53935", Bottom: "#3E2723", Hair: "#5D4037" }, lines: [
            "I came to boycott. Then I smelled the oven.", "Is it a boycott if I'm just reading the menu?", "Asking for a friend: do they deliver to protests?"] },
        retiree: { name: "Retired Protester", look: "woman", colors: { Top: "#8E24AA", Bottom: "#424242", Hair: "#E0E0E0" }, lines: [
            "In my day we protested the RIGHT store. I don't remember which one.", "I've got a thermos and nowhere to be.", "My grandson made the sign. I didn't read it."] },
    },
    owner: ["Free sample! {SAMPLE}! Anybody?", "You're blocking the menu. Here — take a menu.", "Protest all you want. Just not in front of the door.",
        "I sell {GOODS}. That's the whole business. {GOODS}.", "You want land? I have a parking spot. Sixty a month."],
    leave: ["…okay, ONE {ITEMBARE}.", "I'm not giving up. I'm getting lunch.", "Fine. But I'm eating it ANGRILY.", "This counts as research."],
    counter: {
        banner: ["COUNTER-PROTEST", "WE BROUGHT SNACKS"],
        people: [{ name: "Counter-Protester", look: "man", colors: { Top: "#1E88E5", Bottom: "#263238", Hair: "#3E2723" } },
            { name: "Counter-Protester", look: "woman", colors: { Top: "#FDD835", Bottom: "#37474F", Hair: "#212121" } }],
        lines: ["Our megaphone is bigger.", "It's not bigger, you're standing closer.", "We're counter… against… we brought SNACKS!", "Anybody want a pretzel? You, with the sign?",
            "We protest their protest. Respectfully. With dip.", "Our sign is spelled right. Just saying."],
        bubbe: { name: "Somebody's Bubbe", lines: ["Rugelach? Rugelach for everybody. You too, with the sign.", "You're too thin to protest. Eat.", "Chocolate or cinnamon? Don't make a face, pick one.",
            "Both sides, eat. Then argue. That's how it's done."] },
        end: "Nobody remembers the chant. Everybody has rugelach.",
    },
    lulu: { walkBy: ["…they're picketing {SHOP}? It sells {GOODS}.", "Is that a protest or the lunch line?", "Somebody should tell them it's a {KINDLOW}."],
        explainQ: "📢 What's this about?", explain: "Our flyer says this shop sells land in Israel.", ownerAnswer: "I sell {GOODS}. The only land in here is the floor. I mop it.",
        explainLulu: "So… you're protesting {GOODS}.", photo: "📸 Got it: \"DOWN WITH (see other side)\" in front of a {KINDLOW}. Scrapbook gold.",
        buyOk: "One {ITEMBARE}, for the lady who didn't bring a sign! Thank you, sweetheart.", buyNo: "Not enough coins for {ITEM}. The protest nods sympathetically.",
        packed: "They ran out of samples. The protest is… out to lunch." },
    chant: ["WHAT DO WE WANT?", "{CHANT}", "WHEN DO WE WANT IT?", "LUNCH!"],
    chantEnd: { great: ["…honestly? Same.", "The crowd is chanting for lunch now.", "She's right. {CHANT}"], ok: ["Half the crowd joins in. The other half is ordering.", "A slow clap. From the counter-protest."], bad: ["Nobody knows the words. Including her.", "The livestreamer got it. Mom liked it."] },
    opts: ["📢 Start your own chant", "💬 Talk to someone", "📢 What's this about?", "🛒 Buy {ITEM} · {PRICE} 💰", "📸 Take a picture", "🚶‍♀️ Walk on"],
    honk: ["*eye roll*", "Was that a honk FOR us or AT us?", "*sighs in clipboard*"],
    spot: "🪧 THE… PROTEST?", counterSpot: "🥨 THE COUNTER-PROTEST",
};
/** 🎤 "PUBLIC COMMENT NIGHT" — Lakewood City Hall, evenings: the agenda is one pothole; two cranks give the "they're taking
 *  over" speech and it collapses under its own evidence; their own neighbours sit them down; the vote is deferred. */
export const COMMENT_NIGHT = {
    rate: 0.5,                          // ← the share of eligible real days (the owner: about 1 day in 2)
    hours: [18, 21.5], town: "lakewood",
    beat: 6.5,                          // s between lines of the meeting (only while she's in the room)
    agenda: ["PUBLIC COMMENT NIGHT", "ITEM 1: THE POTHOLE", "ON MINIVAN WAY"],
    clerk: { open: "Item one: the pothole on Minivan Way. Public comment is open.",
        redirect: ["Sir. The item is the pothole.", "Ma'am. The pothole.", "We're on item ONE. There is only item one.", "Please keep it to the pothole. Or near the pothole."] },
    mayor: ["Zzz…", "…motion to… zzz…", "*snore* …ribbon…"],
    cranks: {
        gary: { name: "Gary", look: "man", colors: { Top: "#795548", Bottom: "#37474F", Hair: "#BDBDBD" }, lines: [
            ["They bought the house next to mine. And then — get this — they MOVED IN."],
            ["There are more shuls in this town than I have fingers. I counted. Twice."],
            ["My neighbor's kids say 'good morning' to me EVERY morning. What are they planning?"],
            ["They keep bringing food over. Kugel. Cholent. It's a strategy. I've gained eleven pounds."],
            ["They opened a bakery on Clifton. Now I have to drive past challah. Every. Friday."],
        ], sit: ["…fine. But the kugel thing is real.", "…the cholent WAS good."] },
        darlene: { name: "Darlene", look: "woman", colors: { Top: "#AD1457", Bottom: "#263238", Hair: "#FFB74D" }, lines: [
            ["I've prepared a pie chart. As you can see, it adds up to a hundred and forty percent."],
            ["According to my research — and by research I mean the group chat —", "Ma'am, is there a point?", "…the group chat was very upset."],
            ["Point four: the traffic on Route 9. Point five: ALSO the traffic on Route 9."],
            ["I have a graph. It goes up. I'm not sure what it measures, but it goes UP."],
        ], sit: ["My chart was very pink, at least.", "…I'll update the chart."] },
        ron: { name: "Ron", look: "man", colors: { Top: "#546E7A", Bottom: "#212121", Hair: "#5D4037" }, lines: [
            ["They're buying up the infrastructure!", "Which infrastructure?", "…I was told there was a bridge."],
            ["I heard they bought the water tower. Has anyone CHECKED the water tower?"],
            ["My cousin's friend says they own the streetlights now. The streetlights are ON. Coincidence?"],
            ["First the houses. Then the stores. Next? The POTHOLE. Mark my words."],
        ], sit: ["…is the bridge thing not real?", "…I'll check with my cousin's friend."] },
    },
    // their own neighbours sit them down — a normal town with a couple of cranks, never two sides
    neighbours: {
        linda: { name: "Linda (Gary's neighbor)", look: "woman", colors: { Top: "#26A69A", Bottom: "#37474F", Hair: "#8D6E63" }, seat: 0,
            to: { gary: ["Gary. The Goldbergs shoveled your driveway all winter. Sit.", "Gary, you had three plates at their kiddush. Sit down.", "Gary. The 'plan' is they're nice to you. Sit."],
                darlene: ["Darlene, your pie chart has a slice that just says 'vibes'."], ron: ["Ron, the water tower is owned by the water department. I work there."] } },
        tom: { name: "Tom from Pine St", look: "man", colors: { Top: "#3949AB", Bottom: "#263238", Hair: "#212121" }, seat: 1,
            to: { darlene: ["Darlene. The 'bridge' is the overpass. The STATE owns it.", "Darlene, hon. The Weissmans fixed your fence. For free. Sit."],
                ron: ["Ron. The streetlights are owned by the electric company. They're on because it's NIGHT.", "Ron, your cousin's friend also said the moon was a lamp."],
                gary: ["Gary, they said 'good morning'. That's the whole plan. Sit."] } },
    },
    regular: { name: "Pothole Phil", look: "man", colors: { Top: "#F9A825", Bottom: "#424242", Hair: "#9E9E9E" }, lines: [
        "I'd like to talk about the pothole. It ate my hubcap.", "I have photos of the pothole. Eleven. It's grown.", "That pothole's been here longer than my car. Fix it."] },
    mic: { spot: "🎤 Public comment — your turn", prompt: "State your name and your comment. On the pothole, please.",
        opts: ["📏 Read out the pothole's dimensions", "🕳️ Yield my time to the pothole", "🍲 Ask Gary how the Goldbergs' cholent was", "👋 Never mind"],
        replies: [["Lulu", "Four feet by two. Eleven inches deep. It has its own ecosystem. I'd like it gone."], ["Lulu", "…"], ["Gary", "…it was very good cholent. Fine. FINE."], null],
        after: ["Pothole Phil", "Finally. Someone said it."], yield: "The room is silent. Out of respect. For the pothole.",
        vote: ["All in favor of fixing the pothole?", "…Opposed?", "The motion is deferred. To next month. Again."], lulu: "Of course it is." },
    lulu: { walkIn: "Public comment night. Somebody always brings a chart.", agendaRead: "ITEM 1: THE POTHOLE. There is no item 2." },
    agendaSpot: "📋 Tonight's agenda",
};
