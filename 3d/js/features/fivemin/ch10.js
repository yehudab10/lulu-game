// features/fivemin/ch10.js — SEASON 2, CHAPTER 4 · COMMISSIONER PLATZ, as data (run.js reads it; docs/next/home/platz.md). Fetched only when she gets there (index.js).
// Three kinds of scenes: a small room of its own (4.1) · places of the town's that play themselves (stage.js › PLACES) · scenes athome/chapter.js plays, as in chapter 1. Every one says when it's over and leaves it dark; the next one begins in the dark.
// Facts (know.js): capped: she put the cap on her pen (platzdrive.js) · pen, looped, slowed: 4.5.
import * as C from "../athome/chapter.js";
import { hear } from "../athome/voices.js";
import { S } from "./state.js";
import { world as W, fade } from "./stage.js";
/** THE CHAPTER, as it goes. A beat whose scene isn't there yet is left out by itself: whoever brings one writes one line into OUT or OF, and nothing else here. */
const ROW = ["hmfour", "hmgray", "hmcarspot", "hmdouble", "hmsandwich", "hmthatone", "hmacross", "hmscrews", "hmterrace", "hmnomops"];
/** Out in the town: beat → [its file, what the file calls it, whose lines are needed there]. The file has PLACES[name] = { need, make(W) → … } and opens({ then, from }): then() once it's over and dark (platzlines.js › leaves) */
const OUT = {
    hmgray: [() => import("../athome/platzdrive.js"), "platzdrive", "4.2"], hmcarspot: [() => import("../athome/carspot.js"), "carspot", "4.2"], hmdouble: [() => import("../athome/doublepark.js"), "doublepark", "4.2"],
    hmsandwich: [() => import("../athome/sandwich.js"), "sandwich", "4.3"], hmthatone: [() => import("../athome/thatone.js"), "thatone", "4.4"],
};
/** In a set, one after the other: beat → what chapter.js calls it (as soon as it's there) */
const OF = { /* 4.5, both halves of it */ hmacross: "across", hmscrews: "screws", hmterrace: "terrace", hmnomops: "nomops" };
const ROOM = () => import("../athome/platzroom.js"), after = id => ALL[ALL.indexOf(id) + 1], ALL = ROW.filter(id => id === "hmfour" || OUT[id] || C.SCENES[OF[id]]);
/** What comes next is fetched while this one plays; nobody waits for it */
function soon(id) { const n = after(id); if (OUT[n]) void OUT[n][0]().then(M => M.PLACES[OUT[n][1]].need()).catch(e => console.warn("[story] next", e)); else if (OF[n]) C.soon(OF[n]); }
let over = null; const place = (id, [file, name, nr]) => { let M = null; return { need: async () => { hear(nr); M = await file(); await M.PLACES[name].need(); }, make(w) { over = new Promise(then => M.opens({ then, from: "" })); soon(id); return M.PLACES[name].make(w); } }; };
export const COND = {}, PLACES = Object.fromEntries(Object.entries(OUT).map(([id, q]) => [id, place(id, q)])), ACT = { hmover: () => over, hmlast: id => { soon(id); return C.play(OF[id], {}); } };
export const SETS = {
    hmoffice: { need: async () => { hear("4.1"); await (await ROOM()).need(); }, enter() { W.itself = true; over = new Promise(then => { void ROOM().then(M => M.enter({ then, card: "4 · COMMISSIONER PLATZ" })).then(() => fade(0, 1.2)); }); soon("hmfour"); } },
    hmlight: { need: () => C.SCENES[OF[S.beat] || OF.hmscrews].need(), enter() { W.itself = true; (W.off || (W.off = [])).push(C.stop); C.wait(); } },
};
const none = { mirel: "none", sounds: "none" }, first = ALL.find(id => OF[id]);
const beat = id => (OF[id] ? { id, cut: id === first, from: { ...none, set: "hmlight" }, steps: [["do", "hmlast", id]] } : { id, cut: true, from: { ...none, ...(OUT[id] ? { place: id } : { set: "hmoffice" }) }, steps: [["do", "hmover"]] });
export const CH10 = { n: 10, name: "COMMISSIONER PLATZ", upto: null, beats: ALL.map(beat) };
