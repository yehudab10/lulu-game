// features/pets/data.js — 🐾 PETS (roadmap 65, ci/pets; the owner, 2026-12-11: "let's work on adding a pet store and system in
// place. Must be viewable for all players. Must be integrated nicely."). Every name, number, price and line. The code reads
// nothing else. (How an animal LOOKS — proportions, colours, ears, tails — is `shapes.js`, read by `rig.js`.)
//
// TONE (not negotiable): care is LIGHT and kind. A pet never dies, never runs away, is never taken, never sold back. A
// neglected pet sulks and "Ima fed it". Nothing needs doing on Shabbos / Yom Tov. Never in Dina's mode. Nothing holy is a
// gag: where a pet can't come in, the joke is its patience at the door.
// MONEY (AGENTS golden rule 5): pets are a SINK — adoption, food, toys, things to wear. No coins ever come out of a pet
// (the one-time `ctx.earn.first` firsts aside).

/** THE SWITCH. `on`: the web (`?pets=1` / `?pets=0` for a page; a test page only with `&enable=…pets…`).
 *  `app`: THE iPHONE-APP BRAKE — false = inside the app pets do not exist at all (no pet, no 📱 row, nothing on the wire,
 *  no query turns them on), whatever `on` says. ON since 2026-12-13 — the owner: "Put it in the iOS app. Every feature
 *  should go to iOS automatically"; the Apple notes (store/RESUBMIT_18PLUS.md) describe pets, the shop and the farm. The
 *  pet store and the farm's pet parts ask `ctx.pets.on()`, so this one brake covers them too. */
export const SWITCH = { on: true, app: true };      // (the web since 2026-12-11, the iPhone app since 2026-12-13 — the owner's word)

export const TUNE = {
    cap: 4,            // pets she can own (ONE comes along; the rest stay home)
    moodMax: 100,
    moodStart: 70,
    moodDay: 14,       // mood lost per real day without food or attention (never on Shabbos / Yom Tov; never below `moodFloor`)
    moodFloor: 12,     // … it sulks down here; it never gets worse than sulking
    sulk: 30,          // below this it sulks (slow, head down, a trick refused with a look) and Ima says she fed it
    happy: 75,         // above this: the bouncy idle, the tail, the trick first time
    petGain: 6,        // ✋ pet it …
    petCap: 3,         // … counted this many times a real day (pet it all you like: the rest is just nice)
    playGain: 10,      // a round of fetch / a toy …
    playCap: 2,        // … counted this many times a real day
    imaFed: 28,        // "Ima fed it": a sulking pet is brought back up to this at the next day's start (a line, no coins)
    trickGapDays: 1,   // a new trick can be learnt once per this many REAL days …
    trickReps: 3,      // … after this many practice asks of the one it is learning (≤ 1 counted per 20 s)
    strangerPetGap: 8, // s between two heart puffs from the same visiting player (nothing paid, nothing to grief)
};

/** SPECIES. `comes`: how it comes along — "heel" (trots with her) · "aloof" (follows when it feels like it) ·
 *  "shoulder" (rides her shoulder) · "carry" (in her arm / her pocket) · "home" (stays home: a bowl, a tank).
 *  `home`: its thing at home. `tricks`: can it learn them. `car`: where it rides. `price` = adoption fee of its first look. */
export const SPECIES = {
    dog:      { id: "dog",      name: "Dog",      comes: "heel",     home: "bed",   tricks: true,  car: "seat",     looks: ["fluffy", "goofy", "sausage"] },
    cat:      { id: "cat",      name: "Cat",      comes: "aloof",    home: "bed",   tricks: false, car: "seat",     looks: ["tabby", "tuxedo"] },
    parrot:   { id: "parrot",   name: "Parrot",   comes: "shoulder", home: "perch", tricks: true,  car: "shoulder", looks: ["green"] },
    rabbit:   { id: "rabbit",   name: "Rabbit",   comes: "heel",     home: "hutch", tricks: false, car: "seat",     looks: ["lop"] },
    hamster:  { id: "hamster",  name: "Hamster",  comes: "home",     home: "wheel", tricks: false, car: "",         looks: ["golden"] },
    goldfish: { id: "goldfish", name: "Goldfish", comes: "home",     home: "bowl",  tricks: false, car: "",         looks: ["gold"] },
    turtle:   { id: "turtle",   name: "Turtle",   comes: "home",     home: "tank",  tricks: false, car: "",         looks: ["box"] },
};
/** THE FARM'S ANIMALS THAT CAN COME ALONG (roadmap 89, features/animals): never in the store, never in `SPECIES_ORDER`: a GUEST in
 *  the one pet slot (index.js › setGuest). "rope": walks beside her on a rope, stands instead of sitting, has a mind of its own. */
