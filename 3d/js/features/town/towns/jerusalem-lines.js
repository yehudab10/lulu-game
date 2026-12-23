// features/town/towns — JERUSALEM's words (signs, Lulu's lines, the people, the street's voices). Hebrew is real, spelled
// out letter by letter here and drawn right-to-left (kit.js drawLines). Jokes are about PEOPLE (the tour group, the shuk's
// "special price", the seminary girls, the taxi driver's opinions) — never about the city's holy places (ISRAEL.md › Tone).

export const SIGNS = {
    welcome: ["ברוכים הבאים לירושלים", "WELCOME TO JERUSALEM", "comfortable shoes strongly advised"],
    tee: ["ירושלים · JERUSALEM"],
    oneWay: "ONE WAY",
    // the stone blocks' names (a small brass plate by the door)
    apts: [["BEIT KUGEL"], ["BEIT HA-SHOMER"], ["BEIT YOSEF"], ["BEIT MIRIAM"], ["BEIT HA-KEREM-ISH"], ["BEIT SHALOM"]],
    // Yaffo St's storefronts (Hebrew over English; the businesses are parodies)
    yaffo: [
        ["פלאפל", "FALAFEL SHMALAFEL"], ["קפה", "CAFÉ AU LAKEWOOD"], ["ספרים", "BOOKS · SFARIM · MORE BOOKS"], ["מאפייה", "YAFFO BAKERY"],
        ["שווארמה", "SHAWARMA KING (self-crowned)"], ["פיצה", "PIZZA YAFFO · since lunch"], ["אופטיקה", "OPTICS · see you soon"], ["סלולר", "CELLULAR · SIM CARDS · KVETCHING"],
        ["גלידה", "GLIDA GLIDA"], ["נעליים", "SHOES FOR THE STEPS"], ["יודאיקה", "JUDAICA ETC."], ["מכולת", "MAKOLET 24/6"],
    ],
    // Ben Yehuda's: cafés, souvenirs, the American kids' haunts
    benyehuda: [
        ["קפה", "CAFÉ HILLEL-ISH"], ["מזכרות", "SOUVENIRS · T-SHIRTS · MORE T-SHIRTS"], ["גלידה", "BEN YEHUDA GELATO"], ["יודאיקה", "SILVER & SONS JUDAICA"],
        ["פלאפל", "FALAFEL #1 (there are 6)"], ["קפה", "CAFÉ AMERICANO-ISH"], ["ממתקים", "SWEETS FOR THE SWEET"], ["שווארמה", "SHAWARMA ON BEN YEHUDA"],
    ],
    yaffo2: [["בגדים", "CLOTHES · TODAY ONLY · (every day)"], ["פלאפל", "THE OTHER FALAFEL"], ["קפה", "CAFÉ GATE"], ["מזכרות", "SOUVENIRS · BEST PRICE (ask)"]],
    iriya: ["עיריית ירושלים", "JERUSALEM CITY HALL"],
    lowClearance: null,
    bqMaybe: null,
};
// the street plaques (Hebrew over English), by street name — towns/jerusalem.js puts them on each street's `blade`
export const BLADES = {
    "Yaffo St": ["רחוב יפו", "JAFFA RD · YAFFO ST"], "Agrippas St": ["רחוב אגריפס", "AGRIPPAS ST"], "HaNevi'im St": ["רחוב הנביאים", "HANEVI'IM ST"],
    "Kiach St": ["רחוב כיאח", "KIACH ST"], "Machane Yehuda St": ["רחוב מחנה יהודה", "MACHANE YEHUDA ST"], "Strauss St": ["רחוב שטראוס", "STRAUSS ST"],
    "Ben Yehuda St": ["רחוב בן יהודה", "BEN YEHUDA ST"], "Shivtei Israel St": ["רחוב שבטי ישראל", "SHIVTEI ISRAEL ST"], "David St": ["רחוב דוד", "DAVID ST"],
};

