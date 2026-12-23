// features/perks/data.js — every number and line of ✨ perks (the owner, 2026-12-04: "why he'd ever buy a house or get a
// room in a hotel and besides for bragging rights idk either"). Tune here; the code reads nothing else.
//
// A BOOST is a timed effect with a real use. Each one is wired through a hook another feature already has (index.js says
// which); none of them pays coins. Minutes are REAL minutes (the save keeps the end time — a reload doesn't reset it).

export const BOOSTS = {
    rested:  { emoji: "😴", name: "Rested", mins: 120, does: "the next crash costs no heart", short: "one crash forgiven" },
    fed:     { emoji: "🍽️", name: "Fed", mins: 45, does: "a lost heart comes back every minute (up to 2)", short: "hearts come back", heals: 2, every: 60 },
    coffee:  { emoji: "☕", name: "Coffee", mins: 8, does: "walks and runs 15% faster", short: "15% faster on foot", mul: 1.15 },
    charm:   { emoji: "😎", name: "Charm", mins: 15, does: "10% off anything she buys (up to 150 off)", short: "10% off in shops", pct: 0.10, cap: 150 },
    lowkey:  { emoji: "🕶️", name: "Low profile", mins: 20, does: "cops take longer to notice her", short: "cops notice slower", look: 0.6 },
    // (the one that isn't a treat — features/abroad gives it after a flight and wires the walk itself: foot bounds SLOW)
    // (ci/purpose: the food only a home of hers makes — features/purpose/kitchen.js cooks it + wires its two effects)
    homecooked: { emoji: "🍲", name: "Home cooked", mins: 180, does: "hearts come back (up to 3) + the next knock is forgiven, in the car or on foot", short: "hearts back + one knock forgiven" },
    jetlag:  { emoji: "🥱", name: "Jet lag", mins: 10, does: "walks a little slower (it wears off)", short: "a little slow", mul: 0.88 },
};
/** The weak versions (Ima's house): shorter. */
export const WEAK = { rested: 45, fed: 20 };

/** What a home of her own gives — the realtor says it in a few plain words where the choice is made. */
export const HOME_LINE = "Yours: 😴 a bed (rested), 🍽️ a free meal a day, 📦 a 12-slot stash, 🚓 a hide-out, 🚗 no towing out front, 🏘️ the locals' price (5% off) at this town's shops.";
/** 🏘️ The locals' price (ci/places2): in a town where she owns a home, this much off at every till (≤ cap a buy), on top
 *  of Charm — so a home in EACH town is worth having (+ a bed / fridge / stash / hide-out close by wherever she is). */
export const LOCAL = { pct: 0.05, cap: 20 };
/** Where a boost came from, in plain words (a boost's `from`; anything not here is shown as it is). */
export const FROM = {
    home: "your home", "Ima's": "Ima's house", hotel: "the hotel", darts: "darts at the bar", Boca: "Bubbe's in Boca",
    makolet: "the makolet", black: "Shmerel's van", pizza: "the pizza shop", bakery: "the bakery", jfk: "JFK duty-free", kitchen: "your own kitchen", simcha: "a family simcha",
};
export const STASH_MAX = 12;
/** Inside her own home with the cops after her: they give up unless one was this close (m) when she went in. */
export const HIDE_CLOSE = 7;

// ── the bar (The Thirsty Scholar) ──
export const BAR = {
    tip: 8,             // coins for one of Sol's tips
    tipsADay: 2,        // a real day
    round: 25,          // buy the room a round → 😎 Charm
    darts: { throws: 3, win: 100, speed: 1.7 },   // score ≥ win → a free round (Charm) once a real day
};
// ── JFK ──
export const JFK = {
    espresso: 6,        // ☕ duty-free
    aviators: 15,       // 🕶️
    layLow: 90,         // 🎫 a ticket out of town for a few days (heat cleared) — once a real day
};
/** The hotel (ci/hotel) by tier: how long Rested lasts (min) + whether breakfast (Fed) comes with it. */
export const STAY = { 1: { rested: 120, fed: true }, 2: { rested: 180, fed: true }, 3: { rested: 240, fed: true } };

