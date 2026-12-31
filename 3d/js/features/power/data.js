// features/power — 🎩 WEALTH BECOMES POWER (roadmap 58, ci/power): every number and every line lives here (tune freely).
// The owner, 2026-12-06: "as some players become increasingly capitalist where they spend a lot, own a lot, they should
// be able to acquire more power, connections, money, corruption, you know it … maybe they can even sponsor stuff and put
// their name on a building or yeshiva or shul or something".
// Tone: warm + affectionate, jokes about people only; fictional mayors, local issues; nothing holy is a prop / gag / reward.

import { restWord } from "../seasons/restword.js";
/** THE SWITCH — ON for players since 2026-12-06 (the coordinator looked at the three landings + the look pass; the plaque
 *  registry is live on the relay). `?power=0` turns it off for a page; a test page: only with `&enable=…power…`. */
export const SWITCH = { on: true };

// ── THE STANDING (rules.js › standing): a weight from what the game already counts → a rung ──────────────────────
/** Each part: per unit, its cap. Penalties are subtracted (a warrant on file, a scandal that fades, collections). */
export const WEIGHT = {
    net: { per: 1 / 1000, max: 50 },       // net worth (ctx.bank.worth().net — what she has at what she paid, less debts)
    spent: { per: 1 / 2000, max: 25 },     // lifetime spend (her wallet's spends; not deposits, not bets)
    homes: { per: 4, max: 16 },            // homes she owns
    shops: { per: 4, max: 12 },            // shops she runs (features/playershops)
    cars: { per: 1, max: 6 },              // cars she owns
    days: { per: 0.4, max: 12 },           // played days (a regular is somebody who comes back)
    warrant: 15,                           // a warrant on law's file
    scandal: { max: 30, fade: 10 },        // found out (landing 3: the paper, a hearing): −30, gone over 10 played days
    collections: 10,                       // the bank's collector is calling
    negNet: { per: 1 / 500, max: 20 },     // owes more than she has
};
/** The rungs: [min weight, name, the one line people would say about her]. */
export const RUNGS = [
    [0, "Nobody", "Lulu who?"],
    [10, "A Regular", "The pizza place knows her order."],
    [25, "A Somebody", "The precinct captain knows her name."],
    [45, "A Macher", "The mayor takes her calls."],
    [70, "A Big Macher", "People stop her on the street to say hello."],
    [100, "A Gantzer Macher", "There's always a table."],
];
/** What each rung opens (the 📱 row's "next" line + the tests). */
export const OPENS = {
    1: "the bartender pours \"the usual\"",
    2: "Captain Ostrow lets a small thing go (twice a week)",
    3: "the mayor's office takes your calls (one favor a week)",
    4: "people greet you by name · Sal shows you a car first",
    5: "a table is always held for you",
};

// ── LANDING 1: the favours (every one capped, every one a THING — never coins) ──
export const FAVOURS = {
    week: 7 * 86400000,                    // "a real week" — rolling, from the last one
    mayorRung: 3,                          // the mayor's office takes her calls
    mayorPerWeek: 1,                       // ONE favour a real week, from the short menu
    ticketMax: 150,                        // the camera ticket "lost": owed ≤ this, never a summons / warrant
    captainRung: 2,                        // Captain Ostrow
    captainPerWeek: 2,                     // warnings a real week (a 2nd petty strike → one more warning, never a chase)
    // (ci/limits, golden rule 14 › No hard limits either — was: then nothing till next week.) Past the week's own ones the
    //  world still listens, at a price / a risk that climbs: another favour from the mayor = a donation to the re-election
    //  fund (mayorAgain, doubling each more this week — a pure sink, always more than the ≤ 150 ticket it can lose); the
    //  captain may still wave one more through, his odds halving each time (captainAgain) — when he won't, the law is the law.
    mayorAgain: 250,
    captainAgain: 0.5,
    streetRung: 4,                         // greeted by name on the street
    streetGap: [70, 140],                  // s between greetings (on foot, in a US town)
    streetNear: 9,                         // m — the person who says it
    ribbonDayMs: 86400000,                 // her name in the town's welcome line for a day
};

