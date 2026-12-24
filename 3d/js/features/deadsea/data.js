// features/deadsea/data.js — every number and line of 🧂 THE DEAD SEA (roadmap 111 · 12, ci/il-sea; plan 3d/docs/next/ISRAEL2.md).
// An invented beach. No border, no map, no real brand or person. Full swim dress, in and out of the water, always.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]deadsea=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\b(deadsea|all)\b/.test(Q) || /[?&]town=deadsea\b/.test(Q);
export const TOWN = "deadsea", NAME = "Ein Kvetch";
export const ON_CARD = "the sherut · all the way down";

/** 🌊 THE FLOAT (float.js › step, pure). Metres, seconds, radians. */
export const FLOAT = {
    slope: 0.115, lift: 0.52,                     // how fast it gets deep; the depth at which the water takes her
    paddle: 1.5, fast: 2.3, drag: 0.85,           // m/s² the hands make, with the run button; how the water slows her
    turn: 2.6, turnDrag: 2.4,                     // toes toward the stick
    lie: 1.30, tiltK: 17, tiltD: 1.7,             // how far back she lies, and the spring that puts her there (loose: she bobs)
    rollK: 7.0, rollD: 0.55, kick: 4.6, wet: 2.02,   // the roll: one push rocks her nearly over, two in time go round; past `wet` her face is in
    stand: 0.75, tries: 3, calm: 5,               // s she manages to stand; that many tries in a row = face first; s after which it's forgotten
    drift: 0.34, bump: 1.25,                      // m/s the water takes a reader; how close two floaters touch
    ground: 0.36,                                 // depth at which she sits on the bottom again
    rest: 60,                                     // s of floating = rested
};
/** 👁️ THE EYES (eyes.js). */
export const EYES = { speed: 1.35, wobble: 0.32, blink: 3.4, look: 0.42, reach: 2.6, help: 75, voice: 2.7 };
/** 💆 THE MUD (mud.js). */
export const MUDN = { rub: 1.5, dry: 14, slow: 0.34, crowdAt: 3, boo: 3.2, tip: 0 };

/** The swim dress: hers, worn over nothing else and never in the closet's shop. */
export const SWIM = {
    top: { id: "swim_top", slot: "top", shop: "sea", price: 0, prize: true, color: "#12A79B", brand: "Shvitzwear", name: "The Swim Dress", icon: "👗", line: "Neck to wrist. The fish are also religious." },
    skirt: { id: "swim_skirt", slot: "skirt", shop: "sea", price: 0, prize: true, color: "#0C8C86", brand: "Shvitzwear", name: "The Swim Dress (the rest of it)", icon: "👗", line: "Weighted hem. It stays where it's told." },
    tights: { id: "swim_tights", slot: "tights", shop: "sea", price: 0, prize: true, color: "#1A2A33", brand: "Shvitzwear", name: "Swim Leggings", icon: "🧦", line: "Under everything. Obviously." },
    shoes: { id: "swim_shoes", slot: "shoes", shop: "sea", price: 0, prize: true, color: "#26C6DA", brand: "Shvitzwear", name: "Water Shoes", icon: "👟", line: "The floor is made of tiny knives." },
};

