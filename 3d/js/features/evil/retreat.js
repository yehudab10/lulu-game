// features/evil/retreat.js — 🧘 THE QUIET DRIVEWAY, every word of it (pure). A wellness retreat for grown-ups. They can leave whenever they like, right after the closing ceremony; it wants
// one small signature, and the signature is for the minivan. No religion in it, nothing holy, no ice baths and no living forever (that is features/bunker's clinic): only breathing, and paper.
const M = "npcMan", W = "npcWoman", P = (key, name, Top, Bottom, Hair, open) => ({ key, name, colors: { Top, Bottom, Hair }, open });
export const RETREAT = {
    id: "retreat", emoji: "🧘", icon: "leaf", name: "The Quiet Driveway", pal: ["#EAF0E4", "#8A8468", "#6B8E5A"], plate: ["#4B5D3A", "#FFF3D6"],
    pitch: "People are tired. You give them a pillow and a candle, and you say \"breathe\". They close their eyes. And while the eyes are closed… people sign. They walk home so LIGHT.",
    signs: ["THE QUIET DRIVEWAY", "THE QUIET DRIVEWAY", "LET GO. OF THE KEYS", "YOUR MINIVAN IS HOLDING YOU BACK", "BREATHE IN. SIGN. BREATHE OUT"],
    subs: ["an hour of nothing", "a weekend of nothing", "a weekend. the long kind", "walking is a gift. from us", "the exit is a state of mind"],
    who: P(W, "Bryna, just Bryna", "#8FA67A", "#6D4C41", "#A1887F"),
    hi: ["Welcome. Leave your shoes at the door. Leave your bag at the door. What are you driving?", "I used to sell cars. Now I help people let go of them. It's the same car.", "Shhh. Somebody's having a breakthrough. …No. He's asleep. That's four coins more."],
    empty: "The pillows are empty. I breathed by myself all morning. I almost signed something. We need a class, Lulu. A calm one.",
    sells: ["He let go of his anger, his mother-in-law and a blue minivan with four new tires.", "She asked when it ends. I said, when does ANYTHING end? She's thinking about it. By the hour.", "He says he feels empty. I said, check your driveway.", "She found her inner self. It doesn't have a license either."],
    dial: ["You breathe, you have tea, you go home. In your car. I know. It's a phase.", "The tea's extra. The cup's extra. The quiet's by the minute.", "There's a closing ceremony. You can go right after. It's in March.", "They sign for the van, and then they pay to say goodbye to it. There's a candle.", "They've signed the van, the driveway, and \"any feelings about the driveway\"."],
    work: { label: "Lead the breathing", done: ["So calm. So many signatures. I heard four sets of keys hit the bowl. Like rain.", "They thanked you. One of them asked how he gets home. I said, exactly."], step: "breathing" },
    turn: { label: "Sell them the walk home", ask: "They come out, no car, and they just… walk. For FREE. It hurts me. What if it's a program? \"The Walk Home.\" Nine levels. They're walking anyway.",
        done: "{n} for the brochures. Eleven people did Level One today. It's to the corner. Level Two is the other corner. A lady cried at a crosswalk. She bought a hat.", front: "NEW: THE WALK HOME · 9 LEVELS", later: "A man finished Level Nine. He was home the whole time. He wants to start again." },
    detective: { key: W, name: "Mrs. Hupp", colors: { Top: "#00695C", Bottom: "#263238", Hair: "#424242" }, emoji: "🚗", of: "the Office of Driveways",
        near: ["I'm from the Office of Driveways. There are nine empty ones on this block and one very full one behind your shop.", "I took your class. I was gone for two hours. I feel WONDERFUL. Where's my van?"],
        ask: "Mrs. Hupp, Office of Driveways. Eleven people came here in a minivan and went home on foot. Smiling. Why are they smiling?",
        a: ["\"They're at peace.\"", "\"I have the vans.\"", "\"Have a fruit basket.\""], r: ["At peace. I'll write that. \"At peace. On Avenue M. In the rain.\"", "You… have the vans. Out loud. With your mouth. I had forty questions. I'm going to go sit in a parked car.", "Peaches! …I should breathe in? …And out. …What was I holding? Was I holding a clipboard?"], bad: "A nice basket. And under the grapes, a contract. And a PEN. You tried to get my van with a GRAPE. That goes in the file." },
    visitors: [
        P(M, "Mr. Ruhig", "#7CB342", "#4E342E", "#9E9E9E", "I came in stressed about my van. The payments, the noise, the smell. I'm not stressed anymore. I don't have a van. …It WORKED. Give it back!"),
        P(W, "Mrs. Leer", "#5E35B1", "#455A64", "#6D4C41", "You said \"picture an empty space\". I pictured it. I went home. It was my DRIVEWAY."),
        P(M, "Chezky the carpool", "#F4511E", "#263238", "#212121", "Seven grown men from my office wait for me every morning. I come on foot. We walk in a line now. We're nine. People JOIN."),
        P(W, "Mrs. Atem", "#0097A7", "#37474F", "#BDBDBD", "I breathed in when you said. You never said OUT. I got as far as the bakery."),
        P(M, "Mr. Shtiller", "#546E7A", "#263238", "#424242", "It's a silent retreat, so I couldn't ask. Four days I'm pointing at the door. They thought it was a DANCE. They clapped."),
        P(W, "Faigy, Level Six", "#D81B60", "#4E342E", "#5D4037", "I'm on Level Six of the Walk Home. I live on Level Two. I pass my house every day. I wave."),
    ],
    tenant: "I let go of my van. Fine. But on page three I let go of my LEASE! To YOU! You're my landlady! I already pay you! What did you want it FOR?",
    again: { refund: "The money and the van? …I'm so calm about it. It's very annoying. I wanted to yell.", sorry: "I accept your sorry. I breathe it in. …I breathe it out. …I still don't have a VAN.", blame: "I'm holding ON too much? I'm holding NOTHING! That's the PROBLEM! …Mrs. Hupp! MRS. HUPP!", sell: "A retreat to get over the retreat. …Is it quiet? …Is there parking? …It doesn't matter, does it." },
    letter: ["Dear Breather,", "You were so relaxed that you left without noticing. We noticed. We have your shoes.", "Your van misses you. It's doing breathing exercises. It's a leak.", "To take back your signature, please come to the closing ceremony. Dress for March."],
    song: ["♪ Breathe in… breathe out…", "what's a minivan about?", "Close your eyes and take the pen…", "You'll never have to park again! ♪"],
    ends: {
        raid: { plate: ["CLOSED: PLEASE HONK", "Office of Driveways"], text: "Mrs. Hupp found the back lot. Thirty-one minivans, all breathing. She sat in the first one and honked. Then somebody else honked. It was the loudest thing that ever happened here.", scene: "Mrs. Hupp puts a pillow on the floor. \"Close your eyes,\" she says to Lulu. \"Breathe in. Now sign.\" Lulu opens one eye. It's a list of thirty-one people to drive home." },
        mob: { plate: ["THE BREATHERS TOOK IT", "calmly"], text: "They came in a line. Very calm. They breathed in, they picked up the shop, they breathed out. It took four minutes. Nobody raised his voice. I've never been so frightened." },
        sold: { plate: ["INNER PEACE HOLDINGS", "a parking company"], text: "Inner Peace Holdings has eleven thousand minivans. They're not even relaxed. I asked what it's all for. They said, \"The PARKING LOT.\" They whispered it.", ask: "Hello. Inner Peace Holdings. You have thirty vans and no complaints above a whisper. {n} coins. Close your eyes and count to three. …Don't really. We'd take the shop." },
        closed: { plate: ["YOU MAY EXHALE", "goodbye"], text: "I blew out the candle and I opened the door. They didn't want to go! I said, there IS no closing ceremony. One man stood up and gave a speech. So there was." },
        sorry: { plate: ["WE'RE SORRY", "your van's out front"], text: "You drove every van home yourself. Thirty-one trips. You walked back every time. That's Level Nine, by the way. That's the real one. Nobody's ever done it." },
    },
    tale: "breathed thirty people out of their minivans",
};
export const CLASS = { hint: "Hold to slide the paper. Stop when an eye opens", breathe: ["Breathe iiin…", "And ouuut…", "You're a leaf. Leaves don't drive.", "Let go of your shoulders. And your elbow. And the pen's right there."], open: ["…What's that?", "Is somebody moving paper?", "I felt a breeze. A LEGAL breeze."], caught: ["Is that my NAME?", "Why does the leaf have a dotted line?"], signed: ["*scribble* …So light…", "*jingle*", "*scribble* …Take it… take the roof rack…"] };
