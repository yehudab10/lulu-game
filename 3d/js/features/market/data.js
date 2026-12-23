// features/market/data.js — every number, name and line of 🛒 GLATT MAHAL, the big kosher supermarket (roadmap 52,
// ci/supermarket). A parody: its own name, its own brands, nobody real. Tune here; the code reads nothing else.
// The jokes are about shoppers, lines and kugel — never about anything holy, never a people.

/** THE SWITCH — ON for players since 2026-12-07 (it landed off). Off: the towns keep their old houses / stores on the two lots and nothing here runs. `?market=1` / `?market=0`;
 *  a test page only with `&enable=…market…`. (Parsed HERE, at import: the town files read it while they lay out.) */
export const SWITCH = { on: true };
{
    const Q = typeof location !== "undefined" ? location.search : "";
    const QS = new URLSearchParams(Q).get("market");
    if (QS === "1" || QS === "on") SWITCH.on = true;
    if (QS === "0" || QS === "off") SWITCH.on = false;
    if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bmarket\b/.test(Q);
}

export const NAME = "Glatt Mahal";
/** Per town: the sign over the doors (the town's sign atlas — two lines), the room's title, the tints. */
export const TOWNS = {
    lakewood: { street: "Route 9", sign: ["GLATT MAHAL", "ROUTE 9 · OPEN THURSDAY NIGHT TILL WHENEVER"], title: "🛒 GLATT MAHAL — ROUTE 9", short: "Glatt Mahal",
        tints: { Walls: "#E8E1D3", Band: "#1B5E20", Trim: "#F5F1E6", Roof: "#5B5F66", Awning: "#C62828" }, signBg: "#1B5E20", signFg: ["#FFFFFF", "#FFE082"] },
    midwood: { street: "Avenue L", sign: ["GLATT MAHAL", "AVENUE L · PARKING: GOOD LUCK"], title: "🛒 GLATT MAHAL — AVENUE L", short: "Glatt Mahal",
        tints: { Walls: "#D9CFC0", Band: "#0D47A1", Trim: "#F5F1E6", Roof: "#4E5258", Awning: "#F9A825" }, signBg: "#0D47A1", signFg: ["#FFFFFF", "#FFE082"] },
};

/** The room (metres, local): x −W/2…W/2, z −D/2…D/2; the street side (the doors) is +z. */
export const ROOM = { W: 26, D: 22, H: 5.2, door: { x: 9, z: 10.3 } };

/** The week (the seasons calendar's date + the world clock's hour): Thursday night and the Friday rush fill the store. */
export const WEEK = {
    thursdayFrom: 17,          // Thursday from 5 pm: the Thursday-night crowd
    fridayTo: 15,              // Friday until 3 pm: THE RUSH (Shabbos closes it after — hours.js holyNow)
    shoppers: { quiet: 4, thursday: 7, friday: 9 },       // shoppers walking the aisles with carts (the line at the till is extra)
    line: { quiet: 3, thursday: 4, friday: 5 },
};

/** The shop kit's places in the store (features/shops/kit.js: special, rare, punch card, hours, keeper lines) — each counter
 *  its own card. Goods are added to shops/data.js › GOODS / STOCK / KIT at import (index.js). Hours: round the clock like
 *  the town's other shops (shops3: a weekday closing shut shops mid-test); Shabbos / Yom Tov close it (hours.js). */
