// features/farm/data.js — 🐐 KUGEL ACRES: every number, name and line of the farm (ci/farm).
//
// THE SWITCH: ON for players since 2026-12-11 (it landed off). `?farm=0` turns it off for a page, `?farm=1` on; a test page
// (?test) follows `&enable=…farm…`.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]farm=([^&]*)/) || [])[1];
/** `on`: the web. `app`: THE iPHONE-APP BRAKE — false = inside the iPhone app the farm does not exist (switch.js ›
 *  farmSwitch), whatever `on` or a query says. ON since 2026-12-13 — the owner: "Put it in the iOS app. Every feature
 *  should go to iOS automatically"; the Apple notes (store/RESUBMIT_18PLUS.md) describe the farm. */
export const SWITCH = { on: true, app: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bfarm\b/.test(Q);

/** Where the farm stands on the 16 km lap (world.js LAP): once a lap, the same place every lap / every player.
 *  AGENTS.md › Town lots: s 4,580 … 4,720, right side, d 8.8 … 100 — a kilometre past Midwood's on-ramp, before the rest
 *  area. (NOT "between Lakewood and the rest area" as ci/careers §6.10 first wrote: lap metres 11.3 – 16 km are the Story's
 *  COAST on the first lap — the sea stands 32 m off the road there, and the laps after it are dusk / desert. 4.65 km is
 *  the "fall" farmland on the first lap, with highwaylook's fields round it, and dry on every lap.) */
export const LAP_M = 4650;
export const ADDR = "hw:farm";
export const NAME = "Kugel Acres";
/** The model's origin: this far right of the centre line. Model-local metres: +x along the road, +z TOWARD the road. */
export const PLACE_D = 46;
/** The whole footprint (model-local): what `world.reserve`, the walkable grounds and the foot fence's hole cover. */
export const FOOT = { x0: -60, x1: 60, z0: -46, z1: 37.2 };

// ── THE LAYOUT (model-local metres; every piece of the place reads these) ──────────────────────────────────────────
export const LOT = { x0: -23, x1: 23, z0: 10, z1: 37.2 };                    // the gravel lot, open to the shoulder
export const BARN = { x0: -9, x1: 9, z0: -24, z1: -4, wall: 5.6, ridge: 9.6, door: 3.1, doorH: 4.4,   // door half-width
    loft: 3.5, loftZ: -13 };                                               // the hayloft: a floor at `loft` m over z < loftZ
export const SILO = { x: -13.2, z: -20.2, r: 2.5, h: 12.5 };
export const MILL = { x: -44, z: 23, h: 12.5, r: 2.7 };                     // the windmill (the skyline, with the silo)
export const STAND = { x0: -20, x1: -12, z0: 10.6, z1: 14.2, yankel: { x: -16, z: 12.3 }, talk: { x: -16, z: 15.3 } };
/** Where Yankel sits once it's dark: a chair by the barn doors. */
export const CHAIR = { x: 5.6, z: -2.4 };
export const SIGN = { x: 33, z: 31.5, w: 9, h: 3.4, y: 3.6 };               // the hand-painted board by the road
export const POND = { x: 43, z: 22, rx: 9.5, rz: 7.5 };
export const FEED = { x: -6.6, z: 8.2 };                                   // the 1-coin feed dispenser, at the yard gate
/** Fenced yards. `gate`: an opening [x, z, half-width, "x" | "z" = the axis the fence runs along there]. */
export const YARDS = {
    sheep:  { x0: -52, x1: -18.5, z0: -22, z1: 6,  gate: [-18.5, -6, 1.3, "z"], ground: "pasture" },
    chick:  { x0: 13,  x1: 27,    z0: -13, z1: 5,  gate: [13, -2, 1.0, "z"],    ground: "dirt" },
    cow:    { x0: 30,  x1: 57,    z0: -22, z1: 7,  gate: [30, -6, 1.4, "z"],    ground: "pasture" },
    plots:  { x0: -52, x1: -8,    z0: -45, z1: -28, gate: [-8, -36, 1.2, "z"],  ground: "soil" },
    calf:   { x0: -8.4, x1: -3.9, z0: -10.1, z1: -5.6, gate: [-3.9, -7, 0.1, "z"], ground: "straw", inside: true },      // the cow's stall (no fence of its own: the barn's)
    aisle:  { x0: -2.7, x1: 2.7,  z0: -21,  z1: -5.5, gate: [2.7, -7, 0.1, "z"], ground: "straw", inside: true },      // the barn's aisle
    pen:    { x0: 12,  x1: 40,    z0: -45, z1: -29, gate: [26, -29, 1.3, "x"],  ground: "pasture" },
};
/** THE NEIGHBOURS' PENS (her pen is there when she isn't — pens.js): six small pens along the back lane beside hers,
 *  filled from the relay with other players' pens (nearest hers first). [x0, x1]; all share z0 … z1. LOW draws `low`. */
export const NEIGH = { z0: -44.6, z1: -37.6, low: 3, max: 6, idleDays: 30, cacheMs: 5 * 60000, sendGapMs: 125000,
    pens: [[5.4, 11.3], [41.2, 47.1], [-0.5, 5.4], [47.1, 53], [-6.4, -0.5], [53, 58.9]] };
NEIGH.pens.forEach(([x0, x1], i) => { YARDS["nb" + i] = { x0, x1, z0: NEIGH.z0, z1: NEIGH.z1, gate: [(x0 + x1) / 2, NEIGH.z1, 0.7, "x"], ground: "pasture", small: true }; });
/** The 12 plots (the farmer career's — ci/careers §6.10; here they're empty tilled beds): 6 × 2, each w × d. */
export const PLOTS = { cols: 6, rows: 2, w: 5.6, d: 6.2, x0: -50.2, z0: -44, gapX: 1.4, gapZ: 1.6 };
export const SCARECROW = { x: -29.5, z: -36.4 };
/** The second line of the board by the beds' gate. The farmer career (features/careers/farmwork.js) makes it a function:
 *  read when the farm is built, so the board says the beds are for rent only where they are. */
export const PLOTS_SIGN = { line: "resting this season. like me.  — Yankel" };
/** Things the goats climb (sheep yard): [x, z, kind]. */
export const CLIMB = [[-40, -12, "rock"], [-31, -2, "spool"], [-45, 0, "crates"], [-26, -16, "bales"]];
/** The barn's stalls: [x centre, z centre, who sleeps there (herd id)] — a name plate over each. */
export const STALLS = [
    [-6.2, -8, "cow"], [-6.2, -13, "donkey"], [-6.2, -18.5, "sheep"],
    [6.2, -8, "goats"], [6.2, -13, "hens"], [6.2, -18.5, "sheep2"],
];

/** Colours (hex) for the code-built place. */
export const COL = {
    barn: "#b3261e", barnDark: "#8f1d17", trim: "#f4efe3", roof: "#5b6168", roofDark: "#4a4f55", wood: "#8a6a47", woodDark: "#6b4f33",
    woodLight: "#b08a5c", post: "#7a5c3c", rail: "#9a7a52", gravel: "#cdbd98", gravelDark: "#bfae88", dirt: "#9c7b55", soil: "#6a4a32",
    soilDark: "#573b27", pasture: "#86b65a", hay: "#e3c462", hayDark: "#c9a94a", silo: "#d9dde0", siloDark: "#b9c0c6", siloCap: "#8e9aa3",
    metal: "#8b949b", water: "#4f9fc4", reed: "#6f9440", stone: "#9a9a95", stoneDark: "#7f7f7a", white: "#f6f3ea", awning1: "#c62828",
    awning2: "#f6f3ea", crate: "#c49a5e", green: "#4e8c3a", pumpkin: "#e67e22", apple: "#d0312d", pickle: "#5f8f3a", egg: "#f3e9d2",
    straw: "#d9b24a", shirt: "#c0392b", denim: "#3f5f8a", lamp: "#ffd98a",
};

// ── HER PEN + THE EGGS (golden rule 5: every number here; the full-price day is `PEN.dayCap`, then a gentle slope down to half price — ci/limits; test `farmrules`) ────
/** She may board a few animals of her own in the pen behind the barn. They grow over REAL days; hens lay once a real
 *  day; the eggs sell at Yankel's stand. Nothing here ever pays more than `dayCap` coins in one real day, whatever she
 *  does, and nothing is lost for skipping days (they wait; on Shabbos / Yom Tov nothing needs doing and the stand is shut). */
export const PEN = {
    max: 4,                 // animals in her pen, all kinds together
    kinds: {
        chick: { grown: "hen", label: "a chick", grownLabel: "a hen", price: 40, growDays: 3, eggs: 1, max: 4 },
        kid:   { grown: "goat", label: "a goat kid", grownLabel: "a goat", price: 150, growDays: 5, eggs: 0, max: 1 },
    },
    eggPrice: 14,           // coins an egg at the stand
    basket: 12,             // eggs her basket holds (collected, not yet sold)
    dayCap: 70,             // full price up to this many coins a real day; past it Feivel takes the rest at halfPrice (no wall: ci/limits)
    halfPrice: 7,           // the least an egg fetches once the day's full-price room is gone (the hens are the real limit)
    ease: 0.8,              // past the room each egg fetches 0.8 of the one before (14 → 11.2 → 9 …), never under halfPrice: a gentle slope, no cliff (golden rule 14 › More never makes less)
    /** Picked names (no free text: visitors read them on her gate) — the first one not in use. */
    names: { chick: ["Pepper", "Dotty", "Bamba", "Noodle", "Sprinkles", "Mazel", "Peanut", "Cookie"], kid: ["Shmendrik", "Bissel", "Nudnik", "Kvetch"] },
};
/** The petting zoo (a SINK: nothing here pays). */
export const ZOO = {
    feedPrice: 1,           // coins a handful from the dispenser
    feedSecs: 22,           // how long a handful lasts in her hand
    feedReach: 16,          // animals this near come to her
    petReach: 2.3,          // ✋ reach to an animal
    scatterSpeed: 4.4,      // m/s on foot: faster than this near the hens → they scatter
    scatterReach: 4.2,
    nibbleSecs: 2.2,        // standing this long beside a goat → it starts on her sleeve
    shareEvery: 40,         // s: at most one "farm" event to other players per this long (pet / feed / brush)
};
