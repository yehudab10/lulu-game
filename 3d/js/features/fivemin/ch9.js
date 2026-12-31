// features/fivemin/ch9.js — SEASON 2, CHAPTER 3 · UP, as data (run.js reads it; docs/next/home/up.md). Fetched only when she gets there (index.js). Every scene brings its own place, people and lens (features/athome); one after the other they're played by athome/chapter.js, as in chapter 1 (ch7.js).
// A beat here is a place where one can come back to: most of them a scene, one the middle of a long one (the corner on the table: she has made her peg already). 3.4 (hmway) is outdoors, a place of the town's, as in chapter 2 (ch8.js). 3.6 is two of them: the way in (hmgold) and dinner (hmdinner).
// Facts (know.js): herpeg, busat, shopat, rowat: written the moment she lets go of each (cards.js). The next chapter shows exactly that. copied: what the whole room did after her last (dinner.js).
import * as C from "../athome/chapter.js";
import { S, mark } from "./state.js";
import { knows, know } from "./know.js";
import { world as W, fade } from "./stage.js";
/** beat → [the scene, what it's opened with when she comes back right there] */
const OF = { hmlunch: ["lunch"], hmboard: ["board"], hmeight: ["eight"], hmsecond: ["lift"], hmcards: ["cards", { from: "" }], hmcorner: ["cards", { from: "table" }], hmmail: ["mail"], hmgold: ["dinnerway"], hmdinner: ["dinner"], hmnapkin: ["napkin"], hmthursday: ["thursday"] };
/** How far she is inside a scene → the beat that begins there */
const INSIDE = { table: "hmcorner" };
/** As they come, by scene */
const ROW = ["lunch", "board", "eight", "lift", "cards", "mail", "dinnerway", "dinner", "napkin", "thursday"];
async function play(id) { const [scene, o] = OF[id]; C.soon(ROW[ROW.indexOf(scene) + 1]); if (scene === "cards") ahead(); await C.play(scene, { ...o, card: id === "hmlunch", know, knows, at: k => { if (INSIDE[k]) mark(9, INSIDE[k]); } }); if (scene === "cards") await fade(1, 0.6); /* (then she's in the street) */ }
/** OUTDOORS, 3.4: it plays itself, says when it's over, and leaves it black. It's fetched while they play cards; the mail while she drives */
const way = () => import("../athome/way.js"), ahead = () => void way().then(M => M.need()).catch(e => console.warn("[story] next", e));
let over = null, M = null; const drive = { need: async () => { M = await way(); await M.PLACES.way.need(); }, make(w) { void C.SCENES.mail.need().catch(e => console.warn("[story] next", e)); over = new Promise(then => M.opens({ then, from: "" })); return M.PLACES.way.make(w); } };
export const COND = {}, PLACES = { hmway: drive }, ACT = { hmup: play, hmwayover: () => over };
/** Out of nothing: it's dark, and the first scene opens itself */
export const SETS = { hmcity: { need: () => C.SCENES[(OF[S.beat] || OF.hmlunch)[0]].need(), enter() { W.itself = true; (W.off || (W.off = [])).push(C.stop); C.wait(); } } };
const beat = (id, then) => ({ id, from: { set: "hmcity", mirel: "none", sounds: "none" }, steps: [["do", "hmup", id], ...(then ? [["beat", then]] : [])] });
export const CH9 = { n: 9, name: "UP", upto: null, beats: [beat("hmlunch"), beat("hmboard"), beat("hmeight"), beat("hmsecond"), beat("hmcards", "hmway"), beat("hmcorner"), { id: "hmway", cut: true, from: { place: "hmway", mirel: "none" }, steps: [["do", "hmwayover"]] }, beat("hmmail"), beat("hmgold"), beat("hmdinner"), beat("hmnapkin"), beat("hmthursday")] };
