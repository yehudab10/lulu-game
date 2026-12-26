// features/shops/data.js — the places, who runs them, and the words. Wholesome + silly; nothing here pays coins.

/** Uncle Refael (both lots) — gruff, short, a hard bargainer who doesn't do small talk; warm underneath, still funny. */
export const REFAEL = {
    name: "Uncle Refael",
    colors: { Top: "#455A64", Bottom: "#263238", Hair: "#424242" },   // a dark work jacket
    hello: [
        "Lulu. Look, don't touch. …Fine, touch.",
        "You're buying or you're browsing? Browsing is free. Today.",
        "Every car's checked. By me. Twice. Don't ask the mechanic, he talks.",
        "Family price is the price. I don't do discounts. I do quality.",
    ],
    look: [
        "Good engine. Good brakes. The radio picks what it wants. Not my problem.",
        "One owner. A dentist. Drove like a dentist. Slow. Careful. Perfect.",
        "Don't kick the tires. The tires did nothing to you.",
        "It's a good car. I don't say that. So.",
    ],
    bought: [
        "Sold. Keys. Go. …Mazel tov. Drive careful.",
        "Done. No returns. No 'my father said'. Enjoy it, kid.",
        "Yours. Wash it once a week. I'll know.",
    ],
    poor: [
        "Not enough. Go earn it. The car's not going anywhere. Neither am I.",
        "Layaway? No. Your father asked in 2009. Still no.",
    ],
    owned: [
        "You own that one. It's in your garage. Go home, look at it.",
        "Already yours. I remember every sale. Every one.",
    ],
    testStart: [
        "Sixty seconds. Bring it back how you found it. I'm counting.",
        "One lap. No highway. No friends in the back. Go.",
    ],
    // (ci/freedom: she didn't bring it back — a text, then the report, then the line when she does bring it)
    overdue: ["Lulu. Sixty seconds. It's been sixty seconds. Where is my car?", "The car. Bring back the car. Yossi is pacing. Yossi doesn't pace."],
    stolen: ["That's it. I called the police. They asked what color. I CRIED, Lulu.", "I reported it. Stolen. By my own customer. Who does that?! YOU do that."],
    stolenLeft: ["You took my test car OUT OF TOWN?! I'm calling the police. And your mother.", "Out of TOWN? With my car? Police. Now. Don't text back."],
    chopped: ["Velvel. VELVEL?! My car is PARTS now? I'm calling the police AND my cousin the lawyer AND your mother.", "A man called me. He wanted to sell me a bumper. MY bumper. Lulu. LULU."],
    stolenBack: ["You brought it BACK? …I already called the police. Fine. I'll call them again. 'Never mind.' Embarrassing.", "Back. With gum on the seat. I'm telling the police never mind. I'm telling your mother EVERYTHING."],
    testBack: [
        "Back. No scratches. …Good. So? Buy it or don't.",
        "You liked it. I saw. Don't haggle, I don't haggle.",
        "Yossi parked YOUR car out front. Yossi says it smells like kugel. I said nothing.",
    ],
    noCar: [
        "Your car stays here while you test mine. No car to leave? No test. Rules.",
    ],
    bye: ["Go. Drive careful.", "Come back with money. Or don't. I'll be here."],
};

/** Lulu walking past the lot (once a visit). */
export const PASS_DEALER = [
    "Uncle Refael's. He's going to say 'look, don't touch'. He always says that.",
    "Ooh, a ninja-black one. Ima would faint. I want it.",
    "Is that tube guy waving at me? …He's not. He's resting. Same.",
];

/** Her own garage at home (the driveway picker). */
export const GARAGE_LINES = {
    one: "Just my pink baby for now. Uncle Refael's lot is in Lakewood — the first thing on Route 9!",
    swap: ["New day, new ride. 💅", "Ooh, this one today.", "Driveway fashion show!", "Pink's jealous. Pink'll get over it."],
};

/** Which shop sells what (the 🛍️ Where to shop list: ctx.shops.places()). `town` = where it stands; `where` = the
 *  directions line; `sells` = what you can buy there. Places that aren't built yet still come through the old Shop. */
