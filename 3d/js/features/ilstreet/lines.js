// features/ilstreet/lines.js — 🧆 every word of the falafel war. Two brothers, Prosper and Rafi Abutbul, haven't spoken in
// nineteen years, since one of them said "more salt". Each of them is a whole person and each of them is right. (It was their
// mother. She shouted it from the window. She has been trying to tell them ever since, and then she noticed that two sons who
// don't speak to each other come to see her on two different days.)
export const SIGNS = {
    s: ["פלאפל שמלאפל", "FALAFEL SHMALAFEL"],
    r: ["הפלאפל השני", "THE OTHER FALAFEL"],
    both: ["פלאפל האחים", "FALAFEL SHMALAFEL"], both2: ["פלאפל האחים", "SAME FALAFEL. SAME BROTHERS."],
    own: ["הפלאפל של לולו", "LULU'S FALAFEL · under new pink"],
    old: ["אבוטבול ובניו", "ABUTBUL & SONS · FALAFEL"],
    sale: { s: ["2 FOR 1", "(don't tell HIM)"], r: ["2 FOR 1", "(1 for 0.5 each)"] },
    menu: { s: ["FALAFEL", "BIG", "BIGGER", "FOR YOU? BIGGER", "FRIES: YES", "SALT: ENOUGH!!"], r: ["Menu", "Falafel, 3 balls, 51 g", "Falafel, 4 balls, 68 g", "Napkin, 1", "Salt: correct"] },
    queue: {
        s: ["I come for the falafel. I stay for the shouting.", "He gave me a fourth ball. I'm not from here. I cried.", "My father stood in this line. Different line. Same Prosper.", "The other one? I never ate there. …Tuesday."],
        r: ["Three balls. Fifty-one grams. Every time. It's very calming.", "He cut my pita with a ruler. I feel seen.", "Don't tell the one across the street you saw me.", "He asked how my knee was. He'd written it down."],
    },
};

export const WHO = {
    s: { name: "Prosper", emoji: "🧆", color: "#B71C1C" },
    r: { name: "Rafi", emoji: "📏", color: "#1E8E8E" },
    m: { name: "Savta Allegra", emoji: "🧕", color: "#6A1B9A" },
};

/** Over the counter, while she works: the brother beside her at the fryer. */
export const WORK = {
    s: { open: ["Balls are coming! Pita OPEN!", "Hands! Smile! PITA!"], miss: ["The pigeons thank you.", "That one had a FUTURE.", "It's fine! I made eleven thousand!"], all: ["Look at her! LOOK at her!", "Three for three! Like my cousin at the wedding!"],
        good: ["Now THAT is a pita.", "I'd eat that. I'd eat that TWICE."], bad: ["What is this, a salad with a grudge?", "He asked for one thing, mami. One."] },
    r: { open: ["Ready? In three. Two. One.", "Hold it level, please."], miss: ["Seventeen grams. On the floor.", "I'll write that one off.", "The pigeon has it. I know that pigeon."], all: ["Correct.", "Three. Yes. Exactly three."],
        good: ["That's… symmetrical.", "I have no notes. I always have notes."], bad: ["That is not what's written.", "He said NO. I heard the no."] },
};
WORK.o = { open: ["I'll fry. YOU catch. My son dropped plenty.", "Eighty-eight and back at the oil. Pita!"], miss: ["Never mind. The cat has to live.", "In my day we caught with TWO hands."], all: ["Look at that. Like Abba.", "All of them! I'm not crying, it's the oil."], good: ["That one I'd serve at a wedding.", "Good. Salt it. GOOD."], bad: ["What did he ask? He asked NICELY, too.", "Prosper did that once. ONCE."] };
/** The customer: how they shout it (the picture of the order does the rest). */
export const CUST = {
    shout: ["Nu? One, quick!", "Sweetie! Over here!", "One pita, I'm parked on a person!", "I was first! He knows I was first!", "For my mother, so do it NICE!", "Hot! Fast! Thank you! Why isn't it ready!", "One. And I'm not in a hurry. HURRY.", "Like always!"],
    again: ["I SAID it already!", "What am I, a radio? Again:", "Listen with the EARS:"],
    perfect: ["Like my mother's. Don't tell my mother.", "Marry my son.", "Finally! Somebody who LISTENS!", "This is a pita with a diploma."],
    ok: ["Fine. It's fine. I'll live.", "Close. In this city, close is a lot.", "Not what I said. But I like it."],
    back: ["What did I ASK for? Take it back.", "This? Give it to the cat.", "No. No no no. No."],
    no: ["I said NO %! NO!", "What's THIS? %! My doctor should see this!"],
};
export const DUEL = { s: ["FA", "LA", "FEL!", "HOT", "HOT", "HOT!"], r: ["THREE", "BALLS", "FAIR", "PRICE", "THANK", "YOU!"],
    ask: "Out-shout him!", win: ["They're coming over! They're COMING OVER!", "Ha! He heard that in his KNEES!"], lose: ["…They went to him. In front of me.", "He practiced. I know he practiced."],
    other: { s: ["ENOUGH! HOT! NOW!", "HERE IT'S BIGGER!"], r: ["CORRECT PORTIONS!", "PLEASE FORM A LINE!"] } };
