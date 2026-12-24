// features/weave/state.js — 🕸️ her save, whether it runs, and the small things every part of it uses.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, ID, WHO } from "./data.js";
import * as R from "./rules.js";

export const S = store(ID, R.blank(1 + Math.floor(Math.random() * 2e9))); Object.assign(S, R.sane(S, S.seed || 1));
/** Tests: holy · u = the die (a number, or a list used up one by one) · fast = how much quicker her clock runs. */
export const F = { holy: null, u: null, fast: 1 };
export const LOG = [];
/** Who else has been looking at her: fn() → [[name, line], …] (links.js fills it, everybody.js shows it). */
export const MORE_LOOK = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 80) LOG.shift(); };
export const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
export const oops = (w, e) => { console.error("[weave]", w, e); note("error", { w, e: String((e && e.stack) || e).slice(0, 400) }); };
export const roll = () => (F.u != null ? (Array.isArray(F.u) ? (F.u.length ? F.u.shift() : R.dice(S)) : F.u) : R.dice(S));
/** The next line of a list, never the same one twice running. */
const LAST = new WeakMap();
export const pick = a => { const was = LAST.get(a); let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === was) i = (i + 1) % a.length; LAST.set(a, i); return a[i]; };

const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const holy = () => (F.holy != null ? !!F.holy : safe(holyNow, false));
export const abroad = () => !!safe(() => ctx.region.abroad, false);
/** The corners are the world's, the story is hers (DARK.md): it runs in a group too; the raid's own part rests there by itself. */
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !(ctx.G && ctx.G.tutorial);
export const inTown = (id = "midwood") => !!(ctx.town && ctx.town.active && !ctx.town.transitioning && ctx.town.id === id);
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos) && ctx.foot.phase === "walk" && !ctx.view;
export const hunted = () => !!((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing));

// ── the computer's own memory (features/computer › the raid) ──
const C = () => ctx.computer && ctx.computer.debug && ctx.computer.debug.raid;
/** Its case: { P, E } | null */
export const kase = () => (safe(() => ctx.computer.raid.on, false) ? C() : null);
export const evidence = (what, weight, fed = false) => { const ok = safe(() => ctx.computer.evidence.add({ what, weight, by: ID, fed }), false); note("evidence", { what, weight, ok }); return ok; };
export const size = () => safe(() => ctx.computer.evidence.size(), 0);
/** What weighs most in it: its words, or "". */
export const worst = () => { const K = kase(); return K ? safe(() => K.P.items.slice().sort((a, b) => K.E.weigh(K.P, b) - K.E.weigh(K.P, a))[0].what, "") : ""; };

// ── words ──
/** Somebody writes: a message in the one mailbox. */
export function letter(from, msg, emoji = "✉️", color = "#546E7A") { note("letter", { from, msg }); safe(() => ctx.phone.text({ from, thread: from, title: from, emoji, color, msg, need: true, dur: 5 })); }
export const bureau = msg => letter("Bureau of Beeps", msg, "✉️", "#546E7A");
export const herSay = (t, sec) => safe(() => ctx.foot.say(ctx.foot.obj, t, sec || Math.max(2.4, t.length / 16), { own: true }));
export const did = (k, marks, saw = []) => safe(() => ctx.react.did("weave:" + k, marks, saw, "street"));
export const PIN = "weave:here";
export function pin(id) { safe(() => ctx.pins.remove(PIN)); const w = WHO[id]; if (w) safe(() => { ctx.pins.add({ id: PIN, name: w.name, icon: w.emoji, cat: "town", town: w.at.town, local: w.at.local, sub: w.sub }); ctx.pins.discover(PIN); ctx.pins.ping(PIN, { from: ID }); }); }
export { saveSoon, wallet, emit, ctx, R };
