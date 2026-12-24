// features/robbery/rules.js — the pure maths of a job (no ctx, no DOM): what is in a till at an hour, the chance it goes
// wrong, the take, the crime-status ladder, and THE LONG-RUN SIMULATION golden rule 5 › Corruption may pay asks for
// (scripts/tests3d/robberyrules.js runs it for THREE PLAYERS — players.js: careful comes out ahead of the honest minutes it
// costs her, once and in the long run; careless about even or behind; reckless loses — ci/paywell).
import { BAR, TILL, WAYS, RISK, HOT, POCKET, STATUS, COURT, BREAKIN, CAUGHT, ENVELOPE, CON, MUG, CAR, PORCH, ATM, TRUCK, CAGE, CLAIM, CASE, LOOK, TIRED, PACE, HANDS } from "./data.js";
import { PLAYERS } from "./players.js";
import { MULT } from "../storefronts/lockrules.js";
import { thin } from "../earn/data.js";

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

/** How alert a place is now (0…): its jobs + sightings, calmed by the real days since the last one. `look`: what she has on
 *  now — a place that saw her in other clothes is only × LOOK.place as alert (it's looking for the other girl). */
export function alertNow(rec, now = Date.now(), calm = RISK.placeCalm, look = null) {
    if (!rec) return 0;
    const days = Math.max(0, (now - (rec.at || now)) / 86400000), a = Math.max(0, (rec.alert || 0) - calm * days);
    return look != null && rec.look != null && rec.look !== look ? a * LOOK.place : a;
}
/** After a job at a place: its new record (`calm`: how fast that place forgets — the casino keeps her photo; `look`: the
 *  clothes it saw, when it saw her). */
export function alertAfter(rec, seen, now = Date.now(), calm = RISK.placeCalm, look = null) {
    const a = alertNow(rec, now, calm) + RISK.placeJob + (seen ? RISK.placeSeen : 0);
    const out = { alert: Math.min(1.5, a), at: now, n: ((rec && rec.n) || 0) + 1 }, saw = seen ? look : rec && rec.look;
    if (saw != null) out.look = saw;
    return out;
}
/** 👗 HER RECORD, as anybody could recognize it now: faces = [{ at, look, town }] of the jobs somebody saw. Each fades to
 *  nothing over STATUS.recordDays; other clothes since × LOOK.other; another town × LOOK.away. (an old save's plain
 *  timestamp = a face in whatever she has on) */
export function recordOf(faces, { now = Date.now(), look = null, town = null } = {}) {
    let n = 0;
    for (const f of faces || []) {
        const at = typeof f === "number" ? f : f.at, age = (now - at) / 86400000;
        if (!(age < STATUS.recordDays)) continue;
        let w = Math.min(1, 1.5 * (1 - Math.max(0, age) / STATUS.recordDays));       // (three days at full weight, then it fades)
        if (typeof f === "object") { if (look != null && f.look != null && f.look !== look) w *= LOOK.other; if (town && f.town && f.town !== town) w *= LOOK.away; }
        n += w;
    }
    return n;
}
/** 👛 how many of a small street job she's done lately (rec = { n, at }): it comes back by itself, one less every TIRED.back min. */
export const tiredNow = (rec, now = Date.now()) => (rec ? Math.max(0, (rec.n || 0) - Math.max(0, now - (rec.at || now)) / 60000 / TIRED.back) : 0);
/** …and what the next one is worth: full for the first `free`, then earn's gentle slope (never nothing). */
export const tiredMult = (way, n) => (TIRED.free[way] == null ? 1 : thin(Math.floor(n), TIRED.free[way]));

/**
 * The chance a job goes wrong. base: the way's (or the mark's) own risk · o = { alert, status (0–5), witnesses,
 * patrol (the mayor's lever, 1 = as always), lookout (bool), cased (bool: she looked it over first) }.
 */
