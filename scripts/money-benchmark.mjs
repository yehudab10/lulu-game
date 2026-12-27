// scripts/money-benchmark.mjs — 📏 THE MONEY BENCHMARK: one yardstick of coins per PLAYED hour for every way she earns, so the
// owner and the builders compare the same numbers (golden rules 5 and 14; the spec: 3d/docs/next/ci-limits.md, first section).
//
//   node scripts/money-benchmark.mjs                      the table at the game's own SLOPE (earn/data.js)
//   node scripts/money-benchmark.mjs --keep 0.7           …and the same table with another SLOPE.keep beside it (before → after)
//   node scripts/money-benchmark.mjs --keep 0.85 --floor 0.02 --day-hours 2 --json
//
// EVERY GAME NUMBER IS IMPORTED (no copies): pays, caps, curves and prices come from the features' own data / rules modules;
// where a feature has its own money sim, that sim is CALLED (the route: scripts/route-sim.mjs; trade: traderules' `sim`;
// robbery: robbery/rules.js › simulate). What this file adds is only HOW SHE PLAYS — the PACE table below: the minutes a
// job takes her and the share of the hour she spends looking (benchmark assumptions, said in one place, not game data).
// Players: LAZY (takes what she runs into, low pay, slow), DECENT (a steady hour, the middle of each band), EXCELLENT (the
// best kind of job each time, top pay, the fastest). Hour 1 of a real day carries the day's one-offs (the first-job
// bonus); hours 2+ ride the slopes. Real estate, the farm and the route's helper pay by the PLAYED / real day, not by
// her minutes: they are counted per played day and turned into an hour at --day-hours played hours a day (default 1).
//
// The knob (--keep / --floor): SLOPE (earn/data.js) is THE slope of the game; this run also moves careers' PAYROLL, which
// carries the same two numbers. Safes (NOTICED), rent (RENT.step) and the farm keep their own curves and do not move.
import { createRequire } from "module";
import * as E from "../3d/js/features/earn/data.js";
import * as CD from "../3d/js/features/careers/data.js";
import * as CR from "../3d/js/features/careers/rules.js";
import * as FFR from "../3d/js/features/ilstreet/rules.js";
import { SHIFT as FFS, SIDE as FFX, OWN as FFO } from "../3d/js/features/ilstreet/data.js";
import { ROLES } from "../3d/js/features/careers/roles/index.js";
import { PAY as FIN } from "../3d/js/features/finance/data.js";
import * as RE from "../3d/js/features/realestate/data.js";
import * as PS from "../3d/js/features/playershops/data.js";
import * as BIG from "../3d/js/features/bigjobs/rules.js";
import * as ONP from "../3d/js/features/onpaper/rules.js";
import * as HGR from "../3d/js/features/hungry/rules.js";
import * as MIS from "../3d/js/features/misrad/rules.js";
import * as REG from "../3d/js/features/regulars/rules.js";
import { PEOPLE as REGULARS } from "../3d/js/features/regulars/data.js";
import { PEN } from "../3d/js/features/farm/data.js";
import * as SD from "../3d/js/features/homes/safes-data.js";
import * as HD from "../3d/js/features/heist/data.js";
import * as CM from "../3d/js/features/crime/data.js";
import * as ROB from "../3d/js/features/robbery/rules.js";
import * as SCR from "../3d/js/features/scandal/rules.js";
import * as GRF from "../3d/js/features/careers/graft.js";
import * as FPR from "../3d/js/features/fedprison/rules.js";
import * as FPC from "../3d/js/features/fedprison/carpetrules.js";
import { SCHEMES as FPS } from "../3d/js/features/fedprison/data.js";
import { PAY as B0 } from "../3d/js/features/scandal/data.js";
import * as RD from "../3d/js/features/robbery/data.js";
import * as SEC from "../3d/js/features/secrets/data.js";
import * as GIG from "../3d/js/features/computer/gigrules.js";
import * as NUD from "../3d/js/features/computer/nudnikrules.js";
import { blank as gigBlank } from "../3d/js/features/computer/evidence.js";
import * as LAB from "../3d/js/features/campus/labrules.js";
import { PAY as HUSTLE, TUNE as HTUNE } from "../3d/js/features/hustle/data.js";
import { PAY as FIXER, SPAWN as UWS } from "../3d/js/features/underworld/data.js";
import { JOBS as FAVORS, DAY_CAP as FAVOR_CAP } from "../3d/js/features/homes/pay.js";
import { PAY as PARTNER } from "../3d/js/features/partners/pay.js";
import { LEVEL as PARK, levelPay, REFAEL } from "../3d/js/features/parking/pay.js";
import { CHOP_PAY } from "../3d/js/features/streets/pay.js";
import { BUS, CONE } from "../3d/js/features/rides/pay.js";
import { JOB as CINEMA } from "../3d/js/features/cinema/data.js";
import { RUNGS as STAGE } from "../3d/js/features/broadway/career.js";
import { MIC } from "../3d/js/features/comedy/pay.js";
import { PAY as JFK } from "../3d/js/features/airport/stage3-data.js";
import { TOURJOB } from "../3d/js/features/purpose/data.js";
import { PAY as CORP } from "../3d/js/features/corporate/data.js";
import * as HR from "../3d/js/features/heist/rules.js";
import { RES, ORDER } from "../3d/js/features/highlife/residences.js";
import { JET } from "../3d/js/features/power/data.js";
import * as JWR from "../3d/js/features/jewels/rules.js";
import { PIECES as JWP, GOODS as JWG } from "../3d/js/features/jewels/data.js";
import * as EVR from "../3d/js/features/evil/rules.js";
import * as OIR from "../3d/js/features/oneinch/rules.js";
import * as NAP from "../3d/js/features/bossnap/rules.js";
import * as DRL from "../3d/js/features/drlulu/rules.js";
import * as VAN from "../3d/js/features/vanish/rules.js";
import * as ILB from "../3d/js/features/ilbeach/rules.js";
import * as HND from "../3d/js/features/hands/rules.js";
import * as GAL from "../3d/js/features/gallery/rules.js";
import * as RENTAL from "../3d/js/features/rental/rules.js";
import * as RCR from "../3d/js/features/richcrime/rules.js";
import * as RCD from "../3d/js/features/richcrime/data.js";
import { WHO3, PLAYERS as P3 } from "../3d/js/features/robbery/players.js";
import { simAll as routeSim } from "./route-sim.mjs";
import { ownRows, ownMixed } from "./earnown-rows.mjs";
import * as INS from "../3d/js/features/insure/rules.js";
import * as SPD from "../3d/js/features/space/ways/ways-data.js";
import * as SPR from "../3d/js/features/space/ways/rules.js";
import * as MOON from "../3d/js/features/space/moon/there-data.js";

const require = createRequire(import.meta.url);

// ── HOW SHE PLAYS (the benchmark's assumptions — every other number is the game's) ───────────────────────────────────────
/** Minutes a job takes at the EXCELLENT pace, getting there included (lazy × slow, decent × slow). */
const avgSecs = Object.values(E.SHIFTS).reduce((a, s) => a + s.secs, 0) / Object.keys(E.SHIFTS).length;
export const PACE = {
    earn: { shift: avgSecs / 60 + 1.5, delivery: E.DELIVERY.quick / 60 + 3, ride: E.TOWN_RIDE.quick / 60 + 0.6, lost: (E.LOST.every[0] + E.LOST.every[1]) / 120 + 1.5, crew: 1 },
    /** The floor test's fastest pace, task only (the same seconds as scripts/tests3d/earnlimits.js). */
    fastest: { shift: 90, delivery: 120, ride: 60, lost: 60, crew: 20 },
    career: { lazy: 6, decent: 4, excellent: 2 },          // minutes between shifts (the walk, the locker) on top of the shift
    shop: { standing: 6, special: 8, catering: 12, load: 5 },
    safe: { lazy: 15, decent: 10, excellent: 6, fastest: 2 },
    crime: 4,                                               // minutes a small kind's spree takes (to its day's cap and a bit)
    mailbox: 2, farm: 4,                                    // minutes a played day: the rent mailbox, the farm's eggs
};
const PLAYER = {
    lazy: { pay: 0, slow: 2, idle: 0.35, kinds: ["ride", "lost", "crew", "shift"], roles: 1, q: "okay", catch: 0.25 },
    decent: { pay: 0.5, slow: 1.4, idle: 0.15, kinds: ["shift", "delivery", "ride", "lost", "crew"], roles: 2, q: "okay", catch: 0.5 },
    excellent: { pay: 1, slow: 1, idle: 0, kinds: ["shift", "delivery", "ride", "lost", "crew"], roles: CD.MAX_ROLES, q: "well", catch: 0.9 },
};
const EVIL_MINS = 20;                                       // (features/evil: her own minutes in one scheme)
const WHO = ["lazy", "decent", "excellent"];
const GRIND_H = 8;                                          // a grinder's day: this many played hours in one real day

/** Run `fn` with SLOPE (and careers' PAYROLL, the same two numbers) set to keep / floor, then put them back. */
export function withSlope(keep, floor, fn) {
    const s = { ...E.SLOPE }, p = { keep: CD.PAYROLL.keep, floor: CD.PAYROLL.floor };
    E.SLOPE.keep = keep; E.SLOPE.floor = floor; CD.PAYROLL.keep = keep; CD.PAYROLL.floor = floor;
    try { return fn(); } finally { Object.assign(E.SLOPE, s); CD.PAYROLL.keep = p.keep; CD.PAYROLL.floor = p.floor; }
}
const band = (b, f) => b[0] + f * (b[1] - b[0]);

// ── 💰 earn: a real day, hour by hour ──
const JOBS = { shift: E.SHIFT, delivery: E.DELIVERY, ride: E.TOWN_RIDE, lost: E.LOST, crew: E.CREW };
const PLACES = Object.keys(E.SHIFTS).length;
function multOf(kind, st) {
    const J = JOBS[kind], n = st.n[kind] || 0;
    if (kind !== "shift") return E.thin(n, J.perDay, J.floor ?? E.SLOPE.floor);
    // the back room (a 2nd shift at a place) or the slow hours (past perDay) — the thinner of the two, never both
    const atPlace = Math.floor(n / PLACES);
    return Math.min(E.thin(n, J.perDay), E.thin(atPlace, J.perPlace));
}
/** Coins in each of `hours` played hours of one real day (job by job: the best-paying job a minute she takes next). */
export function earnDay(who, hours = 4) {
    const P = PLAYER[who], st = { n: {} }, out = [];
    let carry = 0, first = true;
    for (let h = 0; h < hours; h++) {
        let mins = 60 * (1 - P.idle) - carry, coins = 0;
        while (mins > 0) {
            let best = null;
            for (const k of P.kinds) {
                const m = PACE.earn[k] * P.slow, pay = Math.max(1, Math.round(band(JOBS[k].pay, P.pay) * multOf(k, st)));
                if (!best || pay / m > best.pay / best.m) best = { k, m, pay };
            }
            coins += best.pay + (first ? E.FIRST_JOB : 0); first = false;
            st.n[best.k] = (st.n[best.k] || 0) + 1; mins -= best.m;
        }
        carry = -mins; out.push(coins);
    }
    return out;
}
/** Each earn kind at the floor, at the fastest pace (coins a played hour) — golden rule 5's floor test. */
export function earnFloors() {
    return Object.keys(JOBS).map(k => { const J = JOBS[k], p = Math.max(1, Math.round(J.pay[1] * E.thin(999, J.perDay, J.floor ?? E.SLOPE.floor))); return { line: `earn › ${k}`, each: p, perHour: Math.round(p * 3600 / PACE.fastest[k]) }; });
}

