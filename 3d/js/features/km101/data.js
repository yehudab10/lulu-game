// features/km101/data.js — 🐪 KILOMETER 101, as data (roadmap 110 part 14, ci/il-road): prices, the twenty salads, everybody's words.
// The cook is a Jerusalem man who takes "I'm full" personally. The host by the coals is the wise one, never the joke. The camel always wins.
export const SWITCH = { on: true };          // (?km101=0)
export const ROOM = "km101", ID = "km101", NAME = "Kilometer 101";
/** Coins only go out. meal: the twenty salads · milk: a bag of The Milk · box: salads for the road. fed / quick: minutes. */
export const PRICE = { meal: 12, milk: 4, box: 6, fedMins: 60, milkMins: 8 };
/** The table: bites a plate has, how much a bite fills her (light · normal · heavy), what a glass of lemonade takes off, how many glasses;
 *  a trip = plates Moshiko brings at once; away / look = seconds he has his back turned / watches. */
export const EAT = { bites: 2, full: { l: 0.036, n: 0.053, h: 0.08 }, lemon: 0.17, glasses: 3, trip: 4, bite: 0.85, give: 0.75, away: [3.4, 5.2], look: [1.7, 2.4], mind: 7 };

const s = (id, name, w, c, say) => ({ id, name, w, c, say });
export const SALADS = [
    s("k_cuc", "cucumber and tomato", "l", ["#6FA84A", "#C9452F", "#8CBF5C", "#D4583C"], "Cut so small I can't tell who's who."),
    s("k_egg1", "burnt eggplant", "n", ["#6B4A3A", "#EADBB8", "#5A3C30", "#7D5A45"], "He burned it. On PURPOSE. It's the best thing I ever ate."),
    s("k_tah", "tahini", "h", ["#EFE3C4", "#E6D6AE", "#F6EDD6"], "I'd like to live in this. A small house. No windows."),
    s("k_car", "Moroccan carrots", "l", ["#E8822A", "#F0953A", "#5E8C3A"], "Sweet! No. HOT! No. ...Sweet."),
    s("k_beet", "beets", "l", ["#8E2450", "#A03262", "#7A1D44"], "I'm pink on the inside now too."),
    s("k_corn", "corn", "n", ["#F2C94C", "#E8B93A", "#C9452F"], "This is from a can. He'll never say it. I'll never say it."),
    s("k_cab1", "white cabbage", "l", ["#EEF0DC", "#DDE6C4", "#F7F7EA"], "Cabbage. It did its best."),
    s("k_cab2", "purple cabbage", "l", ["#7C5A9A", "#9575B0", "#6A4888"], "The other cabbage. They don't talk."),
    s("k_mat", "matbucha", "n", ["#B83A2A", "#C94F35", "#A03022"], "Hot. Hot! Fine. HOT. Fine."),
    s("k_hum", "hummus", "h", ["#E3C991", "#D9BC7F", "#C0A02A"], "One corner. Just one corner. Who's counting corners?"),
    s("k_tur", "Turkish salad", "n", ["#C94F35", "#B83A2A", "#6FA84A"], "It's red. It's strong. It has a mustache, somehow."),
    s("k_pot", "potato salad", "h", ["#F0E2B4", "#E6D59C", "#7FA850"], "This is a whole other lunch pretending to be a salad."),
    s("k_mush", "mushrooms", "n", ["#B09070", "#957555", "#C9AE8C"], "Slippery. We went around the plate twice."),
    s("k_oli", "cracked olives", "l", ["#5E6B34", "#74824A", "#4B5B32"], "They cracked them. The olives had it coming."),
    s("k_pic", "pickles", "l", ["#7CA340", "#688F34", "#94B858"], "Crunch. That one had an echo."),
    s("k_lab", "white cheese with za'atar", "n", ["#FAF6EA", "#EFE8D4", "#6E7A42"], "Cold! In the desert! That's a magic trick."),
    s("k_pep", "roasted peppers", "l", ["#C9452F", "#E0A030", "#B83A2A"], "Soft as an apology."),
    s("k_len", "lentils", "h", ["#8A6A42", "#75582F", "#A07E50"], "Heavy. These lentils own land."),
    s("k_egg2", "fried eggplant", "n", ["#4F3428", "#6B4A3A", "#8A5F48"], "MORE eggplant? He looked me in the eye and said \"different.\""),
    s("k_mys", "the one nobody knows", "n", ["#B9A24A", "#7C8C5A", "#A8703C"], "What IS it? \"It's good,\" he says. That's not a what."),
];
export const LEMON = "Lemonade. With mint. There's room again! Where did it go? Don't ask.";

