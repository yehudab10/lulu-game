// features/gallery/data.js — 🖼️ NU., THE OVERPRICED ART GALLERY (roadmap 96, ci/gallery; the plan: 3d/docs/next/ci-gallery.md).
// The switch, every number, every person, every line. Every artist and every work here is made up by us; no copy of a real one.
import { restWord } from "../seasons/restword.js";
const Q = typeof location !== "undefined" ? location.search : "", QS = (Q.match(/[?&]gallery=([^&]*)/) || [])[1];
/** THE SWITCH. `?gallery=0` off / `=1` on for a page; a test page follows `&enable=…gallery…`. */
export const SWITCH = { on: true };
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bgallery\b/.test(Q);
if (QS === "1" || QS === "on") SWITCH.on = true;

export const ROOM = "nuGallery", NAME = "NU.", SPOT = "gallery";
/** Open 10 am – 9 pm on the world's clock (an opening runs later). Never on Shabbos / Yom Tov. */
export const HOURS = [10, 21];

/** THE ARTISTS: name, years, the life story the wall gives them. `seen` = how the snob says the name. */
export const ARTISTS = {
    blunt: { name: "Boruch Blunt", years: "b. 1958, Paramus", life: "Thirty-one years an accountant. On the last day he kept the ruler. He has not had a feeling since, and says so in every interview." },
    fishbein: { name: "Ottoline Fishbein", years: "b. 1949, Sheepshead Bay", life: "Paints only fish. Married the same man three times. The fish, she says, are all him." },
    plunk: { name: "Kasimir Plunk", years: "b. 1971, Passaic", life: "Throws soup at the canvas from a ladder. Asked to leave four restaurants and one wedding. Now works from home." },
    void: { name: "Shprintza Void", years: "b. 1966, declines to say where", life: "Has made nothing since 1994 and is at the height of her career." },
    zilch: { name: "Mrs. T. Zilch", years: "b. 1938, Pelham Parkway", life: "Lost her glasses in 1983. Refuses to discuss it. Refuses to replace them." },
    tzimmes: { name: "Fruma Tzimmes", years: "b. 1952, Monticello", life: "Her Carrot Period began in 1988. Friends are waiting for it to end. Her husband has stopped waiting." },
    shmuel: { name: "Anonymous (Shmuel)", years: "b. 1980, Kew Gardens", life: "Nobody knows who he is. He signs everything Anonymous (Shmuel) and hands out a card." },
    gantz: { name: "Bluma Gantz", years: "b. 1944, Bayonne", life: "Paints things very far away. Her studio is one inch wide and four hundred feet long." },
    pfeffer: { name: "Ignatz Pfeffer", years: "1931 – 2019, Kansas", life: "The great sea painter of Kansas. Never saw the sea. A cousin described it to him by telephone, on a bad line." },
    nosh: { name: "Perel Nosh", years: "b. 1990, the back of a bakery", life: "Works in lunch. Her early pieces are lost. She was hungry." },
    kvass: { name: "Lazer Kvass", years: "b. 1963, Kiamesha Lake", life: "Repaired washing machines. Began to notice who was missing. Has a garage of single socks and no visitors." },
    hummel: { name: "Duvid Hummel", years: "b. 1957, Elizabeth", life: "A refrigerator man who listened. He says each of them is trying to tell us something. Mostly that the door is open." },
    stoop: { name: "Gedalia Stoop", years: "b. 1969, Linden", life: "Works only in folding chairs. Three simcha halls would like a word." },
    house: { name: "The Building", years: "since 1911", life: "It was here when we came." },
};

/** THE PIECES. kind: "wall" | "floor" · w, h (, d) metres (the picture, without its frame) · price in coins · frame: none (a
 *  wrapped canvas) / thin / white / oak / gold / box · solid: drawn as an object (solids.js) instead of a picture (paint.js). */