export const MAYOR_LINES = {
    name: "The Mayor's office",
    tag: "they take your calls now",
    pick: "Who's this? …Oh! Of COURSE, put her through. What can the mayor do for you?",
    used: "The mayor's door is always open. Next week. He's double-booked with himself until then.",
    again: n => `AGAIN this week? …The mayor's door is open. The re-election fund's door is right next to it: ${n.toLocaleString("en-US")} coins.`,
    againRow: n => `again this week — a ${n.toLocaleString("en-US")}-coin donation to the re-election fund`,
    againBroke: n => `The re-election fund takes ${n.toLocaleString("en-US")}. Cash. The mayor doesn't do IOUs.`,
    get shabbos() { return restWord("The office is closed for Shabbos. Even the mayor rests. Mostly from you."); },
    notYet: "The mayor's office has never heard of you. Yet.",
    rows: {
        permit: "📝 Wave my permit through",
        ticket: "📸 Lose a camera ticket",
        ribbon: "✂️ Let me cut a ribbon",
    },
    permitNone: "You don't have a permit open. We checked twice. The clerk checked a third time, for fun.",
    permitDone: (form) => `Done. Your ${form} is GRANTED. The stamp went on by itself, apparently. Nobody saw a thing.`,
    ticketNone: "No camera ticket small enough to lose. We lose small ones. Big ones, the court finds.",
    ticketDone: (n) => `What ticket? There's no ticket. There was never a ticket. (${n} coins of paperwork, gone.)`,
    ribbonDone: "Walk around town and you'll see it. The mayor's bringing the big scissors — YOU cut it.",
    ribbonCut: (name) => `*SNIP* — "Made possible by our friend ${name}!" Three people clap. One of them is the mayor.`,
    welcome: (name) => `ribbon cut today by ${name}`,
};
/** Somebody down the hall: ONE favor a real week, out of the same week as the Mayor's (FAVOURS.mayorPerWeek), and nothing but this one: an unpaid ticket the Mayor could lose, too. She has a ruler. She wants nothing for it. */
export const NEIGHBOR = {
    name: "Platz", tag: "down the hall · she has a ruler", ask: "🎫 Could you look at my ticket?", sub: "one a week, hers or the Mayor's",
    done: "I measured the sign. It hangs four inches too low. The ticket doesn't count.", none: "You don't have one. Keep it that way.", big: "That one's with the court. I do signs.", used: "One a week. You've had it.",
    get rest() { return restWord("Not on Shabbos. The sign's not going anywhere."); },
};
export const CAPTAIN = {
    name: "Captain Ostrow",
    warn: [
        "Captain Ostrow's car. He waves. \"Lulu! Easy. I didn't see that. Twice is a habit.\"",
        "A cruiser slows… it's the captain. \"For you, a warning. For anybody else, also a warning, but a LOUDER one.\"",
        "Captain Ostrow, from his window: \"Slow down, Macher. I'm not doing this all week.\"",
    ],
    knows: "the precinct captain — lets a small thing go",
    again: [
        "Captain Ostrow, sighing: \"AGAIN, Macher? …Fine. But I'm running out of things I didn't see.\"",
        "The captain rubs his eyes. \"This week you're a full-time job. Go. Before I change my mind.\"",
    ],
};

