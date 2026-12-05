// features/hotel/data.js — 🛎️ THE TKA HOTEL by JFK: every name, number and line (roadmap 48 b).
//
// A parody of the 1962 jet-age flight-centre hotel at JFK (the owner, 2026-12-04: "the perfect idea for a hotel… Parody
// somewhat. But try to mimic it as close as possible… a real actual place and look similar"). Its OWN parody name and
// airline — Trans Kugel Airlines, the old jet-age parent of the airport's Kugel Air — no real names, logos or marks.
// Jokes about people only, warm; nothing holy as a prop.

export const NAME = "The TKA Hotel";
export const AIRLINE = "Trans Kugel Airlines";
export const SIGN = { big: "TKA", line: "HOTEL", sub: "THE FLIGHT CENTER · SINCE 1962" };
export const PLANE = "the Kugelstellation";

/** Where it stands — the airport's own frame (features/airport/layout.js: f along the terminal, r out from the highway):
 *  the open ground west of Terminal 4½ (f −95), inside the landside fence (f −175, r 245), facing the kerb road (r 190).
 *  The head house (the winged shell) is centred at (f, r); the guest wing + its rooftop pool stand behind the runway
 *  fence (airside, looked at — never walked); the old propeller plane sits on the plaza to the west. */
export const AT = { f: -121, r: 222, plane: { f: -160, r: 216 }, wing: { f: -136, r: 262 } };
/** The head house in its own frame (x along f, z along r — the front, glass, faces −z: the road). */
export const HEAD = { w: 44, d: 26, glassZ: -10.5, door: { x: 0, z: -14.8 }, roof: 8.2, tip: 15.5 };

/** The lounge's split-flap board: silly destinations (rows flip on the shared clock — every player sees the same board). */
export const FLAPS = [
    ["BNEI BRAK", "TK 18"], ["MONSEY VIA PALISADES", "TK 613"], ["BUBBE'S HOUSE", "TK 1"], ["BORO PARK", "TK 770"],
    ["THE CATSKILLS 1962", "TK 54"], ["MIAMI (PESACH)", "TK 15"], ["CHELM", "TK 0"], ["LAKEWOOD (VIA RT 9)", "TK 9"],
    ["KASRILEVKE", "TK 36"], ["THE MOON", "TK 7"], ["YOUR CHAVRUSA'S", "TK 2"], ["TEANECK", "TK 201"],
    ["CROWN HEIGHTS", "TK 718"], ["A WEDDING (LATE)", "TK 11"], ["ATLANTIC CITY BUFFET", "TK 26"], ["KIRYAS JOEL", "TK 845"],
];
export const STATUS = ["ON TIME", "BOARDING", "DELAYED", "KVETCHING", "SHLEPPING", "NU?", "ARRIVED", "LOST LUGGAGE", "DAVENING", "EATING"];
export const FLAP = { rows: 6, cols: 20, every: 26, flipSecs: 1.6 };

/** The people of the lounge (period uniforms: the jet-age red + cream). */
export const DESK = { name: "Doris (front desk, since 1962)", colors: { Shirt: "#C62828", Pants: "#1A237E", Hair: "#3E2723" } };
export const BAR = { name: "Sid (the bar)", colors: { Shirt: "#FFF8E1", Pants: "#212121", Hair: "#9E9E9E" } };

