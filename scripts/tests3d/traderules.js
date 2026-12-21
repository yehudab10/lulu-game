// 🧳 THE SUITCASE TRADE's money, pure (features/trade/rules.js — ci/trade, roadmap 79 A), run in Node: fast.
//   GOLDEN RULE 5 (+ "Corruption may pay" + "No hard limits"): a 30-played-day sim of the best strategies —
//   HONEST (TKA economy, the red lane), CROOKED (the green lane every time), JET (her own jet's hold, the red lane) — prints
//   coins per played hour + per coin of capital, and proves: returns SHRINK (trip after trip into the same buyers pays
//   less — depth + memory, no counter), the crooked road's expected value is not above the honest one's once fines +
//   seized goods are counted, every bag costs double the one before, a load past `federal` is a federal charge, coins
//   only ever come from NPC buyers.
const path = require("path"), url = require("url");

/** The sim (exported for the report): days × trips a played day, the greedy trader. */
async function load() {
  const base = path.join(__dirname, "..", "..", "3d", "js", "features");
  const R = await import(url.pathToFileURL(path.join(base, "trade", "rules.js")).href);
  const D = await import(url.pathToFileURL(path.join(base, "trade", "data.js")).href);
  const A = await import(url.pathToFileURL(path.join(base, "abroad", "data.js")).href);
  const HL = await import(url.pathToFileURL(path.join(base, "highlife", "data.js")).href);
  const F = await import(url.pathToFileURL(path.join(base, "trade", "farmdata.js")).href);
  return { R, D, A, HL, F };
}
function sim({ R, D, A, HL }, { days = 30, trips = 2, mode = "honest", seed = 7, ids = [], both = true, orders = true, bags = 8, green = 0, way = "lane" } = {}) {
  let s = seed >>> 0;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const G = D.GOODS, BUY = D.BUYERS, GR = D.GREEN, hasJet = mode === "jet";
  let jet = false;
  if (mode === "green") green = 1;
  const buyers = {}, stall = {};
  for (const b of Object.keys(BUY)) buyers[b] = {};
  let legs = 0, paidB = 0, innB = 0, dutyB = 0, nB = 0, skipped = 0, net = 0, mins = 0, capital = 0, caughtN = 0, fed = 0, crossings = 0, nextOrder = 0, fromOrders = 0, greens = 0, saved = 0, lostV = 0, maxP = 0;
  const heat = { us: 0, usAt: 0, il: 0, ilAt: 0 }, firstP = [];
  const perTrip = [], perDay = [], open = [];
  // her jet: the trade pays the FUEL of the legs it flies; the crew + the hangar are her jet's standing bills, flown or not
  const fare = Math.round(A.FARE.economy * A.FARE.redeye / A.FARE.round) * A.FARE.round, fuel = 2 * HL.UPKEEP.fuel;
  let ticket = fare;
  const cap = D.JETHOLD.kg;
  const half = us => (us ? D.HOMESELLER.half : D.STALL.half);
  const side = us => (us ? D.MEKHES : D.CUSTOMS);          // (us = the home → Israel leg: Ben Gurion's customs)
  const order = (bid, id) => (orders ? open.find(o => o.left > 0 && D.ORDERS[o.k].buyer === bid && D.ORDERS[o.k].good === id) : null);
  const price = (bid, id, day, extra = 0) => { const b = BUY[bid], o = order(bid, id); return R.unitPrice(b.wants[id], R.glut(buyers[bid], id, day, b.half, b.depth) + extra, b.depth, R.seasonMul(D.SEASONS, id, ids) * (o && extra < o.left ? D.ORDERS[o.k].mul : 1), R.floorOf(D.JOBBER, G[id], R.rateOf(side(!!G[id].us), G[id]), D.STALL.cap)); };
  // does she go green this crossing? (green: 0 never · 1 always · 0 < p < 1 that share of crossings, seeded) → the way or ""
  const goGreen = () => (green >= 1 || (green > 0 && rnd() < green) ? way : "");
  const wayOf = gr => (gr && jet && gr === "lane" ? "jet" : gr);
  const pStopFor = (us, gr, nb, day) => { const k = us ? "il" : "us", h = R.heatNow(GR, heat[k], heat[k + "At"], day); return R.greenStop(GR, { bags: Math.max(1, nb), heat: h, way: wayOf(gr) }); };
  // one leg's plan: every carton is the one with the best margin a kilo (sold to the best buyer on THAT side, given what she
  // already planned) while the margin pays; the bags it takes are chosen by the best total after their fees — going green,
  // the margin skips the duty (in the box: only its 10 kg) and the bags are chosen by the EXPECTED total (a bigger load is
  // likelier to be stopped: she sees the risk)
  const leg = (tc, us, gr, day) => {
    const C = side(us), BX = GR.ways.box, BR = GR.ways.broker;
    const best = (nb, eq = 1) => {
      const room = jet ? cap : nb * D.BAGS.kg, pl = [], plan = {}, sb = {};
      // the stop chance she can expect for this load (a jet's hold: its kilos in Shlepper-loads — `eq`, settled below)
      const pE = gr ? pStopFor(us, gr, gr === "box" ? 1 : jet ? eq : nb, day) : 0;
      let kgU = 0, gain = 0, paidP = 0, boxKg = 0;
      for (let k = 0; k < 600; k++) {
        let pick = null;
        for (const [id, g] of Object.entries(G)) {
          if (!!g.us !== us || kgU + g.kg > room) continue;
          const cost = R.buyPrice(g, R.glut(stall, id, tc, half(us)) + (plan[id] | 0), D.STALL.cap);
          let sale = 0, who = null;
          for (const [bid, b] of Object.entries(BUY)) { if (!b.wants[id] || !!b.il !== us) continue; const p = price(bid, id, tc, sb[bid + id] | 0); if (p > sale) { sale = p; who = bid; } }
          const free = gr === "lane" || gr === "broker" || (gr === "box" && boxKg + g.kg <= BX.kg);
          // an undeclared carton: no duty unless she's stopped; stopped, the duty + the fine come due —
          //   (caught: the duty + a fine to get it out of the cage — its EXPECTED cost)
          const m = sale * (1 - g.brk) - cost - (free ? pE * (R.rateOf(C, g) + GR.fine) * cost + (gr === "broker" ? cost * BR.cut : 0) : cost * R.rateOf(C, g));
          if (m > 0 && (!pick || m / g.kg > pick.m / pick.g.kg)) pick = { id, g, m, cost, who, free };
        }
        if (!pick) break;
        pl.push(pick); plan[pick.id] = (plan[pick.id] | 0) + 1; sb[pick.who + pick.id] = (sb[pick.who + pick.id] | 0) + 1;
        kgU += pick.g.kg; gain += pick.m; paidP += pick.cost; if (gr === "box" && pick.free) boxKg += pick.g.kg;
      }
      const g0 = gain - (jet ? 0 : R.fees(D.BAGS, nb));
      return { pl, nb, gain: g0, ev: g0, kg: kgU };
    };
    let P = best(1);
    // her jet going green: the load decides the stop chance and the stop chance the load — settle it (a few rounds)
    if (jet && gr && gr !== "box") for (let i = 0; i < 4; i++) { const eq = Math.max(1, Math.ceil(P.kg / D.BAGS.kg)); const q = best(1, eq); const eq2 = Math.max(1, Math.ceil(q.kg / D.BAGS.kg)); P = eq2 <= eq ? q : best(1, eq2); }
    // (another Shlepper only when it pays its fee and a bit — the same 15 % a trader wants over her ticket: it's a schlep)
    if (!jet) for (let nb = 2; nb <= bags; nb++) { const q = best(nb); if (q.ev > P.ev + 0.15 * R.bagFee(D.BAGS, nb - 1)) P = q; else break; }
    return P;
  };
  // carry it out: buy, the fees, customs, the hold, sell one by one to the best buyer on that side
  const run = (tc, us, P, gr, day) => {
    const C = side(us);
    let out = jet ? 0 : R.fees(D.BAGS, P.nb), paidV = 0, inn = 0;
    const units = [];
    for (const p of P.pl) { const g = G[p.id], c = R.buyPrice(g, R.glut(stall, p.id, tc, half(us)), D.STALL.cap); R.bump(stall, p.id, 1, tc, half(us)); out += c; paidV += c; units.push({ g: p.id, paid: c, free: p.free }); }
    const declared = gr ? units.filter(u => !u.free) : units, hidden = gr ? units.filter(u => u.free) : [];
    const dutyAll = R.dutyOn(C, G, units), dutyDecl = R.dutyOn(C, G, declared);
    out += dutyDecl;
    const lost = new Set();
    if (gr && hidden.length) {
      crossings++; greens++;
      const k = us ? "il" : "us", h = R.heatNow(GR, heat[k], heat[k + "At"], day);
      const eqBags = gr === "box" ? 1 : jet ? Math.ceil(R.kg(G, units) / D.BAGS.kg) : (P.nb || 1);
      const pStop = R.greenStop(GR, { bags: eqBags, heat: h, way: wayOf(gr) });
      if (greens <= 2) firstP.push(+pStop.toFixed(3));
      maxP = Math.max(maxP, pStop);
      heat[k] = h + (gr === "broker" ? GR.ways.broker.heat : 1); heat[k + "At"] = day;
      const hv = R.paid(hidden);
      if (gr === "broker") out += Math.round(hv * GR.ways.broker.cut);
      // stopped: seized into the cage — she pays the duty she skipped + the fine to get it out (and the charge goes on her sheet)
      if (rnd() < pStop) { const c = R.caught(GR, hv); out += c.fine + (dutyAll - dutyDecl); caughtN++; if (c.federal) fed++; lostV += c.fine; }
      else saved += dutyAll - dutyDecl;
    }
    for (const u of units) {
      if (lost.has(u)) continue;
      const id = u.g;
      let sale = 0, who = null;
      for (const [bid, b] of Object.entries(BUY)) { if (!b.wants[id] || !!b.il !== us) continue; const p = price(bid, id, tc); if (p > sale) { sale = p; who = bid; } }
      if (!who) continue;
      const o = order(who, id);
      if (o) { o.left--; fromOrders++; }
      // (glass breaks in the hold: counted at its expected value, so two runs differ only by what she chose)
      inn += sale * (1 - (G[id].brk || 0)); R.bump(buyers[who], id, 1, tc, BUY[who].half, BUY[who].depth);
    }
    if (!us) { paidB += paidV; innB += inn; dutyB += dutyAll; nB++; }
    return { inn, out };
  };
  for (let day = 0; day < days; day++) {
    // people ask: one a played day; an old ask lapses
    for (let i = open.length - 1; i >= 0; i--) if (day > open[i].due) open.splice(i, 1);
    if (orders) { const k = nextOrder++ % D.ORDERS.length; if (!open.some(o => o.k === k)) open.push({ k, left: D.ORDERS[k].n, due: day + D.ORDERS[k].days }); }
    let dayNet = 0;
    for (let t = 0; t < trips; t++) {
      const tc = day + legs * D.CLOCK.leg;
      const gb = goGreen(), go = goGreen();
      // TKA with her Shleppers — or (a jet owner) her jet's hold, whichever pays more this trip: owning a jet never makes less
      jet = false; ticket = fare;
      let Po = both ? leg(tc, true, go, day) : { pl: [], gain: 0, ev: 0, nb: 0 }, Pb = leg(tc, false, gb, day);
      if (hasJet) {
        jet = true;
        const Jo = both ? leg(tc, true, go, day) : { pl: [], gain: 0, ev: 0, nb: 0 }, Jb = leg(tc, false, gb, day);
        if (Jo.ev + Jb.ev - fuel > Po.ev + Pb.ev - fare) { Po = Jo; Pb = Jb; ticket = fuel; } else jet = false;
      }
      // a trader who knows her buyers stays home when the trip won't pay for its ticket (their memory of the last flood)
      if (Po.ev + Pb.ev < ticket * 1.15) { skipped++; continue; }
      let tn = -ticket;
      for (const [us, P, gr] of [[true, Po, go], [false, Pb, gb]]) { if (!P.pl.length) continue; const r = run(tc, us, P, gr, day); tn += r.inn - r.out; capital = Math.max(capital, ticket + r.out); }
      legs += 2;
      // his truck comes in from the moshav while she flies: Kilo's (and Pinter's back room's) prices are back to the first one's
      for (const k of Object.keys(stall)) delete stall[k];
      net += tn; dayNet += tn; perTrip.push(tn);
      mins += (jet ? D.SIMTIME.jet : D.SIMTIME.economy) + D.SIMTIME.sell * (Po.pl.length ? 2 : 1);
    }
    perDay.push(Math.round(dayNet));
  }
  return { net: Math.round(net), hours: mins / 60, perHour: Math.round(net / Math.max(1e-9, mins / 60)), capital: Math.round(capital),
    perCapital: +(net / Math.max(1, capital)).toFixed(2), perTrip: perTrip.map(Math.round), perDay, caught: caughtN, fed, crossings, skipped, went: perTrip.length, fromOrders,
    saved: Math.round(saved), lost: Math.round(lostV), firstP, maxP: +maxP.toFixed(2),
    back: { paid: Math.round(paidB / Math.max(1, nB)), inn: Math.round(innB / Math.max(1, nB)), duty: Math.round(dutyB / Math.max(1, nB)) } };
}
/** 🧺 FARM-TO-TABLE (slice 4): 30 played days of rounds — Kugel Acres → her trunk → the Grill / Glatt Mahal (+ the standing order). */
function farmSim({ R, D, F }, { days = 30, rounds = 1, trunk = 8, order = true } = {}) {
  const G = F.FARM_GOODS, W = F.FARM_WANTS, ST = F.STANDING, BUY = D.BUYERS;
  const rec = {}; for (const b of Object.keys(W)) rec[b] = {};
  let net = 0, mins = 0, n = ST.n0, streak = 0, need = ST.grow, went = 0, fromOrder = 0, maxN = n;
  const perDay = [];
  const floor = id => R.floorOf(D.JOBBER, G[id], 0, D.STALL.cap);
  const price = (bid, id, tc, extra = 0, left = 0) => { const b = BUY[bid]; return R.unitPrice(W[bid][id], R.glut(rec[bid], id, tc, b.half, b.depth) + extra, b.depth, (order && bid === ST.who && id === ST.good && extra < left ? ST.mul : 1), floor(id)); };
  for (let day = 0; day < days; day++) {
    let left = order ? n : 0, dayNet = 0;
    const stall = {};
    for (let r = 0; r < rounds; r++) {
      const tc = day + r * F.ROUND.age, plan = {}, sb = {}, pl = [];
      let gain = 0;
      for (let k = 0; k < trunk; k++) {
        let pick = null;
        for (const [id, g] of Object.entries(G)) {
          const cost = R.buyPrice(g, R.glut(stall, id, day, 1) + (plan[id] | 0), D.STALL.cap);
          for (const bid of Object.keys(W)) { const p = price(bid, id, tc, sb[bid + id] | 0, left); const m = p * (1 - g.brk) - cost; if (m > 0 && (!pick || m > pick.m)) pick = { id, bid, m, cost }; }
        }
        if (!pick) break;
        pl.push(pick); plan[pick.id] = (plan[pick.id] | 0) + 1; sb[pick.bid + pick.id] = (sb[pick.bid + pick.id] | 0) + 1; gain += pick.m;
      }
      if (gain < 1) break;                              // (nothing worth the drive)
      went++; mins += F.ROUND.min;
      for (const p of pl) {
        const g = G[p.id], c = R.buyPrice(g, R.glut(stall, p.id, day, 1), D.STALL.cap); R.bump(stall, p.id, 1, day, 1);
        const sale = price(p.bid, p.id, tc, 0, left);
        if (order && p.bid === ST.who && p.id === ST.good && left > 0) { left--; fromOrder++; }
        R.bump(rec[p.bid], p.id, 1, tc, BUY[p.bid].half, BUY[p.bid].depth);
        const v = sale * (1 - g.brk) - c; net += v; dayNet += v;
      }
    }
    // the standing order: kept → a streak (grows by one, the next growth a day longer); missed → one crate less (never < min)
    if (order) { if (left <= 0) { if (++streak >= need) { n++; need++; streak = 0; maxN = Math.max(maxN, n); } } else { n = Math.max(ST.min, n - 1); streak = 0; } }
    perDay.push(Math.round(dayNet));
  }
  return { net: Math.round(net), hours: mins / 60, perHour: Math.round(net / Math.max(1e-9, mins / 60)), went, fromOrder, maxN, perDay };
}
/** The mean of a strategy over seeds (the green lane is a dice roll; the honest road isn't). */
function simMean(M, o, seeds = 8) {
  const rs = []; for (let k = 1; k <= seeds; k++) rs.push(sim(M, Object.assign({}, o, { seed: k })));
  const avg = f => Math.round(rs.reduce((a, r) => a + r[f], 0) / rs.length);
  return { net: avg("net"), caught: avg("caught"), crossings: avg("crossings"), fed: avg("fed"), saved: avg("saved"), lost: avg("lost"), hours: rs[0].hours,
    min: Math.min(...rs.map(r => r.net)), max: Math.max(...rs.map(r => r.net)), firstP: rs[0].firstP, maxP: Math.max(...rs.map(r => r.maxP)), perHour: Math.round(avg("net") / rs[0].hours) };
}

