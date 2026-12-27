// features/hotel/data.js — 🛎️ THE TKA HOTEL by JFK: every name, number and line (roadmap 48 b).
import { restWord } from "../seasons/restword.js";
import { icon } from "../../core/icons.js";
/** A ✋ prompt's drawn icon + its words (core/icons.js; the prompts are HTML). */
export const ic = (name, text) => `${icon(name)} ${text}`;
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
    board: ["Clack-clack-clack… it's so satisfying.", "BUBBE'S HOUSE: DELAYED. …accurate.", "Who flies to CHELM? …actually, don't answer.", "I could watch this board all day. I might."],
    lounge: ["…I live here now.", "This carpet is the reddest thing I've ever sat on.", "Sunken lounge. Sunken Lulu."],
    tube: ["A red tube. To the rooms. Like a time machine with carpet.", "The rooms are up the tube — I need a key from the desk first."],
};

/** 💑 THE SHIDDUCH DATE — the affectionate comedy (people only, warm): two Cokes, long silences, the same three questions,
 *  a shadchan on the phone for a report, someone's mother two sofas away. A date's lines play in order on the shared
 *  clock (every player in the lounge hears the same date). */
export const DATES = [
    { him: "So… what are you looking for?", her: "Someone… who's looking. For things." },
    { him: "Do you have siblings?", her: "Nine. You?" },
    { him: "What do you do in your free time?", her: "I… go on dates in hotel lobbies." },
    { him: "This is a very nice lobby.", her: "Very swoopy." },
    { him: "So… what are you looking for?", her: "…You asked that." },
    { him: "My mother says you're very… balanced.", her: "Your mother is sitting RIGHT there." },
];
export const SHADCHAN = ["The shadchan wants a report. Already.", "\"Nu? Nu? NU?\" — the shadchan, from his pocket.", "'it's going ok i think he likes seltzer'"];
export const MOTHER = ["Hm.", "He's sitting up straight. Good.", "Such a nice menu."];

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
    room: ["…I'm never leaving.", "A ROTARY PHONE. I have so many questions.", "The view! Planes everywhere and not a single sound."],
    robe: ["I am a woman of leisure now.", "This robe is softer than my whole life.", "Robe on. Don't talk to me, I'm on vacation."],
    robeOff: ["Fine. Back to being a regular person.", "See you tonight, robe."],
    view: ["It's like watching TV on mute.", "That's a Kugel Air. They're always a little late. Like me.", "If I squint, the runway lights look like a menorah."],
    sleep: ["Wake me when it's morning.", "Goodnight, planes. Goodnight, rotary phone."],
    morning: ["Good MORNING, JFK!", "I slept like a kugel. Dense. Wonderful."],
    rsMenu: "Room service, this is Manny! What can I bring you?",
    rsDone: "Room service! It's on the cart, enjoy!",
    checkout: ["Good morning, JFK! Back to real life.", "Checked out. My robe misses me already.", "Okay. Real world. I can do this."],
    rsMax: "Manny says the kitchen's taking a nap. Like you should.",
});
export const ROOM_SERVICE = [
    ["Order pancakes", "This is architecture."],
    ["Order the kugel club", "Kugel. In a sandwich. Who THOUGHT of this?"],
    ["Order a sundae", "Best. Day. Ever."],
    ["Order lemonade", "It tastes like a 1962 summer."],
];
export const BELLHOP = { name: "Manny (room service)", colors: { Shirt: "#C62828", Top: "#C62828", Pants: "#1A237E", Bottom: "#1A237E", Hair: "#212121" } };

