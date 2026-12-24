// features/outwork/data.js — 🧰 the switch, the numbers and every word of what she owns when it goes out to work (roadmap 105 B, ci/earnown). PURE: Node reads it too.
export const SWITCH = { on: true };
export const ID = "outwork";

export const TUNE = {
    // fair work, a go done perfectly (coins, over what it costs to run) · its minutes, from the first word to the coins, played and timed on the game's clock (scripts/tests3d/ownclock.js; the money table)
    fair: { boat: 190, sky: 240, film: 120, parade: 145 }, mins: { boat: 3.1, sky: 3.6, film: 2.2, parade: 2.4 },
    size: 0.1,                     // a longer ship holds more of them: this much more a size
    perCar: 14, cars: 10,          // the parade: more for every car after the third, a gentle slope to so many
    least: 0.2,                    // however it went, they pay for the time
    thin: 0.45,                    // the next one of the same kind soon after pays 1 / (1 + this × how many they remember): a gentle slope, so more is never less in all
    half: 7200, day: 0.45,         // s of play in which half of it is forgotten · what a new played day leaves of it
    wall: 30, wallBack: 0.65,      // the director moves a wall: what he pays for it (and less when he's here every week, too) · the share of it that goes to putting it back, in a place that isn't a wreck
};

export const L = {
    thin: { boat: ["Everybody who likes boats was on it yesterday.", "They want to know if it's a DIFFERENT boat."], sky: ["He told his whole shul. The other nervous ones are staying home. They're nervous."], film: ["We shot here last week, sweetheart. The audience knows that lamp."], parade: ["Two parades in one week. People came out to see what's wrong."] },
    paid: n => `+${n.toLocaleString("en-US")} 💰`,
};
/** 🛥️ */
export const BOAT = {
    row: "People ask me about your ship", hello: ["Every day somebody asks. For a party. I say, it's hers, she steers it herself. They say, is that SAFE? I say, it's three o'clock already, do you want it or not?"], ask: n => `They pay for the fuel, and about ${n} more if nobody goes home in the lifeboat.`, no: "‹ It's a ship, not a hall", again: "They're still talking about the last one. Some of them to each other.",
    how: {
        horn: { touch: "📯 HORN, for the picture", pad: "{honk} the horn, for the picture", keys: "H: the horn, for the picture" },
        soup: { touch: "Slowly! Let the stick go", pad: "Slowly! Let the left stick go", keys: "Slowly! Let go of ↑" },
        kneel: { touch: "Straight! Hold her still", pad: "Straight! Hold her still", keys: "Straight! Hold her still" },
        dance: { touch: "Rock it: left, right, left, right", pad: "Rock it: left, right, left, right", keys: "Rock it: ← → ← →" },
    },
    parties: [
        { id: "fifty", name: "The Flamenbaums' fiftieth", pitch: "Fifty years married. Forty-nine of them they're not speaking.", host: { name: "Mrs. Flamenbaum", emoji: "💃", key: "npcWoman", colors: { Top: "#8E24AA", Bottom: "#4A148C", Hair: "#CFD8DC" } }, hi: "Tell my husband it's a beautiful ship. He's right there. TELL him." },
        { id: "books", name: "The accountants' day out", pitch: "Eleven accountants. They brought their own chairs. They'll deduct you.", host: { name: "Mr. Pshat", emoji: "🧮", key: "npcMan", colors: { Top: "#90A4AE", Bottom: "#37474F", Hair: "#616161" } }, hi: "We're having fun. It says so on the schedule. From two until two-forty." },
        { id: "aunts", name: "Aunt Golda's seventieth, a surprise", pitch: "It's a surprise. She's ninety. That's the surprise.", host: { name: "Aunt Golda", emoji: "🎂", key: "npcWoman", colors: { Top: "#EC407A", Bottom: "#6A1B9A", Hair: "#ECEFF1" } }, hi: "Seventy! I've been seventy for twenty years. Where's the kugel? Is that the KUGEL or the anchor?" },
    ],
    horn: ["The HORN! Now! For the picture!", "Blow it! Blow the thing! Everybody look surprised!"], hornOk: ["AGAIN! No! Once is enough! My teeth!", "That's the picture! Everybody's hat came off!"], hornNo: ["We took the picture without it. We look like people on a boat."],
    slow: ["Slower! They're carrying the SOUP!", "SOUP! There's soup on the stairs! Slow down!"], slowOk: ["Not a drop. NOT A DROP. Who IS she?"], slowNo: ["The soup's on Uncle Mottel. He says it needs salt."],
    dance: ["The BAND! Rock it! Left, right, like a wedding!", "Dance, ship! DANCE! Left! Right!"], danceOk: ["The SHIP is dancing! It dances better than Mottel!"], danceNo: ["They danced without the ship. It was just walking, with music."],
    sick: ["I'm fine. I'm green because I LIKE green.", "Is it supposed to go up AND down?", "Somebody hold my hat. Somebody hold ME."], better: ["Oh. The horizon stopped. That's nice of it."],
    kneel: ["He's going to ask her! By the green lady! Hold it STILL!"], yes: ["She said YES! …It's the wrong sister. He turned around too fast. She's THRILLED."], sea: ["The ring! The RING! It's in the water! …We're engaged to the OCEAN."],
    end: { good: ["Best party we ever had. Nobody spoke to anybody and everybody was HAPPY."], fair: ["It was very nice. We'll walk home. Along the bottom, if we have to."], bad: ["I'm kissing this pier. Don't look at me. I'm kissing the PIER."] },
};
/** 🚁 */
export const SKY = {
    row: "Has anybody asked for a ride?", hello: ["There's a man. He's behind the bucket. He wants to go to Lakewood and he's afraid of everything on the way. He's worse than ME. I like him."], ask: n => `He'll pay the fuel and about ${n} more. If he gets out by himself.`, no: "‹ Tell him about the coach", yes: "I'll take him",
    man: { name: "Mr. Bibber", emoji: "😰", key: "npcMan", colors: { Shirt: "#FFF59D", Pants: "#6D4C41", Hair: "#8D6E63" } },
    up: "Is it on? Is it supposed to be ON?", worse: ["You did that on PURPOSE.", "That was a building. That was the TOP of a building.", "I've changed my mind. Can I change my mind? Is there a DOOR?"], calm: ["It's not so bad with one eye.", "I looked. For one second. There's a park. It's the size of a cookie."],
    again: ["He's back. He wants to do it with his eyes open this time. One eye.", "There's another one. His brother. It's in the family."], sits: "He's in it already. He's been in it since Tuesday.",
    low: "Lower! Can we go LOWER? I want to see people's HATS.", lowOk: "Hats! I see HATS! Hello, hats!", side: "Not over the road. To the SIDE. I'm a side person.", sideOk: "This is better. I don't know why it's better.", not: "Nobody listens to the man on the stool.",
    how: { low: { touch: "Stick up: the nose goes down", pad: "Left stick up: the nose goes down", keys: "↑: the nose goes down" }, side: { touch: "Stick: off to one side", pad: "Left stick: off to one side", keys: "← or →: off to one side" } },
    talk: [{ q: "Talk to me. About ANYTHING. Not birds.", a: [["What did you have for lunch?", "good", "Tuna. On rye. With the… yes. With the little pickle. …Go on. Ask me about supper."], ["We're very high up", "bad", "I KNOW where we are. I'm the one who's IN it."], ["Nice weather", "plain", "It's too close. The weather is too CLOSE."]] },
        { q: "What does that light mean? The red one. It's looking at me.", a: [["It means everything's fine", "plain", "It's RED. Fine is GREEN. Everybody knows that."], ["I've never seen that one before", "bad", "I'm going to sing now. I sing when it's over."], ["That's the reflection of your tie", "good", "…I'm wearing the red tie. My wife SAID the red tie. Tell nobody."]] }],
    end: { good: ["I FLEW. Did you see me? I flew it! You HELPED, but I flew it!"], fair: ["I'm down. I'm down and I'm wearing both shoes. Here. Take it. Take ALL of it."], bad: ["I'm walking back. …I know how far it is. I SAW how far it is."] },
};
/** 🎬 */
export const FILM = {
    scout: { name: "Perel, with a clipboard", emoji: "📋", color: "#00838F", key: "npcWoman", colors: { Top: "#00ACC1", Bottom: "#263238", Hair: "#4E342E" } }, director: { name: "Mr. Fellig", emoji: "🎬", color: "#37474F", key: "npcMan", colors: { Top: "#212121", Bottom: "#616161", Hair: "#BDBDBD" } },
    hi: "Is this YOURS? Don't move. Don't CLEAN. We're looking for a place exactly like this for one scene.", ask: n => `One scene, three takes. We pay about ${n}, and all you have to do is keep it quiet. How hard can that be? It's a HOUSE.`, yes: "Come in, wipe your feet", no: "‹ Not today", hello: "This is the house? It's PERFECT. It's terrible. We're making",
    rules: "It has to be quiet. If something makes a noise, you run and you STOP it, before he hears it. He hears everything. He hears SHOES.",
    scenes: [
        { name: "THE SOUP REMEMBERS", a: { key: "npcMan", colors: { Top: "#5D4037", Bottom: "#212121", Hair: "#212121" } }, b: { key: "npcWoman", colors: { Top: "#C62828", Bottom: "#212121", Hair: "#5D4037" } }, lines: ["You came back, Rivka. After eleven years. For the pot.", "It was never your pot, Mendel. It was your MOTHER'S pot.", "Then who, Rivka… who has been eating… the soup?"] },
        { name: "A HAT FOR TUESDAY", a: { key: "npcMan", colors: { Top: "#1565C0", Bottom: "#263238", Hair: "#616161" } }, b: { key: "npcMan", colors: { Top: "#ECEFF1", Bottom: "#37474F", Hair: "#212121" } }, lines: ["I wore this hat on Monday. And look what happened Monday.", "A man is not his hat, Shloime. A man is what he puts the hat ON.", "Take it off, Shloime. Take off… Monday."] },
    ],
    noises: { drip: ["plip. …PLIP.", "The tap. I've got it."], phone: ["RING! RING!", "Wrong number. It's always a wrong number."], clock: ["TICK. TOCK. TICK.", "Shh. You too."], neighbor: ["(through the wall) IS THAT CHICKEN?", "It's not chicken! Go to sleep!"], stomach: ["(grrrrROWWWL)", "That was me. That was ME. I had an apple."], fly: ["bzzzZZZzzz", "Out. The window. Go be in a different film."] },
    action: "And… ACTION!", cut: ["CUT! What was THAT? My ears are INSURED!", "CUT! I felt it! I was FEELING it, and then a PHONE!"], good: ["…Cut. Nobody breathe. That was CINEMA."],
    wall: { q: "One small thing. That wall. It's in my shot. Emotionally. Can I move it?", yes: n => `Move it · +${n} 💰`, no: "‹ It holds up a man", done: "I moved it. It's better. It's not a wall now, it's a QUESTION.", house: "I painted it black, then I un-painted it. You'll want to go over it. Here's the money for that too." },
    end: { good: ["We got it. All three. I'm sending you a poster. You're not on it. Your LAMP is on it."], fair: ["We'll fix it in the editing. We'll put music over it. A LOT of music."], bad: ["We'll call it a documentary."] },
};
/** 🎺 */
export const PARADE = {
    man: { name: "The Grand Marshal", emoji: "🎺", color: "#B71C1C", key: "npcMan", colors: { Top: "#C62828", Bottom: "#ECEFF1", Hair: "#ECEFF1" } }, hail: ["You! With the CARS! Do you own a tuba?"],
    hello: ["I have a band, I have a permit, I have four hundred little flags, and I have NOTHING to put behind the band. How many cars have you got?"], few: n => `${n === 1 ? "One car" : "Two cars"}. That's not a parade. That's ${n === 1 ? "traffic" : "an accident"}. Come back with three.`, ask: (c, n) => `${c} cars! It's a PARADE! The whole avenue, slowly. The city pays for the gas and about ${n} more, if you don't hit the tuba.`, luft: "One of them doesn't TOUCH the road. Tell it to march. Everybody marches.", yes: "Let's go", no: "‹ They're shy",
    reasons: ["THE ANNUAL PARADE FOR NO REASON", "HAPPY TUESDAY", "WELCOME BACK, WHOEVER YOU ARE"], candy: "CANDY", start: "Slowly. SLOWLY. There's a tuba.", nobody: "That was for the pigeons.", fin: "(they've stopped. it's over. nobody told them)",
    how: { touch: "Stick up: closer · down: brake · ✋ candy", pad: "Left stick: closer, brake · {interact} candy", keys: "↑ closer · ↓ brake · E: candy" }, stop: ["(the band stops. nobody knows why)", "(the tuba is tying his shoe)", "(a cat is crossing. the band salutes the cat)", "(the drummer has seen a friend)", "(somebody lost the music. it was upside down)"], far: ["Close it up! There's a man on a bicycle in your parade!", "You're so far back you're in YESTERDAY'S parade!"], bump: ["OW! My TUBA!", "That was a B flat! I was playing a C!"], sweet: ["Candy!", "Over here!", "I caught it with my HAT!"],
    end: { good: ["They cried! Grown men! They don't know what it was FOR and they cried!"], fair: ["A parade is a parade. We lost one flag and the tuba's a trombone now."], bad: ["Next year we do it with the cars in FRONT. Far in front."] },
};
