// features/purpose/data.js — every number + line of 🧭 PURPOSE (ci/purpose; the owner, 2026-12-07: "a player doesn't have
// much reason to say go shopping at the moment or to fly to israel"; plan + audit: 3d/docs/next/ci-purpose.md). Tune here.
//
// Stage 1 — WHAT SHE OWNS DOES SOMETHING: her outfit has a LOOK (dressy points + a style) that people read, that opens a
// few fancy doors, and that hides her from the cops when she changes it unseen; her own kitchen cooks the best food in the
// game from groceries; a car's seats + trunk are said where she buys it and matter for the groceries she can carry home.
// NOTHING here pays coins (golden rule 5): groceries are a sink; a look changes words, doors and the law — never a price.

/** THE SWITCHES, one per stage. `?purpose=1` / `0` forces every stage for a page; a test page only with
 *  `&enable=…purpose…`. A stage lands OFF and goes ON after the pictures + CI (s1 + s2: ON 2026-12-07; s2c = stage 2c, the asks: ON 2026-12-08; s3 = stage 3,
 *  Israel — landed a sub-step at a time: 3a the suitcase + 3b the goods ON 2026-12-14). */
export const SWITCH = { s1: true, s2: true, s2c: true, s3: true, s3c: true, s3d: true, s3e: true };          // (s3c = stage 3c, the gifts by hand: ON 2026-12-14)

// ── 👗 THE LOOK ────────────────────────────────────────────────────────────
/** A piece's style by the shop it comes from (a piece may override in DRESS below with { s }). */
export const STYLE_OF_SHOP = { own: "plain", midwood: "japy", lakewood: "yeshivish", jfk: "luxury", prize: "sporty" };
export const STYLE_NAME = { plain: "Everyday", japy: "Avenue J", yeshivish: "Lakewood classic", luxury: "Maison de Gelt", sporty: "Sporty" };
/** Dressy points per piece (0 = casual, 3 = couture). Anything not listed: 1 (own pieces 0). `kill`: no outfit with it
 *  counts as dressed up, whatever else she has on (dad sneakers, a latte prop, a bowling shirt, a housecoat). */
export const DRESS = {
    mw_coffee: { p: 0, kill: true }, mw_headband: 1, mw_flats: 1, mw_shades: 1, mw_turtle: 1, mw_sweater: 1, mw_tennis: 1,
    mw_satin: 2, mw_sneakers: { p: 0, kill: true }, mw_itbag: 2, mw_puffer: 1, mw_camel: 2,
    lk_tights: 1, lk_nude: 1, lk_blouse: 1, lk_blue: 1, lk_navy: 1, lk_black: 1, lk_cardigan: 1, lk_shoes: 1, lk_pearls: 2,
    lk_pocketbook: 1, lk_robe: { p: 0, kill: true }, lk_coat: 2,
    jfk_slippers: 3, jfk_tights: 3, jfk_silk: 3, jfk_shades: 3, jfk_midi: 3, jfk_wrap: 3, jfk_trench: 3, jfk_bag: 3,
    lanes_shirt: { p: 0, kill: true },
};
/** The levels, low → high: `at` dressy points (and no `kill` piece for the dressed ones). `lux`: Maison de Gelt pieces. */
export const LEVELS = [
    { id: "everyday", at: 0, name: "Everyday", stars: 0 },
    { id: "simcha", at: 5, name: "Dressed up", stars: 1 },          // ready for a simcha, a date, the King Dovid's lounge
    { id: "luxury", at: 9, lux: 2, name: "Dressed like money", stars: 2 },   // ≥ 9 points AND ≥ 2 Maison de Gelt pieces
];
/** A look "of the town": ≥ this many pieces of the town's own shop. */
export const LOCAL_LOOK = { n: 2, town: { midwood: "japy", lakewood: "yeshivish" } };

/** 🥸 A change of clothes, unseen, while the cops still know her face: law's changeLook (a fugitive: clearHeat). She has
 *  to have walked in with nobody right behind her (m) — the same rule as her home's hide-out. */
export const DISGUISE = { close: 7, window: 120 };   // window: s from walking in to changing (the room visit)

// ── 🍲 THE KITCHEN ─────────────────────────────────────────────────────────
/** 🛒 Groceries (Glatt Mahal's end-cap counter): one bag = `servings` meals at her own stove. What she can take home in one
 *  visit: her hands (on foot / no car of hers parked near) or the car's trunk. `bags` she keeps at home at most. */
