// features/feds/data.js — 🕴️ every number and word of the federal agents and the state line (ci/feds). The case file's own numbers: rules.js.

/** THE SWITCH (`?feds=0` off for a page; tests: `&enable=…feds`). */
export const SWITCH = { on: true };

export const STATES = { NY: "New York", NJ: "New Jersey" };
/** Which state a town is in (abroad: none). */
export const TOWN_STATE = { midwood: "NY", manhattan: "NY", coney: "NY", lakewood: "NJ" };
/** The two lines of the lap (m): `up` = the state she drives into going UP the lap. */
export const LINES = [{ id: "a", at: 10590, up: "NJ", down: "NY" }, { id: "b", at: 15400, up: "NY", down: "NJ" }];
/** The state at a metre of the lap. */
export const stateAt = m => (m >= LINES[0].at && m < LINES[1].at ? "NJ" : "NY");
export const NEAR = { build: 620, drop: 760, clear: 30, off: 24 };
/** The boards: over the road (big, small), and half a mile before. */
export const BOARD = {
    NJ: { big: "NEW JERSEY", hi: "WELCOME TO", small: "we pump it for you", bg: "#1f5fa8", fg: "#fff3c4" },
    NY: { big: "NEW YORK", hi: "WELCOME TO", small: "what are you looking at?", bg: "#7a2742", fg: "#ffe9d6" },
    before: { m: 430, lines: to => ["STATE LINE", "¼ MILE", to === "NJ" ? "have your excuses ready" : "you didn't see anything"], bg: "#1f7a46" },
};

/** The locals at the stripe. stay: s they stand there arguing · again: this near the line on their side and they have her back · foot: on foot. */
export const HAND = { stay: 130, brake: 13, gone: 520, again: 60, foot: 16, glance: [0.2, 1.35], shield: 3.6, grace: 10 };
export const HAND_L = {
    banner: to => `They can't follow you into ${STATES[to]}!`,
    river: "Not under the RIVER! That's somebody else's river!",
    again: "🚨 SHE'S BACK! ON OUR SIDE!",
    // two officers with a line between them: A stands in the state she left, B in the state she is in
    argue: [
        [["a", "point", "Grab her! She's RIGHT there!"], ["b", "shrug", "I don't see a form."], ["a", "facepalm", "She did ninety through a school bake sale!"], ["b", "nod", "In YOUR state. Beautiful state. Go back to it."]],
        [["a", "point", "One foot! Let me put ONE foot over!"], ["b", "no", "That's how it starts. One foot. Then you want parking."], ["a", "panic", "She's getting away!"], ["b", "laugh", "From YOU she is."]],
        [["b", "look", "You want her, you fill in a pink one."], ["a", "shrug", "We ran out of pink."], ["b", "sigh", "Then you ran out of her."], ["a", "facepalm", "My captain is going to make me direct traffic. At the BEACH."]],
        [["a", "point", "Is this the line? It was further over last year."], ["b", "no", "It was not further over last year."], ["a", "look", "It was by the bush!"], ["b", "point", "The BUSH moved."]],
    ],
    over: ["Shmuel! You're in NEW JERSEY! Come BACK!", "Your bumper is over! YOUR BUMPER IS OVER!", "Back up! Back up! They're counting your wheels!"],
    lone: ["She's in the other one now.", "Let her be somebody else's Tuesday."],
    // ✋ she walks up to them, safe on her side
    hers: { NJ: ["He says you're his. I say you're a visitor. Enjoy the visit. Buy something.", "You did all that over THERE? …Then it's very nice to meet you."], NY: ["What? You're blocking the road. Everybody's blocking the road.", "He wants you back. I said take a number. We don't have numbers."] },
    ask: "💬 The officers",
};
/** What Lulu says a while after a serious one got over. */
export const EASY = ["That was easy. …Why was that so easy?", "They just… stopped. Nobody just stops.", "I should move here. Or there. Which one is this?"];

/** The two old men with a checkers table on the line. */
export const OLD = {
    names: ["Murray", "Irv"],
    ask: "💬 The two at the table",
    chat: [
        ["Murray", "I sit in New York. He sits in New Jersey. Forty years."], ["Irv", "I've never once been out of state for lunch. He brings it over."], ["Murray", "It's your move." ], ["Irv", "It's been my move since Tuesday."],
        ["Murray", "He owes me a pickle. But he owes it to me in New Jersey."], ["Irv", "Different laws."], ["Murray", "You see a gray car with a blinker, that's two people from the Line Office. Very polite. They measured the table."], ["Irv", "They said the salt shaker is federal."],
    ],
    asides: ["Drive nice! You're between two states!", "She's in yours now.", "No, she's in yours.", "King me.", "That's a pink one. That's worth double."],
};

