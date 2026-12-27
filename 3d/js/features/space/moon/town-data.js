// features/space/moon/town-data.js: 🏘️💬 what bringing something to the moon costs and what is said about it (3d/docs/words.md). The things themselves: town-rules.js › KINDS (their order is the save's), how they look: town-things.js.
/** id: [what it's called, the shop's price]. Nothing of it ever comes back: it's a present for the moon */
export const GOODS = {
    broom: ["a broom", 0], bucket: ["a bucket with a rag", 0], chair: ["a folding chair", 35], lamp: ["a floor lamp", 60], samovar: ["a samovar with a stool", 220], sofa: ["a sofa, with the plastic on", 480], hatstand: ["a hat stand", 55], stroller: ["a stroller", 120],
    mailbox: ["a mailbox", 90], sign: ["a street sign", 70], plant: ["a tomato plant in a jar", 25], table: ["a card table", 45], radiator: ["a radiator", 110], rocker: ["a porch rocker", 140], bath: ["a bathtub", 320], disco: ["a disco ball on a stand", 250],
    open: ["an OPEN sign", 180], gumball: ["a gumball machine", 130], record: ["a record player", 160], phone: ["a pay phone", 200], hydrant: ["a fire hydrant", 150], flamingo: ["a pink flamingo", 20], clock: ["a grandfather clock", 390], fan: ["a fan", 40], iron: ["an ironing board", 30],
};
/** How they are asked for: a few kinds first, then the things */
export const SHELVES = [["Something to sit on", ["chair", "rocker", "sofa", "bath"]], ["Something that lights up", ["lamp", "open", "disco"]], ["Something for the table", ["samovar", "table", "gumball", "record"]], ["Something for the street", ["flamingo", "plant", "sign", "mailbox", "hydrant", "phone"]], ["Something for the house", ["iron", "fan", "hatstand", "radiator", "stroller", "clock"]]];
export const ASK = {
    besen: ["You don't come to a house with empty hands. It's a moon. Same thing. What are you bringing?", "To my cousin I bring a cake. To the moon you bring what?", "Again the moon. And again you bring something. So? What?"],
    zanvil: ["You're going to somebody's moon with empty hands? I'm a smuggler. I'm not an animal. What are you bringing?", "There's room in the crate. A little. What goes in with you?"],
    which: ["Nice. Which one?", "They'll be so happy. Who? I don't know. Which one?"], none: "My hands are empty", back: "‹ Something else",
    got: ["Good. You carry it, you put it down, it stays there.", "That, they don't have yet. I think.", "Beautiful. Don't bump the ship with it."], big: ["THAT? Through the little door? …Tip it. It goes if you tip it.", "Faivish will tie it on. With the brown strap."],
    still: w => `The ${w} from last time is still in the ship. Take it out this time. It's waiting.`,
    poor: "That's more than you have on you. The moon isn't a snob. Look at the other ones.", hands: ["Empty hands. To a HOUSE. …Wait. I'll put something in the ship.", "Nothing? I'll find you something. It's dusty up there."],
};
export const SAID = {
    // (out of the ship with it)
    out: { broom: "Mrs. Besen put a broom in the ship. There's a note: LEAVE IT THERE. IT'S DUSTY.", bucket: "A bucket. And a rag. Mrs. Besen's idea of a moon present.", sofa: "A whole sofa! It weighs like a sandwich!", bath: "I'm carrying a bathtub. With one finger!", clock: "A grandfather clock. He's never been this light.", phone: "A pay phone. Somebody has to be reachable.", stroller: "It rolls. It also flies.", samovar: "I'm not spilling. There's nothing to spill yet.", lamp: "Because it's dark. At noon!", flamingo: "Come, Flamingo. You're going to like it.", plant: "Hold on, tomato. No wind. No bugs. No air. …Hold on.", any: ["Look what I brought! …Hello? Look what I brought!", "In Brooklyn I needed two men for this."] },
    where: ["The sign says TOWN. With an arrow. On the MOON.", "Follow the sign. It's behind the ship."], stop: ["Whoa. I stop. IT doesn't.", "It wants to keep going. It's a very ambitious chair."], near: "Here! It lights up. That's my place.",
    down: ["There. Now somebody lives here.", "It looks like it was always there.", "Perfect. …A little to the left. No. Perfect."], first: ["The first thing in the whole town. Everybody else comes to US.", "One thing. That's already a neighborhood."], tag: "And my name's on it.",
    grows: { lights: "Look! The lights go on! We have LIGHTS!", way: "Little lamps, all the way from the ship. Now nobody gets lost.", bench: "They gave us a bench. It's official, we're a place.", posts: "Street lamps! Soon there'll be parking tickets.", gazebo: "A GAZEBO. On the moon. Who's the wedding?", second: "A second street! There goes the neighborhood. Up!", arch: "WELCOME. WIPE YOUR FEET. That was Mrs. Besen.", third: "A third street. I remember when it was one chair.", flags: "Little flags. It's a holiday. It's always a holiday.", fourth: "They put up a statue. It's a kugel. Of course it's a kugel." },
    kept: "I didn't put it down. Next time. It'll wait.", basket: ["My basket! It's still by the ladder.", "The basket's by the ladder. One minute."], lonely: "Nobody lives here yet. There's a lamp on. They're expecting somebody.",
    // (two together)
    hello: ["Is this seat taken? It's the moon. Everything's open.", "Move over. Look at that view.", "We sit. It's quiet. It's very nice."],
};
/** What her hand can do with a thing, and what is said (each once in a while) */
export const USE = { down: "Put it down", turn: { touch: "Turn it: drag ← →", key: "Turn it: ← →" }, done: "Like that", sit: "Sit down", up: "Get up", on: "Turn it on", off: "Turn it off", tea: "Have some tea", sip: "Another sip", ear: "Lean your helmet on it", dial: "Pick up the phone", knock: "Knock on it", look: "Look at it", read: "Read the sign" };
export const LOOK = {
    broom: ["Somebody swept here. You can see it. No. You can't."], bucket: ["The water froze. It froze with bubbles in it."], samovar: ["Hot tea. A quarter million miles from the nearest lemon."], hatstand: ["Three hats. Nobody under them."], stroller: ["Empty. Good. I got worried for a second."], mailbox: ["No mail. Not even bills! I'm moving here."],
    sign: ["Kugel Street, corner of Moon Avenue. Try finding parking."], plant: ["One tomato. It's looking at Earth, too."], table: ["Somebody left in the middle of a game. I wouldn't have, with those cards."], radiator: ["It's ice cold. Just like at home."], gumball: ["It wants a quarter. On the MOON it wants a quarter."], hydrant: ["You can't park here. ANYWHERE."],
    flamingo: ["One leg. A sixth of the weight. He's never been so comfortable."], clock: ["Ten minutes to two. It's always ten minutes to two here."], iron: ["Somebody ironed. For who? For the RIGHT reasons."], fan: ["It turns and turns. No air. It does its best."], statue: ["To the unknown kugel."], record: ["It's playing. I see it playing. I can't hear a thing."], bath: ["Bubbles! Somebody was just here."],
};
export const TEA = { drink: ["Tea through a straw. In a fishbowl. Mmm.", "Hot! No. Cold. No… Which one is it?", "Bubbe would say: needs sugar. I say: needs a lid."], two: ["To the neighbors!", "Tea for two. And nobody has to do the dishes."] };
export const RECORD = { hear: ["There! It's a POLKA! You have to lean on it!", "Oh, it's nice. It comes up through my chin."], end: "Whoever brought this has taste." };
export const PHONE = { talk: [["L", "Hello?"], ["I", "Who is this?", 1.4], ["L", "Ima? It's a pay phone. On the moon."], ["I", "The moon has a NUMBER? And nobody gives it to me?", 0.4]], again: [["L", "Hello?"], ["I", "I'm on the other line. With you.", 0.4]] };
/** The same words on a finger's button: fourteen letters fit on one */
export const SHORT = { "Have some tea": "Drink tea", "Lean your helmet on it": "Lean in", "Pick up the phone": "Pick up" };
