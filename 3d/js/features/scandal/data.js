// features/scandal — 📰 SCANDALS (roadmap 67, ci/scandal). Every number + every line. Plan: 3d/docs/next/ci-scandal.md.
// Content lines (hard): cartoon; made-up people, absurd LOCAL issues (permits, kugel, certificates, a hot tub on the
// budget); no sexual content even by suggestion; no child in any crime; nothing holy a prop / gag / reward / target; no
// guns; no real person, no real-world politics; Dina's mode nothing.

/** The switch (`?scandal=0` off for a page; tests `&enable=…scandal`). */
export const SWITCH = { on: true };

/** The officials a story can be about (NPCs — the game's own people). `group`: react's group their town / trade reads;
 *  `co`: a corporate company (its books + its ticker move); `rival`: who would pay for the dirt; `under`: what "under
 *  fire" closes (the owner's hook asks ctx.scandal.under(id)). */
export const OFFICIALS = {
    marxdani: { name: "Mayor Marxdani", short: "Marxdani", town: "midwood", group: "hall", rival: "Hershel Pickleman", under: "favours", deputy: "Deputy Mayor Shtisel" },
    kugelman: { name: "Mayor Fishel Kugelman", short: "Kugelman", town: "lakewood", group: "hall", rival: "Sheindy Blechman", under: "favours", deputy: "Deputy Mayor Gross" },
    ostrow: { name: "Captain Ostrow", short: "Captain Ostrow", group: "law", rival: "Lieutenant Babad", under: "envelopes", deputy: "Lieutenant Babad" },
    pinchas: { name: "Inspector Pinchas", short: "Inspector Pinchas", group: "hall", rival: "Inspector Wolf", under: "donations", deputy: "Inspector Wolf" },
    feffer: { name: "Councilman Feffer", short: "Councilman Feffer", group: "hall", rival: "Councilwoman Rotblat", under: "word", deputy: "Councilwoman Rotblat" },
    gelt: { name: "Mr. Gelt", short: "Mr. Gelt", co: "aba", group: "trade", rival: "Nebech Mutual's Mr. Plotkin", under: "co", deputy: "Dr. Lowenthal" },
    plotkin: { name: "Mr. Plotkin", short: "Mr. Plotkin", co: "nebech", group: "trade", rival: "Mrs. Shtark", under: "co", deputy: "his brother-in-law" },
    shtark: { name: "Mrs. Shtark", short: "Mrs. Shtark", co: "shtark", group: "trade", rival: "Mr. Plotkin", under: "co", deputy: "her son Mendy" },
    feldstein: { name: "Old Feldstein", short: "Old Feldstein", co: "paving", group: "trade", rival: "Gornish Asphalt", under: "co", deputy: "Young Feldstein" },
    zalman: { name: "Don Zalman Shpilkis", short: "the Don", group: "bar", rival: "the Kishke brothers", under: "family", deputy: "Aunt Frumie" },
    // (`quiet`: only what somebody tells her — never in the world's own seeded stories: rules.js › worldStories)
    kishke: { name: "The Kishke brothers", short: "the Kishke brothers", group: "bar", rival: "Don Zalman", under: "kishke", deputy: "the third Kishke brother", quiet: true },
    pfeffer: { name: "Judge Pfeffer", short: "Judge Pfeffer", group: "law", rival: "Judge Kessler", under: "bench", deputy: "Judge Kessler" },
};

/** Dirt: what can come out about each official. `size` 1 small · 2 medium · 3 big. `solid` = there's a paper (a tip that
 *  checks out); shaky dirt is a rumour (the paper may run it and be wrong). A few each — the world's supply, re-seeded by
 *  the world's month (rules.js › dirtOf). Absurd + local only. */
