// features/chopper/data.js — 🚁 every number and every word of the helicopter (roadmap 102, ci/chopper; plan: 3d/docs/next/ci-chopper.md). No imports.
const Q = typeof location !== "undefined" ? new URLSearchParams(location.search).get("chopper") : null;
/** On for players; `?chopper=0` = off for this page. */
export const SWITCH = { on: Q !== "0" };

export const PRICE = { far: 260, round: 180 };          // (the coach is 12. That is the joke, and Hoch says it himself)
export const HOCH = { key: "npcMan", name: "Captain Hoch", colors: { Shirt: "#F5F5F5", Pants: "#1A237E" } };
export const CREW = { key: "npcMan", name: "Shimmy, ground crew", colors: { Shirt: "#FF7043", Pants: "#37474F" } };
export const PLACES = { midwood: "Midwood", lakewood: "Lakewood" };

/** The flight. Meters, seconds. */
export const FLY = {
    v: 68, vRound: 25, up: 5, down: 4.2,                 // cruise, "once around", how hard it speeds up / slows
    cruise: 54, swell: 8, round: 38,                      // height over the road, how much that breathes, height over the roofs
    lift: 7, hover: 9,                                    // straight up before it moves · straight above the pad at the end
    side: 35, vert: 18, stick: 17, stickY: 11,            // her hand on the stick: how far she can pull it aside / up / down, how fast
    spool: 3.4, liftT: 4.2, eyesAt: 14, wake: 900,        // blades up · off the roof · "close your eyes" from here on · where she opens them (m before the pad)
    low: 26, lowT: 15,                                    // Hoch hears the truth: down he goes, for so long
    held: 11, tip: 0.62,                                  // the stick is hers alone for so long · leaning over so far it goes wrong
};
/** Putting it down: she has the stick, the wind has opinions. */
export const LAND = { t: 9, wind: 1.5, push: 4.6, near: 1.35, pad: 4.3, max: 8.4 };
/** The wind off the blades. */
export const WASH = { r: 17, high: 17 };

