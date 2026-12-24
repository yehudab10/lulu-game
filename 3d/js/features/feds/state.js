// features/feds/state.js — 🕴️ her case file in the save, the clock she plays on, and the small things every part uses.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { lapS } from "../../world.js";
import { SWITCH, TOWN_STATE, stateAt } from "./data.js";
import * as R from "./rules.js";

const QP = typeof location !== "undefined" ? new URLSearchParams(location.search).get("feds") : null;
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = ctx.enabled("feds");

export const S = store("feds", R.blank()); Object.assign(S, R.sane(S));
/** Tests: holy · rolls = [u, …] used before Math.random · fast = seconds the file's clock runs a real one. */
export const FORCE = { holy: null, rolls: null, fast: 1 };
export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 80) LOG.shift(); };
export const roll = () => (FORCE.rolls && FORCE.rolls.length ? FORCE.rolls.shift() : Math.random());
export const pick = a => a[Math.floor(Math.random() * a.length)];
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina() && !(ctx.G && ctx.G.tutorial);
export const abroad = () => !!(ctx.region && ctx.region.abroad) || !!(ctx.town && ctx.town.active && ctx.town.def && ctx.town.def.region && ctx.town.def.region !== "us");
export function holy() {
    if (FORCE.holy != null) return !!FORCE.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov || d.quiet)); } catch (e) { return false; }
}
export const solo = () => !(ctx.party && ctx.party.active) && !(ctx.G && ctx.G.mode === "party");
export const hunted = () => !!((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing));
/** Agents may move: not Shabbos / Yom Tov, not abroad, not in a group, not while she's inside, not while the Bureau is at her door. */
export const working = () => live() && !holy() && !abroad() && solo() && !(ctx.fedprison && ctx.fedprison.serving) && !(ctx.law && ctx.law.fugitive);
export const onHighway = () => ctx.state === "playing" && !!ctx.world && !ctx.world.district && !!(ctx.G && ctx.G.mode === "cruise");
export const walking = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active) && (!ctx.foot.phase || ctx.foot.phase === "walk");
export const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : ctx.car ? ctx.car.pos : null);
/** "NY" | "NJ" | "" (abroad / nowhere): where she is now. */
export function stateNow() {
    if (abroad()) return "";
    if (ctx.town && ctx.town.active) return TOWN_STATE[ctx.town.id] || "";
    return ctx.car && Number.isFinite(ctx.car.s) ? stateAt(lapS(ctx.car.s)) : "";
}
export const looks = () => { const P = ctx.purpose; try { return { look: P && P.lookKey ? P.lookKey() : "", car: P && P.carKey ? P.carKey() : "" }; } catch (e) { return { look: "", car: "" }; } };
/** What Lyne says first, by the game's hour. */
export const hello = () => { let h = null; try { h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null; } catch (e) { /* no clock */ } if (h == null) h = ctx.atmos && ctx.atmos.night > 0.5 ? 20 : 14; return h >= 5 && h < 12 ? "Good morning" : h >= 12 && h < 18 ? "Good afternoon" : "Good evening"; };
/** Which way she drives the lap: +1 up, -1 down. */
export const way = () => (ctx.world && ctx.world.dir === -1 ? -1 : 1);
/** Lulu says it (over her head, or at the wheel); never in the middle of something else. */
export function lulu(text) {
    try {
        if (ctx.foot && ctx.foot.active && ctx.state === "footRun" && ctx.foot.obj) return ctx.foot.say(ctx.foot.obj, text, 3);
        if (ctx.state === "playing" && ctx.banter && ctx.banter.say) return ctx.banter.say(text);
    } catch (e) { /* no voice */ }
    return null;
}
/** A line in 💬 Messages from a person (kept). */
export function letter(from, msg, emoji = "✉️", color = "#607D8B") {
    note("letter", { from, msg });
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from, emoji, color, msg, need: true }); } catch (e) { /* no phone */ }
}
export { saveSoon, wallet, emit };