export const LINES = {
    arrive: ["Oh. Oh WOW. It's like a bird made of kugel.", "It's so… swoopy.", "Ima would say 'who needs a hotel next to the airport'. Ima has never seen THIS."],
    desk: [
        "Welcome to the TKA! Checking in, or just here to stare at the ceiling like everybody else?",
        "Our rooms are soundproofed. You'll see planes take off and hear NOTHING. Like a silent movie about leaving.",
        "Every room has a rotary phone. It works. Nobody under sixty knows how.",
        "We had a guest in 1964 who asked for a room 'not facing the airport'. He's still looking.",
    ],
    deskSoon: "Rooms are being made up, dear. Very nice rooms. Very swoopy. Come back soon!",
    bar: [
        "What'll it be? Seltzer with a twist, seltzer without a twist, or the house special: seltzer with a story.",
        "In 1962 a man ordered a Shirley Temple and tipped me a whole kugel. Best night of my life.",
        "Two Cokes for the couple by the window? They've been on the same Coke since six.",
    ],
    board: ["*clack-clack-clack* …it's so satisfying.", "BUBBE'S HOUSE: DELAYED. …accurate.", "Who flies to CHELM? …actually, don't answer.", "I could watch this board all day. I might."],
    lounge: ["*sinks into the red* …I live here now.", "This carpet is the reddest thing I've ever sat on.", "Sunken lounge. Sunken Lulu."],
    tube: ["A red tube. To the rooms. Like a time machine with carpet.", "The rooms are up the tube — I need a key from the desk first."],
};

/** 💑 THE SHIDDUCH DATE — the affectionate comedy (people only, warm): two Cokes, long silences, the same three questions,
 *  a shadchan on the phone for a report, someone's mother two sofas away. A date's lines play in order on the shared
 *  clock (every player in the lounge hears the same date). */
export const DATES = [
    { him: "So… what are you looking for?", her: "Someone… who's looking. For things.", beat: "*sips Coke*" },
    { him: "Do you have siblings?", her: "Nine. You?", beat: "*long silence*" },
    { him: "What do you do in your free time?", her: "I… go on dates in hotel lobbies.", beat: "*both sip Coke*" },
    { him: "This is a very nice lobby.", her: "Very swoopy.", beat: "*the board flips. They both watch it, relieved.*" },
    { him: "So… what are you looking for?", her: "…You asked that.", beat: "*he asks for another Coke*" },
    { him: "My mother says you're very… balanced.", her: "Your mother is sitting RIGHT there.", beat: "*a lady two sofas away hides behind a menu*" },
];
export const SHADCHAN = ["*phone buzzes* …the shadchan wants a report. Already.", "\"Nu? Nu? NU?\" — the shadchan, from his pocket.", "*texts under the table* 'it's going ok i think he likes seltzer'"];
export const MOTHER = ["*peers over the menu*", "*whispers* he's sitting up straight. Good.", "*pretends to read the menu upside down*"];

/** 🛏️ Stays (a coin sink): a room for the night, the suite; checkout at noon the next real day. */
export const STAY = { room: 180, suite: 600, checkoutHour: 12, rooms: [101, 214, 307, 342, 418, 512], suiteNo: 1962, roomService: 3 };
Object.assign(LINES, {
    deskOffer: "A room tonight, dear? Every one faces the runway. Soundproof. You'll see everything and hear nothing — like a wedding video on mute.",
    deskComp: "Oh! The casino sent word — a COMP, for you! Shall I put it on your key?",
    deskBack: room => `Room ${room}, welcome back! The tube's to your right. Wipe your feet, it's 1962 in there.`,
    deskSuite: room => `The Saarinen Suite! Room ${room}! I'll have Manny bring the good robe.`,
    key: (room, suite) => `${suite ? "The Saarinen Suite" : `Room ${room}`} — here's your key. A real key! On a big plastic thing so you don't take it home. You'll take it home.`,
    checkedOut: "All checked out! Come back soon — the board will miss you.",
    poor: "Ah — the wallet says 'not tonight'. The lounge is free, though. Sink in!",
    room: ["*flops on the bed* …I'm never leaving.", "A ROTARY PHONE. I have so many questions.", "The view! Planes everywhere and not a single sound."],
    robe: ["*in the robe* …I am a woman of leisure now.", "This robe is softer than my whole life.", "Robe on. Don't talk to me, I'm on vacation."],
    robeOff: ["Fine. Back to being a regular person.", "*hangs it up gently* …see you tonight, robe."],
    view: ["*a jet lifts off without a sound* …it's like watching TV on mute.", "That's a Kugel Air. They're always a little late. Like me.", "If I squint, the runway lights look like a menorah."],
    sleep: ["*yawns* …wake me when it's morning.", "Goodnight, planes. Goodnight, rotary phone."],
    morning: ["*stretches* Good MORNING, JFK!", "I slept like a kugel. Dense. Wonderful."],
    rsMenu: "Room service, this is Manny! What can I bring you?",
    rsDone: "Room service! *knocks* …it's on the cart, enjoy!",
    checkout: ["Good morning, JFK! Back to real life.", "Checked out. My robe misses me already.", "Okay. Real world. I can do this."],
    rsMax: "Manny says the kitchen's taking a nap. Like you should.",
});
export const ROOM_SERVICE = [
    ["Order pancakes", "*a tower of pancakes* …this is architecture."],
    ["Order the kugel club", "*kugel, in a sandwich* …who THOUGHT of this. Bless them."],
    ["Order a sundae", "*the sparkler fizzles* …best. day. ever."],
    ["Order lemonade", "*sips* …it tastes like a 1962 summer."],
];
export const BELLHOP = { name: "Manny (room service)", colors: { Shirt: "#C62828", Top: "#C62828", Pants: "#1A237E", Bottom: "#1A237E", Hair: "#212121" } };

