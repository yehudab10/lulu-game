// features/adspend/data.js — 💡 WHO IS ON THE SCREENS (roadmap 85 B, ci/adspend; plan 3d/docs/next/ci-timessq.md › B). The owner,
// 2026-12-22: "the ads that are shown are based on the company sizes and how much they could afford to advertise. And, maybe it'll be
// worthwhile for them to pay for more advertising, even though it comes out of their budget, because maybe they'll get more customers."
// PURE: every company, price, line and number (server/ads.mjs and the Node test read this file too).
//
// THE SWITCH: `?adspend=1` on for a page, `?adspend=0` off; a test page (?test) follows `&enable=…adspend…`. Off = the square's own rota.
import { restWord } from "../seasons/restword.js";
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]adspend=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\badspend\b/.test(Q);

export const HOUR = 3600000, DAY = 86400000, WEEK = 7 * DAY;
/** The advertising week turns on a Sunday, 00:00 UTC (the first Sunday of 2026 = week 0). */
export const WEEK0 = Date.UTC(2026, 0, 4);

/** THE ADVERTISERS. id = the ad's id in timessq/data.js › ADS (its picture + colours) · t = its ticker (its size follows the shared price) ·
 *  co = ctx.corp's id · sales = coins a day at the start · share = how much of its sales it spends on being seen · lines = one a week. */
export const COMPANIES = [
    { id: "kumquat", t: "KUMQAT", co: "kumquat", name: "Kumquat", sales: 64000, share: 0.036, lines: ["NOW WITH A SECOND BUTTON", "THINNER. BY A PEEL.", "IT RINGS. SOMETIMES."] },
    { id: "glatt", t: "MAHALL", name: "Glatt Mahal", sales: 38000, share: 0.026, lines: ["12 HERRINGS. 11 ARE OUT.", "THE CART HAS ONE WHEEL", "AISLE 5 IS CLOSED. WHY?"] },
    { id: "minivan", name: "First Minivan Bank", sales: 31000, share: 0.030, lines: ["A BANK WITH CUP HOLDERS", "YOUR MONEY. OUR SEATS.", "OPEN TILL 3. ISH."] },
    { id: "shtark", t: "SHTARK", co: "shtark", name: "Shtark Holdings", sales: 21000, share: 0.040, lines: ["WE OWN THIS SCREEN", "WE OWN THE OTHER ONE TOO", "NICE STREET. OURS."] },
    { id: "kugelair", t: "KUGAIR", name: "Kugel Air", sales: 26000, share: 0.034, lines: ["THE LEGROOM IS A LEGEND", "WE LAND MOST DAYS", "YOUR BAG SAYS HELLO"] },
    { id: "nebech", t: "NEBECH", co: "nebech", name: "Nebech Mutual", sales: 14800, share: 0.030, lines: ["COVERED! (SEE PAGE 40)", "PRESS 9 FOR A PERSON", "CARTS COUNT AS WEATHER"] },
    { id: "feldstein", t: "ASFALT", co: "paving", name: "Feldstein Paving", sales: 12500, share: 0.026, lines: ["YOUR POTHOLE. OUR BOAT.", "DONE BY PESACH. WHICH?", "SMOOTH. FOR A WEEK."] },
    { id: "goldstar", t: "STICKR", co: "aba", name: "Gold Star", sales: 9200, share: 0.032, lines: ["GOOD JOB READING THIS!", "YOU LOOKED UP! STICKER!", "WE COUNT IT TWICE"] },
    { id: "slice", t: "SLICES", name: "Slice of Sinai", sales: 9800, share: 0.036, lines: ["THE LINE IS PART OF IT", "HOT. TOO HOT. WAIT.", "EXTRA CHEESE? EXTRA LINE"] },
    { id: "trails", t: "TRAILZ", name: "Mazel Trails", sales: 7600, share: 0.034, lines: ["WE LEAVE WITHOUT YOU", "NOW WITH A BATHROOM. ISH", "SIT. WE'RE LEAVING. NOW."] },
    { id: "bagel", name: "Hole Foods", sales: 8400, share: 0.034, lines: ["MOSTLY HOLE. SOME FOOD.", "THE HOLE IS FREE", "NOW WITH LESS HOLE"] },
    { id: "seltzer", name: "Greps Seltzer", sales: 6200, share: 0.044, lines: ["EXCUSE YOU.", "WATER, BUT ANGRY", "FEEL THE GREPS"] },
    { id: "kvetch", name: "Kvetch: the Musical", sales: 5200, share: 0.060, lines: ["THE MUSICAL. IT'S COLD.", "\"I HUMMED IT.\" -A PIPE", "TWO ACTS. ONE RADIATOR."] },
    { id: "nu", name: "I ♥ Nu Gifts", sales: 4600, share: 0.040, lines: ["WELL? NU?", "SHIRTS. ONE SIZE. NU?", "TAKE HOME SOME NU"] },
    { id: "shmooze", name: "The Shmooze", sales: 4200, share: 0.038, lines: ["YOU HEARD IT WRONG HERE", "PAGE SIX IS ABOUT YOU", "NOW WITH TWO FACTS"] },
    { id: "plotnick", name: "Dr. Plotnick", sales: 2600, share: 0.052, lines: ["STOP LOOKING UP", "NECKS. ALL DAY. NECKS.", "TOLD YOU. CALL ME."] },
];