export const DIRT = {
    marxdani: [
        { id: "pickletruck", size: 1, what: "his cousin's pickle truck has had a free all-day parking permit since 2019", head: "MAYOR'S COUSIN'S PICKLE TRUCK HASN'T PAID FOR PARKING IN FIVE YEARS" },
        { id: "hottub", size: 2, what: "the \"Office Wellness Fund\" bought a hot tub for City Hall's basement", head: "CITY HALL BASEMENT HAS A HOT TUB. TAXPAYERS HAVE QUESTIONS. HOT TUB HAS BUBBLES." },
        { id: "potholes", size: 3, what: "the Pothole Blitz paved only the street his mother lives on — four times", head: "POTHOLE BLITZ PAVES ONE STREET FOUR TIMES. GUESS WHOSE MOTHER LIVES THERE." },
    ],
    kugelman: [
        { id: "kugelcontest", size: 1, what: "he judged the town's kugel contest and his wife won it six years running", head: "KUGEL CONTEST: SAME WINNER SIX YEARS. JUDGE IS MARRIED TO HER." },
        { id: "ribbon", size: 2, what: "the town paid for 3,000 feet of ceremonial ribbon — for one ribbon cutting", head: "3,000 FEET OF RIBBON FOR ONE CUTTING. MAYOR: \"IT WAS A BIG BUILDING.\"" },
        { id: "busstop", size: 3, what: "a new bus stop was built in front of his own house. No bus goes there.", head: "NEW BUS STOP AT THE MAYOR'S DOOR. NO BUS. \"YET,\" SAYS THE MAYOR." },
    ],
    ostrow: [
        { id: "kugelfund", size: 1, what: "the Policemen's Kugel Fund has bought no kugel since March", head: "POLICEMEN'S KUGEL FUND: NO KUGEL SINCE MARCH" },
        { id: "parking", size: 2, what: "his brother-in-law's car has forty parking tickets, all \"lost behind a cabinet\"", head: "40 TICKETS BEHIND ONE CABINET. CABINET DECLINES TO COMMENT." },
        { id: "cruiser", size: 3, what: "a police cruiser has been used to deliver his mother's cholent every Friday", head: "CRUISER'S SIREN USED FOR CHOLENT DELIVERY. \"IT WAS HOT,\" SAYS CAPTAIN." },
    ],
    pinchas: [
        { id: "donuts", size: 1, what: "the Inspector's Donut Fund has a donut budget bigger than the fire department's", head: "INSPECTOR'S DONUT BUDGET BEATS THE FIRE DEPARTMENT'S" },
        { id: "stamp", size: 2, what: "he passed eleven buildings without going inside. Stamped them from his car.", head: "INSPECTOR STAMPED ELEVEN BUILDINGS FROM HIS CAR WINDOW" },
    ],
    feffer: [
        { id: "bench", size: 1, what: "the council bought a bench for every member's driveway", head: "EVERY COUNCILMAN GETS A DRIVEWAY BENCH. THE PARK GETS NONE." },
        { id: "contract", size: 2, what: "the snow-plough contract went to his nephew, who owns a shovel", head: "SNOW CONTRACT GOES TO COUNCILMAN'S NEPHEW. NEPHEW OWNS ONE SHOVEL." },
        { id: "trip", size: 3, what: "a \"fact-finding trip\" on the town's money was a week at a water park", head: "COUNCIL'S \"FACT-FINDING TRIP\": FOUND A WATER PARK" },
    ],
    gelt: [
        { id: "certs", size: 2, what: "the framed certificates in his office were printed at the copy shop next door", head: "GOLD STAR BOSS'S DIPLOMAS: PRINTED NEXT DOOR, STILL WARM" },
        { id: "lunch", size: 1, what: "the company's \"client lunches\" are him, alone, at the pizza shop, every day", head: "GOLD STAR'S CLIENT LUNCHES: ONE MAN, ONE PIZZA, EVERY DAY" },
        { id: "billing", size: 3, what: "the insurer was billed for a session in a room that is really the supply closet", head: "GOLD STAR BILLED FOR A ROOM THAT IS A SUPPLY CLOSET" },
    ],
    plotkin: [
        { id: "policy", size: 2, what: "Nebech Mutual's \"pothole insurance\" has never paid a claim", head: "NEBECH MUTUAL'S POTHOLE POLICY HAS PAID ZERO CLAIMS. EVER." },
        { id: "calendar", size: 1, what: "the company calendar he gives clients is last year's with a sticker on it", head: "NEBECH'S FREE CALENDAR: LAST YEAR'S, WITH A STICKER" },
    ],
    shtark: [
        { id: "holding", size: 2, what: "the holding company holds one thing: a second holding company", head: "SHTARK HOLDINGS HOLDS A HOLDING COMPANY THAT HOLDS NOTHING" },
        { id: "parkingspot", size: 1, what: "she reserved six parking spots for her one car", head: "ONE CAR, SIX RESERVED SPOTS: SHTARK EXPLAINS NOTHING" },
    ],
    feldstein: [
        { id: "asphalt", size: 2, what: "the \"premium asphalt\" in the city contract is the regular kind, painted darker", head: "\"PREMIUM\" CITY ASPHALT IS THE REGULAR KIND, PAINTED" },
        { id: "cones", size: 1, what: "the same forty traffic cones are billed to every job in town", head: "FORTY CONES, BILLED ELEVEN TIMES. CONES TIRED." },
        { id: "bid", size: 3, what: "the paving bids are all written in the same handwriting", head: "FOUR PAVING BIDS, ONE HANDWRITING. FELDSTEIN: \"WE SHARE A PEN.\"" },
    ],
    zalman: [
        { id: "herring", size: 1, what: "Shpilkis Appetizing's \"imported\" herring comes from the makolet on Avenue J", head: "\"IMPORTED\" HERRING IMPORTED FROM AVENUE J" },
        { id: "permit", size: 2, what: "the appetizing store's health permit is signed \"A Friend\"", head: "APPETIZING STORE'S HEALTH PERMIT SIGNED \"A FRIEND\"" },
    ],
    kishke: [
        { id: "three", size: 1, what: "there are three Kishke brothers and only two of them are speaking, through the third", head: "KISHKE BROTHERS COMMUNICATE ONLY THROUGH KISHKE BROTHER" },
        { id: "scale", size: 2, what: "the scale in the Kishke brothers' shop has a thumb on it. A real thumb. It's Berel's", head: "KISHKE BROTHERS' SCALE WEIGHS KISHKE, ALSO THUMB" },
        { id: "recipe", size: 2, what: "the secret family recipe is on the back of a matzah meal box", head: "SECRET KISHKE RECIPE FOUND ON BACK OF BOX. OF EVERY BOX." },
    ],
    pfeffer: [
        { id: "golfcart", size: 1, what: "the court's \"security vehicle\" is a golf cart with a flag on it", head: "COURT'S SECURITY VEHICLE: A GOLF CART. WITH A FLAG." },
        { id: "nap", size: 2, what: "he has scheduled a two-hour \"deliberation\" every day at 2 pm. It is a nap.", head: "JUDGE'S DAILY 2PM DELIBERATION IS A NAP, CLERK CONFIRMS" },
    ],
};

