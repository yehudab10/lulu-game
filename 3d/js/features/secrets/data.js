// features/secrets/data.js — 🔦 WHAT SHE FINDS IN PEOPLE'S HOUSES + THE TRAILS (roadmap 71 e–f, ci/secrets; the owner
// 2026-12-20: "the player can maybe even find illegal things in people's houses and can choose what to do with that
// information" · "I'd make the illegal things to be found darker with occasional trails that could lead to big finds if a
// player is dedicated enough"). The plan: 3d/docs/next/ci-secrets.md.
//
// PURE DATA — Node imports it too (scripts/tests3d/secretsrules.js). Every number, line and step lives here; rules.js
// decides; index.js shows.
//
// THE HARD LINES (checked by secretsrules): dark in what it IS, cartoon in how it is DRAWN. No violence, no bodies, nothing
// sexual; no child is part of a secret or a victim (finds never stand in a kids' room; a keeper is always a grown-up);
// substances are buzz's made-up ones and she never makes or sells them; every gadget is invented (no real lock, press,
// lab or money method); nothing holy is a prop, a hiding place or a secret; no real people, places or organisations, no
// real-world politics. Every criminal is a neighbour with a line and a reason. Dina's mode gets none of it.
// THE COIN RULE (golden rule 5): no choice pays coins except "take a cut" — small, capped per REAL week across every
// secret, with a risk that grows — and a trail's big find pays its one-time prize once per trail, never again.

/** THE SWITCH. ON since 2026-12-20 (the finds on ci/insides' placement service, the pictures looked at on a phone both
 *  ways + a desktop — scripts/tests3d/secretspics.js). `?secrets=0` turns it off for a page; on the test page only with
 *  `&enable=…secrets…` (index.js). */
export const SWITCH = { on: true };
export const ID = "secrets";
/** THE BAR (ci/crimepay): earn's DECENT honest hour, measured by scripts/money-benchmark.mjs (moneybench keeps it within 10 %). */
export const BAR = { hour: 950 };

export const TUNE = {
    rate: 0.045,         // the share of fitting doors that hold a find this month (≈ 1 in 22)
    thread: 0.25,        // the share of finds that are the first thread of a trail
    near: 1.6,           // m: a tell's ✋ shows only this close
    look: 1.1,           // s: hold ✋ to look closer (a ring fills)
    keeperR: 3.2,        // m: within this of the find, the keeper drifts over + the "?" fills faster
    keeperX: 2.0,        // × how fast the keeper's "?" fills near it
    // THE CUT — golden rule 5 › Corruption may pay (the owner 2026-12-20: "Even for some coins corruption is fine"): a GAMBLE,
    // never a faucet. An honest hour of play earns ~950 (earn's DECENT hour, scripts/money-benchmark.mjs — BAR below); a cut
    // is pocket money, the BIG find at a trail's end a real score ONCE (≈ 2 honest hours; ci/crimepay). Each week's take from one household is
    // a seeded roll: the chance her name gets onto an envelope grows with every cut (catch[i] after the i-th); when it does,
    // the next raid at that door carries HER name and the court takes back clawX × everything she took from it.
    cutWeek: 60,         // coins: every cut from every secret together, a REAL week — "that's all there is this week" (a person says it)
    cut: [8, 14],        // one cut, a range (seeded by the find + the week)
    catch: [0.12, 0.22, 0.34, 0.48, 0.62],    // the chance the i-th cut from one household gets her name written down
    clawX: 2,            // the court takes back this × what she took from that household
    riskMax: 99,         // (kept for old saves: exposure is the roll above now)
    rob: [30, 60],       // coins in a stash she helps herself to — ONCE per find; the ring remembers (a grudge, the household)
    raidDays: 1,         // played days from her report to the raid
    raidSec: 70,         // s: the raid at the door, seen from the street
    stepWait: 1,         // real days at least between one trail step and the next
    warnWait: 1,         // one more real day when the next link was warned
    bigCut: 2000,        // coins: "her own cut" at a big find — ONCE per trail (golden rule 5): days of trail for ~2 honest hours (ci/crimepay)
    notesMax: 24,        // rows kept in her notes
};

