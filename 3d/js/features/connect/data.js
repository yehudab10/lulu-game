// features/connect/data.js — 🤝 THE CONNECTIONS, as data (ci/connected; the owner 2026-12-06: "make the whole game feel more
// connected … not for the sake of connecting but in a way that makes sense"). The model is the casino host comping a hotel
// suite: (1) it's what that place would REALLY do, (2) it comes from what SHE did, (3) the reward is a real thing (often at
// ANOTHER place), (4) nobody announces a system — a person tells her, and says WHY.
//
// A row: {
//   id, who (a PEOPLE key), where:
//       a room id ("lanes", "bar", …)  → the person in that room says `line` a beat after she walks in (the interiors engine)
//       "text"                          → a 📱 text from `who` (checked every few seconds while she's free)
//       "greet:<place>"                 → the place asks `ctx.connect.greet(place)` itself (one line in its code)
//   person: [ids in the room, first found speaks]   when(c) → bool   line(c) → string (names the CAUSE)
//   effect(c, api) — real + local: api.offer({…}) (ONE waiting at a time: a fee waived / a price / a better opening),
//       api.boost(id) (ctx.perks), api.ping(pin id) (a lead), api.word(id) …; never coins.
//   cap: { days: N } (once in N real days), offer: true (needs the one free offer slot), adult: true (a bet behind the cause)
//   knows: (c) → the one line in 📱 💬 Messages › 🤝 Who knows you }
// `c` (index.js › C): stat(id) · visits(room) · word(id, days) → the last record · coins · wearing(piece) · local() (her home
// town, if she's standing in it) · town · loss() (casino coins lost today) · bet() (all-time casino bets) · lanesBest() ·
// tickets() · hotelGuest() · notoriety() · tkaSuite() · flewBusiness() (features/ilhotel).

import { ROOMS } from "../shops/data.js";      // (the places' real names, per town)

export const PEOPLE = {
    sheldon: { name: "Sheldon", at: "East Midwood Lanes", icon: "🎳", color: "#5D4037" },
    sol: { name: "Sol", at: "the Thirsty Scholar", icon: "🍸", color: "#8E1E3C" },
    desk: { name: "Officer Pomerantz", at: "the precinct desk", icon: "🚓", color: "#1A3A6B" },
    clerk: { name: "The clothes shop", at: "the fitting rooms", icon: "👗", color: "#AD1457" },
    baker: { name: "The bakery", at: "the bakery", icon: "🥖", color: "#8D6E63" },
    ima: { name: "Ima", at: "home", icon: "👩", color: "#C2185B" },
    host: { name: "Lenny", at: "the casino", icon: "🤵", color: "#4A148C" },
    refael: { name: "Uncle Refael", at: "the car lot", icon: "🚗", color: "#E65100" },
    sal: { name: "Sal Mazel", at: "Mazelati of Monsey", icon: "🏎️", color: "#C9A227" },
    realtor: { name: "Mendel Brick", at: "Brick by Brick Realty", icon: "🏘️", color: "#1565C0" },
    sid: { name: "The hotel bar", at: "the TKA Hotel", icon: "🛎️", color: "#B71C1C" },
    lou: { name: "Lou", at: "the plane's lounge", icon: "✈️", color: "#0D47A1" },
    candy: { name: "The candy man", at: "the shul", icon: "🍭", color: "#6A1B9A" },
    pizza: { name: "The pizza shop", at: `${ROOMS.pizza.midwood.name} or ${ROOMS.pizza.lakewood.name}`, icon: "🍕", color: "#D84315" },
    aharoni: { name: "Mr. Aharoni", at: "the King Dovid, Jerusalem", icon: "🛎️", color: "#1F3B6B" },
};