const P = (id, by, title, kind, w, h, price, text, o = {}) => Object.assign({ id, by, title, kind, w, h, price, text, frame: "none" }, o);
export const PIECES = [
    P("grid", "blunt", "Column F", "wall", 1.2, 1.2, 6800, "Every number has been removed. One cell is orange. Mr. Blunt was asked about the orange cell and began to cry, which is not like him.", { frame: "thin" }),
    P("rects", "blunt", "Two Rectangles, Not Speaking", "wall", 1.7, 1.15, 14500, "They were close once."),
    P("paper", "blunt", "Paperwork", "floor", 0.62, 1.55, 11200, "Seven years of it. Do not take the third one from the bottom. A man in Teaneck did.", { solid: true, d: 0.62 }),
    P("fish", "fishbein", "A Fish Who Knows", "wall", 0.85, 1.1, 9200, "He knows. He has always known. He is waiting for you to bring it up.", { frame: "gold" }),
    P("tub", "fishbein", "The Carp in the Bathtub, Thursday", "wall", 1.35, 0.95, 11000, "The third husband. By Friday he was gone.", { frame: "oak" }),
    P("goose", "fishbein", "Goose With a Past", "floor", 0.6, 1.5, 9900, "Bronze. The only work of hers that is not a fish. \"I was upset that year,\" she says.", { solid: true, d: 0.6 }),
    P("soup", "plunk", "Soup No. 14 (Dairy)", "wall", 1.9, 1.25, 22000, "Thrown from eleven feet, in one motion, during a disagreement."),
    P("soupred", "plunk", "I Was Asked to Leave", "wall", 1.0, 1.35, 17500, "Borscht, tablecloth, shoe. The shoe is the maître d's."),
    P("shoe", "plunk", "The Other Shoe", "floor", 0.42, 1.35, 4200, "The first one is in evidence.", { solid: true, d: 0.42 }),
    P("label", "void", "You Had to Be There", "wall", 0.34, 0.2, 19000, "The work is this label. The rest was a Tuesday.", { solid: true }),
    P("frame", "void", "Empty Frame, Full Price", "wall", 1.05, 0.85, 26000, "What you are looking at is your own wall. She owns the idea. The wall is yours.", { solid: true, frame: "gold" }),
    P("bench", "void", "Bench (Please Don't)", "floor", 1.5, 0.46, 40000, "A bench. You may not sit on it. That is the work.", { solid: true, d: 0.42 }),
    P("night", "zilch", "Night, With the Lamp Off", "wall", 1.1, 1.1, 8400, "There is a great deal going on. Mrs. Zilch describes it by telephone, for a fee.", { frame: "white" }),
    P("cat", "zilch", "White Cat, Flour, Tuesday", "wall", 1.2, 0.9, 7900, "The cat left early.", { frame: "thin" }),
    P("carrot1", "tzimmes", "Carrot (Early)", "wall", 0.55, 0.75, 2400, "1988. The beginning of everything.", { frame: "oak" }),
    P("carrot2", "tzimmes", "Carrot (Late)", "wall", 0.55, 0.75, 12400, "2024. The same carrot. Look what life does.", { frame: "oak" }),
    P("carrots", "tzimmes", "Two Carrots, Arguing", "wall", 1.15, 0.85, 8800, "It's about money.", { frame: "gold" }),
    P("potato", "tzimmes", "Potato, Monumental", "floor", 0.95, 1.75, 28000, "She tried something else once. It weighs six hundred pounds, and it is not a potato, it is a decision.", { solid: true, d: 0.95 }),
    P("woman", "shmuel", "Woman Who Has a Thing at Four", "wall", 0.85, 1.1, 13000, "It is ten to four. Count the elbows.", { frame: "gold" }),
    P("uncle", "shmuel", "My Brother-in-Law Explains Boilers", "wall", 0.95, 1.15, 10500, "The mouth took him two years.", { frame: "oak" }),
    P("dot", "gantz", "Dot", "wall", 1.5, 1.5, 31000, "It is a refrigerator, seen from Pennsylvania."),
    P("van", "gantz", "Minivan, Very Far", "wall", 1.45, 0.9, 6200, "They left without her.", { frame: "white" }),
    P("sea", "pfeffer", "The Sea, From a Description", "wall", 1.65, 0.95, 5600, "\"Big, wet, goes up and down,\" said the cousin. The staircase is his own idea.", { frame: "gold" }),
    P("ship", "pfeffer", "A Ship, I Think", "wall", 1.05, 0.8, 4900, "He was told it floats and has a deck. He had a deck.", { frame: "oak" }),
    P("kugel", "nosh", "Banana Kugel, Nailed", "wall", 0.5, 0.42, 48000, "Banana, noodle, egg, nail. Replaced every Sunday. It asks what we are willing to hang on a wall, and the answer was yes.", { solid: true }),
    P("bagel", "nosh", "Everything", "wall", 0.95, 0.95, 15500, "She was asked what she wanted on it.", { frame: "none" }),
    P("coffee", "nosh", "8:15", "wall", 0.7, 0.7, 2900, "One cup, put down, picked up, put down. Her most emotional work.", { frame: "thin" }),
    P("sock", "kvass", "The Other Sock", "wall", 0.5, 0.7, 5200, "Somebody, somewhere, has hers.", { solid: true, frame: "box" }),
    P("spoons", "kvass", "Eleven Spoons, One Left", "floor", 1.0, 1.95, 12800, "A family set. They still turn to look when somebody comes in.", { solid: true, d: 1.0, moves: true }),
    P("hum", "hummel", "B-Flat, With Compressor", "floor", 0.7, 1.7, 18000, "It hums. Every ninth minute it stops, and you find out how alone you are.", { solid: true, d: 0.66, moves: true, hums: true }),
    P("cube", "hummel", "Cube That Disagrees", "floor", 0.9, 1.8, 16000, "Come closer. See? It does that to everybody.", { solid: true, d: 0.9, moves: true }),
    P("chairs", "stoop", "Simcha (After)", "floor", 0.95, 2.05, 24000, "Forty guests. Two families. One bill.", { solid: true, d: 0.95 }),
    P("chair", "stoop", "Chair, Folded Against Me", "floor", 0.55, 1.05, 7700, "It pinched him in 2003. This is his answer.", { solid: true, d: 0.5 }),
    P("door", "stoop", "Door (It's Always Something)", "wall", 0.85, 1.95, 21000, "It leads to the back of the door.", { solid: true, low: true }),
    P("ext", "house", "Fire Extinguisher", "wall", 0.26, 0.62, 3000, "", { solid: true }),
    P("ficus", "house", "Ficus", "floor", 0.7, 1.7, 900, "", { solid: true, d: 0.7 }),
];
export const PIECE = Object.fromEntries(PIECES.map(p => [p.id, p]));
/** Postcards at the desk (so anybody can hang something): any picture, the size of a hand, in a wire frame. Worth nothing to sell. */
export const POSTCARD = { price: 24, w: 0.24 };
for (const p of PIECES.filter(p => p.kind === "wall" && !p.solid)) PIECE["pc_" + p.id] = { id: "pc_" + p.id, of: p.id, by: p.by, title: `${p.title} (postcard)`, kind: "wall", w: POSTCARD.w, h: +(POSTCARD.w * p.h / p.w).toFixed(3), price: POSTCARD.price, text: "Wish you were here. Mostly wish you'd bought the big one.", frame: "thin", post: true };

