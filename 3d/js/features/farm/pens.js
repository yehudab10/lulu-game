// features/farm/pens.js — 🐐 HER PEN IS THERE WHEN SHE ISN'T (the owner, 2026-12-13: "Do the server changes").
// A player who comes to Kugel Acres sees other players' pens — their hens / chicks / goat kids by their picked names,
// grown to their real age — even when those players are offline. The relay keeps ONE compact row per account that has a
// username (server/farmpens.mjs): her animals as `rules.js › toRow` (kind, picked-name index, the day she got it — no
// free text), and hands a visitor at most six rows, her friends' first, each with its owner's username FROM THE RELAY.
//   POST /farm/pen  { pid, sec, w }  → { ok } | { ok: false, why: "no" | "bad" | "wait" | "off" }     (w "" = remove)
//   POST /farm/pens { pid?, sec? }   → { pens: [{ u, w, at }] }   (≤ 6, never her own)
// NO ANSWER (offline · an older relay's 404 · a 5xx · the kill switch · no account): nothing is lost and nothing shows
// that wasn't there before — only the players who are at the farm right now, as always. Looking only: a visitor can
// watch and pet; she can't feed for coins, take eggs or change anything (rules.js: the eggs are the owner's, capped).
import { req, call } from "../accounts/index.js";
import { NEIGH } from "./data.js";
import * as R from "./rules.js";

export const P = { pens: [], at: -1e12, asked: 0, ok: false, sentW: null, sentAt: -1e12, touchDay: -1, busy: false, log: [],
    /** (tests swap this for a pretend relay) */
    net: { req, call } };
const now = () => Date.now();

/** Tell the relay what's in her pen: when it changed, and once a real day when she visits (it is "tended": a pen nobody
 *  has tended for NEIGH.idleDays is no longer shown). Quiet; tried again later if it can't be asked. → true when said */
export async function publish(S, today, { force = false } = {}) {
    const w = R.toRow(S);
    if (w === "" && P.sentW == null) return false;                       // (never had one: nothing to say)
    if (!force && w === P.sentW && P.touchDay === today) return false;
    if (P.busy || now() - P.sentAt < (w === P.sentW ? 60000 : NEIGH.sendGapMs)) return false;
    P.busy = true; P.sentAt = now();
    let r = { st: 0, j: null };
    try { r = await P.net.call("/farm/pen", { w }); } catch (e) { /* offline */ }
    P.busy = false;
    P.log.push({ k: "pen", w, st: r.st, ok: !!(r.j && r.j.ok), why: (r.j && r.j.why) || "" });
    if (r.st === 200 && r.j && r.j.ok) { P.sentW = w; P.touchDay = today; return true; }
    return false;
}
/** Ask for the pens at the farm (cached NEIGH.cacheMs). → true when the list changed. Any non-answer keeps what she has. */
export async function fetchPens({ force = false } = {}) {
    if (P.busy2 || (!force && now() - P.at < NEIGH.cacheMs)) return false;
    P.busy2 = true; P.at = now(); P.asked++;
    let r = { st: 0, j: null };
    try { r = await P.net.call("/farm/pens", {}); if (!r || r.st === 0) r = await P.net.req("/farm/pens", {}); } catch (e) { /* offline */ }
    P.busy2 = false;
    P.log.push({ k: "pens", st: r.st, n: r.j && Array.isArray(r.j.pens) ? r.j.pens.length : -1 });
    if (r.st !== 200 || !r.j || !Array.isArray(r.j.pens)) { P.ok = false; return false; }
    const before = JSON.stringify(P.pens);
    P.pens = r.j.pens.slice(0, NEIGH.max * 2).map(p => ({ u: p && p.u, w: p && p.w }));
    P.ok = true;
    return JSON.stringify(P.pens) !== before;
}