export const PLACES = [
    { id: "dealer", icon: "🚗", name: "Uncle Refael's Pre-Loved Cars", sells: "Cars (all 7 for sale) · test drives",
      towns: { lakewood: "Route 9, the first thing in town", midwood: "Coney Island Ave, Brooklyn" }, spot: "dealer" },
    { id: "makolet", icon: "🛒", name: "The makolet (grocery + pharmacy)", sells: "🌶️ Pepper spray · 🛡️ bubble wrap for cars (the shield) · 📱 the Distracted phone plan · ☕ coffee · a daily special",
      towns: { lakewood: "Zissy's, on Main St", midwood: "Yanky's 24-Hour, on Avenue J" }, spot: "makolet" },
    { id: "black", icon: "😈", name: "Shmerel's van (the black market)", sells: "🚀 Missiles · 🎆 the Mega 5-Pack · 🌶️ pepper spray · 🧥 the no-questions hoodie",
      towns: { lakewood: "by the construction site on 14th St", midwood: "outside the car service on Coney Island Ave" }, spot: "shopsBlack" },
    { id: "bling", icon: "✨", name: "Refael's Bling Bay", sells: "📯 6 horns (hear them first) · 🎀 7 car decorations (fitted on your car)",
      towns: { lakewood: "at Uncle Refael's on Route 9 — the pink neon door", midwood: "at Uncle Refael's on Coney Island Ave" }, spot: "bling" },
    { id: "clothes", icon: "👗", name: "Clothing shops", sells: "👚 Tops, skirts, shoes, coats + extras · try on in the fitting room",
      towns: { lakewood: "Simcha's Classic Clothing, on Main St", midwood: "Avenue J'adore, on Avenue J" }, spot: "clothes" },
    { id: "garage", icon: "🏠", name: "Your garage at home", sells: "Pick which of your cars to drive",
      home: true },
];

// ── stage 2: the everyday items + the shady ones ─────────────────────────
/** The makolet (grocery + pharmacy) — one per town. In-world names for the items it stocks. */
export const MAKOLET = {
    lakewood: { name: "Zissy's Makolet & Pharmacy", sign: ["ZISSY'S MAKOLET & PHARMACY", "milk · kugel pans · pepper spray · bubble wrap"] },
    midwood: { name: "Yanky's 24-Hour Makolet", sign: ["YANKY'S 24-HOUR MAKOLET", "open 24 hrs · closed Shabbos · it's complicated"] },
    keeper: { lakewood: { name: "Zissy", key: "npcWoman", colors: { Top: "#00897B", Bottom: "#37474F", Hair: "#4E342E" } },
              midwood: { name: "Yanky", key: "npcMan", colors: { Top: "#F5F5F5", Bottom: "#212121", Hair: "#212121" } } },
    stock: ["pepper", "shield", "distracted"],
    names: {
        pepper: { name: "Pepper Spray", desc: "Self-defence, Bubbe-approved. Zaps an animal (or a person!) off the road." },
        shield: { name: "Bubble Wrap for Cars", desc: "As seen on TV! Wraps the whole car: pops instead of you — absorbs one crash." },
        distracted: { name: "The Phone Plan", desc: "A new phone case + the 'Distracted' plan: reversed steering, 2× score. Ima would NOT approve. Solo runs only." },
    },
    hello: ["Welcome, welcome! Milk's in the back, pepper spray's by the register. Don't mix them up.", "Lulu! Your mother was just here. She bought SIX kugel pans. Is everything okay?",
        "We have everything! Except parking. And patience. Mostly everything."],
    bought: ["Bag? Ten cents. …I'm kidding, take the bag.", "Use it in good health! Not ON anyone's health. You know what I mean.", "Tell your mother I said hi. And that the pans were on sale."],
    poor: ["Short? Bring it next time. …I'm kidding, I can't do credit. The last credit was 1987."],
    owned: ["You have the plan already! Don't text and drive. Seriously. It's in the name."],
};
/** The black market: Shmerel (Velvel's cousin) and his van, parked where nobody asks questions. */
export const BLACK = {
    name: "Shmerel's Van (No Questions)",
    where: { lakewood: "by the construction site on 14th St", midwood: "outside the car service on Coney Island Ave" },
    spot: { lakewood: { spot: "construction", ahead: 8 }, midwood: { spot: "carsvc", ahead: -9 } },
    keeper: { name: "Shmerel", key: "npcMan", colors: { Top: "#3E2723", Bottom: "#263238", Hair: "#212121" } },
    stock: ["missile", "megapack", "pepper"],
    names: {
        missile: { name: "Missile", desc: "A 'firework'. Technically. In some countries. Blasts the car right ahead of you." },
        megapack: { name: "Mega 5-Pack", desc: "Five 'fireworks' — save 20 coins! Shmerel: 'Bulk discount. Don't tell Velvel.'" },
        pepper: { name: "Pepper Spray (industrial)", desc: "Same pepper spray, same price — the label's just in Russian." },
    },
    hello: ["Psst. Lulu. Over here. No, don't LOOK over here. Just… come over here.", "Velvel sent you? Velvel didn't send you. Nobody sent you. What do you need?",
        "Fireworks. Totally legal fireworks. In a van. Like legal things are."],
    bought: ["Pleasure doing business. We never met.", "Enjoy! And if anyone asks — it fell off a truck. A LEGAL truck.", "Cash only, no receipt, no refunds, no eye contact."],
    poor: ["That's not enough. I'm shady, not a charity."],
};

