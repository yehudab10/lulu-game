// scripts/route-sim.mjs — 🥤 ci/route's money sim (pure Node: `node scripts/route-sim.mjs`, `--json` for the test).
// She owns 1 / 3 / 10 vending machines for 30 game days (a game day = 30 real minutes, so 15 played hours) and does a round
// every R game days: Glatt Mahal's dock (cases into the trunk — more trips when it's full) → each machine (collect, whack a jam,
// refill) → the next town. The machines sell on the clock by the hour (features/route/rules.js › settle, the game's own code).
// Prints coins per played hour, per minute of her rounds, and per coin of capital; and a NEGLECTED route (filled once, never
// visited) — it may only ever pay what its first stock sells for (golden rule 5: nothing pays without her stock + her rounds).
import { EV_CARS } from "../3d/js/features/dealers/data.js";
import { MACHINES, STOCK, SPOTS, MAP, TIME, PRICE, HOUR_MS, SIM, SHLOIMY, CART, PITCH, LUNCH, PERMIT, TRUNK, HELPER } from "../3d/js/features/route/data.js";
import { machine, settle, collect, refill, whack, maybeRaise, traffic, demand, holyGuess, rentOf, unplugged, worthDay, lobbyMult, lobbyShare, trunkOf, roundMin, helper, helperWalk, turnUp, wageOf, lunchTake, regularsOf } from "../3d/js/features/route/rules.js";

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
const FAR = Object.fromEntries(Object.entries(MAP).map(([t, T]) => [t, T.far]));
const SLOTS = [];
for (const [town, T] of Object.entries(MAP)) for (const id of T.spots) SLOTS.push({ town, id, far: T.far });

/** What the n-th machine in a lobby adds a game day for this operator (the order she'd place them in: the best next one). */
function addWorth(slot, have, { price, kind, buyout, farW = 2 }) {
    const S = SPOTS[slot.id], r = S.rent, M = MACHINES[kind];
    const rival = !buyout && SHLOIMY.spots.includes(slot.id);
    let n = 0;
    for (let h = 0; h < 24; h++) n += traffic(S, h + 0.5, false);
    const dm = demand(price, M.pay || 0), d = rival ? dm * dm / (dm + demand(SHLOIMY.undercut)) : dm;
    const sales = n * d * (lobbyMult(have + 1) - lobbyMult(have));
    const margin = price * (1 - (r.cut || 0)) - COST * (1 + (r.favour || 0));
    return sales * margin - (r.flat || 0) - (have ? 0 : slot.far * farW) - (slot.town === "manhattan" && !have ? 16 : 0);
}
/** The first n placements, greedily: each the best next machine (a new spot, or one more in a lobby she's already in). */
function placements(n, o) {
    const have = new Map(), out = [];
    for (let i = 0; i < n; i++) {
        let best = null, bv = -1e9;
        for (const s of SLOTS) { const k = `${s.town}:${s.id}`, v = addWorth(s, have.get(k) || 0, o); if (v > bv) { bv = v; best = s; } }
        have.set(`${best.town}:${best.id}`, (have.get(`${best.town}:${best.id}`) || 0) + 1); out.push(best);
    }
    return out;
}

/** One operator, N machines, a round every R game days. A round goes to the dock (more trips when the trunk is full), then only
 *  to the machines that need her (sold ≥ TIME.need of what they hold, jammed, or unplugged — 📱 My route shows each one). */