// ── LANDING 2: HER NAME ON THINGS (places she can sponsor) ──────────────────────────────────────────────────
// id: stable (the registry key on the server too) · town + spot (the town build's spot: the plaque stands by its door)
// · room: what carries the name ("The ___ Kiddush Room") · price (a pure coin sink) · hold: real days nobody can
// outbid her (then 1.5× the last price takes it), forever: the top tier stays hers.
// A name goes on a ROOM or a BUILDING — never anything holy (no aron, no sefer Torah, no parochet, nothing in the
// sanctuary): the shul's places are the kiddush room and the simcha hall, the yeshiva's is the dormitory.
export const PLACES = [
    { id: "mw:bench", town: "midwood", spot: "bench", kind: "bench", tier: 1, price: 1500, hold: 14,
      place: "a bench on Ocean Parkway", room: "This Bench", of: "Ocean Parkway", by: "the Parks Department", host: "Mr. Feld from Parks", along: 1.3, out: 0.3 },
    { id: "mw:lanes", town: "midwood", lanes: true, kind: "league", tier: 2, price: 4000, hold: 21,
      place: "the Sunday bowling league", room: "The Sunday League", of: "East Midwood Lanes", by: "Sheldon", host: "Sheldon", along: 3.2, out: -0.6 },
    { id: "lw:kiddush", town: "lakewood", spot: "yeshiva", kind: "kiddush", tier: 3, price: 8000, hold: 30,
      place: "the kiddush room at the Carpool Lane Shul", room: "The Kiddush Room", of: "The Carpool Lane Shul", by: "the gabbai", host: "The gabbai", along: 4.2, out: -0.8 },
    { id: "mw:simcha", town: "midwood", spot: "shul", kind: "simcha", tier: 3, price: 10000, hold: 30,
      place: "the simcha hall at Young Israel", room: "The Simcha Hall", of: "Young Israel of East 15½ Street", by: "the gabbai", host: "The gabbai", along: 5.8, out: -0.8 },   // (clear of the gabbai's spot: town › midwood.js off [3, 0.5])
    { id: "lw:dorm", town: "lakewood", spot: "campusDorm", kind: "dorm", tier: 4, price: 18000, hold: 60,
      place: "the dormitory at the big yeshiva", room: "The Dormitory", of: "Beis Medrash Gadol HaMinivan", by: "the dean's office", host: "Reb Zalman, the yeshiva's dinner chairman", along: 3.6, out: -0.6 },
    { id: "lw:wing", town: "lakewood", spot: "hospital", kind: "wing", tier: 5, price: 30000, hold: 0, forever: true,
      place: "a wing of the hospital", room: "The East Wing", of: "St. Shloimy's", by: "the hospital board", host: "Dr. Weiss, from the board", along: 5.4, out: -0.6 },
    { id: "mw:wing", town: "midwood", spot: "hospital", kind: "wing", tier: 5, price: 30000, hold: 0, forever: true,
      place: "a wing of the hospital", room: "The West Wing", of: "Midwood General", by: "the hospital board", host: "Dr. Weiss, from the board", along: 5.4, out: -0.6 },
];
export const SPONSOR = {
    outbid: 1.5,                           // after the hold, someone else takes it for this × the last price
    misspeltMs: 86400000,                  // the plaque is spelt wrong for a real day (the engraver fixes it)
    reportHide: true,                      // 🚩 hides it for her at once (the server replaces it after 3 reports)
};
export const DINNER = {
    // the speech that runs long: the host's lines (n = the honoree — her name; d = what the plaque says; P = the place)
    speech: [
        (n, d, P) => `Ladies and gentlemen — please, sit, the soup is getting cold, it's FINE — tonight we honor ${n}.`,
        (n, d, P) => `When I first met ${n}, I thought: this is a person who will one day pay for a room. And here we are.`,
        (n, d, P) => `I have eleven more pages. I'll skip to page nine. *He does not skip to page nine.*`,
        (n, d, P) => `…and so, without further ado — the further ado was the last twenty minutes — ${P.room}, "${d}"!`,
    ],
    room: "*Round tables. A centerpiece nobody can see over. Someone's uncle is already asleep.*",
    journal: "The dinner journal: a full page, gold border. \"With heartfelt thanks\" — and your name.",
    plaqueWrong: (n, w) => `The plaque goes up. It says ${w}. Everybody claps anyway. The engraver will fix it tomorrow.`,
    fixed: (n) => `The engraver came back. It says ${n} now. He says sorry. Again.`,
    shabbos: "No dinners on Shabbos or Yom Tov. Come back after — the soup will still be getting cold.",
};
export const SPONSOR_LINES = {
    empty: (P) => `🏷️ ${P.room} · put your name on it`,
    mine: (P) => `🏷️ Your plaque · ${P.room}`,
    theirs: (P) => `🏷️ ${P.room}`,
    ask: (P) => `${P.host}: "You want your name on ${P.place}? It's ${P.price.toLocaleString("en-US")} coins. All of it goes to ${P.by}. Every coin."`,
    askOutbid: (P, p) => `${P.host}: "Somebody's name is on it — but it's been a while. For ${p.toLocaleString("en-US")} coins, it's yours."`,
    held: (P, days) => `${P.host}: "That one's taken. Ask me again in ${days} day${days === 1 ? "" : "s"}."`,
    forever: (P) => `${P.host}: "That name is up there for good. We don't take it down. We'd never hear the end of it."`,
    broke: (P) => `${P.host}: "It's ${P.price.toLocaleString("en-US")} coins. Come back when you have it — we'll still be here."`,
    yours: (P) => `${P.host}: "Your name, right there. We polish it on Thursdays."`,
    reported: "Thanks. Somebody will look at it.",
    opts: { sponsor: "🏷️ Put my name on it", read: "👀 Read the plaque", report: "🚩 Report this plaque", change: "✏️ Change what it says", nah: "Not now" },
};

