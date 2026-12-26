// features/dmv/licence.js — 🪪 THE LICENCE: points, fading, the suspension, getting it back. No DOM, no meshes.
//
//  • POINTS come from two places:
//    - camera tickets, READ (never copied) from ctx.cameras.tickets(): a ticket from the notice in the mail on (mailed /
//      late / summons / ruled / paid / served) carries CAM_POINTS[kind]; a dismissed ticket — the judge's, or one the mayor
//      "lost" (features/power) — carries none, and one that turns up again carries them again. Nothing to keep in step.
//    - court convictions (law:verdict, not dismissed): one record with the POINTS of its driving charges (≤ TUNE.courtMax).
//    Every record counts for TUNE.fade REAL days from when it happened (the flash / the verdict), then it's faded.
//  • TUNE.limit points at once → SUSPENDED (one 💬 line from the DMV; the 📱 licence is stamped). A suspension ends at the
//    DMV (the fee → the written test → the road test) or by itself after TUNE.wait real days. Either way the points that
//    were on it are SPENT (they stay on the card, crossed out, till they fade).
//  • features/buzz's second DUI suspends through here while this is live (suspend("dui")).
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { ID, TUNE, CAM_POINTS, POINTS, L } from "./data.js";

export const S = store(ID, { recs: [], spent: {}, forged: {}, certs: 0, seq: 0, susp: null, warned: 0, classAt: 0, photo: 0, photoDay: "", num: 0, stats: {} });
if (!Array.isArray(S.recs)) S.recs = [];
if (!S.spent || typeof S.spent !== "object") S.spent = {};
/** Tests: force.now (ms) moves the clock; force.day (a number) too. */
export const force = {};
export const log = [];
export function note(ev, d = {}) { log.push(Object.assign({ ev }, d)); if (log.length > 60) log.shift(); emit("dmv:" + ev, d); }
const stat = (id, n = 1) => { S.stats[id] = (S.stats[id] || 0) + n; emit("stat", { id: "dmv_" + id, n }); };

export const now = () => (force.now != null ? force.now : Date.now());
/** A device-local day number (midnight to midnight). */
export function dayOf(ms) { const d = new Date(ms); return Math.floor((ms - d.getTimezoneOffset() * 60000) / 86400000); }
export const today = () => dayOf(now());
const dayStr = () => String(today());

/** Points of one court sheet. */
export function sheetPoints(charges) {
    let n = 0;
    for (const c of charges || []) { const hit = POINTS.find(([k]) => String(c).includes(k)); if (hit) n += hit[1]; }
    return Math.min(TUNE.courtMax, n);
}
/** Every record on her licence, newest first: { key, src, what, pts, at, day, faded, spent, fadesIn }. */
export function records() {
    const out = [], t = today();
    const put = (key, src, what, pts, at) => {
        if (!(pts > 0)) return;
        const day = dayOf(at), left = day + TUNE.fade - t;
        out.push({ key, src, what, pts, at, day, faded: left <= 0, spent: !!S.spent[key], fadesIn: Math.max(0, left) });
    };
    try {
        const C = ctx.cameras;
        if (C && C.tickets) for (const k of C.tickets()) {
            if (!["mailed", "late", "summons", "ruled", "paid", "served"].includes(k.stage)) continue;
            put("cam:" + k.id, "camera", `📸 ${k.where} · ${k.mph} in a ${k.limit}`, CAM_POINTS[k.kind] || 2, k.at || now());
        }
    } catch (e) { /* no cameras */ }
    for (const r of S.recs) put(r.key, "court", r.what, r.pts, r.at);
    return out.sort((a, b) => b.at - a.at);
}
/** The points that count right now (not faded, not spent). */
export function points() { return records().reduce((a, r) => a + (r.faded || r.spent ? 0 : r.pts), 0); }
/** Days till the oldest counting record fades (0 = none counting). */
export function nextFade() { const c = records().filter(r => !r.faded && !r.spent); return c.length ? Math.min(...c.map(r => r.fadesIn)) : 0; }

export const suspended = () => !!S.susp;
/** Days left on a suspension (it ends by itself then). */
export const daysLeft = () => (S.susp ? Math.max(0, S.susp.ends - today()) : 0);
/** A road test booked for today: she may drive herself to it (the permit) and the parking course starts a run for it. */
export const testBooked = () => !!(S.susp && S.susp.road != null && today() <= S.susp.road);

