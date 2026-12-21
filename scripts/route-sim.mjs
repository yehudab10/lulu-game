// scripts/route-sim.mjs — 🥤 ci/route's money sim (pure Node: `node scripts/route-sim.mjs`, `--json` for the test).
// She owns 1 / 3 / 10 vending machines for 30 game days (a game day = 30 real minutes, so 15 played hours) and does a round
// every R game days: Glatt Mahal's dock (cases into the trunk — more trips when it's full) → each machine (collect, whack a jam,
// refill) → the next town. The machines sell on the clock by the hour (features/route/rules.js › settle, the game's own code).
// Prints coins per played hour, per minute of her rounds, and per coin of capital; and a NEGLECTED route (filled once, never
// visited) — it may only ever pay what its first stock sells for (golden rule 5: nothing pays without her stock + her rounds).
import { EV_CARS } from "../3d/js/features/dealers/data.js";
import { TRUNK, MACHINES, STOCK, SPOTS, MAP, TIME, PRICE, HOUR_MS, SIM, SHLOIMY, CART, PITCH, LUNCH, PERMIT } from "../3d/js/features/route/data.js";
import { machine, settle, collect, refill, whack, maybeRaise, traffic, demand, holyGuess, rentOf, unplugged, worthDay } from "../3d/js/features/route/rules.js";

/** What the rest of the game pays, read from its data files (2026-12-21) — the route is read against these. */
const BENCH = {
    earn: "earn's best honest hour ≈ 150–250 (shifts 125–175 each, 3 a real day at full pay — earn/data.js SHIFT)",
    career: "a top career rank: 150–210 a shift, ~500 a real day before overtime thins (careers/data.js CAREER_DAY, finance/data.js PAY)",
    shop: "a well-run player shop's orders: 450 profit a real day, tending to ~600 (playershops/data.js ORDERS.dayProfit + tail)",
};
const T0 = Date.UTC(2026, 11, 20, 6, 0, 0);            // a Sunday morning
const env = { hourAt: ms => ((((ms - T0) / HOUR_MS) + 7.3) % 24 + 24) % 24, holyAt: ms => holyGuess(ms) };
const DAYS = +process.env.ROUTE_DAYS || SIM.days;
const PLAYED_H = DAYS * 0.5;                        // 30 game days × 30 real minutes
const COST = STOCK.caseCost / STOCK.case;

/** A spot's honest worth a game day for a full machine at the start price (the order she'd pick spots in). */
function worth(id) {
    const S = SPOTS[id], r = S.rent;
    let n = 0;
    for (let h = 0; h < 24; h++) n += traffic(S, h + 0.5, false) * demand(PRICE.start);
    const margin = PRICE.start * (1 - (r.cut || 0)) - COST * (1 + (r.favour || 0));
    return n * margin - (r.flat || 0);
}
const SLOTS = [];
for (const [town, T] of Object.entries(MAP)) for (const id of T.spots) SLOTS.push({ town, id, far: T.far, v: worth(id) - T.far * 3 });
SLOTS.sort((a, b) => b.v - a.v);

