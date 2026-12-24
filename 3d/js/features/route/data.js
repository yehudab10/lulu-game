// features/route/data.js — every number, name and line of 🥤 A ROUTE OF HER OWN (roadmap 79 B, ci/route): vending machines
// she owns. A parody: its own names, its own snacks, nobody real. Pure data — rules.js + the sim (scripts/route-sim.mjs)
// read it in Node, so nothing here may touch the page except the guarded `location` read below.
// Golden rule 5: coins come ONLY from NPC customers buying HER stock out of HER machine. Rule 14: no caps — spots have only
// so many thirsty people, a second machine splits them, rent rises with sales, stock goes stale, machines jam.

/** THE SWITCH — `?route=1` / `?route=0`; a test page only with `&enable=…route…`. */
export const SWITCH = { on: true };
{
    const Q = typeof location !== "undefined" ? location.search : "";
    const QS = new URLSearchParams(Q).get("route");
    if (QS === "1" || QS === "on") SWITCH.on = true;
    if (QS === "0" || QS === "off") SWITCH.on = false;
    if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\broute\b/.test(Q);
}

/** The game's day in REAL seconds (core/daytime.js DAY_S — 30 min; the sim uses the same). */
export const DAY_S = 1800;
export const HOUR_MS = DAY_S * 1000 / 24;          // one game hour in real ms (75 s)

/** The machines Mottel sells. hold = items it takes; jam = the chance a sale jams it (dented ones are… dented). */
export const MACHINES = {
    dented: { name: "a dented machine", price: 650, hold: 50, jam: 0.009, look: "dented" },
    fresh:  { name: "a new machine", price: 1500, hold: 80, jam: 0.003, pay: 0.8, look: "fresh" },       // pay: a card reader + a cold door — people pay this much more for the same snack
};
/** Stock: a case from Glatt Mahal's dock (drinks + snacks, mixed) at the store's price. The trunk holds so many. */
export const STOCK = { case: 20, caseCost: 34, trunk: 8, stale: 0.025 };   // trunk: cases a car holds when TRUNK doesn't know it · stale: the share of what's in a machine that goes off a game day
/** Cases the car she is DRIVING holds (its key: ctx.car.skinKey; Ima's minivan "town_minivan"). The sim reads the same table —
 *  the excellent operator's 20 cases are Tushla's Kugeltruck (24,000), a real car she can buy, not a sim-only van. */
export const TRUNK = { by: { pink: 8, purple: 8, orange: 6, blue: 12, green: 8, red: 6, gold: 10, ninja: 8,
    shabbatino: 4, geltspyder: 4, kvetchtoria: 8, machatunim: 6, tushla_nu: 8, tushla_oy: 9, tushla_shh: 10, tushla_kugel: 20,
    town_minivan: 16 }, truck: "tushla_kugel", wagon: "blue",
    small: name => `It's ${name}, not a truck. A wagon takes twelve; the Kugeltruck takes twenty.` };
/** 🏪 More choice in one lobby: a second machine beside hers ADDS sales (people like choosing) and splits the rest — the lobby's
 *  people × (1 + choice + choice·keep + …), so the lobby's total rises a little with each machine, never falls. */
export const LOBBY = { choice: 0.35, keep: 0.8 };
/** 👋 REGULARS (ci/paywell — one machine was barely worth the drive): a machine SHE turned up at (collected / filled it herself,
 *  within `days` game days) has people who know her and wait for it: + `first` of its lobby's people at her first machine, × `keep`
 *  for each next one (she can only know so many lobbies by heart). Nobody turns up → no regulars; the helper has none. */
export const REGULARS = { days: 2, first: 0.9, keep: 0.75 };
/** Price per item she can set; `ref` = the price at which a spot's whole traffic buys; above it fewer do (e^(−(p−ref)/k)). */
export const PRICE = { steps: [2, 3, 4, 5, 6, 7, 8], start: 4, ref: 3, k: 3 };

/** The person at each spot: who says yes or no and the rent they name. Rent kinds: cut (a share of the till), flat (coins a game
 *  day, owed while it stands), favour (the desk takes some items free). `raise` = what happens when they see it doing well (sold
 *  a game day above `notice`). Traffic = people a game hour who'd buy at PRICE.ref, by hour of day: [from, to, mult] spans over
 *  `peak`; `holy` = the share left on Shabbos / Yom Tov (0 = shut). Spots are town spots (ctx.town.spot(id)) — in every town
 *  that has one. Gelt Street pays most and costs most. */
