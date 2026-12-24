// features/coney/data.js — every number, name and line of Coney Island's PLACE (roadmap 50, ci/coney). Parody names only: no
// real park, ride, brand or person (the neighbourhood's and its streets' names are the real ones).
//
// THE SWITCH: ON since 2026-12-22. `?coney=0` takes the place out for a page, `?coney=1` puts it in; a
// test page (?test) follows `&enable=…coney…`.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]coney=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bconey\b/.test(Q);

export const TOWN = "coney", NAME = "Coney Island";

/** The Q (ride.js): the stop in Midwood, how long the car ride is (s), when dozing off is offered. */
export const RIDE = {
    stop: "KINGS HWY", time: 34, dozeAfter: 9,
    label: "🚇 RIDE THE Q → CONEY ISLAND", homeLabel: "🚇 RIDE THE Q HOME", stayOn: "STAY ON → CONEY ISLAND", doze: "Close your eyes till we're there",
};
export const SAY = {
    moving: "We're moving! I'll get off when it stops. That's how trains work.",
    /** (the law right behind her: the Q isn't a way out, either way) */
    chased: "With THEM right behind me? They'd hold the doors. Lose them first, then the beach.",
    out: [
        { at: 0.06, who: "lulu", say: "To the LAST stop. I've always wondered what's past Kings Highway." },
        { at: 0.3, who: "rider", say: "You bring a sweater? You'll want a sweater." },
        { at: 0.66, who: "lulu", say: "THE OCEAN! It was at the end of the Q this whole time!" },
        { at: 0.86, who: "rider", say: "Hold on to your fries out there. The gulls work in teams." },
    ],
    back: [
        { at: 0.06, who: "lulu", say: "Bye, ocean. I have half of you in my shoes." },
        { at: 0.45, who: "rider", say: "Everybody goes home sandy. That's how you know it was good." },
        { at: 0.85, who: "lulu", say: "Kings Highway. Back to dry land." },
    ],
    arrive: ["Last stop! Everybody off! …That's me. I'm everybody.", "I can HEAR the ocean. And somebody selling onions."],
    home: ["I'm still sandy. Ima's going to notice.", "Home! I smell like onions and ocean."],
    stroll: ["If I lived here I'd be sandy ALL the time.", "Smells like salt and onions. My two favorites.", "That gull knows something.", "I could walk these boards all day. My shoes disagree."],
    strollCold: ["My nose is a popsicle. Worth it.", "Beach in December. Nobody can say I'm boring."],
    strollNight: ["All the little lights. Okay, that's pretty."],
    /** the cards over the windows */
    ads: [
        { lines: ["SAND IN YOUR COUCH?", "call Ima. she knows."], bg: "#FFF3D6", fg: "#C62828" },
        { lines: ["IF YOU SEE A SEAGULL", "say nothing. hide the bun."], bg: "#0D47A1", fg: "#FFFFFF" },
        { lines: ["LEARN TO WHISTLE", "in only nine lessons"], bg: "#FDD835", fg: "#1B1B1B" },
        { lines: ["LOST A GLOVE?", "so did everyone"], bg: "#2E7D32", fg: "#FFFFFF" },
        { lines: ["STAND CLEAR OF THE DOORS", "they have had a long day"], bg: "#C62828", fg: "#FFFFFF" },
        { lines: ["THE BOARDWALK", "it's a walk. on boards."], bg: "#ECEFF1", fg: "#0D47A1" },
    ],
};
export const SEA_SAY = {
    cold: ["COLD! Cold cold cold! The ocean is a REFRIGERATOR!", "My toes just resigned."],
    warm: ["Shoes off, toes in. Perfect.", "Okay, just my feet. JUST my feet."],
    far: ["That's far enough. I'm wearing my good skirt.", "A wave just told me to go home. Politely."],
};

