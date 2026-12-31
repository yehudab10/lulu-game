// features/fivemin/ch8.js — SEASON 2, CHAPTER 2 · HOUSEWARMING, as data (run.js reads it; docs/next/home/housewarming.md). Fetched only when she gets there (index.js). First an evening at home, played as chapter 1 is (ch7.js, athome/chapter.js), then out into the street, up to the seventh floor with the kugel, and down into the street once more, with one's eyes.
// The evening is one scene (athome/evening.js) with three places one can come back to: the bell (2.1), all of them at the table (2.2), the glasses (2.3). Who sat where is in what the story remembers of her (know.js), so whoever comes back to the glasses finds them sitting as she left them.
import * as C from "../athome/chapter.js";
import { hear } from "../athome/voices.js";
import { S, mark } from "./state.js";
import { knows } from "./know.js";
import { world as W, fade } from "./stage.js";
/** beat → [the scene, what it's opened with when she comes back right there] */
const OF = { hmbell: ["evening", { from: "" }], hmseats: ["evening", { from: "seats" }], hmglasses: ["evening", { from: "glasses" }], hmbutton: ["newbutton", { from: "" }] };
/** How far the evening has got → the beat that begins there, and whose lines are needed from there on */
const INSIDE = { seats: ["hmseats", "2.2"], glasses: ["hmglasses", "2.3"] };
async function play(id) {
    const [scene, o] = OF[id]; if (id === "hmbutton") { hear("2.6"); ahead("hmcar"); } await C.play(scene, { ...o, card: id === "hmbell", at: k => { const q = INSIDE[k]; if (q) { mark(8, q[0]); hear(q[1]); } if (k === "seats") soon(); } }); await fade(1, 0.6);          /* (they all look down into the street; then one is in it) */
}
/** OUTDOORS: a place of the town's (stage.js › PLACES) that plays itself; it says when it's over, and leaves it black. (seats: they stand around in the street in the order they sat in) beat → its file, what the file calls it, whose lines are needed there */
const OUT = { hmtow: [() => import("../athome/tow.js"), "tow", "2.4"], hmforty: [() => import("../athome/forty.js"), "forty", "2.5"], hmcar: [() => import("../athome/graycar.js"), "graycar", "2.7"] };
let over = null; const place = ([file, name, nr]) => { let M = null; return { need: async () => { hear(nr); M = await file(); await M.PLACES[name].need(); }, make(w) { if (name === "forty") void C.SCENES.newbutton.need().catch(e => console.warn("[story] next", e));          /* (what comes behind it) */ over = new Promise(then => M.opens({ then, from: "", seats: (knows("seats") || []).filter(Boolean) })); return M.PLACES[name].make(w); } }; };
/** While they're finding their seats the street is fetched; nobody waits for it */
const ahead = id => void OUT[id][0]().then(M => id === "hmcar" && M.need()).catch(e => console.warn("[story] next", e)), soon = () => ahead("hmtow");
export const COND = {}, PLACES = Object.fromEntries(Object.entries(OUT).map(([id, q]) => [id, place(q)])), ACT = { hmparty: play, hmout: () => over };
/** Out of nothing: it's dark, and the scene opens itself */
export const SETS = { hmeve: { need: () => C.SCENES[(OF[S.beat] || OF.hmbell)[0]].need(), enter() { W.itself = true; (W.off || (W.off = [])).push(C.stop); C.wait(); } } };
const beat = (id, then) => ({ id, from: { set: "hmeve", mirel: "none", sounds: "none" }, steps: [["do", "hmparty", id], ...(then ? [["beat", then]] : [])] }), out = id => ({ id, cut: true, from: { place: id, mirel: "none" }, steps: [["do", "hmout"]] });
export const CH8 = { n: 8, name: "HOUSEWARMING", upto: null, beats: [beat("hmbell", "hmtow"), beat("hmseats", "hmtow"), beat("hmglasses"), out("hmtow"), out("hmforty"), beat("hmbutton", "hmcar"), out("hmcar")] };