export const SPOTS = {
    hospital: { name: "the hospital's waiting room", who: "Mr. Dreyfus", role: "facilities", emoji: "🏥", peak: 5.0, holy: 0.35,
        hours: [[0, 6, 0.35], [6, 9, 0.7], [9, 20, 1], [20, 24, 0.6]], rent: { cut: 0.2 }, notice: 30, raise: { cut: 0.03 },
        yes: "Twenty percent of the till, and it stands by the doors where the fire marshal can't see it. Deal?",
        no: "We had a machine. It ate a surgeon's dollar. He still talks about it." },
    precinct: { name: "the precinct's front hall", who: "Sergeant Brodsky", role: "the desk", emoji: "🚓", peak: 3.2, holy: 0.6,
        hours: [[0, 6, 0.8], [6, 22, 1], [22, 24, 0.9]], rent: { favour: 0.12 }, notice: 22, raise: { favour: 0.03 },
        yes: "Rent? The desk drinks free. That's the rent. You'd be surprised how much the desk drinks.",
        no: "With your record? The machine would be evidence." },
    cityhall: { name: "City Hall's lobby", who: "Mr. Pomerantz", role: "the building", emoji: "🏛️", peak: 5.6, holy: 0,
        hours: [[0, 8, 0], [8, 9, 0.6], [9, 17, 1], [17, 19, 0.3], [19, 24, 0]], rent: { flat: 18 }, notice: 24, raise: { flat: 0.2 },
        yes: "Eighteen a day, paid to the building. Not to me. To the building. Through me.",
        no: "There's a form for that. The form is out of forms." },
    court: { name: "the courthouse lobby", who: "Bailiff Grossman", role: "the lobby", emoji: "⚖️", peak: 4.4, holy: 0,
        hours: [[0, 8, 0], [8, 9, 0.7], [9, 16, 1], [16, 18, 0.4], [18, 24, 0]], rent: { cut: 0.15 }, notice: 20, raise: { cut: 0.03 },
        yes: "Fifteen percent to the court's coffee fund. People wait here for hours. They get thirsty. They get honest.",
        no: "Not while you've got a case on the docket. Optics." },
    campus: { name: "the yeshiva's coffee room", who: "Mrs. Fruchter", role: "the office", emoji: "🎓", peak: 6.2, holy: 0,
        hours: [[0, 2, 0.8], [2, 7, 0.1], [7, 9, 0.6], [9, 13, 0.3], [13, 15, 1], [15, 19, 0.4], [19, 21, 0.7], [21, 24, 1]],
        rent: { flat: 14 }, notice: 30, raise: { flat: 0.2 },
        yes: "Fourteen a day to the office, nothing loud, and it's switched off for Shabbos and Yom Tov. The boys will empty it by Tuesday.",
        no: "The last one played music. The mashgiach unplugged it with his own hands. We don't talk about it." },
    market: { name: "Glatt Mahal's front", who: "Mr. Pinter", role: "the store", emoji: "🛒", peak: 3.8, holy: 0,
        hours: [[0, 7, 0.1], [7, 10, 0.6], [10, 20, 1], [20, 24, 0.5]], rent: { cut: 0.22 }, notice: 26, raise: { cut: 0.03 },
        yes: "Twenty-two percent, and you don't sell anything I sell inside. You sell what I sell inside? Twenty-two percent.",
        no: "Next to MY cans? Over my pyramid." },
    mhExchange: { name: "the Gelt Street Exchange's lobby", who: "Sal", role: "the door", emoji: "💹", peak: 10.2, holy: 0,
        hours: [[0, 7, 0.05], [7, 9.5, 0.6], [9.5, 16, 1], [16, 19, 0.5], [19, 24, 0.05]], rent: { cut: 0.3, flat: 30 }, notice: 40, raise: { cut: 0.04 },
        yes: "Thirty percent and thirty a day. It's Gelt Street, sweetheart. The air costs money.",
        no: "The lobby's leased. Everything's leased. I'm leased." },
};
/** Which towns have which spots is the towns' business (a spot without a building there simply never comes up); the sim's
 *  map of what a player can reach, in her usual order (home town first), with travel minutes from Glatt Mahal's dock. */
