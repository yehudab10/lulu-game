// features/connect/guests.js — 🚪 WHO COMES TO HER DOOR (ci/polish-connect part 8). The game spends a week telling her to get a place of
// her own; then she had one, and nobody ever came. These are the people who know her: who, why tonight, and what they say. Words only
// (pure: run in Node by the test `guestrules`); door.js is the engine.
//
// A guest: { id, name, emoji, key (body), colors, need (models to fetch), chapters: [...] } · again: true = not a story but a reason
// (her work, the town's tax): may come again. The first guest in the list with a chapter whose `when(c)` holds comes tonight;
// a story guest waits `rest` played evenings between two chapters.
// A chapter: { when(c), knock (through the door), look(c) (what they say looking round), say(c), opts: [{ a (her answer), if(c), r (theirs), fx }] }
// fx: { give: a perk | meal: 1 (a meal from her fridge) | pay: "tax" | mark: "crayon" | hand: "plate" (she gives it back) | tale: id | warm: ±1 }
//     flag / unflag: id | clean: 1 (the precinct said its nice word) | crowd: 1 (everybody comes in behind them: the housewarming) }
// (part 9, for the third week: `gap` = played evenings before the same reason knocks again · a chapter's `as` = somebody else stands there ·
//  c.wanted { n (what it costs to settle), what } an open warrant · c.behind { n, label } a loan payment she missed · c.pet { name } · c.town where
//  this house stands (in Lakewood her family didn't "walk over") · c.law { n, hot, clean } her record · c.shop { name, empty } · c.news { you, her } what the town says she did (tales.js) · c.eve)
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

    // ── the precinct: they've seen a lot of her ──
    { id: "knish", name: "Officer Knish", again: true, gap: 3, emoji: "👮", key: "copPerson", colors: null, need: ["copPerson"], chapters: [
        // (she's WANTED, her picture is on his board, and she sleeps in a house with her name on the mailbox)
        { when: c => !!c.wanted, knock: "Police! …It's Knish. I have a paper with your name on it. I also have a cold. Open up.",
            look: c => (c.missed ? "I knocked the other night. Nobody was home. The nobody was singing in the kitchen." : "Your name is on the MAILBOX, Lulu. In pink. I'm a detective, I found it in one minute."),
            say: c => `"${c.wanted.what}." It's on the board with your picture. ${c.wanted.n} coins and I take it down myself. I have a stamp. They gave me a stamp.`,
            opts: [{ a: c => `Here. Take it down · ${c.wanted.n} 💰`, r: "*stamp* That's it. You're nobody. Congratulations. I'll keep the picture, my mother likes it.", poor: "That's not enough. I can't stamp half a paper. …I was never here. Come to the window.", fx: { pay: "fine", warm: 1 } },
                { a: "You're sick! Sit. There's soup.", if: c => c.meals > 0, r: "I can't sit with a wanted… it's hot. It's very hot. …I knocked. Nobody was home. That's what I'm writing.", fx: { meal: 1, warm: 2 } },
                { a: "She doesn't live here.", r: "No? If you see her, tell her the window opens at nine. And tell her the pink mailbox was a mistake.", fx: {} }] },
        { when: c => c.law && c.law.hot, knock: "Police! …No, no. It's only Knish. I'm off at six. You left something with us.",
            look: c => (c.any ? "Nice place. Nicer than where I saw you last." : "You have less in here than we have in the cell."),
            say: c => (c.law.n >= 4 ? `Your shoelaces. That's ${c.law.n} times now. They have their own hook. Somebody painted your name on it.` : "Your shoelaces. They gave you the wrong ones. Somewhere a very big man is walking around with pink bows."),
            opts: [{ a: "Thank you. You didn't have to come.", r: "It's on my way. Everything is on my way. …Drive nicely, all right? The forms come in threes.", fx: { warm: 1 } },
                { a: "Sit down. There's supper.", if: c => c.meals > 0, r: "I can't take anything from… is that kugel? I'm off duty. My stomach is off duty.", fx: { meal: 1, warm: 2 } },
                { a: "I was innocent.", r: "Everybody's innocent. It's a whole building of innocent people. Good night, Lulu.", fx: {} }] },
    ] },

    // ── the bank, when a payment didn't come: the boy who calls has feet too ──
    { id: "mendy", name: "Mendy from the bank", again: true, gap: 4, emoji: "🏦", ...W("npcMan", "#00695C", "#263238", "#6D4C41"), chapters: [
        { when: c => !!c.behind, knock: "Hello? It's Mendy. From the bank. You know my voice. This is the rest of me.",
            look: c => (c.any ? "Oh, it's nice! I'm not writing down what's nice. That's a different department." : "It's very empty. Good. I mean, not good. I mean, there's nothing for me to look at."),
            say: c => `It's about ${c.behind.label}. It's ${c.behind.n} behind. I practiced this in the car, and in the car you cried and paid.`,
            opts: [{ a: c => `Here's all of it · ${c.behind.n} 💰`, r: "You PAID? In my HAND? Nobody ever… wait till I tell Gitty. I'm going to have it framed. No. I have to deposit it.", poor: "It's a little short. That's all right! Keep it. Eat something. I'll put you down for 'soon'.", fx: { pay: "loan", warm: 1 } },
                { a: "Sit down. You look hungry.", if: c => c.meals > 0, r: "They said, don't sit down. They said, if you sit down it's over. …It's over. What IS this? It's delicious.", fx: { meal: 1, warm: 2 } },
                { a: "Next week. I promise.", r: "Next week. I'll write it. 'Next week, promised, nice eyes.' I'm not supposed to write the eyes.", fx: { warm: 1 } }] },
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

    // ── her pet has a life of its own on this block ──
    { id: "petlady", name: "Mr. Pressburger from the other side", again: true, gap: 11, emoji: "🧓", ...W("npcMan", "#6D4C41", "#37474F", "#B0BEC5"), chapters: [
        { when: c => c.pet && c.nights >= 3, knock: "Pressburger. Next door, the OTHER side. I'm here about somebody who lives with you.",
            look: c => `So this is where ${c.pet.name} lives. I pictured it bigger. The way that one walks, I pictured a palace.`,
            say: c => `I'm not a pet person. I never was. ${c.pet.name} looked at me through the window today. For an hour. So I came to ask: does ${c.pet.name} need anything?`,
            opts: [{ a: "I think it needs a friend.", r: "A friend. …I'm home all day. I'm only saying it. I'm at the window anyway.", fx: { warm: 2, tale: "guestPet" } },
                { a: "Come in and say hello.", r: "No, no. …Hello. …It KNOWS me. Did you see? Don't tell anybody on this street that I was on a floor.", fx: { warm: 2, tale: "guestPet" } },
                { a: "Sorry! I'll close the curtain.", r: "Close the… No! No. Leave the curtain.", fx: { warm: 1 } }] },
    ] },

    // ── her shop: the shelves are news too ──
    { id: "customer", name: "Mrs. Shtark, a customer", again: true, gap: 5, emoji: "🛍️", ...W("npcWoman", "#00897B", "#3E2723", "#8D6E63"), chapters: [
        { when: c => c.shop && c.shop.all.length >= 2 && !c.flag("two"), knock: "It's the lady from the store! From the FIRST store!",
            look: () => "I can't sit. If I sit in your house I'll feel I have to choose.",
            say: c => `You opened ${c.shop.all[1]}. ALSO. I've been going to ${c.shop.all[0]} since the beginning. So which one is the real one? Which one do I tell people?`,
            opts: [{ a: "The first one. Always the first.", r: "I KNEW it. I'm going to say it loudly in the second one.", fx: { warm: 2, flag: "two" } },
                { a: "You go to one, your sister goes to the other.", r: "My sister gets the NEW one? …You don't know my sister. Fine. FINE. I'll go to both.", fx: { warm: 1, flag: "two" } }] },
        { when: c => c.shop && !c.shop.empty && c.flag("stock"), knock: "It's the lady from the store! I came to say one thing!",
            look: () => "I won't sit. It's a thing you say standing.",
            say: () => "You told me there'd be something on the shelves. I went. There WAS. I told my husband. He had to sit down.",
            opts: [{ a: "A store keeps its word.", r: "That should be on the sign. Put it on the SIGN. Good night!", fx: { warm: 2, unflag: "stock", tale: "guestStore" } },
                { a: "So what did you buy?", r: "…I was so surprised I forgot. Tomorrow. First thing.", fx: { warm: 1, unflag: "stock", tale: "guestStore" } }] },
        { when: c => c.shop && c.shop.empty, knock: "Hello? Are you the store?",
            look: () => "So the store has a house. Good. It should also sleep somewhere.",
            say: c => `I went to ${c.shop.name} three times. The shelves are empty. I stood there an hour. I bought nothing and I was happy with the service.`,
            opts: [{ a: "This week they'll be full. I promise.", r: "I'm writing it down. Not because I don't believe you. Because my husband doesn't.", fx: { warm: 1, flag: "stock" } },
                { a: "What do you need?", r: "What do I NEED? Nobody ever asked. …Something with a crust. And a lid. And not so dear.", fx: { warm: 1, flag: "stock" } },
                { a: "Here. Take it from my own pot.", if: c => c.meals > 0, r: "From your own POT? That's not a store, that's a mother. I'm telling everybody.", fx: { meal: 1, warm: 2, flag: "stock" } }] },
    ] },

    // ── the housewarming: she's been here for weeks and nobody warmed it (Mrs. Fefferkorn's mother let it slip) ──
    { id: "party", name: "Mrs. Fefferkorn from next door", emoji: "🎉", rest: 1, ...W("npcWoman", "#FFB74D", "#4E342E", "#BDBDBD"), chapters: [
        { when: c => c.flag("party") && c.nights >= 13, knock: "SHHH! She'll hear! …She heard. Lulu! It's nobody! Open the door!",
            look: c => `SURPRISE! ${c.eve || c.nights} evenings you live here, and nobody warmed the house! You can't live in a cold house!`,
            say: c => (c.flag("noPlate") ? "And my mother says, you kept the plate once already, so now keep it properly. It's yours. For the WALL." : "And this is from my mother. She said, that one gives it back anyway, so let her have it. The plate. It's yours. For the wall."),
            opts: [{ a: "I don't know what to say.", r: "Good. Everybody else here does. Eat something! There's a whole cake and it's leaning!", fx: { crowd: 1, give: "fed", warm: 3, plate: 1, tale: "guestParty" } },
                { a: "You're all standing on my floor!", r: "And look how warm it is already! That's how it works! It's FEET!", fx: { crowd: 1, give: "fed", warm: 3, plate: 1, tale: "guestParty" } }] },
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
                { a: "What plate?", r: "…I'm going to go home and sit down.", fx: { warm: -2, flag: "noPlate", tale: "guestNoPlate" } }] },
        { when: c => c.nights >= 4, knock: "It's me. You don't have to clean up. I only need an egg.",
            look: c => (c.warm >= 2 ? "Every time I come it's more a home. My mother says hello. She says it's a good plate." : "I'll stand here by the door."),
            say: c => (c.warm >= 2 ? "One egg. And if you ever forget your key, I have a ladder and nothing to do." : "One egg. I'd ask the other side, but the other side is Mr. Pressburger."),
            opts: [{ a: "Take two. And sit a minute.", if: c => c.meals > 0, r: "Two! Last week I had no neighbor and no eggs. Rested? You look tired. Sleep. I'll watch the street.", fx: { meal: 1, give: "rested", warm: 2 } },
                { a: "I'm all out. Want to sit a minute anyway?", r: "Without an egg? Just to SIT? …I'll sit. You know, nobody comes to me either. We could take turns.", fx: { warm: 2 } },
                { a: "I have ketchup. And a lemon.", r: "That's not a kitchen, that's a drawer. I'll make you a list. No, I'll make you a soup.", fx: { give: "fed", warm: 1 } }] },
        { when: c => c.nights >= 7, as: { name: "Mrs. Fefferkorn's mother", emoji: "👵", colors: { Top: "#5C6BC0", Bottom: "#37474F", Hair: "#ECEFF1" } }, knock: "Open, sweetheart. It's the mother. From the plate. I'm ninety-one, so not too slowly.",
            look: c => (!c.flag("noPlate") ? "So that's her. You washed it TWICE. I could see my face in it. I wasn't ready." : "So that's her. The one with the plate. I came to look at you. That's all. I'm looking."),
            say: () => "I've seen every house on this block with the lights on, and with the lights off. This one was off a long time.",
            opts: [{ a: "Sit, please. Take the good chair.", r: "They're planning something for you, next door. I'm not supposed to know. I'm ninety-one, they think I don't hear. Look surprised.", fx: { warm: 2, flag: "party" } },
                { a: "It's on now. It stays on.", r: "Good. …Don't buy any glasses this week. I can't say why. I'm very bad at secrets.", fx: { warm: 2, flag: "party" } }] },
    ] },

    // ── Ima, who isn't checking anything ──
    { id: "ima", name: "Ima", emoji: "👩", rest: 2, key: "imaPerson", need: ["imaPerson"], chapters: [
        { when: c => !c.has("couch"), brings: "pot", knock: c => (c.town === "lakewood" ? "Lulu? It's your mother. I was in the neighborhood. An hour and ten minutes I was in the neighborhood. I brought soup." : "Lulu? It's your mother. I was in the neighborhood. I brought soup. I'm not checking anything."),
            look: () => "So THIS is it. Very nice. Very… big. Where do you sit? …You sit on a BAG?",
            say: () => "I'm not saying anything. Did I say something? I raised a girl who sits on a bag. It's fine. Your father cried in the car.",
            opts: [{ a: "I like it empty. It echoes.", r: "It echoes. Wonderful. …HELLO! …All right, that's a little bit fun. Eat the soup.", fx: { give: "fed", warm: 1 } },
                { a: "I'm buying a couch, Ima.", r: "Not a white one. You heard me. Not white. Eat, it's hot.", fx: { give: "fed", warm: 1, flag: "promised" } },
                { a: "I miss your kitchen.", r: c => (c.town === "lakewood" ? "…So come HOME for dinner. It's one highway. Your father drives it in his sleep. I told him not to say that." : "…Your room is a gym now. The bike misses you. I also, a little. Come for dinner, nobody's counting."), fx: { give: "fed", warm: 2 } }] },
        { when: c => c.has("couch"), knock: c => (c.town === "lakewood" ? "It's Ima! The soup had its own seat belt! Open, it's been sitting nicely since the bridge!" : "It's Ima! With your father's ladder and no father!"),
            look: c => (c.flag("promised") ? "A COUCH! You said and you did. Who ARE you?" : "A couch! You bought a couch and I heard it from Mrs. Fruchter?"),
            say: c => (c.has("bed") ? "And a bed with LEGS. I'm going to sit here one minute and look at it. I'm not crying. It's the paint." : "Very nice. And the bed? That's not a bed, Lulu, that's a mattress that fell."),
            opts: [{ a: "Sit. I'll make you something.", if: c => c.meals > 0, r: "YOU'LL make ME… Nobody made me supper since Fayge's wedding. …It needs salt. It's perfect. It needs salt.", fx: { meal: 1, warm: 3 } },
                { a: "It's a pull-out. For when you stay late.", r: "For ME? A bed for me, in your house. …I'm not staying. I'm only going to see how it opens.", fx: { warm: 2 } },
                { a: "I learned it from you.", r: "From ME you learned the curtains. There are no curtains. …Come here. Mwah. Now go to sleep.", fx: { give: "rested", warm: 2 } }] },
        { when: c => c.nights >= 8, knock: "It's Ima. I'm not here. If your father calls, I'm not here.",
            look: () => "Forty minutes he's telling me how he'd fix the sink. He didn't touch the sink. He DREW the sink.",
            say: () => "I want to sit one minute in a house where nobody is fixing anything. Do you have such a house? You look like you have such a house.",
            opts: [{ a: "Stay as long as you want.", r: "One minute. …You know what I hear? Nothing. You made a very nice nothing here, Lulu.", fx: { warm: 2, give: "rested" } },
                { a: "Should I call Abba?", r: "He knows. He's in the car. He's also sitting somewhere quiet. That's a good marriage.", fx: { warm: 1 } },
                { a: "Sit. You'll eat, I'll wash up.", if: c => c.meals > 0, r: "YOU'LL wash… I'm going to come here more. I'm going to break the sink.", fx: { meal: 1, warm: 3 } }] },
    ] },

    // ── the job, when it isn't a call ──
    { id: "work", name: "Faigy from the hospital", emoji: "🩺", rest: 9, ...W("npcWoman", "#F48FB1", "#F48FB1", "#4E342E"), chapters: [
        { when: c => c.role === "nurse" && c.nights >= 2, knock: "It's Faigy! From work! It's about your lunch!",
            look: c => (c.has("bed") ? "You have a real BED? I sleep in the supply closet. Between the big gloves and the small gloves." : "This is where you go after a double? It looks like where we put the uncles."),
            say: () => "You left a tuna in the staff refrigerator. On Monday. We voted. I'm the one who lost.",
            opts: [{ a: "I'm so sorry. Throw it out!", r: "We did. It didn't want to go. Anyway, the night girls say hello, and Bed Four asked for you by name.", fx: { warm: 1 } },
                { a: "Stay, I'll make you a real supper.", if: c => c.meals > 0, r: "Sitting DOWN? With a FORK? …Don't tell the others. They'll all come. They know where you live. I told them.", fx: { meal: 1, warm: 2, give: "charm" } },
                { a: "Which Monday?", r: "…Lulu. That's what the VOTE was about.", fx: {} }] },
        { when: c => c.role === "nurse" && c.nights >= 12, knock: "It's Faigy! I'm not in the closet tonight!",
            look: () => "I came to tell you before I tell my mother. My mother will ask if there's a window. There IS.",
            say: () => "They gave me a room. With a DOOR. Somebody told them I sleep between the gloves. Was it you?",
            opts: [{ a: "I may have said something.", r: "I knew it. I put your name on the door. Small. Under mine. In case you ever have a double.", fx: { warm: 3 } },
                { a: "It wasn't me.", r: "Then somebody there is nice, and I have to find out who, and I don't have TIME for that.", fx: { warm: 1 } }] },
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
            opts: [{ a: "Quiet. Sometimes too quiet.", r: c => (c.town === "lakewood" ? "I'd pay for too quiet. …So call. We're an hour away. With Chani, two. She stops for every truck." : "I'd pay for too quiet. …So call. We're nine minutes away. Everything is nine minutes away."), fx: { warm: 2, give: "rested" } },
                { a: "It's the best thing I ever did.", r: "Good. I told Ima you'd last a week. I lost ten coins. To IMA.", fx: { warm: 1 } }] },
        { when: c => c.nights >= 8, solo: true, knock: "It's Fayge. ALONE! Listen how alone I am! …You hear that? That's nothing! That's what it sounds like!",
            look: () => "Ash has her. They're both crying. I could hear it from the corner. I kept walking.",
            say: () => "I don't need anything. I only want to stand in a room and hold a thing that isn't a person. Do you have a cup?",
            opts: [{ a: "Sit. Nobody needs you here.", r: "Nobody NEEDS me. Say it again. Slower.", fx: { warm: 2, give: "rested" } },
                { a: "Here's a cup. Here's supper, too.", if: c => c.meals > 0, r: "It's hot. The food is HOT. I haven't had hot since the wedding. I'd forgotten it's a temperature.", fx: { meal: 1, warm: 3 } },
                { a: "Go home, Fayge.", r: "…In nine minutes.", fx: { warm: 1 } }] },
    ] },

    // ── Dina, who told Ima that Ima said yes ──
    { id: "dina", name: "Dina", emoji: "👧", rest: 3, key: "dinaPerson", need: ["dinaPerson"], chapters: [
        { when: c => c.nights >= 3, knock: c => (c.town === "lakewood" ? "It's me. I have a pillow. Abba's in the car. He thinks we're getting gas." : "It's me. I have a pillow. Ima said I could. Ima doesn't know she said it."),
            look: c => (c.has("bed") ? "Is that YOUR bed? Do you jump on it? Why NOT?" : "You sleep on the FLOOR and nobody's MAD? This is the best house in the world."),
            say: c => `I can stay till I'm tired. I'm never tired. I brought half a Bamba. It was a whole one, but it's a long ${c.town === "lakewood" ? "HIGHWAY" : "street"}.`,
            opts: [{ a: c => (c.town === "lakewood" ? "One hour. Then you go down to Abba." : "One hour. Then I walk you home."), r: "An hour is FOREVER! …That was an hour? That was a fake hour. Bye. Your house smells like paint and FREEDOM.", fx: { warm: 1 } },
                { a: "I'm calling Ima.", r: "She knew?! She said \"take a sweater\"?! She ALWAYS knows. Can I still have the hour?", fx: { warm: 1 } },
                { a: "Shh. Pillow fight.", r: "PFFF! Feathers! They're EVERYWHERE! You're not like a grown-up at all. That's a compliment. That's the biggest one I have.", fx: { warm: 3, feathers: 1 } }] },
        { when: c => c.nights >= 8, knock: "It's Dina. I need a grown-up. Not THAT kind. You.",
            look: () => "I have to write \"My Hero.\" Two pages. Ima said, write about Ima. She stood behind me when she said it.",
            say: () => "I wrote that you have your own house and your own soup and nobody tells you when to go to bed. The teacher put a question mark.",
            opts: [{ a: "Tell her it's all true.", r: "I TOLD her. I'm going to write it again, but bigger.", fx: { warm: 2 } },
                { a: "Write something about Ima too.", r: "Ima gets page two. There's a drawing. She's holding a spoon. It's a very strong spoon.", fx: { warm: 2 } }] },
    ] },

    // ── nothing happened: that's also a reason ──
    { id: "quiet", name: "Officer Knish", again: true, gap: 6, emoji: "👮", key: "copPerson", colors: null, need: ["copPerson"], chapters: [
        { when: c => c.law && c.law.clean >= 5, knock: "It's Knish. Nobody's in trouble. That's why I came.",
            look: () => "It's quiet in here. I like it. I keep waiting for something to be on fire.",
            say: c => `${c.law.clean} evenings, and not ONE call about you. The desk asked me if you moved. He was worried. He'll never say it.`,
            opts: [{ a: "I'm trying.", r: "It shows. He took your picture down from over the coffee machine. It's in his drawer now. That's a promotion.", fx: { clean: 1, warm: 2, tale: "guestClean" } },
                { a: "Don't get used to it.", r: "…I'll tell him you're well.", fx: { clean: 1, warm: 1 } },
                { a: "Sit. This calls for supper.", if: c => c.meals > 0, r: "You know how many people cook for the one who arrested them? I'm going to write it in the book. In PEN.", fx: { clean: 1, meal: 1, warm: 3, tale: "guestClean" } }] },
    ] },

    // ── anything she did that the town talks about brings somebody to her door who wants to hear it from her ──
    { id: "news", name: "Somebody who heard", again: true, gap: 2, emoji: "👂", ...W("npcWoman", "#AB47BC", "#37474F", "#4E342E"), chapters: [
        { when: c => c.news && c.eve % 3 === 0, as: { name: "A lady from Avenue L", emoji: "👜" }, knock: "Hello! You don't know me! I know you! Everybody knows you!",
            look: c => (c.any ? "So this is where you KEEP it all. It's smaller than they said." : "It's true, then. You're too busy to buy a chair."),
            say: c => `Is it true you ${c.news.you}? My whole building is asking. We drew straws. I drew the short one. I wanted it.`,
            opts: [{ a: "It's true. All of it.", r: "I KNEW it. Nobody would make that up. Can I say you told me PERSONALLY?", fx: { heard: 1, warm: 1 } },
                { a: "It wasn't exactly like that.", r: "That's what a person says when it was exactly like that.", fx: { heard: 1 } },
                { a: "Sit. I'll tell you from the beginning.", if: c => c.meals > 0, r: "From the BEGINNING? With SUPPER? …Don't start yet. I have to call my sister.", fx: { heard: 1, meal: 1, warm: 2 } }] },
        { when: c => c.news && c.eve % 3 === 1, as: { name: "A man with a bet", emoji: "🤝", key: "npcMan", colors: { Top: "#546E7A", Bottom: "#263238", Hair: "#5D4037" } }, knock: "Good evening. I have a bet with my brother-in-law. You're the bet.",
            look: () => "I'll stand. I'm too nervous to sit. It's a whole fence.",
            say: c => `I say you ${c.news.you}. He says it was somebody else. He says it's always somebody else. So?`,
            opts: [{ a: "You win. It was me.", r: "HA! Eleven years I'm waiting to be right about something! He has to paint my fence! BOTH SIDES!", fx: { heard: 1, warm: 2 } },
                { a: "It was somebody else.", r: "…Don't tell him. We'll say you weren't home. You weren't home. Good night.", fx: { heard: 1 } }] },
        { when: c => !!c.news, as: { name: "The lady who writes the letter", emoji: "✏️", colors: { Top: "#78909C", Bottom: "#4E342E", Hair: "#CFD8DC" } }, knock: "Is this Lulu? I write the letter for our building. Forty copies. Open up, my pencil's getting cold.",
            look: () => "Don't tidy. I'm not writing about the house. …I wrote one line about the house.",
            say: c => `I have it here. "Lulu ${c.news.her}." That's the headline. Is Lulu with one L or with two?`,
            opts: [{ a: "Two.", r: "L, U, L, U. …It IS two. You're quick. No wonder.", fx: { heard: 1, warm: 1 } },
                { a: "Could you leave out my name?", r: "The name is the good part, sweetheart. Without the name it's only weather.", fx: { heard: 1 } }] },
    ] },
];
/** The housewarming: who else comes in, if she has met them at her door → what each says, by what happened between them. */
export const PARTY = [
    { id: "ima", say: c => (c.flag("promised") && c.has("couch") ? "She bought the couch HERSELF. I told her not white. Look: not white." : "I brought soup. Don't look at me like that. Soup is a present.") },
    { id: "fayge", say: c => (c.marked ? "Chani is giving tours of her picture. It's a short tour. It's one stop." : "We brought you a sponge. With a bow on it. For the next picture.") },
    { id: "dina", say: () => "I blew up all the balloons by MYSELF! I'm seeing stars! They're nice!" },
    { id: "knish", alt: "quiet", say: c => (c.law && c.law.n >= 4 ? "Somebody called about the noise. It was me. I called. I wanted to be sent." : "First time I'm in a house with you and nobody's in handcuffs. It's nice. The lighting's better.") },
    { id: "work", say: () => "Bed Four sends his love. He wanted to come. He got as far as the elevator." },
    { id: "customer", say: () => "I told the whole line at the store. The line sends regards. It's still there." },
    { id: "mendy", say: () => "I'm not here from the bank. I'm here from ME. I brought a pen. It's on a chain. Don't ask." },
    { id: "petlady", say: c => (c.pet ? `I came for ${c.pet.name}. The rest of you are also fine.` : "I came to see who's making so much noise. It's nice noise.") },
    { id: "clerk", say: () => "I'm not here. If I was here, I'd have to measure it." },
];
/** The morning after, at her own door: what she says to herself. last = who came last night (or "missed") · else the days as they come. */
export const MORNING = {
    party: "My house smells like cake and people. I'm not opening a window.", missed: "Somebody knocked last night. For a long time. I should open my own door more.",
    neighbor: "I have a neighbor. An actual one. She has my face memorized.", ima: "Ima sat in my house. In MINE. And she only moved two things.", fayge: "Nine minutes, she said. It was nine minutes. I miss them already.",
    dina: "I found half a Bamba under everything. Good morning, Dina.", work: "Faigy walked all that way about a tuna. People are nice.", call: "They came all the way here to tell me. I should do this job forever.",
    clerk: "City Hall was in my kitchen. That happened. That's a thing that happened.", knish: "The police were here, and it was NICE. I have to tell somebody. Not Ima.", mendy: "The bank was in my house. It wiped its feet. It said thank you.", petlady: "Mr. Pressburger is at his window. He's waving. Not at me.", quiet: "Clean. They said I'm clean. All right. One more day. How hard is one more day?",
    customer: "All right. The store. People are COUNTING on a crust and a lid.", news: "I'm in a letter. Forty copies. I should stand up straighter.",
    car: { towed: "My other car's gone. There's a clean square on the street where it was. …The bank. It's the bank.", back: "My car's HOME! It's cleaner than when they took it. I'm a little insulted." },
    days: ["My own door. My own key. My own nobody-telling-me-to-wear-a-sweater.", "Good morning, house. Good morning, mailbox. Good morning, bill in the mailbox.", "I forgot to eat breakfast, and nobody noticed. I noticed.",
        "It's so quiet here in the morning. I'll go and find some noise.", "I made the bed. Nobody saw. I'm going to mention it to people.", "One day I'll have plants. Today I have a door.", "Something smells good. It isn't coming from my house."],
};
/** "the Kleins'" → "Klein" · "near the Grosses'" → "Gross" */
export const singular = p => String(p || "").replace(/^(near )?the /i, "").replace(/'s?$/, "").replace(/(ss|sh|ch|x|z)es$/, "$1").replace(/([^s])s$/, "$1");
export const guestById = id => GUESTS.find(g => g.id === id) || null;
const q = (f, c) => { try { return !!f(c); } catch (e) { return false; } };
/** Who would come tonight → { g, ch, i } | null. st: { [id]: { n: chapters done, at: the evening of the last } }, eve = her evening's number. */
export function whoComes(st, eve, c) {
    for (const g of GUESTS) {
        const s = st[g.id] || {}, cc = Object.assign({}, c, { eve, warm: s.warm | 0, missed: !!s.missed });
        if (g.again) { if (s.at != null && eve - s.at < (g.gap || 2)) continue; const i = g.chapters.findIndex(ch => q(ch.when, cc)); if (i >= 0) return { g, ch: g.chapters[i], i, c: cc }; continue; }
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
