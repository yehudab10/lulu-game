// features/connect/guests.js — 🚪 WHO COMES TO HER DOOR (ci/polish-connect part 8). The game spends a week telling her to get a place of
// her own; then she had one, and nobody ever came. These are the people who know her: who, why tonight, and what they say. Words only
// (pure: run in Node by the test `guestrules`); door.js is the engine.
//
// A guest: { id, name, emoji, key (body), colors, need (models to fetch), chapters: [...] } · again: true = not a story but a reason
// (her work, the town's tax): may come again. The first guest in the list with a chapter whose `when(c)` holds comes tonight;
// a story guest waits `rest` played evenings between two chapters.
// A chapter: { when(c), knock (through the door), look(c) (what they say looking round), say(c), opts: [{ a (her answer), if(c), r (theirs), fx }] }
// fx: { give: a perk | meal: 1 (a meal from her fridge) | pay: "tax" | mark: "crayon" | hand: "plate" (she gives it back) | tale: id | warm: ±1 }
// c = facts (door.js › facts): has(slot) · any (something of hers is up) · meals · nights (evenings she had this house) · owed (the town's
// tax) · call { name, place, q, role } (her last work call, ≤ 2 days) · role · warm · flag(id) · tale(id) · missed (they knocked, nobody opened)
const W = (key, Top, Bottom, Hair) => ({ key, colors: { Top, Bottom, Hair } });