/** 🏊 The rooftop pool. */
export const ATTENDANT = { name: "Ziggy (the pool)", colors: { Shirt: "#FFF8E1", Top: "#FFF8E1", Pants: "#C62828", Bottom: "#C62828", Hair: "#5D4037" } };
export const POOL_LINES = {
    arrive: ["A POOL. On the ROOF. Over the RUNWAY.", "Okay, this is the best place in New York.", "I'm a different person up here."],
    swim: ["It's WARM!", "A plane is taking off over my toes.", "I'm basically an Olympian."],
    towel: ["Towel? Free. Everything up here is free except the view. The view's also free.", "Fresh towels, folded in 1962. We don't rush.", "Sunscreen's on the cart. You'll want it — the sun up here has priority boarding."],
    view: ["It's waving at me. I'm sure.", "That one's going to Florida. You can tell by how relaxed it looks.", "Runway 4½-Left. I made that up. It sounds right."],
};
/** 👰 The wedding photo shoot + 🧳 the tourists + ✈️ the flight crew in the lobby. */
export const SHOOT = { name: "The photographer", lines: ["Okay, chosson — look at her like she just said the kugel is ready. PERFECT.", "Kallah, chin up — no, the OTHER up.", "Everyone freeze. The board is flipping behind you. MAGIC.", "One more! …one more. …last one. …okay one more."] };
export const TOURISTS = ["Honey, the CEILING.", "Excuse me, is this the airport or a museum? …Both? Wow.", "BUBBE'S HOUSE: DELAYED. Classic."];
export const CREW = ["Welcome aboard the TKA! Seatbacks upright, kugel trays stowed.", "It's 1962 forever in here, hon.", "We flew to CHELM once. Never again."];

/** ✈️ The Kugelstellation lounge (the plane on the plaza): soft drinks only. */
export const PLANE_BAR = {
    name: "Lou (the plane's bar)", colors: { Shirt: "#FFF8E1", Top: "#FFF8E1", Pants: "#C62828", Bottom: "#C62828", Hair: "#BDBDBD" },
    menu: [["Order an egg cream", 3, "No egg, no cream. It's a miracle."], ["Order a Shirley Temple", 3, "Three cherries. Lou, you get me."], ["Order a seltzer", 2, "It went up my nose. Worth it."]],
};
export const PLANE_LINES = {
    lou: ["Welcome aboard! We don't go anywhere. That's the best part.", "This plane flew to Miami four hundred times. Now it just serves egg creams. Retirement, baby.", "Cocktail lounge, sure. Today's cocktail is seltzer with ambition."],
    cockpit: ["'NO PASSENGERS'. Rude, but fair.", "'We are cruising at zero feet,' says the door.", "I bet there's a kugel in there. A pilot's kugel."],
    tourist: ["Honey, the WINDOWS are round!", "It's like flying in 1960, minus the smoking. Thank goodness.", "Is the plane… on? No? Okay good."],
    stairs: "BOARD THE KUGELSTELLATION",
    guestsNight: "\"After dark: hotel guests only.\" The plane has a bouncer now. It's a sign. The sign is the bouncer.",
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
            [["both", "phone"], ["him", "watch"], ["her", "nod", "So nice to meet you."], ["him", "nod", "So nice."], ["both", "phone"], ["her", "phone", "…"], ["him", "phone", "…"]],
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
    valet: 25, self: 8, bringMax: 2,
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
        valetTake: "Back in a jiffy, madam.",
        valetBack: ["Here she is. I only drove her a LITTLE.", "Your car, madam. I adjusted the seat. And the radio. And the mirrors."],
        selfPaid: "…that's a very long ticket.",
        valetPoor: "No coins, no valet. The self-park's round the corner — the shuttle comes every two hours. Ish.",
        bringAsk: "Which one, madam? I'll have it round front before you can say 'valet'.",
        bringNone: "All your cars are here or with you, madam. Or in the impound. I don't do impounds.",
        bring: name => `Your ${name}, madam. It came a LONG way. It's tired.`,
        bringMax: "Two cars a day, madam. I have a back.",
    },
};

// ── ROUND 2 (ci/hotel2; the owner 2026-12-06: "slightly bigger from the inside… the long red halls walkable… viewing the
//    planes from the hotel window doesn't really work… a reason to ever use the hotel room") ──

/** 🚇 The two flight tubes, walked end to end (tubes.js): lobby-local zones far off the lobby's walls. z1 = the lobby end
 *  (her start), z0 = the far end; the floor rises `rise` m along the way; the oval is 2·a wide, 2·b tall, its middle `cy`
 *  over the carpet. "rooms" → the guest wing (her door, the pool lift); "terminal" → Terminal 4½. */
