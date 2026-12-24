// features/jerusalem/dolines.js — the words + numbers of THINGS TO DO IN JERUSALEM (ci/jlm3 landing 3 — the owner: "we need
// more things to do in Jerusalem as well since rn it seems more like a gimmick"). do.js / list.js / sheshbesh.js play them.
// Tone (ISRAEL.md): affectionate, the jokes are about PEOPLE; nothing holy is a prop, a gag or a reward; no politics.
// Nothing here pays coins (golden rule 5): the rewards are stamps, things to bring home, a line, a postcard that arrives.

// ── the seven things (the 📱 row "Jerusalem: n of 7 done" + its list) — where: where she finds it ──
export const THINGS = [
    { id: "tour", icon: "🚩", name: "Moti's walking tour", where: "Zion Square — the man with the orange flag", pin: "jlm:tour" },
    { id: "list", icon: "🧺", name: "Dodah Ruchie's shuk list", where: "Ruchie's flat on Shivtei Israel, then the shuk", pin: "jlm:shuk" },
    { id: "tastes", icon: "🛂", name: "The tastes passport", where: "rugelach · halva · pomegranate juice (the shuk) · sabich (Yaffo St) · limonana (a café)", pin: "jlm:sabich" },
    { id: "sheshbesh", icon: "🎲", name: "Shesh-besh with Zvika", where: "his table on Ben Yehuda", pin: "jlm:sheshbesh" },
    { id: "busker", icon: "🎸", name: "Clap along with the busker", where: "Ben Yehuda, by the olive trees", pin: "jlm:busker" },
    { id: "cafe", icon: "☕", name: "Sit with someone at a café", where: "the café tables on Ben Yehuda", pin: "jlm:benyehuda" },
    { id: "postcard", icon: "✉️", name: "A postcard home", where: "the kiosk at the bottom of Ben Yehuda", pin: "jlm:postcard" },
];
export const ROW = { title: "Jerusalem", done: n => `${n} of ${THINGS.length} done`, next: t => `next: ${t.icon} ${t.name}`, all: "all done — come back any time",
    head: "Things to do in Jerusalem", foot: "Every one of them plays again. Nothing here costs more than a sabich." };

// ── 📍 the Map's new pins (local metres), each with what she gets there ──
export const PINS = [
    { id: "jlm:tour", name: "Moti's free walking tour", icon: "🚩", local: [9.4, 14], good: "🚩 a walk with the funniest guide on Yaffo — he takes you to everything worth doing, ends at Jaffa Gate" },
    { id: "jlm:busker", name: "The busker on Ben Yehuda", icon: "🎸", local: [46, 5.6], good: "🎸 request a song, clap along on the beat — get the whole street clapping" },
    { id: "jlm:sheshbesh", name: "Zvika's shesh-besh table", icon: "🎲", local: [60, -7.6], good: "🎲 a real game of shesh-besh with Zvika — beat him, take home his old dice" },
    { id: "jlm:postcard", name: "The postcard kiosk", icon: "✉️", local: [30, -7.6], good: "✉️ write a postcard home (3 coins) — it lands in the mailbox in Midwood" },
    { id: "jlm:sabich", name: "Sabich on Yaffo St", icon: "🥙", local: [12.6, -22], good: "🥙 a sabich (6 coins) — a stamp in the tastes passport, 🍽️ Fed" },
];
export const BENYEHUDA_GOOD = "☕ sit with someone at a café table · 🎸 the busker · 🎲 shesh-besh · ✉️ postcards · benches under the olive trees";

// ── where things stand (Jerusalem's local metres: Yaffo runs along z at x 0, Ben Yehuda along x at z 0) ──
export const AT = {
    kiosk: { x: 30, z: -7.6 }, postbox: { x: 21.5, z: -7.7 }, sabich: { x: 12.9, z: -22 },
    board: { x: 60, z: -7.6 }, zvika: { x: 60.95, z: -7.6 }, herStool: { x: 59.05, z: -7.6 },
};

