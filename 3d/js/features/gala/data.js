// features/gala/data.js — 🥂 THE GALA ABOUT HERSELF (roadmap 100, ci/gala): every word and every number. A charity evening in Lulu's
// honor: it costs up to 200,000 and raises about 40. Who comes, who can't sit with whom and why; what the planner sells; what is said
// when it goes wrong. Lines that hold: the joke is on the rich, never on people in need: the causes are things, never people, children,
// animals or anything holy. Nobody real, no blessing, no ceremony. Lines are people's own voice, ≤ 150 characters.

export const SWITCH = { on: true };
export const ROOM = "galaHall";

export const PLANNER = { id: "planner", name: "Mrs. Tischler, who plans", short: "Mrs. Tischler", emoji: "📋", color: "#7B1FA2", key: "npcWoman", colors: { Top: "#8E24AA", Bottom: "#37284A", Hair: "#8D3B2B" }, wear: [["specs", "#17131B"]] };

/** What it's for. Always a thing, never anybody. */
export const CAUSES = [
    { id: "socks", name: "The Fund for Left Socks", short: "left socks", man: "Mr. Pfannkuch", thanks: "{n} coins! We can finally afford the drawer. The right socks will have to fight their own fight." },
    { id: "echo", name: "Save the Echo in the Underpass", short: "the echo", man: "Mr. Hallman", thanks: "{n} coins! Thank you! …Thank you! …Thank you. You see? It's working already." },
    { id: "bench", name: "A Cushion for the Bench on Avenue J", short: "the bench", man: "Mrs. Polster", thanks: "{n} coins. The cushion is 200. We'll buy a corner of it. Somebody small can sit there." },
    { id: "clock", name: "The Society for the Slow Clock", short: "the slow clock", man: "Mr. Spaeth", thanks: "{n} coins! In ten minutes, by our clock, I'll be very happy." },
    { id: "umbrella", name: "Homes for Lost Umbrellas", short: "lost umbrellas", man: "Miss Parapluck", thanks: "{n} coins. That's one hook. An umbrella only needs one hook, and to be believed." },
    { id: "gravy", name: "The Museum of Gravy", short: "gravy", man: "Dr. Tunkel", thanks: "{n} coins for gravy! The other museums got a wing. We got a ladle. I'm not crying, it's onion." },
];

/** What she's sold. `n`: the price said · how it looks. `s` / `p`: chairs of other people, players in the band, how big she is in ice. */
export const HALLS = [
    { id: "side", n: 900, label: "The room by the kitchen", say: "The side room here. It smells of soup from 1987. It's a good soup.", s: 12, look: { wall: "#E9DCC3", side: "#E2D2B4", carpet: "#8E2A35", trim: "#B08D57", cloth: "#FFF8EA", lamp: 1 }, title: "THE SIDE ROOM" },
    { id: "tka", n: 24000, label: "The ballroom at the TKA Hotel", say: "The hotel by the airport. Every four minutes a plane goes over. People think you ordered it.", s: 24, look: { wall: "#E8EDF2", side: "#DCE4EC", carpet: "#C2203A", trim: "#C9A227", cloth: "#FFFFFF", lamp: 2 }, title: "THE TKA BALLROOM" },
    { id: "crown", n: 62000, label: "The gold room over Gelt Street", say: "The top of the bank tower. The ceiling is gold. The floor is gold. Bring sunglasses.", s: 40, look: { wall: "#5B1735", side: "#4E1230", carpet: "#D4AF37", trim: "#E8C766", cloth: "#FFFDF5", lamp: 3 }, title: "THE GOLD ROOM" },
];
export const FOODS = [
    { id: "blankets", n: 300, label: "Hot dogs in little blankets", say: "Four hundred. They disappear in nine minutes. I've timed it. I've seen things.", dish: "hot dog", color: "#C98A4B" },
    { id: "fish", n: 7000, label: "A fish with a waiter each", say: "Everybody gets a fish. Every fish gets a waiter. Don't ask the fish's name.", dish: "fish", color: "#F2A47E" },
    { id: "gold", n: 44000, label: "Kugel under gold leaf", say: "It's a potato. It's wearing gold. For that price it should sing, and it does, a little, when it's hot.", dish: "kugel", color: "#E8C766" },
];
export const BANDS = [
    { id: "one", n: 150, label: "Yossel and his keyboard", say: "He knows six songs. Five of them are the same one, faster.", p: 1 },
    { id: "five", n: 5000, label: "A band of three with hats", say: "The hats are included. If you want them to match, it's more.", p: 3 },
    { id: "all", n: 26000, label: "Six men who never met", say: "The best six in New York. They've never played together. It's going to be very… wide.", p: 6 },
];
export const ICES = [
    { id: "small", n: 200, label: "Small. From somebody's freezer", say: "He carves it at home. Between the peas.", k: 0.62 },
    { id: "life", n: 4000, label: "You, life-size", say: "You, in ice. He only needs a photo and a very cold cousin.", k: 1 },
    { id: "huge", n: 30000, label: "You, but bigger than you", say: "Two and a half meters of you. People will have to look up. That's the idea, no?", k: 1.45 },
];

