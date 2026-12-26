// features/onpaper/data.js — every number and line of 📄 AN APARTMENT ON PAPER (roadmap 111 · 11, ci/il-sea; plan 3d/docs/next/ISRAEL2.md). Tel Aviv.
// No real builder, bank or person. Kobi is a man with optimism; jokes about contractors everywhere, about nobody's people.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]onpaper=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\b(onpaper|all)\b/.test(Q);

/** Shares of the flat's price unless it says coins. */
export const TUNE = {
    price: [2800, 4200], floors: 6,
    deposit: 0.20, floor: 0.11, keys: 0.14, late: 0.008,          // 0.20 + 6 × 0.11 + 0.14 = 1; every day lost to the holidays costs a little at the keys
    bank: 0.03,                                                   // the bank's paper: if he goes, she gets her money
    hush: 0.05, flaw: 0.075, find: 0.6,                           // an envelope for a hollow column; what a found one takes off; how often a buyer's nephew finds it
    gain: [-0.05, -0.02, 0.01, 0.04, 0.07, 0.10, 0.13, 0.17],     // on top of what she's paid, by floors standing; the last: finished, with keys
    haggle: { good: 0.03, plain: 0, bad: -0.03 },
    extra: { cost: 0.16, worth: 0.13, fine: 0.18, down: { real: 0, homemade: 0.4, none: 0.62 } }, permit: 80,
    gone: { bank: 0.97, none: 0.35 },
    tired: { k: 1, max: 0.04, keep: 0.012 },                      // the street has heard her sell before
};
export const KINDS = { solid: { p: 0.45, fault: 0.25 }, thin: { p: 0.33, fault: 0.6 }, gone: { p: 0.22, fault: 0.6 } };
/** Why it isn't today. a = the answer that gets a floor out of him (index); the other two get "after the holidays". */
export const EXCUSES = [
    { x: "The sand is late.", o: ["Take your time.", "The BEACH is two streets away, Kobi.", "What is sand for?"], a: 1, y: "…Huh. Yossi! BEACH!" },
    { x: "The crane is afraid of the wind.", o: ["What wind? Your cigarette smoke goes straight UP.", "Poor crane.", "I'll come back in the spring."], a: 0, y: "It does go straight up. YALLA, up!" },
    { x: "I'm waiting for a form.", o: ["Which form?", "Forms take time.", "You're holding it. It's your lunch plate."], a: 2, y: "This? This is… oh. This IS the form." },
    { x: "The workers are at a wedding.", o: ["Mazel tov!", "On a Tuesday, at ten, in helmets?", "Whose wedding?"], a: 1, y: "It was a small wedding. It's over. They're back. LOOK, they're back." },
    { x: "Tomorrow. First thing.", o: ["Tomorrow is fine.", "Today is tomorrow. You said it yesterday.", "What time tomorrow?"], a: 1, y: "I did say that. I hate when they write it down." },
    { x: "The concrete is thinking.", o: ["What is it thinking about?", "It's thinking you should pour it.", "Let it think."], a: 1, y: "Concrete that talks back. Like my daughter. POUR!" },
    { x: "The engineer has a cold.", o: ["Tell him to feel better.", "I brought him soup. He's standing behind you.", "Can you catch it from a building?"], a: 1, y: "Shimon! You're well! We're all so happy! WORK!" },
    { x: "There's a cat in the mixer.", o: ["Awww.", "He's sitting NEXT to it. He's the only one here working.", "What's his name?"], a: 1, y: "He's the foreman. Fine. If the cat is ready, we're ready." },
    { x: "The neighbor complained about the noise.", o: ["I asked her. She complained about the QUIET.", "She's right.", "Work more softly."], a: 0, y: "She WHAT? …Nobody ever complained about that before. BANG something!" },
    { x: "It's too hot to go up.", o: ["It's cooler up there. That's why people pay for it.", "It really is hot.", "Go down, then."], a: 0, y: "…That's true. That's on my own poster." },
    { x: "I left the plans at home.", o: ["Go get them.", "You drew them on that wall. In ketchup.", "What do you remember?"], a: 1, y: "It's a good drawing. It's a REALLY good drawing. Follow the ketchup!" },
    { x: "After the holidays.", o: ["Which holidays?", "Okay, after.", "It IS after the holidays."], a: 2, y: "It's… what month is it? BOYS! It's after the holidays!" },
];
export const NAME = "THE ALMOST TOWER";
export const KOBI = {
    who: "Kobi the contractor", emoji: "👷", color: "#E65100", colors: { Top: "#E65100", Bottom: "#455A64", Hair: "#4E342E" },
    hello: ["You're standing in your living room. A little to the left. THERE. That's your living room.", "You see a hole. I see a hole with a balcony."],
    pitch: p => `Four rooms, a sun balcony, a sea view if you lean. On paper: ${p.toLocaleString("en-US")} 💰, a floor at a time. What can go wrong? Don't answer.`,
    bankQ: "The bank's paper? If I disappear, they pay you back. Where would I disappear to? …It costs a little.",
    signed: ["Mazel tov! You're the owner of some air!", "Sign here. And here. And here, that's my mother's birthday card."],
    after: ["After the holidays.", "After the holidays. God willing. Bli neder.", "Come after the holidays. We'll sit."],
    done: ["That's today's. Concrete needs a night. So do I."],
    early: "Today you already got a floor out of me. Tomorrow. Tomorrow REALLY.",
    broke: "For a floor I need the money for a floor. The poster you can keep.",
    keys: "It's… finished. I never finished one before. What do people do now? …The keys! Somewhere here are keys!",
    fix: ["Hollow? HOLLOW? …It's a little hollow. Boys, again. She has ears."],
    hush: h => `Shhh. Here's ${h} 💰. You heard nothing. It's a MODERN column. It breathes.`,
    solid: ["That one's solid! You see? You hurt its feelings."],
    extraQ: c => `Come here. Closer. The plan says six floors. Who counts? For ${c.toLocaleString("en-US")} 💰 there's a seventh. A penthouse. On paper it's a "water tank".`,
    extraUp: "Seven! SEVEN! It looks like it was always there!", extraDown: "The inspector counted. Who COUNTS?! It comes down, and there's a fine. I told you it was a water tank.",
    extraReal: "You have the PAPER? A real one? With a stamp? I've never seen one. Can I hold it?",
    favor: "SHE knows him?! Why didn't you SAY? For him there are no holidays! UP!",
    how: { solid: ["We're a boring site. We come, we build, we go home. It's embarrassing."], thin: ["Everything's beautiful. Don't touch that. Everything's beautiful."], gone: ["Fantastic. You like my car? New. Cyprus is nice this time of year. No reason."] },
    ring: ["*his phone* …I can't talk, I'm in a meeting. I'm in a meeting with a LADY.", "*his phone* …Tell them I'm in the hospital. No, the good one."],
    bags: ["That? That's my lunch. It has wheels.", "I travel light. I mean: I don't travel."],
};
export const GONE = {
    note: ["BACK IN 5 MINUTES", "(it has been a while)"], see: ["The booth is empty. The suitcase is gone. There's a note.", "Five minutes. He took his CHAIR for five minutes?"],
    bank: v => `The bank's paper holds: ${v.toLocaleString("en-US")} 💰 back. I am SO grown up.`, none: v => `The buyers sold his crane. My share: ${v.toLocaleString("en-US")} 💰.`,
};
/** The lady on the balcony across the street. She has seen it all, and says it by what is really true. */
export const MAZAL = { who: "Mazal, second floor", emoji: "👵", color: "#8E24AA", key: "npcWoman", colors: { Shirt: "#8E24AA", Skirt: "#4A148C", Hair: "#ECEFF1" },
    solid: ["This one? He comes at six. He sweeps after himself. I have nothing to say about him. It's killing me.", "Four workers, and all four WORK. I count them with my coffee."],
    thin: ["He's here, he's not here. He pours like he's paying for it himself. Knock on things, sweetheart.", "Yesterday I heard a column cough."],
    gone: ["New car, a tan in January, two phones. I had a husband like that. For a week.", "His last building? What last building. Exactly."],
    near: ["He carried a suitcase in this morning. In August my cousin's contractor did that. We got a postcard.", "One worker, and he was asking ME where Kobi is."],
    fine: ["It's going up. It blocks my view. Mazel tov."], home: ["You're the new one? You walk like somebody who takes her shoes off. Good."],
};
/** Who buys paper. His worry → three things to say (g = good, p = plain, b = bad). */
export const BUYER = { who: "Dr. Ra'anan, dentist", emoji: "🦷", color: "#00838F", key: "npcMan", colors: { Top: "#ECEFF1", Bottom: "#37474F", Hair: "#90A4AE" },
    hello: ["I only buy what I can't see. With teeth I see everything. I need a rest."],
    worry: [
        { q: "Is there a sea view?", g: "From the balcony, if you lean. Everybody leans.", p: "There's a view.", b: "There's a very nice wall." },
        { q: "Is it quiet?", g: "The neighbor complains when it's quiet. That's how quiet.", p: "At night.", b: "What?" },
        { q: "Will it be ready on time?", g: "No. But I'm the one who gets a floor a day out of him.", p: "Probably.", b: "After the holidays." },
        { q: "What's wrong with it?", g: "The contractor is an optimist. The columns I knocked on myself.", p: "Nothing.", b: "Which floor?" },
        { q: "Why are you selling?", g: "I want to buy the next hole.", p: "I need the coins.", b: "No reason. NO reason." },
    ],
    nephew: n => (n ? `My nephew knocked. ${n === 1 ? "One column says" : n + " columns say"} hello from the inside. I'm taking that off.` : "My nephew knocked on everything. He's disappointed. He likes finding things."),
    offer: v => `For the paper: ${v.toLocaleString("en-US")} 💰.`, offerKeys: v => `With keys? ${v.toLocaleString("en-US")} 💰.`, yes: "Done! I'm going to stare at this poster all night.", no: "Think about it. I'll be here. I like the hole.",
};
export const SAY = {
    poster: ["The people on the poster are so happy. One of them is walking a dog on the roof."], model: ["Tiny trees! TINY TREES! There's a tiny me!", "In the model there's a pool. In the hole there's… also water."],
    first: "I own a flat! It's… up there. Where that bird is.", up: ["It's going UP! That's a FLOOR! I know that floor!", "Yesterday this was sky!", "Look at it! It has a CEILING!"], knock: ["Tock.", "Tock."], hollow: ["…That one said TONK."],
    chalk: "This one. It's hollow. I drew a face on it.", allgood: ["Three columns, three tocks. Beautiful."], keys: "KEYS! Two of them! One doesn't fit anything!", sold: ["I sold a flat I've never been in. I'm a REAL Tel Avivi."], fine: "It came down. I watched my penthouse go past me.",
    shabbos: "Shabbos. The site is quiet. For once it has a reason.",
};
export const ASK = { buy: "📝 Buy it on paper", bank: "🏦 With the bank's paper", nobank: "Without. I trust your face", how: "How is it going?", floor: "The next floor", favor: "🫱 I know somebody you know", keys: "🔑 Pay for the keys", sell: "🦷 Sell my paper", sellflat: "🦷 Sell the flat", extra: "The seventh floor", extraReal: "The seventh floor, with a real permit", extraFake: "The seventh floor, with a \"permit\"", no: "Not now", keep: "I'm keeping it", take: "Sold", fix: "Do it again, solid", hush: "👀 I heard nothing", ok: "Okay" };
export const PIN = { id: "tlv:almost", name: "The Almost Tower", good: "🕳️ a flat that is still a poster · pay a floor at a time · knock on things" };