/** Which kinds of house each find can be in (ctx.homes.typeOf ids). A find never goes in a kids' room. */
const ANY = ["bubbe", "starter", "bigfamily", "basement", "newbuild", "twofamily", "classic"];

/**
 * THE FINDS. Each:
 *   name       what it is, in her words · types: which houses (types.js ids) · room: where in the house (in order of liking)
 *   tell       how she notices it: "shut" (one door shut when the others stand open) · "rug" (a rug that doesn't lie flat) ·
 *              "glow" (a light under a door) · "lock" (a padlock where nothing else locks) · "heavy" (a box too heavy) ·
 *              "blanket" (something under a blanket that's too short)
 *   tellLine   her line on the ✋ (the label) · see: her line when she UNDERSTANDS (her own bubble, never a pop-up)
 *   keeper     what the keeper says when she's near it (a guest is steered away) · door: what they say when she tells them
 *              she knows (their line + their reason) · kit: the props (props.js builds them — invented, cartoon)
 *   adult      true: only where THE 18+ SWITCH is on (ctx.adult) and buzz is live
 *   note       the row in her 📱 notes
 */
export const FINDS = {
    fence: {
        name: "a back room of stolen goods", emoji: "📦", types: ["starter", "twofamily", "classic", "bigfamily"], room: ["bedroom", "dining", "living"],
        tell: "shut", tellLine: "🚪 Every door's open but this one", look: "Ease it open",
        see: "Twelve Kumquats. Still in the plastic. Nobody needs twelve Kumquats.",
        keeper: ["That room's a mess. Don't go in there.", "The back room? Storage. Boring storage."],
        door: { line: "You saw the back room. …People sell me things. I don't ask. Rent went up, nu?", favour: "If the cops are ever on your heels, our back door is open. Once." },
        stash: "the cash box under the shelf", kit: "fence", note: "A back room full of boxed phones and car stereos. Price tags in marker.",
    },
    press: {
        name: "a press printing money", emoji: "💵", types: ["basement", "twofamily"], room: ["living", "kitchen", "dining"],
        tell: "rug", tellLine: "🧶 This rug doesn't lie flat", look: "Lift the corner",
        see: "That's not a printer. That's… twenties. Wet twenties.",
        keeper: ["Mind the rug, it's an antique.", "Don't touch the rug. The rug is… vintage."],
        door: { line: "So you found the Dubbel-O-Matic. …My pension is a joke. The machine is not.", favour: "When you need to vanish, knock twice. I'll hide you. Once." },
        kit: "press", note: "Under a rug: a hatch, a hand-cranked press, green sheets on a drying line.",
    },
    ledger: {
        name: "a loan shark's ledger", emoji: "📒", types: ["bubbe", "starter", "bigfamily", "basement", "twofamily", "classic"], room: ["living", "dining", "kitchen"],
        tell: "lock", tellLine: "🔒 A padlock on a desk drawer?", look: "Jiggle the drawer",
        see: "The Feldmans. The Rosens… Half the block owes this house.",
        keeper: ["That drawer's private. Like a diary.", "Leave the desk. Please."],
        door: { line: "You read my book. …Nobody else lends to them. I lend. I collect. Somebody has to.", favour: "Your name's not in the book. And if you need a door to duck behind, mine's open. Once." },
        stash: "his gray cash box", kit: "ledger", note: "A ledger in a locked drawer: the neighbors' names, what they owe, a red pen.", names: true,
    },
    lab: {
        name: "a basement Zoom lab", emoji: "💊", types: ["basement"], room: ["kitchen", "living"], adult: true,
        tell: "glow", tellLine: "🟣 Purple light under that door", look: "Crack the door",
        see: "Purple. Humming. That's Zoom. They MAKE it down here.",
        keeper: ["Don't open that. It's the boiler. Very angry boiler.", "Boiler room. Hot. Go away from it."],
        door: { line: "So you saw the drum. …The landlord wants double. The drum pays double.", favour: "You never saw it, I never saw you. And if you need hiding, come down. Once." },
        kit: "lab", note: "A purple glow: a candy-floss drum spitting Zoom pills, a label maker, a fan in the window.",
    },
    blackmail: {
        // (what the photos show is ALWAYS said: an envelope changing hands, a car where it shouldn't park — never left to the imagination)
        name: "a blackmail file", emoji: "📸", types: ["newbuild", "classic", "bubbe"], room: ["living", "dining"],
        tell: "lock", tellLine: "🔒 A locked filing cabinet. Here?", look: "Try the drawer",
        see: "Photos. Inspector Pinchas taking an envelope. A councilman's car on a hydrant. Dated. Somebody's getting letters.",
        keeper: ["Tax papers. Very dull.", "That's my late husband's cabinet. Leave it be."],
        door: { line: "You opened my cabinet. …Everybody on this street has done something. I just write it down.", favour: "There's nothing in there about you. Keep it that way, and my door is open if you need it. Once." },
        kit: "blackmail", note: "A filing cabinet of photos: Inspector Pinchas with an envelope, a councilman's parking.",
    },
    payroll: {
        name: "a payroll of envelopes", emoji: "✉️", types: ["newbuild", "bubbe", "classic"], room: ["living", "dining", "kitchen"],
        tell: "heavy", tellLine: "👟 A shoe box. Way too heavy for shoes", look: "Lift the lid",
        see: "Envelopes. For an inspector, a cop… and a judge.",
        keeper: ["My good shoes. Don't scuff them.", "Shoes. Just shoes."],
        door: { line: "You saw the envelopes. …Permits don't happen by themselves on this block. I make them happen.", favour: "One phone call, if you ever need the heat off you. Once." },
        stash: "the fattest envelope", kit: "payroll", note: "A shoe box of envelopes: INSP. P · OFC. K · 2B. A calendar of Tuesdays.",
    },
    crates: {
        name: "crates that skipped customs", emoji: "🧺", types: ["twofamily", "classic", "bigfamily"], room: ["hall", "porch", "living", "dining"],
        tell: "blanket", tellLine: "🧺 Crates under a blanket that's too short", look: "Peek under it",
        see: "JFK stencils. No customs stamp. And that is NOT cheese.",
        keeper: ["Cheese. Imported. For a simcha.", "Don't touch, it's for a wedding."],
        door: { line: "You looked under the blanket. …My cousin works cargo. Things fall off pallets. I catch them.", favour: "If you're ever running, the porch door's unlocked for you. Once." },
        kit: "crates", note: "Crates stencilled JFK, no customs stamp: NOT CHEESE · FRAGILE: VERY.",
    },
};
export const FIND_IDS = Object.keys(FINDS);
export { ANY };

