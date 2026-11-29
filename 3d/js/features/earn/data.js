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
