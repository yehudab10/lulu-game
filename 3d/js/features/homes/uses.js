// features/homes — 🔁 WHAT A THING IN A HOUSE CAN DO (roadmap 71 b; the owner 2026-12-20: "props can be improved as well with how
// usable they are"). DATA for features/usables' `uses` (no second system — usables/index.js › A THING WITH SEVERAL USES):
// each thing has 2–4 uses in turn, each its own gesture (core/people.js GESTURES), sound (usables SOUNDS), line and a small
// harmless effect — `fx` names one of house.js's (usables-house.js wires them): "noise" (louder: they hear), "hush" (quieter
// for a while), "distract" (they go and look), "light" (the room's lamp), "drink" / "snack" (a bite — never a heart).
// Nothing pays; ci/earn's one first go per THING is earn's. ✋ says the use it's on; a press does it and moves on.
//   state: the thing's motion state after the use (a hinge: 1 open, 0 shut) — friends see it (usables' party mask).

export const USES = {
    fridge: [
        { id: "open", label: "🧊 Open the fridge", gesture: "reach", state: 1, sound: "creak", lines: ["*opens the fridge* …the light comes on. Dramatic."], when: u => u.state === 0 },
        { id: "juice", label: "🧃 Take a juice box", gesture: "eat", sound: "squeak", lines: ["*slurp* …apple. The good kind. She leaves a coin? No. She leaves a THANK-YOU in her heart."], fx: "drink", when: u => u.state === 1 },
        { id: "magnets", label: "🧲 Rearrange the magnets", gesture: "place", sound: "click", lines: ["*moves the magnets* …now they spell \"HI LULU\". Bold.", "*rearranges* …the alphabet magnets now say \"KUGEL\". Better."], when: u => u.state === 1 },
        { id: "shut", label: "🧊 Close the fridge", gesture: "reach", state: 0, sound: "creak", when: u => u.state === 1 },
    ],
    oven: [
        { id: "open", label: "♨️ Open the oven", gesture: "reach", state: 1, sound: "creak", lines: ["*opens the oven* …a kugel. Mid-bake. She will NOT touch it. Probably."], when: u => u.state === 0 },
        { id: "sniff", label: "👃 Smell what's inside", gesture: "sniff", sound: "rustle", lines: ["*sniffs* …potato kugel, onions, a hint of Friday. Heaven.", "*sniff* …is that BABKA?"], when: u => u.state === 1 },
        { id: "shut", label: "♨️ Close the oven", gesture: "reach", state: 0, sound: "creak", when: u => u.state === 1 },
    ],
    tv: [
        { id: "on", label: "📺 Turn the TV on", gesture: "point", state: 1, sound: "tv", lines: ["*click* …a cooking show. A man is very angry at a soufflé."], when: u => u.state === 0 },
        { id: "channel", label: "📺 Change the channel", gesture: "point", state: 1, sound: "click", again: true, lines: ["*click* …the weather. Rain. Then more rain.", "*click* …a game show. Somebody won a BOAT.", "*click* …a nature show. A penguin falls over. Twice."], when: u => u.state === 1 },
        { id: "loud", label: "🔊 Turn it UP", gesture: "point", state: 2, sound: "tv", when: u => u.state === 1 },
        { id: "off", label: "📴 Turn it off", gesture: "point", state: 0, sound: "click", when: u => u.state > 0 },
    ],
    book: [
        { id: "flip", label: "📖 Flip through a book", gesture: "look", sound: "page", lines: ["*flips* …a cookbook. Every page says \"ADD MORE SALT\" in pen.", "*flips* …a mystery. The butler did it. She checked the end."] },
        { id: "tidy", label: "📚 Straighten the shelf", gesture: "place", sound: "page", lines: ["*straightens the books* …by colour. They'll never know. They'll KNOW."] },
        { id: "dust", label: "🪶 Blow the dust off the top", gesture: "blow", sound: "rustle", lines: ["*pfff* …a cloud of dust. A cough somewhere in the house. Oops."], fx: "noise" },
    ],
    toy: [
        { id: "squeeze", label: "🧸 Give it a squeeze", gesture: "squeeze", sound: "squeak", lines: ["*SQUEAK*"], fx: "noise" },
        { id: "tower", label: "🧱 Build a tiny tower", gesture: "place", sound: "click", lines: ["*stacks the blocks* …seven high. A personal best.", "*builds* …it's a castle. For the cat."] },
        { id: "hug", label: "🤗 Hug the teddy", gesture: "thanks", sound: "rustle", lines: ["*hugs the bear* …it smells like a nap.", "*hugs it* …she needed that. Don't tell anyone."] },
    ],
    plant: [
        { id: "water", label: "🪴 Water the plant", gesture: "give", sound: "water", lines: ["*waters it* …grow, little buddy."] },
        { id: "talk", label: "🗨️ Talk to the plant", gesture: "nod", sound: null, lines: ["\"You're doing GREAT.\" …the plant says nothing. Supportively.", "\"Between us? This family needs more sun.\""] },
        { id: "leaf", label: "🍂 Pick off a dead leaf", gesture: "reach", sound: "rustle", lines: ["*pick* …better. A spa day for a ficus."] },
    ],
    coat: [
        { id: "coat", label: "🧥 Try on a coat", gesture: "wear", sound: "rustle", lines: ["*tries on a coat* …it's a LOOK. A very big look."] },
        { id: "hat", label: "🎩 Try on a hat", gesture: "wear", sound: "rustle", lines: ["*puts on a hat* …dashing. Back on the hook it goes."] },
        { id: "pockets", label: "🔎 Check the pockets", gesture: "dig", sound: "rustle", lines: ["*the pockets* …a tissue, a receipt from 2019, one (1) raisin.", "*the pockets* …a shopping list: \"eggs, eggs, EGGS\"."] },
    ],
    drawer: [
        { id: "open", label: "✋ Open the drawer", gesture: "reach", state: 1, sound: "slide", lines: ["*opens the drawer* …batteries, rubber bands, one key to nothing."], when: u => u.state === 0 },
        { id: "spoons", label: "🥄 Count the spoons", gesture: "dig", sound: "click", lines: ["*counts* …thirty-one spoons. Six forks. Somebody's been LOSING forks.", "*rummages* …the takeout menus. All forty."], when: u => u.state === 1 },
        { id: "shut", label: "✋ Close the drawer", gesture: "reach", state: 0, sound: "slide", when: u => u.state === 1 },
    ],
    tap: [
        { id: "run", label: "🚰 Run the tap", gesture: "reach", sound: "water", lines: ["*the tap runs* …refreshing."], fx: "noise" },
        { id: "dish", label: "🧽 Wash a dish", gesture: "sweep", sound: "water", lines: ["*washes one plate* …she's a guest. A helpful one. Mostly.", "*scrubs* …a single dish, gleaming. The rest are not her problem."], fx: "noise" },
        { id: "drip", label: "💧 Fix the drip", gesture: "reach", sound: "click", lines: ["*tightens the tap* …the drip stops. Somewhere, a plumber loses a job."] },
    ],
    piano: [
        { id: "play", label: "🎹 Play a little", gesture: "reach", sound: "piano", lines: ["*plink plonk* …Chopsticks. Badly. With feeling."], fx: "noise" },
        { id: "scales", label: "🎼 Play the scales", gesture: "reach", sound: "piano", again: true, lines: ["*do re mi fa SO* …so loud. SO proud."], fx: "noise", noise: 1.6 },
        { id: "soft", label: "🤫 Play it softly", gesture: "reach", sound: "piano", lines: ["*the softest little tune* …even the cat stops to listen."], fx: "hush" },
    ],
    fish: [
        { id: "feed", label: "🐟 Feed the fish", gesture: "give", sound: "plop", lines: ["*a pinch of flakes* …four fish, one opinion: MORE."] },
        { id: "watch", label: "👀 Watch them swim", gesture: "look", sound: null, lines: ["*watches* …the orange one is clearly the boss.", "*watches* …calming. Very calming. Too calming. Focus, Lulu."] },
        { id: "tap", label: "🫧 Tap the glass", gesture: "point", sound: "click", lines: ["*tap tap* …everybody hides behind the castle. Sorry, fish."] },
    ],
    bird: [
        { id: "hello", label: "🐦 Say hello", gesture: "wave", sound: "squeak", lines: ["\"HELLO!\" …says the bird. LOUDLY. \"HELLO! HELLO!\""], fx: "noise" },
        { id: "seed", label: "🌻 Give it a seed", gesture: "give", sound: "click", lines: ["*a seed* …the budgie takes it like a tiny gentleman."] },
        { id: "bell", label: "🔔 Ring its little bell", gesture: "point", sound: "bell", lines: ["*ding* …the bird rings it back. Twice. They have a THING now."], fx: "noise" },
    ],
    train: [
        { id: "run", label: "🚂 Run the train", gesture: "point", sound: "jingle", lines: ["*toot toot* …round the lake, through the tunnel, past the tiny cows."], fx: "noise" },
        { id: "points", label: "🛤️ Switch the points", gesture: "reach", sound: "click", lines: ["*click* …now it goes to the mountain. Bold timetable change."] },
        { id: "stop", label: "⏹ Stop the train", gesture: "point", sound: "click", lines: ["*stops it at the station* …right on time. For once."] },
    ],
    computer: [
        { id: "wake", label: "💻 Wiggle the mouse", gesture: "reach", sound: "click", lines: ["*wiggle* …a password box. And a sticky note under the keyboard. She doesn't look. (She looks.) It says \"password\"."] },
        { id: "type", label: "⌨️ Type something", gesture: "reach", sound: "click", lines: ["*types* \"hi from lulu\" …and closes it. No harm done.", "*clackety-clack* …she plays one round of solitaire. Wins."] },
        { id: "unmute", label: "🔈 Unmute the call", gesture: "point", sound: "ring", lines: ["*unmutes* \"…and THAT's why the quarterly— who's that?\" *mutes it again FAST*"], fx: "noise", noise: 2.2 },
    ],
    toolbox: [
        { id: "look", label: "🧰 Look in the toolbox", gesture: "dig", sound: "rustle", lines: ["*opens it* …a wrench, a wrench, a smaller wrench, a sandwich.", "*rummages* …forty screws, none the same."] },
        { id: "tap", label: "🔨 Tap the hammer", gesture: "swing", sound: "click", lines: ["*tok tok* …she fixed nothing. Satisfying though."], fx: "noise" },
    ],
    globe: [
        { id: "spin", label: "🌍 Spin the globe", gesture: "swat", sound: "rustle", lines: ["*spins it* …the whole world, going round."] },
        { id: "stop", label: "👆 Stop it with a finger", gesture: "point", sound: "click", again: true, lines: ["*stops it* …Monsey. Of course.", "*stops it* …the middle of the Pacific. Somebody's going on a CRUISE.", "*stops it* …Jerusalem. A sign? A sign."] },
    ],
    guitar: [
        { id: "strum", label: "🎸 Strum it", gesture: "squeeze", sound: "piano", lines: ["*strum* …out of tune. In a cool way."], fx: "noise" },
        { id: "song", label: "🎶 Play a song", gesture: "squeeze", sound: "piano", lines: ["*strums three chords* …that's every song, technically."], fx: "noise", noise: 1.5 },
    ],
    lamp: null,
};
/** The pieces who-lives-here brings (dress.js PIECES `use`) → the usables kind + the noun. */
export const PIECE_USE = { piano: ["piano", "piano"], fish: ["squeak", "fish tank"], bird: ["squeak", "birdcage"], train: ["squeak", "train set"], computer: ["switch", "computer"],
    toolbox: ["squeak", "toolbox"], globe: ["squeak", "globe"], guitar: ["piano", "guitar"], recliner: ["sit", "recliner"] };
