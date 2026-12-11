// features/farm/herd-data.js — 🐐 the herd of Kugel Acres as DATA: who lives there, their picked names, where each one
// spends the day and which stall it sleeps in. The SAME herd for every player (seeded from the world seed, on the world
// clock — MULTIPLAYER.md way (a): 0 messages). The animals themselves are built + animated by ci/pets' kit
// (`features/pets/rig.js`): `species` below is that kit's species id — the farm adds its species to the kit as data.

/** yard: a key of data.js YARDS, or "pond" / "fence" (the barn cat's rail) / "bank" (the goose). stall: a STALLS id. */
export const HERD = [
    { id: "shprintza", species: "cow",     name: "Big Shprintza", yard: "cow",   stall: "cow",    big: true },
    { id: "feivel",    species: "donkey",  name: "Feivel",        yard: "cow",   stall: "donkey" },
    { id: "kneidel",   species: "goat",    name: "Kneidel",       yard: "sheep", stall: "goats",  climber: true },
    { id: "latke",     species: "goat",    name: "Latke",         yard: "sheep", stall: "goats",  climber: true },
    { id: "tzimmes",   species: "goat",    name: "Tzimmes",       yard: "sheep", stall: "goats",  kid: true },
    { id: "shayna",    species: "sheep",   name: "Shayna",        yard: "sheep", stall: "sheep" },
    { id: "pupik",     species: "sheep",   name: "Pupik",         yard: "sheep", stall: "sheep" },
    { id: "zissel",    species: "sheep",   name: "Zissel",        yard: "sheep", stall: "sheep2" },
    { id: "bubbeleh",  species: "sheep",   name: "Bubbeleh",      yard: "sheep", stall: "sheep2" },
    { id: "lokshen",   species: "chicken", name: "Lokshen",       yard: "chick", stall: "hens" },
    { id: "babka",     species: "chicken", name: "Babka",         yard: "chick", stall: "hens" },
    { id: "rugelach",  species: "chicken", name: "Rugelach",      yard: "chick", stall: "hens" },
    { id: "farfel",    species: "chicken", name: "Farfel",        yard: "chick", stall: "hens" },
    { id: "mandel",    species: "chicken", name: "Mandel",        yard: "chick", stall: "hens" },
    { id: "kukuriku",  species: "rooster", name: "Mr. Kukuriku",  yard: "chick", stall: "hens" },
    { id: "chick1",    species: "chick",   name: "a chick",       yard: "chick", stall: "hens", follows: "babka" },
    { id: "chick2",    species: "chick",   name: "a chick",       yard: "chick", stall: "hens", follows: "babka" },
    { id: "chick3",    species: "chick",   name: "a chick",       yard: "chick", stall: "hens", follows: "babka" },
    { id: "motke",     species: "duck",    name: "Motke",         yard: "pond" },
    { id: "zlata",     species: "duck",    name: "Zlata",         yard: "pond" },
    { id: "pinky",     species: "duck",    name: "Pinky",         yard: "pond" },
    { id: "ganz",      species: "goose",   name: "Mrs. Ganz",     yard: "bank" },
    { id: "ketzele",   species: "cat",     name: "Ketzele",       yard: "fence" },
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
