// features/bigshot/shop-data.js — 🏷️ SHE BUYS THE PLACE THAT ANNOYED HER (landing 3): the insults, the haggle, the contract, the rule, what comes of it.
// The shops are the storefronts' own one-joke shops and the people who run them (storefronts/data.js › SHOPS): {who} = his name, {shop} = the sign.
// Hers in a small, honest way: a sign, one rule, a rude man with a contract. It makes exactly nothing, and sold back it brings less than she paid.
export const SHOP = {
    rude: 0.24, first: 2,           // how often somebody is rude to her (seeded by the shop + the played day) · …and surely by her … visit to a shop
    base: [2600, 4800],             // what such a store is worth, by the store
    ask: 1.5, seen: 1.2, more: 1.2, // he sees her coming: × what it's worth · × with her people behind her · × for every store she bought before
    drop: 0.84, tries: [1, 3],      // each time she turns to the door he comes down · how often before he's insulted (by the store + the day)
    back: 0.6,                      // what he gives her for it, if she's had enough of it
    third: 3,                       // from this many the Shmooze counts
};
/** Not for sale to a girl in a mood: books and Yom Tov things (nothing holy is a joke here), a school, and a grandmother who only wants her to sit. */
export const NEVER = /SEF[AO]RIM|SUKKAH|GLATT|KOLLEGE|TUTOR|SHABBOS|SIT DOWN|SHPILKIS|APPETIZING/i;

/** What he says to her. by shop, else one of ANY. [the insult, when she asks "What did you say?"] */
export const INSULT = {
    "LAMP LAMP LAMP": ["You want it turned ON? These are for LOOKING.", "I said it's a lamp store. What part was dark?"],
    "THE WORLD'S BEST MUG": ["Put that down. It says World's Best. It doesn't say YOU.", "I said what the mug said."],
    "HALF A TOWEL": ["You break it, you bought it. You looked at it. That's half.", "Half. Like the towel."],
    "MR. KEY": ["No questions. That was a question. You had a face like a question.", "THAT was one too."],
    "TWO CHAIRS BARBER": ["Not that chair. Not that one either.", "There are two chairs. You're asking me to COUNT for you?"],
    "PICKLE PARADISE": ["Those are for people who understand pickles.", "I watched you hold one. I've seen enough."],
    "SOLE SURVIVOR SHOE REPAIR": ["*looks at her shoes. closes his eyes.* No.", "I can't unsee them, miss."],
    "CARPET DIEM": ["You're standing on nine thousand dollars. LIGHTER.", "Lighter than that."],
    "THE TINY FURNITURE CO.": ["You're too big for this store.", "It's not an insult. It's a measurement."],
    "OPTICAL ILLUSIONS": ["I've seen you before. I didn't like it then either. Better? Or worse?", "One… or two? It's the same picture. It's you."],
    "WIG OUT SHEITELS": ["That's your REAL hair? …On purpose?", "I said it's brave."],
};
export const ANY = [
    ["For you it's seven. The sign says five. The sign is for customers.", "I said seven. Now it's eight."],
    ["*on the phone* One second. …One MORE second. No, nobody. Somebody. Nobody.", "I told my sister nobody's here. Are you going to make me a liar?"],
    ["Take a number. …I know you're the only one. FORTY-ONE!", "You're sixty. We'll get there."],
    ["We don't do… *waves a hand at all of her* …that.", "That. The whole situation."],
    ["Are you buying, or are you just making the store look smaller?", "It's a small store. I need it to look like a store."],
];
export const L = {
    ask: "Ask what he just said", askHer: "Ask what she just said", still: "💬 {who}, about before", boss: "💬 {who}",
    rows: ["I'm buying this store", "Do you know who I am?", "You know what? You're right", "‹ Let it go"],
    who: ["You're the one who's blocking the counter.", "Somebody's niece. Everybody's somebody's niece."],
    whoRows: ["I'm the one who's buying it", "‹ …Never mind"],
    right: "I'm… right? Nobody ever said that. *holds on to the counter* My wife should have been here. …You're not so bad. You're bad. But you're not SO bad.",
    letGo: "Good. Go. Take your people. Close the door. It's a door, it closes.",
    notForSale: "It's NOT for sale. My grandfather opened this store with his own two hands. …How much were you thinking?",
    seen: "I see you coming. I see the big one with the glasses. So it's {n}.", plain: "For you? {n}. That's with the bell on the door. The bell is a family bell.", again: "The avenue talks, Miss Buys-Everything. {n}.",
    priceRows: ["Deal · {n} 💰", "That's too much. Goodbye", "‹ Another time"],
    stop: ["WAIT!", "Where are you GOING?", "The door STICKS!"], wait: ["You didn't let me finish. {n}. I was still talking.", "{n}. And I fix the door. It was never a good door.", "{n}. My grandfather is turning over. He's fine. He's in Florida."],
    insulted: "Then GO! Go! It was never for sale! …Come tomorrow. I'm calmer tomorrow.",
    cold: "I'm still insulted. I said tomorrow. It isn't tomorrow.",
    broke: "With WHAT? I can hear your pocket. It's quiet.",
    sold: "*counts it twice. looks around the store.* So. It's yours. And I'm out of work. At MY age. *sits down behind the counter anyway*",
    contract: "You need somebody to stand here. I stand here thirty-one years. What does it say in my contract?",
    contractRows: ["Stay as you are", "You stay, but polite", "You can go home"],
    contractSays: { rude: "Clause one: rude. *signs it* I would have paid YOU for that clause.", polite: "Po… pol… *writes it down to see how it looks* Is there a number I can call?", back: "Home. Fine. I'll go HOME. *puts on his coat. stands there in it.* Who's going to yell at the delivery man?" },
    rule: "And the house rule? Every owner has one. My grandfather's was NO SINGING.",
    board: "It's on the wall. In your handwriting. I would have used a ruler.",
    owned: "Boss.", outside: ["LULU'S", "under new", "management", "(he's still here)"],
    after: ["Boss. Somebody touched the thing. I yelled. We're good.", "It's quiet. I don't like it. I went outside and yelled at a bus.", "My cousin asked who I work for. I said a girl with a cup.", "You want to see the books? There's one book. It's a small book."],
    afterRows: ["How's my store?", "Sell it back to him · +{n} 💰", "‹ Carry on"],
    backSays: "You're giving it BACK? For LESS? *hugs the counter* I missed you. Not you. The counter.",
};

