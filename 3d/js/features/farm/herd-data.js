// features/farm/herd-data.js — 🐐 the herd of Kugel Acres as DATA: who lives there, their picked names, where each one
// spends the day and which stall it sleeps in. The SAME herd for every player (seeded from the world seed, on the world
// clock — MULTIPLAYER.md way (a): 0 messages). The animals themselves are built + animated by ci/pets' kit
// (ci/pets, the pets feature's rig): `species` below is that kit's species id — the farm adds its species to the kit as data.

/** yard: a key of data.js YARDS, or "pond" / "fence" (the barn cat's rail) / "bank" (the goose). stall: a STALLS id. */
export const HERD = [
    { id: "shprintza", species: "cow",     name: "Big Shprintza", yard: "cow",   stall: "cow",    big: true },
    { id: "feivel",    species: "donkey",  name: "Feivel",        yard: "cow",   stall: "donkey" },
    { id: "kneidel", look: "white",   species: "goat",    name: "Kneidel",       yard: "sheep", stall: "goats",  climber: true },
    { id: "latke", look: "brown",     species: "goat",    name: "Latke",         yard: "sheep", stall: "goats",  climber: true },
    { id: "tzimmes", look: "patch",   species: "goat",    name: "Tzimmes",       yard: "sheep", stall: "goats",  kid: true },
    { id: "shayna",    species: "sheep",   name: "Shayna",        yard: "sheep", stall: "sheep" },
    { id: "pupik",     species: "sheep",   name: "Pupik",         yard: "sheep", stall: "sheep" },
    { id: "zissel",    species: "sheep",   name: "Zissel",        yard: "sheep", stall: "sheep2" },
    { id: "bubbeleh",  species: "sheep",   name: "Bubbeleh",      yard: "sheep", stall: "sheep2" },
    { id: "lokshen", look: "white",   species: "chicken", name: "Lokshen",       yard: "chick", stall: "hens" },
    { id: "babka", look: "buff",     species: "chicken", name: "Babka",         yard: "chick", stall: "hens" },
    { id: "rugelach", look: "red",  species: "chicken", name: "Rugelach",      yard: "chick", stall: "hens" },
    { id: "farfel", look: "speck",    species: "chicken", name: "Farfel",        yard: "chick", stall: "hens" },
    { id: "mandel", look: "red",    species: "chicken", name: "Mandel",        yard: "chick", stall: "hens" },
    { id: "kukuriku",  species: "rooster", name: "Mr. Kukuriku",  yard: "chick", stall: "hens" },
    { id: "kichel",    species: "chicken", look: "speck", name: "Kichel",   yard: "chick", stall: "hens" },
    { id: "blintz",    species: "chicken", look: "white", name: "Blintz",   yard: "chick", stall: "hens" },
    { id: "kreplach",  species: "chicken", look: "buff",  name: "Kreplach", yard: "chick", stall: "hens" },
    { id: "chick1",    species: "chick",   name: "a chick",       yard: "chick", stall: "hens", follows: "babka" },
    { id: "chick2",    species: "chick",   name: "a chick",       yard: "chick", stall: "hens", follows: "babka" },
    { id: "chick3",    species: "chick",   name: "a chick",       yard: "chick", stall: "hens", follows: "babka" },
    { id: "chick4",    species: "chick",   name: "a chick",       yard: "chick", stall: "hens", follows: "kichel" },
    { id: "chick5",    species: "chick",   name: "a chick",       yard: "chick", stall: "hens", follows: "kichel" },
    // (in the barn by day too: the calf in her mother's stall, two old hens who run the aisle)
    { id: "kleineh",   species: "cow",     name: "Kleineh",       yard: "calf",  stall: "cow", calf: true },
    { id: "bobbe",     species: "chicken", look: "red",   name: "Bobbe Henne", yard: "aisle", stall: "hens" },
    { id: "tante",     species: "chicken", look: "white", name: "Tante Pesha", yard: "aisle", stall: "hens" },
    { id: "motke", look: "mallard",     species: "duck",    name: "Motke",         yard: "pond" },
    { id: "zlata", look: "white",     species: "duck",    name: "Zlata",         yard: "pond" },
    { id: "pinky", look: "brown",     species: "duck",    name: "Pinky",         yard: "pond" },
    { id: "ganz",      species: "goose",   name: "Mrs. Ganz",     yard: "bank" },
    { id: "ketzele", look: "tabby",   species: "cat",     name: "Ketzele",       yard: "fence" },
];
export const BY_ID = Object.fromEntries(HERD.map(a => [a.id, a]));

/** The six stall plates in the barn, in data.js STALLS order: the names painted on each. */
export const PLATES = [
    { top: "BIG SHPRINTZA", sub: "the cow. yes, all of her." },
    { top: "FEIVEL", sub: "donkey · has opinions too" },
    { top: "SHAYNA · PUPIK", sub: "sheep" },
    { top: "THE GOATS", sub: "Kneidel · Latke · Tzimmes" },
    { top: "THE HENS", sub: "+ Mr. Kukuriku, who thinks he's in charge" },
    { top: "ZISSEL · BUBBELEH", sub: "sheep" },
];

/** How each species lives: its walk (m/s), how long it stays put (s, seeded per animal), what it does standing, how far
 *  it wanders between stops (`step`), its ✋ size (`r`), what it SAYS when she pets it (`pet`: a bubble; `voice`: its sound — voices.js; what it DOES is the
 *  kit's "happy" clip) and how tall tall
 *  it stands (`tall`: where its bubble + hearts go). */
