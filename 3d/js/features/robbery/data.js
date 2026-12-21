// features/robbery/data.js — 🦹 every number + line of ROBBERY (roadmap 73, ci/robbery; plan 3d/docs/next/ci-robbery.md).
// Golden rule 5 › Corruption may pay governs every coin here: a GAMBLE, never a faucet. An honest hour of play earns
// ~150–250 (earn's shifts 125–175, the first job +100); a small job (a till, a wallet) pays less than one honest hour —
// the big ones of later landings (the armoured truck, the cage) may pay several ONCE, rare by the world's schedule; the risk grows with
// every job (the place remembers, her name gets known), and the take is HOT — cleaned at a loss, seized when she's caught.
// scripts/tests3d/robberyrules.js simulates long careers: one careful job may pay, farming loses.

export const ID = "robbery";
/** THE SWITCH — one flag a landing, on once its tests are green. `?robbery=0|1` for a page. */
export const SWITCH = { on: true, till: true, pocket: true, bakery: true, breakin: true, caught: true, envelope: true, con: true, mug: true, car: true, porch: true, safe: true, family: true, lookout: true };

// ── 🍕 the TILLS (L1: the pizza shop in each town). What is in the till at an hour of the world's clock: a float + what the
//    shop took since it opened (`curve`: coins at hour h; peaks after the lunch rush and at closing). A till robbed today
//    holds only what came in since (`refill` coins a real minute, never above the curve) — the owner banks the rest. ──
export const TILL = {
    pizza: {
        room: "shopsPizza", keeper: "server", float: 15,
        // [hour, coins taken since opening] — linear between; outside: the float only
        curve: [[10, 0], [12, 14], [14, 38], [17, 42], [19, 52], [22, 62], [24, 70]],
        refill: 0.9,
        at: { dx: 2.5, dz: 0 },          // (the register on the counter: from the counter's centre)
        name: "the till", charge: "ROBBERY (CARTOON)",
    },
    // 🥖 L2: Midwood's bakery (the same room as the pizza shop, the same counter) — its money comes in the MORNING
    bakery: {
        room: "shopsBakery", keeper: "server", float: 12,
        curve: [[7, 0], [9, 14], [11, 26], [14, 32], [17, 38], [20, 42]],
        refill: 0.8,
        at: { dx: 2.5, dz: 0 },
        name: "the till", charge: "ROBBERY (CARTOON)",
        lines: {
            turned: ["{who} turns to pull a tray of rugelach…", "{who} bends down for the challah boxes…"],
            keeperBack: ["You. I know you. Pay first, then the rugelach.", "Hands where I can see them. Then you can have a cookie."],
            alert: ["…and {who} keeps one eye on the till. She remembers something.", "{who} counts it twice. Twice!"],
            calm: ["{who} is busy with the challah. Very busy.", "{who} hums. She trusts everybody. Poor woman."],
        },
    },
};
// (the arcade's cash office is left out on purpose: it is a children's place — a birthday party most hours)

