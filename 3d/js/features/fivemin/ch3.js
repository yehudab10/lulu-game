// features/fivemin/ch3.js — CHAPTER 3 · A SPOT, as data (run.js reads it; docs/next/five/forgetting.md). Fetched only when she gets there (index.js). It begins on 2.6's last picture, without a cut. Between "answer" and "coat" comes what drives:
// a spot, the gold, five minutes, the ring. Names of questions and deeds: bc… (bench.js), ct… (late.js).
import * as bench from "./bench.js";
import * as late from "./late.js";
export const UPTO = null;
const later = (o, m = bench) => ({ need: m.need, make: W => m.make(W, o) });
export const CH3 = { n: 3, name: "A SPOT", upto: UPTO, beats: [...bench.BEATS, ...late.BEATS,
    // she came along (section 5, A): to come. Until then it goes no farther
    { id: "withher", from: { place: "seated", mirel: "car" }, steps: [1.5] },
] };
export const COND = { ...bench.COND, ...late.COND };
export const ACT = { ...bench.ACT, ...late.ACT };
/** The hour, the weather and who is there are said here, and the same bench does for whoever comes back early: { sky, weather: [kind, how much], night, mirel: "car" | "bench", nobody: no Malka }. */
export const PLACES = { hydrant: later({}), seated: later({ mirel: "bench" }), canopy: later({}, late), lamp: later({ at: "bench" }, late) };