export const TUBE = {
    a: 1.5, b: 1.6, cy: 1.0, walk: 0.95, rise: 1.2, start: 3.6, out: 0.6, camOff: 0.18,
    tubes: {
        rooms: { x: 80, z0: 24, z1: 62, mouth: 1 },       // (mouth: +1 = the lobby's right balcony, −1 its left)
        terminal: { x: 110, z0: 24, z1: 62, mouth: -1 },
    },
    wing: { x0: 78.85, x1: 92, z0: 19.6, z1: 24.2, doors: [83.2, 86.6, 90.0], lift: { x: 91.3, z: 21.9 } },
    passer: { speed: 1.25 },
};
export const TUBE_LINES = {
    in: ["The tube! Red carpet the WHOLE way. I'm a movie star.", "It goes UP. Gently. Like my credit card bill.", "It's like walking through a seashell. A seashell with carpet."],
    end: ["The guest wing. It's so quiet I can hear my earrings.", "Ooh, a hallway that curves. Very 1962."],
    term: ["Terminal 4½ that way. The light at the end of the tube.", "Look at that glow. It's either the terminal or the future."],
    locked: "Locked. Doris has the keys — and opinions.",
    poolGuests: "The pool's for guests. The elevator knows. It's very strict.",
    stewardess: ["Evening, hon!", "Mind the carpet — it's older than both of us.", "Nice walk, right? Best tube in Queens.", "Room 342 ordered six pickles. I don't ask."],
};

/** 🏛️ The lobby's upper level (lounge.js): balconies along both side walls, stairs up beside the desk + the bar, a
 *  footbridge along the great window; a tiny museum on the left balcony. y = the balcony floor. */
export const MEZZ = { y: 3.6, x: 12, z0: -12.8, z1: -0.5, bz: -10.9, stair: { x0: 12.2, x1: 14.8, bot: 6.5 }, mouthZ: -6.5 };
export const MUSEUM = {
    title: "THE TKA MUSEUM · 1962–FOREVER",
    pieces: [
        { id: "uniform62", z: -2.0, top: "#C62828", bot: "#C62828", hair: "#F9A825", label: "The 1962 stewardess uniform", line: "Pillbox hat, white gloves, a smile you could see from Teaneck. The gloves were for the kugel." },
        { id: "uniform71", z: -3.5, top: "#FF8F00", bot: "#FF8F00", hair: "#5D4037", label: "The 1971 uniform", line: "ORANGE. Somebody in 1971 decided the passengers needed waking up." },
        { id: "pilot", z: -5.0, top: "#1A237E", bot: "#1A237E", hair: "#9E9E9E", hat: true, label: "Captain Feivel's uniform", line: "Captain Feivel flew the Miami run 400 times. He landed every one. He clapped for himself every one." },
    ],
    living: { z0: -10.4, z1: -7.6, label: "The 1962 living room", line: "A sofa you sink into, a TV the size of a fridge, a lamp like a planet. Bubbe has this EXACT room. Still." },
};

/** ✈️ THE VIEW (view.js): one real airfield behind whichever window she's at — the ground with its runway, a sky, and a
 *  full-size jet (the airport's own plane model in a parody livery) taking off or landing across it. Per zone: where the
 *  glass is (lobby-local x, z) and how far above the ground she stands (h). */
export const VIEW = {
    // run: the runway right outside, m from the glass (close: at its nearest a jet spans a third of a phone's width);
    // slow: how much a pass slows as it crosses the window (a moment to watch it), within `slowR` m of the middle
    run: 46, far: 232, every: [20, 30], hum: 170, slow: 0.33, slowR: 90,
    zones: { lobby: { x: 0, z: -13.4, h: 0.3 }, room: { x: 46, z: -4.7, h: 10 }, pool: { x: -50, z: -7.2, h: 24 } },
};
/** 📒 The spotter's card: every tail she's seen from a TKA window (the airport's four parody airlines + four the hotel's
 *  spotters swear by). Paint / Tail / Stripe = the plane model's three paint materials. Finishing it = a framed print in her
 *  room + a badge — never coins. */
