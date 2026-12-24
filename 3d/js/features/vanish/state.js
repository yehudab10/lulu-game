// features/vanish/state.js — 🧳 her save, the played day, the small things every part uses.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { PL, toWorld, toLocal } from "../town/plan.js";
import { ID, SWITCH, CASES } from "./data.js";

{ const q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get(ID); if (q === "0" || q === "off") SWITCH.on = false; }
/** day / played / mins: her clock (a day she played) · next: the played day somebody asks · offer { c, corner, day, met } · job { c, corner, step: find | scene | show, paid, nerve, fix: {}, shot, q, photo, name, item, place } ·
 *  done: cases · files: [{ c, place, q, day }] for what comes after · n · made */
export const S = store(ID, { day: null, played: 0, mins: 0, next: null, offer: null, job: null, done: [], files: [], got: [], trouble: null, n: 0, made: 0 });
for (const k of ["done", "files"]) if (!Array.isArray(S[k])) S[k] = []; for (const k of ["played", "mins", "n", "made"]) if (!Number.isFinite(S[k])) S[k] = 0;
if (S.offer && !CASES[S.offer.c]) S.offer = null; if (S.trouble && !CASES[S.trouble.c]) S.trouble = null; if (S.job && (!CASES[S.job.c] || !["find", "scene", "show"].includes(S.job.step))) S.job = null;
export { saveSoon, wallet, emit, addCoins };
/** F: tests (holy, u = the die, fast). LOG: what happened. */
export const F = { holy: null, u: null, fast: false }, LOG = [], V = { busy: false, err: "" };
export const log = (ev, d = {}) => { LOG.push(Object.assign({ ev }, d)); if (LOG.length > 100) LOG.shift(); };
export const oops = (w, e) => { if (!V.err) V.err = w + ": " + String((e && e.stack) || e).slice(0, 700); console.error("[vanish]", w, e); };
export const roll = () => (F.u != null ? F.u : Math.random());
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && ctx.enabled(ID) && !!(ctx.gone && ctx.gone.on) && !dina() && !(ctx.G && ctx.G.tutorial);
/** 🌊 The town thinks she's gone herself (features/latelulu): nobody writes to a woman who's lost at sea. */
export const late = () => { try { return !!(ctx.late && ctx.late.gone); } catch (e) { return false; } };
/** Nobody does this business now: Shabbos, Yom Tov, or she's gone. What she was in the middle of keeps. */
export const holy = () => { if (late()) return true; if (F.holy != null) return F.holy; try { return holyNow(); } catch (e) { return false; } };
export const here = () => live() && !holy() && !!(ctx.town && ctx.town.active && !ctx.town.transitioning && ctx.town.id === "midwood");
export const free = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos) && ctx.foot.phase === "walk" && !ctx.view && !ctx.dialogOpen && !V.busy && !ctx.foot.chasing && !(ctx.law && ctx.law.chasing);
export const her = () => (ctx.foot && ctx.foot.active && ctx.foot.pos ? toLocal(ctx.foot.pos.x, ctx.foot.pos.z, {}) : null);
export const W = (x, z) => toWorld(x, z, {}), yaw = h => h + PL.ROT;
const last = new WeakMap();
export const pick = a => { if (!Array.isArray(a)) return a; let i = Math.floor(Math.random() * a.length); if (a.length > 1 && i === last.get(a)) i = (i + 1) % a.length; last.set(a, i); return a[i]; };
export const fill = (t, o) => String(t).replace(/\{(\w)\}/g, (m, k) => (o[k] != null ? o[k] : m));
export const face = (who, person, more) => Object.assign({ emoji: who.emoji, color: who.color, person }, more || {});
export const ME = { emoji: "👱‍♀️", color: "#E91E63" };
export { say, choose };
export const herSay = (t, s = 3) => { try { if (t && ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, s, { own: true }); } catch (e) { /* not on foot */ } };
export const text = (from, emoji, color, msg) => { log("text", { from, msg }); try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${emoji} ${from}`, emoji, color, msg, thread: "vanish:" + from, title: from, need: true, dur: 6 }); } catch (e) { oops("text", e); } };
export const coins = n => { if (!n) return; addCoins(n, ID); S.made += n; H.toast(`+${n} 💰`, "gold", { key: ID }); };
export const spend = n => { if (n <= 0) return true; if (wallet.coins < n) return false; wallet.spend(n); S.made -= n; H.toast(`−${n} 💰`, "red", { key: ID }); return true; };

// ── the line under the hearts, the pin on the Map ──
let chip = null;
export function line(t, go = null) {
    if (!chip || !chip.isConnected) { if (!t) return; chip = document.createElement("div"); chip.className = "day-chip vanish-chip"; H.hudSlot("left").appendChild(chip); }
    if (chip.dataset.t === t) return; chip.dataset.t = t; chip.textContent = t; chip.classList.toggle("hidden", !t); H.objective(chip, { prio: H.OBJ.errand + 2, id: ID, icon: "🧳", badge: false, label: t, at: go || (() => null) });
}
const PIN = "vanish:here"; let pinned = "";
export function pin(at, name = "") {
    if (!ctx.pins || !ctx.pins.add) return; const k = at ? `${at.x},${at.z},${name}` : ""; if (k === pinned) return; pinned = k; try { if (ctx.pins.remove) ctx.pins.remove(PIN); if (at) ctx.pins.add({ id: PIN, name, icon: "🧳", cat: "town", sub: "somebody who wants to be gone", town: "midwood", local: [at.x, at.z], essential: true }); } catch (e) { oops("pin", e); }
}