export const L = {
    hot: "Captain Hoch",
    hello: ["Welcome to Hoch Air. I'm the captain. Sit. Stay low. Low is good.", "You want to go UP? On purpose? …Fine. It's a business.", "Hoch Air. Nobody has ever fallen out. One man got out early.", "Four years I have the lease on this building. I've never been on the second floor."],
    where: { far: to => `To ${to} · ${PRICE.far} coins`, round: `Once around and home · ${PRICE.round} coins`, why: "Why are you a pilot?", no: "Not now" },
    whyPilot: ["My mother wanted a doctor. I faint from blood. From heights I only scream. So.", "I answered an ad. It said \"see the world from above.\" I thought: a map store.", "I inherited it. My brother got the shoe store. Every night I dream about the shoe store."],
    bus: ["The bus is twelve coins. I take the bus.", "There's a bus, you know. It has a floor. The floor is on the road."],
    broke: "That's not enough for up. That's enough for a stool. I have a stool.",
    form: ["Sign here, here, and here where it says you never met me.", "Next of kin, shoe size, and do you scream. If you scream, do you scream WORDS.", "Name. Weight — don't tell me. Tell the helicopter."],
    climb: ["You go first. I'll follow your shoes. I don't look past shoes.", "Eleven steps. There are twenty-five. I tell myself eleven.", "Is there a rail? Tell me there's a rail. Don't tell me what the rail is FOR."],
    roof: ["Oh, that's high. That's much too high. Quick, into the helicopter.", "Don't point at things."],
    seat: ["Belt. Other belt. That's my belt.", "The doors are extra. I'll tell you when you need one. You'll know."],
    spool: ["Eyes closed. …Mine. You keep yours open, somebody has to."],
    lift: ["Are we up? Don't tell me.", "I'm going to describe my kitchen to you now. It's on the ground floor.", "We're still on the roof, right? Say we're on the roof."],
    luluUp: ["Everything is so SMALL. That's my whole life down there. I could cover it with one mitten.", "Oh! That's our roof! Ima's laundry is out!", "I can see the Avenue. I can see the END of the Avenue."],
    home: ["That's our house! Who left a shoe on the roof?", "There's Ima! She's waving! …She's pointing at my jacket."],
    ask: { q: "What's under us? And be nice about it.", a: ["A parking lot. A big, quiet one.", "The truth? Air. A LOT of air.", "Your mother. She's waving."] },
    lot: ["Good. I like a parking lot. A parking lot never did anything to anybody.", "How many spots? Free? In THIS town? You're lying. Keep lying."],
    truth: ["Then we'll go LOWER. We'll go down to where the air stops."],
    lower: ["Better. This is a height for a person. This is a ladder.", "Now I can smell the grass. I love grass. Grass is low."],
    mother: ["My mother?! Where — WHY DID YOU LET ME LOOK!", "She's in FLORIDA! …I OPENED MY EYES! I OPENED THEM!"],
    take: ["Take the stick a second. I need both hands for the ceiling.", "You hold it. I have to hold the helicopter."],
    leaning: ["You're LEANING! We're leaning! I can feel it in my kugel!", "The coffee is on the wall! Coffee doesn't GO on walls!"],
    tip: ["That was my lunch. That was my lunch going past the window that isn't there."],
    held: ["You have hands like my mother. She drove a bread truck.", "Steady! Who taught you steady? Marry a pharmacist, you'll do well."],
    jfk: ["That's JFK. Real planes. Those people have a FLOOR under them and a CART.", "The airport. They know me there. They asked me to stay over here."],
    farm: ["A cow. I heard a cow. If I can hear a cow we're low. I love that cow."],
    traffic: ["Look at that traffic. They're all sitting on a road, like kings.", "They'll be there before us, you know. By the time you find your shoe."],
    eyes: "CLOSE YOUR EYES TOO", eyesShort: "EYES", eyesLulu: "I'm just resting them.", woke: ["Wake up. No, YOU wake up. I'll stay like this.", "We're close. I smell a bakery. Is it a bakery or a tire place?"],
    land: { midwood: ["The roof. Don't miss the roof. If you miss the roof there's a street.", "Down. Down is my favorite direction. Gently."], lakewood: ["Shimmy has the paddles. When he does THIS it's left. Or it's ping-pong.", "There's a painted letter. Be on the letter."] },
    how: { touch: "Stick: hold it over the H", pad: "Left stick: hold it over the H", keys: "Arrow keys: hold it over the H" },
    howHold: { touch: "Stick: keep her level", pad: "Left stick: keep her level", keys: "Arrow keys: keep her level" },
    howFly: { touch: "Stick: fly · VIEW: look around", pad: "Left stick: fly · {camera} another view", keys: "Arrows: fly · C: another view" },
    perfect: ["On the letter! ON the letter! I'm putting it in a frame!", "You could have put down an egg like that. A raw one."],
    beside: ["We're down. We're next to it, but we're DOWN. I love you, asphalt.", "Close. The letter was over there. Doesn't matter. FLOOR."],
    pool: ["Why are my feet wet? WHY IS THE GROUND WET?", "We're in the pool. Whose pool is this? Nobody look at me."],
    laundry: ["What's on the windshield? Is that a sheet? Is it OVER? Am I a ghost?"],
    kiss: "Captain Hoch lies down on the ground and pats it.",
    shoe: ["My shoe! Where's my OTHER shoe?", "It blew my shoe off! It went THAT way!"], shoeHot: "Your shoe", shoeOn: ["There you are. You traveled.", "Found it. The bus is probably here already."],
    shoeBus: "The bus from Midwood just pulled in. The driver waved.", shoeKept: ["Both shoes! That never happens.", "Look at that. Two feet, two shoes."],
    crewHello: ["Lakewood International. Did you bring anything to declare? I collect ping-pong balls.", "I'm ground crew. I do the ground. Nobody ever thanks the ground."],
    crewTwo: "There are two helicopters and one Hoch. He goes between them on the bus.",
    shabbos: "HOCH AIR · CLOSED FOR SHABBOS. \"I look forward to it all week. Nobody goes up.\"", shut: "🔒 Hoch Air — closed for Shabbos",
    chased: "With THEM behind you? No. I'm scared of heights AND of sergeants.", storm: ["In THIS wind? I don't go up when it's nice.", "It's raining. Rain comes from up there. Think about that."],
    ima: ["Lulu, there is a HELICOPTER over the house. The chicken soup has waves in it.", "Mrs. Feldman's laundry is on our tree. She says it was you. I said my daughter takes the BUS."],
};