/** 🏊 The rooftop pool. */
export const ATTENDANT = { name: "Ziggy (the pool)", colors: { Shirt: "#FFF8E1", Top: "#FFF8E1", Pants: "#C62828", Bottom: "#C62828", Hair: "#5D4037" } };
export const POOL_LINES = {
    arrive: ["A POOL. On the ROOF. Over the RUNWAY.", "Okay, this is the best place in New York.", "*sunglasses on* …I'm a different person up here."],
    swim: ["*splash* …it's WARM!", "*floats* …a plane is taking off over my toes.", "*swims a length* …I'm basically an Olympian."],
    towel: ["Towel? Free. Everything up here is free except the view. The view's also free.", "Fresh towels, folded in 1962. We don't rush.", "Sunscreen's on the cart. You'll want it — the sun up here has priority boarding."],
    view: ["*a jet roars off the runway* …it's waving at me. I'm sure.", "That one's going to Florida. You can tell by how relaxed it looks.", "Runway 4½-Left. I made that up. It sounds right."],
};
/** 👰 The wedding photo shoot + 🧳 the tourists + ✈️ the flight crew in the lobby. */
export const SHOOT = { name: "The photographer", lines: ["Okay, chosson — look at her like she just said the kugel is ready. PERFECT.", "Kallah, chin up — no, the OTHER up.", "Everyone freeze. The board is flipping behind you. MAGIC.", "One more! …one more. …last one. …okay one more."] };
export const TOURISTS = ["*takes a photo of the ceiling* …honey, the CEILING.", "Excuse me, is this the airport or a museum? …Both? Wow.", "*selfie with the board* BUBBE'S HOUSE: DELAYED. Classic."];
export const CREW = ["Welcome aboard the TKA! Seatbacks upright, kugel trays stowed.", "*fixes her pillbox hat* …it's 1962 forever in here, hon.", "We flew to CHELM once. Never again."];

