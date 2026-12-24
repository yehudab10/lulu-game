// features/sherut/data.js — 🚐 THE SHERUT, as data (roadmap 110, ci/il-road): the numbers, the people who ride, what is said on the way.
// The arguments she can take a side in: scenes.js. A coin SINK: the fare, less five when she gives everybody the right change.
import { INTERCITY } from "../abroad/data.js";

export const SWITCH = { on: true };          // (?sherut=0 = the old black card between the cities)
export const ROOM = "sherutCabin";
/** seat = what a seat costs people who live here (₪); fare = hers in coins (she's a tourist); thanks = what comes off it for right change. */
export const FARE = { get price() { return INTERCITY.fare; }, thanks: 5, seat: 30, empty: 15 };
/** The ride: seconds a leg takes (its clock stands while she's talking), a nap runs it `nap` times as fast. */
export const RIDE = { city: 78, airport: 52, stop: 78, nap: 9, join: 0.4, scenes: 2 };

/** What goes by: the land of each leg, in order. stop.land is put at the end of a trip to a stop. */
export const CITY = {
    telaviv: { name: "Tel Aviv", land: "white" }, jerusalem: { name: "Jerusalem", land: "stone" }, benGurion: { name: "Ben Gurion", land: "plain" },
};
export const ROUTES = {
    "telaviv>jerusalem": ["white", "plain", "hills", "stone"], "benGurion>jerusalem": ["plain", "hills", "stone"], "benGurion>telaviv": ["plain", "white"],
};

