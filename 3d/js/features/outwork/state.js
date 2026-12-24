// features/outwork/state.js — what is saved, whether it runs, the purse, and the small helpers every file here shares.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { ID, SWITCH, L, TUNE } from "./data.js";
import * as R from "./rules.js";

if (/[?&]outwork=(0|off)/.test(location.search)) SWITCH.on = false;
if (ctx.TEST && !/[?&]enable=[^&]*\boutwork\b/.test(location.search)) SWITCH.on = false;          // (a test names what it wants on)

/** thin: how many of each kind the people still remember · day: the last played day · n / made: jobs done, coins (over cost) · last: which party / film / reason came last */
export const S = store(ID, { thin: {}, day: null, n: {}, made: 0, last: {}, hopes: 0, wall: null });
for (const k of ["thin", "n", "last"]) if (!S[k] || typeof S[k] !== "object" || Array.isArray(S[k])) S[k] = {};
/** Test knobs: force.holy · log. */
export const OW = { force: {}, log: [], err: null };
export const log = (ev, d = {}) => { OW.log.push(Object.assign({ ev, t: +(ctx.time || 0).toFixed(1) }, d)); if (OW.log.length > 60) OW.log.shift(); };
export const fail = (w, e) => { if (!OW.err) OW.err = w + ": " + String((e && e.stack) || e).slice(0, 500); console.error("[outwork]", w, e); };
export const pick = a => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a);
export const fmt = n => Math.round(n).toLocaleString("en-US");
/** The next of a list: never the one that came last. */
export function other(key, list) { const L0 = list.filter(x => (x.id || x.name || x) !== S.last[key]), x = pick(L0.length ? L0 : list); S.last[key] = x.id || x.name || x; saveSoon(); return x; }
export const holy = () => (OW.force.holy != null ? OW.force.holy : (() => { try { return holyNow(); } catch (e) { return false; } })());
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !(ctx.G && ctx.G.tutorial);
export const open = () => live() && !holy();
export const me = () => (ctx.foot && ctx.foot.person) || null;
export const herSay = (t, sec = 3) => { try { const p = me(); if (p) ctx.foot.say(p.obj, t, sec, { own: true }); } catch (e) { /* not on foot */ } };
export const io = W => ({ emoji: W.emoji, color: W.color || "#546E7A" });
/** What somebody would hand her for a perfect go of this kind now. */
export const worth = (kind, o = {}) => R.fair(kind, S.thin[kind] || 0, o.extra || 0);
/** Are they tired of it? → their line | "" */
export const tired = kind => ((S.thin[kind] || 0) > 0.75 ? pick(L.thin[kind]) : "");
/** The job is done: what it cost to run, and the work by how it went. → coins */
export function paid(kind, q, o = {}) {
    const n = R.pay(kind, q, { cost: o.cost, extra: o.extra, times: o.times, n: S.thin[kind] || 0 }); wallet.add(n); H.setCoins(wallet.coins); H.toast(L.paid(n), "gold");
    S.thin[kind] = (S.thin[kind] || 0) + 1; S.n[kind] = (S.n[kind] || 0) + 1; S.made += n - (o.cost || 0); saveSoon();
    log("paid", { kind, q: +q.toFixed(2), n, cost: o.cost || 0 }); emit("stat", { id: "outworkJobs", n: 1 }); emit("outwork:done", { kind, q, n, word: R.word(q) });
    try { if (q > 0.75) ctx.react.did("outwork:" + kind, { kind: 1 }, ["gold"], "street"); } catch (e) { /* no react */ }
    return n;
}
export const T = TUNE;