/**
 * THE CHOICE — what she can do with what she saw (at their door: one labelled row; or from her 📱 notes). Each:
 *   label (a verb first) · when: who can choose it (index.js) · line: her line / the world's answer.
 */
export const CHOICES = {
    nothing: { label: "🤐 Say nothing", line: "Not my business. …Probably." },
    tell: { label: "🗝️ Tell them you know", where: "door", line: "I saw what's in there." },
    report: { label: "📞 Call the precinct", line: "Hi, yes… I'd like to report… a house." },
    reporter: { label: "📰 Tip the Shmooze", line: "Yenta? Are you sitting down?" },
    da: { label: "⚖️ Take it to the DA", line: "I have something for the DA's office." },
    family: { label: "🐟 Bring it to the family", line: "Don Zalman would want to know about this." },
    cut: { label: "🤝 Ask for money to keep quiet", where: "door", adultIf: ["lab"], line: "Or… I could keep quiet for a little something. Every week." },
    rob: { label: "💰 Help yourself", where: "inside", line: "Finders keepers." },
};
export const CHOICE_IDS = Object.keys(CHOICES);

/** What the world says back (index.js picks by the find's kind where there's a choice of words). */
export const LINES = {
    raidCop: ["Police! Nobody move — except you, sir. Move out here.", "Box it all up. Every box. Label the boxes."],
    raidFam: ["This is a misunderstanding!", "I want my lawyer. And my good coat."],
    raidHer: "…That's the house.",
    howSaw: "Detective Babka: \"One question, miss. How did YOU see inside a locked room?\"",
    howSawGuest: "Detective Babka: \"They had you over for supper? Good. Then you saw it fair and square.\"",
    reporterRun: (fam, what) => `🗞️ THE SHMOOZE: Neighbors stunned — ${what} found in the ${fam}' house. "They seemed so normal," says everyone.`,
    daYes: "The DA's office: \"We'll take it from here. Nice work.\"",
    daNo: "The clerk: \"The DA only takes it from a lawyer. Or with a very good story.\"",
    donIn: "Don Zalman: \"Leave it with me. From now on, they pay rent to the right people.\"",
    donOut: "Don Zalman: \"You came to me with this? …I'll remember your face. In a good way. Mostly.\"",
    cutYes: "Fine. A little something every week. And you never saw a thing.",
    cutNo: "That's all there is this week. Come back next week.",
    cutDry: "Business is slow, I've got nothing left this week. Next week.",
    raidBusy: "Officer Pomerantz: \"Got it. We've already got one door to kick in today — tomorrow, first thing.\"",
    claw: (n) => `Judge: "And the envelopes, young lady. ${n} coins, back to the court."`,
    robSeen: "HEY! That's — that's OUR — POLICE!",
    robGot: (n) => `${n} coins. They can't exactly call the cops about it. …Can they?`,
    robLater: "Somebody on this block knows what you took.",
    familyOut: "Don Zalman: \"You're not family. But you brought me this. I'll remember your face. In a good way. Mostly.\"",
    twice: "Don Zalman: \"You sold this to the PAPER too? …Bold. Don't do it again.\"",
    emptyStep: "Nothing yet. Whoever comes here hasn't been by.",
    dayGuard: "Help you with something?",
    cutRisk: "…Did you see that car outside? That's the third time this week.",
    favourUsed: (fam) => `The ${fam}' door swings open. "In. Quick. Under the coats."`,
    warned: "Someone's been asking about you. They moved things.",
};