// ── stage 3: ✨ Refael's Bling Bay (horns + car decorations, at the dealership) ──
export const BLING = {
    lulu: ["Oh she's FANCY now. 💅", "Ima's going to say 'what is THAT'. Perfect.", "Honk honk, world. HONK HONK.", "Worth every coin. Probably."],
};

// ── stage 4: 🍕 walk-in shops (rooms.js) — per town; a snack heals one heart, once a run, never free ──
const PIZZA_COMMON = {
    floor: ["#F5F5F5", "#C62828"], wall: "#FFF3E0", trim: "#C62828", counter: "#8D6E63", chair: "#C62828",
    snack: { icon: "🍕", name: "A slice", price: 6 },
    full: ["One slice. I have SELF CONTROL. (I do not have self control. I have a full stomach.)", "If I eat another slice Ima will KNOW. She always knows."],
    poor: ["Six coins, sweetheart. This isn't a charity, it's a PIZZA shop."],
    served: ["One plain slice! Hot! Don't burn your mouth! …You burned your mouth.", "Here. Extra cheese. Don't tell the others."],
    yum: ["Mmm. Worth the forty minutes. Almost. 🍕", "Okay that's GOOD. I'm healed. Emotionally and physically."],
};
export const ROOMS = {
    pizza: {
        lakewood: Object.assign({}, PIZZA_COMMON, {
            name: "Pizza Shmizza", title: "🍕 PIZZA SHMIZZA",
            menu: ["PIZZA SHMIZZA", "PLAIN SLICE · $6", "FRIES · ZA'ATAR FRIES · \"FRIES\"", "WAIT: 40 MIN (MINIMUM)"],
            server: { name: "Mendy", key: "npcMan", colors: { Top: "#FFFFFF", Bottom: "#C62828", Hair: "#3E2723" } },
            line: [{ name: "a dad", key: "npcMan", colors: { Top: "#1A237E", Bottom: "#263238", Hair: "#212121" } },
                { name: "a kid", key: "npcKid", colors: { Top: "#FFB300" } }, { name: "a mom", key: "npcWoman", colors: { Top: "#6A1B9A" } }],
            eater: { name: "Bochur", key: "npcMan", colors: { Top: "#FFFFFF", Bottom: "#212121", Hair: "#3E2723" } },
            lineLines: ["Forty minutes. I've been here since the LAST forty minutes.", "I ordered for nine kids. They're in the minivan. All nine. Waiting.", "Is this the line for the line? I think this is the line for the line."],
            eaterLines: ["Best pizza in Lakewood. Also the only pizza open right now.", "I came for one slice. This is my fourth. Don't judge.", "The secret's in the sauce. The sauce is ketchup. Don't tell anyone."],
            serverLines: ["NUMBER 412! …412? Anyone? Okay, 413!", "Two plain, one fries, NO onions!", "We're out of fries. We're always out of fries.", "Who ordered the pie with EVERYTHING? Everything is olives."],
            wall2: { label: "🖼️ Look at the wall of fame", sign: "WALL OF FAME\n★ a rabbi ate here ★", lines: ["A signed photo: 'Best pizza in Lakewood!' — the owner's mother.", "A framed dollar. And a framed parking ticket. Lakewood's history."] },
        }),
        midwood: Object.assign({}, PIZZA_COMMON, {
            name: "Slice of Sinai", title: "🍕 SLICE OF SINAI", floor: ["#FAFAFA", "#1565C0"], trim: "#1565C0", chair: "#1565C0",
            menu: ["SLICE OF SINAI", "PLAIN · $6 · MOTZEI SHABBOS: $6 + PATIENCE", "BAKED ZITI · KNISH · EGG CREAM", "\"THE BEST IN BROOKLYN\" — US"],
            server: { name: "Shloimy", key: "npcMan", colors: { Top: "#FFFFFF", Bottom: "#1565C0", Hair: "#212121" } },
            line: [{ name: "a Brooklynite", key: "npcMan", colors: { Top: "#3949AB", Bottom: "#263238" } },
                { name: "a bubby", key: "npcWoman", colors: { Top: "#8E24AA" } }, { name: "a kid", key: "npcKid", colors: { Top: "#43A047" } }],
            eater: { name: "Car-service guy", key: "npcMan", colors: { Top: "#212121", Bottom: "#212121", Hair: "#424242" } },
            lineLines: ["Motzei Shabbos rules: the line goes around the block. Twice.", "You're from Lakewood? They have pizza there? Cute.", "I've been in this line since the Q was on time."],
            eaterLines: ["Five minutes! I'm on a break. I'm always 'five minutes'.", "Brooklyn pizza. Thin. Foldable. Like my excuses.", "You came from LAKEWOOD for this? Smart girl."],
            serverLines: ["NEXT! …NEXT! You — yeah you — what'll it be?", "Two slices and an egg cream for the gentleman with the double-parked car!", "We don't do 'gluten-free'. We do 'gluten'."],
            wall2: { label: "🖼️ Look at the wall of fame", sign: "SINCE 1978\n(the oven, not the pizza)", lines: ["A photo of the Q train. Framed. Signed by the Q train.", "'Voted best slice on Avenue J' — by the guy who owns it."] },
        }),
    },
    bakery: {
        midwood: {
            name: "Challah-Day Inn", title: "🥖 CHALLAH-DAY INN", floor: ["#FFF8E1", "#D7CCC8"], wall: "#FFF8E1", trim: "#6D4C41", counter: "#A1887F", chair: "#6D4C41",
            menu: ["CHALLAH-DAY INN", "CHALLAH · RUGELACH · BABKA", "EREV-SHABBOS LINE: OUT THE DOOR", "NO SUBSTITUTIONS · NO EXCEPTIONS"],
            snack: { icon: "🥐", name: "A rugelach", price: 4 },
            full: ["One rugelach. ONE. The babka is staring at me. I will be STRONG."],
            poor: ["Four coins for a rugelach, motek. Babka's more. Everything's more."],
            served: ["Fresh from the oven! Careful, the chocolate's lava.", "Here, take it — and wish your Bubbe a good Shabbos!"],
            yum: ["Chocolate rugelach. Healing powers: confirmed. 🥐", "This is better than Bubbe's. NEVER tell Bubbe."],
            server: { name: "Mrs. Glick", key: "npcWoman", colors: { Top: "#FFFFFF", Bottom: "#6D4C41", Hair: "#5D4037" } },
            line: [{ name: "an erev-Shabbos shopper", key: "town_mom", colors: { Top: "#00695C" } }, { name: "a dad", key: "npcMan", colors: { Top: "#37474F" } },
                { name: "a kid", key: "npcKid", colors: { Top: "#F4511E" } }],
            eater: { name: "Bubby", key: "npcWoman", colors: { Top: "#7B1FA2", Hair: "#BDBDBD" } },
            lineLines: ["Six challahs. Two raisin, two plain, two 'whatever Shmuel likes'.", "They're out of babka. OUT. On a FRIDAY. I'm calling my rabbi.", "Is this the line for the bakery or the fish store? …Yes."],
            eaterLines: ["Sit, sit! You're too thin. Have a rugelach. Have TWO.", "In my day the challah was THIS big. And it cost a nickel.", "You're Lulu? I know your Bubbe! She owes me a kugel recipe."],
            serverLines: ["Raisin or plain? Round or long? Decide, motek, there's a LINE.", "Last babka! …Don't look at me like that. It's spoken for.", "Rugelach fresh out! Chocolate, cinnamon, apricot nobody buys!"],
            wall2: { label: "🖼️ Look at the tzedakah box", sign: "TZEDAKAH\nthank you!", lines: ["A tzedakah box, full of coins and one button. Somebody's having a week.", "A sign: 'We don't do substitutions. We don't do exceptions. We DO love you.'"] },
            chair2: true,
        },
    },
};