/** Stories: how hot they start, how they fade, when the consequence comes, what the front page needs. */
export const STORY = {
    heat: [0, 0.55, 0.8, 1],              // a fresh story's heat by size
    fade: 0.72,                            // × a played day
    fadeBack: 0.55,                        // × a played day once the way back has started (the apology tour)
    gone: 0.08,                            // below this nobody talks about it
    hearAt: [1, 3],                        // played days after it breaks: the consequence (the hearing, the board, the bell)
    benched: 3,                            // "steps aside": played days the official is out
    worldEvery: 9,                         // a world story (NPC officials on their own) every N days of the world's date
    worldOdds: 0.75,                       // …most of those windows have one
    keep: 24,                              // stories kept in the save
    amend: 0.6,                            // her way back: making it right takes this off the heat (× once)
    amends: 150,                           // …a sink, × the story's size (the Kugel Fund, the pothole fund — a good cause; ≈ 10–30 min of the bar)
    shoppers: 0.35,                        // her shop's orders: the margin × (1 − this × her heat) while she's in the paper
    // her own (power's door, no story given): a generic headline per size
};

/** The verdict at the consequence beat (seeded by the story): a solid story is believed more. → weights by size. */
export const VERDICT = {
    // [cleared, censured, steps aside]
    solid: [[0.5, 0.4, 0.1], [0.3, 0.45, 0.25], [0.15, 0.4, 0.45]],
    shaky: [[0.7, 0.25, 0.05], [0.55, 0.35, 0.1], [0.4, 0.4, 0.2]],
};

