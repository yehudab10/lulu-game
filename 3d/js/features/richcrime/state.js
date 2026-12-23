// features/richcrime/state.js — 🐐 her save, the played day, the small things every part uses.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet, shared } from "../../core/save.js";
import { SWITCH } from "./data.js";

const Q = typeof location !== "undefined" ? location.search : "", QP = new URLSearchParams(Q).get("richcrime");
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = ctx.enabled("richcrime");

export const S = store("richcrime", { v: 1, day: null, played: 0, svc: null, sheet: { done: 0, skipped: 0 }, lola: { n: 0, turns: 0, free: 0, around: -1, met: 0, job: null } });
export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 80) LOG.shift(); };
/** Tests: holy · rolls = [u, …] used before Math.random. */
export const FORCE = { holy: null, rolls: null };
export const roll = () => (FORCE.rolls && FORCE.rolls.length ? FORCE.rolls.shift() : Math.random());
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const fill = (t, o = {}) => String(t).replace(/\{(\w+)\}/g, (_, k) => (o[k] != null ? o[k] : ""));
export const live = () => SWITCH.on && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "");
/** …and in a town of ours, by herself (in a group the street is everybody's). */
export const here = () => live() && !!(ctx.town && ctx.town.active) && !(ctx.region && ctx.region.abroad);
export function holy() {
    if (FORCE.holy != null) return !!FORCE.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; }
}
export const herName = () => { try { return (ctx.player && ctx.player.name && ctx.player.name()) || "Lulu"; } catch (e) { return "Lulu"; } };
export const convictions = () => shared.get().convictions | 0;
export { saveSoon, wallet, emit };

/** A letter in 💬 Messages (never a pop-up). */
export function letter(from, msg, emoji = "✉️", color = "#6D4C41") {
    if (!msg) return;
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post({ from, emoji, color, msg, thread: from, need: true }); } catch (e) { /* no phone */ }
    note("letter", { from, msg });
}
export const warrant = c => { try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(c); } catch (e) { /* no law */ } note("warrant", { c }); };
/** A story about HER in the Shmooze, through power's door. */
export function story(head, size = 1) {
    note("story", { head });
    try { if (ctx.power && ctx.power.on && ctx.power.scandal) return ctx.power.scandal({ who: "lulu", size, src: "richcrime", head }); } catch (e) { /* */ }
    try { if (ctx.scandal && ctx.scandal.open) return ctx.scandal.open({ who: "lulu", size, src: "richcrime", head }); } catch (e) { /* */ }
    return null;
}
export const did = (k, marks, saw = [], group = "street") => { try { if (ctx.react && ctx.react.did) ctx.react.did("richcrime:" + k, marks, saw, group); } catch (e) { /* no react */ } };
/** Something she has to pay that she didn't buy: her pocket first, the rest on Mr. Zeitlin's statement. → what left her pocket */
export function owe(n, what) {
    const t = Math.min(wallet.coins, n); if (t > 0) wallet.spend(t);
    if (n > t) try { if (ctx.highlife && ctx.highlife.on) ctx.highlife.owe(n - t, what); } catch (e) { /* forgiven */ }
    return t;
}
// ── the played day (the clock highlife and realestate keep: a real day she played) ──
const DAYS = [];
export const onDay = fn => DAYS.push(fn);
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function dayTick() { S.played++; for (const f of DAYS) { try { f(S.played); } catch (e) { console.error("[richcrime] day", e); } } saveSoon(); }
export function newDay() { const d = today(); if (S.day == null) { S.day = d; saveSoon(); return; } if (S.day === d) return; S.day = d; dayTick(); }
const TICKS = [];
/** fn(1) once a second of play (driving, walking, in a room; never paused or on the title). */
export const onSecond = fn => TICKS.push(fn);
if (typeof setInterval === "function") setInterval(() => {
    try { if (!live() || ctx.paused || !/^(playing|footRun|interior)$/.test(ctx.state || "")) return; newDay(); for (const f of TICKS) f(1); } catch (e) { console.error("[richcrime] tick", e); }
}, 1000);
