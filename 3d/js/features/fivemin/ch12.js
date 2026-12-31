// features/fivemin/ch12.js — SEASON 2, CHAPTER 6 · YOUR TURN, as data (run.js reads it; docs/next/home/yourturn.md). Fetched only when she gets there (index.js).
// All of it plays in the full room, at the table, but for the rolls (6.5, down in the street). Every scene is one of athome/chapter.js's; it says itself when it's over (o.end), and the next one begins out of its last picture.
import * as C from "../athome/chapter.js";
import { S, mark } from "./state.js";
import { knows, know } from "./know.js";
import { world as W } from "./stage.js";
/** THE CHAPTER, as it goes. A beat whose scene isn't there yet is left out by itself: whoever brings one writes its line into chapter.js › SCENES, under the name it has here in OF, and nothing else here. */
const ROW = ["htlamp", "htroom", "htsea", "htbow", "htevery", "htrolls", "htline", "htseven", "htforwhat", "htleaf", "htstuck", "htnight"];
/** beat → [what chapter.js calls the scene, what it's opened with] */
const OF = {
    /* 6.1, the stove and the elevator, and then upstairs */ htlamp: ["onlylamp"], htroom: ["lamproom"], /* 6.2 */ htsea: ["sea"], /* 6.3 */ htbow: ["bow"], /* 6.4 */ htevery: ["doagain"], /* 6.5, down in the street and then upstairs */ htrolls: ["rolls"], htline: ["line"], /* 6.6 */ htseven: ["seven"], /* 6.7 */ htforwhat: ["forwhat"],
    /* 6.8 */ htleaf: ["moreleaf"], /* 6.9 */ htstuck: ["stuck"], /* 6.10 */ htnight: ["goodnight"],
};
/** How far she is inside a scene (o.at(name)) → the beat that begins there */
const INSIDE = {};
const ALL = ROW.filter(id => C.SCENES[OF[id][0]]), first = ALL[0], of = id => OF[id][0], after = id => ALL.slice(ALL.indexOf(id) + 1).find(q => of(q) !== of(id));
/** What comes next is fetched while this one plays; nobody waits for it */
const play = id => { const [scene, o] = OF[id], n = after(id); if (n) C.soon(of(n)); return C.play(scene, { ...o, card: id === first, know, knows, at: k => { if (INSIDE[k]) mark(12, INSIDE[k]); } }); };
export const COND = {}, PLACES = {}, ACT = { htturn: play };
/** Out of nothing: it's dark, and the first scene opens itself. (htdark: it's over, and there's nothing to fetch) */
export const SETS = { httable: { need: () => (OF[S.beat] ? C.SCENES[of(S.beat)].need() : Promise.resolve()), enter() { W.itself = true; (W.off || (W.off = [])).push(C.stop); C.wait(); } } };
const from = { mirel: "none", sounds: "none", set: "httable" };
export const CH12 = { n: 12, name: "YOUR TURN", upto: null, beats: [...ALL.map(id => ({ id, from, steps: [["do", "htturn", id], ["beat", after(id) || "htdark"]] })), { id: "htdark", from, steps: [] }] };