/** Where an offer waits, as a place name a sentence can use ("… waiting for you at <this>"). */
export const PLACE = {
    shopsPizza: `${ROOMS.pizza.midwood.name} or ${ROOMS.pizza.lakewood.name}`, shopsBakery: ROOMS.bakery.midwood.name, bar: "the Thirsty Scholar", police: "the precinct", lanes: "East Midwood Lanes",
    clothesShop: "the clothes shop", hotelLobby: "the TKA Hotel's bar", hotelPlane: "the plane's lounge", sal: "Mazelati of Monsey",
    ilLobby: "the King Dovid", coach: "the Mazel Trails coach",
};

/** Tune here. */
export const TUNE = {
    tick: 3,               // s between checks for a text row
    sayAfter: 1.2,         // s after she walks into a room before the person speaks (the room's title card goes first)
    sayNear: 4.2,          // m: …once she is this close to them (index.js › whenNear)
    saySeen: 6,            // s: …and their face is in the picture; this long beside them out of it → they say it anyway
    sayFor: 4.6,           // s the line stays up
    broke: 15,             // coins or less = broke (Ima)
    bigLoss: 300,          // coins lost at the casino in one real day → Lenny's sympathy plate
    bigWin: 500,           // a win this big (a jackpot, a lottery prize) → word gets around
    highRoller: 1500,      // all-time casino bets → the hotel bar knows (= the casino's Bronze Bagel)
    clothesRegular: 4,     // pieces bought → a regular
    clothesPct: 0.15, clothesCap: 40,
    salPct: 0.05,          // Sal opens this much under the sticker
    caterer: 2,            // her shop's catering / standing orders done → the bakery's professional courtesy
    pizzaRegular: 5,       // times in the pizza shop → a regular
    fineMax: 120,          // the biggest fine the desk will let slide
};

const fmt = n => Math.round(n).toLocaleString("en-US");

