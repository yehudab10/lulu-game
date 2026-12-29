// features/robbery/data.js — 🦹 every number + line of ROBBERY (roadmap 73, ci/robbery; plan 3d/docs/next/ci-robbery.md).
// Golden rule 5 › Corruption may pay governs every coin here: a GAMBLE, never a faucet. THE BAR is measured, not guessed:
// scripts/money-benchmark.mjs puts earn's DECENT honest hour at ~950 (hour 1 ≈ 1,440 with the first job) —
// BAR below, asserted by scripts/tests3d/moneybench.js. A SMALL job (a till, a wallet, a porch, a drawer) is pocket money:
// well under an honest hour. A BIG job (the fat envelope, the armoured truck, the casino cage) is a real SCORE ONCE —
// a clean getaway ≈ 2–4 honest hours after Velvel's wash — rare by the world's own schedule (one envelope a played day,
// the truck's round days, count night once a week). The risk grows with every job (the place remembers, her name gets
// known), the take is HOT — cleaned at a loss, seized when she's booked, with a part of it on top from the court.
// ci/paywell (the owner 2026-12-23: "too strict"): what decides it is HOW SHE PLAYS (players.js, the three players) — she cased
// it (CASE), her clothes aren't the ones they saw (LOOK), she works two towns, lies low (placeCalm, recordDays), has a lawyer
// (features/law/held.js). Careful: clearly ahead of the honest minutes it costs, once and in the long run; careless: about even or
// behind; reckless: loses. scripts/tests3d/robberyrules.js simulates the long careers.

/** THE BAR (ci/crimepay): what an honest hour earns, and what a bust's lost time costs her in those coins. */
export const BAR = {
    hour: 900,                      // earn's DECENT honest hour (scripts/money-benchmark.mjs: 894; moneybench keeps it within 10 %)
    arrest: 0.05,                   // the arrest, the cell, the town court's scene: ~3 minutes of her play
    camp: 0.7,                      // a federal charge: the marshals' bus + a played sentence at the camp (features/fedprison)
    big: ["envelope", "atm", "truck", "cage"],      // the BIG jobs: a seen one is on every cop's dash (HOT.ride) — 2–4 honest hours clean (the ATM ~1)
    federal: ["ARMORED CAR", "CASINO CAGE", "INSURANCE FRAUD", "CARPET INSPECTOR", "MONEY LAUNDERING"],      // robbery's charges on fedprison's FEDERAL list
};

/** What each job costs her in played minutes when she does it properly (the look first, the walk, the way out, her part of the
 *  trip to the wash and the closet) and the days she lies low after it — how the sims and the benchmark price the honest
 *  alternative. `run`: jobs in one outing before she goes home (small street jobs). */
export const PACE = {
    pocket: { mins: 1.7, days: 1, run: 4 }, con: { mins: 1.7, days: 1, run: 3 }, car: { mins: 1.5, days: 1, run: 4 }, porch: { mins: 1.7, days: 1, run: 3 }, mug: { mins: 1.7, days: 1, run: 2 },
    sneak: { mins: 4, days: 1 }, talk: { mins: 4, days: 1 }, stickup: { mins: 5, days: 4 }, breakin: { mins: 4, days: 1 }, fraud: { mins: 5, days: 50 },
    atm: { mins: 20, days: 7 }, envelope: { mins: 25, days: 7 }, truck: { mins: 30, days: 7 }, cage: { mins: 45, days: 28 },
};
/** 👀 SHE LOOKED IT OVER FIRST: − this from the next job's risk there, for `hours` (one job uses it up). A till, the ATM, the
 *  truck, the cage: 👀 Case it. A pocket, the envelope: `tail` s close behind them before she reaches. */
export const CASE = { off: 0.12, hours: 6, tail: 3 };
/** 👗 WHAT THEY SAW: her record is what people can recognize. A face seen in other clothes counts `other`; in another town
 *  `away`; and a place that saw her in other clothes is only × `place` as alert. */
export const LOOK = { other: 0.35, away: 0.5, place: 0.5 };
/** 👛 THE STREET'S HAD ENOUGH: the same small street job again and again the same day pays a little less each time (earn's gentle
 *  slope past `free`) and it comes back by itself: one less every `back` minutes. Never nothing, never a stop. */
export const TIRED = { free: { pocket: 6, con: 5, car: 6, porch: 5, mug: 4 }, back: 90 };

export const ID = "robbery";
/** THE SWITCH — one flag a landing, on once its tests are green. `?robbery=0|1` for a page. */
export const SWITCH = { on: true, till: true, pocket: true, bakery: true, breakin: true, caught: true, envelope: true, con: true, mug: true, car: true, porch: true, safe: true, family: true, lookout: true, atm: true, truck: true, makolet: true, cage: true, chips: true, claims: true, fraud: true, bankAgain: true, blotter: true, cases: true, rings: true };

// ── 🍕 the TILLS (L1: the pizza shop in each town). What is in the till at an hour of the world's clock: a float + what the
//    shop took since it opened (`curve`: coins at hour h; peaks after the lunch rush and at closing). A till robbed today
//    holds only what came in since (`refill` coins a real minute, never above the curve) — the owner banks the rest. ──
export const TILL = {
    pizza: {
        room: "shopsPizza", keeper: "server", float: 60,
        // [hour, coins taken since opening] — linear between; outside: the float only
        curve: [[10, 0], [12, 56], [14, 150], [17, 168], [19, 208], [22, 248], [24, 280]],
        refill: 3.6,
        at: { dx: 2.5, dz: 0 },          // (the register on the counter: from the counter's centre)
        name: "the till", charge: "ROBBERY (CARTOON)",
    },
    // 🥖 L2: Midwood's bakery (the same room as the pizza shop, the same counter) — its money comes in the MORNING
    bakery: {
        room: "shopsBakery", keeper: "server", float: 50,
        curve: [[7, 0], [9, 70], [11, 140], [14, 170], [17, 195], [20, 215]],
        refill: 3.2,
        at: { dx: 2.5, dz: 0 },
        name: "the till", charge: "ROBBERY (CARTOON)",
        lines: {
            turned: ["{who} turns to pull a tray of rugelach…", "{who} bends down for the challah boxes…"],
            keeperBack: ["You. I know you. Pay first, then the rugelach.", "Hands where I can see them. Then you can have a cookie."],
            alert: ["…and {who} keeps one eye on the till. She remembers something.", "{who} counts it twice. Twice!"],
            calm: ["{who} is busy with the challah. Very busy.", "{who} hums. She trusts everybody. Poor woman."],
        },
    },
    // 🛒 L5a: the makolet's till — a STREET till (the counter at the door: shops/counter.js), the keeper Zissy / Yanky;
    //    steady all day (milk, kugel pans, the late-night snack run). Her back turns when she reaches up to the top shelf.
    makolet: {
        room: null, street: "makolet", keeper: "makolet", float: 50,
        curve: [[7, 0], [9, 35], [12, 75], [16, 120], [19, 160], [23, 210]],
        refill: 2.8, name: "the makolet's till", charge: "THEFT FROM A TILL",
        lines: {
            keeperBack: ["Oh, it's YOU. I'm watching the register. I'm watching it SO hard.", "*moves the till to the other side of the counter*"],
            alert: ["…and the keeper keeps one hand on the register now.", "…a new bell on the drawer. It jingles if you look at it."],
            calm: ["…restocking the top shelf. Back to the till every minute.", "…reading the paper. Mostly the obituaries."],
            turned: ["{who} reaches up to the top shelf…", "{who} turns to stack the kugel pans…"],
            bonkLine: ["A NOTE? At MY counter? *grabs a kugel pan*", "*reads it* …HA! *swings the kugel pan*"],
            putBack: ["…Good. Now go. I know your face.", "*snatches it back* Out. And buy your milk somewhere else."],
        },
    },
};
// (the arcade's cash office is left out on purpose: it is a children's place — a birthday party most hours)

