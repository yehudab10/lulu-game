// features/robbery/rules.js — the pure maths of a job (no ctx, no DOM): what is in a till at an hour, the chance it goes
// wrong, the take, the crime-status ladder, and THE LONG-RUN SIMULATION golden rule 5 › Corruption may pay asks for
// (scripts/tests3d/robberyrules.js runs it: one careful job may pay; farming loses; no job beats an honest hour).
import { TILL, WAYS, RISK, HOT, POCKET, STATUS, COURT } from "./data.js";

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dayKey = (ms = Date.now()) => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/** Coins the shop has taken since it opened at hour h (0–24, fractional) — the till's curve, linear between its points. */
export function curveAt(curve, h) {
    if (!curve || !curve.length || h < curve[0][0]) return 0;
    for (let i = 1; i < curve.length; i++) {
        const [h0, c0] = curve[i - 1], [h1, c1] = curve[i];
        if (h <= h1) return c0 + (c1 - c0) * (h - h0) / Math.max(1e-6, h1 - h0);
    }
    return curve[curve.length - 1][1];
}
/**
 * What is in `place`'s till now. hour: the world clock's hour · robbed: { at (ms), day } of the last job there | null ·
 * now: ms. A till robbed today holds the float + only what came in since (refill a real minute), never above the curve.
 */
export function tillNow(place, hour, robbed, now = Date.now()) {
    const T = TILL[place];
    if (!T || hour == null) return 0;
    const full = T.float + curveAt(T.curve, hour);
    if (!robbed || robbed.day !== dayKey(now)) return Math.round(full);
    const since = Math.max(0, (now - robbed.at) / 60000) * T.refill;
    return Math.round(Math.min(full, T.float * 0.4 + since));
}

/** How alert a place is now (0…): its jobs + sightings, calmed by the real days since the last one. */
export function alertNow(rec, now = Date.now()) {
    if (!rec) return 0;
    const days = Math.max(0, (now - (rec.at || now)) / 86400000);
    return Math.max(0, (rec.alert || 0) - RISK.placeCalm * days);
}
/** After a job at a place: its new record. */
export function alertAfter(rec, seen, now = Date.now()) {
    const a = alertNow(rec, now) + RISK.placeJob + (seen ? RISK.placeSeen : 0);
    return { alert: Math.min(1.5, a), at: now, n: ((rec && rec.n) || 0) + 1 };
}

/**
 * The chance a job goes wrong. base: the way's (or the mark's) own risk · o = { alert, status (0–5), witnesses,
 * patrol (the mayor's lever, 1 = as always), lookout (bool) }.
 */
export function riskOf(base, o = {}) {
    const p = base + (o.alert || 0) + RISK.status * (o.status || 0) + RISK.witness * (o.witnesses || 0)
        + RISK.patrol * ((o.patrol == null ? 1 : o.patrol) - 1) - (o.lookout ? RISK.lookout : 0);
    return clamp(p, RISK.min, RISK.max);
}
/** The take for a way at a till of `till` coins; u ∈ [0,1) picks inside the way's share. */
export function takeOf(way, till, u = Math.random()) {
    const W = WAYS[way];
    if (!W) return 0;
    const s = W.share[0] + (W.share[1] - W.share[0]) * u;
    return Math.max(0, Math.round(till * s));
}
export function pocketTake(type, u = Math.random()) {
    const r = POCKET.take[type];
    return r ? Math.round(r[0] + (r[1] - r[0]) * u) : 0;
}
/** May this person in the crowd be a mark? Never a kid, the mail carrier, a dog, a stroller, a bike, a porch sitter. */
export const markable = p => !!p && !!POCKET.take[p.type] && p.look !== "kid" && p.type !== "kid" && p.kind === "walker" && !p.lemonade;
/** A reaction for someone who felt it: "plea" | "shout" | "chase" | "cop", from weights by type and u ∈ [0,1). */
export function reactOf(type, u = Math.random()) {
    const w = POCKET.react[type] || [1, 1, 1, 1], sum = w.reduce((a, b) => a + b, 0), keys = ["plea", "shout", "chase", "cop"];
    let acc = 0;
    for (let i = 0; i < w.length; i++) { acc += w[i] / sum; if (u < acc) return keys[i]; }
    return "cop";
}
/** HOT money washed at `rate` → clean coins. */
export const washed = (n, rate = HOT.velvel) => Math.floor(Math.max(0, n) * rate);

/**
 * THE LADDER: 0–5 from what other features already count.
 * o = { heat (underworld 0–100), warrants (count of open), seen (robbery jobs seen in STATUS.recordDays), crooked (react 0–3) }
 */