export function riskOf(base, o = {}) {
    const p = base + (o.alert || 0) + RISK.status * (o.status || 0) + RISK.witness * (o.witnesses || 0)
        + RISK.patrol * ((o.patrol == null ? 1 : o.patrol) - 1) - (o.lookout ? RISK.lookout : 0) - (o.cased ? CASE.off : 0);
    return clamp(p, RISK.min, RISK.max);
}
/** The take for a way at a till of `till` coins; u ∈ [0,1) picks inside the way's share. */
export function takeOf(way, till, u = Math.random()) {
    const W = WAYS[way];
    if (!W) return 0;
    const s = W.share[0] + (W.share[1] - W.share[0]) * u;
    return Math.max(0, Math.round(till * s));
}
/** 🫳 By hand: the chance he turns round on her i-th fistful (0…), so that HANDS.n of them together are exactly the job's risk p. */
export const handRisk = (p, i) => 1 - Math.pow(1 - clamp(p, 0, 0.99), (i < HANDS.n ? 1 : 1 + HANDS.more * (i - HANDS.n + 1)) / HANDS.n);
/** What k fistfuls come to (of a "sneak" that would take `take`): HANDS.n = all of it, each one past that a little less. */
export function handTake(take, k, till = Infinity) {
    let w = Math.min(k, HANDS.n);
    for (let i = HANDS.n; i < Math.min(k, HANDS.most); i++) w += Math.max(0.1, 1 - HANDS.less * (i - HANDS.n + 1));
    return Math.min(Math.round(take * w / HANDS.n), Math.max(take, Math.floor(till * HANDS.full)));
}
/** The inspector's question changes how it goes: she read the wall, or she didn't. */
export const askRisk = (p, right) => clamp(p * (right ? HANDS.right : HANDS.wrong), RISK.min, RISK.max);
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
export const washed = (n, rate = HOT.velvel) => { n = Math.max(0, n); const l = HOT.load || Infinity; return Math.floor((Math.min(n, l) + Math.max(0, n - l) * (HOT.taper == null ? 1 : HOT.taper)) * rate + 1e-6); };      // (+ a hair: 120/151 of 151 is 120, not 119)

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
 * Simulate `careers` players doing `jobs` jobs each. who: "careful" | "careless" | "reckless" (players.js) sets how she plays —
 * the look first, the change of clothes, two towns or one, how a chase goes, what a lawyer brings back, when she comes; gapMin:
 * real minutes between jobs (null = the player's own: careful lies low PACE[way].days between outings, careless a few a day,
 * reckless every 10 min). way: a WAYS / street / big job; hour: of the world's clock. Everything the GAME does is in, as the
 * game does it (ci/paywell put these right: a seen sneak with a careful player is handed back; an envelope she's felt at pays
 * nothing and seizes nothing; a charge is on file once, not once a job; a note always brings the cop; the camp only after a
 * "jail" verdict; Velvel's key is paid for).
 * → { mean: net coins per career, perJob: [mean net of the i-th job], perHour, firstJob, maxClean, minutes, honest (what the
 *     same minutes earn at an honest job), per (net a job), ratio (per / honest) }
 */
export function simulate({ careers = 2000, jobs = 60, gapMin = null, way = "sneak", who = "careless", hour = null, seed = 7, till = "pizza", caught = null, door = true, rate = HOT.velvel, tribute = 0, plan = null, lookout = false } = {}) {
    const W3 = PLAYERS[who] || PLAYERS.careless, P = PACE[way] || { mins: 5, days: 1 };
    if (caught == null) caught = W3.caught;
    if (hour == null) hour = who === "careful" ? (till === "bakery" ? 14 : 21) : 15;      // (she came by, looked, and came back when it's fat)
    const r = rng(seed), perJob = new Array(jobs).fill(0);
    let total = 0, maxClean = 0;
    const places = W3.towns ? [`${till}@lakewood`, `${till}@midwood`] : [`${till}@lakewood`];
    const bigWay = ["envelope", "atm", "truck", "cage"].includes(way);
    // when the next job is: in one outing a few minutes apart; then she lies low (careful), or doesn't
    const run = who === "careful" ? P.run || 1 : who === "careless" ? 2 : 1;
    const rest = gapMin != null ? gapMin : who === "careful" ? P.days * 1440 : who === "careless" ? (bigWay || way === "fraud" ? 1440 : 300) : 10;
    // (the world's own clock: the envelope once a played day, the truck on its round days, count night once a week)
    const gap = bigWay || way === "fraud" ? Math.max(rest, 1440) : rest;
    const charge = { pocket: POCKET.charge, con: CON.charge, envelope: ENVELOPE.charge, breakin: BREAKIN.charge, mug: MUG.charge, car: CAR.charge, porch: PORCH.charge, atm: ATM.charge, truck: TRUCK.charge, cage: CAGE.charge, fraud: CLAIM.charge }[way] || (WAYS[way] || TILL[till] || {}).charge;
    const small = ["pocket", "con", "mug", "car", "porch"].includes(way), chase = RISK.caught * W3.chase, court = bigFine([charge]);
    for (let c = 0; c < careers; c++) {
        let now = 0, warrant = false, convictions = 0, net = 0, alarmN = 0, alarmAt = 0, lastPlan = -1, look = 0, tired = null;
        const faces = [], rec = {}, robbed = {}, drawers = {}, hit = {};
        let atmRobbed = null;
        const claims = [];
        for (let j = 0; j < jobs; j++) {
            now += (gapMin == null && !bigWay && j % run ? 4 : gap) * 60000;
            const pl = places[(gapMin == null ? Math.floor(j / run) : j) % places.length], town = small || !W3.towns ? pl.split("@")[1] : "t";
            const status = () => statusOf({ warrants: warrant && !W3.change ? 1 : 0, seen: recordOf(faces, { now, look, town }) });
            const alert = (k, calm) => alertNow(rec[k], now, calm, look), cased = W3.cased;
            let take = 0, p = 0, seen = false, called = false, onChase = 0, known = false;      // (known: a warrant with no chase)
            if (way === "pocket" || way === "con") {
                const T = way === "con" ? CON : POCKET, types = Object.keys(T.take), ty = types[Math.floor(r() * types.length)];
                tired = { n: tiredNow(tired, now) + 1, at: now };
                take = Math.round((way === "con" ? conTake(ty, r()) : pocketTake(ty, r())) * tiredMult(way, tired.n - 1));
                p = riskOf(T.risk[ty], { status: status(), cased });
                if (r() < p) {
                    // (felt it: a plea, a shout, a few steps after her = a face they know; "OFFICER!" = the cop on the beat)
                    seen = true; if (way === "con") take = 0;
                    if (reactOf(ty, r()) === "cop") { called = true; onChase = chase; }
                }
            } else if (way === "mug") {
                const types = Object.keys(MUG.risk), ty = types[Math.floor(r() * types.length)];
                tired = { n: tiredNow(tired, now) + 1, at: now };
                p = riskOf(MUG.risk[ty], { status: status(), cased }); seen = true;
                take = r() < p ? 0 : Math.round(pocketTake(ty, r()) * MUG.mult * tiredMult(way, tired.n - 1));
                if (take && r() < MUG.report) { called = true; onChase = chase; }
            } else if (way === "car") {
                tired = { n: tiredNow(tired, now) + 1, at: now };
                take = Math.round(gloveOf(`${c}|${j}`) * tiredMult(way, tired.n - 1));
                if (r() < clamp(CAR.alarm + CAR.perStatus * status() - (cased ? CASE.off : 0), 0.05, 0.9) && r() < CAR.report) { seen = called = true; onChase = chase; }
            } else if (way === "porch") {
                tired = { n: tiredNow(tired, now) + 1, at: now };
                take = Math.round((PORCH.take[0] + (PORCH.take[1] - PORCH.take[0]) * r()) * tiredMult(way, tired.n - 1));
                if (r() < PORCH.cam * (cased ? 0.5 : 1)) seen = known = true;
                else if (r() < clamp(PORCH.shout + RISK.status * status() - (cased ? CASE.off : 0), 0.05, 0.9)) { seen = called = true; onChase = chase; }
            } else if (way === "envelope") {
                take = envelopeTake(r()); p = riskOf(ENVELOPE.risk, { status: status(), alert: alert("bank"), cased });
                if (r() < p) { take = 0; seen = called = true; onChase = chase; } else if (r() < ENVELOPE.teller) seen = known = true;
                rec.bank = alertAfter(rec.bank, seen, now, undefined, look);
            } else if (way === "atm" || way === "truck") {
                // 🏧 / 🚚 the world's schedule: the truck only on its round days; the ATM only holds what the truck put in
                const tn = `t${c % 7}`;
                let dn = 20000 + Math.floor(now / 86400000);
                while (!roundDay(tn, dn)) { dn++; now += 86400000; }      // (she waits for the round day)
                const bank = alert("bank");
                if (way === "truck") {
                    const two = bank > 0.1;
                    p = riskOf(TRUCK.sneak + (two ? TRUCK.guard2 : 0), { status: status(), alert: bank, witnesses: two ? 1 : 0, cased });
                    if (r() < p) { seen = called = true; onChase = TRUCK.caught * W3.chase; } else { take = bagOf(r()); if (r() < TRUCK.driver) seen = known = true; }
                    hit[dn] = true;
                } else {
                    take = atmNow(tn, dn, 12, { robbed: atmRobbed, truckHit: hit }); atmRobbed = dn; seen = known = true;
                    net -= ATM.keyPrice; perJob[j] -= ATM.keyPrice;
                    if (r() < riskOf(ATM.key, { status: status(), alert: bank, cased })) { called = true; onChase = chase; }
                }
                rec.bank = alertAfter(rec.bank, seen, now, undefined, look);
            } else if (way === "cage") {
                // 🎰 count night only (she waits for it); the eye in the sky; security walks her out to the cops
                let dn = 20000 + Math.floor(now / 86400000);
                while (!countNight(dn)) { dn++; now += 86400000; }
                if (r() < riskOf(CAGE.sneak, { status: status(), alert: alert("cage", CAGE.forget), cased })) { seen = called = true; onChase = CAGE.caught * W3.chase; }
                else { take = cageNow(dn, 2); if (r() < CAGE.eye) seen = known = true; }
                rec.cage = alertAfter(rec.cage, seen, now, CAGE.forget, look);
            } else if (way === "fraud") {
                // ☂️ a claim for a robbery that wasn't: a cheque (CLEAN coins) — or the adjuster calls it in (a warrant, no chase)
                p = claimRisk(claims, now, status()); claims.push(now);
                if (r() < p) seen = known = true; else { const n = claimPay(r()); perJob[j] += n; net += n; maxClean = Math.max(maxClean, n); }
            } else if (way === "breakin") {
                // storefronts' alarm: more with every break-in lately (calms a played day); a night's drawer once a shop a day
                const day = Math.floor(now / 86400000);
                alarmN = Math.max(0, alarmN - 0.9 * (day - alarmAt)); alarmAt = day;
                const k = `${pl}|${day}`;
                take = drawers[k] ? 0 : drawerOf(pl, day).drawer; drawers[k] = true;
                p = door ? clamp(clamp(0.35 + 0.15 * alarmN, 0.2, 0.9) * MULT(W3.rattles), 0, 0.95) : 0;      // (door: false — the back door's alarm slept)
                p = clamp(p + (1 - p) * clamp(BREAKIN.quiet + BREAKIN.perStatus * status() - (cased ? CASE.off : 0), 0.05, 0.9), 0, 0.95);
                alarmN++;
                if (r() < p) { seen = called = true; onChase = chase; }
            } else {
                const T = TILL[till], full = T.float + curveAt(T.curve, hour), rb = robbed[pl];
                const tl = rb != null && now - rb < 86400000 ? Math.round(Math.min(full, T.float * 0.4 + (now - rb) / 60000 * T.refill)) : Math.round(full);
                p = riskOf(WAYS[way].risk, { alert: alert(pl), status: status(), witnesses: who === "careful" ? 1 : 2, cased });
                robbed[pl] = now;
                if (way === "talk") p = askRisk(p, r() < W3.reads);
                if (way === "sneak") {
                    // (fistful by fistful: he turns round on one of them, or her hand is in there while he looks)
                    const all = takeOf(way, tl, r()), slip = r() < W3.slip ? Math.floor(r() * W3.fists) : -1;
                    let k = 0; while (k < W3.fists && k !== slip && r() >= handRisk(p, k)) k++;
                    if (k >= W3.fists) take = handTake(all, k, tl); else { seen = true; if (who !== "careful") { take = handTake(all, k + 1, tl); called = true; onChase = chase; } }      // (careful: "↩️ Put it back" — a face he knows, nothing on file)
                } else {
                    const wrong = r() < p;
                    if (way === "talk") { if (!wrong) take = takeOf(way, tl, r()); else { seen = called = true; onChase = chase; } }
                    else { seen = called = true; onChase = chase * (wrong ? (r() < W3.ducks ? HANDS.duck : 1) : 0.5); if (!wrong) take = takeOf(way, tl, r()); }      // (📝 he's on the phone before the door shuts: the cop, always — a head start when he paid)
                }
                rec[pl] = alertAfter(rec[pl], seen, now, undefined, look);
            }
            // (the family's plan rides on the first job of each played day; a friend's lookout lowers every job's risk: a share of
            //  what went wrong doesn't)
            const dayN = Math.floor(now / 86400000);
            if (plan && dayN !== lastPlan && take > 0) { lastPlan = dayN; if (plan === "tip") take = Math.round(take * 1.3 * 0.8); if (plan === "crew") { take = Math.round(take * 0.9); if (called && r() < 0.3) { called = false; onChase = 0; } } }
            if (lookout && called && r() < 0.3) { called = false; onChase = 0; }
            // ── what the world does about it ──
            let d = 0;
            const bounty = fineOf(charge, convictions) - court;
            const arrest = (extra = 0) => {
                d -= (HOT.restitution * take + court) * (1 - W3.back) + bounty + extra + W3.lawyer
                    + (isFederal(charge) ? JAIL_COST + Math.round(BAR.hour * BAR.camp * W3.camp) : JAIL_COST);
                take = 0; convictions++; warrant = false;
            };
            if (seen) faces.push({ at: now, look, town });
            if (called || known) warrant = true;
            if (onChase && r() < onChase) {
                // 🚓 the caught scene: her policy — go quietly · talk (the hot money goes "as evidence") · run (then the chase again)
                if (caught === "talk" && r() < caughtChance("talk", status())) take = 0;
                else if (caught === "run" && r() < caughtChance("run", status())) { if (r() < RISK.caught) arrest(fineOf(CAUGHT.runCharge, convictions)); }
                else arrest(caught === "run" ? bounty * 0.5 : 0);
            } else if (warrant && r() < HOT.ride * W3.ride) arrest();      // (there's paper on her: stopped on the way to the wash)
            const back = washed(take * (1 - tribute), rate);
            d += back; maxClean = Math.max(maxClean, back);
            if (seen && W3.change) look++;      // 👗 (home to the closet: they're looking for the other girl)
            perJob[j] += d; net += d;
        }
        // the paper she still carries at the end: paid at some later arrest (half of the time)
        if (warrant) net -= (fineOf(charge, convictions) - court + court * (1 - W3.back)) * 0.5;
        total += net;
    }
    const mean = total / careers, honest = P.mins * BAR.hour / 60, per = mean / jobs;
    return { mean, perJob: perJob.map(x => x / careers), perHour: mean / (jobs * Math.max(1, gap) / 60), firstJob: jobs === 1 ? mean : perJob[0] / careers, maxClean, minutes: P.mins, honest, per, ratio: per / honest };
}
/** THE THREE PLAYERS at one way: { once (a careful one, EV), clean, mins, honest, careful, careless, reckless (net a JOB over a
 *  long run) } — what the benchmark prints and robberyrules / moneybench hold to the bands. */
export function three(way, { careers = 1200, seed = 61, jobs = 0 } = {}) {
    const n = jobs || (PACE[way].days >= 7 ? 24 : 60), long = who => simulate({ way, who, jobs: n, careers, seed: seed + 2 });
    const one = simulate({ way, who: "careful", jobs: 1, careers: careers * 4, seed }), a = long("careful"), b = long("careless"), c = long("reckless");
    return { way, mins: PACE[way].mins, honest: one.honest, clean: Math.max(one.maxClean, a.maxClean), once: one.firstJob, careful: a.per, careless: b.per, reckless: c.per, days: PACE[way].days };
}