/** THE SCREENS' PRICES: coins a week for one of a screen's TURNS (three companies share a screen, one after the other). */
export const PRICE = { giant: 1200, big: 360, small: 110 };
export const TURNS = 3;
/** THE AUCTION: a company's mood this week (its budget × lo … hi), how much a second turn on the same screen is worth to it;
 *  scale = how far the budgets go; eager: money past this many times a price makes nobody want it more (so a small shop gets its small screen). */
export const AUCTION = { lo: 0.75, hi: 1.25, scale: 0.74, eager: 3, again: 0.3 };
/** HEALTH: the price against `back` days ago — down by `tight` = half the budget, by `dark` = off the screens. A private company's bad
 *  patch: a chance a week, `days` long. A bankrupt company is dark; a new listing shouts (× fresh) for `freshDays`. */
export const HEALTH = { back: 21, tight: -0.08, dark: -0.15, half: 0.5, badWeek: 0.03, days: [6, 16], fresh: 1.5, freshDays: 14, minPrice: 0.35 };
/** THE FIGURES: what a week's advertising did comes out on the week's Thursday (stocks/data.js › ADNEWS moves the price at the same moment, a
 *  fair coin). z over / under `hit` = a hit / a flop. sales: how much more it sells for `fade` days. */
export const RESULT = { hit: 0.55, sales: { hit: 0.10, meh: 0.03, flop: -0.02 }, fade: 10 };

// ── her own ad ──
/** What she can rent, a week a time. reach: how many eyes (rules.js › liftOf). up = how much each one already sold this week adds to the price
 *  (few screens, many shops: no cap). listed: a company on the Exchange buys the big ones cheaper. */
export const TIERS = {
    small: { name: "A small screen", price: 120, reach: 0.40, up: 0.05, listed: 1, on: ["w3-high", "e2-tall", "w1-high", "e1-high", "w2-tall", "w5-high"] },
    big: { name: "A big screen", price: 380, reach: 0.92, up: 0.08, listed: 0.85, on: ["w3-big", "e2-big", "w2-big"] },
    giant: { name: "THE GIANT CORNER", price: 1250, reach: 1.8, up: 0.12, listed: 0.7, on: ["waist-west", "waist-east"] },
};
/** How an ad works on her orders' margin: 1 + top × (1 − e^(−reach × quality)) — every ad adds, each a little less than the last. */
export const LIFT = { top: 0.6 };
/** Quality = this week's taste (her line's style 1st / 2nd / 3rd with the crowd) × luck × her good name × how often they've seen this very ad. */
export const TASTE = { rank: [1.3, 0.95, 0.6], luck: 0.3, rep: 0.9, wear: 0.85, floor: 0.4, lie: 1.35, smear: 1.35, first: 2 * DAY };
/** Crooked (golden rule 14): a line that isn't true / about the shop next door, an envelope for Mordy. heat fades a week. */
export const CROOK = { lie: 0.16, smear: 0.2, envelope: 0.18, step: 0.12, max: 0.8, fine: 1.6, min: 120, cash: 60, fade: 1 };
/** Screens the players' ads take at once (more than that take turns, SHIFT long): the picture sheet has room for a few extra. */
export const ROOM = 4, SHIFT = 10 * 60000;