/** ✈️ The Kugelstellation lounge (the plane on the plaza): soft drinks only. */
export const PLANE_BAR = {
    name: "Lou (the plane's bar)", colors: { Shirt: "#FFF8E1", Top: "#FFF8E1", Pants: "#C62828", Bottom: "#C62828", Hair: "#BDBDBD" },
    menu: [["Order an egg cream", 3, "*slurp* …no egg, no cream. It's a miracle."], ["Order a Shirley Temple", 3, "*three cherries* …Lou, you get me."], ["Order a seltzer", 2, "*FSSST* …it went up my nose. Worth it."]],
};
export const PLANE_LINES = {
    lou: ["Welcome aboard! We don't go anywhere. That's the best part.", "This plane flew to Miami four hundred times. Now it just serves egg creams. Retirement, baby.", "Cocktail lounge, sure. Today's cocktail is seltzer with ambition."],
    cockpit: ["*locked* …'NO PASSENGERS'. Rude, but fair.", "*knocks* …a voice: 'We are cruising at zero feet.'", "I bet there's a kugel in there. A pilot's kugel."],
    tourist: ["*click* …honey, the WINDOWS are round!", "It's like flying in 1960, minus the smoking. Thank goodness.", "*whispers* is the plane… on? No? Okay good."],
    stairs: "BOARD THE KUGELSTELLATION",
};

/** 💑 THE LOUNGE'S DATES — a named cast, ACTED (body language first, a short line now and then). Each couple has an arc of
 *  stages that moves on one step each real day (the same for everyone), and each stage is a little script of beats played
 *  on the shared clock (every player in the lounge watches the same moment). Beat: [who, act, line?] —
 *  who: "him" | "her" | "both" | "mom" | "waiter"; act: lean · sip · watch · phone · away · laugh · nod · freeze · fork · menu · peek · napkin · wave · stand.
 *  Jokes about people only — warm, never mean. */
export const CAST = {
    tables: [{ x: -3.4, z: -5.4 }, { x: 3.4, z: -5.4 }, { x: -2.3, z: -8.5 }, { x: 2.6, z: -8.5 }],
    couples: [
        { him: "Yossi", her: "Chaya Leah", top: ["#FAFAFA", "#6A1B9A"], hair: ["#212121", "#4E342E"], mom: true, stages: [
            [["him", "freeze"], ["her", "sip"], ["him", "sip"], ["both", "freeze"], ["him", "nod", "So… what are you looking for?"], ["her", "freeze", "Someone… looking."], ["both", "sip"], ["him", "watch"], ["him", "nod", "So… what are you looking for?"], ["her", "away"]],
            [["him", "lean", "Second date!"], ["her", "laugh"], ["him", "fork"], ["both", "freeze"], ["her", "nod", "You dropped your fork."], ["him", "nod", "Twice. Last time too."], ["her", "laugh"]],
            [["her", "lean", "My mother's here, isn't she."], ["him", "peek"], ["mom", "menu"], ["him", "nod", "She's reading the menu upside down."], ["both", "laugh"]],
            [["him", "stand", "Mazel tov to US!"], ["her", "laugh"], ["mom", "wave", "I KNEW it!"], ["waiter", "wave", "Two more Cokes!"]],
        ] },
        { him: "Dovid", her: "Rivky", top: ["#FAFAFA", "#00695C"], hair: ["#3E2723", "#5D4037"], stages: [
            [["her", "lean", "Lakewood or Monsey?"], ["him", "lean", "Lakewood. Obviously."], ["her", "napkin"], ["him", "lean", "You're drawing a house."], ["her", "laugh", "With a basement for your mother."], ["him", "nod"]],
            [["him", "lean", "Milchig dishes — blue or white?"], ["her", "nod", "Blue."], ["him", "laugh", "Blue!"], ["both", "lean"], ["her", "phone", "Telling my sister."]],
            [["both", "away"], ["her", "peek", "Shmuli and Esty are here."], ["him", "away", "Don't look."], ["both", "sip"], ["her", "peek"]],
            [["him", "freeze"], ["her", "freeze"], ["him", "nod", "Three vorts this week."], ["her", "sip", "I'm so tired."], ["both", "laugh"]],
        ] },
        { him: "Shmuli", her: "Esty", top: ["#FAFAFA", "#1A237E"], hair: ["#212121", "#212121"], stages: [
            [["both", "phone"], ["him", "watch"], ["her", "nod", "So nice to meet you."], ["him", "nod", "So nice."], ["both", "phone"], ["her", "phone", "*texts: it's a no*"], ["him", "phone", "*texts: it's a no*"]],
            [["her", "nod", "Didn't we go out in 2024?"], ["him", "freeze"], ["him", "nod", "…The Marriott."], ["both", "laugh"], ["both", "sip"]],
            [["him", "peek", "Dovid and Rivky are here."], ["her", "away", "Don't look."], ["both", "sip"], ["him", "peek"]],
            [["her", "lean", "I have a cousin for you."], ["him", "lean", "I have a cousin for YOU."], ["both", "phone"], ["both", "laugh"]],
        ] },
        { him: "Ari", her: "Malky", top: ["#FAFAFA", "#AD1457"], hair: ["#5D4037", "#3E2723"], stages: [
            [["waiter", "wave"], ["him", "nod", "I asked for seltzer."], ["waiter", "nod", "It's… a hot tea."], ["him", "sip"], ["her", "laugh"]],
            [["waiter", "wave"], ["him", "nod", "Is this… the hot tea again?"], ["waiter", "nod", "It's a different hot tea."], ["her", "laugh"], ["him", "sip"]],
            [["her", "nod", "I'll order for him."], ["waiter", "nod", "One seltzer."], ["him", "lean", "Marry me."], ["her", "laugh", "It's the second date."]],
            [["him", "fork"], ["waiter", "wave", "I'll get a cloth."], ["her", "napkin"], ["him", "nod", "Smooth, right?"], ["her", "laugh"]],
        ] },
    ],
    mom: { name: "Mrs. Gutfreund", top: "#5D4037" },
    waiter: { name: "Mendy (the waiter)", top: "#FFF8E1", bot: "#212121" },
    bellhop: { top: "#C62828", bot: "#1A237E" },
    beat: [5, 8],            // seconds between a couple's beats (shared clock)
};

