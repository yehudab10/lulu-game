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
    tube: ["A red tube. To the rooms. Like a time machine with carpet.", "The rooms are down the tube. Coming soon, says the sign."],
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
