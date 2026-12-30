// features/fivemin/ch3.js — CHAPTER 3 · A SPOT, as data (run.js reads it; docs/next/five/forgetting.md). Fetched only when she gets there (index.js). It begins on 2.6's last picture, without a cut.
//
// THREE FILES, ONE LIST. bench.js, late.js, back.js: the bench, the coat, whoever comes back (names of questions and deeds: bc…, ct…, sb…; sit.js, two minutes, the cake, the party, and staying: si…; ringbench.js, the chain at the bench: gb…) · drive.js: what drives (dr…) · ring.js: what dances (rg…). Each has BEATS, COND, ACT, PLACES of its own; here they're only put in order.
//
//   bench → answer (→ five) → spot → gold → sheets → chase → getz → minutes → ring → hundred → still → coat → lamp → end
//             ↘ withher → spot                                                                  ↘ arrives → chain → end
//
// SEAMS.
//   answer → spot     Lulu is at the wheel, the car rolls up the side road at about (-233.5, 118), heading 0, with the coat belted into the passenger seat (coat.js: COAT.seat({}) puts it there again out of nothing). Place "seated" is still up; "spot" may simply go on
//                     in it, or bring its own (cut). bench.company(spot): the two on the bench, for as long as somebody drives by; company.bubby(false) when Getz's timer starts; company.wave() when she honks.
//   minutes → ring    minutes ends on a white screen (stage.fade(1, …, "#fff")); ring's place is its own (cut) and clears it. The coat stays in the car with the tower on it: COAT.set({ squashed: true }).
//   still → coat      "coat" is a cut and sets up everything by itself: the dark, wherever one was. Confetti, rain, the photo's sleeve: late.js needs nothing handed over.
//   hundred → arrives whoever runs on up the Parkway. "arrives" ends with everybody round the bench; "chain" (mine) begins with broughtpeople / havetosit.
//   early: "<beat>"   on any beat of drive.js or ring.js: she's back at the bench in the middle of it (bench.near, drive.beside: the car stops beside it, or she does) → that beat. The question is asked here, nothing to do in the scenes. What was running is in facts().link, and there it goes on.
// FACTS.  came: "with" | "back" | "late" (written here) · crossed: "honked" | "quiet" | missing: never passed the bench (minutes) · cake: "four" | "six" (minutes) · link: see above. With her along (came "with" or "back") the lines are other ones: the COND "withher".
import { ctx } from "../../core/ctx.js";
import * as bench from "./bench.js";
import * as late from "./late.js";
import * as early from "./back.js";
import * as sit from "./sit.js";
import * as four from "./ringbench.js";
import * as drive from "./drive.js";
import * as ring from "./ring.js";
import { facts } from "./state.js";
import { fade } from "./stage.js";
import { toLocal } from "../town/plan.js";
export const UPTO = null;
const later = (o, m = bench) => ({ need: m.need, make: W => m.make(W, typeof o === "function" ? o() : o) });
/** Whoever comes back early (docs, section 5): B (back.js), C, D, E (sit.js), and G, the chain (ringbench.js). As long as a scene has no steps, nobody is led to it. */
const EARLY = [...early.BEATS, ...sit.BEATS, ...four.BEATS].map(b => ({ ...b, steps: b.steps.length ? b.steps : [["beat", "end"]], empty: !b.steps.length }));
const ready = id => EARLY.some(b => b.id === id && !b.empty);
const back = b => !b.early || !ready(b.early) ? b : { ...b, steps: [["do", "bclink", b.id], ["while", "bcaway", b.steps, [["do", "bcdim"], ...(EARLY.find(e => e.id === b.early).cut ? [] : [["go", "bcshow"]]), ["beat", b.early]]]] };          // (from the wheel to the bench: dark for a moment, and there she comes on foot)
export const CH3 = { n: 3, name: "A SPOT", upto: UPTO, beats: [...bench.BEATS, sit.FIVE, ...drive.BEATS.map(back), ...ring.BEATS.map(back), ...late.BEATS,
    // she came along (section 5, A). Until there's something to drive to, it goes no farther
    { id: "withher", from: { place: "seated", mirel: "car" }, steps: drive.BEATS[0].steps.length ? [["beat", "spot"]] : [1.5, ["beat", "end"]] },
    ...ring.ARRIVES, ...EARLY, { id: "end", steps: [] },
] };
const at = () => { if (ring.left()) return true; const c = ctx.car, f = drive.onfoot && drive.onfoot(); return f ? bench.close(f) : drive.now() ? drive.beside() : bench.near(toLocal(c.pos.x, c.pos.z, {}), c.speed); };          // (drive.onfoot(): { x, z } in the town's metres, null at the wheel)
const along = () => ["with", "back"].includes(facts().came);
const mine = { COND: { bcaway: () => along() || !at(), withher: along }, ACT: { bclink: id => { facts().link = id; }, bcdim: () => { const n = drive.now(); if (n) n.hold = n.dim = true; return fade(1, 0.4); }, bcshow: () => fade(0, 0.6) } };
export const COND = { ...bench.COND, ...late.COND, ...early.COND, ...sit.COND, ...four.COND, ...drive.COND, ...ring.COND, ...mine.COND };
export const ACT = { ...bench.ACT, ...late.ACT, ...early.ACT, ...sit.ACT, ...four.ACT, ...drive.ACT, ...ring.ACT, ...mine.ACT };
/** (alone: it's as late as it was where she turned round.) The hour, the weather and who is there are said here, and the same bench does for whoever comes back early: { sky, weather: [kind, how much], night, mirel: "car" | "bench", nobody: no Malka }. */
export const SETS = { ...ring.SETS };
export const PLACES = { ...drive.PLACES, ...ring.PLACES, ...four.PLACES, ...sit.PLACES, hydrant: later({}), seated: { ...later({ mirel: "bench" }), need: () => Promise.all([bench.need(), sit.bird()]) }, alone: later(() => ({ mirel: "bench", nobody: true, clear: early.clear, sky: drive.DR.sky[facts().link] })), canopy: later({}, late), lamp: later({ at: "bench" }, late) };