export const MAP = {
    midwood: { far: 0, spots: ["hospital", "precinct", "cityhall", "court", "market"] },
    lakewood: { far: 4, spots: ["campus", "hospital", "precinct", "cityhall", "court", "market"] },
    manhattan: { far: 7, spots: ["mhExchange"] },
};
/** The sim's clock for her time: minutes per thing (a round = the dock + each machine; a new town = its drive). */
export const TIME = { dock: 3, perMachine: 2.5, perTown: 3, perDockTrip: 3,
    cluster: 0.88, floor: 1.1, sameLobby: 0.8,        // the next stop in a town she's already parked in takes less (she's loaded, it's a block away); a 2nd machine in the same lobby: 0.8 min
    need: 0.3 };                                      // a round skips a machine that has sold less than this share of what it holds (📱 My route shows each machine's stock)

/** The landlord looks at the rent once a game week (a lease's review — not a cooldown on her: a person reading a ledger). */
export const REVIEW = { days: 7 };
/** A jammed machine sells nothing until she gives it a whack (or two). */
export const JAM = { whacks: [0.55, 0.85, 1] };       // the chance each whack frees it (the third always does)
/** A landlord unplugs a machine that owes more than this many game days of flat rent ("pay me and it's yours"). */
export const OWE = { days: 4 };

/** 🦹 Theft (rule 14's running cost): a game day with coins in the box is a chance someone jimmies it — the fuller the box,
 *  the likelier (a box nobody empties is a sign on the door); the precinct's own hall is rarely tried. The town's thieves
 *  (ci/thieves) may take this over through ctx.route.thieves (`own: true` → this roll stops). share = what they get away with. */
export const THEFT = { perDay: 0.015, per100: 0.05, share: 0.8, spot: { precinct: 0.15, mhExchange: 0.6 } };
/** 😤 Big Shloimy — whose route it was. His machines already stand at these spots (in every town that has them): a lobby she
 *  shares with him splits its people by price (the cheaper machine gets more). Once she's beside him he undercuts her, and
 *  as the weeks go he may get "creative" (gum in her coin slot → a jam). She can buy him out of a spot: his price for it is
 *  what it earns him over `buyWeeks` game weeks. */
export const SHLOIMY = {
    name: "Big Shloimy", emoji: "😤", spots: ["hospital", "court", "market", "mhExchange"], price: 4, undercut: 3,
    gum: { perDay: 0.03, max: 0.12 }, buyWeeks: 2.5, short: "SHLOIMY",
    hello: ["This is MY lobby. My father's lobby. My father's machine's lobby.", "You again. Every snack you sell is a snack I didn't sell. Think about that."],
    offer: n => `You want me out? ${n}. Cash. And I keep my dignity. Mostly the dignity.`,
    deal: "Fine. FINE. The spot's yours. Don't come crying when the surgeons want Bamblers at four in the morning.",
    poor: "That's not cash. That's an insult with coins in it.",
    gummed: "Gum. In the coin slot. Pink. Somebody chews Shloimy's brand.",
    undercutSays: "He's put a sign on his machine: EVERYTHING 3. In red. Underlined twice.",
};
/** The machine man. */
export const MOTTEL = {
    name: "Mottel Pushkin", emoji: "🧰", short: "MOTTEL",
    label: "🧰 TALK TO MOTTEL",
    hello: [
        "Mottel Pushkin. Machines. I'm getting out of the business. My wife says so. My back says so.",
        "You again! The machine lady. Bubbe of vending.",
    ],
    ask: "What do you need?",
    buyDented: n => `A dented one · ${n}`,
    buyFresh: n => `A new one · ${n}`,
    cases: (n, c) => `Cases of stock · ${n} each`,
    sold: "Sold. It's on my truck. Find a spot, get a yes, and I drop it there. I know everyone. Everyone knows me. Some of them owe me.",
    poor: "That's not enough, sweetheart. I'm getting out, not giving away.",
    caseAsk: (have, room) => `Glatt Mahal's dock. ${have} in your car, room for ${room} more. How many?`,
    full: "Your trunk's full. It's a car, not a truck. You want a truck? Tushla has a Kugeltruck. Square. Heavy. Holds twenty.",
    loaded: n => `${n} case${n === 1 ? "" : "s"} in your trunk. Don't drive like a meshugene.`,
    buyCart: n => `A food cart · ${n}`,
    cartCases: n => `Cart cases (30 portions) · ${n} each`,
    cartSold: "My brother-in-law's cart. He's also getting out. Get a permit at City Hall — or don't, and meet Malka.",
    tip: "A tip: hospitals never close. Lawyers never stop being thirsty. And two machines in one lobby? People like choosing — a few more buy, the rest split.",
    bye: ["Go. Make money. Not like me.", "If it jams — whack it. Left side. Lovingly."],
};
/** Her machine's lines (shown on its ✋ talk). */
export const LINES = {
    empty: ["Empty. A man stares at it like it owes him money.", "Empty. Someone wrote 'WHY' on the glass with a finger."],
    jammed: "Jammed. A bag of Bamblers hangs by one corner like a cliffhanger.",
    whack: ["*BONK*", "*THUNK*", "*CLANG*"],
    freed: "It drops! Somebody's afternoon is saved.",
    still: "Still stuck. It's playing hard to get.",
    stale: n => `${n} went stale. Nobody buys a stale Krunchel.`,
    raise: (who, line) => `${who}: "${line}"`,
    raiseLine: "I see the coins, I see the line at the machine. The rent goes up. That's not greed, that's arithmetic.",
    unplug: (who, owed) => `${who} unplugged it: ${owed} owed in rent. "Pay me and it's yours again."`,
    collected: n => `+${n} from the box.`,
    regular: ["The machine lady! I waited for you. I could've bought upstairs. I waited.", "A line. An actual line. \"She always has the orange ones,\" somebody whispers.", "\"You came yourself,\" says a man with exact change. \"The other one sends a nephew.\""],
    noStock: "No cases in your car. Mottel's at Glatt Mahal's dock.",
    placed: (who, where) => `${who} shakes on it. Mottel's truck pulls up, and there it is: your machine, at ${where}.`,
    ask: "🥤 ASK ABOUT A SPOT",
    mine: "🥤 MY MACHINE",
};
/** The sim's verdict bars (tests read these): more machines always make more in total (rule 14 › More never makes less), each
 *  one a little less than the last; neglect decays to nothing. */