export const GOODS = {
    sushi:    { icon: "🍣", name: "The spicy-mayo roll", price: 14, perk: "fed", mins: 45, does: "🍽️ Fed for 45 min — a lost heart comes back every minute", look: "sushi" },
    platter:  { icon: "🍱", name: "The Kiddush Platter (60 pieces)", price: 38, perk: "fed", mins: 120, does: "🍽️ Fed for 2 hours (it feeds a shul)", look: "platter" },
    deli:     { icon: "🥪", name: "Pastrami on rye", price: 12, perk: "fed", mins: 40, does: "🍽️ Fed for 40 min — a lost heart comes back every minute", look: "deli" },
    cholent:  { icon: "🍲", name: "Thursday-night cholent", price: 9, perk: "fed", mins: 60, does: "🍽️ Fed for an hour (it's Thursday-night cholent: it stays with you)", look: "cholent" },
    kugel:    { icon: "🥔", name: "A square of potato kugel", price: 5, heal: true, does: "❤️ +1 heart (one snack each time you play)", look: "kugel" },
    icecoff:  { icon: "🧋", name: "Glatt Mahal iced coffee (a gallon)", price: 6, perk: "coffee", does: "☕ walks + runs 15% faster for 8 min", look: "gallon" },
    bamba2:   { icon: "🥜", name: "Bamba, the 12-pack", price: 11, perk: "fed", mins: 25, does: "🍽️ Fed for 25 min — a lost heart comes back every minute", look: "bag" },
    pickles:  { icon: "🥒", name: "A pickle from the barrel", price: 3, heal: true, does: "❤️ +1 heart (one snack each time you play)", look: "pickle" },
};
export const STOCK = {
    mktDeli:  { goods: ["deli", "cholent", "kugel"], rare: "pickles", special: ["deli", "cholent", "kugel"] },
    mktSushi: { goods: ["sushi", "icecoff"], rare: "platter", special: ["sushi", "icecoff"] },
    mktFront: { goods: ["bamba2", "icecoff", "kugel"], rare: "pickles", special: ["bamba2", "icecoff"] },
};
export const HOURS = { all: "0-6 0-24" };
export const KEEPER = {
    mktDeli: {
        enter: ["NUMBER TWELVE! …Twelve? Going once…", "Take a number, sweetheart. The machine's on thirty-seven. We're on twelve. It's a journey."],
        buy: ["Pastrami, sliced thin, the way your Bubbe likes it. She called ahead.", "Enjoy! Don't eat it in the car. You'll eat it in the car."],
        nothing: ["You took a number and you're LEAVING? That's a good number!", "Next time. The pastrami will wait. It's patient. It's pastrami."],
        special: ["Special today — I sliced too much. Don't tell Mr. Pinter."],
        free: ["Your card's full! This one's on the house. The house is me."],
        sold: ["Gone! The Thursday-night crowd. They're like locusts with coupons."],
        poor: ["Not enough, motek. I'd slice it thinner but then it's a rumor."],
        bye: ["Good Shabbos! …It's not Shabbos yet. Good Shabbos anyway!"],
    },
    mktSushi: {
        enter: ["Welcome to the sushi bar! I trained in Japan. For a weekend. On a layover.", "Fresh! Fresh from the delivery truck. Very fresh truck."],
        buy: ["Spicy mayo on the side. On the side means ON TOP. I know my people.", "Enjoy! Chopsticks are by the soy sauce. The fork is by the shame."],
        nothing: ["Just looking at the fish? The fish is looking back. It's fine.", "Okay! Sushi will be here. Sushi is always here. Until Friday."],
        special: ["Today's special! It's the same roll. But cheaper. Today it's cheaper."],
        free: ["Punch card full! One roll, on me. Itadakimasu! …I learned that on the layover."],
        sold: ["The platter? Gone. A kiddush in Lakewood ate it in four minutes."],
        poor: ["A little short, sweetheart. The roll is not short. The roll is long."],
        bye: ["Bye! Come back! The rice gets lonely."],
    },
    mktFront: {
        enter: ["Welcome to Glatt Mahal! Carts by the door. Lane three. Lanes one and two are… philosophical."],
        buy: ["Enjoy!", "There you go — receipt's in the bag. The bag's in the other bag."],
        nothing: ["Just browsing? On a THURSDAY? Bold."],
        special: ["End-cap special! Grab it before the lady with the coupons does."],
        free: ["Card's full — this one's free. Don't tell lane two."],
        sold: ["All gone today — back tomorrow!"],
        poor: ["Not quite enough, motek."],
        bye: ["Bye now! Mind the carts in the lot. They have opinions."],
    },
};
/** Where a ✨ boost came from (perks' FROM: the 📱's "from …" words). */
export const FROM = { mktDeli: "Glatt Mahal's deli", mktSushi: "Glatt Mahal's sushi bar", mktFront: "Glatt Mahal" };

/** People (the room's cast; keys are core/people.js models the room loads — models[] below). */
export const CAST = {
    deli:    { name: "Shimmy (the deli)", key: "npcMan", colors: { Top: "#FFFFFF", Bottom: "#37474F", Hair: "#3E2723" } },
    sushi:   { name: "Yanky (the sushi bar)", key: "npcMan", colors: { Top: "#212121", Bottom: "#212121", Hair: "#212121" } },
    sample:  { name: "Mrs. Ehrenfeld (samples)", key: "npcWoman", colors: { Top: "#AD1457", Bottom: "#37474F", Hair: "#6D4C41" } },
    cashier: { name: "Rivky (lane 3)", key: "npcWoman", colors: { Top: "#2E7D32", Bottom: "#263238", Hair: "#4E342E" } },
    manager: { name: "Mr. Pinter (the manager)", key: "npcMan", colors: { Top: "#ECEFF1", Bottom: "#263238", Hair: "#9E9E9E" } },
};
/** The shoppers (walk the aisles with carts / stand in the line). */
export const SHOPPERS = [
    { key: "town_mom", colors: { Top: "#00695C" } }, { key: "npcMan", colors: { Top: "#1A237E", Bottom: "#212121" } },
    { key: "npcWoman", colors: { Top: "#6A1B9A" } }, { key: "town_mom", colors: { Top: "#BF360C" } },
    { key: "npcMan", colors: { Top: "#FFFFFF", Bottom: "#212121", Hair: "#212121" } }, { key: "npcWoman", colors: { Top: "#F9A825" } },
    { key: "npcKid", colors: { Top: "#E53935" } }, { key: "town_mom", colors: { Top: "#283593" } }, { key: "npcMan", colors: { Top: "#4E342E" } },
    { key: "npcWoman", colors: { Top: "#00838F" } }, { key: "npcMan", colors: { Top: "#37474F" } }, { key: "town_mom", colors: { Top: "#AD1457" } },
];