export const TUB = { tahini: "tahini", salad: "salad", pickle: "pickles", cabbage: "purple cabbage", harissa: "hot sauce", chips: "fries" };

// ── the two of them, a chapter at a time (told after a shift; n = the shifts she's done for him) ──
export const MEET = {
    s: ["You! Pink! You eat HERE, or you eat what HE makes!", "Prosper Abutbul. That's my name on four signs. The painter had a sale.", "Him? Across the tracks? There's nobody across the tracks. There's a… a wall. A wall that sells falafel."],
    r: ["Good afternoon. Three balls, fifty-one grams, one napkin. That's the whole speech.", "Rafi. The sign says The Other because that's what he called me. I had it framed. Then I had it lit.", "I don't discuss the person across the tracks. He opens at seven-oh-four. Not that I look."],
};
export const TALE = {
    s: [
        ["You work like my mother. That's the nicest thing I say, so remember where you were standing.", "See that second apron on the hook? It's nobody's. I wash it every week. It's NOBODY'S."],
        ["Nineteen years. We had one stand, on Agrippas. Abba, Ima, him, me. A line around the block.", "Then the busiest Friday of my LIFE, my back is turned, I'm stirring, and I hear him. In front of forty people. 'MORE SALT!'", "My recipe! My pot! More salt! …I threw a spoon. It was a big spoon."],
        ["My knees are finished. The doctor says sit. I say who'll shout?", "Fridays I bring Ima lunch. She asks me 'and how is everybody?' I say fine. She says 'EVERYBODY?' I say eat, Ima."],
        ["You know what he does? Every Thursday a kid comes, buys one, no words, walks the long way round. I know that kid. It's HIS kid, from the register.", "I give him four balls. …What? He's a growing kid."],
    ],
    r: [
        ["You're accurate. I don't say that. I've never said that.", "I keep a notebook. Every day. Weather, chickpeas, him. Not him. Trends across the street."],
        ["There was one stand. My brother cooked by feeling. I washed the parsley and kept my mouth shut for eleven years.", "Then one Friday I'm bent over the parsley and he yells, over my head, to forty people: 'MORE SALT!' Like I'd done it. Like it was MY fault.", "Then a spoon went past my ear. I took my apron off. He never asked where I hung it."],
        ["On Thursdays I send the boy across for one. Quality control. I eat it in the back, slowly.", "It's too much garlic. It's always been too much garlic. …It's very good. That stays here."],
        ["Tuesdays I sit with Ima. She has the window open, winter too, right over where the old stand was.", "She hears EVERYTHING from up there. And when she says something, believe me, the whole street hears HER."],
    ],
};
/** Lulu, once she's heard both of them tell it. */
export const CLICK = ["Hold on. HE heard it behind him. And HE heard it over his head.", "So neither of them said it. Then who—", "…Whose window was open?"];

// ── what they ask her ──
export const MENU = {
    s: { ask: ["Nu! Working or watching?", "Pink one! The apron's hot!"], work: "🧆 Put me behind the counter", eat: "Eat one", talk: "So how's business?", more: "Something else…", bye: "👋 Later" },
    r: { ask: ["Good. You're on time. For something.", "The counter's clean. Shall we?"], work: "🧆 Put me behind the counter", eat: "Eat one", talk: "So how's business?", more: "Something else…", bye: "👋 Later" },
    state: { up: { s: ["Listen to that line! That's not a line, that's a PARADE!", "He's got a cat over there. ONE customer. The cat."], r: ["Up eleven percent. I allowed myself a second napkin.", "He's shouting more and selling less. I have a graph."] },
        down: { s: ["It's the tourists. It's the weather. It's HIM.", "I gave a man a pita for free and he said 'maybe tomorrow'."], r: ["It's quiet. I like quiet. I like it less than I thought.", "The cat sat on my scale. Four kilos. It's the best sale I had today."] },
        even: { s: ["Even! EVEN! Nineteen years and we're EVEN!"], r: ["Fifty-fifty. To the ball. I counted his."] } },
    shut: { night: ["Closed. Even falafel sleeps.", "The oil's still warm. The brothers aren't."], holy: ["Shut. Two shutters down, side by side. For one day they match."] },
    tired: { s: "One more? The whole street already ate, mami. It'll be a thin one.", r: "We can. But by my numbers this street is full. Expect less." },
    poor: "Half price today. Pay me with your face.",
};
export const EAT = ["Oh. OH. That's the whole street in a pita.", "There's tahini on my elbow. Worth it.", "Hot. Hot hot hot. …Another one?"];

