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
    dayDone: { pay: 60, text: "Ima's whole list, for the first time" },
    homesFavours: { pay: 50, text: "Your first favour for the neighbours" },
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
    dayGood: { pay: 50, text: "Your first good day" },
};
/** At most this many coins of firsts (places + things together) a real day — the rest wait for another day. */
export const DAY_CAP = 300;
/** Rooms that pay through a more exact event (one shared storefront room is many shops — storefronts:enter). */
export const SKIP_ROOMS = new Set(["storefront"]);

// ── 🕐 SHIFTS (stage 2): a short paid shift at a real place in town — ✋ the HELP WANTED sign by its door (or 📱 💼 Jobs ›
//    Shifts › Show me). A timed task; done in time → pay[0] … pay[1] (the faster, the more); late → no pay, and it
//    doesn't use up the day's shift. At most SHIFT.perDay a real day across all places, SHIFT.perPlace at each.
//    kind "doors": take something to `n` lived-in front doors in this town (a beacon at each, on foot or in the car);
//    kind "boxes": carry `n` boxes one at a time from the truck at the kerb to the door. ──
export const SHIFT = { perDay: 3, perPlace: 1, pay: [100, 140], reach: 3.5, carReach: 7 };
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
        ask: "The truck came early again. Four boxes from the kerb to the door?",
        go: "Four boxes. The truck's at the kerb.", tick: "Box in!", done: "All four. He says you lift like his brother-in-law. It's a compliment.",
        late: "Too slow. The driver took the last box back. No pay this time.",
    },
    cityhall: {
        spot: "cityhall", emoji: "📮", name: "Flyer shift", kind: "doors", n: 3, secs: 170, far: [25, 160],
        blurb: "Put the mayor's flyer through 3 doors nearby.",
        ask: "The mayor needs flyers delivered. Three doors. Nobody reads them. Still.",
        go: "Three flyers. Three doors.", tick: "Flyer in!", done: "Three doors. Three flyers. Nobody will read them. You're paid anyway.",
        late: "Out of time. The flyers go in the recycling. No pay this time.",
    },
};
