// features/power — 🎩 WEALTH BECOMES POWER (roadmap 58, ci/power): every number and every line lives here (tune freely).
// The owner, 2026-12-06: "as some players become increasingly capitalist where they spend a lot, own a lot, they should
// be able to acquire more power, connections, money, corruption, you know it … maybe they can even sponsor stuff and put
// their name on a building or yeshiva or shul or something".
// Tone: warm + affectionate, jokes about people only; fictional mayors, local issues; nothing holy is a prop / gag / reward.

/** THE SWITCH — off until the coordinator looks (`?power=1` / `?power=0`; a test page: `&enable=…power…`). */
export const SWITCH = { on: false };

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
    3: "the mayor's office takes your calls (one favour a week)",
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
    shabbos: "The office is closed for Shabbos. Even the mayor rests. Mostly from you.",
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
export const CAPTAIN = {
    name: "Captain Ostrow",
    warn: [
        "Captain Ostrow's car. He waves. \"Lulu! Easy. I didn't see that. Twice is a habit.\"",
        "A cruiser slows… it's the captain. \"For you, a warning. For anybody else, also a warning, but a LOUDER one.\"",
        "Captain Ostrow, from his window: \"Slow down, Macher. I'm not doing this all week.\"",
    ],
    knows: "the precinct captain — lets a small thing go",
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
      place: "the simcha hall at Young Israel", room: "The Simcha Hall", of: "Young Israel of East 15½ Street", by: "the gabbai", host: "The gabbai", along: 4.2, out: -0.8 },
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
        (n, d, P) => `Ladies and gentlemen — please, sit, the soup is getting cold, it's FINE — tonight we honour ${n}.`,
        (n, d, P) => `When I first met ${n}, I thought: this is a person who will one day pay for a room. And here we are.`,
        (n, d, P) => `I have eleven more pages. I'll skip to page nine. *He does not skip to page nine.*`,
        (n, d, P) => `…and so, without further ado — the further ado was the last twenty minutes — ${P.room}, "${d}"!`,
    ],
    room: "*Round tables. A centrepiece nobody can see over. Someone's uncle is already asleep.*",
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