// ── ci/shops3: THE SHOP KIT (kit.js) — the day's stock, the punch card, hours, the keepers' reactions ──
/** Goods that aren't in the garage catalogue (garage/data.js ITEMS): they pay through garage/buy.js › buyExtra and give a
 *  ✨ boost (features/perks: `perk` + `mins`), heal (`heal`: a heart — once a run across every shop, `G.shopsSnack`) or
 *  fireworks (`missiles`). `does` = what it DOES in plain words (the card says it). `look` = how it stands on the shelf /
 *  the counter (goods.js). Never coins. */
export const GOODS = {
    coffee:   { icon: "☕", name: "Coffee to go", price: 5, perk: "coffee", does: "☕ walks + runs 15% faster for 8 min", look: "cup" },
    bamba:    { icon: "🥜", name: "Family-size Bamba", price: 9, perk: "fed", mins: 20, does: "🍽️ Fed for 20 min — a lost heart comes back every minute", look: "bag" },
    hoodie:   { icon: "🧥", name: "No-Questions Hoodie", price: 18, perk: "lowkey", does: "🕶️ low profile for 20 min — cops notice her slower", look: "hoodie" },
    finale:   { icon: "🎇", name: "The Grand Finale (10)", price: 150, missiles: 10, does: "🚀 +10 'fireworks' (missiles) — 50 less than ten singles", look: "crate" },
    slice:    { icon: "🍕", name: "A slice", price: 6, heal: true, does: "❤️ +1 heart (one snack each time you play)", look: "slice" },
    knots:    { icon: "🧄", name: "Garlic knots", price: 8, perk: "fed", mins: 30, does: "🍽️ Fed for 30 min — a lost heart comes back every minute", look: "knots" },
    pie:      { icon: "🥧", name: "Mendy's Everything Pie", price: 14, perk: "fed", mins: 75, does: "🍽️ Fed for 75 min (it's a WHOLE pie)", look: "pie" },
    rugelach: { icon: "🥐", name: "A rugelach", price: 4, heal: true, does: "❤️ +1 heart (one snack each time you play)", look: "rugelach" },
    babka:    { icon: "🍫", name: "Chocolate babka", price: 10, perk: "fed", mins: 40, does: "🍽️ Fed for 40 min — a lost heart comes back every minute", look: "babka" },
    challah:  { icon: "🍞", name: "The Giant Challah", price: 12, perk: "fed", mins: 75, does: "🍽️ Fed for 75 min (it's the size of a toddler)", look: "challah" },
    // (🍊 Kumquat's flagship store at the campus — features/campus/accessories.js; agreed with ci/freedom for 🤏 Pocket it)
    kqbuds:    { icon: "🎧", name: "Kumquat Buds", price: 22, perk: "charm", mins: 15, does: "😎 10% off in shops for 15 min — you look like you know a guy", look: "bag" },
    kqlanyard: { icon: "🪪", name: "A Kumquat lanyard", price: 12, perk: "lowkey", mins: 20, does: "🕶️ low profile for 20 min — you look like staff", look: "bag" },
    kqmug:     { icon: "☕", name: "The Keynote Mug", price: 16, perk: "coffee", mins: 30, does: "☕ walks + runs 15% faster for 30 min", look: "cup" },
};
/** What the garage catalogue's items DO, in plain words (the card's second line). */
export const ITEM_DOES = {
    pepper: "🌶️ +1 pepper spray — zaps an animal (or a person) off the road",
    shield: "🛡️ +1 shield — pops instead of her: one crash absorbed",
    distracted: "📱 unlocks Distracted Mode for good — reversed steering, 2× score (solo)",
    missile: "🚀 +1 missile — blasts the car right ahead",
    megapack: "🚀 +5 missiles — 16 each instead of 20",
};
/** What each place sells (garage ITEMS ids + GOODS ids), in tile order; `rare` = the weekly rare good (on KIT.rare.days a
 *  week, KIT.rare.max a day, then SOLD OUT); `special` = the goods the daily special is picked from. */
