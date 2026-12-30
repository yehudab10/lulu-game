// features/fivemin/ch6.js — CHAPTER 6 · BIG WATER, as data (run.js reads it; docs/next/five/bigwater.md). Fetched only when she gets there (index.js). So far: 6.1 (everybody.js, behind.js, lastrise.js), 6.2 (promise.js), 6.3 (bigwater.js), 6.5 and 6.6 (over.js, rope.js), 6.7 (whohas.js, whodrive.js, thirtynine.js).
// Facts: went: "lulu" (6.6 A: she has driven out alone) or "them" (6.6 B: five people on a rope)
import * as everybody from "./everybody.js";
import * as behind from "./behind.js";
import * as lastrise from "./lastrise.js";
import * as bigwater from "./bigwater.js";
import * as rope from "./rope.js";
import * as whodrive from "./whodrive.js";
import * as thirtynine from "./thirtynine.js";
const ALL = [everybody, behind, lastrise, bigwater, rope, whodrive, thirtynine], all = k => Object.assign({}, ...ALL.map(m => m[k] || {})), beat = (m, id) => m.BEATS.filter(b => b.id === id);
export const CH6 = { n: 6, name: "BIG WATER", upto: null, beats: [...everybody.BEATS, ...behind.BEATS, ...lastrise.BEATS, ...beat(rope, "promise"), ...bigwater.BEATS, ...beat(rope, "turnoff"), ...beat(rope, "whohas"), ...whodrive.BEATS, ...thirtynine.BEATS] };
export const COND = all("COND"), ACT = all("ACT"), PLACES = all("PLACES"), SETS = all("SETS");