/** Aisle signs (hung over each aisle) — the store's jokes. */
export const AISLES = [
    { no: 1, a: "KUGEL MIXES · HORSERADISH", b: "40 KINDS OF TECHINA" },
    { no: 2, a: "CEREAL (CHOLOV YISROEL)", b: "BAMBA · BISLI · MORE BAMBA" },
    { no: 3, a: "DISPOSABLE EVERYTHING", b: "600 PLATES · TINS · FOIL" },
    { no: 4, a: "PESACH", b: "(ALL YEAR, JUST IN CASE)" },
];

export const LINES = {
    // the sample lady (one sample a visit — free, flavour only: no coins, no boost)
    sample: ["Try! Try! It's kugel. On a toothpick. The toothpick is free too.", "A sample, motek? Lokshen kugel. I made it. Don't tell the deli.",
        "One per customer. …I saw that. Fine, it's Thursday. Nobody's counting on Thursday."],
    sampleAgain: ["One per customer, sweetheart. I have a memory like a kugel. Dense. Nothing escapes.", "You again! You're very handsome. Still one."],
    sampleYum: ["Mmm. It's like Bubbe's, if Bubbe used a toothpick.", "*chews* …that's a kugel with a PAST."],
    // the line at lane 3 (it never moves)
    line: ["She has 'just one thing.' It's a cart. The cart is the thing.", "Price check on horseradish! …They're checking. They've been checking since Chanukah.",
        "I've been in this line so long my kids grew up. They're in line behind me now.", "She's paying with a coupon from 2009. Rivky is honoring it. Out of respect.",
        "Lane one is 'opening soon.' Lane one has been opening soon since the store opened."],
    cashier: ["Hi! …Hi. One second. *picks up the phone* PRICE CHECK, LANE THREE!", "You're next! After them. And them. And their cousin, she's parking.",
        "Rewards card? You don't have one? You have to have one. Everyone has one. My dog has one."],
    selfcheck: ["UNEXPECTED ITEM IN THE BAGGING AREA.", "UNEXPECTED ITEM IN THE BAGGING AREA. …PLEASE WAIT FOR ASSISTANCE.", "*beep* …thank you for shopping at Glatt Mahal!"],
    // the cart corral + the joyride
    cart: ["One cart. It pulls left. They ALL pull left. It's a Glatt Mahal tradition."],
    cartBack: ["*clunk* — back in the corral. The cart sighs."],
    joyStart: ["Okay. Nobody's looking. NOBODY'S LOOKING—", "Aisle three. Clear. It's now or never."],
    joyEnd: ["…CLEANUP ON AISLE THREE!", "Young lady! This is a SUPERMARKET, not a SIX FLAGS!", "*a can rolls slowly to his shoe* …I'm going to pretend that was a delivery."],
    joyLulu: ["Worth it. SO worth it.", "*hops off* …I was testing the brakes. For safety."],
    joyNot: ["Not twice in one visit — Mr. Pinter's still picking up cans.", "Mr. Pinter is RIGHT there. Maybe next time."],
    // the deli number (take one: the machine is far ahead of "now serving")
    number: ["*pulls a ticket* …thirty-seven. NOW SERVING: twelve. Okay. Okay okay okay.", "*pulls a ticket* …it says 'yes.' The machine is out of numbers. It's improvising."],
    numberWait: ["Twelve… thirteen… a man from 1987 just got served…", "Fourteen! …Fourteen went home. FIFTEEN!"],
    numberGone: ["*crumples the ticket* …I'll just order at the counter like a person."],
    // closed (Shabbos / Yom Tov — the ✋ at the door)
    closed: ["Closed for Shabbos. The carts are all lined up. The carts look peaceful.", "Closed! The parking lot is EMPTY. It's beautiful. It's unsettling."],
    rush: ["It's FRIDAY. Everybody in Lakewood is in here. Some of them twice.", "The Friday rush. Shopping carts, nine kids, one challah left. Godspeed."],
    thursday: ["Thursday night. Cholent's on. The whole town is here 'just for a minute.'"],
};