export const WHO = {
    moshiko: { name: "Moshiko", key: "npcMan", colors: { Top: "#F4F1E6", Bottom: "#2E3A44", Hair: "#2B2320" }, emoji: "👨‍🍳", color: "#A8503C" },
    mazal: { name: "Mazal", key: "npcWoman", colors: { Top: "#3F7FA6", Bottom: "#7A5440", Hair: "#5D2E1F" }, emoji: "🥛", color: "#3F7FA6" },
    salim: { name: "Salim", key: "npcMan", colors: { Top: "#5E7F78", Bottom: "#E9E2D0", Hair: "#CFCFCB", Kippah: "#F5F0E4" }, emoji: "🫖", color: "#7A6A4A" },
};
/** Who is passing through: they sit at the tables, a few at a time (people of the sherut line come by themselves; these are from the cities). */
export const VISITORS = {
    nissim: { name: "Nissim from Ben Yehuda", key: "npcMan", colors: { Top: "#F7F7F2", Bottom: "#1F2A2E", Hair: "#BDBDBD" }, say: ["You didn't see me. I'm not here. I'm in my restaurant.", "How's his eggplant? Don't tell me. ...Tell me. ...DON'T tell me.", "Twenty salads. Twenty! I do eight. Eight is a number. Twenty is a cry for help."] },
    ruchie: { name: "Dodah Ruchie", key: "npcWoman", colors: { Top: "#6A3B7A", Bottom: "#3F5A4A", Hair: "#8A5A3A" }, say: ["I drove three hours for the milk. I told my husband I went to the bank.", "You're here ALONE? With a CAMEL? Sit down, eat something, call your mother.", "I'm not buying six bags. I'm buying two bags, three times."] },
    zvika: { name: "Zvika", key: "npcMan", colors: { Top: "#4E7CA1", Bottom: "#3A3A44", Hair: "#9E9E9E" }, say: ["I played the camel at shesh-besh. I don't want to talk about it.", "She doesn't even look at the board. She looks at YOU."] },
    moti: { name: "Moti the guide", key: "npcMan", colors: { Top: "#D07A3A", Bottom: "#6B705C", Hair: "#5D4037" }, say: ["On your left: nothing. On your right: nothing. In the middle: lunch.", "People ask what's special here. I say, look around. They say, there's nothing. I say, EXACTLY."] },
    couple: { name: "a man with a bag of The Milk", key: "npcMan", colors: { Top: "#8D6E9C", Bottom: "#37474F", Hair: "#212121" }, say: ["We drove four hours. We'll drink it in four minutes. Then we'll sit in the car and be quiet.", "My wife thinks we're at her mother's. Her mother is at table three."] },
    bride: { name: "a bride", key: "npcWoman", colors: { Top: "#FBF8F0", Bottom: "#F2ECDF", Hair: "#5D4037" }, say: ["The photographer wanted desert. I wanted hummus. It's my day.", "Don't tell anyone there's tahini on it. It's an ivory dress NOW."] },
    trucker: { name: "a truck driver", key: "npcMan", colors: { Top: "#B0483C", Bottom: "#2E4057", Hair: "#7A6A5A" }, say: ["I haul sand. TO the desert. It's a contract. I don't ask.", "I've stopped here every day for nine years. Today Moshiko nodded at me."] },
    twins: { name: "a lady with a neck pillow", key: "npcWoman", colors: { Top: "#4F8E6E", Bottom: "#5B3A66", Hair: "#C9C9C9" }, say: ["Is this the beach? ...Is it NEAR the beach? ...Is there a beach?", "The bus left without me in 2019. I like it here."] },
};
/** What the people of the sherut line say when they turn up here. */
export const REGULARS = {
    menashe: "I used to stop here with a bus of fifty. He fed all fifty. Two never left.", nahum: "The food took nine seconds. I had nothing to be angry about. I'm furious.", pnina: "It's the DESERT and I'm cold. Feel my hand. FEEL it.", avram: "Finally. Somebody else's weather.",
    zehava: "His peppers? Fine. FINE. I'm sending my son here so he'll miss mine.", sima: "I told him: less salt. He told me: less Sima. I respect that.", tova: "Moshiko's single, you know. So is the camel. I'm working on both.", yigal: "There's no signal here. I've been listening to myself for an hour. I'm a lot.",
    reuven: "He served me watermelon. MY watermelon. I sold it to him this morning. It tasted better. How?", dganit: "And here, friends, is where every tour ends. Nobody gets back on the bus.", eli: "I ordered \"a little something.\" It is a mistake in every language.", orna: "Shmulik met his cousins behind the kitchen. They have nothing in common.", uri: "I wrote a song about the eggplant. The camel left.", bentzi: "I'm selling him an automatic salad spinner. It spins the table.", gidi: "I have four hours of leave. It's eleven salads per hour minus the nap.",
};