export const GROCERIES = { price: 24, servings: 3, hands: 1, near: 60, keep: 6 };
/** Bags a car's trunk takes, by the same rows playershops reads (first match on marque / skin / name wins). */
export const TRUNK = [
    [/minivan|schlepper|wagon/i, 4],
    [/mazelati|coupe|spider|roadster/i, 1],
    [/tushla/i, 2],
    [/^(red|ninja)\b/i, 1],          // (Racing Red, Black Ninja: sporty — a trunk for a gym bag)
    [/^gold\b/i, 3],                  // (Golden Lux: a big old sedan)
];
export const TRUNK_DEFAULT = 2;
/** Seats (said on a car's card; stage 2's simcha drive uses them). */
export const SEATS = [
    [/minivan|schlepper/i, 7],
    [/mazelati|coupe|spider|roadster/i, 2],
    [/tushla/i, 5],
    [/^(red|ninja)\b/i, 2],
];
export const SEATS_DEFAULT = 4;

/** The boost only a home of hers makes (perks engine — perks/data.js › BOOSTS.homecooked). */
export const COOK = { mins: 180, heals: 3, every: 60 };

// ── 📅 STAGE 2a: THE WEEK ─────────────────────────────────────────────────
/** The errand Ima names by weekday (0 = Sunday): ids of day's errands (market's "glattmahal", day's own "town", ours). */
export const WEEK = {
    byDay: { 0: "town", 4: "glattmahal", 5: "purposeFriday" },
    friday: { id: "purposeFriday", flowers: "FLOWERS BY FRIDAY" },     // (storefronts' sign name: Avenue M, open Wed–Fri)
};
/** 📍 The needs layer on the 📱 Map (the phone store's 7 Pro and up — ctx.phonestore.can("needs")); glow: the Max's radar
 *  lights within this many m of a place on her list. */
export const NEEDS = { glow: 35 };

// ── 🎉 STAGE 2b: A SIMCHA A REAL WEEK ─────────────────────────────────────
/** The family simchas, in turn by calendar week. hostKey: the person model. */
export const SIMCHA = {
    kinds: [
        { id: "barmitzvah", title: "SHLOIMY'S BAR MITZVAH", marquee: "SHLOIMY'S BAR MITZVAH 🎉", banner: "SHLOIMY IS 13!", tag: "the hat is two sizes too big",
            host: "Cousin Shloimy", hostKey: "npcKid", hostColors: { Top: "#212121", Bottom: "#212121", Hair: "#5D4037" },
            noGift: ["You CAME! Lulu came! Mendy said you wouldn't come. MENDY.", "My speech was eleven minutes. Nobody fell asleep. Okay, Zaidy. Zaidy fell asleep."] },
        { id: "vort", title: "RIVKY & DOVI'S VORT", marquee: "RIVKY & DOVI · MAZEL TOV 💍", banner: "RIVKY & DOVI", tag: "she said yes in four minutes",
            host: "Cousin Rivky", hostKey: "npcWoman", hostColors: { Top: "#F8BBD0", Bottom: "#4A148C", Hair: "#4E342E" },
            noGift: ["LULU! You came! Did you see him? Isn't he TALL? He's so tall.", "Four dates. FOUR. Ima says that's \"very efficient\"."] },
    ],
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Shabbos"],
    /** A gift = something from a shop in town that week: bakery goods (shops:good ids) + storefronts' sign names. */
    gifts: { babka: "a babka", challah: "a giant challah", rugelach: "rugelach", "FLOWERS BY FRIDAY": "flowers", "RUGELACH RUSH": "a bag of rugelach" },
};

// ── 🧳 STAGE 3a: THE SUITCASE ─────────────────────────────────────────────
/** How many things it holds is caserules.js › CASE_SIZE (economy 4 · business 8). Here: where it is in each room.
 *  bit: her room pose bit "wheeling a suitcase" (together/rooms.js › ROOM_BITS) · follow: where it rolls behind her
 *  (side / back in m, the lean, her arm) · jfk: the bag drop by TKA's island (from the island's centre) + where a lost one
 *  waits · tlv: Ben Gurion's carousel, where she stands to grab, the desk's bag drop · beds: the ✋ ids of the beds she
 *  sleeps in abroad (it lies open beside one) · homes: the rooms it's unpacked in. */