export const DRIVER = { id: "driver", name: "Shabtai", key: "npcMan", colors: { Top: "#5C7F9A", Bottom: "#2B2F36", Hair: "#8A8A8A" } };
/** Shabbos + Yom Tov by Israel's clock: the van stands under its cover, nobody drives, nothing is paid; the day goes by and she's there. */
export const REST = {
    label: "🕯️ THE VAN IS RESTING", ask: "The van is under its cover. Nobody's driving today, and nobody minds. Where would you like to be when it's over?",
    card: { shabbos: ["It's Shabbos.", "You sat. You sang. Three stars came out."], yomtov: ["It's Yom Tov.", "You sat. You sang. The day took its time."] },
};
/** The people of the line. Each has a line for handing money forward, one for getting on, one for being right. `item` = what's on their knees. */
export const PEOPLE = {
    tova: { name: "Tova", key: "npcWoman", colors: { Top: "#8E3A50", Bottom: "#5B3A66", Hair: "#5D2E1F" }, item: "purse", looks: "a lady with a purse the size of a suitcase", go: "Is that seat taken? It isn't. I'm in it." },
    menashe: { name: "Menashe", key: "npcMan", colors: { Top: "#E8E2D0", Bottom: "#4A4238", Hair: "#D8D8D8" }, item: "paper", looks: "a man with a newspaper and forty years on this road", go: "I drove this road forty years. I'll sit. I won't say a word. LEFT lane, Shabtai." },
    yigal: { name: "Yigal", key: "npcMan", colors: { Top: "#2F6DB5", Bottom: "#22303C", Hair: "#212121" }, item: "phones", looks: "a man having two phone calls", go: "One second. No, not you. YOU one second. Yes, I'm coming!" },
    pnina: { name: "Pnina", key: "npcWoman", colors: { Top: "#C98A3A", Bottom: "#3D6E92", Hair: "#3E2723" }, item: "scarf", looks: "a woman in two cardigans, in this weather", go: "Is there air conditioning? There is? Then I need a minute to be upset." },
    avram: { name: "Avram", key: "npcMan", colors: { Top: "#F2F2EC", Bottom: "#6B705C", Hair: "#7A6A5A" }, item: "fan", looks: "a man fanning himself with a map", go: "Is there air conditioning? Good. ALL of it, please." },
    zehava: { name: "Zehava", key: "npcWoman", colors: { Top: "#2E7D5B", Bottom: "#7A5440", Hair: "#8A8A8A" }, item: "pot", looks: "a woman hugging a very hot pot", go: "Careful, it's full. It's for my son. He's forty-six. He doesn't eat." },
    gidi: { name: "Gidi", key: "npcMan", colors: { Top: "#6B7340", Bottom: "#59613A", Hair: "#3E2723" }, item: "laundry", looks: "a soldier with a laundry bag bigger than he is", go: "Home. Mom. Laundry. Bed. In that order. Wake me never." },
    reuven: { name: "Reuven", key: "npcMan", colors: { Top: "#4E7CA1", Bottom: "#5D4A36", Hair: "#6D4C41" }, item: "melon", looks: "a farmer holding a watermelon like a baby", go: "Two seats? No. She sits on me. Twelve kilos. No seeds. My pride." },
    dganit: { name: "Dganit", key: "npcWoman", colors: { Top: "#3FA0A0", Bottom: "#8A6A3B", Hair: "#A8743A" }, item: "flag", looks: "a tour guide with a small flag and no tour", go: "Everybody follow me! ...Sorry. Habit. I lost them at the pickles." },
    eli: { name: "Eli", key: "npcMan", colors: { Top: "#E07A3F", Bottom: "#37474F", Hair: "#B5763A" }, item: "book", looks: "a young man arguing with a Hebrew dictionary", go: "Shalom! I am a banana! ...No. I am a passenger." },
    sima: { name: "Sima", key: "npcWoman", colors: { Top: "#7B4FA0", Bottom: "#3F5A4A", Hair: "#C9C9C9" }, item: "seeds", looks: "a woman who has already told somebody how to stand", go: "Sit, sit. Not like that. Like that. Whose daughter are you?" },
    nahum: { name: "Nahum", key: "npcMan", colors: { Top: "#6E6E78", Bottom: "#3A3A44", Hair: "#9E9E9E" }, item: "watch", looks: "a man looking at his watch as if it did this to him", go: "We were supposed to leave four minutes ago. I've been angry for five." },
    bentzi: { name: "Bentzi", key: "npcMan", colors: { Top: "#D6483E", Bottom: "#2E4057", Hair: "#212121" }, item: "crate", looks: "an inventor with a box that ticks when he's nervous", go: "Don't touch the box. It's not dangerous. It's just not finished." },
    orna: { name: "Orna", key: "npcWoman", colors: { Top: "#F0B93A", Bottom: "#8E3A50", Hair: "#212121" }, item: "cactus", looks: "a woman with a cactus in a baby seat", go: "This is Shmulik. He needs the window. You'll sit on the other side of him. Carefully." },
    uri: { name: "Uri", key: "npcMan", colors: { Top: "#8D6E9C", Bottom: "#455A64", Hair: "#5D4037" }, item: "guitar", looks: "a musician who knows one song", go: "Do you mind if I play? People usually do." },
    fuchs: { name: "Mrs. Fuchs", key: "npcWoman", colors: { Top: "#4F8FC0", Bottom: "#6A4C93", Hair: "#C07A3A" }, item: "purse", looks: "a lady from Brooklyn asking where the line starts", go: "Finally, somebody who knows what a line is! Move over, mamaleh." },
};
/** What people on the street say who AREN'T going (they point her on). {who} = what the right one looks like. */
export const NOT_ME = [
    "Me? I live here. I'm standing. A person can stand.", "I'm waiting for my husband. Eleven years. Ask {who}.", "Going where? Why? What's wrong with HERE?",
    "I went yesterday. Never again. You want {who}.", "Do I look like I'm in a hurry? Thank you. No.", "I just got OFF one. Look at my face. Ask {who}.", "Not today. Tomorrow. I also said that yesterday.",
];

