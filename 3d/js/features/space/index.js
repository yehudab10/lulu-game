// ─────────────────────────────────────────────────────────────────────────
//  features/space: 🚀 SCHLEP-X, Reb Zev Volt's rockets, across the highway from Getzel's field (roadmap 121, ci/space; plan, contracts and hand-over: 3d/docs/next/ci-space.md).
//
//  data.js the switch, names, measures · path.js the way up and down (pure) · clock.js when it goes, for everybody · place.js where the site stands
//  site/ the place, the rocket, its people, the launch seen from the ground, the booster · orbit/ the ride, Earth, floating, the station, coming home · ways/ how she gets a seat · after/ what it changes · moon/ further away (ci-moon.md; its own switch)
//
//  ctx.space = { on, live(), frame(), clock, site, ride, ways, after, S, debug }
//  events: the pad: space:launch · zero · booster · scrub · book · site · enter · inside · souvenir; her: space:way { id, step } · board · up · orbit · window { s } · walk { on } ·
//          job { grade } · home { way, role, how, saw, grade, secs }. (part: a part of it has arrived)
//  US only (ctx.region), never in Dina's mode, shut on Shabbos and Yom Tov and the afternoon before.
// ─────────────────────────────────────────────────────────────────────────
import { ctx } from "../../core/ctx.js";
import { store } from "../../core/save.js";
import { SWITCH } from "./data.js";
import * as clock from "./clock.js";
import { frame, inside } from "./place.js";
import * as Site from "./site/index.js";
import * as Orbit from "./orbit/index.js";
import * as Ways from "./ways/index.js";
import * as After from "./after/index.js";
import * as Moon from "./moon/index.js";

/** One namespace, one drawer a part: nobody writes in another part's drawer. */
const S = store("space", { v: 1, flights: 0, last: 0, site: {}, orbit: {}, ways: {}, after: {}, moon: {} });
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
const home = () => !ctx.region || ctx.region.id === "us";
/** Everything here asks this first. */
export const live = () => SWITCH.on && ctx.enabled("space") && !dina() && home();

ctx.space = { get on() { return SWITCH.on; }, live, frame, inside, clock, site: Site.api, ride: Orbit.api, ways: Ways.api, after: After.api, moon: Moon.api, S, debug: { clock, Site, Orbit, Ways, After, Moon } };
for (const [k, M] of [["moon", Moon], ["site", Site], ["orbit", Orbit], ["ways", Ways], ["after", After]]) try { if (M.init) M.init(S[k], ctx.space); } catch (e) { console.error("[space] " + k, e); }