function run(N, R, o = {}) {
    if (o.seeds > 1) {                                   // the expected total: the same route over several seeded weeks (jams + theft)
        const rs = []; for (let k = 0; k < o.seeds; k++) rs.push(run1(N, R, Object.assign({}, o, { seed: k })));
        const r = Object.assign({}, rs[0]);
        for (const f of ["net", "workMin", "sold", "tolls", "unplugs", "visits"]) r[f] = Math.round(rs.reduce((a, x) => a + x[f], 0) / rs.length);
        const H = r.days * 0.5;
        return Object.assign(r, { perHour: Math.round(r.net / H), perDay: Math.round(r.net / r.days), perWorkMin: +(r.net / Math.max(1, r.workMin)).toFixed(1), perCapital: +(r.net / r.capital).toFixed(2), perMachineHour: Math.round(r.net / H / N) });
    }
    return run1(N, R, o);
}
function run1(N, R, { neglect = false, kind = "dented", buyout = false, price = PRICE.start, car = "pink", place = null, seed = 0, days = DAYS, reg = true } = {}) {
    const PLAYED_H = days * 0.5;
    const trunk = trunkOf(car);
    place = place || placements(N, { price, kind, buyout });
    const ms = place.map((p, i) => { const m = machine(seed ? `s${seed}m${i}` : `m${i}`, kind, `${p.town}:${p.id}`, T0); m.rent = rentOf(p.id); if (SHLOIMY.spots.includes(p.id)) m.rival = "undercut"; m.price = price; return { m, p }; });
    const count = new Map(); for (const o of ms) count.set(o.m.spot, (count.get(o.m.spot) || 0) + 1);
    const share = m => lobbyShare(count.get(m.spot));
    let wallet = 0, minutes = 0, tolls = 0, capital = N * MACHINES[kind].price;
    // 😤 buying Big Shloimy out of his spots (once each) — capital, like the machines themselves
    if (buyout) for (const key of new Set(ms.filter(o => o.m.rival).map(o => o.m.spot))) {
        const n = Math.round(worthDay(key.split(":")[1], SHLOIMY.price) * 7 * SHLOIMY.buyWeeks / 10) * 10;
        capital += n; for (const o of ms) if (o.m.spot === key) o.m.rival = null;
    }
    let inCar = 0;
    const fill = list => {
        let need = -inCar; for (const { m } of list) need += m.hold - m.stock;
        const cases = Math.max(0, Math.ceil(need / STOCK.case)), trips = Math.max(1, Math.ceil(cases / trunk));
        wallet -= cases * STOCK.caseCost; inCar += cases * STOCK.case;
        for (const { m } of list) inCar -= refill(m, inCar).used;
        return trips;
    };
    const round = list => {
        const trips = fill(list);
        minutes += roundMin(list.map(o => ({ town: o.p.town, spot: o.p.id })), trips, FAR);
        if (list.some(o => o.p.town === "manhattan")) { tolls += 16; wallet -= 16; }
    };
    round(ms); for (const { m } of ms) m.by = T0;
    let sold = 0, unplugs = 0, visits = 0;
    const END = T0 + days * 24 * HOUR_MS, step = R * 24 * HOUR_MS;
    for (let t = T0 + step; t <= END + 1; t += step) {
        if (neglect && t < END) continue;
        ms.forEach(({ m, p }, i) => { const o = settle(m, p.id, t, env, share(m), reg ? regularsOf(i) : 0); sold += o.sold; });
        const last = neglect || t + step > END + 1;
        const due = last ? ms : ms.filter(({ m }) => m.jam || unplugged(m) || m.hold - m.stock >= m.hold * TIME.need);
        for (const { m, p } of due) {
            const c = collect(m); wallet += c.take; m.by = t;
            if (unplugged(m)) unplugs++;
            for (let i = 0; m.jam && i < 3; i++) whack(m, i);
            maybeRaise(m, p.id, t);
        }
        visits += due.length;
        if (last) break;
        if (due.length) round(due);
    }
    // what's still in the machines is hers but not coins: count it at cost (no free lunch either way)
    const left = (ms.reduce((s, o) => s + o.m.stock, 0) + inCar) * COST;
    const net = wallet + left;
    return { N, R, days, neglect, buyout, price, kind, car, net: Math.round(net), perHour: Math.round(net / PLAYED_H), perDay: Math.round(net / days), workMin: Math.round(minutes), perWorkMin: +(net / Math.max(1, minutes)).toFixed(1),
        perCapital: +(net / capital).toFixed(2), capital, perMachineHour: Math.round(net / PLAYED_H / N), sold, tolls, unplugs, visits,
        rent: ms.map(o => o.m.rent), spots: place.map(p => `${p.town}:${p.id}`) };
}
const fits = r => r.workMin <= r.days * 0.5 * 60 * SIM.busy;
/** The best this operator can do with N machines: the best rhythm (and price, if she tunes it) her hour has room for. */
function bestOf(N, o, prices) {
    let best = null;
    for (const price of prices) for (const farW of SIM.farW) {
        const pl = placements(N, Object.assign({ kind: "dented", buyout: false }, o, { price, farW }));
        for (const R of SIM.rhythms) { const r = run(N, R, Object.assign({ seeds: SIM.seeds, days: SIM.tableDays }, o, { price, place: pl })); if (fits(r) && (!best || r.net > best.net)) best = r; }
    }
    return best;
}
/** The operators of the 1…12 table: the SAME operator with more machines — her price, her rhythm, her car — the next machine
 *  where it adds the most coins (a drive costs her minutes, not coins: the minutes are printed, and the helper answers them). */
