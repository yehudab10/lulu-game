// features/coneypark/data.js — 🎢 the park's names, prices, numbers and every line said in it (tune freely).
// Every ride, booth and person here is made up. Coins only go IN (golden rule 5): a ride / a game costs a few, games pay
// TICKETS (the arcade's own card), tickets buy prizes, and none of it ever turns back into a coin. No bets, all skill.
export const COASTER = {
    name: "THE KRECHTZER", tag: "GROANING SINCE 1931", cost: 4, photo: 3,
    operator: { key: "npcMan", name: "Izzy Splinter", colors: { Shirt: "#C62828", Pants: "#37474F" } },
    riders: [
        { key: "npcMan", name: "Mr. Blatt", colors: { Shirt: "#8D6E63", Pants: "#3E2723" }, seat: 2 },
        { key: "npcKid", name: "Zissy (10)", colors: { Top: "#29B6F6", Skirt: "#1A237E", Pants: "#1A237E" }, seat: 3 },
    ],
};
export const WHEEL = {
    name: "THE GANTZE WHEEL", tag: "NOBODY'S RUSHING YOU", cost: 3,
    operator: { key: "npcWoman", name: "Tante Pessel", colors: { Top: "#00695C", Skirt: "#263238" } },
};
export const L = {
    izzyHello: ["Four coins, both hands, one complaint per customer.", "Front seat sees everything. Back seat feels everything.", "My zaidy built it. He'd only ever built bookcases. It shows.", "It groans. So do I. We're both still standing."],
    izzyHistory: [
        "1931. Zelig Splinter, bookcase man. A fellow asks him for the tallest bookcase in Brooklyn.",
        "He gets to the top, there's no books, he says: so put a train on it.",
        "Opening day it went KRECHTZ. A big groan, every board. People ran. Then they got back in line.",
        "I tighten one bolt every morning. I don't say which.",
    ],
    izzyWait: ["Here she comes. Hear that? That's a happy groan.", "Train's out. You can hear it complaining from here.", "Don't lean on the gate. The gate leans back."],
    izzyBar: ["Bar's down. If it isn't, wave.", "Hats, glasses, opinions: hold on to all of them.", "Knees in. Off you go. Regards to the top."],
    izzyBack: ["Everyone's here? I count the same as before. Good.", "You went up a mensch, you came down with hair.", "Your picture's on the board. I'm sorry in advance."],
    izzyBroke: ["Four coins. I don't take buttons. Any more.", "No coins, no groans."],
    // on the hill, near the top, at the drop, the hops, the brakes — a rider's lines (a different one each trip)
    lift: [
        ["Mr. Blatt", "Wake me at the bottom."], ["Mr. Blatt", "Every click is a year off. I'm on my third life."], ["Mr. Blatt", "It says here coasters are safe. Page six."],
        ["Zissy (10)", "It's my fourteenth time today. I'm not even counting."], ["Zissy (10)", "That board wasn't loose yesterday!"], ["Zissy (10)", "You can see my school from here. It looks small. GOOD."],
        ["Lulu", "It's only a hill. A hill that clicks."], ["Lulu", "Who left a sandwich up here?"], ["Lulu", "I can see Ima's kitchen from here."],
    ],
    top: [["Zissy (10)", "HANDS UP OR IT DOESN'T COUNT!"], ["Mr. Blatt", "Nu. Here we go. I'm on the crossword."], ["Lulu", "Oh. Oh no. Oh, it's so pretty. Oh NO."], ["Lulu", "I left the oven on. I want to go home. I—"]],
    drop: ["AAAAAAAH!", "IMAAAAA!", "OYYYYYYY!", "MY STOMACH'S STILL UP THERE!", "WHYYYYY!"],
    hops: [["Mr. Blatt", "Seven letters, 'regret'. L-U-N-C-H… no."], ["Zissy (10)", "AGAIN! AGAIN! AGAIN!"], ["Lulu", "Is it over? It's not over!"], ["Mr. Blatt", "Turn the page for me, would you?"]],
    brakes: [["Zissy (10)", "Fifteen!"], ["Mr. Blatt", "Was that it? In '31 it was taller."], ["Lulu", "I'm fine. My knees are visiting someone else."], ["Lulu", "I'd like to do that never. Or right now."]],
    scream: ["AAAAH!", "WHEEEE!", "OY! OY! OY!", "MAMELEH!", "WAAAAAH!"],
    printGot: ["For my wall. Next to Ima. She'll love it. She'll hate it.", "Framed! My face! At its worst!"],
    printBroke: ["Three coins for my own face? I haven't got three coins."],
    pesselHello: ["Sit. Look at the sea. It's been there all day.", "One turn, two turns, who's counting? I'm not.", "Bring a friend, bring a problem. It's a slow wheel."],
    pesselBroke: ["Three coins, mameleh. The view is free from down here."],
    pesselOff: ["So? Better?", "You see? Nothing happened. Isn't that nice?", "Mind the step. It's the only fast thing here."],
    up: ["You can see all the way to the parkway.", "The whole boardwalk looks like a toy.", "It's quiet up here. Nobody's asking me for anything.", "Is that the Krechtzer? It sounds worse from above.", "I could stay up here till supper."],
};
// the empty plot (lot.js)
export const LOT = { name: "SOMETHING LOUD IS COMING", tag: "ANY DAY NOW, SAYS MR. FINK", small: "(this sign put up in 1974)" };
// ── the booths ──
export const SKEE = { name: "THE GREAT HERRING DASH", cost: 4, goal: 24, lobby: 10, race: 44, rest: 8, lanes: 5, cols: ["#F06292", "#29B6F6", "#FFD54F", "#81C784", "#BA68C8"],
    host: { key: "npcMan", name: "Captain Feivel", colors: { Shirt: "#1565C0", Pants: "#263238" } },
    rivals: [{ key: "npcWoman", name: "Mrs. Katz", colors: { Top: "#AD1457", Skirt: "#212121" }, rate: 0.5 }, { key: "npcKid", name: "Dovy (8)", colors: { Top: "#FF7043", Pants: "#37474F" }, rate: 0.44 }] };
