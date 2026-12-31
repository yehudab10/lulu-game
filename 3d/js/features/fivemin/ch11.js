// features/fivemin/ch11.js — SEASON 2, CHAPTER 5 · DOWN THE HALL, as data (run.js reads it; docs/next/home/downthehall.md). Fetched only when she gets there (index.js).
// Most of its scenes are athome/chapter.js's; one that's outdoors, a place of the town's, goes into OUT (as in ch10.js). A beat here is a place where one can come back to: the full room (5.8 to 5.11) is one scene with four of them.
// Facts (know.js): platzroom, boards: 5.3 · herpeg, goodlamp: read.
import * as C from "../athome/chapter.js";
import { hear } from "../athome/voices.js";
import { S, mark } from "./state.js";
import { knows, know } from "./know.js";
import { world as W } from "./stage.js";
/** THE CHAPTER, as it goes. A beat whose scene isn't there yet is left out by itself: whoever brings one writes its line into chapter.js › SCENES, under the name it has here in OF (or into OUT), and nothing else here. */
const ROW = ["hmcake", "hmyoursfirst", "hmnine", "hmbelow", "hmshoes", "hmlastbutton", "hmsmall", "hmyours", "hmback", "hmpast", "hmevery"];
/** beat → [what chapter.js calls the scene, what it's opened with when she comes back right there] */
const OF = {
    /* 5.2 */ hmyoursfirst: ["yoursfirst"], /* 5.3 */ hmnine: ["nine"], /* 5.4 */ hmbelow: ["below"], /* 5.5 */ hmshoes: ["shoes"], /* 5.6 */ hmlastbutton: ["lastbutton"], /* 5.7 */ hmsmall: ["small"],
    /* 5.8 to 5.11 */ hmyours: ["full", { pic: "all" }], hmback: ["full", { pic: "putback" }], hmpast: ["full", { pic: "past" }], hmevery: ["full", { pic: "every" }],
};
/** Out in the town: beat → [its file, what the file calls it, whose lines are needed there] (ch10.js › OUT) */
const OUT = { hmcake: [() => import("../athome/cake.js"), "hmcake", "5.1"] };
/** How far she is inside a scene → the beat that begins there */
const INSIDE = { putback: "hmback", past: "hmpast", every: "hmevery" };
const ALL = ROW.filter(id => OUT[id] || C.SCENES[OF[id][0]]), first = ALL[0], of = id => (OUT[id] ? id : OF[id][0]), after = id => ALL.slice(ALL.indexOf(id) + 1).find(q => of(q) !== of(id));
/** What comes next is fetched while this one plays; nobody waits for it */
function soon(id) { const n = after(id); if (!n) return; if (OUT[n]) void OUT[n][0]().then(M => M.PLACES[OUT[n][1]].need()).catch(e => console.warn("[story] next", e)); else C.soon(of(n)); }
/** (the good lamp: the one she fished herself in chapter 1, or didn't. It isn't in the room then, and Connie says something else) */
const play = id => { const [scene, o] = OF[id]; soon(id); return C.play(scene, { ...o, card: id === first, know, knows, lamp: knows("goodlamp") ? "1" : "0", at: k => { if (INSIDE[k]) mark(11, INSIDE[k]); } }); };
let over = null; const place = (id, [file, name, nr]) => { let M = null; return { need: async () => { hear(nr); M = await file(); await M.PLACES[name].need(); }, make(w) { over = new Promise(then => M.opens({ then, from: "" })); soon(id); return M.PLACES[name].make(w); } }; };
export const COND = {}, PLACES = Object.fromEntries(Object.entries(OUT).map(([id, q]) => [id, place(id, q)])), ACT = { hmdown: play, hmdownout: () => over };
/** Out of nothing: it's dark, and the first scene opens itself. (hmdark: it's over, and there's nothing to fetch) */
export const SETS = { hmhall: { need: () => (OF[S.beat] ? C.SCENES[of(S.beat)].need() : Promise.resolve()), enter() { W.itself = true; (W.off || (W.off = [])).push(C.stop); C.wait(); } } };
const none = { mirel: "none", sounds: "none" };
/** (inside the full room she's written down farther and farther along; what comes after it isn't the next beat, but the next scene) */
const beat = (id, i) => (OUT[id] ? { id, cut: true, from: { ...none, place: id }, steps: [["do", "hmdownout"]] } : { id, cut: i > 0 && !!OUT[ALL[i - 1]], from: { ...none, set: "hmhall" }, steps: [["do", "hmdown", id], ["beat", after(id) || "hmdark"]] });
export const CH11 = { n: 11, name: "DOWN THE HALL", upto: null, beats: [...ALL.map(beat), { id: "hmdark", from: { ...none, set: "hmhall" }, steps: [] }] };
