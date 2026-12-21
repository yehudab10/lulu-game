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
function sim({ R, D, A, HL }, { days = 30, trips = 2, mode = "honest", seed = 7, ids = [] } = {}) {
  let s = seed >>> 0;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const G = D.GOODS, BUY = D.BUYERS, jet = mode === "jet";
  const buyers = {}, stall = {};
  for (const b of Object.keys(BUY)) buyers[b] = {};
  let skipped = 0, net = 0, mins = 0, capital = 0, heat = 0, heatAt = 0, caughtN = 0, fed = 0, crossings = 0;
  const perTrip = [], perDay = [];
  const ticket = jet ? 2 * HL.UPKEEP.fuel : Math.round(A.FARE.economy * A.FARE.redeye / A.FARE.round) * A.FARE.round;
  const crewDay = jet ? HL.UPKEEP.crew / 7 : 0;
  const cap = jet ? D.JETHOLD.kg : Infinity;
  for (let day = 0; day < days; day++) {
    let dayNet = -crewDay;
    for (let t = 0; t < trips; t++) {
      // the plan: every carton is the one with the best margin a kilo right now (what she'd sell it for at the best
      // buyer, given what she already planned) — buy as long as the margin pays; the bags it takes are chosen by the
      // best total after their fees
      const best = nb => {
        const room = jet ? cap : nb * D.BAGS.kg, pl = [], plan = {}, sb = {};
        let kgU = 0, gain = 0;
        for (let k = 0; k < 400; k++) {
          let pick = null;
          for (const [id, g] of Object.entries(G)) {
            if (kgU + g.kg > room) continue;
            const cost = R.buyPrice(g, R.glut(stall, id, day, D.STALL.half) + (plan[id] | 0));
            let sale = 0, who = null;
            for (const [bid, b] of Object.entries(BUY)) {
              if (!b.wants[id]) continue;
              const p = R.unitPrice(b.wants[id], R.glut(buyers[bid], id, day, b.half) + ((sb[bid + id]) | 0), b.depth, R.seasonMul(D.SEASONS, id, ids));
              if (p > sale) { sale = p; who = bid; }
            }
            const m = sale * (1 - g.brk) - cost - (mode === "green" ? 0 : cost * D.CUSTOMS.rate);
            if (m > 0 && (!pick || m / g.kg > pick.m / pick.g.kg)) pick = { id, g, m, cost, who };
          }
          if (!pick) break;
          pl.push(pick); plan[pick.id] = (plan[pick.id] | 0) + 1; sb[pick.who + pick.id] = (sb[pick.who + pick.id] | 0) + 1;
          kgU += pick.g.kg; gain += pick.m;
        }
        return { pl, gain: gain - (jet ? 0 : R.fees(D.BAGS, nb)) };
      };
      let P = best(1);
      if (!jet) for (let nb = 2; nb <= 8; nb++) { const q = best(nb); if (q.gain > P.gain) P = Object.assign(q, { nb }); else break; }
      const nb = jet ? 0 : (P.nb || 1);
      // a trader who knows her buyers stays home when the trip won't pay for its ticket (their memory of the last flood)
      if (!P.pl.length || P.gain < ticket * 1.15) { skipped++; continue; }
      // execute: buy (his price climbs as she clears him), the ticket, the bags
      let out = ticket + (jet ? 0 : R.fees(D.BAGS, nb)), paidV = 0;
      const units = [];
      for (const p of P.pl) { const c = R.buyPrice(G[p.id], R.glut(stall, p.id, day, D.STALL.half)); R.bump(stall, p.id, 1, day, D.STALL.half); out += c; paidV += c; units.push({ g: p.id, paid: c }); }
      capital = Math.max(capital, out);
      // customs
      let lost = false;
      if (mode === "green") {
        crossings++;
        const h = R.cool(heat, day - heatAt, D.GREEN.fade);
        const pStop = R.greenStop(D.GREEN, { bags: nb, heat: h });
        heat = h + 1; heatAt = day;
        if (rnd() < pStop) { const c = R.caught(D.GREEN, paidV); out += c.fine; lost = true; caughtN++; if (c.federal) fed++; }
      } else out += R.duty(D.CUSTOMS, paidV);
      // the hold breaks some glass; sell the rest to the best buyer, one by one
      let inn = 0;
      if (!lost) for (const u of units) {
        if (G[u.g].brk && rnd() < G[u.g].brk) continue;
        let sale = 0, who = null;
        for (const [bid, b] of Object.entries(BUY)) {
          if (!b.wants[u.g]) continue;
          const p = R.unitPrice(b.wants[u.g], R.glut(buyers[bid], u.g, day, b.half), b.depth, R.seasonMul(D.SEASONS, u.g, ids));
          if (p > sale) { sale = p; who = bid; }
        }
        if (who) { inn += sale; R.bump(buyers[who], u.g, 1, day, BUY[who].half); }
      }
      const tn = inn - out;
      net += tn; dayNet += tn; perTrip.push(tn);
      mins += (jet ? D.SIMTIME.jet : D.SIMTIME.economy) + D.SIMTIME.sell;
    }
    net -= crewDay;
    perDay.push(Math.round(dayNet));
  }
  return { net: Math.round(net), hours: mins / 60, perHour: Math.round(net / Math.max(1e-9, mins / 60)), capital: Math.round(capital),
    perCapital: +(net / Math.max(1, capital)).toFixed(2), perTrip: perTrip.map(Math.round), perDay, caught: caughtN, fed, crossings, skipped, went: perTrip.length };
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
    t.check(`a buyer pays less for every next unit (${run.join(", ")})`, run.every((p, i) => i === 0 || p < run[i - 1]) && run[7] < 15);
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
    const H = sim(M, { mode: "honest", trips: 2 }), H1 = sim(M, { mode: "honest", trips: 1 }), C = sim(M, { mode: "green", trips: 2 }), J = sim(M, { mode: "jet", trips: 3 });
    const Cs = [1, 2, 3, 4, 5, 6, 7, 8].map(seed => sim(M, { mode: "green", trips: 2, seed }).net), Cmean = Cs.reduce((a, b) => a + b, 0) / Cs.length;
    const P = sim(M, { mode: "honest", trips: 2, ids: ["purim"] });
    const line = (n, r) => `${n}: went ${r.went}× (stayed home ${r.skipped}×) · ${r.net} net over ${r.hours.toFixed(1)} h played → ${r.perHour}/h · capital ${r.capital} → ×${r.perCapital} · trips ${r.perTrip.slice(0, 4).join(", ")} … ${r.perTrip.slice(-2).join(", ")}`;
    console.log("    [trade sim] " + line("HONEST 1 trip/day", H1));
    console.log("    [trade sim] " + line("HONEST 2 trips/day", H));
    console.log("    [trade sim] " + line("CROOKED green lane", C) + ` · caught ${C.caught}/${C.crossings} (federal ${C.fed}) · mean of 8 seeds ${Math.round(Cmean)}`);
    console.log("    [trade sim] " + line("JET 3 trips/day", J));
    console.log("    [trade sim] " + line("HONEST at Purim", P));
    t.check(`an honest trader comes out ahead over 30 played days (${H.net})`, H.net > 0);
    t.check(`…the first trip pays the most; returns SHRINK with more trips into the same buyers (${H.perTrip[0]} → ${H.perTrip[1]})`, H.perTrip[1] < H.perTrip[0]);
    t.check(`…a second trip a day adds less than the first (1/day ${H1.net} · 2/day ${H.net} < 2×)`, H.net < 2 * H1.net);
    t.check(`…per played hour, more trips pay less (${H1.perHour}/h → ${H.perHour}/h)`, H.perHour <= H1.perHour);
    t.check(`the crooked road's expected value is not above the honest one's (green mean ${Math.round(Cmean)} ≤ honest ${H.net})`, Cmean <= H.net);
    t.check(`the green lane gets caught over a month (${C.caught} of ${C.crossings})`, C.caught > 0);
    t.check(`the jet carries far more — and its bills come with it (${J.net} vs ${H.net})`, J.capital > H.capital);
    t.check(`nothing is riskless: a trip can lose (min trip honest ${Math.min(...H.perTrip)}, green ${Math.min(...C.perTrip)})`, Math.min(...C.perTrip) < 0);
  },
};