// ── 💼 careers: a real day of shifts at one rank ──
const ROLE_LIST = [
    ...Object.entries(ROLES).filter(([, r]) => r.pay && r.shift && r.pay.some(b => b[1] > 0)).map(([id, r]) => ({ id, pay: r.pay, mins: r.shift.mins })),
    // Wall Street's desks (finance/data.js › PAY): their shifts are the careers engine's — the cop's length is assumed
    ...Object.entries(FIN).map(([id, pay]) => ({ id, pay, mins: ROLES.cop.shift.mins })),
    // the office job (corporate/data.js › PAY): added to careers' ROLES when the game starts, the same engine
    { id: "corp", pay: CORP, mins: ROLES.cop.shift.mins },
    // SCHLEP-X (space/ways/ways-data.js › PAY): the same engine, the site off the highway
    { id: "space", pay: SPD.PAY, mins: SPD.SHIFT.mins },
];
export function careerDay(who, rank, hours = 1) {
    const P = PLAYER[who], q = P.q;
    const roles = ROLE_LIST.map(r => ({ ...r, b: r.pay[rank - 1] })).sort((a, b) => b.b[1] - a.b[1]).slice(0, P.roles);
    const per = {}, out = [];
    let work = 0, carry = 0, i = 0;
    for (let h = 0; h < hours; h++) {
        let mins = 60 * (1 - P.idle) - carry, coins = 0;
        while (mins > 0) {
            const r = roles[i++ % roles.length], len = (q === "well" ? r.mins[0] : (r.mins[0] + r.mins[1]) / 2) * (who === "lazy" ? 1.3 : 1) + PACE.career[who];
            const want = CR.payFor({ pay: r.pay }, rank, q), n = per[r.id] || 0;
            const paid = CR.capPay(want, work, CD.CAREER_DAY, CR.roleMult(n));
            coins += paid;                       // (earn's first-job 100 is counted once, in earn's hour 1)
            work += want; per[r.id] = n + 1; mins -= len;
        }
        carry = -mins; out.push(coins);
    }
    return { out, roles: roles.map(r => r.id) };
}

// ── 🏚️ real estate: houses 1…10, the cheapest first ──
export function rentCurve(upto = 10) {
    const prices = Object.values(RE.BASE).map(b => b.price).sort((a, b) => a - b), rows = [];
    let day = 0, cap = 0;
    for (let n = 0; n < upto; n++) { const v = prices[n % prices.length]; day += v * RE.RENT.share * RE.netShare(n); cap += v; rows.push({ n: n + 1, perDay: Math.round(day), capital: cap }); }
    return rows;
}

// ── 🏪 a player shop's orders: an hour of them (the day's first hour — the whole day's full-margin orders fit in it) ──
export function shopHour(who) {
    const O = PS.ORDERS, G = PS.GOODS, rep = { lazy: O.rep.mult[0], decent: O.rep.mult[2], excellent: O.rep.mult[O.rep.mult.length - 1] }[who];
    const profit = (units, good, mult, fee, half = 1) => (units * G[good].cost * (mult * rep - 1)) * half + fee;
    const best = kinds => kinds.reduce((a, k) => (G[k].cost > G[a].cost ? k : a));
    const jobs = [];
    const st = O.standing, sp = O.special, extra = who === "excellent" ? 1 : 0;       // (the excellent owner bought the second counter)
    for (let i = 0; i < st.perDay + extra; i++) jobs.push({ p: profit(st.n, "kugel", st.mult, st.fee), m: PACE.shop.standing });
    if (who !== "lazy") for (let i = 0; i < sp.perDay + extra; i++) jobs.push({ p: profit((sp.n[0] + sp.n[1]) / 2, "sushi", sp.mult, sp.fee), m: PACE.shop.special });
    if (who === "excellent") {
        const c = Object.values(O.catering).map(c => ({ c, p: profit((c.n[0] + c.n[1]) / 2, best(c.kinds), c.mult, c.fee) })).sort((a, b) => b.p - a.p)[0];
        jobs.push({ p: c.p, m: PACE.shop.catering });
        for (let i = 0; i < 2; i++) jobs.push({ p: profit(st.n, "kugel", st.mult, st.fee, 0.5), m: PACE.shop.standing });   // past the count: ½ the margin
    }
    let mins = PACE.shop.load, raw = 0;
    for (const j of jobs) { if (mins + j.m > 60) break; mins += j.m; raw += j.p; }
    const paid = E.slope(raw, O.dayProfit, O.unit);
    return { perHour: Math.round(paid), raw: Math.round(raw), mins: Math.round(mins), capital: PS.LEASE.deposit + PS.LEASE.perDay + (who === "excellent" ? O.upgrades.counter.cost : 0) };
}

// ── 🔐 safes · 🦹 heist · 🚔 crime ──
export function safesHour(who, hours = 1) {
    const cash = who === "excellent" ? SD.SAFE.cash.max : who === "decent" ? (SD.SAFE.cash.min + SD.SAFE.cash.max) / 2 : SD.SAFE.cash.min;
    let raw = 0, n = 0; const out = [];
    for (let h = 0; h < hours; h++) { let c = 0; for (let k = 0; k < Math.floor(60 / PACE.safe[who]); k++) { const r = SD.takeOf(cash, n++, raw); raw = r.raw; c += r.take; } out.push(c); }
    return out;
}
export function foilsHour(who, hours = 1) {
    const every = (HD.TUNE.robbery.every[0] + HD.TUNE.robbery.every[1]) / 2, per = Math.floor(3600 / every * PLAYER[who].catch);
    const top = { lazy: HD.PAY.foil[0], decent: HD.PAY.foil[1], excellent: HD.PAY.foil[1] + HD.PAY.foilClean + HD.PAY.tackle }[who];
    let n = 0; const out = [];
    for (let h = 0; h < hours; h++) { let c = 0; for (let k = 0; k < per; k++) c += Math.max(1, Math.round(top * HD.thinOf(n++, HD.TUNE.robbery.footDay))); out.push(c); }
    return { out, per };
}
const CRIME_KINDS = ["jaywalk", "park", "porch", "tags", "herring", "air"];
export function crimeHour(who) {
    const share = { lazy: 0.5, decent: 1, excellent: 1.5 }[who], kinds = who === "lazy" ? CRIME_KINDS.slice(0, 3) : CRIME_KINDS;
    let c = 0, mins = 0;
    for (const k of kinds) { const cap = CM.PAY[k].perDay; c += CM.dayCurve(cap * share, cap); mins += PACE.crime; }
    return { perHour: Math.round(c), mins };
}
export function crimeFloors() {
    // (a unit of a kind ≈ 30 s at the fastest; past a day's cap … the floor, as earnlimits measures it)
    return CRIME_KINDS.map(k => { const cap = CM.PAY[k].perDay, u = Math.max(1, cap / 6), step = CM.dayCurve(cap * 40 + u, cap) - CM.dayCurve(cap * 40, cap); return { line: `crime › ${k}`, each: +step.toFixed(2), perHour: Math.round(step * 120) }; });
}

// ── 🧰 SIDE JOBS (ci/paywell): everything else that pays for a few minutes of her time — one go, a DECENT player, the walk there
//    included. The pay is the game's; `mins` is how long a go takes (its own timers + the way there: a benchmark assumption;
//    the hustle, Fixer and Parking ones were PLAYED with the game's clock on, 2026-12-23: 3d/docs/next/ci-paywell.md › On the clock).
//    `tag`: "honest" (held to the honest band below) · "drive" (a skilled run against a clock, no thinning: printed, not held) ·
//    "crooked" (a visible risk) · "wager".
const mid = b => (b[0] + b[1]) / 2, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
export function sideJobs() {
    const cab = HTUNE.cabFares || 3, out = [];
    const add = (group, line, pay, mins, tag, note) => out.push({ group, line, pay: Math.round(pay), mins, perHour: Math.round(pay * 60 / mins), tag, note });
    add("hustle", `a cab shift, ${cab} fares`, cab * (mid(HUSTLE.fare) + 12 * HUSTLE.secTip) + HUSTLE.streak * (cab - 1) * cab / 4, 3, "drive", "late = no fare");
    add("hustle", "a hot delivery", mid(HUSTLE.delivery) * 0.85 + 8 * HUSTLE.deliveryTip, 0.9, "drive", "cold or spilled = nothing");
    add("hustle", "the getaway drive", (mid(HUSTLE.getaway) * (1 - HUSTLE.bagLost) + 2 * HUSTLE.heatBonus) * 0.7, 2.2, "drive", "busted (3 in 10) = nothing");
    add("underworld", "the Fixer's package", mid(FIXER.package) * 0.8, 1.1, "crooked", "heat; busted = nothing");
    add("underworld", "the Fixer's wheelman run", (mid(FIXER.wheelman) + 2 * FIXER.wheelStar) * 0.7, 1.7, "crooked", "two stars on her tail; busted = nothing");
    add("underworld", "lose the Fixer's tail", (mid(FIXER.tail) + 15) * 0.8, 1.3, "crooked", "heat; late = nothing");
    add("underworld", "sell Velvel a borrowed car", mid([UWS.mechanic.buy.sedan, UWS.mechanic.buy.truck]) * (1 - UWS.mechanic.report * 0.3), 6, "crooked", `a neighbor calls it in ${UWS.mechanic.report * 100} %`);
    add("streets", "Shmuel's chop shop", avg(Object.values(CHOP_PAY)) * 0.75, 5, "crooked", "a borrowed car, cops");
    { const L = 4; let c = 0, m = 1; for (let n = 1; n <= L; n++) { c += levelPay(n, 2); m += 0.55; } add("parking", `the Parking Challenge, levels 1–${L}`, c, m, "drive", "hearts; a scratch costs a star"); }
    add("parking", "Uncle Refael's trade-ins (one car)", REFAEL.pay[1], 2, "honest", "a scratch = less");
    add("airport", "a taxi run from JFK", JFK.taxi, 4, "honest", "a crash = less");
    add("rides", "the school bus / the B6 (a stop, 3 riders)", 3 * BUS.fare + BUS.stop, 0.6, "honest", "a borrowed bus");
    add("rides", "the ice cream truck (a stop, 4 cones)", 4 * CONE, 0.6, "honest", "none");
    add("homes", "neighbors' favors (one, on average)", avg(["mail", "dish", "groceries", "glasses", "babysit"].map(k => FAVORS[k].pay)), 2, "honest", `full up to ${FAVOR_CAP} a day, then small change`);
    add("purpose", "the lost tour in Jerusalem", mid(TOURJOB.pay), 4.5, "honest", "lose them = nothing");
    add("ilstreet", "a falafel shift in Jerusalem", (FFR.honestShift("careful") + FFR.honestShift("careless")) / 2, FFS.mins, "honest", "an order handed back comes out of it");
    add("ilstreet", "a shift at her own falafel stand", (FFR.ownRun("careful") + FFR.ownRun("careless")) / 2, FFO.mins, "honest", `the stand is ${FFO.third}; leftovers, the pitch, the inspector`);
    add("earn", "a photo for the paper", mid(E.PHOTO.pay), 3, "honest", "none");
    add("earn", "a family errand", mid(E.FAMILY.pay), 4, "honest", "none");
    add("earn", "the wedding valet (one car)", E.VALET.pay, 1.1, "honest", "driving off with it is theft");
    add("cinema", "a shift at the Dent", CINEMA.want * 0.75, 1.8, "honest", "a queue that walks out");
    add("comedy", "open mic at the Potato Cellar", MIC.base + MIC.k * 0.65, 2.2, "honest", "die = nothing");
    for (const id of ["corner", "row", "lead"]) { const g = STAGE.find(x => x.id === id); add("broadway", g.name.toLowerCase(), g.pay * 0.82, id === "corner" ? 1.3 : 2, "honest", "a flop pays a third"); }
    add("partners", "a dare / a flag & grab, her half", (PARTNER.dare.pot + PARTNER.grab.pot) / 4, 1.5, "honest", "needs a friend");
    add("crime", "tell on the cups man / the watch man", mid([CM.PAY.monte.report, CM.PAY.watch.report]), 1.8, "honest", "he remembers");
    add("crime", "bring a stolen parcel home", CM.PAY.porch.back, 2.2, "honest", "a tackle");
    add("crime", "a shopping-cart joyride", Math.min(CM.PAY.cart.maxRide, CM.PAY.cart.base + 110 * CM.PAY.cart.perM + 2 * CM.PAY.cart.perScatter), 1.8, "crooked", "a cop's look, then a chase");
    return out;
}