Object.assign(SPECIES, {
    goat:    { id: "goat",    name: "Goat",  comes: "rope", home: "farm", tricks: false, car: "seat", looks: ["white", "brown", "patch"] },
    goose:   { id: "goose",   name: "Goose", comes: "goose", home: "farm", tricks: false, car: "seat", looks: ["white"] },      // (no rope: she comes because she wants to)
});
// (the city's own: features/animals/locals.js draws them with the same body; nobody's pet, never on the wire)
Object.assign(SPECIES, {
    raccoon: { id: "raccoon", name: "Raccoon", comes: "aloof", home: "street", tricks: false, car: "", looks: [""] },
    pigeon:  { id: "pigeon",  name: "Pigeon",  comes: "aloof", home: "street", tricks: false, car: "", looks: [""] },
});
export const SPECIES_ORDER = ["dog", "cat", "parrot", "rabbit", "hamster", "goldfish", "turtle"];

/** LOOKS: `<species>.<look>` → what the shop card says + the adoption fee. The shape itself is shapes.js › same key. */
export const LOOKS = {
    "dog.fluffy":    { name: "Small and fluffy", price: 900 },
    "dog.goofy":     { name: "Big and goofy",    price: 1200 },
    "dog.sausage":   { name: "Long sausage",     price: 1000 },
    "cat.tabby":     { name: "Orange tabby",     price: 700 },
    "cat.tuxedo":    { name: "Tuxedo",           price: 800 },
    "parrot.green":  { name: "Green parrot",     price: 1500 },
    "rabbit.lop":    { name: "Lop-eared",        price: 450 },
    "hamster.golden": { name: "Golden hamster",  price: 150 },
    "goldfish.gold": { name: "Goldfish",         price: 60 },
    "turtle.box":    { name: "Box turtle",       price: 300 },
};

/** NAMES are PICKED (other players see them — no free text). One list per species; index = what goes over the wire. */
export const NAMES = {
    dog:      ["Kugel", "Cholent", "Shnitzel", "Babka", "Kishke", "Latke", "Gribenes", "Farfel", "Motek", "Shlumpy", "Reb Woof", "Tzimmes"],
    cat:      ["Lokshen", "Shmutz", "Rebbetzin", "Bissli", "Ketzele", "Schmaltz", "Pilpel", "Gefilte", "Shluffy", "Mittens Goldberg", "Perel"],
    parrot:   ["Chatzkel", "Yenta", "Pretzel", "Shayna", "Mr. Nu", "Kvetch", "Polly Esther", "Zeidy"],
    rabbit:   ["Kneidel", "Mandel", "Hopsalot", "Tzitzi", "Rugelach", "Bamba"],
    hamster:  ["Kichel", "Nosh", "Pupik", "Bagel", "Shpitz", "Knish"],
    goldfish: ["Gefilte", "Herring", "Lox", "Carp Diem", "Shabbos Fish", "Sushi (no)"],
    turtle:   ["Shlepper", "Zman", "Reb Slow", "Matzah", "Pekel", "Yavash"],
};

// (a guest's names: the farm's own, in farm/herd-data.js + the goats of her pen. Index = the wire: only ever ADD at the end)
Object.assign(NAMES, { goat: ["Kneidel", "Latke", "Tzimmes", "Shmendrik", "Bissel", "Nudnik", "Kvetch"], goose: ["Mrs. Ganz"] });
/** The wire's species letters: the store's seven, then the guests (only ever ADD at the end). */
export const WIRE_ORDER = SPECIES_ORDER.concat(["goat", "goose"]);