// ── 🌙 L2: AFTER HOURS — the drawer inside a dark shop (ci/freedom's door: ctx.storefronts.breakIn; the take is ours).
//    The owner banked the day: what's left is the float and the late sales; once a shop a day. ──
export const BREAKIN = {
    drawer: [140, 300],               // coins left in the drawer tonight (seeded by the shop + the day)
    box: [50, 110],                 // + the cash box under the counter — forcing it is LOUD (the alarm, always)
    quiet: 0.22,                    // the chance working the drawer open quietly trips the alarm anyway (+ her status)
    perStatus: 0.04,
    charge: "BURGLARY (BREAKING & ENTERING)",       // (storefronts' / homes' charge — court has its lines)
    btn: "🧾 The drawer",
    opts: ["🤫 Work the drawer open quietly", "🔨 Force the cash box (loud)", "↩️ Not now"],
    quietHer: ["*tiny click* …easy. Easy.", "*slides it open with a hairpin and a hum*"],
    // 🫳 played (tillplay.js › dark): what the ✋ says · a car goes by outside and its lights cross the shop: still, or somebody saw
    grab: "Take the bills", still: "Down! Headlights.", pry: "Hit the box", stop: "THAT'S ENOUGH", hits: 3, every: [2.4, 3.6],
    car: ["…a car.", "*headlights*", "Somebody's coming down the street."], seenHer: ["…did they slow down?", "They saw me. They SAW me."],
    forceHer: ["*CLANG* *CLANG* — come ON, box!", "*KRRRK* — the cash box gives."],
    empty: ["Empty. He took it home tonight. Smart man.", "A float and a button. Already cleaned out today."],
    ok: ["{n} hot. Now OUT.", "{n} hot. Back door. Go, go, go."],
};

// ── 🚓 L2: CAUGHT is a scene she plays, not only a bill — his hand is on her shoulder (foot's chase, ctx.foot.onCaught):
//    🏃 twist free · 🍩 the kugel fund (underworld's crooked cop — if he's the one; an honest cop adds a charge) ·
//    🗣️ talk (he may take the hot money "as evidence" and let her go) · 🙌 go quietly (court). ──
export const CAUGHT = {
    run: 0.42, talk: 0.3, perStatus: 0.06,        // the chance (− per rung of her status)
    runSecs: 1.6,                                 // he's shaken off this long — then the chase is back on
    runCharge: "RESISTING ARREST",
    opts: ["🏃 Twist free and RUN", "🍩 \"Officer… the kugel fund?\"", "🗣️ Talk your way out", "🙌 Go quietly"],
    cop: ["Gotcha! Hands where I can see them.", "End of the line, Pinky.", "*hand on her shoulder* Not so fast."],
    runOk: ["*wriggles out of her jacket sleeve* BYE!", "*ducks under his arm* Too slow!"],
    runNo: ["*wriggles* — he's got the other sleeve too. Now it's resisting.", "Nice try. That's another line on the sheet."],
    honest: ["A BRIBE? You're bribing an officer of the law? Wonderful. Another charge.", "I don't eat kugel. Turn around."],
    talkHer: ["Officer, I can explain. It's a long story. It has a dog in it.", "This is a misunderstanding! I was returning it! Slowly!"],
    talkOk: ["*sighs* …Hand over whatever's hot. I'll see it gets back. Now scram.", "Today's my daughter's birthday. Give me the loot and disappear."],
    talkNo: ["Tell it to the judge. She LOVES dog stories.", "Uh-huh. In the car."],
    quiet: ["*holds out her wrists* …Fine. Is there kugel at the precinct?", "Okay, okay. I'll come quietly. Mostly quietly."],
};

// ── 💼 L2: THE FAT ENVELOPE — a man leaves the bank with the payroll, ONE a played day by the world's clock (~2 pm, a
//    weekday). A BIG job: a clean getaway pays ~2 honest hours ONCE (Velvel's wash), with the risk to match — and the teller looks out. ──
export const ENVELOPE = {
    hours: [13.5, 15.5],            // the world's clock: when he comes out (once a day)
    take: [4500, 6200],             // the payroll (HOT): Velvel washes it to ~2,140–2,980 (ci/crimepay)
    risk: 0.42,                     // a big job: he holds that pocket like a baby bird
    teller: 0.4,                    // even when it goes right: the teller at the window saw her (a warrant) this often
    near: 45,                       // m: he walks out only when she's this close to the bank
    walk: 1.15, path: 38,           // his walk to his car along the sidewalk
    reach: 1.8,
    charge: "GRAND LARCENY (THE ENVELOPE)",
    btn: "💼 Grab the fat envelope",
    who: "a man with the payroll",
    spotted: ["*that envelope is FAT* …payday at the warehouse.", "Bank. Suit. Envelope the size of a brick."],
    ok: ["*the envelope* {n} 🔥. Oh. Oh my.", "Got it. {n} hot. Walk. Do NOT skip."],
    felt: ["MY PAYROLL! STOP HER! SHE'S GOT THE PAYROLL!", "HEY! That's forty people's wages, young lady!"],
    teller2: ["…and the teller at the window saw the whole thing.", "…the teller's already on the phone."],
};

// ── 👛 L2: THE DROPPED-WALLET BIT — "Sir! You dropped this!" (a fake wallet she 'finds' at a mark's feet: a finder's fee) ──
export const CON = {
    take: { man: [60, 130], woman: [55, 110], shopper: [55, 120], bochur: [30, 70], delivery: [40, 80] },
    risk: { man: 0.28, woman: 0.3, shopper: 0.26, bochur: 0.34, delivery: 0.32 },
    charge: "FRAUD (THE DROPPED WALLET)",
    btn: "👛 \"Sir — you dropped this!\"",
    menu: ["🤏 Lift the wallet", "👛 \"You dropped this!\"", "🥖 \"The wallet — or the rolling pin!\"", "↩️ Not now"],
    her: ["Excuse me! You dropped this! …There's usually a finder's fee?", "Is this yours? I ran a whole block. A finder's fee is customary."],
    ok: ["Oh! Thank you! Here — for your trouble.", "My goodness, honest people still exist. Take this."],
    seen: ["That's not my wallet. That's a pickle with a zipper.", "Nice try. My wallet's IN MY HAND. Hey, everyone — a con artist!"],
};


// ── 🎭 the THREE WAYS. share = the part of the till she gets [lo, hi]; risk = the chance it goes wrong at a fresh place with
//    nothing known about her; seen: going right still leaves a witness (the stick-up always does). ──
export const WAYS = {
    sneak: { label: "🤫 Wait for their back to turn", share: [0.45, 0.7], risk: 0.2, charge: "THEFT FROM A TILL" },
    talk: { label: "🗣️ \"Health inspector. The till, please.\"", share: [0.5, 0.8], risk: 0.22, charge: "IMPERSONATING AN INSPECTOR" },
    stickup: { label: "📝 Slide a note across", share: [1, 1], risk: 0.2, seen: true, charge: "ROBBERY (CARTOON)" },
};

// ── 🫳 THE TILL BY HAND (ci/seenplay): each way is PLAYED (tillplay.js). `n` fistfuls = what "sneak" always took, at the same odds in
//    all (rules.js › handRisk splits them); she may stop sooner (less, safer) or go on to `most` (each a little less, each likelier to
//    be the one he turns round on). `tell` s of warning before he looks up; a hand in the drawer while he looks = caught.
//    mess: what she keeps when she knocks something over to get away · ask: the inspector's one question: its answer is on the wall behind her · right / wrong = × the risk · duck: the chase after a ladle she ducked ──
export const HANDS = { n: 4, most: 7, less: 0.2, more: 0.9, full: 0.95, mess: 0.6, tell: 0.75, peek: 0.95, every: [2.1, 3.1], cool: 0.34, right: 0.9, wrong: 1.2, duck: 0.8, warn: 0.62 };