export const T = {
    deposit: 0.5,                 // half when she shakes on it, the rest at the end
    over: [0.18, 0.3],            // "always more than she thought"
    raise: [12, 26], pledge: 4,   // what comes in for the cause (every speech pick about the cause: a little more)
    soon: 3,                      // played days: sooner than this, people are tired of her
    dmg: { spat: 0.02, brawl: 0.07 }, dmgMin: { spat: 40, brawl: 140 },
    plates: 400, blooms: 0.012, bloomsMin: 6,          // (each table's flowers that walked out: a share of what she agreed to, at least this)
};
/** Lines that turn up on the bill (each a share of what she agreed to; drawn until it's enough). */
export const EXTRAS = ["The chairs. You thought the chairs were in it?", "Napkins, folded into swans", "Napkins, unfolded", "A man who holds the door", "The door", "Ice, for the ice", "Parking, for the band's hats", "Cutting the cake", "Lights: on", "Lights: off", "Smiling, all staff, per hour", "A second man for the door", "The carpet: rolling it out", "The carpet: rolling it back"];
export const DAMAGE = { spat: ["One cake (worn)", "Two chairs (surprised)"], brawl: ["Cakes, 4 (thrown)", "Chairs, 11 (flown)", "The tuba (somebody is still in it)", "A chandelier (homesick)"] };

/** The four tables: where they stand. The two traits a person can mind are on the table itself. */
export const TABLES = [
    { id: "kitchen", name: "by the kitchen door", tag: "KITCHEN" },
    { id: "exit", name: "by the way out", tag: "EXIT" },
    { id: "band", name: "beside the band", tag: "BAND" },
    { id: "ice", name: "under the ice", tag: "ICE" },
];

/** WHO MAY BE ASKED. fam: family never fights, they make a scene with food. not: the table they can't have + why.
 *  hi: said on the carpet · eat: at the table · no: the card when they send regrets · ice: true = the ice could end up as them. */