export const STOCK = {
    makolet: { goods: ["pepper", "shield", "distracted", "coffee"], rare: "bamba", special: ["pepper", "shield", "coffee"] },
    black:   { goods: ["missile", "megapack", "pepper", "hoodie"], rare: "finale", special: ["missile", "megapack", "hoodie"] },
    pizza:   { goods: ["slice", "knots", "coffee"], rare: "pie", special: ["slice", "knots", "coffee"] },
    bakery:  { goods: ["rugelach", "babka", "coffee"], rare: "challah", special: ["rugelach", "babka", "coffee"] },
    kumquat: { goods: ["kqbuds", "kqlanyard", "coffee"], rare: "kqmug", special: ["kqbuds", "kqlanyard"] },
};
export const KIT = {
    special: { pcts: [20, 25, 30], max: 3 },          // today's special: % off, this many a day at that price (then the usual price)
    rare: { days: 2, max: 1 },                       // the weekly rare good: on 2 days a week, 1 a day, then SOLD OUT
    punch: { n: 6, cap: 30 },                        // 5 paid buys → the 6th free (a good costing ≤ cap)
    // opening hours (storefronts/hours.js format: "D-D h-h"; 0 = Sun): round the clock — closed only on Shabbos / Yom Tov (the
    // calendar the party shares, hours.js › holyNow). A weekday / night closing shut shops mid-test (the fast clock, unpinned pages)
    hours: {
        makolet: { all: "0-6 0-24" },
        black: { all: "0-6 0-24" },
        pizza: { all: "0-6 0-24" },
        bakery: { all: "0-6 0-24" },
        kumquat: { all: "0-6 0-24" },
        // (these five had no hours, so they stood open on Shabbos next to a pizza shop that was shut)
        bank: { all: "0-6 0-24" },
        realty: { all: "0-6 0-24" },
        dealer: { all: "0-6 0-24" },
        bling: { all: "0-6 0-24" },
        clothes: { all: "0-6 0-24" },
        lanes: { all: "0-6 0-24" },
        careers: { all: "0-6 0-24" },       // (a job's own shopfront: the herring shop, the Shmooze, the Kvell Method)
    },
    // what she says at a door that's shut
    shut: ["Closed. The chairs are on the tables. The chairs look happy.", "Closed! The sign has the hours. I'll be back. Hungry."],
    shutDry: ["Closed. The lights are off and somebody is having soup.", "Closed! The sign has the hours. I'll be back."],
    keeper: {
        any: {
            enter: ["Come in, come in!", "Welcome!"],
            buy: ["Enjoy!", "Thank you, sweetheart!"],
            free: ["Your card's full — this one's on the house!"],
            poor: ["Not quite enough, motek."],
            special: ["Today's special — look at that price!"],
            nothing: ["Just looking? Looking is free. Today."],
            bye: ["Bye now!"],
            sold: ["All gone today — back tomorrow!"],
        },
        makolet: {
            enter: ["Lulu! Milk's in the back, pepper spray's by the register. Don't mix them up.", "Welcome, welcome! We have everything. Except parking."],
            nothing: ["Nothing? You came in for NOTHING? …Your mother does that too.", "Just looking. Sure. Say hi to your mother."],
            special: ["Today only! Don't tell the makolet across the street. There is no makolet across the street."],
            free: ["Six visits! Punch card's full — this one's on the house. Tell your mother."],
        },
        black: {
            enter: ["*glances both ways* …Step into my office. The office is a van.", "Psst. You again. Good. Repeat customers don't ask questions."],
            nothing: ["Window shopping. At a van. Bold.", "You saw nothing. I sold nothing. Perfect."],
            special: ["Special today. Why? Don't ask why. It's a van."],
            free: ["Loyalty card. Yes, a van has a loyalty card. This one's free. We never met."],
            sold: ["Sold out. Supply chain issues. The supply chain is my cousin."],
        },
        pizza: {
            enter: ["Hi! Take a number! …We don't have numbers. Just stand there.", "Lulu! The usual? You don't have a usual. Pick one!"],
            nothing: ["You stood in line forty minutes for NOTHING? Respect.", "Not hungry? In a PIZZA shop? Okay…"],
            special: ["Special today — don't tell the guy behind you."],
            free: ["Six times! You're a regular! This one's on the house."],
            sold: ["The last one went to a guy with nine kids in a minivan. Tomorrow!"],
        },
        bakery: {
            enter: ["Come in, motek! Close the door, the challahs get cold.", "Lulu! You're too thin. Come, come."],
            nothing: ["Nothing? Not even a rugelach? I'll pretend I didn't see.", "Go, go — tell your Bubbe I said hi."],
            special: ["Today's special — I made too much. Don't tell anyone I made too much."],
            free: ["Six! Your card is full. This one's from me — eat it in good health."],
            sold: ["Gone! Erev-Shabbos people took them ALL. Tomorrow, early!"],
        },
    },
};