// ── 🏧 L5a: THE ATM'S SERVICE HATCH (the bank's ATM out front: useit's machine, heist's bank). The cassette is filled by the
//    armoured truck's round (TRUCK) and drained by people taking cash out — robbed, it stays empty until the truck comes
//    again (the world runs dry; no counter). A made-up tool: Velvel's "service key" (a key-shaped thing that snaps after one
//    go) — or prying it (loud; the DYE PACK pops: half the bills turn pink, worthless). The camera above the screen gets her
//    face either way: a warrant, always. ──
export const ATM = {
    fill: [1600, 2285],             // what the truck's round puts in the cassette (seeded: the town + the day) — a MIDDLE job: at best ~an honest hour
    left: 0.4,                      // what's left the day(s) after a round (people took cash out) — × the fill
    drain: 0.05,                    // − this × the fill per world hour after the round (10 am), down to `left`
    key: 0.24, pry: 0.5,            // the chance it goes wrong (the alarm → the cop on the beat) — the key / prying
    dye: 0.5,                       // prying: this share of the bills come out PINK (worthless)
    keyPrice: 120,                   // Velvel's "service key" (clean coins; snaps in the lock after one go)
    charge: "ATM BURGLARY (THE SERVICE HATCH)",
    btn: "🏧 The service hatch",
    opts: ["👀 Look around first", "🔑 Use the service key", "🪛 Pry the hatch (loud)", "↩️ Not now"],
    keyRow: "🔑 A \"service key\" for an ATM ({price} 💰 — it snaps after one go)",
    keyVelvel: ["*from a coffee can* For the maintenance man. You're the maintenance man now. Congratulations.", "Turn it like you mean it. Then it snaps. They all snap. Don't ask me why."],
    noKey: ["No key. A hairpin won't do this one.", "Velvel sells a 'service key'. Velvel sells everything."],
    full: ["*squints at the little window* The truck filled it this morning. It's FAT.", "Fresh cassette. Somebody's been to the bank today."],
    mid: ["Half of whatever they put in. People took out cash all day.", "Something in there. Not a fortune."],
    empty: ["*the screen* SORRY — OUT OF CASH. Somebody beat me to it. Me.", "Empty. Nobody fills it until the truck comes round again."],
    watched: ["…and a NEW camera. And a guard's coffee cup on top. Still warm.", "…the bank put a guard on the corner since. He's eating a knish AT me."],
    calm: ["…one camera. It's looking at the pigeons.", "…nobody's watching. The camera's watching. The camera's always watching."],
    keyHer: ["*click — turn — the hatch swings* …hello, cassette.", "*the key turns, the key SNAPS* …the hatch is open anyway."],
    pryHer: ["*KRRRK — KRRRK — CLANG* come ON—", "*the hatch bends like a sardine tin*"],
    dyeL: ["*FWUMP* — the dye pack. Half of it's PINK now. So is she.", "*POOF* pink everywhere. Pink bills, pink hands, pink EVERYTHING."],
    alarmL: ["*WEEE-OOO-WEEE* the ATM is SCREAMING.", "*the screen: CALLING POLICE. HAVE A NICE DAY.*"],
    ok: ["{n} 🔥. *the camera blinks at her*", "{n} hot. Smile for the camera. She didn't."],
    camera: ["…the camera got her face. It'll be on file by lunch.", "…and the little camera above the screen saw everything."],
};

// ── 🚚 L5a: THE ARMOURED TRUCK ON ITS ROUND — SCHLEPPER ARMORED pulls up at the bank two mornings a week (the town + the
//    week pick which), the guard carries the sacks in (and the cassette for the ATM). The biggest street job: a sack while
//    he's inside (sneak), or a note to his face (always seen). A truck that was hit comes back with TWO guards — and that
//    day's ATM isn't filled. Faster cops. ──
export const TRUCK = {
    days: 2,                        // round days a week, per town (seeded — the world's schedule, not a counter)
    hours: [9.5, 11.5],             // it pulls up then (the world's clock), when she's within `near` of the bank
    near: 60,
    load: 3.5, walk: 2.6, inside: 6.5, trips: 3,     // the guard's round (s): at the truck, walking, inside the bank
    bag: [5500, 7500],              // a sack of coins (HOT): Velvel washes it to ~2,350–3,190 — the biggest street job
    sneak: 0.3,                     // the chance he's back / turns round (sneak) — + `out` when he's not inside
    out: 0.45,
    note: 0.42,                     // the note: he blows his whistle instead
    driver: 0.5,                    // even when it goes right: the driver in the cab saw her (a warrant)
    guard2: 0.15,                   // after a hit: a second guard at the back door (+ this; + a witness)
    caught: 0.65,                   // (the sim) the chase after a truck ends in an arrest this often — faster cops
    charge: "ARMORED CAR ROBBERY (A SACK)",
    name: "SCHLEPPER ARMORED",
    btn: "🚚 The truck's back door",
    opts: ["👀 Look around first", "🤫 Grab a sack while he's inside", "📝 Hand the guard a note", "↩️ Not now"],
    spotted: ["*an armoured truck at the bank* …SCHLEPPER ARMORED. That's a lot of schlepping.", "The money truck. On a Tuesday. Of COURSE on a Tuesday."],
    caseIn: ["He's inside with a sack. Six, seven seconds each trip. I counted.", "In, out, in. He hums. He hums the SAME song."],
    caseOut: ["He's right there. With the sacks. And the whistle.", "Not now — he's at the door, counting sacks."],
    two: ["…TWO guards now. And one of them is LOOKING at me.", "…since last time there's a second one at the back door. Eating sunflower seeds. Loudly."],
    grab: ["*a sack — HEAVY* oof—", "*hoists a sack* …why is money so HEAVY?"],
    ok: ["{n} 🔥 in a sack. Walk. Walk like it's laundry.", "{n} hot. It's laundry. It's very heavy laundry."],
    driverL: ["…the driver in the cab saw her in the mirror.", "…and the driver's on the radio already."],
    turned: ["HEY! That's the bank's! *TWEEEET*", "PUT THE SACK DOWN, MISS! *TWEEEET TWEEEET*"],
    noteHer: ["*slides a note across* It says GIVE ME A SACK. It says please.", "*holds up the note* Read it. Slowly. Out loud if you want."],
    noteOk: ["*reads it twice* …I don't get paid enough for this. *hands over a sack*", "*sighs* Take the small one. My back hurts anyway."],
    noteNo: ["*reads it, laughs, blows the whistle* TWEEEEET!", "Ma'am, this is a TRUCK. With ARMOR. *TWEEEET*"],
    noOne: ["Nobody to hand it to. He's inside.", "The note needs a reader. The reader's in the bank."],
    leave: ["*the truck pulls away* …next round, the next round day.", "*SCHLEPPER ARMORED rumbles off down the avenue*"],
};

