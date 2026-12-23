// features/coach/data.js — 🚌 MAZEL TRAILS, as data: every number + every line the coach line uses (index.js reads
// nothing else). A parody intercity coach — never a real company's name or livery. The comedy is the PEOPLE on board
// (affectionate: the driver who knows everyone, the coat that saves four seats, the loud phone call…); nothing holy is a
// prop, a joke or interactive.

export const NAME = "Mazel Trails";
export const TAG = "Brooklyn ⇄ Lakewood · Since Whenever";
/** The livery: cream body, a teal belt, a gold stripe, a navy skirt (code-built: model.js). */
export const LOOK = { body: "#F3EBD7", belt: "#00796B", stripe: "#E0A526", skirt: "#1F2A44", roof: "#E9E1CC", glass: "#1C2B36", seat: "#3B4F8A", floor: "#5D5149" };

/** The stops (a town file's `coach: { street, along, name }` wins): on the street the interchange's cross road runs
 *  straight into — so the coach pulls out and is on its way. Midwood: Avenue P by Ocean Pkwy · Lakewood: Route 9. */
export const STOPS = {
    midwood: { street: "Avenue P", along: -318, name: "Avenue P & Ocean Pkwy" },
    lakewood: { street: "Route 9", along: -52, name: "Route 9 by the Welcome sign" },
};
/** Where each town's coach goes. */
export const TO = { midwood: "lakewood", lakewood: "midwood" };
export const TOWN_NAME = { midwood: "Brooklyn", lakewood: "Lakewood" };

/** The timetable on the world clock (railNow — the same on every screen): a departure from each town every `period` s,
 *  the coach standing at the stop `dwell` s before it, doors open; boarding closes `close` s before it leaves. */
export const TIMES = { period: 180, dwell: 70, close: 3, off: { midwood: 0, lakewood: 90 }, arrDwell: 14, near: 45 };

/** The ride: speeds (m/s), the gentle acceleration a coach full of coffee needs, where it stands at the kerb. */
export const RIDE = {
    v: { town: 7.5, pull: 4.5, cross: 11, corner: 5.5, ramp: 13, hw: 27 },     // (hw 27 m/s ≈ 60 mph: under the 70 limit)
    acc: 1.1, dec: 1.5, step: 18, stopHold: 2.2,
    kerbD: 3.1, arriveAhead: 26,
    napAfter: 15,            // s of riding before ✋ = 😴 nap till we're there
    wake: 9,                 // the nap wakes her this many s before the stop sign at the end of the ramp
    doze: 2.2,               // s she's seen falling asleep first
    seat: { x: -1.0, y: 1.15, z: 0.8, eye: 2.45 },   // her window seat (coach local: −x = the kerb side, z forward; y = the floor)
    look: { base: 0.95, yaw: 1.1, pitch: 0.35 },   // the default look (rad from straight ahead, toward her window) + how far the look-around turns
};

/** Money: a small coin SINK. Never coins out (AGENTS golden rule 5). */
export const FARE = { price: 12, punch: 10 };          // the 10th ride on the card is free
export const SNACK = { price: 6 };                     // the snack lady's knish → 🍽️ fed
export const NAP = { mins: 30 };                       // 😴 rested (a short one), once a real day

/** Who's on board (people.js keys + colours); `idle` = core/idles.js role. */
export const CAST = [      // (all beside or behind her: they're in the picture with her. Friends' seats, index.js SEATS, stay free)
    { key: "npcWoman", colors: { Top: "#6D4C41", Bottom: "#3E2723" }, idle: "seat", z: 0.8, x: 1.0, who: "snack" },                       // across the aisle, a thermos
    { key: "npcMan", colors: { Top: "#37474F", Bottom: "#212121", Hair: "#9E9E9E" }, idle: "wait", z: -2.05, x: 0.5, who: "phone" },     // the loud phone call
    { key: "npcMan", colors: { Top: "#212121", Bottom: "#212121", Hair: "#212121" }, idle: "sleep", z: -1.1, x: -1.0, who: "bochur" },    // asleep beside his hat box
    { key: "npcWoman", colors: { Top: "#1A237E", Bottom: "#212121" }, idle: "seat", z: -2.05, x: -1.0, who: "shidduch" },
    { key: "npcWoman", colors: { Top: "#4A148C", Bottom: "#212121" }, idle: "seat", z: -2.05, x: -0.5, who: "shidduch2" },
];
export const DRIVER = { key: "npcMan", colors: { Top: "#ECEFF1", Bottom: "#263238", Hair: "#424242" }, name: "Shimon" };