export const CASE = {
    bit: 0x2000,
    follow: { side: 0.3, rest: 0.18, back: 0.78, tilt: 0.62, arm: 0.75, armOut: -0.12 },
    jfk: { dx: -2.15, dz: 0.5, len: 1.5, lost: { x: 2.1, z: 0.75 } },
    tlv: { car: { x: -0.63, z: 2.75, len: 0.9, r: 0.62 }, grab: { x: -2.16, z: -0.7 }, drop: { x: 7.15, z: -3.3, len: 1.0 } },
    beds: ["ilBed", "ilBunk", "ilCouchBed", "semBunk"],
    homes: ["luluHome", "realestateHouse"],
    /** Ima's house: her shelf on the back wall of Lulu's room, between the desk and the bookcase; the suitcase in front of it. */
    luluHome: { shelf: { x: 7.66, z: -2.5 }, at: { x: 7.45, z: -1.3 }, hot: { x: 6.75, z: -0.9 }, stand: { x: 8.3, z: -1.55 } },
};

// ── 🛍️ STAGE 3b: ONLY IN ISRAEL ───────────────────────────────────────────
/** The goods sold only there (shop-kit rows are made from these in goods.js): the card's emoji (the drawn set swaps it),
 *  ic = its drawn icon in 📱, price (a sink — nothing here is ever sold back), look = the pack as a model (unit ≈ 1 tall). */
export const IL_GOODS = {
    il_bomba:    { icon: "🥜", ic: "chips", name: "Bomba (peanut puffs)", price: 9, look: { kind: "bag", w: 0.72, h: 1.0, d: 0.2, color: "#FFD43B", crimp: "#1565C0" } },
    il_bombaRed: { icon: "🍫", ic: "brownie", name: "Bomba Red (the chocolate one)", price: 11, look: { kind: "bag", w: 0.72, h: 1.0, d: 0.2, color: "#D32F2F", crimp: "#5D2A0C" } },
    il_shoko:    { icon: "🧃", ic: "cup", name: "Shoko in a bag", price: 7, look: { kind: "bag", w: 0.62, h: 0.9, d: 0.16, color: "#FFFFFF", crimp: "#4E7BD9" } },
    il_coffee:   { icon: "☕", ic: "coffee", name: "Botz coffee with hel", price: 18, look: { kind: "brick", w: 0.56, h: 0.9, d: 0.3, color: "#1E1A17", shiny: true } },
    il_zaatar:   { icon: "🛍️", ic: "bag", name: "Za'atar, the kilo bag", price: 16, look: { kind: "sack", w: 0.64, h: 0.8, d: 0.26, color: "#5C7F2B" } },
    il_halva:    { icon: "🍰", ic: "food", name: "Halva, a whole brick", price: 26, look: { kind: "brick", w: 0.95, h: 0.55, d: 0.34, color: "#EAD6A6" } },
    il_mud:      { icon: "💅", ic: "polish", name: "Dead-ish Sea Mud", price: 34, look: { kind: "jar", w: 0.5, h: 0.8, color: "#1F6F78" } },
};
/** 🏷️ THE IMPORTED SHELF (3c part 2c — imported.js): the spare packs on her shelf at home go, by hand, in a paper tote to
 *  HER OWN shop's "Imported" stand; neighbours come in for them. A pack sells for what she PAID for it (kept on the pack;
 *  0 if unknown) + a markup — and the markup is PROFIT booked through playershops' orders ledger (`bookProfit`: the same
 *  450-a-day cap as her orders). The day's room is 0 → the packs WAIT. While she's out: one pack every `awayMin` real
 *  minutes, settled when she next walks in, against THAT day's room only. */