/** Charges this feature adds to law's table (ctx.law.addCharge) — her side of it. */
export const CHARGES = [
    {
        key: "ROBBING A ROBBER (CARTOON)", name: "ROBBING A ROBBER (CARTOON)", weight: 2, nudge: "help",
        cop: ["You stole from… stolen goods. I need to sit down.", "Two wrongs, miss. Two. I counted."],
        lulu: ["It wasn't THEIRS either!", "I was returning it to the economy."],
        defense: "your honor, my client merely relocated property that was already very lost.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "The victim is a man with twelve Kumquats in a wardrobe. The other victim is the law." },
            { who: "JUDGE", p: "judge", text: "Nobody in this room is innocent. I include the stenographer. Continue." },
        ],
    },
    {
        key: "ACCESSORY TO A RACKET (CARTOON)", name: "ACCESSORY TO A RACKET (CARTOON)", weight: 2, nudge: "help",
        cop: ["Your name was on the envelope, miss. In glitter pen.", "A cut every week? That's not a cut. That's a SALARY."],
        lulu: ["I was… auditing them.", "It was a FEE. For not talking. Talking is very expensive."],
        defense: "my client was a silent partner, your honor. Very silent. She barely knew what the partnership WAS.",
        court: [
            { who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A: a weekly envelope, addressed to 'the girl with the pink car'." },
            { who: "JUDGE", p: "judge", text: "There is ONE girl with a pink car in this whole borough. Continue." },
        ],
    },
];

/**
 * THE TRAILS. A trail starts only at a find that is a THREAD (TUNE.thread) of one of its `from` kinds. Each step:
 *   at       where it is: "house" (ANOTHER door in the same town, seeded) · "shop" (a shopfront's back door, storefronts) ·
 *            "storage" (the self-storage yard) · "jfk" (the cargo shed at the airport) · "cityhall" (an office after hours)
 *   when     null | "night" (after dark on the game clock) | "weekday" (not Shabbos / Sunday) — when it can be found
 *   guard    null | a guard on the view-cone engine (impound's way): { who, line }
 *   find     what she finds there (a ✋ label + her line when she understands)
 *   next     what her notes say it points to — her own words; never a pin, never a marker
 * The last step is the BIG FIND: scene (a one-time staged scene), prize (decor's EARNED piece: { slot, id }), and the four
 * big choices (law's raid of the year · the front page · the family's biggest favour · her own cut + a new enemy).
 */