// ── 🎰 L5b: THE CASINO CAGE (Resorts Whirled — the casino's own room; nothing of casino's is touched: a second ✋ at the
//    cage's side door on `interior:enter`). Count night is ONE night a week (seeded by the week — the world's schedule): the
//    cage is fat then; any other night it holds the change for the slots. The eye in the sky sees most of it. The top job. ──
export const CAGE = {
    count: [0.5, 4.5],              // count night's hours (the world's clock, after midnight)
    fat: [6400, 8300],              // on count night (HOT): Velvel ~2,800–3,600 — the top job
    thin: [50, 90],                 // any other time (change for the slots)
    sneak: 0.4,                     // the count cart through the side door (when he looks away)
    talk: 0.46,                     // "the Gaming Commission. Surprise audit." (a bluff)
    inside: 0.26,                   // Feivel the count clerk owes the Don (a family MEMBER only) — he takes a cut
    feivel: 0.3,                    // Feivel's cut
    eye: 0.6,                       // the eye in the sky: even when it goes right, a camera got her face (a warrant)
    caught: 0.6,                    // (the sim) security walks her out into the cops' arms this often
    forget: 0.02,                   // the casino forgets slowly (security keeps her photo): − this alert a real day
    charge: "CASINO CAGE ROBBERY (COUNT NIGHT)",
    btn: "🚪 Try the cage's side door",
    opts: ["👀 Look around first", "🤫 Sneak in to the money cart", "🗣️ \"Gaming Commission. Surprise audit.\"", "🃏 Ask Feivel. He owes the Don", "↩️ Not now"],
    fatL: ["*through the bars* …stacks. Count night. They're counting it ALL.", "The count cart's out. It's piled like a wedding cake."],
    thinL: ["Change for the slots. Not tonight — the count's another night.", "A float and Mr. Weintraub's crossword. Count night is when it's fat."],
    watched: ["…and a NEW guard by the cage since last time. He doesn't blink.", "…the eye in the sky has a little friend now. Pointed at the cage."],
    calm: ["…the eye in the sky is watching the craps table. Somebody's on a streak.", "…security is on a sandwich break. Both of them."],
    sneakHer: ["*the cart rolls past — her hand dips* …tiptoe, tiptoe.", "*ducks under the counter flap*"],
    talkHer: ["Gaming Commission. Surprise audit. I'll be taking the drawer for… counting.", "Audit! Everybody stay where you are. Except the money. The money comes with me."],
    talkNo: ["The Commission came Tuesday. And she was taller. SECURITY!", "Badge? …That's a bingo card. SECURITY!"],
    insideHer: ["*Feivel slides a tray through the bars without looking up* …Regards to the Don.", "*a wink from Feivel, a heavy envelope under the counting sheet*"],
    noFeivel: ["Feivel doesn't know her. Feivel only knows the family.", "Feivel looks at her like she's a slot machine that doesn't pay."],
    seen: ["HEY! That's the HOUSE'S! SECURITY!", "*a buzzer* SECURITY TO THE CAGE! *two big men in blazers*"],
    walked: ["*security walks her to the door by the elbows* …and the police are outside. Have a nice night.", "\"The house always wins, sweetheart.\" *the door* *the sirens*"],
    ok: ["{n} 🔥. The house… did NOT win.", "{n} hot. Walk past the slots. Don't touch the slots."],
    eyeL: ["…the eye in the sky saw her face. It never blinks.", "…a camera in the ceiling. It's going to be a very good picture."],
    // 🎰 hot money into chips at the cage (the house edge; the eye in the sky may call it in)
    chips: { rate: 0.85, eye: 0.3, row: "🎰 Turn the hot money into chips ({n} → {back} clean, if nobody notices)",
        ok: ["*counts it into chips, then the chips into clean coins* Thank you for playing.", "Chips. Cash out. Lovely evening. Next."],
        no: ["*a phone on the cage's wall rings* …These bills are marked, sweetheart. Evidence.", "*Mr. Weintraub holds a bill to the light* …MARKED. Security!"],
        charge: "MONEY LAUNDERING (CASINO CHIPS)" },
};

// ── ☂️ L5b: NEBECH MUTUAL (ci/corporate's insurer, ctx.corp): every robbed shop files a claim (the insurer's books pay —
//    corp.effect, no coins to her) … and HER OWN player shop can "be robbed" too: the insurance fraud. The adjuster
//    remembers every claim (suspicion grows; calms over real weeks) — a gamble that loses when repeated. ──
export const CLAIM = {
    pay: [150, 260],                // what a "robbery" at her shop pays out (a cheque — clean coins, if it goes through)
    risk: 0.3,                      // the adjuster sees through it…
    perClaim: 0.35,                 // …+ this per claim she filed in the last `memory` days (fading)
    memory: 45,
    charge: "INSURANCE FRAUD (THE ROBBERY THAT WASN'T)",
    btn: "☂️ Call Nebech Mutual: \"We were ROBBED!\"",
    her: ["*on the phone, breathless* We were ROBBED! A man! A big man! With a… a big… face!", "Hello, Nebech? Robbed. Terrible. The till, the shelves, my nerves."],
    paid: ["*a check in the mail slot by evening* Nebech Mutual regrets your loss. {n} coins.", "*the adjuster, bored* Sign here. And here. {n}. Next time lock the door."],
    no: ["*the adjuster opens the till* …It's full, miss. The robber left the money? That's FRAUD.", "*the adjuster* Third robbery this month? Same big man? I'm calling it in."],
};

// ── 🏦 L5b: THE BANK AGAIN (features/heist's bank — her own heist): after it the bank remembers her (bank@town: the ATM,
//    the envelope, the truck all get harder; the teller's line). Heist's own pay + cooldown stay heist's. ──
export const BANKAGAIN = { escaped: 0.5, busted: 0.3, line: ["…the teller looks at her a little too long. She remembers.", "…a new sign by the door: SMILE, YOU'RE ON CAMERA. Twice."] };

// ── 📰 L5c: THE SHMOOZE'S POLICE BLOTTER — her jobs, in the paper, said by people (react's world rows through ctx.connect:
//    the pizza man, the desk sergeant — a line, never a pop-up). {where} = the town. ──
export const BLOTTER = {
    days: 2,                        // a job stays news this many real days
    say: "Did you see the Shmooze? \"{head}\"",
    heads: {
        truck: ["MONEY TRUCK LOSES A SACK IN {where}. GUARD: 'IT WAS VERY HEAVY LAUNDRY'", "SCHLEPPER ARMORED SCHLEPS ONE SACK FEWER"],
        atm: ["{where} ATM 'SERVICED' BY PERSON UNKNOWN. ATM SAYS HAVE A NICE DAY", "CASH MACHINE EMPTIED; CAMERA SEES 'SOMETHING PINK'"],
        cage: ["COUNT NIGHT AT RESORTS WHIRLED: THE COUNT COMES UP SHORT", "CASINO CAGE ROBBED. THE HOUSE, FOR ONCE, DID NOT WIN"],
        envelope: ["PAYROLL ENVELOPE VANISHES OUTSIDE {where} BANK", "FORTY PEOPLE'S WAGES WALK OFF ON PAYDAY"],
        stickup: ["TILL ROBBED IN {where} WITH A NOTE THAT SAID PLEASE", "POLITE ROBBER STRIKES AGAIN. 'SHE SAID PLEASE,' SAYS VICTIM"],
        any: ["CRIME WAVE IN {where}? POLICE SAY 'A SMALL WAVE'", "{where} SHOPKEEPERS BUY BIGGER LOCKS"],
    },
    desk: ["The blotter's full of you this week. Well — of 'a girl in pink'. Funny, huh?", "Captain wants the pink one caught. I said what pink one. Don't make me a liar."],
};

// ── 👮 L5c: CASES FOR THE COP / DETECTIVE CAREERS — her own crimes seen from the other side (NPC cases: a call row added
//    to careers' cop table at boot — law's court lines are spliced the same way). The victim describes the robber… ──
export const CASES = {
    till: { id: "robTill", emoji: "🧾", name: "A robbed till", min: 1, at: "door", who: "Mr. {name}",
        stage: { cast: "man", idle: ["point", "panic", "look"], prop: "box", lulu: { well: "write", okay: "nod", bad: "shrug" } },
        ask: "My till! Robbed! A girl — in pink, I think. Or a girl who LIKES pink. She was very polite about it.",
        askHer: "My till — {place}! A girl in pink. About your height. Funny — about your… everything.",
        opts: [
            { t: "🔎 Take the description properly", q: "well", say: "\"Pink. Polite. Fast.\" …It's going in the file. All of it.", fact: ["block", "trusted"] },
            { t: "🗒️ Write it down, a bit vaguely", q: "okay", say: "\"A person.\" Got it. We'll be in touch." },
            { t: "🙈 \"Lose\" the description", q: "bad", say: "\"LOSE it?\" He's calling the Shmooze. And your captain." },
        ] },
    truck: { id: "robTruck", emoji: "🚚", name: "The money truck job", min: 4, at: "corner", who: "Guard {name}",
        stage: { cast: "man", idle: ["point", "look", "sigh"], prop: "box", lulu: { well: "write", okay: "nod", bad: "shrug" } },
        ask: "Detective. Somebody took a sack off the truck while I was inside. I hum on my trips. I'll never hum again.",
        askHer: "Detective. A sack off the truck — {place}. The driver saw pink in the mirror. You're… wearing pink.",
        opts: [
            { t: "🕵️ Work the case straight", q: "well", say: "Mirror, sidewalk, the route. The trail leads… somewhere. We'll follow it.", fact: ["precinct", "trusted"] },
            { t: "📋 File it with the others", q: "okay", say: "\"Armoured truck, one sack.\" Into the pile. It's a big pile." },
            { t: "🙈 Point them at somebody else", q: "bad", say: "He looks at you for a very long time. \"…Sure, Detective.\"" },
        ] },
};

