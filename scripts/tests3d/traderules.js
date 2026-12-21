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
function sim({ R, D, A, HL }, { days = 30, trips = 2, mode = "honest", seed = 7, ids = [], both = true, orders = true, maxBags = 8, careful = false } = {}) {
  let s = seed >>> 0;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const G = D.GOODS, BUY = D.BUYERS, jet = mode === "jet";
  const buyers = {}, stall = {};
  for (const b of Object.keys(BUY)) buyers[b] = {};
  let skipped = 0, net = 0, mins = 0, capital = 0, heat = 0, heatAt = 0, caughtN = 0, fed = 0, crossings = 0, nextOrder = 0, fromOrders = 0;
  const perTrip = [], perDay = [], open = [];
  const ticket = jet ? 2 * HL.UPKEEP.fuel + 0 : Math.round(A.FARE.economy * A.FARE.redeye / A.FARE.round) * A.FARE.round;
  const crewDay = jet ? HL.UPKEEP.crew / 7 : 0;
  const cap = jet ? D.JETHOLD.kg : Infinity;
  const gx = g => (jet ? Object.assign({}, g, { supply: g.supply * D.JETHOLD.pallet }) : g);     // (the pallet sellers talk to a hold)
  const order = (bid, id) => (orders ? open.find(o => o.left > 0 && D.ORDERS[o.k].buyer === bid && D.ORDERS[o.k].good === id) : null);
  const price = (bid, id, day, extra = 0) => { const b = BUY[bid], o = order(bid, id); return R.unitPrice(b.wants[id], R.glut(buyers[bid], id, day, b.half) + extra, b.depth, R.seasonMul(D.SEASONS, id, ids) * (o && extra < o.left ? D.ORDERS[o.k].mul : 1), b.floor); };
  // one leg's plan: every carton is the one with the best margin a kilo (sold to the best buyer on THAT side, given what she
  // already planned) while the margin pays; the bags it takes are chosen by the best total after their fees
  const leg = (day, us) => {
    const C = us ? D.MEKHES : D.CUSTOMS;
    const best = nb => {
      const room = jet ? cap : nb * D.BAGS.kg, pl = [], plan = {}, sb = {};
      let kgU = 0, gain = 0;
      for (let k = 0; k < 400; k++) {
        let pick = null;
        for (const [id, g] of Object.entries(G)) {
          if (!!g.us !== us || kgU + g.kg > room) continue;
          const cost = R.buyPrice(gx(g), R.glut(stall, id, day, us ? D.HOMESELLER.half : D.STALL.half) + (plan[id] | 0));
          let sale = 0, who = null;
          for (const [bid, b] of Object.entries(BUY)) { if (!b.wants[id] || !!b.il !== us) continue; const p = price(bid, id, day, sb[bid + id] | 0); if (p > sale) { sale = p; who = bid; } }
          const m = sale * (1 - g.brk) - cost - (mode === "green" && !us ? 0 : cost * C.rate);
          if (m > cost * 0.25 && (!pick || m / g.kg > pick.m / pick.g.kg)) pick = { id, g, m, cost, who };
        }
        if (!pick) break;
        pl.push(pick); plan[pick.id] = (plan[pick.id] | 0) + 1; sb[pick.who + pick.id] = (sb[pick.who + pick.id] | 0) + 1;
        kgU += pick.g.kg; gain += pick.m;
      }
      return { pl, nb, gain: gain - (jet ? 0 : R.fees(D.BAGS, nb)) };
    };
    let P = best(1);
    if (!jet) for (let nb = 2; nb <= maxBags; nb++) { const q = best(nb); if (q.gain > P.gain * 1.08) P = q; else break; }   // (another bag only when it clearly pays)
    return P;
  };
  // carry it out: buy, the fees, customs, the hold, sell one by one to the best buyer on that side
  const run = (day, us, P) => {
    let out = jet ? 0 : R.fees(D.BAGS, P.nb), paidV = 0, inn = 0, lost = false;
    const units = [];
    for (const p of P.pl) { const g = G[p.id], h = us ? D.HOMESELLER.half : D.STALL.half, c = R.buyPrice(gx(g), R.glut(stall, p.id, day, h)); R.bump(stall, p.id, 1, day, h); out += c; paidV += c; units.push(p.id); }
    const hNow = R.cool(heat, day - heatAt, D.GREEN.fade), pNow = R.greenStop(D.GREEN, { bags: P.nb || 1, heat: hNow });
    if (!us && mode === "green" && !(careful && pNow > 0.26)) {
      crossings++;
      const h = hNow, pStop = pNow;
      heat = h + 1; heatAt = day;
      if (rnd() < pStop) { const c = R.caught(D.GREEN, paidV); out += c.fine; lost = true; caughtN++; if (c.federal) fed++; }
    } else out += R.duty(us ? D.MEKHES : D.CUSTOMS, paidV);
    if (!lost) for (const id of units) {
      if (G[id].brk && rnd() < G[id].brk) continue;
      let sale = 0, who = null;
      for (const [bid, b] of Object.entries(BUY)) { if (!b.wants[id] || !!b.il !== us) continue; const p = price(bid, id, day); if (p > sale) { sale = p; who = bid; } }
      if (!who) continue;
      const o = order(who, id);
      if (o) { o.left--; fromOrders++; }
      inn += sale; R.bump(buyers[who], id, 1, day, BUY[who].half);
    }
    return { inn, out };
  };
  for (let day = 0; day < days; day++) {
    // people ask: one a played day; an old ask lapses
    for (let i = open.length - 1; i >= 0; i--) if (day > open[i].due) open.splice(i, 1);
    if (orders) { const k = nextOrder++ % D.ORDERS.length; if (!open.some(o => o.k === k)) open.push({ k, left: D.ORDERS[k].n, due: day + D.ORDERS[k].days }); }
    let dayNet = 0, flew = false;
    for (let t = 0; t < trips; t++) {
      const Po = both ? leg(day, true) : { pl: [], gain: 0, nb: 0 }, Pb = leg(day, false);
      // a trader who knows her buyers stays home when the trip won't pay for its ticket (their memory of the last flood)
      if (Po.gain + Pb.gain < ticket * (jet ? 1.05 : t ? 1.6 : 1.15)) { skipped++; continue; }
      let tn = -ticket;
      for (const [us, P] of [[true, Po], [false, Pb]]) { if (!P.pl.length) continue; const r = run(day, us, P); tn += r.inn - r.out; capital = Math.max(capital, ticket + r.out); }
      net += tn; dayNet += tn; perTrip.push(tn); flew = true;
      mins += (jet ? D.SIMTIME.jet : D.SIMTIME.economy) + D.SIMTIME.sell * (Po.pl.length ? 2 : 1);
    }
    if (flew) { net -= crewDay; dayNet -= crewDay; }      // (the crew is paid for the days she uses them — the trader's share)
    perDay.push(Math.round(dayNet));
  }
  return { net: Math.round(net), hours: mins / 60, perHour: Math.round(net / Math.max(1e-9, mins / 60)), capital: Math.round(capital),
    perCapital: +(net / Math.max(1, capital)).toFixed(2), perTrip: perTrip.map(Math.round), perDay, caught: caughtN, fed, crossings, skipped, went: perTrip.length, fromOrders };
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
    t.check("every trade bag costs double the one before (75, 150, 300…)", R.bagFee(D.BAGS, 0) === D.BAGS.fee && R.bagFee(D.BAGS, 1) === 2 * D.BAGS.fee && R.bagFee(D.BAGS, 3) === 8 * D.BAGS.fee);
    const run = R.sellRun(100, 0, 3, 1, 8);
    t.check(`a buyer pays a little less for every next unit, down to a floor (${run.join(", ")})`, run.every((p, i) => i === 0 || p <= run[i - 1]) && run[1] < run[0] && run[7] === 50);
    // MORE NEVER MAKES LESS: selling n+1 to a buyer never totals less than n; every floor sits above the source cost + duty
    let mono = true;
    for (const b of Object.values(D.BUYERS)) for (const [id, w] of Object.entries(b.wants)) { let tot = 0, prev = -1; for (const p of R.sellRun(w, 0, b.depth, 1, 60, b.floor)) { tot += p; if (tot <= prev) mono = false; prev = tot; } }
    t.check("more never makes less: n+1 units always total more than n, for every buyer and good", mono);
    const under = [];
    for (const b of Object.values(D.BUYERS)) for (const [id, w] of Object.entries(b.wants)) { const g = D.GOODS[id], C = g.us ? D.MEKHES : D.CUSTOMS; if (w * b.floor <= g.buy * (1 + C.rate)) under.push(id + "@" + b.name); }
    t.check(`every buyer's floor is above the good's price at the source + duty (${under.join(", ") || "all"})`, !under.length);
    t.check("the small customs charge is a fine, not federal time; the big one is federal", !/SMUGGLING|CUSTOMS FRAUD/.test(D.GREEN.charge) && /SMUGGLING/.test(D.GREEN.fedCharge));
    const rec = {}; R.bump(rec, "halva", 6, 0, 3);
    t.check(`a flood is remembered, then fades (6 → ${R.glut(rec, "halva", 3, 3).toFixed(1)} after 3 days → ${R.glut(rec, "halva", 12, 3).toFixed(2)} after 12)`, Math.abs(R.glut(rec, "halva", 3, 3) - 3) < 1e-9 && R.glut(rec, "halva", 12, 3) < 0.5);
    t.check("the wholesaler's price climbs as she clears him", R.buyPrice(D.GOODS.silver, 5) > 2 * R.buyPrice(D.GOODS.silver, 0));
    t.check("duty only past the allowance", R.duty(D.CUSTOMS, D.CUSTOMS.allowance) === 0 && R.duty(D.CUSTOMS, 2300) === Math.round(2000 * D.CUSTOMS.rate));
    t.check("dates go off; halva doesn't", R.spoiled(D.GOODS.dates, 0, D.GOODS.dates.spoil) && !R.spoiled(D.GOODS.halva, 0, 999));
    t.check("the calendar moves prices (Purim's Pufflach, Pesach's)", R.seasonMul(D.SEASONS, "puff", ["purim"]) > 1.2 && R.seasonMul(D.SEASONS, "puff", ["pesachPrep"]) < 0.8);
    t.check("the green lane gets likelier with more bags, a file, the same trick again", R.greenStop(D.GREEN, { bags: 3 }) > R.greenStop(D.GREEN, { bags: 1 }) && R.greenStop(D.GREEN, { file: true }) > R.greenStop(D.GREEN, {}) && R.greenStop(D.GREEN, { heat: 2 }) > R.greenStop(D.GREEN, {}));
    t.check("past the size it's a federal charge", R.caught(D.GREEN, D.GREEN.federal + 1).federal && !R.caught(D.GREEN, 500).federal);
    t.check("a healed save is safe", (() => { const S = R.heal({ where: "weird", carry: [{ g: 1 }, { g: "halva", paid: "40" }], bags: -3 }); return S.where === "" && S.carry.length === 1 && S.bags === 0; })());

    // ── the sim: 30 played days ──
    const S1 = sim(M, { mode: "honest", trips: 1, both: false, orders: false });
    const H = sim(M, { mode: "honest", trips: 2 }), H1 = sim(M, { mode: "honest", trips: 1 }), C = sim(M, { mode: "green", trips: 2 }), J = sim(M, { mode: "jet", trips: 3 });
    const Cs = [1, 2, 3, 4, 5, 6, 7, 8].map(seed => sim(M, { mode: "green", trips: 2, seed }).net), Cmean = Cs.reduce((a, b) => a + b, 0) / Cs.length;
    const P = sim(M, { mode: "honest", trips: 2, ids: ["purim"] });
    const line = (n, r) => `${n}: went ${r.went}× (stayed home ${r.skipped}×) · ${r.net} net over ${r.hours.toFixed(1)} h played → ${r.perHour}/h · capital ${r.capital} → ×${r.perCapital} · trips ${r.perTrip.slice(0, 4).join(", ")} … ${r.perTrip.slice(-2).join(", ")}`;
    console.log("    [trade sim] " + line("SLICE 1 ONLY (one way, no orders), 1 trip/day", S1));
    console.log("    [trade sim] " + line("HONEST 1 trip/day", H1) + ` · ${H1.fromOrders} units on named orders`);
    console.log("    [trade sim] " + line("HONEST 2 trips/day", H));
    console.log("    [trade sim] " + line("CROOKED green lane", C) + ` · caught ${C.caught}/${C.crossings} (federal ${C.fed}) · mean of 8 seeds ${Math.round(Cmean)}`);
    console.log("    [trade sim] " + line("JET 3 trips/day", J));
    console.log("    [trade sim] " + line("HONEST at Purim", P));
    const B1 = sim(M, { mode: "honest", trips: 1, maxBags: 1 }), CC = [1, 2, 3, 4, 5, 6, 7, 8].map(seed => sim(M, { mode: "green", trips: 1, seed, careful: true, maxBags: 2 }));
    const CCm = Math.round(CC.reduce((a, r) => a + r.net, 0) / CC.length), CCc = CC.reduce((a, r) => a + r.caught, 0), CCx = CC.reduce((a, r) => a + r.crossings, 0);
    console.log("    [trade sim] " + line("HONEST 1 bag only", B1));
    console.log(`    [trade sim] CAREFUL CROOK (≤ 2 bags, green only while the odds look ≤ 26 %, 1 trip/day): mean of 8 seeds ${CCm} · caught ${CCc} of ${CCx} green walks`);
    console.log(`    [trade sim] MORE NEVER MAKES LESS: 1 bag ${B1.net} → up to 8 bags ${H1.net} → 2 trips/day ${H.net} → the jet ${J.net}`);
    t.check(`more never makes less: more bags ≥ one bag (${H1.net} ≥ ${B1.net})`, H1.net >= B1.net);
    t.check(`more never makes less: 2 trips a day ≥ 1 (${H.net} ≥ ${H1.net})`, H.net >= H1.net);
    t.check(`more never makes less: her jet ≥ the bags (${J.net} ≥ ${H.net})`, J.net >= H.net);
    t.check(`the careful crook's green lane is a gamble below honest, not a furnace (mean ${CCm} vs honest ${H1.net}; caught ${CCc}/${CCx})`, CCm < H1.net && CCm > -H1.net && CCc > 0);
    t.check(`an honest trader comes out ahead over 30 played days (${H.net})`, H.net > 0);
    t.check(`…the first trip pays the most; returns SHRINK with more trips into the same buyers (${H.perTrip[0]} → ${H.perTrip[1]})`, H.perTrip[1] < H.perTrip[0]);
    t.check(`…a second trip a day adds less than the first (1/day ${H1.net} · 2/day ${H.net} < 2×)`, H.net < 2 * H1.net);
    t.check(`the crooked road's expected value is not above the honest one's (green mean ${Math.round(Cmean)} ≤ honest ${H.net})`, Cmean <= H.net);
    t.check(`the green lane gets caught over a month (${C.caught} of ${C.crossings})`, C.caught > 0);
    t.check(`both ways + named orders pay more than one way cold (${H1.net} vs ${S1.net})`, H1.net > S1.net && H1.fromOrders > 0);
    t.check(`the jet carries far more — and its bills come with it (${J.net} vs ${H.net})`, J.capital > H.capital);
    t.check(`nothing is riskless: a trip can lose (min trip honest ${Math.min(...H.perTrip)}, green ${Math.min(...C.perTrip)})`, Math.min(...C.perTrip) < 0);
  },
};