// ── 👋 the first time she's in Jerusalem: Dodah Ruchie texts (it stays in 💬 Messages) ──
export const RUCHIE_TEXT = { from: "DODAH RUCHIE", emoji: "💜", color: "#6A1B9A",
    first: "Motek, you LANDED! Go find Moti with the orange flag on Zion Square — free walking tour (he says free). Then come up to me on Shivtei Israel, I have a little list for the shuk 🧺",
    again: "You're back in Jerusalem and you didn't call?! Come up, I have a new list. Also soup." };
// …and her number, in 📞 Contacts while she's in the city (list.js › the contact)
export const RUCHIE_CALL = { tag: "third floor, no elevator, soup",
    shabbos: "It rings and rings. It's Shabbos. Just knock.",
    left: left => `You still need ${left}. What are you calling me for? Call a cucumber!`,
    bring: "You got all of it? So why are you on the phone? Bring it up before it wilts!",
    open: "The shuk's open, I can hear the shouting from here. Come up, I have a little list.",
    shut: "The shuk's shut now. I'm not. Come up, eat something.",
    go: "Show me her door" };
export const LULU_FIRST = ["Jerusalem! Okay. A tour, Ruchie's list, a sabich… I have a whole day here.", "📱 says there's a lot to do. I'm doing ALL of it."];

// ── 🚩 the walking tour: Moti (the town's guide at Zion Square — towns/jerusalem-lines.js PEOPLE.guide) ──
export const GUIDE = { name: "Moti the tour guide", emoji: "🚩", color: "#1565C0" };
export const TOUR = {
    ask: "Free walking tour, leaving now! Well — leaving when somebody joins. You're somebody!",
    opts: ["🚩 Join the tour<small>free · five stops · he walks you to everything worth doing</small>", "💬 Just chat", "👋 Not now"],
    optsOn: ["🚩 Where's the next stop?", "🛑 Leave the tour<small>no hard feelings — he'll say there are</small>", "💬 Just chat"],
    notNow: "No problem! The tour leaves every ten minutes. Or every two hours. It depends on Shira.",
    leave: "You're leaving? …Okay. I'm fine. Tours end. That's what tours DO.",
    label: () => "🚩 MOTI — THE WALKING TOUR",
    labelOn: () => "🚩 MOTI — WHERE NEXT?",
    stopLabel: s => `🚩 THE TOUR · ${s.name.toUpperCase()}`,
    behind: ["This way! THIS way! Follow the flag!", "Group! The group is you! Come!", "You stopped for a rugelach. I respect that. Come."],
    // each stop: where she gathers (local), what he says there (warm jokes, true-ish facts), what it leads to
    stops: [
        { id: "zion", name: "Zion Square", at: [7.0, 9.0], lines: [
            "Welcome to Zion Square! In Jerusalem, every square is a triangle. This one is a trapezoid. Nobody can explain it.",
            "Yaffo Street goes all the way to Jaffa. Which is by the sea. The street gave up halfway. Jerusalem is uphill.",
            "Next stop: the kiosk down Ben Yehuda. Follow the flag!",
        ] },
        { id: "kiosk", name: "The postcard kiosk", at: [26.0, -4.4], lines: [
            "This kiosk has sold postcards since before there were phones. Postcards are like texts that take a week. Very romantic.",
            "Write one home! Your Ima puts it on the fridge. A text, she can't put on the fridge. She tried.",
            "Next: the music. Follow the flag — not THAT flag, that's a different tour.",
        ], leads: "postcard" },
        { id: "busker", name: "The busker", at: [39.5, 3.4], lines: [
            "This is Ben Yehuda Street. Everybody here is either eating, singing, or telling someone where to eat.",
            "The busker came for one semester in 1998. Request a song! Clap along! He feeds on clapping. Also falafel.",
            "And the cafés — sit with somebody. In Jerusalem a stranger at your table is just a cousin you haven't met.",
        ], leads: "busker" },
        { id: "zvika", name: "Zvika's table", at: [57.4, -5.0], lines: [
            "This is Zvika. Zvika has played shesh-besh on this corner for forty years. He has lost four times. He remembers each one.",
            "Play him! He talks the whole game. It's part of the game. It's MOST of the game.",
            "Last stop: Jaffa Gate and the Old City. Take the tram — two stops — I'll meet you there. I walk faster. I'm a professional.",
        ], leads: "sheshbesh" },
        { id: "gate", name: "Jaffa Gate", at: [5.0, 252.0], lines: [
            "Jaffa Gate! These walls are almost five hundred years old. The stones are older. The pigeons act older.",
            "Through the gate: David Street, the Jewish Quarter, the Kotel. Down there, no tour talk — you just go and you're quiet. I'll be quiet too. Mostly.",
            "That's the tour! Free! …Tips are also free. Free to give. Shalom, shalom — go, Jerusalem is yours!",
        ] },
    ],
    done: "You finished Moti's tour! He says you were his best group. You were his only group.",
};