// ── 🔦 L5c: SECRETS' RINGS ROB BACK — she helped herself to a ring's stash (secrets: 💰 Help yourself); later, in that
//    town, the ring's cousin falls into step beside her. Give it back · run · threaten to tip the Shmooze. ──
export const RINGS = {
    after: 120,                     // s on foot in that town before he finds her (a while later — the world's pace)
    extra: 1.2,                     // he wants it back with a little extra
    run: 0.5, tip: 0.35,            // the chance running / the threat works
    opts: ["💸 Give it back ({n})", "🏃 Run for it", "📰 \"The Shmooze would LOVE your little ring.\""],
    hello: ["Regards from the {fam}. You took something of ours. We'd like it back. With a little on top.", "*falls into step beside her* The {fam} send their love. And their bill."],
    paid: ["*counts it* Pleasure. Don't come by the house again.", "*pockets it* We're square. For now."],
    ranOk: ["*she's round the corner before he turns* …He'll remember her. They all remember her.", "*ducks into the crowd* …That was the {fam}'s cousin. He'll be back. Some day."],
    ranNo: ["*he's faster than he looks* Running costs extra. *takes it, and the extra*", "*a hand on her collar* Now it's with interest."],
    tipOk: ["*goes pale* …Okay. Okay! Keep it. We never met.", "The SHMOOZE? …Forget it. Forget ME."],
    tipNo: ["*laughs* Tip them. Our cousin IS the Shmooze. *takes it*", "Go ahead. *takes it anyway* Our aunt reads the Shmooze for us."],
    broke: ["*looks in her empty pockets* …Next time. We know where you walk.", "*sighs* Nothing on you. We'll be around."],
};

// ── what makes it riskier (added to a way's risk; the result clamped to [min, max]) ──
export const RISK = {
    min: 0.08, max: 0.9,
    placeJob: 0.12,         // the place remembers: + per job there…
    placeSeen: 0.25,        // …+ when he saw her
    placeCalm: 0.09,        // − per real day (the place calms down while she lies low)
    status: 0.07,           // + per rung of her crime status (a known thief is watched)
    witness: 0.03,          // + per other person in the room
    patrol: 0.35,           // × (the mayor's patrol lever − 1): 1.3 → +0.105, 0.7 → −0.105
    lookout: 0.1,           // − a friend keeping watch (L4)
    caught: 0.5,            // (the sim only) the chance a chase ends in an arrest
    heavy: 0.004,           // + per 100 coins in her HOT purse (a fat purse is noticed: it bulges, it rustles) — +0.2 at 5,000
};

// ── 🔥 HOT MONEY: every take lands in a purse of its own, never the wallet. Seized when she's arrested. Cleaned at a loss. ──
export const HOT = {
    velvel: 0.6,            // Velvel's no-questions shack on the highway: 60 back on the hundred
    restitution: 0.35,      // booked: the hot purse is seized + this × it on top from her wallet, as far as it goes (the court's clawback; index.js › clawback — a good verdict brings it back: features/law/held.js)
    ride: 0.15,             // (the sim) with paper on her (a warrant, the clothes they saw) she is stopped + booked on the way to the wash this often (a pull-over, a cop who knows her face)
    // (no cap — golden rule 14 › No hard limits: a fat purse is HEAVY instead — RISK.heavy — and a big load washes worse)
    load: 600,              // a load up to this washes at the full rate…
    taper: 0.7,             // …the rest at this × the rate ("that's a LOT of singles, kid. Where'd you get a lot of singles?")
};

// ── 🤏 PICKPOCKETING a passer-by on the sidewalk (homes' crowd; never a kid, never the mail carrier, never at a shul) ──
export const POCKET = {
    reach: 1.7,             // m: close behind them
    tailR: 5,               // …and within this she's getting the measure of them (CASE.tail s of it)
    take: { man: [50, 120], woman: [45, 100], shopper: [50, 110], bochur: [20, 55], delivery: [30, 70] },      // (never a kid, a stroller, a dog walker, the mail)
    risk: { man: 0.28, woman: 0.31, shopper: 0.26, bochur: 0.24, delivery: 0.36 },
    perPerson: 1,           // a person she robbed knows her for the rest of the visit
    // when they feel it: what they do (by type) — weights [hand-back plea, shout, run after her, call a cop]
    react: { man: [1, 3, 2, 3], woman: [1, 4, 1, 3], shopper: [1, 4, 1, 3], bochur: [2, 3, 2, 1], delivery: [1, 2, 4, 2] },
    charge: "PICKPOCKETING",
};

// ── 🪜 THE CRIME-STATUS LADDER (one number every feature can read): from underworld heat, law's warrants, react's crooked
//    and her robbery record. ──
export const STATUS = {
    names: ["clean", "a face they know", "a known thief", "wanted", "notorious", "public enemy"],
    heat: [0, 15, 35, 55, 75],          // underworld heat 0–100 → +1 at each of these (after the first)
    warrant: 1,                          // +1 with any open warrant
    record: [1, 3, 6],                   // robbery jobs SEEN in the last `recordDays` real days, in the clothes she has on, in this town (LOOK) → +1 at each
    crooked: 2,                          // react: the precinct / block thinks her crooked at ≥ this → +1
    recordDays: 10,
};

export const HEAT = { sneak: 6, talk: 6, stickup: 16, pocket: 3, seen: 8, breakin: 8, envelope: 22, con: 2, mug: 10, car: 5, porch: 3, safe: 0, atm: 18, truck: 28, cage: 30, fraud: 6 };      // underworld heat a job adds (+ seen)

