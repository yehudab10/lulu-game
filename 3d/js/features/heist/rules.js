// features/heist/rules.js — 🚓 the bank job's money, pure (no ctx, no DOM; ci/crimepay). Golden rule 5 › Corruption may pay:
// one careful heist may pay — a real score ONCE, its EV under the honest hour it costs her; farming it LOSES, because every
// clean take stays ON FILE with the warrant until she is booked for it, and then the court takes it all back + a fine.
// scripts/tests3d/heistrules.js runs it; scripts/money-benchmark.mjs prints it.
import { BAR, HEIST, PLANS, CHASE } from "./data.js";

/** A small seeded random (mulberry32). */
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** The clean take for a plan at a town's bank with `lost` bags bounced out (the same sum as job.js › take). */
export function takeOf(town, plan, lost = 0, stars = plan.stars) {
    const base = HEIST.base[town] || HEIST.base.lakewood;
    return Math.round((base * plan.mul * (1 - HEIST.bagLost * lost) + HEIST.heatBonus * Math.max(1, stars)) / 5) * 5;
}
/** What the court takes when she's booked with the heist on the sheet: `onFile` back × restitution + the fine. */
export const courtOf = onFile => Math.round(HEIST.restitution * Math.max(0, onFile)) + HEIST.fine;
/** Her time when booked for it (federal: the camp), in honest coins. */
export const TIME = Math.round(BAR.hour * BAR.camp);
/** The law's bounty for the charge (law's formula: 13 × weight 4, strikes). */
export const bounty = (convictions = 0) => Math.min(400, Math.round(13 * 4 * (1 + 0.08 * Math.min(5, convictions))));

/**
 * `careers` players each pull `jobs` heists (plan id, town), then stop. A getaway is busted with CHASE.bust[★] (nothing paid,
 * booked: the court + the camp); else a hard crash may bounce a bag; the clean take is paid and goes ON FILE. Once she
 * stops, she is booked again some later day with CHASE.later (the court takes what's on file).
 * → { mean, firstJob (mean net of a one-job career), maxClean, perJob }
 */
export function simulate({ careers = 4000, jobs = 1, plan = "classic", town = "midwood", seed = 5 } = {}) {
    const r = rng(seed), P = PLANS.find(p => p.id === plan) || PLANS[1];
    let total = 0, maxClean = 0;
    const perJob = new Array(jobs).fill(0);
    for (let c = 0; c < careers; c++) {
        let onFile = 0, conv = 0, net = 0;
        for (let j = 0; j < jobs; j++) {
            let d = 0;
            if (r() < CHASE.bust[P.stars]) { d -= courtOf(onFile) + bounty(conv) + TIME; onFile = 0; conv++; }
            else {
                let lost = 0; for (let b = 0; b < 2; b++) if (r() < CHASE.bag) lost++;
                const n = takeOf(town, P, lost); d += n; onFile += n; maxClean = Math.max(maxClean, n);
            }
            perJob[j] += d; net += d;
        }
        if (onFile > 0 && r() < CHASE.later) net -= courtOf(onFile) + bounty(conv) + TIME;
        total += net;
    }
    return { mean: total / careers, firstJob: jobs === 1 ? total / careers : perJob[0] / careers, maxClean, perJob: perJob.map(x => x / careers) };
}
