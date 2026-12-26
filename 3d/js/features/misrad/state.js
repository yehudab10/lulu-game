// features/misrad/state.js — 🪟 her papers and what she came for (ctx.misrad's half that other features ask). Save: store("misrad").
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { SWITCH, PAPERS, WANT, CAUGHT, PASSED, NONE, PIN } from "./data.js";
import * as R from "./rules.js";

{
    const Q = typeof location !== "undefined" ? location.search : "", q = new URLSearchParams(Q).get("misrad");
    if (q === "0" || q === "off") SWITCH.on = false;
    else if (q === "1") SWITCH.on = true;
    else if (ctx.TEST && q == null) SWITCH.on = /[?&]enable=[^&]*\bmisrad\b/.test(Q);
}
/** papers: { stand: { kind: "real" | "homemade", q, n, at } } · wants: { stand: who } · torn: how often one was torn up · visits, done: errands · geula: what she
 *  thinks of her (−2 … 3, never shown) · file: what she is in the middle of (it keeps when she walks out) */
export const S = store("misrad", { papers: {}, wants: {}, torn: 0, visits: 0, done: 0, geula: 0, file: null, chair: 0, forged: 0, errand: null, owed: null, client: null, wait: 0, day: "", today: 0, earned: 0, sat: "", met: 0, spudDay: "", spuds: 0 });
for (const k of ["papers", "wants"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
export const F = { u: null, fast: false };                 // tests: u = the die
export const roll = () => (F.u != null ? F.u : Math.random());
export const pick = a => a[Math.floor(Math.random() * a.length)];
export { saveSoon };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
export const nameOf = p => (PAPERS[p] || {}).name || "a paper";

/** Has she got it (a homemade one is one too, until somebody looks)? */
export const has = p => !!S.papers[p];
export const kind = p => (S.papers[p] ? S.papers[p].kind : null);
export function give(p, k = "real", q = 1) {
    if (!PAPERS[p]) return false;
    S.papers[p] = { kind: k === "homemade" ? "homemade" : "real", q, n: 0, at: Date.now() }; delete S.wants[p]; saveSoon();
    emit("misrad:paper", { paper: p, kind: S.papers[p].kind, name: nameOf(p) }); emit("stat", { id: k === "homemade" ? "misradForged" : "misradPapers", n: 1 });
    return true;
}
/** Somebody official wants to see it. → { ok, kind, line } (a homemade one may be found out: then it's torn up, and Geula hears of it) */
export function check(p) {
    const x = S.papers[p]; if (!x) return { ok: false, kind: null, line: pick(NONE) };
    if (x.kind === "real") return { ok: true, kind: "real", line: pick(PASSED) };
    const bad = roll() < R.caughtP(x.q, x.n); x.n++; saveSoon();
    if (!bad) return { ok: true, kind: "homemade", line: pick(PASSED) };
    tear(p, "caught"); return { ok: false, kind: "homemade", line: pick(CAUGHT) };
}
export function tear(p, why = "") {
    const x = S.papers[p]; if (!x) return false; delete S.papers[p]; S.torn++; if (x.kind === "homemade") S.forged = 1; saveSoon();
    emit("misrad:torn", { paper: p, kind: x.kind, why, name: nameOf(p) }); return true;
}
/** Somebody tells her she needs it: the office is on her Map, Ruchie says how it's done, and the paper is on the list at the window. */
export function want(p, who = "") {
    if (!live() || !PAPERS[p] || has(p)) return false;
    const first = !S.wants[p]; S.wants[p] = String(who || "somebody"); saveSoon();
    if (first) {
        emit("misrad:want", { paper: p, who });
        const msg = WANT.text.replace("{w}", S.wants[p][0].toUpperCase() + S.wants[p].slice(1)).replace("{p}", nameOf(p));
        try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: WANT.from, emoji: WANT.emoji, color: WANT.color, msg, thread: "ruchie", need: true, dur: 6 }); } catch (e) { /* no phone */ }
    }
    try { if (ctx.pins && ctx.pins.get && ctx.pins.get(PIN.id)) ctx.pins.ping(PIN.id, { from: "misrad" }); } catch (e) { /* no pin */ }
    return true;
}