// ── the side business ──
export const SPY = {
    offer: { s: ["Come here. Closer. You could work for… the wall. One shift. And look in his little notebook.", "What he puts in it. Page one. I'm not jealous, I'm CURIOUS. There's an envelope in it for you."],
        r: ["A hypothetical. If someone took one shift across the street, and that someone read the card taped inside his cupboard…", "I'd be grateful. In an envelope. Labeled."] },
    yes: "🤫 I'll take a look", no: "I don't spy on brothers", tell: "🤫 He sent me to spy on you",
    peek: { s: "the card in his cupboard", r: "his notebook" },
    got: { s: ["'Two spoons cumin. One of coriander. A THIRD of what Rafi would use, ha.' …He wrote ha. In a recipe."], r: ["'Soak 14 h. Rest 40 min. Prosper rests his for 20, that's why they're better. DO NOT TELL HIM.'"] },
    caught: { s: ["What are you doing in my CUPBOARD?", "The spoons are on the LEFT. That's not the left."], r: ["That's my notebook.", "The page was at eleven degrees. It is now at fourteen."] },
    report: { s: ["HA! Forty minutes! He RESTS them! Like GUESTS!", "…What else did it say? About me. Did it say about me?"], r: ["Cumin. Two. I knew it. I KNEW it. …He wrote 'ha'?", "He used to write 'ha' in my schoolbooks."] },
    twice: { s: ["He sent YOU to ME? I'm— touched. I'm FURIOUS. Here. Tell him it's cinnamon. TELL him."], r: ["He paid you to read my handwriting? …Was it legible? Take this. Tell him I use rosewater."] },
};
export const SWAP = {
    offer: { s: ["You know what I'd love? One morning. ONE. Where people walk up to HIM and get ME.", "The boards are only on hooks. I never said that. And at night nobody looks up. They look at their phones."],
        r: ["The boards hang on two hooks each. Four hooks. Ninety seconds. I timed a similar… hook.", "I'm not asking. I'm describing hooks."] },
    yes: "🌙 Hooks. Got it.", no: "I'm not touching the signs",
    off: "TAKE THE SIGN DOWN", on: "HANG IT HERE", hint: "Only when the street's not looking", seen: ["HEY! What are you doing with that SIGN?", "I SEE you! Everybody sees you! It's a STREET!"],
    heavy: ["It's bigger than me. It's a whole DOOR.", "If anybody asks, I'm a very short billboard."], done: ["Done. Nobody saw. Except that cat. The cat won't talk.", "Tomorrow is going to be SO confusing."],
    morning: { s: ["They came to HIM and asked for ME! And he had to say it! He had to say my NAME!", "Nineteen years he didn't say my name. …He said it right."], r: ["Forty-one people asked him for The Other. He said 'I'M the other?!' I heard it from here.", "It's a good word, the way he says it."] },
};
export const RECIPE = {
    find: "THE TAHINI PAGE", took: ["It's one page. It's mostly a stain. It's the best tahini on Yaffo."], offer: "🤫 I have his tahini page",
    sold: { s: ["Lemon. LEMON first. He puts the lemon FIRST. …That's how Abba did it.", "Take this. And don't tell me where it's from. I know where it's from."], r: ["No quantities. 'Until it looks right.' THIS is what I've been up against.", "…It's Abba's handwriting. Here. Take the envelope. Leave the page."] },
};
export const FOUND = {
    one: { s: ["You were in the notebook, you were in the cupboard, you were in the ENVELOPE!", "What did he pay you? Give it. To ME. And no falafel! Go!"], r: ["I've been keeping a column with your name on it. It's a long column.", "I'd like back what he paid you. And your apron. Folded."] },
    both: ["Is that— he's crossing the TRACKS.", "He's crossing too.", "(They stand a meter apart. The whole street stops chewing.)", "Did she sell you my page?", "Did she sell you MINE?", "…Nineteen years, and the first thing they said to each other was about ME."],
    banned: { s: "You? No. You're not hungry. I've decided.", r: "Our records show you're banned. I'm the records." },
    city: ["Aren't you the falafel one? Not here, motek.", "We heard. Everybody heard. There's a drawing of you."],
};

