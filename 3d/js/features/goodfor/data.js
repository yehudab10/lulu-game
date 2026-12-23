// features/goodfor/data.js — 📍 WHAT EACH PLACE IS GOOD FOR (ci/places2; the owner, 2026-12-04: "Places should have more
// usefulness … why he'd ever buy a house or get a room in a hotel"). Every number + line here; the code reads nothing else.
//
// LINES: one short plain line per place on the 📱 🗺️ Map ("what you get here"). Each one is read from the code that does it
// (the file is named beside it) — never a promise the game doesn't keep. A line may be a function (p) → text.
// NOTHING here pays coins: every use is a boost, a heart, a cheaper / safer thing, or a thing kept for her.
import { L as CL } from "../carcare/data.js";
import { ctx } from "../../core/ctx.js";

// ── the new uses (index.js) ──
export const USE = {
    checkup: { price: 15 },                         // 🏥 urgent care's desk: hearts to full, once a real day (not charged when full)
    watch: { mins: 20 },                            // 🚓 the precinct's Neighbourhood Watch sheet → 🕶️ Low profile, once a real day
    permit: { price: 20, hours: 24 },               // 🏛️ PERMITS window: her cars parked in that town are never towed for a real day
    box: { price: 40, slots: 6 },                   // 🏦 a safe-deposit box: rented once, a second stash
    lanes: { mins: 15 },                            // 🎳 a finished game → 😎 Charm, once a real day
    coffee: { mins: 8 },                            // 🎓 the yeshiva's coffee room → ☕ a free cup, once a real day
    nap: { mins: 45, still: 5 },                    // 🅿️ a rest area: the car stopped `still` s → a power nap (😴), once a real day
};

export const L = {
    // 🏥
    checkupHot: () => `🩺 A check-up, hearts to full · ${USE.checkup.price} 💰`,
    checkupDone: "🩺 Check-up (done today)",
    checkupAsk: "A check-up? Blood pressure, a lollipop, the works. 15 coins — you walk out with every heart.",
    checkupOk: ["*stethoscope* Hm. Hm! You're FINE. Go. Drive carefully. (You won't.)", "Say ahh. …Okay, stop saying ahh. You're good as new."],
    checkupFull: "You're perfectly healthy. Go away. Lovingly.",
    checkupAgain: "Again? You were here this morning. Even hypochondriacs take weekends.",
    poor: "That's {n} coins. You've got less. (The lollipop's still free.)",
    // 🚓
    watchHot: "📋 Sign the Neighborhood Watch sheet",
    watchDone: "📋 The Neighborhood Watch sheet (signed today)",
    watchOk: "*signs it* \"Lulu — Midwood — I WATCH.\" Pomerantz nods. The patrols will know her as one of the good ones. For a bit.",
    watchWanted: "Officer Pomerantz looks at the sheet. Then at her file. Then at the sheet. \"…Maybe next time, hon.\"",
    // 🏛️
    permitLabel: "📝 PERMITS — 🅿️ a parking permit",
    permitAsk: "A residents' parking permit for {town}. Good for one day: your cars parked here don't get towed. 20 coins. Fill in form P-37. Then P-37b.",
    permitOk: "*stamp* There. Your cars in {town} are untowable until tomorrow. Tuvia will be devastated.",
    permitHave: "You already have one — {town}, good until {when}. Frame it.",
    // 🏦
    boxRent: "🔐 Rent a safe-deposit box · 40",
    boxHot: n => `🔐 Your safe-deposit box (${n}/6)`,
    boxAsk: "A safe-deposit box: 6 slots, behind two doors and Mrs. Kaplan. 40 coins, it's yours for good. Things you keep there stay put.",
    boxOk: "*clunk* Box 1180. It's yours. Don't put a sandwich in it. Last guy put a sandwich in it.",
    box: "🔐 Your safe-deposit box",
    boxEmpty: "Empty. Very secure emptiness.",
    boxFull: "The box is full — 6 things.",
    bagFull: "My bag's full — 3 things. Put something away first.",
    // 🎳 🎓 🅿️
    lanes: "🎳 The whole alley clapped — 😎 Charm (10% off in shops)",
    coffeeHot: "☕ The coffee room — a free cup (faster on foot)",
    coffee: "☕ A paper cup from the urn. Strong enough to read by. — Coffee",
    nap: "💤 A power nap in the car — 😴 Rested (one crash forgiven)",
    // the realtor + her homes (perks' homeLine adds this)
    locals: "A home in a town = the LOCALS' PRICE there (5% off every till) + a bed, fridge, stash and hide-out close by.",
};