export const STYLES = ["joke", "proud", "price"];
/** The first word and the second: an ad's name is picked, never typed. */
export const FIRST = ["BUBBE'S", "HEIMISH", "MAZEL", "GOLDEN", "AVENUE J", "BIG", "GEVALDIK", "MIDNIGHT", "TWO SISTERS", "OY VEY", "KING OF", "NUMBER ONE-ISH"];
export const SECOND = {
    kugel: ["KUGEL", "POTATOES", "HOT DISH"], cake: ["CAKES", "RUGELACH", "BAKERY"], sushi: ["SUSHI", "ROLLS", "FISH & RICE"],
    handy: ["HANDY THINGS", "PANS & MORE", "HARDWARE"], party: ["PARTIES", "BALLOONS", "SIMCHAS"], carcare: ["CAR WASH", "SHINY CARS", "SUDS"],
};
/** Her pictures by the kind of shop (art.js). */
export const PICS = { kugel: ["kugelpan", "kugelking"], cake: ["cake", "rugelach"], sushi: ["sushi", "chopsticks"], handy: ["pan", "toolbox"], party: ["balloons", "chicken"], carcare: ["shinycar", "bucket"] };
export const KIND_IDS = Object.keys(PICS);
export const LINES = [
    { s: "joke", t: "MY MOTHER SAID BUY THIS" }, { s: "joke", t: "LOOK UP. NOW COME IN." }, { s: "joke", t: "YOU'LL REGRET IT. NICELY" }, { s: "joke", t: "WE'RE SURPRISED TOO" },
    { s: "proud", t: "MADE BY HAND. MY HAND." }, { s: "proud", t: "GOOD STUFF. REALLY." }, { s: "proud", t: "ASK THE NEIGHBORS" }, { s: "proud", t: "OPEN EARLY. STILL HERE." },
    { s: "price", t: "CHEAPER THAN THERAPY" }, { s: "price", t: "YOUR WALLET WILL SMILE" }, { s: "price", t: "TWO FOR… A BIT LESS" }, { s: "price", t: "1994 PRICES. ALMOST." },
    { s: "joke", crook: "lie", t: "DOCTORS SAY: TWO A DAY" }, { s: "proud", crook: "lie", t: "MAKES YOU TALLER" }, { s: "proud", crook: "lie", t: "AS SEEN ON THE MOON" },
    { s: "joke", crook: "smear", t: "NEXT DOOR USES A BOX" },
];
/** Colour sets that always read: [c1, c2, ink, the ground's pattern]. */
export const PALS = [["#D50000", "#FF7043", "#FFF59D", 0], ["#0D47A1", "#29B6F6", "#FFFFFF", 4], ["#6A1B9A", "#EC407A", "#FFF176", 3], ["#1B5E20", "#9CCC65", "#FFFFFF", 1], ["#F9A825", "#FFEE58", "#4A148C", 2], ["#111111", "#FFC400", "#FFFFFF", 1], ["#00838F", "#4DD0E1", "#FFFFFF", 5], ["#FF80AB", "#FFD1E0", "#880E4F", 2]];

/** The CEO's / director's week (corporate's meeting room): what each decision costs the books a day and what it may bring. */
export const BOSS = {
    days: 2,
    sensible: { tier: "big", cost: 0.02, win: 0.62, hit: 0.035, flop: -0.004, rep: 2 },
    splash: { tier: "giant", cost: 0.09, win: 0.34, hit: 0.16, flop: -0.02, rep: 5 },
};

/** 🔧 A picture swapped for a night (night.js): the box on the west wall, Getzel's walk (metres along it), how long she must stay, how long it's up. */
export const SCREEN = "w3-big";
export const NIGHT = { box: 64, walk: [61, 97], speed: 1.6, sees: 8, secs: 9, up: 8 * 60000, fine: 90, L: {
    spot: "🔧 The box behind the screens", ask: "It says DO NOT OPEN. It's open. What goes up on the wall tonight?", start: "Five little lamps. Stay here. Listen for his keys.",
    done: ["That's the size of a HOUSE. I did that.", "Walk away. Slowly. Don't look up. …I looked up."],
    caught: [n => `HEY! Hands off my box! That's ${n} coins, and I'm writing it down!`, n => `I TURN MY BACK! ${n} coins. And close the little door.`],
    news: "SOMEBODY CHANGED A HOUSE-SIZED SCREEN. THE GUARD 'WAS LOOKING AT IT'" } };
export const JOKES = [
    { pick: "A chicken", art: "chicken", name: "BAWK", line: "THAT'S THE WHOLE AD", c1: "#0D47A1", c2: "#29B6F6", ink: "#FFFFFF", pat: 0 },
    { pick: "\"Hi Ima\"", art: "heart", name: "HI IMA!", line: "I ATE. I PROMISE.", c1: "#FF80AB", c2: "#FFD1E0", ink: "#880E4F", pat: 2 },
    { pick: "The missing herrings", art: "herring", name: "WE'RE BACK", line: "ALL 11 OF US", c1: "#00838F", c2: "#4DD0E1", ink: "#FFFFFF", pat: 1 },
];
/** 🤳 HER FACE in a company's ad (Mordy asks): how known she is = ctx.broadway.fame() (0 … 100, when the theater has it) + `hit` a hit of her own lately. One company a week
 *  asks from `ask` on; the pay follows the fame, and thins (× thin) with every ad people have seen her in these last `weeks`. */
