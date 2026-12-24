// ─────────────────────────────────────────────────────────────────────────
//  features/hungry — 🍽️ THE RICH PEOPLE'S GAME (roadmap 114, ci/hungry; the owner 2026-12-24). A house called SECONDS: twelve people who owe more
//  than they have, one long table, people in evening clothes behind glass, eating. Whoever loses a round is excused, every time in another way.
//    data.js every word + number · rules.js pure (the bowls, who points at whom, the ways) · state.js the save + what stays after · street.js Mr. Swain ·
//    room.js the house · people.js the twelve · story.js the evening, step by step · evening2.js 🍮 carry, forks, toast, the last two · dessert.js 🦆 the truth · guest.js 🥂 upstairs, and running it · friends.js + table.js 👯 up to four friends at one table · soup.js 🥣 · spoon.js 🥄 · vanish.js 🕳️
//  Nobody is hurt, nobody bets, nobody is kept: she can always leave (it costs a coat). One envelope a save. Nothing in Dina's mode, on Shabbos /
//  Yom Tov, abroad. `?hungry=0` off. Plan + hand-over 3d/docs/next/ci-hungry.md.
//  ctx.hungry = { on, enter(at?), cur, last, chapter, debug } · events hungry:begin / step / soup / vote / gone { id, how } / spoon / done { how, … }
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, setState } from "../../core/ctx.js";
import { SWITCH, ROOM, CAST } from "./data.js";
import * as R from "./rules.js";
import { S, LOG, F, live, holy, begin, beginTwo, beginUp, heat, settle, newDay, isHungry, ourPlace } from "./state.js";
import { HG, storyDebug } from "./story.js";
import { WAYS, vanish } from "./vanish.js";
import { street, talk, W } from "./street.js";
import * as F_ from "./friends.js";
import { TROOM } from "./table.js";

/** Back to her chair (or to a new evening's door). at: where she comes out again. */
export function enter(at = null, room = ROOM) {
    const I = ctx.interiors && ctx.interiors[room]; if (!I || !live() || holy() || !(room === ROOM ? S.cur : F_.FR.t)) return false; let door = null; if (at) try { const n = ctx.world.road.nearest(at.x, at.z, ctx.car.s, {}); door = { id: room, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; } catch (e) { /* no road here */ }
    if (ctx.foot && ctx.foot.handoff && ctx.state === "footRun") { ctx.foot.handoff(room, door); return true; } I.enter({ exit: () => setState("footRun", { resume: "interior" }), door: room, from: "foot" }); return true;
}
on("boot", () => { if (SWITCH.on) { ourPlace(); street(); try { if (ctx.pins && ctx.pins.add) ctx.pins.add({ id: "hungry:swain", name: "Mr. Swain, with a silver dome", icon: "🍽️", cat: "town", town: "midwood", spot: "pizza", sub: "a dinner, if you're hungry" }); } catch (e) { /* no map */ } } });

ctx.hungry = {
    get on() { return live(); }, enter: at => enter(at), get table() { return F_.FR.t ? { with: F_.FR.t.all.length, in: F_.FR.t.in } : null; }, get cur() { return S.cur ? JSON.parse(JSON.stringify(S.cur)) : null; }, get last() { return S.last; }, get chapter() { return S.ch; }, get end() { return S.end || ""; },
    /** debug.stage(step, o): straight to a step, for tests, pictures and the trailers. */
    debug: { S, LOG, F, HG, R, CAST, SWITCH, WAYS, vanish, story: storyDebug, street: W, Friends: F_, sit: () => enter(null, TROOM), talk, begin, beginTwo, beginUp, heat, settle, newDay, isHungry, err: () => HG.err,
        stage(step = "arrive", o = {}) { begin(); Object.assign(S.cur, { step }, o); return enter(); }, reset() { Object.assign(S, { cur: null, ch: 0, paid: 0, n: 0, played: 0, last: null, wait: [], back: 0, told: 0, keep: null, won: 0, end: "", host: null, shut: 0 }); HG.err = null; } },
};