/** THINGS TO BUY (the pet store sells these; `ctx.pets.buy(id)` pays, `ctx.pets.give(id)` hands one over free).
 *  kind "food": a bag = `uses` feedings, each +`mood`. kind "toy": owned for good, opens a way to play.
 *  kind "wear": owned for good, ONE worn at a time per pet, everyone sees it. `for` = species that can use it. */
export const ITEMS = {
    // food (the everyday sink)
    kibble:    { id: "kibble",    kind: "food", name: "Kibble",          price: 30,  uses: 5, mood: 18, for: ["dog", "cat"] },
    treats:    { id: "treats",    kind: "food", name: "Heimishe treats", price: 45,  uses: 4, mood: 26, for: ["dog", "cat", "parrot", "rabbit"] },
    seeds:     { id: "seeds",     kind: "food", name: "Seeds",           price: 20,  uses: 5, mood: 18, for: ["parrot", "hamster"] },
    greens:    { id: "greens",    kind: "food", name: "Greens",          price: 20,  uses: 5, mood: 18, for: ["rabbit", "turtle", "hamster"] },
    flakes:    { id: "flakes",    kind: "food", name: "Fish flakes",     price: 15,  uses: 6, mood: 18, for: ["goldfish", "turtle"] },
    // toys
    ball:      { id: "ball",      kind: "toy",  name: "Tennis ball",     price: 60,  for: ["dog"] },
    mouse:     { id: "mouse",     kind: "toy",  name: "Felt mouse",      price: 50,  for: ["cat"] },
    bell:      { id: "bell",      kind: "toy",  name: "Little bell",     price: 50,  for: ["parrot"] },
    // things to wear (everyone sees them). `slot`: "neck" | "body"; `col` = its colour.
    collarRed: { id: "collarRed", kind: "wear", name: "Red collar",      price: 120, slot: "neck", shape: "collar",  col: "#D7263D", for: ["dog", "cat", "rabbit"] },
    collarBlue: { id: "collarBlue", kind: "wear", name: "Blue collar",   price: 120, slot: "neck", shape: "collar",  col: "#2E6FD9", for: ["dog", "cat", "rabbit"] },
    bandana:   { id: "bandana",   kind: "wear", name: "Bandana",         price: 180, slot: "neck", shape: "bandana", col: "#17A7B8", trim: "#FFFFFF", for: ["dog", "cat"] },
    bowtie:    { id: "bowtie",    kind: "wear", name: "Shabbos bow tie", price: 220, slot: "neck", shape: "bowtie",  col: "#C2185B", trim: "#FFD54F", for: ["dog", "cat", "parrot"] },
    sweater:   { id: "sweater",   kind: "wear", name: "Knitted sweater", price: 350, slot: "body", shape: "sweater", col: "#C2456B", for: ["dog", "cat"] },
    raincoat:  { id: "raincoat",  kind: "wear", name: "Yellow raincoat", price: 400, slot: "body", shape: "sweater", col: "#F6D21C", for: ["dog"] },
};
export const ITEM_ORDER = ["kibble", "treats", "seeds", "greens", "flakes", "ball", "mouse", "bell", "collarRed", "collarBlue", "bandana", "bowtie", "sweater", "raincoat"];

/** TRICKS, in the order they are learnt (one per `TUNE.trickGapDays` real days). `anim` = the rig's clip; each is an emote
 *  every player near her sees (one small event). A parrot's "tricks" are the lines it repeats. */
export const TRICKS = [
    { id: "sit",   name: "Sit",       anim: "sit",   for: ["dog"] },
    { id: "paw",   name: "Paw",       anim: "paw",   for: ["dog"] },
    { id: "roll",  name: "Roll over", anim: "roll",  for: ["dog"] },
    { id: "speak", name: "Speak",     anim: "speak", for: ["dog", "parrot"] },
];

