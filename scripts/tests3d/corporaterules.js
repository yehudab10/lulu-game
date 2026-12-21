// 🏢 THE CORPORATE WORLD's RULES, pure (features/corporate/rules.js — ci/corporate, roadmap 72 A), run in Node: fast.
//   • a company's books: the same world day → the same numbers (seeded, every screen), inside the row's wobble; her deeds
//     move them and FADE; the history a stock market reads (14 days, oldest first)
//   • the save: a broken key = a blank save; every field clamped
//   • CORRUPTION (golden rule 5 › Corruption may pay): 20,000 takes over long runs — the greedy taker LOSES coins over a
//     run (the risk grows with use and the clawback is bigger than the take), the careful one makes "some" (well under an
//     honest shift a week), never a faucet; caught = the heat back to 0, the takes wiped
//   • the agency's paper: notes owed (capped), handed in, supervision once a week, the stub's week key
module.exports = {
  name: "corporaterules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "corporate");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const DAY = D.DAY, t0 = new Date(2027, 0, 4, 12).getTime(), di0 = R.dayIndex(t0);
    const aba = D.COMPANIES.aba;

    // ── the books ──
    const b1 = R.booksOf(aba, di0, []), b2 = R.booksOf(aba, di0, []);
    t.check("the books: the same day, the same numbers (seeded)", JSON.stringify(b1) === JSON.stringify(b2), JSON.stringify(b1));
    let inBand = true, moved = false;
    for (let d = 0; d < 200; d++) { const b = R.baseBooks(aba, di0 + d), w = aba.books.wobble; if (b.income < aba.books.income * (1 - w) - 1 || b.income > aba.books.income * (1 + w) + 1 || b.rep < 0 || b.rep > 100) inBand = false; if (b.income !== b1.income) moved = true; }
    t.check("…they move a little day to day, inside the row's wobble", inBand && moved);
    const S = R.blank();
    R.addEffect(S, "aba", di0, { rep: 10, income: 500 }, "test");
    const a0 = R.booksOf(aba, di0, S.fx.aba), a5 = R.booksOf(aba, di0 + 5, S.fx.aba), a40 = R.booksOf(aba, di0 + 40, S.fx.aba);
    t.check("her deed moves the books that day", a0.income - R.baseBooks(aba, di0).income === 500 && a0.rep >= R.baseBooks(aba, di0).rep + 9);
    t.check("…and fades (5 days: less; 40 days: gone)", a5.income - R.baseBooks(aba, di0 + 5).income < 500 && a5.income - R.baseBooks(aba, di0 + 5).income > 100 && a40.income === R.baseBooks(aba, di0 + 40).income);
    t.check("…and never reaches back before it happened", R.booksOf(aba, di0 - 1, S.fx.aba).income === R.baseBooks(aba, di0 - 1).income);
    const h = R.history(aba, di0, S.fx.aba);
    t.check("the history: 14 days, oldest first, ending today", h.length === D.HISTORY && h[h.length - 1].day === di0 && h[0].day === di0 - 13);
    t.check("profit = income − costs, every day", h.every(b => b.profit === b.income - b.costs));
    for (let i = 0; i < 60; i++) R.addEffect(S, "aba", di0 + i, { rep: 1 }, "x");
    t.check("effects are kept ≤ 40 a company", S.fx.aba.length === 40);

    // ── the save ──
    const c0 = R.clean(null), c1 = R.clean({ v: 2 }), c2 = R.clean("nope");
    t.check("a broken save = a blank one", [c0, c1, c2].every(c => c.v === 1 && c.notes === 0 && Object.keys(c.fx).length === 0 && c.job === ""));
    const c3 = R.clean({ v: 1, notes: 999, job: "aba", fx: { aba: [[1, 2, 3, 4, 5, "ok"], "bad", [1]], "BAD KEY!": [[1, 1, 1, 1, 1]] }, heat: { aba: { h: 1e9, d: 3 } }, tried: { interview: "2027-1-4", "x y": "z" }, n: { takes: -5, work: 3 } });
    t.check("a save is clamped: notes ≤ max, heat ≤ 100, bad rows / keys dropped", c3.notes === D.ABA.notesMax && c3.heat.aba.h === 100 && c3.fx.aba.length === 1 && !c3.fx["BAD KEY!"] && c3.tried.interview === "2027-1-4" && !c3.tried["x y"] && c3.n.takes === 0 && c3.n.work === 3 && c3.job === "aba");
    t.check("a job key that isn't an id is dropped", R.clean({ v: 1, job: "<script>" }).job === "");

    // ── corruption: the long run ──
    const rng = (seed => () => { seed = (seed + 0x6D2B79F5) >>> 0; let x = seed; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; })(12345);
    const run = (play, everyDays, takes) => {
      const St = R.blank(); let net = 0, caught = 0, maxOdds = 0, paid = 0;
      for (let k = 0; k < takes; k++) {
        const at = t0 + Math.floor(k * everyDays * DAY);
        maxOdds = Math.max(maxOdds, R.oddsOf(St, "aba", play, R.dayIndex(at)));
        const r = R.take(St, "aba", play, at, rng());
        if (r.caught) { net -= r.claw; caught++; } else { net += r.paid; paid += r.paid; }
      }
      return { net, caught, maxOdds, perTake: net / takes, paid };
    };
    const greedy = run("pad", 0.5, 5000), daily = run("cook", 1, 5000), careful = run("pad", 7, 5000), kick = run("kick", 3, 5000), launder = run("launder", 2, 5000);
    t.log && t.log(`greedy ${JSON.stringify(greedy)} · daily ${JSON.stringify(daily)} · careful ${JSON.stringify(careful)} · kick ${JSON.stringify(kick)}`);
    t.check("💸 the greedy taker (two padded bills a day) LOSES over a run", greedy.net < 0, JSON.stringify(greedy));
    t.check("💸 a cooked book every day LOSES over a run", daily.net < 0, JSON.stringify(daily));
    t.check("💸 the risk grows with use (the greedy one's odds climb past 50 %)", greedy.maxOdds > 0.5 && careful.maxOdds < 0.2);
    // (an honest rung-2 shift pays ~80–105; two a day — a week ≈ 1,100+. The careful crook's take a week is "some".)
    const honestWeek = 7 * 2 * D.PAY[1][0];
    t.check("💸 the careful taker (one padded bill a week) makes 'some' — under 3 % of an honest week, and is still caught now and then",
      careful.perTake < honestWeek * 0.03 && careful.caught > 100, JSON.stringify(careful));
    t.check("💸 a kickback every 3 days is no faucet either (≤ a few coins a take on average)", kick.perTake < 15, JSON.stringify(kick));
    t.check("💸 the family's herring tin every other day LOSES over a run", launder.net < 0, JSON.stringify(launder));
    // caught = the slate wiped
    const Sc = R.blank();
    R.take(Sc, "aba", "kick", t0, 0.99); R.take(Sc, "aba", "kick", t0 + DAY, 0.99);
    const before = R.takenSince(Sc, "aba", t0 + DAY), got = R.take(Sc, "aba", "kick", t0 + 2 * DAY, 0);
    t.check("caught: the clawback is ≥ 1.6 × all she took there this month (this take included) and ≥ the minimum", got.caught && got.claw >= Math.round(D.CROOK.claw * (before + D.CROOK.plays.kick.pay)) && got.claw >= D.CROOK.min);
    t.check("…and the heat + the takes are wiped", R.heatOn(Sc, "aba", R.dayIndex(t0 + 2 * DAY)) === 0 && R.takenSince(Sc, "aba", t0 + 2 * DAY) === 0 && Sc.caught.aba.length === 1);
    t.check("an unknown play pays nothing", R.take(R.blank(), "aba", "nope", t0, 0.99).paid === 0);
    t.check("heat fades a point a played day", (() => { const s = R.blank(); s.heat.aba = { h: 5, d: di0 }; return R.heatOn(s, "aba", di0 + 3) === 2 && R.heatOn(s, "aba", di0 + 10) === 0; })());
    t.check("every crooked play is PAPER and pays less than an honest shift's low band", Object.values(D.CROOK.plays).every(p => p.pay < D.PAY[0][0] + 1 && p.rep < 0));
    t.check("corruption is ON since landing 4 (a boolean in the source)", D.SWITCH.crook === true);
    t.check("every crooked play says WHO finds it out (a person) and the charge on file", Object.values(D.CROOK.plays).every(p => D.FOUND[p.found] && D.FOUND[p.found].line && typeof p.charge === "string"));
    t.check("climbing by getting the boss fired is a gamble (no coins, odds < 1/2)", D.CROOK.coup.odds > 0 && D.CROOK.coup.odds < 0.5 && D.CROOK.coup.rep < 0);

    // ── the agency's paper ──
    const P = R.blank();
    for (let i = 0; i < 20; i++) R.noteOwed(P);
    t.check("session notes wait, capped (never a penalty)", P.notes === D.ABA.notesMax);
    t.check("handing them in clears the stack and counts them", R.handIn(P) === D.ABA.notesMax && P.notes === 0 && P.notesIn === D.ABA.notesMax);
    P.sup = t0;
    t.check("supervision: once a real week", R.supWait(P, t0 + DAY) === 6 && R.supWait(P, t0 + 7 * DAY) === 0 && R.supWait(R.blank(), t0) === 0);
    t.check("the stub's week key is the same all week (Sunday's date)", R.weekKey(new Date(2027, 0, 4, 9).getTime()) === R.weekKey(new Date(2027, 0, 8, 20).getTime()) && R.weekKey(new Date(2027, 0, 4).getTime()) !== R.weekKey(new Date(2027, 0, 11).getTime()));

    // ── the Kugelman Building's companies (companies.js, pure) ──
    const M = await import(url.pathToFileURL(path.join(base, "companies.js")).href);
    t.check("three more companies, each with a 5-rung ladder, 5 people (one boss), a board and work from rung 1 to 5",
      ["nebech", "shtark", "paving"].every(id => { const c = M.MORE[id]; return c && c.row.ladder.length === 5 && c.staff.length === 5 && c.staff.some(p => p.id === "boss") && c.board("w").rows.length === 5 && [1, 2, 3, 4, 5].every(r => c.calls.some(x => (x.min || 1) <= r && (x.max || 9) >= r)); }));
    t.check("every call's picks are well / okay / bad, and every crooked pick names a real play", Object.values(M.MORE).every(c => c.calls.every(x => x.opts.length === 3 && ["well", "okay", "bad"].every(q => x.opts.some(o => o.q === q)) && x.opts.every(o => !o.crook || D.CROOK.plays[o.crook]))));
    t.check("the link: Nebech's claims desk moves Gold Star's books (an opt's `also`)", M.MORE.nebech.calls.some(x => x.opts.some(o => o.also && o.also.co === "aba")));
    t.check("a company's board is seeded by the week (the same for everyone)", JSON.stringify(M.MORE.paving.board("2027-1-3")) === JSON.stringify(M.MORE.paving.board("2027-1-3")));

    // ── the ladder's numbers ──
    t.check("the ladder has 5 rungs; every company names its own 5", D.LADDER.length === 5 && Object.values(D.COMPANIES).every(c => c.ladder.length === 5));
    t.check("office pay: 5 bands, rising, the top ≤ 280 (careers' rule)", D.PAY.length === 5 && D.PAY.every((b, i) => b[0] <= b[1] && b[1] <= 280 && (i === 0 || b[0] >= D.PAY[i - 1][0])));
  },
};