export const IMPORTED = {
    bag: 8, shelf: 6, at: { x: 0.35, z: 1.3 }, bit: 0x1000,
    markup: price => Math.round(price * 0.6) + 4,
    awayMin: 25, first: 7, gap: [45, 80],
    demo: ["il_bomba", "il_halva", "il_bombaRed"],           // (what a visiting friend's copy shows on it: one bit on the wire, no list)
    buyers: [
        { key: "npcWoman", name: "Mrs. Lerner", colors: { Shirt: "#7E57C2", Skirt: "#37474F", Hair: "#6D4C41" } },
        { key: "npcMan", name: "Mr. Blum", colors: { Top: "#F5F5F5", Bottom: "#263238", Hair: "#424242" } },
        { key: "npcWoman", name: "Mrs. Klein", colors: { Shirt: "#00897B", Skirt: "#4E342E", Hair: "#3E2723" } },
    ],
    T: {
        ask: n => `${n === 1 ? "One thing" : n + " things"} from Israel, just sitting here. My shop could have an IMPORTED shelf. Take ${n === 1 ? "it" : "them"} over?`,
        yes: n => `Bag ${n === 1 ? "it" : "all " + n} for the shop`, no: "They stay here",
        bagged: "Imported. That's what the sign will say. IMPORTED.",
        putLabel: n => `IMPORTED · put out ${n} from your tote`,
        lookLabel: n => (n ? `IMPORTED · ${n} on the stand` : "IMPORTED · empty"),
        placed: ["There. Imported. It even LOOKS imported.", "Straight from the shuk to Avenue J. Via me."],
        waiting: "They'll come. The block talks. Bubbe made sure of that.",
        full: "The block's shopped out for today. Tomorrow they'll want Bomba again. They always do.",
        empty: "Sold out. I need another trip. For BUSINESS reasons.",
        more: "The stand's full. The rest waits in my tote.",
        away: n => (n === 1 ? "One went while I was out. The stand tells no lies." : `${n} went while I was out. The stand tells no lies.`),
        buy: ["The RED Bomba! My grandchildren will think I flew there myself.", "Real halva. From there. I can tell by the weight.", "My sister in Bayit Vegan sends this. You're faster than my sister.", "Imported! On Avenue J! What a country. Both of them."],
        thanks: "Enjoy it! It came in MY suitcase.",
    },
};
/** Where they're sold: Tzvika's stall in the shuk (a vendor row in the shuk's own shape — x along the lane, s the side, the
 *  shuk's board 6 "nuts & seeds"; `full` = what he says when her suitcase is) with a stand of the packs beside him, and two
 *  of them at Tel Aviv's Kiosk 172. */
export const IL_STALL = {
    vendor: { id: "shuk_home", good: "il_bomba", board: 6, x: -88, s: -1, title: "🧳 Tzvika's — For The Suitcase", label: "🧳 TZVIKA'S — FOR THE SUITCASE", key: "npcMan", colors: { Top: "#E53977", Bottom: "#37474F", Hair: "#5D4037" },
        hello: ["For the suitcase! Everything travels! Even the halva — ESPECIALLY the halva!", "You're American. I can tell. You need Bomba for the whole block. I HAVE Bomba for the whole block."],
        buy: ["Wrap it in a sock. Trust me. The sock is the system.", "Your mother will cry. Good crying.", "In America this costs triple and tastes like a box. Go, go."],
        poor: ["No shekels? The smell is free. Don't tell the others."],
        full: ["Motek. Your suitcase is FULL. I'm not a travel agent — but business class holds eight.", "No room! Eat something from it and come back. That's what I would do."] },
    stand: { dx: 0, inset: -0.15 },
    kiosk: ["il_shoko", "il_bombaRed"],
};

// ── 🎁 STAGE 3c: HOME WANTS THEM ──────────────────────────────────────────
/** What a thing off her shelf does when she GIVES it (never coins): Ima → her dinners are a full Fed for `days` real days
 *  (`fedMins` each, instead of perks' short one); Bubbe (at the week's simcha) → she tells the block (one react deed a real
 *  week) and it's the simcha's gift. `like`: what each of them says about a thing ("*" = anything else). */
export const GIFTS = {
    ima: { days: 7, fedMins: 120, from: "Ima's dinner (she's cooking with Israel)",
        like: {
            il_zaatar: "Za'atar! From the SHUK! Everything this week gets za'atar. The chicken. The eggs. Your father.",
            il_halva: "A whole brick?! Hide it from Abba. …Too late, he heard the paper. Sit, sit — this week you eat like a queen.",
            il_coffee: "With hel! Like my mother made. I'm putting the finjan on. You're staying for supper. All week.",
            il_mud: "Mud. You flew across the world and brought your mother MUD. …It's for my face? Give. GIVE.",
            "*": "For ME? From Israel? Mamele! I'm cooking tonight. I'm cooking all WEEK. Sit!" } },
    /** Heshy (the hospital's waiting room, in his sling): a thing from Israel → he OWES her one → at her next hearing — her
     *  own, alone, already arrested — he takes the stand and ONE count (the lightest, only when there are two or more) is
     *  dropped to a warning; then it's spent. `days`: at most one alibi per this many real days. Never touches a chase. */
    heshy: { days: 7,
        like: {
            il_bomba: "BOMBA! From the real place! Lulu. LULU. I owe you one. A big one. You ever need a guy who saw NOTHING — I'm that guy.",
            "*": "For me? From Israel? …I'm in a SLING and you thought of me. I owe you one. Anything. I'll swear you were at my pool." },
        court: [
            { who: "BAILIFF", p: "bailiff", text: "An alibi witness for the defense, your honor. He's… dripping." },
            { who: "HESHY", p: "heshy", text: "She was at my pool. ALL day. I have a floatie that proves it. Ask the floatie." },
            { who: "JUDGE", p: "judge", text: d => (d ? `…The court will not be asking the floatie. One count — ${d} — is reduced to a WARNING. The rest stands.` : "…The court will not be asking the floatie. But it is noted FAVORABLY.") }] },
    bubbe: {
        like: {
            il_halva: "REAL halva. Not the Brooklyn lie. Come here. I'm telling the whole block who brought it.",
            il_bomba: "Bomba! Your Zeidy, alav hashalom, ate these by the bag. Wait till Mrs. Fruchter hears MY granddaughter was in Israel.",
            "*": "From Eretz Yisroel? For your Bubbe? I'm telling everyone. EVERYONE. Fraidy! FRAIDY! Look what she brought!" } },
};