function run(N, R, { neglect = false, kind = "dented", buyout = false, price = PRICE.start, truck = false } = {}) {
    const trunk = truck ? TRUNK.tushla_kugel.cases : STOCK.trunk;
    // the best N spots (past every spot: a second machine in the best ones — it splits them)
    const place = [];
    for (let i = 0; i < N; i++) place.push(SLOTS[i % SLOTS.length]);
    const ms = place.map((p, i) => { const m = machine(`m${i}`, kind, `${p.town}:${p.id}`, T0); m.rent = rentOf(p.id); if (SHLOIMY.spots.includes(p.id)) m.rival = "undercut"; m.price = price; return { m, p }; });
    const share = m => 1 / ms.filter(o => o.m.spot === m.spot).length;
    let wallet = 0, minutes = 0, tolls = 0, capital = N * MACHINES[kind].price + (truck ? EV_CARS.tushla_kugel.price : 0);     // (the truck is a real car from the dealer: its price is capital)
    // 😤 buying Big Shloimy out of his spots (once each): more capital, the lobby to herself
    if (buyout) for (const key of new Set(ms.filter(o => o.m.rival).map(o => o.m.spot))) {
        const n = Math.round(worthDay(key.split(":")[1], SHLOIMY.price) * 7 * SHLOIMY.buyWeeks / 10) * 10;
        wallet -= n; capital += n; for (const o of ms) if (o.m.spot === key) o.m.rival = null;
    }
    // the first fill
    let car = 0;
    const fill = () => {
        let need = -car; for (const { m } of ms) need += m.hold - m.stock;
        const cases = Math.max(0, Math.ceil(need / STOCK.case)), trips = Math.max(1, Math.ceil(cases / trunk));
        wallet -= cases * STOCK.caseCost; car += cases * STOCK.case;
        for (const { m } of ms) car -= refill(m, car).used;
        return trips;
    };
    const towns = () => new Set(ms.map(o => o.p.town));
    const roundMin = trips => {
        let t = TIME.dock + TIME.perDockTrip * (trips - 1) + TIME.perMachine * N;
        for (const tw of towns()) t += MAP[tw].far ? TIME.perTown + MAP[tw].far : 0;
        return t;
    };
    let trips = fill();
    minutes += roundMin(trips);
    let lastCollect = T0, sold = 0, unplugs = 0;
    const END = T0 + DAYS * 24 * HOUR_MS;
    const step = R * 24 * HOUR_MS;
    for (let t = T0 + step; t <= END + 1; t += step) {
        if (neglect && t < END) continue;
        for (const { m, p } of ms) { const o = settle(m, p.id, t, env, share(m)); sold += o.sold; }
        // the round: collect, whack, (rent rises with sales), refill
        const days = (t - lastCollect) / (24 * HOUR_MS);
        for (const { m, p } of ms) {
            const c = collect(m); wallet += c.take;
            if (unplugged(m)) unplugs++;
            for (let i = 0; m.jam && i < 3; i++) whack(m, i);
            maybeRaise(m, p.id, t);
        }
        lastCollect = t;
        if (neglect) break;
        if (t + step <= END + 1) { trips = fill(); minutes += roundMin(trips); }
        if (towns().has("manhattan")) { tolls += 16; wallet -= 16; }
    }
    // what's still in the machines is hers but not coins: count it at cost (no free lunch either way)
    const left = (ms.reduce((s, o) => s + o.m.stock, 0) + car) * COST;
    const net = wallet + left;
    return { N, R, neglect, buyout, price, net: Math.round(net), perHour: Math.round(net / PLAYED_H), workMin: Math.round(minutes), perWorkMin: +(net / Math.max(1, minutes)).toFixed(1),
        perCapital: +(net / capital).toFixed(2), perMachineHour: Math.round(net / PLAYED_H / N), sold, tolls, unplugs,
        rent: ms.map(o => o.m.rent), spots: place.map(p => `${p.town}:${p.id}`) };
}