// ── 🏆 THE BEST MIXED PLAYER: `hours` played hours in one real day, every minute on the best thing left — the excellent route
//    (5 machines + the cart, its minutes an hour), earn's best jobs as they thin, the career's shifts, and (after) a careful
//    crook's week of jobs, one bank job a week (the bank remembers), each with its days of lying low. → coins a played hour
//    regulars: true = old friends (features/regulars) tip her 40 % on a job of their kind, each as often as they need something
const REG_KIND = { delivery: "box", valet: "valet", shift: "shift", ride: "ride" };
export function mixedDay(crooked, route, hours = 1, regulars = false) {
    const P = PLAYER.excellent, st = { n: {} };
    let mins = 60 * hours - route.min * hours, coins = route.coins * hours;
    const crook = (crooked || []).slice(), left = Object.values(REGULARS).map(p => ({ kinds: p.kinds, n: Math.ceil(hours * 3600 / REG.TUNE.cousin) }));
    while (mins > 0) {
        let best = null;
        for (const k of P.kinds) { const m = PACE.earn[k], pay = Math.max(1, Math.round(band(JOBS[k].pay, 1) * multOf(k, st))); if (!best || pay / m > best.pay / best.m) best = { k, m, pay }; }
        for (const c of crook) if (c.perDay > 0 && c.coins / c.mins > best.pay / best.m) best = { c, m: c.mins * c.perDay, pay: c.coins * c.perDay };
        const f = Math.min(1, mins / best.m), friend = regulars && best.k ? left.find(p => p.n > 0 && p.kinds.includes(REG_KIND[best.k])) : null; coins += best.pay * f; mins -= best.m;
        if (friend) { friend.n--; coins += best.pay * f * REG.TUNE.tip[3]; }
        if (best.c) crook.splice(crook.indexOf(best.c), 1); else st.n[best.k] = (st.n[best.k] || 0) + 1;
    }
    return coins / hours;
}

// ── the whole table ──
let ROUTE = null, TRADE = null;
function sims() {
    if (!ROUTE) ROUTE = routeSim();
    if (!TRADE) {
        const T = require("./tests3d/traderules.js");
        TRADE = T.load().then(M => ({
            trips: [1, 2, 3, 4].map(trips => T.sim(M, { mode: "honest", trips })),
            bags: [1, 2, 3, 4, 5, 6].map(bags => T.sim(M, { mode: "honest", trips: 1, bags })),
            jet: [1, 2, 3, 4].map(trips => T.sim(M, { mode: "jet", trips })),
            green: T.sim(M, { mode: "green", trips: 2 }),
            fare: M.A.FARE,
        }));
    }
    return TRADE.then(trade => ({ route: ROUTE, trade }));
}