module.exports = {
  name: "traderules",
  viewport: { width: 640, height: 400 },
  query: "",
  sim, simMean, farmSim, load,
  async run(t) {
    const M = await load(), { R, D } = M;
    t.check("the switch is ON in the source", D.SWITCH.on === true);
    // ── the world's limits, not a counter ──
    t.check("each trade bag costs a little more than the one before (75, 100, 125…) — a slope, never a wall", R.bagFee(D.BAGS, 0) === D.BAGS.fee && R.bagFee(D.BAGS, 1) - R.bagFee(D.BAGS, 0) === D.BAGS.step && R.bagFee(D.BAGS, 3) === D.BAGS.fee + 3 * D.BAGS.step && R.bagFee(D.BAGS, 1) < 2 * R.bagFee(D.BAGS, 0));
    const run = R.sellRun(100, 0, 3, 1, 8);
    t.check(`a buyer pays less for every next unit (${run.join(", ")})`, run.every((p, i) => i === 0 || p < run[i - 1]) && run[7] < 15);
    const flo = id => R.floorOf(D.JOBBER, D.GOODS[id], D.GOODS[id].us ? D.MEKHES.rate : D.CUSTOMS.rate, D.STALL.cap), fl = flo("halva"), runF = R.sellRun(D.BUYERS.pinter.wants.halva, 0, D.BUYERS.pinter.depth, 1, 40, fl);
    t.check(`…but never below the jobber's floor (${runF.slice(0, 4).join(", ")} … ${runF[39]} ≥ ${fl})`, runF.every((p, i) => p >= fl && (i === 0 || p <= runF[i - 1])) && runF[39] <= fl + 1);
    // the floor clears the dearest carton + the dearer duty, for every good: one more carton never LOSES (golden rule 14)
    const worst = Object.entries(D.GOODS).map(([id, g]) => [id, flo(id) - R.buyPrice(g, 1e6, D.STALL.cap) * (1 + (g.us ? D.MEKHES.rate : D.CUSTOMS.rate))]).sort((x, y) => x[1] - y[1])[0];
    t.check(`the floor clears the dearest carton + duty for every good (worst: ${worst[0]} by ${worst[1].toFixed(1)})`, worst[1] >= 0);
    // …and a carton at the floor never pays its kilos' share of a bag or of a jet's fuel (no floor faucet)
    const perKg = Math.max(...Object.entries(D.GOODS).map(([id, g]) => (flo(id) - R.buyPrice(g, 1e6, D.STALL.cap) * (1 + (g.us ? D.MEKHES.rate : D.CUSTOMS.rate))) / g.kg));
    t.check(`at the floor a kilo earns ≤ ${perKg.toFixed(2)} (his dearest) — under a bag's fee a kilo (${(D.BAGS.fee / D.BAGS.kg).toFixed(2)}) and the jet's fuel a kilo (${(M.HL.UPKEEP.fuel / D.JETHOLD.kg).toFixed(2)})`, perKg < D.BAGS.fee / D.BAGS.kg && perKg < M.HL.UPKEEP.fuel / D.JETHOLD.kg);
    const rec = {}; R.bump(rec, "halva", 6, 0, 3);
    t.check(`a flood is remembered, then fades (6 → ${R.glut(rec, "halva", 3, 3).toFixed(1)} after 3 days → ${R.glut(rec, "halva", 12, 3).toFixed(2)} after 12)`, Math.abs(R.glut(rec, "halva", 3, 3) - 3) < 1e-9 && R.glut(rec, "halva", 12, 3) < 0.5);
    const ap = (g, d) => Math.exp(-R.refill(g, d, 1, 3) / 3);
    t.check(`a buyer's appetite refills — what's missing halves a played day, a big flood as fast as a small one (12 → ${ap(12, 1).toFixed(2)}, 3 → ${ap(3, 1).toFixed(2)} after a day)`, Math.abs(ap(12, 1) - (1 - (1 - Math.exp(-4)) / 2)) < 1e-9 && ap(12, 1) > 0.5 && ap(3, 1) > ap(12, 1));
    t.check("the wholesaler's price climbs as she clears him — toward his cap, never past it", R.buyPrice(D.GOODS.silver, 5, D.STALL.cap) > R.buyPrice(D.GOODS.silver, 0, D.STALL.cap) && R.buyPrice(D.GOODS.silver, 1e6, D.STALL.cap) <= Math.round(D.GOODS.silver.buy * D.STALL.cap));
    t.check("duty only past the allowance", R.duty(D.CUSTOMS, D.CUSTOMS.allowance) === 0 && R.duty(D.CUSTOMS, 2300) === Math.round(2000 * D.CUSTOMS.rate));
    t.check("dates go off; halva doesn't", R.spoiled(D.GOODS.dates, 0, D.GOODS.dates.spoil) && !R.spoiled(D.GOODS.halva, 0, 999));
    t.check("the calendar moves prices (Purim's Pufflach, Pesach's)", R.seasonMul(D.SEASONS, "puff", ["purim"]) > 1.2 && R.seasonMul(D.SEASONS, "puff", ["pesachPrep"]) < 0.8);
    // ── 🟩 the green lane (slice 3): a gamble, never a sure loss ──
    t.check(`the first walk down the green lane: about 1 in 5–6 stopped (${R.greenStop(D.GREEN, { bags: 1 }).toFixed(2)})`, Math.abs(R.greenStop(D.GREEN, { bags: 1 }) - 1 / 5.5) < 0.02);
    t.check("…likelier with more bags, a file, the same trick again (Officer Plotz's interest)", R.greenStop(D.GREEN, { bags: 3 }) > R.greenStop(D.GREEN, { bags: 1 }) && R.greenStop(D.GREEN, { file: true }) > R.greenStop(D.GREEN, {}) && R.greenStop(D.GREEN, { heat: 2 }) > R.greenStop(D.GREEN, {}));
    t.check(`…and his interest cools with played days (2 → ${R.heatNow(D.GREEN, 2, 0, D.GREEN.fade).toFixed(1)} after ${D.GREEN.fade})`, Math.abs(R.heatNow(D.GREEN, 2, 0, D.GREEN.fade) - 1) < 1e-9);
    t.check("Shimmy's guy stops fewer; the box marked BOOKS is looked at twice; her jet's stand has fewer eyes", R.greenStop(D.GREEN, { way: "broker" }) < R.greenStop(D.GREEN, {}) && R.greenStop(D.GREEN, { way: "box" }) > R.greenStop(D.GREEN, {}) && R.greenStop(D.GREEN, { way: "jet" }) < R.greenStop(D.GREEN, {}));
    const cs = R.caught(D.GREEN, 500), cb = R.caught(D.GREEN, D.GREEN.federal + 1);
    t.check(`caught: a fine in proportion (${cs.fine} on 500) + the charge — small "${cs.charge}", over ${D.GREEN.federal} "${cb.charge}"`, cs.fine === Math.round(500 * D.GREEN.fine) && cs.charge === "UNDECLARED GOODS (CUSTOMS FINE)" && !cs.federal && cb.federal && cb.charge === "SMUGGLING (FEDERAL)");
    t.check("a healed save is safe", (() => { const S = R.heal({ where: "weird", carry: [{ g: 1 }, { g: "halva", paid: "40" }], bags: -3 }); return S.where === "" && S.carry.length === 1 && S.bags === 0; })());

    // ── the sim: 30 played days ──
    const S1 = sim(M, { mode: "honest", trips: 1, both: false, orders: false });
    const TR = [1, 2, 3, 4].map(trips => sim(M, { mode: "honest", trips })), [H1, H] = TR;
    const JT = [1, 2, 3, 4].map(trips => sim(M, { mode: "jet", trips })), J = JT[2];
    const BG = [1, 2, 3, 4, 5, 6].map(bags => sim(M, { mode: "honest", trips: 1, bags }));
    const P = sim(M, { mode: "honest", trips: 2, ids: ["purim"] });
    const line = (n, r) => `${n}: went ${r.went}× (stayed home ${r.skipped}×) · ${r.net} net over ${r.hours.toFixed(1)} h played → ${r.perHour}/h · capital ${r.capital} → ×${r.perCapital} · trips ${r.perTrip.slice(0, 4).join(", ")} … ${r.perTrip.slice(-2).join(", ")}`;
    const steps = a => a.map((x, i) => x - (i ? a[i - 1] : 0)), keep = a => { const st = steps(a); return st.slice(1).map((g, i) => g / st[i]); };
    const pct = a => keep(a).map(k => Math.round(100 * k) + " %").join(", ");
    console.log("    [trade sim] " + line("SLICE 1 ONLY (one way, no orders), 1 trip/day", S1));
    for (const [i, r] of TR.entries()) console.log("    [trade sim] " + line(`HONEST ${i + 1} trip${i ? "s" : ""}/day`, r) + (i ? "" : ` · ${r.fromOrders} units on named orders`));
    for (const [i, r] of JT.entries()) console.log("    [trade sim] " + line(`HER JET (or TKA, whichever pays) ${i + 1}/day`, r));
    console.log(`    [trade sim] BAGS 1…6 (1 trip/day): ${BG.map(r => r.net).join(" · ")} — each step keeps ${pct(BG.map(r => r.net))}`);
    console.log(`    [trade sim] TRIPS 1…4 a day: ${TR.map(r => r.net).join(" · ")} — each step keeps ${pct(TR.map(r => r.net))} · per played hour ${TR.map(r => r.perHour).join(" → ")}`);
    console.log(`    [trade sim] JET 1…4 a day: ${JT.map(r => r.net).join(" · ")} — each step keeps ${pct(JT.map(r => r.net))} · per played hour ${JT.map(r => r.perHour).join(" → ")}`);
    console.log("    [trade sim] " + line("HONEST at Purim, 2/day", P));
    // ── GOLDEN RULE 14 › "More never makes less": every total higher than the one before ──
    const up = a => a.every((x, i) => i === 0 || x > a[i - 1]);
    const upOrFlat = a => a.every((x, i) => i === 0 || x >= a[i - 1]);
    t.check(`MORE TRIPS NEVER MAKE LESS: 1…4 a day ${TR.map(r => r.net).join(" < ")} — each step keeps ≥ 50 % of the last (${pct(TR.map(r => r.net))})`, up(TR.map(r => r.net)) && keep(TR.map(r => r.net)).every(k => k >= 0.5));
    t.check(`…per played hour falls gently (${TR.map(r => r.perHour).join(" → ")}/h), never below half the first`, TR.every((r, i) => i === 0 || r.perHour <= TR[i - 1].perHour) && TR[3].perHour >= TR[0].perHour / 2);
    // bags: she uses as many as pay (a Shlepper she owns but doesn't fill changes nothing) — never less, and each one she fills adds
    const bn = BG.map(r => r.net), used = bn.findIndex((x, i) => i > 0 && x - bn[i - 1] < 0.02 * bn[0]);
    t.check(`MORE BAGS NEVER MAKE LESS: 1…6 bags ${bn.join(" ≤ ")} (steps keep ${pct(bn)}; past ${used < 0 ? 6 : used} bags they don't pay their fee and she leaves them home)`, upOrFlat(bn) && up(bn.slice(0, 4)));
    t.check(`OWNING A JET NEVER MAKES LESS: jet ≥ suitcase at 1…4 trips a day (${JT.map((r, i) => r.net + " ≥ " + TR[i].net).join(", ")}) and rises with trips`, JT.every((r, i) => r.net >= TR[i].net) && up(JT.map(r => r.net)));
    t.check(`an honest trader comes out ahead over 30 played days (${H1.net})`, H1.net > 0);
    t.check(`…the first trip pays the most; after it the buyers remember (${H1.perTrip[0]} → ${H1.perTrip[1]})`, H1.perTrip[1] < H1.perTrip[0]);
    t.check(`…a second trip a day adds less than the first (1/day ${H1.net} · 2/day ${H.net} < 2×)`, H.net < 2 * H1.net);
    t.check(`both ways + named orders pay more than one way cold (${H1.net} vs ${S1.net})`, H1.net > S1.net && H1.fromOrders > 0);
    // golden rule 5: no faucet — the ceiling a played hour is stated and held
    const CEIL = { suitcase: 1600, jet: 2000 };   // (the suitcase's worst case is a Purim that lasted a month)
    t.check(`NO FAUCET: the suitcase's best hour (Purim too) ${Math.max(P.perHour, ...TR.map(r => r.perHour))} ≤ ${CEIL.suitcase}/h, the jet's ${Math.max(...JT.map(r => r.perHour))} ≤ ${CEIL.jet}/h (before its standing bills)`, Math.max(P.perHour, ...TR.map(r => r.perHour)) <= CEIL.suitcase && Math.max(...JT.map(r => r.perHour)) <= CEIL.jet);
    // ── 🟩 the green lane over 30 played days: never / sometimes / always, the box, Shimmy, her jet (40 seeds each) ──
    const GS = [["never (honest)", { mode: "honest", trips: 1 }], ["sometimes (⅓ of crossings)", { mode: "honest", trips: 1, green: 1 / 3 }], ["always the green lane", { mode: "honest", trips: 1, green: 1 }],
      ["always the box marked BOOKS", { mode: "honest", trips: 1, green: 1, way: "box" }], ["always Shimmy's guy", { mode: "honest", trips: 1, green: 1, way: "broker" }],
      ["her jet, always green", { mode: "jet", trips: 1, green: 1 }]].map(([n, o]) => [n, simMean(M, o, 40)]);
    const hon = GS[0][1].net;
    for (const [n, r] of GS) console.log(`    [trade green] ${n}: mean ${r.net} (${Math.round(100 * r.net / hon)} % of honest) · worst seed ${r.min} · best ${r.max} · stopped ${r.caught} of ${r.crossings} crossings (federal ${r.fed}) · duty saved ${r.saved} · fines ${r.lost} · first stop chance ${r.firstP[0] || "—"} · highest ${r.maxP}`);
    const [, gSome] = GS[1], [, gAll] = GS[2], [, gBox] = GS[3], [, gBro] = GS[4], [, gJet] = GS[5];
    t.check(`ALWAYS GREEN is a gamble, slightly BELOW honest over the long run (${gAll.net} = ${Math.round(100 * gAll.net / hon)} % of ${hon})`, gAll.net < hon && gAll.net > 0.7 * hon);
    t.check(`…never ruinous: even the unluckiest month comes out ahead (worst seed ${gAll.min}), never a sure loss`, gAll.min > 0 && gAll.max > hon);
    t.check(`…every crooked way's long run is below honest (sometimes ${gSome.net} · box ${gBox.net} · Shimmy ${gBro.net} · ≤ ${hon})`, gSome.net <= hon && gBox.net < hon && gBro.net < hon);
    t.check(`…owning a jet never makes the crooked road worse either (${gJet.net} ≥ ${gAll.net})`, gJet.net >= gAll.net);
    // ── 🧺 FARM-TO-TABLE (slice 4): Kugel Acres → her trunk → the kitchens + Chef Baruch's standing order ──
    const FT = [4, 6, 8, 10, 12, 16, 20].map(trunk => farmSim(M, { trunk })), FR = [1, 2, 3, 4].map(rounds => farmSim(M, { rounds })), F0 = farmSim(M, { order: false });
    console.log(`    [farm sim] TRUNK 4·6·8·10·12·16·20 crates (1 round a day): ${FT.map(r => r.net).join(" · ")} — per played hour ${FT.map(r => r.perHour).join(" → ")}`);
    console.log(`    [farm sim] ROUNDS 1…4 a day (8 crates): ${FR.map(r => r.net).join(" · ")} — each step keeps ${pct(FR.map(r => r.net))} · per played hour ${FR.map(r => r.perHour).join(" → ")}`);
    console.log(`    [farm sim] without the standing order: ${F0.net} (${F0.perHour}/h) · with it ${FT[2].net} (${FR[0].fromOrder} crates on the order, it grew to ${FR[0].maxN} a day)`);
    t.check(`FARM: a bigger trunk never makes less (${FT.map(r => r.net).join(" < ")})`, up(FT.map(r => r.net)));
    t.check(`FARM: more rounds a day never make less — each step keeps ≥ 50 % (${pct(FR.map(r => r.net))})`, up(FR.map(r => r.net)) && keep(FR.map(r => r.net)).every(k => k >= 0.5));
    t.check(`FARM: Chef Baruch's standing order pays more than selling cold (${FT[2].net} > ${F0.net}) and grows when she keeps it (${FR[0].maxN} > ${M.F.STANDING.n0})`, FT[2].net > F0.net && FR[0].maxN > M.F.STANDING.n0);
    t.check(`FARM: no faucet — the best hour (the Kugeltruck) ${Math.max(...FT.map(r => r.perHour))} ≤ 1,000/h; an ordinary trunk ${FT[2].perHour}/h`, Math.max(...FT.map(r => r.perHour)) <= 1000 && FT[2].perHour <= 700);
    t.check("FARM: the floor clears Yankel's dearest crate (one more crate never loses)", Object.values(M.F.FARM_GOODS).every(g => R.floorOf(D.JOBBER, g, 0, D.STALL.cap) >= R.buyPrice(g, 1e6, D.STALL.cap)));
    // the green lane at TWO trips a day: stopped more often (Plotz's interest climbs, she sees it), the cost still in proportion
    const g2 = simMean(M, { mode: "honest", trips: 2, green: 1 }, 40), h2 = TR[1].net;
    console.log(`    [trade green] always green, 2 trips a day: mean ${g2.net} (${Math.round(100 * g2.net / h2)} % of honest ${h2}) · worst ${g2.min} · stopped ${g2.caught} of ${g2.crossings} (federal ${g2.fed}) · ${g2.perHour}/h`);
    t.check(`…two green walks a day is no cliff: below honest, still ahead in the worst month (${g2.net} of ${h2}, worst ${g2.min})`, g2.net < h2 && g2.net > 0.6 * h2 && g2.min > 0);
    // the lazy trader: one bag — well under a decent route / earn's decent hour
    //   (one way + no orders + one bag never covers a 900 ticket: that trader stays home — 0, never a loss)
    const LZ = BG[0], LZ1 = sim(M, { mode: "honest", trips: 1, both: false, orders: false, bags: 1 });
    console.log(`    [trade sim] LAZY (one bag, 1 trip/day): ${LZ.net} over 30 days · ${LZ.perHour}/h · one way + no orders + one bag: ${LZ1.net} (went ${LZ1.went}×)`);
    t.check(`the lazy trader earns well under a decent route (${LZ.perHour}/h < 432/h)`, LZ.perHour > 0 && LZ.perHour < 432);
    t.check(`Purim pays more than an ordinary month (${P.net} vs ${H.net})`, P.net > H.net);
  },
};
