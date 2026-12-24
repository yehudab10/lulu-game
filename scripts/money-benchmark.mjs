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
import { ROLES } from "../3d/js/features/careers/roles/index.js";
import { PAY as FIN } from "../3d/js/features/finance/data.js";
import * as RE from "../3d/js/features/realestate/data.js";
import * as PS from "../3d/js/features/playershops/data.js";
import * as BIG from "../3d/js/features/bigjobs/rules.js";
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
import * as LAB from "../3d/js/features/campus/labrules.js";
import * as HR from "../3d/js/features/heist/rules.js";
import { RES, ORDER } from "../3d/js/features/highlife/residences.js";
import { JET } from "../3d/js/features/power/data.js";
import * as EVR from "../3d/js/features/evil/rules.js";
import { simAll as routeSim } from "./route-sim.mjs";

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
        // 🏦 the bank job, priced by heist's own chase sim (heist/rules.js › simulate): ONE careful heist, and a farm of 30
        for (const plan of HD.PLANS) {
            const once = HR.simulate({ plan: plan.id, careers: 4000, seed: 21 }), farm = HR.simulate({ plan: plan.id, jobs: 30, careers: 2000, seed: 22 });
            row("heist", `the bank job (${plan.id}): its best hour = ONE careful heist (its EV) — 30 of them: ${Math.round(farm.mean)}`, "crooked", Math.round(once.firstJob), 0, 30, `bust ${HD.CHASE.bust[plan.stars]} at ${plan.stars}★; on file till booked; busted = ${HD.HEIST.warrant}`, "sim:heist/rules.simulate");
            crooked.push({ group: "heist", job: `the bank job (${plan.id})`, size: "big", clean: once.maxClean, once: Math.round(once.firstJob), farm: Math.round(farm.mean), bust: `the take on file back + ${HD.HEIST.fine} + the camp`, src: "sim:heist/rules.simulate" });
        }
        for (const w of WHO) { const c = crimeHour(w); row("crime", "the small kinds to their day's cap", w, c.perHour, 0, c.mins, "heat, a ticket, court", "import"); }
        floors.push(...crimeFloors());
        // 🦹 THE CROOKED LINES (ci/crimepay): each job's best clean take, the EV of ONE careful job, the EV of farming it, and
        // what a bust costs — against the bar (violations › "crooked band": a small job < bar/6 clean; a middle one ≤ the bar;
        // a big one 2–4 bars clean ONCE; every careful EV > 0 and < the bar; farming < 0)
        const ROBSIZE = { sneak: "small", stickup: "small", pocket: "small", porch: "small", atm: "middle", envelope: "big", truck: "big", cage: "big" };
        for (const way of Object.keys(ROBSIZE)) {
            const once = ROB.simulate({ way, jobs: 1, gapMin: 1440, careers: 4000, seed: 61 }), farm = ROB.simulate({ way, jobs: 60, gapMin: 10, careers: 2000, seed: 63 });
            row("robbery", `${way}: its best hour = ONE careful job (its EV; the rest of the hour free) — farming it every 10 min: ${Math.round(farm.perHour)}/h`, "crooked", once.firstJob, 0, 10, `best clean ${once.maxClean}; farming loses`, "sim:robbery/rules.simulate");
            const charge = { pocket: RD.POCKET.charge, porch: RD.PORCH.charge, atm: RD.ATM.charge, envelope: RD.ENVELOPE.charge, truck: RD.TRUCK.charge, cage: RD.CAGE.charge }[way] || RD.WAYS[way].charge;
            crooked.push({ group: "robbery", job: way, size: ROBSIZE[way], mins: { small: 5, middle: 20, big: 60 }[ROBSIZE[way]], clean: once.maxClean, once: Math.round(once.firstJob), farm: Math.round(farm.mean), bust: `the purse seized + ${RD.HOT.restitution}× it back + ${ROB.fineOf(charge)} in court + ${ROB.isFederal(charge) ? "the camp" : "a night in the cell"}`, src: "sim:robbery/rules.simulate" });
        }
        // 🔦 secrets' big find: ONCE per trail (4 trails), clean — never farmable; what it costs her is time: a first thread is
        // ~1 in (rate × thread) doors she gets into (≈ a minute a door), then the trail's steps, a real day apart, ~15 min each
        {
            const doors = 1 / (SEC.TUNE.rate * SEC.TUNE.thread), steps = Math.max(...Object.values(SEC.TRAILS).map(t => t.steps.length));
            crooked.push({ group: "secrets", job: "the big find's cut", size: "big", clean: SEC.TUNE.bigCut, once: SEC.TUNE.bigCut, farm: null, mins: Math.round(doors + steps * 15), bust: "none at the end — the ring's grudge; the risk was on the way (seen → the day shut, the next link warned)", src: "import" });
        }
        // 🔬 campus' leak: Moti's first offer, once a real week (the lab's new prototype) — its EV, and a year of every week
        {
            let tot = 0; const N = 2000, r = ROB.rng(81);
            for (let p = 0; p < N; p++) { const st = LAB.sane(null); for (let w = 0; w < 52; w++) { st.has = true; const x = LAB.sell(st, r()); tot += x.pay - x.cost; } }
            crooked.push({ group: "campus", job: "the leak (Moti)", size: "big", clean: LAB.LEAK.base, once: Math.round(LAB.ev(0)), farm: Math.round(tot / N), bust: `a trace: ${LAB.LEAK.clawback}× the pay back + ${LAB.LEAK.fine} + a warrant`, src: "import:campus/labrules" });
        }
        // 😈 evil's schemes (roadmap 98): the three players of evil/rules.js, twelve schemes in a row, per scheme (~20 minutes of her hands in it); and each kind once
        const EV3 = Object.fromEntries(Object.entries(EVR.PLAYERS).map(([k, p]) => [k, EVR.simulate(Object.assign({}, p, { runs: 12, careers: 150 }))]));
        for (const k of Object.keys(EV3)) row("evil", `the ${k} one, twelve schemes in a row: ${Math.round(EV3[k].mean)}`, "crooked", EV3[k].per, 0, 60, `a bust: ${Math.round(EV3[k].bust)} from her pocket + the till`, "sim:evil/rules.PLAYERS");
        for (const kind of ["cure", "holes", "loans", "aunts", "geese", "cells", "balloons", "potatoes", "retreat"]) {
            const one = EVR.simulate({ kind, greed: 2, beats: 75, turn: true });
            crooked.push({ group: "evil", job: kind, size: "big", mins: 75, clean: Math.round(one.best), once: Math.round(one.mean), farm: Math.round(EV3.greedy.mean), bust: "the till, 30 % of the take back, the case (farm = the greedy player)", src: "sim:evil/rules.simulate" });
        }
        // 🏛️ fedprison's schemes (plotted inside, paid outside): each EV against the road she'd take without it, per hour of
        //  the time it takes — Sal's books a Velvel visit (~10 min a wash of 1,000 hot), Marty's tip a 2,000 buy held over the news
        {
            const s = FPR.simSchemes({ careers: 2000 }), hot = 1000, wm = 10, stake = 2000, tm = 15;
            const martyEv = (FPR.martyMove(0.1) + FPR.martyMove(0.9)) / 2;      // (± the same size, 50/50: 0 — analytic, not the sim's noise)
            row("fedprison", `Sal's books: ${hot} hot at ${FPS.sal.rate * 100} not Velvel's 60 — EV over Velvel, a career of 8 washes`, "crooked", (s.sal.perCoin - s.sal.velvel) * hot * 60 / wm, 0, wm, `audit ${FPS.sal.risk * 100} % + ${FPS.sal.riskGrow * 100} % a wash: frozen + MONEY LAUNDERING (federal)`, "sim:fedprison/rules.simSchemes");
            row("fedprison", `Marty's tip: a ${stake} buy on it, sold after the news — EV over the same trade without the tip`, "crooked", martyEv * stake * 60 / tm, stake, tm, "the Commission reads the tape: INSIDER TRADING (federal)", "fedprison/rules.martyMove");
            // 🧶 the carpet job: every piece, every answer right; the sentence it is plotted in + count night ≈ an hour of play. Farmed:
            //  each further plan is a term she goes in for, and the casino has met the carpet
            const once = FPC.simCarpet({ careers: 6000 }), farm = FPC.simCarpet({ careers: 2000, jobs: 6 });
            row("fedprison", `the carpet job, the whole plan played well: ONE (its EV) — six of them: ${Math.round(farm.mean)}`, "crooked", Math.round(once.firstJob), 0, 60, `best clean ${once.maxClean}; the cage's fine + the camp`, "sim:fedprison/carpetrules.simCarpet");
            crooked.push({ group: "fedprison", job: "the carpet job", size: "big", mins: 60, clean: once.maxClean, once: Math.round(once.firstJob), farm: Math.round(farm.mean), bust: `the cage's fine ${ROB.fineOf(RD.CAGE.charge)} + the camp (+ ${ROB.fineOf("IMPERSONATING A CARPET INSPECTOR (FORGED BADGE)")} for the badge)`, src: "sim:fedprison/carpetrules.simCarpet" });
        }
        // scandal: a piece of dirt takes PAY.findHours to find; what she does with it (scandal/rules.js › ev + simulate)
        {
            const per = 1 / SCR.honestPerFind() * B0.honestHour, mid = { who: "ostrow", size: 2, solid: true }, big = { who: "marxdani", size: 3, solid: true };
            let sd = 0x5ca9; const rng = () => { sd = (sd * 1103515245 + 12345) % 2147483648; return sd / 2147483648; };
            const honest = SCR.simulate(d => (d.solid ? "tip" : "keep"), 20000, rng), always = SCR.simulate(() => "hush", 20000, rng);
            row("scandal", "dirt: tip Yenta what has a paper, keep the rumours — honest", "decent", honest.perFind * per, 0, 60, "none (a rumour sent in = libel)", "sim:scandal/rules.simulate");
            row("scandal", `hush money, the first this month — its EV (a small one's story ${SCR.feeOf("hush", mid)}; the mayor's biggest ${SCR.feeOf("hush", big)}: ${Math.round(SCR.ev("hush", big) * per)}/h)`, "crooked", SCR.ev("hush", mid) * per, 0, 60, "about 1 in 3: the take × bust + EXTORTION in court + her name in the paper", "sim:scandal/rules.ev");
            row("scandal", `hush money on every find — ${Math.round(always.perFind)} a find`, "crooked", always.perFind * per, 0, 60, "the odds grow with use; loses", "sim:scandal/rules.simulate");
        }
        // careers › graft (the mayor's desk, Mendel Brick): paid through careers' payroll; found = the traceable part back + the
        // auditor's fine (graft.js › HEAT.fine — ci/careers part 5, the crimepay sizing). A take is a ~3 min chat at her desk.
        {
            let sd = 0x6a7f; const rng = () => { sd = (sd * 1103515245 + 12345) % 2147483648; return sd / 2147483648; };
            const term = (greed) => { let net = 0, taken = 0; const N = 6000; for (let i = 0; i < N; i++) { const r = GRF.simulate(28, greed, rng); net += r.net; taken += r.taken; } return { net: net / N, takes: taken / N / 63 }; };
            const careful = term(0.2), greedy = term(1);
            row("careers", `graft: a take now and then (1 played day in 5), a term of 28 days — ${Math.round(careful.net)} kept a term`, "crooked", careful.net / Math.max(1, careful.takes * 3) * 60, 0, 60, `found = the traceable part back + ${GRF.HEAT.fine}; two finds = out of office`, "sim:careers/graft.simulate");
            row("careers", `graft: a take every played day — ${Math.round(greedy.net)} a term`, "crooked", greedy.net / Math.max(1, greedy.takes * 3) * 60, 0, 60, "the heat grows with use; loses", "sim:careers/graft.simulate");
        }
        // the bar: earn's DECENT honest hour (hour 2 — no one-offs)
        const bar = ED.decent[1];
        return { rows, curves, floors, crooked, bar, earnDecent: ED.decent, slope: { keep, floor }, dayHours };
    });
}
const cum = a => a.reduce((o, x) => (o.push((o.length ? o[o.length - 1] : 0) + x), o), []);

