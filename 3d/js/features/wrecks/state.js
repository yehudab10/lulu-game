// features/wrecks/state.js — what is saved, whether it runs, and the small helpers every file here shares.
import { ctx } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { ID, SWITCH, TOWNS } from "./data.js";

if (/[?&]wrecks=(0|off)/.test(location.search)) SWITCH.on = false;

/** offer: the one falling down now, nobody's yet { a wreck + town, address, street, name (whose it was), day } | null · mine: hers, by door id · next: s of play until
 *  another one goes · hot: how tired the market is of her · sold: the last few doors with their new people · back: whoever is coming about the ceiling · knows: she has heard of it */
export const S = store(ID, { offer: null, mine: {}, sold: [], back: [], next: -1, hot: 0, day: null, played: 0, n: 0, done: 0, made: 0, knows: 0 });
for (const k of ["mine"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {};
for (const k of ["sold", "back"]) if (!Array.isArray(S[k])) S[k] = [];
/** Test knobs: holy · roll · log. */
export const WR = { force: {}, log: [] };
export const log = (ev, d = {}) => { WR.log.push(Object.assign({ ev }, d)); if (WR.log.length > 60) WR.log.shift(); };

export const pick = a => a[Math.floor(Math.random() * a.length)];
export const roll = () => (WR.force.roll != null ? WR.force.roll : Math.random());
export const fmt = n => Math.round(n).toLocaleString("en-US");
export const fill = (t, v = {}) => String(t || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const holy = () => (WR.force.holy != null ? WR.force.holy : (() => { try { return holyNow(); } catch (e) { return false; } })());
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const party = () => { try { return !!(ctx.party && ctx.party.active); } catch (e) { return false; } };
/** With friends: only out in a town together (real estate's own rule: a lobby game or a race is no time to buy a house). */
const roam = () => { try { return !!(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns()); } catch (e) { return false; } };
export const live = () => SWITCH.on && ctx.enabled(ID) && !!ctx.realestate && !dina() && !(party() && !roam()) && !(ctx.G && ctx.G.tutorial);
export const town = () => (ctx.town && ctx.town.active && ctx.town.def && TOWNS.includes(ctx.town.def.id) ? ctx.town.def.id : null);
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
export const herPos = () => (onFoot() ? ctx.foot.pos : null);
export const today = () => { try { return ctx.realestate.today(); } catch (e) { return Math.floor(Date.now() / 864e5); } };
/** The door as real estate knows it (its spot, its axes) in the town she's in | null. */
export const recOf = id => { try { return ctx.realestate.home(id); } catch (e) { return null; } };
export const save = saveSoon;
export const herSay = (t, sec = 2.8) => { try { if (ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, sec, { own: true }); } catch (e) { /* not on foot */ } };
/** A text from the person themselves (💬 Messages keeps it). */
export function text(W, msg) { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${W.emoji || "🏚️"} ${W.name}`, emoji: W.emoji || "🏚️", color: W.color || "#8D6E63", msg, thread: "wrecks:" + W.name, title: W.name, need: true, dur: 4.8 }); } catch (e) { console.warn("[wrecks] text", e); } }