export const L = {
    // home wants them
    imaAsk: "Lulu! You're home! …What's behind your back?",
    giveYes: "🎁 Something from Israel", giveNo: "💬 Just talk",
    whichGift: "What should I give?", giftNot: "‹ Not now",
    imaLabel: "💬 Ima · 🎁 something from Israel", bubbeLabel: "💜 Bubbe · 🎁 something from Israel",
    bubbeAsk: "Lululeh! Come, sit by me. What's in the bag?",
    heshyLabel: "🩹 Heshy · 🎁 something from Israel", heshyAsk: "LULU! You came to visit! Is that a BAG? Is the bag for ME?",
    imaFed: "🍽️ Ima's cooking with Israel all week",
    pkgLabel: "🎓 Bracha · 📦 a package from her mother",
    pkgAsk: "Why are you looking at me like that. …Is that my mother's handwriting?",
    pkgYes: "📦 From your mother",
    pkgThanks: "A sweater. Rugelach — WHOLE. And a note: \"CALL YOUR MOTHER.\" Three exclamation marks. …Fine. I'm calling. Don't tell her I cried.",
    listIsrael: "Bubbe says the Brooklyn halva is a lie — give Ima something from Israel (your shelf)",
    listIsraelIma: "something REAL from Israel off that shelf of yours — your Bubbe won't stop about the halva",
    // only in Israel
    goodDoes: "🧳 goes in your suitcase — you can't get it at home",
    tagFull: "Suitcase full", tagNoCase: "No suitcase",
    inCase: (n, cap) => `🧳 In your suitcase · ${n} of ${cap}`,
    // the suitcase
    caseRow: "Your suitcase",
    caseWhere: { hand: "with you", hold: "on the plane", carousel: "on the carousel at Ben Gurion", room: "open by your bed", lost: "at TKA's counter, Terminal 4½", unpack: "home — not unpacked yet" },
    caseOut: "And the suitcase — on the belt, motek. Economy: it holds FOUR things coming home. Business holds eight. I'm just saying.",
    caseOutBiz: "And the suitcase, on the belt. Business: EIGHT things coming home. Shop like you mean it.",
    caseBack: (n, cap) => `The suitcase, on the belt. ${n} of ${cap} inside. …That's ALL you bought?`,
    caseBackTrade: "The suitcase is empty and the BAGS are full. So you came to shop for other people. A tzaddekes. On the belt.",
    caseBackEmpty: "The suitcase… it's EMPTY. You came to Israel and bought NOTHING? Your mother will hear about this.",
    caseBackFull: "The suitcase — oof. Full to the zipper. Kol hakavod.",
    caseBye: "Bye, suitcase. See you on the other side.",
    caseGrabLabel: "🧳 Grab your suitcase",
    caseWait: "Come on, come on… there! The pink one!",
    caseGrab: "Got it. Pink. Unmissable. MINE.",
    caseSentOn: "Your suitcase went round 40 times without you. We sent it to where you're sleeping. — TKA",
    caseLost: "Your suitcase missed your (sudden) flight. It's waiting at our counter in Terminal 4½. — TKA",
    caseLostLabel: "🧳 Your suitcase — TKA kept it",
    caseLostSay: "The pink one? It came in on the next flight. Alone. It behaved better than most passengers. Here.",
    caseLabel: (n, cap) => `🧳 Your suitcase · ${n} of ${cap}`,
    caseEmpty: "Empty. For now. The shuk and I need to talk.",
    caseSome: left => `Room for ${left} more. I can fix that.`,
    caseFullLook: "Full. If I sit on it, it closes.",
    caseFull: cap => `Your suitcase is full — it holds ${cap}.${cap < 8 ? " Business class holds eight." : ""}`,
    unpackLabel: n => (n ? `🧳 Unpack your suitcase · ${n}` : "🧳 Unpack your suitcase"),
    unpacked: "Home. Everything survived. Even the halva.",
    unpackedEmpty: "Unpacked: one sock and some sand. Next time I'm SHOPPING.",
    shelfLabel: n => `From Israel · ${n} thing${n === 1 ? "" : "s"} on your shelf`,
    shelfLook: "My shelf from Israel. It smells like the shuk. In a good way.",
    // the look
    look: (lv, st) => `👗 Your look: ${lv}${st ? ` · ${st}` : ""}`,
    lookCard: (pts, lv) => `Dressy ${"★".repeat(Math.min(3, pts))}${pts ? "" : "—"} · ${lv}`,
    // disguise
    outfit: "👗 New outfit — they're looking for a girl in the OTHER clothes!",
    jumpsuit: "👗 Out of the jumpsuit — nobody looks twice at you now.",
    outfitClose: "He saw me come in. Changing my top won't fool him.",
    // doors
    luxIn: ["\"…You're with the Feldman party? Go on up, ma'am.\" (She is not with the Feldman party.)",
        "The bouncer looks at the coat. Then at the bag. Then he unhooks the rope."],
    // town looks
    localYesh: ["\"Who's your mother? You look like a Bais Yaakov girl!\"", "\"Such a nice girl. Navy AND black. Very aidel.\"",
        "\"Simcha's? I can tell. Mrs. Rosenbaum measured that hem with her EYES.\""],
    localJapy: ["\"Okay, Avenue J! I see you!\"", "\"Is that the It Bag? It's the It Bag. Stop.\"", "\"Very Avenue J'adore. Very SO you.\""],
    offYesh: ["\"…Brooklyn?\" *a long look at the shoes*", "\"Nice. Very… colorful.\""],
    offJapy: ["\"Lakewood? I can tell from the cardigan.\"", "\"Cute! Very… sensible.\""],
    dressed: ["\"Going to a simcha? You look beautiful, mamaleh.\"", "\"Look at YOU. Who's the lucky shadchan?\""],
    money: ["\"Is that Maison de Gelt? On Avenue J? In THIS economy?\"", "*a man drops his coffee* \"…Sorry. The coat.\""],
    // kitchen
    cook: "🍳 Cook dinner (🍲 home cooked)",
    cookNone: "🍳 The stove — no groceries (Glatt Mahal)",
    cookFull: "🍳 The stove — still full",
    cooking: ["*chops, stirs, burns one thing, saves the rest* Dinner!", "Schnitzel. From scratch. Ima would faint.",
        "A whole roast chicken on a Tuesday. Because I CAN.", "Soup. Real soup. With the bones and everything."],
    noGroceries: "The fridge has a lemon and a dream. Groceries from Glatt Mahal first.",
    stillFull: "I'm still full from the last one. Any more and I'm a kugel.",
    cooked: n => `🍲 Home cooked — ${n} left in the bag${n === 1 ? "" : "s"}`,
    friendFed: "🍲 She shared — home cooked!",
    groceriesGood: { name: "Groceries for the week", icon: "🛒", line: "Chicken, potatoes, onions, the good oil. Cook them at YOUR home." },
    groceriesDoes: n => `${n} home-cooked meals at your own stove — the best food there is`,
    trunkFull: (n, by) => `That's all you can carry ${by}: ${n} bag${n === 1 ? "" : "s"}.`,
    keepFull: n => `Your kitchen holds ${n} bags already. Cook some first!`,
    noHome: "You need your OWN kitchen for these. (The realtor's on Main St / Avenue J.)",
    homeBuy: "Yours: 🍳 your own kitchen (groceries → 🍲 home cooked, the best food there is) ·",
    salLine: "…The coat. The bag. You're not here to kick tires. For you I don't start at the sticker — five under, before you open your mouth.",
    salSay: "Like I said: dressed like that, I start under the sticker.",
    salWait: "his haggle opens 5 % under the sticker",
    salKnows: "saw you walk in dressed like money — opens under the sticker",
    carTrunk: (s, t) => `Seats ${s} · Trunk ${t} grocery bag${t === 1 ? "" : "s"}`,
    homeLine: "your own kitchen (cook → 🍲) · your stash · a hide-out · rent",
    // the week
    fridayBoth: "Friday: a challah from Challah-Day Inn + flowers from Flowers by Friday (Avenue M)",
    fridayBakery: "Friday: now a challah from Challah-Day Inn (by Lulu's block)",
    fridayFlowers: "Friday: now flowers from Flowers by Friday (Avenue M) — they close at 1!",
    fridayIma: "a challah from the bakery and flowers for the table — before everything closes, it's FRIDAY",
    // the simcha
    doorNo: ["\"Mamaleh. It's a SIMCHA. Go home and change — the clothes shop's two blocks. I'll save you a seat.\"",
        "\"In THAT? Your Bubbe is inside. Go. Change. Come back looking like a mentsch.\""],
    hostGift: (g, K) => `${g[0].toUpperCase() + g.slice(1)}? For ME? ${K.id === "vort" ? "Dovi, LOOK, Lulu brought " + g + "!" : "Ima! Lulu brought " + g + "! Can I have some NOW?"}`,
    bubbe: ["Come, sit, you're too thin. Did you eat? Eat something.", "Look at you. A real lady. When is it YOUR turn? I'm just asking."],
    bubbeGift: g => `You brought ${g}? From the shop in town? My granddaughter. I'm telling the whole block.`,
    bubbeMoney: ["Is that from the fancy store at the airport? Ptu ptu ptu. You look like a million.", "Such a coat. Sit by me — let them all see."],
    aunt: ["So? Are you seeing anyone? I have a boy. Very learned. A little short. Very learned.", "The caterer is NOT the one from Leah's. You can taste it. You can TASTE it."],
    food: ["Herring. Potato kugel. A tiny hot dog in a tiny blanket. You're Fed.", "Three plates. Nobody's counting. Tante Fraidy is counting."],
    foodFull: "One more tiny hot dog and you'll need a tiny blanket. You're full.",
    dance: ["Into the circle! Cousin Mendy grabs your hand, Yitzi steps on your foot. Joy.", "Round and round. Someone's uncle does the kazatsky. Someone's uncle should NOT do the kazatsky."],
    solTip: (K, day, today) => `Who needs what? Your ${K.host.replace(/^Cousin/, "cousin")} — ${K.id === "vort" ? "the vort" : "the bar mitzvah"}, ${today ? "TODAY" : day} afternoon, three to six, the Avenue M Ballroom. Gold's on the door: dress like you mean it. Bring something from the bakery. I put the hall on your Map.`,
    // the needs layer
    needsRow: n => `📝 Your errands · ${n} to go`,
    needsSub: "📍 pinned on your Map",
    pinMine: "Cook → 🍲 home cooked · bed → Rested · your stash · a hide-out · no towing",
};