/** Played hours to each Gelt Street home for the best honest lines (their capital paid first). */
export function homes(B) {
    const pick = (g, re) => B.rows.filter(r => r.group === g && re.test(r.line)).sort((a, b) => b.perHour - a.perHour)[0];
    const lines = [pick("earn", /grinder/), pick("careers", /grinder/), pick("route", /\+ the Gelt Street cart/), pick("route", /excellent: 12/), pick("trade", /suitcase, 1 trip/), pick("trade", /jet.*1 trip/), pick("realestate", /^10 houses/), pick("playershops", /keen/)].filter(Boolean);
    return lines.map(r => ({ line: `${r.group} › ${r.line}`, perHour: r.perHour, capital: r.capital, hours: ORDER.map(id => ({ id, price: RES[id].price, h: Math.round((RES[id].price + r.capital) / Math.max(1, r.perHour)) })) }));
}

// ── the rules (scripts/tests3d/moneybench.js runs these) ──
export function violations(B) {
    const v = [];
    for (const r of B.rows) if (r.who === "lazy" && r.group !== "earn" && r.perHour > B.bar) v.push({ rule: "lazy > earn decent", line: `${r.group} › ${r.line}`, n: r.perHour, bar: B.bar });
    for (const c of B.curves) c.tot.forEach((x, i) => { if (i && x < c.tot[i - 1]) v.push({ rule: "total(n+1) < total(n)", line: c.name, n: x, bar: c.tot[i - 1], at: i + 1 }); });
    for (const f of B.floors) if (f.perHour > B.bar) v.push({ rule: "floor at the fastest pace > earn decent", line: f.line, n: f.perHour, bar: B.bar });
    for (const c of B.crooked || []) for (const why of crookedBand(c, B.bar)) v.push({ rule: "crooked band", line: `${c.group} › ${c.job} (${c.size})`, n: why, bar: B.bar });
    return v;
}
/** A crooked line against the bar (ci/crimepay): → the reasons it is out of its band ([] = in band). */
export function crookedBand(c, bar) {
    const out = [];
    if (c.size === "small" && c.clean >= bar / 6) out.push(`a small job's best clean ${c.clean} ≥ bar/6`);
    if (c.size === "middle" && c.clean > bar) out.push(`a middle job's best clean ${c.clean} > the bar`);
    if (c.size === "big" && (c.clean < 2 * bar || c.clean > 4 * bar)) out.push(`a big job's best clean ${c.clean} not 2–4 bars`);
    if (c.size !== "small" && !(c.once > 0)) out.push(`one careful job's EV ${c.once} ≤ 0`);
    const hrs = Math.max(1, (c.mins || 60) / 60);      // (what the job costs her in played time: an hour at least)
    if (!(c.once < bar * hrs)) out.push(`one careful job's EV ${c.once} ≥ the ${Math.round(bar * hrs)} honest coins of the time it costs`);
    if (c.farm !== null && !(c.farm < 0)) out.push(`farming it ${c.farm} ≥ 0`);
    return out;
}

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
    console.log("\nthe crooked lines (ci/crimepay — small < bar/6 clean · middle ≤ bar · big 2–4 bars ONCE · one careful EV > 0 and under the honest coins of the time it costs (an hour at least) · farming < 0):");
    console.log(`   ${padE("job", 34)}${padE("size", 8)}${pad("best clean", 11)}${pad("EV once", 9)}${pad("EV farm", 10)}${pad("min", 5)}  what a bust costs`);
    for (const c of A.crooked || []) console.log(`   ${padE(c.group + " › " + c.job, 34)}${padE(c.size, 8)}${pad(c.clean, 11)}${pad(c.once, 9)}${pad(c.farm === null ? "once" : c.farm, 10)}${pad(c.mins || 60, 5)}  ${c.bust}${crookedBand(c, A.bar).length ? "  ✗" : ""}`);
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