export const SIM = { days: 30, policies: [0.5, 1, 2, 3], rhythms: [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4], busy: 0.6,
    seeds: 4, tableDays: 60, farW: [2, 12], helperEvery: 2 };   // helperEvery: game days between her visits to a helper-run route (once a played hour)      // the 1…12 table: 60 game days (30 played hours) × 4 seeded runs; placements weigh a drive at 2 or 12 coins a minute      // busy: the most of an hour a player spends on rounds

// ── 🌭 THE FOOD CART (slice 3) ───────────────────────────────────────────────────────────────────────────────────────
/** The cart (Mottel has one — "my brother-in-law's, he's also getting out"), its stock (portions, from the dock, spoil a
 *  share a game day), the three dishes (cost = one portion; price at a pitch = price × the pitch's `mult`). */
export const CART = { price: 900, caseN: 30, caseCost: 60, spoil: 0.12, emoji: "🌭",
    dishes: [
        { id: "dog", name: "Hot dog", short: "DOG", color: "#E53935", price: 6 },
        { id: "knish", name: "Knish", short: "KNISH", color: "#F9A825", price: 5 },
        { id: "falafel", name: "Falafel", short: "FALAFEL", color: "#43A047", price: 8 },
    ] };
/** Pitches: a corner by a town spot (side = metres along the face from its doors). gap = seconds between customers at the
 *  rush; patience = how long one waits; rent = what the corner's owner takes a lunch (a person: `who`). Gelt Street's lunch
 *  rush pays most and costs most (and its people are in a hurry). */
export const PITCH = {
    midwood: { spot: "market", side: 10, who: "Mr. Pinter", rent: 20, gap: 4.5, patience: 7, mult: 1, name: "Avenue L, by Glatt Mahal" },
    lakewood: { spot: "cityhall", side: -9, who: "Mayor Kugelman's nephew", rent: 25, gap: 4.5, patience: 7, mult: 1, name: "Minivan Way, by City Hall" },
    manhattan: { spot: "mhExchange", side: -9, who: "Sal", rent: 120, gap: 3.2, patience: 5, mult: 1.45, name: "Gelt Street, by the Exchange" },
};
/** Lunch: the line runs from `from` to `to` on the world's hour (no trade on Shabbos / Yom Tov). */
export const LUNCH = { from: 11.5, to: 14.5 };
/** The permit — the official road (City Hall's Permits window): a fee, ready in `days` game days, or pay `rush` more for today.
 *  The crooked road: trade without one — each lunch a chance Malka the meter maid walks by, growing with every lunch she got
 *  away with (`risk + step × n`); caught → a `fine` (from her wallet, never below 0) and the cart packs up for the day. */