export const CAST = {
    ima: { name: "Ima", short: "Ima", key: "imaPerson", fam: true, must: true, wear: [], hi: "I brought a little something. In case the food is FOOD.", eat: ["You're not eating.", "Is that chicken? Did you ask it how it died? Dry, that's how."], not: ["kitchen", "By the kitchen? She'll be IN the kitchen. With an apron and opinions."] },
    avigail: { name: "Avigail", short: "Avigail", key: "avigailPerson", fam: true, wear: [], hi: "A gala for YOU? That's so cute. I had one. It was a wedding.", eat: ["At mine the swans were real.", "I'm not comparing. I'm just remembering out loud."], no: "Can't. It's my hair's day." },
    luxenbaum: { name: "Mrs. Luxenbaum", short: "Mrs. Luxenbaum", key: "npcWoman", colors: { Top: "#4A148C", Bottom: "#212121", Hair: "#CFD8DC" }, wear: [["boa", "#F3E5F5"]], hi: "Sweetie. What a lovely little hall. I measured it on the way in.", eat: ["This hall has potential. Without the people.", "I sat on a better chair once. I bought it."], no: "I would have come. But I might have enjoyed it.", not: ["kitchen", "She says that isn't a table, it's a hallway with forks."], ice: true },
    ostrow: { name: "Captain Ostrow", short: "Captain Ostrow", key: "npcMan", colors: { Top: "#1A237E", Bottom: "#10163A", Hair: "#9E9E9E" }, wear: ["tash", ["cap", "#1A237E"]], hi: "I'm here as a guest. The six cars outside are also guests.", eat: ["Nobody leaves till I've had dessert. That's not an order. It's a little bit an order.", "I know four faces in here. From the wall."], no: "On duty. Also off duty. Also no.", ice: true },
    marxdani: { name: "Mayor Marxdani", short: "The Mayor", key: "npcMan", colors: { Top: "#283593", Bottom: "#1A1A2E", Hair: "#2A2226" }, wear: ["beard"], hi: "What a cause! What is it? Never mind. I've always said so.", eat: ["I prepared a few words. Nobody asked? I'll keep them warm.", "Every table is my favorite table."], no: "The Mayor regrets. He regrets several things. This is one.", ice: true },
    feffer: { name: "Councilman Feffer", short: "Feffer", key: "npcMan", colors: { Top: "#5D4037", Bottom: "#3E2723", Hair: "#8D6E63" }, wear: ["specs"], hi: "I can only stay five minutes. I'll take a plate for the five minutes.", eat: ["This table should be longer. I'll form a committee.", "Is somebody recording? No? Then the fish is terrible."], no: "I'm at another gala. It's also about somebody.", not: ["exit", "By the door he's gone after the soup. With the soup."] },
    pinchas: { name: "Inspector Pinchas", short: "Pinchas", key: "npcMan", colors: { Top: "#546E7A", Bottom: "#37474F", Hair: "#424242" }, wear: [["bowler", "#37474F"], "tash"], hi: "Beautiful. How many people does it hold? How many people is it holding?", eat: ["I counted the exits. There's one. I like it, it's bold.", "This fork has been through something."], no: "I inspected the invitation. It failed." },
    gelt: { name: "Mr. Gelt", short: "Mr. Gelt", key: "npcMan", colors: { Top: "#212121", Bottom: "#212121", Hair: "#CFD8DC" }, wear: ["brows", ["tash", "#ECEFF1"], ["scarf", "#D4AF37"]], hi: "Forty years I give to charity. Mostly advice.", eat: ["Who's paying for this? No, no, don't tell me. I want to sleep.", "I buy companies smaller than this salad."], no: "He'd love to, but he owns the evening somewhere else." },
    plotkin: { name: "Mr. Plotkin", short: "Mr. Plotkin", key: "npcMan", colors: { Top: "#4E342E", Bottom: "#3E2723", Hair: "#5D4037" }, wear: ["specs", "belly"], hi: "I insure this hall. Against people like me.", eat: ["Is that candle real? That's a different policy.", "Statistically, somebody at this table is going to spill."], no: "Too dangerous. There's stairs.", not: ["ice", "Something melting, over his head? He'd have to charge himself."] },
    shtark: { name: "Mrs. Shtark", short: "Mrs. Shtark", key: "npcWoman", colors: { Top: "#B71C1C", Bottom: "#212121", Hair: "#1B1B1B" }, wear: [["flower", "#FFD54F"]], hi: "I have nine minutes. I've given you eight.", eat: ["I fired a waiter. He isn't mine. He went anyway.", "At my company the soup is a meeting."], no: "Her assistant regrets. He regrets everything lately.", not: ["ice", "It drips. That hair was done in two different countries."], ice: true },
    zalman: { name: "Don Zalman", short: "the Don", key: "npcMan", colors: { Top: "#1B1B1B", Bottom: "#1B1B1B", Hair: "#E0E0E0" }, wear: [["fedora", "#1B1B1B", "#B71C1C"], "tash"], hi: "I brought an envelope. It's empty. It's the thought.", eat: ["Nice chicken. It'd be a shame if somebody… didn't finish it.", "I'm retired. I say it every night before work."], no: "He's not coming. He was never not coming. You never asked.", not: ["exit", "Never with his back to a door. He says it's the draft. It isn't the draft."], ice: true },
    zeitlin: { name: "Mr. Zeitlin", short: "Mr. Zeitlin", key: "npcMan", colors: { Top: "#37474F", Bottom: "#263238", Hair: "#BDBDBD" }, wear: ["specs"], hi: "I came to see where it went. …It went on the ceiling?", eat: ["I'm not eating. I'm dividing.", "Each pea is four coins. I had eleven peas. I can't look."], no: "I saw the number. I'm lying down.", not: ["band", "He counts. Nobody can count next to a tuba."] },
    yenta: { name: "Yenta of the Shmooze", short: "Yenta", key: "npcWoman", colors: { Top: "#00838F", Bottom: "#263238", Hair: "#D84315" }, wear: ["specs", ["scarf", "#FFB300"]], hi: "Don't mind me. Say something you'll regret. Slowly. I write by hand.", eat: ["Off the record? There's no record. There's a very big notebook.", "Keep talking. My pen is only resting."], no: "She'll write about it anyway." },
    sol: { name: "Sol from the bar", short: "Sol", key: "npcMan", colors: { Top: "#6D4C41", Bottom: "#212121", Hair: "#3E2723" }, wear: ["braces"], hi: "I own a suit. This is it. It's the braces.", eat: ["Eleven people told me their life already. I wasn't even behind anything.", "They water the seltzer here."], no: "Somebody has to stay with the stools." },
    bupkis: { name: "Mr. Bupkis", short: "Mr. Bupkis", key: "npcMan", colors: { Top: "#33691E", Bottom: "#212121", Hair: "#6D4C41" }, wear: [["scarf", "#FBC02D"]], hi: "I have an idea for the ceiling. It needs forty thousand and a ladder.", eat: ["Put your napkin away. No! Give it here. I'll write a deal on it.", "To money! It's somewhere!"], no: "In a meeting. With a lamp." },
    plusone: { name: "Somebody's plus-one", short: "the plus-one", key: "npcMan", colors: { Top: "#8E24AA", Bottom: "#4A148C", Hair: "#5D4037" }, wear: ["bun"], hi: "Hi! I'm with… them. Beautiful! Is there a coat check? I don't have a coat.", eat: ["I don't know anybody. It's wonderful.", "Whose thing is this? Hers? Who's she?"], ice: true },
};
/** Her tenants (realestate's list, by number): the words when one of them is asked. Not hers yet → "from the block". */
export const TENANT = {
    hi: ["You're my LANDLADY and you have a CARPET? The hall light is still out.", "I wore the good shoes. They're the only shoes. They're good.", "I told everybody I know you. Now they want their faucets fixed too."],
    eat: ["This is where the rent goes! I'm eating the rent!", "I'm taking a roll home. And that roll's friend."],
    no: "I'm waiting for the plumber. I've been waiting since you bought the building.",
};

