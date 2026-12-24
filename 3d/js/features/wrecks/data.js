// features/wrecks/data.js — 🏚️ the switch, the numbers, what is wrong with a wreck, what can be put into it (roadmap 105, ci/earnown). PURE: Node
// imports it too. The people and their words are in people.js; the arithmetic in rules.js.

export const SWITCH = { on: true };
export const ID = "wrecks";
export const TOWNS = ["midwood", "lakewood"];

export const TUNE = {
    ask: [1500, 2900], round: 50,        // what a wreck costs (seeded by the door)
    next: 12600, first: 240, newDay: 3600, // s of play until the next house falls apart · the very first one · what a new played day takes off
    stays: 5,                             // played days nobody buys it → somebody's cousin does, and another one falls apart
    // the market gets tired of her: +1 a deal, −1 per `fade` s of play (a new played day counts as `fadeDay` of one). Sellers want more, buyers pay less
    hot: { fade: 25200, fadeDay: 0.3, ask: 0.05, offer: 0.045, floor: 0.6, wait: 0.35 },
    base: 0.76, quality: 1600, taste: 1450, noise: 0.03,
    haggle: { good: 1.06, plain: 1, bad: 0.93 },
    again: 0.95,                          // the same people at a second open house pay this × (they've seen it)
    getzel: 0.72,                         // cousin Fishel: this × what somebody without any taste would pay, cash, no questions
    // kept: what the realtor's book says it is worth, and how much more than an ordinary house's rent it brings (× quality)
    keep: { base: 0.76, quality: 1600, plus: 600, rent: 1.0 },
    // a cover-up: shown at the open house as `shown`; each visitor may find it; and after the sale it comes back
    cover: { find: 0.22, back: [1, 3], p: [0, 0.68, 0.9], pay: 0.24, court: 260, wait: 4 },
    bills: { free: 3, day: 30, lapse: 3, back: 0.33 },      // sitting on it: nothing for 3 played days, then this a day on THE BILLS · weeks behind → the City sells it
    sold: 4,                              // how many sold houses keep their new people (the older doors go back to homes)
};
/** What things cost while she works. */
export const COST = { dumpster: 45, polish: 90, plaster: 130, beam: 260, broom: 8, wire: 60, cover: 12, box: 35, board: 15, paint: 45 };

/** The jobs: how much each counts, and what each way of leaving it is worth to somebody ordinary (0…1). `hide`: what it looks like at the open house. */
export const JOBS = {
    junk: { w: 1, name: "The junk", icon: "🗑️" },
    carpet: { w: 1.3, name: "The carpet", icon: "🧶", ways: { shag: 0.35, layers: 0.3, paper: 0.4, rawwood: 0.55, wood: 1 } },
    wall: { w: 0.8, name: "The wall", icon: "🔨", ways: { walls: 0.75, open: 1, hole: 0, beam: 0.7, broom: 0.15 }, hide: { broom: 0.65 } },
    leak: { w: 1.5, name: "The leak", icon: "💧", ways: { drip: 0, painted: 0, dry: 1 }, hide: { painted: 0.85 } },
    lights: { w: 1, name: "The wires", icon: "💡", ways: { flicker: 0, steady: 1 } },
    tub: { w: 1.2, name: "The bathtub in the kitchen", icon: "🛁", ways: { tubin: 0.15, board: 0.5, tubout: 1 } },
    pigeon: { w: 1, name: "The pigeon", icon: "🐦", ways: { pigeon: 0.15, cousins: 0, lease: 0.65, box: 1 } },
};
export const ALWAYS = { paint: { w: 1.3, name: "The walls", icon: "🎨" }, things: { w: 1.2, name: "Something to sit on", icon: "🛋️" } };
/** How each job stands before she touches it. */
export const START = { carpet: "shag", wall: "walls", leak: "drip", lights: "flicker", tub: "tubin", pigeon: "pigeon" };
/** Which six of the seven a house has. */
export const KINDS = [
    { id: "museum", name: "the Carpet Museum", jobs: ["junk", "carpet", "wall", "leak", "lights", "pigeon"] },
    { id: "aquarium", name: "the Aquarium", jobs: ["junk", "tub", "leak", "lights", "carpet", "wall"] },
    { id: "arms", name: "the Pigeon Arms", jobs: ["junk", "pigeon", "carpet", "tub", "wall", "lights"] },
    { id: "bath", name: "Shirley's place", jobs: ["junk", "tub", "pigeon", "carpet", "leak", "lights"] },
];