export const GUESTS = [
    // ── her work follows her home: how yesterday's call went, from the people it happened to ──
    { id: "call", name: "Somebody from work", again: true, emoji: "🫶", ...W("npcWoman", "#7E57C2", "#37474F", "#5D4037"), named: c => (/^the /.test(c.call.place || "") ? "Mrs. " + singular(c.call.place) : "A lady you helped"),
        chapters: [
            { when: c => c.call && c.call.q === "well", knock: "Hello? You came to us yesterday. For work. I asked where you live. Everybody knew.",
                look: c => (c.has("couch") ? "Oh, what a nice couch. No, no, I'm not staying." : "You help the whole neighborhood and you don't have a CHAIR?"),
                say: c => `"${c.call.name}." You remember? It's all right now. It's better than all right. I baked. I bake when I'm happy.`,
                opts: [{ a: "It was nothing. I'm glad.", r: "Nothing! You hear that? She says nothing. Eat it warm.", fx: { give: "fed", warm: 1 } },
                    { a: "Sit! Eat it with me.", r: "I'll sit for one minute. …All right, two. You have a nice way with people. Somebody should say it.", fx: { give: "fed", warm: 2 } }] },
            { when: c => c.call && c.call.q === "bad", knock: "Hello? It's about yesterday. We did what you said. We shouldn't have.",
                look: () => "I'm not here to fight. I'm here to stand. Sometimes a person has to come and stand.",
                say: c => `"${c.call.name}." You were there four minutes. We looked it up afterwards. My husband can read, you know.`,
                opts: [{ a: "You're right. I'm sorry. I'll do it better.", r: "…Well. Nobody ever says that. I had a whole speech. Good night.", fx: { warm: 1 } },
                    { a: "Did you eat? I cooked.", if: c => c.meals > 0, r: "Did I… no. I've been angry since breakfast. …This is good. This is very good. What was I saying?", fx: { meal: 1, warm: 2 } },
                    { a: "It was a busy shift.", r: "It was a busy KITCHEN FLOOR. Good night.", fx: { warm: -1 } }] },
        ] },

    // ── the town, about its tax: the first letter she can answer without leaving the house ──
    { id: "clerk", name: "Mr. Knobl from City Hall", again: true, emoji: "🏛️", ...W("npcMan", "#78909C", "#37474F", "#9E9E9E"), chapters: [
        { when: c => c.owed >= 30, knock: "City Hall! Don't be scared. I live around the corner. I was walking home anyway.",
            look: c => (c.any ? "Nice what you did here. I didn't see it. If I saw it, it's worth more, and then it's more tax." : "Very… roomy. We have it down as furnished. I'll look at the ceiling."),
            say: c => `It's ${c.owed} coins. The property tax. You can come to the window, but the window has a line, and I have a stamp in my pocket.`,
            opts: [{ a: c => `Here, all of it · ${c.owed} 💰`, r: "*stamp* Paid, in a kitchen. That's a first. I'm going to tell them at the window.", poor: "This doesn't cover it. It's all right. I didn't come for a fight. Come to the window when you have it.", fx: { pay: "tax", warm: 1 } },
                { a: "Sit down, have some soup first.", if: c => c.meals > 0, r: "…It's hot. Nobody gives us hot. You know what? I never found the house. Such a dark street.", fx: { meal: 1, warm: 2 } },
                { a: "After the weekend.", r: "Everybody says after the weekend. Nobody says WHICH weekend. Good night.", fx: {} }] },
    ] },

    // ── next door: a cake, a plate, an egg ──
    { id: "neighbor", name: "Mrs. Fefferkorn from next door", emoji: "🎂", rest: 1, ...W("npcWoman", "#FFB74D", "#4E342E", "#BDBDBD"), chapters: [
        { when: c => c.nights >= 1, knock: "Hello, next door! It's NEXT DOOR! I have a cake and one free hand.",
            look: c => (c.any ? "So you're the one with the drill. No, it's nice! It's nice. It was seven in the morning, but it's nice." : "They took the light bulbs with them, the last ones. Did you see? Who takes light bulbs?"),
            say: () => "Honey cake. The cake is for you. The PLATE is not for you. The plate is my mother's.",
            opts: [{ a: "Thank you! I'll bring it back.", r: "They all say it. I have no plates left. But you have a face I believe. Good night, neighbor.", fx: { give: "fed", warm: 1 } },
                { a: "Come in, have a piece with me.", r: "I couldn't. …A small one. …The last ones never asked. Eleven years.", fx: { give: "fed", warm: 2 } }] },
        { when: c => c.nights >= 2, knock: "It's next door. It's about the plate.",
            look: c => (c.missed ? "I knocked last time. You were home. I heard the floor. It's all right, I also don't always open." : "I'm not looking for it. I'm only looking."),
            say: () => "The plate, sweetheart. With the blue flowers. My mother is asking, and my mother is ninety-one, she only asks once.",
            opts: [{ a: "Here. Washed. Twice.", r: "WASHED. Do you know what I got back from the last ones? A photograph of it.", fx: { hand: "plate", warm: 1, tale: "guestPlate" } },
                { a: "Here, and there's supper on it.", if: c => c.meals > 0, r: "You don't give back an empty plate. Who TAUGHT you? …I'm going to cry on your floor. What floor. It's a nice floor.", fx: { meal: 1, warm: 3, tale: "guestPlate" } },
                { a: "What plate?", r: "…I'm going to go home and sit down.", fx: { warm: -2, tale: "guestNoPlate" } }] },
        { when: c => c.nights >= 4, knock: "It's me. You don't have to clean up. I only need an egg.",
            look: c => (c.warm >= 2 ? "Every time I come it's more a home. My mother says hello. She says it's a good plate." : "I'll stand here by the door."),
            say: c => (c.warm >= 2 ? "One egg. And if you ever forget your key, I have a ladder and nothing to do." : "One egg. I'd ask the other side, but the other side is Mr. Pressburger."),
            opts: [{ a: "Take two. And sit a minute.", if: c => c.meals > 0, r: "Two! Last week I had no neighbor and no eggs. Rested? You look tired. Sleep. I'll watch the street.", fx: { meal: 1, give: "rested", warm: 2 } },
                { a: "I'm all out. Want to sit a minute anyway?", r: "Without an egg? Just to SIT? …I'll sit. You know, nobody comes to me either. We could take turns.", fx: { warm: 2 } },
                { a: "I have ketchup. And a lemon.", r: "That's not a kitchen, that's a drawer. I'll make you a list. No, I'll make you a soup.", fx: { give: "fed", warm: 1 } }] },
    ] },

    // ── Ima, who isn't checking anything ──
    { id: "ima", name: "Ima", emoji: "👩", rest: 2, key: "imaPerson", need: ["imaPerson"], chapters: [
        { when: c => !c.has("couch"), brings: "pot", knock: "Lulu? It's your mother. I was in the neighborhood. I brought soup. I'm not checking anything.",
            look: () => "So THIS is it. Very nice. Very… big. Where do you sit? …You sit on a BAG?",
            say: () => "I'm not saying anything. Did I say something? I raised a girl who sits on a bag. It's fine. Your father cried in the car.",
            opts: [{ a: "I like it empty. It echoes.", r: "It echoes. Wonderful. …HELLO! …All right, that's a little bit fun. Eat the soup.", fx: { give: "fed", warm: 1 } },
                { a: "I'm buying a couch, Ima.", r: "Not a white one. You heard me. Not white. Eat, it's hot.", fx: { give: "fed", warm: 1, flag: "promised" } },
                { a: "I miss your kitchen.", r: "…Your room is a gym now. The bike misses you. I also, a little. Come for dinner, nobody's counting.", fx: { give: "fed", warm: 2 } }] },
        { when: c => c.has("couch"), knock: "It's Ima! With your father's ladder and no father!",
            look: c => (c.flag("promised") ? "A COUCH! You said and you did. Who ARE you?" : "A couch! You bought a couch and I heard it from Mrs. Fruchter?"),
            say: c => (c.has("bed") ? "And a bed with LEGS. I'm going to sit here one minute and look at it. I'm not crying. It's the paint." : "Very nice. And the bed? That's not a bed, Lulu, that's a mattress that fell."),
            opts: [{ a: "Sit. I'll make you something.", if: c => c.meals > 0, r: "YOU'LL make ME… Nobody made me supper since Fayge's wedding. …It needs salt. It's perfect. It needs salt.", fx: { meal: 1, warm: 3 } },
                { a: "It's a pull-out. For when you stay late.", r: "For ME? A bed for me, in your house. …I'm not staying. I'm only going to see how it opens.", fx: { warm: 2 } },
                { a: "I learned it from you.", r: "From ME you learned the curtains. There are no curtains. …Come here. Mwah. Now go to sleep.", fx: { give: "rested", warm: 2 } }] },
    ] },

    // ── the job, when it isn't a call ──
    { id: "work", name: "Faigy from the hospital", emoji: "🩺", rest: 9, ...W("npcWoman", "#F48FB1", "#F48FB1", "#4E342E"), chapters: [
        { when: c => c.role === "nurse" && c.nights >= 2, knock: "It's Faigy! From work! It's about your lunch!",
            look: c => (c.has("bed") ? "You have a real BED? I sleep in the supply closet. Between the big gloves and the small gloves." : "This is where you go after a double? It looks like where we put the uncles."),
            say: () => "You left a tuna in the staff refrigerator. On Monday. We voted. I'm the one who lost.",
            opts: [{ a: "I'm so sorry. Throw it out!", r: "We did. It didn't want to go. Anyway, the night girls say hello, and Bed Four asked for you by name.", fx: { warm: 1 } },
                { a: "Stay, I'll make you a real supper.", if: c => c.meals > 0, r: "Sitting DOWN? With a FORK? …Don't tell the others. They'll all come. They know where you live. I told them.", fx: { meal: 1, warm: 2, give: "charm" } },
                { a: "Which Monday?", r: "…Lulu. That's what the VOTE was about.", fx: {} }] },
    ] },

    // ── her sister, and a crayon ──
    { id: "fayge", name: "Fayge", emoji: "👩‍👧", rest: 2, key: "homesMom", colors: { Top: "#26A69A", Bottom: "#37474F", Hair: "#4E342E", Shoes: "#3E2723" }, need: ["homesMom", "homesBaby"], with: "chani", chapters: [
        { when: c => c.nights >= 2, knock: "Lulu, open up, she's heavy and she knows it's your house!",
            look: c => (c.any ? "You have THINGS! On WALLS! We have one wall and Ash leans on it." : "Look at all this FLOOR. Chani has never seen this much floor. Oh no. She's seen it."),
            say: () => "I need nine minutes to sit. That's all. You watch her. She only has the one crayon, I checked.",
            opts: [{ a: "One crayon? What could happen.", r: "…Oh. That's you, I think. With the big shoes. Do you have a sponge? You don't have a sponge.", fx: { mark: "crayon", warm: 2 } },
                { a: "Give me the crayon. You, sit.", r: "Nine whole minutes. I heard my own BREATHING. You can come live with us. No, you can't, there's no room.", fx: { warm: 2 } }] },
        { when: c => c.flag("crayon"), knock: "It's us! She wants to visit her picture!",
            look: c => (c.marked ? "You KEPT it! Chani, look, Aunt Lulu has an art museum. It's one picture. It's very exclusive." : "You washed it off. No, no. It's a wall. It's your wall. She'll live. She'll bring it up at her wedding."),
            say: () => "Ash wants to know how it is, by yourself. He asks it at night, looking at the ceiling. We have a pipe there.",
            opts: [{ a: "Quiet. Sometimes too quiet.", r: "I'd pay for too quiet. …So call. We're nine minutes away. Everything is nine minutes away.", fx: { warm: 2, give: "rested" } },
                { a: "It's the best thing I ever did.", r: "Good. I told Ima you'd last a week. I lost ten coins. To IMA.", fx: { warm: 1 } }] },
    ] },

    // ── Dina, who told Ima that Ima said yes ──
    { id: "dina", name: "Dina", emoji: "👧", rest: 3, key: "dinaPerson", need: ["dinaPerson"], chapters: [
        { when: c => c.nights >= 3, knock: "It's me. I have a pillow. Ima said I could. Ima doesn't know she said it.",
            look: c => (c.has("bed") ? "Is that YOUR bed? Do you jump on it? Why NOT?" : "You sleep on the FLOOR and nobody's MAD? This is the best house in the world."),
            say: () => "I can stay till I'm tired. I'm never tired. I brought half a Bamba. It was a whole one, but it's a long street.",
            opts: [{ a: "One hour. Then I walk you home.", r: "An hour is FOREVER! …That was an hour? That was a fake hour. Bye. Your house smells like paint and FREEDOM.", fx: { warm: 1 } },
                { a: "I'm calling Ima.", r: "She knew?! She said \"take a sweater\"?! She ALWAYS knows. Can I still have the hour?", fx: { warm: 1 } },
                { a: "Shh. Pillow fight.", r: "PFFF! Feathers! They're EVERYWHERE! You're not like a grown-up at all. That's a compliment. That's the biggest one I have.", fx: { warm: 3, feathers: 1 } }] },
    ] },
];
/** "the Kleins'" → "Klein" · "near the Grosses'" → "Gross" */
export const singular = p => String(p || "").replace(/^(near )?the /i, "").replace(/'s?$/, "").replace(/(ss|sh|ch|x|z)es$/, "$1").replace(/([^s])s$/, "$1");
export const guestById = id => GUESTS.find(g => g.id === id) || null;
const q = (f, c) => { try { return !!f(c); } catch (e) { return false; } };
/** Who would come tonight → { g, ch, i } | null. st: { [id]: { n: chapters done, at: the evening of the last } }, eve = her evening's number. */
export function whoComes(st, eve, c) {
    for (const g of GUESTS) {
        const s = st[g.id] || {}, cc = Object.assign({}, c, { warm: s.warm | 0, missed: !!s.missed });
        if (g.again) { if (s.at != null && eve - s.at < 2) continue; const i = g.chapters.findIndex(ch => q(ch.when, cc)); if (i >= 0) return { g, ch: g.chapters[i], i, c: cc }; continue; }
        const i = s.n | 0, ch = g.chapters[i];
        if (!ch || (s.at != null && eve - s.at <= (g.rest || 1)) || !q(ch.when, cc)) continue;
        return { g, ch, i, c: cc };
    }
    return null;
}
/** The door's words, before anybody is seen. */
export const DOOR = {
    open: "Open the door", through: "At the door",
    gone: ["…All right. I'll come back.", "I know somebody's in there. The light is on.", "Nobody. All right. Another time."],
    hers: ["Coming! …Who comes HERE?", "One second! I live here! I keep forgetting!", "Somebody's at the door. MY door."],
    bye: ["Good night, good night!", "I know the way. It's one door.", "Lock up after me!"],
};
