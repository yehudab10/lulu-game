// features/qtrain/data.js — every number, name and line of THE Q TO MANHATTAN (roadmap 84, ci/qtrain). The owner, 2026-12-22: "the Q
// should now also go into Manhattan as well."
//
// THE SWITCH: ON. `?qtrain=1` on for a page, `?qtrain=0` off; a test page (?test) follows `&enable=…qtrain…`. It never runs while
// Manhattan itself is off (its own switch + the app brake: ctx.manhattan.on). Coney Island's line has its own (coney/data.js).
import { SWITCH as TSQ } from "../timessq/data.js";
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]qtrain=([^&]*)/) || [])[1];
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bqtrain\b/.test(Q);

/** The way there: the stop in Midwood, how long the car ride is (s), when dozing off is offered. */
export const RIDE = {
    stop: "AVENUE J", time: 36, dozeAfter: 9,
    label: "🚇 RIDE THE Q → MANHATTAN", homeLabel: "🚇 RIDE THE Q HOME", stayOn: "STAY ON → MANHATTAN", doze: "Close your eyes till we're there",
};
/** What's outside, as shares of the ride (the way home runs the same list backwards). */
export const LEG = { roofs: 0.27, bridge: 0.68, tunnel: 0.92 };

/** THE STOPS past Midwood, in order. ONE MORE STOP = one more row (Times Square-ish, roadmap 85): the entrance, the pin, the boards, the
 *  tunnel's platform and "stay on" all come from it. A row after the first also has `time` (s from the stop before) and may have its own
 *  lines, `out` / `back` (as SAY's). The first row's id is the line's own: keep it "manhattan".
 *  stair: the top step's middle, in Manhattan's town-local metres; h = the way DOWN (0 = north, π/2 = east …). It needs 1.9 m across and
 *  5.5 m along the kerb, clear of lamps, doors and carts (test qtrain checks the first one's). */
export const STOPS = [
    // (Broadway's east sidewalk, between two of the street's lamps, kerb side: the walk past the shop fronts stays free. She goes down
    //  heading north and comes up heading south, toward Gelt St)
    { id: "manhattan", name: "BROADWAY · GELT ST", wall: ["BROADWAY", "GELT ST"], card: ["Broadway · Gelt Street", "Up the stairs. Keep right."], where: "Broadway by Gelt Street, down the stairs",
        stair: { x: -73.1, z: -53.7, h: 0 } },
    // 🌃 Times Square-ish (ci/timessq): the same kerb of Broadway, north of Canal St, right on the square
    ...(TSQ.on ? [{ id: "timessq", name: "TIMES SQ-ISH", wall: ["TIMES SQ", "-ISH"], card: ["Times Square-ish", "Up the stairs. Look up. Keep walking."], where: "Times Square-ish, down the stairs", time: 16,
        out: [{ at: 0.2, who: "rider", say: "Next stop, everybody in the world gets off. Hold your bag." }, { at: 0.7, who: "lulu", say: "I can feel the lights from under the ground." }],
        back: [{ at: 0.3, who: "rider", say: "You looked up, didn't you. First day, everybody looks up." }, { at: 0.75, who: "lulu", say: "I still see dots. Beautiful dots." }],
        stair: { x: -73.1, z: 247.5, h: 0 } }] : []),
];
/** Every entrance's stairs: steps, their run + rise, the landing below, half the width, how far before the top step she stands. */
export const STAIR = { steps: 14, run: 0.3, rise: 0.19, landing: 0.9, half: 0.75, land: 1.3 };

export const SAY = {
    moving: "Not while it's moving! This is a train, not a minivan.",
    chased: "With THEM right behind me? They'd hold the train. Lose them first.",
    out: [
        { at: 0.05, who: "lulu", say: "One train. Ten hands of tolls. I'm a genius." },
        { at: 0.31, who: "lulu", say: "We're on the BRIDGE! Everybody look! Why is nobody looking?" },
        { at: 0.5, who: "rider", say: "Forty years I ride this. I still look." },
        { at: 0.72, who: "lulu", say: "And now it's dark. I was enjoying that." },
        { at: 0.9, who: "rider", say: "Watch the gap, sweetheart. It watches you." },
    ],
    back: [
        { at: 0.1, who: "rider", say: "Brooklyn? You're on the right one. I think. I got on in Tuesday." },
        { at: 0.36, who: "lulu", say: "Bye, Manhattan. You get shorter when you're far away." },
        { at: 0.56, who: "rider", say: "See the green lady? That's a bagel she's holding. Ask anybody." },
        { at: 0.84, who: "lulu", say: "I can see roofs. I can almost smell the kugel." },
    ],
    arrive: ["Up, up, up… oh wow. It's even taller from down here.", "Manhattan! And I didn't pay a toll. Marv must never know."],
    home: ["Avenue J. The air has onions in it. I'm home.", "Back in Midwood. My neck can rest now."],
    /** the cards over the windows */
    ads: [
        { lines: ["TALL BUILDINGS?", "Dr. Plotnick fixes necks"], bg: "#E3F2FD", fg: "#0D47A1" },
        { lines: ["SOMEBODY'S IN YOUR SEAT", "sit next to them. it's a bench."], bg: "#FDD835", fg: "#1B1B1B" },
        { lines: ["YOUR CLOSET IN MANHATTAN", "now renting it to a family of four"], bg: "#263238", fg: "#FFCC80" },
        { lines: ["THE KNISH CART, GELT ST", "still warm. from this morning."], bg: "#C62828", fg: "#FFFFFF" },
        { lines: ["HOLD THE POLE", "the pole is holding itself"], bg: "#2E7D32", fg: "#FFFFFF" },
        { lines: ["LOST: ONE BRIEFCASE", "full of sandwiches. no questions."], bg: "#FFF3E0", fg: "#4E342E" },
    ],
};
