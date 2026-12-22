// features/animals/show-data.js — 🏆 THE PET SHOW (roadmap 89 ⑤): every number and line. The hall behind Kvetch & Fetch. Any animal of hers may enter; without one she
// borrows Tzippy's own turtle, who hates shows. Three silly rounds, three judges with opinions, three rivals who have been here before.
// A ribbon and a rosette (never coins, no betting). Cheating helps, and sometimes it squeaks.
export const SHOW = {
    fee: 10, open: 9, shut: 21, rounds: 3,
    walk: { pulls: 5, first: 2.6, gap: [2.0, 3.3], react: 1.05, speed: 1.35, r: 2.35 },      // s: how long the "!" stands over its head
    alike: { poses: 6, show: 1.7, faster: 0.13 },
    still: { secs: 13, lures: 5 },
    rival: { base: 0.46, rise: 0.24, learn: 0.86, spread: 0.62 },      // how good the others are: they watch her win and practise (never past base + rise)
    kugel: { cost: 25, seen: 0.3, again: 0.15, back: 4 },             // a slice for Judge Heshy: his cards are tens … unless Mrs. Pfeffer sees crumbs; each one within `back` real days is likelier seen
    squeak: { out: 0.34, off: 0.38, days: 3 },                        // the toy in her sleeve: how often it goes off in front of a judge, what it takes off the others in the walk; how long they remember
};
/** The judges and what they love (which round · what kind of animal). */
export const JUDGES = [
    { id: "pfeffer", name: "Mrs. Pfeffer", key: "npcWoman", colors: { Top: "#5E3A6B", Bottom: "#2E2238" }, loves: "still", likes: ["cat", "rabbit", "turtle"], sharp: 0.9 },
    { id: "heshy", name: "Cousin Heshy", key: "npcMan", colors: { Shirt: "#E8A33D", Pants: "#4A3A2A" }, loves: "excuse", likes: ["dog", "goat", "parrot"], sharp: 0.7 },
    { id: "katz", name: "Dr. Katz", key: "npcMan", colors: { Shirt: "#FFFFFF", Pants: "#455A64" }, loves: "walk", likes: ["goose", "parrot", "dog"], sharp: 1 },
];
export const RIVALS = [
    { id: "fifi", who: "Mrs. Rothbaum", key: "npcWoman", colors: { Top: "#C2185B", Bottom: "#3A1020" }, pet: "Fifi Esther", sp: "dog", look: "fluffy", good: "alike", say: ["Fifi has her own hairdresser. I share him.", "She's a champion. Her mother was a champion. I was not a champion."] },
    { id: "express", who: "Mendel", key: "npcMan", colors: { Shirt: "#3E7CB1", Pants: "#2B2B33" }, pet: "Express", sp: "turtle", look: "box", scale: 3.2, good: "still", say: ["He's still finishing the walk from LAST show.", "Doing nothing is his best event. We train every day. By not."] },
    { id: "prof", who: "Zalmen", key: "npcMan", colors: { Shirt: "#5B8C5A", Pants: "#4A5A7A", Hat: "#C9A35A" }, pet: "The Professor", sp: "chicken", look: "speck", scale: 1.5, good: "excuse", say: ["My uncle doesn't know she's here. She laid on the bus.", "She can count to one."] },
    { id: "lox", who: "Shaindy", key: "npcWoman", colors: { Top: "#FF7A59", Bottom: "#37474F" }, pet: "Mr. Lox", sp: "cat", look: "white", good: "alike", say: ["I groomed him myself. I need a doctor.", "He doesn't come when you call. He comes when you give UP."] },
];
export const SL = {
    door: "🏆 The pet show (in the back)", shut: ["The show's from nine to nine. The animals have a union.", "Closed. The judges went home to be judged."],
    hello: ["Name, animal, ten coins. In that order. The ten coins first, actually.", "Entries? We have a poodle, a turtle, a chicken and a scandal. There's room."],
    noPet: "No animal? Take Shmulik. He's my turtle. He hates this. Don't take it personally.",
    menu: ["🏆 Enter {name} ({fee})", "🍰 A slice of kugel for Judge Heshy ({kugel})", "🧦 Put a squeaky toy in my sleeve", "👀 Just looking"], poor: "Ten coins, sweetheart. The ribbon isn't free. The ribbon is the most expensive thing here.",
    kugel: ["For me? I'm a JUDGE. I can't be— is that potato?", "This never happened. It's still warm. It never happened."], squeak: ["(squeak) …Nothing. I didn't hear anything. Did you hear anything?", "It fits. Don't bend that arm."], both: "One crime at a time.",
    shame: ["You. The sleeve lady. Roll them UP.", "I remember you. I remember your KUGEL."],
    round: { walk: ["THE WALK", "Once around, like a mensch. When something catches its eye: pull."], alike: ["WHO LOOKS LIKE WHOM", "It makes a face. You make the same face."], still: ["DOING NOTHING", "Thirteen seconds of nothing. Whatever you see: do NOT press."], excuse: ["THE BEST EXCUSE", "Something happened on the good carpet. Explain."] },
    lure: { walk: ["🌭", "🎾", "🦋", "🧀", "🐈", "🥯"], pull: "PULL!", good: ["Good.", "Back here.", "Nice try."], miss: ["…and it's gone.", "It ATE that.", "Come BACK."], early: "It was only walking." },
    face: { L: "LOOK LEFT", U: "NOSE UP", R: "LOOK RIGHT" }, same: ["Twins!", "Which one's which?", "It's uncanny."], other: ["That's the other face.", "You look like YOU."],
    temptation: ["PRESS ✋ TO WIN!", "FREE HERRING! PRESS NOW!", "Is this button working? Try it!", "Your shoe is open. PRESS ✋", "PRESS ✋ to not press ✋", "Everybody else pressed.", "🧀🧀🧀 PRESS 🧀🧀🧀", "Last chance! (press)"], held: "Nothing happened. Beautifully.", moved: ["You MOVED. It moved. Everybody moved.", "We had eleven seconds of nothing. ELEVEN."],
    // what happened · three excuses: [text, the judge who loves it, how good it is with the others 0…1]
    excuse: [
        ["There's a puddle on the good carpet.", ["It's a map of New Jersey.", "katz", 0.6], ["That was there when we came in.", "pfeffer", 0.45], ["He's nervous. I'm nervous. YOU made him nervous.", "heshy", 0.7]],
        ["Somebody ate the prize table's rugelach.", ["Quality control. You're welcome.", "heshy", 0.65], ["He was protecting it. From other people.", "katz", 0.6], ["We're terribly sorry. All but one were stale.", "pfeffer", 0.75]],
        ["Your animal is sitting in Mrs. Pfeffer's chair.", ["It's the best chair. It has taste.", "pfeffer", 0.7], ["Warming it up for you.", "heshy", 0.65], ["Medical reasons. The spine.", "katz", 0.6]],
        ["Fifi Esther's bow is missing. Your animal is chewing.", ["That's gum.", "heshy", 0.55], ["Fibre. For the digestion.", "katz", 0.65], ["We found it. We're returning it. Slowly.", "pfeffer", 0.7]],
        ["It just said something very rude to the turtle.", ["It was a compliment, where it comes from.", "heshy", 0.7], ["The turtle started it. An hour ago.", "katz", 0.65], ["We don't talk like that at home. We SHOUT like that.", "pfeffer", 0.6]],
    ],
    judge: { hi: ["Ten! TEN! I'm not crying.", "Now THAT is an animal.", "I'd marry it."], mid: ["It was fine. Fine is a word.", "I've seen worse. Today.", "A solid effort by one of you."], lo: ["No.", "My coat has more talent.", "I'm deducting a point from MYSELF."], bribed: ["Ten. It's a ten. Why is everybody looking at me? Ten."] },
    crumbs: ["Heshy. There is KUGEL on your ballot.", "Heshy's vote is out. Heshy is out. Heshy, give me the plate."], sleeve: ["(SQUEAK.) …What was that. What WAS that.", "Madam, your arm is squeaking."], dq: "Disqualified! For squeaking!",
    goat: "The goat ate the score sheet. …Fine. We'll do it by clapping.",
    win: ["First place! {pet}! And also Lulu, a little!", "{pet} wins! There's a rosette! Don't let it eat the rosette!"], second: ["Second. It's an honor. That's what we tell the seconds."], last: ["Participation! You participated! Nobody can take that away!", "Not today. {pet} doesn't mind. {pet} doesn't know."],
    fans: ["Isn't that {pet}? From the SHOW?", "That's the winner! Moishe, the winner is on our STREET!", "I voted for you! They don't let us vote. But I voted."],
    news: { win: "Lulu's {pet} took first place at Kvetch & Fetch. Second place is demanding a recount and a biscuit.", cheat: "Squeaking was heard from a contestant's sleeve at the pet show. The contestant blames the sleeve." },
};
