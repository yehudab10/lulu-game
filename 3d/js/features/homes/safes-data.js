// features/homes — 🔐 SAFES: the numbers + the lines (owner 2026-11-29: "some houses can have cash to steal … in a safe
// where the player needs to get the code somehow … social engineering or finding it somewhere"). Every number lives here.
//
// THE CODE is one of the family's own facts (FACTS); which one is seeded by the door + the real week (+ her own offset
// when a family she pushed too hard changes it). Clue PIECES:
//   which      "it's the same as our anniversary"            (stale when the code changes)
//   val:<t>    the VALUE of fact t: "14 June", "1962"…       (never stale: it's a fact about the family)
//   half:a/b   the first / last digits                       (stale when the code changes)
// which + val:<that fact>, or half:a + half:b → the 📱 note shows the whole code. The dial's clicks do the rest.
// Nothing holy is a prop or a clue; the families stay likeable — Lulu is a cartoon cat-burglar.

import { slope, thin } from "../earn/data.js";
export const SAFE = {
    // a door's odds of a safe: 20 % a couple · +4 % a person · ≤ 40 % — with one a block, about one house in three (ci/safefind,
    //  the owner 2026-11-30: "Where are safes? I
    //  couldn't find any" — was 14 % / ≤ 32 %: 4 of 30 houses walked, none of 15 in Midwood). The day caps below are unchanged,
    //  so earnings don't move — only FINDING one stopped being luck.
    chance: 0.2, perPerson: 0.04, maxChance: 0.4,
    // …and never a block without one: the town's doors in their street order, in runs of ≤ `run` (a gap over `gap` m starts a
    //  new run) — a run whose doors all rolled "no" gives its safe to one of them (seeded: the same door on every screen)
    block: { run: 6, gap: 30 },
    // (the owner 2026-11-29, "more generous": 4 a day, each again after 3 days, 120–320 — still a score, not a salary)
    cash: { min: 120, max: 320, base: 120, perPerson: 45, jitter: 25 },   // per safe, by how many live there (2 → ~120, 4 → ~210, 6 → ~300)
    // (ci/limits, the owner 2026-12-21: "world limited naturally rather than hard limits" — no day wall any more: see NOTICED)
    dayCap: 4,                                          // safes a REAL day before the town notices (past it each a little thinner)
    dayCash: 1000,                                      // safe cash a real day at full weight (past it the gentle slope: NOTICED)
    again: 3,                                           // the same safe again after this many REAL days (they restock + change the code)
    tryNoise: 2.8, tryTime: 0.7,                        // a wrong try: a CLUNK this loud (m), and the dial's turn
    lookNoise: 1.2, lookTime: 1.1,                      // a look at the fridge / under the phone
};

/** 📱 💬 Messages › 🔐 Notes: what she FOUND, in the family's own words — reminders only, never the worked-out code (the owner:
 *  "the phone does not solve it"). on: false → no notes at all (pure memory: clues stay where she found them). */
export const NOTES = { on: true, max: 8 };            // ≤ max reminders a house (the oldest drop off)

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The facts a code can be (each: who it fits, how the family says it, how a found thing shows the value). */
export const FACTS = {
    anniv: { name: "anniversary", fits: c => c.includes("mom") || c.includes("dad") || c.includes("bubbe"),
        which: ["…it's the same as our ANNIVERSARY. Otherwise I'd never remember it. Or him. Kidding!", "Our anniversary. Day, then month. Like civilised people."],
        note: "= their anniversary (day, month)" },
    bday: { name: "birthday", fits: c => c.includes("boy") || c.includes("girl"),
        which: ["…the kid's birthday. Day, month. So we ALWAYS remember it. (We forgot it twice.)", "{kid}'s birthday. Day and month. Don't tell {kid}, it'll go to their head."],
        note: "= {kid}'s birthday (day, month)" },
    houseno: { name: "house number", fits: () => true,
        which: ["…the house number. BACKWARDS. So the robbers never guess. Genius, right? Right??", "Our house number, backwards. My husband's idea. He's very proud of it."],
        note: "= the house number, BACKWARDS" },
    year: { name: "year", fits: () => true,
        which: ["…the year Zeidy came to America. Four digits. He'd want it that way.", "The year we bought the house. Best year of our lives. Worst mortgage."],
        note: "= {yearWhat}" },
    phone: { name: "old phone number", fits: c => c.includes("bubbe") || c.includes("zeidy"),
        which: ["…the end of Bubbe's OLD phone number. Three digits. She still answers to it.", "Bubbe's old number from Crown Heights — the last three. She refuses to forget it."],
        note: "= the last 3 digits of Bubbe's old phone number" },
};