// ── 🌙 L2: AFTER HOURS — the drawer inside a dark shop (ci/freedom's door: ctx.storefronts.breakIn; the take is ours).
//    The owner banked the day: what's left is the float and the late sales; once a shop a day. ──
export const BREAKIN = {
    drawer: [10, 34],               // coins left in the drawer tonight (seeded by the shop + the day)
    box: [8, 20],                   // + the cash box under the counter — forcing it is LOUD (the alarm, always)
    quiet: 0.22,                    // the chance working the drawer open quietly trips the alarm anyway (+ her status)
    perStatus: 0.04,
    charge: "BURGLARY (BREAKING & ENTERING)",       // (storefronts' / homes' charge — court has its lines)
    btn: "🧾 The drawer",
    opts: ["🤫 Work the drawer open quietly", "🔨 Force the cash box (loud)", "↩️ Not now"],
    quietHer: ["*tiny click* …easy. Easy.", "*slides it open with a hairpin and a hum*"],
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
//    weekday). A BIG job: may pay a couple of honest hours ONCE, with the risk to match — and the teller looks out. ──
export const ENVELOPE = {
    hours: [13.5, 15.5],            // the world's clock: when he comes out (once a day)
    take: [300, 420],
    risk: 0.42,                     // a big job: he holds that pocket like a baby bird
    teller: 0.5,                    // even when it goes right: the teller at the window saw her (a warrant) this often
    near: 45,                       // m: he walks out only when she's this close to the bank
    walk: 1.15, path: 38,           // his walk to his car along the sidewalk
    reach: 1.8,
    charge: "GRAND LARCENY (THE ENVELOPE)",
    btn: "💼 Lift the fat envelope",
    who: "a man with the payroll",
    spotted: ["*that envelope is FAT* …payday at the warehouse.", "Bank. Suit. Envelope the size of a brick."],
    ok: ["*the envelope* {n} 🔥. Oh. Oh my.", "Got it. {n} hot. Walk. Do NOT skip."],
    felt: ["MY PAYROLL! STOP HER! SHE'S GOT THE PAYROLL!", "HEY! That's forty people's wages, young lady!"],
    teller2: ["…and the teller at the window saw the whole thing.", "…the teller's already on the phone."],
};

// ── 👛 L2: THE DROPPED-WALLET BIT — "Sir! You dropped this!" (a fake wallet she 'finds' at a mark's feet: a finder's fee) ──
export const CON = {
    take: { man: [5, 15], woman: [4, 12], shopper: [4, 13], bochur: [3, 8], delivery: [3, 9] },
    risk: { man: 0.24, woman: 0.26, shopper: 0.22, bochur: 0.3, delivery: 0.28 },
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
    sneak: { label: "🤫 Wait for their back to turn", share: [0.35, 0.6], risk: 0.18, charge: "THEFT FROM A TILL" },
    talk: { label: "🗣️ \"Health inspector. The till, please.\"", share: [0.4, 0.7], risk: 0.22, charge: "IMPERSONATING AN INSPECTOR" },
    stickup: { label: "📝 Slide a note across", share: [1, 1], risk: 0.25, seen: true, charge: "ROBBERY (CARTOON)" },
};

// ── what makes it riskier (added to a way's risk; the result clamped to [min, max]) ──
export const RISK = {
    min: 0.08, max: 0.9,
    placeJob: 0.12,         // the place remembers: + per job there…
    placeSeen: 0.25,        // …+ when he saw her
    placeCalm: 0.06,        // − per real day (the place calms down)
    status: 0.06,           // + per rung of her crime status (a known thief is watched)
    witness: 0.03,          // + per other person in the room
    patrol: 0.35,           // × (the mayor's patrol lever − 1): 1.3 → +0.105, 0.7 → −0.105
    lookout: 0.1,           // − a friend keeping watch (L4)
    caught: 0.5,            // (the sim only) the chance a chase ends in an arrest
};

// ── 🔥 HOT MONEY: every take lands in a purse of its own, never the wallet. Seized when she's arrested. Cleaned at a loss. ──
export const HOT = {
    velvel: 0.6,            // Velvel's no-questions shack on the highway: 60 back on the hundred
    restitution: 1,         // caught: the take goes back + this × the take on top (the court's clawback)
    cap: 400,               // the purse holds at most this (more is "too much to carry": he says so, it stays in the till)
};

// ── 🤏 PICKPOCKETING a passer-by on the sidewalk (homes' crowd; never a kid, never the mail carrier, never at a shul) ──
export const POCKET = {
    reach: 1.7,             // m: close behind them
    take: { man: [6, 14], woman: [4, 11], shopper: [5, 12], bochur: [2, 6], delivery: [3, 8] },      // (never a kid, a stroller, a dog walker, the mail)
    risk: { man: 0.2, woman: 0.24, shopper: 0.18, bochur: 0.16, delivery: 0.3 },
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
    record: [1, 3, 6],                   // robbery jobs SEEN in the last 14 real days → +1 at each
    crooked: 2,                          // react: the precinct / block thinks her crooked at ≥ this → +1
    recordDays: 14,
};

export const HEAT = { sneak: 6, talk: 6, stickup: 16, pocket: 3, seen: 8, breakin: 8, envelope: 22, con: 2, mug: 10, car: 5, porch: 3, safe: 0 };      // underworld heat a job adds (+ seen)

// ── lines (the game's voice: never a pop-up — the keeper, Lulu, the victim, people) ──
export const LINES = {
    tillBtn: "🧾 The till",
    caseBtn: "👀 Case the till",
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
        velvel: ["No questions. My cousin has a laundromat. It's a real laundromat. Mostly.", "Hot? I'll cool it. Sixty on the coin. Don't argue, I have a wrench."],
        seized: "🔥 The hot money's evidence now. Gone.",
        where: "Marked bills. Velvel's shack on the highway washes them, for a cut.",
        none: "Nothing hot on you. Keep it that way. Or don't.",
    },
};

// ── 🥖 L3: THE BLUFF — "Your wallet — or the rolling pin gets it!" A threat with a rolling pin held up like a baguette: never
//    swung at anyone. Face to face, so they SEE her: they may hand it over, laugh, run, or bonk HER (cartoon stars). ──
export const MUG = {
    mult: 1.5,                      // × a pocket's take (they hand over the whole wallet)
    risk: { man: 0.5, woman: 0.4, shopper: 0.42, bochur: 0.38, delivery: 0.55 },     // the chance it doesn't work
    // when it doesn't: weights [laugh, run off, bonk her back]
    no: { man: [3, 1, 2], woman: [2, 3, 1], shopper: [2, 3, 1], bochur: [3, 2, 1], delivery: [2, 1, 3] },
    report: 0.5,                    // they handed it over — then they call it in this often (the cop on the beat)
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
    take: [4, 18],
    alarm: 0.3,                     // + her status: the car's alarm whoops
    perStatus: 0.04,
    report: 0.55,                   // the alarm whooped → a neighbour calls it in this often (the cop on the beat)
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
    take: [4, 16],
    cam: 0.3,                       // the doorbell camera got her (a warrant — no chase)
    shout: 0.15,                    // a neighbour sees it (the cop on the beat)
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
    opts: ["🐟 Pay the Don's share ({owe} hot)", "🐟 Pay — and let the Don fence the rest ({n} → {back})", "🙅 \"What share?\""],
    paid: ["*takes the herring tin back* Pleasure doing business. The Don says hello.", "*counts it into the tin* Smart. See? Easy."],
    fenced: ["*the tin, then an envelope* Clean as a whistle. The Don's whistle.", "Seventy on the coin. Don't spend it all on rugelach."],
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
    { key: "GRAND LARCENY (THE ENVELOPE)", weight: 3,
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
        judge: ["A glovebox. In Lakewood. Somebody lock their car for once. Proceed."] },
];
