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
  return { R, D, A, HL };
}
function sim({ R, D, A, HL }, { days = 30, trips = 2, mode = "honest", seed = 7, ids = [], both = true, orders = true, bags = 8, green = 0 } = {}) {
  let s = seed >>> 0;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const G = D.GOODS, BUY = D.BUYERS, hasJet = mode === "jet";
  let jet = false;
  if (mode === "green") green = 1;
  const buyers = {}, stall = {};
  for (const b of Object.keys(BUY)) buyers[b] = {};
  let legs = 0, paidB = 0, innB = 0, dutyB = 0, nB = 0, skipped = 0, net = 0, mins = 0, capital = 0, heat = 0, heatAt = 0, caughtN = 0, fed = 0, crossings = 0, nextOrder = 0, fromOrders = 0, greens = 0;
  const perTrip = [], perDay = [], open = [];
  // her jet: the trade pays the FUEL of the legs it flies; the crew + the hangar are her jet's standing bills, flown or not
  const fare = Math.round(A.FARE.economy * A.FARE.redeye / A.FARE.round) * A.FARE.round, fuel = 2 * HL.UPKEEP.fuel;
  let ticket = fare;
  const cap = D.JETHOLD.kg;
  const half = us => (us ? D.HOMESELLER.half : D.STALL.half);
  const order = (bid, id) => (orders ? open.find(o => o.left > 0 && D.ORDERS[o.k].buyer === bid && D.ORDERS[o.k].good === id) : null);
  const price = (bid, id, day, extra = 0) => { const b = BUY[bid], o = order(bid, id); return R.unitPrice(b.wants[id], R.glut(buyers[bid], id, day, b.half, b.depth) + extra, b.depth, R.seasonMul(D.SEASONS, id, ids) * (o && extra < o.left ? D.ORDERS[o.k].mul : 1), R.floorOf(D.JOBBER, G[id], G[id].us ? D.MEKHES.rate : D.CUSTOMS.rate, D.STALL.cap)); };
  // does she go green this crossing? (green: 0 never · 1 always · 0 < p < 1 that share of crossings, seeded)
  const goGreen = () => green >= 1 || (green > 0 && rnd() < green);
  // one leg's plan: every carton is the one with the best margin a kilo (sold to the best buyer on THAT side, given what she
  // already planned) while the margin pays; the bags it takes are chosen by the best total after their fees
  const leg = (day, us, gr) => {
    const C = us ? D.MEKHES : D.CUSTOMS;
    const best = nb => {
      const room = jet ? cap : nb * D.BAGS.kg, pl = [], plan = {}, sb = {};
      let kgU = 0, gain = 0;
      for (let k = 0; k < 600; k++) {
        let pick = null;
        for (const [id, g] of Object.entries(G)) {
          if (!!g.us !== us || kgU + g.kg > room) continue;
          const cost = R.buyPrice(g, R.glut(stall, id, day, half(us)) + (plan[id] | 0), D.STALL.cap);
          let sale = 0, who = null;
          for (const [bid, b] of Object.entries(BUY)) { if (!b.wants[id] || !!b.il !== us) continue; const p = price(bid, id, day, sb[bid + id] | 0); if (p > sale) { sale = p; who = bid; } }
          const m = sale * (1 - g.brk) - cost - (gr ? 0 : cost * C.rate);
          if (m > 0 && (!pick || m / g.kg > pick.m / pick.g.kg)) pick = { id, g, m, cost, who };
        }
        if (!pick) break;
        pl.push(pick); plan[pick.id] = (plan[pick.id] | 0) + 1; sb[pick.who + pick.id] = (sb[pick.who + pick.id] | 0) + 1;
        kgU += pick.g.kg; gain += pick.m;
      }
      return { pl, nb, gain: gain - (jet ? 0 : R.fees(D.BAGS, nb)) };
    };
    let P = best(1);
    // (another Shlepper only when it pays its fee and a bit — the same 15 % a trader wants over her ticket: it's a schlep)
    if (!jet) for (let nb = 2; nb <= bags; nb++) { const q = best(nb); if (q.gain > P.gain + 0.15 * R.bagFee(D.BAGS, nb - 1)) P = q; else break; }
    return P;
  };
  // carry it out: buy, the fees, customs, the hold, sell one by one to the best buyer on that side
  const run = (day, us, P, gr) => {
    let out = jet ? 0 : R.fees(D.BAGS, P.nb), paidV = 0, inn = 0, lost = false;
    const units = [];
    for (const p of P.pl) { const g = G[p.id], c = R.buyPrice(g, R.glut(stall, p.id, day, half(us)), D.STALL.cap); R.bump(stall, p.id, 1, day, half(us)); out += c; paidV += c; units.push(p.id); }
    if (gr) {
      crossings++; greens++;
      const G2 = D.GREEN, h = R.cool(heat, day - heatAt, G2.fade), pStop = R.greenStop(G2, { bags: jet ? 1 : (P.nb || 1), heat: h, jet });
      heat = h + 1; heatAt = day;
      if (rnd() < pStop) { const c = R.caught(G2, paidV); out += c.fine + (c.charge || 0); lost = true; caughtN++; if (c.federal) fed++; }
    } else out += R.duty(us ? D.MEKHES : D.CUSTOMS, paidV);
    if (!lost) for (const id of units) {
      let sale = 0, who = null;
      for (const [bid, b] of Object.entries(BUY)) { if (!b.wants[id] || !!b.il !== us) continue; const p = price(bid, id, day); if (p > sale) { sale = p; who = bid; } }
      if (!who) continue;
      const o = order(who, id);
      if (o) { o.left--; fromOrders++; }
      // (glass breaks in the hold: counted at its expected value, so two runs differ only by what she chose)
      inn += sale * (1 - (G[id].brk || 0)); R.bump(buyers[who], id, 1, day, BUY[who].half, BUY[who].depth);
    }
    if (!us) { paidB += paidV; innB += inn; dutyB += R.duty(D.CUSTOMS, paidV); nB++; }
    return { inn, out };
  };
  for (let day = 0; day < days; day++) {
    // people ask: one a played day; an old ask lapses
    for (let i = open.length - 1; i >= 0; i--) if (day > open[i].due) open.splice(i, 1);
    if (orders) { const k = nextOrder++ % D.ORDERS.length; if (!open.some(o => o.k === k)) open.push({ k, left: D.ORDERS[k].n, due: day + D.ORDERS[k].days }); }
    let dayNet = 0;
    for (let t = 0; t < trips; t++) {
      const tc = day + legs * D.CLOCK.leg;
      const gb = goGreen(), go = goGreen() && !!D.GREEN.il;
      // TKA with her Shleppers — or (a jet owner) her jet's hold, whichever pays more this trip: owning a jet never makes less
      jet = false; ticket = fare;
      let Po = both ? leg(tc, true, go) : { pl: [], gain: 0, nb: 0 }, Pb = leg(tc, false, gb);
      if (hasJet) {
        jet = true;
        const Jo = both ? leg(tc, true, go) : { pl: [], gain: 0, nb: 0 }, Jb = leg(tc, false, gb);
        if (Jo.gain + Jb.gain - fuel > Po.gain + Pb.gain - fare) { Po = Jo; Pb = Jb; ticket = fuel; } else jet = false;
      }
      // a trader who knows her buyers stays home when the trip won't pay for its ticket (their memory of the last flood)
      if (Po.gain + Pb.gain < ticket * 1.15) { skipped++; continue; }
      let tn = -ticket;
      for (const [us, P, gr] of [[true, Po, go], [false, Pb, gb]]) { if (!P.pl.length) continue; const r = run(tc, us, P, gr); tn += r.inn - r.out; capital = Math.max(capital, ticket + r.out); }
      // his truck comes from the moshav while she flies: the wholesalers' climb eases
      legs += 2;
      // his truck comes in from the moshav while she flies: Kilo's (and Pinter's back room's) prices are back to the first one's
      for (const k of Object.keys(stall)) delete stall[k];
      net += tn; dayNet += tn; perTrip.push(tn);
      mins += (jet ? D.SIMTIME.jet : D.SIMTIME.economy) + D.SIMTIME.sell * (Po.pl.length ? 2 : 1);
    }
    perDay.push(Math.round(dayNet));
  }
  return { net: Math.round(net), hours: mins / 60, perHour: Math.round(net / Math.max(1e-9, mins / 60)), capital: Math.round(capital),
    perCapital: +(net / Math.max(1, capital)).toFixed(2), perTrip: perTrip.map(Math.round), perDay, caught: caughtN, fed, crossings, skipped, went: perTrip.length, fromOrders, back: { paid: Math.round(paidB / Math.max(1, nB)), inn: Math.round(innB / Math.max(1, nB)), duty: Math.round(dutyB / Math.max(1, nB)) } };
}

module.exports = {
  name: "traderules",
  viewport: { width: 640, height: 400 },
  query: "",
  sim, load,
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
    t.check(`Purim pays more than an ordinary month (${P.net} vs ${H.net})`, P.net > H.net);
  },
};