/** Where a safe sits, by the room it needs (house.js surfaces) — the peek's label, what she finds in other houses. */
export const PLACES = {
    picture: { note: "a safe behind the dining-room picture", room: "living", peek: "🖼️ Peek behind the picture", line: "*lifts the picture* …a SAFE. In the WALL. Like in the movies!", empty: ["*lifts the picture* …just wall. And a spider. Hi, spider."] },
    bookcase: { note: "a safe behind the big books in the bookcase", room: "living", peek: "📚 Pull out the big books", line: "*pulls out three encyclopedias* …a little safe hiding behind volume K!", empty: ["*pulls out the big books* …a 1998 TV Guide. Riveting.", "*behind the books* …the TV remote everyone's been looking for since Pesach."] },
    sink: { note: "a safe under the kitchen sink", room: "kitchen", peek: "🚰 Look under the sink", line: "*opens the cupboard under the sink* …behind the dish soap: a SAFE. Clever. Gross, but clever.", empty: ["*under the sink* …forty plastic bags inside one plastic bag.", "*under the sink* …a sponge from the Clinton administration."] },
    toybox: { note: "a safe at the bottom of the toy box", room: "kids", peek: "🧸 Dig in the toy box", line: "*digs past the Lego* …a SAFE. Under the toys. Nobody would EVER step on Lego to get to it. Smart.", empty: ["*digs in the toy box* …ow. OW. Lego.", "*in the toy box* …a single sock and a lot of opinions."] },
    // (roadmap 71 d — safes-kinds.js: the places only a safe of that kind uses — no other house is peeked here)
    rug: { note: "a safe in the FLOOR, under the living-room rug", room: "living", peek: "🧶 Roll back the rug", line: "*rolls back the rug* …a little steel hatch in the floor. With a keypad. Fancy.", empty: ["*rolls back the rug* …floor. And a coin from 1987. Leaves it."] },
    fridgetop: { note: "a cookie tin with a padlock, on top of the fridge", room: "kitchen", peek: "🍪 Look on top of the fridge", line: "*on tiptoe* …a cookie tin. With a PADLOCK. Nobody padlocks cookies.", empty: ["*on tiptoe* …dust, and a birthday candle."] },
    cabinet: { note: "a cash box in the locked filing cabinet", room: "living", peek: "🗄️ Open a drawer", line: "*slides it open* …folders, folders… a CASH BOX. With little brass wheels.", empty: ["*slides it open* …folders. Just folders."] },
    freezer: { note: "a safe in the freezer, behind the kugels", room: "kitchen", peek: "🧊 Open the freezer", line: "*opens the freezer* …behind the frozen kugels: a tiny safe. Bubbe's oldest trick.", empty: ["*opens the freezer* …eleven frozen kugels, labelled by YEAR.", "*opens the freezer* …ice cream with a sticky note: \"NOT FOR LULU\". How did they know?!"] },
};

/** The inside clue spots (house.js surfaces): their label, and a nothing-to-see line for a house without a safe. */
export const LOOKS = {
    fridge: { label: "🔎 Look at the fridge door", flavor: ["*the fridge door* …a magnet from Niagara Falls, a dentist reminder, and FOUR kids' drawings of a horse. Maybe a dog.", "*the fridge door* …a shopping list: \"eggs, eggs, EGGS\"."] },
    phone: { label: "🔎 Check under the phone", flavor: ["*under the wall phone* …a pizza menu from 2009. Still good, probably.", "*under the phone* …a dusty number for \"the good plumber\"."] },
    desk: { label: "🔎 Read the homework on the desk", flavor: ["*the homework* \"Why my sister is annoying, by Shmuli, age 8\" — five pages. Single-spaced.", "*the homework* …long division. Lulu backs away slowly."] },
    mail: { label: "🔎 Look through the mail", flavor: ["*the mail* …a catalogue, a catalogue, a bill, a catalogue.", "*the mail* …an invitation to a bar mitzvah. Of a cat? No — of a CANTOR."] },
    album: { label: "🔎 Leaf through the photo album", flavor: ["*the album* …eighty photos of the same cousin's wedding, from the same angle.", "*the album* …a baby picture. It's Bubbe. She was ADORABLE."] },
    photo: { label: "🔎 Flip the photo on the wall", flavor: ["*flips the photo* …\"Lakewood, the snow day\". Very snowy. Very day."] },
};

