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
    izzyShut: ["Closed. Even the coaster rests."],
    // on the hill, near the top, at the drop, the hops, the brakes — a rider's lines (a different one each trip)
    lift: [
        ["Mr. Blatt", "Wake me at the bottom."], ["Mr. Blatt", "Every click is a year off. I'm on my third life."], ["Mr. Blatt", "It says here coasters are safe. Page six."],
        ["Zissy (10)", "It's my fourteenth time today. I'm not even counting."], ["Zissy (10)", "That board wasn't loose yesterday!"], ["Zissy (10)", "You can see my school from here. It looks small. GOOD."],
        ["Lulu", "It's only a hill. A hill that clicks."], ["Lulu", "Who left a sandwich up here?"], ["Lulu", "I can see Ima's list from here."],
    ],
    top: [["Zissy (10)", "HANDS UP OR IT DOESN'T COUNT!"], ["Mr. Blatt", "Nu. Here we go. I'm on the crossword."], ["Lulu", "Oh. Oh no. Oh, it's so pretty. Oh NO."], ["Lulu", "I left the oven on. I want to go home. I—"]],
    drop: ["AAAAAAAH!", "IMAAAAA!", "OYYYYYYY!", "MY STOMACH'S STILL UP THERE!", "WHYYYYY!"],
    hops: [["Mr. Blatt", "Seven letters, 'regret'. L-U-N-C-H… no."], ["Zissy (10)", "AGAIN! AGAIN! AGAIN!"], ["Lulu", "Is it over? It's not over!"], ["Mr. Blatt", "Turn the page for me, would you?"]],
    brakes: [["Zissy (10)", "Fifteen!"], ["Mr. Blatt", "Was that it? In '31 it was taller."], ["Lulu", "I'm fine. My knees are visiting someone else."], ["Lulu", "I'd like to do that never. Or right now."]],
    scream: ["AAAAH!", "WHEEEE!", "OY! OY! OY!", "MAMELEH!", "WAAAAAH!"],
    pesselHello: ["Sit. Look at the sea. It's been there all day.", "One turn, two turns, who's counting? I'm not.", "Bring a friend, bring a problem. It's a slow wheel."],
    pesselShut: ["Closed. Come when it's a weekday."],
    pesselBroke: ["Three coins, mameleh. The view is free from down here."],
    pesselOff: ["So? Better?", "You see? Nothing happened. Isn't that nice?", "Mind the step. It's the only fast thing here."],
    up: ["You can see all the way to the parkway.", "The whole boardwalk looks like a toy.", "It's quiet up here. Nobody's asking me for anything.", "Is that the Krechtzer? It sounds worse from above.", "I could stay up here till supper."],
};