/** …and two people from the block, for somebody who owns no house (they told a girl who lives at her mother's that she was their landlady). */
export const BLOCK = {
    hi: ["I'm from the block! I don't know why I'm invited. I'm not asking. I brought a bag for the rolls.", "I wore the good shoes. They're the only shoes. They're good.", "I've seen you park. I said, that girl will have an evening one day. Or a hearing."],
    eat: ["Nobody asked me who I am yet. I'm on my third plate.", "I'm taking a roll home. And that roll's friend."],
    no: "I'd come, but if I leave, I lose my parking spot.",
};
/** WHO CAN'T SIT WITH WHOM: [a, b, why (the planner), what a says, what b says back]. @1 / @2 = her two tenants. */
export const FEUDS = [
    ["ostrow", "zalman", "The Captain has a file on him. He has a file on the file.", "I know what's in your cannoli, Zalman.", "Ricotta. And four of your parking tickets."],
    ["plotkin", "shtark", "He sold her a policy. It covers everything except what happened.", "You read page nine? NOBODY reads page nine.", "I read page nine to my LAWYERS, Plotkin. As a bedtime story."],
    ["gelt", "shtark", "She bought his company at lunch. He was still chewing.", "You owe me a sandwich, Shtark. And eleven thousand people.", "I kept the people. The sandwich was the valuable part."],
    ["marxdani", "feffer", "City Hall has one microphone.", "I was talking, Councilman. Since March.", "And I've been about to. Since APRIL."],
    ["marxdani", "yenta", "She wrote about a hot tub. It was a very detailed hot tub.", "It's a WELLNESS TUB!", "It has cup holders, Mr. Mayor. I counted the cup holders."],
    ["yenta", "gelt", "She wrote that his hair is a subsidiary.", "My hair is privately held, madam!", "Then why did it move without you?"],
    ["pinchas", "sol", "He closed the bar over one fly. The fly was a regular.", "That fly had no papers.", "That fly had a TAB, Pinchas!"],
    ["zeitlin", "bupkis", "Mr. Zeitlin has seen his books. He asks for water a lot since then.", "You wrote \"etc.\" under INCOME.", "It's a lot of etc.! It's nearly all etc.!"],
    ["zalman", "bupkis", "He lent him a truck. One came back. It wasn't that one.", "Where's my truck, Bupkis?", "Define \"where\". Define \"truck\"."],
    ["luxenbaum", "@1", "She sent over a fruit basket. There was a lease in it.", "You ate the pears. The pears were a CONTRACT.", "They were soft, lady! Like your offer!"],
    ["luxenbaum", "avigail", "They have the same dress. One says it isn't the same.", "Mine is older, sweetie. So it's worth more.", "Mine is NEW. So somebody wanted it."],
    ["luxenbaum", "gelt", "They both own the same corner. Ask either of them. Not both.", "That corner has my NAME on it.", "In chalk, Blima. It's hopscotch."],
    ["ima", "shtark", "She called your mother's kugel \"interesting\".", "Interesting. I'll give you interesting. Open.", "I— mmf. …It's… mmf. Is there more?"],
    ["ima", "pinchas", "He put a thermometer in her cholent. While she was watching.", "You put a STICK in my CHOLENT.", "It was at a hundred and— madam, that's a ladle. MADAM."],
    ["avigail", "yenta", "The paper said the bouquet was plastic.", "It was SILK.", "I threw it at a wall, dear. It bounced."],
    ["ostrow", "plusone", "The Captain has seen that face on a wall. He can't remember which wall.", "I know you. Turn sideways.", "Everybody says that! I have a sideways face!"],
    ["@1", "@2", "One lives over the other. One of them has a trumpet, or a goat. I didn't ask.", "Six in the MORNING! On my CEILING!", "It's your ceiling. It's my FLOOR!"],
    ["feffer", "@2", "He promised that street a tree. In 1998.", "The tree is in committee!", "My grandchildren stand where the tree should be!"],
    ["plotkin", "sol", "He fell off a stool. He wants the stool arrested.", "That stool was UNEVEN.", "You were uneven, Plotkin! The stool testified!"],
];
/** …and who's happy together (a table of friends is why she's nearly bored). */
export const LIKES = [
    ["ima", "zalman", "She told him he was too thin. He went outside for a minute."],
    ["ostrow", "sol", "Same two stools since 1998."],
    ["marxdani", "bupkis", "Each thinks the other one has money."],
    ["luxenbaum", "feffer", "She talks. He says he'll look into it. It's perfect."],
    ["yenta", "sol", "He hears everything. She writes everything."],
    ["zeitlin", "pinchas", "Two men who love a form."],
    ["gelt", "plotkin", "They golf. Nobody has seen a ball."],
    ["ima", "@2", "Somebody who finishes what's on the plate."],
    ["plusone", "avigail", "He thinks it's her party. She hasn't corrected him."],
    ["shtark", "ostrow", "Neither of them has ever said please."],
];

