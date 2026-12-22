// features/timessq/state.js — what the square's files share: the switch as it stands, her place, the clock, the pieces.
import { ctx } from "../../core/ctx.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH } from "./data.js";

export const T = { P: null, X: null, W: null, root: null, theirs: new Map(), rota: -1, err: null, force: {}, parts: [], holy: null, newsT: 0, cullT: 0, near: false };
const dina = () => !!(ctx.G && ctx.G.mode === "dina");
export const timessqOn = () => SWITCH.on && !dina() && !!(ctx.manhattan && ctx.manhattan.on);
export const fail = (where, e) => { if (!T.err) T.err = where + ": " + String((e && e.stack) || e).slice(0, 500); console.error("[timessq]", where, e); };
export const shut = () => (T.force.shut != null ? !!T.force.shut : holyNow());
/** Seconds on the world's clock (the same screens on every phone); her own clock offline. */
export const secs = () => (ctx.mp && ctx.mp.worldSky && ctx.mp.worldSky.on() && ctx.worldClock ? ctx.worldClock.now() : Date.now()) / 1000;
export const night = () => (T.force.night != null ? T.force.night : (ctx.atmos && ctx.atmos.night) || 0);
/** Her place in Manhattan's metres (on foot or in the car), or null. */
export function herLocal() { const M = ctx.manhattan; if (!M || !M.in()) return null; const p = ctx.foot && ctx.foot.active && ctx.foot.pos ? ctx.foot.pos : ctx.car && ctx.car.pos; return p ? M.toLocal(p.x, p.z) : null; }
/** Another file's piece of the square: build(root) → { tick?(dt, t, her), dispose?() }. */
export const PIECES = [];
export function addPiece(name, build, first = false) { PIECES[first ? "unshift" : "push"]({ name, build }); }
/** Who decides what the screens show (features/adspend): { ads() → the companies' ads, rota(n) → [an ad | null = "your ad here" a screen], key() → a string
 *  that changes when the answer does, news() → lines for the band }. null = the square's own rota. */
export const SOURCE = { by: null };