const OPS = {
    decent: { o: { kind: "dented", car: "pink", price: 4 }, R: 1, who: "decent: dented machines, price 4, a round a game day, her pink car (8 cases)" },
    excellent: { o: { kind: "fresh", buyout: true, car: TRUNK.truck, price: 7 }, R: 1.5, who: "excellent: new machines, Shloimy bought out, price 7, a round every 1.5 game days, the Kugeltruck (20 cases)" },
    excellentCar: { o: { kind: "fresh", buyout: true, car: "pink", price: 7 }, R: 1.5, who: "excellent in her ordinary car (8 cases)" },
    excellentWagon: { o: { kind: "fresh", buyout: true, car: TRUNK.wagon, price: 7 }, R: 1.5, who: "excellent in the Ocean Blue wagon (12 cases)" },
};
const PLACED = {};
/** The real greedy order: each next machine goes where the sim says it adds the most (a new spot or one more in a lobby). */
function realPlace(op, N) {
    const O = OPS[op], key = op + JSON.stringify(O.o), memo = PLACED[key] || (PLACED[key] = { pl: [], net: 0 });
    while (memo.pl.length < N) {
        let best = null;
        for (const s of SLOTS) {
            const pl = memo.pl.concat([s]);
            const r = run(pl.length, O.R, Object.assign({ seeds: SIM.seeds, days: SIM.tableDays }, O.o, { place: pl, reg: false }));      // (she picks a lobby by its people; who gets to know her comes after)
            if (!best || r.net > best.net) best = { pl, net: r.net };
        }
        Object.assign(memo, best);
    }
    return memo.pl.slice(0, N);
}
function opRun(N, op, extra = {}) {
    const O = OPS[op], o = Object.assign({ seeds: SIM.seeds, days: SIM.tableDays }, O.o, extra);
    return Object.assign(run(N, O.R, Object.assign(o, { place: realPlace(op, N) })), { minPerHour: 0 });
}
/** 🧑‍🔧 The same route run by a helper: she fills it once, then he does a round every game day; she turns up every `every` game
 *  days (meets him at the dock + looks at one machine: TIME.dock + TIME.perMachine of HER minutes), takes the till, and when
 *  the books give him away she warns him (he gets more careful). every = Infinity → the route left ENTIRELY to him. */
