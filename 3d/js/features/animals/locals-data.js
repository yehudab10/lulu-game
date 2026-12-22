// features/animals/locals-data.js — ⑤ THE CITY'S OWN ANIMALS (roadmap 89): who they are, where and when, and every line of locals.js.
// Each one has a NAME, a habit and a use. Nobody owns them, nobody is hurt, nobody gets rich.
export const LOCALS = {
    near: 85, drop: 115,
    // 🦝 up on a trash can by a shop, from dusk to dawn. id = who he is in which town.
    raccoon: { from: 19, to: 6, towns: { midwood: "Nudelman", lakewood: "Fingerhut" }, crust: 3, odds: 0.75, tipR: 170, seenOdds: 0.35, racket: 70 },
    // 🐦 the pigeon who doesn't fly: his day is one walk, over and over: kerb, across, breakfast, kerb, back (s)
    pigeon: { from: 7, to: 19, towns: { midwood: "Ziskind" }, wait: 9, cross: 11, eat: 40, crumb: 2, full: 240, malka: 0.8 },
    // 🐈 the cat of the laundromat. Tuna on three different days, and she makes up her mind.
    stray: { towns: { midwood: "Perel" }, store: "ONE SOCK", tuna: 4, days: 3 },
    // 🐕 waits for the train every evening
    waiter: { from: 16.5, to: 20.5, towns: { midwood: "Shoko" }, every: 210, comes: 0.65, train: 120, walk: [45, 190], homeR: 2.2 },
    // 🎵 the alley cats: four of them, in a row, every night
    choir: { from: 21, to: 3, towns: { midwood: "The Kings Highway Four", lakewood: "The Clifton Four" }, n: 4, out: 2.6, line: [3.2, 5.5], racket: 60 },
};
export const LC_L = {
    raccoon: {
        stare: ["What.", "This is a private restaurant.", "You're not from Sanitation. …Are you?", "I saw you park. I didn't say anything. I'm just saying I saw."],
        hello: ["Lulu. I know your garbage. We should talk.", "Good evening. The bakery is a four tonight. Dry.", "I don't steal. I REVIEW."],
        // (true things: {name} is a real house of this town and what he says about it is so)
        secret: ["The {name}s. Shredded paper. Every night. Who shreds a MENU?", "The {name}s, on this street? Very clean garbage. TOO clean garbage.", "At the {name}s' they throw out one glove. Always one. Think about it."],
        empty: ["The {name}s: nothing in the can since Sunday. Nobody's home. I had to eat OUT.", "The {name}s went to the mother-in-law. Took the leftovers WITH them. Animals."],
        other: ["The {name}s threw out half a kugel. HALF. That's a marriage in trouble.", "The {name}s say they're on a diet. The can says seven-layer cake.", "The {name}s have a new coffee machine. The old one works. I have it now."],
        none: ["Quiet night. Everybody's eating their crusts. It's the economy."],
        wants: "Nothing's free. I have a family. I have a CAN.", crust: ["Pizza crust. From the good place. You may continue.", "Three coins of crust. I'm not proud. I'm hungry."],
        swapYes: ["{food}! From a HOUSE! Here, take this, I never use it.", "Home cooking. I'm not crying. Here. It was behind a bank."], swapNo: ["Your hands are full. Come back with a smaller life."],
        go: ["Say no more. Really. Say no more. I have ears everywhere.", "I'll do the whole block. Listen for the lids."],
        racket: ["MY CANS! Who's at the CANS?!", "Raccoon! It's the RACCOON!", "Not again. NOT AGAIN.", "Moishe! He's in the recycling! He's SORTING it!"],
        told: ["That girl was TALKING to him. I saw it. They shook on it."], her: ["I didn't say anything to anybody.", "We never met."],
        menu: ["🗑️ \"What's new on this block?\"", "🔁 Swap him something", "😈 \"Go say hello to some cans\"", "✖ Good night"],
    },
    pigeon: {
        kerb: ["(looks left)", "(looks right)", "(looks left again)"], cross: ["He's WALKING. Let him walk!", "He's got the light! …He IS the light.", "Twenty minutes to work, I'm behind a PIGEON."],
        crumb: ["Here, Ziskind. Don't tell the others.", "A crumb for the commuter."], coo: ["Coo.", "Coo. Coo.", "…coo?"], owes: ["He nodded. Did he nod?", "He looked at my car. Then at me. I think we have a deal."],
        full: ["He's watching his figure.", "He's had lunch. He pats his stomach. Sort of."], who: ["You know you have WINGS, right?", "He walks. Every day. Nobody knows why."],
        malka: { yes: ["There's a pigeon on my shoe. It's Ziskind. …Fine. FINE. For Ziskind.", "He's standing on the pad. He won't move. I have a break anyway."], no: ["Hello, Ziskind. No, Ziskind. She's double parked, Ziskind."] },
        menu: ["🥯 Give him a crumb", "👋 \"Why don't you fly?\"", "✖ Let him get to work"],
    },
    stray: {
        look: ["(looks at you. Looks away. Looks back.)", "…", "(blinks. Slowly. It's a lot, from her.)"], her: ["Hello, Perel. You're warm. Is that dryer lint?", "She lives at the laundromat. The laundromat works for her."],
        tuna: ["She ate it. She'd like you to know it was only fine.", "Tuna. She moved over. A LITTLE.", "She's purring. She'd deny it."], again: ["She's eaten. She's not a garbage can, she knows one."],
        follow: ["She's… coming with me? Perel? Are you coming with me?"], full: ["She'd come with you. She counted the pets at your house. She'll wait."],
        menu: ["🥫 Open a can of tuna", "🤚 Pet her. If she allows it", "✖ Let her sleep"],
    },
    waiter: {
        wait: ["He's looking at the stairs.", "Every train. EVERY train he stands up.", "Who are you waiting for? …Oh. OH."],
        train: ["Here comes one. Look at his tail."], comes: ["SHOKO! I'm here, I'm here! Who's my boy? Did you eat?", "Look who it is! Six hours in an office, and THIS is waiting for me!"],
        not: ["Not this one. …It's okay. There's another one.", "He sat down again. Oy, Shoko."], lead: ["You know the way? Okay. You lead.", "Home, Shoko. Show me."],
        door: ["Shoko! You came home by YOURSELF? …Oh, with a friend! Come, take. TAKE.", "He's working late and nobody told the DOG! Bless you. Here, it's hot, eat."], lost: ["He's waiting for you to catch up."],
        menu: ["🤚 Wait with him", "🏠 \"Come. I'll walk you home\"", "✖ Leave him to it"],
    },
    choir: {
        sing: ["Mrrrow-ow-OWWW", "Mee-YOWWW", "Rrrrow row row", "MAOOOW"], her: ["Mee-ow, meow, la la LAAA!", "And again! From the YOWL!", "♪ Oy oy oy, MEOWWW ♪"],
        shut: ["It's MIDNIGHT! I have WORK!", "The tall one is FLAT!", "Do you take REQUESTS? Request: STOP!"], love: ["Again! The slow one!", "My wife is crying. It's beautiful. It's terrible.", "Open the window, Moishe, they're doing the harmony!"],
        slipper: ["Somebody threw them a slipper. …It fits. It FITS her.", "They bowed. I saw it. They bowed."],
        label: { shut: "🎵 SING WITH THEM" },
    },
    racketIn: ["What's that NOISE outside?", "Is that the cans? Is somebody at our CANS?", "Those cats again! Moishe, close the window!"],
};