export const PERMIT = { fee: 250, days: 3, rush: 150, risk: 0.12, step: 0.08, fine: 180, malka: "Malka (meter maid)",
    caught: ["No permit? On MY block? That's a hundred and eighty, sweetheart, and you're closed for the day.", "I can smell an unlicensed knish from Avenue J. Pack it up. Here's your ticket."],
    office: "A food-cart permit: two-fifty, ready in three days. Or — for a hundred and fifty more — I find a stamp today. Don't tell anyone. Everyone knows.",
    granted: "Stamped, signed, laminated. Frame it. Don't let Malka see you without it." };
export const CARTLINES = {
    set: "🌭 SET UP THE CART", run: "🌭 RUN THE LUNCH LINE",
    notLunch: "Lunch is at noon. Nobody wants a knish at this hour. Okay, somebody. Not enough somebodies.",
    holy: "Not today — the cart's closed for Shabbos / Yom Tov.",
    noStock: "No portions in the car. Mottel sells cart cases at Glatt Mahal's dock.",
    wrong: ["I said KNISH.", "That's not falafel. That's a hot dog wearing a disguise.", "What is this?"],
    gone: ["Forget it. I'll eat at my desk.", "Too slow! I have a meeting!", "My lunch hour is an hour, not a career."],
    happy: ["Perfect!", "Mmm!", "Keep the change. There's no change. Fine."],
    done: n => `Lunch is over. ${n} served.`,
};

// ── 🧑‍🔧 THE HELPER (slice 4) ────────────────────────────────────────────────────────────────────────────────────────
/** Mottel's nephews: hire one to do the rounds (every game day at `hour`: collect, whack, refill — he buys the cases at the dock
 *  out of the till) and / or run the cart's lunch line where she holds a permit ("without a permit? My mother would kill me.").
 *  The wage scales with what he handles (`base` + `perMachine` × machines + `cart`, a game day, out of the till). He keeps
 *  the till for her until she TURNS UP (any machine of hers, the cart, Mottel's dock) — that is also when she can catch him.
 *  Left alone he slackens: each game day nobody checked, he skips more machines (`slack`, down to `floor`) and skims more of
 *  the take (`skim`: (base + grow × days) × (1 − honesty), at most `max`); a till that can't pay his wage for `quitDays` days →
 *  he quits ("no boss, no job"); a till nobody has looked at for a game week may leave town with him (`vanish`). So a route
 *  left ENTIRELY to him decays within ~2 game weeks — never a faucet (golden rule 5). */
export const HELPER = { emoji: "🧑‍🔧", names: ["Yossel", "Shimmy", "Berel", "Heshy", "Zalman", "Mendy"],
    base: 25, perMachine: 9, cart: 40, cut: 0.15, hour: 19, cartSkill: 0.65,     // cut: his commission on what he collects + sells
    vanish: { after: 7, perDay: 0.08 },     // a till nobody has looked at for a game week: each day after, a growing chance he leaves town with it
    slack: 0.06, floor: 0.15, skim: { base: 0.04, grow: 0.03, max: 0.7 }, honest: [0.35, 0.95], quitDays: 3,
    catch: { base: 0.35, per: 4 },          // turning up: the chance the books give him away = base + per × the share he skimmed since
    hireAsk: (name, w, cut) => `My nephew ${name}. Good boy. Mostly. He'll do your rounds every evening — ${w} a day and ${cut} of what he collects, out of the till. Hire him?`,
    hired: name => `${name}: "I start tonight. I know every lobby. My cousin has a van."`,
    cartAsk: "Should he run the cart at lunch too? (Only where you've got a permit.)",
    noPermit: name => `${name}: "Without a permit? My mother would kill me. Malka would kill me. In that order."`,
    till: (name, n) => `${name} hands you the till: ${n}.`,
    short: (name, n) => `The books don't add up — ${n} missing. ${name}: "The machine ate it. The machines are very hungry this week."`,
    warned: name => `${name}: "It won't happen again. It definitely happened, but it won't again."`,
    fired: name => `${name} hands back the keys. "Tell my uncle I quit before you fired me."`,
    reported: (name, n) => `Sergeant Brodsky writes it up. ${name}'s mother pays back ${n} by the evening. Nobody has ever been so embarrassed.`,
    quit: name => `${name} quit: "No boss, no wages, no job. I left the keys with Mottel."`,
    vanished: (name, n) => `${name} is gone — and so is the till (about ${n}). Mottel: "Florida. He always talked about Florida."`,
    label: "🧑‍🔧 HIRE A HELPER" };
