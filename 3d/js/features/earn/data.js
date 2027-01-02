// features/earn/data.js — 💰 EVERY NUMBER for ci/earn ("more ways to make money, about 2× as easy, through more
// opportunities — never a new button or pop-up"). Golden rule 5: every source here is ONE-TIME (per place / per thing)
// and the lot is capped per real day, so nothing pays for repetition.

/** 📍 A FIRST VISIT: the first time she walks into a place (a room in a town, a shop, a rest-area stop) → PLACE coins,
 *  once per place for good. The record starts the day this shipped (no back-pay for places she'd been before). */
export const PLACE = 25;
/** ⭐ A FIRST TIME: the first time she does one of these things (a `stat` id → coins), once for good. */
export const FIRSTS = {
    hustleFares: { pay: 50, text: "Your first taxi fare" },
    hustleDeliveries: { pay: 60, text: "Your first delivery" },
    hustleJobs: { pay: 50, text: "Your first side job" },
    homeDinners: { pay: 60, text: "Your first dinner at Ima's table" },
    homesFavours: { pay: 50, text: "Your first favor for the neighbors" },
    lanesGames: { pay: 60, text: "Your first game of bowling" },
    parkingChallenges: { pay: 60, text: "Your first Parking Challenge" },
    carWashes: { pay: 50, text: "Your first car wash" },
    gasStops: { pay: 50, text: "Your first fill-up" },
    restStops: { pay: 50, text: "Your first rest stop" },
    owGames: { pay: 50, text: "Your first game with friends" },
    partnerJobs: { pay: 60, text: "Your first job with a friend" },
    crimeReports: { pay: 50, text: "Your first crime reported" },
    heistFoils: { pay: 80, text: "Your first robbery foiled" },
    cityhallPermits: { pay: 50, text: "Your first permit" },
    communityChesed: { pay: 60, text: "Your first good deed" },
    familyVisits: { pay: 50, text: "Your first visit to Fayge" },
    airportTaxiRuns: { pay: 60, text: "Your first JFK run" },
    ridesFares: { pay: 60, text: "Your first ride" },
    shopsOpened: { pay: 80, text: "Your own shop, open for business" },
    shopBakes: { pay: 60, text: "Your first batch from your own oven" },
    reBought: { pay: 80, text: "Your first home of your own" },
    pets: { pay: 50, text: "Your first pet of a neighborhood animal" },
    footChats: { pay: 50, text: "Your first chat on the street" },
    footInteriors: { pay: 50, text: "Your first walk inside on foot" },      // (any door on foot — a shop, the hotel, the Kollege)
    hitchhikers: { pay: 50, text: "Your first hitchhiker", key: "passengers" },      // (it went by "somebody sits in her car": a cab fare, the car salesman; `key`: whoever has had it has had it)
};
/** 🪑 SMALL FIRSTS for other features (ci/useit, ci/safes — the first sit on a bench, the first stone skipped, the first
 *  hoop…): `ctx.earn.first(id, text)` pays SMALL_FIRST once for good per id — no registering here. They count toward
 *  DAY_CAP like every first, and at most SMALL_DAY of them a real day (so a room full of props can't eat the day's cap). */
export const SMALL_FIRST = 12;
export const SMALL_DAY = 60;
/** (No longer a wall — ci/limits: firsts pay once EVER, the day they happen. Kept as a reference number for the ledger.) */
export const DAY_CAP = 300;
/** Rooms that pay through a more exact event (one shared storefront room is many shops — storefronts:enter). */
export const SKIP_ROOMS = new Set(["storefront"]);