/** One run at a SLOPE: { rows, curves, floors, bar } — rows are { group, line, who, perHour, capital, mins, risk, src }. */
export async function bench({ keep = E.SLOPE.keep, floor = E.SLOPE.floor, dayHours = 1 } = {}) {
    const { route: R, trade: T } = await sims();
    return withSlope(keep, floor, () => {
        const rows = [], curves = [], floors = [], crooked = [];
        const row = (group, line, who, perHour, capital, mins, risk, src) => rows.push({ group, line, who, perHour: Math.round(perHour), capital: Math.round(capital || 0), mins: Math.round(mins), risk, src });
        // earn
        const ED = {};
        for (const w of WHO) {
            ED[w] = earnDay(w, 4);
            row("earn", "an hour of jobs · hour 1 (the first job 100)", w, ED[w][0], 0, 60 * (1 - PLAYER[w].idle), "none (late = no pay)", "import");
            row("earn", "an hour of jobs · hour 2", w, ED[w][1], 0, 60 * (1 - PLAYER[w].idle), "none", "import");
            row("earn", "an hour of jobs · hour 4", w, ED[w][3], 0, 60 * (1 - PLAYER[w].idle), "none", "import");
        }
        const grind = earnDay("excellent", GRIND_H);
        row("earn", `a grinder's day: ${GRIND_H} h, an hour on average (last hour ${grind[GRIND_H - 1]})`, "excellent", grind.reduce((a, b) => a + b, 0) / GRIND_H, 0, 60, "none", "import");
        curves.push({ name: "earn › a grinder's day, cumulative by hour", tot: cum(grind) });
        floors.push(...earnFloors());
        // careers
        for (let rank = 1; rank <= 5; rank++) for (const w of WHO) {
            const d = careerDay(w, rank, 1);
            row("careers", `rank ${rank} (${d.roles.join(" + ")}) · hour 1`, w, d.out[0], 0, 60 * (1 - PLAYER[w].idle), "strikes / a fine if she's bent; honest: none", "import");
        }
        const cg = careerDay("excellent", 5, GRIND_H);
        row("careers", `rank 5, a grinder's day: ${GRIND_H} h, an hour on average (last hour ${cg.out[GRIND_H - 1]})`, "excellent", cg.out.reduce((a, b) => a + b, 0) / GRIND_H, 0, 60, "none", "import");
        curves.push({ name: "careers › rank 5 grinder's day, cumulative by hour", tot: cum(cg.out) });
        const topBand = Math.max(...ROLE_LIST.map(r => r.pay[4][1])), fast = Math.min(...ROLE_LIST.map(r => r.mins[0]));
        floors.push({ line: "careers › a top shift at the floor", each: Math.round(topBand * CD.PAYROLL.floor), perHour: Math.round(topBand * CD.PAYROLL.floor * 60 / fast) });
        // real estate
        const rc = rentCurve(10);
        for (const r of rc) row("realestate", `${r.n} house${r.n > 1 ? "s" : ""} (cheapest first) — ${r.perDay} a played day`, "any", r.perDay / dayHours, r.capital, PACE.mailbox / dayHours, `vacancy ${RE.RENT.vacancy * 100} %, the mortgage's foreclosure, a bigger target`, "import");
        curves.push({ name: "realestate › houses 1…60 (no limit), a played day", tot: rentCurve(60).map(r => r.perDay) });
        // the route (its own sim)
        row("route", R.ops.lazy.who, "lazy", R.ops.lazy.perHour, R.ops.lazy.capital, R.ops.lazy.workMin / (R.ops.lazy.days * 0.5), "jams, theft from a machine, Shloimy undercuts", "sim:route-sim");
        for (const k of ["decent", "excellent"]) R.tables[k].forEach(r => row("route", `${k}: ${r.N} machine${r.N > 1 ? "s" : ""}`, k, r.perHour, r.capital, r.minPerHour, "jams, theft, rivals", "sim:route-sim"));
        R.helped.excellent.forEach(r => row("route", `excellent + the helper: ${r.N} machines (he skims ${r.skimmed})`, "excellent", r.perHour, r.capital, r.herMinPerHour, "the helper skims / quits", "sim:route-sim"));
        for (const k of WHO) { const c = R.carts[k]; row("route", `🌭 the cart (${c.town}, serves ${Math.round(c.skill * 100)} %)`, k, c.perHour, 0, c.minPerHour, "a slow line", "sim:route-sim"); }
        row("route", "excellent 5 machines + the Gelt Street cart", "excellent", R.all.perHour, R.ops.excellent.capital, R.all.minPerHour, "jams, theft, rivals", "sim:route-sim");
        for (const k of ["decent", "excellent"]) curves.push({ name: `route › ${k} 1…12 machines, a played hour`, tot: R.tables[k].map(r => r.perHour) });
        curves.push({ name: "route › excellent + helper 1…12 machines", tot: R.helped.excellent.map(r => r.perHour) });
        // trade (its own sim)
        const jetCap = Math.round(JET.buy * JET.broker);
        T.bags.forEach((r, i) => row("trade", `suitcase, 1 trip a played day, ${i + 1} bag${i ? "s" : ""}`, i === 0 ? "lazy" : "excellent", r.perHour, r.capital, 60, "customs (red lane: duty only)", "sim:traderules"));
        T.trips.forEach((r, i) => row("trade", `suitcase, ${i + 1} trip${i ? "s" : ""} a played day`, i === 0 ? "decent" : "excellent", r.perHour, r.capital, 60, "customs (red lane: duty only)", "sim:traderules"));
        T.jet.forEach((r, i) => row("trade", `her jet (or TKA, whichever pays), ${i + 1} trip${i ? "s" : ""} a day — before the hangar's bills`, "excellent", r.perHour, r.capital + jetCap, 60, `the jet ${jetCap.toLocaleString("en-US")} + ${JET.upkeep} a played day`, "sim:traderules"));
        row("trade", "the green lane every crossing, 2 trips a day", "crooked", T.green.perHour, T.green.capital, 60, `stopped ${T.green.caught}× of ${T.green.went * 2} crossings (${T.green.fed} federal)`, "sim:traderules");
        curves.push({ name: "trade › trips 1…4 (net over 30 days)", tot: T.trips.map(r => r.net) }, { name: "trade › bags 1…6 (net)", tot: T.bags.map(r => r.net) }, { name: "trade › jet trips 1…4 (net)", tot: T.jet.map(r => r.net) });
        // the farm
        const eggs = PEN.max * PEN.kinds.chick.eggs, eggDay = Math.min(PEN.dayCap, eggs * PEN.eggPrice) + Math.max(0, eggs * PEN.eggPrice - PEN.dayCap) / PEN.eggPrice * PEN.halfPrice;
        row("farm", `her pen full of hens (${eggs} eggs a real day) — ${eggDay} a day`, "any", eggDay / dayHours, PEN.max * PEN.kinds.chick.price, PACE.farm / dayHours, "none", "import");
        // 🪟 errands at Window 4 (features/misrad): in Jerusalem, one client at a time, each played by hand (rules.js › simErrands); hour 1 of a day, and a long day's average
        for (const [w, kind] of [["lazy", "lazy"], ["decent", "decent"], ["excellent", "careful"], ["crooked", "greedy"]]) { const y = MIS.simErrands(kind, 1, MIS.die(17)); row("misrad", `errands at Window 4: ${y.n.toFixed(1)} an hour, ${Math.round(y.secs)} s each${kind === "greedy" ? ", with a potato" : ""} · hour 1`, w, y.hour, 0, y.n * y.secs / 60, kind === "greedy" ? "found out: she pays them back" : "slow = less; a wrong name = less", "sim:misrad/rules.simErrands"); }
        { const y = MIS.simErrands("careful", 8, MIS.die(17), 60); row("misrad", "errands, a grinder's day: 8 h, an hour on average", "excellent", y.hour, 0, 60, "none", "sim:misrad/rules.simErrands"); }
        // 💼 the big jobs (features/bigjobs): one when somebody needs one; a year of them by its own players (rules.js › simYear), spread over the hours she plays
        for (const [w, kind] of [["lazy", "lazy"], ["decent", "decent"], ["excellent", "careful"]]) { let q = 104729; const y = BIG.simYear(kind, 4000, () => (q = (q * 16807) % 2147483647) / 2147483647); row("bigjobs", `a big job every ${(4000 / y.jobs).toFixed(1)} played days (${Math.round(y.perJob)} a job, ${Math.round(y.minsPerJob)} min of her hands)`, w, y.perDay / dayHours, 0, y.mins / 4000 / dayHours, "a flop still pays a little", "sim:bigjobs/rules.simYear"); }
        // a player shop
        for (const w of WHO) { const s = shopHour(w); row("playershops", `orders, the keen hour (${s.raw} of margin → ${s.perHour} after the day's slope)`, w, s.perHour, s.capital, s.mins, "late = less; the lease's locks", "import"); }
        // safes, heist, crime, robbery
        for (const w of WHO) row("safes", `a safe every ${PACE.safe[w]} min, hour 1`, w, safesHour(w)[0], 0, 60, `${SD.SAFE_CHARGE} in court if caught`, "import");
        const sg = safesHour("excellent", GRIND_H);
        row("safes", `a grinder's day: ${GRIND_H} h, an hour on average (last hour ${sg[GRIND_H - 1]})`, "excellent", sg.reduce((a, b) => a + b, 0) / GRIND_H, 0, 60, `${SD.SAFE_CHARGE}`, "import");
        curves.push({ name: "safes › a grinder's day, cumulative by hour", tot: cum(sg) });
        floors.push({ line: "safes › a fat safe at the floor", each: Math.max(1, Math.round(SD.SAFE.cash.max * SD.NOTICED.floor)), perHour: Math.max(1, Math.round(SD.SAFE.cash.max * SD.NOTICED.floor)) * Math.floor(60 / PACE.safe.fastest) });
        for (const w of WHO) { const f = foilsHour(w); row("heist", `foiling robberies (she catches ${f.per} an hour) — honest`, w, f.out[0], 0, 60, "a crash, a heart", "import"); }
        const fg = foilsHour("excellent", GRIND_H);
        curves.push({ name: "heist › foils, a grinder's day, cumulative", tot: cum(fg.out) });
        floors.push({ line: "heist › a foil at the floor", each: Math.max(1, Math.round((HD.PAY.foil[1] + HD.PAY.foilClean + HD.PAY.tackle) * HD.thinOf(999, HD.TUNE.robbery.footDay))), perHour: Math.max(1, Math.round((HD.PAY.foil[1] + HD.PAY.foilClean + HD.PAY.tackle) * HD.thinOf(999, HD.TUNE.robbery.footDay))) * Math.floor(3600 / HD.TUNE.robbery.every[0]) });
        // 🏦 the bank job, priced by heist's own chase sim (heist/rules.js › simulate) for the three players
        const three = (o) => { o.honest = o.mins * ED.decent[1] / 60; crooked.push(o); };
        for (const plan of HD.PLANS) {
            const once = HR.simulate({ plan: plan.id, careers: 6000, seed: 21 }), L = {};
            for (const who of WHO3) L[who] = HR.simulate({ plan: plan.id, who, jobs: 20, careers: 1500, seed: 22 }).per;
            row("heist", `the bank job (${plan.id}), played well — one a week, a job on average`, "careful", L.careful, 0, HD.CHASE.mins, `bust ${HD.CHASE.bust[plan.stars]} at ${plan.stars}★ (less once it's cased); on file till it goes cold; busted = ${HD.HEIST.warrant}`, "sim:heist/rules.simulate");
            three({ group: "heist", job: `the bank job (${plan.id})`, size: "big", mins: HD.CHASE.mins, days: HD.CHASE.days, clean: once.maxClean, once: once.firstJob, ...L, bust: `half of what's on file + ${HD.HEIST.fine} (a lawyer brings some back) + the camp on a jail verdict`, src: "sim:heist/rules.simulate" });
        }
        // 📏 one inch a night (features/oneinch): one house, once in a save: what she saves on the deed, less the evenings he saw her
        {
            const O = OIR.three(600), c = O.careful, u = O.careful.mins;
            for (const k of ["careful", "careless", "reckless"]) row("oneinch", `Mr. Grubman's house, ${k}: ${O[k].nights} nights (once in a save)`, k === "careful" ? k : "crooked", O[k].coins, 0, O[k].mins, "he knows: no deed; seen = the court's", "sim:oneinch/rules.three");
            three({ group: "oneinch", job: "an inch a night, one house", size: "evening", mins: Math.round(u), days: Math.round(c.nights), clean: OIR.saving(9000), once: c.coins, careful: c.coins, careless: O.careless.coins, reckless: O.reckless.coins, bust: "no deed, a truce, and what the court takes", src: "sim:oneinch/rules.three" });
        }
        // 📄 an apartment on paper (features/onpaper, Tel Aviv): one building after another by its own three buyers ("greedy" = our reckless); a floor a real day at most
        {
            const O3 = Object.fromEntries(Object.entries(ONP.PLAYERS).map(([k, P]) => [k, ONP.simulate(P, { runs: 200 })])), c = O3.careful;
            for (const k of Object.keys(O3)) row("onpaper", `a flat on paper, ${k === "careful" ? "read, knocked on and sold well" : k === "careless" ? "signed and hoped for" : "an envelope a floor and a seventh one"}: a building, over ~${Math.round(O3[k].days)} visits`, k === "careful" ? k : "crooked", O3[k].per, 4000, O3[k].mins, `${Math.round(O3[k].lost * 100)} % of buildings lose coins; Kobi goes, an inspector counts`, "sim:onpaper/rules.simulate");
            three({ group: "onpaper", job: "a flat on paper", size: "evening", mins: Math.round(c.mins), days: Math.round(c.days), clean: Math.round(c.per * 1.6), once: c.once, careful: c.per, careless: O3.careless.per, reckless: O3.greedy.per, bust: "a third of what she paid back (the bank's paper: nearly all), or the seventh floor and a fine", src: "sim:onpaper/rules.simulate" });
        }
        // 🎩 running the house (features/hungry): two excused an evening, a day between · three every day · four in a row
        {
            const H3 = { careful: HGR.hostSim({ n: 2, every: 1 }), careless: HGR.hostSim({ n: 3, every: 1 }), reckless: HGR.hostSim({ n: 4, every: 0 }) }, C = HGR.HOST, p = HGR.heatOf(2), mins = 6;
            for (const k of Object.keys(H3)) row("hungry", `an evening at the house, ${k === "careful" ? "two excused, a day between" : k === "careless" ? "three, every day" : "four, one evening after another"}`, k === "careful" ? k : "crooked", H3[k], C.potatoes, mins, `the inspectors: the evening's take + ${C.fine}, a charge, page one, the house shut`, "sim:hungry/rules.hostSim");
            three({ group: "hungry", job: "an evening at the house", size: "evening", mins, days: 1, clean: C.max * C.cut - C.potatoes, once: 2 * C.cut - C.potatoes - p * (2 * C.cut + C.fine), ...H3, bust: `the take + ${C.fine}, RUNNING A HOUSE NOBODY LEAVES HUNGRY, a scandal`, src: "sim:hungry/rules.hostSim" });
        }
        for (const w of WHO) { const c = crimeHour(w); row("crime", "the small kinds to their day's cap", w, c.perHour, 0, c.mins, "heat, a ticket, court", "import"); }
        floors.push(...crimeFloors());
        // 🦹 THE CROOKED LINES (ci/crimepay, ci/paywell): each job for THREE PLAYERS (robbery/players.js) — net coins a job over a long
        // run, against the honest coins of the minutes it costs (violations › "crooked band")
        const ROBSIZE = { pocket: "small", con: "small", mug: "small", car: "small", porch: "small", sneak: "small", talk: "small", stickup: "small", breakin: "small", fraud: "small", atm: "middle", envelope: "big", truck: "big", cage: "big" };
        for (const way of Object.keys(ROBSIZE)) {
            const T = ROB.three(way, { seed: 61 });
            const charge = { pocket: RD.POCKET.charge, con: RD.CON.charge, mug: RD.MUG.charge, car: RD.CAR.charge, porch: RD.PORCH.charge, breakin: RD.BREAKIN.charge, fraud: RD.CLAIM.charge, atm: RD.ATM.charge, envelope: RD.ENVELOPE.charge, truck: RD.TRUCK.charge, cage: RD.CAGE.charge }[way] || RD.WAYS[way].charge;
            row("robbery", `${way}, played well — a job on average, ${RD.PACE[way].days} real day${RD.PACE[way].days > 1 ? "s" : ""} of lying low between`, "careful", T.careful, 0, T.mins, `best clean ${T.clean}; back to back ${Math.round(T.reckless)} a job`, "sim:robbery/rules.three");
            three({ group: "robbery", job: way, size: ROBSIZE[way], mins: T.mins, days: T.days / (RD.PACE[way].run || 1), clean: T.clean, once: T.once, careful: T.careful, careless: T.careless, reckless: T.reckless, bust: `the purse + ${Math.round(RD.HOT.restitution * 100)} % of it back + ${ROB.fineOf(charge)} in court + ${ROB.isFederal(charge) ? "the camp on a jail verdict" : "a night in the cell"}`, src: "sim:robbery/rules.three" });
        }
        // 🔦 secrets' big find: ONCE per trail (4 trails), clean — never farmable; what it costs her is time: a first thread is
        // ~1 in (rate × thread) doors she gets into (≈ a minute a door), then the trail's steps, a real day apart, ~15 min each
        {
            const doors = 1 / (SEC.TUNE.rate * SEC.TUNE.thread), steps = Math.max(...Object.values(SEC.TRAILS).map(t => t.steps.length));
            crooked.push({ group: "secrets", old: "once a trail", job: "the big find's cut", size: "big", clean: SEC.TUNE.bigCut, once: SEC.TUNE.bigCut, farm: null, mins: Math.round(doors + steps * 15), bust: "none at the end — the ring's grudge; the risk was on the way (seen → the day shut, the next link warned)", src: "import" });
        }
        // 🔬 campus' leak: getting the prototype out (seen = nothing) and Moti in the lot; careful: one every two months, reckless: every week
        {
            const go = 1 - LAB.LEAK.caughtRisk * 0.7, sim = (sales, gapDays, players) => LAB.simulate({ sales, gapDays, players, rng: ROB.rng(81) }) * go;
            three({ group: "campus", job: "the leak (Moti)", size: "big", mins: 45, days: 56, clean: LAB.LEAK.base, once: LAB.ev(0) * go, careful: sim(12, 56, 1500), careless: sim(24, 14, 1500), reckless: sim(52, 7, 800), bust: `a trace: ${LAB.LEAK.clawback}× the pay back + ${LAB.LEAK.fine} + a warrant`, src: "sim:campus/labrules.simulate" });
        }
        // 🥛 The Milk run in Israel (features/rental, roadmap 110): Kilometer 101 → the city in the rental, by its own players (rules.js › PLAYERS)
        for (const w of ["lazy", "decent", "excellent", "greedy"]) { const H = RENTAL.hours(w, 2); H.forEach((c, i) => row("israel", `the Milk run, ${RENTAL.PLAYERS[w].crates} crate${RENTAL.PLAYERS[w].crates > 1 ? "s" : ""} at a time · hour ${i + 1}`, w, c, RENTAL.RENT.price + RENTAL.RENT.deposit + RENTAL.PLAYERS[w].crates * RENTAL.MILK.crate, 60, "bags burst, milk warms, the city has had enough", "sim:rental/rules.hours")); }
        // 🙌 many hands (roadmap 120; hands/rules.js › share): EVERY moment there is in one town in an hour (two each ten minutes), the first hour of a day and the eighth. The same each, alone or six of them, on one phone or two
        { const h = (a, n) => Array.from({ length: n }, (_, i) => HND.share(a + i)).reduce((x, y) => x + y, 0); row("hands", "every moment that needs hands · hour 1", "excellent", h(0, 12), 0, 14, "none", "sim:hands/rules.share"); row("hands", "every moment that needs hands · hour 8", "excellent", h(84, 12), 0, 14, "none", "sim:hands/rules.share");
            curves.push({ name: "hands › moments in a day", tot: [1, 2, 4, 8, 12, 24, 48].map(n => h(0, n)) }); floors.push({ line: "hands › a moment at the floor", each: HND.share(999), perHour: HND.share(999) * 12 }); }
        // 🏖️ the beach chairs in Tel Aviv (roadmap 108; ilbeach/rules.js › PLAYERS, "greedy" = our reckless): an hour on the sand, setting up, the fines, the chairs his truck
        //  takes and the afternoon at Mizrahi's in it. days: she has to fly there (a trip a week); once: the first hour, her first dozen chairs bought out of it
        {
            const dice = () => { let q = 7; return () => (q = (q * 16807) % 2147483647) / 2147483647; }, of = (w, h) => ILB.simulate(w, h, dice()), L = { careful: of("careful", 400).per, careless: of("careless", 400).per, reckless: of("greedy", 400).per }, legal = of("legal", 400).per;
            row("ilbeach", "beach chairs in Tel Aviv: a dozen, reads people, the lifeguard's friend", "careful", L.careful, 0, 60, "two hats missed = chairs, a fine, an afternoon at the station", "sim:ilbeach/rules.PLAYERS"); row("ilbeach", "beach chairs in Tel Aviv: one row, with a paper from Window 4", "decent", legal, 0, 60, "none", "sim:ilbeach/rules.PLAYERS");
            row("ilbeach", "beach chairs in Tel Aviv: forty of them, whatever price", "crooked", L.reckless, 0, 60, "the birthday is too big to hide", "sim:ilbeach/rules.PLAYERS");
            const once = Array.from({ length: 200 }, (_, k) => { let q = 31 + k * 97; return ILB.simulate("careful", 1, () => (q = (q * 16807) % 2147483647) / 2147483647).per; });
            three({ group: "ilbeach", job: "beach chairs (an hour on the sand)", size: "evening", mins: 60, days: 7, clean: Math.max(...once), once: L.careful, careful: L.careful, careless: L.careless, reckless: L.reckless, bust: "a quarter of the chairs, a fine, an afternoon at the station", src: "sim:ilbeach/rules.PLAYERS" });
        }
        // 🧳 gone, and very happy (roadmap 113; vanish/rules.js › PLAYERS): each of the five clients comes once in a save, ~9 min of her hands each (an estimate, not measured); the ticket, the refunds, "for the shock" in it
        for (const [w, k] of [["excellent", "careful"], ["lazy", "careless"], ["crooked", "greedy"]]) { let q = 7, mins = 9; row("vanish", `makes five people disappear: ${k} (each once in a save)`, w, VAN.simulate(k, 4000, () => (q = (q * 16807) % 2147483647) / 2147483647) * 60 / mins, 0, mins, "the client finds out, and wants it back", "sim:vanish/rules.PLAYERS"); }
        // 😈 evil's schemes (roadmap 98): its own three players (evil/rules.js › PLAYERS — its "greedy" one is our reckless), a scheme on
        //  average over twelve in a row; and each kind once. EVIL_MINS: her own hands in one scheme — four crates / holes / couches (20–90 s
        //  each by their own timers, and the way there), ten people who come back, opening and closing it: an estimate, not a stopwatch
        {
            const EV3 = Object.fromEntries(Object.entries(EVR.PLAYERS).map(([k, p]) => [k, EVR.simulate(Object.assign({}, p, { runs: 12, careers: 150 }))]));
            for (const k of Object.keys(EV3)) row("evil", `the ${k} one, twelve schemes in a row — a scheme (~${EVIL_MINS} min of her hands)`, k === "careful" ? k : "crooked", EV3[k].per, 0, EVIL_MINS, `a bust: ${Math.round(EV3[k].bust)} from her pocket + the till`, "sim:evil/rules.PLAYERS");
            const kinds = EVR.PLAYERS.careful.kinds, once = kinds.map(kind => EVR.simulate(Object.assign({}, EVR.PLAYERS.careful, { kinds: [kind], runs: 1, careers: 120 })));
            three({ group: "evil", job: "a scheme (any kind)", size: "evening", mins: EVIL_MINS, days: 1, clean: Math.round(Math.max(...once.map(o => o.best))), once: once.reduce((x, o) => x + o.mean, 0) / once.length, careful: EV3.careful.per, careless: EV3.careless.per, reckless: EV3.greedy.per, bust: "the till, 30 % of the take back, the case", src: "sim:evil/rules.PLAYERS" });
        }
        // 🩺 Dr. Lulu (roadmap 115): an hour of faces by her own hands (drlulu/rules.js › PLAYERS), over three hours in a row; a face ≈ 45 s with the talking (measured: tests3d/drlulupace)
        {
            const DR = Object.fromEntries(Object.entries(DRL.PLAYERS).map(([k, p]) => [k, DRL.simulate(p, { hours: 3, careers: 120 })])), day = DRL.simulate(DRL.PLAYERS.careful, { hours: 8, careers: 40 }).per;
            row("drlulu", "faces out of clay, good hands, an hour", "careful", DR.careful.per, 0, 60, "none, if the doors shut when the ruler comes", "sim:drlulu/rules.PLAYERS"); row("drlulu", "…eight hours of it (the town fills up with faces)", "careful", day, 0, 60, "the same", "sim:drlulu/rules.PLAYERS"); row("drlulu", "faces, so-so hands, a second pair of eyebrows for everybody", "decent", DR.careless.per, 0, 60, "the Board, the customers", "sim:drlulu/rules.PLAYERS"); row("drlulu", "faces, watery clay, four pairs of eyebrows", "crooked", DR.greedy.per, 0, 60, `a bust: ${Math.round(DR.greedy.bust)}`, "sim:drlulu/rules.PLAYERS");
        }
        // 💤 the boss's nap (roadmap 115): an envelope a boss, three bosses, each every four real days (bossnap/rules.js › T.pay, T.mins: measured)
        row("bossnap", "a sleeping boss's meeting, done well (three bosses, each every 4 days)", "careful", NAP.T.pay.love, 3 / NAP.T.days, NAP.T.mins, "found out: nothing, and the company's name", "bossnap/rules.T.pay");
        // 💎 Karatnik's two crooked roads (roadmap 97; jewels/rules.js › crook + PLAY): the coat's glass passed as real, a piece out of his case.
        //  CROOK_MINS: the way there, the look, the counter and Velvel's shack: an estimate, not a stopwatch
        for (const [road, job, bust] of [["glass", "the coat's glass, sold as real", `the glass; a fine up to ${JWR.N.pass.max}; he remembers`], ["case", "a piece out of the jeweler's case", `the piece + ${JWR.N.lift.fine} in court (a lawyer brings some back) + his door`]]) {
            const T = JWR.three(road, { RR: ROB, RD, P3, PIECES: JWP, GOODS: JWG });
            three({ group: "jewels", job, size: "evening", mins: JWR.CROOK_MINS, days: JWR.PLAY.careful.wait, clean: T.clean, once: T.once, careful: T.careful, careless: T.careless, reckless: T.reckless, bust, src: "sim:jewels/rules.crook" });
        }
        // 🪣 the gallery's crooked side (its own three players: gallery/rules.js › PLAYERS, "greedy" = our reckless), twenty in a row; its sums take
        //  HONEST off for her minutes — given back here, the table counts the minutes itself
        {
            const dice = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, G = GAL.PLAYERS, per15 = GAL.HONEST * 60 / ED.decent[1], days = G.careful.wait * GAL.TUNE.stepMin / 60;
            const run = (f, n, P, k, back) => { const u = dice(7001 + k); let c = 0; for (let i = 0; i < 4000; i++) c += f(n, P, u); return c / 4000 + back; };
            for (const [job, f, k, clean, bust] of [["a copy passed off as real", GAL.forge, 1, GAL.noPapers(3100, 1) - GAL.copyPrice(3100), `the copy + ${GAL.CROOK.pass.fine} + court`], ["the \"stolen\" piece (Nebech Mutual)", GAL.claimRun, 1.2, GAL.claimPays(3100, 3100) + GAL.noPapers(3100, 1) - 3100, `up to ${GAL.CROOK.ins.fineMax} + court; the piece is still hers`]]) {
                const back = GAL.HONEST * k;
                three({ group: "gallery", job, size: "evening", mins: Math.round(per15 * k), days, clean: Math.round(clean), once: run(f, 1, G.careful, 1, back), careful: run(f, 20, G.careful, 2, back), careless: run(f, 20, G.careless, 3, back), reckless: run(f, 20, G.greedy, 4, back), bust, src: "sim:gallery/rules.PLAYERS" });
            }
        }
        // ✉️ other people's envelopes, past the goat (features/richcrime): careful = the hat, an easy gap, few bites
        {
            const u = (q => () => { q = (q * 16807) % 2147483647; return q / 2147483647; })(11), sim = (n, o) => { let c = 0; const T = Math.ceil(6000 / n); for (let i = 0; i < T; i++) c += RCR.simRun(n, u, o); return c / T; }, neat = [0.75, 0.2, 0.05, 0], sloppy = [0.3, 0.35, 0.25, 0.1];
            const o = { size: 1, hat: true, gap: 1200, bites: neat };
            three({ group: "richcrime", job: "the fat envelope, past the goat", size: "evening", mins: 5, days: 1 / 3, clean: RCR.runPay(1, 0) - RCD.RUN.hat, once: sim(1, o), careful: sim(12, o), careless: sim(12, { size: 1, gap: 420, bites: [0.45, 0.35, 0.15, 0.05] }), reckless: sim(12, { size: 2, gap: 90, bites: sloppy }), bust: `the pay gone + ${Math.round(RCD.RUN.fine * 100)} % of it`, src: "sim:richcrime/rules.simRun" });
        }
        // 🕶️ the computer's odd jobs (roadmap 93 d; its own long run, gigrules.js): a twenty-minute sitting, a job on average. careful: plays them
        //  well (q 0.85) and leaves the pot alone when it is thin · careless: half-hearted (0.65) · reckless: any job, any price, badly (0.4)
        {
            const sit = o => { const r = GIG.simulate(Object.assign({ blank: gigBlank, n: 800, mins: 20 }, o)); return r.mean / Math.max(1e-9, r.jobs); }, careful = sit({ q: 0.85 });
            three({ group: "computer", job: "an odd job for the Fixer", size: "small", mins: GIG.GT.mins, days: 1 / 25, clean: Math.max(...GIG.GIGS.map(x => x.win - x.stake)), once: sit({ q: 0.85, mins: 2 }), careful, careless: sit({ q: 0.65 }), reckless: sit({ q: 0.4, greedy: true }), bust: "the stake; every job leaves a note on her computer: the crate", src: "sim:computer/gigrules.simulate" });
        }
        // 🤖 the Nudnik (roadmap 118; its own robots, nudnikrules.js): a machine on average, the walk to it and what a policeman costs on average counted in. The machine itself (1,900) is a row of its own below: a long evening, its price spread over the LIFE of one
        {
            const mins = 1.3, a = (who, m = 60) => { const r = NUD.simulate({ who, n: 60, mins: m }); return r.perMin * mins; };
            three({ group: "nudnik", job: "a machine that talks", size: "small", mins, days: 1 / 25, clean: NUD.TARGETS.vend.base + NUD.TARGETS.vend.crumbs * NUD.TARGETS.vend.crumb, once: a("careful", 5), careful: a("careful", 240), careless: a("careless"), reckless: a("greedy"), bust: "a bill of 45 and up, a federal note, sometimes a policeman: then the machine too", src: "sim:computer/nudnikrules.simulate" });
            row("nudnik", "the same, the 1,900 for the machine counted in", "careful", a("careful", 240) - NUD.T.price / NUD.LIFE / 60 * mins, 0, mins, `the price over ${NUD.LIFE} hours of play (an assumption)`, "sim:computer/nudnikrules.simulate");
        }
        // 🏛️ fedprison's schemes (plotted inside, paid outside): each against the road she'd take without it — Sal's books a Velvel visit
        //  (~10 min a wash of 1,000 hot, a wash a week / every 3 days / one after another), Marty's tip a buy held over the news
        {
            const hot = 1000, wm = 10, stake = 5000, tm = 15, sal = {};
            [["careful", 7], ["careless", 4], ["reckless", 0]].forEach(([who, gapDays]) => { const x = FPR.simSchemes({ careers: 3000, washes: 12, gapDays, hot }).sal; sal[who] = (x.perCoin - x.velvel) * hot; });
            row("fedprison", `Sal's books: ${hot} hot at ${FPS.sal.rate * 100} not Velvel's 60, a wash a week — over Velvel, a wash`, "careful", sal.careful, 0, wm, `audit ${FPS.sal.risk * 100} % + ${FPS.sal.riskGrow * 100} % a wash, thin again in ${FPS.sal.rest} days: frozen + MONEY LAUNDERING (federal)`, "sim:fedprison/rules.simSchemes");
            three({ group: "fedprison", job: "Sal's books (over Velvel)", size: "wash", mins: 5, days: 7, clean: Math.round(hot * (FPS.sal.rate - 0.6)), once: hot * ((1 - FPS.sal.risk) * FPS.sal.rate - 0.6), ...sal, bust: "the load frozen + a federal warrant", src: "sim:fedprison/rules.simSchemes" });
            row("fedprison", `Marty's tip: a ${stake} buy on it, sold after the news — over the same trade without the tip (once a term)`, "careful", FPR.martyEdge() * stake, stake, tm, "he's wrong 1 in 4; the Commission reads the tape: INSIDER TRADING (federal)", "fedprison/rules.martyEdge");
            const once = FPC.simCarpet({ careers: 6000 }), L = {};
            for (const who of WHO3) L[who] = FPC.simCarpet({ careers: 1500, jobs: 6, who }).per;
            row("fedprison", "the carpet job, the whole plan played well — a job on average, six of them", "careful", L.careful, 0, 60, `best clean ${once.maxClean}; the cage's fine + the camp`, "sim:fedprison/carpetrules.simCarpet");
            three({ group: "fedprison", job: "the carpet job", size: "big", mins: 60, days: 45, clean: once.maxClean, once: once.firstJob, ...L, bust: `the cage's fine ${ROB.fineOf(RD.CAGE.charge)} + the camp on a jail verdict (+ ${ROB.fineOf("IMPERSONATING A CARPET INSPECTOR (FORGED BADGE)")} for the badge)`, src: "sim:fedprison/carpetrules.simCarpet" });
        }
        // scandal: a piece of dirt takes PAY.findHours to find; what she does with it (scandal/rules.js › ev + simulate)
        {
            const mins = B0.findHours * 60, per = 60 / mins, seeded = x => () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
            const run = (f, k) => SCR.simulate(f, 20000, seeded(0x5ca9 + k)).perFind;
            const honest = run(d => (d.solid ? "tip" : "keep"), 1), careful = run((d, u) => (u.hush < 1 && d.size >= 2 ? "hush" : d.solid ? "tip" : "keep"), 2);
            const careless = run((d, u) => (u.hush + u.rival < 4 ? (d.size >= 2 ? "hush" : "rival") : "keep"), 3), reckless = run(() => "hush", 4);
            row("scandal", "dirt: tip Yenta what has a paper, keep the rumors — honest", "decent", honest * per, 0, 60, "none (a rumor sent in = libel)", "sim:scandal/rules.simulate");
            row("scandal", "one hush a month, the rest to the paper", "careful", careful * per, 0, 60, "1 in 4: the take × bust + EXTORTION in court + her name in the paper", "sim:scandal/rules.simulate");
            row("scandal", `hush money on every find — ${Math.round(reckless)} a find`, "crooked", reckless * per, 0, 60, "the odds grow with use; loses", "sim:scandal/rules.simulate");
            const big = { who: "marxdani", size: 3, solid: true };
            three({ group: "scandal", job: "hush money, once a month", size: "big", mins, days: 30, clean: SCR.feeOf("hush", big), once: SCR.ev("hush", { who: "ostrow", size: 2, solid: true }), careful, careless, reckless, bust: `the fee × ${B0.hush.bust} + EXTORTION`, src: "sim:scandal/rules.simulate" });
        }
        // careers › graft (the mayor's desk, Mendel Brick): paid through careers' payroll; found = the traceable part back + the
        // auditor's fine (graft.js › HEAT.fine). A take is a ~3 min chat at her desk.
        {
            const rng = (x => () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; })(0x6a7f), each = Object.values(GRF.TAKES).reduce((a, x) => a + x.pay, 0) / Object.keys(GRF.TAKES).length;
            const term = greed => { let net = 0, taken = 0; const N = 6000; for (let i = 0; i < N; i++) { const r = GRF.simulate(28, greed, rng); net += r.net; taken += r.taken; } return { net: net / N, per: net / Math.max(1, taken / each) }; };
            const careful = term(0.2), careless = term(0.5), greedy = term(1);
            row("careers", `graft: a take now and then (1 played day in 5), a term of 28 days — ${Math.round(careful.net)} kept a term; a take`, "careful", careful.per, 0, 3, `found = the traceable part back + ${GRF.HEAT.fine}; two finds = out of office`, "sim:careers/graft.simulate");
            three({ group: "careers", job: "graft (a take at her desk)", size: "small", mins: 3, days: 5, clean: Math.max(...Object.values(GRF.TAKES).map(x => x.pay)), once: each * (1 - 0.08) - 0.08 * GRF.HEAT.fine, careful: careful.per, careless: careless.per, reckless: greedy.per, bust: `the traceable part back + ${GRF.HEAT.fine}; twice = out of office`, src: "sim:careers/graft.simulate" });
        }
        // 🧆 the falafel war's side business (ilstreet/rules.js › sideRun): secrets carried between the brothers, one job on average
        { const L = Object.fromEntries([["careful", "careful"], ["careless", "careless"], ["reckless", "greedy"]].map(([k, w]) => [k, FFR.sideRun(w, ED.decent[1]).perJob])), once = FFX.spy - FFR.foundChance(0) * (FFX.spy + FFX.sorry + FFX.mendMins * ED.decent[1] / 60);
            row("ilstreet", "secrets between the falafel brothers, one and then two honest shifts; a secret", "careful", L.careful, 0, 1.2, "comes out = every coin of it back + flowers for their mother", "sim:ilstreet/rules.sideRun");
            three({ group: "ilstreet", job: "the falafel brothers' secrets", size: "small", mins: 1.2, days: 1, clean: FFX.spy, once, ...L, bust: "all she made on the side back, banned till it's mended", src: "sim:ilstreet/rules.sideRun" }); }
        // 🚀 SCHLEP-X (features/space/ways): the job alone by rank, a seat and a rocket (sinks), and a flight in somebody else's suit with things sewn in it
        for (const w of WHO) for (const rk of [1, 3, 5]) { const len = SPD.SHIFT.mins.reduce((a, b) => a + b) / 2 * (w === "lazy" ? 1.3 : 1) + PACE.career[w], [lo, hi] = SPD.PAY[rk - 1]; row("space", `the job, rank ${rk} (${SPD.RANKS[rk - 1]})`, w, (w === "excellent" ? hi : w === "decent" ? (lo + hi) / 2 : lo) * 60 * (1 - PLAYER[w].idle) / len, 0, 60, "none; overtime thins (careers' payroll)", "import"); }
        row("space", `a seat, bought (${SPR.seatPrice(0).toLocaleString("en-US")} with a straight face, ${SPR.seatPrice(5).toLocaleString("en-US")} without)`, "any", 0, SPR.seatPrice(0), SPD.MINS.flight, "a sink", "import");
        row("space", `a rocket of her own: a played year, a launch a week (${SPR.ownCost(364, 52).toLocaleString("en-US")})`, "any", 0, SPD.OWN.price, SPD.MINS.flight, "a sink: THE BILLS", "import");
        curves.push({ name: "space › things sewn into the suit, 1…9 (all of them through)", tot: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => SPR.parcels(n)) });
        curves.push({ name: "space › one more crew flight a day, 1…8 (captain, well)", tot: cum([1, 2, 3, 4, 5, 6, 7, 8].map((n, i, a) => CR.capPay(SPR.flightPay(5, 1), SPR.flightPay(5, 1) * i, CD.CAREER_DAY, CR.roleMult(i)))) });
        { const T = SPR.three({ runs: 800 }); three({ group: "space", job: "a stranger's suit, things sewn in", size: "evening", mins: SPD.MINS.crook, days: 1 / 2, clean: T.clean, once: T.once, careful: T.careful.per, careless: T.careless.per, reckless: T.greedy.per, bust: `the things gone, Zanvil, a charge, about ${SPD.CROOK.fine} all in all`, src: "sim:space/ways/rules.simulate" }); }
        // 🌙 the moon (features/space/moon): a captain's day out there, her own rocket with a second one on its side (a sink), and going as cheese
        for (const w of WHO) { const g = w === "excellent" ? 1 : w === "decent" ? 0.67 : 0, len = MOON.MIN.flight * (w === "lazy" ? 1.3 : 1) + PACE.career[w], [lo, hi] = SPD.PAY[4]; row("space", "the moon, a captain's day", w, ((w === "excellent" ? hi : w === "decent" ? (lo + hi) / 2 : lo) + MOON.extra(g)) * 60 * (1 - PLAYER[w].idle) / len, 0, MOON.MIN.flight, "none; overtime thins (careers' payroll)", "import"); }
        row("space", `the moon with her own rocket (fuel and a second one: ${MOON.FAR.toLocaleString("en-US")})`, "any", 0, MOON.FAR, MOON.MIN.flight, "a sink", "import"); curves.push({ name: "space › things that were on the moon, 1…9 (all of them through)", tot: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => MOON.moonParcels(n)) });
        { const T = MOON.three({ runs: 800 }); three({ group: "space", job: "to the moon as cheese, things sewn in", size: "evening", mins: MOON.MIN.crook, days: 1 / 2, clean: T.clean, once: T.once, careful: T.careful.per, careless: T.careless.per, reckless: T.greedy.per, bust: `the things gone, Zanvil, a charge, about ${SPD.CROOK.fine} all in all`, src: "sim:space/moon/there-data.simulate" }); }
        ownRows(row);      // 🏚️ what she owns, worked by her own hands (roadmap 105)
        // 🧰 the side jobs + 🏆 the best mixed player (before = the careful crook's jobs weren't worth her minutes)
        const side = sideJobs();
        for (const j of side) row(j.group, `${j.line}: ${j.pay} a go (~${j.mins} min)`, "side", j.perHour, 0, 60, j.note, "import");
        const crookWeek = crooked.filter(c => !c.old && c.careful > 0 && !/envelope|atm|^truck/.test(c.job) && !/classic|quiet/.test(c.job) && c.size !== "wash" && c.group !== "careers").map(c => ({ coins: c.careful, mins: c.mins, perDay: 1 / c.days }));
        { const t = crooked.find(c => c.job === "truck"); if (t) crookWeek.push({ coins: t.careful, mins: t.mins, perDay: 1 / t.days }); }
        const rt = { coins: R.all.perHour, min: R.all.minPerHour };
        const mixed = [1, 2, 4].map(h => ({ hours: h, honest: Math.round(mixedDay([], rt, h)), crook: Math.round(mixedDay(crookWeek, rt, h)), own: Math.round(mixedDay([...crookWeek, ...ownMixed(h)], rt, h)), ...(() => { let q = 104729; const y = BIG.simYear("careful", 4000, () => (q = (q * 16807) % 2147483647) / 2147483647), big = { coins: y.perJob, mins: y.minsPerJob, perDay: y.jobs / 4000 }; return { big: Math.round(mixedDay(crookWeek.concat([big]), rt, h)), reg: Math.round(mixedDay(crookWeek.concat([big]), rt, h, true)), all: Math.round(mixedDay([...crookWeek, big, ...ownMixed(h)], rt, h, true)) }; })() }));
        // the bar: earn's DECENT honest hour (hour 2 — no one-offs)
        const bar = ED.decent[1];
        return { rows, curves, floors, crooked, side, mixed, insurance: insuranceYears(), bar, earnDecent: ED.decent, slope: { keep, floor }, dayHours };
    });
}
const cum = a => a.reduce((o, x) => (o.push((o.length ? o[o.length - 1] : 0) + x), o), []);

