// features/computer/gigrules.js — 🕶️ ODD JOBS, the money of it (roadmap 93 d; pure). Cartoon computer crime against made-up targets: nothing real is shown or explained.
// Golden rule 5 › corruption may pay: a STAKE goes to the Fixer first, then she plays, then the dice (the save's own: a reload doesn't throw them again). A win pays out of
// one pot that gets thinner with every job (earn's own slope) and fills up again slowly while she plays; a miss costs the stake and leaves a note on her computer. A win leaves a smaller one.
import { DAY, dice } from "./evidence.js";
import { SLOPE } from "../earn/data.js";

export const GIGS = [
    { id: "mayor", name: "The mayor's screensaver", tile: "picture", color: "#5C6BC0", stake: 40, win: 92, what: "A picture that wasn't the mayor's", weight: 1.5, goal: 5 },
    { id: "parking", name: "The parking computer", tile: "sneeze", color: "#E8833A", stake: 70, win: 160, what: "A parking computer that sneezed", weight: 2, goal: 6 },
    { id: "queue", name: "Moishe and the line", tile: "line", color: "#2F7D4A", stake: 110, win: 252, what: "A line where Moishe was suddenly first", weight: 2.5, goal: 7 },
];
export const BY = Object.assign(Object.create(null), Object.fromEntries(GIGS.map(g => [g.id, g])));
export const GT = { odds: [0.22, 0.46], keep: SLOPE.keep, floor: 0.12, refill: 1, lose: 1.5, slips: 3, secs: 26, mins: 1.2 };          // odds: played badly … perfectly · refill: jobs' worth of pot a played day brings back

/** How many jobs the pot still remembers. */
export const worn = P => Math.max(0, P.gigs.k - GT.refill * (P.t - P.gigs.at) / DAY);
/** What a win pays now. */
export const pays = (P, g) => Math.round(g.win * Math.max(GT.floor, Math.pow(GT.keep, worn(P))));
export const odds = q => GT.odds[0] + (GT.odds[1] - GT.odds[0]) * Math.max(0, Math.min(1, +q || 0));
/** She paid the stake: the pot is a job thinner, the dice are thrown now and kept. → { pay, r } */
export function begin(P, g) { const pay = pays(P, g); P.gigs = { at: P.t, k: worn(P) + 1, plays: (P.gigs.plays | 0) + 1 }; return { pay, r: dice(P) }; }
/** She played it, q: 0…1. → { win, pay, note: { what, weight } } */
export function end(run, g, q) { const win = run.r < odds(q); return { win, pay: win ? run.pay : 0, note: { what: g.what, weight: win ? g.weight : g.weight * GT.lose } }; }

/** THE LONG RUN: `n` players, each `jobs` jobs, one every `gap` seconds of play, playing as well as `q`. → { mean (coins a player), perHour, best } */
export function simulate({ n = 1000, jobs = 40, gap = GT.mins * 60, q = 0.6, blank, id = null }) {
    let sum = 0, best = -1e9;
    for (let p = 0; p < n; p++) { const P = blank(p * 7919 + 13); let c = 0; for (let j = 0; j < jobs; j++) { P.t += gap; const g = id ? BY[id] : GIGS[j % GIGS.length], run = begin(P, g); c += end(run, g, q).pay - g.stake; } sum += c; best = Math.max(best, c); }
    return { mean: sum / n, perHour: (sum / n) / (jobs * gap / 3600), best };
}