/** What a found clue SAYS (a bubble when she finds it, short), by the piece it gives and the spot it's in. */
export const CLUE_TEXT = {
    which: { fridge: "A note on the fridge: \"SAFE = OUR {FACT}. Write it NOWHERE. — Ma\" …he wrote it on the fridge.", phone: "A sticky note under the phone: \"the safe = {fact}, don't forget AGAIN\".",
        mail: "A letter from the safe company: \"…as requested, your code is set to your {fact}.\"", album: "On the back of a photo: \"New safe! Code = our {fact} ♥\"", photo: "Written on the back: \"the safe = {fact}. Love, me\"", desk: "The homework: \"My Tatty's secret number is our {fact}. I'm not allowed to say. Oops.\"" },
    val: {
        anniv: { fridge: "The fridge calendar: {date} circled in red. \"ANNIVERSARY!!! DON'T FORGET AGAIN\"", photo: "The back of the wedding photo: \"Our wedding, {date} ♥\"", album: "The wedding album, page one: \"{date}\"", mail: "An anniversary card in the mail: \"Happy {date}, my love!\"" },
        bday: { fridge: "The fridge calendar: \"{kid}'s BIRTHDAY 🎂\" on {date}.", desk: "The homework: \"My birthday is {date}. I want a bike.\" (×4, underlined)", album: "The baby album: \"{kid}, born {date}!\"", mail: "A birthday card in the mail: \"For {kid}, {date}\"" },
        houseno: { mail: "Every envelope: \"{num} {street}\".", fridge: "A magnet: \"{num} {street} — the BEST house!\"", phone: "A sticky note: \"our address for the pizza guy: {num} {street}\"" },
        year: { album: "The album: \"{yearWhat} — {year}\".", photo: "On the back of the photo: \"{year} — the first day\"", fridge: "A newspaper clipping on the fridge: \"…came in {year}\"" },
        phone: { album: "Bubbe's old address book: \"OUR NUMBER: …-{num}\"", phone: "Taped under the phone: \"Bubbe's old number …{num} (she still dials it)\"", fridge: "A faded fridge magnet: \"call Bubbe! …-{num}\"" },
    },
    half: {
        a: { phone: "A sticky note under the phone: \"safe: {d}…\" — the rest is coffee stain.", fridge: "A grocery list: \"milk, eggs, SAFE STARTS {d}\" …someone panicked.", desk: "Doodled on the homework: \"secret number starts with {d}\"" },
        b: { desk: "The homework: \"My Tatty's secret number ends in {d}. Shh.\"", phone: "Under the phone, the other half of a note: \"…{d} (don't tell the kids)\"", mail: "On an envelope, in pen: \"…{d}\" circled three times." },
    },
};

/** The dial. */
export const DIAL = {
    open: ["*CLICK* …the door swings open. 🤩", "*clunk… CLICK* — OPEN SESAME. In Yiddish, probably."],
    wrong: ["*CLUNK*", "*CLUNK* …no.", "*CLUNK* …hmm."],
    capped: "…two safes in one day? Even a cartoon cat-burglar needs a nap. (Tomorrow.)",   // (unused since ci/limits — kept for old saves' logs)
    hit: "…empty, and they've changed the code. (Give it a few days.)",
};
/** 🍳 THE LOUD WAY (golden rule 14 — the world says no, not the game; the coordinator 2026-12-20: "the pan: very loud, a strike
 *  with the family, the same caps"). Holding the frying pan at a safe she can BASH it open instead of finding the code:
 *  `hits` BONGs the whole house hears (house.js › bang: everyone awake looks up, sleepers wake, the nearest grown-up comes
 *  to see), a STRIKE at their door today (SUS below: they talk less, change the code sooner), and the SAME day caps + the
 *  same cash as the code (safes.js › opened). A guest can't: anyone grown-up at home hears it, and she's caught. */
