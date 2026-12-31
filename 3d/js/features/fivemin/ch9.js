// features/fivemin/ch9.js — SEASON 2, CHAPTER 3 · UP, as data (run.js reads it; docs/next/home/up.md). Fetched only when she gets there (index.js). Every scene brings its own place, people and lens (features/athome); one after the other they're played by athome/chapter.js, as in chapter 1 (ch7.js).
// A beat here is a place where one can come back to: most of them a scene, one the middle of a long one (the corner on the table: she has made her peg already). One is still on its way and has its place below: 3.4, everything makes way, after hmcorner. 3.6 is two of them: the way in (hmway) and dinner (hmdinner).
// Facts (know.js): herpeg, busat, shopat, rowat: written the moment she lets go of each (cards.js). The next chapter shows exactly that. copied: what the whole room did after her last (dinner.js).
import * as C from "../athome/chapter.js";
import { S, mark } from "./state.js";
import { knows, know } from "./know.js";
import { world as W } from "./stage.js";
/** beat → [the scene, what it's opened with when she comes back right there] */
const OF = { hmlunch: ["lunch"], hmboard: ["board"], hmeight: ["eight"], hmsecond: ["lift"], hmcards: ["cards", { from: "" }], hmcorner: ["cards", { from: "table" }], hmmail: ["mail"], hmway: ["dinnerway"], hmdinner: ["dinner"], hmnapkin: ["napkin"], hmthursday: ["thursday"] };
/** How far she is inside a scene → the beat that begins there */
const INSIDE = { table: "hmcorner" };
/** As they come, by scene */
const ROW = ["lunch", "board", "eight", "lift", "cards", "mail", "dinnerway", "dinner", "napkin", "thursday"];
async function play(id) { const [scene, o] = OF[id]; C.soon(ROW[ROW.indexOf(scene) + 1]); await C.play(scene, { ...o, card: id === "hmlunch", know, knows, at: k => { if (INSIDE[k]) mark(9, INSIDE[k]); } }); }
export const COND = {}, PLACES = {}, ACT = { hmup: play };
/** Out of nothing: it's dark, and the first scene opens itself */
export const SETS = { hmcity: { need: () => C.SCENES[(OF[S.beat] || OF.hmlunch)[0]].need(), enter() { W.itself = true; (W.off || (W.off = [])).push(C.stop); C.wait(); } } };
const beat = (id, then) => ({ id, from: { set: "hmcity", mirel: "none", sounds: "none" }, steps: [["do", "hmup", id], ...(then ? [["beat", then]] : [])] });
export const CH9 = { n: 9, name: "UP", upto: null, beats: [beat("hmlunch"), beat("hmboard"), beat("hmeight"), beat("hmsecond"), beat("hmcards", "hmmail"), beat("hmcorner"), beat("hmmail"), beat("hmway"), beat("hmdinner"), beat("hmnapkin"), beat("hmthursday")] };
