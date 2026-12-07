// features/phonestore/data.js — 📱 KUMQUAT, THE PHONE STORE (roadmap 59, ci/phonestore). Every number + line lives here.
//
// The owner (2026-12-06): "apple parody store with options to upgrade the users phone for better features. Maybe even better
// security?" — a parody store with its OWN name + look (a kumquat: a small orange fruit, a leaf, no bite — never a real mark),
// and her 📱 becomes a thing she OWNS: ONE table `PHONES`, each model adding a REAL feature to the phone she already has
// (features/phone), never a number. Every model keeps everything the ones below it do; the Mini (the phone she has today)
// always works and keeps every app. A coin SINK only (golden rule 5): a trade-in is money OFF, never coins back.

/** THE SWITCH: OFF until the landing is looked at. `?phonestore=1` turns it on for a page, `?phonestore=0` off. */
export const SWITCH = { on: false };
export const ID = "phonestore";

/** What a model adds to her 📱 (cumulative: a model has its own + every one below it). */
export const ADDS = {
    cams: { icon: "📷", name: "Speed cameras on your Map", short: "Cameras on the Map" },
    cops: { icon: "🚓", name: "Cop cars near you on your Map", short: "Cops on the Map" },
    car: { icon: "🚗", name: "Find My Car", short: "Find My Car" },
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
    { id: "k7max", tier: 3, name: "Kumquat 7 Pro Max Ultra", price: 2000, adds: "car", finish: ["#c9a86a", "#6b5428"], front: "island",
        line: "Finds your car. Every car. It also finds your keys, emotionally." },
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

// ── landing 2 (roadmap 59 b): 📡 THE KUMQUAT REMOTE — security + "hacking", on tamper's table (features/tamper/data.js THINGS) ──
// A 📱 app (a list, never a pop-up) on a Kumquat 7 and up: the city things tamper already has, from across the street. CARTOON
// ONLY — a TV remote for the block: she taps when the kumquat spins into the green. Nothing here is a real technique; only
// the city's own boxes (never a person, never another player, their save or their phone). Nothing pays (golden rule 5):
// it raises the same tamper flag (a dark block, a red light, a blinking camera) and counts in tamper's 3 a day.
// SECURITY: each thing has a LOCK (1–3); her phone must be at least that tier. A better phone than the lock needs is
// harder to trace: City Hall's Wi-Fi guy fills the trace bar slower. Trace full = she's identified: tamper's repair bill.
/** kind (tamper's THINGS key) → { lock, r (m: how near her phone must be), verb (the row's button), done } */
export const HACK = {
    lens: { lock: 1, r: 34, icon: "📷", name: "Speed camera", verb: "Make it blink",
        done: "📷 The camera's blinking. It thinks it's at a wedding." },
    cabinet: { lock: 2, r: 38, icon: "🚦", name: "Traffic light box", verb: "All red, please",
        done: "🚦 All red. The whole crossing is thinking about its choices." },
    box: { lock: 3, r: 32, icon: "💡", name: "Junction box", verb: "Lights out",
        done: "💡 Lights out on the block. Somebody's fridge is sad." },
};
export const HTUNE = {
    taps: 1,            // + the lock: taps in the green to get in (lock 1 → 2 taps, lock 3 → 4)
    spin: 0.42,         // turns a second, + spinLock per lock
    spinLock: 0.12,
    slice: 0.22,        // the green's share of the ring, − sliceLock per lock, + sliceTier per tier she has above it
    sliceLock: 0.03, sliceTier: 0.03,
    trace: 7,           // s for the trace bar to fill when her phone is just good enough…
    traceTier: 0.45,    // …× (1 + this) for every tier above the lock (security!)
    miss: 0.22,         // a tap outside the green: this much trace at once
};
L.hack = {
    app: "Remote",
    head: "📡 Kumquat Remote",
    sub: "A TV remote for the whole block. Point. Tap. Act natural.",
    none: "Nothing in reach. Walk up near a speed camera, a traffic light box or a junction box.",
    off: "The Remote's off here. (Shabbos, abroad, or the city took a day off.)",
    needs: "Needs a {name}",
    why: { live: "Already messed up", cool: "Just fixed — they're watching it", edge: "The city's on edge today", "?": "Out of reach" },
    how: "Tap when the kumquat hits the green.",
    trace: "City Hall's Wi-Fi guy is looking for you…",
    tap: "TAP",
    stop: "Never mind",
    traced: "🔎 Traced! City Hall's Wi-Fi guy found you. He's writing you a bill.",
    stopped: "You put the phone away. Very casual. Nobody noticed. Probably.",
    again: "‹ Back to the list",
};
