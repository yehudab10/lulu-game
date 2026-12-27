// features/campus/data.js — 🍊 KUMQUAT PARK: every number, name and line of the corporate park (ci/kumquat, roadmap 72 B).
//
// THE SWITCH: `?campus=0` turns it off for a page, `?campus=1` on; a test page (?test) follows `&enable=…campus…`.
import { restWord } from "../seasons/restword.js";
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]campus=([^&]*)/) || [])[1];
/** `on`: the web. `app`: the iPhone-app brake (false = the park does not exist inside the iPhone app). */
export const SWITCH = { on: true, app: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bcampus\b/.test(Q);

/** Where the park stands on the 16 km lap (world.js LAP): once a lap, the same place every lap and for every player.
 *  AGENTS.md › Town lots: s 2,625 … 2,865, right side, d 8.8 … 200 — the one straight free stretch on the right between
 *  the Lookout (its lake reservation ends at 2,480) and Midwood's exit boards (2,880 / 3,110; the interchange starts at
 *  3,340): half a mile before Midwood's exit. Measured: the road's heading moves < 0.04 rad over s 2,650 … 2,840. */
export const LAP_M = 2745;
export const ADDR = "hw:campus";
export const NAME = "Kumquat Park";
/** The model's origin: this far right of the centre line. Model-local metres: +x along the road, +z TOWARD the road. */
export const PLACE_D = 70;
/** The whole footprint (model-local): what `world.reserve`, the walkable grounds and the foot fence's hole cover. */
export const FOOT = { x0: -116, x1: 116, z0: -132, z1: 61.2 };

// ── THE LAYOUT (model-local metres) ────────────────────────────────────────────────────────────────────────────────
/** The visitor lot: asphalt she drives on, open to the road (its stalls face away from the road). */
export const LOT = { x0: -64, x1: 64, z0: 30, z1: 61.2, stallZ0: 36, stallZ1: 47, stallW: 2.7, mouth: 16 };
/** The plaza between the lot and the buildings (pale paving). */
export const PLAZA = { x0: -70, x1: 70, z0: -2, z1: 30 };
/** The security booth by the walk from the lot; Rafi stands at `guard`. */
export const BOOTH = { x: 6.5, z: 28, w: 2.6, d: 2.6, h: 2.9, guard: { x: 3.6, z: 27.2 } };
/** The visitor centre + flagship store (a glass box): its door faces the lot. */
export const VISITOR = { x0: -60, x1: -22, z0: 3, z1: 22, h: 7.5, door: { x: -41, z: 22 } };
/** The keynote hall (a dome on a drum): its portal faces the lot. */
export const KEYNOTE = { x: 40, z: 10, r: 15, drum: 4.2, dome: 9.5, door: { x: 40, z: 25.5 } };
/** The lawn ("the Peel") and the ring building round it ("the Rind": four wings with gaps between them). */
export const LAWN = { x: 0, z: -56, rx: 60, rz: 36 };
export const RING = { x: 0, z: -56, rx: 72, rz: 47, depth: 12, h: 13, floors: 3,
    /** the wings: [from, to] in degrees, measured from +z (toward the road), clockwise seen from above */
    wings: [[26, 78], [102, 166], [194, 258], [282, 334]] };
/** The paths: the ring walk between the lawn and the Rind, and the spine from the plaza to the atrium. */
export const PATHS = { ring: { rx: 63, rz: 38.6, w: 3 }, spine: { x: 0, z0: -102, z1: 0, w: 5 } };
/** The atrium: a glass drum in the back gap — the tallest thing in the park. Door toward the lawn. */
export const ATRIUM = { x: 0, z: -112, r: 11, h: 17, door: { x: 0, z: -101 } };
/** The cafeteria ("the Pith"): a low glass pavilion in the right gap, tables outside. */
export const CAFE = { x: 80, z: -56, w: 16, d: 22, h: 5, door: { x: 71.5, z: -56 } };
/** The lab wing: a closed block in the left gap behind a hedge and a badge gate. */
export const LAB = { x: -80, z: -56, w: 18, d: 22, h: 9, door: { x: -70.5, z: -56 }, gate: { x: -62, z: -56 } };
/** The greenhouse (features/appschool: where apps are planted) — on the plaza between the food truck and the dome; its door faces the lot. */
export const GREEN = { x0: 10.5, x1: 20.5, z0: 6, z1: 16.5, wall: 2.9, ridge: 4.7, door: { x: 15.5, z: 16.5 } };
/** The kumquat sculpture in the middle of the lawn. */
export const SCULPT = { x: 0, z: -56, r: 3.4, plinth: 1.2 };
/** The monument by the road (the park's own sign — the road sign 190 m before is world/places'). */
export const MONUMENT = { x: -78, z: 50, w: 13, h: 4.2, base: 1.1 };
/** THREE SERVICED PLOTS for ci/corporate's bigger companies: a pad, a blank sign frame, a door hook. */
export const PLOTS = [
    { id: "p1", x: -98, z: -8, w: 26, d: 30, door: { x: -98, z: 7 } },
    { id: "p2", x: 98, z: -8, w: 26, d: 30, door: { x: 98, z: 7 } },
    { id: "p3", x: 100, z: -104, w: 24, d: 26, door: { x: 100, z: -91 } },
];
/** The food truck's spot on the plaza (it's there at lunch). */
export const TRUCK = { x: -6, z: 10, rot: Math.PI / 2, hours: [11.5, 14.5] };

/** Colours (hex) for the code-built park — its own palette: warm white, kumquat orange, leaf green, sky glass. */
export const COL = {
    white: "#f4f1ea", white2: "#e6e1d6", stone: "#cfc8ba", stoneDark: "#b5ad9e", paving: "#ddd6c8", paving2: "#cbc3b3",
    asphalt: "#55595d", asphalt2: "#4b4f53", line: "#f2f2f2", kerb: "#bdb7ab", lawn: "#7cbf4e", lawn2: "#6fb244",
    hedge: "#3f7f35", trunk: "#6b4a33", leaf: "#4caf50", leaf2: "#3e8e41", orange: "#ff8a3d", orange2: "#e8590c",
    roofGreen: "#79a94c", metal: "#9aa3aa", dark: "#2f3438", glass: "#9fd3ea", glassDark: "#6aa9c6", booth: "#f4f1ea",
    barrier: "#e53935", truck: "#ffb74d", truck2: "#f57c00", wheel: "#222222", lab: "#d9dde1", lab2: "#b9c0c6",
};

/** Hours (storefronts/hours.js format, the world's clock): when people are on campus. Shabbos / Yom Tov: nobody. */
export const HOURS = { open: "0-5 7-20", arrive: [7.5, 10], lunch: [11.5, 14], leave: [16.5, 19] };
/** The crowd on the walks: how many at most (LOW draws fewer), how fast. */
export const CROWD = { max: 22, low: 10, walk: 1.25, scoot: 4.2, scooters: 3, near: 40 };

/** Lines (the game's voice — golden rule 10 leaves them alone). */
export const L = {
    guardName: "Rafi (security)",
    guardWave: [
        "Visitors? The visitor center's the glass box on your left. Everything here is a glass box. You'll get used to it.",
        "Welcome to Kumquat Park! Badges to the right, visitors to the left, kumquats in the middle.",
        "Morning! The keynote hall's the dome. Don't touch the dome. People touch the dome.",
        "Visitor? Left. Employee? Badge. Lost? Also left.",
        "The greenhouse? Straight ahead. That's Mrs. Kern. She teaches people to make apps. Wipe your feet.",
    ],
    get guardShut() {
        return [restWord("We're closed today. Shabbos. Even the phones are resting. Come back after."), "Nobody's in today. The kumquat is on holiday too."];
    },
    guardNight: [
        "We're closed for the night. The glass boxes need their sleep.",
        "It's late, kiddo. The only thing open is my thermos.",
    ],
    pullIn: [
        "Rafi waves from the booth: 'Visitor parking's all yours. Visitor center's the glass box.'",
        "*the barrier arm lifts by itself, then thinks better of it and comes back down*",
    ],
    coachLine: "On the right: Kumquat Park. They make the phones. Very big lawn. Nobody's allowed to sit on it.",
    pass: [
        "Okay, that lawn is INSANE.",
        "A giant kumquat. On a lawn. As one does.",
        "Everybody here is holding the same phone. Creepy. Cute. Creepy.",
    ],
};
