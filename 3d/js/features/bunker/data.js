// features/bunker/data.js — 🛖 every word and number of LOWER LAKEWOOD (roadmap 101). Tune here.
// The joke that holds it up: nobody ever says what is coming. It is IT. (No war, no attack, no illness, no country: rich people's fear.)
const Q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams("");
export const SWITCH = { on: Q.get("bunker") !== "0" };
export const TOWN = "lakewood", SPOT = "bunkerLot", ROOM = "bunker";

/** Coins. All of it is a sink: nothing down here pays. */
export const PRICE = { hatch: 6500, used: 1900, pfeffer: 700, real: 3200, drip: 350 };
/** What can be dug on, in the order Mendy likes to say it. */
export const PARTS = [
    { id: "scope", name: "The periscope", price: 650, does: "sees the whole neighborhood", but: "It sees Mr. Fleisher's garbage. He's the neighborhood." },
    { id: "kugel", name: "The wall of kugel", price: 900, does: "2,041 cans, floor to ceiling", but: "Best before never. I called the factory. They hung up." },
    { id: "cellar", name: "The cellar", price: 1700, does: "grape juice, laid down in good years", but: "A cellar in a bunker. A basement's basement. I cried when I drew it." },
    { id: "cinema", name: "The cinema", price: 2900, does: "three seats, one film", but: "One film is plenty. You won't have much time. Or you'll have a lot." },
    { id: "lane", name: "The bowling lane", price: 4200, does: "one lane, regulation gloom", but: "Nobody sets up the pins down here. You bowl, you walk, you set. It's exercise." },
];
export const PART = Object.fromEntries(PARTS.map(p => [p.id, p]));

export const MENDY = { name: "Mendy Unterman", short: "Mendy", key: "npcMan", emoji: "🛖", color: "#4E6B3A", colors: { Shirt: "#C8D96F", Top: "#C8D96F", Pants: "#5A4B34", Bottom: "#5A4B34", Skin: "#F3D9C4", Hair: "#6B4A2E" } };
export const ZALMEN = { name: "Zalmen", key: "npcMan", emoji: "🧢", color: "#5D4037", colors: { Shirt: "#7B3F61", Top: "#7B3F61", Pants: "#2F3B45", Bottom: "#2F3B45", Skin: "#D9A27C", Hair: "#2B2320" } };
export const PFEFFER = { name: "Mr. Pfeffer", key: "npcMan", emoji: "🥣", color: "#3F6E8C", colors: { Shirt: "#9DB7D6", Top: "#9DB7D6", Pants: "#9DB7D6", Bottom: "#9DB7D6", Skin: "#EBC3A3", Hair: "#CFCFCF" } };
export const FLEISHER = { name: "Mr. Fleisher", key: "npcMan", emoji: "🍂", colors: { Shirt: "#B5482F", Top: "#B5482F", Pants: "#4A4A55", Bottom: "#4A4A55", Skin: "#E9BC97", Hair: "#8A8A8A" } };

/** The plots, as they stand on the lot: hers is 4. */
export const PLOTS = [
    { n: 1, who: "THE GROSSMANS", up: "DOWN SINCE MARCH" }, { n: 2, who: "SHIFRA & CO.", up: "PLEASE KNOCK SOFTLY" }, { n: 3, who: "PFEFFER", up: "NO SOLICITING. NO ANYTHING" },
    { n: 4, who: "", up: "" }, { n: 5, who: "DR. ADLERSTEIN", up: "BY APPOINTMENT" },
];