export const SPOTTER = [
    { name: "KUGEL AIR", Paint: "#FFF8E7", Tail: "#E0A526", Stripe: "#8D5524", line: "Kugel Air! Late, golden, a little heavy. Like the real thing." },
    { name: "EL OY", Paint: "#F7FBFF", Tail: "#1E5AA8", Stripe: "#1E5AA8", line: "El Oy. Everyone on it is kvetching about the legroom. I can FEEL it." },
    { name: "SHMEAR JET", Paint: "#FFFFFF", Tail: "#E53935", Stripe: "#FFB300", line: "Shmear Jet! The everything-bagel tail. I can almost smell the scallion." },
    { name: "NU? AIR", Paint: "#F3F6F8", Tail: "#7B1FA2", Stripe: "#26A69A", line: "Nu? Air. Even the plane looks like it's asking a question." },
    { name: "TRANS KUGEL", Paint: "#FFF8E1", Tail: "#C62828", Stripe: "#C62828", line: "A TKA! The old red tail! The plane-spotter's going to faint." },
    { name: "BAGEL PACIFIC", Paint: "#FFFDF5", Tail: "#2E7D32", Stripe: "#F9A825", line: "Bagel Pacific. Nonstop to anywhere with a toaster." },
    { name: "OY VEY EXPRESS", Paint: "#F5F5F5", Tail: "#00838F", Stripe: "#F06292", line: "Oy Vey Express! It even takes off with a sigh." },
    { name: "SCHLEP AIR", Paint: "#EFEBE9", Tail: "#5D4037", Stripe: "#FF7043", line: "Schlep Air. Everyone's carrying four bags. On the OUTSIDE." },
];
export const VIEW_LINES = {
    watch: ["Okay. Plane time. Shh.", "Front-row seat. Planes, please.", "I'm not staring. I'm SPOTTING."],
    hum: ["The glass is humming!", "You can feel it in your teeth. Soundproof, my foot.", "WHOOSH. Okay, a quiet whoosh."],
    card: n => `${n} of ${SPOTTER.length} on my spotter's card.`,
    done: "THE WHOLE CARD! Every tail! I'm framing this.",
    tableNo: "\"Reserved for hotel guests.\" — the little sign. It has an attitude.",
};

/** 🛎️ What a room is FOR — on the desk's card before she pays (stay.js); every line a real effect. */
export const STAY2 = {
    day: 60, dayHours: 3, dayRested: 45, dayMax: 1,
    perks: "base till noon · sleep = Rested + breakfast · a stash · a hide-out · concierge · pool · valet brings any car",
    dayPerks: "3 hours · a nap + a shower = Rested 45 min · your day goes on",
};
/** 🧑‍💼 The concierge (the desk's second ✋, guests only): ONE useful thing a real day. */
export const CONCIERGE = {
    name: "Mr. Ostrow (the concierge)", colors: { Shirt: "#212121", Top: "#212121", Pants: "#212121", Bottom: "#212121", Hair: "#BDBDBD" },
    cab: 40, places: ["makolet", "pizza", "bakery", "van"],
    lines: {
        hi: "Ostrow, concierge. One favor a day, and I make it count. What'll it be?",
        used: "I already did you a favor today. Tomorrow, another. That's how favors work.",
        notGuest: "The concierge is for guests, dear. Take a room and I'm all yours — one favor a day.",
        specials: (what, where) => `Today: ${what} at ${where}. It's on your Map. Don't say I never did anything for you.`,
        noSpecials: "Nothing on special today. The whole town is full price. A tragedy.",
        cab: where => `A cab to ${where}. Your car follows with the valet — he drives better than he parks.`,
        cabNoPin: "Ping a place in town on your Map first — then I know where to send you.",
        cabNo: why => `Not now, dear. ${why}`,
        wake: "Tomorrow morning Manny brings coffee with the call. You'll wake up RESTED. Like a person.",
        broke: "The cab is 40, dear. Your wallet says 'walk'.",
    },
};
/** 📞 Room service from the shops (concierge.js): what the town's shops sell, brought up at a mark-up (a stay's cap). */
export const RS_SHOP = { markup: 1.5, goods: ["pepper", "shield", "coffee", "bamba", "knots", "babka"], cap: 4 };

/** 🗝️ ci/freedom (golden rule 14) — the hotel's doors are PEOPLE now, not signs (gates.js). Never coins out: a tip is a
 *  cost; a bluff / a sneak / a lock is a risk; getting caught is real (walked out in front of the guests, a face
 *  remembered for the day, TRESPASSING). Shabbos / Yom Tov: no tips, no bluffs, no locks — just the person's plain line. */