export const SAY = {
    arrive: ["My ears popped. DOWN.", "It's so flat it looks ironed.", "Nobody here is moving. I love it already."],
    change: ["Swim dress: on. Neck to ankle. I'm basically a very stylish submarine."],
    back: ["Dressed again. Crunchy, but dressed."],
    lift: ["WHOA! Where did my feet go?!", "The water just PICKED ME UP!", "I'm not swimming! I'm being HELD!"],
    liftAgain: ["And up we go.", "Hello again. Yes. Pick me up.", "My favorite chair."],
    stand: ["I'm standing! I'm standing! I'm… no.", "Feet. DOWN. That's an order.", "One leg. I'll start with one leg."],
    plop: ["It put me BACK.", "I lost an argument with water.", "Fine. I live here now."],
    roll: ["Too far! Too FAR!", "Wrong side! WRONG SIDE!", "I'm a hot dog on a roller!"],
    close: ["That was one inch from my eyes.", "My eyebrow is wet. That's as far as we go."],
    out: ["Out! I'm crunchy already.", "I walked out like a shipwreck. A happy shipwreck."],
    far: ["Hey. Who moved the beach?", "It was right there. It was a whole BEACH."],
    rested: ["I haven't thought about anything for a whole minute. Who AM I?"],
    night: ["There are stars above me and stars under me. Nobody move.", "It's so quiet I can hear my own salt."],
    evening: ["The hills went pink. All of them. At once.", "Okay, sea. That was showing off."],
    stroll: ["My shoes are making a crunchy noise. Everything is making a crunchy noise.", "It's so quiet you can hear people relaxing. Loudly.", "I smell eggs. Nobody has eggs.", "Even the air is lying down."],
    shabbos: ["Shabbos. The sea can hold itself up today. I'll sit and look."],
    dark: ["I can float under the stars? Nobody TOLD me that."],
};
export const PAPER = {
    label: "📰 READ THE PAPER",
    open: ["If I'm lying down anyway."],
    lines: [
        "“Man stands up in Dead Sea. Sea appeals.”", "“Kiosk raises price of ice. Ice unavailable for comment.”", "“Local shower voted wettest.”",
        "Horoscope: “You will drift.” Hm.", "“Experts: salt.” That's the whole article.", "“Woman floats to page nine.” I'm on page eight.",
        "The weather map is one sun with sunglasses.", "“Lost: one flip-flop. Left. Sentimental.”", "Letters to the editor. All of them are from Mr. Zelig.",
    ],
};
export const GUARD = {
    name: "Shuka (the lifeguard)",
    far: ["📣 “LADY WITH THE PINK HAIR! You have left the beach! The beach is BEHIND you!”", "📣 “PINK! That's far enough! Past the buoy is just more of the same!”"],
    paper: ["📣 “MISS! Finish the article and COME BACK!”"],
    rope: ["📣 “Hold the rope! Don't help! When people help, it takes longer!”"],
    stand: ["📣 “DON'T STAND! Nobody has ever stood!”"],
    roll: ["📣 “ON YOUR BACK! The OTHER back!”"],
    in: ["📣 “New one coming in! Everybody protect your eyes!”"],
};
/** 🥴 the ones who float here every day. key, colours, where they float (local), one line a time; `day`: a chapter a visit-day. */
export const FLOATERS = [
    { id: "bluma", name: "Mrs. Bluma", key: "npcWoman", colors: { Shirt: "#6A1B9A", Skirt: "#4A148C", Hair: "#D7CCC8" }, at: [14, -63], hat: "#FFF3E0", paper: true,
        bump: ["I'm in the middle of a CLUE.", "You wrinkled seven across."],
        day: ["I come for my skin. I've been coming thirty-one years. Look at my skin. Say something nice.",
            "Yesterday a man asked me if I'm stuck. I said to what? He had no answer.",
            "My daughter says get a pool. A pool! In a pool you have to DO things.",
            "The doctor told me: ten minutes. I said ten minutes what? He said in the water. I said from WHEN?",
            "I left my husband on the beach in 1998. He's still there. He's fine. He waves."] },
    { id: "zelig", name: "Mr. Zelig", key: "npcMan", colors: { Top: "#263238", Bottom: "#212121", Hair: "#ECEFF1" }, at: [-9, -69], hat: "#212121",
        bump: ["Young lady, there's a whole sea.", "I had the right of way. I've had it since 1978."],
        day: ["I'm not on vacation. I'm in a meeting. Moshe floats over there. We disagree.",
            "I came in the suit by accident, once. It was the best I ever felt in a suit.",
            "You want to know the secret of life? Don't put your face in.",
            "Moshe says the shower's on the left. Moshe also said the euro won't catch on.",
            "I stood up once. For four seconds. There was a plaque. The salt ate the plaque."] },
    { id: "moshe", name: "Moshe", key: "npcMan", colors: { Top: "#F9A825", Bottom: "#1565C0", Hair: "#5D4037" }, at: [-21, -61],
        bump: ["Careful! I'm balancing!", "You hit me? In the SEA? With this much SEA?"],
        day: ["Whatever Zelig told you: no.",
            "I don't float. I WAIT, lying down. Totally different.",
            "Zelig and me, we haven't agreed since the tomatoes. Don't ask about the tomatoes.",
            "You know what this sea needs? A second opinion.",
            "Fine. He was right about the tomatoes. Don't tell him. Go tell him. Don't."] },
    { id: "ditza", name: "Ditza from accounting", key: "npcWoman", colors: { Shirt: "#EF6C00", Skirt: "#BF360C", Hair: "#212121" }, at: [33, -72], hat: "#FFECB3",
        bump: ["I have an out-of-office ON.", "Is this about the invoice?!"],
        day: ["Three days off. I've checked my email with my TOES.",
            "They called. I told them I'm in the Dead Sea. They asked if there's a printer.",
            "I made a spreadsheet of relaxing. I'm behind.",
            "My boss floated past me this morning. We both pretended to be asleep.",
            "I quit! Then I un-quit. Then I floated. It was a good morning."] },
];
/** ✏️ Mrs. Bluma's crossword: one clue a day, eight clues. `a` = the right one's index; `no` when it's wrong. */
export const CLUES = [
    { q: "Seven across. Five letters: “It holds you up and asks nothing.”", o: ["WATER", "CHAIR", "BUBBE"], a: 2, ok: "BUBBE! It fits! And it's TRUE.", no: "I had that. It was crossed out by a woman who knows better." },
    { q: "Two down. Four letters: “Never finished, always served.”", o: ["SOUP", "KIDS", "BILL"], a: 0, ok: "SOUP. Of course. Look at me, I skipped lunch.", no: "Four letters, yes. Truth, no." },
    { q: "Nine across. Six letters: “Always on the left.”", o: ["SHOWER", "WALLET", "PARKED"], a: 0, ok: "SHOWER! …Which left, it doesn't say.", no: "If that's on your left, turn around." },
    { q: "Four down. Six letters: “Starts at eight. Begins at nine.”", o: ["SUNSET", "DINNER", "LESSON"], a: 1, ok: "DINNER. You've been to my sister's.", no: "Maybe where YOU come from." },
    { q: "Eleven across. Five letters: “Free, and you'll get it anyway.”", o: ["CANDY", "WI-FI", "ADVICE… no, that's six"], a: 1, ok: "It fits, but in my heart it's ADVICE.", no: "I also wanted that. Count again. I did. Twice." },
    { q: "Six down. Four letters: “The sea has it. So does my cousin.”", o: ["SALT", "FISH", "DEBT"], a: 0, ok: "SALT. She's very salty. Lovely woman.", no: "My cousin, yes. The sea, no." },
    { q: "Three across. Seven letters: “Lost, one of two, on every beach.”", o: ["SANDALS", "SANDAL?", "TOWELS!"], a: 0, ok: "SANDALS! You see mine? The left one?", no: "Punctuation doesn't count. I wrote to them about it." },
    { q: "Last one. One across. Four letters: “What you came here to do.”", o: ["SWIM", "TALK", "REST"], a: 2, ok: "REST. …We finished it. We FINISHED it! Thirty-one years!", no: "Not here, sweetheart. Try again tomorrow, with your eyes closed. Not literally." },
];
export const CLUE = { ask: "✏️ Help with the crossword", talk: "💬 Just float and talk", done: "Come back tomorrow. I only do one clue a day. Otherwise what's tomorrow for?",
    prize: "Take the jar. It's my own mud. I mean, everybody's mud. But from my side.", all: "I bought a new one. A thousand and one clues. I'm in no hurry." };

