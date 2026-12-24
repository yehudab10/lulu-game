// features/evil/state.js — what is saved, whether it runs, and the small helpers every file here shares.
import { ctx } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { ID, SWITCH, TOWN } from "./data.js";
import { known } from "./rules.js";
import { CURE } from "./cure.js";
import { HOLES } from "./holes.js";
import { LOANS } from "./loans.js";
import { AUNTS } from "./aunts.js";
import { GEESE } from "./geese.js";
import { CELLS } from "./cells.js";
import { BALLOONS } from "./balloons.js";
import { POTATOES } from "./potatoes.js";
import { RETREAT } from "./retreat.js";
import { FACES } from "../drlulu/words.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get("evil");
if (Q === "0" || Q === "off") SWITCH.on = false;

export const SCHEMES = { cure: CURE, holes: HOLES, loans: LOANS, aunts: AUNTS, geese: GEESE, cells: CELLS, balloons: BALLOONS, potatoes: POTATOES, retreat: RETREAT, faces: FACES };
export const ORDER = ["cure", "holes", "loans", "aunts", "geese", "cells", "balloons", "potatoes", "retreat", "faces"];
/** runs: the open ones by id · after: what stands where one used to be { front, how, day } · name: how well known she is in general, kinds: for each kind of business (rules.js › known) · task: what she's out doing
 *  (a hole, a couch) · done: how each one ended, newest last. */
export const S = store(ID, { runs: {}, after: {}, name: 0, kinds: {}, day: null, played: 0, task: null, met: 0, done: [], holes: [], n: 0 });
for (const k of ["runs", "after", "kinds"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {};
for (const k of ["done", "holes"]) if (!Array.isArray(S[k])) S[k] = [];
/** Test knobs: roll (0…1 for every chance that isn't the beat's own) · holy · night (true / false) · log. */
export const EV = { force: {}, log: [] };
export const log = (ev, d = {}) => { EV.log.push(Object.assign({ ev }, d)); if (EV.log.length > 60) EV.log.shift(); };

export const pick = a => a[Math.floor(Math.random() * a.length)];
export const roll = () => (EV.force.roll != null ? EV.force.roll : Math.random());
export const fmt = n => Math.round(n).toLocaleString("en-US");
export const fill = (t, v = {}) => String(t || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const holy = () => (EV.force.holy != null ? EV.force.holy : (() => { try { return holyNow(); } catch (e) { return false; } })());
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
// (a group's GAME: a race, a trip. Friends out in the open world together each have their own shop: DARK.md › one world)
const inGame = () => { try { return !!(ctx.party && ctx.party.active && !(ctx.group && ctx.group.roaming)); } catch (e) { return false; } };
/** Hers alone (golden rule 11's exception): off in a group's game, like the landlady's tenants. */
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !inGame() && !(ctx.G && ctx.G.tutorial);
export const inTown = () => live() && !!(ctx.town && ctx.town.active && ctx.town.def && ctx.town.def.id === TOWN);
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
export const herPos = () => (onFoot() ? ctx.foot.pos : null);
export const running = () => ORDER.filter(id => S.runs[id]);
/** How well known she is for this, with whatever else of hers is open. */
export const nameFor = id => known(S, id, running().filter(k => k !== id).length);
export const save = saveSoon;
/** The hour (0…24) on the world's clock. */
export const hour = () => { try { return ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : 12; } catch (e) { return 12; } };
export const night = () => (EV.force.night != null ? EV.force.night : (h => h >= 20 || h < 6)(hour()));
export const herSay = (t, sec = 2.8) => { try { if (ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, sec, { own: true }); } catch (e) { /* not on foot */ } };
/** A text from the person themselves (💬 Messages keeps it). */
export function text(W, msg) {
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${W.emoji || "😈"} ${W.name}`, emoji: W.emoji || "😈", color: W.color || "#6A1B9A", msg, thread: "evil:" + W.name, title: W.name, need: true, dur: 4.8 }); } catch (e) { console.warn("[evil] text", e); }
}
