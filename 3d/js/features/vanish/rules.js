// features/vanish/rules.js — 🧳 the numbers, PURE (Node test `vanishrules`): how frightening she was, what a picture is worth, what a client pays, who asks next, the long run.
import { TUNE, ORDER } from "./data.js";
export const GOOD = ["chair", "window", "plate", "shoe", "frame", "lamp"], BAD = ["suitcase", "poster", "note"];
/** How frightening: k = how long she held it (0 … 1.4; the mark is 0.72 … 0.98). */
export const SCARY = { from: 0.72, to: 0.98, secs: 1.5, max: 1.35 };
export const scary = k => (k < SCARY.from ? "early" : k <= SCARY.to ? "good" : "long");
/** What's in the picture → 0 … 100. shot: { good: [ids in the frame, done], bad: [ids in the frame, not dealt with], him: his head is in it, mid: the middle of the room is in the middle (0 … 1) }.
 *  Three to five things say something happened; six say somebody's moving out. */
export function score(shot) {
    const n = shot.good.length, much = n > 5; let q = 14 + Math.min(n, 5) * 15 + (n >= 3 ? 8 : 0) + 10 * (shot.mid || 0) - (much ? 22 : 0);
    q -= shot.bad.length * 32; if (shot.him) q -= 40; return Math.max(0, Math.min(100, Math.round(q)));
}
export const grade = q => (q >= 78 ? "great" : q >= 55 ? "good" : q >= 32 ? "so" : "bad");
/** What the client sees first in it ("" = nothing wrong). */
export const flaw = shot => (shot.him ? "him" : shot.bad.length ? shot.bad[0] : shot.good.length > 5 ? "much" : shot.good.length < 2 ? "empty" : "");
/** The other half. so: she argues (won: u < 0.4 → all of it, else half). bad: nothing. */
export const ARGUE = 0.4;
export const paid = (g, won = false) => (g === "great" || g === "good" ? TUNE.rest : g === "so" ? (won ? TUNE.rest : Math.round(TUNE.rest / 2)) : 0);
/** Is somebody due? played: days she has played · mins: minutes of it. The first one comes when she's been around a little; then a day or two apart. */
export const due = (S, mins) => !S.job && !S.offer && (S.next == null ? S.played >= TUNE.first.day || mins >= TUNE.first.mins : S.played >= S.next);
export const gap = u => TUNE.gap[0] + Math.floor(u * (TUNE.gap[1] - TUNE.gap[0] + 1));
/** Whose turn: the ones she hasn't had, in order; then the one longest ago isn't asked again (each of the five goes once). */
export const nextCase = done => ORDER.find(id => !done.includes(id)) || "";