// ── lines (the game's voice: never a pop-up — the keeper, Lulu, the victim, people) ──
export const LINES = {
    // 🫳 the till by hand (tillplay.js)
    hands: {
        grab: "Grab a fistful", wait: "Hands off. He's looking.", waitF: "Hands off. She's looking.", stop: "WALK OFF",
        tell: ["Hm?", "…huh?", "Who's there?"], peek: ["Be right with you!", "One minute, mamaleh!", "Did somebody say something?"],
        hum: ["*humming*", "*hums, badly*", "*whistles at the dough*"], quiet: ["*stops humming*", "…it's very quiet out there."],
        innocent: ["*looks at the ceiling* Lovely ceiling.", "*studies a napkin*", "Just… admiring the counter."],
        line: ["…I didn't see that. I want my order.", "*takes a big interest in the menu*", "Is this going to take long?"],
        walk: ["Enough. Walk normal. WALK NORMAL.", "*the drawer slides shut* …nobody saw that."],
        street: ["One fistful. Maybe two. Then I just… walk away.", "In. Out. And off down the block, like nothing."],
        none: ["…no. Not today.", "*changes her mind* Good for me."],
        caught: ["↩️ Put it back", "🏃 Run for it", "Knock something over"],
        mess: { pizza: "MY BOXES! *dives for them*", bakery: "THE ROLLS! *dives for the rolls*" }, messHer: "Oops! So sorry! Bye!",
        ask: {
            pizza: [["An inspector. Good. Then you know since WHEN I'm in business.", ["Since 1979", "Since 1978", "Since Tuesday"], 0], ["Inspector, ha? So how do I make my dough?", ["Tossed. By hand", "Rolled. By machine", "Defrosted"], 0]],
            bakery: [["An inspector? Then tell me how often I bake.", ["Every morning", "Twice a week", "When the line complains"], 0], ["City inspector. So what kind of bread do I sell, Inspector?", ["Baked fresh", "Yesterday's", "Mostly holes"], 0]],
        },
        askRight: ["…An inspector who READS. Nu, okay.", "Correct. Now I'm nervous."], askWrong: ["…Is that so.", "Interesting. It's on the wall, Inspector."],
        paper: ["GIVE ME", "THE TILL.", "(Please.)"], duck: "DUCK!", ducked: ["Missed me!", "*ducks* HA!"], clang: ["*CLANG* …my napkin holder.", "*CLANG* Oy, my wrist."],
        lineNote: ["…Is this a robbery? I only want a slice.", "Can he do mine first?", "She said please. That's more than most."],
    },
    tillBtn: "🧾 Look at the till",
    caseBtn: "👀 Look at the till first",
    case: {
        // {till} = coins in it now, {who} = the keeper, {mood} = how alert he is
        full: ["The till's fat. Dinner rush paid {who}'s rent today.", "The drawer barely shuts. {till}-ish in there."],
        mid: ["A decent drawer. Maybe {till}.", "Lunch money in there. {till}, give or take."],
        thin: ["The drawer's thin. A float and a prayer.", "Not worth it yet. Come back after the rush."],
        alert: ["…and {who} keeps one eye on the till. He remembers something.", "{who} counts it twice. Twice!"],
        calm: ["{who} is busy with the oven. Very busy.", "{who} hums. He trusts everybody. Poor man."],
    },
    sneak: {
        her: ["*whistles* Just… admiring the counter.", "*reaches* Don't mind me."],
        turned: ["{who} turns to the oven…", "{who} bends down for the cheese…"],
        ok: ["*the drawer slides shut* …nobody saw that.", "Fistful. Done. Walk normal. WALK NORMAL."],
        seen: ["HEY! Hand OUT of my drawer!", "OY! THIEF! My till!", "I SAW that! Somebody call Officer Knish!"],
    },
    talk: {
        her: ["Health inspector. Surprise inspection. The till, please — it's evidence.", "City inspector. Your register has a… violation. I'll need to take it in."],
        ok: ["An inspector?! Here — take it, take it, just don't close me down!", "*sweating* Is cash okay? Cash is okay. Here."],
        seen: ["Inspector? You bought a slice here last week. With SPRINKLES.", "Inspector of WHAT? Badge. Show me a badge. …That's a bus pass."],
    },
    stickup: {
        her: ["*slides a note across the counter*", "*the note*: GIVE ME THE TILL. NO FUNNY STUFF. (Please.)"],
        ok: ["*reads the note* …Fine. FINE. Take it. I'm telling my mother.", "*reads it twice* \"Please\"? Polite. Here. Go."],
        seen: ["A NOTE? In MY shop? *grabs the ladle*", "*reads it* …HA! Get out! *swings the dough paddle*"],
        bonk: ["BONK.", "*BONK* — with a ladle. A big one."],
        always: ["That face will be remembered. Everyone in line saw it."],
    },
    after: {
        ok: ["🔥 {n} in hot money. It needs washing before it spends.", "🔥 {n} — hot. Velvel can wash it."],
        full: ["Her pockets are full of hot money. She leaves the rest."],
        empty: ["The till's empty. Somebody banked it. (Somebody: him.)"],
        dry: ["Robbed today already. He banked it — a float and some coupons."],
    },
    // (a child in the room: SHE won't — never a greyed row, never a system line; casing is still fine)
    notKid: ["Not in front of the kid.", "Not with a kid right there. Later.", "…Not with a little one watching."],
    kidLeaves: [18, 40],     // s until the kid's family has their pies and walks out (then the till's hers to try)
    // 🧠 how it looks to her once she's looked it over (careful.js › oddsLine): the odds, said — never a percent
    odds: {
        good: ["Nobody's looking. Now would be good.", "This is going to be easy. Famous last words. But easy.", "Clear left, clear right. It's practically inviting me."],
        fair: ["Could work. Could not. Mostly could.", "I've had worse ideas. Recently, even.", "One person's looking. At a sandwich."],
        poor: ["Coin toss. I don't love a coin toss.", "Too many eyes. Maybe later. Maybe tomorrow.", "Hmm. My stomach says no. My stomach is usually right."],
        bad: ["Terrible idea. A really terrible idea today.", "They're practically WAITING for me. Not today.", "I'd have better luck robbing the precinct."],
        clothes: ["Everybody saw THIS outfit. I'd change first.", "They're looking for a girl dressed exactly like me. Closet. Then crime."],
        name: ["They know my face around here. The other town doesn't. Not yet.", "I should lie low a few days. Let them find somebody else to look at."],
    },
    watched: ["*nobody's looking* …now.", "…okay. I've got the rhythm.", "*counts* …three, two…"],
    // 🛋️ what Velvel tells her while he counts (careful.js › advice)
    advice: {
        clothes: ["And change your clothes. They're describing that outfit up and down the avenue. New top, new girl.", "You came here in the SAME dress? They've got a drawing of that dress. Closet!"],
        low: ["Now go home. Sit a few days. People forget. People LOVE to forget.", "Do yourself a favor: lie low this week. Or go work the other town. Fresh faces — yours."],
    },
    // (the keeper remembers — but not THIS girl)
    keeperMaybe: ["Have we met? …No. You look like somebody. Somebody worse.", "*squints* For a second I thought… no. Different dress. Welcome in!"],
    tired: ["Thin wallet. They've all moved their money to the other pocket.", "Everybody's holding on to everything now. Word gets around."],
    keeperBack: ["You. I know you. One slice, pay first.", "Hands where I can see them, please. Then order."],
    pocket: {
        btn: "🤏 Lift the wallet",
        her: ["*bump* Oh! Sorry! So sorry!", "*brushes past* Excuse me—"],
        ok: ["*wallet* {n} 🔥. Smooth.", "Got it. {n} hot coins and a punch card."],
        plea: ["Hey… my wallet? Please — that's my rent money.", "Miss? I think you have my… please?"],
        shout: ["THIEF! THAT GIRL TOOK MY WALLET!", "HEY! Somebody! My wallet!"],
        chase: ["COME BACK HERE!", "Oh no you DON'T!"],
        cop: ["OFFICER! OFFICER! Her! The pink one!", "*on the phone* Yes, pickpocket. Pink. Running."],
        knows: ["Not YOU again. Hands in your own pockets.", "I know your face. Keep walking."],
        handBack: "↩️ Give it back",
        keep: "🏃 Keep it",
        back: ["…Here. Sorry. I don't know what came over me.", "*hands it back* It fell. Into my hand. Weird."],
        thanks: ["…Thank you. Weird day. Weird girl.", "Hmph. Don't let me see you again."],
    },
    hot: {
        velvelRow: "🧺 Wash the hot money ({n} → {back})",
        velvel: ["No questions. My cousin has a laundromat. It's a real laundromat. Mostly.", "Hot? I'll cool it. Sixty for every hundred. Don't argue, I have a wrench."],
        seized: "🔥 The hot money's evidence now. Gone.",
        claw: "⚖️ The hot money's evidence now — and the court wants {n} more back. Restitution.",
        seenIn: "👗 They're looking for these clothes. Change at a closet and they're looking for somebody else.",
        changed: "👗 New clothes. The girl they saw is somebody else now.",
        lieLow: "🛋️ Lie low: people around here forget a little every day.",
        where: "Marked bills. Velvel's shack on the highway washes them, for a cut.",
        none: "Nothing hot on you. Keep it that way. Or don't.",
    },
};