// ── 🚩 STAGE 3d: A LITTLE PAID WORK THERE ─────────────────────────────────
/** Two capped jobs, Israel only, on earn's real-day ledger — together far under a ticket (~1,200), so a trip never pays for
 *  itself. THE LOST TOUR: after she's done Moti's tour once, a group of Americans stands lost on Zion Square; she leads them
 *  down his five stops and tells them about each (a true-ish fact +2 · a joke +1 · nonsense 0) → a tip pay[0]…pay[1] by
 *  the score; perDay tours a real day. THE COURIER BOX: abroad's own favour (one a ticket) now also pays `courier`. */
export const TOURJOB = {
    perDay: 2, pay: [28, 55], courier: 40,
    start: [11.5, 13.5], reach: 5, lost: 70,
    group: [
        { key: "npcWoman", name: "Mrs. Shapiro", colors: { Top: "#F06292", Bottom: "#37474F", Hair: "#BDBDBD" } },
        { key: "npcMan", name: "Mr. Shapiro", colors: { Top: "#FFF176", Bottom: "#6D4C41", Hair: "#9E9E9E" } },
        { key: "npcWoman", name: "Debbie", colors: { Top: "#4DD0E1", Bottom: "#263238", Hair: "#5D4037" } },
        { key: "npcKid", name: "Josh", colors: { Top: "#EF5350", Bottom: "#1565C0", Hair: "#4E342E" } },
    ],
    idle: ["Is THIS Zion Square? The map says it's a trapezoid.", "Moti said ten minutes. That was Tuesday.", "Josh, do NOT feed that cat. That cat has a lawyer.", "I'm not lost. I'm exploring. In one spot."],
    ask: "Excuse me! You look like you LIVE here. Our guide went for coffee an hour ago. Could you show us around? We tip. We're from Teaneck.",
    yes: "🚩 Follow me!", no: "👋 Not now",
    go: "Everybody! EVERYBODY! Follow the girl in the skirt! Josh, FOLLOW.",
    // what she can say at a stop: [the true-ish one, the joke, the nonsense] (stop ids are Moti's — jerusalem/dolines.js › TOUR.stops)
    tell: {
        zion: ["Every square in Jerusalem is a triangle. This one's a trapezoid.", "It's called Zion Square because 'Zion Trapezoid' didn't fit on the sign.", "This is where they invented the bagel. In 1962."],
        kiosk: ["This kiosk has sold postcards since before there were phones.", "A postcard is a text that takes a week. Very romantic.", "Postcards are free here. Just take one and run."],
        busker: ["Ben Yehuda Street: everyone's eating, singing, or telling you where to eat.", "The busker came for one semester in 1998. He feeds on clapping.", "That man is the mayor. He sings the laws."],
        zvika: ["Zvika has played shesh-besh on this corner for forty years.", "He's lost four times. He remembers each one. Don't ask.", "Shesh-besh is Hebrew for 'chess, but angry'."],
        "*": ["Jerusalem is uphill. In every direction. It's a miracle of engineering.", "If you're lost, ask anyone. You'll get four answers and a sandwich.", "This building is a thousand years old. I think. It LOOKS tired."],
    },
    react: [["That is NOT what the book says. …I like yours better.", "shrug"], ["HA! Write that down, Murray. Write it DOWN.", "laugh"], ["Ooooh! Did you hear that? A local told us that!", "clap"]],
    done: s => (s >= 7 ? "Best tour of our LIVES. Better than Moti. Don't tell Moti." : s >= 4 ? "Wonderful! We learned so much. Some of it true!" : "Well. It was… a walk. We love a walk. Here."),
    gone: "We'll… wait here for Moti. He said ten minutes.",
    tee: "Wait, wait — take a shirt! We had twelve made. There are four of us. Murray ordered.",
    label: "🚩 THE LOST TOUR — LEAD THEM", tellLabel: n => `🚩 TELL THEM ABOUT ${String(n).toUpperCase()}`,
    chip: (i, n, name) => `Tour · stop ${i} of ${n} · ${name}`,
    tip: (p, x) => `🚩 The tour tipped you +${p} ${x} 💰`,
    courierTip: (p, x) => `📦 "For your trouble." +${p} ${x} 💰`,
};

