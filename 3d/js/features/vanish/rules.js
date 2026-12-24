// features/vanish/rules.js — 🧳 the numbers, PURE (Node test `vanishrules`): how frightening she was, what a picture is worth, what a client pays, who asks next, the long run.
import { TUNE, ORDER } from "./data.js";
export const GOOD = ["chair", "window", "plate", "umbrella", "frame", "plant"], BAD = ["suitcase", "poster", "note"];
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
export const due = (S, mins) => !S.trouble && !S.job && !S.offer && (S.next == null ? S.played >= TUNE.first.day || mins >= TUNE.first.mins : S.played >= S.next);
export const gap = u => TUNE.gap[0] + Math.floor(u * (TUNE.gap[1] - TUNE.gap[0] + 1));
/** Whose turn: the ones she hasn't had, in order; then the one longest ago isn't asked again (each of the five goes once). */
export const nextCase = done => ORDER.find(id => !done.includes(id)) || "";

// ── what comes after ──
/** For so many played days somebody may still find out; then it's an old story. until: days the client gives her. truth: "for the shock". */
export const AFTER = { days: 5, until: 2, truth: 40, talk: 0.5, stamp: 30 };          // (stamp: found out on Avenue J by himself: "and the umbrella", on top of everything he paid)
/** The odds, a played day, that this file comes back. town(place) → the town. Home is four blocks away; a poor picture makes them wonder; a third one in the same town and they start a club. */
export function risk(f, files, town) { const T = town(f.place), same = files.filter(x => town(x.place) === T).length; return Math.min(0.9, 0.05 + (T === "midwood" ? 0.6 : 0) + (f.q < 55 ? 0.03 : 0) + Math.max(0, same - 2) * 0.05); }
export const kindOf = (f, files, town) => (town(f.place) === "midwood" ? "seen" : files.filter(x => town(x.place) === town(f.place)).length > 2 ? "card" : "trip");
export const open = (f, day) => !f.st && day > f.day && day - f.day <= AFTER.days;
/** The long run: the five clients, start to finish, by three players. → coins a client (tickets, refunds, everything in it) */
export const PLAYERS = {
    careful: { q: () => 88, spread: true, ticket: true, does: "truth" }, careless: { q: u => (u < 0.45 ? 45 : 70), spread: false, ticket: true, does: "nothing" }, greedy: { q: () => 70, home: true, does: "nothing" },
};
export function simulate(who, runs, u) {
    const P = PLAYERS[who], town = p => p; let made = 0;
    for (let r = 0; r < runs; r++) {
        const files = []; for (let i = 0; i < ORDER.length; i++) { const q = P.q(u()), place = P.home ? "midwood" : P.spread ? ["telaviv", "jerusalem"][i % 2] : "telaviv", f = { place, q, day: i * 2, paid: TUNE.half + paid(grade(q), u() < ARGUE) }; made += f.paid - (P.ticket ? TUNE.ticket : 0); files.push(f); }
        for (let d = 1; d < ORDER.length * 2 + AFTER.days; d++) { const now = files.filter(f => f.day < d); for (const f of now) if (open(f, d) && u() < risk(f, now, town)) { f.st = 1; made -= P.does === "truth" ? AFTER.truth : f.paid + (P.home ? AFTER.stamp : 0); break; } }
    }
    return made / runs / ORDER.length;
}