/** The one rule: it goes on the wall and it really holds. pal: the walls. chair: somebody sits. lines: what he says from now on. twist: what comes of it (her next visit). */
export const RULES = [
    { id: "pink", row: "Everything is pink", wall: ["EVERYTHING", "IS PINK"], pal: ["#FCE4EC", "#F48FB1", "#D81B60"], lines: ["It's pink. I'm pink. My lunch is pink.", "A pigeon came in. It left pink. I don't ask.", "Welcome to the inside of a flower. What do you WANT?"],
        twist: { q: "A big man came in. He looked at the walls. He cried. He says it's like being inside a hug. He wants to come every day.", a: [["Let him", "He's in the corner. He brought a little pillow. It's pink. Of course it's pink.", { react: { kind: 1 } }], ["Charge him by the hour", "I told him. He paid in compliments. I have forty compliments. Nobody takes them.", {}], ["Paint it back", "*with the brush already in his hand* I had the paint READY.", { unpink: true }]] } },
    { id: "morning", row: "Everybody says good morning", wall: ["SAY", "GOOD MORNING"], lines: ["GOOD MORNING. I know what time it is. It's the RULE.", "Good morning. *through his teeth* Good. Morning.", "Good morning! There. I said it. Now you."],
        twist: { q: "A man answered 'Good EVENING.' There's no rule for that. We've been looking at each other since four o'clock. He's still outside.", a: [["Evening counts", "He cried out 'I KNEW it.' He bought two. He doesn't know what they are.", { react: { kind: 1 } }], ["It's morning if I say so", "I told him. He set his watch. He's having breakfast.", { react: { wild: 1 } }], ["Then you say good evening", "Two rules? In one STORE? What is this, a government?", {}]] } },
    { id: "chair", row: "Whoever's tired sits down", wall: ["TIRED?", "SIT DOWN"], chair: true, lines: ["He came in Tuesday. He's still tired.", "Shh. He's sleeping. …WHAT DO YOU WANT? …Shh.", "I dust him. In the mornings. He says thank you."],
        twist: { q: "The man in the chair. He brought slippers. Today he brought a lamp. His mail comes here.", a: [["Bring a second chair", "Now there's a line for the chairs. They're very quiet. It's the best line on the avenue.", { react: { kind: 2 } }], ["Ask him his name", "Eleven days, and nobody asked. It's Yosef. He used to own a chair store.", { react: { kind: 1 } }], ["He can help out", "He holds the door with his foot. From the chair. He's excellent.", {}]] } },
    { id: "no", row: "Nobody ever says no", wall: ["WE NEVER", "SAY NO"], lines: ["Do we have it in blue? *sweats* We have it in… YES.", "Yes. Yes! Of course, yes! *whispers* Help me.", "A lady asked if I'm happy. I had to say YES."],
        twist: { q: "A man asked me, 'Can I have the store?' And there's a RULE. So he has the store. You have to sign something, and I think he's measuring.", a: [["Ask HIM for the store", "'Can I have it back?' …He had to say yes! It's the RULE! You're a genius, and I need to lie down.", { react: { wild: 1 }, tale: "yes" }], ["You may say no once a day", "*closes his eyes* NO. …Oh, that's good. That's so good. I'm saving tomorrow's.", {}], ["Let him have a shelf", "He has a shelf. He put a sign on it. It's the best shelf we have.", { react: { kind: 1 } }]] } },
];
export const DEAL = {      // what comes of the contract, the visit after that
    rude: { q: "A letter came. From a lady. I told her that her hat was a mistake. She writes: 'Finally.' She's bringing her sisters.", a: [["Give them each one insult", "Three sisters. I did the hats, the coats and the driving. They TIPPED me.", { react: { wild: 1 } }], ["Say sorry to the hat", "I wrote to the hat. Two pages.", { react: { kind: 1 } }]] },
    polite: { q: "I was polite the whole week. Nobody came. They stood outside, they heard 'How may I help you,' and they went home. They came for the YELLING, boss.", a: [["Yell. Until noon", "WHAT ARE YOU LOOKING AT?! …*wipes his eyes* Thank you. Thank you.", { deal: "rude" }], ["Politeness takes time", "How… may I… *grips the counter* …help you. It's like chewing glass, and the glass has manners.", {}]] },
    back: { q: "I was in the neighborhood. I thought I'd look in on the new person. There IS no new person. *takes off his coat* Move.", a: [["Welcome back", "I never left. I was across the street. In the coat. For six days.", { deal: "rude", react: { kind: 1 } }], ["I'll do it myself today", "You? Ha. *pulls up a crate* …No, no, go on. Sell something. I want to see this.", { deal: "rude", react: { wild: 1 } }]] },
};
export const BOOKS = { q: "I did the books. All year, up, down, in, out. And at the bottom: zero. Not one coin more. Not one less. You know how HARD that is?", a: [["Frame it", "It's next to the rule. People come in to see the zero.", { react: { trusted: 1 }, tale: "zero" }], ["Zero is a good number", "It's round. It doesn't owe anybody. I should have married a zero.", {}]] };
/** The man in the chair. */
export const TIRED = { key: "npcMan", colors: { Top: "#8D9DB6", Bottom: "#4E5D6C", Hair: "#CFD8DC" }, says: ["Zzz… no, no, I'm only resting my eyes.", "Nice store. Good chair.", "Wake me when it's a different year."] };
export const HEAD = n => `GIRL BUYS ${["", "", "", "THIRD", "FOURTH", "FIFTH"][n] || "ANOTHER"} STORE THAT WAS RUDE TO HER. OTHER STORES NOW "VERY NICE."`;