// ── 🥖 L3: THE BLUFF — "Your wallet — or the rolling pin gets it!" A threat with a rolling pin held up like a baguette: never
//    swung at anyone. Face to face, so they SEE her: they may hand it over, laugh, run, or bonk HER (cartoon stars). ──
export const MUG = {
    mult: 2.2,                      // × a pocket's take (they hand over the whole wallet)
    risk: { man: 0.5, woman: 0.4, shopper: 0.42, bochur: 0.38, delivery: 0.55 },     // the chance it doesn't work
    // when it doesn't: weights [laugh, run off, bonk her back]
    no: { man: [3, 1, 2], woman: [2, 3, 1], shopper: [2, 3, 1], bochur: [3, 2, 1], delivery: [2, 1, 3] },
    report: 0.35,                   // they handed it over — then they call it in this often (the cop on the beat)
    charge: "MUGGING (A ROLLING-PIN BLUFF)",
    her: ["*holds up a rolling pin* Your wallet. Or the rolling pin gets it.", "*brandishes a baguette-sized rolling pin* The wallet. Slowly. I bake."],
    ok: ["Okay! OKAY! Take it! Don't roll me!", "*hands it over* It's a rolling pin. Why am I scared of a rolling pin?"],
    laugh: ["A ROLLING PIN? Ha! HAHA! Go make rugelach.", "Is that… flour on it? Goodbye."],
    run: ["NOPE! *runs*", "*backs away very fast*"],
    bonk: ["*grabs the pin* — BONK. Mine now.", "*bonks her with her own pin* Shame on you!"],
};

// ── 🚗 L3: A PARKED CAR'S GLOVEBOX (town's parked cars, lifted out as she walks up — features/town/parked.js). Once a car a visit.
//    She tries the door (half of Lakewood doesn't lock) or taps the window; the alarm may whoop and a neighbour may call it in. ──
export const CAR = {
    take: [35, 95],
    alarm: 0.32,                     // + her status: the car's alarm whoops
    perStatus: 0.07,
    report: 0.6,                   // the alarm whooped → a neighbour calls it in this often (the cop on the beat)
    reach: 2.0,
    charge: "CAR BREAK-IN (THE GLOVEBOX)",
    btn: "🧤 Check the glovebox",
    her: ["*tries the handle* …unlocked. Of course it's unlocked.", "*tap tap* on the window with a shoe — the lock pops. Cartoon physics."],
    ok: ["{n} hot — quarters, a gift card and half a rugelach.", "{n} hot. And somebody's sunglasses. No, those stay."],
    empty: ["Napkins. Ketchup packets. A map from 1998.", "Nothing but parking tickets. Somebody else's problem."],
    alarmL: ["WHOOP-WHOOP-WHOOP — the alarm!", "*BEEP BEEP BEEP BEEEEP*"],
    neighbour: ["*a window opens* HEY! That's the Feldmans' car! I'm calling!", "*from a porch* I SEE you! Officer!"],
};

// ── 📦 L3: A PARCEL ON A PORCH (homes' doors) — a few doors have a delivery waiting in the afternoon. Never a house with a child
//    at home (her own line); the doorbell camera may have her face. ──
export const PORCH = {
    share: 0.14,                    // the part of a town's lived-in doors with a parcel today (seeded: the door + the day)
    hours: [10, 18],
    take: [45, 105],
    cam: 0.32,                       // the doorbell camera got her (a warrant — no chase)
    shout: 0.18,                    // a neighbour sees it (the cop on the beat)
    reach: 1.6, near: 26,
    charge: "PORCH PACKAGE THEFT",              // (features/crime's charge — court has its lines)
    btn: "📦 Take the parcel",
    her: ["*picks it up like it's hers* …it's mine now. Spiritually.", "*tucks the box under her arm and walks casual*"],
    ok: ["{n} hot — a phone case, a gift card, socks. Velvel takes all of it.", "{n} hot. It rattles. Good rattle."],
    cam2: ["*ding-dong* — the doorbell camera's little light blinks red.", "…the doorbell's camera saw that. Smile!"],
    shoutL: ["HEY! That's MY package! Somebody stop her!", "PORCH PIRATE! THE PINK ONE!"],
};

// ── 🐟 L4: THE SHPILKIS FAMILY (careers' family: ctx.careers.family — the turf, the tribute, the fence, the Capo's offers).
//    A freelancer's job on their block (Midwood, around the herring shop) owes the Don a share: a man in a tracksuit comes to
//    collect from her HOT purse. Pay, pay + let the Don fence the rest (70 on the coin, a member 80), or refuse — refuse
//    twice and the third job on the block, the nephews come for the whole purse. A member owes nothing and gets the Capo's
//    offer of the day on the 📱 (a tip, a driver, a crew — the family takes a cut). ──
export const FAM = {
    after: 5,                       // s after the job: the collector falls into step beside her
    refuseMax: 2,                   // refusals before the nephews come for the purse
    tip: 1.3,                       // the Capo's tip: the take × this (the family's cut from it)
    crew: 0.12,                     // Big Moishe + Little Moishe: − this from the job's risk
    opts: ["🐟 Pay the Don's share ({owe} hot)", "🐟 Pay, and let the Don wash the rest ({n} → {back})", "🙅 \"What share?\""],
    paid: ["*takes the herring tin back* Pleasure doing business. The Don says hello.", "*counts it into the tin* Smart. See? Easy."],
    fenced: ["*the tin, then an envelope* Clean as a whistle. The Don's whistle.", "Seventy for every hundred. Don't spend it all on rugelach."],
    refused: ["*sighs* Wrong answer. The Don will remember. He remembers EVERYTHING.", "No share? Okay. Okay. *writes something in a tiny notebook*"],
    nephews: ["Benny and Mottel, the Don's nephews: \"With interest.\" *they empty her hot purse* *BONK*", "\"You were warned. Twice.\" *Mottel takes the purse, Benny takes the bow off her hair*"],
    planBtn: "📞 Take the job",
    planOn: { tip: "📞 The Capo's tip is yours today (the Don takes a fifth).", driver: "📞 Nephew Mottel waits round the corner with the engine on.", crew: "📞 Big Moishe and Little Moishe are with you today." },
    driver: ["*a horn, round the corner* Mottel! GO GO GO.", "*Mottel, mouth full of sandwich* Get in."],
};

// ── 👀 L4: A FRIEND AS LOOKOUT (partners' existing lookout — ctx.partners.lookout() / cover(kind)): the risk is lower with
//    a friend keeping watch, and once in a while they spot the cop first — no cop on the beat. The lookout earns nothing
//    (partners' own rule — golden rule 5). ──
export const LOOKOUT = { whistle: ["🫢 Psst — COP! *the lookout whistles* — she walks off like nothing happened.", "👀 \"Cop at twelve o'clock!\" — she's gone before he looks."] };

