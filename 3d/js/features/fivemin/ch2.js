// features/fivemin/ch2.js — CHAPTER 2 · HOME, PLEASE, as data (run.js reads it; story.md 2.x). Fetched only when she gets there (index.js). 2.1, 2.3 and 2.6 are played in the car (townout.js …); 2.2, 2.4 and 2.5 indoors.
import * as out from "./townout.js";
export const CH2 = { n: 2, name: "HOME, PLEASE", beats: [
    // 2.1 · the town goes out
    { id: "townout", from: { place: "town", mirel: "car" }, steps: [
        ["until", "dark"], 1.2, "blackout", 0.8, "noblackout", ["until", "sees", [[100, "letthembe"]]], "thatones", 0.4, "mymother", ["until", "outhome"], ["do", "tstop"], 6, ["do", "tolast"] ] },
    // 2.1 · East 8th Street: the parking lot (to come, between the dark and the window)
    // 2.2 · Ima (indoors)   2.3 · the street in the puddle   2.4 · two doors   2.5 · the second dish   2.6 · Ocean Parkway
] };
export const COND = { ...out.COND };
export const ACT = { ...out.ACT };
/** Places in the regular world a beat can be set in: from: { place: … } (stage.js › setup) */
export const PLACES = { town: out };
