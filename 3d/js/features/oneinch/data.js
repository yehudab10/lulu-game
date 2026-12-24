// features/oneinch/data.js — 📏 ONE INCH A NIGHT (roadmap 116, DARK.md number 6): every word and every number. Pure: node reads it.
// The line this holds to: the joke is the HOUSE. Nobody ever says a word about HIS mind, not him, not a neighbor, not her: everybody agrees something is wrong with the floor.
export const ID = "oneinch";
/** ON. `?oneinch=0` = off for a page. */
export const SWITCH = { on: true };
export const TOWN = "midwood";
export const M = 0.13;                  // how much room one of Lulu's inches takes on the screen (m)

export const TUNE = {
    full: 100,                          // three glasses: worn (he's had enough) · fond (he likes it) · wise (he knows)
    move: 11, fade: 0.6,                // one good inch; the same thing again counts for less, never nothing
    tidy: 0.34,                         // this far off an inch is still an inch
    sloppy: 8,                          // …further: he sees a mark
    greedy: [0, 13, 21, 28],            // the second, third, fourth thing in one night
    far: 9,                             // a thing that stands three inches from home already
    sugar: 8, seen: 26, day: 9,         // a footprint in the sugar · he saw her · in daylight
    rest: 7, night: 4,                  // what he forgets in a night she stays home · in a night she did one thing
    expert: { worn: 7, fond: 11, wise: 18, fee: 90 },
};
/** What it comes to: his house for less than it's worth, once in a life. (An evening's honest work: rules.js › price, the money table's sim.) */
export const DEAL = { off: 0.22, most: 650, truce: 150 };

const C = (Top, Bottom, Hair, Skin = "#E3B48C") => ({ Top, Shirt: Top, Bottom, Pants: Bottom, Skirt: Bottom, Hair, Skin });
export const GRUB = { name: "Mr. Grubman", emoji: "📏", color: "#6D7F3A", key: "npcMan", look: C("#8A8F4A", "#4A4033", "#8D857A"), home: { Top: "#8A8F4A", Bottom: "#4A4033", Shoes: "#2B2320", Hair: "#8D857A", Beard: "#9A9287" } };
export const TENANT = { name: "Mrs. Shpitz", emoji: "🧣", color: "#4F7F9A", key: "npcWoman", look: C("#4F7F9A", "#37414E", "#5D4037") };
/** What can move, by the house's own names. nice: which way it would really look better is in the house's seed. */
export const THINGS = {
    Couch: { name: "the couch", did: "The couch. With all its opinions." }, CoffeeTable: { name: "the coffee table", did: "The coffee table. His shin will find it." }, FloorLamp: { name: "the lamp", did: "The lamp. The light's in a different place now. So is everything." }, TV: { name: "the TV", did: "The TV. Now the news comes from over there." },
    Bookcase: { name: "the bookcase", did: "The bookcase. Every book, one inch." }, Armchair: { name: "his armchair", did: "HIS chair. He'll sit down one inch too late." }, Plant: { name: "the plant", did: "The plant. It didn't say a word." }, CoatRack: { name: "the coat rack", did: "The coat rack. He'll hang his hat on nothing." },
    KitchenTable: { name: "the kitchen table", did: "The table. And the salt with it." }, ShabbosTable: { name: "the long table", did: "The long table. Twelve chairs are very surprised." }, Fridge: { name: "the fridge", did: "The FRIDGE. Something inside fell over. Something with a lid." }, Desk: { name: "the desk", did: "The desk. His pens are facing the wall." },
};