// ── their mother ──
export const SAVTA = {
    first: ["Sit. No, there's one chair, I'm on it. Stand nicely.", "Eighty-eight. I had two boys and one stand. Now I have two stands and two boys, and I can't get them in one kitchen."],
    small: ["The shutter? That was us. I tell people it's closed for lunch. Nineteen years, a long lunch.", "That one brings me too much. That one brings me exactly enough. I give the difference to the cat."],
    ask: "Did you shout 'more salt'?", askNo: "👋 Just saying hello",
    bring: ["…Who sent you.", "Bring me one from each. Don't tell me which is which. Then we'll talk."],
    bringing: "Two pitas. One from each. And don't let them see you carry the other one.",
    taste: ["Mm. Lemon first. That's mine. That's what I taught them.", "And this. Mm. …The same. It's the SAME. These two donkeys.", "It needs MORE SALT!"],
    heard: ["(Four windows open. A man on the corner puts down his bags.)", "…That voice. That's the voice. You SAID it."],
    why: ["Of course I said it! From the window! It needed SALT!", "I told them that night. He said 'Ima, don't cover for him.' The other one said the same. Word for word! They're the same person!",
        "Then Prosper came on a Friday. Alone. And Rafi on a Tuesday. Alone. Before that they came together, and talked to each other, over my head, about parsley.", "Now they talk to me. After their father… it was a quiet house, mami. So I stopped explaining so loudly."],
    now: "Come. You have two stands to visit, and I have one coat.", yes: "🤝 Tell them. I'll walk with you.", no: "🤫 I'll keep your secret", kept: ["You're a good girl. Or a clever one. Come back when you've decided."],
    sorryAsk: ["They threw you out. BOTH? Together? …They TALKED?", "What did they say? In what order? Did he look at him?"], sorry: "💐 I brought you flowers. Can you talk to them?", sorryGo: "Go back. Say Ima says. They'll grumble. Let them grumble.", sorryPoor: "Flowers first. I have standards.",
};
export const PEACE = [
    ["m", "Prosper. Rafael. Come OUT here."], ["s", "Ima? You came DOWN? Who carried you?"], ["r", "Ima, it's eleven degrees, where's your—"],
    ["m", "It was me."], ["r", "What was you?"], ["m", "MORE SALT! From the window! ME!"],
    ["s", "…You?"], ["r", "I thought he—"], ["s", "I thought HE—"],
    ["m", "Nineteen years I tell you. Nobody listens to the woman with the recipe."],
    ["r", "You threw a spoon at me over THIS?"], ["s", "It was a small spoon."], ["r", "I have it. It's thirty-eight centimeters."], ["s", "You KEPT it?"],
    ["r", "…You kept my apron."], ["s", "It's NOBODY'S apron." ], ["s", "Come. It's washed. Come, put it on, there's a LINE."],
    ["m", "Good. Now it's settled. And you both come Friday. TOGETHER. And you talk to ME."],
];
export const PEACEFUL = { s: ["He's in MY kitchen, measuring my HANDS. I've never been so annoyed. Sit! Eat!", "Nineteen years I shouted at a wall. Now the wall shouts back. It's much better."], r: ["He salts by feeling. I weigh what he felt. We're within a gram.", "The sign still says Other. We agreed to disagree. We AGREED on something."] };

// ── her own ──
export const OWN = {
    sell: { s: ["Mami. Sit. My knees and I had a talk. Take the stand. Somebody should shout who still has knees.", "Not for free! I'm sentimental, not a museum."], r: ["The numbers say stop. I checked them four times. I'd rather it was you.", "I've prepared a document. It's one page. I cried on the second copy."] },
    third: "A third stand. Between two brothers. In the MIDDLE. That's either a business or a wedding seat.",
    buy: "🔑 Buy it", no: "👋 Not today",
    prep: "How many portions?", price: "And the price?", open: "Open up!",
    left: n => `${n} ${+n === 1 ? "portion" : "portions"} left over. The pigeons are catering a wedding.`, sold: "Sold out! SOLD OUT! There's a man licking the counter!", dear: "They read the price. They laughed. They took a PICTURE of the price.",
    inspector: ["Whose stand is this? Where's the paper? The one with the stamp.", "No stamp, no stand. That's the fine. The falafel I'll take for evidence. One. Two."],
};
export const TEXTS = {
    hook: { from: "DODAH RUCHIE", emoji: "👵", color: "#8D3B2E", thread: "ruchie", msg: "Mamaleh you want a job for an hour? The two falafels by City Hall. Both of them need hands. DON'T mention one to the other. Don't mention salt." },
};