/** Court lines for the new charges (added to law's tables at boot, like shops' SHOPLIFTING / homes' BURGLARY). */
export const COURT = [
    { key: "ROBBERY (CARTOON)", weight: 3,
        cop: ["A stick-up, your honor. With a NOTE. That said PLEASE.", "The victim identified her from the line. All eleven of the line."],
        lulu: ["It was a SUGGESTION! On a NAPKIN!", "I said please! Doesn't please count for anything anymore?"],
        arg: "the so-called 'note' was clearly a customer review, and my client merely accepted a refund.",
        prosecutor: ["Exhibit A: a napkin. It says GIVE ME THE TILL. It says PLEASE. The defendant's handwriting.", "The till was full of coins, your honor. Then it was full of nothing."],
        judge: ["A note. In this day and age. *sighs* Proceed.", "The court is touched by the manners. The court is not moved. Proceed."] },
    { key: "THEFT FROM A TILL", weight: 2,
        cop: ["Hand in the drawer, your honor. While he was at the oven.", "The pizza man has a very good eye. He has to. Look at his customers."],
        lulu: ["I was making CHANGE!", "The drawer was open! It was basically a buffet!"],
        arg: "the drawer was open, your honor, which in my client's culture is an invitation.",
        prosecutor: ["The defendant waited for the man to turn his back. To his OVEN.", "Exhibit B: her fingerprints. In marinara."],
        judge: ["Hand in a till. The court has seen worse. The court has also seen better. Proceed."] },
    { key: "IMPERSONATING AN INSPECTOR", weight: 2,
        cop: ["She told him she was the health inspector, your honor. Her badge was a bus pass.", "She wrote him a 'violation'. In crayon."],
        lulu: ["I was inspecting! I inspected that the till was full!", "Everybody's an inspector of SOMETHING."],
        arg: "my client is a passionate amateur inspector, and the city should be thanking her.",
        prosecutor: ["The defendant 'inspected' forty coins straight into her own pocket."],
        judge: ["Inspector. Of tills. The court is not amused. The court is a LITTLE amused. Proceed."] },
    { key: "PICKPOCKETING", weight: 2,
        cop: ["Lifted it right off the man on Avenue J. He felt it. He's a very sensitive man.", "Bumped into him and said SORRY, your honor. Twice. Classic."],
        lulu: ["He bumped into ME! His wallet fell! Into my sleeve!", "I was RETURNING it. Slowly. In the other direction."],
        arg: "the wallet, your honor, was looking for a new home, and my client merely gave it one.",
        prosecutor: ["The victim's wallet. The defendant's pocket. Do the math, your honor."],
        judge: ["Pickpocketing. On a sidewalk. In daylight. Proceed."] },
    { key: "GRAND LARCENY (THE ENVELOPE)", weight: 3, fine: 500,
        cop: ["The payroll, your honor. Forty people's wages. Out of the man's coat, in front of the bank.", "The teller saw it through the glass. The teller sees everything."],
        lulu: ["It was sticking out! It wanted air!", "I thought it was a menu!"],
        arg: "my client was merely holding the envelope for safekeeping, in a neighborhood with a lot of envelopes.",
        prosecutor: ["The envelope was fat, your honor. Then the defendant was fat with envelope.", "She waited outside the bank. On payday. Do the math."],
        judge: ["The payroll. On payday. The court is not amused. Proceed."] },
    { key: "FRAUD (THE DROPPED WALLET)", weight: 2,
        cop: ["She 'found' his wallet, your honor. It was a pickle with a zipper.", "Asked for a finder's fee. For finding her own fake wallet."],
        lulu: ["Finding things is a talent!", "It LOOKED like his!"],
        arg: "my client provides a finding service, and service providers deserve to be paid.",
        prosecutor: ["The defendant lost a wallet on purpose so she could find it for money."],
        judge: ["A finder's fee. For a pickle. Proceed."] },
    { key: "MUGGING (A ROLLING-PIN BLUFF)", weight: 3,
        cop: ["She threatened him with a rolling pin, your honor. She never swung it. She didn't have to.", "The victim says she said 'I bake'. In a menacing way."],
        lulu: ["I was SELLING the rolling pin! He paid with his wallet!", "It was a baking demonstration!"],
        arg: "a rolling pin is a kitchen utensil, your honor, and my client was merely discussing kitchens.",
        prosecutor: ["The defendant held up a rolling pin and said the word 'or'. The wallet did the rest."],
        judge: ["A rolling pin. The court owns a rolling pin. The court is now nervous. Proceed."] },
    { key: "CAR BREAK-IN (THE GLOVEBOX)", weight: 2,
        cop: ["Into the Feldmans' minivan, your honor. Through the unlocked door.", "She took the quarters and left the ketchup. Choosy."],
        lulu: ["It was unlocked! That's basically an invitation!", "I was looking for the owner's manual! To return it!"],
        arg: "the vehicle was unlocked, your honor, and my client was performing a free safety inspection.",
        prosecutor: ["The defendant went through a stranger's glovebox like it was her own purse."],
        judge: ["A glovebox. An OPEN glovebox. Somebody lock their car for once. Proceed."] },
    { key: "ATM BURGLARY (THE SERVICE HATCH)", weight: 4, fine: 350,
        cop: ["The ATM's own camera, your honor. She waved at it.", "She opened the service hatch with a 'service key'. It snapped. It's in an evidence bag. Both halves."],
        lulu: ["I was SERVICING it!", "It said OUT OF ORDER! I was putting it IN order!"],
        arg: "my client is an unlicensed but enthusiastic ATM technician, your honor.",
        prosecutor: ["Exhibit A: her face, on the ATM's camera, very close, very pink.", "The defendant made a withdrawal. Without an account. With a crowbar."],
        judge: ["The machine said HAVE A NICE DAY. The court will not. Proceed."] },
    { key: "ARMORED CAR ROBBERY (A SACK)", weight: 5, fine: 900,      // (fine: the court's fine sized to the job — the bank's costs; ci/crimepay)
        cop: ["A sack off the money truck, your honor. While the guard was inside.", "The driver saw her in the mirror. Walking. Like it was laundry."],
        lulu: ["It WAS laundry!", "The door was open! It said SCHLEPPER! I schlepped!"],
        arg: "my client found an unattended sack on a public sidewalk, your honor, and was looking for its owner. Westward.",
        prosecutor: ["An ARMOURED truck, your honor. The armor is there for a reason. The reason is her.", "The defendant counted the guard's trips. She told the arresting officer so. Proudly."],
        judge: ["The money truck. In broad daylight. The court has to sit down. The court is sitting down. Proceed."] },
    { key: "CASINO CAGE ROBBERY (COUNT NIGHT)", weight: 5, fine: 900,
        cop: ["Count night, your honor. The cage. The eye in the sky has her in four colors.", "She told the cashier she was the Gaming Commission. The Commission is a very tall woman named Brenda."],
        lulu: ["The house always wins! I was evening it out!", "I was AUDITING! Audits involve taking things!"],
        arg: "my client believes the house had won enough for one night, your honor, and acted out of a sense of balance.",
        prosecutor: ["The defendant robbed a casino. On count night. The one night they count.", "Exhibit A: the eye in the sky. Exhibit B: her, waving at it."],
        judge: ["A casino. The court has never been to a casino. The court would like to keep it that way. Proceed."] },
    // (fedprison's 🧶 carpet job: the charge on top when the forged badge is found)
    { key: "IMPERSONATING A CARPET INSPECTOR (FORGED BADGE)", weight: 3, fine: 300,
        cop: ["There is no such thing as a federal carpet inspector, your honor. We checked. Twice. We wanted there to be.", "The badge has an eagle on it. The eagle is holding a tape measure."],
        lulu: ["Somebody SHOULD be inspecting that carpet!", "Have you SEEN that carpet?!"],
        arg: "my client saw a carpet in need, your honor, and stepped forward where others merely stepped.",
        prosecutor: ["Exhibit A: a badge. Exhibit B: a bite out of the badge.", "The defendant told security the pile was too high. It was. That is not a defense."],
        judge: ["The court has seen that carpet. The court has sympathy. The court has limits. Proceed."] },
    { key: "MONEY LAUNDERING (CASINO CHIPS)", weight: 3,
        cop: ["Marked bills at the cage, your honor. She wanted them in chips. Then out of chips.", "In, out, clean. Except the bills were marked."],
        lulu: ["I was PLAYING! Very briefly!", "I'm a high roller! I roll high and fast!"],
        arg: "my client is simply very bad at gambling, your honor; she cashes out before she can lose.",
        prosecutor: ["The defendant bought chips and cashed them in without a single bet. Not one."],
        judge: ["Not a single spin. The court is almost impressed. Proceed."] },
    { key: "INSURANCE FRAUD (THE ROBBERY THAT WASN'T)", weight: 3, fine: 300,
        cop: ["She reported a robbery at her own shop, your honor. The till was full. The robber was 'a big face'.", "Third claim this month. Same big face."],
        lulu: ["He WAS big! In the face!", "I was robbed! Of my… peace of mind!"],
        arg: "my client experienced a robbery of the spirit, your honor, which the policy does not exclude.",
        prosecutor: ["Nebech Mutual paid for a robbery nobody did. The defendant did. Not the robbery. The claim."],
        judge: ["A robbery of the spirit. The court has heard everything now. Proceed."] },
];