// ── 🎸 the busker (the town's busker at his spot — PEOPLE.busker) ──
export const BUSKER = { name: "The busker", emoji: "🎸", color: "#6A1B9A",
    ask: "Hey, hey! A request? Or just clap — clapping's the best request.",
    opts: ["🎵 Request a song", "👏 Clap along<small>✋ on the beat — eight beats</small>", "💬 Just listening"],
    label: () => "🎸 THE BUSKER — A SONG?",
    pick: "What'll it be?",
    // a few bars of each (frequencies, beats) — public-domain folk tunes; he plays, she claps on the beat
    songs: [
        { name: "Hava Nagila", intro: "Hava Nagila! The song every wedding plays twice.", bpm: 132,
          notes: [[330, 1], [392, 1], [349, 1], [330, 1], [330, 2], [415, 1], [494, 1], [440, 1], [415, 1], [415, 2], [494, 1], [587, 1], [523, 1], [494, 1], [440, 2]] },
        { name: "Jerusalem of Gold", intro: "Yerushalayim shel Zahav. Here, of all places. Okay, I'll try not to cry.", bpm: 96,
          notes: [[392, 1], [440, 1], [494, 2], [494, 1], [523, 1], [587, 2], [587, 1], [523, 1], [494, 1], [440, 1], [392, 2]] },
        { name: "His one Beatles song", intro: "The one Beatles song I know. It's a Carlebach song now. Don't ask how.", bpm: 120,
          notes: [[392, 1], [392, 1], [440, 1], [392, 1], [523, 1], [494, 2], [392, 1], [392, 1], [440, 1], [392, 1], [587, 1], [523, 2]] },
    ],
    beats: 8, beat: 0.62, window: 0.17,
    great: ["The WHOLE street's clapping! You're hired. The pay is clapping.", "Now THAT'S a Ben Yehuda crowd!", "Yes! YES! Somebody get her a tambourine!"],
    ok: ["Not bad! The rhythm's in there somewhere. It'll come out.", "Good! A little American, but good."],
    bad: ["…You clap like my uncle. That's a compliment. He's very enthusiastic.", "We'll call it jazz."],
    crowd: ["Woo!", "Again!", "Yalla!", "Encore!", "👏👏👏"],
    stampGreat: 6,
};