// ── 🕐 SHIFTS (stage 2): a short paid shift at a real place in town — ✋ the HELP WANTED sign by its door (or 📱 💼 Jobs ›
//    Shifts › Show me). A timed task; done in time → pay[0] … pay[1] (the faster, the more); late → no pay, and it
//    doesn't use up the day's shift. SHIFT.perDay a real day at full pay across all places, SHIFT.perPlace at each; then less (ci/limits).
//    kind "doors": take something to `n` lived-in front doors in this town (a beacon at each, on foot or in the car);
//    kind "boxes": carry `n` boxes one at a time from the truck at the kerb to the door. ──
/** 🌅 THE FIRST JOB OF THE DAY (the owner via the coordinator, 2026-11-29: close the casual gap with levers that add
 *  nothing on screen): the first earn job she finishes on a real day (a shift, a delivery, a ride, a lost item, the crew,
 *  a photo, a family errand, a valet car) pays this on top — said in that job's own toast, never a toast of its own. Per-job
 *  pays were raised ×1.25 the same day (same caps); tuned with scripts/tests3d/earnplay.js (casual ≈ 1.8–2× its before,
 *  a mixed hour ≤ 2.3×). */
export const FIRST_JOB = 100;
/** 🐢 THE SLOW HOURS (golden rule 14 › No hard limits either + › More never makes less; ci/limits): a job past the day's
 *  `free` full-pay ones still happens and still PAYS — the boss has less work, the town has had its rides, Feldman's left
 *  with the small boxes — each one past keeps SLOPE.keep of the last one's pay (0.8, 0.64, 0.51 …: a gentle slope, never a
 *  halving cliff) down to SLOPE.floor of a full one, and never below it (never a job that adds nothing). The floor is sized
 *  so that grinding it pays no better than an ordinary honest hour (golden rule 5 by economics: scripts/tests3d/earnlimits.js).
 *  This is THE slope of the game — careers' overtime, the town's favours, crime's small kinds, safes, combos, shop orders,
 *  partners' pots, rent… all use it (thin for a count, slope for an amount). */
export const SLOPE = { keep: 0.8, floor: 0.03 };
export const THIN = SLOPE.keep;
/** The pay multiplier of the n-th (0-based) of a day when the first `free` pay in full. */
export const thin = (n, free, floor = SLOPE.floor, keep = SLOPE.keep) => (n < free ? 1 : Math.max(floor, Math.pow(keep, n - free + 1)));
/** The same slope on an AMOUNT: what `x` (coins of work, of cash…) pays in total when the first `full` pay in full and past
 *  it each `unit` keeps `keep` of the last unit's worth, down to `floor` of full worth — and from there each unit pays the
 *  floor for ever. Never decreasing (more never makes less), no cliff, no wall. */
export function slope(x, full, unit, keep = SLOPE.keep, floor = SLOPE.floor) {
    if (!(x > full)) return Math.max(0, x);
    if (!(unit > 0) || !(keep < 1)) return x;
    const o = x - full, l = Math.log(1 / keep) / unit, o2 = Math.log(1 / Math.max(1e-9, floor)) / l;
    return full + (o <= o2 ? (1 - Math.exp(-l * o)) / l : (1 - floor) / l + floor * (o - o2));
}

export const SHIFT = { perDay: 3, perPlace: 1, pay: [125, 175], reach: 3.5, carReach: 7,
    boxReach: 1.4,        // a box is carried: the truck and the door are 4.7 m apart, and with a door's reach at both a step to the middle did the whole shift by itself, at the top pay
    callout: 40 };        // walking past within this many metres, the board bounces + glints for a few seconds, once a real day (silent — no bubble)
