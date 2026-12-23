// features/farm/lines.js — 🐐 KUGEL ACRES: everything anybody says (the game's voice: Farmer Yankel, an old man with
// opinions about everything; Lulu; the goose). Lines people SAY — bubbles and his dialogue, never a pop-up.
export const YANKEL = { name: "Farmer Yankel", emoji: "👨‍🌾", color: "#6d4c2f", colors: { Top: "#3f5f8a", Bottom: "#4a3b2a", Hair: "#e9e6df" } };

/** His hello when she walks up / stops in the lot (a bubble over him). */
export const HELLO = [
    "You're letting the flies in. There's no door. Still.",
    "Welcome to Kugel Acres. Don't lend the goats money.",
    "The cow is in a mood. The mood is 'cow'.",
    "Eggs are fresh. Opinions are fresher.",
    "You look like a person who's never met a donkey. Go. Meet one.",
];
/** By how long it's been (real days) since she came by: [min days, line]. The first that fits, from the top. */
export const GAP = [
    [30, "A MONTH. The goats held a meeting about you. It did not go your way."],
    [7, "A whole week! Shprintza asked about you. She didn't. But she LOOKED like she might."],
    [3, "Three days, four days — who's counting. Feivel. Feivel's counting."],
    [1, "Back already? Good. The chickens were starting to talk."],
];
export const FIRST = "First time? Rules: pet anybody. Feed's a coin. The goose is in charge of the pond, don't argue with her.";

/** What he thinks, by what's going on. Each: [when(c) → bool, lines]. c = { hour, night, rain, snow, hot, season, pet, hens, chicks, rest, erev } */
export const OPINIONS = [
    [c => c.rain, ["Rain. The ducks think they ordered it.", "My knee said rain at six this morning. My knee is never wrong. My knee has a better record than the radio.", "The hens are inside playing cards. I don't ask."]],
    [c => c.snow, ["Snow! The goats love it. The goats love everything they shouldn't.", "Shprintza steams like a cholent pot in this. Go look."]],
    [c => c.night, ["They're all in the barn. Go in, say good night. Quietly. Feivel snores and he's embarrassed about it.", "At night a farm is just a lot of breathing. I like it.", "Stars. You don't get those in Midwood. In Midwood you get a guy named Star."]],
    [c => c.erev, ["Friday. Everything here gets done by two. The cow doesn't know from Friday but she respects the hurry."]],
    [c => c.pet === "dog", ["That dog of yours wants to herd my sheep. My sheep have a union. Let him try.", "A dog! Mrs. Ganz — the goose — will have opinions. Stand back when she has them."]],
    [c => c.pet === "cat", ["Your cat and Ketzele looked at each other for a full minute. That's a war or a wedding, I can't tell."]],
    [c => c.pet === "parrot", ["A parrot. Don't teach it my opinions. I need them to be surprising."]],
    [c => c.chicks > 0, ["Your chick's growing. Give it a few days — real ones, not goat days. Goat days are shorter and worse.", "You don't have to come every day. They grow anyway. That's the whole secret of farming, don't tell anybody."]],
    [c => c.hens > 0, ["Your hens lay once a day. Not twice. I've asked them. They looked at me.", "Bring me the eggs, I pay fair. Not a lot. Fair."]],
    [c => c.season === "chanukah", ["Chanukah! The goats ate a box of candles last year. Unlit. I checked."]],
    [c => c.season === "purim", ["Purim. Feivel's costume is 'horse'. He's had it eleven years. Nobody's fooled."]],
    [c => c.season === "sukkos", ["I built the sukkah by the barn. The goats ate two walls. It's kosher, I asked. Barely."]],
    [c => c.season === "pesach", ["Before Pesach I clean the barn. The barn. Do you know what's IN a barn?"]],
    [c => c.hour < 9, ["Morning. Mr. Kukuriku started at four. FOUR. I own a rooster with no sense of occasion.", "You're up early. Farm early is different from city early. City early has coffee."]],
    [c => c.hour >= 12 && c.hour < 15, ["Midday. Everybody's chewing. Look around — everybody. Including me."]],
    [c => c.hour >= 17, ["Golden hour. Shprintza looks like a painting. A big painting. A mural."]],
    [() => true, [
        "People ask, why 'Kugel Acres'. My wife's kugel paid for the first cow. That's the whole story. It's a good story.",
        "A donkey is a horse that read the contract.",
        "Goats aren't stubborn. Goats have PRINCIPLES. Wrong ones.",
        "You want my opinion on the highway? Too fast. On the tractor? Too slow. I contain multitudes.",
        "The plots out back are resting. Dirt needs a vacation too. Come back, we'll talk about planting.",
        "Sheep are just clouds that gave up.",
        "The windmill hasn't pumped water since '94. I keep it for the look. You noticed it from the road, didn't you. See.",
    ]],
];

