// features/fivemin/ch4.js — CHAPTER 4 · NUMBER 37, as data (run.js reads it; docs/next/five/number37.md). Fetched only when she gets there (index.js). It begins out of the dark: the car stands where chapter 3 left it, and rolls.
//
//   uptown → steps → strings → windows → closet → bunim → resting → sheresting → earring → couch
//   uptown.js        strings.js windows.js closet.js thirtyeight.js resting.js        earring.js  couch.js
//
// Each file has BEATS, COND, ACT, PLACES of its own; here they're only put in order. Names: up… hl… wi… cs… th… rs… er… co… (a name belongs to one file only). What isn't built yet says its lines over standin.js.
// SEAMS.
//   strings → windows   ends in the dark: the lamps are out, only the 37 glows. The string goes through a small door behind the counter.
//   closet → bunim      she's back in the little hall, the lamps are on: eleven steps, and the lobby (thirtyeight.js).
//   sheresting → earring   at Bubbe's door, after the knock. earring is a cut, couch is one.
// FACTS.  from chapter 3: came "with" | "back" | "late" · sent: she'd been sent off again once (with came "back": "twice" on the note) · crossed "honked" | … · cake "four" | "six".
//   new: wound: S.t when the timer was wound up (uptown.js › left()) · ticket: 1 once Bubbe's list is in Lulu's pocket (closet) · earring: "bubbe", in her fist (earring)
import * as uptown from "./uptown.js";
import * as strings from "./strings.js";
import * as windows from "./windows.js";
import * as closet from "./closet.js";
import * as thirtyeight from "./thirtyeight.js";
import * as resting from "./resting.js";
import * as earring from "./earring.js";
import * as couch from "./couch.js";
import * as standin from "./standin.js";
const ALL = [uptown, strings, windows, closet, thirtyeight, resting, earring, couch, standin], all = k => Object.assign({}, ...ALL.map(m => m[k] || {}));
export const CH4 = { n: 4, name: "NUMBER 37", upto: null, beats: [...uptown.BEATS, strings.STRINGS, ...windows.BEATS, ...closet.BEATS, thirtyeight.BUNIM, ...resting.BEATS, ...earring.BEATS, ...couch.BEATS] };
export const COND = all("COND"), ACT = all("ACT"), PLACES = all("PLACES"), SETS = all("SETS");