function helperRun(N, op, { every = SIM.helperEvery, days = SIM.tableDays, seed = 0, cart = null, weekly = false } = {}) {
    const O = OPS[op], o = O.o, place = realPlace(op, N), kind = o.kind;
    const ms = place.map((p, i) => { const m = machine(`s${seed}h${i}`, kind, `${p.town}:${p.id}`, T0); m.rent = rentOf(p.id); if (SHLOIMY.spots.includes(p.id) && !o.buyout) m.rival = "undercut"; m.price = o.price; return { m, p }; });
    const count = new Map(); for (const x of ms) count.set(x.m.spot, (count.get(x.m.spot) || 0) + 1);
    let wallet = 0, minutes = 0, capital = N * MACHINES[kind].price, caught = 0;
    if (o.buyout) for (const key of new Set(place.filter(p => SHLOIMY.spots.includes(p.id)).map(p => `${p.town}:${p.id}`))) capital += Math.round(worthDay(key.split(":")[1], SHLOIMY.price) * 7 * SHLOIMY.buyWeeks / 10) * 10;
    // her first fill (her round)
    let need = 0; for (const { m } of ms) need += m.hold;
    const cases = Math.ceil(need / STOCK.case); wallet -= cases * STOCK.caseCost;
    let car = cases * STOCK.case; for (const { m } of ms) car -= refill(m, car).used;
    minutes += roundMin(place.map(p => ({ town: p.town, spot: p.id })), Math.ceil(cases / trunkOf(o.car)), FAR);
    const H = helper(`sim${seed}`, T0, cart), list = ms.map(x => ({ m: x.m, spotId: x.p.id, share: lobbyShare(count.get(x.m.spot)) }));
    const END = T0 + days * 24 * HOUR_MS, wk = [];
    let quitDay = null, lastTill = 0;
    for (let d = 1; d <= days; d++) {
        const t = T0 + d * 24 * HOUR_MS;
        const r = helperWalk(H, list, t, env, cart ? PITCH[cart] : null);
        if (r.quit && quitDay == null) quitDay = d;
        if (weekly && d % 7 === 0) { wk.push(Math.round(H.till + H.skimmed * 0 - lastTill)); lastTill = H.till; }
        if (Number.isFinite(every) && d % every === 0) {
            const u = turnUp(H, t); wallet += u.till; minutes += TIME.dock + TIME.perMachine;
            if (u.caught) { caught++; H.honesty = Math.min(0.97, H.honesty + 0.2); H.skimSince = 0; }
        }
    }
    for (const { m, p } of ms) settle(m, p.id, END, env, lobbyShare(count.get(m.spot)));
    const left = (ms.reduce((a, x) => a + x.m.stock, 0) + car + H.stock) * COST;
    const net = wallet + Math.max(0, H.till) + left - (Number.isFinite(every) ? 0 : 0);
    const PH = days * 0.5;
    return { N, net: Math.round(net), perHour: Math.round(net / PH), perDay: Math.round(net / days), herMin: Math.round(minutes), herMinPerHour: +(minutes / PH).toFixed(1),
        wagePerDay: wageOf(H, N), skimmed: Math.round(H.skimmed), caught, quitDay, weekly: wk, capital, name: H.name, honesty: +H.honesty.toFixed(2) };
}
function helperAvg(N, op, opt = {}) {
    const rs = []; for (let k = 0; k < SIM.seeds; k++) rs.push(helperRun(N, op, Object.assign({}, opt, { seed: k })));
    const r = Object.assign({}, rs[0]);
    for (const f of ["net", "herMin", "skimmed", "caught"]) r[f] = Math.round(rs.reduce((a, x) => a + x[f], 0) / rs.length);
    const PH = (opt.days || SIM.tableDays) * 0.5;
    r.perHour = Math.round(r.net / PH); r.perDay = Math.round(r.net / (opt.days || SIM.tableDays)); r.herMinPerHour = +(r.herMin / PH).toFixed(1);
    r.quitDays = rs.map(x => x.quitDay); r.weeklies = rs.map(x => x.weekly);
    return r;
}
/** The 1…n table for an operator (rule 14 › More never makes less: total(n+1) > total(n), each step ≥ ~80 % of the last). */
export function table(op, upto = 12, extra = {}) { const rows = []; for (let n = 1; n <= upto; n++) { const r = opRun(n, op, extra); r.minPerHour = Math.round(r.workMin / (r.days * 0.5)); rows.push(r); } return rows; }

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
    const best = N => rows.filter(r => r.N === N && fits(r)).sort((a, b) => b.net - a.net)[0];
    const neglect = [1, 3, 10].map(N => run(N, DAYS, { neglect: true }));
    const tables = { decent: table("decent"), excellent: table("excellent") };
    const carVsTruck = table("excellentCar");
    const helped = { decent: [], excellent: [] };
    for (const k of Object.keys(helped)) for (let n = 1; n <= 12; n++) helped[k].push(helperAvg(n, k));
    const alone = { decent: helperAvg(5, "decent", { every: Infinity, days: 30, weekly: true }), excellent: helperAvg(12, "excellent", { every: Infinity, days: 30, weekly: true }) };
    const cartHelped = helperAvg(12, "excellent", { cart: "manhattan" });
    const ops = {
        lazy: Object.assign(run(3, 3, {}), { who: "lazy: 3 dented, price left at 4, a round every 3 game days" }),
        decent: Object.assign({}, tables.decent[4], { who: "decent: 5 dented, price 4, a round every game day, her pink car (8 cases)" }),
        excellent: Object.assign({}, tables.excellent[4], { who: OPS.excellent.who + " — 5 machines" }),
        excellent10: Object.assign({}, tables.excellent[9], { who: "excellent with 10: the same, twice the machines" }),
        excellentWagon: Object.assign(opRun(5, "excellentWagon"), { who: OPS.excellentWagon.who + " — 5 machines" }),
    };
    const carts = { lazy: cart("midwood", 0.55, 1), decent: cart("midwood", 0.78), excellent: cart("manhattan", 0.93) };
    return { rows, best: { 1: best(1), 3: best(3), 10: best(10) }, neglect, ops, tables, carVsTruck, helped, alone, cartHelped, bench: BENCH, carts,
        all: { perHour: ops.excellent.perHour + carts.excellent.perHour, minPerHour: Math.round(ops.excellent.workMin / (ops.excellent.days * 0.5) + carts.excellent.minPerHour) } };
}

