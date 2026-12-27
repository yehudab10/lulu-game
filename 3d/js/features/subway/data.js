// features/subway/data.js — every number and line of THE SUBWAY IS A PLACE (roadmap 87, ci/subway). The owner, 2026-12-22: "let's add a
// view inside the train… go into the train station, pay a fare or avoid the fare, with consequences and risk… crazy people come on the
// train, on the subway, just like in real life."
//
// THE SWITCH: ON. `?subway=0` = the rides as they were before (on a page); a test page (?test) follows `&enable=…subway…`.
import { restWord } from "../seasons/restword.js";
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]subway=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bsubway\b/.test(Q);

/** The car (m; z = along the train, +z = the way it goes, +x = the side the platforms are on). It fits inside town_mw_train's body. */
export const CAR = {
    W: 1.42, LEN: 7.2, H: 2.35,
    floor: 1.08,                    // the floor over the rails
    at: 7.6,                        // which car: the middle of the train's third one (its cars stand 15.2 m apart)
    sill: 0.98, head: 1.86,         // the windows' bottom + top
    doors: [-3.55, 3.55], doorW: 1.3, doorH: 1.98,
    seats: [0.35, -0.5, -1.35, -2.1],      // the window seats kept for her + the friends on the same train
};

/** How full it is: riders by the hour (New York's), [seated, standing]; a phone on LOW gets `low` at most. */
export const CROWD = { night: [2, 0], day: [6, 1], rush: [8, 4], low: 5, rushHours: [[7, 9.5], [16.5, 19]], nightHours: [22.5, 5.5] };

/** The outside view: where the camera flies beside the train (m from the car, on the platforms' side), as she rides. (A longer lens from
 *  further off was tried for speed: it stands higher, sees further and costs 14 % more.) */
export const OUTSIDE = { side: 12.5, up: 3.6, ahead: 7, look: 1.6, tall: 1.45, ease: 2.2, fov: 50, fovTall: 62 };

export const RIDE = { doors: 0.85, stayFrom: 0.55, warm: 60 };

export const SAY = {
    chased: "With THEM right behind me? They'd hold the train. Lose them first.",
    moving: "Not while it's moving! This is a train, not a minivan.",
    ride: ["Window seat on the Q. Living the dream.", "It smells like… the Q. Exactly like the Q.", "Look at all those roofs. Somebody left a chair on one.", "Hello, whole neighborhood. I can see your laundry."],
    stand: ["I'll stand. I've sat enough today. I sat ONCE.", "Holding on. Not holding on. Holding on."],
    off: ["My stop! Excuse me. EXCUSE me.", "That was fast. For the Q.", "Out the doors, down the stairs, back on the street."],
    missed: ["That was my stop. It's fine. It was worth it.", "Oh! We're moving! Next one, then."],
    rider: ["Next stop, {to}. If we're lucky.", "I get off at {to}. I always say that.", "Is this seat taken? It is. By my bag.", "They said express. They say a lot of things.", "You see my roof? I need a new roof."],
    ads: [
        { lines: ["SOMEBODY'S IN YOUR SEAT", "sit next to them. it's a bench."], bg: "#FDD835", fg: "#1B1B1B" },
        { lines: ["TALL BUILDINGS?", "Dr. Plotnick fixes necks"], bg: "#E3F2FD", fg: "#0D47A1" },
        { lines: ["HOLD THE POLE", "the pole is holding itself"], bg: "#2E7D32", fg: "#FFFFFF" },
        { lines: ["MATTRESS? AT THIS HOUR?", "yes. Coney Island Ave."], bg: "#263238", fg: "#FFCC80" },
        { lines: ["IF YOU SEE SOMETHING", "ask it if it wants soup"], bg: "#1B1B1B", fg: "#FCCC0A" },
        { lines: ["LOST: ONE BRIEFCASE", "full of sandwiches. no questions."], bg: "#FFF3E0", fg: "#4E342E" },
    ],
};
export const LABEL = { sit: "Sit by the window", stand: "Stand up", stay: "STAY ON → ", off: "Get off at ", outside: "OUTSIDE", inside: "INSIDE" };