// ── ☕ the cafés: sit with someone (a stranger at one of Ben Yehuda's tables) — a little guessing game ──
export const CAFE = {
    label: "☕ SIT WITH THEM",
    sit: ["Can I sit? There's an empty chair and I'm told that means it's mine.", "Mind if I join you? I'm Lulu. From Midwood. Brooklyn. The good part."],
    order: { price: 5, label: "🍋 Order a limonana<small>5 coins · a stamp in the tastes passport</small>", got: "Limonana! Lemon and mint and crushed ice. It's like a lemonade went to yeshiva." },
    // who's at each table (streets.js's café sets in order — people.js dresses them by `looks`): a riddle about them, her
    // three guesses (the first is right — shuffled when asked)
    people: [
        { who: "A grandpa with a newspaper", looks: ["man"], q: "Forty years I've sat at this table every morning. Guess what I order.", a: ["Coffee — and he complains about it", "A smoothie bowl", "Nothing — he brings a thermos"],
          right: "Coffee — and I complain about it! Forty years! It's the best coffee in Jerusalem. I'll never tell them.", wrong: "A smoothie?! …My granddaughter orders those. She also complains. It runs in the family." },
        { who: "A seminary girl with three iced coffees", looks: ["woman"], q: "Guess why I have three iced coffees.", a: ["Her friends went to the bathroom", "She's very, very tired", "It's a Ben Yehuda tradition"],
          right: "They went to the bathroom TWENTY minutes ago! I'm guarding the coffees. It's a sacred trust.", wrong: "Also true. But no — my friends left me with the coffees. I'm the guardian now." },
        { who: "A family from Toronto", looks: ["woman", "man", "kid"], q: "Guess where we're from! Hint: it's not here.", a: ["Toronto", "Tel Aviv", "Midwood"],
          right: "Toronto! How did you know? …The scarves. It's always the scarves.", wrong: "Ha! Close — Toronto. Everyone guesses wrong. We have a very neutral accent, eh?" },
        { who: "A savta with a big shopping bag", looks: ["woman"], q: "Guess how many grandchildren I have.", a: ["Twenty-three", "Four", "None yet"],
          right: "TWENTY-THREE! Kein ayin hara. You're a smart girl. You'll come for Shabbos. I don't ask, I inform.", wrong: "Twenty-three! Kein ayin hara. You're sweet. You'll come for Shabbos anyway." },
        { who: "A bochur on his year, with a huge sandwich", looks: ["bochur"], q: "Guess how long I've been on my 'year'.", a: ["Three years", "One year", "Since Tuesday"],
          right: "Three years! My year is three years. My mother has questions. I have a sandwich.", wrong: "Ha — three years. It's my third year of my year. Don't tell my mother." },
        { who: "Three grandpas, one newspaper", looks: ["man", "man", "man"], q: "Guess why there are three of us and one newspaper.", a: ["Each reads a page and tells the others", "Newspapers are expensive", "They're waiting for a fourth"],
          right: "Exactly! I read the sports, he reads the weather, Shmuel reads the recipes and argues with them.", wrong: "No, no — each reads a page and tells the others. It's faster. It's not faster." },
    ],
    // (the six café tables in streets.js's order → who sits there)
    tables: [0, 1, 3, 4, 2, 5],
    bye: ["Nice to meet you! Send regards to Brooklyn.", "Go, go, enjoy! Come sit again tomorrow.", "Lovely! Say hello to your Ima. From a stranger. She'll understand."],
    lulu: ["That was nice. Strangers are just cousins here.", "I sat with a stranger and now I have a new aunt. Jerusalem is efficient."],
};

