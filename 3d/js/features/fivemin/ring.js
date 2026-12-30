// features/fivemin/ring.js — CHAPTER 3, WHAT DANCES (3.7 to 3.9, and the chain at the bench): the ring, four hundred, nothing pulls any more. Names and seams: ch3.js. Everything of its own begins with rg.
import * as street from "./ringstreet.js";
import * as hall from "./ringhall.js";
export const need = null;
/** She has gone, by herself: out by the door she came in at, or in the street into her own car. */
export const left = () => hall.left() || street.left();
export const BEATS = [
    { id: "ring", cut: true, early: "party", from: { set: "rghall" }, steps: [["until", "rgout"]] },          // 3.7
    { id: "hundred", cut: true, early: "party", from: { place: "rgstreet" }, steps: [["until", "rgdone"], ["if", "rgup", [["beat", "arrives"]]]] },          // 3.8
    { id: "still", cut: true, from: { set: "rghall still" }, steps: [["until", "rgnight"]] },          // 3.9 as far as the bag of chocolate coins, indoors
];
/** The chain comes up the mall to the bench. Its last step goes on to "chain". */
export const ARRIVES = [{ id: "arrives", steps: [["beat", "chain"]] }];
export const COND = { ...hall.COND, rgup: () => { const n = street.now(); return !!n && !!n.bench; }, rgdone: () => COND.rgup() || COND.rghome(), rghome: () => { const n = street.now(); return !!n && !n.car && n.u > street.dbg.LONG - 1.5; } }, ACT = {};
export const PLACES = { rgstreet: { need: street.need, make: W => street.make(W) } };
export const SETS = hall.SETS;