/** What dirt is worth when SHE uses it (golden rule 5 › Corruption may pay: a gamble with its odds on the row, sized
 *  against an honest shift — 90–280 for ~10 minutes). `p` = the chance it goes wrong; `grow` = more each time she's
 *  done that this world-month (people notice a pattern) — no cap, the risk grows. */
export const PAY = {
    // sized against the measured DECENT honest hour (scripts/money-benchmark.mjs: 894); ci/paywell 2026-12-23 (the owner: "too strict"):
    // the paper pays the half hour it cost her; a score kept rare (once a month, dirt with a paper on it) beats it; a habit loses
    honestHour: 900,
    // a piece of dirt costs her about half an hour (a shift at the desk, a file, a visit, the walk) — the honest alternative
    findHours: 0.5,
    // bigger people pay more: the mayors + the CEOs × 1, everyone else × `small`
    big: ["marxdani", "kugelman", "gelt", "plotkin", "shtark", "feldstein"], small: 0.7,
    // 📰 Yenta: a story's fee, paid only if it checks out (solid always does — never a loss); shaky 45 %; a wrong rumour = libel
    tip: { fee: [0, 700, 1080, 1500], shakyTrue: 0.45, libel: 1100 },
    // 💸 the rival: a real sum with its 1-in-4; a bust scales with the take (`bust` × the fee) + maybe a charge
    rival: { fee: [0, 1000, 1600, 2300], p: 0.2, grow: 0.16, bust: 0.9, charge: "SELLING CONFIDENTIAL RECORDS (CARTOON)" },
    // 🤫 hush money: a SCORE, once a story (the dirt is used up) — about 1 in 4 the first time, worse after; EXTORTION + her name
    hush: { fee: [0, 1600, 2600, 3500], p: 0.25, grow: 0.22, bust: 0.9, charge: "EXTORTION (A KUGEL-RELATED MATTER)" },
    cap: 0.92,
};
/** The size weight of an official (bigger people pay more). */
export const weightOf = who => (PAY.big.includes(who) ? 1 : PAY.small);