export const L = {
    who: PLANNER.name,
    label: "📋 The woman with the clipboard", back: "📋 Mrs. Tischler",
    call: ["You. You have the face of somebody who should be honored.", "I had a cancellation. He's fine. He just found out the price.", "Do you like yourself? In a room? With chicken?", "I haven't slept since the Rosenberg thing. Don't ask about the Rosenberg thing."],
    pitch: ["Mrs. Tischler. I plan. I do evenings IN HONOR OF people. Tell me, has anybody honored you lately? …You see? Shocking.", "You again! They're still finding forks. Good. That means it was a party. Another one?"],
    pitchOpts: ["An evening about ME?", "What does it cost?", "Not today"],
    cost: "It can cost anything. I had one for two thousand. I had one for two hundred thousand. They both raised thirty-one.",
    cause: "It has to be FOR something. Otherwise it's just you and chicken. What do you care about?",
    causeMore: "Something else",
    hall: "And where?", food: "They'll want to eat. They say they won't.", band: "Music. So nobody hears what anybody says.", ice: "And you. In ice. Everybody has it now, you don't want to be the one who's only there in person.",
    sum: (n, h) => `That's ${n}. Half now: ${h}. It might be a little more at the end. It's always a little more. I don't know why. I know why.`,
    sumOpts: h => [`Shake on it · ${h} 💰`, "Something smaller", "Let me think"],
    broke: "Your hand is empty, dear. It's a very nice hand. Come back with it full.",
    owed: n => `Dear, there's still ${n} from last time. The chairs ask about you.`, owedOpts: n => [`Pay it · ${n} 💰`, "Wash the plates instead", "Not now"],
    go: ["Done! They're here.", "It was ready before you said yes. Go in, go in, stand up straight. Wait: the CHART."],
    van: "It isn't here. I have a van. It smells of lilies and one salmon. Get in.",
    ready: "They're in the lobby since four. They're eating the plants. Shall we?", readyOpts: ["Go in", "In a minute"],
    holy: "Today? Today nobody plans anything. Today I sleep. Shhh.",
    // friends of her group
    visit: n => `${n}'s evening is on! You're on the list. I put you on the list just now. Go in, there's a chair with your name. It says FRIENDS.`, visitRow: n => `Go in to ${n}'s evening`, guest: "You're with {name}? Sit, sit. By the stage. The chicken's behind you.", guestEnd: "That's it, that's the evening! Take a swan!", seat: "💺 Sit at the friends' table",
    // the chart
    chart: "The chart. Everybody sits somewhere. Three to a table. If two of them shouldn't, you'll hear about it. Everybody will.",
    chartHint: { touch: "Drag a face to a table. Tap one to hear about them.", other: "" },
    chartDone: "They can come in", chartHer: "You do it", herDid: "Me? I've been up since Tuesday. Let me… you go here, you go there. Done. Did I close my eyes? I closed my eyes.",
    chartSay: { good: ["Oh, that's quiet. That's lovely.", "Look at that. Nobody's holding a fork wrong."], bad: ["Mm. I'd hide the knives.", "I'll move the cake away from there."], ok: ["All right. That's a table."] },
    allGood: "Not one of them will fight. Do you know how rare that is? It's going to be so dull.",
    // the carpet
    photo: ["Over here! Chin! Other chin!", "Big smile! Smaller! That's the one!", "Who are you? WHO? Beautiful, move along!"],
    shine: ["That sparkle! Hold it up! Now you! Now the sparkle!", "I can't see! It's the DIAMONDS! Somebody turn her down!"],
    greet: "They're looking at you. Say something.", greetOpts: ["You came!", "Who let you in?", "I forgot your name"],
    greetSay: { warm: ["I came! For the chicken. But also.", "She's glad I'm here. Write that down."], rude: ["HA! …Was that a joke? It was a joke.", "I got a stamped invitation, thank you!"], who: ["We've known each other for eleven years.", "It's on the CARD. It's on my JACKET."] },
    regrets: "And these couldn't make it. They wrote.", soon: "A lot of empty chairs. It's the second party in a week, dear. They have to wash the suit.",
    // dinner
    dinner: "Everybody's down. When you're ready, there's a microphone. No hurry. They're only here for you.",
    mic: "🎤 Say a few words", table: "🍽️ How is everybody?", iceL: "🧊 Look at yourself", imaL: "🥘 Ask Ima what's in the foil", bandL: "🎺 Ask the band for something",
    foil: ["It's a kugel. And a small kugel. And a kugel in case. Don't tell the caterer. I told the caterer.", "I brought eleven forks from home. Theirs look tired."],
    bandSays: ["We know what you want! It's the same one, but faster!", "The tuba has a solo. We couldn't stop him."],
    iceSay: [["It's you! It has your nose! He charged for the nose.", "You look cold. You look rich and cold."], ["You're dripping, dear. The hat is new. Did you have a hat?", "It's still you. From the side. From far."], ["That's not you any more. That's {name}.", "People are congratulating it. They're congratulating {name}."]],
    // her speech
    speech: { open: "First, the first thing.", mid: "And now, the middle.", end: "And to finish:" },
    booed: "Somebody in the back asks if there's coffee.",
    // when it starts, and when it doesn't
    spark: "Oh no. Oh no. Table {t}.", louder: "🎺 PLAY LOUDER!", pull: "🫴 PULL SOMEBODY OUT", cake: "🎂 THROW A CAKE",
    louderSay: ["LOUDER? Finally somebody said it!", "This one's called \"Mind the Chair\"!"],
    join: ["That was MY roll!", "Nobody talks to my cousin like that! Is he my cousin?", "I've been sitting nicely since SIX!", "Hold my fish."],
    ima: ["ENOUGH! Who's hungry?", "Look at you. Grown people. With cake in the ears. SIT. There's kugel."],
    boring: ["Lovely.", "Lovely.", "Lovely chicken.", "Is it nine yet?", "It's ten to.", "Lovely.", "…So. How's the car.", "It's a car."],
    boringEnd: "Nothing happened! In thirty years, NOTHING has never happened to me. I don't know what to do with my hands.",
    brink: ["…You know what? She's right.", "I didn't even like the truck.", "Come here. Not too near. That's enough."],
    grump: "Somebody left early. They said it was the {t}. It's always the {t}.",
    // the bill
    bill: "So! It was beautiful. Here's the little more.", billOpts: n => [`Pay · ${n} 💰`, "What IS all this?"], billShort: ["You have {h}. I'll take the {h}. The rest is {n}. You could owe it to me. Or there's a sink.", ["I'll owe you", "Show me the sink"]],
    sink: "Four hundred plates. Lulu washed three hundred and ninety-eight. The other two are art now.",
    raised: (n, c) => `And for ${c}, after costs… ${n}. ${n} coins! That's four more than last month's.`,
    left: "You left? From your own… The cake was still talking about you. The bill has your address.",
    done: "Go home. Take a swan. Take TEN swans.",
};
/** Her speech: three times three. tag: me · them · cause (what the room makes of it). {c} the cause. */
export const SPEECH = {
    open: [["me", "Thank you for coming to see me. You look at me, I look at you. Mostly you look at me."], ["them", "I know everybody in this room. And I still invited you."], ["cause", "Tonight isn't about me. It's about {c}. There's a picture of it behind the picture of me."]],
    mid: [["me", "When I was little I had nothing. A bike. A room. Another bike. Look at me now."], ["them", "Some of you haven't talked for years. Some of you should keep it up. But eat together first."], ["cause", "Every day, somewhere, {c}. You laugh. I laughed too. Then I saw the invoice."]],
    end: [["me", "So raise a glass. To the woman in the ice."], ["them", "So turn to whoever's next to you and say one nice thing. It can be short."], ["cause", "So put something in the envelope. Not a button. We had buttons last time."]],
};
export const ROOMSAYS = { me: ["Is it over?", "She's very… calm, in ice.", "I also had a bike."], them: ["That's… nice. I don't like it.", "He looked at me. He almost smiled. I'm leaving.", "I'm not crying. It's the horseradish."], cause: ["What's it for again?", "I gave a button. A GOOD button.", "How do you even wash it?"] };