// ── 🛂 the tastes passport: five tastes of Jerusalem, a stamp each (the shuk's three buys — shops kit's "shops:good" —
//    the sabich stand on Yaffo, a limonana at a café) ──
export const TASTES = [
    { id: "jrug", icon: "🥐", name: "Rugelach from the shuk", line: "Rugelach — still warm. That's a stamp. That's ALSO lunch." },
    { id: "halva", icon: "🍯", name: "Halva from the Halva Kingdom", line: "Halva! It's like fudge that went to university." },
    { id: "pomjuice", icon: "🧃", name: "Fresh pomegranate juice", line: "Pomegranate juice — it's red, it's tart, it's on my shirt. Stamp!" },
    { id: "sabich", icon: "🥙", name: "A sabich on Yaffo St", line: "Sabich: eggplant, egg, salad, amba, a pita holding it all together. Like Ruchie." },
    { id: "limonana", icon: "🍋", name: "A limonana at a café", line: "Limonana. Lemon. Mint. Ice. I'm a new person." },
];
export const PASSPORT = { full: "🛂 Tastes passport FULL! Five stamps — Bubbe's going to want a full report.", stamp: (t, n) => `🛂 ${t.icon} ${t.name} — stamp ${n} of ${TASTES.length}` };
export const SABICH = { name: "Sabich stand", label: "🥙 SABICH · 6 COINS", price: 6, emoji: "🥙", color: "#EF6C00",
    ask: "Sabich! Eggplant, egg, salad, amba — the works? There's only the works.", opts: ["🥙 The works<small>6 coins · 🍽️ Fed · a passport stamp</small>", "👋 Just looking"],
    poor: "Six coins, motek. Come back — the eggplant isn't going anywhere.", got: "B'te'avon! Careful, the amba drips. The amba ALWAYS drips.",
    closed: "Closed for Shabbos — the sabich man is home eating a sabich." };

// ── ✉️ a postcard home: the kiosk (pick a picture, who it's for, what it says — 3 coins) → the red postbox → it arrives ──
export const POST = { name: "The kiosk man", emoji: "✉️", color: "#C62828", price: 3,
    label: "✉️ POSTCARDS — 3 COINS", boxLabel: who => `📮 POST IT TO ${who.toUpperCase()}`, boxIdle: "📮 THE MAILBOX",
    ask: "Postcards! Three coins, stamp included. The stamp is the expensive part. The card is a gift.",
    opts: ["✉️ Write one home<small>3 coins · it lands in the mailbox in Midwood</small>", "👋 Just looking"],
    pics: [{ id: "walls", name: "The Old City walls at sunset" }, { id: "tram", name: "The light rail on Yaffo St" }, { id: "shuk", name: "Machane Yehuda — the shuk" }, { id: "benyehuda", name: "Ben Yehuda's lights at night" }],
    to: [{ id: "ima", name: "Ima", from: "Ima", emoji: "👩", color: "#EC407A" }, { id: "bubbe", name: "Bubbe", from: "BUBBE", emoji: "👵", color: "#E91E63" }, { id: "heshy", name: "Heshy", from: "HESHY", emoji: "🏊", color: "#80D8FF" }],
    lines: ["Wish you were here!", "I'm eating everything.", "I'm being VERY careful. Mostly."],
    which: "Which picture?", whom: "Who's it for?", say: "What does it say?",
    paid: "Three coins — beautiful. The mailbox is right there, the red one. Put it in yourself — it's good luck. Probably.",
    poor: "Three coins, motek. Postcards are cheap, stamps are not.",
    posted: who => `Posted! It's on its way to ${who}. Postcards from here take a week. This one's in a hurry.`,
    holding: "I'm holding a postcard. The mailbox is the red one.",
    // what they say when it arrives (in Midwood: a text — it came in the mailbox)
    arrive: {
        ima: { walls: "A postcard came! The walls at sunset!! It's on the fridge. Next to your kindergarten drawing. Equal billing.", tram: "Your postcard came — a TRAM. You sent me a tram. I love it. It's on the fridge.", shuk: "The shuk postcard came! I can smell it. I can't, but I can.", benyehuda: "Ben Yehuda at night! On the fridge. Your father says 'nice'. That's a lot, from him." },
        bubbe: { walls: "Mamele, the postcard! The walls! I showed the whole building. Twice.", tram: "A tram! In MY day it was a bus and you stood. Beautiful card. I'm framing it.", shuk: "The shuk! Did you eat? The card says you ate. I'll believe the card.", benyehuda: "The lights! So pretty. Did you wear a sweater? The card doesn't say. I'm worried." },
        heshy: { walls: "got ur postcard. walls. cool. ima put it on the fridge before i could read it", tram: "u sent me a TRAIN?? nice. we should get one", shuk: "shuk postcard. did u bring food. the postcard is not food", benyehuda: "the lights card is cool. send another one. of anything." },
    },
    tail: { "Wish you were here!": "", "I'm eating everything.": " And you're EATING! Good.", "I'm being VERY careful. Mostly.": " 'Mostly'?!" },
};