/** The paper + the radio + the street — the lines. {o} official name, {s} short, {r} rival, {d} deputy, {h} headline. */
export const LINES = {
    paper: "The Midwood Shmooze",
    editor: "Yenta Kvetchman",
    by: "by Yenta Kvetchman",
    pageSix: "page 6",
    radio: [
        "DR. FEH: Caller, you're on the air. — CALLER: About {s}. I KNEW it. I always knew it. I didn't know it, but I KNEW it.",
        "DR. FEH: Today's topic: \"{h}\" Lines are open. Lines are always open.",
        "CALLER: Dr. Feh, long-time listener. {s}? Shame. SHAME. Also, is it raining by you?",
        "DR. FEH: The paper says {s}. My mother says {s}. My mother doesn't read the paper. She just knows.",
    ],
    hearing: {
        cleared: "{s} — CLEARED at the hearing in Courtroom 2B. \"I was always innocent,\" says {s}, \"mostly.\"",
        censured: "{s} CENSURED in Courtroom 2B. A strongly worded letter. Framed, says the clerk.",
        aside: "{s} STEPS ASIDE \"to spend more time with the paperwork\". {d} is in charge for now.",
    },
    back: [
        "{s} spotted handing out free kugel on the corner. \"No reason,\" says {s}. Everybody knows the reason.",
        "{s} on the radio: \"I apologize to everyone, including people I haven't met.\"",
        "{s} cut a ribbon today. Nobody asked what for. It's a start.",
    ],
    street: [
        "Did you see the paper? {s}! I always said.",
        "*holds up the Shmooze* {s}. Page one. Tsk.",
        "My cousin says the {s} thing is a misunderstanding. My cousin works for {s}.",
        "Page one again. {s}. You can't make this up. Somebody did, but you can't.",
    ],
    // her own story (power's door) when the caller gave no headline
    her: [n => `LOCAL MACHER ${n} IN THE PAPER AGAIN — "IT'S A MISUNDERSTANDING," SAYS ${n}`, n => `${n}: \"I HAVE NO COMMENT.\" ALSO ${n}: A LOT OF COMMENTS`, n => `${n} SEEN LEAVING CITY HALL WITH A VERY LARGE ENVELOPE. "IT WAS A KUGEL," SHE SAYS. IT WAS NOT A KUGEL.`],
    // her shop's customers keep away while she's in the paper (said: on the street + on her 📰 row) — it fades with the story
    shopStreet: [n => `I was going to order from ${n}'s shop. Then I read the paper. Next week, maybe.`, () => "*puts the takeout menu back* …Not THAT shop. Not this week.", n => `My sister says ${n}'s kugel is excellent. My sister also reads the Shmooze.`],
    shopRow: k => `Your shop's customers are keeping away a while — orders pay ${Math.round((1 - k) * 100)} % less. It fades with the story.`,
    careers: {
        family: n => `THE SHPILKIS FAMILY'S NEWEST MEMBER? ${n.toUpperCase()}, SAY THE NEIGHBORS. THE HERRING SAYS NOTHING.`,
        badArrest: n => `OFFICER ${n.toUpperCase()} ARRESTS A MAN FOR "LOOKING SUSPICIOUSLY CALM". MAN WAS WAITING FOR A BUS.`,
        bench: n => `JUDGE ${n.toUpperCase()}'S VERDICTS: SUSPICIOUSLY GOOD FOR ANYONE WHO BROUGHT RUGELACH`,
    },
    herStreet: [n => `That's ${n}. From the paper.`, () => "*whispers* …it's her. Page one.", n => `${n}! My mother read about you. She has questions.`],
    // when an official is under fire, the person in the way says it in one line
    under: {
        favours: (o, d) => `The mayor's office: "With the paper outside? No favors this week. ${d} is answering the phones."`,
        envelopes: () => "Captain Ostrow: \"Not this week. Internal Affairs is in my drawers. They're reading my DRAWERS.\"",
        donations: () => "Inspector Pinchas: \"The donut fund is… closed. For an audit. Of the donuts.\"",
        word: () => "Councilman Feffer: \"A quiet word? Everything I say is in the Shmooze by lunch. Talk to me in a month.\"",
        co: o => `${o.name}'s office: "Mr. — the boss is not taking calls today. Or tomorrow. Read the paper."`,
        family: () => "Aunt Frumie: \"Zalman's resting. The herring is resting. Everybody's RESTING.\"",
        kishke: () => "A Kishke brother: \"Ask my brother.\" His brother: \"Tell him I'm not talking.\"",
        bench: () => "The clerk: \"The judge is… deliberating. All week.\"",
    },
    // her way back (the 📰 row while she's in the paper)
    way: {
        sorry: "🎙️ Call KVETCH and say sorry",
        amends: n => `🎁 Make it right · ${n} to the Kugel Fund`,
        low: "🤐 Lie low",
        sorrySaid: "DR. FEH: \"Caller, you're on the air.\" — YOU: \"I'm sorry. Really.\" — DR. FEH: \"…She's sorry, folks. Next caller.\" The town heard.",
        amendsSaid: n => `The Kugel Fund thanks you (${n}). There's a picture. You're holding a very large check. It's a start.`,
        lowSaid: "You stay in. The story stays out there. It'll fade. Things fade.",
        done: "You've said sorry. Now it's up to the town.",
        broke: n => `It's ${n}. You don't have ${n}.`,
    },
    // 🗞️ the dirt row + its choices
    held: (o, w) => `You know something about ${o.name}: ${w}.`,
    solid: "There's a paper with it.",
    shaky: "Only a rumor so far.",
    opts: {
        tip: (fee, solid) => `📰 Give it to Yenta Kvetchman · ${fee} if it's true${solid ? "" : " · a rumor might not be"}`,
        rival: (o, fee, odds) => `💸 Sell it to ${o.rival} · ${fee} · ${odds}`,
        hush: (o, fee, odds) => `🤫 Ask ${o.short} for something to keep quiet · ${fee} · ${odds}`,
        keep: "🤐 Keep it to yourself",
    },
    odds: p => (p >= 0.75 ? "3 in 4 it goes wrong" : p >= 0.5 ? "1 in 2 it goes wrong" : p >= 0.33 ? "1 in 3 it goes wrong" : p >= 0.25 ? "1 in 4 it goes wrong" : "1 in 5 it goes wrong"),
    said: {
        tipYes: (fee) => `Yenta Kvetchman: "Oh, this is GOOD. Page one. Here — ${fee}. Don't spend it on a better source."`,
        tipShakyRan: () => "Yenta Kvetchman: \"We ran it. Let's see if it holds. If it doesn't, YOU never called me.\"",
        tipWrong: (fine) => `Yenta Kvetchman: "It wasn't true. The lawyer's letter is very long. You owe the paper's lawyer ${fine}. I owe you nothing."`,
        rivalOk: (o, fee) => `${o.rival}: "Wonderful. Wonderful! ${fee}, and you and I never met." The story's in the paper by morning.`,
        rivalBad: (o, fine) => `${o.rival} told everyone where it came from. ${o.short}'s people know your name now. The court wants ${fine} and a word.`,
        hushOk: (o, fee) => `${o.short}, very quietly: "${fee}. And then we're friends. Good friends. QUIET friends."`,
        hushBad: (o) => `${o.short} called the precinct instead. It's in the paper anyway — with YOUR name in it.`,
        keep: (o) => `You keep it. ${o.short} never knows. Somehow the people who matter do: you're someone who doesn't talk.`,
        broke: n => `The fine is ${n}. Whatever's in your pocket goes.`,
    },
    // where she learned it
    from: {
        file: (o) => `You read ${o.short}'s file on the desk. Some of it you can't un-read.`,
        whistle: () => "You told Yenta what the mayor asked of you.",
        photo: () => "Your photo of the paving crew made the paper.",
    },
};