export const ROWS = [
    // ── 🎳 the lanes: her 200 game is on the wall → the lane + shoes on the house (once a real day) ──
    { id: "lanes200", who: "sheldon", where: "lanes", person: ["sheldon"], cap: { days: 1 }, offer: true,
      when: c => c.lanesBest() >= 200 || c.stat("lanes200") > 0 || c.wearing("lanes_shirt"),
      line: c => c.wearing("lanes_shirt") ? "That shirt! You EARNED that shirt. Bowlers who wear it don't pay for shoes — lane's on the house today."
          : `A ${Math.max(200, c.lanesBest())} game on my wall and you think I'm charging you? Lane and shoes are on the house today.`,
      effect: (c, A) => A.offer({ kind: "waive", where: "lanes", min: 10, max: 20, say: "🎳 on the house — Sheldon", wait: "your next lane, on the house" }),
      knows: c => `you bowled a ${Math.max(200, c.lanesBest())} — your lane's on the house` },

    // ── 🍸 the bar: a night in a cell gets around → Sol stands her a round (😎 charm) ──
    { id: "solBooked", who: "sol", where: "bar", person: ["bartender"], cap: { days: 1 },
      when: c => !!c.word("booked", 3),
      line: () => "Heard they booked you downtown. Rough night. This one's on me — the room drinks to you. (Seltzer. It's seltzer.)",
      effect: (c, A) => A.boost("charm", "Sol"),
      knows: () => "heard about your night in a cell — stood you a round" },

    // ── 🚓 the precinct: every camera ticket paid → the desk lets one small fine slide ──
    { id: "deskPaid", who: "desk", where: "police", person: ["deskcop"], cap: { days: 7 }, offer: true,
      when: c => { const T = c.tickets(); return T.some(t => t.stage === "paid") && !T.some(t => t.owed > 0); },
      line: c => `Lulu. Paid every camera ticket you ever got — on time. Do you know how rare that is? The next small fine, I didn't see.`,
      effect: (c, A) => A.offer({ kind: "waive", where: "police", max: TUNE.fineMax, say: "🚓 No fine. Officer Pomerantz didn't see it", wait: "your next small fine is free" }),
      knows: () => "you pay your tickets — lets a small one slide" },

    // ── 👗 the clothes shop: a regular gets the regulars' price ──
    { id: "clothesRegular", who: "clerk", where: "clothesShop", person: ["clerk"], cap: { days: 1 }, offer: true,
      when: c => c.stat("clothesBought") >= TUNE.clothesRegular,
      line: c => `My best customer! ${c.stat("clothesBought")} pieces from us and counting. Anything today: ${Math.round(TUNE.clothesPct * 100)} % off, regulars' price.`,
      effect: (c, A) => A.offer({ kind: "off", where: "clothesShop", pct: TUNE.clothesPct, cap: TUNE.clothesCap, say: "👗 the regulars' price", wait: `${Math.round(TUNE.clothesPct * 100)} % off one buy` }),
      knows: c => `${c.stat("clothesBought")} pieces bought — you get the regulars' price` },

    // ── 🥖 the bakery: she caters out of her own shop → professional courtesy, a box (🍽️ fed) ──
    { id: "bakerCaterer", who: "baker", where: "shopsBakery", person: ["server"], cap: { days: 1 },
      when: c => c.stat("shopOrders") >= TUNE.caterer,
      line: () => "You're the one doing the kiddushes and the yeshiva lunches out of your own shop? Professional courtesy — take a box. Don't tell my customers.",
      effect: (c, A) => A.boost("fed", "the bakery"),
      knows: () => "a fellow caterer — sends you off with a box" },

    // ── 🍕 the pizza shop: a regular eats first ──
    { id: "pizzaRegular", who: "pizza", where: "shopsPizza", person: ["server"], cap: { days: 1 },
      when: c => c.visits("shopsPizza") >= TUNE.pizzaRegular,
      line: c => `Visit number ${c.visits("shopsPizza")}! Regulars don't wait in this line. The usual's coming out — sit.`,
      effect: (c, A) => A.boost("fed", "the pizza shop"),
      knows: c => `you've been in ${c.visits("shopsPizza")} times — "the usual?"` },

    // ── 👩 Ima: she's broke → a sandwich (🍽️ fed). An Ima would. ──
    { id: "imaBroke", who: "ima", where: "text", cap: { days: 1 },
      when: c => c.coins() <= TUNE.broke && c.played() > 120,
      line: c => `A mother hears it in how you drive: ${c.coins()} coins? I'm not asking. There's a sandwich in your bag. Eat it. 🥪`,
      effect: (c, A) => A.boost("fed", "Ima"),
      knows: () => "knows when you're broke. Always." },

    // ── 🎭 the theater (features/broadway): Ima heard she went; Sol heard she was ON it ──
    { id: "imaTheater", who: "ima", where: "text", cap: { days: 9999 },
      when: c => c.stat("showsSeen") >= 1 && c.stat("onStage") < 1,
      line: () => "You were at the THEATER? Without a sweater? Mrs. Glick saw you. She says the radiator was the best one in it.",
      effect: () => {}, knows: () => "heard you go to the theater now. She's telling people." },
    { id: "solStage", who: "sol", where: "bar", person: ["bartender"], cap: { days: 9999 },
      when: c => c.stat("onStage") >= 1,
      line: () => "You're the one they pulled up on the stage at the Schmaltz! My wife saw it. She says you kick like somebody getting out of a car.",
      effect: (c, A) => A.boost("fed", "Sol"), knows: () => "saw you on stage. Well, his wife did." },

    { id: "imaStar", who: "ima", where: "text", cap: { days: 9999 },
      when: c => c.stat("onStage") >= 6,
      line: () => "Mrs. Glick's nephew paid SIXTY coins to see you be a radiator. I see you for free and you don't call. There's food in your bag.",
      effect: (c, A) => A.boost("fed", "Ima"), knows: () => "tells everybody her daughter's on Broadway. She says it like a diagnosis." },
    { id: "solShow", who: "sol", where: "bar", person: ["bartender"], cap: { days: 9999 },
      when: c => c.stat("ownShows") >= 1,
      line: () => "You put on a SHOW? With your own money? Sit. Eat. People who do that don't get to eat again for a while.",
      effect: (c, A) => A.boost("fed", "Sol"), knows: () => "knows you put your own money in a show. He's worried." },

    // ── 🤵 Lenny: a big losing day → the host's sympathy plate at the buffet (🍽️ fed — food, never coins) ──
    { id: "hostLoss", who: "host", where: "text", cap: { days: 1 }, adult: true,
      when: c => c.loss() >= TUNE.bigLoss,
      line: c => `Saw your night on the floor — ${fmt(c.loss())} down. It happens to the best. The buffet put a plate aside for you, on me. 🍽️`,
      effect: (c, A) => A.boost("fed", "Lenny"),
      knows: () => "watched you lose big — fed you instead" },

    // ── 🏘️ the realtor: a big win gets around → he texts the listing board (a lead) ──
    { id: "realtorWin", who: "realtor", where: "text", cap: { days: 7 }, adult: true,
      when: c => !!c.word("bigwin", 2),
      line: c => `Mendel Brick here. Word is you hit ${fmt(c.word("bigwin", 2).win)} 💰. A girl with that kind of money shouldn't live with her mother. Today's listings are on my board — I put us on your Map. 🏘️`,
      effect: (c, A) => A.ping("midwood:realty"),
      knows: () => "heard about your big win — wants you in a house" },

    // ── 🏎️ Sal Mazel: a big win gets around → his haggle opens under the sticker ──
    { id: "salWin", who: "sal", where: "text", cap: { days: 7 }, adult: true, offer: true,
      when: c => !!c.word("bigwin", 2),
      line: c => `Sal Mazel. My cousin deals blackjack — I hear you're a WINNER. Come by Mazelati: for winners I don't start at the price on the car. I start ${Math.round(TUNE.salPct * 100)} % lower, before you open your mouth.`,
      effect: (c, A) => A.offer({ kind: "open", where: "sal", pct: TUNE.salPct, days: 7, say: "Like I texted: for a winner, I start lower than the price on the car.", wait: `he starts ${Math.round(TUNE.salPct * 100)} % below the price on the car` }),
      knows: () => "heard you're a winner. He starts lower for you" },

    // ── 🚗 Uncle Refael: she wrecked (or drove off in) his last test car → no test drive today ──
    { id: "refaelWreck", who: "refael", where: "greet:refael", cap: { days: 1 },
      when: c => !!c.word("testwreck", 1),
      line: c => c.word("testwreck", 1).why === "stolen" ? "You. The one who 'test drove' my car into a police report. Today you look with your eyes. Buy, sure — test, never. Today."
          : c.word("testwreck", 1).why === "left" ? "You drove my test car out of TOWN. Yossi found it at a light. Today you look with your eyes. Buy, sure — test, no."
          : "The last car I let you test came back in PIECES. Today, no test drives. Look all you want. Buy, I'm not crazy.",
      effect: (c, A) => A.refuse("testdrive"),
      knows: () => "you wrecked a test car — no test drives that day" },

    // ── 🛎️ the hotel bar: the casino next door calls her a high roller → her first drink's on the house ──
    { id: "hotelRoller", who: "sid", where: "hotelLobby", person: ["sid"], cap: { days: 1 }, adult: true, offer: true,
      when: c => c.bet() >= TUNE.highRoller,
      line: c => `Lenny from the casino called over — says you're one of his. Whirled Rewards get the first one on the house.`,
      effect: (c, A) => A.offer({ kind: "waive", where: "hotelLobby", max: 60, say: "🛎️ on the house — Lenny called ahead", wait: "a drink at the bar, on the house" }),
      knows: () => "the casino called ahead — first drink's on the house" },

    // ── ✈️ the plane's lounge: a hotel guest's first egg cream goes on the room… which the hotel forgets to bill ──
    { id: "louGuest", who: "lou", where: "hotelPlane", person: ["lou"], cap: { days: 1 }, offer: true,
      when: c => c.hotelGuest(),
      line: () => "Room key? A guest! Then the first egg cream's on the house — it says so on a napkin somewhere.",
      effect: (c, A) => A.offer({ kind: "waive", where: "hotelPlane", max: 40, say: "✈️ on the house — hotel guests", wait: "an egg cream, on the house" }),
      knows: () => "a hotel guest — the first egg cream's free" },

    // ── 🍭 the shul: she owns a home in this town → a neighbour now (a line only — nothing holy is a reward) ──
    { id: "candyLocal", who: "candy", where: "shul", person: ["candy"], cap: { days: 3 },
      when: c => !!c.local(),
      line: () => "Wait — you BOUGHT on this block? Then you're a neighbor. Neighbors get a seat by the window and the good gossip.",
      effect: () => { },
      knows: () => "you're a neighbor now — the window seat" },

    // ── 🛎️ the King Dovid (features/ilhotel): word travels between grand hotels — a TKA suite guest, or a business-class
    //    flyer, gets the suite at the room's price at the desk (ilhotel's desk takes the offer: `take("ilLobby")`) ──
    { id: "ilSuiteGuest", who: "aharoni", where: "ilLobby", person: ["desk"], cap: { days: 3 }, offer: true,
      when: c => c.tkaSuite(),
      line: () => "The TKA's suite, in New York? They called. Grand hotels talk, motek. Tonight: the suite, at the room's price.",
      effect: (c, A) => A.offer({ kind: "open", where: "ilLobby", place: "kingdovid", days: 3, say: "🛎️ the TKA put in a word", wait: "the King Dovid's suite at the room's price" }),
      knows: () => "the TKA's suite guest — the suite at the room's price" },
    { id: "ilBusiness", who: "aharoni", where: "ilLobby", person: ["doorman", "desk"], cap: { days: 3 }, offer: true,
      when: c => c.flewBusiness() && !c.tkaSuite(),
      line: () => "Business class! The doorman saw the tag on the suitcase. He tells me everything. The suite — at the room's price.",
      effect: (c, A) => A.offer({ kind: "open", where: "ilLobby", place: "kingdovid", days: 3, say: "🛎️ a business-class tag", wait: "the King Dovid's suite at the room's price" }),
      knows: () => "flew business — the doorman noticed the tag" },

    // ── 🗣️ THE TALK OF THE TOWN, WITH TEETH (ci/polish-connect): what she did elsewhere (tales.js, `c.tale(id)` while it is news)
    //    opens something, waives something, or shuts something. Once a piece of news (cap: longer than any tale is fresh) ──
    { id: "heroClothes", who: "clerk", where: "clothesShop", person: ["clerk"], cap: { days: 14 }, offer: true,
      when: c => !!(c.tale("foil") || c.tale("snatcher") || c.tale("billboard")),
      line: c => c.tale("billboard") ? "The girl from the big screen, in MY shop! Stand near the window. Whatever you pick today, a little less. For the window."
          : "You're the one who stopped that thief! My register thanks you. Pick something. I'm taking a little off, don't argue.",
      effect: (c, A) => A.offer({ kind: "off", where: "clothesShop", pct: TUNE.clothesPct, cap: TUNE.clothesCap, say: "👗 a little less, for you", wait: `${Math.round(TUNE.clothesPct * 100)} % off one buy` }),
      knows: () => "heard what you did, and took a little off" },
    { id: "deskHero", who: "desk", where: "police", person: ["deskcop"], cap: { days: 14 }, offer: true,
      when: c => !!(c.tale("foil") || c.tale("snatcher")),
      line: () => "You caught him on foot. In a skirt. My guys were in a CAR. The next small fine with your name on it fell behind the radiator.",
      effect: (c, A) => A.offer({ kind: "waive", where: "police", max: TUNE.fineMax, say: "🚓 it fell behind the radiator", wait: "one small fine, behind the radiator" }),
      knows: () => "you caught a thief for them: one small fine is lost for good" },
    { id: "starSlice", who: "pizza", where: "shopsPizza", person: ["server"], cap: { days: 14 }, offer: true,
      when: c => !!(c.tale("film") || c.tale("shopOpen", 14)),
      line: c => c.tale("film") ? "It's HER! From the Dent! Third row of the crowd, a natural! A movie star doesn't pay for a slice. Sign the napkin."
          : "You opened a store on the avenue! Neighbors in business don't pay for the first slice. The second, full price. That's business.",
      effect: (c, A) => A.offer({ kind: "waive", where: "shopsPizza", max: 20, say: "🍕 on the house", wait: "a slice, on the house" }),
      knows: c => (c.tale("film") ? "saw your movie. Twice" : "you're neighbors in business now") },
    { id: "goatSlice", who: "pizza", where: "shopsPizza", person: ["server"], cap: { days: 14 },
      when: c => !!c.tale("goatHome"),
      line: () => "You caught the goat that ate my specials board! Sit. Eat. Today's special is whatever it left us.",
      effect: (c, A) => A.boost("fed", "the pizza shop"), knows: () => "you caught the goat that ate the menu" },
    { id: "cellarRound", who: "sol", where: "bar", person: ["bartender"], cap: { days: 14 }, offer: true,
      when: c => !!c.tale("comedyKill"),
      line: () => "They LAUGHED at the Cellar, I hear. In a basement! Comics drink free in here. Once. Don't do the one about bartenders.",
      effect: (c, A) => A.offer({ kind: "waive", where: "bar", max: 30, say: "🍸 on Sol: comics drink free, once", wait: "a drink, on Sol" }),
      knows: () => "heard you were funny. He'll decide for himself" },
    { id: "mayorLane", who: "sheldon", where: "lanes", person: ["sheldon"], cap: { days: 14 }, offer: true,
      when: c => !!c.tale("election", 14),
      line: () => "Your HONOR. The lane's on the house. The shoes also. Please don't inspect the shoes.",
      effect: (c, A) => A.offer({ kind: "waive", where: "lanes", min: 10, max: 20, say: "🎳 on the house, Your Honor", wait: "your next lane, on the house" }),
      knows: () => "the mayor bowls here. He had it framed" },
    { id: "houseBox", who: "baker", where: "shopsBakery", person: ["server"], cap: { days: 14 },
      when: c => !!c.tale("house", 14),
      line: () => "You bought a HOUSE! You can't walk into a new house with empty hands. Here. Eat one now, so the box closes.",
      effect: (c, A) => A.boost("fed", "the bakery"), knows: () => "sent you off with something for the new house" },
    { id: "bellDrink", who: "sid", where: "hotelLobby", person: ["sid"], cap: { days: 14 }, offer: true,
      when: c => !!(c.tale("bell", 14) || c.tale("penthouse", 14) || c.tale("chair", 14)),
      line: c => c.tale("bell", 14) ? "I saw you ring the bell on that TV right there. The first one's on the hotel. If the share goes down, the second one is also."
          : "Somebody important, they told me at the desk. I said, that's LULU. The first one's on the hotel.",
      effect: (c, A) => A.offer({ kind: "waive", where: "hotelLobby", max: 60, say: "🛎️ the first one's on the hotel", wait: "a drink at the bar, on the hotel" }),
      knows: () => "saw you on the lobby TV: the first one's on the hotel" },
    { id: "refaelWanted", who: "refael", where: "greet:refael", cap: { days: 5 },
      when: c => c.wanted(),
      line: () => "I know this face. From the BOARD. At the precinct. For a customer on the board I have cars. Test drives I don't have.",
      effect: (c, A) => A.refuse("testdrive"), knows: () => "saw your picture on the precinct's board" },
    { id: "refaelNews", who: "refael", where: "greet:refael", cap: { days: 5 },
      when: c => !!(c.tale("escaped", 1) || c.tale("jailbreak", 2) || c.tale("bust", 2)),
      line: () => "I saw you on the news. From ABOVE. With the six police cars. Buy, please, gladly. A test drive? Today, no.",
      effect: (c, A) => A.refuse("testdrive"), knows: () => "saw the chase on the news: no test drives that day" },
];