export const L = {
    ask: ["Where to? I go when I'm full. I'm full when you get in.", "Nu, where? Say it like you mean it.", "Where to, motek? The seat's warm. I don't know why."],
    again: ["You again! Good. You know where the bad seat is. Where to?", "My favorite passenger! I say it to everybody. Where to?", "Lulu! I saved you the seat with the spring. Where to?"],
    short: ["Nine. I need ten. I don't leave with nine. My father didn't leave with nine. Somewhere around here there's {who}. Bring them.", "One seat empty. An empty seat talks to me the whole way. It belongs to {who}. They said \"two minutes.\"", "Everybody's in, except {who}. Do me a favor. You have legs."],
    shortRows: ["I'll find them", "I'll pay for the empty seat", "Not now"],
    paid: ["You're paying for NOBODY? Nobody is my best passenger. He never talks. Get in!"],
    ten: ["TEN! You see? She has it. Get in, get in, why is everybody standing?", "Ten! I should give you a job. I won't. Get in!"],
    label: { find: "ASK: ARE YOU GOING?", in: "GET IN · WE'RE TEN" },
    objective: "Find {who}", lost: "He found somebody else. He left. He always leaves.",
    card: { on: "the door shuts on the third try", off: "mind the step · there is no step" },
    start: { telaviv: ["Tel Aviv! Everybody holding on? No? Good, we're going."], jerusalem: ["Jerusalem! Up, up, up. If your ears pop, that's the discount."], benGurion: ["The airport! Who has a flight? Who had a flight?"], any: ["We're going! If somebody forgot something, it belongs to me now.", "Everybody in? Count yourselves. I drive."] },
    faresAsk: ["Money forward! You in the middle, you're the bank.", "Nu, fares! Pass it up. Whoever has the honest face, collect. ...Fine, you.", "Thirty shekels a person! Send it up through the pink one."],
    changeBack: ["Here's the change. All of it together. Who gave what, I don't know, I'm driving."],
    hers: ["For you a hundred and twenty-five. With the view.", "A hundred and twenty-five. Tourists get the good air."],
    right: ["Right to the shekel! Look at her. A bank with a face.", "Exactly right. I've been riding thirty years, this has never happened."],
    wrong: ["THIS is my change? My change had a different shape.", "No, no, no. Everybody stop. Start again. Who had the two hundred?", "This is his. That's hers. Mine is the one you're thinking about."],
    allRight: ["Nobody's shouting! You hear that? For that you pay a hundred. Like family. Take five back."],
    someWrong: ["It'll work itself out. By the second light everybody has everybody's money and it's fine."],
    change: (n, k) => `${n === 1 ? "For one." : n === 2 ? "For two. Me and him." : "For three. We're a delegation."} I gave ₪${k}. What do I get?`,
    nap: "Nap till we're there", napping: ["zzz... no, I'm paying... zzz", "zzz... five more kilometers..."],
    woke: { any: ["We're here! Wake up, you slept on my shoulder. I didn't move. It's fine. I can't feel it.", "Good morning! You talk in your sleep. We all agree with you.", "Up, up! You snored in two languages."] },
    arrive: { telaviv: ["Tel Aviv! Out, out, it's hot and nobody parked."], jerusalem: ["Jerusalem! Put on a sweater. I don't care. My mother cares."], benGurion: ["Ben Gurion! Be here three hours early. You're not. Run."], any: ["We're here! Take everything. Take also something that isn't yours, I'm tired of finding hats."] },
    moving: "It doesn't stop. It slows down, if you ask nicely. Nobody has asked nicely.",
    out: ["Nine people's opinions and I only asked where to sit.", "I know everybody's business now. And they know mine.", "I'm engaged, I think. To a nephew."],
    window: ["That's a lot of nothing. It's a very pretty nothing.", "Is that man driving with his knees?", "Everybody on this road is late. Including the road."],
    seatTaken: "This seat's taken. By a cake.",
};
/** Things that happen outside; a passenger answers. ev: outside.js › event(). */
export const GAGS = [
    { ev: "reverse", say: ["He's driving BACKWARDS.", "He missed his exit. So he's going back to it. It's legal if you put on the blinkers."], land: ["plain", "hills", "desert"] },
    { ev: "honk", say: ["The light was red!", "It was THINKING about green. You honk when it thinks."], land: ["white", "stone"] },
    { ev: "mattress", say: ["That car has a mattress on the roof. And a man holding it. From inside. With one hand.", "That's not a man, that's a strap with opinions."], land: ["plain", "hills", "white"] },
    { ev: "camel", say: ["Was that a CAMEL?", "He lives here. YOU'RE on his road."], land: ["desert", "sea"] },
];
/** The green signs: places nobody will ever find. */
export const SIGNS = [
    ["כפר חומוס", "KFAR HUMMUS", "4"], ["בית קבץ'", "BEIT KVETCH", "11"], ["גבעת עוד מעט", "ALMOST THERE HILL", "2"], ["מושב שב כבר", "MOSHAV SIT DOWN", "7"],
    ["מעלה למה", "UPPER WHY", "9"], ["צומת לא פה", "NOT HERE JUNCTION", "1"], ["נחל כמעט", "NEARLY CREEK", "15"], ["ק״מ 101 · יש אוכל", "KILOMETER 101 · THERE IS FOOD", "38"],
];