/** The Shmooze, the next morning. */
export const PAPER = {
    boring: { head: "LULU'S GALA: NOBODY HURT, NOBODY MOVED", say: "\"Lovely,\" said eleven guests. The twelfth was asleep. {c} got {n} coins." },
    fine: { head: "LULU'S GALA ENDS EARLY, POLITELY", say: "One guest left over a table. The others left over the first guest. {c} got {n} coins." },
    brink: { head: "AT LULU'S GALA, {A} AND {B} ALMOST HUG", say: "Witnesses describe \"a pat\". It lasted two seconds. {c} got {n} coins." },
    spat: { head: "CAKE FLIES AT LULU'S GALA", say: "{A} and {B} disagreed, with dessert. The cake was for {c}, who got {n} coins." },
    brawl: { head: "{A} THROWS {B} THROUGH LULU'S GALA", say: "It began with a remark and ended in the tuba. Raised for {c}: {n} coins. The chairs cost more. Each." },
    left: { head: "LULU LEAVES OWN GALA. NOBODY NOTICES FOR AN HOUR.", say: "Guests went on congratulating the ice." },
};
export const TEXT = {
    made: { a: "I'm not saying it was your fault. I'm saying it was your chair.", b: "Tell your friend I still have cake in my ear. Tell them I'm KEEPING it." },
    healed: { a: "We went for coffee, after. He paid. Something's wrong with him. I liked it.", b: "Fine. We're talking. Don't make a thing of it." },
    ima: { boring: "It was a very nice evening. I'm proud. I fell asleep twice.", fight: "I have two trays left and somebody's tooth-colored button. Call me.", left: "You LEFT? I was in the middle of a sentence to your landlord!" },
};