// ── step 2: the station, the fare ──
/** The fare and what hangs on it. Real days for `fade`, City Hall's played days for `due`. */
export const FARE = {
    price: 2, ticket: 45, due: 3, rich: 300,
    fade: 2, heatMax: 6,
    cop: { base: 0.22, perHeat: 0.14, max: 0.85, see: 5.4, cone: 0.62, slot: 600000 },
    agent: { see: 6.4, cone: 0.7 }, camera: { see: 5, cone: 0.42 },
    bill: "🚇 A ticket for not paying the fare, {at}",
    charge: "RIDING THE Q ON HER GOOD LOOKS",
    summons: "Re: two coins. You didn't pay the ticket for not paying the fare. A judge would like to hear this one personally.",
};
/** The hall (m): the street doors at +z, the turnstiles across the middle, the stairs up at the back. */
export const HALL = {
    x: 5, z: 6, h: 3.4, line: -0.4,
    turn: [-1.9, -0.6, 0.7], hop: 2,                 // the three turnstiles' x; the last one is out of order
    gate: 2.7, gateW: 1.5, booth: { x: -3.7, z: 1.5 },
    stairs: [-2.4, 2.4], stairZ: -4.4,               // two stairways: the way each train goes
    bench: { x: 4.35, z: 3.2 }, pillar: { x: 3.6, z: -2.5 },
};
/** Its look per stop: tile (wall below), wall, trim, the name's mosaic [bg, fg], floor. */
export const LOOKS = {
    "AVENUE J": { tile: "#E9E4D4", trim: "#2F6B4F", wall: "#F3EEDF", name: ["#2F6B4F", "#FFF8E1"], floor: "#8E8A80" },
    "AVENUE M": { tile: "#E6E9EC", trim: "#2D5E9E", wall: "#F1F3F4", name: ["#2D5E9E", "#FFFFFF"], floor: "#878C90" },
    "KINGS HWY": { tile: "#EFE3D0", trim: "#A3472A", wall: "#F6EDDC", name: ["#A3472A", "#FFF3D6"], floor: "#8F867A" },
    // …and the ones past Midwood (far.js; what stands in them: dress.js). under: the street is UP the stairs, the trains are down
    "BROADWAY · GELT ST": { under: true, dress: "gelt", tile: "#EFE9D8", trim: "#1F6B4F", wall: "#D9CFB6", name: ["#17513C", "#F3D27A"], floor: "#7E796E", ceil: "#8F8872", iron: "#1F6B4F", street: "BROADWAY · GELT ST" },
    "TIMES SQ-ISH": { under: true, dress: "lights", tile: "#F4F6F8", trim: "#7B1FA2", wall: "#2A2140", name: ["#111111", "#FFEB3B"], floor: "#3B3947", ceil: "#1B1730", street: "TIMES SQUARE-ISH" },
    "CONEY ISLAND": { dress: "shore", tile: "#BFE6EE", trim: "#E4572E", wall: "#F7F3E6", name: ["#0D47A1", "#FFFFFF"], floor: "#B9AE97", ceil: "#CFE9F2", street: "SURF AVE · THE OCEAN" },
};
/** Who sits in the booth at which stop. */
export const AGENTS = {
    "AVENUE J": { name: "Mrs. Tokenberg", key: "npcWoman", hair: "#8D6E63", top: "#1F3A5F" },
    "AVENUE M": { name: "Mr. Farbstein", key: "npcMan", hair: "#90A4AE", top: "#1F3A5F" },
    "KINGS HWY": { name: "Mrs. Changeman", key: "npcWoman", hair: "#212121", top: "#1F3A5F" },
    "BROADWAY · GELT ST": { name: "Mr. Nickelbaum", key: "npcMan", hair: "#ECEFF1", top: "#1B3B2F", hello: "Buying, selling, or riding? Riding is two coins. It was two coins yesterday. THAT'S a stable market." },
    "TIMES SQ-ISH": { name: "Miss Marquee", key: "npcWoman", hair: "#C62828", top: "#6A1B9A", hello: "Welcome, welcome! Tonight only: a train! Also tomorrow. What can I do for you, star?" },
    "CONEY ISLAND": { name: "Captain Tokens", key: "npcMan", hair: "#90A4AE", top: "#0277BD", hello: "Ahoy! You're standing at the end of the line. Or the beginning. Depends which way you're facing." },
};
/** 🛤️ THE TRAINS AT THE STATIONS PAST MIDWOOD (far.js): one each way every `every` s — it rolls in, stands, goes. On the world's clock. */
export const FAR = { every: 40, come: 4.5, stand: 17, go: 4.5, run: 95 };
export const OFFICER = { name: "Officer Blintz", top: "#1A237E" };
export const FSAY = {
    tap: ["Beep. I'm a law-abiding beep.", "Two coins! In my day it was one coin. My day was Tuesday."],
    card: "It taps by itself now. Like me before coffee.",
    broke: ["*sigh* Go, go. Pay me when you're rich.", "No coins? Again with the no coins. The gate's open. Go."],
    owes: "Look who's rich! You remember a certain somebody who opened a gate for you?",
    paidBack: "Every coin! I'm framing one of them.",
    get holy() { return restWord(["Good Shabbos! It's open, walk in, walk in.", "Nobody pays today. Go in good health."]); },
    shout: ["HEY! That's TWO COINS, young lady!", "I SAW that! I see everything! I have a window!", "Two coins! It's TWO COINS! Oy, she's gone."],
    again: ["You again. I know your shoes by now.", "Oh, it's the jumper. How's the knee?"],
    okay: "Okay, okay. Here's your two coins.", thanks: "Was that so hard?",
    camera: "The camera up there just turned its head. Can they do that?",
    regular: ["Tsk. In THOSE shoes.", "I pay! Forty years I pay!", "I saw nothing. I saw everything."],
    hopped: ["Up, over, and… graceful. Mostly.", "Lulu one, turnstile nothing."],
    slipped: ["Thank you, sir. You dropped your… nothing. Bye.", "I'm with him. We're very close."],
    gate: ["After you. No, after YOU. Okay, after you.", "The gate was open. I'm only human."],
    plain: "The man with the newspaper folds the newspaper. It says OFFICIAL on his belt.",
    cop: "Miss. That's two coins to get in, and forty-five if you don't. Guess which one we're doing.",
    copOpts: ["Pay the {n} now", "Take the ticket", "I'm sorry. Here's the two coins", "Run for the train"],
    warn: "…First time? Fine. Two coins and we never met. There's no second first time.",
    noWarn: "You said that last time. You even did the eyes. Here's your ticket.",
    paidNow: "Pleasure doing business. The street's that way.",
    ticketed: "Pay it at City Hall. Or tell it to a judge. He takes the Q too.",
    ran: "She RAN! For two coins! Who runs for two coins?!", away: "Doors closing! Bye! I'll write to you!",
    caughtUp: "*puff* …You ran. To a platform. With no train on it.",
    which: "{board}", noTrain: "Next one? Look at the board. The board knows more than me.",
    chased: "With THEM right behind me? A station has one door. Lose them first.",
    into: "Into the station", which2: "Which way?",
    down: { now: "It's down there NOW, sweetheart. Run! Don't run. Walk fast.", next: "{to}, in {n} seconds. Down the stairs, stand behind the yellow." },
    waitFar: { gelt: ["Everybody down here is looking at a number. Mine's the train.", "Warm wind. That's the train. Or the train's cousin."], lights: ["Even the tunnel has better lighting than my room.", "Somebody's humming the show. Everybody's humming the show."], shore: ["I can hear the ocean from the PLATFORM.", "There's sand up here. How is there sand up here?"] },
    eta: { soon: "The sign says {n} seconds.", long: "The sign says two minutes. I could sit." },
    wait: ["Any minute now. They always say any minute.", "I lean out, I look. I lean back. Nothing. It's a system."],
};
export const FLABEL = { enter: "🚇 GO INTO THE STATION", tap: "Tap in", hop: "Hop it", squeeze: "Squeeze in behind", gate: "Slip in by the gate", booth: "The booth", pay: "Okay, okay. Two coins", up: "Up to the trains → ", under: "Down to the trains → ", down: "Down the stairs", above: "Up the stairs", on: "GET ON → ", sit: "Sit and wait" };
