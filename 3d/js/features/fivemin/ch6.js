// features/fivemin/ch6.js — CHAPTER 6 · BIG WATER, as data (run.js reads it; docs/next/five/bigwater.md). Fetched only when she gets there (index.js). So far: 6.3, up to where there's no ring any more.
import * as bigwater from "./bigwater.js";
const ALL = [bigwater], all = k => Object.assign({}, ...ALL.map(m => m[k] || {}));
export const CH6 = { n: 6, name: "BIG WATER", upto: null, beats: ALL.flatMap(m => m.BEATS) };
export const COND = all("COND"), ACT = all("ACT"), PLACES = all("PLACES"), SETS = all("SETS");