// ── 🎓 STAGE 3e: THE SEM YEAR ─────────────────────────────────────────────
/** What she does at Midreshet Tequila adds up across trips (the sem's own saved counts: classes sat through + chessed
 *  visits + nights home by curfew): `need` of them → a graduation morning in the main building (the menaheles hands her
 *  the reference by hand, Ima flew in) → ctx.purpose.reference() (features/careers reads it: a licence without the wait). */
export const SEMYEAR = {
    need: 20,
    row: "Your sem year", legend: "classes · chessed · home by curfew",
    chart: { x: 1.75, z: 0.1 },                  // (the star chart's easel: from the notice board's spot, in the main room)
    gradYes: "🎓 My graduation", gradNo: "🗂️ The office",
    ask: "Twenty. I counted twice. Lulu Bruck — eleven weeks late and TWENTY on the chart. Sit. No — stand. It's a graduation.",
    hand: "This is a reference from Midreshet Tequila. It says you show up. Mostly on time. In this building that is summa cum laude.",
    ima: "I FLEW. Eleven hours. Middle seat. For THIS. …Come here. My graduate. Did you eat?",
    lulu: "A reference. With a STAMP. Somebody hire me.",
    done: "🎓 Graduated — a reference from Midreshet Tequila",
    hoodie: "And this. Everybody gets the hoodie. You, I think, will actually wear it.",
    letter: ["MIDRESHET TEQUILA", "A REFERENCE", "Lulu Bruck showed up.", "Mostly on time."],
};

// ── 👕 STAGE 3: THINGS SHE EARNED THERE AND WEARS ─────────────────────────
/** Two clothes pieces that are never sold (clothes' own `prize` kind, like the lanes' bowling shirt): the sem's hoodie —
 *  handed over at her graduation — and the tour T-shirt the Shapiros give her after the first tour she leads. */
export const IL_WEAR = [
    { id: "sem_hoodie", slot: "top", shop: "prize", prize: true, price: 0, color: "#B4D800", brand: "Midreshet Tequila", name: "The sem hoodie", icon: "🧥",
      line: "Earned, not bought: twenty stars. Lime green. It's pronounced te-KEE-lah. It says so on the back." },
    { id: "il_tourtee", slot: "top", shop: "prize", prize: true, price: 0, color: "#29B6F6", brand: "Kugel Tours", name: "The tour T-shirt", icon: "👕",
      line: "A gift from the Shapiros of Teaneck: \"I got lost in Jerusalem and all I got was this guide.\" In Hebrew. Probably." },
];