// ── ci/freedom (golden rule 14): 🤏 POCKET IT — taking a good off the table (lift.js). The keeper is how alert he is (`watch`
//    0–1, the chance he sees it); every lift he saw or didn't makes him more alert, the days calm him down. Never coins: the
//    good itself, or a chase + SHOPLIFTING in court. Seen → she OWES the shop (the good's price) and he won't sell to her
//    until she settles it (golden rule 13: he SAYS so, and "💸 Pay for it" is on his card). ──
export const LIFT = {
    watch: { makolet: 0.4, black: 0.55, pizza: 0.45, bakery: 0.5, kumquat: 0.8, any: 0.45 },   // how alert each keeper starts
    min: 0.35, max: 0.95,                     // never a sure thing either way (a lift is a risk, never a free source)
    after: 0.25, seenAfter: 0.15,             // + after one she got away with / one he saw
    calm: 0.08,                               // − a played day
    lowkey: 0.15,                             // 🕶️ the No-Questions Hoodie / the aviators (perks "lowkey"): he looks right past her
    copFrom: 20,                              // the cop on the beat comes from this far down the street
    charge: "SHOPLIFTING",
    her: ["*whistles*", "*very interested in the sky*", "…Nice weather."],
    seen: {
        any: ["HEY! That's not FREE!", "I SAW that! Officer! OFFICER!"],
        makolet: ["HEY! Put that — I KNOW YOUR MOTHER! OFFICER!", "In MY makolet?! OFFICER! The girl with the pocket!"],
        black: ["Oh, you're stealing from a VAN? From ME? …OFFICER! — I can't believe I'm saying officer."],
        pizza: ["HEY! Slices are PAID for! Mendy — call the cop on the corner!"],
        bakery: ["Gonif! GONIF! A rugelach thief! Somebody call the police!"],
    },
    noticed: {     // he notices once she's walked off (he didn't see her take it)
        any: ["…Wasn't there something right here?"],
        makolet: ["…Wait. Wasn't there a {name} on the table? …Zissy, did you move the {name}?"],
        black: ["…I had a {name}. I'm SURE I had a {name}. Somebody stole from the stolen-goods van. Unbelievable."],
        pizza: ["…Where did the {name} go? Mendy, did you eat it AGAIN?"],
        bakery: ["…I'm one {name} short. I counted. I ALWAYS count."],
    },
    owes: {        // she walks up while she owes him
        any: ["YOU. Pay for the {name} first. Then we talk."],
        makolet: ["YOU. The {name}. {price} coins. Then we talk. Your mother will hear about this.", "Pay for the {name} first, gonif. Then you can buy things like a person."],
        black: ["You owe me for a {name}. A van has a memory. Pay up, then we're friends again."],
    },
    settled: ["Okay. Paid. We're good. …I'm still watching you.", "Settled. And the punch card? Torn up. Start again, like a person."],
    // (inside a room it's played: liftplay.js. first / look / away: s till he turns away, that he looks, that he's turned; turn: × the odds
    //  on his first, second, third turn: about 1 on average, so waiting is worth something and hurrying costs)
    play: { first: 1.3, look: [1.5, 2.3], away: 1.7, turn: [1.1, 0.95, 0.85], wait: "Wait. Eyes on you.", now: "Now. Pocket it", leave: "LEAVE IT", busy: ["…hm hm hm…", "Where did I put the…", "*checks the back*"], left: ["…No. I'm better than this. Today.", "*puts her hand back in her own pocket*"] },
    // (inside a room: he stands between her and the door)
    room: {
        ask: "The {name}? {price} coins. Pay for it, put it back, or I call the police. Your choice, gonif.",
        pay: "💸 Pay for it · {price}", back: "↩️ Put it back", run: "🏃 Run for it",
        paid: ["Paid. Good. …Next time, pay FIRST. Like a person.", "See? Paying. It's not so hard. I'm still watching you."],
        putBack: ["Back on the counter. Good girl. I'm telling your mother anyway.", "Put it back. Thank you. Now buy something, or go."],
        ran: ["HEY! OFFICER! THE GIRL WITH THE —!", "GONIF! Somebody stop her!"],
    },
    gotAway: "Got away with the {name}! 🤏",
    pay: "💸 Pay for the {name} · {price}",
    btn: "🤏 Pocket it",
};