// ── THE LINE OFFICE ── two people and a gray car. They only care about things that crossed a line; they never hurry.
export const LYNE = { name: "Agent Lyne", emoji: "📏", color: "#546E7A", model: "npcWoman", colors: { Top: "#6B757D", Bottom: "#3F474E", Hair: "#4E342E" } };
export const DOTT = { name: "Agent Dott", emoji: "🥪", color: "#8D6E63", model: "npcMan", colors: { Top: "#8A8F94", Bottom: "#4A4F55", Hair: "#5D4037", Kippah: "#5D4037" } };
export const OFFICE = { name: "The Line Office", card: "INTERSTATE LINE OFFICE\nwe were nearby" };
/** The gray car (m, m/s, s). limit: it never goes faster. */
export const CAR = { limit: 29, behind: 24, spawn: 84, lost: 300, stop: 26, again: [50, 90], ahead: 300, off: 8.3, kerb: [12, 70, 130], fooled: 240, near: 8 };
export const VISIT = { from: 17, gap: 3.4, give: 60, bye: 30 };
/** THE BOX. meet: she hangs back and they slow down for her, to this at the slowest · lead: how far up the road the slow ones are · v: their speed · slow: how hard they brake once she's in · lat: how fast they move over (she is quicker) · in / rear: she's in the box when the front is this near and the back too. */
export const BOX = { lead: 190, v: 22, meet: 9, slow: 2.8, lat: [1.9, 1.2, 1.3], front: 24, rear: 17, rearV: 7, held: 1, still: 2.2, past: 26, far: 190, long: 75, room: 900, herald: 6, cars: [2, 3, 3], lanes: [1.75, 5.25, 8.4] }          // (the third one takes the shoulder);
export const CHARGE = "FLIGHT ACROSS A STATE LINE";
/** Food she can hand to Dott (features/houseitems ids; never the challah). */
export const FOOD = ["kugel", "rugelach", "pie"];
export const OL = {
    neighbor: ["Two people asked me about a pink car. I said, what pink car? I said it very loud.", "A lady in gray measured your parking spot. She said thank you to it.", "They asked what time you go to sleep. I said, ask her mother. So they did.", "Somebody in a gray suit asked if you ever go to New Jersey. I said who doesn't."],
    ima: "Two lovely people from an office were here about you. I gave them kugel. They had seconds. They know your shoe size, your bedtime and that you were a very long baby. Did you do something? Wear a sweater.",
    parked: ["That gray car again. Who leaves a blinker on when he's PARKED?", "Is that man eating a sandwich at me?"],
    tail: ["That gray car has had its blinker on for two miles. Turn already!", "Exactly the speed limit. Nobody drives exactly the speed limit.", "Same gray car. Same sandwich. Two seconds behind me, like in the BOOKLET."],
    lost: "And… no more gray car. They stopped for a yellow light. A YELLOW light.",
    fooled: "The gray car just drove right past me. It's the new look.",
    window: "💬 The gray car", ask: "💬 The two in gray",
    munch: ["*chewing* Don't look. She's looking.", "It isn't a stakeout. It's lunch.", "The blinker? It's been on since 2009. We don't talk about it.", "Eleven feet, four inches. Write it down."],
    walkup: ["Miss Bruck? Two minutes. Dott has a stopwatch.", "Excuse me. Hello. Government.", "We would run, but there's a form for running."],
    hiOwn: "You came to US. Nobody comes to us. Dott, write down that she came to us.",
    hi: "{hi}. Agent Lyne. This is Agent Dott. The Line Office. We care about one thing only.",
    hi2: "Lines. She means lines. Hi! …Are you going to finish that? No? You don't have anything? Okay.",
    knows: n => n === 1 ? "We have one item. Lyne laminated it." : `We have ${n} items. Lyne laminated them.`,
    item: (f, from, to) => `${f.what[0]}${f.what.slice(1).toLowerCase()}. It was in ${from}, and then it was in ${to}. It's the "and then" we don't like.`,
    menu: "So. What would you like to do about it?",
    give: n => `Give it back · ${n} 💰`, blame: "\"It was somebody else.\"", lawyer: "\"Talk to my lawyer.\"", food: "Offer Dott something to eat", no: "\"Am I under arrest?\"",
    paid: "Thank you. We'll put it back on the right side. Your file is closed. I'll miss it, it had good margins.", paid2: "Drive safe! Slower than you do! But safe!",
    blameOk: "*looks at the photo, looks at you, looks at the photo* …She does look different, Lyne. This one's TALLER.", blameOk2: "We're looking for a shorter person. Apologies. Here is a pen.",
    blameNo: "The photo has your name on your license plate. It says LULU.", blameNo2: "It's a very clear plate.",
    lawAsk: "Of course. Which one?", lawNo: "‹ Never mind the lawyer", lawOk: "We'll take that page out. And that page. …Dott, that's the whole folder.", lawLess: "Fine. Fewer pages. Still pages.",
    ate: "*already chewing* Oh, that's good. Lyne, taste this. …Listen. When you see three gray cars in front of you, all with a blinker on, don't get between them. They come over to whatever side you're on. SLOWLY. I didn't say that. My mouth was full.",
    ateL: "Dott. Is that a snack or evidence?",
    noAns: "No. Not today.", noAns2: "We do that on a different day.", walk: "She walked off. Is she allowed to walk off?", walkL: "It's a sidewalk.",
    herald: ["Three gray cars. Three blinkers. That's not traffic. That's a MEETING.", "Why is everybody in front of me so polite?"], tip: "That's what Dott meant! They come over to my side… so I'll show them one, and take the OTHER.",
    horn: ["Hello. Kindly slow down with us.", "Please don't pass. It upsets Lyne.", "This is a federal forty-nine miles an hour."],
    sandwich: "And one BEHIND me. I'm the tuna.",
    away: ["We can't go faster than that. It's posted.", "Let her go. The paperwork for a U-turn is eleven pages.", "Well. She signaled. I'll give her that."],
    got: "…and THAT'S how you don't get invited to a government traffic jam.", tired: "Your file has been moved to a drawer. The drawer sticks. Please don't cross anything for a while. Agent Lyne. (Dott says hi. Dott says also the thing with noodles was very good.)",
    cold: "We are closing your file. Nothing has happened in it. Dott is a little sad. The Line Office.",
    calm: "{hi}. You are doing zero miles an hour. That's very good. Please turn off the car.", calm2: "Hi, Lulu! …Sorry. Hello, person.",
    calmAsk: "There's a bus, and it has a schedule. Shall we?", come: "\"Okay. Okay. I'm coming.\"", calmFood: "\"Dott, there's food in the back.\"", calmNo: "\"I want it written down that you were polite.\"",
    calmYes: "Thank you. Watch your head. Dott, her seat belt.", calmPolite: "It will be written down. Under 'polite.' It's a short column.", calmAte: "Where? WHERE? In the back back or the… oh, there's a DISH.", calmAte2: "Dott! You're blocking the… Dott, that was the car KEY you put down.",
    court: { key: CHARGE, name: CHARGE, weight: 3,
        cop: ["You crossed a line, ma'am. An actual one. It's painted.", "It's one step. People don't realize how much paperwork is in one step."],
        lulu: ["It was the SAME ROAD!", "Nobody told me the road was two roads!"],
        defense: "Your Honor, my client did not cross the line. She was driving. The line was lying there.",
        court: [
            { who: "AGENT LYNE", p: "feds_lyne", text: "She was on this side, Your Honor. Then she was on that side. I have it to the quarter inch." },
            { who: "AGENT DOTT", p: "feds_dott", text: "In her defense, it's a very nice other side." },
            { who: "JUDGE", p: "judge", text: "Whose side are you on, Agent?" },
            { who: "AGENT DOTT", p: "feds_dott", text: "…Which side is the lunch on?" },
        ], nudge: "none" },
    board: { row: "The Line Office", sub: ["", "Somebody is asking about you", "A gray car, with its blinker on", "They would like two minutes", "They are planning something"], head: "Who is asking about you", many: "Who is asking about you", manySub: n => `${n} offices. They don't talk to each other`, beeps: "They think nobody noticed the van. Everybody noticed the van.", drawer: "They leave you alone while nothing new happens. Change your clothes and your car where nobody sees, and the gray car won't know you.", talk: "You can also just walk up to them.", none: "Nothing pinned up." },
};