/** Played hours to each Gelt Street home for the best honest lines (their capital paid first). */
export function homes(B) {
    const pick = (g, re) => B.rows.filter(r => r.group === g && re.test(r.line)).sort((a, b) => b.perHour - a.perHour)[0];
    const lines = [pick("earn", /grinder/), pick("careers", /grinder/), pick("route", /\+ the Gelt Street cart/), pick("route", /excellent: 12/), pick("trade", /suitcase, 1 trip/), pick("trade", /jet.*1 trip/), pick("realestate", /^10 houses/), pick("playershops", /keen/)].filter(Boolean);
    return lines.map(r => ({ line: `${r.group} › ${r.line}`, perHour: r.perHour, capital: r.capital, hours: ORDER.map(id => ({ id, price: RES[id].price, h: Math.round((RES[id].price + r.capital) / Math.max(1, r.perHour)) })) }));
}

// ── ☂️ insurance: a year of it, by how she drives and what she has (roadmap 112) ──
export function insuranceYears(years = 200) {
    const mean = f => { const o = {}; for (let s = 1; s <= years; s++) for (const [k, v] of Object.entries(f(s))) o[k] = (o[k] || 0) + v / years; for (const k in o) o[k] = Math.round(o[k]); return o; }, out = [];
    for (const [who, prices] of [["clean", [0]], ["usual", [600]], ["wild", [2500, 900]]]) { const y = h => mean(s => INS.carYear(who, h, { seed: s * 77 + 5, prices })), a = y("insured"), n = y("none"), f = y("fake"); out.push({ line: `car, a ${who} driver`, premiums: a.premiums, paid: a.paid, costs: [a.premiums - a.paid + a.loss, n.loss + n.tickets + n.others, f.loss + f.tickets + f.others] }); }
    for (const [line, k, b, p, cost] of [["a home of 20,000", "home", INS.base.home([20000]), 0.35, 240], ["the ship of 240,000", "ship", INS.base.ship(240000), 0.4, 900]]) { const r = mean(s => INS.thingYear(k, b, p, cost, { seed: s })); out.push({ line, premiums: r.premiums, paid: r.paid, costs: [r.premiums - r.paid + r.loss, r.loss] }); }
    return out;
}

