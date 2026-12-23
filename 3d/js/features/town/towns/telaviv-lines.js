// features/town/towns — TEL AVIV's words (signs, Lulu's lines, the people, the street's voices). Hebrew is real, spelled out
// letter by letter here and drawn right-to-left (kit.js drawLines). Jokes are about PEOPLE (the guy with an app idea, the
// matkot players who never miss and never move, the dog with more followers than you) — affectionate; no politics.

export const SIGNS = {
    welcome: ["ברוכים הבאים לתל אביב", "WELCOME TO TEL AVIV", "the beach is that way →  (everything is that way)"],
    tee: ["תל אביב · TEL AVIV"],
    oneWay: "ONE WAY",
    apts: [["BEIT LEV"], ["BEIT HA-YAM"], ["BEIT SHULAMIT"], ["BEIT BAUHAUS (obviously)"], ["BEIT KUGEL-YAFO"], ["BEIT RINA"]],
    // Dizengoff St's shops (Hebrew over English; every business is a parody)
    dizengoff: [
        ["קפה", "CAFÉ CORTADO-ISH"], ["גלידה", "GLIDA SHMIDA"], ["סביח", "SABICH SABABA"], ["בגדים", "VINTAGE (it's new)"],
        ["ספרים", "BOOKS · used · emotionally"], ["חומוס", "HUMMUS & ME"], ["מיץ", "JUICE BAR · 400 KINDS"], ["אופטיקה", "OPTICS · sunglasses, mostly"],
        ["קפה", "CAFÉ LAPTOP · wifi: yes"], ["פלאפל", "FALAFEL DIZZY"], ["מאפייה", "BOUREKAS O'CLOCK"], ["סלולר", "PHONE CASES · PHONE CASES"],
    ],
    dizengoff2: [["קפה", "CAFÉ OAT-MILK-ONLY"], ["גלידה", "GLIDA ON DIZENGOFF"], ["בגדים", "LINEN EVERYTHING"], ["פיצה", "PIZZA TLV · thin, like the parking"]],
    lowClearance: null,
    bqMaybe: null,
};
// the street plaques (Hebrew over English), by street name — towns/telaviv.js puts them on each street's `blade`
export const BLADES = {
    "Rothschild Blvd": ["שדרות רוטשילד", "ROTHSCHILD BLVD"], "Gordon St": ["רחוב גורדון", "GORDON ST"], "Frishman St": ["רחוב פרישמן", "FRISHMAN ST"],
    "Bograshov St": ["רחוב בוגרשוב", "BOGRASHOV ST"], "Allenby St": ["רחוב אלנבי", "ALLENBY ST"], "Sheinkin St": ["רחוב שינקין", "SHEINKIN ST"],
    "Dizengoff St": ["רחוב דיזנגוף", "DIZENGOFF ST"], "HaYarkon St": ["רחוב הירקון", "HAYARKON ST"], "Tayelet": ["טיילת הרברט סמואל", "THE TAYELET · PROMENADE"],
};
// the code-built places' boards (features/telaviv)
export const BOARDS = {
    square: ["כיכר דיזנגוף", "DIZENGOFF SQUARE"],
    beach: ["חוף גורדון", "GORDON BEACH"],
    lifeguard: ["תחנת הצלה", "LIFEGUARD · מציל"],
    sherut: ["מונית שירות · ירושלים · נתב״ג", "SHERUT → JERUSALEM · ✈ AIRPORT"],
    sherutJlm: ["מונית שירות · תל אביב · נתב״ג", "SHERUT → TEL AVIV · ✈ AIRPORT"],
    scooters: ["קורקינטים", "SCOOTERS · BY THE MINUTE"],
    kiosk: ["קיוסק", "KIOSK · iced coffee · ice coffee · ICE COFFEE"],
    gym: ["מתקני כושר", "OUTDOOR GYM"],
    beachbar: ["בר החוף", "THE SANDY SHEKEL · BEACH BAR"],
};

export const LULU = {
    enter: ["Tel Aviv! Everyone's wearing sunglasses. At all times. Indoors too, probably.", "It smells like sunscreen and coffee and the sea. I live here now. (I do not live here.)", "Everything's white and everyone's tan. I'm pink. It's a look."],
    rothschild: ["Rothschild! A whole boulevard that's mostly a café with trees.", "Everyone here has a laptop, an iced coffee and a dog. I have one of three."],
    dizengoff: ["Dizengoff Square. The fountain's doing a show and nobody's watching but me.", "A round square. Tel Aviv just does what it wants."],
    beach: ["THE BEACH. The actual Mediterranean. I'm not crying, it's the sun.", "The sand is hot, the sea is warm, and somebody's playing matkot RIGHT next to my head."],
    stopSign: ["No stop signs. Just scooters. So many scooters."],
    sidewalk: ["Walking on the sidewalk. Watching for scooters. Both directions. Also from above, somehow."],
    leave: ["Bye, Tel Aviv. You were loud and sunny and I loved it."],
    lost: ["Lost them in the crowd. In Tel Aviv that takes one scooter."],
    oneway: [], jam: [], parking: [], hazards: [], asp: [], sweeper: [], underpass: [], pizza: [], bakery: [], pkwy: [], college: [], carsvc: [],
};
export const GROUP = { from: "TLV BEACH CREW (311)", emoji: "🏖️", color: "#0288D1" };
export const GOSSIP = {
    enter: ["pink-haired girl on Rothschild. from BROOKLYN. she asked where the beach is. it's EVERYWHERE babe", "new girl in town!! someone tell her about the scooters before the scooters do"],
    honk: ["who's honking on Rothschild?? there are no cars, it's all scooters and feelings"],
    leave: ["the pink girl left the beach. the matkot guys didn't notice. they never notice"],
    cops: ["police on the Tayelet. on bikes. in shorts. very relaxed."],
    stopSign: [], crash: [], jack: [], sidewalk: [], geese: [], oneway: [], asp: [], train: [],
};
export const BUBBE = { from: "BUBBE", emoji: "👵", color: "#E91E63", lines: [
    "Tel Aviv?! Wear a hat. Sunscreen. A HAT. And call your mother, she's worried about the sun.",
    "Your cousin Rina lives near Dizengoff. She says she'll show you around. She won't, she's busy, but she says it.",
] };

