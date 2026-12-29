// features/fivemin/ring.js — CHAPTER 3, WHAT DANCES (3.7 to 3.9, and the chain at the bench): the ring, four hundred, nothing pulls any more. Names and seams: ch3.js. Everything of its own begins with rg.
import * as street from "./ringstreet.js";
export const need = null;
export const BEATS = [
    { id: "ring", early: "party", steps: [] },          // 3.7
    { id: "hundred", cut: true, early: "party", from: { place: "rgstreet" }, steps: [["until", "rgdone"], ["if", "rgup", [["beat", "arrives"]]]] },          // 3.8
    { id: "still", steps: [] },          // 3.9 as far as the bag of chocolate coins, indoors
];
/** The chain comes up the mall to the bench. Its last step goes on to "chain". */
export const ARRIVES = [{ id: "arrives", steps: [["beat", "chain"]] }];
export const COND = { rgup: () => { const n = street.now(); return !!n && n.gone && n.p.z > 88; }, rgdone: () => COND.rgup() || COND.rghome(), rghome: () => { const n = street.now(); return !!n && n.u > street.dbg.LONG - 1.5; } }, ACT = {};
export const PLACES = { rgstreet: { need: street.need, make: W => street.make(W) } };