export const BEHAVE = {
    cow:     { speed: 0.7, period: [15, 24], step: 3.2, r: 1.5, idles: ["graze", "graze", "idle", "look"],
        pet: ["Mmmmmmmm.", "Moo.", "Mmmooo."], voice: "moo", tall: 2.0 },
    donkey:  { speed: 0.9, period: [11, 18], step: 4, r: 1.0, idles: ["idle", "graze", "look"],
        pet: ["Hee-haw.", "Hnnnf.", "HEEE-haw!"], voice: "bray", tall: 1.7 },
    goat:    { speed: 1.5, period: [6, 10], step: 6, r: 0.75, climbs: 0.4, nibbles: true, idles: ["look", "graze", "idle", "hop"],
        pet: ["Meh-eh-eh!", "Maaa.", "Meh."], voice: "meh", tall: 1.1 },
    sheep:   { speed: 1.0, period: [9, 15], step: 4, r: 0.85, flock: true, idles: ["graze", "graze", "idle", "sit"],
        pet: ["Baa.", "Baaaa.", "Baa?"], voice: "baa", tall: 1.2 },
    chicken: { speed: 1.2, period: [4, 7], step: 3, r: 0.4, scatter: true, shelter: true, idles: ["peck", "peck", "idle", "look"],
        pet: ["Bok?", "Bok bok.", "Buk-AWK."], voice: "cluck", tall: 0.7 },
    rooster: { speed: 1.2, period: [6, 10], step: 4, r: 0.45, scatter: true, shelter: true, idles: ["look", "peck", "look", "flap"],
        pet: ["Kukuriku!", "Buk.", "KUKURIKU!"], voice: "crow", tall: 0.8 },
    chick:   { speed: 1.5, period: [4, 7], step: 2, r: 0.25, scatter: true, shelter: true, idles: ["peck", "idle", "peck"],
        pet: ["Peep!", "Peep peep.", "Peep?"], voice: "peep", tall: 0.4 },
    duck:    { speed: 0.55, period: [8, 14], step: 4, r: 0.4, water: true, idles: ["swim", "swim", "idle", "peck"],
        pet: ["Quack.", "Quack quack."], voice: "quack", tall: 0.5 },
    goose:   { speed: 1.0, period: [10, 16], step: 3, r: 0.55, idles: ["look", "idle", "graze", "look"],
        pet: ["HONK.", "Hsss… honk."], voice: "honk", tall: 0.95 },
    cat:     { speed: 1.4, period: [28, 46], step: 0, r: 0.4, perch: true, shelter: true, idles: ["sit", "sleep", "look", "sit"],
        pet: ["Prrrrrr.", "Mrrp.", "Mew."], voice: "purr", tall: 0.6 },
};
/** Things standing in the yards (model-local circles the animals walk round): yard → [[x, z, r]…]. */
/** Where each yard's animals like to be: [x, z, radius] — by the gate / the feeder, where she stands and looks (4 stops
 *  in 5 are round it; the fifth anywhere in the yard). */
export const FOCUS = { sheep: [-25.5, -6, 7.5], chick: [17.6, -1.5, 3.6], cow: [36, -4, 6.5], pen: [32, -37.5, 3.6] };
export const OBST = {
    sheep: [[-40, -12, 2.2], [-38.7, -11.4, 1.4], [-31, -2, 1.4], [-44.5, 0.1, 1.6], [-25.8, -15.5, 1.5], [-34, -20.2, 2.4], [-22.7, 4.1, 1.7], [-47, -17, 1.2]],
    chick: [[22.5, -9.5, 2.9], [19.6, -9.5, 1.0], [17, 0, 0.45], [15.5, -7.5, 0.4]],
    calf: [], aisle: [[-0.3, -22.6, 1.6]],
    cow: [[50, -15, 1.6], [39.6, 5, 2.2], [46, -3, 1.3], [53.1, 3.8, 2.2]],
    pen: [],
};
/** Where a goat stands when it has climbed something: [x, z, the top's height]. */
export const TOPS = [[-40, -12, 1.15], [-31, -2, 0.92], [-44.5, 0.1, 1.2], [-25.85, -15.55, 1.1]];
/** The barn cat's places: [x, z, y]. The last is where she sleeps (the bales at the back of the barn). */
export const PERCH = [[-8.6, 9.5, 1.2], [-11.6, 13.7, 1.1], [17.5, 13.9, 2.0], [7.4, -3.2, 0], [0.3, -22.65, 1.16]];
/** The walk between a yard and the barn (model-local way points, from the yard's gate to the barn doors). */
export const WAY = {
    sheep: [[-20.2, -6], [-17.2, -6], [-17.2, 1.2], [0, 1.2], [0, -4.5]],
    chick: [[14.6, -2], [11.2, -2], [11.2, 1.2], [0, 1.2], [0, -4.5]],
    cow: [[31.8, -6], [28.5, -6], [28.5, 6.6], [0, 6.6], [0, -4.5]],
    fence: [[0, 6.6], [0, -4.5]],
    calf: [], aisle: [],
};

// the neighbours' pens (data.js › NEIGH): life at the FRONT — by the rail, the gate and the feed tray, where she looks in
import { NEIGH } from "./data.js";
NEIGH.pens.forEach(([x0, x1], i) => {
    const cx = (x0 + x1) / 2;
    FOCUS["nb" + i] = [cx + 0.5, NEIGH.z1 - 1.7, 1.5];
    OBST["nb" + i] = [[cx, NEIGH.z0 + 1.25, 1.25], [x1 - 1.25, NEIGH.z1 - 1.3, 0.5]];
});