// ── THE MARSHALS ── for people who broke out, or never came to court. They don't run. They know where she eats, and they are there first.
export const DOOLEY = { name: "Marshal Dooley", emoji: "🥣", color: "#6D5B45", model: "npcMan", colors: { Top: "#8D7450", Bottom: "#4E443A", Hair: "#9E9E9E", Kippah: "#9E9E9E" } };
export const PYM = { name: "Deputy Pym", emoji: "🧥", color: "#4F6B57", model: "npcWoman", colors: { Top: "#5C7A66", Bottom: "#37474F", Hair: "#8D5A3B" } };
/** The rooms she may find them in, and what is on the plate there. home = nobody is ever taken from a mother's table. */
export const PLACES = {
    shopsPizza: { word: "the pizza shop", plate: "a slice, mushroom", col: "#F2B84B" }, shopsBakery: { word: "the bakery", plate: "a rugelach", col: "#B9793F" }, bar: { word: "The Thirsty Scholar", plate: "the soup", col: "#E28A3B" },
    marketStore: { word: "Glatt Mahal", plate: "every free sample there is", col: "#8BC34A" }, clothesShop: { word: "the clothing shop", plate: "a sandwich he brought", col: "#D7A86E" }, ruckusgym: { word: "Pincus's Gym", plate: "a protein kugel", col: "#C9A66B" },
    luluHome: { word: "home", plate: "your mother's kugel", col: "#D8A24A", home: true },
};
export const FTA = "FAILURE TO APPEAR (TWICE INVITED)";
export const MAR = {
    ima: "A marshal was here about you. A big man, very tired. I gave him soup. He asked what you like to eat and where you go for it. I told him everything, he took notes, he asked for the recipe. Lulu. WHY is there a marshal?",
    skipped: "A man called. He says you were invited to court and you didn't come and you didn't even call. I raised you to CALL. He's coming for supper.",
    ask: "💬 Marshal Dooley", door: "💬 Deputy Pym",
    see: [p => `*chewing* I figured. ${p.word[0].toUpperCase()}${p.word.slice(1)}. Your mother said you'd be in.`, p => "Take your time. I'm on the clock and the clock is slow.", p => `Try ${p.plate}. No? More for me.`],
    hi: p => `Lulu Bruck. Dooley. I'm a marshal. I'm not a runner, I'm an eater. *puts down ${p.plate}* You know why I'm here.`,
    hi2: "Again. You're easy to follow. You only like four things.",
    plates: "This is Pym. She doesn't eat. She stands by doors.",
    menu: "So. We could go now. Or you could be clever first. Everybody's clever first.",
    go: "\"Okay. Let me get my sweater.\"", check: n => `Get his check · ${n} 💰`, look: "\"Is that the LAST one?\"", out: "\"I left the oven on.\"",
    goYes: "No handcuffs. They get sticky. We'll do it short, I'll tell them you were nice. What isn't yours goes back. Then all that paper goes in the bin.",
    checkYes: "You're buying? …Then I'm having dessert. Dessert takes me a while. Shoo.", lookYes: "WHERE? *turns all the way round* …I don't see a… Kid? KID?", lookNo: "I have two. I always have two. Sit.",
    outYes: next => `Everybody's oven. Go. I'll see you at ${next}.`, outDoor: "I'd use that door. Pym's standing in it, though.",
    home: "Not at a person's mother's table. There's a rule. I made the rule.", home2: next => `Finish your supper. I'll be at ${next} tomorrow. You didn't hear it from me. You did, but you know.`, homeIma: "He had THREE bowls. Take a sweater, wherever you're going with him.",
    stranger: "Excuse me, miss. You seen this girl? *holds up a photo* She likes mushrooms.", strangerL: "*in a deep voice* Never saw her in my life. She looks nice.", stranger2: "That's what her mother said.",
    run: "Pym. PYM. She's running. …You run. I'll hold your coat.",
    tired: "Your file's closed. I followed you to every counter in two towns and I've gained nine pounds. My doctor says you have to stop. Go to court when they ask you, kid. Bring soup. Dooley.",
    clean: "Heard you squared it with the judge. Good. I'm keeping the recipe. Dooley.",
    court: { key: FTA, name: FTA, weight: 3, cop: ["They sent you two letters. One had a stamp with a BIRD on it."], lulu: ["I thought it was a wedding invitation!", "I RSVP'd! In my HEAD!"], defense: "Your Honor, my client is here now. That's the main thing about appearing.",
        court: [{ who: "MARSHAL DOOLEY", p: "feds_dooley", text: "I found her at the pizza shop, Your Honor. Then the bakery. Then the pizza shop. She's consistent." }, { who: "JUDGE", p: "judge", text: "Is that an exhibit in your hand, Marshal?" }, { who: "MARSHAL DOOLEY", p: "feds_dooley", text: "…It was." }], nudge: "help" },
    row: { title: "A marshal is looking for you", sub: ["He asked your mother where you eat", "He's a patient man, and he's hungry"], page: "He isn't chasing you. He's sitting down somewhere you like.", tip: "He goes where you go most. Eat somewhere new, look like somebody else, or settle it with the court.", next: w => `If you had to guess: ${w}.` },
};

