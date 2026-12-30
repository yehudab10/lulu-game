// features/fivemin/ch5.js — CHAPTER 5 · THE TRAIL, as data (run.js reads it; docs/next/five/trail.md). Fetched only when she gets there (index.js).
//
//   trail (5.1, 5.3)  east  ride       row  write  wrote   above      hold      them
//                                     write.js, row.js    above.js, minivan.js   hold.js   them.js
//
// Each file has BEATS, COND, ACT, PLACES, SETS of its own; here they're only put in order. Names: tr… (5.1, 5.3), ea… (5.2), rd… (5.4), wr… (5.5), ab… (5.6), hd… (5.7), th… (5.8). A name belongs to one file only.
// FACTS.  from before: came "with" | "back" | "late" · crossed "honked" | … · cake "four" | "six" · missed: how many coins in 1.1 · crate: she stopped at the window in 1.6.
//   new: wrote: what she wrote on the road (wrote.js, line.js; "": nothing) · own: how many of the last coins are hers, 0 … 8 · waited: "once" | "again" | "five" (hold)
import * as trail from "./trail.js";
import * as east from "./east.js";
import * as ride from "./ride.js";
import * as write from "./write.js";
import * as above from "./above.js";
import * as minivan from "./minivan.js";
import * as hold from "./hold.js";
import * as them from "./them.js";
above.ridden(minivan);
const ALL = [trail, east, ride, write, above, hold, them], all = k => Object.assign({}, ...ALL.map(m => m[k] || {}));
export const CH5 = { n: 5, name: "THE TRAIL", upto: null, beats: [trail.BEATS[0], ...east.BEATS, trail.BEATS[1], ...ride.BEATS, ...write.BEATS, ...above.BEATS, ...hold.BEATS, ...them.BEATS] };
export const COND = all("COND"), ACT = all("ACT"), PLACES = all("PLACES"), SETS = all("SETS");