/** 🪑 THE BUILDING'S COMMITTEE (vaad.js): she missed the meeting, so she's the chairwoman. */
export const VAAD = {
    who: "Mazal, second floor", elect: ["We had a building meeting. You weren't there. Mazel tov, you're the chairwoman.", "It isn't an honor. It's a key, a flashlight, and people."],
    board: "📋 THE BUILDING'S BOARD", list: { lift: "🛗 The elevator is stuck", tank: "💧 The tank on the roof", b3: "💸 3B doesn't pay" }, none: "Nothing on the board. Somebody wrote \"FINALLY\".",
    lift: { who: "A voice in the elevator", hello: ["HELLO? I'm between two and three! I've been between two and three since the soup!", "I have groceries! The ice cream is becoming a drink!"], label: "🔧 TURN THE CRANK", up: "UP! Up up up!", down: "DOWN! Down a little!", there: "THAT'S A FLOOR! I can see a FLOOR! You're a wonderful chairwoman!", far: "That's the ROOF! I don't live on the ROOF!" },
    tank: { start: "Mazal: “It drips on my laundry. My laundry was already wet. Now it's wetter.”", label: "🔧 TIGHTEN IT", names: ["the hot one", "the cold one", "nobody knows"], wrong: "Somebody in the shower: “HEY!”", done: "It stopped. The whole building said “ahhh”." },
    b3: { who: "3B, through the door", hello: "Who is it? If it's about money, I'm not home. If it's cake, I'm home.",
        rows: ["It's the chairwoman. Can I come in for a minute?", "🎂 It's cake.", "📋 Then your name goes on the board downstairs."],
        listen: ["Pay? I DO pay! Every month since 1994! To Mr. Zilber, next door!", "…There's no Mr. Zilber on this board? Whose committee have I been PAYING?"],
        cake: ["…There's no cake. You said cake. This is why people don't open doors."], board: ["You wrote my NAME? Fine. I wrote yours under it. And a drawing."],
        done: "He came down with the envelope from next door, and Mr. Zilber, and a chair for Mr. Zilber. Now the building has two committees and one of them has cake." },
    thanks: ["The building thanks you. The building will also complain tomorrow.", "Eleven years we waited for that. I'll find something else."],
};
export const FLAT = { name: "Your flat in the Almost Tower", he: "הדירה שלך", emoji: "🗝️", good: "🗝️ your own bed in Tel Aviv, free · 😴 Rested + jet lag gone · a balcony (lean for the sea) · your day starts here",
    arrive: ["My FLAT! It smells like paint and ambition.", "Home. The Tel Aviv one. I have a Tel Aviv one!"], sleep: ["My own bed. In my own air. ZZZ."], morning: ["Good morning, Tel Aviv! The tap says good morning too. By itself.", "I woke up on the SIXTH FLOOR. I remember when this was a bird."],
    view: ["If I lean… more… THERE. Blue. That's the sea. I own that bit.", "Down there is the hole's neighbor's cat. We wave."],
    flaws: ["The light switch for the bedroom is in the shower. It's a modern column. It breathes.", "This door is taller on one side. So is the wall. They agree.", "I put a ball on the floor. It went home."], none: ["I knocked on every wall. Tock. Tock. Tock. I'm so proud."] };
