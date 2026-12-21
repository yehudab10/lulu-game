// features/robbery/data.js — 🦹 every number + line of ROBBERY (roadmap 73, ci/robbery; plan 3d/docs/next/ci-robbery.md).
// Golden rule 5 › Corruption may pay governs every coin here: a GAMBLE, never a faucet. An honest hour of play earns
// ~150–250 (earn's shifts 125–175, the first job +100); a small job (a till, a wallet) pays less than one honest hour —
// the big ones of later landings (the armoured truck, the cage) may pay several ONCE, rare by the world's schedule; the risk grows with
// every job (the place remembers, her name gets known), and the take is HOT — cleaned at a loss, seized when she's caught.
// scripts/tests3d/robberyrules.js simulates long careers: one careful job may pay, farming loses.

export const ID = "robbery";
/** THE SWITCH — one flag a landing, on once its tests are green. `?robbery=0|1` for a page. */
export const SWITCH = { on: true, till: true, pocket: true };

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
};

// ── 🎭 the THREE WAYS. share = the part of the till she gets [lo, hi]; risk = the chance it goes wrong at a fresh place with
//    nothing known about her; seen: going right still leaves a witness (the stick-up always does). ──
export const WAYS = {
    sneak: { label: "🤫 Wait for his back to turn", share: [0.35, 0.6], risk: 0.18, charge: "THEFT FROM A TILL" },
    talk: { label: "🗣️ \"Health inspector. The till, please.\"", share: [0.4, 0.7], risk: 0.22, charge: "IMPERSONATING AN INSPECTOR" },
    stickup: { label: "📝 Slide him a note", share: [1, 1], risk: 0.25, seen: true, charge: "ROBBERY (CARTOON)" },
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

export const HEAT = { sneak: 6, talk: 6, stickup: 16, pocket: 3, seen: 8 };      // underworld heat a job adds (+ seen)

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
        always: ["He'll remember that face. Everyone in line will."],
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
];
