// 💹 GELT STREET's RULES, pure (features/finance/rules.js — ci/finance, roadmap 74 D), run in Node: fast.
//   • the order ticket, the tape's wiggle, the books' rating, the tape's verdict, the fund's NAV, the cases (the honest work)
//   • THE CROOKED SIDE (golden rule 5 › Corruption may pay): every play × three habits (greedy: a take every played day ·
//     weekly · careful: one every 10 days) × 2,000 runs of a year — greedy LOSES coins over a year, careful makes "some"
//     (well under an honest shift a week), never a faucet; THE PONZI always ends and, on average, costs more than it paid
//   • the save: a broken key = a blank save; every field clamped
module.exports = {
  name: "financerules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "finance");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const DAY = 86400000, t0 = new Date(2027, 0, 4, 12).getTime();

    // ── the honest work ──
    t.check("ticket: every client has exactly-one-best kind of answer (a well ticket exists, all-in-on-the-hot-one is never well)", D.CLIENTS.every(c => R.bestTicket(c) && R.ticketQ(c, "hot", "all") !== "well"));
    t.check("tape: the wiggle is seeded and inside ±swing", (() => { for (let s = 1; s < 50; s++) for (let k = 0; k < 40; k++) { const p = R.wiggle(50, s, k); if (p !== R.wiggle(50, s, k) || p < 50 * (1 - D.TAPE.swing) - 0.01 || p > 50 * (1 + D.TAPE.swing) + 0.01) return false; } return true; })());
    t.check("books: a fat margin + growing income + a good name = BUY; a loss + falling = SELL", R.fairRating({ income: 10000, costs: 7000, rep: 80 }, [{ income: 9000 }, { income: 10000 }]) === "buy" && R.fairRating({ income: 10000, costs: 11000, rep: 30 }, [{ income: 11000 }, { income: 10000 }]) === "sell");
    t.check("verdict: BUY right when it rose ≥ 1 %, SELL when it fell, HOLD when it stayed", R.judge("buy", 10, 10.2) && !R.judge("buy", 10, 9.9) && R.judge("sell", 10, 9.8) && R.judge("hold", 10, 10.1));
    const f = R.blankFund(), qt = { A: 10, B: 20 }, quote = k => qt[k];
    R.setWeights(f, { A: 0.5, B: 0.5 }, quote); qt.A = 12; const n1 = R.navOf(f, quote);
    R.setWeights(f, { B: 1 }, quote); const n2 = R.navOf(f, quote);
    t.check("fund: the NAV follows the held prices; re-weighting makes and loses nothing", Math.abs(n1 - 110) < 0.01 && Math.abs(n2 - n1) < 0.01, `${n1} ${n2}`);
    t.check("cases: 1,000 seeded cases — every pattern, the funny line is the suspect's, a clean one has none", (() => { const seen = {}; for (let s = 1; s < 1000; s++) { const c = R.buildCase(s, [{ t: "ASFALT", short: "F", price: 17 }]); seen[c.pattern] = 1; if ((c.pattern === "clean") !== (c.k < 0)) return false; } return Object.keys(seen).length === 5; })());

    // ── THE CROOKED SIDE: the long run ──
    const HONEST_WEEK = 100;               // (one honest shift's pay, the careers band's middle)
    const rngOf = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
    const sim = (play, every, runs = 2000, days = 365) => {
      let net = 0, takes = 0, caught = 0;
      for (let r = 0; r < runs; r++) {
        const S = R.blank(), rnd = rngOf(r * 7919 + play.length * 104729 + every);
        for (let d = 0; d < days; d += every) {
          const x = R.take(S, play, t0 + d * DAY, rnd(), play === "wash" ? 40 : null);
          takes++; if (x.caught) { caught++; net -= x.claw; } else net += x.paid;
        }
      }
      return { year: net / runs, per: net / takes, odds: caught / takes };
    };
    const rows = [];
    for (const play of Object.keys(D.CROOK.plays).filter(p => p !== "ponzi")) {
      const greedy = sim(play, 1), weekly = sim(play, 7), careful = sim(play, 10);
      rows.push(`${play}: greedy ${Math.round(greedy.year)}/yr · weekly ${Math.round(weekly.year)}/yr · careful ${Math.round(careful.year)}/yr (${Math.round(careful.per)}/take, found ${Math.round(careful.odds * 100)} %)`);
      t.check(`🎲 ${play}: greedy (every day) LOSES over a year`, greedy.year < 0, `${Math.round(greedy.year)}`);
      t.check(`🎲 ${play}: careful (every 10 days) makes "some" — under an honest shift a week, under half the face value a take`, careful.year < HONEST_WEEK * 52 * 0.25 && careful.per < (D.CROOK.plays[play].pay || 40) * 0.5, `${Math.round(careful.year)}/yr, ${Math.round(careful.per)}/take`);
    }
    console.log("    " + rows.join("\n    "));
    // THE PONZI: skim every week until it ends (or wind it down after k weeks)
    const ponzi = (stopAt, runs = 4000) => {
      let net = 0;
      for (let r = 0; r < runs; r++) {
        const S = R.blank(), rnd = rngOf(r * 31 + stopAt * 977);
        let took = 0, n = 0, ended = false;
        for (let w = 0; w < 52 && !ended; w++) {
          if (n > 0 && R.ponziEnds(n, rnd())) { ended = true; net -= Math.max(D.CROOK.min, Math.round(D.CROOK.claw * took)) + D.CROOK.ponzi.fine; break; }
          if (n >= stopAt) { net -= Math.round(took * D.CROOK.ponzi.windDown); break; }
          const x = R.take(S, "ponzi", t0 + w * 7 * DAY, rnd());
          if (x.caught) { ended = true; net -= x.claw + D.CROOK.ponzi.fine; break; }
          took += x.paid; net += x.paid; n++;
        }
      }
      return net / runs;
    };
    const pz = [1, 2, 3, 5, 52].map(k => [k, Math.round(ponzi(k))]);
    console.log("    ponzi (stop after k weeks → mean net): " + pz.map(([k, v]) => `${k === 52 ? "never" : k}: ${v}`).join(" · "));
    t.check("🏚️ the Ponzi: riding it till it ends LOSES on average", pz.find(x => x[0] === 52)[1] < 0, JSON.stringify(pz));
    t.check("🏚️ …and no stopping point is a faucet (every k: under one honest shift)", pz.every(([, v]) => v < HONEST_WEEK), JSON.stringify(pz));
    t.check("🏚️ it always ends: after 6 skims the end is certain", R.ponziEnds(6, 0.999));

    // ── the lines (AGENTS.md rule 14 › what it does NOT lift): no crooked line has a child, a school, a shul or a charity in it ──
    const crookText = JSON.stringify([D.BOILER, D.L5, D.FOUND, Object.keys(D.CROOK.plays), D.INVESTORS, D.SUSPECTS, D.PATTERNS && Object.values(D.PATTERNS).map(p => p.what + p.tell)]);
    const bad = (crookText.match(/\b(child|children|kid|kids|school|yeshiva|shul|synagogue|tzedakah|charity|orphan)\b/gi) || []);
    t.check("🧒 no crooked line, mark or case names a child, a school, a shul or a charity", bad.length === 0, bad.join(","));

    // ── the boiler room (landing 7): a culture parody — nothing sexual even by suggestion, no real substance, no real firm ──
    const bt = JSON.stringify(D.BOILER).toLowerCase();
    const blue = bt.match(/\b(sexy|sex|strip|stripper|babe|hooker|escort|bikini|lingerie|kiss|date night|cocaine|quaalude|ludes|pills? of real|wolf|belfort|stratton|jordan)\b/g) || [];
    t.check("📞 the boiler room's lines: nothing sexual, no real substance, no real man / firm / film", blue.length === 0, blue.join(","));
    t.check("📞 …the marks: NPCs with a want, the lie is the crooked play", D.BOILER.marks.length >= 6 && D.BOILER.marks.every(m => ["safe", "rich", "lonely"].includes(m.want)) && !!D.CROOK.plays.boiler);
    for (const m of D.BOILER.marks) t.check(`📞 ${m.id}: one honest line sells to them`, ["honest", "push"].some(p => R.pitchQ(m, p) === "well") && R.pitchQ(m, R.pitchFor(m)) === "well");

    // ── the save ──
    t.check("save: a broken save is blank", JSON.stringify(R.clean(null)) === JSON.stringify(R.blank()) && JSON.stringify(R.clean("x")) === JSON.stringify(R.blank()));
    const dirty = R.clean({ heat: { pump: { h: 1e9, d: 3 }, nope: { h: 1, d: 1 } }, takes: { pump: [[1, 1e9], "x"] }, caught: [[1, "pump", 70], [1, "x", 1]], ban: 5.7, ponzi: { n: 400, took: -5 } });
    t.check("save: every field clamped (heat ≤ 100, unknown plays dropped, takes capped)", dirty.heat.pump.h === 100 && !dirty.heat.nope && dirty.takes.pump.length === 1 && dirty.takes.pump[0][1] === 1e5 && dirty.caught.length === 1 && dirty.ban === 5 && dirty.ponzi.n === 99 && dirty.ponzi.took === 0);
  },
};
