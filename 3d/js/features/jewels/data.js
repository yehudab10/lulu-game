// features/jewels/data.js — 💎 KARATNIK, the jeweler on Gelt Street (roadmap 97, ci/jewels): THE SWITCH, every piece with its price and what he says about it, his hours, every number, every line.
// Our own names only: no real jeweler, no real brand, nobody real. Nothing holy is a piece. What a piece looks like on her: pieces.js.
import { restWord } from "../seasons/restword.js";
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
/** THE SWITCH (`?jewels=0` turns it off for a page). The shop also needs Gelt Street (ctx.wallst.on); what she owns she can wear anywhere. */
export const SWITCH = { on: Q.get("jewels") !== "0" };

export const SHOP = { name: "Karatnik", room: "jewelsShop", key: "jewels" };
export const WHO = { k: "Mr. Karatnik", d: "Dovi (the nephew)" };
export const FACE = { k: { emoji: "🧐", color: "#4a3728" }, d: { emoji: "🧤", color: "#3f6b8c" } };
/** where a piece is worn: the letter of its id */
export const PLACES = [
    { id: "n", name: "Neck" }, { id: "e", name: "Ears" }, { id: "h", name: "Hair" }, { id: "p", name: "Pin" },
    { id: "b", name: "Right wrist" }, { id: "w", name: "Watch" }, { id: "r", name: "Ring" },
];
/** Prices against an honest played hour (~900 coins: scripts/money-benchmark.mjs): the smallest is a good morning's work, the biggest is what a Gelt Street bonus is for. ct = carats, as Mrs. next door counts them. */
export const PIECES = [
    { id: "n1", name: "The Starter", price: 650, ct: 1, line: "A thread of gold, one small stone. Everybody starts somewhere. Most people start with less conversation." },
    { id: "n7", name: "Say Something", price: 1200, ct: 0.5, engrave: true, line: "A locket. You put a picture inside, you never show anybody, everybody asks." },
    { id: "n5", name: "The Last Piece of Kugel", price: 1900, ct: 14, line: "Citrine. Brown at the edges, soft in the middle. A woman offered me double. She was hungry." },
    { id: "n2", name: "The Good Pearls", price: 2200, ct: 0, line: "Two strings. The oysters were not consulted. My lawyer says I have to say that." },
    { id: "n3", name: "The Carpool", price: 14000, ct: 22, line: "Diamonds nose to tail, all the way round, and not one of them moves. Like Route 9." },
    { id: "n6", name: "The Overdraft", price: 21000, ct: 31, line: "A sapphire the size of a plum, on a chain so long it needs its own parking spot." },
    { id: "n4", name: "The Mother of the Bride", price: 32000, ct: 46, line: "Seven emeralds. You wear this, nobody looks at the bride. The bride will mention it. For years." },
    { id: "n8", name: "The Down Payment", price: 180000, ct: 118, line: "It could have been a house. Two houses, in a bad year. I don't show it to people who say \"ooh\"." },
    { id: "e1", name: "Two Dots", price: 480, ct: 1.6, line: "Two dots. That's the whole design. My nephew says he could have drawn it. He's not allowed a pencil either." },
    { id: "e3", name: "The Hula", price: 750, ct: 0, line: "Hoops. A canary could swing in them. A canary did. We don't talk about the canary." },
    { id: "e2", name: "The Listeners", price: 1100, ct: 0.4, line: "Pearl drops. They hang there and hear everything. Like my wife's sister." },
    { id: "e5", name: "Green With It", price: 6800, ct: 9, line: "Emeralds. The stone for people who are fine. Totally fine. Happy for you." },
    { id: "e4", name: "The Simcha Hall", price: 9500, ct: 12, line: "A chandelier for each ear. The hall is still looking for the other two." },
    { id: "r1", name: "Mostly the Box", price: 190, ct: 0.01, box: true, line: "The box is velvet. The hinge is brass. There is also a diamond. If you breathe in, there isn't." },
    { id: "r3", name: "Who Do You Think You Are", price: 900, ct: 0, engrave: true, line: "A signet ring. For people with letters to seal. When did you last seal a letter? Exactly. Class." },
    { id: "r4", name: "The Light on Coney Island Avenue", price: 3400, ct: 6, line: "Ruby, citrine, emerald. Red, yellow, green. Nobody has ever seen the green one." },
    { id: "r5", name: "Every Day Including Tuesday", price: 5200, ct: 3, line: "An eternity band. Goes all the way round and starts again. Like my nephew's excuses." },
    { id: "r2", name: "The Rock", price: 24000, ct: 19, line: "Nineteen carats. Don't point at anything with it. A man in Teaneck landed a plane." },
    { id: "b1", name: "The Jingle", price: 820, ct: 0, line: "Three bangles. They'll always know where you are. So will the dog." },
    { id: "b3", name: "The List", price: 1600, ct: 2, line: "A minivan, a bagel, a slice of kugel, a key. Everything you have to remember, on one arm." },
    { id: "b4", name: "The Cuff (Optional)", price: 2900, ct: 5, line: "A gold cuff. One. If you see two, with a chain between, that's another department." },
    { id: "b2", name: "The Other Carpool", price: 8800, ct: 12, line: "Same stones as the necklace, shorter trip." },
    { id: "w2", name: "The Deep End", price: 3200, ct: 0, line: "Good to three hundred meters. You go down three hundred meters, the watch is fine. The watch." },
    { id: "w1", name: "Fashionably Late", price: 7500, ct: 0, line: "Solid gold. It runs eleven minutes behind on purpose. You'll be late, but look at your wrist." },
    { id: "w3", name: "Time Is Money", price: 19000, ct: 8, line: "Sixteen diamonds round the outside, so you don't notice what time it is." },
    { id: "p1", name: "The Stubborn Goat", price: 1450, ct: 0.4, line: "Eighteen karat. Emerald eye. He's eating somebody's receipt. We could not get him to stop." },
    { id: "p2", name: "The Gift Receipt", price: 4600, ct: 4, line: "A bow of diamonds. There's no gift under it. You're the gift. Don't make that face." },
    { id: "p3", name: "Mrs. Next Door", price: 6200, ct: 5, line: "A peacock. Seven eyes, all open. You'll never have to look over a fence again." },
    { id: "h1", name: "Three More Bobby Pins", price: 360, ct: 0, line: "With pearls. You'll lose these the same as the other ones, but it'll hurt." },
    { id: "h2", name: "The Uninvited Guest", price: 2700, ct: 7, line: "A dragonfly. People will try to swat you at weddings. Let them. It's insured. Is it insured?" },
    { id: "h3", name: "The Windshield", price: 5600, ct: 11, line: "Sapphires and diamonds, right across the front. No wipers. Don't ask about the wipers." },
    { id: "h4", name: "The Heavy One", price: 65000, ct: 74, heavy: true, line: "A tiara. Four pounds. The last lady who wore it is an inch shorter and very happy." },
];
const BY = new Map(PIECES.map(p => [p.id, p]));
export const pieceOf = id => BY.get(id) || null;
export const placeOf = id => (id ? id[0] : "");