/** 🌭 BUN INTENDED (stand.js): glatt kosher hot dogs on the boards. A sink: coins only go in. */
export const STAND = {
    name: "BUN INTENDED", sub: "glatt kosher franks · since a while ago", owner: "Frieda", open: [9, 23], early: "A note: \"Back at nine. So are the gulls.\"",
    menu: {
        frank: { name: "A frank with everything", price: 7, boost: "fed", mins: 25, bites: 4, gull: true },
        knish: { name: "A square knish", price: 5, boost: "fed", mins: 15, bites: 4, gull: true },
        hot: { name: "Hot cider", price: 4, boost: "coffee", mins: 6, bites: 3 },
        cold: { name: "Lemonade", price: 4, boost: "coffee", mins: 6, bites: 3 },
    },
    bite: 2.6,          // s between bites while she holds it
    hello: ["Next! That's you, pink shoes. What are we having?", "Hungry? Good. Skinny? Not on my boardwalk.", "I heard your stomach from the clock. Talk to me."],
    busy: ["Finish what's in your hand first, sweetheart. I'm not going anywhere."],
    serve: { frank: ["One with everything. If a gull asks, you never met me."], knish: ["Square. The way they're supposed to be. Careful, it's lava."], hot: ["Two hands. Blow on it. You're blue."], cold: ["Extra ice. It's free, it's ice."] },
    broke: ["You're short, sweetheart. Go find your purse, I'll find you a bun."],
    robbed: ["The gull? THAT gull? That's Shlomo. Here. On the house. He owes me forty buns.", "I saw everything. Take another. I'm putting it on his bill."],
    no: ["So stand there and smell it. Smelling's free."],
    lulu: { frank: ["Mustard, kraut, onions… I'd marry this hot dog."], knish: ["It IS lava. Worth it."], hot: ["I can feel my fingers again. Hi, fingers."], cold: ["Sour! Good sour!"] },
};
/** 🕊️ The gulls (gulls.js): how many, when one goes for her food, how close she may come. */
export const GULLS = {
    n: { low: 9, medium: 16, high: 22 }, swoop: [5, 11], shy: 2.6, win: 0.55,
    stole: ["HEY! That was MINE! I PAID for that!", "He didn't even say please!", "Robbed! In broad daylight! By a BIRD!"],
    missed: ["HA! Not today, bird!", "Jumped right over it. Who's hungry NOW?"],
};
/** People to know (life.js): the town engine's own people — ✋ to talk. */
export const PEOPLE = {
    fima: { name: "Fima", key: "town_local", colors: { Top: "#37474F" }, lines: [
        "Forty years I did the weather on the radio. Forty years, wrong. Today: sun. So take an umbrella.",
        "You see the ship? It's the same ship. It goes, it comes. Like my nephew.",
        "At sunset you go to the end of the pier. You sit. You don't talk. That's the whole advice.",
        "I sit on this bench every day since 1989. The bench and me, we have an understanding.",
    ] },
    murray: { name: "Captain Murray", key: "town_brooklyn", colors: { Top: "#1565C0" }, lines: [
        "I'm not a captain. I never had a boat. I had a hat.",
        "Caught a boot this morning. Left one. If the right one comes, I've got a pair.",
        "The trick to fishing is not needing the fish.",
    ], hat: "You know what I pulled up last week? A HAT. Brown. Old. Then a gull took it right off my hook, flew off to the rocks at the end of the beach. By the wheel side." },
    raya: { name: "Raya", key: "town_mom", colors: { Top: "#2E7D32" }, lines: [
        "I sweep the sand off the boards. The wind puts it back. We've both got jobs.",
        "People ask, isn't it sad, the beach in winter? No. In winter it's MINE.",
        "Twenty-two years. I found four wedding rings, one tooth, and a parrot. I gave everything back. The parrot didn't want to go.",
    ] },
    twins: { name: "The Zilber twins", key: "npcKid", colors: { Top: "#F9A825" }, lines: [
        "We're building the biggest castle in Brooklyn. We need SHELLS. Pretty ones. Not broken ones. He brings broken ones.",
        "There's shells all along the wet part. You just have to look DOWN. Grown-ups never look down.",
    ], more: "{n} shells! It needs {left} more. Then it's a REAL castle.", done: "It's DONE! We put you on the flag. You're the queen now. You have to wave." },
    oblonsky: { name: "Mr. Oblonsky", key: "town_agent", colors: { Tie: "#6A1B9A" }, lines: [
        "Every day I paint the same sea. Every day it's a different sea. I should charge it rent.",
        "Come back when the sun goes down. The light at noon is for accountants.",
        "Don't look at the painting. Look at THAT. The painting is just so I have an excuse.",
    ], sunset: "Don't move. Stand there. There! …You're in it now. Small, pink, next to the water. It needed that." },
};
export const SHELLS = { need: 12, found: ["A pink one!", "Oh, that's a good one.", "This one sounds like the ocean. The ocean's right there, but still."] };
export const HAT = { find: "A brown hat. Size… seven and a half. NO WAY.", bubbe: "WHERE did you find it?! Sixty-odd years! Zaidy is putting it on. Zaidy is not taking it off. Zaidy says come for supper." };
export const SUNSET = { at: "Nobody say anything. Just look at it.", after: "Okay. I needed that." };
/** What people on the benches say to each other as she goes by. */
export const OVERHEARD = {
    winter: ["Summer people don't know from this.", "It's not cold. It's REFRESHING.", "I'm wearing three sweaters. I'm fine. Four."],
    summer: ["You put cream on your nose? Put cream on your nose.", "In my day we had one towel. For the whole building."],
    any: ["That gull is looking at me.", "He proposed right by that clock. I said, buy me a knish first.", "You hear that? Nothing. Beautiful."],
    night: ["Look at the lights. Like somebody spilled a jewelry box."],
};