// ── people you can talk to on foot (jokes about them, affectionately) ──
export const PEOPLE = {
    appguy: { name: "The guy with an app idea", key: "town_agent", colors: { Tie: "#00897B" }, lines: [
        "Okay so hear me out: it's like Uber, but for hummus. I have the logo. I don't have anything else.",
        "We're pre-seed. Pre-pre-seed. We're at the seed's grandparents.",
        "You're American? Do you know any investors? Does your Bubbe invest? Bubbes love apps.",
        "This is my office. This bench. The wifi comes from that café. Please don't tell the café.",
    ] },
    dogmom: { name: "The dog with more followers than you", key: "npcWoman", colors: { Top: "#F8BBD0", Bottom: "#FFFFFF" }, lines: [
        "He's got 40k followers. I have 312. He's the brand. I'm the… person who holds the leash.",
        "Don't look him in the eye, he's working. He's doing a sponsored walk.",
        "His name is Shnitzel. He's a sabra — prickly on the outside, sweet on the inside, scared of pigeons.",
    ] },
    lifeguard: { name: "The lifeguard on the megaphone", key: "town_brooklyn", colors: { Top: "#D32F2F", Hat: "#FFFFFF" }, lines: [
        "MA'AM! THE MAN IN THE BLUE HAT! YES YOU! COME BACK IN, THAT'S CYPRUS!",
        "Black flag no, white flag yes, red flag ask me. I'm always here. I'm always on this megaphone.",
        "Sunscreen! I say it every hour. Nobody listens. Then at four o'clock, everybody is a tomato.",
    ] },
    surfer: { name: "The surfer waiting for a wave", key: "npcMan", colors: { Top: "#26A69A", Bottom: "#1565C0" }, lines: [
        "The waves are coming. Any minute. Since Tuesday.",
        "The Mediterranean is like a bathtub, sister. A very big, very salty bathtub.",
    ] },
    sherutTlv: { name: "The sherut driver with opinions", key: "town_brooklyn", colors: { Top: "#FFEB3B", Hat: "#5D4037" }, lines: [
        "Jerusalem? We go when it's full. Get in, you make it fuller.",
        "Highway 1, forty-five minutes. Fifty with traffic. Two hours with my cousin's opinions.",
        "In Jerusalem they walk slow. In Tel Aviv they scoot fast. Me? I sit. It's a good job.",
    ] },
    tourist: { name: "The tourist with a selfie stick", key: "npcMan", colors: { Top: "#FF7043", Bottom: "#8D6E63" }, lines: [
        "Can you take a picture? No — with the SEA. And the sunset. And me. And my wife. Where's my wife?",
        "Is it always this sunny? We came from Toronto. I don't understand any of this.",
    ] },
};
export const LULU_REPLY = ["…Okay!", "Love that for you.", "I'm just visiting!", "Sababa! …I've been dying to say that.", "Noted.", "Todah! Bye! Both!"];

// ── voices of the street ─────────────────────────────────────────────────
export const JAM_YELLS = ["Yalla!", "Slicha! Scooter!", "Achi, move!"];
export const GOOSE = ["coo."];
export const BIKE_YELLS = ["Slicha!", "On your left!", "Scooter! SCOOTER!"];
export const DRIVER_YELLS = ["Yalla!", "Slicha!"];

// ── the phone's local news ───────────────────────────────────────────────
export const KVETCH_TITLE = "The Tel Aviv Kvetch";
export const KVETCH = [
    { h: "Man on Rothschild pitches app to ficus tree", b: "Tree 'not ready to commit at this stage'." },
    { h: "Matkot players finish 4-hour rally", b: "Ball lost. Friendship: intact. Sunburn: severe." },
    { h: "Dog on Dizengoff passes 40,000 followers", b: "Owner still at 312. 'I'm happy for him.'" },
    { h: "Scooter parked in the middle of the sidewalk", b: "Neighbors shocked, then remember it's every scooter." },
    { h: "Weather", b: "Sunny. Then sunnier. Then the sea breeze, then a sunset everyone films." },
    { h: "Café runs out of oat milk", b: "Rothschild in mourning until 11:15." },
];
export const KVETCH_LIVE = {};
