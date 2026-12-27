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
    // (with features/purpose, agreed 2026-12-07: her errands as pins on the Map — purpose draws them; the line on the card
    //  shows only while ctx.purpose.needsOn; on the Max the radar also glows near one: ctx.phonestore.glowNear)
    needs: { icon: "📝", name: "Your errands on the Map", short: "Errands on the Map", gate: "purpose" },
};

/** THE ONE TABLE: tier → what it unlocks (`adds`: its headline; `also`: anything more it brings). finish = the handset's frame; front = how its face looks ("bezel" | "notch" |
 *  "island"); price in coins (the Mini is hers already). */
export const PHONES = [
    { id: "mini", tier: 0, name: "Kumquat Mini", price: 0, adds: null, finish: ["#5a4062", "#241629"], front: "bezel",
        line: "Ima's old one. The crack is load-bearing." },
    { id: "k7", tier: 1, name: "Kumquat 7", price: 300, adds: "cams", finish: ["#2f6f8f", "#123446"], front: "notch",
        line: "Sees every speed camera in town. Ocean Parkway will never get you again." },
    { id: "k7pro", tier: 2, name: "Kumquat 7 Pro", price: 800, adds: "cops", also: ["needs"], finish: ["#4a4f57", "#1c1f24"], front: "island",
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
    { id: "gold", name: "Solid Gold", hex: "#EDBB3C", price: 2400 },          // (ci/chopper: it is heavy. That is what it does)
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
        "You can make your own apps, you know. Mrs. Kern, the greenhouse at Kumquat Park. She taught the people who taught me.",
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

// ── stage 2 (roadmap 59 b): 📡 THE REMOTE — tampering from her phone (3d/docs/next/ci-phonestore.md §14; the owner approved
// 2026-12-07). It lives INSIDE the 📱 Map (no new icon: the owner wants no phone clutter): the city things features/tamper
// already has, within reach, each with a LOCK her phone's tier must meet; a tap-in-the-green game + City Hall's trace bar
// (a better phone traces slower: SECURITY). In = tamper's own flag; traced = tamper's own bill. CARTOON ONLY: a tap game and
// a funny IT guy, never a real technique; only the city's own boxes — never a person, a car, a house, another player, their
// phone or their save. Nothing pays (golden rule 5); it shares tamper's 3 a real day, a traced try included.

/** THE REMOTE'S OWN SWITCH (the store stays on either way): ON since 2026-12-08. `?remote=0` turns it off for a page. */
export const REMOTE = { on: true };

/** tamper's THINGS key → { lock (the tier she needs: 1 = a 7, 2 = a 7 Pro, 3 = a 7 Pro Max Ultra), r (m: her reach) }.
 *  NEVER on this list: the hydrant (a wheel, not a computer), a parked car's alarm (someone's car), the noise complaint
 *  (already a 📱 Messages row). */
export const HACK = {
    lens: { lock: 1, r: 60, icon: "📸", name: "Speed camera", verb: "Make it blink",
        done: "📸 The camera's blinking. It thinks it's at a wedding." },
    cabinet: { lock: 2, r: 60, icon: "🚦", name: "Traffic light box", verb: "All red, please",
        done: "🚦 All red. The whole crossing is thinking about its choices." },
    box: { lock: 3, r: 60, icon: "🔌", name: "Junction box", verb: "Lights out",
        done: "🔌 Lights out on the block. Somebody's fridge is sad." },
};
export const HTUNE = {
    taps: 1,            // + the lock = good taps to get in (lock 1 → 2, lock 2 → 3, lock 3 → 4)
    spin: 0.42,         // turns a second, + spinLock per lock
    spinLock: 0.12,
    slice: 0.22,        // the green's share of the ring, − sliceLock per lock (never under sliceMin)
    sliceLock: 0.03, sliceMin: 0.1,
    trace: 7,           // s for the trace bar to fill when her phone is just good enough for the lock…
    traceTier: 0.75,    // …the bar's SPEED × this for every tier above the lock (a better phone is harder to trace)
    missLock: 0.5,      // s: after a tap outside the green, taps don't count (a miss costs time — mashing never works)
    rows: 3,            // at most this many rows in the Map (nearest first)
};
L.remote = {
    head: "📡 City boxes in reach",
    off: "",
    none: "No city boxes in reach. Walk near a speed camera, a traffic light box or a junction box.",
    lock: "🔒 {n}",
    why: {
        tier: "Your phone's too old for this lock — a {phone} can",
        live: "Already messed with",
        cool: "Just fixed — they're watching it",
        edge: "The city's on edge (3 today)",
        need: "Not now",
        off: "Not now",
        hunted: "Not now — they're LOOKING for you",
        "?": "Out of reach",
    },
    try: "📡 Try it",
    how: "Tap when the kumquat's in the green.",
    trace: "Gary from City Hall IT is looking for you…",
    tap: "TAP",
    stop: "Never mind",
    win: "Done. Close the phone and look.",
    traced: "🔎 Gary from City Hall IT: \"Found you. Probably. Stop it.\" — a repair bill's on its way.",
    stopped: "You put the phone away. Very casual.",
    again: "‹ Back",
    security: "🛡️ {n}",
};

// ── 🕴️ THE BUREAU OF BEEPS (stage 3, roadmap 59 (c); 3d/docs/next/ci-phonestore.md § 15) — made up from nothing real: never
// "Federal Bureau of…", no real letters, badges or seals, no politics. Grey suits, sunglasses indoors, one clipboard. ──
/** ITS OWN SWITCH — ON since 2026-12-08 (landed OFF, CI + hand-played first). `?bureau=0` turns it off for a page
 *  (`?bureau=1` on); tests: `enable=…bureau`. */
export const BUREAU = { on: true };
/** Every line the Bureau says (numbers: bureaurules.js › BTUNE). */
export const BL = {
    fishel: "Agent Feinkuchen", ruthie: "Agent Brack",
    say: { emoji: "🕴️", color: "#546E7A" },
    unknown: { from: "Unknown", thread: "Unknown", emoji: "🎧", color: "#455A64",
        msg: "Click. …hello? Is this thing on? FISHEL, IS THIS THING ON?" },
    bored: "Click. …she's been very boring, Fishel. Three days. Let's go home. Click.",
    letter: { from: "Bureau of Beeps", thread: "Bureau of Beeps", emoji: "✉️", color: "#546E7A",
        msg: "Case closed. Please stop. Warm regards, F. Feinkuchen (Agent)" },
    van: ["FLOWERS & PLUMBING", "& FLOWERS"],
    window: "🚐 KNOCK ON THE WINDOW",
    florist: [
        "Lovely… tulips. We sell tulips. And pipes.",
        "Flowers! Plumbing! …Flowers. Can I interest you in a fern? We have one fern.",
        "We are NOT watching your house. We are watching the tulips. Grow.",
        "Crunch, crunch. …Sunflower seed? No? More for me.",
        "A leak? We can fix a leak. With… flowers.",
    ],
    agent: ["Crunch, crunch.", "Lovely weather for… flowers.", "Nothing to see here. Just flowers. And pipes.", "Hm. Noted. On the clipboard."],
    knock: "Knock knock! Bureau of Beeps. Agent Fishel Feinkuchen. This is my clipboard. It's a very good clipboard.",
    file: n => `We have a file on you, miss. Arrests: ${n.arrests}. Escapes: ${n.escapes}. Cars you "borrowed": ${n.carjacks}. Your best chase: ${n.maxStars || 0} stars. City boxes that went beep: ${n.traced}. Also you jaywalk.`,
    ask: "We can do this the easy way… or the other easy way.",
    quietly: "🙋 Fine. I'll come quietly.",
    lawyer: "🤵 I want my lawyer.",
    lawyerAsk: "A lawyer. Of course. Who's your lawyer?",
    broke: "None you can afford, sweetie. …Coming quietly, then.",
    noLawyer: "‹ Never mind — I'll come quietly",
    lawyerTag: (fee, cut) => `${fee} coins · fine −${Math.round(cut * 100)}%`,
    bill: paid => `${paid > 0 ? `That's ${paid.toLocaleString("en-US")} coins` : "No coins? …We'll write that down"}, and a day's hold on your credit cards. Your debit card still works. We're not monsters.`,
    stay: "Crunch, crunch. …Bureau walls, sweetie. Very thick. Just a little while.",
    fooled: "The flower van lady squints at you… and goes back to her crossword.",
    badge: { id: "bureauMet", icon: "🕴️", name: "Met the Bureau", desc: "Get a knock on the door from the Bureau of Beeps" },
};
