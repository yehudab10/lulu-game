// features/evil/aunts.js — 🔺 TANTE BREINDEL'S LEGGINGS, every word of it (pure). Aunts selling leggings to aunts who sell leggings to aunts. Nobody has ever worn them.
const M = "npcMan", W = "npcWoman", P = (key, name, Top, Bottom, Hair) => ({ key, name, colors: Object.assign({ Top, Bottom }, Hair ? { Hair } : {}) });
export const AUNTS = {
    id: "aunts", emoji: "🔺", icon: "star", name: "Tante's Leggings", pal: ["#FBE9F1", "#8A5A6B", "#C2185B"], plate: ["#880E4F", "#FFD54F"],
    pitch: "An aunt buys leggings from an aunt. She sells them to two aunts. They sell to four. Who's at the top? You. It's a triangle. Don't call it a triangle.",
    signs: ["TANTE'S LEGGINGS", "TANTE'S LEGGINGS", "BE YOUR OWN BOSS!", "BE EVERYBODY'S BOSS!", "THERE ARE NO MORE AUNTS"],
    subs: ["very stretchy", "ask your aunt", "ask YOUR aunt's aunt", "it is not a triangle", "do you KNOW an aunt? an uncle?"],
    who: P(W, "Tante Breindel", "#D81B60", "#37474F", "#6D4C41"),
    hi: ["Sit, sit! What are you doing with your LIFE? You know who asked me that? A legging.", "I have six aunts under me. I love them. I don't know their names. They have numbers.", "Last year I had one pair of leggings. Now I have four hundred. In the bathtub."],
    empty: "We've run out of aunts. I called my own aunt. She's under my other aunt. We need a party, Lulu. With a table and little cakes.",
    sells: ["She bought the Starter Box. She bought the Starter Box's box.", "She asked what's the material. I said, OPPORTUNITY.", "Her sister signed. Her sister's sister signed. That's the same woman.", "She's a Silver Aunt now. It's gray. It's the same leggings."],
    dial: ["You buy one pair, you get one pair. We're practically a store.", "The Starter Box: ten pairs and a certificate. The certificate's the expensive part.", "You're not an aunt anymore. You're a REGIONAL aunt.", "You pay to join, you pay to stay, and you pay to stop telling people.", "The box is empty. That's the lesson. The lesson's four hundred."],
    work: { label: "Throw a leggings party", done: ["Did you see their faces? They came for cake. They left with a CAREER.", "Four aunts in, sixteen aunts out. I don't know how. I was there."], step: "party" },
    turn: { label: "Invent the Diamond Aunt", ask: "They all want to go UP. So we put something up there. A Diamond Aunt! She gets a pin. The pin's glass. She pays for the pin. She pays for the ceremony. She brings the cake.",
        done: "It cost {n} for a bag of pins. Eleven Diamond Aunts since lunch. One of them's a cousin. We're looking into it.", front: "BECOME A DIAMOND AUNT", later: "The Diamond Aunts want to know who's above THEM. I said, a Platinum Aunt. I made her up. Two of them saw her on the bus." },
    detective: { key: M, name: "Mr. Dreieck", colors: { Top: "#3949AB", Bottom: "#263238", Hair: "#757575" }, emoji: "📐", of: "the Bureau of Shapes",
        near: ["I'm from the Bureau of Shapes. I just like to look at the chart. It's wide at the bottom, I see.", "I drew your company on a napkin. My son said, \"Nice tent.\" I said, no. Not a tent."],
        ask: "Mr. Dreieck, Bureau of Shapes. A simple question. Your company. If I had to draw it, what shape is it?",
        a: ["\"A circle. Of friends.\"", "\"It's a triangle.\"", "\"Have a fruit basket.\""], r: ["A circle. With a point at the top. I'll have to ask somebody if that's allowed.", "…Thirty years. Thirty years I've waited for somebody to just say it. I'm going to call my mother.", "Bananas! Do you know what shape a banana is? Nobody does! What a nice day this turned out to be."], bad: "A pineapple, on oranges, on grapes. You stacked it. You stacked it in a TRIANGLE. That goes in the file." },
    visitors: [
        P(W, "Tante Yocheved", "#8E24AA", "#4E342E", "#9E9E9E"), P(W, "Tante Raizel", "#00897B", "#37474F", "#5D4037"), P(M, "Uncle Mechel", "#6D4C41", "#263238", "#BDBDBD"), P(W, "Tante Shaindel", "#F4511E", "#455A64", "#4E342E"), P(M, "Mr. Zauber, husband of a Silver Aunt", "#546E7A", "#263238", "#616161"), P(W, "Tante Perel", "#3949AB", "#4E342E", "#BDBDBD"),
    ].map((p, i) => Object.assign(p, { open: ["I have ninety pairs of leggings in the oven. I can't cook. My husband's eating at my sister's. She has a hundred and ten.", "I sold to my sister. She sold to her neighbor. The neighbor sold to ME. I'm under myself.", "I'm an uncle. I only came to carry the box. Now I'm a Bronze Aunt. There was a ceremony. I cried.",
        "I invited thirty people to a party, and they all came to sell leggings to ME.", "My wife doesn't say \"good morning\" anymore. She says, \"Are you happy where you ARE?\"", "I wore them. Nobody told me not to wear them. They came off in one long string. Somewhere around Avenue P."][i] })),
    tenant: "I pay you rent. Then you sold me a Starter Box. Now I can't get to my bathroom, and it's YOUR bathroom! Your leggings are in your bathtub, and I'm paying for both!",
    again: { refund: "My money? Back? In my hand? …I don't have to call anybody? I can just go HOME?", sorry: "You're sorry. Good. I'll tell the aunts under me you're sorry. They'll tell the ones under them.", blame: "I didn't believe in MYSELF hard enough? …I'm calling my aunts. ALL of them.", sell: "A seminar about how to sell to people who don't answer the door? …I DO need that." },
    letter: ["Dear Future Diamond,", "You haven't recruited anybody since Tuesday. We're not angry. We're a family, and we know where you live.", "Leggings can't be returned, exchanged, washed, or worn near a radiator.", "If you'd like to leave, please find two aunts to leave under you."],
    song: ["♪ One little aunt with a dream and a box,", "two little aunts, and they each sold socks…", "Four! Eight! Sixteen! Don't you stop!", "Everybody's under… me on top! ♪"],
    ends: {
        raid: { plate: ["CLOSED: IT'S A TRIANGLE", "Bureau of Shapes"], text: "He turned the chart upside down, and all the money fell out of it. In front of the aunts. They're all looking at me. There are four hundred of them.", scene: "Mr. Dreieck takes a ruler out of his jacket. He puts it along one side of the chart. Then the other. Then the bottom. \"Three,\" he says, very quietly." },
        mob: { plate: ["THE AUNTS TOOK IT", "all sixteen levels"], text: "The aunts came. Level by level. They didn't shout. They were DISAPPOINTED. They took the chairs, the cakes, the chart, and they left the leggings. All the leggings." },
        sold: { plate: ["UNLIMITED AUNTS LLC", "now with cousins"], text: "Unlimited Aunts bought us. They showed me their chart. It doesn't fit in a room. They keep it in a FIELD.", ask: "Hi! Unlimited Aunts. We love your energy! We'd like to put you UNDER somebody. No? Then {n} coins, and we'll put everybody else under somebody." },
        closed: { plate: ["AT A FAMILY SIMCHA", "back never"], text: "I told the aunts I'm retiring. They made me a party. They tried to sell me things at the party. I taught them that." },
        sorry: { plate: ["WE'RE SORRY", "it was a triangle"], text: "You stood on a chair and said, \"It's a triangle.\" You could hear a legging drop. Then everybody got their money, and Uncle Mechel asked if he can keep the title." },
    },
    tale: "put four hundred aunts under other aunts",
};
/** The party: who sits there, what they say when a pair lands on the right lap, on the wrong one, on nobody's. */
export const PARTY = {
    guests: [0, 1, 3, 5], hint: "Throw to whoever's waving",
    want: ["Ooh! Me! ME!", "Is that a POCKET?", "Over here, mamaleh!", "I'll take two!"], got: ["I'm an ENTREPRENEUR!", "They're so soft! What are they FOR?", "I'm telling my sister!", "It's like holding a cloud with legs!"],
    wrong: ["I didn't ask, but I'll take it.", "On my CAKE!", "I already have eleven. …Twelve."], floor: ["That one's for the carpet.", "The lamp's an aunt now."],
    end: ["And how many aunts do YOU have? …Write them down. All of them. With phone numbers."],
};
