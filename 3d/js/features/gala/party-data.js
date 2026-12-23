// features/gala/party-data.js — 🎂 A BIRTHDAY PARTY FOR HER CAR: the words and the prices (party.js plays it, life.js keeps the car's file).
// 400 guests, a band, a cake in the shape of the car. It is embarrassed. Not a wedding: a wedding is holy.
export const PROOM = "galaCarParty";
/** Said prices. `more`: what "it's always a little more" comes to (a share). */
export const COST = { base: 2400, heads: 400, wall: 380, more: [0.12, 0.26] };
export const GIFTS = [
    { id: "tree", n: 60, label: "An air freshener shaped like it", say: "Small. Personal. It'll hang there and look at itself.", open: "It's… you. You smell like a pine." },
    { id: "pillow", n: 900, label: "A pillow for the trunk", say: "Goose. Nobody asks what the car puts back there. It should be comfortable.", open: "A PILLOW! For the trunk! It doesn't know where to look!" },
    { id: "little", n: 18000, label: "A smaller car, so it has somebody", say: "It's lonely in a driveway. I see them. They stand there. They look at the street.", open: "It has a FRIEND. Everybody back up. Give them a minute." },
];
/** The file, read out loud. {n} · good: it's proud of that one · min: from how many it's worth telling. */
export const FACTS = [
    { id: "crash", title: "What it has hit", say: "It has hit {n} things. It stopped for all of them. Afterward.", back: "*the lights go down to parking lights*", say1: "It has hit ONE thing. It still thinks about it." },
    { id: "dent", title: "The dents", say: "{n} dents. I know each one. This one I call Morris.", back: "*turns its good side*", say1: "One dent. I offered to take it out. She said it has character." },
    { id: "tow", title: "When it was towed", say: "Towed {n} times. The man at the lot knows what it likes.", back: "*coughs. It isn't even running*", say1: "It was towed once. It was away overnight. It came back different." },
    { id: "dry", title: "When it ran dry", say: "It ran dry {n} times. It coasted. With dignity. Into a hydrant.", back: "*the gas needle points somewhere else*", say1: "It ran dry once. It didn't say a word. It just… stopped talking." },
    { id: "chase", title: "The police", say: "The police followed it {n} times. They only wanted to say how fast it is.", back: "*one window goes up, slowly*", say1: "The police followed it once. All the way home. Nice boys." },
    { id: "out", title: "How it left the impound", say: "It left the impound through the gate. The gate was closed.", back: "*pretends to be a different car*" },
    { id: "park", good: true, title: "How it parks", say: "It parked {n} times PERFECTLY. On Avenue J. On a FRIDAY.", back: "*the wheels straighten by themselves*", say1: "It parked perfectly once. I have a photo. I have it in my wallet." },
    { id: "close", good: true, min: 3, title: "What it didn't hit", say: "{n} times it could have hit somebody. It didn't. Who else in this room can say that?", back: "*sits up on its springs*" },
    { id: "tank", good: true, min: 2, title: "What it eats", say: "{n} tanks of gas. Never left a drop. It would lick the pump.", back: "*a small, happy burp*" },
    { id: "age", good: true, min: 2, title: "How long it has waited", say: "{n} days it has been standing outside. In the rain. It never once came in and asked.", back: "*something drips. It's the washer fluid. It's FINE*" },
    { id: "quiet", good: true, title: "What it has heard", say: "It has heard every call to her mother. It never told anybody.", back: "*locks its doors, respectfully*" },
];
export const PL = {
    row: "A birthday for my car", rowAgain: "Another birthday for my car", ask: "For the CAR. …Good. A car says thank you by starting. Which one?", askOther: n => `${n}, it is. Does it know? Don't tell it. It'll be sick all week.`,
    guests: "400 is the smallest I do for a car. You'd be surprised who comes. They don't come for you.", gift: "And a present. It'll say it doesn't want one.",
    sum: (n, h) => `${n}. Half now: ${h}. And the wall. It has to come in somehow. The wall is a little extra.`, go: "Go in, go in. It's under the sheet. It thinks it's at the mechanic.",
    title: "HAPPY BIRTHDAY", sheet: "🎀 PULL OFF THE SHEET", hide: ["Shhh! Lights! Everybody DOWN!", "Four hundred people. Not ONE of you sneezes."], surprise: "SURPRIIIIISE!",
    shy: ["*blinks*", "It's… it's BLUSHING!", "It wants to go home. It IS home. It drove here."],
    age: n => (n === 1 ? "One day old! Look how big!" : `It's ${n}. In car years that's… it could retire.`), candles: "It blows them out itself. With the horn. Wait for it: one, two, three, and HONK.", honk: "HONK!", good: ["HOOOONK!", "WHAT a breath!", "They felt that in Queens!"], bad: ["*squirts the front row*", "That was the wipers!", "It SNEEZED. On the mayor."], ima: "I'll do the rest. *with a tray lid* There.",
    mottel: "Big Mottel, from the body shop", file: "I brought its file. It's a thick file. What do I tell them?", crowd: { good: ["AWWWW!", "What a CAR!"], bad: ["OHHHH!", "It DIDN'T!", "Morris!"] },
    gift2: "Open it! OPEN it! …It has no hands. Lulu, open it.", unwrap: "🎁 OPEN IT FOR IT",
    ends: { dance: "It's DANCING! Who taught it? Nobody taught it! It heard you in the driveway!", runs: "It's leaving! It's leaving its own… there goes the other wall. After it! Bring the CAKE!", photo: "Everybody in! Squeeze! You, with the bumper: smile!" },
    bill: (n, w) => `So that's ${n}. ${w > 1 ? "Two walls." : "One wall."} And 400 people who'll never look at their own car the same way.`, done: "Take it home. Slowly. It had a lot of cake.", after: "🚗 Pat it",
    pat: ["*warm*", "*it leans into your hand. It's the brake. It isn't the brake*", "*ticks quietly*"],
    leftText: "You left it there? With 400 people it doesn't know? It came home by itself. It isn't talking to me either.",
    ima2: { dance: "For the CAR you hire a band. For my birthday you sent a sticker.", runs: "Your car just passed the house. Followed by 400 people. Followed by a cake.", photo: "I saw the picture. The car looks good. You look tired.", left: "The car is outside. It's just standing there. What did you SAY to it?" },
};
/** The mechanic. */
export const MOTTEL = { key: "npcMan", colors: { Top: "#455A64", Bottom: "#263238", Hair: "#5D4037" }, wear: ["beard", "belly", ["cap", "#37474F"]] };