// ── REVENUE & REGRET ── Agent Ziffer has been following her about an island (features/richcrime). For everything else they come in threes, with folding chairs, and wait.
export const CRUMP = { name: "Agent Crump", emoji: "🪑", color: "#5D6B78", model: "npcMan", colors: { Top: "#7A8790", Bottom: "#37424A", Hair: "#BDBDBD", Kippah: "#BDBDBD" } };
export const TALLY = { name: "Agent Tally", emoji: "🧮", color: "#5D6B78", model: "npcWoman", colors: { Top: "#66757F", Bottom: "#3F474E", Hair: "#212121" } };
export const ZIFF = { name: "Agent Ziffer", emoji: "💼", color: "#4E5B66" };
export const UNEX = "UNEXPLAINED COINS";
/** Where money comes from that nobody asked about yet: the words it has in their book. */
export const BOOK = { crook: ["a very good week on Gelt Street", "\"consulting\"", "a tip, but not from a table"], wash: ["laundry, but the shirts are missing", "\"dry cleaning, sort of\"", "a bag, no return address"], evil: ["a shop with a line outside", "\"satisfied customers\"", "leggings, wholesale"], boiler: ["eleven phone calls and a bell", "\"a sure thing\"", "somebody's cousin"] };
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
export const SHOPS = ["Klein Hardware", "Fern's Ferns", "The Button Place", "Pickle Depot", "Ladders & Such", "Mostly Lamps", "Hats, Etc.", "One Shoe"];
export const AUD = {
    ima: "There are three people on the sidewalk with a TABLE. They brought their own chairs. They say they'll wait. I brought them kugel. One of them asked for a receipt for the kugel.",
    letter: "We had a look at your year. It's a wonderful year. We have a question about it, and the question has a table. We are in front of your house. No hurry. Agent Ziffer, Revenue & Regret.",
    wait: "We're still here. Crump has a tan now. The table is federal property, please tell your neighbor. Agent Ziffer.",
    est: "You didn't come down, so we estimated. We're not good at estimating. A judge will tell you the number. We folded the chairs. Agent Ziffer.",
    ask: "💬 The people with the table",
    asides: ["*clack clack clack* …Carry the one.", "Please don't lean on the boxes. That's 2019.", "There's a chair for you. It squeaks. They all squeak.", "Is this your sidewalk? Do you have something that SAYS that?"],
    hi: "Sit, please. We're not here to frighten anybody. We're here to add.", hi2: "She likes to add.",
    how: n => `${n === 1 ? "One line" : `${n} lines`} in the book. I read it out once. You show me the piece of paper that goes with it. That's the whole thing. People cry anyway.`,
    menu: "Shall we begin, or shall we sit here?", begin: "Show them the papers", later: "Not now",
    entry: (day, sum, what) => `${day}. ${sum}. It says here: ${what}. Who gave you a receipt?`, none: "\"I don't have one.\"",
    right: ["*stamps it* That agrees. I don't believe it, but it AGREES.", "Same day. Same sum. Tally, it's beautiful.", "*holds it up to the light* …Hm. Fine."],
    wrong: ["That's a different piece of paper about a different thing.", "*puts on second glasses* No. No, this one's for a ladder.", "Close. We don't have a box for 'close.'"],
    empty: "Honest. I'll put that down as honest. Honest is thirty percent.",
    sum: n => `*the machine prints for a long time* …${n}.`, done: "And that's all. Thank you. You'll get a receipt for the receipts.", allRight: "Every line. Nobody ever gets every line. Crump, take her picture. Not for the file. For US.", short: "You don't have that. Then we'll take what there is, and we'll be sad about the rest. That's the Regret part.",
    leave: "We'll be here. We're always here. It's more of a feeling than an address.",
    court: { key: UNEX, name: UNEX, weight: 2, cop: ["Where did you get it? 'Around' is not a place."], lulu: ["I'm VERY good at finding coins!", "They were on the ROAD! They're ALWAYS on the road!"], defense: "Your Honor, coins float over the highway in rows of eight. Everybody has seen it. Nobody talks about it.",
        court: [{ who: "AGENT ZIFFER", p: "rc_ziffer", text: "We set up a table, Your Honor. We waited. It rained on the boxes." }, { who: "JUDGE", p: "judge", text: "Which boxes?" }, { who: "AGENT ZIFFER", p: "rc_ziffer", text: "I can't say. They're soup now." }], nudge: "none" },
    row: { title: "Three people and a folding table", sub: "In front of your house. They'll wait", page: "Revenue & Regret would like to see the papers for some coins of yours. Listen to the line, then pick the paper with the same day and the same sum.", },
};