/** 🌭 The cart: one lunch line a game day (2 a played hour) at a pitch; `skill` = the share of the line she serves right in time. */
function cart(town, skill, lunchesPerHour = 2) {
    const P = PITCH[town], secs = (LUNCH.to - LUNCH.from) * HOUR_MS / 1000, came = secs / P.gap, served = came * skill;
    const avg = CART.dishes.reduce((a, d) => a + d.price, 0) / CART.dishes.length * P.mult, cost = CART.caseCost / CART.caseN;
    const perLunch = served * (avg - cost) - P.rent - (town === "manhattan" ? 16 : 0);
    const minutes = secs / 60 + 1;                                       // the line + setting up
    const permit = (PERMIT.fee + 0) / (DAYS * 0.5);                      // the permit, over these played hours
    return { town, skill, perLunch: Math.round(perLunch), perPlayedMin: +(perLunch / minutes).toFixed(1), perHour: Math.round(perLunch * lunchesPerHour - permit), minPerHour: +(minutes * lunchesPerHour).toFixed(1) };
}
export function simAll() {
    const rows = [];
    for (const N of [1, 3, 10]) for (const R of SIM.policies) rows.push(run(N, R));
    const best = N => rows.filter(r => r.N === N && r.workMin <= PLAYED_H * 60 * SIM.busy).sort((a, b) => b.net - a.net)[0];
    const neglect = [1, 3, 10].map(N => run(N, DAYS, { neglect: true }));
    const buyout = [3, 10].map(N => run(N, N === 3 ? 1 : 2, { buyout: true }));
    // 🧑‍💼 three operators (the coordinator's ask): lazy / decent / excellent — and the excellent one with twice the machines
    // (the best price AND the best rhythm she can keep up: rounds ≤ SIM.busy of each hour)
    const bestPrice = (N, R, o) => { const all = []; for (const r of [0.5, 0.75, 1, 1.5, 2, 3, 4]) for (const price of PRICE.steps) all.push(run(N, r, Object.assign({ price }, o))); return all.filter(x => x.workMin <= PLAYED_H * 60 * SIM.busy).sort((a, b) => b.net - a.net)[0]; };
    const ops = {
        lazy: Object.assign(run(3, 3, {}), { who: "lazy: 3 dented, price left at 4, a round every 3 game days" }),
        decent: Object.assign(run(5, 1, {}), { who: "decent: 5 dented, price 4, a round every game day" }),
        excellent: Object.assign(bestPrice(5, 0, { kind: "fresh", buyout: true, truck: true }), { who: "excellent: 5 new machines, the Kugeltruck (20 cases), Shloimy bought out, the best price + rhythm" }),
        excellentCar: Object.assign(bestPrice(5, 0, { kind: "fresh", buyout: true }), { who: "excellent in an ordinary car (8 cases): the same 5 machines, more dock trips" }),
        excellent10: Object.assign(bestPrice(10, 0, { kind: "fresh", buyout: true, truck: true }), { who: "excellent with 10: the same, twice the machines" }),
    };
    const carts = { lazy: cart("midwood", 0.55, 1), decent: cart("midwood", 0.78), excellent: cart("manhattan", 0.93) };
    return { rows, best: { 1: best(1), 3: best(3), 10: best(10) }, neglect, buyout, ops, bench: BENCH, carts,
        all: { perHour: ops.excellent.perHour + carts.excellent.perHour, minPerHour: Math.round(ops.excellent.workMin / PLAYED_H + carts.excellent.minPerHour) } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
    const R = simAll();
    if (process.argv.includes("--json")) { console.log(JSON.stringify(R)); process.exit(0); }
    console.log("🥤 route sim — 30 game days (15 played hours), dented machines, price " + PRICE.start);
    console.log("machines  round every  net     /played h  /machine·h  round-min  /work-min  /capital  sold");
    for (const r of R.rows) console.log(`${String(r.N).padStart(4)}      ${String(r.R).padStart(4)} days  ${String(r.net).padStart(6)}  ${String(r.perHour).padStart(8)}  ${String(r.perMachineHour).padStart(9)}  ${String(r.workMin).padStart(9)}  ${String(r.perWorkMin).padStart(8)}  ${String(r.perCapital).padStart(8)}  ${r.sold}`);
    console.log("best playable (her rounds ≤ 60 % of the hour):", [1, 3, 10].map(N => `${N}: ${R.best[N] ? R.best[N].perHour + "/h every " + R.best[N].R + " d (" + Math.round(R.best[N].workMin / PLAYED_H) + " min/h of rounds)" : "none"}`).join(" · "));
    for (const r of R.buyout) console.log(`bought Shloimy out (${r.N} machines, every ${r.R} d): net ${r.net} · ${r.perHour}/h · per coin of capital ${r.perCapital}`);
    console.log("— against the rest of the game —"); for (const k of Object.keys(R.bench)) console.log("  " + R.bench[k]);
    for (const k of Object.keys(R.ops)) { const r = R.ops[k]; console.log(`  ${r.who}: ${r.perHour}/played h · ${Math.round(r.workMin / PLAYED_H)} min/h of rounds · price ${r.price} · a round every ${r.R} d · per coin of capital ${r.perCapital}${k.startsWith("excellent") ? ` · the 900,000 penthouse ≈ ${Math.round(900000 / Math.max(1, r.perHour))} played hours` : ""}`); }
    for (const k of Object.keys(R.carts)) { const c = R.carts[k]; console.log(`  🌭 ${k} cart (${c.town}, serves ${Math.round(c.skill * 100)} %): ${c.perLunch} a lunch · ${c.perPlayedMin} a played minute of the line · ${c.perHour}/played h for ${c.minPerHour} min of it`); }
    console.log(`  the excellent operator, machines + the Gelt Street cart: ${R.all.perHour}/played h for ~${R.all.minPerHour} min of each hour · the 900,000 penthouse ≈ ${Math.round(900000 / R.all.perHour)} played hours`);
    console.log("neglected (filled once, never visited, collected on day 30):");
    for (const r of R.neglect) console.log(`${String(r.N).padStart(4)}  net ${r.net}  (sold ${r.sold})`);
    console.log("spots (best 10):", R.best[10].spots.join(", "));
}