export const L = {
    sign: ["LOWER LAKEWOOD", "A GATED COMMUNITY. THE GATE IS ON TOP.", "PLOTS FROM ONE LADDER DOWN"],
    hail: ["You! You have the face of a person with a plan. No? I have a plan. Come.", "Don't look at the sky. It likes that. Come here a minute.", "Beautiful day, right? THAT'S HOW IT STARTS."],
    ask: ["Everybody asks me how it's going. I say: for now.", "You came back. Good. The smart ones come back. The others also come back, but later, and louder.", "What do you need? Whatever it is, you need it lower."],
    it: ["What's coming? IT is coming.", "What IS it? If I knew what IT was, would I sell hatches? I'd sell IT.", "I had it on a napkin. My wife wiped the table with it. So now even I don't know. THAT's how secret."],
    it2: ["I've been ready for eleven years. My brother-in-law says nothing happened. I say: you're welcome.", "You know who else asked? Everybody. You know who's still asking? Also everybody. But UPSTAIRS."],
    pitch: ["A hatch. A ladder. A round door, because corners are for people with time. And a room.", "Plot four is the last one. It was always the last one."],
    tour: "Come down to the show one. Watch your head. Then watch your other head, there's a pipe.",
    poor: ["It's {n}. I'd do it for less, but the dirt is charging me.", "{n} coins. I know. But what's a coin going to do in a place where nothing costs anything?"],
    sold: ["MAZEL TOV. You're a homeowner. Downward.", "We dug it already. I had a feeling about you. I have a feeling about everybody. It saves time."],
    part: ["They start digging the second you go up. Count to a hundred and come down.", "My nephews dig at night. They dig in the day too. It's the same down there."],
    parts: "What does it still need? Down here, everything's a wish list.",
    all: ["You have everything. There's nothing left to sell you. I've never been so happy and so broke.", "It's finished. Now all we need is IT."],
    bye: ["Go. Enjoy. Upstairs is very nice too, as long as it lasts.", "If you hear something, it's probably nothing. If you hear nothing, RUN."],
    up: ["When it's time, I'll wave. If I'm not waving, I'm already down.", "I sleep down here. My wife sleeps upstairs. We're both right."],
    shut: "Not today. Today we don't worry. It's a rule. I checked it twice.",
    second: ["A second one? For under your house? One hole a person. Otherwise the whole town sinks. I did the math with a spoon."],
    knock: { any: ["\"Nobody's home!\"", "\"We gave at the hatch.\""], 1: ["\"We're not here! We've been not here since March!\"", "\"Is it over? It didn't START? …Then why are you knocking?\""], 2: ["\"SOFTLY, it says. That was a KNOCK knock.\"", "\"If it's about the noise, it's Shmuel's knees.\""],
        3: ["\"NO SOLICITING.\"", "\"…Is there soup up there?\""], 5: ["\"Do you have an appointment? No? Then you have a headache. Goodbye.\"", "\"The doctor is in. The doctor is VERY in.\""] },
    // ── the show one ──
    show: ["Go on, touch. Not that. That one's holding up the other one.", "Eleven beds. One bathroom. It's a design choice.", "Listen. …You hear that? That's what I sell."],
    // ── Zalmen ──
    psst: ["Psst. Hatches.", "Psst. You didn't see me. You see the hatch? You didn't see that either."],
    zal: "My brother-in-law sells you a hole for {full}. I have the same hole. Used. One careful owner. {n}, and I never met you.",
    zalWhy: ["Why so cheap? It's been slept in. By who? It's DARK down there, who knows.", "It has character. The character has a drip."],
    zalDone: "Plot three. Knock first. Why knock? No reason. Good night.",
    zalGone: "I don't know you, I don't know him, I don't know any hole.",
    // ── Mr. Pfeffer, who lives in it ──
    pf: ["Close the lid, you're letting the day in. …Who are you?", "I came down in March for a can of soup. It was quiet. I stayed. You BOUGHT it? From who? He sold me out for a hole?!"],
    pfStay: "I can stay? …I'll cook. I only make soup. I only make THIS soup.", pfPaid: "For that I can get a place in Boca with a window. I'm not sure about the window. …Fine. A window.",
    pfOut: ["You're throwing me out? Upstairs? With the PEOPLE? …Fine. But the light bulb is mine.", "I'm telling everyone. As soon as I meet someone."],
    pfReal: ["That's MY hatch she sold you? Zalmen! ZALMEN! …He's gone. He's always gone. I'll put you in plot four, where you belong.", "Mr. Pfeffer paid in full. In coins. In SOCKS. He stays."],
    soup: ["It's Tuesday's. It's always Tuesday's.", "Eat, eat. There's a noodle in there with your name on it. I named it.", "You're thin. Everybody from upstairs is thin. It's the light."],
    pfHi: ["You're back! What's new up there? Don't tell me. …Tell me.", "Somebody knocked. I didn't answer. It was very exciting.", "I moved your chair. Then I moved it back. That was Wednesday."],
    // ── Lulu down there ──
    first: ["It's a hole. I bought a hole. …It's MY hole.", "Echo! …It didn't answer. It's judging me."],
    back: ["Home. The other home. The under one.", "It's so quiet I can hear my hair.", "Down here it's always half past nothing."],
    open: ["*the wheel sticks, then doesn't*"],
    can: ["Noodle kugel, sweet. Best before: 2071.", "Potato kugel. It says 'crispy.' It lies.", "Yerushalmi, peppery. The can is warm. Why is the can warm.", "'Assorted.' It's one kind. It's just nervous.", "No label. I eat it anyway. That's what bunkers do to people."],
    fell: ["…I took the ONE that was holding up the others.", "Two thousand and forty-one. I know, because I'm picking them up."],
    canFull: "One more can and I'm a can.",
    juice: ["Concord, 2009. Purple. A purple nose, a purple middle, and it ends purple.", "The '14. Notes of grape. I'm told that's the grape.", "White grape. For fish. Or for people who are scared of the purple one.", "This one says 'aged on a shelf in Passaic.' You can taste the shelf."],
    bed: "Bed number one. The good one. It has a view of bed number two.",
    chalk: { kugel: "CANS GO HERE\n(ALL OF THEM)", cellar: "CELLAR\nDIG HERE", cinema: "MOVIES\n(1)", lane: "LANE ↓\nMIND THE PIPE", scope: "PERISCOPE" },
    leaks: ["Drip. Drip. …It stops when I look at it.", "It smells of herring in here. There is no herring in here. I looked."],
    fixed: "Mendy's nephew hit the pipe with a shoe. It stopped. That was {n} coins of shoe.",
    pins: ["Nobody down here to set them up but me. I'm the bowler AND the machine.", "Okay. Pins. Stand. STAND."],
    strike: ["STRIKE! …And nobody saw. Eleven beds, and nobody saw.", "ALL OF THEM! The neighbors felt that one."], gutter: ["The gutter. It's not even a gutter. It's a pipe.", "It rolled into Mr. Pfeffer's plot, I think."], some: ["{n}! The rest are scared. They should be.", "{n} down. I can hear the others whispering."],
    ima: "Lulu? You bought a WHAT? Is it damp? You'll catch something. Is there a bathroom? ONE? …Which bed is mine.",
};
/** What the periscope sees: Mr. Fleisher at his garbage. Each: what he does (scope.js › ACTS) and what she says about it. */
export const SCOPE = [
    { act: "cake", say: "He's hiding a cake box UNDER the recycling. Mrs. Fleisher thinks he's on a diet. I know everything now." },
    { act: "sort", say: "Glass. Paper. Glass. …He's holding a sandwich. He doesn't know where sandwiches go. Nobody does." },
    { act: "cat", say: "There's a cat in the can. He said good evening to it. It lives there. They have an arrangement." },
    { act: "wave", say: "He's waving. At WHO? …At me. How does he know it's me? It's a PIPE." },
    { act: "blow", say: "A leaf blower. At this hour. One leaf. He's been chasing it since Tuesday. You can hear it through the ground." },
    { act: "robe", say: "The robe with the ducks. Out in public. I paid good money for this view and I'd pay again." },
];
/** The one film: HOW TO OPEN A CAN (1974). [seconds, picture, words] — film.js draws it. The last card knows how often she's been. */
export const FILM = [
    [3.5, "title", "HOW TO OPEN A CAN"], [3.6, "can", "This is a can."], [3.4, "look", "Look at the can. Do not be afraid of the can."], [3.8, "opener", "This is the opener. It is not a hammer. Do not use it as a hammer."],
    [3.8, "turn", "Turn. Turn. Turn. Good. You are turning."], [3.4, "stop", "Now you have turned too far."], [3.8, "man", "This man turned too far. His name is Gary."], [3.6, "open", "The can is open. You did it. We did it."], [3.2, "wait", "Do not open another can."],
];
export const FILM_END = n => (n <= 1 ? "THE END" : n === 2 ? "THE END (AGAIN)" : n === 3 ? "YOU'VE SEEN THIS ONE" : n < 7 ? "GO OUTSIDE" : "GARY SAYS HI");
export const FILMED = ["…I feel like I could open a can.", "Gary turned too far. I think about Gary.", "The critics were divided. I was the critics.", "It gets better the fourth time. It doesn't, but I'm down here."];
