// features/pets/store/data.js — 🐾 KVETCH & FETCH, THE PET STORE (ci/petstore). Every store-only number + line lives here.
//
// The owner (2026-12-11): "let's work on adding a pet store and system in place. Must be viewable for all players. Must be
// integrated nicely." A parody pet store with its OWN name + look (a floppy ear and a speech bubble — never a real mark) in
// each town, in a storefront that was papered COMING SOON. The ANIMALS, their prices, names and looks are the pet system's
// (features/pets/data.js + rig.js, ci/pets) — this file only says where things stand in the shop and what people say.
// Everything here is a coin SINK (golden rule 5): nothing in the store ever pays her.

export const ID = "petstore";

/** The fronts: the papered COMING SOON storefront nearest this local spot in each town (features/storefronts/assign.js
 *  marks it `reserved: "petstore"`; never a FOR LEASE front — those are for player shops). */
export const FRONTS = {
    midwood: { list: "avej", x: 23, z: 237, r: 9, sub: "pets · supplies · opinions" },
    lakewood: { list: "shops", x: 177, z: 144, r: 9, sub: "pets · supplies · now with parking" },
};
export const SIGN = ["KVETCH & FETCH", "pets · supplies · opinions"];
/** The look: a warm teal + cream + a coral ear (the logo: a dog's floppy ear inside a speech bubble). */
export const LOOK = { teal: "#1E8A8A", teal2: "#136B6B", cream: "#FFF4DF", coral: "#FF7A59", ink: "#2B3A3A", wood: "#C99B63", wood2: "#9A6F3F", glass: "#BFE8F2" };

export const TUNE = {
    hours: "0-4 9-20; 5 9-14; 6 20.5-23",     // (storefronts/hours.js format; Shabbos + Yom Tov: shut — it opens after it)
    near: 70,                                  // m — the window animals are drawn + moved only this close to the camera
    groom: 12, vet: 10,                        // coins: the wash · the check-up (small sinks; the pet system may price them)
    follow: { gap: 0.9, speed: 2.6 },          // the adopted pet at her heel in the room
    regular: { pct: 0.15, cap: 40 },           // 🤝 features/connect: the family price on ONE buy of supplies after she adopted (≤ cap coins off)
};

/** Which animals the shop keeps where: `sp` = a species id of the pet system (features/pets/data.js › SPECIES). One animal
 *  per LOOK stands in its pen (the look she picks on the card IS that animal); `more` = extra ones for company. */
export const PENS = [
    { id: "puppies", sp: "dog", more: 2, label: "Meet the puppies", title: "The puppies" },
    { id: "kittens", sp: "cat", more: 2, label: "Meet the kittens", title: "The kittens" },
    { id: "fish", sp: "goldfish", more: 11, label: "Look at the fish", title: "The goldfish" },
    { id: "birds", sp: "parrot", more: 0, label: "Say hi to the parrot", title: "The parrot" },
    { id: "rabbits", sp: "rabbit", more: 1, label: "Meet the rabbits", title: "The rabbits" },
    { id: "hamsters", sp: "hamster", more: 0, label: "Watch the hamster", title: "The hamster" },
    { id: "turtle", sp: "turtle", more: 0, label: "Visit the turtle", title: "The turtle" },
];
/** The two or three things a card says about an animal, as chips (from the species' own fields). */
export const CHIPS = {
    comes: { heel: "Walks with you", aloof: "Follows when it feels like it", shoulder: "Rides your shoulder", carry: "Fits in your pocket", home: "Stays home" },
    home: { bed: "Sleeps in a bed", perch: "Has a perch", hutch: "Lives in a hutch", wheel: "Runs all night", bowl: "Lives in a bowl", tank: "Sunbathes" },
    tricks: "Learns tricks",
};

export const L = {
    label: { open: "KVETCH & FETCH — WALK IN", closed: "KVETCH & FETCH: CLOSED · {when}" },
    shut: "CLOSED — everyone's asleep. The hamster is not. The hamster never is.",
    pin: "Pets, supplies, a wash and a check-up",
    clerk: "Tzippy",
    groomer: "Shaindy",
    vetName: "Dr. Katz",
    parrot: "Mr. Beaks",
    hi: [
        "Welcome to Kvetch & Fetch! Everybody here is a good boy. Except the parrot.",
        "Come in, come in! Don't tap the glass. The fish write reviews.",
        "Looking for a friend? I have forty. Thirty-nine if you take one.",
    ],
    bye: ["Bye! Send pictures! I'll show the fish.", "Take care of each other! That's the whole job."],
    nothing: ["Just looking? They're looking back, you know.", "Come again! The turtle will still be on the same rock."],
    adopted: [
        "Mazel tov! It's a… well, look at that face. It's yours.",
        "Oh, I'm not crying. It's the cedar chips.",
        "You two already look alike. That's how I know.",
    ],
    poor: "A little short. They'll wait — they have nowhere to be.",
    // Tzippy has an opinion about every kind of animal (by species id)
    opinion: {
        dog: ["A puppy loves you before it knows you. It's not picky. It's wonderful.", "A dog thinks you're a genius for opening a door."],
        cat: ["A kitten doesn't need you. It has DECIDED on you. That's different.", "A cat pays rent in judgement."],
        goldfish: ["Fish are the only pets that never ask where you were.", "A fish is a screensaver that eats."],
        parrot: ["A bird repeats everything. Think of it as a very small aunt.", "Birds know what you said. They're waiting for the right moment."],
        rabbit: ["A rabbit looks worried so you don't have to.", "Rabbits: all ears, no follow-through."],
        hamster: ["The hamster runs all night and gets nowhere. He says he's fine.", "A hamster is a pocket with opinions."],
        turtle: ["The turtle has been about to do something since Tuesday.", "A turtle is never late. Everyone else is early."],
        any: ["They're all my favorite. I tell each one separately."],
    },
    // the tie-in: Kugel Acres, the farm on the highway (ci/farm)
    farm: [
        "You want chicks? That's Kugel Acres, out on the highway. Farmer Yankel has a whole brooder of them.",
        "The barn cats at Kugel Acres think they're in management. Go see.",
    ],
    parrotSays: ["PARKING! PARKING!", "Cash only! CASH ONLY!", "Who's a good boy? NOT MENDEL.", "Don't tap the glass!", "Back in five! Back in five!", "It's a LOT of kugel!"],
    groom: {
        ask: "A wash and a fluff? {price} coins. They come out twice the size.",
        none: "Bring a friend with fur and I'll fluff them. You, I can only compliment.",
        done: ["Look at that. A cloud with legs.", "Fluffed. I'd say 'don't let them roll in anything' but we both know."],
        no: "This one doesn't do baths. This one IS a bath.",
    },
    vet: {
        ask: "A check-up? {price} coins. I listen, I look, I give a treat. To the pet.",
        none: "No patient today? Then you're my healthiest client.",
        done: [
            ["Heart: strong. Ears: listening only when they feel like it.", "Diagnosis: adored. Keep doing whatever you're doing."],
            ["Nose: cold. Tail: opinionated. Weight: perfect, don't let anyone's bubbe tell you otherwise.", "Prescription: one treat, two walks, zero worrying."],
            ["I looked in both ears. I could hear the ocean. That's normal for this model.", "Healthy as a horse. A small one. That lives indoors."],
        ],
    },
    hint: { name: "name", look: "look" },
    ima: "petstore:home",       // (the hook for the pet system's "Ima's reaction" — an event we emit when she walks out with a new pet)
};
