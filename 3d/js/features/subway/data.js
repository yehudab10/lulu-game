// features/subway/data.js — every number and line of THE SUBWAY IS A PLACE (roadmap 87, ci/subway). The owner, 2026-12-22: "let's add a
// view inside the train… go into the train station, pay a fare or avoid the fare, with consequences and risk… crazy people come on the
// train, on the subway, just like in real life."
//
// THE SWITCH: ON. `?subway=0` = the rides as they were before (on a page); a test page (?test) follows `&enable=…subway…`.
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

/** The outside view: where the camera flies beside the train (m from the car, on the platforms' side), as she rides. */
export const OUTSIDE = { side: 13, up: 4.6, ahead: 7, look: 1.6, tall: 1.45, ease: 2.2 };

export const RIDE = { doors: 0.85, stayFrom: 0.55, warm: 60 };

export const SAY = {
    chased: "With THEM right behind me? They'd hold the train. Lose them first.",
    moving: "Not while it's moving! This is a train, not a minivan.",
    ride: ["Window seat on the Q. Living the dream.", "It smells like… the Q. Exactly like the Q.", "Look at all those roofs. Somebody left a chair on one.", "Hello, whole neighborhood. I can see your laundry."],
    stand: ["I'll stand. I've sat enough today. I sat ONCE.", "Holding on. Not holding on. Holding on."],
    off: ["My stop! Excuse me. EXCUSE me.", "That was fast. For the Q.", "Out the doors, down the stairs, back on the street."],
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