export const L = {
    title: "Kilometer 101", tag: "there is food",
    arrive: ["It's very quiet. Then you smell it.", "There's nothing here. There's nothing, and then there's lunch.", "The camel's looking at me. She looked first."],
    greet: ["Sit! You're thin. You're not thin? You're THINNER than you could be. Sit!", "Finally! We've been waiting for you. Who are you? Doesn't matter. SIT."],
    greetBack: { insulted: "It's the one who was FULL. I remember. I've been cooking since you left. Sit down.", box: "The one with the box! What did your mother say? Don't tell me, I'll cry on the grill. Sit!", mother: "My mother asks about you. I told her you're eating. Don't make me a liar.", camel: "You fed my beets to a camel. She asked for the recipe. SIT.", all: "The Twenty Club! Everybody quiet, a professional is eating!" },
    greetRows: ["Is there a menu?", "Something small, please", "Just looking"],
    menu: "A menu is for people who don't trust each other. Sit.", small: "Small! She said SMALL! Write it on the wall, we'll laugh tonight. Sit.", look: "Look, look. With your mouth closed it's just furniture.",
    shut: "Shabbos. The grill sleeps, I sleep. There's cold water and there's Salim. After the stars come out, come hungry.",
    bring: ["This is nothing. This is so your hands have something to do.", "I didn't bring you salads. I brought you NEWS.", "You didn't order it? Of course you didn't order it. Do you order rain?", "These are the small ones. Move your elbow.", "And these you only get if I like your face. Last ones. For now."],
    tasted: ["You took ONE bite of the {x}. What did it do to you?", "The {x} is waiting. It has feelings. It has GARLIC.", "In my mother's house a plate goes back EMPTY."],
    caught: ["To the CAMEL?! I'll bring you two more. For you AND for her.", "I SAW that! My own beets! In my own desert!"],
    gave: ["(Madam takes it. The plate too. The plate comes back.)", "(She chews. She looks at you. She'd have used more lemon.)", "(It's gone. There are no witnesses. There's one, and she's a camel.)"],
    full: "Full? FULL? What's full? I just started! What did I do to you?",
    fullRows: ["It was perfect. I can't move", "Wrap it up for my mother", "Who taught you to cook like this?", "Madam's still hungry"],
    fullSay: ["\"Perfect,\" she says. And leaves the lentils. You hear that, Mazal? We should close.", "For your MOTHER? Mazal! The good box! The one with the lid that fits!", "...My mother. Standing on a crate, because of the stove. Excuse me. It's the onions. There are no onions.", "She's ALWAYS hungry. She's a camel. She's got a second one of those on her back. ...Fine. FINE. You're funny. Eat a date."],
    early: "Up? Where, up? Sit, there's a second... She's up. She got UP, Mazal.",
    all: "She tried ALL of them. All twenty. Mazal, turn off the radio. ...Give me the marker.",
    bill: n => `The salads are nothing. The pita is ${n} coins.`, billRows: n => [`Pay for the pita · ${n} 💰`, `Pay, and something for the kitchen · ${n + 3} 💰`],
    paid: "Go in health. Come back in hunger.", tipped: "What's this? For ME? Take a pickle. Take the jar.", poor: "No money? Who asked for money? There's a mountain of cucumbers back there. Small. Smaller. SMALLER.", peeled: "Look at that! Not one the same size as another. It's ART. We're even.",
    milk: ["The Milk. One bag or two? Nobody ever said one.", "You bite the corner, you squeeze, you close your eyes. In that order. ORDER matters."],
    milkRows: (n, have) => [`Drink one here · ${n} 💰`, `One for the road · ${n} 💰`].concat(have ? [`I have ${have} in my bag already`] : []), milkPoor: "Four coins, motek. For a cow's whole morning.",
    sip: ["Oh. OH. This is why people have cars.", "I understand the four hours now. I'd have walked.", "I can hear colors. Brown. I can hear brown."], burst: ["It's on the ceiling. It's on NISSIM. It's on the ceiling.", "PSHHHT! ...It's good for the skin, says Mazal. She's laughing at me."],
    toGo: "Straight into the cold bag. If it gets warm, don't tell me. I'd have to sit down.",
    camel: ["(Madam looks at your shoes. She has decided not to say anything.)", "(She lets you scratch behind the ear. It's a privilege. There's a waiting list.)", "(She breathes on you. It was a long breath. It contained opinions.)", "(She looks at your plate, then at you, then at the horizon. The horizon agrees with her.)"],
    camelSalim: ["She says you chew fast. She isn't criticizing. She's worried.", "You ask is she mine? I feed her, I walk her, I wait for her. So, I'm hers.", "Nobody rides Madam. One man asked her once. She's still thinking about it.", "She likes you. She stood on your shadow. She doesn't stand on just any shadow."],
    tea: "Sit. The sand's still warm. The first glass is for the road behind you.",
    teaRows: ["Drink the tea", "Where are you from, Salim?", "Is it always this quiet?"],
    from: "From here. My father was from here. When I was a boy I asked him, what's over that hill? He said, another one. I walked and looked. He was right. It's a very good hill.",
    quiet: "It isn't quiet. Listen. ...That's the quiet talking. City people think it's empty because nobody's selling.",
    tea2: "The second glass is for the road ahead. You don't know it yet. Blow on it.", tea3: "The third glass is for nothing at all. That's the good one.",
    teaEnd: ["Whoever's in a hurry arrives early and has to wait. Whoever sits, arrives.", "You came for the milk. Everybody comes for the milk. The ones who come back, come back for the sky.", "Somebody gave you a road, a glass and a sky. Say thank you to one of them."],
    van: "🚐 THE SHERUT · WHERE TO?", vanAsk: "You ate? You smell like you ate. Where to?",
    home: { milk: n => `What's this in my refrigerator?? In a BAG? I had one sip. When's the next flight? (${n === 1 ? "It's finished" : "They're finished"}.) 🥛`, box: "Who made this eggplant? Tell him his mother did a good job. The box I'm keeping. 🍆" },
    wall: ["THE TWENTY CLUB", "they ate it ALL"], sign: ["ק״מ 101", "KILOMETER 101", "THERE IS FOOD"], board: ["MENU", "(sit down)"],
};