/** For two: one inside, one at the window. */
export const FRI = { ask: "👯 Ask a friend to keep watch", asked: "Somebody at the window would be nice. I asked.", go: "I'm the lookout. {who} is at Mr. Grubman's. The big window. If he turns over, I'm a bird.", there: "{who} is at the window. If I hear a bird, I'm furniture.", whistle: "Fweet-fwoo.", bird: ["(asleep) …nice bird…", "(asleep) …it's only a bird…"], birds: "(half asleep) What is it with that BIRD?", out: "She's out. One inch. I was a very good bird." };
export const HER = {
    first: "One inch. That's all. Then I go home.", push: "Gently.", over: ["That's not an inch. That's a TRIP.", "Too far. He'll SEE that."], under: "It didn't go anywhere. Neither did I.", again: ["And one more thing. One.", "I said one. I SAID one."], done: "One inch. Now out.",
    sugar: "Sugar? On the FLOOR? …That's my shoe. That's my whole shoe, in sugar.", nicer: ["…Huh. It's nicer there.", "That's better. Why is that better? I'm not HERE to make it better."], worse: ["Terrible. Perfect.", "Now nothing in this room agrees with anything."],
    lookin: ["He's measuring the wall. With the couch.", "He moved it back. No. He only THINKS he moved it back.", "He's standing in the middle of the room, not touching anything."], bought: "I bought a house. It's one inch off. EVERYWHERE.", mine: ["This is not where I left that.", "Was the bed always… no. No! One INCH!", "My shoes are facing the other way. My shoes never face the other way."],
};
/** The one who tells her. */
export const TEN = {
    hail: "Excuse me? Is it warm where you live?", first: ["I live in his other building. Grubman's. I have a radiator. It's more of a statue.", "I said, Mr. Grubman, there's no heat. He said, 'Put on a sweater.' I said, I'm WEARING five. He said, 'So you don't need a sixth.'", "He raised my rent for the DRAFT. He calls it a breeze. It's on the lease: 'one (1) breeze.'"],
    why: ["That's his own house, that one. HERE it's warm. I stand near it. You see? My left side is fine.", "Everything he owns is exactly where he put it. He told me. 'Forty years, and not one chair moved.' He was so proud."],
    menu: ["Not one chair?", "Somebody should buy that house", "‹ Stay warm"], idea: ["Not a chair. Not an INCH. …Why are you smiling?", "Buy it? He won't sell it. He says a house is like a tooth. …The big window doesn't close all the way. I'm only talking."],
    after: { sells: ["You BOUGHT it? And the heat? …You turned on my HEAT? I'm wearing ONE sweater. I look so thin.", "He sold! He walked past me with a suitcase and he was WHISTLING."], likes: ["He turned the heat on. He said, 'Things change.' He was crying a little. He gave me back the breeze.", "He invites people IN now! He makes them sit! 'Wait,' he says. 'Wait. Did you feel that?'"], wise: ["He fixed my radiator. He said somebody taught him what an inch can do. Then he looked at your house."] },
};
/** By day, in front of his house. By how far along it is. */
export const DAY = {
    calm: ["Forty years I live here. I know where everything is. I know where the DUST is.", "You want something? No? Good. That's my favorite thing."],
    odd: ["You walk past here. Did you see anybody? …Carrying a couch? A very small distance?", "I hit my shin. On MY table. That table has never touched me."],
    tape: ["Seven foot four. Yesterday, seven foot three. A room doesn't GROW.", "I measured the couch. I measured the wall. I measured the tape. The TAPE is fine."],
    theory: ["It's the street. The whole street is going to the ocean. My couch is just FIRST.", "It's the damp. Wood drinks. My armchair is drinking.", "You know what's under us? The train. The train is PULLING."],
    sugar: ["I put sugar down. All around. If it walks, I'll see where it goes. …My wife's cousin did it with flour. She got a cake.", "Two pounds of sugar. The ants came. They're very organized. One of them moved a chair."],
    chalk: ["I drew a line round everything. Now it's outside the lines. EVERYTHING's outside the lines.", "I wrote on the floor: STAY. Big letters. The letters stayed."],
    sit: ["I sat up all night. In the armchair. Watching the couch. In the morning, the ARMCHAIR.", "I'm not going to sleep any more in that room. I'm going to sleep at it."],
    fond: ["…You know, the light IS better there. By the window. I read a whole page.", "I sat down and I could see the TREE. Forty years I have a tree.", "I'm not saying I like it. I'm saying I left it."],
    menu: { ask: "What's the matter with your house?", expert: "I'm an expert", buy: "Buy the house · {n} 💰", bye: "‹ Good luck" },
};
/** The sign says EXPERT WANTED. She has a face. */
export const EXPERT = { sign: ["EXPERT WANTED", "for a floor. or a couch"], hi: ["You're the expert? You're very young for a floor.", "Come. Hold this end. Don't let go of this end. Nobody knows what happens if you let go of this end."],
    ask: "Seven foot SEVEN. So? What IS it?", menu: ["The house is walking to the ocean. Slowly", "It's making itself comfortable", "Somebody comes in at night"], re: ["I KNEW it. How long do I have? …Don't tell me in feet. Tell me in chairs.", "…Comfortable? It never said it was UNcomfortable. …Nobody asked it. Forty years, nobody ASKED it.", "At night? Who breaks into a house for an INCH? …Who. Would DO that. …Why are you holding the tape like that?"], fee: "Here. For the expert. Go before it moves again.", again: "You measured already. It's not a thing you want to know twice." };
export const SELL = { sign: ["FOR SALE", "it's a good house. it's a RESTLESS house"], hi: ["Take it. Take it before it gets to the corner. I found a place. Third floor. Everything's NAILED DOWN.", "I'm not angry. A house wants to see the world, let it go see the world. I want to see the SAME WALL."], poor: "You have {have}. It'll wait. It won't stand still, but it'll wait.", bye: ["Sold! SOLD! You know how I slept last night? Neither do I! I SLEPT!", "One thing. If it starts to hum, let it hum. And the heat's on in the other building. I turned it on. I had a lot of time to think, sitting up."] };
export const LIKES = { sign: ["THE HOUSE THAT MOVES", "come in. sit. wait"], hi: ["Come in, come IN! Don't sit there, it was there YESTERDAY.", "Forty years I had a house. Now I have a house that WANTS something.", "I gave everybody the heat. If the couch can change, I can change."], ask: "You'll never sell it now, will you?", no: "SELL it? We're just getting to know each other!", gift: "Here. A tape measure. I don't need it any more. I just ask." };
export const WISE = { text: ["Mr. Grubman", "📏", "How's your bed? One inch to the left? No reason."], hi: ["One inch, miss. ONE inch. Every night. You know what gave you away? You straightened my picture.", "I was at your house last night. I didn't take anything. I just… adjusted."], ask: "So. Is it finished, or do we keep going?", menu: ["Truce. I'll fix her radiator · {n} 💰", "One more week. For practice", "‹ I don't know what you're talking about"], truce: ["…You'd pay for the radiator? I was going to do that. I was. …I'll put your bed back. Most of it.", "You're the only one who ever noticed how nicely I had it."], poor: "With what? You have {have}. Go home. Watch your lamp.", on: ["Good. GOOD. I haven't had this much fun since they invented the lease.", "I moved your toothbrush. You'll know when."], end: "We send each other postcards now. He writes: 'One inch more to the left.' I don't know what of." };
