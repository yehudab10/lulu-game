// features/fivemin/ch6.js — CHAPTER 6 · BIG WATER, as data (run.js reads it; docs/next/five/bigwater.md). Fetched only when she gets there (index.js). 6.1 (everybody.js, behind.js, lastrise.js), 6.2 (promise.js), 6.3 (bigwater.js the ring; bagel.js, schlepin.js, landfall.js the bagel, the drive-in, the ramp, all three on sealine.js), 6.4 (soup.js, on sealine.js too), 6.5 and 6.6 (over.js, rope.js), 6.7 (whohas.js, whodrive.js, thirtynine.js), 6.8 (avenuek.js), 6.9 and 6.10 (comein.js).
// Facts: waited (chapter 5): how the eight seconds in the lamp room go (6.4) · went: "lulu" (6.6 A: she has driven out alone) or "them" (6.6 B: five people on a rope)
import * as everybody from "./everybody.js";
import * as behind from "./behind.js";
import * as lastrise from "./lastrise.js";
import * as bigwater from "./bigwater.js";
import * as bagel from "./bagel.js";
import * as schlepin from "./schlepin.js";
import * as landfall from "./landfall.js";
import * as soup from "./soup.js";
import * as rope from "./rope.js";
import * as whodrive from "./whodrive.js";
import * as thirtynine from "./thirtynine.js";
import * as avenuek from "./avenuek.js";
import * as comein from "./comein.js";
const ALL = [everybody, behind, lastrise, bigwater, bagel, schlepin, landfall, soup, rope, whodrive, thirtynine, avenuek, comein], all = k => Object.assign({}, ...ALL.map(m => m[k] || {})), beat = (m, id) => m.BEATS.filter(b => b.id === id);
/** Scenes that a save may still name and that aren't in the list any more (or won't be soon: it only counts for those that aren't) → where she goes on (run.js › whereIs). A name stays in here for good. */
const gone = { behindthem: "lastrise", ramp: "soup", whohas: "thirtynine", whodrive: "thirtynine", avenuek: "comein" };
export const CH6 = { n: 6, name: "BIG WATER", upto: null, gone, beats: [...everybody.BEATS, ...behind.BEATS, ...lastrise.BEATS, ...beat(rope, "promise"), ...bigwater.BEATS, ...bagel.BEATS, ...schlepin.BEATS, ...landfall.BEATS, ...soup.BEATS, ...beat(rope, "turnoff"), ...beat(rope, "whohas"), ...whodrive.BEATS, ...thirtynine.BEATS, ...avenuek.BEATS, ...comein.BEATS] };
export const COND = all("COND"), ACT = all("ACT"), PLACES = all("PLACES"), SETS = all("SETS");