/** the four trays at his counter: what's on each, how big the stands are and how far apart */
export const TRAYS = [
    { id: "neck", places: ["n"], label: "Look at the necklaces", x: -3.0 },
    { id: "head", places: ["e", "h"], label: "Look at the earrings and hair pieces", x: -1.0 },
    { id: "hand", places: ["r", "b", "w"], label: "Look at the rings, bracelets and watches", x: 1.0 },
    { id: "pin", places: ["p"], label: "Look at the pins", x: 3.0 },
];

export const L = {
    door: { get shut() { return restWord("Shut. A brass plate: CLOSED FOR SHABBOS. THE DIAMONDS ARE RESTING."); }, night: "Dark. A sign: OPEN AT 10. IF YOU HAVE TO ASK, 10:30." },
    gate: {          // between the two doors: he looks up, over his glasses
        first: ["*looks at you over his glasses* …One moment.", "*looks at your shoes. looks at you. looks at your shoes* …Fine."],
        any: ["*holds you up to the light, more or less* …Come.", "Hands out of the pockets. Not you, Dovi. …Come in.", "*sighs, and presses the button*"],
        known: ["Ah. It's you. *presses the button with two fingers*", "The good customer! Dovi, stand up. Not near anything."],
        rich: ["*stands up. He has never stood up* …Please. Please."],
        banned: ["No.", "*shakes his head behind the glass* …When I'm less insulted.", "*turns the photo of his father to face the door*"],
        both: "The other door has to close first. It's a system. It took four robberies to think of it.",
    },
    sigh: ["*sigh*", "*a long one, from the knees*", "*sighs the way other people sing*", "*takes off his glasses. sighs. puts them back*", "*sighs at the ceiling. The ceiling has heard it*"],
    price: [n => `For you… ${n}.`, n => `I shouldn't. ${n}.`, n => `${n}. My wife will kill me.`, n => `Ask me tomorrow, it's more. ${n}.`, n => `${n}. I'm giving it away. Dovi, call a doctor, I'm giving it away.`],
    big: [n => `*writes a number on a piece of paper, folds it, slides it across* …${n}.`, n => `You should sit. ${n}. …I should sit.`],
    less: { yes: ["*pain* …Fine. Fine! But you tell nobody. Tell one person. Tell her sister.", "*looks at a photo of his father* …Take it. He'd have cried too."], no: ["Now that I look at it again, it's worth more. I forgot I liked it.", "Lower? I can go louder."], again: ["We did this already. I was there."] },
    poor: ["*looks at the money. looks at you* …You're short. It happens. It never happened to me, but it happens.", "The number has another digit in it, sweetheart."],
    bought: ["Wear it in good health. And indoors.", "*wraps it like a baby* …No refunds. I say that with love.", "Now it's yours. Now it's your problem. Mazel tov."],
    box: "The box. *opens it slowly. It takes a while. It's a very good box* …And there. No, there. Don't breathe.",
    mirror: ["Oh. OH.", "Who is SHE?", "I look like a deposit.", "If I turn like this… and like THIS…", "I'm never taking the bus again."],
    heavy: ["It's fine! It's not heavy! *leans*", "Is the room tilting, or is it me?", "My neck is a professional."],
    dovi: ["I didn't touch it.", "I'm just LOOKING at it. With my hands behind me.", "One time! It was ONE time!", "I'm allowed to touch the door. On Wednesdays.", "He counts my fingers when I leave.", "I breathed on the ruby. I wiped it. I wasn't allowed to wipe it."],
    kar: ["Dovi. Step back. More. …More.", "This stone is older than your complaint.", "People ask me: is it a good investment? I ask them: is your face?", "In this business you need two things. The other one is a door.", "*polishes something. holds it up. sighs. polishes it again*"],
    clean: "Everything's where it was. I counted.",
};
/** what hangs in the man's coat, three a day (crooked.js; the sums: rules.js) */
export const GOODS = ["w1", "w3", "b2", "n3", "r2", "e4", "h3", "n6", "e5", "p2"];
