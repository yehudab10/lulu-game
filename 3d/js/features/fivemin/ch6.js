// features/fivemin/ch6.js — CHAPTER 6 · BIG WATER, as data (run.js reads it; docs/next/five/bigwater.md). Fetched only when she gets there (index.js). So far: 6.2 (promise.js), 6.3 (bigwater.js the ring; bagel.js, schlepin.js, landfall.js the bagel, the drive-in, the ramp, all three on sealine.js), 6.5 and 6.6 (over.js, rope.js).
// Facts: went: "lulu" (6.6 A: she has driven out alone) or "them" (6.6 B: five people on a rope)
import * as bigwater from "./bigwater.js";
import * as bagel from "./bagel.js";
import * as schlepin from "./schlepin.js";
import * as landfall from "./landfall.js";
import * as rope from "./rope.js";
const ALL = [bigwater, bagel, schlepin, landfall, rope], all = k => Object.assign({}, ...ALL.map(m => m[k] || {})), beat = (m, id) => m.BEATS.filter(b => b.id === id);
export const CH6 = { n: 6, name: "BIG WATER", upto: null, beats: [...beat(rope, "promise"), ...bigwater.BEATS, ...bagel.BEATS, ...schlepin.BEATS, ...landfall.BEATS, ...beat(rope, "turnoff")] };
export const COND = all("COND"), ACT = all("ACT"), PLACES = all("PLACES"), SETS = all("SETS");