/** Played hours to the 900,000 penthouse, the route's capital (machines, buy-outs, the truck, the cart) paid back first. */
function pent(perHour, r, more = 0) { return Math.round((900000 + r.capital + (r.car === TRUNK.truck ? EV_CARS[TRUNK.truck].price : 0) + more) / Math.max(1, perHour)); }
if (import.meta.url === `file://${process.argv[1]}`) {
    const R = simAll();
    if (process.argv.includes("--json")) { console.log(JSON.stringify(R)); process.exit(0); }
    console.log("🥤 route sim — 30 game days (15 played hours), dented machines, price " + PRICE.start);
    console.log("machines  round every  net     /played h  /machine·h  round-min  /work-min  /capital  sold");
    for (const r of R.rows) console.log(`${String(r.N).padStart(4)}      ${String(r.R).padStart(4)} days  ${String(r.net).padStart(6)}  ${String(r.perHour).padStart(8)}  ${String(r.perMachineHour).padStart(9)}  ${String(r.workMin).padStart(9)}  ${String(r.perWorkMin).padStart(8)}  ${String(r.perCapital).padStart(8)}  ${r.sold}`);
    console.log("best playable (her rounds ≤ 60 % of the hour):", [1, 3, 10].map(N => `${N}: ${R.best[N] ? R.best[N].perHour + "/h every " + R.best[N].R + " d (" + Math.round(R.best[N].workMin / PLAYED_H) + " min/h of rounds)" : "none"}`).join(" · "));
    for (const k of Object.keys(R.tables)) {
        console.log(`— ${k}: 1…12 machines (rule 14 › More never makes less) —`);
        console.log("  n  /played h  /game day  step  keeps  min/h  price  round  capital  spot added");
        let prev = 0, pstep = 0;
        R.tables[k].forEach((r, i) => { const st = r.perHour - prev; console.log(`${String(r.N).padStart(3)}  ${String(r.perHour).padStart(8)}  ${String(r.perDay).padStart(9)}  ${String(st).padStart(4)}  ${i > 1 ? String(Math.round(100 * st / pstep)).padStart(4) + "%" : "     "}  ${String(r.minPerHour).padStart(5)}  ${String(r.price).padStart(5)}  ${String(r.R).padStart(5)}  ${String(r.capital).padStart(7)}  ${r.spots[r.spots.length - 1]}`); prev = r.perHour; pstep = st; });
    }
    console.log("— the excellent route in her ordinary car (8 cases) vs the Kugeltruck (20): /played h, her min/h —");
    console.log("  " + R.carVsTruck.map((r, i) => `${r.N}: ${r.perHour} (${r.minPerHour}) | ${R.tables.excellent[i].perHour} (${R.tables.excellent[i].minPerHour})`).join(" · "));
    for (const k of Object.keys(R.helped)) {
        console.log(`— ${k} WITH A HELPER (he does a round every game day; she turns up every ${SIM.helperEvery} game days) —`);
        console.log("  n  /played h  /game day  step  her min/h  wage/day  skimmed  caught  (without him: /played h, min/h)");
        let prev = 0; R.helped[k].forEach((r, i) => { const w = R.tables[k][i]; console.log(`${String(r.N).padStart(3)}  ${String(r.perHour).padStart(8)}  ${String(r.perDay).padStart(9)}  ${String(r.perHour - prev).padStart(4)}  ${String(r.herMinPerHour).padStart(9)}  ${String(r.wagePerDay).padStart(8)}  ${String(r.skimmed).padStart(7)}  ${String(r.caught).padStart(6)}  (${w.perHour}, ${w.minPerHour})`); prev = r.perHour; });
    }
    for (const k of Object.keys(R.alone)) { const r = R.alone[k]; console.log(`  left ENTIRELY to him (${k}, ${r.N} machines, 30 game days, she never turns up): till by week ${r.weeklies.map(w => w.join("/")).join(" · ")} · he quits on day ${r.quitDays.join(", ")} · ${r.perHour}/played h`); }
    console.log(`  the excellent 12 + the Gelt Street cart, both run by him: ${R.cartHelped.perHour}/played h for ${R.cartHelped.herMinPerHour} min of HER hour (wage ${R.cartHelped.wagePerDay} a game day) · the 900,000 penthouse ≈ ${pent(R.cartHelped.perHour, { capital: R.cartHelped.capital, car: TRUNK.truck }, CART.price + PERMIT.fee)} played hours`);
    console.log("— against the rest of the game —"); for (const k of Object.keys(R.bench)) console.log("  " + R.bench[k]);
    for (const k of Object.keys(R.ops)) { const r = R.ops[k]; console.log(`  ${r.who}: ${r.perHour}/played h · ${Math.round(r.workMin / (r.days * 0.5))} min/h of rounds · price ${r.price} · a round every ${r.R} d · capital ${r.capital} · per coin of capital ${r.perCapital}${k.startsWith("excellent") ? ` · the 900,000 penthouse ≈ ${pent(r.perHour, r)} played hours (its capital${r.car === TRUNK.truck ? " + the Kugeltruck" : ""} paid back first)` : ""}`); }
    for (const k of Object.keys(R.carts)) { const c = R.carts[k]; console.log(`  🌭 ${k} cart (${c.town}, serves ${Math.round(c.skill * 100)} %): ${c.perLunch} a lunch · ${c.perPlayedMin} a played minute of the line · ${c.perHour}/played h for ${c.minPerHour} min of it`); }
    console.log(`  the excellent operator, machines + the Gelt Street cart: ${R.all.perHour}/played h for ~${R.all.minPerHour} min of each hour · the 900,000 penthouse ≈ ${pent(R.all.perHour, R.ops.excellent, CART.price + PERMIT.fee)} played hours`);
    console.log("neglected (filled once, never visited, collected on day 30):");
    for (const r of R.neglect) console.log(`${String(r.N).padStart(4)}  net ${r.net}  (sold ${r.sold})`);
    console.log("the excellent route's spots (12):", R.tables.excellent[11].spots.join(", "));
}