/** 📝 Ima's list: the Thursday-night shopping (once a day like every list item — features/day). Her three things are TODAY's
 *  three (from the date — the same for friends on one date); they glow on the shelves; pay at a till. */
export const LIST = {
    id: "glattmahal", icon: "🛒", short: "The shopping",
    text: "Ima's shopping at Glatt Mahal (the supermarket in town)",
    get ima() { return `do the ${new Date().getDay() === 4 ? "Thursday-night " : ""}shopping at Glatt Mahal, the list is on your phone, and NO extra Bamba`; },
    // (any three cost MORE than the list item pays — features/day PAY.item 25 — so the shopping is a sink: golden rule 5)
    things: [
        { id: "challah", icon: "🍞", name: "Two challahs", price: 10 }, { id: "chicken", icon: "🍗", name: "A chicken (for Shabbos)", price: 16 },
        { id: "grape", icon: "🍇", name: "Grape juice (the big one)", price: 10 }, { id: "eggs", icon: "🥚", name: "Eggs (two dozen)", price: 9 },
        { id: "potato", icon: "🥔", name: "Potatoes (for the kugel)", price: 9 }, { id: "foil", icon: "🧻", name: "Foil pans (twelve)", price: 9 },
        { id: "seltzer", icon: "🫧", name: "Seltzer (a case)", price: 9 }, { id: "onions", icon: "🧅", name: "Onions (a sack)", price: 9 },
    ],
    n: 3,
};

/** 📦 Player shops' stock runs: the back-room pallet sells the grocery boxes (features/playershops' depot, same prices). */
export const STOCKRUN = { who: "Mr. Pinter", goods: ["kugel", "kugelSweet", "cake", "rugelach", "sushi", "seltzer"],
    intro: "Shop owner? The back room's wholesale — same boxes as Feldman's, same price. Into your car.",
    notOwner: "The back room is for shop owners, motek. Get a shop in town first. Then we talk pallets." };

/** 📅 THE SEASON (features/seasons' calendar day — `ctx.seasons.day().ids`): what the store is dressed for. room.js ›
 *  seasonOf(ids) picks the first that matches. The jokes stay on the SHOPPERS (the rush, the quantities) — the food is
 *  just groceries, nothing holy is a prop. Pesach itself: closed all eight days ("see you after"), like Shabbos.
 *    aisle4: the Pesach aisle's sign · pallets: boxes spill into aisle 4 · endcap: the end-cap's sign + what stands beside it
 *    lines: what the line + the sample lady say (mixed in) · closed: the store is shut (the doors' line) */
export const SEASONS = {
    pesachPrep: { when: ["pesachPrep", "erevPesach"], aisle4: ["PESACH", "(IT'S HAPPENING)"], pallets: true,
        endcap: ["PESACH ORDERS", "(ORDER BY TUESDAY. WHICH TUESDAY? YES)"],
        lines: ["Forty boxes. My mother-in-law is coming. For a week. FORTY.", "Is there a Pesach aisle for the Pesach aisle?",
            "Pesach is in two weeks. I'm buying for Pesach. I'm also crying a little.", "LIMIT 40 PER CUSTOMER. He's buying 40 for each of his kids. He has nine kids."] },
    pesach: { when: ["pesach"], closed: true,
        closedLines: ["Closed for Pesach! See you after. The sign is handwritten. It's very sure of itself.", "GLATT MAHAL — CLOSED FOR PESACH. Chag kasher v'sameach! (The carts are on vacation.)"] },
    chanukah: { when: ["chanukah"], endcap: ["SUFGANIYOT · 4 FOR 10", "(jelly, custard, and 'mystery')"], treats: "donuts",
        lines: ["Eight nights, eight dozen sufganiyot. That's the math. Don't check my math.", "She's buying the custard ones. All of them. There were never any custard ones.",
            "I'm here for latkes oil. The big one. The BIG one."] },
    purim: { when: ["purim", "purimPrep"], endcap: ["MISHLOACH MANOS BASKETS", "(cellophane included, at no extra charge*)"], treats: "baskets",
        lines: ["Forty baskets. Every one has a hamantasch and a tiny grape juice. It's an ARMY.", "*the cellophane is extra.",
            "My kids are dressed as cashiers this year. They've been in line since Tuesday."] },
};

export const TUNE = {
    joy:{ speed: 9.5, accel: 7, secs: 3.2 },        // the cart joyride (m/s top speed, m/s², ride time cap)
    cart: { ahead: 0.95 },                            // the cart in front of her (m)
    numberWait: 9,                                    // s of "now serving" before the deli calls her (a skippable gag)
    lineSecs: 6,                                      // s of the line that never moves before she can give up / it gives up
};