export const RINGS = { name: "BAGEL TOSS", cost: 3, bagels: 8, cols: 5, rows: 4, pts: [1, 1, 2, 3], gold: 5,
    host: { key: "npcWoman", name: "Faigy", colors: { Top: "#EF6C00", Skirt: "#3E2723" } } };
/** Tickets: a pure function of how she played (never less for a better game). */
export const TICKETS = { skee: (score, place) => 2 + Math.floor(score / 4) + ([0, 9, 5, 2][place] || 0), rings: score => 1 + Math.round(score * 0.9) };
/** The prize stand: tickets only. kind "carry" = features/houseitems (as often as she likes) · "decor" / "clothes" = once. */
export const STAND = { name: "FINK'S FINEST JUNK", host: { key: "npcMan", name: "Mr. Fink", colors: { Shirt: "#6A1B9A", Pants: "#212121" } } };
export const PRIZES = [
    { id: "herring", kind: "carry", item: "herring", t: 40, name: "A rubber herring", look: "herring" },
    { id: "cheadband", kind: "clothes", piece: "coney_headband", t: 120, name: "The Krechtzer headband", look: "headband" },
    { id: "cposter", kind: "decor", slot: "art", opt: "coney_poster", t: 160, name: "The Krechtzer poster", look: "poster" },
    { id: "cshades", kind: "clothes", piece: "coney_shades", t: 220, name: "Boardwalk shades", look: "shades" },
    { id: "cplush", kind: "decor", slot: "shelf", opt: "coney_herring", t: 280, name: "Captain Herring, plush", look: "plush" },
    { id: "cbag", kind: "clothes", piece: "coney_bag", t: 360, name: "Cotton-candy bag", look: "bag" },
    { id: "crug", kind: "decor", slot: "rug", opt: "coney_pretzel", t: 420, name: "The pretzel rug", look: "pretzel" },
    { id: "clamp", kind: "decor", slot: "lamp", opt: "coney_bulbs", t: 600, name: "A sign that says OY", look: "oy" },
];
Object.assign(L, {
    feivel: ["Roll the ball, feed the herring! He's fast when he's hungry!", "Up the lane, in the hole, home in time for supper!", "The far hole's worth three. The near hole's worth a sigh."],
    feivelFull: "Five lanes, five elbows. We're full, mameleh. Next race!",
    feivelTease: ["That ball has never seen a hole before.", "My herring just looked at me. He looked worried.", "Less elbow! More fish!", "Mrs. Katz does this with her glasses OFF."],
    feivelWin: ["The lady takes it! By a tail!", "First fin over the line! Mazel tov to the herring!"],
    feivelLose: ["So close! If the race was shorter. And slower.", "Your herring stopped to talk to someone. It happens."],
    faigy: ["Bagel on a bottle. My two-year-old does it. By accident.", "Watch the ribbon. The wind here works for me.", "The gold one moves. So do I, at five o'clock."],
    faigyMiss: ["That bagel's in New Jersey.", "Somewhere a pigeon thanks you.", "Were you aiming at the ocean?", "It's a bagel. It WANTS to have something in the middle."],
    faigyHit: ["Nu! Look who showed up!", "On the neck! Like a scarf!", "Beginner's luck. Do it again."],
    faigyGold: ["THE GOLD ONE! I have to lie down.", "Gold! Nobody tell my husband."],
    fink: ["All prizes. No refunds. No questions about the herring.", "You like that one? It's been waiting for you since spring.", "Tickets only. My wife says money makes people strange."],
    finkShort: ["Come back with more tickets. He'll wait. He's rubber.", "You're a little short. Not you. The tickets."],
    finkGot: ["Wear it in good health. Or hang it. Or feed it.", "Sold! For paper! What a business."],
    broke: ["A few coins, sweetheart. I've got bottles to feed."],
});
