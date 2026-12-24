// features/kugel/state.js — what is kept, when he's open, and the small helpers every file here shares.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow, worldNow } from "../storefronts/hours.js";
import { ID, SWITCH, TOWN, HOURS } from "./data.js";
import * as R from "./rules.js";

if (typeof location !== "undefined" && /[?&]kugel=(0|off)/.test(location.search)) SWITCH.on = false;
export { R, wallet, saveSoon };
export const S = store(ID, R.blank()); R.clean(S);
/** Test + trailer knobs: holy · night · day. */
export const F = { holy: null, night: null, day: null };
export const live = () => SWITCH.on && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "");
export const rest = () => (F.holy != null ? F.holy : (() => { try { return holyNow(); } catch (e) { return false; } })());
export const hour = () => { const d = worldNow(); return d.getHours() + d.getMinutes() / 60; };
export const night = () => (F.night != null ? F.night : hour() >= HOURS[1] || hour() < 6);
export const open = () => !rest() && (F.night != null ? !F.night : hour() >= HOURS[0] && hour() < HOURS[1]);
/** Between closing and dawn she can put her hand on the door; before he opens (6 to 11) it's just shut. */
export const today = () => { if (F.day != null) return F.day; try { return ctx.realestate.today(); } catch (e) { return Math.floor(Date.now() / 864e5); } };
export const inTown = () => !!(ctx.town && ctx.town.active && ctx.town.def && ctx.town.def.id === TOWN);
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const fmt = n => Math.round(n).toLocaleString("en-US");
export const fill = (t, v = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const herSay = (t, sec = 3) => { try { ctx.foot.say(ctx.foot.obj, t, sec, { own: true }); } catch (e) { /* not on foot */ } };
/** Coins gone (never below 0). → paid? */
export function spend(n) { if (n <= 0) return true; if (!wallet.spend(n)) return false; H.toast(`−${fmt(n)} 💰`, "red"); return true; }
/** Something changed for good: kept, and everybody who listens hears of it. */
export function did(what, d = {}) { saveSoon(); emit("kugel:" + what, d); }
export const seen = (k, n = 1) => { const was = S.seen[k] || 0; S.seen[k] = was + n; saveSoon(); return was; };