/** 📜 THE PLAYER MAYOR'S RECALL (careers plan §6.7; the relay's /civic/recall, live since 2026-12-20 — the rules are
 *  careers/vote.js › RECALL: ≥ 60 % of that election's voters AND ≥ 10 signers). The client's own kill switch: `on`
 *  (?recall=0 off for a page). A running story about a player mayor is the trigger: her game puts a room note in her town
 *  (the relay's room memory: `rc:<town>`, renewed while it runs); the players there who voted in the election she won get
 *  ONE 📱 notice row to sign. No pop-up: she hears it from her secretary or from Yenta; the deputy says it when it's done. */
export const RECALL = {
    on: true,
    renewMin: 20,                // the note lives 30 min (the relay's cap): renewed this often while the story runs
    checkMin: 5,                 // the mayor's game asks the relay whether she's still in office this often while it runs
    keepH: 48,                   // a voter's petition row stays this many real hours after she last saw the note
    lines: {
        row: n => `📜 Vote Mayor ${n} out?`,
        sub: h => h,
        sorry: "She said sorry on KVETCH.",
        amends: "She paid into the Kugel Fund.",
        names: n => (n >= 2 ? `${n} names on it so far.` : n === 1 ? "One name on it so far." : ""),
        sign: "✍️ Sign the petition",
        signed: n => `Your name's on it.${n ? " " + (n === 1 ? "Yours is the first." : n + " names now.") : ""}`,
        tipped: "Yours was the name that did it. The clerk stamps it. The town has a new mayor by lunch: the deputy.",
        notVoter: "The clerk checks the list: you didn't vote in that election. You can't sign this one.",
        gone: "The petition's done with. Nobody's collecting names any more.",
        later: "The clerk's window is jammed. Try again in a minute.",
        // the mayor hears it coming (a person, never a pop-up)
        secTold: (s, t) => `${s}: "There's a petition going round ${t}. With your name on top. Not the good kind of top."`,
        yentaTold: t => `Yenta Kvetchman: "Voters in ${t} are signing a paper to get rid of you. Any comment for page one?"`,
        herRow: t => `📜 People in ${t} are signing to vote you out.`,
        herWay: "Say sorry or make it right before enough people sign.",
        // done
        deputyTold: (d, t) => `${d}: "The petition had enough names. I'm running ${t} for now. Your plant's in a box by the door."`,
        street: (n, d) => `Did you hear? They voted Mayor ${n} out. ${d} runs things now. He cut a ribbon already.`,
        deputy: "Deputy Mayor Gold",
    },
};