// ── the rules (scripts/tests3d/moneybench.js runs these) ──
export function violations(B) {
    const v = [];
    for (const r of B.rows) if (r.who === "lazy" && r.group !== "earn" && r.perHour > B.bar) v.push({ rule: "lazy > earn decent", line: `${r.group} › ${r.line}`, n: r.perHour, bar: B.bar });
    for (const c of B.curves) c.tot.forEach((x, i) => { if (i && x < c.tot[i - 1]) v.push({ rule: "total(n+1) < total(n)", line: c.name, n: x, bar: c.tot[i - 1], at: i + 1 }); });
    for (const f of B.floors) if (f.perHour > B.bar) v.push({ rule: "floor at the fastest pace > earn decent", line: f.line, n: f.perHour, bar: B.bar });
    for (const c of B.crooked || []) for (const why of crookedBand(c, B.bar)) v.push({ rule: "crooked band", line: `${c.group} › ${c.job} (${c.size})`, n: why, bar: B.bar });
    // 🙂 NOTHING HONEST FEELS LIKE A PUNISHMENT (ci/paywell): what a decent player does by hand pays, for its own minutes, near an
    // ordinary honest hour: a side job ≥ 0.85 of it; her own business (the first machines, a shop's orders, the
    // pen: it grows) and the open mic (paid in being known too, and broadwayrules / comedy hold a perfect hour of it under an honest one) ≥ half
    for (const j of B.side || []) if (j.tag === "honest" && j.perHour < (j.group === "comedy" ? 0.5 : 0.85) * B.bar) v.push({ rule: "honest but thin", line: `${j.group} › ${j.line}`, n: j.perHour, bar: B.bar });
    for (const r of B.rows) if (/^(route|playershops|farm)$/.test(r.group) && /^(decent|any)$/.test(r.who) && r.mins > 0 && r.perHour * 60 / r.mins < 0.5 * B.bar) v.push({ rule: "honest but thin", line: `${r.group} › ${r.line}`, n: Math.round(r.perHour * 60 / r.mins), bar: B.bar });
    for (const m of B.mixed || []) if (m.reg > m.crook * 1.15) v.push({ rule: "the big jobs + the regulars raise the best mixed player by more than 15 %", line: `${m.hours} h a day`, n: m.reg, bar: m.crook });
    for (const m of B.mixed || []) if (m.crook > m.honest * (1 + MIXED_RISE)) v.push({ rule: "the best mixed player rises more than a third", line: `${m.hours} h a day`, n: m.crook, bar: m.honest });
    for (const m of B.mixed || []) if (m.all > m.crook * 1.25) v.push({ rule: "the big jobs, the regulars and what she owns together raise the best mixed player by more than a quarter", line: `${m.hours} h a day`, n: m.all, bar: m.crook });
    for (const m of B.mixed || []) if (m.own > m.crook * (1 + OWN_RISE)) v.push({ rule: "what she owns lifts the best mixed player by more than ~15 %", line: `${m.hours} h a day`, n: m.own, bar: m.crook });
    for (const y of B.insurance || []) if (y.paid >= y.premiums) v.push({ rule: "insurance pays more than it costs", line: y.line, n: y.paid, bar: y.premiums });
    return v;
}
/** A crooked line against the honest coins of its minutes (ci/paywell — THE THREE PLAYERS): → why it is out of its band ([] = in).
 *    careful   once AND over a long run: clearly ahead (≥ 1.1 × the honest coins of its minutes), never a wage on its own (≤ 3 bars)
 *    careless  about even or behind (≤ 1.1 × honest, no worse than losing twice that)
 *    reckless  loses
 *  Sizes (evening, wash: not held to one): small — a clean take under a third of the bar · middle ≤ 1.2 bars · big 1.8–4 bars. `old` (another session's feature, or a
 *  thing that happens once): the first rule only — it pays when it's done once, and it isn't an income. */