// ── LANDING 3a: CORRUPTION — each a played choice with a VISIBLE risk (deals.js) ───────────────────────────────
// An envelope saves her a cost or a wait; it never mints a coin (golden rule 5: the envelope leaves the wallet first, and
// nothing comes back when it goes wrong). The outcome is decided WHEN she hands it over (stored — a reload can't re-roll
// it): found out → `outIn` played days later the paper has it, the favour is undone, the standing drops (WEIGHT.scandal),
// and a charge goes on law's file (court hears it). Parody only: fictional officials, local nonsense, no real politics.
export const DEALS = {
    max: 3,                                // open envelopes at once (not yet safe / not yet found out)
    safeAfter: 5,                          // played days: after this, nobody ever mentions it again
    week: 7 * 86400000,                    // the same kind again inside a rolling real week: riskier (risk.again)
    // (ci/freedom: no rung lock, no weekly lock — what stood in the way is the chance it comes out; rules.js › odds)
    risk: { nobody: 0.25, again: 0.25, crowd: 0.15, cap: 0.9 },
    ticket: { rung: 2, who: "Captain Ostrow", chance: 0.25, cut: 0.4, min: 40, maxOwed: 2000, outIn: [1, 4],
        charge: "ATTEMPTED BRIBERY (A FIXED TICKET)", row: "🧾 Make a camera ticket disappear" },
    variance: { rung: 3, who: "the mayor's aide", chance: 1 / 3, price: 300, outIn: [1, 4],
        charge: "ATTEMPTED BRIBERY (A ZONING VARIANCE)", row: "🏠 Get my building permit without the forms" },
    inspector: { who: "Inspector Pinchas", chance: 0.2, outIn: [1, 3], finding: 10,
        charge: "ATTEMPTED BRIBERY (THE INSPECTOR'S DONUT FUND)" },
};
export const DEAL_LINES = {
    odds: c => (c >= 0.75 ? "3 in 4 you get caught" : c >= 0.5 ? "1 in 2 you get caught" : c >= 0.33 ? "1 in 3 you get caught" : c >= 0.25 ? "1 in 4 you get caught" : "1 in 5 you get caught"),
    // (ci/freedom: a Nobody may call — they say who they are to her, and the row says the worse odds)
    captainNobody: "Who is this? …Bruck. Ostrow. I don't know you. That's usually good for you. What do you want?",
    aideNobody: "The mayor's office. The mayor doesn't know you. The mayor's AIDE, though — the aide knows everybody's price.",
    whyRisk: { nobody: "they don't know you", again: "twice in a week", crowd: "you've paid too many people" },
    ticketAsk: (owed, env) => `Captain Ostrow, low: "That ${owed}-coin ticket? An envelope — ${env} — for the Policemen's Kugel Fund, and it falls behind a filing cabinet. I'm not promising the cabinet keeps quiet."`,
    ticketDone: env => `The envelope's gone. So's the ticket. (${env} coins — the Kugel Fund thanks you.)`,
    ticketNone: "No camera ticket on file to lose. Drive worse, then call me. Don't drive worse.",
    varianceAsk: env => `The mayor's aide: "A ${env}-coin donation to the re-election fund and your permit goes through tonight. No windows, no stamp. People talk, though. People LOVE to talk."`,
    varianceDone: kind => `Your ${kind} is GRANTED. Nobody filled anything in. That's the problem, if anybody looks.`,
    varianceNone: "You don't have a permit waiting. The aide is disappointed. He had the envelope ready.",
    weekly: "Not again this week. Even an envelope needs a rest.",
    broke: n => `It's ${n} coins. In an envelope. You don't have the envelope.`,
    tooMany: "Too many envelopes out there already. Let one settle first.",
    shabbos: "Nobody's taking envelopes on Shabbos. Nobody's taking ANYTHING on Shabbos.",
    nah: "Not now",
};
/** The story when it comes out: the paper (fictional), a headline per kind, what's undone, the street after. */
export const STORY = {
    paper: "The Midwood Shmooze",
    head: {
        ticket: n => `CAMERA TICKET "FELL BEHIND A CABINET" — local macher ${n} and a very generous Kugel Fund`,
        variance: n => `PERMIT GRANTED WITH NO FORMS — City Hall "shocked"; ${n} "a big supporter of the re-election fund"`,
        inspector: n => `INSPECTOR'S DONUT FUND AUDITED — ${n} named as "a regular contributor"`,
    },
    undone: {
        ticket: "The ticket's back on file. With a note from the cabinet.",
        variance: "City Hall pulled the permit. You'll have to do it the long way — the three windows.",
        inspector: "The inspector's finding went on the ledger after all.",
    },
    court: "Captain Ostrow: \"Sorry, Macher. It's on your file now. The judge wants a word.\"",
    gossip: [n => `Is that ${n}? From the PAPER?`, () => "*whispers* …the envelope lady.", n => `${n}! I read about you. Page one!`, () => "My cousin says it was a DONATION."],
    gossipDays: 3,                         // played days the street talks about it
};

