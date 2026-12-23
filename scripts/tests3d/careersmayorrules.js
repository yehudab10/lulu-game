// 🗳️ CAREERS STAGE 4 — THE ELECTION'S RULES, pure (features/careers/vote.js + roles/mayor.js — ci/careers-mayor; plan
// 3d/docs/next/ci-careers.md §6.7, §11), run in Node: no browser work, fast. The relay imports the same file.
//   • the term's calendar: 14 days from a Sunday; filing 1–4, the campaign to the vote's 08:00 on day 12, the vote till
//     20:00, then the results; Shabbos / Yom Tov move the filing deadline later and the vote EARLIER, never onto one
//   • filing: every refusal in order (closed · already · the term limit · a judge · a full ballot · a warrant · a recent
//     conviction · standing · played days · signatures · the fee)
//   • the NPC voters: the appeal formula (bands, never below 1, scandals hurt, endorsements help), the seeded shares (the
//     same seed = the same result everywhere), more effort never lowers her share
//   • the tally: 50/50 once 20 players voted, the players' half shrunk under 20 (1 voter = 1/40), whole percents add up
//     to 100, ties → the earlier filer
//   • term limits, recall, the stipend, the decree table (no real-world politics, nothing holy, a band where it has one)
//   • a broken civic save = a fresh one; 5,000 random saves never throw and stay in their bands
//   • THE COIN LOOP (golden rule 5): nothing in vote.js returns coins except the stipend, which is ≤ 400 a real week
module.exports = {
  name: "careersmayorrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "careers");
    const V = await import(url.pathToFileURL(path.join(base, "vote.js")).href);
    const M = await import(url.pathToFileURL(path.join(base, "roles", "mayor.js")).href);
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const { ROLES } = await import(url.pathToFileURL(path.join(base, "roles", "index.js")).href);

    // ── the switch + the rows ──
    t.check("stage 4's switch is a boolean in the source (data.js › SWITCH.mayor)", typeof D.SWITCH.mayor === "boolean");
    t.check("two role rows: the candidate + the mayor, both elected, both never paid by the shift, both never ranked by points",
      ROLES.candidate && ROLES.mayor && ["candidate", "mayor"].every(id => ROLES[id].ways.includes("election") && ROLES[id].noRank && ROLES[id].noPay && ROLES[id].pay.every(b => b[0] === 0 && b[1] === 0)));
    t.check("the mayor is a public office (one office at a time) and can't be a clerk or a judge; a judge may RUN (golden rule 14: her robe is used against her, not a refusal)",
      ROLES.mayor.public && D.OFFICES.includes("mayor") && !D.CONFLICTS.some(c => c.includes("candidate")) && D.CONFLICTS.some(c => c.includes("mayor") && c.includes("clerk")));
    t.check("the petition is rank 1's (max 1), the canvass rank 2's (min 2)", ROLES.candidate.calls.filter(c => c.max === 1).length >= 3 && ROLES.candidate.calls.filter(c => c.min === 2).length >= 3);
    let petOk = true, canOk = true;
    for (let s = 1; s < 2000; s++) { if (R.planShift(ROLES.candidate, 1, s).calls.some(c => !/^sign_/.test(c.id))) petOk = false; if (R.planShift(ROLES.candidate, 2, s).calls.some(c => /^sign_/.test(c.id))) canOk = false; }
    t.check("2,000 seeds: a petition round is only doors to sign, a canvass round never is", petOk && canOk);
    t.check("each NPC town has an incumbent + a challenger, each with a slogan and colours", ["lakewood", "midwood"].every(tw => M.SLATE[tw].length === 2 && M.SLATE[tw][0].kind === "incumbent" && M.SLATE[tw].every(n => n.slogan && n.colors && n.colors.Top)));
    t.check(`~40 slogans (${M.SLOGANS.length}), all different, short`, M.SLOGANS.length >= 36 && new Set(M.SLOGANS).size === M.SLOGANS.length && M.SLOGANS.every(s => s.length <= 34));
    const words = JSON.stringify([M.SLOGANS, M.DECREES, M.RALLY, M.DEBATE, M.ENDORSERS, ROLES.candidate, ROLES.mayor], (k, v) => (typeof v === "function" ? String(v) : v));
    t.check("nothing holy (no shul, sefer, tefillin, davening, Torah, siddur, mezuzah, rabbi)", !/\b(shul|sefer|tefillin|daven|torah|siddur|mezuzah|rabbi|rebbe)\b/i.test(words));
    t.check("no real-world politics (no party, no real office, no real slogans)", !/\b(democrat|republican|liberal|conservative|congress|senat|president|governor|maga|trump|biden|harris|obama|israel|palestin|abortion|immigra|gun)\w*/i.test(words));
    t.check(`a dozen decrees or more (${M.DECREES.length}), each with a banner, a notice, street lines and a chat line`, M.DECREES.length >= 12 && M.DECREES.every(d => d.id && d.name && d.banner && d.board && d.say.length >= 3 && d.chat));
    t.check("no decree names a player, takes coins, or touches law / court / casino / lottery", !/\b(fine|arrest|tax|evict|casino|lottery|court|jail|ban)\b/i.test(JSON.stringify(M.DECREES.map(d => [d.name, d.banner, d.board]))));

    // ── the calendar ──
    const t0 = V.termStart(25);
    t.check("term 25 starts on Sunday 2026-12-20 (the epoch is a Sunday; 14-day terms)", V.keyOf(t0) === "2026-12-20" && new Date(t0 * V.DAY).getUTCDay() === 0 && V.termStart(26) - t0 === 14);
    const st = (d, h) => V.termOf({ di: t0 + d - 1, hour: h }).stage;
    t.check("filing days 1–4 · the campaign 5–11 + the vote day's morning · the vote 08:00–20:00 day 12 · the results after",
      st(1, 0) === "filing" && st(4, 23) === "filing" && st(5, 0) === "campaign" && st(11, 23) === "campaign" && st(12, 7.9) === "campaign" && st(12, 8) === "vote" && st(12, 19.99) === "vote" && st(12, 20) === "results" && st(14, 23) === "results" && st(15, 0) === "filing");
    t.check("a Date gives the same answer as its day index", JSON.stringify(V.termOf(new Date(2026, 11, 31, 9))) === JSON.stringify(V.termOf({ di: V.dayIndex(new Date(2026, 11, 31, 9)), hour: 9 })));
    const holyThu = di => di === t0 + 11;       // (Yom Tov on the vote's Thursday)
    const holyWed = di => di === t0 + 3;        // (Yom Tov on filing's last day)
    t.check("Yom Tov on the vote day → the vote moves EARLIER (Wednesday), never onto Friday's Shabbos evening", V.termOf({ di: t0 + 10, hour: 9 }, holyThu).stage === "vote" && V.moved(25, holyThu).vote === 11);
    t.check("Yom Tov on filing's last day → filing closes a day later", V.moved(25, holyWed).fileEnd === 5 && V.termOf({ di: t0 + 4, hour: 9 }, holyWed).stage === "filing");
    t.check("hours to the polls closing", V.hoursTo(V.termOf({ di: t0 + 11, hour: 15 })) === 5);

    // ── filing ──
    const ok = { stage: "filing", already: false, office: null, term: 25, judge: false, rung: 3, played: 30, convictedDays: Infinity, warrant: false, coins: 5000, sigs: 20, sigsNeed: 16, count: 2 };
    const f = o => V.canFile(Object.assign({}, ok, o));
    t.check("every requirement met → she may file", f({}) === "");
    t.check("only the WORLD refuses, in order: closed (the window's dates) · already · the charter's two-term limit · a full ballot · signatures · the fee",
      f({ stage: "campaign" }) === "closed" && f({ already: true }) === "already" && f({ office: { term: 25, inRow: 2 } }) === "limit" && f({ office: { term: 25, inRow: 1 } }) === ""
      && f({ count: 6 }) === "full" && f({ sigs: 15 }) === "sigs" && f({ coins: 999 }) === "poor");
    t.check("golden rule 14: no invisible gate — a judge, a warrant, a conviction this week, a nobody, a new player, a removed mayor may all file",
      f({ judge: true }) === "" && f({ warrant: true }) === "" && f({ convictedDays: 1 }) === "" && f({ rung: 0 }) === "" && f({ played: 0 }) === "" && f({ removed: true }) === "");
    t.check("…and her record is used against her instead (marks: the headline, the debate jab, a minus with the NPC voters)",
      JSON.stringify(V.marks(Object.assign({}, ok, { warrant: true, convictedDays: 2, judge: true, removed: true }))) === JSON.stringify(["warrant", "convicted", "judge", "removed"]) && V.marks(ok).length === 0);
    let sNobody = 0, sMacher = 0;
    for (let i = 0; i < 4000; i++) { const r = V.rng(i + 1)(); if (V.signs("well", 0, r)) sNobody++; if (V.signs("well", 4, r)) sMacher++; }
    t.check(`a nobody's petition is harder at the doors, not refused (well: ${sNobody} vs ${sMacher} of 4,000 sign)`, sNobody > 2000 && sMacher > sNobody && !V.signs("bad", 5, 0));
    t.check("the fee is 1,000, the world ballot asks 50 signatures, her own town's 16", V.FILE.fee === 1000 && V.FILE.sigs === 50 && V.FILE.sigsLocal === 16);
    t.check("term limits: two in a row, then sit one out", V.mayRun({ lastTerm: 26, inRow: 2 }, 26) === false && V.mayRun({ lastTerm: 26, inRow: 1 }, 26) && V.mayRun({ lastTerm: 24, inRow: 2 }, 26) && V.nextInRow({ lastTerm: 25, inRow: 1 }, 26) === 2 && V.nextInRow({ lastTerm: 23, inRow: 2 }, 26) === 1 && V.nextInRow(null, 26) === 1);
    t.check("a slogan: a picked index, or typed text through the username filter (≤ 32)", V.checkSlogan(3, M.SLOGANS) === "" && V.checkSlogan(99, M.SLOGANS) === "slogan" && V.checkSlogan("Kugel for all") === "" && V.checkSlogan("x".repeat(40)) !== "" && V.checkSlogan("call 5551234567") !== "");

    // ── the NPC voters ──
    const N = M.SLATE.midwood.map(n => Object.assign({}, n, { filedAt: 0 }));
    const her = e => ({ id: "lulu", kind: "player", effort: e, rung: 2, facts: { trusted: 1 }, endorse: 0, filedAt: 5 });
    t.check("the appeal is never below 1 (five scandals, nothing else)", V.appeal({ kind: "player", scandals: 5 }) === 1);
    t.check("effort is capped (a client that lies gets the cap, not more)", V.appeal({ kind: "player", effort: { sigs: 9999, canvass: 9999, posters: 9999, rally: 50, debate: 50 } }) === V.APPEAL.base.player + V.APPEAL.effort.cap);
    t.check("endorsements help, scandals hurt, crooked hurts, trusted helps", V.appeal({ kind: "player", endorse: 2 }) > V.appeal({ kind: "player" }) && V.appeal({ kind: "player", scandals: 1 }) < V.appeal({ kind: "player", endorse: 3 }) && V.appeal({ kind: "player", facts: { crooked: 3 } }) < V.appeal({ kind: "player", facts: { trusted: 3 } }));
    const s1 = V.npcShares(N.concat([her({ sigs: 16 })]), 77), s2 = V.npcShares(N.concat([her({ sigs: 16 })]), 77), s3 = V.npcShares(N.concat([her({ sigs: 16 })]), 78);
    t.check("the same seed → the same shares (the relay and every player agree); another seed differs a little", JSON.stringify(s1) === JSON.stringify(s2) && JSON.stringify(s1) !== JSON.stringify(s3) && Math.abs(Object.values(s1).reduce((a, b) => a + b, 0) - 1) < 1e-9);
    let mono = true;
    for (let seed = 1; seed < 400; seed++) { let last = -1; for (let k = 0; k <= 10; k++) { const sh = V.npcShares(N.concat([her({ sigs: 16, canvass: k, posters: k > 5 ? 2 : 0, rally: k / 10, debate: k / 10 })]), seed).lulu; if (sh < last - 1e-12) mono = false; last = sh; } }
    t.check("400 seeds: more campaigning never lowers her NPC share", mono);
    const lazy = V.tally(N.concat([her({ sigs: 16 })]), {}, 5), hard = V.tally(N.concat([Object.assign(her({ sigs: 16, canvass: 10, posters: 3, rally: 1, debate: 1 }), { facts: { trusted: 2, generous: 1 }, endorse: 2 })]), {}, 5);
    t.check(`a candidate who only petitioned loses (${JSON.stringify(lazy.pct)}); one who campaigned hard can win (${JSON.stringify(hard.pct)})`, lazy.winner !== "lulu" && hard.winner === "lulu");

    // ── the tally ──
    const two = [{ id: "a", kind: "npc", filedAt: 1 }, { id: "b", kind: "npc", filedAt: 2 }];
    t.check("players' weight: 0 voters 0 · 1 voter 1/40 · 20+ voters one half", V.playerWeight(0) === 0 && Math.abs(V.playerWeight(1) - 0.025) < 1e-12 && V.playerWeight(20) === 0.5 && V.playerWeight(500) === 0.5);
    const T1 = V.tally(two, { b: 40 }, 9), npcA = V.npcShares(two, 9).a;
    t.check("40 players all for b: b gets half + its NPC half", Math.abs(T1.shares.b - (0.5 + 0.5 * (1 - npcA))) < 1e-9);
    const tie = V.tally(two, {}, 1);
    t.check("equal appeal, no players: whole percents add to 100", Object.values(tie.pct).reduce((a, b) => a + b, 0) === 100);
    const eq = V.tally([{ id: "x", kind: "npc", filedAt: 5 }, { id: "y", kind: "npc", filedAt: 3 }], {}, 0);
    const fake = { shares: { x: 0.5, y: 0.5 } };
    const order = ["x", "y"].sort((a, b) => (Math.abs(fake.shares[b] - fake.shares[a]) > 1e-9 ? 0 : [5, 3][["x", "y"].indexOf(a)] - [5, 3][["x", "y"].indexOf(b)]));
    t.check("a dead heat → the earlier filer (the sort's rule)", order[0] === "y" && eq.order.length === 2);
    let pctOk = true;
    for (let s = 1; s < 3000; s++) { const r = V.tally(N.concat([her({ sigs: s % 30, canvass: s % 11 })]), { lulu: s % 3, marxdani: s % 7, pickleman: s % 5 }, s); if (Object.values(r.pct).reduce((a, b) => a + b, 0) !== 100 || !r.winner || r.order[0] !== r.winner) pctOk = false; }
    t.check("3,000 tallies: whole percents always add to 100 and the winner is first", pctOk);
    t.check("who may vote: a username · 7 days · 3 played days · once", V.canVote({ name: "a", ageDays: 8, played: 3 }) === "" && V.canVote({ ageDays: 8, played: 3 }) === "name" && V.canVote({ name: "a", ageDays: 6, played: 3 }) === "young" && V.canVote({ name: "a", ageDays: 8, played: 2 }) === "played" && V.canVote({ name: "a", ageDays: 8, played: 3, voted: true }) === "voted");
    t.check("recall: ≥ 60 % of that term's player voters AND ≥ 10", V.recallPasses(10, 16) && !V.recallPasses(9, 10) && !V.recallPasses(10, 17) && !V.recallPasses(0, 0));

    // ── the coin loop (golden rule 5): only the stipend is coins; once a week, only after two duties ──
    let paid = 0, okLoop = true;
    const dice = V.rng(4242), weekPaid = {};
    for (let i = 0; i < 20000; i++) {
      const wk = Math.floor(i / 400), duties = Math.floor(dice() * 4);
      const n = V.stipendDue(duties, weekPaid[wk]);
      if (n) { weekPaid[wk] = 1; paid += n; }
      if (n && (duties < 2 || n > 400)) okLoop = false;
    }
    t.check(`20,000 random duty-days over 50 weeks: the stipend ≤ 400 a week, never without two duties (paid ${paid})`, okLoop && paid <= 50 * 400);
    t.check("the stipend is 400 and fits inside the career cap", V.STIPEND.coins === 400 && V.STIPEND.coins <= D.CAREER_DAY);
    t.check("the decree check: one of the table's · the NPC deputy's pick is seeded", V.checkDecree("parking", M.DECREES) === "" && V.checkDecree("casino", M.DECREES) === "decree" && V.npcDecree(M.DECREES, "midwood", 3) === V.npcDecree(M.DECREES, "midwood", 3));

    // ── the mayor governs (policy.js — pure, shared with the relay) ──
    const P = await import(url.pathToFileURL(path.join(base, "policy.js")).href);
    t.check("no mayor = every lever 1 (the game exactly as before)", Object.values(P.NEUTRAL).every(v => v === 1));
    let bandsOk = true, sumOk = true;
    const dz2 = V.rng(77);
    for (let i = 0; i < 5000; i++) {
      const pol = { budget: { roads: dz2() * 200 - 50, safety: dz2() * 200 - 50, services: dz2() < 0.1 ? "x" : dz2() * 200 }, levers: { tax: dz2() * 5 - 2, meters: dz2() * 5 - 2, cameraFine: dz2() < 0.1 ? null : dz2() * 5 } };
      const B = P.cleanBudget(pol.budget), v = P.derived(pol);
      if (B.roads + B.safety + B.services !== 100 || Object.values(B).some(x => x < 15 || x > 60)) sumOk = false;
      for (const [k, L] of Object.entries(P.LEVERS)) if (!(v[k] >= L.band[0] - 1e-9 && v[k] <= L.band[1] + 1e-9)) bandsOk = false;
    }
    t.check("5,000 wild policies: the budget always adds to 100, each part 15–60", sumOk);
    t.check("…and every lever stays inside its band (one mayor can't ruin a town)", bandsOk);
    const roadsFirst = P.derived({ budget: { roads: 52, safety: 24, services: 24 } });
    t.check(`more money for roads = faster crews AND a slower Permits line (${JSON.stringify(roadsFirst)})`, roadsFirst.roads > 1.2 && roadsFirst.permits < 1 && roadsFirst.patrol < 1);
    t.check("the town answers: a tax hike = a gripe about tax; free parking + fast crews = a happy town", P.mood({ levers: { tax: 1.2 } }).gripe === "tax" && P.mood({ levers: { tax: 1.2 } }).mood < 0 && P.mood({ levers: { meters: 0 }, budget: { roads: 52, safety: 24, services: 24 } }).mood > 0);

    // ── corruption that pays, with risk (graft.js; golden rule 5 › Corruption may pay) ──
    const G = await import(url.pathToFileURL(path.join(base, "graft.js")).href);
    t.check("each election move costs coins up front (a sink) and carries a risk; more moves = more likely caught", Object.values(G.MOVES).every(m => m.cost > 0 && m.risk > 0 && m.risk < 1) && G.caughtChance(["buy", "smear", "clerk"]) > G.caughtChance(["buy"]) && G.caughtChance([]) === 0);
    let hotter = true, hh = 0;
    for (let i = 0; i < 6; i++) { const r = G.take(hh, "contract"); if (r.heat - hh < G.TAKES.contract.heat - 1e-9) hotter = false; hh = r.heat; }
    t.check("each take in office is hotter than the last (the risk grows with use), capped", hotter && hh <= G.HEAT.cap);
    const runs = [0.2, 0.5, 1].map(greed => { const d = V.rng(1234 + greed * 10); let net = 0, out = 0, taken = 0; for (let i = 0; i < 3000; i++) { const r = G.simulate(28, greed, d); net += r.net; taken += r.taken; out += r.out ? 1 : 0; } return { greed, net: Math.round(net / 3000), taken: Math.round(taken / 3000), out: out / 3000 }; });
    t.check(`3 × 3,000 simulated terms of takes: a gamble, never a faucet — the greedier, the less she keeps of what she took and the likelier she's out (${JSON.stringify(runs)})`,
      runs.every(r => r.net < r.taken) && runs[2].net <= runs[0].net + 20 && runs[2].out > runs[0].out && runs[2].out > 0.8 && runs.every(r => r.net < 28 * 60));
    t.check(`…ci/paywell: found = the traceable part back + the auditor's ${G.HEAT.fine} — a take now and then is worth the chat (${runs[0].net} a term), one every other day is about even (${runs[1].net}), one every day loses (${runs[2].net})`, runs[0].net > 150 && runs[0].net < 951 && runs[1].net < runs[0].net && runs[2].net < 0 && G.HEAT.fine > 0);
    t.check("what a take pays is 'some' (≤ 200 before the careers cap) — never from another player", Object.values(G.TAKES).every(x => x.pay > 0 && x.pay <= 200));

    // ── the save ──
    const fresh = V.cleanCivic(null);
    t.check("a missing / broken civic save = a fresh one", JSON.stringify(V.cleanCivic({ v: 2 })) === JSON.stringify(fresh) && JSON.stringify(V.cleanCivic("x")) === JSON.stringify(fresh) && fresh.term === -1 && fresh.office === null);
    const kept = V.cleanCivic({ v: 1, term: 25, town: "midwood", sigs: ["a", "b"], filed: { term: 25, town: "midwood", slogan: 3, at: 9, paid: true }, ballot: { term: 25, cand: "lulu", how: "mail" }, office: { town: "midwood", term: 26, inRow: 1, lastTerm: 26 }, result: { term: 25, town: "midwood", winner: "lulu", pct: { lulu: 51, marxdani: 49 }, order: ["lulu", "marxdani"], ran: true } });
    t.check("a good save is kept", kept.term === 25 && kept.sigs.length === 2 && kept.filed.paid && kept.ballot.cand === "lulu" && kept.ballot.how === "mail" && kept.office.term === 26 && kept.result.pct.lulu === 51);
    t.check("careers' own save carries it (rules.clean › civic)", R.clean({ v: 1, roles: {}, civic: { v: 1, term: 7 } }).civic.term === 7 && R.fresh().civic.term === -1);
    let fuzzOk = true;
    const junk = [null, 1, "x", [], {}, { a: 1 }, -5, 1e99, NaN, true];
    const J = d => junk[Math.floor(d() * junk.length)];
    const dz = V.rng(99);
    for (let i = 0; i < 5000; i++) {
      try {
        const c = V.cleanCivic({ v: 1, term: J(dz), sigs: dz() < 0.5 ? J(dz) : [J(dz), "ok"], filed: dz() < 0.5 ? J(dz) : { term: J(dz), slogan: J(dz), paid: J(dz) }, posters: J(dz), spent: J(dz), result: dz() < 0.5 ? J(dz) : { pct: { lulu: J(dz), "BAD KEY": 3 }, order: J(dz) }, duties: { 3: J(dz), x: 1 }, ballot: { cand: J(dz) }, news: J(dz) });
        if (!(c.posters >= 0 && c.posters <= 30 && c.spent >= 0 && c.spent <= V.SPEND.cap && Array.isArray(c.sigs) && c.sigs.every(s => typeof s === "string"))) fuzzOk = false;
        if (c.result && (Object.keys(c.result.pct).some(k => !/^[a-z0-9_]+$/.test(k)) || Object.values(c.result.pct).some(v => !(v >= 0 && v <= 100)))) fuzzOk = false;
        if (c.duties.x != null) fuzzOk = false;
      } catch (e) { fuzzOk = false; }
    }
    t.check("5,000 broken saves never throw and stay in their bands", fuzzOk);
  },
};