export function crookedBand(c, bar) {
    const out = [], n = x => Math.round(x);
    if (c.size === "small" && c.clean >= bar / 3) out.push(`a small job's best clean ${c.clean} ≥ bar/3`);
    if (c.size === "middle" && c.clean > bar * 1.2) out.push(`a middle job's best clean ${c.clean} > 1.2 bars`);
    if (c.size === "big" && (c.clean < 1.8 * bar || c.clean > 4 * bar)) out.push(`a big job's best clean ${c.clean} not 1.8–4 bars`);
    if (c.old) { if (!(c.once > 0)) out.push(`once pays ${c.once}`); if (c.farm != null && !(c.farm < 0)) out.push(`farming it ${c.farm} ≥ 0`); return out; }
    const h = c.honest;
    if (!(c.once >= 1.1 * h)) out.push(`careful, once: ${n(c.once)} < 1.1 × the ${n(h)} honest coins of its ${c.mins} min`);
    if (!(c.careful >= 1.1 * h)) out.push(`careful, a long run: ${n(c.careful)} a job < 1.1 × ${n(h)}`);
    if (c.careful > 3 * bar) out.push(`careful ${n(c.careful)} a job > 3 bars`);
    if (c.careless > 1.1 * h + 60) out.push(     // (about even: within four minutes' worth)
        `careless ${n(c.careless)} a job is ahead of honest ${n(h)}`);
    if (c.careless < -2 * Math.max(h, 40)) out.push(`careless ${n(c.careless)} a job loses more than twice the ${n(h)} it's worth`);
    if (!(c.reckless < 0)) out.push(`reckless ${n(c.reckless)} ≥ 0`);
    return out;
}
/** The best mixed player may rise by a third at most (coordinator, ci/paywell: the dear things stay dear). */
export const MIXED_RISE = 1 / 3;
/** …and by ~15 % more from what she OWNS, worked by her own hands (coordinator, ci/earnown: roadmap 105). */
export const OWN_RISE = 0.155;

