// features/heist/rules.js — 🚓 the bank job's money, pure (no ctx, no DOM; ci/crimepay). Golden rule 5 › Corruption may pay:
// a bank job played WELL is worth her evening, once and over a long run (she cased it, lies low, changes the car, has a lawyer);
// one a day is about even or behind; one after another LOSES: every cop is at a bank door, and what's on file goes back.
// scripts/tests3d/heistrules.js runs it; scripts/money-benchmark.mjs prints it.
import { BAR, HEIST, PLANS, CHASE, INSIDE } from "./data.js";
import { fullOf } from "./playrules.js";
import { PLAYERS } from "../robbery/players.js";

/** A small seeded random (mulberry32). */
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** The clean take for a plan at a town's bank with `lost` bags bounced out (the same sum as job.js › take). */
export function takeOf(town, plan, lost = 0, stars = plan.stars, full = 1) {
    const base = HEIST.base[town] || HEIST.base.lakewood;
    return Math.round((base * plan.mul * (1 - HEIST.bagLost * lost) * full + HEIST.heatBonus * Math.max(1, stars)) / 5) * 5;
}
/** What the court takes when she's booked with the heist on the sheet: `onFile` back × restitution + the fine. */
export const courtOf = onFile => Math.round(HEIST.restitution * Math.max(0, onFile)) + HEIST.fine;
/** Her time when booked for it (federal: the camp), in honest coins. */
export const TIME = Math.round(BAR.hour * BAR.camp);
/** The law's bounty for the charge (law's formula: 13 × weight 4, strikes). */
export const bounty = (convictions = 0) => Math.min(400, Math.round(13 * 4 * (1 + 0.08 * Math.min(5, convictions))));

/** What's still traceable of `onFile` after `days` real days of lying low (HEIST.cold of it a day goes cold: spent, swapped, forgotten). */
export const traced = (onFile, days) => Math.max(0, Math.round((onFile || 0) * Math.pow(1 - HEIST.cold, Math.max(0, days || 0))));
/** How hot the banks are: her jobs of the last days (ms timestamps), each fading over CHASE.days / 2 — 0 … 3. */
export const heatOf = (jobs, now = Date.now()) => Math.min(3, (jobs || []).reduce((a, t) => a + Math.max(0, 1 - Math.max(0, now - t) / 86400000 / (CHASE.days / 2)), 0));
/** How often the bank job's getaway ends in a bust for this player: the plan's ★, how she drives and what she did before. */
export const bustOf = (stars, who = "careless") => (who === "careful" ? Math.max(0.05, CHASE.bust[stars] - CHASE.care) : who === "reckless" ? Math.min(0.9, CHASE.bust[stars] + 0.12) : CHASE.bust[stars]);

/**
 * `careers` players each pull `jobs` heists (plan id, town), then stop. who (robbery/players.js): careful cases the bank, lies low
 * CHASE.days between jobs, changes the car and her clothes, has a lawyer; careless goes again the next day; reckless as soon as
 * the vault opens. A getaway is busted with bustOf (nothing paid, booked: the court + the camp when the verdict is jail); else a
 * hard crash may bounce a bag; the clean take is paid and goes ON FILE, and the trail goes cold day by day. Between jobs, and once
 * she stops, she may be booked for it (CHASE.later: the court takes half of what's still traceable).
 * gap: days between the jobs, whoever she is (a careful one who can't wait: gap 5 / 1440).
 * → { mean, firstJob (mean net of a one-job career), maxClean, perJob, per, honest, minutes }
 */
export function simulate({ careers = 4000, jobs = 1, plan = "classic", town = "midwood", seed = 5, who = "careful", gap = null } = {}) {
    const r = rng(seed), P = PLANS.find(p => p.id === plan) || PLANS[1], W = PLAYERS[who] || PLAYERS.careful;
    const days = gap != null ? gap : who === "careful" ? CHASE.days : who === "careless" ? 1 : 0.05, later = CHASE.later * (who === "careful" ? CHASE.laterCare : who === "reckless" ? 1.4 : 1);
    let total = 0, maxClean = 0;
    const perJob = new Array(jobs).fill(0), camp = TIME * W.camp + BAR.hour * BAR.arrest;
    for (let c = 0; c < careers; c++) {
        let onFile = 0, conv = 0, net = 0, hot = 0;      // (hot: jobs lately — every cop at a bank door; it cools a job a `CHASE.days / 2`)
        const booked = () => { const x = courtOf(onFile) * (1 - W.back) + bounty(conv) + W.lawyer + camp; onFile = 0; conv++; return x; };
        for (let j = 0; j < jobs; j++) {
            if (j) { onFile = traced(onFile, days); hot = Math.min(3, Math.max(0, hot - days / (CHASE.days / 2))); }
            let d = 0;
            if (onFile > 0 && r() < later) d -= booked();
            const calm = r() < INSIDE.calm[who][P.id], stars = calm ? 0 : P.stars;       // (🎭 how it went in the room: play.js)
            if (r() < INSIDE.gave[who]) { /* handed it back: nothing paid, nothing on file; the banks remember */ }
            else if (r() < Math.min(0.92, bustOf(stars, who) + CHASE.again * hot)) d -= booked();
            else {
                let lost = 0; for (let b = 0; b < PLANS.indexOf(P); b++) if (r() < CHASE.bag) lost++;
                const n = takeOf(town, P, lost, stars || 1, fullOf(hot)); d += n; onFile += n; maxClean = Math.max(maxClean, n);
            }
            hot = Math.min(3, hot + 1);
            perJob[j] += d; net += d;
        }
        if (onFile > 0 && r() < later) net -= booked();
        total += net;
    }
    const mean = total / careers;
    return { mean, firstJob: jobs === 1 ? mean : perJob[0] / careers, maxClean, perJob: perJob.map(x => x / careers), per: mean / jobs, minutes: CHASE.mins, honest: BAR.hour * CHASE.mins / 60 };
}