/** ROOMS a pet comes INTO with her (interior ids; a prefix counts: "petstore…"). Everywhere else it WAITS by the door
 *  — the shul, a courtroom, the casino, the yeshiva, the hospital, city hall, the bank, food shops, somebody else's house…
 *  Nothing holy is ever a gag: the joke is the pet's patience. */
export const COMES = ["luluHome", "realestateHouse", "beach", "realty", "storefront", "playershop", "clothesShop", "phonestore", "ilRoom", "ilCouch", "ilHostel", "petstore", "pets", "farm"];
/** HER HOME (interior ids): a bed + a bowl by the door, and the pets that stayed home are really there. */
export const HOMES = ["luluHome", "realestateHouse"];

/** One-time firsts (ctx.earn.first — its own caps): the only coins that ever come from a pet. */
export const FIRSTS = { adopt: "Your first pet", trick: "Its first trick", fetch: "Your first game of fetch" };

/** THE WORLD NOTICES (lines people SAY in a bubble — never a pop-up; each at most once per `gap` seconds of play). */
export const WORLD = {
    kidGap: 110, kidR: 6.5,        // a kid near her asks to pet it
    crossGap: 260, crossR: 7,      // a neighbour makes room for a dog (affectionate: it is about the neighbour)
    greetGap: 45, greetR: 5,       // her dog and a street dog say hello
    parrotGap: 95,                 // the parrot repeats something it "heard"
    fetchDist: 5.5,                // m the ball flies (it lands inside the picture)
};
export const LINES = {
    kid: ["Can I pet him? Can I? Can I?", "Does he bite? My cousin's does.", "What's his NAME?", "Ma! MA! Look!", "He likes me. I can tell."],
    kidCat: ["A CAT! On a walk!", "Can I hold her?", "She looked at me!"],
    kidBird: ["It TALKS?!", "Make it say something!", "Is that a real parrot?"],
    cross: ["Oy. A dog. I'll just… walk over here.", "He's very nice, I'm sure. From over there.", "No no, you go first. Both of you.", "By us we had a goldfish. It was enough."],
    ima: ["I fed {name}. Somebody had to.", "{name} gave me a look this morning. I fed it.", "Nu, {name} ate. By me nobody goes hungry."],
    imaHappy: ["{name} is fine. Better than fine. Don't tell {name} I said so.", "That animal eats better than your father."],
    pet: ["♥", "♥ ♥", "♥"],
    sulk: ["…", "hmph."],
    parrot: ["Nu? NU?", "Shkoyach!", "Did you eat?", "Call your mother!", "Oy vey. OY VEY.", "It's a bargain!", "Not on the couch!", "Mazel tov!", "Again with the honking!", "Who's a good bird? ME."],
    wait: ["{name} waits here."],
};
/** Sounds per species (audio.js sfxFoley families; "" = silent). */
export const VOICE = { dog: "bark", cat: "squeak", parrot: "squeak", rabbit: "", hamster: "squeak", goldfish: "", turtle: "", goat: "", goose: "" };

/** WHERE THE PET CORNER IS in a home (room metres: [x, z, yaw]). Her family's house: the bed + the bowl just inside the front door (the first thing she
 *  sees coming home) and the console with the little ones beside them, on the right — the side Ima's bubble doesn't use. A house without a
 *  row here gets them along the door's wall. */
export const HOME_SPOTS = {
    luluHome: { console: [2.72, -0.75, -1.5708], bed: [2.3, 0.75, -0.9], bowl: [2.8, 1.45, 0], perch: [8.85, -0.9, -0.5], hutch: [5.1, 1.7, 0.4] },
};