/** Paint, a room each: [name, color, trim, tag]. */
export const COLORS = {
    butter: { name: "Butter, Slightly Worried", c: "#F6DE9C", tag: "soft" },
    eggplant: { name: "Eggplant at Midnight", c: "#4A3558", tag: "dark" },
    oat: { name: "Oat, Whispering", c: "#DCD0BA", tag: "quiet" },
    nothing: { name: "Nothing", c: "#F7F8F8", tag: "plain" },
    pond: { name: "Pond", c: "#8FBFB4", tag: "chat" },
    mustard: { name: "1962 Mustard", c: "#C99A2E", tag: "old" },
};
export const ROOMS = ["living", "bed", "kitchen"];
/** Five places, and what can stand there: { name, n (coins), tags }. */
export const THINGS = {
    sofa: { name: "Somewhere to sit", o: {
        plastic: { name: "A couch, still in plastic", n: 85, tags: ["soft", "old"] },
        chaise: { name: "A black velvet chaise", n: 140, tags: ["dark"] },
        library: { name: "A bench from a library", n: 70, tags: ["quiet", "old"] },
        slab: { name: "A white slab", n: 160, tags: ["plain"] },
        seats: { name: "Four chairs facing a door", n: 95, tags: ["doors"] },
        two: { name: "Two chairs that face each other", n: 80, tags: ["chat"] } } },
    pic: { name: "Something for the wall", o: {
        door: { name: "A door, hung as a picture", n: 40, tags: ["doors"] },
        dead: { name: "Somebody's ancestors", n: 75, tags: ["dark", "old"] },
        eggs: { name: "Egg cartons, painted", n: 20, tags: ["quiet"] },
        kitten: { name: "A kitten in needlepoint", n: 45, tags: ["soft", "chat"] },
        frame: { name: "A frame with nothing in it", n: 120, tags: ["plain"] } } },
    table: { name: "A table for the kitchen", o: {
        oil: { name: "A table with an oilcloth", n: 55, tags: ["soft", "chat"] },
        stone: { name: "A marble island", n: 190, tags: ["plain"] },
        one: { name: "A table for one", n: 50, tags: ["quiet"] },
        long: { name: "A long dark table, nobody at it", n: 120, tags: ["dark", "old"] },
        leaf: { name: "A door on four legs", n: 60, tags: ["doors"] } } },
    bed: { name: "A bed", o: {
        post: { name: "A four-poster with curtains", n: 180, tags: ["dark", "old"] },
        pillows: { name: "A bed with eleven pillows", n: 120, tags: ["soft"] },
        floor: { name: "A mattress, on purpose", n: 150, tags: ["plain"] },
        behind: { name: "A bed with a door for a headboard", n: 130, tags: ["doors"] },
        cot: { name: "A bed that doesn't creak", n: 110, tags: ["quiet"] },
        guest: { name: "A bed with a chair for a visitor", n: 100, tags: ["chat"] } } },
    lamp: { name: "A lamp", o: {
        candles: { name: "A candelabra, electric", n: 60, tags: ["dark"] },
        fringe: { name: "A lamp with fringe", n: 35, tags: ["soft", "old"] },
        tube: { name: "One bare tube", n: 65, tags: ["plain"] },
        moon: { name: "A small moon", n: 25, tags: ["quiet", "chat"] },
        porch: { name: "A porch light, for indoors", n: 45, tags: ["doors"] } } },
};
export const SLOTS = Object.keys(THINGS);
/** The junk: she carries it out piece by piece, or keeps it (two at most look like a choice; more looks like junk). tag: what a kept one is to somebody. */
export const JUNK = {
    door: { name: "a door that isn't from here", say: "It doesn't fit anything. It's just a door. It's a nice door.", tag: "doors" },
    portrait: { name: "a portrait that looks back", say: "He's looking at me. I moved. He's still looking at me.", tag: "dark" },
    goose: { name: "a lamp shaped like a goose", say: "It says HONK when you turn it on. It says HONK when you don't.", tag: "chat" },
    clock: { name: "a clock that stopped at ten past four", say: "It ticks. It doesn't move, but it ticks. That's a personality.", tag: "old" },
    papers: { name: "eleven years of newspapers", say: "Every front page says things are getting worse. They kept ALL of them." },
    tv: { name: "a TV with another TV on top of it", say: "The big one has sound. The small one has a picture. It's a marriage." },
    tire: { name: "one snow tire", say: "One. Not two. One.", },
    mattress: { name: "a mattress with a history", say: "I'm not going to describe it. I'm going to breathe through my scarf." },
    bags: { name: "a bag of bags", say: "It's a bag, full of bags. In one of the bags there's a bag." },
    exercise: { name: "an exercise bike with coats on it", say: "Nine coats. Nobody has ever sat on this." },
};
export const JUNK_N = 6, KEEP_OK = 2;

/** Law's charge, and the court's lines for it. */
export const CHARGE = "SELLING A SECRET (IN THE CEILING)";
export const COURT = [{ key: CHARGE, weight: 1,
    cop: ["It was painted over, your honor. The paint was dry. Nothing else was.", "The buyer sat under it with an umbrella. In the living room. He was reading."],
    lulu: ["I told them the house had CHARACTER!", "It didn't leak while I was looking at it! I stopped looking at it!"],
    arg: "my client disclosed the leak, your honor. In a very quiet voice. After the sale. To herself.",
    prosecutor: ["Exhibit A is the ceiling. It's in this bucket."],
    judge: ["The court owns a house. The court KNOWS that stain. Proceed."] }];
