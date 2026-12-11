// features/farm/data.js — 🐐 KUGEL ACRES: every number, name and line of the farm (ci/farm).
//
// THE SWITCH: lands OFF. `?farm=1` forces it on for a page, `?farm=0` off; a test page (?test) follows `&enable=…farm…`.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]farm=([^&]*)/) || [])[1];
export const SWITCH = { on: false };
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
export const STAND = { x0: -20, x1: -12, z0: 10.6, z1: 14.2, yankel: { x: -16, z: 15.4 } };
export const SIGN = { x: 33, z: 31.5, w: 9, h: 3.4, y: 3.6 };               // the hand-painted board by the road
export const POND = { x: 43, z: 22, rx: 9.5, rz: 7.5 };
export const FEED = { x: -6.6, z: 8.2 };                                   // the 1-coin feed dispenser, at the yard gate
/** Fenced yards. `gate`: an opening [x, z, half-width, "x" | "z" = the axis the fence runs along there]. */
export const YARDS = {
    sheep:  { x0: -52, x1: -18.5, z0: -22, z1: 6,  gate: [-18.5, -6, 1.3, "z"], ground: "pasture" },
    chick:  { x0: 13,  x1: 27,    z0: -13, z1: 5,  gate: [13, -2, 1.0, "z"],    ground: "dirt" },
    cow:    { x0: 30,  x1: 57,    z0: -22, z1: 7,  gate: [30, -6, 1.4, "z"],    ground: "pasture" },
    plots:  { x0: -52, x1: -8,    z0: -45, z1: -28, gate: [-8, -36, 1.2, "z"],  ground: "soil" },
    pen:    { x0: 12,  x1: 40,    z0: -45, z1: -29, gate: [26, -29, 1.3, "x"],  ground: "pasture" },
};
/** The 12 plots (the farmer career's — ci/careers §6.10; here they're empty tilled beds): 6 × 2, each w × d. */
export const PLOTS = { cols: 6, rows: 2, w: 5.6, d: 6.2, x0: -50.2, z0: -44, gapX: 1.4, gapZ: 1.6 };
export const SCARECROW = { x: -29.5, z: -36.4 };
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