export const NU = { name: "Mr. Anatole Nu", real: "Anshel Nussbaum", emoji: "🧐", color: "#37474F" };
export const GERSHON = { name: "Gershon (just looking)", emoji: "🧣", color: "#8D6E63" };
export const PLOTZ = { name: "Leopold Plotz III", emoji: "🎩", color: "#5E35B1" }, BLECH = { name: "Hortensia Blech", emoji: "📝", color: "#7A1F2B" }, TULLY = { name: "A man", emoji: "🍌", color: "#8D6E63" };
export const ZLATA = { name: "Zlata (she waters the ficus)", short: "Zlata", emoji: "🪣", color: "#00796B" }, ADJ = { name: "Kalman Fingerhut, Nebech Mutual", emoji: "🔎", color: "#26A69A" };
export const MOVERS = { a: "Motty", b: "Shmotty", emoji: "📦", color: "#5D7B3A" };

export const L = {
    door: "🚪 NU. — go in", shut: "🔒 NU. — closed", shutSay: ["The sign says closed. It says it very quietly.", "Closed. You can see a potato through the glass. It's lit beautifully."],
    get holySay() { return restWord("Closed for Shabbos. The potato is resting."); },
    // the snob, as she comes in: his "Nu" is a hello
    hello: ["Nu.", "Nu?", "You're letting the air in.", "Coats stay on. It's part of it.", "We don't have a bathroom. We have a position on bathrooms."],
    again: ["Ah. You.", "Nu. The collector.", "I told someone about you. They sat down."],
    owned: ["A collector. I can always tell. Not from the shoes."],
    pronounce: ["It's pronounced \"new.\"", "No. It isn't."],
    // asking him: the desk
    desk: "Nu?", deskRows: { sell: "I'm selling one", cards: n => `Postcards · ${n} 💰 each`, blech: "What does the critic say?", about: "Who are these people?", crate: "Where's my art?", out: "Never mind" },
    looking: ["Everybody is just looking. That's what we're selling.", "Of course. Looking is free until I notice."],
    about: ["Artists. They suffer, I invoice.", "They're the most important artists of their generation. I met one at a bus stop."],
    crateNone: "You haven't bought anything. I remember these things.",
    crateGone: "Motty and Shmotty have it. They'll find you at home. They always find people.",
    crateHome: "It's with you. By the door, leaning. Where you left it.",
    // at a piece
    ask: "Ask what it costs", nod: "Nod slowly", walk: "Just looking",
    nods: ["You nod. Across the room, a man in a scarf nods too.", "You nod. You feel taller.", "You nod. Mr. Nu writes something down.", "You nod. Somebody behind you says \"exactly.\""],
    // the price is never said aloud: he writes it
    price: ["One doesn't say it. One writes it.", "I'll put it on paper. The walls have taste.", "If I say it out loud it goes up."],
    slip: "He slides a folded card across. It weighs nothing.",
    take: n => `Take it · ${n} 💰`, isPhone: "Is this a phone number?", notToday: "Not today",
    phone: ["It is not a phone number. You're thinking of a smaller piece.", "People do call it. They cry."],
    haggleUp: ["Now it's more.", "I heard that. So did the price."],
    poor: ["The card and the wallet disagree. I'd listen to the wallet.", "You don't have it. It's all right. Neither did the artist."],
    sold: ["Mazel t— congratulations.", "Sold. I'll put a red dot. The dot is free.", "A brave choice. I say that to everyone. This time I looked up."],
    boxed: "Motty and Shmotty deliver. Wherever you live, they'll be there before you're ready.",
    noHome: "And where does it go? …With your mother. No. We'll keep it for you, until you have a wall of your own.",
    dot: "SOLD", already: ["That one's yours. We're still getting it off the wall.", "Yours. You may look at it for free now."],
    // the bench
    benchSit: "Sit down", benchNo: "ANSHEL— excuse me. MISS. That is a WORK.", benchSat: ["You've activated it. It's never been activated. …It's four thousand more now.", "Is it comfortable? Don't tell me. DON'T tell me."], benchReal: "…My feet hurt too. Eleven years I stand here. Forget I said it.",
    // the extinguisher + the ficus (the building's own)
    ext: ["That is the fire extinguisher.", "…But the way you're looking at it."], extSold: "He takes the card, crosses out FIRE, writes the price. \"Titled, then.\"",
    ficus: ["That's a plant. Zlata waters it.", "…Although."],
    gershon: ["The tension. You feel it? Between the pin and the handle.", "I come every day for this one. The rest I don't get.", "It says PULL. But do we? Do any of us?", "Red. Finally somebody said it."],
    gershonSold: ["…Where is it.", "They sold it. They SOLD it. To someone who has a kitchen."],
    // Lulu, looking around
    lulu: ["It's so quiet I can hear my own socks.", "Do I whisper? I feel like I should be whispering.", "I have a wall. I have, like, six walls."],
    // selling
    sellLook: ["Ah. You want to part with it. Sit. No, not there.", "Let me look at it. *he looks at the ceiling* Yes.", "One doesn't sell art. One lets it go. For a number."], sellAsk: t => `${t}. That's what I can do.`, sellWhy: "Why so little?", sellBecause: ["That's what it's worth, less the walls, the light, the potato in the window, and me.", "I take a share. It's a small share. It's most of it."], sellDone: ["Done. It's better off. So are you, a little.", "Motty's outside. Motty is always outside."], sellUp: "…You did well. I hate this part.",
    // Leopold Plotz III
    plotzWant: t => `You have ${t}. I have everything else. You see my problem.`, plotzWhy: ["My wall is waiting.", "I don't want it. I want you not to have it.", "Cash. I have it folded."], plotzYes: ["Lovely. I'll put it with the others. I've never opened the others.", "Mine! I mean. A pleasure."], plotzNo: ["Then I'll wait. I'm very good at it. I waited for my grandfather.", "A shame. For both of us. Mostly for me."], plotzNone: ["You don't have anything I want. Yet. I'll be here.", "Leopold Plotz. The third. The first two had taste."],
    // the critic
    blechNone: ["Hortensia Blech. I review. I've reviewed your coat.", "I'm working. This is me working.", "Off the record? It's all walls."], deskNone: "She's quiet this week. It's the worst thing she does.",
    // the kugel is only human
    tully: ["Is anybody eating this?", "", "It's a little dry."], tullyNu: ["Sir. That was Perel Nosh.", "…It's worth more now."], kugelNow: "Banana, noodle, egg, nail. A man from Yonkers ate it. The artist says it is finally finished.",
    ateUp: "*on the phone, breathing* You ATE it? That's… that's a collaboration. It's worth nearly double. Don't brush your teeth.", ateDown: "You ate it. So what you have now is a nail. I sell those. Four coins.",
    // an opening
    openLabel: "🚪 NU. — an opening tonight", speech: ["Thank you for coming. Thank you for standing there.", b => `Tonight: ${b}. I won't explain it. I tried once. We lost a man.`, "There is one olive. Please. Look at it first."], olive: "Take the olive", oliveAte: ["You eat the olive. The room goes quiet. Somebody starts to clap.", "That was the centerpiece. It's in the catalog. It WAS in the catalog."], oliveGone: "There's a toothpick on a plate. People are photographing it.",
    crowd: ["Is this seltzer warm on purpose?", "I love what it's NOT saying.", "Who's the artist? Is it the coat rack?", "I came for the olive.", "I hear he only paints on Tuesdays.", "It's giving Paramus.", "Don't look now. Actually, look now.", "Is there a bathroom? He said there's a POSITION on bathrooms."],
};
/** What the artists say, at their own opening. */
export const ARTIST_SAYS = {
    blunt: ["I counted the people here. Forty-one. That's not a comment.", "The orange cell? No. We're not doing the orange cell."], fishbein: ["That one's my husband. That one's also my husband.", "The fish never minded being painted. That's more than I can say for him."], plunk: ["Stand back. I had lunch.", "They still won't let me near a tureen. My lawyer says it's a compliment."], void: ["…", "I didn't make anything for tonight. It took me a year."],
    zilch: ["Lovely to see you. Is that the wall or a person?", "I'm told it's very dark. I'm told that about everything."], tzimmes: ["People ask, when will you paint something else? And I say, have you SEEN a carrot?", "My husband's outside. In the car. Since 2009."], shmuel: ["I'm nobody. Here's my card.", "How did you know it was me? The card? It's the card."], gantz: ["You're too close. Go to New Jersey. Now look.", "It's a refrigerator. Everybody says dot."],
    nosh: ["Did you eat? You look like you'd appreciate my work.", "The nail's the hard part. The nail has to believe in it."], kvass: ["Lose any socks? Take your time. I have photographs.", "They go somewhere. I've SEEN where."], hummel: ["Shh. …There. Did you hear? She's happy tonight.", "Yours at home makes a noise too. You should call it back."], stoop: ["Don't tell the hall I'm here. Any hall.", "That one's from a wedding. They're still standing. The couple."],
};
/** The crooked side (crook.js, theft.js). */
export const C = {
    hello: ["Move your feet.", "You're standing on wet.", "I've been here eleven years. He thinks my name is \"excuse me.\""],
    spot: "You missed a spot", spotSay: ["That's not a spot. That's my signature.", "I look at these all day. With a mop, you have time. The hands on that one? A child. So I did it again, at home. Better. I fixed the elbows."],
    ask: "You want one? I do anything on these walls. You bring nobody.", copy: "Make me a copy", nothing: "Just saying hello", which: "Which one?", price: (t, n) => `${t}. ${n}. Cash. It smells of floor cleaner for a week, that goes away.`,
    ordered: "Come back when the floor's dry. It'll be in the bucket.", wet: "It's wet. The floor and the painting.", ready: t => `Here. ${t}. Don't thank me. Tell me it's better.`, better: "It IS better.", lulu: "It's… Zlata, it's better.", soldCopy: "You SOLD it? As HIS? …How much? I should raise my prices.",
    tip: ["Not the same hand twice. One Fishbein is a find. Two is a printer.", "Then you wait. People talk about a picture for an hour. Let them finish."], tipWait: "They're still talking about the last one. I hear everything, I'm the mop. Wait a little.",
    wary: ["You find these the way other people find parking tickets. Another one?", "Didn't you bring me one of these? Recently? I'm looking at it more than I usually look at things."], warySame: a => `ANOTHER ${a}? They make four a year. You've brought me more than they have.`,
    // passing one
    looks: ["He holds it to the light.", "He takes out a small glass.", "He smells it."], fine: ["…Yes. That's the hand. I'd know it anywhere."],
    caughtNu: "This is not by them. This is BETTER than them. I've never been so insulted. Do you know what it says about the rest of the room?", caughtPlotz: "My insurance man looked at it. He said it's too good. I have never owned anything too good. The police are very interested in it. So am I.", noPapers: "No papers. So it's a different number.",
    swap: "Swap in the copy", swapHint: "Hold it while he reads", seen: "What are you doing.", straight: "It was crooked!", straightOk: "…It IS crooked. It's meant to be. Step away.", swapDone: "The copy's on the wall. The real one's in the van. Motty didn't ask. Shmotty ASKED.", swapCaught: "TWO of them? Zlata! ZLATA, call somebody!", asleep: "TWO of them? Where's the alarm? …It's ASLEEP? In a HAT? Give me that one. And leave. I need a minute with my alarm.",
    guard: { name: "Yankel, the guard", run: "I'M COMING! I was in the BATHROOM!", hello: "Nobody move! …Which one's the painting?", stay: "I'll stand here. I love this one. It's the fire extinguisher, right?", out: "Ma'am, the door. It's the one thing here I'm sure is a door." }, own: "That's MY copy. I'd be paying for my own copy.",
    foundOut: "Mr. Nu: \"I looked at it for a week. The elbows are CORRECT. I called the police and then I sat down.\" They came for the real one.",
    head: "LOCAL WOMAN SWAPS ART FOR BETTER ART. GALLERY OUTRAGED.", headForge: "FAKE FOUND ON BROADWAY. CRITICS PREFER IT.", headBlech: "BLECH TOOK AN ENVELOPE. \"I THOUGHT IT WAS A REVIEW COPY.\"",
    envelope: n => `An envelope · ${n} 💰`, envelopeAsk: "For whom?", envelopeYes: "I haven't seen this. I'm putting it in my bag so I can go on not seeing it. Read me tomorrow.", envelopeNone: "You don't own anyone I could love.",
    // the theft
    gone: ["There was a picture there. There's a SQUARE there.", "Somebody took my art. They left the nail. Who leaves the NAIL?"], square: "The clean square", what: "A clean square where it hung. A nail. The wall is brighter there. It's almost art.", police: "Call the precinct", policeSay: "Officer Knish: \"What did it look like? …No, what did it look like if you're NORMAL?\" They'll look for it.", policeAgain: "They're looking. They have a drawing of it. The drawing's better.", claim: "Call Nebech Mutual", sure: n => `Nebech pays ${n}. Then it's theirs, if it turns up.`, leave: "Leave it", back: "Motty: \"We found it. It was in the van. It was ALWAYS in the van. Don't tell Shmotty I told you.\"", backPolice: "Officer Knish found it at a yard sale in Yonkers. They wanted six coins. Motty's bringing it.",
    plotzHas: "That's a nice wall you have", plotzSay: t => `This? ${t}? I've had it for years. Since Tuesday. …You could buy it back.`, plotzPay: n => `Buy it back · ${n} 💰`, plotzPress: "I'm calling the police", plotzFold: "No need, no need. It was a loan. Between collectors. Your movers have it.", plotzNerve: "Call them. My grandfather WAS the police. It's in a safe place. My other wall.",
    // the insurance
    call: "Call somebody about it", callWho: "Who do I call?", callNu: "Mr. Nu: what's it worth?", callIns: n => `Nebech Mutual: insure it · ${n} 💰`, callStolen: "Nebech Mutual: it was stolen", insured: "Insured. Read page 40. Nobody has. We'd know.", never: "Never mind", shabbos: "It's Shabbos. Nobody picks up. It can wait. It's art, it's used to it.",
    nail: "The nail", nailAway: (t, p) => `${t} is at ${p}. The nail is here. And I have a policy. Somebody could say something HAPPENED to it.`, nailHere: t => `${t} isn't hanging anywhere. It's in a parcel by the door. A man who looks at things would look at the door.`,
    hereAsk: "It's hanging RIGHT THERE. He looks at things. It's on his card. It'd be smarter at another address.", known: "They know my voice at Nebech by now. They know my CAR. Maybe not today.", sayStolen: "Say it was stolen",
    adj: ["Fingerhut. Nebech Mutual. I look at things.", "He measures the square. Then the nail. Then you.", "Where were you when it wasn't stolen? …When it WAS. I ask it both ways."], adjWhere: ["Out", "Right here", "In the bath"], adjAns: ["Out. Everybody's out. My whole job is people who were out.", "Right here. And you didn't notice a man with a fish portrait. I believe you. I've met people.", "In the bath. With the door open or closed? Don't answer. Page 40."],
    paid: n => `${n}. Sign here. If it turns up it's ours. I hope it doesn't. I've seen the picture.`, fraudOut: "What's this parcel by the door? It says THIS SIDE UP. It's the wrong side up. …Ma'am, I found your painting.", fraudAway: "I made one call. It's hanging in another place of yours. With a LAMP on it. You left a lamp on it.",
};
export const CHARGES = [
    { key: "ART FORGERY (IT WAS BETTER)", weight: 2, cop: ["The elbows were correct, ma'am. That's how we knew.", "It's a very good picture. You're under arrest."], lulu: ["It's an HOMAGE!", "I only fixed the hands!"], defense: "Your Honor, my client improved it.", court: [{ who: "PROSECUTOR", p: "prosecutor", text: "Exhibit A: the original. Exhibit B: the copy. The jury may keep Exhibit B." }, { who: "JUDGE", p: "judge", text: "The court prefers B. The court will not say that again." }] },
    { key: "GRAND LARCENY (ONE PAINTING)", weight: 3, cop: ["You swapped it. In front of a man in a scarf.", "The one on the wall was too good. That's never happened there."], lulu: ["He was READING!", "I left them a nicer one!"], defense: "Your Honor, the gallery came out ahead.", court: [{ who: "BAILIFF", p: "bailiff", text: "The painting will take the stand. Which way is up?" }, { who: "JUDGE", p: "judge", text: "Leave it. It's better that way." }] },
    { key: "INSURANCE FRAUD (A PARCEL BY THE DOOR)", weight: 2, cop: ["It was by the DOOR, ma'am. With your name on it.", "Mr. Fingerhut really looks."], lulu: ["I forgot I had it!", "It stole ITSELF!"], defense: "Your Honor, my client misplaced four feet of canvas.", court: [{ who: "PROSECUTOR", p: "prosecutor", text: "The claim says \"stolen.\" The parcel says \"Lulu.\"" }, { who: "JUDGE", p: "judge", text: "Page 40, counselor. Read it to her. Slowly." }] },
    { key: "BRIBING A CRITIC", weight: 1, cop: ["She wrote that she wept. She doesn't have the ducts."], lulu: ["It was a thank-you card! A thick one!"], defense: "Your Honor, has anybody READ the reviews?", court: [{ who: "JUDGE", p: "judge", text: "The court gives this case two stars." }] },
];
