// features/evil/cells.js — 🚔 THE COZY CELL COMPANY, every word of it (pure). A private contract, paid by the head. It needs heads. One day hers is one.
// A made-up company with doilies: no real prison, no real place, no politics; everybody in it is a grown-up, comfortable, and very annoyed.
const M = "npcMan", W = "npcWoman", P = (key, name, Top, Bottom, Hair, open) => ({ key, name, colors: { Top, Bottom, Hair }, open });
export const CELLS = {
    id: "cells", emoji: "🔑", icon: "key", name: "The Cozy Cell Company", pal: ["#ECEBE4", "#6D6A5C", "#455A64"], plate: ["#263238", "#FFE082"],
    pitch: "The town pays you eleven coins a head. Every night. Any head! All you need is a room, a lock, and a law nobody's heard of. You write the law.",
    signs: ["THE COZY CELL CO.", "THE COZY CELL CO.", "WE HAVE ROOM FOR YOU", "WHAT DID YOU DO? THINK", "YOU LOOK LIKE YOU DID IT"],
    subs: ["a quiet night, with a pillow", "the pillow's extra", "the door only opens in", "standing there is also something", "walk past slowly. go ahead"],
    who: P(M, "Mr. Shlisl", "#546E7A", "#263238", "#90A4AE"),
    hi: ["Welcome to the Cozy Cell. There's a mint on the bed. It's four coins. You looked at it, so it's four coins.", "I used to run a hotel. Same thing. Only there, people LEFT.", "Every one of my guests says he didn't do it. I believe them. I wrote what they did. It's nonsense."],
    empty: "Nobody's in. Eleven beds, and the town pays by the head. I put a hat on a pillow. They counted it once.",
    sells: ["He's in for \"walking like he has somewhere to be\".", "She asked for a lawyer. We have one. He's in room six.", "He asked how long. I said, how long have you GOT?", "She made the bed. We charged her for the bed being nicer."],
    dial: ["Everybody goes home after soup. It's basically a restaurant.", "One night. The pillow's rented. So's the ceiling.", "They pay for the key. We keep the key. They're paying to know there IS one.", "There's a fee to leave. There's a form for the fee. There's a line for the form. The line's in the cell.", "The door's painted on. It's a very good painting."],
    work: { label: "Write some tickets", done: ["Eight beds, eight heads. I'm going to cry on a pillow. I'll charge myself.", "\"Suspicion of umbrella.\" That's poetry. That's eleven coins."], step: "lineup" },
    turn: { label: "Buy the law next door", ask: "Hats, umbrellas, it's small. You know what people do all DAY? They WAIT. For a bus, for a kugel. I know a man with a stamp. For a little something, waiting is against the law.",
        done: "It cost {n}. Waiting's illegal since noon. The whole bus stop's upstairs. The bus came. The driver waited for them. He's upstairs.", front: "NO WAITING. WE MEAN IT", later: "They're waiting to get out. That's a second offense! I didn't even plan that!" },
    detective: { key: W, name: "Ms. Riegel", colors: { Top: "#4E342E", Bottom: "#212121", Hair: "#8D6E63" }, emoji: "🗝️", of: "the Department of Locks",
        near: ["I'm from the Department of Locks. I try doors. That's all I do. This one doesn't.", "A man waved at me from your window with a spoon. He's dug four inches. He asked me what street this is."],
        ask: "Ms. Riegel, Department of Locks. A man upstairs says he's here for \"humming in B flat\". Which law is that?",
        a: ["\"It's an old one.\"", "\"I made it up.\"", "\"Have a fruit basket.\""], r: ["An old one. The ink came off on my glove.", "You made it… and you SAY so? I've got a drawer of people who made it up. Not one ever told me. I have to go tell the drawer.", "Plums! With a little key on the ribbon! I tried eleven doors today, and this is the first one that was nice to me."], bad: "There's a file in the pineapple. An actual FILE. For the bars. That goes in the other kind of file." },
    visitors: [
        P(M, "Mr. Zitzer", "#6D4C41", "#263238", "#9E9E9E", "I sat on a bench. That's what I DID. I sat. The ticket says \"sitting with intent\". Intent to WHAT? To get UP!"),
        P(W, "Mrs. Schloss", "#7B1FA2", "#455A64", "#5D4037", "I went in on Tuesday to bring my husband a sandwich. The sandwich got a bed. I'm under the sandwich."),
        P(M, "Lemel the whistler", "#00897B", "#37474F", "#212121", "One song. I whistled ONE song. They gave me a night for every verse. It's a very long song."),
        P(W, "Mrs. Gitter", "#EF6C00", "#4E342E", "#BDBDBD", "Four coins for the mint. I didn't eat the mint. That's six, for \"wasting a mint\". I've got the mint right here. LOOK at it."),
        P(M, "Mr. Freund, who was only asking", "#1E88E5", "#263238", "#616161", "I came in to ask what time you close. You closed."),
        P(W, "Bina from room nine", "#C2185B", "#37474F", "#4E342E", "It was the best sleep I've had in years. That's what makes me so ANGRY. Where did you get that pillow?"),
    ],
    tenant: "I rent from you by the month, and last night I rented from you by the NIGHT! With a lock on the outside! I have your key! It doesn't fit your OTHER door!",
    again: { refund: "I get money for the night I paid to be locked in. …I don't know how to be angry at that. Give me a minute. I'll find it.", sorry: "Sorry. I had a speech. I practiced it on a wall. The wall cried.", blame: "I walked like I DID it? This is how I WALK! …Ms. Riegel! She says it's my WALK!", sell: "A loyalty card? The tenth night's free? …That's a threat. That's a threat with a STAMP on it." },
    letter: ["Dear Guest,", "Our records show that you left without waving. The waving fee is attached.", "You are welcome back any time. You are also expected.", "If you believe you are innocent, please tick the box marked \"guilty (other)\"."],
    song: ["♪ Come on in, take off your shoes,", "you've got nothing left to lose!", "There's a pillow, there's a mint…", "What's that click? …You took the hint! ♪"],
    ends: {
        raid: { plate: ["CLOSED: EVERYBODY OUT", "Department of Locks"], text: "Ms. Riegel opened every door in four minutes. With a hairpin. She was humming. In B flat. They all walked out, and every one of them took his pillow.", scene: "\"There's one bed left,\" says Ms. Riegel. She holds the door. Lulu sits on the bed. There's a mint. \"That's four coins,\" says somebody from room nine." },
        mob: { plate: ["THE GUESTS TOOK IT", "they unscrewed it"], text: "It turns out that if you give eleven people nothing to do, they unscrew things. They carried out the beds, the doors, the bars. They left me the key. It's to nothing." },
        sold: { plate: ["SLUMBER & SONS", "sleep is a privilege"], text: "Slumber & Sons took over. First thing, they took out the windows. \"Nobody asked for them,\" they said. EVERYBODY asked for them.", ask: "Good evening. Slumber and Sons. A business where the customer can't leave! It's a dream. {n} coins, and we'll take the guests as they are. Asleep." },
        closed: { plate: ["NO VACANCY", "nobody's in it"], text: "I opened the doors and I said, go home. Three of them asked if they can stay till morning. It's the soup. I make a good soup." },
        sorry: { plate: ["WE'RE SORRY", "the door opens both ways"], text: "You tore up every ticket on the front step. Everybody got the money back and a pillow. Lemel whistled the whole song. All of it. We STOOD there. We deserved it." },
    },
    tale: "locked people up for humming",
};
/** The tickets: the law of the moment, and what somebody walking by is wearing or carrying. */
export const LAWS = [
    { id: "hat", law: "NO HATS", fine: ["\"Wearing a hat at a window.\"", "\"Head, covered, suspiciously.\""] },
    { id: "umbrella", law: "NO UMBRELLAS", fine: ["\"Suspicion of umbrella.\"", "\"Expecting rain.\""] },
    { id: "balloon", law: "NO BALLOONS", fine: ["\"Balloon with intent.\"", "\"Being cheerful on a string.\""] },
    { id: "fish", law: "NO FISH", fine: ["\"Fish, in public, with an expression.\"", "\"Walking a herring.\""] },
];
export const TICKET = { wrong: ["I'm not even HOLDING anything!", "That's my FACE! You're writing down my FACE!", "What did I DO? …No, really, I'd like to know."], missed: ["That one got away. With the evidence.", "He waved! He had it, and he WAVED!"], change: ["New law! Just now! Read the board!", "They've changed it again. I love this job."] };