// ── 🎁 things she brings home + who reacts (texts when she's back in Midwood) ──
export const GIFTS = {
    pickles: { icon: "🫙", name: "a jar of Ruchie's pickles", for: "ima", msg: "Ruchie's PICKLES! She still makes them. I cried a little. Then I ate four." },
    halva: { icon: "🍯", name: "a slab of the good halva", for: "bubbe", msg: "The GOOD halva! From the shuk! You knew! You're my favorite. Don't tell the others. I tell them anyway." },
    dice: { icon: "🎲", name: "Zvika's old dice", for: "heshy", msg: "wait u beat an old guy at backgammon and he gave u his DICE?? legend. teach me" },
};
export const GIFT_GOT = { halva: "🎁 + a slab wrapped for Bubbe — \"the GOOD halva\"", pickles: "🎁 + a jar of Ruchie's pickles for Ima", dice: "🎁 + Zvika's old dice — for Heshy" };

// ── 🎲 shesh-besh with Zvika (a real little race game — sheshbesh.js) ──
export const ZVIKA = { name: "Zvika", emoji: "🎲", color: "#5D4037",
    label: "🎲 ZVIKA — SHESH-BESH?",
    ask: "Shesh-besh? Sit. I'll go easy. That's a lie, but sit.",
    opts: ["🎲 Play a game<small>a short one: three checkers each, first to bring them all home</small>", "📖 How do you play?", "💬 Just chat", "👋 Not now"],
    rules: [
        "Three checkers each — yours are 🔴, mine ⚫. You run up the board, 1 to 18, I run down. First to bring all three off the end wins.",
        "Two dice a turn: move one checker by each. Doubles? You move it four times. A lucky roll is called shesh-besh — six and five.",
        "Land on a point where I have ONE checker — you hit it, it goes back to my start. Two or more on a point? It's a wall. You can't land there.",
    ],
    chat: ["Forty years at this table. The table is new. Twelve years.", "My wife says I should get a hobby. I say I HAVE a hobby. It's beating tourists.", "You're from Brooklyn? My cousin is in Brooklyn. Moshe. Tall. You know him? Everybody knows Moshe."],
    roll: d => `🎲 ${d[0]} and ${d[1]}${d[0] === 6 && d[1] === 5 || d[0] === 5 && d[1] === 6 ? " — SHESH-BESH!" : d[0] === d[1] ? " — doubles!" : ""}`,
    yourMove: (d, left) => `You rolled ${d[0]} and ${d[1]}. Which checker moves ${left.length > 1 ? `— ${left.join(" then ")}` : `by ${left[0]}`}?`,
    noMove: d => `Nothing moves by ${d}. It happens. It happens to me never, but it happens.`,
    his: ["My turn. Watch and learn. Mostly watch.", "Ah. Ahh. Okay.", "This is my favorite part. My turn.", "Let me see… yes. Yes."],
    hit: ["Ow! Hit! You hit Zvika! In front of everybody!", "You HIT me? I'll remember that. For forty years."],
    hitYou: ["Bang. Back to the start, motek. Nothing personal. A little personal.", "Hit! It's not mean. It's backgammon."],
    off: ["One home!", "Home safe."],
    win: ["You beat me! …Again? No — once. You beat me ONCE. I'm writing it down.", "Okay. Okay! You can play. Who taught you? Your Bubbe? I knew it."],
    lose: ["I win! Don't feel bad. Everybody loses to Zvika. The mayor lost to Zvika.", "Good game, good game. Come back. Practice. I won't."],
    dice: "Here — take my old dice. I've had them since 1979. They're lucky. Not for me today. For you.",
    quit: "You're going? The board will remember. I'll remember more.",
};