export const BASH = {
    hits: 3, at: [0.3, 1.1, 1.9], time: 2.7, strike: 1,
    label: "🍳 Bash it open — LOUD",
    hint: " · 🍳 or BASH it",
    start: ["*hefts the frying pan* …subtle is overrated.", "No code? No problem. *rolls up sleeves*"],
    bong: ["*BONG*", "*BONNNG*", "*BOOONG*"],
    done: ["*CRUNCH* — the door gives. Crooked, dented… OPEN. 😬", "*the hinge pops* …it's open. The whole STREET heard that."],
    stopped: "…not now — she's been SEEN.",
    guest: ["WHAT was THAT?! — is that our SAFE?! With MY PAN?!", "What's that BANGING?! …we invite you in and you take a PAN to the SAFE?! OUT!"],
};

/** 📣 THE TOWN NOTICES (ci/limits, golden rule 14 › No hard limits either — was: 4 safes / 1,000 coins a real day, then
 *  "(Tomorrow.)"). Nothing stops her: the safes stay crackable, but a street that's been hit all day gets careful — the
 *  Shomrim group buzzes, families move the cash to the bank. Past `SAFE.dayCap` safes a day each one holds a little less
 *  (earn's gentle slope: 0.8, 0.64 …), and past `SAFE.dayCash` coins a day each `unit` of cash keeps 0.8 of the last — a
 *  safe pays the THINNER of the two (never both multiplied: a cliff), never under `floor` of its cash and never nothing
 *  (golden rule 14 › More never makes less). The floor's coins a played hour stay under an honest hour of work; an honest
 *  day (≤ 4 safes, ≤ 1,000) is untouched. Said by her bubble with the Shomrim's reason (`line`). Pure: takeOf(base, n, raw). */
export const NOTICED = { keep: 0.8, unit: 320, floor: 0.02,
    line: ["…lighter than it should be. The Shomrim group's been buzzing ALL day — people took their cash to the bank.",
        "…some of it's gone. A note: \"moved the rest to the bank — there's a safe-cracker on the streets.\" Rude. Accurate.",
        "…thin. The whole block's been hiding money since lunch. Word gets around."] };
export const curve = x => slope(x, SAFE.dayCash, NOTICED.unit, NOTICED.keep, NOTICED.floor);
/** What the n+1-th safe of a real day pays (n opened before it today, `raw` = the day's cash at full weight so far). */
export function takeOf(base, n, raw) {
    if (!(base > 0)) return { take: 0, raw, thin: false };
    const byCount = thin(n, SAFE.dayCap, NOTICED.floor, NOTICED.keep), byCash = (curve(raw + base) - curve(raw)) / base;
    const take = Math.max(1, Math.round(base * Math.min(byCount, byCash)));
    return { take, raw: raw + base, thin: take < base };
}

/** In the safe: the cash, and one or two personal things she can't take (just funny). */
export const KEEPSAKES = ["Bubbe's dentures, in a jar, labelled \"SPARE\"", "every baby tooth the kids ever lost, in a pill box", "a 1994 bowling score card: 212. Framed.",
    "a lottery ticket from 2003 (\"just in case\")", "Abba's love letters. Forty of them. She closes the folder FAST.", "a coupon for 20 % off at the makolet. Expired. Treasured.",
    "a lock of hair from the first upsherin, in an envelope", "the warranty for the fridge, laminated", "a photo of the dog in a Purim costume (a hot dog)"];

/** Court: SAFE-CRACKING (law's tables, added at boot — above BURGLARY so a safe picks these lines). */
export const SAFE_CHARGE = "SAFE-CRACKING";
export const SAFE_COURT = { key: "SAFE-CRACKING", cop: ["She cracked the Goldbergs' safe, your honor. With their ANNIVERSARY. They're getting counselling.", "A family safe. Behind the KUGELS. She knew where to look.", "The family's statement: \"she knew our anniversary better than my HUSBAND does\"."],
    lulu: ["I didn't CRACK it. I GUESSED it. That's different!", "Their code was their anniversary! That's not a safe, that's a GREETING CARD!", "I was checking it was SAFE. It wasn't. You're welcome."] };
export const SAFE_DEFENSE = { key: "SAFE-CRACKING", arg: "my client merely reminded the family of their own anniversary, your honor. The marriage has never been stronger." };

