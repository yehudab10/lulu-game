// features/missing/state.js — 🔎 her save, the switch, and the small things every part uses.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { PL, toWorld } from "../town/plan.js";
import * as R from "./rules.js";
import { ID, SWITCH, TUNE, L, fill } from "./data.js";

{ const q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get(ID); if (q === "0" || q === "off") SWITCH.on = false; }
export const S = store(ID, R.blank()); Object.assign(S, R.sane(S));
export const F = { holy: null, hour: null, u: null }, LOG = [], ERR = { last: "" };      // tests: holy · hour · u = the die
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 100) LOG.shift(); };
export const oops = (w, e) => { if (!ERR.last) ERR.last = w + ": " + String((e && e.stack) || e).slice(0, 600); console.error("[missing]", w, e); };
export const roll = () => (F.u != null ? F.u : Math.random());
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !(ctx.G && ctx.G.tutorial);
export const holy = () => (F.holy != null ? F.holy : holyNow());
export const solo = () => !(ctx.party && ctx.party.active);
export const hour = () => { if (F.hour != null) return F.hour; try { return ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : ctx.atmos.hour; } catch (e) { return 12; } };
/** Is anybody out: eight to nine in the evening, never on Shabbos or Yom Tov. */
export const out = () => { const h = hour(); return live() && solo() && !holy() && (h == null || (h >= 8 && h < 21)); };
export const inTown = () => !!(ctx.town && ctx.town.active && !ctx.town.transitioning && ctx.town.id === TUNE.town);
export const me = () => (ctx.state === "footRun" && ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : null);
export const free = () => !!me() && ctx.foot.phase === "walk" && !ctx.view && !ctx.dialogOpen && !ctx.foot.chasing && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive));
export const dist = (a, b) => (a && b ? Math.hypot(a.x - b.x, a.z - b.z) : 1e9);
/** A place of data.js › AT in the world. */
export const at = p => { const w = toWorld(p.x, p.z, {}); return { x: w.x, z: w.z, h: (p.h || 0) + PL.ROT }; };
/** The next line of a list, never the same one twice running (it remembers over a reload). */
export function next(key, list) { const L_ = list.filter(Boolean); if (!L_.length) return ""; const n = S.said[key] = ((S.said[key] == null ? R.hash(key + S.facts.length) % L_.length : S.said[key]) + 1) % L_.length; saveSoon(); return L_[n]; }
/** Somebody who's gone, for a line that needs a name (they take turns). */
export function anybody() { const O = R.open(S); if (!O.length) return null; S.met = (S.met | 0) + 1; return O[S.met % Math.min(4, O.length)]; }
export const bubble = (p, t, sec = 0, own = false) => { try { if (p && t) ctx.foot.say(p.obj || p, t, sec || Math.max(2.6, t.length / 16), { own }); } catch (e) { /* not on foot */ } };
export { ctx, emit, saveSoon, wallet, R, L, fill };