export const TRAILS = {
    shark: {
        name: "Who really owns the loan shark", from: ["ledger"], emoji: "📒",
        steps: [
            { at: "start", find: "The ledger's last page", see: "Tuesdays: \"pay M.B.\" — at the back of a shop.", next: "The ledger says the money goes to \"M.B.\", Tuesdays, at the back of a shop on this street." },
            { at: "shop", when: "night", find: "✋ A cash bag on a hook", see: "A tag on the bag: UNIT 14. A storage unit.", guard: null, next: "The cash bag at the back of the shop had a tag: UNIT 14. A storage place." },
            { at: "storage", when: "night", guard: { who: "Murray, the night man", line: "Who's there? …Raccoons. Always raccoons." }, find: "✋ Unit 14's padlock is open", see: "A key on Shtark Holdings letterhead. Third floor.", next: "Unit 14 held a key on Shtark Holdings letterhead: the third floor of the Kugelman Building." },
            // (the end: the landlord's own office — ci/corporate's ctx.corp.addFind; whoever is in (the night cleaner, the staff by
            //  day) decides it, not a clock. No ctx.corp → City Hall after hours, as before)
            { at: "office", co: "shtark", spot: "file", alt: "cityhall", guard: { who: "the cleaner", line: "We're CLOSED, hon. Who let you up here?" }, find: "✋ The boss's filing drawer", see: "THE WHOLE BOOK. Shtark Holdings. The landlord of half of Midwood holds the loans too.", big: true },
        ],
        big: { scene: "shark", prize: { slot: "art", id: "secrets_redpen" }, line: "The landlord collects the rent AND the loans." },
    },
    vault: {
        name: "Where the money goes", from: ["press"], emoji: "💵",
        steps: [
            { at: "start", find: "A phone number on a drying sheet", see: "Somebody wrote a phone number on a sheet of wet money.", next: "A phone number was pencilled on one of the wet bills. A shop's number, maybe." },
            { at: "shop", when: null, find: "✋ The shop's back door", see: "A shipping label: T4½ CARGO, BAY 3.", next: "The shop that answers that number ships to JFK: T4½ CARGO, BAY 3." },
            { at: "jfk", alt: "storage", bay: 3, when: "night", guard: { who: "Officer Segal", line: "Ma'am, the cargo shed is for cargo. Are you cargo?" }, find: "✋ A lunch bag on a pallet", see: "On the lunch bag, in marker: VAULT 0-0-1-8. Under the floor.", next: "Bay 3 had a lunch bag with a vault code written on it. The vault is under the floor." },
            { at: "jfk", alt: "shop", bay: 3, hatch: true, when: "night", guard: { who: "Officer Segal", line: "Rex, did you hear something? Rex. REX." }, find: "✋ A hatch with a dial", see: "Pallets of it. A whole vault of Dubbel-O-Matic money. Going OUT on planes.", big: true },
        ],
        big: { scene: "vault", prize: { slot: "art", id: "secrets_twenty" }, line: "The money isn't spent here. It flies." },
    },
    ring: {
        name: "The ring behind a quiet block", from: ["fence", "crates"], emoji: "🧺",
        steps: [
            { at: "start", find: "A delivery slip", see: "A delivery slip to another house. Same street, other end.", next: "A delivery slip sends the boxes on to another house in town." },
            { at: "house", when: null, find: "✋ The same crates, the same blanket", see: "Same crates. Same blanket. And a storage unit key: UNIT 22.", next: "The second house had the same crates and a key: UNIT 22, the storage place." },
            { at: "storage", when: "night", guard: { who: "Murray, the night man", line: "Who's there? …My sandwich. Somebody touched my sandwich." }, find: "✋ Unit 22's roll-up door", see: "A floor plan. Every garage on one quiet block, joined up. And a cargo bay at JFK.", next: "Unit 22 had a floor plan: one quiet block's garages all joined up — and JFK, BAY 5." },
            { at: "jfk", alt: "shop", bay: 5, when: "night", guard: { who: "Officer Segal", line: "Rex smells something. Rex smells EVERYTHING." }, find: "✋ Bay 5's clipboard", see: "THE WHOLE BLOCK. Every garage opens into the next. It's one ring with twelve front doors.", big: true },
        ],
        big: { scene: "ring", prize: { slot: "art", id: "secrets_blanket" }, line: "Twelve front doors. One ring." },
    },
};
// (the 4th trail — the coordinator's yes 2026-12-20: Kumquat Park's lab through ctx.campus.lab only)
TRAILS.leak = {
    name: "Who's selling next year's phone", from: ["fence"], emoji: "🍊",
    steps: [
        { at: "start", find: "A padded envelope behind the Kumquats", see: "A Kumquat box with no model number. Just \"8\". And a label: LAB — DO NOT SHIP.", next: "One of the fenced Kumquats had no model number, just \"8\", and a label: LAB, DO NOT SHIP. Someone in town is moving them." },
        { at: "shop", when: null, find: "✋ The shop's back step", see: "Bubble wrap, a torn Kumquat badge, and a gate code on a sticky note.", next: "Behind a shop: bubble wrap, half a Kumquat Park badge, a gate code. The rest came from a storage unit." },
        { at: "storage", when: "night", guard: { who: "Murray, the night man", line: "Who's there? …The cat. It's always the cat." }, find: "✋ Unit 9's roll-up door", see: "Crates of orange phones that don't exist yet. A clipboard: PICK-UP, LAB BACK DOOR, THURSDAYS.", next: "Unit 9 had crates of phones that don't exist yet and a clipboard: pick-up at the lab's back door, Kumquat Park." },
        { at: "lab", alt: "storage", when: "night", guard: { who: "Rafi from the gate", line: "Lab's closed, friend. Even the robots went home." }, find: "✋ A box by the lab's back door", see: "Someone INSIDE Kumquat's lab is selling next year's phone out the back. Every Thursday.", big: true },
    ],
    big: { scene: "leak", prize: { slot: "art", id: "secrets_badge" }, line: "The leak is inside the lab." },
};
export const TRAIL_IDS = Object.keys(TRAILS);