/** Suspend her licence. why: "points" | "dui". → bool (false: already suspended) */
export function suspend(why = "points") {
    if (S.susp) return false;
    S.susp = { at: now(), day: today(), ends: today() + TUNE.wait, why, pts: points(), paid: false, quiz: false, road: null };
    saveSoon();
    stat("suspensions");
    note("suspend", { why, pts: S.susp.pts });
    text(why === "dui" ? L.suspendedDui : L.suspended(S.susp.pts), true);
    return true;
}
/** The licence comes back: every point now on it is spent. how: "dmv" | "time" | "test" */
export function reinstate(how = "dmv") {
    if (!S.susp) return false;
    for (const r of records()) if (!r.faded) S.spent[r.key] = 1;
    S.susp = null; S.warned = 0;
    saveSoon();
    stat(how === "time" ? "waitedOut" : "reinstated");
    note("reinstate", { how });
    text(how === "time" ? L.backByItself : L.back, how === "time");
    return true;
}
/** A court verdict: driving charges → one record. */
export function verdict(e) {
    if (!e || e.verdict === "dismissed") return 0;
    const pts = sheetPoints(e.charges);
    if (!pts) return 0;
    const what = `⚖️ ${String((e.charges || []).find(c => POINTS.some(([k]) => String(c).includes(k))) || "court").toLowerCase().replace(/^./, c => c.toUpperCase())}`;
    S.recs.push({ key: "c:" + (++S.seq), what, pts, at: now() });
    while (S.recs.length > 24) S.recs.shift();
    // (convicted of driving while suspended: one more day on it)
    if (S.susp && (e.charges || []).some(c => String(c).includes("SUSPENDED LICENSE"))) S.susp.ends += 1;
    saveSoon();
    note("points", { pts, what });
    return pts;
}
/** The points class: up to TUNE.classPts off the oldest counting records (spent), once a TUNE.classDays. → points taken off */
export function takeClass() {
    let left = TUNE.classPts, n = 0;
    for (const r of records().filter(x => !x.faded && !x.spent).reverse()) {
        if (left <= 0) break;
        if (r.pts <= left) { S.spent[r.key] = 1; left -= r.pts; n += r.pts; }
    }
    if (!n) {      // (only bigger records left: take the smallest whole)
        const r = records().filter(x => !x.faded && !x.spent).sort((a, b) => a.pts - b.pts)[0];
        if (r) { S.spent[r.key] = 1; n = r.pts; }
    }
    S.classAt = today();
    saveSoon(); stat("classes"); note("class", { n });
    return n;
}
/** 🧾 ci/freedom: a bought "certificate" — the class's points off without the class (no timer); the records it spent are
 *  marked forged until a hearing spots it (index.js › the court hook: the points come back + FORGERY). → points taken off */
export function forge() {
    S.forged = S.forged || {};
    const before = Object.assign({}, S.spent), at = S.classAt;
    const n = takeClass();
    S.classAt = at;                                    // (the real class's week is untouched — she never sat it)
    for (const k of Object.keys(S.spent)) if (!before[k]) S.forged[k] = 1;
    S.certs = (S.certs | 0) + 1;
    saveSoon(); stat("certs"); note("forge", { n });
    return n;
}
/** A hearing's odds of spotting the certificate now. */
export const certOdds = () => Math.min(TUNE.cert.max, TUNE.cert.caught + TUNE.cert.more * Math.max(0, (S.certs | 0) - 1));
export const forgedNow = () => Object.keys(S.forged || {}).length > 0;
/** Spotted: the points go back on (the forged records count again). */
export function unforge() { for (const k of Object.keys(S.forged || {})) delete S.spent[k]; S.forged = {}; saveSoon(); note("unforge", {}); }
export const classIn = () => { const d = (S.classAt || -99) + TUNE.classDays - today(); return d > TUNE.classDays + 1 ? 0 : Math.max(0, d); };

function text(msg, need) {
    try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: L.who.name, emoji: L.who.emoji, color: L.who.color, msg, thread: "the DMV", need: !!need, dur: 6 }); } catch (e) { /* no phone */ }
}
/** Once a second: points over the line → suspended; a suspension that ran out → back; the heads-up text. */
export function licenceTick(liveNow) {
    if (!liveNow) return;
    if (S.susp && S.susp.day > today() + 1) { S.susp.ends = Math.min(S.susp.ends, today() + TUNE.wait); S.susp.day = today(); if (S.susp.road != null) S.susp.road = Math.min(S.susp.road, today()); saveSoon(); }      // (the phone's clock was put back: the wait starts today, not on a day months away)
    if (S.susp) { if (today() >= S.susp.ends) reinstate("time"); return; }
    const p = points();
    if (p >= TUNE.limit) { suspend("points"); return; }
    if (p >= TUNE.warnAt && S.warned < TUNE.warnAt) { S.warned = p; saveSoon(); text(L.warn(p), false); note("warn", { p }); }
    if (p < TUNE.warnAt && S.warned) { S.warned = 0; saveSoon(); }
}
export const photoToday = () => S.photoDay === dayStr();
export function takePhoto() { S.photo = (S.photo + 1) % 3; S.photoDay = dayStr(); saveSoon(); stat("photos"); return S.photo; }
export { stat };
