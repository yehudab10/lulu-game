// features/robbery/rules.js — the pure maths of a job (no ctx, no DOM): what is in a till at an hour, the chance it goes
// wrong, the take, the crime-status ladder, and THE LONG-RUN SIMULATION golden rule 5 › Corruption may pay asks for
// (scripts/tests3d/robberyrules.js runs it: one careful job may pay — less than the honest hours it costs her; farming loses).
import { BAR, TILL, WAYS, RISK, HOT, POCKET, STATUS, COURT, BREAKIN, CAUGHT, ENVELOPE, CON, MUG, CAR, PORCH, ATM, TRUCK, CAGE, CLAIM } from "./data.js";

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
export function alertNow(rec, now = Date.now(), calm = RISK.placeCalm) {
    if (!rec) return 0;
    const days = Math.max(0, (now - (rec.at || now)) / 86400000);
    return Math.max(0, (rec.alert || 0) - calm * days);
}
/** After a job at a place: its new record (`calm`: how fast that place forgets — the casino keeps her photo). */
export function alertAfter(rec, seen, now = Date.now(), calm = RISK.placeCalm) {
    const a = alertNow(rec, now, calm) + RISK.placeJob + (seen ? RISK.placeSeen : 0);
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
/** 👛 the dropped-wallet bit's finder's fee from a mark of `type`. */
export function conTake(type, u = Math.random()) { const r = CON.take[type]; return r ? Math.round(r[0] + (r[1] - r[0]) * u) : 0; }
/** 💼 the fat envelope. */
export const envelopeTake = (u = Math.random()) => Math.round(ENVELOPE.take[0] + (ENVELOPE.take[1] - ENVELOPE.take[0]) * u);
/** 🌙 what's in a dark shop's drawer tonight (seeded by the shop + the day: the same all night) + the cash box. */
export function drawerOf(seed, day) {
    let h = 2166136261;
    for (const c of `${seed}|${day}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const u = ((h >>> 0) % 1000) / 1000, v = ((Math.imul(h, 2654435761) >>> 0) % 1000) / 1000;
    const [d0, d1] = BREAKIN.drawer, [b0, b1] = BREAKIN.box;
    return { drawer: Math.round(d0 + (d1 - d0) * u), box: Math.round(b0 + (b1 - b0) * v) };
}
/** 🥖 the bluff: when it doesn't work, what they do — "laugh" | "run" | "bonk" (weights by type, u ∈ [0,1)). */
export function mugNo(type, u = Math.random()) {
    const w = MUG.no[type] || [1, 1, 1], sum = w[0] + w[1] + w[2], keys = ["laugh", "run", "bonk"];
    let acc = 0;
    for (let i = 0; i < 3; i++) { acc += w[i] / sum; if (u < acc) return keys[i]; }
    return "bonk";
}
const h01 = str => { let h = 2166136261; for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10007) / 10007; };
/** 📦 is there a parcel on door `id`'s porch on `day`? → its worth in coins, or 0 (seeded: the same all day, every screen). */
export function parcelOf(id, day) {
    if (h01(`parcel|${id}|${day}`) >= PORCH.share) return 0;
    return Math.round(PORCH.take[0] + (PORCH.take[1] - PORCH.take[0]) * h01(`worth|${id}|${day}`));
}
/** 🚗 a glovebox's coins (seeded by the car + the visit). */
export const gloveOf = seed => Math.round(CAR.take[0] + (CAR.take[1] - CAR.take[0]) * h01(`glove|${seed}`));
// ── 🚚🏧 L5a: the armoured truck's round + the ATM's cassette (the world's schedule: seeded by the town + the date) ──
/** A local date's day number (days since 1970 in local time) — for "the last round day before today". */
export const dayNum = (ms = Date.now()) => { const d = new Date(ms); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
/** Is day number `dn` one of `town`'s round days? (TRUCK.days of each 7, picked by the town + the week; never Sat / Sun) */
export function roundDay(town, dn) {
    const wd = (dn + 4) % 7;                                // (1970-01-01 was a Thursday: 0 = Sunday)
    if (wd === 0 || wd === 6) return false;
    const wk = Math.floor((dn + 4) / 7), pick = [];
    for (let i = 0; pick.length < TRUCK.days && i < 20; i++) { const d = 1 + Math.floor(h01(`round|${town}|${wk}|${i}`) * 5); if (!pick.includes(d)) pick.push(d); }
    return pick.includes(wd);
}
/** The cassette's fill on round day `dn` (what the truck put in). */
export const fillOf = (town, dn) => Math.round(ATM.fill[0] + (ATM.fill[1] - ATM.fill[0]) * h01(`fill|${town}|${dn}`));
/**
 * What's in `town`'s ATM on day `dn` at world hour `hour`: the last round's fill, drained by the hours since (10 am) down to
 * ATM.left; nothing when she robbed it since that fill, or the truck was robbed that day (it never got there).
 * o = { robbed: day number of her last ATM job | null, truckHit: { [dn]: true } }
 */
export function atmNow(town, dn, hour, o = {}) {
    let last = null;
    for (let d = dn; d > dn - 14; d--) { if (roundDay(town, d) && !(d === dn && hour != null && hour < 10)) { last = d; break; } }
    if (last == null || (o.truckHit && o.truckHit[last])) return 0;
    if (o.robbed != null && o.robbed >= last) return 0;
    const f = fillOf(town, last);
    if (last < dn) return Math.round(f * ATM.left);
    return Math.round(f * Math.max(ATM.left, 1 - ATM.drain * Math.max(0, (hour || 10) - 10)));
}
export const bagOf = (u = Math.random()) => Math.round(TRUCK.bag[0] + (TRUCK.bag[1] - TRUCK.bag[0]) * u);
// ── 🎰 L5b: the casino's count night + the cage; ☂️ the adjuster's memory ──
/** Is the night of day number `dn` (its small hours) the casino's count night? ONE a week (Mon–Thu), seeded by the week. */
export function countNight(dn) {
    const wd = (dn + 4) % 7;
    if (wd < 1 || wd > 4) return false;
    return wd === 1 + Math.floor(h01(`count|${Math.floor((dn + 4) / 7)}`) * 4);
}
/** What's in the cage on day `dn` at world hour `hour`; `robbed` = the day number of her last cage job. */
export function cageNow(dn, hour, robbed = null) {
    const count = countNight(dn) && hour != null && hour >= CAGE.count[0] && hour <= CAGE.count[1];
    const u = h01(`cage|${dn}`), [a, b] = count ? CAGE.fat : CAGE.thin;
    const n = Math.round(a + (b - a) * u);
    return robbed === dn ? Math.round(CAGE.thin[0] * 0.5) : n;
}
/** ☂️ the adjuster's suspicion: her claims (ms timestamps) fade over CLAIM.memory days. */
export function claimRisk(claims = [], now = Date.now(), status = 0) {
    let k = 0;
    for (const t of claims) { const d = (now - t) / 86400000; if (d >= 0 && d < CLAIM.memory) k += 1 - d / CLAIM.memory; }
    return riskOf(CLAIM.risk + CLAIM.perClaim * k, { status });
}
export const claimPay = (u = Math.random()) => Math.round(CLAIM.pay[0] + (CLAIM.pay[1] - CLAIM.pay[0]) * u);
/** 🚓 the caught scene: the chance a way out works ("run" | "talk") at status s. */
export const caughtChance = (way, s = 0) => clamp((CAUGHT[way] || 0) - CAUGHT.perStatus * s, 0.05, 0.8);
/** May this person in the crowd be a mark? Never a kid, the mail carrier, a dog, a stroller, a bike, a porch sitter. */
export const markable = p => !!p && !!POCKET.take[p.type] && p.look !== "kid" && p.type !== "kid" && p.kind === "walker" && !p.lemonade;
/** A reaction for someone who felt it: "plea" | "shout" | "chase" | "cop", from weights by type and u ∈ [0,1). */
export function reactOf(type, u = Math.random()) {
    const w = POCKET.react[type] || [1, 1, 1, 1], sum = w.reduce((a, b) => a + b, 0), keys = ["plea", "shout", "chase", "cop"];
    let acc = 0;
    for (let i = 0; i < w.length; i++) { acc += w[i] / sum; if (u < acc) return keys[i]; }
    return "cop";
}
/** HOT money washed at `rate` → clean coins. A big load washes worse (HOT.load, HOT.taper — no cap: the world's price). */
export const washed = (n, rate = HOT.velvel) => { n = Math.max(0, n); const l = HOT.load || Infinity; return Math.floor((Math.min(n, l) + Math.max(0, n - l) * (HOT.taper == null ? 1 : HOT.taper)) * rate); };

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

/** A court's cost for a charge: law's bounty formula (13 × weight × (1 + 0.08 × strikes), capped) + the court's fine sized
 *  to a big job (COURT[].fine — the bank's / the casino's costs; charged on law:booked in index.js › seize). */
export function fineOf(charge, convictions = 0) {
    const c = COURT.find(x => x.key === charge);
    const w = c ? c.weight : 2;
    return Math.min(400, Math.round(13 * w * (1 + 0.08 * Math.min(5, convictions)))) + bigFine([charge]);
}
/** The court's fine for the big jobs on a charge sheet (the sum of COURT[].fine for the charges on it). */
export const bigFine = (charges = []) => COURT.reduce((a, c) => a + (c.fine && (charges || []).some(ch => ch && ch.includes(c.key)) ? c.fine : 0), 0);

// ── THE LONG-RUN SIMULATION ─────────────────────────────────────────────
/** A small seeded random (mulberry32). */
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** The time she loses to an arrest (the arrest, the cell, court), in coins of an honest hour (BAR: the measured bar). */
export const JAIL_COST = Math.round(BAR.hour * BAR.arrest);
/** …a federal charge (the truck, the cage, the fraud) is the marshals' bus + a played sentence at the camp. */
export const isFederal = charge => !!charge && BAR.federal.some(k => charge.includes(k));
const jailOf = charge => (isFederal(charge) ? Math.round(BAR.hour * BAR.camp) : JAIL_COST);
/**
 * Simulate `careers` players doing `jobs` jobs each, one every `gapMin` real minutes, at the pizza tills of both towns in
 * turn (way: "sneak" | "talk" | "stickup" | "pocket"), the hour of each job `hour`. Everything the world does is in: the
 * till refills only as fast as it sells, places remember, her status climbs with what was seen, the arrest takes the take
 * + the court's clawback + the fine + her time; a warrant she ran from is paid at the next arrest (or carried).
 * → { mean: net coins per career, perJob: [mean net of the i-th job], perHour, firstJob, maxClean }
 */
export function simulate({ careers = 2000, jobs = 60, gapMin = 10, way = "sneak", hour = 22, seed = 7, till = "pizza", caught = "quiet", door = true, rate = HOT.velvel, tribute = 0, plan = null, lookout = false } = {}) {
    const r = rng(seed), perJob = new Array(jobs).fill(0);
    let total = 0, maxClean = 0;
    const places = [`${till}@lakewood`, `${till}@midwood`];
    // (the envelope comes out once a played day; a dark shop's drawer is there once a day — the world's own clock)
    // (the ATM and the truck: once a played day at most — the truck comes on its round days only, the ATM is filled by it)
    const gap = ["envelope", "atm", "truck", "cage", "fraud"].includes(way) ? Math.max(gapMin, 1440) : gapMin;
    const big = BAR.big.includes(way);      // (a big job's warrant is on every cop's dash: the ride to the wash — HOT.ride)
    const charge = { pocket: POCKET.charge, con: CON.charge, envelope: ENVELOPE.charge, breakin: BREAKIN.charge, mug: MUG.charge, car: CAR.charge, porch: PORCH.charge, atm: ATM.charge, truck: TRUCK.charge, cage: CAGE.charge, fraud: CLAIM.charge }[way] || (WAYS[way] || TILL[till] || {}).charge;
    for (let c = 0; c < careers; c++) {
        let now = 0, warrants = 0, convictions = 0, net = 0, alarmN = 0, alarmAt = 0, lastPlan = -1;
        const seenAt = [];      // (her record: jobs seen in the last STATUS.recordDays — underworld's heat cools in minutes, so not here)
        const rec = {}, robbed = {}, drawers = {}, hit = {};
        let atmRobbed = null, clean = false;
        const claims = [];
        for (let j = 0; j < jobs; j++) {
            now += gap * 60000;
            const pl = places[j % places.length];
            while (seenAt.length && now - seenAt[0] > STATUS.recordDays * 86400000) seenAt.shift();
            const status = statusOf({ warrants, seen: seenAt.length });
            let take, p, alwaysSeen = false, catchP = RISK.caught, tillJob = false;
            if (way === "pocket" || way === "con") {
                const T = way === "con" ? CON : POCKET, types = Object.keys(T.take), ty = types[Math.floor(r() * types.length)];
                take = way === "con" ? conTake(ty, r()) : pocketTake(ty, r()); p = riskOf(T.risk[ty], { status });
                // (felt it: a plea or a shout is a witness, not an arrest; they run after her — rarely caught; they call a cop — a chase)
                const how = reactOf(ty, r());
                catchP = how === "cop" ? RISK.caught : how === "chase" ? RISK.caught * 0.4 : 0;
            } else if (way === "mug") {
                // face to face: it works → the whole wallet (and they may call it in); it doesn't → they laugh / run / bonk her
                const types = Object.keys(MUG.risk), ty = types[Math.floor(r() * types.length)];
                p = riskOf(MUG.risk[ty], { status });
                take = r() < p ? 0 : Math.round(pocketTake(ty, r()) * MUG.mult);
                p = take ? MUG.report : 0;                  // ("wrong" = called in: the cop on the beat)
                seenAt.push(now);                           // (face to face: always a face they know)
            } else if (way === "car") {
                take = gloveOf(`${c}|${j}`);
                const alarm = clamp(CAR.alarm + CAR.perStatus * status, 0, 0.9);
                p = alarm * CAR.report;                     // (the alarm whoops AND a neighbour calls it in)
                if (r() < alarm * (1 - CAR.report)) seenAt.push(now);
            } else if (way === "porch") {
                take = Math.round(PORCH.take[0] + (PORCH.take[1] - PORCH.take[0]) * r());
                p = PORCH.shout;
                if (r() < PORCH.cam) { seenAt.push(now); warrants++; }      // (the doorbell camera: a warrant, no chase)
            } else if (way === "envelope") {
                // (the bank remembers her like a till's shop does: the teller, the guard — calms over real days)
                take = envelopeTake(r()); p = riskOf(ENVELOPE.risk, { status, alert: alertNow(rec.bank, now) });
                alwaysSeen = r() < ENVELOPE.teller;
            } else if (way === "atm" || way === "truck") {
                // 🏧 / 🚚 the world's schedule: the truck only on its round days; the ATM only holds what the truck put in
                const town = `t${c % 7}`;
                let dn = 20000 + Math.floor(now / 86400000);
                while (!roundDay(town, dn)) { dn++; now += 86400000; }      // (she waits for the round day)
                const bank = alertNow(rec.bank, now);
                if (way === "truck") {
                    const two = bank > 0.1;
                    take = bagOf(r()); p = riskOf(TRUCK.sneak + (two ? TRUCK.guard2 : 0), { status, alert: bank, witnesses: two ? 1 : 0 });
                    alwaysSeen = r() < TRUCK.driver; catchP = TRUCK.caught; hit[dn] = true;
                } else {
                    take = atmNow(town, dn, 12, { robbed: atmRobbed, truckHit: hit });
                    p = riskOf(ATM.key, { status, alert: bank }); alwaysSeen = true; atmRobbed = dn;
                }
                rec.bank = alertAfter(rec.bank, true, now);
            } else if (way === "cage") {
                // 🎰 count night only (she waits for it); the eye in the sky; security walks her out to the cops
                let dn = 20000 + Math.floor(now / 86400000);
                while (!countNight(dn)) { dn++; now += 86400000; }
                take = cageNow(dn, 2); p = riskOf(CAGE.sneak, { status, alert: alertNow(rec.cage, now, CAGE.forget) });
                alwaysSeen = r() < CAGE.eye; catchP = CAGE.caught;
                rec.cage = alertAfter(rec.cage, true, now, CAGE.forget);
            } else if (way === "fraud") {
                // ☂️ a claim for a robbery that wasn't: a cheque (CLEAN coins) — or the adjuster calls it in (a warrant, no chase)
                take = claimPay(r()); p = claimRisk(claims, now, status); claims.push(now); clean = true; catchP = 0;
            } else if (way === "breakin") {
                // storefronts' alarm: more with every break-in lately (calms a played day); a night's drawer once a shop a day
                const day = Math.floor(now / 86400000);
                alarmN = Math.max(0, alarmN - 0.9 * (day - alarmAt)); alarmAt = day;
                const k = `${pl}|${day}`;
                const d = drawers[k] ? { drawer: 0, box: 0 } : drawerOf(pl, day);
                drawers[k] = true;
                take = d.drawer;
                p = door ? clamp(0.35 + 0.15 * alarmN, 0.2, 0.9) : 0;      // (door: false — the back door's alarm slept)
                p = clamp(p + (1 - p) * clamp(BREAKIN.quiet + BREAKIN.perStatus * status, 0, 0.9), 0, 0.95);
                alarmN++;
            } else {
                const T = TILL[till], full = T.float + curveAt(T.curve, hour);
                const rb = robbed[pl];
                const tl = rb ? Math.round(Math.min(full, T.float * 0.4 + (now - rb) / 60000 * T.refill)) : Math.round(full);
                take = takeOf(way, tl, r());
                p = riskOf(WAYS[way].risk, { alert: alertNow(rec[pl], now), status, witnesses: 2 });
                alwaysSeen = !!WAYS[way].seen; tillJob = true;
                robbed[pl] = now;
            }
            // (the family's plan rides on the first job of each played day; a friend's lookout lowers every job's risk)
            const dayN = Math.floor(now / 86400000);
            if (plan && dayN !== lastPlan && (tillJob || way === "breakin")) { lastPlan = dayN; if (plan === "tip") take = Math.round(take * 1.3 * 0.8); if (plan === "crew") { p = Math.max(RISK.min, p - 0.12); take = Math.round(take * 0.9); } }
            if (lookout && !["car", "porch", "breakin", "fraud"].includes(way)) p = Math.max(RISK.min, p - RISK.lookout);      // (as the game: only jobs that go through riskNow)
            const wrong = r() < p;
            if (wrong && (way === "truck" || way === "cage")) take = 0;      // (the guard turned / security: she's out with nothing)
            let d = 0;
            const fine = fineOf(charge, convictions);
            const arrest = (extra = 0) => { d -= HOT.restitution * take + fine + extra + warrants * fine * 0.6 + jailOf(charge); convictions++; warrants = 0; };
            if (wrong && clean) { seenAt.push(now); warrants++; }      // (the adjuster calls it in: no cheque, a warrant)
            else if (wrong) {
                seenAt.push(now);
                if (r() < catchP) {
                    // 🚓 the caught scene: her policy — go quietly · talk (the hot money goes "as evidence") · run (then the chase again)
                    if (caught === "talk" && r() < caughtChance("talk", status)) { /* the take goes, nothing on file */ }
                    else if (caught === "run" && r() < caughtChance("run", status)) { if (r() < RISK.caught) arrest(fineOf(CAUGHT.runCharge, convictions)); else { d += washed(take * (1 - tribute), rate); warrants++; } }
                    else arrest(caught === "run" ? fine * 0.5 : 0);
                } else if (big && take > 0 && r() < HOT.ride) { warrants++; arrest(); }      // (the warrant: stopped on the way to the wash)
                else { d += washed(take * (1 - tribute), rate); warrants++; }
            } else if (alwaysSeen && big && take > 0 && r() < HOT.ride) { seenAt.push(now); warrants++; arrest(); }
            else {
                d += clean ? take : washed(take * (1 - tribute), rate);
                if (alwaysSeen) { seenAt.push(now); warrants++; }
            }
            if (tillJob) rec[pl] = alertAfter(rec[pl], wrong || alwaysSeen, now);
            if (way === "envelope") rec.bank = alertAfter(rec.bank, wrong || alwaysSeen, now);
            maxClean = Math.max(maxClean, clean ? take : washed(take * (1 - tribute), rate));
            perJob[j] += d; net += d;
        }
        // the warrants she still carries at the end: paid at some later arrest (half of them, on average)
        net -= warrants * fineOf(charge, convictions) * 0.5;
        total += net;
    }
    const mean = total / careers;
    return { mean, perJob: perJob.map(x => x / careers), perHour: mean / (jobs * gap / 60), firstJob: perJob[0] / careers, maxClean };
}
