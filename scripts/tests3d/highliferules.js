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
    t.report && t.report(`honest fund ${(h25.mean * 100).toFixed(2)} %/wk · greedy year deals ${Math.round(G.deals)} · honest year deals ${Math.round(H.deals)}`);
  },
};