/** Lines. {to} = the other town, {n} = a number, {t} = a time. */
export const L = {
    boardHot: (to, fare) => `🚌 RIDE TO ${to.toUpperCase()} · ${fare} 💰`,
    boardFree: to => `🚌 RIDE TO ${to.toUpperCase()} · 🎟️ free ride`,
    board: ["Nu, sit, sit. Anywhere. Not THERE — that's Mrs. Gold's. She's not here. It's still hers.",
        "Lulu! How's your mother? Sit, we're leaving. Eventually.", "Window seat? Take it. The window's the only thing on this bus that works."],
    broke: "Twelve coins, sweetheart. I know your mother, not your bank. Next time.",
    chased: "With the sirens behind you? Not on my bus. Take the next one. Or the one after. Or walk.",
    wanted: "I didn't see nothing. Sit in the back.",
    noService: "No coaches today. Even Shimon rests.",
    friday: "Last coach left at 2:45. The board says 2:59. It always leaves at 2:45.",
    getOff: ["Changed your mind? Go, go. The seat's still warm for the next one.", "Off? Okay. I'll tell your mother you said hi."],
    depart: ["Next stop, {to}. The wifi password is on the back of the seat. There is no wifi.", "Okay, everybody, we're going. The man with four seats — one coat, ONE seat.",
        "Doors closing! Mrs. Weiss, you're IN or you're OUT. …In. Okay."],
    ride: [],      // (lines of Shimon's that other features add: the farm, Manhattan, the campus; each is a scene of its own)
    snackHot: price => `🥨 BUY A KNISH · ${price} 💰`,
    snack: ["From my thermos. Hot. Eat, you're skin and bones.", "Potato. I don't do kasha on the bus, it's not civilised."],
    snackPoor: "Six coins? No? Take a napkin. Napkins are free.",
    napHot: (to, min) => `😴 NAP TILL ${to.toUpperCase()} (${min} min)`,
    nap: "…zzz…",
    ramp: { lakewood: "Lakewood! Who's for Lakewood? Wake up, sweetheart, you're drooling on Mrs. Gold's seat.", midwood: "Brooklyn! Next is Avenue P! Wake up, sweetheart, you're drooling on Mrs. Gold's seat." },
    wake: { lakewood: "Lakewood! LAKEWOOD! Everybody for Lakewood!", midwood: "Brooklyn! Avenue P! Everybody off, I'm not your mother!" },
    off: ["Thank you, Shimon!", "Off the bus. Everything smells like knish now.", "That was… an experience."],
    ima: "The late coach? Shimon's mother called me. You're home? There's soup on the stove. Eat it. 🥣",
    regular: n => `${n} rides! You're a regular. Put your coins away, this one's on Shimon. Don't tell Mrs. Gold.`,
    tuvia: "Your car's with me, mameleh. No car? Mazel Trails stops on Avenue P. Shimon drives slower than me, but he drives. 🚌",
    gossip: s => `The ${s} family? A SAFE. In the house. Everybody knows. Nobody says.`,
};

/** The lens on board (cabin.js; m in the coach's frame, s). y = never lower than a seated head. */
export const SHOTS = { y: 2.62, head: 2.06, who: 2.05, glide: 1.1, hold: 6, her: 13, window: 9, road: 6, greet: 3.2, depart: 4.2 };
/** Little scenes on the way: [who, line], one after the other; the lens is on whoever speaks. who = CAST's `who`, "driver", "lulu". */
export const SCENE = { first: 9, gap: 9, min: 2.6, per: 17 };       // s after leaving · s between two · a line's shortest time · letters a second
export const SCENES = [
    [["phone", "NO, the BLUE one! The one with the... no, the OTHER blue one!"], ["lulu", "I hope it's a couch. I really hope it's a couch."]],
    [["shidduch", "A lovely boy. He learns. He has a car."], ["shidduch2", "And the car?"], ["shidduch", "The car is not lovely."]],
    [["lulu", "Does the wifi work?"], ["driver", "It worked once. We don't talk about that day."]],
    [["snack", "He saved four seats with one coat."], ["lulu", "It's a big coat."], ["snack", "It's not even his coat."]],
    [["shidduch2", "Is he breathing?"], ["shidduch", "He's a yeshiva bochur on a bus. That's what they do."], ["lulu", "He hasn't moved since we left. I'm jealous."]],
    [["driver", "This road? I could drive it with my eyes closed."], ["lulu", "Please don't."], ["driver", "I said I COULD."]],
    [["phone", "I can't talk now! I'm on a bus! ...No, I can talk. Everybody here is very quiet."], ["snack", "We're quiet because we're listening."]],
    [["snack", "You're traveling by yourself? Does your mother know?"], ["lulu", "The bus told her before I sat down."]],
    [["shidduch", "Whose daughter are you? No, wait. I know your grandmother."], ["lulu", "Everybody knows my grandmother."]],
    [["driver", "If you look to your right, there's nothing. It's been there for years."], ["lulu", "It's a very nice nothing."]],
    [["phone", "Hello? HELLO? You're breaking up! ...He hung up."], ["shidduch2", "Smart man."]],
];

/** The departures board. */
export const BOARD = { title: NAME.toUpperCase(), sub: "DEPARTURES", boarding: "BOARDING", now: "NOW",
    holy: "NO SERVICE · GOOD SHABBOS", yomtov: "NO SERVICE · GOOD YOM TOV", fridayLast: "LAST COACH 2:59*", fridayNote: "*it left at 2:45",
    foot: "times are approximate. like everything." };
/** Friday: the last coach goes at this hour (local); Shabbos + Yom Tov: none. */
export const SERVICE = { fridayLast: 15 };

/** features/connect rows (index.js adds them): a regular's ride on the house, Tuvia's tow text, Ima after the late coach. */
export const LINK = { regular: 6, regularDays: 7, tuviaDays: 3, lateHour: 21 };

/** The 📍 Map + goodfor line. */
export const PIN = { icon: "🚌", name: `${NAME} stop`, good: to => `🚌 to ${to} · ${FARE.price} (every 10th free) · your car stays put` };
