// features/computer/gigrules.js — 🕶️ ODD JOBS, the money of it (roadmap 93 d; pure). Cartoon computer crime against made-up targets: nothing real is shown or explained.
// THE OWNER, 2026-12-23: jobs that "don't make much or lose on average are too strict- they should maybe be better". So: a STAKE goes to the Fixer first; how WELL she plays is nearly everything
// (GT.odds: 5 % for nothing, 94 % for perfect), the save's own dice are the rest (a reload doesn't throw them again). Played well a job pays like a decent one by the minute, the riskier the more.
// Played badly it costs. The pot gets a little thinner with every job and fills up while she plays: who sees "costs 40, pays 43" and goes on anyway is paying for being greedy.
// THE PRICE is what stays behind: every job leaves a note on her computer, and enough notes bring two agents with a crate (evidence.js).
import { DAY, dice } from "./evidence.js";

export const GIGS = [
    { id: "mayor", name: "The mayor's screensaver", tile: "picture", color: "#5C6BC0", stake: 30, win: 64, what: "A picture that wasn't the mayor's", weight: 1.5, goal: 6 },
    { id: "parking", name: "The parking computer", tile: "sneeze", color: "#E8833A", stake: 55, win: 110, what: "A parking computer that sneezed", weight: 2, goal: 7 },
    { id: "queue", name: "Moishe and the line", tile: "line", color: "#2F7D4A", stake: 90, win: 172, what: "A line where Moishe was suddenly first", weight: 2.5, goal: 7 },
];
export const BY = Object.assign(Object.create(null), Object.fromEntries(GIGS.map(g => [g.id, g])));
export const GT = { odds: [0.05, 0.94], bend: 1.4, keep: 0.965, floor: 0.3, refill: 18, lose: 1.5, slips: 3, secs: 40, mins: 0.45 };          // odds: played not at all … perfectly, bent so that half-hearted is not half as good · refill: jobs' worth of pot a played day (30 minutes) brings back · mins: a job, with choosing it

/** How many jobs the pot still remembers. */
export const worn = P => Math.max(0, P.gigs.k - GT.refill * (P.t - P.gigs.at) / DAY);
/** What a win pays now. */
export const pays = (P, g) => Math.round(g.win * Math.max(GT.floor, Math.pow(GT.keep, worn(P))));
export const odds = q => GT.odds[0] + (GT.odds[1] - GT.odds[0]) * Math.pow(Math.max(0, Math.min(1, +q || 0)), GT.bend);
/** She paid the stake: the pot is a job thinner, the dice are thrown now and kept. → { pay, r } */
export function begin(P, g) { const pay = pays(P, g); P.gigs = { at: P.t, k: worn(P) + 1, plays: (P.gigs.plays | 0) + 1 }; return { pay, r: dice(P) }; }
/** She played it, q: 0…1. → { win, pay, note: { what, weight } } */
export function end(run, g, q) { const win = run.r < odds(q); return { win, pay: win ? run.pay : 0, note: { what: g.what, weight: win ? g.weight : g.weight * GT.lose } }; }

// ── the three games themselves (gigs.js draws them; the test lets robots play them) ── One button. What she starts takes a moment (busy), and it has to stay safe until it is done.
const h01 = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const GAME = {
    // the guard's lantern goes round the hall; the computer is at the bottom of it. A piece takes a moment to swap
    mayor: { busy: 0.8, ph: s => (s.t / Math.max(2.9, 4.2 - s.hits * 0.2)) % 1, at(s) { const p = GAME.mayor.ph(s); return Math.abs(p - 0.5) < 0.17; }, ok: s => !GAME.mayor.at(s) },
    // the feather swings past a nose: once a swing
    parking: { busy: 0, a: s => s.t * (1.75 + s.hits * 0.1), x: s => Math.sin(GAME.parking.a(s)), ok: s => Math.abs(GAME.parking.x(s)) < 0.36 },
    // the one ahead turns round now and then (a shoulder twitches first); a step takes a moment
    queue: { busy: 0.5, cyc(s) { const c = 2.7 - s.hits * 0.06, n = Math.floor(s.t / c), k = s.t / c - n, w = 0.42 + h01(n + s.seed) * 0.2; return { looks: k > w, soon: k > w - 0.18 && k <= w }; }, ok: s => !GAME.queue.cyc(s).looks },
};
export const fresh = (g, seed = 1) => ({ id: g.id, t: 0, hits: 0, slips: 0, goal: g.goal, busy: 0, rest: 0, swing: 0, seed });
/** The one button. → "" (nothing: she is at it, or this swing is used) | "start" | "hit" | "slip" */
export function press(s) {
    const M = GAME[s.id]; if (s.t < 0.25 || s.busy > 0 || s.rest > 0) return ""; if (!M.ok(s)) { s.slips++; s.rest = 0.4; return "slip"; } if (M.busy) { s.busy = M.busy; return "start"; } if (s.swing > 0) return ""; s.swing = 0.9; s.hits++; return "hit";
}
/** Time goes by. → "" | "hit" (it is done) | "slip" (somebody looked before it was) */
export function step(s, dt) {
    s.t += dt; s.rest = Math.max(0, s.rest - dt); s.swing = Math.max(0, s.swing - dt); if (!(s.busy > 0)) return ""; if (!GAME[s.id].ok(s)) { s.busy = 0; s.slips++; s.rest = 0.4; return "slip"; } s.busy -= dt; if (s.busy > 0) return ""; s.busy = 0; s.hits++; return "hit";
}
export const over = s => s.hits >= s.goal || s.slips >= GT.slips || s.t >= GT.secs;
/** How well: every hit counts, a slip takes some of it back. */
export const quality = s => Math.max(0, Math.min(1, s.hits / s.goal - s.slips * 0.12));

/** What a sensible player sees on the list: is it still worth the stake? (She reads two numbers; she doesn't know the odds.) */
export const worth = (P, g, k = 1.35) => pays(P, g) >= g.stake * k;
/** THE LONG RUN: n players play for `mins` minutes as well as q; greedy: she takes any job, always; else she takes the dearest that is worth it, or does something else meanwhile. → { mean, perHour, best, jobs, active: coins a minute spent on them } */
export function simulate({ n = 1000, mins = 60, q = 0.75, greedy = false, blank, id = null, k = 1.35 }) {
    let sum = 0, best = -1e9, jobs = 0;
    for (let p = 0; p < n; p++) { const P = blank(p * 7919 + 13); let c = 0; for (let t = 0; t < mins; t += GT.mins) { P.t += GT.mins * 60; const L = id ? [BY[id]] : GIGS, g = greedy ? L[p % L.length] : L.filter(x => worth(P, x, k)).pop(); if (!g) continue; jobs++; const run = begin(P, g); c += end(run, g, q).pay - g.stake; } sum += c; best = Math.max(best, c); }
    return { mean: sum / n, perHour: sum / n / (mins / 60), best, jobs: jobs / n, active: jobs ? sum / (jobs * GT.mins) : 0 };
}
