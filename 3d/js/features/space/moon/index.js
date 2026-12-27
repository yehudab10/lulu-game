// features/space/moon: 🌙 further away. A flight that doesn't go back after the first look at Earth: the same ship with two boosters ("the Longer Schlep"), the same one shot. (Plan: 3d/docs/next/ci-moon.md)
//
//  This file and moon-data.js are all that is there before somebody really flies there: all.js brings the rest (far.js the way there and back · ground.js the ground and walking on it · there.js what there is to do),
//  and it adds its parts to the ride's own table (orbit/trip.js › phases), as aboard.js and walk.js do. A flight without `to: "moon"` never loads a line of it.
//
//  ctx.space.moon = { live(), on (she is on the ground up there), load(), back(), S, debug }
import { ctx } from "../../../core/ctx.js";
import { SWITCH, TOWN, blank } from "./moon-data.js";
import { RD } from "../orbit/ride.js";
import * as Ways from "./ways.js";
import * as After from "./after.js";
import * as Jars from "./jar-keep.js";         // 🫙 (what is hers of them: a few lines of the save)
import { wire as watch } from "./live.js";      // (Times Square: a check whether she is there; the rest comes when there is something to see)

let S = blank(), M = null, coming = null;
/** Everything of the moon asks this first. */
export const live = () => SWITCH.on && !!ctx.space && ctx.space.live();
/** Its code → Promise<the module>. Lost on the way: thrown, and asked for again the next time. */
export const load = () => (M ? Promise.resolve(M) : coming || (coming = import("./all.js").then(m => (TOWN.on ? import("./town.js").then(t => (m.Ground.setThere(t.over(m.There)), m), e => { console.warn("[space moon] the town", e); return m; }) : m)).then(m => { M = m; coming = null; return m; }, e => { coming = null; throw e; })));
export const api = {
    live, load, get on() { return !!(RD.on && RD.on.moon && RD.on.moon.on); }, get S() { return S; },
    /** After a refresh up there: the rest of her trip, from where she stood. → Promise<the ride's result | null> (there.js › back) */
    back: o => (live() ? load().then(m => (m.back ? m.back(o) : null)) : Promise.resolve(null)),
    /** Where a friend who holds the other couch is going → "moon" | undefined (ways.js) */
    along: Ways.along,
};
export function init(s) { S = Object.assign(s, Object.assign(blank(), s)); Ways.init(S, api); After.init(S, api); Jars.init(S, api); watch(api); }
export const debug = { Ways: Ways.waysDebug, After: After.afterDebug, Jars, SWITCH, load, get M() { return M; }, get S() { return S; } };