/** The big choice at a big find (once per trail). */
export const BIG = {
    raid: { label: "🚔 Call it in — all of it", line: "The raid of the year. The block wakes up to sirens and boxes." },
    front: { label: "📰 Give it to the Shmooze", line: "FRONT PAGE. Yenta prints it in red." },
    family: { label: "🐟 Give it to the family", line: "Don Zalman: \"This? This is a gift. The family will not forget.\"" },
    cut: { label: "💰 Take your own cut", line: "She takes a cut. Somebody on that block will never forget her face." },
};

/** Decor's EARNED pieces (features/decor/data.js gets the rows; never sold). */
export const PRIZES = {
    secrets_redpen: { name: "The Red Pen, framed", desc: "The pen that wrote every loan on the block. Retired." },
    secrets_twenty: { name: "A framed wet twenty", desc: "Still a little damp. Not legal tender. Legal souvenir." },
    secrets_blanket: { name: "The Golden Blanket", desc: "Too short for the crates. Just right for the wall." },
    secrets_badge: { name: "A Kumquat Park badge, framed", desc: "Half of it, anyway. The half that says LAB." },
};

/** The out-of-house places a trail can lead to (index.js puts them in the world). */
export const PLACES = {
    shop: { name: "a shop's back door" },
    storage: { name: "Kvetch-N-Store self storage", units: 30 },
    /** The cargo shed on JFK's landside EAST island (airport frame f 112 … 144, r 113 … 152 — the casino has the west one;
     *  the coordinator's yes 2026-12-20: built here, reading ctx.airport.at() only). `on: false` (or `?secretsjfk=0`) moves
     *  those steps to their `alt` places with no code change. */
    jfk: { name: "T4½ cargo shed", on: true, f: 128, r: 132, w: 12, d: 9, h: 5.2 },
    cityhall: { name: "City Hall, after hours" },
    office: { name: "an office upstairs (ci/corporate's ctx.corp.addFind)" },
    lab: { name: "Kumquat Park's lab door (ctx.campus.lab.spot)" },
};