// ── 🧺 Dodah Ruchie's shuk list (list.js): her purse (shekels — Ruchie's money, never coins), haggle at the stalls, carry
//    it all up to her flat. The Friday crush: dearer, and the sellers have no patience. ──
export const LIST = {
    purse: 60,
    // the stalls on her list (a vendor out front of each — people.js); price = what he asks first, in shekels
    items: [
        { id: "tomatoes", icon: "🍅", name: "a kilo of tomatoes", seller: "The tomato man", price: 12 },
        { id: "cucumbers", icon: "🥒", name: "cucumbers — the small ones", seller: "The cucumber man", price: 9 },
        { id: "olives", icon: "🫒", name: "olives, the green cracked ones", seller: "The olive lady", price: 15 },
        { id: "dates", icon: "🌴", name: "a box of dates", seller: "The date man", price: 18 },
        { id: "eggs", icon: "🥚", name: "a dozen eggs", seller: "The egg man", price: 14, fragile: true },
        { id: "challah", icon: "🍞", name: "two challahs", seller: "The bakery", price: 16 },
    ],
    n: 3,
    take: "🧺 Can I help? Your shopping list<small>haggle in the shuk with her purse · carry it back</small>",
    bring: "🧺 Here's your shopping!<small>everything on the list</small>",
    still: "🧺 About the list…",
    give: items => `A list! ${items}. Here — my purse, sixty shekels. Don't let them rob you. Haggle! It's not rude, it's a SPORT.`,
    closed: "The shuk's closed now — go when it opens. The list keeps. Lists always keep.",
    crush: "It's FRIDAY — the crush! Dearer, and nobody has patience. Hold the purse in front, elbows friendly.",
    missing: left => `You still need ${left}. I'll wait. I've been waiting since 1994, I'm good at it.`,
    label: it => `🧺 ${it.icon} ${it.name.toUpperCase()} — RUCHIE'S LIST`,
    ask: (it, p, crush) => `${it.icon} ${crush ? "Friday price! " : ""}₪${p} for ${it.name}. Best in the shuk. Best in the WORLD.`,
    pay: p => `💸 Pay ₪${p}`,
    offer: (o, kind) => `${kind === "low" ? "😏" : "🤝"} Offer ₪${o}`,
    walk: "🚶 Walk away (slowly)",
    accept: ["Fine! Fine. You're killing me. Take it.", "Okay, for you. Only for you. Don't tell anyone.", "Deal! You haggle like my mother."],
    counter: c => `₪${c}. That's my price. My children have to eat.`,
    insulted: c => `THAT?! For THESE? These are from my cousin's FIELD! …₪${c}.`,
    callBack: c => `Wait, wait, wait! Come back! ₪${c}. Final. Really final. Mostly final.`,
    bye: "Go, go — you'll be back. They always come back.",
    final: c => `₪${c}, it's Friday, no more talking — take it or leave it, there's a line!`,
    poor: "That's more than's in Ruchie's purse. Haggle, motek!",
    got: (it, p) => `${it.icon} Got ${it.name} for ₪${p}.`,
    eggs: ["Careful — the EGGS!", "Don't jump! Eggs!", "…Was that a crack? That was a crack."],
    broke: "The eggs. The eggs are an omelette now. Back to the egg man.",
    done: (saved, change) => saved >= 12 ? `You got all of it AND ₪${change} change?! You haggled! A real Yerushalmi! Here — take a jar of my pickles home to your Ima.`
        : saved > 0 ? `All of it! And ₪${change} change. They robbed you a little — everyone gets robbed a little. Take pickles for your Ima.`
        : `All of it! You paid what they asked? Motek. Next time — haggle. It's a sport! Take pickles for your Ima anyway.`,
    again: (saved, change) => saved >= 12 ? `₪${change} change! You're better at this than me. Don't tell anyone.` : `Everything! ₪${change} change. Next time, haggle harder — they expect it.`,
};
