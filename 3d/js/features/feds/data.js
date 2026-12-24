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
export const HAND = { stay: 130, brake: 13, gone: 520, again: 60, foot: 16, glance: [0.25, 1.9], shield: 3.6 };
export const HAND_L = {
    banner: to => `They can't follow you into ${STATES[to]}!`,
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