// ── print ──
const pad = (s, n) => String(s).padStart(n), padE = (s, n) => String(s).padEnd(n);
function print(A, Bk) {
    const tag = (B) => `keep ${B.slope.keep} · floor ${B.slope.floor}`;
    console.log(`📏 THE MONEY BENCHMARK — coins per PLAYED hour (${tag(A)}${Bk ? ` → ${tag(Bk)}` : ""}; per-day earners at ${A.dayHours} played h a day)`);
    console.log(`   the bar: earn's DECENT honest hour = ${A.bar} (hours 1…4 of a decent day: ${A.earnDecent.join(", ")})${Bk ? ` → ${Bk.bar}` : ""}\n`);
    console.log(`${padE("group", 12)}${padE("who", 10)}${pad("/played h", 10)}${Bk ? pad("→ /h", 8) : ""}${pad("capital", 10)}${pad("min/h", 7)}  ${padE("line", 92)} risk · source`);
    let g = "";
    A.rows.forEach((r, i) => {
        if (r.group !== g) { g = r.group; console.log("─".repeat(160)); }
        console.log(`${padE(r.group, 12)}${padE(r.who, 10)}${pad(r.perHour, 10)}${Bk ? pad(Bk.rows[i].perHour, 8) : ""}${pad(r.capital ? r.capital.toLocaleString("en-US") : "—", 10)}${pad(r.mins, 7)}  ${padE(r.line, 92)} ${r.risk} · ${r.src}`);
    });
    console.log("\nfloors at the fastest pace (golden rule 5: ≤ the bar):");
    A.floors.forEach((f, i) => console.log(`   ${padE(f.line, 36)} ${pad(f.each, 6)} a unit → ${pad(f.perHour, 5)} an hour${Bk ? ` → ${Bk.floors[i].perHour}` : ""}`));
    console.log("\nTHE THREE PLAYERS (ci/paywell — net coins a JOB over a long run · honest = the same minutes at an ordinary honest job · careful ≥ 1.1 × honest, once and over the long run · careless about even or behind · reckless loses):");
    console.log(`   ${padE("job", 38)}${padE("size", 8)}${pad("min", 5)}${pad("honest", 8)}${pad("clean", 7)}${pad("once", 7)}${pad("careful", 9)}${pad("careless", 9)}${pad("reckless", 9)}  what a bust costs`);
    for (const c of A.crooked || []) { const bad = crookedBand(c, A.bar), q = x => (x == null ? "—" : Math.round(x)); console.log(c.old ? `   ${padE(c.group + " › " + c.job, 38)}${padE(c.size, 8)}${pad(c.mins || 60, 5)}${pad(Math.round((c.mins || 60) * A.bar / 60), 8)}${pad(c.clean, 7)}${pad(q(c.once), 7)}   (${c.old}: 12 in a row ${q(c.farm)})  ${c.bust}${bad.length ? "  ✗" : ""}` : `   ${padE(c.group + " › " + c.job, 38)}${padE(c.size, 8)}${pad(c.mins, 5)}${pad(q(c.honest), 8)}${pad(q(c.clean), 7)}${pad(q(c.once), 7)}${pad(q(c.careful), 9)}${pad(q(c.careless), 9)}${pad(q(c.reckless), 9)}  ${c.bust}${bad.length ? "  ✗ " + bad[0] : ""}`); }
    console.log("\nTHE BEST MIXED PLAYER (excellent route + cart + the best jobs, coins a played hour; honest only → with a careful crook's week → and what she owns, worked by her own hands):");
    for (const m of A.mixed) console.log(`   ${m.hours} played h a real day: ${m.honest} → ${m.crook} (+${Math.round((m.crook / m.honest - 1) * 100)} %) → ${m.own} (+${((m.own / m.crook - 1) * 100).toFixed(1)} %)`);
    console.log("   …with the big jobs, and then the regulars too (roadmap 104; 10 to 15 % more at most):"); for (const m of A.mixed) console.log(`   ${m.hours} h: ${m.crook} → ${m.big} → ${m.reg} (+${((m.reg / m.crook - 1) * 100).toFixed(1)} %)`);
    console.log("   …and everything together:"); for (const m of A.mixed) console.log(`   ${m.hours} h: ${m.crook} → ${m.all} (+${((m.all / m.crook - 1) * 100).toFixed(1)} %)`);
    console.log("\n☂️ NEBECH MUTUAL (features/insure — a sink with a use; 52 PLAYED weeks, the mean of 200 years): what a year costs her with a policy · without one · on Berel's card");
    for (const y of A.insurance) console.log(`   ${padE(y.line, 38)} ${y.costs.map(c => pad(c, 7)).join(" ·")}   premiums ${pad(y.premiums, 6)} · paid back ${pad(y.paid, 6)} (${Math.round(y.paid / y.premiums * 100)} %)`);
    console.log("\ncurves (golden rule 14 › More never makes less):");
    A.curves.forEach((c, i) => console.log(`   ${padE(c.name, 52)} ${c.tot.join(", ")}${Bk ? `\n   ${padE("   → " + tag(Bk), 52)} ${Bk.curves[i].tot.join(", ")}` : ""}`));
    for (const [nm, B] of [["", A], ...(Bk ? [[" (" + tag(Bk) + ")", Bk]] : [])]) {
        console.log(`\nplayed hours to each Gelt Street home${nm} (the line's capital paid first):`);
        for (const h of homes(B)) console.log(`   ${padE(h.line, 80)} ${pad(h.perHour, 5)}/h  ${h.hours.map(x => `${x.price.toLocaleString("en-US")}: ${x.h.toLocaleString("en-US")} h`).join(" · ")}`);
    }
    for (const [nm, B] of [["", A], ...(Bk ? [[" (" + tag(Bk) + ")", Bk]] : [])]) {
        const v = violations(B);
        console.log(`\nviolations${nm}: ${v.length ? "" : "none"}`);
        for (const x of v) console.log(`   ✗ ${x.rule}: ${x.line} — ${x.n} vs ${x.bar}${x.at ? ` (at ${x.at})` : ""}`);
    }
}

if (import.meta.url === `file://${process.argv[1]}`) {
    const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : d; };
    const keep = arg("--keep", E.SLOPE.keep), floor = arg("--floor", E.SLOPE.floor), dayHours = arg("--day-hours", 1);
    const A = await bench({ dayHours });
    const Bk = keep !== E.SLOPE.keep || floor !== E.SLOPE.floor ? await bench({ keep, floor, dayHours }) : null;
    if (process.argv.includes("--json")) { console.log(JSON.stringify({ now: A, knob: Bk, homes: homes(A), violations: violations(A) })); process.exit(0); }
    print(A, Bk);
}