export const GATES = {
    window: 6,                                           // s: the follow-up ✋ stays live after the first word
    calm: 1,                                             // a played day forgets one try (sneak / bluff counts)
    lou: {                                               // Lou, at the jet's air stairs after dark
        tip: 15, soft: 0.75,                             // his tip · the share of nights he takes one
        caught: 0.45, more: 0.15, min: 0.25, max: 0.9,   // a sneak up the stairs: the odds he turns round
        ask: ["*Lou leans out of the plane's door* After dark it's hotel guests only, hon. Got a room key?", "*from the top of the stairs* Guests only after sundown. The sign says it, I enforce it. Key?"],
        tipOk: ["…Fifteen, and I didn't see a key that wasn't there. Up you go.", "A tip? For ME? Okay, okay. Mind the top step."],
        tipNo: "Not tonight, hon — the night manager's watching from the lobby. Room key or nothing.",
        broke: "Fifteen. You don't have fifteen? Then you don't have a seat. The desk is inside — they rent rooms.",
        barred: "Not YOU again. I know that face. Not tonight.",
        sneakOk: "*Lou's mixing an egg cream with his back turned* …Nobody saw. I'm a guest. I'm basically a guest.",
        busted: ["*Lou turns round* Ma'am. DOWN. Now. …Folks, nothing to see — she's leaving.", "*Lou, very loud* EXCUSE me, young lady! Guests ONLY. Down the stairs, please. Everybody's watching."],
        crowd: ["Ooh, a stowaway!", "Honey, look — they're throwing someone OFF the plane!", "That's the most exciting thing that's happened on this plane since 1962."],
        holy: "Guests only after dark, hon. Room key? …No? Then I'll see you when you've got one.",
        label: { tip: n => `💵 TIP LOU — ${n} 💰`, sneak: "🤫 SLIP UP THE STAIRS" },
    },
    lift: {                                              // Bernie, at the pool lift in the guest wing
        name: "Bernie (the pool lift)", emoji: "🛗", color: "#00838F",
        tip: 10, ok: 0.55, more: 0.15, min: 0.15,        // his tip · the bluff's odds (fewer every time she's tried it lately)
        ask: "Room key, please. The pool's for guests — I'm the one who checks.",
        get holy() { return restWord("Room key, please. The pool's for guests — I'm the one who checks. No key, no pool. Have a good Shabbos."); },
        opts: { no: "Never mind", bluff: "🤥 \"Room 412. The key's upstairs.\"", tip: n => `💵 Slip him ${n} 💰` },
        bluffOk: ["412? Mrs. Katz's granddaughter! Go, go — towels are on the left.", "412… sure. You've got the look of a 412. Up you go."],
        bluffNo: ["412 checked out on TUESDAY. Nice try. Come on — back to the lobby.", "*checks a clipboard* 412 is a dentist from Toledo. You're not a dentist from Toledo. Lobby. Now."],
        tipOk: "*the tenner disappears* I always forget my clipboard on the tenth floor. Up you go.",
        broke: "That's not ten. That's a hope. Lobby's that way.",
        barred: "You again? The lobby's that way, Miss 412.",
        walked: ["Bernie walks her all the way back down the tube. A family on the way up stares.", "Bernie, to a couple in the tube: \"Nothing to see. Just walking a non-guest out.\""],
    },
    lock: {                                              // a guest's door in the wing
        caught: 0.6, more: 0.1, max: 0.9,                // hotel security walks past
        try: "🔓 TRY THE LOCK",
        jiggle: ["*jiggle*… *jiggle*…", "Hairpin. Room-service menu. Optimism."],
        ok: "*click* …A stranger's suitcase, a mint on the pillow. Not my room. I'm NOT that girl. *closes it quietly*",
        hide: "*click* …Somebody's room. Dark, quiet, nobody looking for me in here. I'll just… breathe a minute.",
        busted: ["HOTEL SECURITY! Ma'am, step AWAY from the door.", "*a security guard with a walkie* Room 340, we've got a lock-jiggler. Walking her out."],
        charge: "TRESPASSING (A HOTEL ROOM)",
    },
};
