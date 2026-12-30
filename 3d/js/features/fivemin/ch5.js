// features/fivemin/ch5.js — CHAPTER 5 · THE TRAIL, as data (run.js reads it; docs/next/five/trail.md). Fetched only when she gets there (index.js).
//
//   (5.1 to 5.4 the cart, the ride)   (5.5 the writing: write.js)   above      hold      (5.8 them)
//                                                                   above.js   hold.js
//
// Each file has BEATS, COND, ACT, PLACES, SETS of its own; here they're only put in order. Names: ab… (5.6), hd… (5.7). A name belongs to one file only.
// FACTS.  from before: came "with" | "back" | "late" · crossed "honked" | … · cake "four" | "six".
//   new: wrote: what she wrote on the road (write.js › read, road; "": nothing) · own: how many of the last coins are hers, 0 … 8 · waited: "once" | "again" | "five" (hold)
import * as above from "./above.js";
import * as hold from "./hold.js";
const ALL = [above, hold], all = k => Object.assign({}, ...ALL.map(m => m[k] || {}));
export const CH5 = { n: 5, name: "THE TRAIL", upto: null, beats: [...above.BEATS, ...hold.BEATS] };
export const COND = all("COND"), ACT = all("ACT"), PLACES = all("PLACES"), SETS = all("SETS");