export const L = {
    got: "{emoji} {name} — {short}",
    shrug: "😴 Rested — shrugged that one off!",
    healed: "🍽️ Fed — +1 ❤️",
    charmOff: "😎 Charm — {n} off!",
    localOff: "🏘️ Locals' price — {n} off!",
    bothOff: "😎🏘️ Charm + locals' price — {n} off!",
    // home
    bed: ["*flops onto the bed* Five minutes. FIVE. …Okay, two hours.", "My own bed. Nobody's snoring but me.", "A nap in my OWN house. This is what adulthood is for."],
    bedAgain: "I already slept. Any more and I'm a cat.",
    imaBed: ["My old bed! It still smells like middle school.", "Ima made the bed. With hospital corners. I'm going in."],
    goodnight: ["Goodnight, Dina. Goodnight, minivan.", "Shoes off. Phone down. …Phone up. Okay, phone down.", "If anybody calls, I moved to Ohio."],
    up: ["Five minutes, I said. It was not five minutes.", "I had a dream I found parking. On the first try."],
    upNight: ["Is it morning? No. That was one whole hour.", "I slept! It's still dark. Who's awake? Me. Hello."],
    meal: ["A real meal in my own kitchen! (I opened a can. Still counts.)", "Eggs, toast, a pickle. I'm basically a chef.", "Leftover kugel, eaten standing up. The way Bubbe intended."],
    mealDone: "I already ate. The fridge is judging me.",
    imaDinner: "🍽️ Ima's dinner — Fed",
    stash: "📦 Your stash",
    stashEmpty: "Nothing in here but a sock and a dream.",
    stashFull: "The stash is full — 12 things. That's a lot of kugel.",
    bagFull: "My bag's full — 3 things. Put something away first.",
    hid: ["*leans on the door* …and they drove right past. 🤫", "Home. Lights off. Cops? Never heard of her. 🤫"],
    hidNo: "He saw me go in. Hiding behind my OWN door doesn't count.",
    // bar
    tipNone: "That's all I got today, mamaleh. Come back tomorrow — the gossip refills overnight.",
    tipPoor: "Tips cost {n}. Information isn't free. (The seltzer is.)",
    roundPoor: "A round's {n}. You've got less. Sit, have a seltzer.",
    round: "🥂 A ROUND ON LULU! The whole bar loves her now.",
    darts: "🎯 Darts — 3 throws. Press ✋ when the dot's on the bullseye.",
    dartsWin: "🎯 {n} points! Sol: \"Next round's on the house.\"",
    dartsLose: "🎯 {n} points. The board's crooked. (It's not.)",
    dartsDone: "🎯 {n} points. (The free round's once a day — Sol remembers.)",
    // jfk
    dutyFree: "🛍️ Duty-free",
    layLowAsk: "🎫 A ticket out of town till this blows over? {n} coins. (Once a day.)",
    layLowDone: "I already left town today. Twice would look suspicious.",
    layLowAgain: "AGAIN? Twice in one day isn't a vacation, sweetie, it's a PATTERN. Same price. People remember a second trip.",
    layLowSpotted: "*at arrivals* Back from Boca AGAIN, Ms. Bruck? Twice in a day? …I know that face. The heat's still on you.",
    layLowCops: "Not with a cop RIGHT there!",
    layLowCard: "✈️ <b>LULU WAS AWAY</b><small>three days at Bubbe's in Boca · early-bird dinners · back on the red-eye · the cops forgot her face</small>",
    parking: "🅿️ Long-term parking — a car left here is never towed.",
    // phone
    pinTitle: "Boosts",
    none: "No boosts right now. Sleep in your own bed, eat at home, buy the bar a round…",
    home: "🏠 Take me home",
};