/** 🚗 GETTING THERE (a running joke, like the real one's roads — never a wall: the 📱 Map ping leads straight there):
 *  the hotel's OWN signs on free ground (the airport's roads are untouched), the valet at the front (pricey — a comped stay
 *  includes it), the cheaper self-park lot round the corner (a walk; the shuttle "every 2 hours, ish"). Hotel-local (x, z). */
export const PARK = {
    valet: 25, self: 8,
    podium: { x: 4.6, z: -24.2 }, drop: { x: 6.0, z: -28.4 },               // (the drop: the kerb lane by the carpet)
    lot: { x0: -53, x1: -37, z0: -60, z1: -29 }, pay: { x: -36.2, z: -31.5 }, valetBay: { x: -50.5, z: -57.5 },
    signs: [
        // [x, z, face yaw in hotel-local (0 = facing −z: the road), text, sub]
        [-35.5, -76, Math.PI / 2, "TKA HOTEL", "STRAIGHT ON ↑"],
        [16.0, -25.6, 0, "TKA HOTEL", "← YOU JUST PASSED IT"],
        [181.0, -25.6, 0, "TKA HOTEL", "→ GO ROUND AGAIN"],
        [-36.5, -28.8, 0, "SELF-PARK · 8", "SHUTTLE EVERY 2 HRS (ISH)"],
        [3.2, -25.2, 0, "VALET · 25", "TIPS APPRECIATED. EXPECTED."],
    ],
    lines: {
        valetHi: ["Valet? Twenty-five. The tip's included. The other tip isn't.", "Leave it running, I'll take it from here. Nice car. Is it… pink?"],
        valetTake: "*the valet peels off toward the lot at a dignified 4 mph*",
        valetBack: ["*screech* …here she is. I only drove her a LITTLE.", "Your car, madam. I adjusted the seat. And the radio. And the mirrors."],
        selfPaid: "*the machine prints a ticket the length of a scarf*",
        valetPoor: "No coins, no valet. The self-park's round the corner — the shuttle comes every two hours. Ish.",
    },
};