export const FACE = { ask: 12, hit: 14, base: 30, per: 1.0, thin: 0.75, weeks: 4, fit: [1.25, 1, 0.7], poses: ["A big smile", "Very surprised", "Pointing at it"],
    row: "🤳 Somebody asked about my face?", offer: (co, n) => `${co} wants a face. A KNOWN face. I said yours. About ${n} coins, a week on their wall. Do me a look.`,
    good: ["THAT one. Don't move your face. Ever again.", "They love it. The client cried. He cries at everything, but still."], bad: ["Hm. You look like you're reading the terms. They'll take it. For less."],
    up: "That's my FACE. Next to a price. Ima's going to frame the building." };

/** Lines (3d/docs/words.md: buttons plain; people keep their voices). */
export const L = {
    who: "Mordy (the screens)",
    spot: "📺 Mordy, who sells the screens",
    hi: ["You're looking UP. Good. Everybody looks up. That's the business.", "Mordy. The screens. Not the scheduler Mordy, the OTHER Mordy. What do you need?", "Forty-two screens and I know every one by name. That's Shprintzy. She flickers."],
    noShop: "You got a business? No? Get one. A shop, a stand, anything with a door. Then come back and I'll make it forty feet tall.",
    get holy() { return restWord("It's Shabbos. The screens say so. In very big letters."); },
    rowNew: "📺 Put my shop up there", rowMine: "📈 How is my ad doing?", rowWho: "👀 Who's paying this week?", rowTaste: "🎯 What do people like this week?", not: "Not now",
    taste: { joke: "Jokes. This week they stop for jokes. A man laughed so hard he missed his bus, and he was DRIVING it.", proud: "They want to believe in something. Tell them it's good. Mean it.", price: "Money's tight, they read the prices. Say 'cheap' without saying 'cheap'." },
    tasteNot: { joke: " Jokes? Not this week. Somebody told one Sunday and it's still quiet.", proud: " Don't brag. This week nobody's in the mood.", price: " And no prices. They came here to forget prices." },
    envelope: "…A small screen's money, and an envelope. You know what, Shprintzy just had a cancellation. On the BIG wall.",
    up: ["THAT'S ME. That's my shop. It's bigger than my SHOP!", "Ima! IMA! Look up! …She's in Midwood. LOOK UP ANYWAY.", "Everybody can see it. EVERYBODY. Oh no. Everybody can see it."],
    result: { hit: n => `The numbers are in: it's a HIT. They come in asking for the thing from the big wall. Orders pay ${n}% more this week.`, meh: n => `The numbers are in: it's… fine. People saw it. Some of them blinked. Orders pay ${n}% more this week.`, flop: n => `The numbers are in. Listen. It happens to big companies too. Orders pay ${n}% more this week. Try a different line.` },
    over: "Your week on the screens is over. Somebody else's face is up there now. It's a kugel. Come see me.",
    caught: { lie: n => `The Fairness Commission would like to see the doctor who said that. There is no doctor. ${n} coins, and the ad comes down.`, smear: n => `The shop next door called. They do NOT use a box. They sent the box. ${n} coins, and the ad comes down.`, envelope: n => `An envelope with your name on it was on my desk. Who writes their NAME on it? ${n} coins, and you're back on the small wall.` },
    commission: "The Fairness Commission",
    tip: "They saw you on the screens",
    street: { dark: ["Didn't that use to be {co}?", "Where'd {co} go? They were RIGHT there.", "{co}'s off the screens. My cousin works there. Worked there.", "No {co} up there. Sell, that's what I say. I don't own any."], hit: ["I want the {co} thing. From the ad. I don't know what it does.", "That {co} one again! I love that one."], flop: ["I've seen that {co} ad nine times and I still don't know what they sell.", "Who thought of that {co} one? Somebody's nephew."], mine: ["That one's new. Is that a real shop?", "I'd go there. Where is it?"] },
    news: { dark: "{CO} GOES DARK IN TIMES SQUARE-ISH: 'WE ARE SAVING ELECTRICITY'", tight: "{CO} BUYS FEWER SCREENS: 'WE LIKE SMALL'", hit: "{CO} AD IS A HIT. NOBODY KNOWS WHY", flop: "{CO} AD FLOPS. THE NEPHEW WHO WROTE IT IS 'RESTING'", top: "BIGGEST SPENDER THIS WEEK: {CO}", fresh: "{CO} IS BACK, AND VERY LOUD ABOUT IT" },
};