// ── stage 2: TALKING (at the door after a knock) · SNOOPING (around the front) · the NEIGHBOURS ─────────────────────────
/** The ways in at the door: base odds, who it works on best (× the family's opinion of her), how much a miss costs. */
export const TALK = {
    nosy: { label: "🙃 Be nosy", odds: 0.3, best: { boy: 0.75, girl: 0.75 }, sus: 1,
        ask: ["So… any SECRETS in this house? Ha ha. Ha. …any?", "Nice house! Where do you keep the valuables? I'm asking for a… quiz."],
        miss: ["…why do you want to know?", "That's a very strange question, sheifele."] },
    charm: { label: "😊 Be charming", odds: 0.4, best: { bubbe: 0.55, zeidy: 0.55 }, liked: 0.78, sus: 1,
        ask: ["You look WONDERFUL. Is that new? It's new. And the house! Gorgeous. Tell me everything.", "I just had to say — your garden is the nicest on the street. Honestly."],
        miss: ["…thank you? Is there something you need?", "Flattery! At MY door! What are you selling?"] },
    gas: { label: "🔧 \"Gas company — just the meter!\"", odds: 0.25, best: { dad: 0.6, mom: 0.4 }, sus: 2,
        ask: ["*clipboard* Gas company! Routine check. I'll need… the meter. And your security details. For safety. Gas safety.", "Hi! Brooklyn Gas! We're updating our records — any new appliances? Safes? Gas-powered safes?"],
        miss: ["We're ELECTRIC.", "…the gas company wears a uniform. You're wearing pink.", "Funny, the gas company was here yesterday. Also in pink. Also YOU."] },
    survey: { label: "📋 \"Quick survey for the Kvetch!\"", odds: 0.3, best: { mom: 0.6, bubbe: 0.5 }, sus: 1,
        ask: ["Quick survey for the Kvetch! Question one: what's your favourite date? Like on a calendar. Any special ones?", "Survey! Two minutes! What's the most important number in your life? For… science."],
        miss: ["I don't do surveys. Last time I did a survey I got a TIMESHARE.", "*closes the door a little* …two minutes is too many minutes."] },
    cousin: { label: "🧑‍🤝‍🧑 \"It's me — your long-lost cousin!\"", odds: 0.25, best: { bubbe: 0.75, zeidy: 0.75 }, sus: 1,
        ask: ["It's ME! From the OTHER side of the family! Remember? The wedding? The fish?", "Cousin! Finally! Ma said if I'm ever in the neighbourhood… how's everyone? How's the family? Tell me all the dates!"],
        miss: ["…we don't HAVE an other side of the family.", "My cousins are all in Monsey. And they call first."] },
};
export const SUS = { clam: 3, change: 4 };           // strikes at one door in a real day (one push is free): 3 → they keep it short today · 4 → they change the code (🍳 BASH.strike counts too)
export const CLAM = ["*the door closes to a crack* \"…we're very busy today.\"", "\"Is everything OK, sheifele? You're asking a LOT of questions.\""];
export const CHANGED = "📱 The Shomrim group: \"PSA from the {name}s — someone's been asking funny questions on our street. We changed EVERYTHING. Stay safe!\"";

/** What a family lets slip about a fact (a hit at the door; a neighbour's gossip). */
export const SLIP = {
    anniv: ["Our anniversary? {date}. He forgot it TWICE. Now it's on everything. EVERYTHING.", "{date}! The best day of my life. Ask him — he'll say the date wrong."],
    bday: ["{kid}? Born {date}. We have a party every year. The whole street hears it.", "{kid}'s birthday's {date} — the day of the blackout, can you imagine?"],
    houseno: ["We're number {num}. The 9 fell off once and we were a 6 for a year.", "{num}! The good number. My father picked it."],
    year: ["{yearWhat}? {year}. He tells the story every Shabbos. Every. Shabbos.", "{year}. That's when it all started. Don't get him going."],
    phone: ["Bubbe's old number? Ending {num}. She still answers \"…{num}?\" when the phone rings.", "…{num}. Same last digits for sixty years. She dials it in her sleep."],
};
export const KID_SLIP = ["*whispers* My Tatty's secret number ends in {d}. Don't TELL.", "*whispers* I know the secret number! It starts with {d}! …I'm not supposed to know."];
export const NEIGH = ["The {name}s? Lovely people. ", "Oh, the {name}s two doors down? ", "You know the {name}s? "];

