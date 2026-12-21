// features/trade/farmdata.js — 🧺 FARM-TO-TABLE (slice 4, ci/trade): every number + line. Maths: rules.js (the same pure
// functions as the suitcase trade: a buyer's appetite that refills, the jobber's floor, the seller's gentle climb).
// She buys crates at Kugel Acres (Farmer Yankel's stand — a row in his own ✋ menu: farm's YANKEL_ROWS), drives them to town in
// her trunk, and sells them to Chef Baruch (the Gevaldik Grill) or Mr. Pinter (Glatt Mahal). Chef Baruch offers a STANDING
// ORDER: so many crates a played day at a better price; it grows when she keeps it, shrinks a crate a day she misses it (never
// to nothing, never cancelled). What limits her is the world: her trunk, Yankel's stock (his price climbs a little), the
// buyers' appetite (each next crate pays less, down to Feldman's floor), the drive, the play. Nothing on Shabbos / Yom Tov.
// Coins only from NPC buyers. Made-up farm goods; nothing holy is merchandise.

/** FARM GOODS (Yankel's stand; restocked every played day, his price climbs toward STALL.cap × as she clears him). kg: for
 *  the jobber's floor (a coin a kilo over his dearest); a crate is one trunk slot (route's TRUNK by her car). */
export const FARM_GOODS = {
    eggs:   { icon: "🥚", name: "a crate of Kugel Acres eggs (30 dozen)", short: "egg crate", kg: 8, buy: 30, supply: 8, spoil: 3, brk: 0.02, farm: true },
    cheese: { icon: "🧀", name: "a wheel of Yankel's goat cheese", short: "goat cheese wheel", kg: 4, buy: 45, supply: 5, spoil: 0, brk: 0, farm: true },
    apples: { icon: "🍎", name: "a crate of Kugel Acres apples", short: "apple crate", kg: 10, buy: 18, supply: 10, spoil: 6, brk: 0, farm: true },
};
/** What the town's kitchens pay for the FIRST crate (their appetite refills like the trade's buyers: data.js › BUYERS). */
export const FARM_WANTS = {
    chef:   { eggs: 58, cheese: 95, apples: 34 },
    pinter: { eggs: 50, cheese: 82, apples: 38 },
};
/** THE STANDING ORDER (Chef Baruch, the Gevaldik Grill): `n` crates of `good` a played day at × mul; kept `grow` days in a
 *  row → +1 crate (the next +1 takes one day more); a played day she misses it → −1 (never below `min`); never cancelled.
 *  Holy days don't count either way. The order's crates still fill his appetite (the next crate past the order pays less). */
export const STANDING = { who: "chef", good: "eggs", n0: 3, mul: 1.2, grow: 3, min: 2,
    ask: "Chef Baruch: \"Your farm eggs. The yolks stand up and salute. Three crates every day, I pay properly. Deal?\"",
    up: n => `Chef Baruch: "You never miss. Make it ${n} crates a day."`,
    down: n => `Chef Baruch: "No eggs yesterday? I bought supermarket. I cried. ${n} a day — and don't do that again."`,
    row: (n, left, p) => ` · 📝 standing order (${left} of ${n} today) · ${p} 💰`,
    pin: (n, left) => `📝 Chef Baruch: ${n} egg crates a day${left > 0 ? ` · ${left} to go today` : " · done today ✓"}`,
};
/** One round in play: drive to Kugel Acres, Yankel, drive to town, the kitchen door (minutes) — and how much a round ages the
 *  kitchens' appetite (they cook with it all service). */
export const ROUND = { min: 24, age: 0.25 };
/** The lines. */
export const FL = {
    yankelRow: "🧺 Crates for town (farm-to-table)",
    yankelQ: (n, cap) => `Yankel: "For the restaurants? Good. They should eat real food. Your trunk takes ${cap}; you have ${n}."`,
    buyRow: (g, p) => `${g.icon} ${g.short} · ${p} 💰`,
    full: "Yankel: \"Your trunk is full. I'm a farmer, not a magician.\"",
    poor: "Yankel: \"Coins first. The chickens don't take credit.\"",
    shut: "Yankel: \"Shabbos / Yom Tov. Come back after — the chickens rest too. (They don't. But I do.)\"",
    noCar: "Yankel: \"In what will you carry it — your hat? Come with your car.\"",
    done: "‹ That's all",
    bought: g => `${g.icon} ${g.short} — into the trunk.`,
    spoiled: g => `The ${g.short} went off in the trunk. Farm food is fresh food — and then it isn't.`,
};