// ── LANDING 3b: TOYS — the private jet (from JFK) + a driver (jet.js) ─────────────────────────────────────────
// Real coin SINKS; nothing pays back. The jet skips the terminal crowd, NOT the documents: the passport, law's file at
// the private gate and ctx.region's rules stand exactly as for a TKA ticket.
export const JET = {
    rung: 4,                               // A Big Macher — the contact's price; below it the broker's (no gate: golden rule 14)
    broker: 1.3,                           // ci/highlife: without a friend in the hangar she buys through Shmear Jet Brokers at this markup
    buy: 150000,                           // hers (a sink; it's a lease — nothing comes back)
    upkeep: 350,                           // a played day (the hangar, Captain Bracha, the little towels)
    lapse: 2,                              // played days she can't pay → the leasing company takes it back
    charter: 6000,                         // one way, without owning one (still rung 4; > a business fare)
    tail: "N-LULU",
    charterTail: "N-SHMR",                 // the plain white charter (Shmear Jet Charter)
    pilot: "Captain Bracha",
};
export const JET_LINES = {
    name: "Your jet",
    tag: "from JFK · leaves when you say",
    ask: "Captain Bracha: \"Wheels up whenever you say. What do you need?\"",
    askAway: "Captain Bracha, at the private gate: \"Home? Fueled and waiting. Passports out, please.\"",
    notJfk: "The jet's at JFK's private stand — the gate in the fence past the terminal's east end (arrivals side). Captain Bracha meets you there.",
    gateNoPassport: "No passport, no gate — not even for a jet. City Hall does them.",
    gateOk: "Passport… stamped. File… clean. Enjoy the little towel. Through you go.",
    noPassport: "Captain Bracha: \"Passport first. City Hall does them — even a jet can't fly you without one.\"",
    file: what => `Officer Gluckstern's at the private gate too: "${what} on your file. Settle it inside the terminal, then fly."`,
    hasTicket: "You've got a TKA ticket booked. Fly that one first.",
    notOn: "Overseas trips aren't open yet.",
    broke: n => `${n.toLocaleString("en-US")} coins. The jet runs on money. Mostly money.`,
    bought: "She's yours: N-LULU, in the hangar at JFK. Captain Bracha already put your name on the cushions.",
    lapsed: "The leasing company took the jet back. Captain Bracha says it was an honor.",
    upkeep: n => `The hangar billed ${n} coins for the jet today.`,
    rows: { fly: "✈️ Fly to Israel", home: "✈️ Fly home to JFK", charter: n => `✈️ Charter a jet to Israel · ${n.toLocaleString("en-US")} coins`, charterHome: n => `✈️ Charter a jet home · ${n.toLocaleString("en-US")} coins`, buy: n => `✈️ Buy a jet · ${n.toLocaleString("en-US")} coins`, nah: "Not now" },
    card: dir => (dir === "out" ? "N-LULU · JFK → TLV" : "N-LULU · TLV → JFK"),
    cardSub: "No lines. No middle seat. A little towel.",
};
/** N-LULU's cabin (jetcabin.js) + the private stand at JFK (jetstand.js). */
export const JET_CABIN = {
    flight: 40, testFlight: 5,             // s in the air (no lines, no cart — shorter than TKA's)
    hello: ["Welcome aboard, boss. Seat's warm. The towel's warmer.", "Sit anywhere. They're all yours. That's the point."],
    snack: "Rugelach. Chocolate. Baked this morning by my mother, who doesn't know what I do for a living.",
    window: ["Clouds. Our clouds. Nobody else's.", "No wing in the way — the window's ALL sky.", "I can see a TKA plane down there. Stuck in a line, probably."],
    noLeave: "We're at forty-one thousand feet. The door stays shut. The couch is very nice, though.",
    landTLV: "Ben Gurion in five. Passports out — even ours.",
    landJFK: "JFK in five. Welcome home. The hangar sends its regards.",
    rows: { snack: "🍪 The snack", look: "🪟 Look out the window", sleep: "😴 Sleep till we land", sit: "‹ Just sit" },
};
export const STAND = {
    f: 112, r: 272,                        // the private stand on JFK's apron (airport frame: past the terminal's EAST end, f 95 —
                                           //  the west is the TKA Hotel's wing; clear of gate 18's plane at f 60 and the tower at f 138)
    gate: { f: 112, r: 241 },              // the private gate in the runway fence (landside side of r 245)
    hangar: 16,                            // m behind the jet (her name over the door, when she owns it)
    near: 900,                             // m: built while she's this close to the airport
    walk: 7,                               // s she walks from the gate to the stairs (a script, never dead time)
};
export const DRIVER = {
    rung: 4,
    wage: 900,                             // a real week, paid up front (renewed by hand — never a surprise charge)
    week: 7 * 86400000,
    name: "Shmuel",
    stranger: 2,                           // (ci/limits — was: rung 4 or no driver at all) below `rung` he still drives her: double, up front
};
export const DRIVER_LINES = {
    name: "Your driver",
    tag: "Shmuel · the black Town Car",
    ask: "Shmuel: \"Where to, boss?\"",
    pitch: "Shmuel: \"A driver? For you? I'm free all week. Nine hundred, I bring my own mints.\"",
    pitchStranger: "Shmuel: \"I don't know you. People I don't know pay double, up front — a Macher, I'd do it for nine hundred. I still bring the mints.\"",
    hire: n => `🚘 Hire Shmuel for a week · ${n.toLocaleString("en-US")} coins`,
    hired: "Shmuel: \"I'm yours for the week. I know every shortcut. Some of them are even legal.\"",
    renew: n => `🚘 Another week · ${n.toLocaleString("en-US")} coins`,
    to: name => `🚘 Take me to ${name}`,
    noPin: "Ping a place on the 📱 Map first — Shmuel takes you there.",
    otherTown: "That's out of town. Shmuel only drives in town — the highway's yours.",
    notFoot: "Shmuel picks you up when you're on foot in town.",
    ride: name => `Shmuel drives you to ${name}`,
    rideSub: "He takes the long way. He says it's the short way.",
    broke: n => `${n.toLocaleString("en-US")} coins a week. Shmuel has kids.`,
    nah: "Not now",
};