/** 👁️ Six strangers and one shower. `kind`: true = says it her way round; mirror = he faces her, so it's HIS left; shop = wants something
 *  from the kiosk; late = right, but a moment too late; wild = knows a different shower. */
export const VOICES = [
    { id: "guard", who: "Lifeguard", color: "#FF7043", hz: 150, kind: "mirror", x: 0, z: -37 },
    { id: "bubby", who: "The lady with the hat", color: "#F48FB1", hz: 330, kind: "true", x: 26, z: -20 },
    { id: "zelig", who: "Mr. Zelig", color: "#90CAF9", hz: 120, kind: "late", x: -9, z: -44 },
    { id: "kiosk", who: "Kiosk", color: "#FFD54F", hz: 200, kind: "shop", x: 6, z: 6 },
    { id: "tour", who: "Tour guide", color: "#A5D6A7", hz: 260, kind: "wild", x: -22, z: -14 },
    { id: "moshe", who: "Moshe", color: "#CE93D8", hz: 170, kind: "against", x: -14, z: -46 },
];
export const CALL = {
    left: { true: ["Left, mamele. YOUR left.", "A little to the left.", "Left, left, good girl."], mirror: ["LEFT! …No, MY left! No…", "📣 “LEFT!” (he is facing her)"], against: ["Whatever he said: the opposite!", "Not that left!"] },
    right: { true: ["Right, sweetheart.", "To the right. Slowly.", "Right. The hand you eat with."], mirror: ["RIGHT! My right! I'm facing you!", "📣 “RIGHT!” (he is facing her)"], against: ["RIGHT? He says right? Then no!", "Don't listen, he sells hats!"] },
    on: { true: ["Straight! Keep going!", "Good! Just like that!", "I hear it dripping. So do you."], mirror: ["STRAIGHT! Finally!", "FORWARD!"], against: ["She's fine! Leave her alone!", "Straight! For once he's right!"] },
    back: { true: ["Turn around, sweetheart. All the way.", "You passed it! Behind you!"], mirror: ["BACK! The OTHER back!", "TURN AROUND! No, YOU!"], against: ["Now she's going home. Wonderful."] },
    shop: ["While you're up, take a popsicle!", "Straight to ME! I have ice!", "Water costs six. INSIDE water."],
    wild: ["The shower on the hill is nicer!", "To your left, a two-thousand-year-old rock!", "This way for the bus!"],
    late: ["Now left! …Oh. You did already.", "Stop! …I should have said it before.", "She's going right! She went right."],
};
export const STING = {
    hit: ["MY EYES! MY EYES! WHO PUT SOUP IN MY EYES?!", "AAAH! It's like onions! It's like ALL the onions!", "I regret my face! I regret my whole FACE!"],
    how: ["Shower's on the left. Your OTHER left!"],
    bump: { umbrella: ["Sorry, sir. You're very thin."], chair: ["Is this the shower? It's a chair."], person: ["Is this the shower? It has a mustache.", "Sorry! Sorry! Are you the shower?"], cooler: ["I'm in somebody's lunch. It's hummus. I know hummus."], kiosk: ["This shower sells gum."], tower: ["Ladder. This is a ladder."] },
    water: ["AAAAH. Oh. OH. I can SEE! You're all so BEAUTIFUL!", "I have eyes! I have both of them!"],
    fast: "📣 “A record! Straight to the shower! Somebody write it down!”", ok: "📣 “She made it! With a scenic route!”", slow: "📣 “She made it! It's Tuesday! It was Monday!”",
    help: "📣 “Enough. Give me the arm. Come. Come, come.”", label: "🚿 PULL THE CHAIN",
};
export const MUD = {
    label: "🏺 PUT ON THE MUD", need: ["Mud first. Dignity later."],
    start: ["It's warm. It's WARM! Why is it warm?!", "Eleven dollars a jar in Brooklyn. Here it's the FLOOR."],
    zones: { face: "my face", armL: "one arm", armR: "the other arm", top: "down the front", skirt: "the skirt" },
    full: ["I look like a flowerpot. A good one.", "That's everything. I'm a statue of myself."],
    drying: ["It's getting tight. Is it supposed to get tight?", "I can't move my eyebrows. I had plans for those."],
    dry: ["I. Can't. Bend.", "Mmf. My. Face. Is. Closed."],
    look: ["Oh, a statue! Take my picture with it.", "Is it old?", "They really got the shoes right.", "Who's it of? She looks worried.", "Two thousand years, and look at the sleeves."],
    boo: ["BOO!", "HELLO!", "Do you have the TIME?"],
    scared: ["AAAAH! THE STATUE! THE STATUE HAS QUESTIONS!", "OY! OY OY OY! It BLINKED!", "I'm calling the MUSEUM!", "My heart! My other heart!"],
    clean: ["I'm so SMOOTH! Feel my elbow! Somebody feel my elbow!", "New skin. Same opinions."],
    wash: "The sea took it off. Slowly. Like a very salty Bubbe.",
};
/** 🍦 The Lowest Kiosk on Earth. */
export const KIOSK = {
    title: "The Lowest Kiosk on Earth", label: "🍦 THE LOWEST KIOSK ON EARTH", from: "the lowest kiosk on earth", who: "Gershon",
    goods: {
        dsPop: { icon: "🍧", name: "A lemon popsicle (melting)", price: 6, perk: "coffee", mins: 10, does: "☕ walks + runs 15% faster for 10 min", look: "cup" },
        dsToast: { icon: "🥪", name: "A toast. Just toast. With everything", price: 9, perk: "fed", mins: 30, does: "🍽️ Fed for 30 min: a lost heart comes back every minute", look: "slice" },
    },
    mud: 26,
    hello: ["Ice, toast, mud. That's the menu. That's also the smell.", "You're wet. Don't lean. …You leaned."],
    buy: ["Enjoy. The salt is included.", "Eat fast. It's thirty-eight degrees. In your hand it's soup."],
    poor: ["No money? The shade is free. That side."],
    crates: { ask: "Cold, or by the crate?", cold: "Something from the counter", crate: p => `A crate of mud, 24 jars · ${p} 💰`, q: n => `Twenty-four jars, six kilos. I dig it myself. I dig it with a spoon. You have room for ${n} kilos.`,
        yes: ["There. Don't tip it. If you tip it, it's just a beach."], full: "Your bag is full. Take something out. Not the mud.", poor: "For a crate you need money. For one jar also.", away: "Your bags aren't with you. Mud waits. It's waited so far.", packed: "Your bags came full from America. Sell what's in them first. Then we'll talk mud.", done: "‹ That's all" },
    closed: "Shabbos. The shutter is down and Gershon is in the shade of it.",
};
export const HOST = {
    name: "The Salty Pillow", he: "הכרית המלוחה", sub: "BUNKS · A FAN · THE FAN IS LOUD", emoji: "🛏️",
};
