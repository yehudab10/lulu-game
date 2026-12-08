// features/phonestore/data.js — 📱 KUMQUAT, THE PHONE STORE (roadmap 59, ci/phonestore). Every number + line lives here.
//
// The owner (2026-12-06): "apple parody store with options to upgrade the users phone for better features. Maybe even better
// security?" — a parody store with its OWN name + look (a kumquat: a small orange fruit, a leaf, no bite — never a real mark),
// and her 📱 becomes a thing she OWNS: ONE table `PHONES`, each model adding a REAL feature to the phone she already has
// (features/phone), never a number. Every model keeps everything the ones below it do; the Mini (the phone she has today)
// always works and keeps every app. A coin SINK only (golden rule 5): a trade-in is money OFF, never coins back.

/** THE SWITCH — ON for players since 2026-12-07 (it landed off). `?phonestore=0` turns it off for a page, `?phonestore=1` on. */
export const SWITCH = { on: true };
export const ID = "phonestore";

/** What a model adds to her 📱 (cumulative: a model has its own + every one below it). */
export const ADDS = {
    cams: { icon: "📷", name: "Speed cameras on your Map", short: "Cameras on the Map" },
    cops: { icon: "🚓", name: "Cop cars near you on your Map", short: "Cops on the Map" },
    radar: { icon: "📡", name: "Radar buzz: your 📱 glows when a cop or a camera is just ahead", short: "Radar buzz" },
};

/** THE ONE TABLE: tier → what it unlocks. finish = the handset's frame; front = how its face looks ("bezel" | "notch" |
 *  "island"); price in coins (the Mini is hers already). */
export const PHONES = [
    { id: "mini", tier: 0, name: "Kumquat Mini", price: 0, adds: null, finish: ["#5a4062", "#241629"], front: "bezel",
        line: "Ima's old one. The crack is load-bearing." },
    { id: "k7", tier: 1, name: "Kumquat 7", price: 300, adds: "cams", finish: ["#2f6f8f", "#123446"], front: "notch",
        line: "Sees every speed camera in town. Ocean Parkway will never get you again." },
    { id: "k7pro", tier: 2, name: "Kumquat 7 Pro", price: 800, adds: "cops", finish: ["#4a4f57", "#1c1f24"], front: "island",
        line: "Shows the cop cars near you. Live. Don't ask how. Moishe says don't ask." },
    { id: "k7max", tier: 3, name: "Kumquat 7 Pro Max Ultra", price: 2000, adds: "radar", finish: ["#c9a86a", "#6b5428"], front: "island",
        line: "It glows when there's a cop up ahead. Moishe says it's a feature. The cops say it's rude." },
];
export const BY_ID = Object.fromEntries(PHONES.map(p => [p.id, p]));

/** Cases at the Maven Bar: owned once, switch for free. hex = the case on the handset + on the phone in her hand. */
export const CASES = [
    { id: "none", name: "No case", hex: null, price: 0 },
    { id: "pink", name: "Bubblegum", hex: "#F06292", price: 15 },
    { id: "mint", name: "Mint", hex: "#4DB6AC", price: 15 },
    { id: "grape", name: "Grape", hex: "#7E57C2", price: 15 },
    { id: "sunny", name: "Sunny", hex: "#FFCA28", price: 15 },
    { id: "kumquat", name: "Kumquat Orange", hex: "#FF8A3D", price: 25 },
    { id: "glitter", name: "Glitter", hex: "#E1BEE7", price: 40, glitter: true },
];
export const CASE_BY_ID = Object.fromEntries(CASES.map(c => [c.id, c]));

export const TUNE = {
    tradeIn: 0.3,              // the phone in her hand is worth this much of ITS price off the new one (never coins)
    hours: "0-4 10-21; 5 10-14; 6 20.5-24", // the store's hours (storefronts/hours.js format); Shabbos: opens after it
    copsR: 420,                // m — the 🚓 layer: cop cars + parked traps within this of her
    staffNear: 26, staffFar: 40,
    // 📡 the radar buzz (the Pro Max): while she DRIVES, the 📱 corner button glows (+ one soft rumble) when a cop car / a
    // parked trap / a speed camera that's switched on is within `ahead` m in FRONT of her (cos of the angle > `cone`)
    radar: { ahead: 170, cone: 0.5, every: 0.25 },
};

/** The front: the storefront row this front used to be (features/storefronts NAMED "KINGS HWY SAVINGS BANK"). */
export const FRONT = { named: "KINGS HWY SAVINGS BANK", town: "midwood" };
export const SIGN = ["KUMQUAT", "phones · cases · the Maven Bar"];
export const LOGO = { fruit: "#FF8A3D", fruit2: "#E8590C", leaf: "#43A047", glass: "#F7F9FB" };

export const L = {
    label: { open: "📱 KUMQUAT — WALK IN", closed: "🕐 KUMQUAT: CLOSED · {when}" },
    shut: "CLOSED — the Mavens are at a launch event (it's a Tuesday)",
    maven: "Dovi the Maven",
    hi: [
        "Welcome to Kumquat! Everything here is white. Don't touch the walls.",
        "Hi! I'm a Maven. It's like a genius, but my mother says it.",
        "Looking to upgrade? Of course you are. Everyone's looking to upgrade.",
    ],
    bye: ["Thank you for shopping at Kumquat! Your receipt is in your heart.", "Enjoy the phone! Don't drop it. You'll drop it."],
    nothing: ["Just looking? That's how it starts. Then a case. Then a Pro Max.", "Come back! The tables will still be white."],
    bought: [
        "Mazel tov on the new phone! I moved everything over. Even the eleven thousand photos of the same sunset.",
        "Beautiful. Try not to drop it on the highway. It's been done.",
        "Your old one? We'll give it a good home. A drawer. With the others.",
    ],
    caseOn: ["Looks great on you. The case, I mean. You also look great.", "Very stylish. Bubbe would approve. Bubbe approves of everything."],
    poor: "Not today? It's fine. The phone will wait. Phones are patient.",
    table: "📱 See the phones",
    bar: "🛋️ The Maven Bar: cases",
    talk: "💬 Talk to Dovi",
    pin: "phones · cases · the Maven Bar",
    yours: "In your hand",
    trade: "−{off} trade-in",
};