/** His lines at the stand. {n} eggs · {c} coins · {name} */
export const SHOP = {
    ask: "So. What'll it be?",
    sold: ["{n} eggs, {c} coins. Fair's fair.", "{n} eggs. {c} coins. Tell the hens I said thank you. Don't tell Dotty, she'll want a raise."],
    cap: "That's all the eggs I can move today. Keep the rest in the basket, they'll keep till tomorrow.",
    capPart: "I'll take {n} today — {c} coins. The rest tomorrow, I've only got so many customers and half of them are Feivel.",
    half: "{n} eggs, {c} coins. The last ones at two — Feivel takes those, his fridge is already full. Don't ask.",
    empty: "Your basket's empty. The nests are in your pen, behind the barn. I'm a farmer, not a magician.",
    rest: "Not today. Today nobody buys, nobody sells, the hens sit. Come after.",
    poor: "That's {c} coins and you've got lint. Come back, the animals aren't going anywhere. Well. The goats might.",
    full: "Your pen's full. Four's plenty. I started with four. Look what happened.",
    oneKid: "One goat is a pet. Two goats is a conspiracy. One.",
    chick: ["One chick. Her name's {name}. She'll be a hen in a few days and then she'll have opinions too.", "{name}. Good choice. She picked YOU, actually, I just carried her."],
    kid: ["A kid! {name}. Keep your sleeves short.", "{name}. He's in your pen already, eating the sign."],
    cat: ["Ketzele? She's been waiting for somebody. Take her — free. She came free, she leaves free. That's the cat economy.", "Take the cat. Don't thank me. Thank the mice, they're throwing a party."],
    catNo: "You've got a full house already. Ketzele stays with me. She says hi. She doesn't. But I do.",
    bye: ["Go. Pet something.", "Mind the goose."],
    penFree: "The pen behind the barn's empty. A chick's forty coins. It grows by itself, you just show up.",
};
/** Lulu's own lines (bubbles over her). */
export const LULU = {
    gotFeed: ["One handful. Okay. Who's hungry?", "They saw it. They ALL saw it.", "A coin for this? The goat had better say thank you."],
    feedGone: ["All gone! See? Empty. Stop looking at me.", "That's it. The restaurant is closed."],
    gotBrush: ["Got the brush. Big Shprintza, we have an appointment.", "One brush. One very large cow."],
    feed: ["OK OK OK — one at a time!", "I am SO popular right now.", "That tickles! Whose tongue is that?!"],
    noCoin: ["A coin. I need ONE coin. I have zero coins.", "The machine wants a coin. Fair."],
    brush: ["Who's a clean cow. YOU'RE a clean cow.", "This brush has seen things."],
    nibble: ["HEY. That's my SLEEVE.", "Excuse me?! I'm wearing that!", "…you're lucky you're cute."],
    scatter: ["Sorry! Sorry, chickens!", "I come in peace!!"],
    underHer: ["She let me! She looked away and let me.", "Three. Still warm. Thank you, Babka.", "She said something. I think it was \"bill me.\""],
    eggs: ["Still warm!", "Eggs! Actual eggs!", "Thank you, ladies."],
    noEggs: ["Nothing yet. Tomorrow.", "No eggs. No rush."],
    basketFull: ["My basket's full — Yankel first."],
    restEggs: ["Not today. They can wait — so can I."],
    night: ["Shh. Everybody's asleep."],
};
/** The goose and her dog (comedy, no harm). */
export const GOOSE = ["HONK! HONK!", "HONK. HONK. HONK.", "HSSSS — HONK!"];
/** What Lulu says now and then after a pat, by who she patted. */
export const PETTED = {
    cow: ["That is a LOT of head.", "She blinked at me. That's a yes."], donkey: ["Left ear. Got it.", "He's checking my pockets."],
    goat: ["He's standing on my foot.", "That was a headbutt. A friendly one. I think."], sheep: ["My hand's gone. It's in the wool."],
    chicken: ["She allowed it. Briefly."], rooster: ["ONE pat. He counted."], chick: ["It weighs NOTHING."], duck: ["Got bread? No? OK."],
    goose: ["Mixed signals from the goose."], cat: ["She flopped over. I've been chosen."],
};
export const DOG_TOLD = ["{dog} has been told. {dog} is thinking about what he did.", "{dog} retreats with dignity. Some dignity."];
export const SHEEP_HERDED = ["The sheep have formed a committee.", "Baa. (They're not impressed.)"];
/** One more line for the Mazel Trails driver (features/coach › L.ride), added only while the farm is switched on. */
export const COACH = "Shimon, to nobody: \"Kugel Acres on the right. The goats know this bus. They wave. I'm not joking.\"";