export const SHIFTS = {
    pizza: {
        spot: "pizza", emoji: "🍕", name: "Pizza delivery shift", kind: "doors", n: 2, secs: 200, far: [60, 260],
        blurb: "Take 2 hot pies to houses in town.",
        ask: "Short a driver tonight. Two pies, two houses. Get them there hot.",
        go: "Two pies. Go!", tick: "Pie delivered!", done: "Both pies, still hot. You're hired. Well, you were hired.",
        late: "The pies went cold. He eats one himself. No pay this time.",
    },
    makolet: {
        spot: "makolet", emoji: "🛒", name: "Makolet shift", kind: "boxes", n: 4, secs: 110,
        blurb: "Carry 4 boxes from the truck into the shop.",
        ask: "The truck came early again. Four boxes from the curb to the door?",
        go: "Four boxes. The truck's at the curb.", done: "All four. He says you lift like his brother-in-law. It's a compliment.",
        late: "Too slow. The driver took the last box back. No pay this time.",
    },
    bakery: {
        spot: "bakery", emoji: "🥖", name: "Bakery shift", kind: "doors", n: 3, secs: 190, far: [30, 220],
        blurb: "Take 3 fresh challahs to houses in town.",
        ask: "Three orders, one of me, and the oven's on. Take the challahs?",
        go: "Three challahs. Don't squash them.", tick: "Challah delivered!", done: "Three challahs, not one squashed. She gives you a look of respect.",
        late: "The challahs went cold. She sells them as day-old. No pay this time.",
    },
    clothes: {
        spot: "clothes", emoji: "👗", name: "Clothes shop shift", kind: "boxes", n: 3, secs: 90,
        blurb: "Carry the new stock in from the van.",
        ask: "The new season's here. In three boxes. On the sidewalk. Help?",
        go: "Three boxes. Mind the hangers.", done: "All in. She says the new season can start now.",
        late: "Too slow. The van left with the last box. No pay this time.",
    },
    realty: {
        spot: "realty", emoji: "🏘️", name: "Open house flyers", kind: "doors", n: 3, secs: 170, far: [25, 180],
        blurb: "Put open-house flyers through 3 doors.",
        ask: "Open house on Sunday. Three doors. Smile at the neighbors, they're future buyers.",
        go: "Three flyers. Look friendly.", tick: "Flyer in!", done: "Three doors. One neighbor asked the price. That's a lead!",
        late: "Out of time. Sunday's flyers are late now. No pay this time.",
    },
    cityhall: {
        spot: "cityhall", emoji: "📮", name: "Flyer shift", kind: "doors", n: 3, secs: 170, far: [25, 160],
        blurb: "Put the mayor's flyer through 3 doors nearby.",
        ask: "The mayor needs flyers delivered. Three doors. Nobody reads them. Still.",
        go: "Three flyers. Three doors.", tick: "Flyer in!", done: "Three doors. Three flyers. Nobody will read them. You're paid anyway.",
        late: "Out of time. The flyers go in the recycling. No pay this time.",
    },
};

// ── 📦 DELIVERIES (stage 3): Mr. Feldman at a rest area's depot needs a box taken to a shop in town (any player — his
//    shop owners' wholesale is the other half of his stand). Paid when she reaches the shop's door: pay[0] … pay[1] by
//    how quickly (full pay within `quick` seconds, the least after `slow`). perDay a real day at full pay, then × earn THIN each (ci/limits). ──
export const DELIVERY = { perDay: 4, pay: [100, 150], quick: 240, slow: 600, reach: 4, carReach: 8 };
// ── 🙋 RIDES IN TOWN (stage 3): now and then someone on the pavement waves for a ride while she drives in town; pull up
//    beside them (slow), then drop them at their door. pay[0] … pay[1] by how quickly. perDay a real day at full pay, then × earn THIN each (ci/limits). ──
export const TOWN_RIDE = { perDay: 6, pay: [50, 75], every: [20, 45], ahead: [45, 110], quick: 60, slow: 180, pickup: 6, drop: 8, far: [110, 400], lose: 140 };

// ── stage 4: little things she runs into ──
/** 👛 LOST & FOUND: now and then on foot in town, something lost lies on the pavement by a house; ✋ pick it up → take it
 *  to its owner's door (one chip + a beacon) → pay. perDay a real day. */