// ── 🔨 the auction: three things nobody wants, and she has the hammer ──
export const LOTS = [
    { id: "lunch", name: "Lunch with Lulu", say: "Lunch with LULU! She picks, you pay, you listen!", got: "I have to eat with her? Can I send somebody?" },
    { id: "portrait", name: "A portrait of Lulu", say: "Lulu, in oil! By a man who never saw her!", got: "It's for the hall. No. For the closet. No. For my brother." },
    { id: "lamp", name: "A lamp. It knows things", say: "A lamp! It was at somebody's party! It won't say whose!", got: "Does it come without the lamp?" },
    { id: "air", name: "Air from the Catskills", say: "One jar! Of AIR! From the Catskills! From BEFORE!", got: "I opened it. …I think I opened it." },
    { id: "club", name: "One golf club, left", say: "A golf club! For the left! The right one's in a lake!", got: "I don't golf. I just like to be holding something." },
    { id: "chair", name: "The chair he's sitting on", say: "The chair! That chair! Sir, stand up. Sir!", got: "So now it's MY chair. So why am I standing?" },
];
export const BID = {
    go: "You do it. My voice is at the cleaner's. Bang when it's enough. Don't wait too long. They remember who they are.",
    up: ["{n}!", "{n}. It's for charity. Is it for charity?", "{n}, and I don't even like it!", "All right, all right. {n}."], quiet: ["…", "*looks at the ceiling*", "*looks at his shoes*", "Is it hot in here?"],
    off: ["I wasn't bidding! I was scratching!", "That was a WAVE. I know her.", "My arm fell asleep. Upward."], stare: ["Fine! {n}! Stop LOOKING at me!", "She's looking at me. {n}. Make it stop.", "{n}! I have a family!"], stared: ["*is under the table*", "You looked at me already!"],
    hers: ["{n}! From… you?", "The lady with the hammer bids {n}!"], none: "Nobody. Not even the man who brought it.", mine: "You bought it. From yourself. It's in the van. It's yours. It was yours.",
    buttons: { stare: "Stare", sold: "SOLD!", me: "Bid" },
};
// ── 🌷 the lady with the coat ──
export const MIMI = {
    name: "Mimi. She knows somebody", short: "Mimi", key: "npcWoman", colors: { Top: "#8D6E63", Bottom: "#5D4037", Hair: "#BDBDBD" }, label: "🌷 About your coat…",
    hum: ["*hums, looking at nothing*", "Such lovely flowers. Were. Such lovely flowers WERE.", "What? It's a very full coat."],
    ask: n => (n > 1 ? "What coat? THIS coat? It always rustles. It's from a rustling family." : "These? They were lonely. I'm giving them a ride."), rows: ["Put them back", "Take one more, it suits you", "What flowers? I see nothing"],
    back: "Fine. FINE. A person can't even be a garden any more.", more: "One MORE? …You're the first hostess who ever understood me. I had one who called the POLICE. Over a fern.", blind: "Good girl. You didn't see me. I was never here. I'll see you at the next one.",
    bill: n => `Flowers, ${n} ${n === 1 ? "table" : "tables"} (they left in a coat)`, note: "The flowers are doing very well in my kitchen. They ask about you. M.",
};