export function statusOf(o = {}) {
    let s = 0;
    for (let i = 1; i < STATUS.heat.length; i++) if ((o.heat || 0) >= STATUS.heat[i]) s++;
    if ((o.warrants || 0) > 0) s += STATUS.warrant;
    for (const r of STATUS.record) if ((o.seen || 0) >= r) s++;
    if ((o.crooked || 0) >= STATUS.crooked) s++;
    return clamp(s, 0, STATUS.names.length - 1);
}

/** A court's cost for a charge (law's bounty formula: 13 × weight × (1 + 0.08 × strikes), capped). */
export function fineOf(charge, convictions = 0) {
    const c = COURT.find(x => x.key === charge);
    const w = c ? c.weight : 2;
    return Math.min(400, Math.round(13 * w * (1 + 0.08 * Math.min(5, convictions))));
}

// ── THE LONG-RUN SIMULATION ─────────────────────────────────────────────
/** A small seeded random (mulberry32). */
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** The time she loses to an arrest (the arrest, the cell, court), counted in coins of an honest hour (~200/h ≈ 12 minutes). */
export const JAIL_COST = 40;
/**
 * Simulate `careers` players doing `jobs` jobs each, one every `gapMin` real minutes, at the pizza tills of both towns in
 * turn (way: "sneak" | "talk" | "stickup" | "pocket"), the hour of each job `hour`. Everything the world does is in: the
 * till refills only as fast as it sells, places remember, her status climbs with what was seen, the arrest takes the take
 * + the court's clawback + the fine + her time; a warrant she ran from is paid at the next arrest (or carried).
 * → { mean: net coins per career, perJob: [mean net of the i-th job], perHour, firstJob, maxClean }
 */
export function simulate({ careers = 2000, jobs = 60, gapMin = 10, way = "sneak", hour = 22, seed = 7 } = {}) {
    const r = rng(seed), perJob = new Array(jobs).fill(0);
    let total = 0, maxClean = 0;
    const places = ["pizza@lakewood", "pizza@midwood"];
    for (let c = 0; c < careers; c++) {
        let now = 0, warrants = 0, convictions = 0, net = 0;
        const seenAt = [];      // (her record: jobs seen in the last STATUS.recordDays — underworld's heat cools in minutes, so not here)
        const rec = {}, robbed = {};
        for (let j = 0; j < jobs; j++) {
            now += gapMin * 60000;
            const pl = places[j % places.length];
            while (seenAt.length && now - seenAt[0] > STATUS.recordDays * 86400000) seenAt.shift();
            const status = statusOf({ warrants, seen: seenAt.length });
            let take, p, charge, alwaysSeen = false, catchP = RISK.caught;
            if (way === "pocket") {
                const types = Object.keys(POCKET.take), ty = types[Math.floor(r() * types.length)];
                take = pocketTake(ty, r()); p = riskOf(POCKET.risk[ty], { status }); charge = POCKET.charge;
                // (felt it: a plea or a shout is a witness, not an arrest; they run after her — rarely caught; they call a cop — a chase)
                const how = reactOf(ty, r());
                catchP = how === "cop" ? RISK.caught : how === "chase" ? RISK.caught * 0.4 : 0;
            } else {
                const T = TILL.pizza, full = T.float + curveAt(T.curve, hour);
                const rb = robbed[pl];
                const till = rb ? Math.round(Math.min(full, T.float * 0.4 + (now - rb) / 60000 * T.refill)) : Math.round(full);
                take = takeOf(way, till, r());
                p = riskOf(WAYS[way].risk, { alert: alertNow(rec[pl], now), status, witnesses: 2 });
                charge = WAYS[way].charge; alwaysSeen = !!WAYS[way].seen;
                robbed[pl] = now;
            }
            const wrong = r() < p;
            let d = 0;
            if (wrong) {
                seenAt.push(now);
                if (r() < catchP) {
                    // arrested: the take is evidence, the shop is paid back + the clawback, the fine for this + every open warrant
                    d -= HOT.restitution * take + fineOf(charge, convictions) + warrants * fineOf(charge, convictions) * 0.6 + JAIL_COST;
                    convictions++; warrants = 0;
                } else { d += washed(take); warrants++; }
            } else {
                d += washed(take);
                if (alwaysSeen) { seenAt.push(now); warrants++; }
            }
            if (way !== "pocket") rec[pl] = alertAfter(rec[pl], wrong || alwaysSeen, now);
            maxClean = Math.max(maxClean, washed(take));
            perJob[j] += d; net += d;
        }
        // the warrants she still carries at the end: paid at some later arrest (half of them, on average)
        net -= warrants * fineOf(way === "pocket" ? POCKET.charge : WAYS[way].charge, convictions) * 0.5;
        total += net;
    }
    const mean = total / careers;
    return { mean, perJob: perJob.map(x => x / careers), perHour: mean / (jobs * gapMin / 60), firstJob: perJob[0] / careers, maxClean };
}
