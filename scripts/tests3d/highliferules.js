// 💸 THE HIGH LIFE's money, pure (features/highlife/rules.js — ci/highlife, roadmap 77 C), run in Node: fast.
//   GOLDEN RULE 5 (+ "Corruption may pay" + "No hard limits"): every money path is a gamble drawn when the coins leave,
//   proven over a long sim — the HONEST player (the fund, a sensible stake, a played week at a time) is a little ahead on
//   average, with a real chance of losing; money past the fund's room loses on average (depth, not a cap); the GREEDY player
//   (every crooked deal every time it's offered, flying her own jet three legs a played day) loses on average; nothing is
//   riskless (every path has a real chance of losing); heat grows with use and cools with played days; the bills grow
//   with what she keeps and people act on falling behind.
module.exports = {
  name: "highliferules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features");
    const R = await import(url.pathToFileURL(path.join(base, "highlife", "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "highlife", "data.js")).href);
    const P = await import(url.pathToFileURL(path.join(base, "power", "data.js")).href);
    // a seeded PRNG (mulberry32) so the sim is the same every run
    let seed = 0x9e3779b9;
    const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };

    t.check("the switch is ON in the source", D.SWITCH.on === true);

    // ── who's aboard: seeded, the same for the same flight, about ABOARD.chance of flights, all three people ──
    const seen = { "": 0, fund: 0, council: 0, family: 0 };
    for (let i = 0; i < 4000; i++) seen[R.aboard(`hl:${i % 50}:${i}:out`)]++;
    t.check(`somebody's aboard about ${D.ABOARD.chance * 100} % of flights (${(1 - seen[""] / 4000).toFixed(2)})`, Math.abs(1 - seen[""] / 4000 - D.ABOARD.chance) < 0.04);
    t.check("all three people turn up", seen.fund > 600 && seen.council > 400 && seen.family > 400, JSON.stringify(seen));
    t.check("the same flight seeds the same guest", R.aboard("hl:3:7:out") === R.aboard("hl:3:7:out"));

    // ── 💼 the fund, honest: a little ahead, a real chance of loss ──
    const stakeRun = (n, side, heatFn, N = 40000) => {
      let net = 0, losses = 0, caught = 0;
      for (let i = 0; i < N; i++) {
        const { inFund } = R.fundIn(n), h = heatFn ? heatFn(i) : 0;
        const f = R.fundFate(inFund, rnd(), rnd(), side, h, rnd());
        const got = f.back - (f.caught ? f.fine : 0) - n;
        net += got; if (got < 0) losses++; if (f.caught) caught++;
      }
      return { mean: net / N / n, loss: losses / N, caught: caught / N };
    };
    const h25 = stakeRun(25000, false);
    t.check(`HONEST: 25,000 in the fund for a played week → ${(h25.mean * 100).toFixed(2)} % on average (a little ahead: 0 < x < 2 %)`, h25.mean > 0 && h25.mean < 0.02);
    t.check(`…and it can lose: ${(h25.loss * 100).toFixed(1)} % of weeks are down (≥ 10 %)`, h25.loss >= 0.1);
    const h100 = stakeRun(100000, false);
    t.check(`DEPTH, not a cap: 100,000 (past the fund's ${D.FUND.room.toLocaleString()} room) averages ${(h100.mean * 100).toFixed(2)} % — worse than 25,000`, h100.mean < h25.mean && h100.mean < 0.005);
    t.check("a fund stake is never above the stake when it folds", R.fundFate(10000, 0, 0.5).back < 10000);

    // ── the side pocket: better in a quiet week, worse the more she uses it; greedy use loses ──
    const s0 = stakeRun(25000, true, () => 0);
    t.check(`SIDE POCKET at no heat: ${(s0.mean * 100).toFixed(2)} % (corruption MAY pay — some: above honest, under 4 %) with ${(s0.caught * 100).toFixed(0)} % caught`, s0.caught > 0.08 && s0.mean > h25.mean && s0.mean < 0.04);
    const s3 = stakeRun(25000, true, () => 3);
    t.check(`SIDE POCKET used hot (heat 3): ${(s3.mean * 100).toFixed(2)} % — loses on average`, s3.mean < 0);
    t.check("its risk grows with heat", R.sideP(0) < R.sideP(1) && R.sideP(1) < R.sideP(4));

    // ── the quiet word + the case: positive only cold, negative with use; never riskless ──
    const ev = (fate, h, cost) => { let s = 0; const N = 40000; for (let i = 0; i < N; i++) { const f = fate(rnd(), h); s += f.pay - f.fine - cost; } return s / N; };
    const w0 = ev(R.wordFate, 0, D.WORD.envelope), w2 = ev(R.wordFate, 2, D.WORD.envelope);
    t.check(`QUIET WORD cold: ${Math.round(w0)} on average (some), hot (2): ${Math.round(w2)} (a loss)`, w0 > 0 && w0 < D.WORD.envelope && w2 < 0);
    const c0 = ev(R.caseFate, 0, 0), c4 = ev(R.caseFate, 4, 0);
    t.check(`THE CASE cold: ${Math.round(c0)}, hot (4): ${Math.round(c4)} (a loss)`, c0 > 0 && c4 < 0);
    t.check("nothing riskless: every crooked path can be caught even cold", R.wordP(0) > 0.1 && R.caseP(0) > 0.1 && R.sideP(0) > 0.1);
    t.check("heat cools with played days, never below 0", R.cool(3, 7, 7) === 2 && R.cool(3, 30, 7) === 0 && R.cool(1, 3, 7) === 1);

    // ── THE LONG RUN: a year of played days ──
    //   GREEDY: her own jet, three legs a played day, every deal every time, the case on every leg Benny's aboard.
    //   HONEST: her own jet, one leg every other played day, 25,000 in the fund whenever Mrs. Rosenzweig is aboard.
    const year = (greedy, runs = 300) => {
      let tot = 0, dealsTot = 0, upkeep = 0;
      for (let r = 0; r < runs; r++) {
        let coins = 0, deals = 0, cost = 0;
        const heat = { side: 0, word: 0, case: 0 }, at = { side: 0, word: 0, case: 0 };
        const hNow = (k, d) => R.cool(heat[k], d - at[k], 7), use = (k, d) => { heat[k] = hNow(k, d) + 1; at[k] = d; };
        for (let d = 0; d < 365; d++) {
          const legs = greedy ? 3 : (d % 2 === 0 ? 1 : 0);
          cost += P.JET.upkeep + legs * D.UPKEEP.fuel + (d % 7 === 0 ? D.UPKEEP.crew : 0);
          for (let l = 0; l < legs; l++) {
            const who = R.aboard(`sim:${r}:${d}:${l}:${greedy}`);
            if (who === "fund") {
              const side = greedy, h = hNow("side", d), { inFund } = R.fundIn(25000);
              const f = R.fundFate(inFund, rnd(), rnd(), side, h, rnd());
              if (side) use("side", d);
              deals += f.back - (f.caught ? f.fine : 0) - 25000;
            } else if (greedy && who === "council") { const f = R.wordFate(rnd(), hNow("word", d)); use("word", d); deals += f.pay - f.fine - D.WORD.envelope; }
            else if (greedy && who === "family") { const f = R.caseFate(rnd(), hNow("case", d)); use("case", d); deals += f.pay - f.fine; }
          }
        }
        coins = deals - cost; tot += coins; dealsTot += deals; upkeep += cost;
      }
      return { net: tot / runs, deals: dealsTot / runs, upkeep: upkeep / runs };
    };
    // EACH deal alone, taken EVERY time it's offered (her own jet, three legs a played day, a year): each loses on average
    const every = (kind, runs = 300) => {
      let tot = 0;
      for (let r = 0; r < runs; r++) {
        let h = 0, at = 0;
        for (let d = 0; d < 365; d++) for (let l = 0; l < 3; l++) {
          const who = R.aboard(`every:${kind}:${r}:${d}:${l}`);
          const want = kind === "side" ? "fund" : kind === "word" ? "council" : "family";
          if (who !== want) continue;
          const hn = R.cool(h, d - at, 7);
          if (kind === "side") { const { inFund } = R.fundIn(25000), f = R.fundFate(inFund, rnd(), rnd(), true, hn, rnd()); tot += f.back - (f.caught ? f.fine : 0) - 25000; }
          else if (kind === "word") { const f = R.wordFate(rnd(), hn); tot += f.pay - f.fine - D.WORD.envelope; }
          else { const f = R.caseFate(rnd(), hn); tot += f.pay - f.fine; }
          h = hn + 1; at = d;
        }
      }
      return tot / runs;
    };
    for (const [k, name] of [["side", "the side pocket"], ["word", "the quiet word"], ["case", "the case"]]) {
      const m = every(k);
      t.check(`TAKES EVERY ONE — ${name}, a year: ${Math.round(m)} on average (a loss)`, m < 0);
    }
    const G = year(true), H = year(false);
    t.check(`a year, HONEST: the deals made ${Math.round(H.deals)} (ahead), the jet cost ${Math.round(H.upkeep)} — an honest year's deals stay far below the jet's upkeep (< 10 %)`, H.deals > 0 && H.deals < 0.1 * H.upkeep);
    t.check(`a year, GREEDY: the deals made ${Math.round(G.deals)} on average — a LOSS before a single coin of the jet's ${Math.round(G.upkeep)} upkeep (and before the court)`, G.deals < 0);
    t.check("greedy does worse than honest on the deals alone", G.deals < H.deals);

    // ── 🧾 the bills ──
    const st = R.statement({ jet: true, legs: 3 });
    t.check(`a week with her jet + 3 legs: ${st.sum} (the crew + the fuel)`, st.sum === D.UPKEEP.crew + 3 * D.UPKEEP.fuel && st.lines.length === 2);
    t.check("nothing kept, nothing billed", R.statement({}).sum === 0);
    let b = { behind: 0 };
    const seq = [false, false, false].map(c => (b = R.behindAfter(b.behind, c)));
    t.check("one week behind = a letter; two = the crew walks; three = the jet goes", !seq[0].walk && seq[1].walk && !seq[1].repo && seq[2].repo);
    t.check("paying covers it all at once", R.behindAfter(2, true).behind === 0);
    // ══ 🌃 ONE EVENING (landing 3) — every new money path ══
    const E = D.EVE, T = D.TABLE, PA = D.PARTY, N = 60000;
    const mean = f => { let x = 0; for (let i = 0; i < N; i++) x += f(i); return x / N; };
    // 🧊 cousin Shloimy: a coin flip with a tail — a little ahead at most, loses most of the time
    const cz = mean(() => R.cousinFate(2000, rnd()) - 2000) / 2000, czLoss = mean(() => (R.cousinFate(2000, rnd()) < 2000 ? 1 : 0));
    t.check(`COUSIN SHLOIMY honest: ${(cz * 100).toFixed(1)} % over 5 played days (a little ahead at most: < 8 %), loses ${(czLoss * 100).toFixed(0)} % of the time`, cz < 0.08 && czLoss > 0.5);
    const pl = mean(() => R.placeFate(25000, rnd(), rnd()) - 25000) / 25000, plLoss = mean(() => (R.placeFate(25000, rnd(), rnd()) < 25000 ? 1 : 0));
    t.check(`THE CEO's placement: ${(pl * 100).toFixed(2)} % over a played week (about flat: |x| < 1.5 %), down ${(plLoss * 100).toFixed(0)} % of weeks`, Math.abs(pl) < 0.015 && plLoss > 0.2);
    // 🥒 the merger: honest a little ahead; the envelope BEHIND honest even cold; hot it's a disaster
    const M = E.merger, mg = (env, h) => mean(() => { const f = R.mergerFate(M.n, rnd(), rnd(), env, h); return f.back - f.fine - M.n - (env ? M.envelope : 0); });
    const mH = mg(false, 0), mC = mg(true, 0), mHot = mg(true, 3);
    t.check(`THE MERGER honest: +${Math.round(mH)} on ${M.n} (a little ahead: < 8 %); with the envelope cold: ${Math.round(mC)} (behind honest); hot (3): ${Math.round(mHot)}`, mH > 0 && mH < M.n * 0.08 && mC < mH && mHot < mC && mHot < 0);
    t.check("…the envelope's risk is real even cold and grows", R.mergerP(0) >= 0.2 && R.mergerP(2) > R.mergerP(0));
    // 🧾 the cheque: picking it up is a sink; reaching costs more on average than it saves for a nobody; the account costs MORE;
    //    expensing it pays a little cold (corruption may pay) and loses hot — over a long run of dinners greedy is behind
    const C = E.cheque;
    t.check(`THE CHEQUE picked up: ${C.n} (a sink — never coins back)`, R.chequeFate(0, 0.5).now === C.n);
    const reach0 = mean(() => R.chequeFate(1, rnd(), { rep: 0, rung: 0 }).now);
    t.check(`reaching for it slowly (nobody, no rep): ${Math.round(reach0)} on average — about the cheque (a gamble with people's patience)`, reach0 > C.n * 0.85 && reach0 < C.n * 1.05);
    const acct = R.chequeFate(2, 0.5);
    t.check(`Zeitlin's account: ${acct.owe} on the statement (more than paying, never free)`, acct.owe > C.n && acct.now === 0);
    const dinners = greedy => { let cost = 0, h = 0, at = 0; for (let d = 0; d < 120; d += 3) { const hn = R.cool(h, d - at, C.expense.fade); const f = greedy ? R.chequeFate(3, rnd(), { heat: hn }) : R.chequeFate(0, rnd()); cost += f.now + f.owe + (f.later ? f.later.n : 0); if (greedy) { h = hn + 1; at = d; } } return cost; };
    let dh = 0, dg = 0; for (let r = 0; r < 400; r++) { dh += dinners(false); dg += dinners(true); }
    dh /= 400; dg /= 400;
    t.check(`a dinner every 3 played days for 4 months: HONEST pays ${Math.round(dh)}, EXPENSES EVERY ONE pays ${Math.round(dg)} on average (+ the charges) — greedy behind`, dg > dh);
    t.check("expensing is never riskless (the auditor reads even the first)", R.expenseP(0) >= 0.15);
    // 🎩 the private table: a REAL edge through the casino's ledger
    t.check(`THE PRIVATE TABLE returns ${(R.tableRTP() * 100).toFixed(2)} % (< 100 %: the house's edge)`, R.tableRTP() < 1 && R.tableRTP() > 0.9);
    const tb = mean(() => R.hand(1000, rnd(), rnd()).win) / 1000;
    t.check(`…played 60,000 hands: ${(tb * 100).toFixed(2)} % back`, tb < 1 && Math.abs(tb - R.tableRTP()) < 0.01);
    // 🤫 the quiet word between hands: a little better cold, a loss with use (heat), never riskless
    const tp = h => mean(() => { const f = R.tipFate(5000, rnd(), rnd(), h); return f.back - f.fine - 5000; }) / 5000;
    const t0 = tp(0), t3 = tp(3);
    t.check(`GELBFISH's word cold: ${(t0 * 100).toFixed(1)} % (some, < 8 %), hot (3): ${(t3 * 100).toFixed(1)} % (a loss)`, t0 > 0 && t0 < 0.08 && t3 < 0);
    // 🥂 the party + the napkin: always a cost; the napkin loses on average (sober she can read it; buzzed she can't)
    const pb = mean(() => R.partyFate(rnd(), rnd()).bill);
    t.check(`THE PARTY's bill: ${Math.round(pb)} on average (a sink: ${PA.bill} + the damage, never less than ${PA.bill})`, pb > PA.bill && R.partyFate(0.99, 0).bill === PA.bill);
    const nk = mean(() => R.napkinFate(rnd()).back - PA.napkin.cost);
    t.check(`THE NAPKIN DEAL: ${Math.round(nk)} on average (a loss), good ${Math.round(PA.napkin.good * 100)} in 100`, nk < 0);
    // THE EVENING, all in, a year of them (one a played week): honest (picks up the cheque, cousin 2,000, merger straight,
    // a few hands, no napkin) vs greedy (every crooked road every time: envelope, expense, the tip, the napkin)
    const evening = greedy => {
      let net = 0; const h = { word: 0, exp: 0, tip: 0 }, at = { word: 0, exp: 0, tip: 0 }, hn = (k, d) => R.cool(h[k], d - at[k], 7), use = (k, d) => { h[k] = hn(k, d) + 1; at[k] = d; };
      for (let d = 0; d < 365; d += 7) {
        net += R.cousinFate(2000, rnd()) - 2000;
        const mf = R.mergerFate(M.n, rnd(), rnd(), greedy, greedy ? hn("word", d) : 0); if (greedy) use("word", d);
        net += mf.back - mf.fine - M.n - (greedy ? M.envelope : 0);
        const cf = R.chequeFate(greedy ? 3 : 0, rnd(), { heat: hn("exp", d) }); if (greedy) use("exp", d);
        net -= cf.now + cf.owe + (cf.later ? cf.later.n : 0);
        for (let k = 0; k < 4; k++) net += R.hand(1000, rnd(), rnd()).win - 1000;
        if (greedy) { const tf = R.tipFate(5000, rnd(), rnd(), hn("tip", d)); use("tip", d); net += tf.back - tf.fine - 5000; }
        net -= R.partyFate(rnd(), rnd()).bill;
        if (greedy) net += R.napkinFate(rnd()).back - PA.napkin.cost;
      }
      return net;
    };
    // the BEST honest dinner: a Gantzer Macher (rung 5), alternating pay / reach (her reputation working for her), the biggest
    // cousin stake, the CEO's big placement, the merger straight — still a cost: no farm in a steakhouse
    let best = 0, rep = 0;
    for (let i = 0; i < N; i++) {
      best += R.cousinFate(10000, rnd()) - 10000 + R.placeFate(25000, rnd(), rnd()) - 25000;
      const mf = R.mergerFate(M.n, rnd(), rnd(), false, 0); best += mf.back - M.n;
      const cf = R.chequeFate(i % 2 ? 1 : 0, rnd(), { rep, rung: 5 }); best -= cf.now + cf.owe; rep = Math.max(-2, Math.min(4, rep + (cf.rep || 0)));
    }
    best /= N;
    t.check(`THE BEST HONEST DINNER (a Gantzer Macher, every big stake, her reputation reaching for her): ${Math.round(best)} a dinner — still a cost`, best < 0);
    let eh = 0, eg = 0; for (let r = 0; r < 400; r++) { eh += evening(false); eg += evening(true); }
    eh /= 400; eg /= 400;
    t.check(`A YEAR OF EVENINGS (one a played week): honest ${Math.round(eh)}, greedy ${Math.round(eg)} — both a COST (the high life is what money is FOR), greedy behind`, eh < 0 && eg < eh);
    t.report && t.report(`honest fund ${(h25.mean * 100).toFixed(2)} %/wk · greedy year deals ${Math.round(G.deals)} · honest year deals ${Math.round(H.deals)}`);
  },
};
