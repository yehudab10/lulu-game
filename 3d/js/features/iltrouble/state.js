// features/iltrouble/state.js — 🚓 what's saved, whether it runs, and the small helpers the station's files share.
import { ctx } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { PL, toWorld, toLocal } from "../town/plan.js";
import { ID, SWITCH, LOT } from "./data.js";
import { wearyNow, wearyAdd, stageOf } from "./rules.js";

const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "").get(ID);
if (Q === "0" || Q === "off") SWITCH.on = false;

/** case: what she's in for { what, kind, where, who, cost, at, back: { dest, x, z, town } | null, phase: "ask" | "ways" | "scrub", left (crates), said, word (what Mizrahi puts in), facts: [bench ids], mood, more (cases piled on) }
 *  said: { kind: the tag she gave last time } · n: times brought in · slips: cakes walked out on · slip: { at (play s) } they're looking for her · vouch: { who, left, i, t, got, nag } ·
 *  vn: { friend: times } · w / wt: how tired they are of her, and when that was counted · last: { points, styles } the last hearing's · bench: whose turn on the bench · play: seconds played over there */
export const S = store(ID, { case: null, said: {}, n: 0, visits: 0, slips: 0, slip: null, vouch: null, vn: {}, w: 0, wt: 0, last: { points: [], styles: [] }, bench: 0, play: 0, out: {} });
for (const k of ["said", "vn", "out"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {};
if (!S.last || !Array.isArray(S.last.points) || !Array.isArray(S.last.styles)) S.last = { points: [], styles: [] };
if (S.case && (typeof S.case !== "object" || !S.case.phase)) S.case = null;
export const save = saveSoon;
export const V = { log: [], force: {}, rt: null, busy: false };
export const log = (ev, d = {}) => { V.log.push(Object.assign({ ev }, d)); if (V.log.length > 80) V.log.shift(); };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !(ctx.G && ctx.G.tutorial) && !!(ctx.region && ctx.region.abroad);
export const inJlm = () => live() && !!(ctx.town && ctx.town.active && ctx.town.id === LOT.town);
export const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
export const free = () => onFoot() && !ctx.dialogOpen && !V.busy && ctx.foot.phase === "walk" && !(ctx.foot.chasing || (ctx.law && ctx.law.chasing));
export const shabbos = () => { if (V.force.shabbos != null) return V.force.shabbos; try { return !!ctx.il.shabbosIL(); } catch (e) { return false; } };
export const weary = () => wearyNow(S.w, S.wt, Date.now());
export const tire = why => { S.w = wearyAdd(S.w, S.wt, Date.now(), why); S.wt = Date.now(); save(); return S.w; };
export const stage = () => stageOf(weary());
export const fill = (t, v = {}) => String(t || "").replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const W = (x, z) => toWorld(x, z, {});
export const herLocal = () => (onFoot() && PL.ORIGIN ? toLocal(ctx.foot.pos.x, ctx.foot.pos.z, {}) : null);
export const herSay = (t, sec = 2.8) => { try { if (ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, t, sec, { own: true }); } catch (e) { /* not on foot */ } };
/** 🤫 Somebody here is talking (sec): Lulu's own small talk + the town's hello wait their turn (index.js › the hush). */
export const floor = sec => { V.floor = Math.max(V.floor || 0, S.play + sec); try { if (ctx.foot && ctx.foot.clearSay && ctx.foot.obj) ctx.foot.clearSay(ctx.foot.obj); } catch (e) { /* */ } };
/** …and what she says back, once they've finished. */
export const answerLater = (t, sec, after) => { V.reply = { t, sec, at: S.play + after }; };
export const text = o => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text(Object.assign({ need: true, dur: 5 }, o)); } catch (e) { console.warn("[iltrouble] text", e); } };
/** The hour at home, as people say it ("3 in the morning"), and whether Ima would be asleep. */
export const homeHour = () => { const h = V.force.homeHour != null ? V.force.homeHour : (() => { try { return ((ctx.il.ilHour() - 7) % 24 + 24) % 24; } catch (e) { return 12; } })(), k = Math.floor(h), n = k % 12 || 12; return { h, asleep: h >= 23 || h < 6.5, say: `${n} ${k < 5 ? "at night" : k < 12 ? "in the morning" : k < 17 ? "in the afternoon" : k < 21 ? "in the evening" : "at night"}` }; };
/** Put her down on foot at a local spot of the town she's in. */
export function putHer(x, z, h) {
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, p = W(x, z), yaw = h + PL.ROT; if (!F || !F.pos) return false;
    F.pos.set(p.x, 0, p.z); if (F.vel) F.vel.set(0, 0, 0); if (F.lulu) { F.lulu.obj.position.set(p.x, 0, p.z); F.lulu.obj.rotation.y = yaw; }
    F.h = F.camYaw = yaw; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = yaw; if (ctx.cam.snap) ctx.cam.snap(); ctx.cam.free.yaw = yaw; } return true;
}