/** How a pet "feels", in a word of its own (the 📱 row): species → { sulk, ok, happy }. */
export const MOODS = {
    dog:      { sulk: "moping by the door", ok: "content", happy: "tail going like mad" },
    cat:      { sulk: "ignoring you", ok: "tolerating you", happy: "purring" },
    parrot:   { sulk: "giving the silent treatment", ok: "chatty", happy: "showing off" },
    rabbit:   { sulk: "hiding", ok: "nibbling", happy: "doing zoomies" },
    hamster:  { sulk: "in its little house", ok: "busy", happy: "on the wheel" },
    goldfish: { sulk: "sulking by the plant", ok: "blowing bubbles", happy: "doing laps" },
    turtle:   { sulk: "in its shell", ok: "basking", happy: "on the move" },
};


// ── added by ci/petstore (the store's shelf; the pet system reads these rows like every other — nothing else changed) ──
// A BED FOR HOME: kind "toy" (owned for good, like every toy) with shape "bed" — the home part can show it by her door
// when she owns it. `col` = its colour.
ITEMS.bedPlush = { id: "bedPlush", kind: "toy", shape: "bed", name: "Plush bed", price: 250, col: "#7E57C2", for: ["dog", "cat", "rabbit"] };
ITEMS.bedRoyal = { id: "bedRoyal", kind: "toy", shape: "bed", name: "Royal bed (it has tassels)", price: 600, col: "#B8860B", for: ["dog", "cat"] };
// 🕹️ EARNED with tickets at Dovid & Bubbe's (features/arcade) — not in ITEM_ORDER: never sold, the prize counter gives them (ctx.pets.give)
ITEMS.arcadeBandana = { id: "arcadeBandana", kind: "wear", name: "Pixel bandana", price: 0, prize: true, slot: "neck", shape: "bandana", col: "#7C4DFF", trim: "#FFE14F", for: ["dog", "cat"] };
ITEMS.arcadeBowtie = { id: "arcadeBowtie", kind: "wear", name: "Joystick bow tie", price: 0, prize: true, slot: "neck", shape: "bowtie", col: "#E53935", trim: "#FFE14F", for: ["dog", "cat", "parrot"] };
ITEMS.arcadeCollar = { id: "arcadeCollar", kind: "wear", name: "Golden-ticket collar", price: 0, prize: true, slot: "neck", shape: "collar", col: "#E8B923", for: ["dog", "cat", "rabbit"] };
ITEMS.arcadeSweater = { id: "arcadeSweater", kind: "wear", name: "High-score sweater", price: 0, prize: true, slot: "body", shape: "sweater", col: "#00897B", for: ["dog", "cat"] };
// (stage 3: a seasonal prize — AFTER the others: the wire letters already out there never move)
ITEMS.arcadeScarf = { id: "arcadeScarf", kind: "wear", name: "Winter scarf", price: 0, prize: true, slot: "neck", shape: "bandana", col: "#FAFAFA", trim: "#E53935", for: ["dog", "cat"] };
// (the pet show's first prize: features/animals/show.js. LAST of the prize wear: the wire's letters never move)
ITEMS.showRosette = { id: "showRosette", kind: "wear", name: "First-place rosette", price: 0, prize: true, slot: "neck", shape: "rosette", col: "#2E6FD9", trim: "#FFD54F", for: ["dog", "cat", "rabbit", "parrot"] };
ITEM_ORDER.push("bedPlush", "bedRoyal");

/** HOW BIG A PET IS IN THE WORLD (× the kit's own size; key = species or species.look). She is a cartoon with a big head —
 *  her pets are cartoon-sized too, so they read at the walking camera: a dog to about mid-thigh, a cat / a rabbit to her
 *  knee. Used wherever a pet stands in the world (with her, at home, other players' pets): `ctx.pets.sizeOf(species, look)`.
 *  The pet store's pens / podium should ask the same number. The stay-home little ones are sized by their cage / bowl / tank. */
export const SIZE = { "dog.fluffy": 1.6, "dog.goofy": 1.08, "dog.sausage": 1.6, cat: 1.55, rabbit: 2.1, parrot: 1.25, hamster: 1, goldfish: 1, turtle: 1,
    raccoon: 1.9, pigeon: 1.9, goat: 1.28, "goat.patch": 0.92, goose: 1.5 };
export const BALL_R = 0.17;        // m: the fetch ball (reads at 10 m)