export const LULU = {
    enter: ["Jerusalem. JERUSALEM. Okay, I'm not crying, the stone is just very bright.", "Everything is made of the same stone. It's like the whole city matches.", "Bubbe said 'walk everywhere'. Bubbe did not mention the hills."],
    train: ["The light rail! It's a train, but polite.", "Ding-ding! That tram has better manners than the B.", "A train IN the street. With people just… crossing. Bold."],
    benyehuda: ["Ben Yehuda! Every American in Israel is on this street right now. Hi, everyone.", "Six falafel places and they're ALL number one."],
    zion: ["Zion Square. A tour group, a guitar, a guy selling bracelets, and me.", "Everyone here is either lost or giving directions. Sometimes both."],
    gate: ["Jaffa Gate. The walls are… older than Bubbe. Older than Bubbe's Bubbe.", "Okay. Deep breath. The Old City."],
    stopSign: ["No stop signs. No cars. Just people. Lots of people."],
    sidewalk: ["Everyone walks in the middle here. I'm walking in the middle."],
    leave: ["Bye, Jerusalem. I'll be back. Everyone says that. I mean it."],
    lost: ["Lost them in the crowd. In Jerusalem that takes four seconds."],
    oneway: [], jam: [], parking: [], hazards: [], asp: [], sweeper: [], underpass: [], pizza: [], bakery: [], pkwy: [], college: [], carsvc: [],
};
export const GROUP = { from: "JLEM YEAR-IN-ISRAEL GIRLS (218)", emoji: "🇮🇱", color: "#1565C0" };
export const GOSSIP = {
    enter: ["new girl on Ben Yehuda!! pink everything. is she from Lakewood?? she's from BROOKLYN", "someone's cousin just landed. which someone. ALL of us have a cousin landing"],
    train: ["light rail is running!! (it's always running. we just like saying it)", "the tram dinged at me personally"],
    honk: ["who's honking on Yaffo?? there are no CARS on Yaffo"],
    leave: ["she left Ben Yehuda. the falafel guy is devastated. (he says that about everyone)"],
    cops: ["police on Yaffo, walking. very calm. calmer than us."],
    stopSign: [], crash: [], jack: [], sidewalk: [], geese: [], oneway: [], asp: [],
};
export const BUBBE = { from: "BUBBE", emoji: "👵", color: "#E91E63", lines: [
    "You're in Jerusalem?! Bring me back a halva. The GOOD halva. From the shuk. You'll know.",
    "Wear a sweater. It's Jerusalem, it gets cold at night. Even in summer. ESPECIALLY in summer.",
] };

// ── people you can talk to on foot (affectionate: the jokes are about them, not about anything holy) ──
export const PEOPLE = {
    guide: { name: "The tour guide with a flag", key: "town_agent", colors: { Tie: "#1565C0" }, lines: [
        "Group! GROUP! Matching hats, people, that's what the hats are FOR!",
        "On your left: three thousand years of history. On your right: a falafel stand. Ten minutes for both.",
        "Shira? Where's Shira? Somebody find Shira. Every group has a Shira.",
        "You're not in my group. You could be. Hat's twelve shekels.",
    ] },
    seminary: { name: "Seminary girl from Five Towns", key: "npcWoman", colors: { Top: "#F48FB1", Bottom: "#263238" }, lines: [
        "OMG are you also on your year?? No? You should do a year. Do a year!",
        "We've had four iced coffees today. It's a Ben Yehuda thing. It's a tradition. Since Tuesday.",
        "My Israeli cousin says I talk like a tourist. I AM a tourist. A tourist with a LOT of feelings.",
    ] },
    busker: { name: "The busker with a guitar", key: "town_brooklyn", colors: { Top: "#6A1B9A", Hat: "#212121" }, lines: [
        "Requests? I know every Carlebach song and one Beatles song. The one Beatles song is a Carlebach song now.",
        "Tips go in the case. Compliments go in the case. Business cards go in the case. It's a big case.",
        "I came here for a semester in 1998.",
    ] },
    sherut: { name: "The sherut driver with opinions", key: "town_brooklyn", colors: { Top: "#ECEFF1", Hat: "#5D4037" }, lines: [
        "Airport? The sherut goes when it's full. It's never full. It's a philosophy.",
        "Don't take Begin, take Herzl. Don't take Herzl, take Begin. Okay, take nothing, walk, you're young.",
        "My cousin is in Brooklyn. Flatbush. You know him? Moshe? Tall? Everybody knows Moshe.",
    ] },
    bochur: { name: "The Lakewood bochur on his year", key: "town_bochur", lines: [
        "I'm here for the year. Which year? It's my third year of my year.",
        "My mother sends a care package every week. It's mostly peanut butter. They HAVE peanut butter here.",
        "You're from Midwood? I'm from Lakewood. Don't tell anyone we talked.",
    ] },
    savta: { name: "The savta on the bench", key: "town_mom", colors: { Top: "#8D6E63" }, lines: [
        "Sit, motek. You came from America? You look thin. Everybody from America looks thin.",
        "My grandson is a pilot. My other grandson is a pilot. The third one is 'finding himself'. He's in India.",
        "In my day the tram was a donkey. Also slow. Also full.",
    ] },
    commuter: { name: "The man waiting for the tram", key: "npcMan", colors: { Top: "#455A64", Bottom: "#263238" }, lines: [
        "Next tram in two minutes. The sign says so. The sign doesn't lie. The sign exaggerates.",
        "You need a Rav-Kav card. Everybody needs a Rav-Kav card. Nobody knows where to get one.",
    ] },
};
export const LULU_REPLY = ["…Okay!", "Love that for you.", "I'm just visiting!", "Todah! …That means thank you. I think.", "Noted.", "Shalom! Bye! Both!"];