/** Snooping around the front (≤ once a real day a house): what she finds, by the piece it gives. */
export const SNOOP = {
    "val:anniv": ["📬 The mailbox: an anniversary card, peeking out — \"Happy {date}!\"", "♻️ The recycling: a torn card — \"…{date}, 30 YEARS!\""],
    "val:bday": ["📏 The door frame: pencil marks — \"{kid}, {date}\" and a height. Getting tall!", "📬 The mailbox: a birthday card for {kid} — \"{date}\""],
    "val:houseno": ["🔢 The brass numbers by the door: {num}. (Polished. Someone's proud.)"],
    "val:year": ["🪧 A little plaque by the door: \"EST. {year}\"."],
    "val:phone": ["♻️ The recycling: an ancient phone bill, Bubbe's old number ending …{num}."],
    "half:a": ["♻️ The recycling: a torn note — \"safe starts {d}…\" Somebody should shred things."],
    "half:b": ["📬 Under the mat: a note for the cleaner — \"…{d}. Don't touch the safe.\""],
    none: ["🔎 She snoops around the front… a rake, a lost shoe, a very judgmental cat.", "🔎 Nothing out here today but a recycling bin full of seltzer bottles."],
    seen: "\"Can I HELP you?\" — someone at the window. She studies the hedges intently.",
};

// ── ci/safefind: making a safe HOUSE findable (the hunt for the CODE is the game) ─────────────────────────────────────
/** An empty peek points at the nearest house that HAS one (her bubble, after the funny find) + a lead in 📱 Notes.
 *  {name} the family · {num} {street} the address · {who} who in that family brags about it. */
export const LEAD = {
    say: ["…no safe. The {name}s at {num} {street} got one though — {who} won't stop talking about it.",
        "…no safe here. But the {name}s, {num} {street}? {who} showed the WHOLE shul their new safe.",
        "…nothing. Meanwhile the {name}s at {num} {street} put in a safe — {who} tells everyone. EVERYONE."],
    who: { mom: "Mrs. {name}", dad: "Mr. {name}", bubbe: "Bubbe {name}", zeidy: "Zeidy {name}", boy: "their boy", girl: "their girl" },
    note: "🔎 A lead: the {name}s, {num} {street} — a safe? (heard at the {from}s')",
    // a neighbour's 💬 SAY HI with no safe of hers in the works: now and then names a real safe house close by
    neigh: ["The {name}s at {num}? They got a SAFE. Shmira Safes. The van was here a WEEK.", "You know the {name}s, {num} {street}? New safe. Mrs. {name} keeps saying \"don't tell anyone\" — to everyone.",
        "Between us: the {name}s at {num} have a safe. The installer parked on my lawn."],
    neighNote: "🔎 A lead: the {name}s, {num} {street} — a safe (a neighbour says)",
    neighChance: 0.5,                                    // a SAY HI near a lead-able safe house (≤ 70 m): this often, once a real day a house
    neighR: 70,
};
/** The little sticker by the front door of every safe house (seeded: the same doors on every screen). */
// (y: below the porch light — just above the door, so a stoop's raised door gets it at its own eye level: lightY − below)
export const STICKER = { line1: "SHMIRA SAFES", line2: "protected — mostly", w: 0.36, h: 0.23, below: 1.0, side: 0.68, out: 0.07,
    // …and the company's little yard sign on a stake beside the front path (readable from the sidewalk, like any alarm company's)
    yard: { w: 0.62, h: 0.4, y: 0.72, side: 1.1, back: 0.15 } };
/** The Shmira Safes van, now and then at a safe house's kerb (a ctx.repairs scene: the same on every screen — world clock). */
export const VAN = { slotMin: 12, chance: 0.6, stay: 150,
    lines: { arrive: ["Shmira Safes! Your safe is ready, Mrs. {n}!", "Delivery for the {n}s — one safe, VERY heavy, VERY discreet."],
        work: ["Don't use the anniversary. Everyone uses the anniversary.", "*thunk* …it's in. Pick a code NOBODY knows.", "Shmira Safes: protected — mostly."],
        again: ["Again?!"], done: ["Enjoy your safe! Tell NO ONE.", "All set. Shmira Safes — we're very discreet. *honks*"] } };
/** The warm first time: the first house she sneaks into (solo, before she's ever found a safe) has one, with the easy route —
 *  the fridge calendar's anniversary + "the safe = our anniversary" somewhere in the house. Her one bubble once inside: */
export const WARM = { line: "*a Shmira Safes sticker by the door…* …so there's a SAFE in here somewhere. 🔎", wait: 2.2 };