export const LOST = { perDay: 3, pay: [50, 100], every: [30, 70], ahead: [12, 40], reach: 3.5, lose: 120,
    things: [{ emoji: "👛", name: "wallet" }, { emoji: "🔑", name: "keys" }, { emoji: "🧤", name: "glove" }, { emoji: "📿", name: "tefillin bag" }, { emoji: "🧸", name: "teddy bear" }, { emoji: "👓", name: "glasses" }],
    thanks: ["My WALLET! I'd lose my head if it wasn't attached.", "You're an angel. A tall angel.", "Where was it?! …Don't tell my wife."] };
/** 🔧 LEND THE CREW A HAND: a repair crew at work near her (features/repairs) → ✋ → a hand for a tip, once per job. */
export const CREW = { perDay: 3, pay: [50, 75], r: 4, floor: 0.015,      // (floor: a hand takes ~20 s — its floor ≈ 1 coin, ≤ an honest hour)
   
    // 🫳 played (crewhand.js, ci/seenplay): `beats` heaves with the crew, one every `every` s, the ✋ good within `win` s of the shout;
    // `clean` of them on the beat = the whole pay range, fewer = the lower half of it
    beats: 4, every: 1.25, win: 0.34, clean: 3,
    word: "HEAVE", ready: "With the crew…", shout: ["And… HUP!", "HUP!", "One more! HUP!", "Last one… HUP!"],
    off: ["My BOOTS!", "That was a good hat.", "The hole's over HERE, kid."], left: "I just remembered. I have a thing.",
    slow: ["Enthusiastic. Not good, but enthusiastic. Here.", "You moved some dirt. Mostly onto Mendy. Here."],
    lines: ["Hold this. No, the OTHER end. Thanks, kid.", "Finally, someone who listens. Here, for your trouble.", "You've got good hands. Ever think about plumbing?"] };
/** 📸 PHOTOS FOR THE PAPER: a card in 📱 💼 Jobs — the local paper wants a photo of a place in town; snap it (📱 📸 within
 *  `r` m of it) → pay. perDay a real day; the place changes each day. */
export const PHOTO = { perDay: 2, pay: [75, 125], r: 45,
    paper: { midwood: "The Midwood Mensch", lakewood: "The Lakewood Scoop" },
    places: [{ spot: "cityhall", name: "City Hall" }, { spot: "bank", name: "the bank" }, { spot: "makolet", name: "the makolet" }, { spot: "pizza", name: "the pizza shop" }, { spot: "realty", name: "the realtor's" }, { spot: "clothes", name: "the clothes shop" }] };
/** 👨‍👩‍👧 FAMILY ASKS: the family's own errands now pay a little (once each a real day, perDay of them): a stat → the line. */
export const FAMILY = { perDay: 2, pay: [75, 125],
    stats: { yeshivaLunches: "🥪 Yossi's mother sends a thank-you.", familyCircle: "👩‍👧 Fayge slips you something for the help." } };
/** 🔑 WEDDING VALET at the Avenue M Ballroom (Midwood, on its wedding evenings — features/family › hallNow): ✋ the VALET
 *  podium → a guest's car pulls up → ✋ take the keys → park it at the marked kerb around the block → 20 a car, perNight. */
export const VALET = { perNight: 5, pay: 25, around: [55, 90], reach: 6, lose: 260,
    hand: ["Keys. Don't scratch it. It's leased.", "Park it gentle, sweetheart, it's older than you.", "The car's new. The marriage is new. Be careful with both."],
    done: ["Parked! Not a scratch. (One scratch. It was there before.)", "Parked. The valet captain nods. High praise."],
    // (ci/freedom: she drove the guest's car off — it's still hers to drive; the captain calls it in, the hall remembers)
    stolen: ["Lulu. LULU. The Feldmans' car. I can SEE it on the map. I'm calling the police. Then your mother. Then the Feldmans' lawyer.",
        "You took a GUEST'S car? From MY podium? That's it. Police. And you're done here tonight."],
    banned: "You. After the Feldmans' car? Not tonight. Not with my podium.",
    full: "We're covered tonight, sweetheart. Every car's parked. Come back tomorrow night — weddings never stop.", captain: "The valet captain", charge: "GRAND THEFT AUTO" };