// ── voices of the street ─────────────────────────────────────────────────
export const JAM_YELLS = ["Yalla!", "Excuse me! Slicha!", "Group! This way!"];
export const GOOSE = ["coo."];
export const BIKE_YELLS = ["Slicha!", "On your left!", "Scooter coming!"];
export const DRIVER_YELLS = ["Yalla!", "Slicha!"];

// ── the phone's local news ───────────────────────────────────────────────
export const KVETCH_TITLE = "The Jerusalem Kvetch";
export const KVETCH = [
    { h: "Tour group loses one member on Ben Yehuda", b: "Found at the gelato place. 'I never left the group. The group left ME.'" },
    { h: "Light rail on time", b: "Riders suspicious. 'What do they know that we don't?'" },
    { h: "Shuk vendor offers 'special price'", b: "Price turns out to be the same as the sign. 'Special because it's for YOU.'" },
    { h: "American seminary girls discover iced coffee", b: "Again. Every September." },
    { h: "Weather", b: "Sunny, then cold, then someone's Savta tells you to wear a sweater." },
    { h: "Busker on Zion Square learns a second song", b: "Crowd: 'Play the first one.'" },
];
// ── 💬 SAY HI to someone in the street (ci/jlm3: the crowd's own people — homes/crowd.js; `crowd.talk` + per spot) ──
export const CROWD_TALK = {
    general: ["Shalom! First time in Jerusalem? You have the face. Enjoy it!", "You need directions? I'll give you directions. Maybe not the right ones, but with love.",
        "From America? My cousin is in America. Teaneck. You know him? Tall. Glasses.", "Drink water! It's Jerusalem. Everyone will tell you. I'm telling you.",
        "Try the falafel on the corner. Not THAT corner. The other corner.", "Sit, have a coffee. Nobody runs on Ben Yehuda. Only tourists run.",
        "My grandson learns near here. Very smart boy. Never calls.", "You're thin. Go to What There Is, on Ben Yehuda. Don't ask what there is.", "The stones are slippery when it rains. It never rains. But be careful.",
        "Welcome, welcome! Don't buy the first thing you see. Buy the second.", "You walk fast. You'll live here a month, you'll walk slower. And louder."],
    busker: ["He knows four songs. He plays them very well.", "Shh — this is the good part. They're all the good part.", "I come every day. I'm his biggest fan. I'm his only fan who pays."],
    guide: ["Group! Group! Stay with the flag! The flag is your mother now!", "Three more stops, then gelato. I promised. I always promise.", "Left, everyone. My LEFT."],
    tourist: ["We're doing 'Jerusalem in a day'. We are very tired in a day.", "Our guide says this is the best street. She said that about the last one.", "Where's the bathroom? Asking for the whole group."],
    cafe: ["Third coffee. The waiter stopped asking.", "Sit, sit! Pull up a chair, the waiter will find you. Eventually.", "Best people-watching in the world, this table."],
    seminary: ["We're on a break between classes! The break is the best class.", "OMG, are you visiting too? Which seminary? …None? Iconic.", "We've had four iced coffees. We're fine. We're VIBRATING."],
    tram: ["Next tram in two minutes. The sign said two minutes five minutes ago.", "It comes, it stops, the doors open — you just hop on. Easy.", "I ride it to work. I ride it home. I know every bump. Like family."],
    vendor: ["For you, special price! Same as the sign. But SPECIAL.", "Taste, taste! Tasting is free! Buying is also very nice.", "Achoti! Where are you going? Everything good is HERE."],
    shopper: ["Two kilo tomatoes, one kilo cucumbers, and a fight about the price. Every week.", "Don't buy from the first stall. Look first. Then buy from the first stall.", "The smell of this place! I could live on the smell."],
    crush: ["Friday! Everybody's here! Hold your bag, keep your elbows friendly!", "Challah, flowers, fish — in that order, before the siren!", "It's a crush, motek. Go with it. Like a river."],
};
export const KVETCH_LIVE = {
    train: { h: "Tram rings bell at pink-haired tourist", b: "'It was a friendly ding,' says the driver." },
};