/** The 📱 🗺️ Map's "what you get here" lines: pin id (or a RegExp over ids) → line | (p) → line. Read from the code named. */
export const LINES = [
    // ci/perks (perks/home.js) — Ima's house: the old bed (a short Rested) + Ima's dinner (a short Fed)
    ["home:ima", "Nap in your old bed → Rested · dinner → Fed"],
    // her own homes (perks/home.js + this branch's locals' price in perks/index.js)
    [/^mine:/, () => (ctx.purpose && ctx.purpose.on ? "Cook → 🍲 home cooked (the best food there is) · bed → Rested · your stash · a hide-out · no towing · locals' price"
        : "Bed → Rested · fridge → Fed · your stash · a hide-out · no towing · locals' price in town")],
    // ci/purpose (purpose/groceries.js) — Glatt Mahal: groceries for her own kitchen + market's deli / sushi (Fed)
    [/:market$/, () => (ctx.purpose && ctx.purpose.on ? "🛒 Groceries → cook at YOUR home (🍲) · the deli + sushi → Fed · Ima's list"
        : "The deli + sushi → Fed · Ima's Thursday shopping")],
    // shops3 (shops/data.js › STOCK + GOODS) — today's special is added live (index.js)
    [/:makolet$/, "☕ coffee → faster on foot · pepper spray · the bubble shield"],
    [/:pizza$/, "🍕 a slice → +1 heart · 🧄 knots → Fed (hearts come back)"],
    [/:bakery$/, "🥐 rugelach → +1 heart · 🍫 babka → Fed (hearts come back)"],
    [/:van$/, "🚀 fireworks · 🧥 the hoodie → cops notice you slower"],
    [/:dealer$/, "Buy a car — or a free 60-second test drive"],
    [/:bling$/, "Horns + decorations for your car"],
    [/:clothes$/, "New outfits — try them on free"],
    // realestate + perks + this branch
    [/:realty$/, "Buy a home → a bed, a stash, a hide-out + locals' price in that town"],
    // this branch (index.js)
    [/:bank$/, "Rent a safe-deposit box → a 2nd stash for your things"],
    [/:cityhall$/, "Parking permit → your cars here aren't towed for a day · pay the impound"],
    [/:precinct$/, "Sign the Neighborhood Watch → cops notice you slower · settle charges"],
    [/:hospital$/, "A check-up → every heart back (once a day)"],
    [/^hw:rest:/, "Stop the car a moment → a power nap: Rested (one crash forgiven)"],
    ["midwood:lanes", "Bowl a whole game → Charm: 10% off in shops"],
    ["campus", "The coffee room → a free cup: faster on foot (once a day)"],
    // ci/perks (perks/jfk.js)
    ["hw:jfk", "Lay low (heat gone) · duty-free espresso + aviators · park, never towed"],
    // hotel (hotel/room.js → ctx.perks.stay)
    ["jfk:hotel", "A room → Rested + breakfast, your stash + base; a day room, the concierge, plane-spotting"],
    // fuel (fuel/data.js + fuel/charge.js)
    [/^hw:fuel:/, "Fill the tank (an empty car coasts)"],
    [/^hw:charge:|:charger$/, "Charge a Tushla while it stands here"],
    // carcare (carcare/index.js + data.js › TUNE)
    [/^carcare:/, p => CARCARE[p.sub] || ""],
    // dealers (dealers/data.js)
    ["hw:mazelati", "Better cars than Refael's — and perks that work (cruise control…)"],
    ["hw:tushla", "Electric cars · Full Schlep Driving drives you there"],
];
/** carcare's pins, by their sub line (features/carcare › addPin: sub = its data's L.pin[kind]). */
const K = CL.pin || {};
export const CARCARE = {
    [K.wash]: "A clean car → cops look a little later (dirty = ~10% sooner)",
    [K.body]: "Dents out (a lost heart leaves one)",
    [K.tires]: "Sport = dry grip · Rain = wet grip",
    [K.muffler]: "QUIET → spotted later at night · LOUD → heard farther",
    [K.gossip]: "One true thing about today, free, every hour",
};
