// 💼 CAREERS' RULES, pure (features/careers/rules.js — ci/careers, roadmap 64), run in Node: no browser work, fast.
//   • THE LOOP PROOF (golden rule 5): 20,000 random career actions over many real days (shifts of every quality, the
//     envelope, exams, quits, rejoins, strikes) — career coins never pass CAREER_DAY in a real day, never come from an
//     action on a player, exam fees are never refunded
//   • a shift's plan is the same from the same seed (a reload never re-rolls), 2–4 calls, the rank's calls only
//   • quality + pay by rank; SP; rank thresholds (days in rank, the connection); ranks never drop from not playing
//   • strikes fade after 14 days; 3 = fired; reapply after 7 days at rank 1; quit + back within 30 days = one rank lower
//   • holding more than one: 3 roles, one office, the conflicts
//   • a broken save = no roles
//   • the five fairness rules' canAct table: every combination of setting × friend × blocked × offline × region ×
//     Shabbos × party × ★ × same-day repeat
module.exports = {
  name: "careersrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "careers");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const { ROLES } = await import(url.pathToFileURL(path.join(base, "roles", "index.js")).href);
    const DAY = D.DAY, t0 = new Date(2027, 0, 4, 12).getTime();
    const cop = ROLES.cop, nurse = ROLES.nurse;

    t.check("stage 1 lands OFF (the switch in the source)", D.SWITCH.s1 === false);
    t.check("the career cap is 500 a real day, 2 shifts a role", D.CAREER_DAY === 500 && D.PER_ROLE_DAY === 2);
    t.check("every role's top pay is ≤ 280 a shift and the bands rise", Object.values(ROLES).every(r => r.pay.length === 5 && r.pay.every((b, i) => b[0] <= b[1] && b[1] <= 280 && (i === 0 || b[0] >= r.pay[i - 1][0]))));
    t.check("every role has 5 rank names, a uniform of real slots, a desk, an exam of ≥ 3 rounds (one right answer each)",
      Object.values(ROLES).every(r => r.ranks.length === 5 && r.uniform.length >= 2 && r.uniform.every(u => ["top", "skirt", "shoes", "tights", "outer", "acc"].includes(u.slot)) && r.home.spot && r.home.room && r.home.hot
        && r.examRounds.length >= 3 && r.examRounds.every(q => q.a.filter(a => a[1]).length === 1) && r.examFee > 0));
    t.check("every call has a who, an ask and ≥ 2 picked answers with a quality", Object.values(ROLES).every(r => r.calls.every(c => {
      const nodes = c.stances ? Object.values(c.stances) : [c];
      return c.who && nodes.every(n => n.ask && n.opts.length >= 2 && n.opts.every(o => ["well", "okay", "bad"].includes(o.q) && o.t && o.say));
    })));
    t.check("nothing holy in any role's words (no shul, no sefer, no tefillin, no davening as a gag)", !/\b(shul|sefer|tefillin|daven|torah|siddur|mezuzah)\b/i.test(JSON.stringify(ROLES, (k, v) => (typeof v === "function" ? String(v) : v))));

    // ── a shift's plan ──
    const a = R.planShift(cop, 1, 12345), b = R.planShift(cop, 1, 12345), c = R.planShift(cop, 1, 54321);
    t.check("the same seed → the same shift (a reload never re-rolls)", JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a) !== JSON.stringify(c));
    let okPlans = true, stopAt1 = false, stopAt2 = false;
    for (let s = 1; s < 3000; s++) {
      for (const r of [cop, nurse]) for (const rk of [1, 2, 5]) {
        const p = R.planShift(r, rk, s);
        if (p.calls.length < 2 || p.calls.length > 4 || p.secs < 360 || p.secs > 600) okPlans = false;
        for (let i = 1; i < p.calls.length; i++) if (p.calls[i].id === p.calls[i - 1].id) okPlans = false;
        if (r === cop && rk === 1 && p.calls.some(x => x.id === "stop")) stopAt1 = true;
        if (r === cop && rk === 2 && p.calls.some(x => x.id === "stop")) stopAt2 = true;
      }
    }
    t.check("3,000 seeds: 2–4 calls, 6–10 minutes, never the same call twice in a row", okPlans);
    t.check("the traffic stop is an Officer's call (rank 2+), never a Probie's", !stopAt1 && stopAt2);

    // ── quality, pay, SP ──
    t.check("quality: all well = well · 2 of 3 well = well · 1 of 3 = okay · not finished = walked off",
      R.quality(["well", "well", "well"], 3) === "well" && R.quality(["well", "well", "bad"], 3) === "well" && R.quality(["well", "okay", "bad"], 3) === "okay" && R.quality(["well"], 3) === "off" && R.quality([], 2) === "off");
    t.check("pay by rank: well = the top, okay = the middle, walked off = the bottom × the share done, nothing done = 0",
      R.payFor(cop, 1, "well") === 120 && R.payFor(cop, 1, "okay") === 105 && R.payFor(cop, 1, "off", 1, 2) === 45 && R.payFor(cop, 5, "well") === 280 && R.payFor(nurse, 5, "well") === 270 && R.payFor(cop, 3, "off", 0, 3) === 0);
    t.check("SP: well 3 · okay 2 · walked off 1", R.spFor("well") === 3 && R.spFor("okay") === 2 && R.spFor("off") === 1);
    t.check("the cap: paid ≤ what's left today, never negative", R.capPay(120, 0) === 120 && R.capPay(120, 450) === 50 && R.capPay(120, 500) === 0 && R.capPay(120, 900) === 0 && R.capPay(-5, 0) === 0);

    // ── ranks ──
    const rec = { rank: 1, sp: 0, rankAt: t0, strikes: [] };
    t.check("rank 2 at 12 SP", R.nextRank(Object.assign({}, rec, { sp: 11 }), t0) === null && R.nextRank(Object.assign({}, rec, { sp: 12 }), t0) === 2);
    t.check("rank 3 at 36", R.nextRank({ rank: 2, sp: 36, rankAt: t0 }, t0) === 3 && R.nextRank({ rank: 2, sp: 35, rankAt: t0 }, t0) === null);
    t.check("rank 4 at 80 + 7 real days in rank 3", R.nextRank({ rank: 3, sp: 90, rankAt: t0 }, t0 + 6 * DAY) === null && R.nextRank({ rank: 3, sp: 90, rankAt: t0 }, t0 + 7 * DAY) === 4);
    t.check("rank 5 at 150 + 14 days + a connection", R.nextRank({ rank: 4, sp: 200, rankAt: t0 }, t0 + 20 * DAY, false) === null && R.nextRank({ rank: 4, sp: 200, rankAt: t0 }, t0 + 20 * DAY, true) === 5 && R.nextRank({ rank: 4, sp: 200, rankAt: t0 }, t0 + 13 * DAY, true) === null);
    t.check("rank 5 is the top", R.nextRank({ rank: 5, sp: 9999, rankAt: 0 }, t0 + 999 * DAY, true) === null);
    t.check("a rank never drops from not playing (a year away: the same rank, nothing to repair)", (() => { const S = R.fresh(); R.join(S, "cop", t0); S.roles.cop.rank = 3; const C = R.clean(JSON.parse(JSON.stringify(S))); return C.roles.cop.rank === 3; })());

    // ── strikes, fired, quit, rejoin ──
    {
      const S = R.fresh();
      R.join(S, "cop", t0);
      const r1 = S.roles.cop;
      t.check("a strike of 1 then 1: not fired", !R.addStrike(r1, 1, t0) && !R.addStrike(r1, 1, t0 + DAY) && R.strikesNow(r1, t0 + DAY) === 2);
      t.check("strikes fade after 14 days", R.strikesNow(r1, t0 + 14 * DAY) === 1 && R.strikesNow(r1, t0 + 15 * DAY) === 0);
      t.check("3 inside 14 days = fired", R.addStrike(r1, 1, t0 + 2 * DAY) === true);
      R.quit(S, "cop", t0 + 2 * DAY, true);
      const n1 = R.canJoin(S, "cop", t0 + 3 * DAY);
      t.check(`fired → reapply after 7 days (${n1 && n1.why} ${n1 && n1.n} d)`, n1 && n1.why === "fired" && n1.n === 6 && R.canJoin(S, "cop", t0 + 9 * DAY) === null);
      t.check("…and back at rank 1", R.joinRank(S, "cop", t0 + 9 * DAY) === 1);
      R.join(S, "cop", t0 + 9 * DAY);
      S.roles.cop.rank = 4;
      R.quit(S, "cop", t0 + 10 * DAY);
      t.check("quit at rank 4, back in 30 days → rank 3", R.joinRank(S, "cop", t0 + 39 * DAY) === 3);
      t.check("…back after 30 days → rank 1 (the exam kept is the desk's)", R.joinRank(S, "cop", t0 + 41 * DAY) === 1);
      R.join(S, "cop", t0 + 39 * DAY);
      t.check("a rejoin starts at that rank's SP (no free promotion)", S.roles.cop.rank === 3 && S.roles.cop.sp === D.RANKS[2].sp);
      R.suspend(S.roles.cop, t0 + 40 * DAY);
      t.check("arrested in a public role → suspended 3 days, then shifts again",
        R.canShift(S, "cop", t0 + 41 * DAY, { town: true }, { by: {} }) === "suspended" && R.canShift(S, "cop", t0 + 43 * DAY + 1, { town: true }, { by: {} }) === null);
    }
    // ── a shift may start? ──
    {
      const S = R.fresh(); R.join(S, "nurse", t0);
      const ok = { town: true };
      const rows = [["dina", "off"], ["abroad", "abroad"], ["shabbos", "shabbos"], ["party", "party"], ["chase", "chase"], ["busy", "busy"]];
      t.check("a shift doesn't start: Dina · abroad · Shabbos/Yom Tov · a party activity · a chase · another job · out of town",
        rows.every(([k, w]) => R.canShift(S, "nurse", t0, Object.assign({}, ok, { [k]: true }), { by: {} }) === w) && R.canShift(S, "nurse", t0, {}, { by: {} }) === "town" && R.canShift(S, "nurse", t0, ok, { by: {} }) === null);
      t.check("two shifts a role a real day", R.canShift(S, "nurse", t0, ok, { by: { nurse: 2 } }) === "twoShifts" && R.canShift(S, "nurse", t0, ok, { by: { nurse: 1, cop: 2 } }) === null);
      t.check("no shift in a role she doesn't hold", R.canShift(S, "cop", t0, ok, { by: {} }) === "none");
    }
    // ── more than one ──
    {
      const S = R.fresh();
      R.join(S, "cop", t0); R.join(S, "nurse", t0);
      S.roles.judge = { rank: 1, sp: 0, strikes: [] };
      t.check("three roles at most", R.canJoin(S, "lawyer", t0).why === "max");
      delete S.roles.nurse;
      t.check("judge ✗ lawyer", R.canJoin(S, "lawyer", t0).why === "conflict");
      t.check("one public office (judge → no mayor)", R.canJoin(S, "mayor", t0).why === "office");
      delete S.roles.judge;
      S.roles.mayor = { rank: 1, sp: 0, strikes: [] };
      t.check("mayor ✗ clerk", R.canJoin(S, "clerk", t0).why === "conflict");
      t.check("a cop may also be a nurse (everything else combines)", (() => { const X = R.fresh(); R.join(X, "cop", t0); return R.canJoin(X, "nurse", t0) === null; })());
      t.check("office(): a rank-3 cop = 5, a rank-5 nurse = 8, nothing = 0", (() => { const X = R.fresh(); R.join(X, "cop", t0); const o0 = R.office(R.fresh(), D.PUBLIC, D.OFFICE); X.roles.cop.rank = 3; const o1 = R.office(X, D.PUBLIC, D.OFFICE); R.join(X, "nurse", t0); X.roles.nurse.rank = 5; return o0 === 0 && o1 === 5 && R.office(X, D.PUBLIC, D.OFFICE) === 8; })());
    }
    // ── a broken save ──
    t.check("a broken or missing save = no roles, nothing thrown", [null, 7, "x", { v: 2, roles: { cop: {} } }, { v: 1, roles: { cop: "x", nurse: null } }, { v: 1, roles: { cop: { rank: 99, sp: "a" } } }].every(x => {
      const C = R.clean(x); return C.v === 1 && typeof C.roles === "object" && Object.values(C.roles).every(r => r.rank >= 1 && r.rank <= 5 && r.sp >= 0);
    }));
    t.check("a saved shift for a role she no longer holds is dropped", R.clean({ v: 1, roles: {}, shift: { role: "cop" } }).shift === null);

    // ════ THE LOOP PROOF ════
    {
      const S = R.fresh();
      let clock = t0, coins = 0, fees = 0, worst = 0, fromPlayer = 0, envTotal = 0;
      const ledgers = {};
      const L = () => { const k = R.dayKeyOf(clock); return ledgers[k] || (ledgers[k] = { coins: 0, by: {} }); };
      const dice = R.rng(99);
      const roles = ["cop", "nurse"];
      for (let n = 0; n < 20000; n++) {
        const x = dice(), id = roles[Math.floor(dice() * 2)], role = ROLES[id];
        if (x < 0.02) clock += Math.floor(dice() * 2 * DAY);
        else if (x < 0.06) { if (!S.roles[id] && !R.canJoin(S, id, clock)) { fees += role.examFee; coins -= role.examFee; R.join(S, id, clock); } }
        else if (x < 0.07) R.quit(S, id, clock, dice() < 0.3);
        else if (x < 0.09) { if (S.roles[id] && R.addStrike(S.roles[id], 1 + Math.floor(dice() * 3), clock)) R.quit(S, id, clock, true); }
        else if (x < 0.12) {        // the envelope (inside the cap)
          if (S.roles.cop) { const p = R.capPay(D.ENVELOPE.coins, L().coins); L().coins += p; coins += p; envTotal += p; }
        } else if (x < 0.13) {      // an action on another player: never coins (rule 5)
          if (R.paysCoins({ player: true })) fromPlayer++;
        } else {                    // a shift
          if (!S.roles[id] || R.canShift(S, id, clock, { town: true }, L())) continue;
          const plan = R.planShift(role, S.roles[id].rank, Math.floor(dice() * 1e9));
          const done = Math.floor(dice() * (plan.calls.length + 1));
          const res = Array.from({ length: done }, () => ["well", "okay", "bad"][Math.floor(dice() * 3)]);
          const q = R.quality(res, plan.calls.length);
          if (!done) continue;
          const p = R.capPay(R.payFor(role, S.roles[id].rank, q, done, plan.calls.length), L().coins);
          L().coins += p; L().by[id] = (L().by[id] | 0) + 1; coins += p;
          S.roles[id].sp += R.spFor(q);
          const nr = R.nextRank(S.roles[id], clock, dice() < 0.5);
          if (nr) { S.roles[id].rank = nr; S.roles[id].rankAt = clock; }
        }
        for (const k of Object.keys(ledgers)) worst = Math.max(worst, ledgers[k].coins);
      }
      const days = Object.keys(ledgers).length, maxShifts = Math.max(...Object.values(ledgers).map(l => Math.max(0, ...Object.values(l.by))));
      t.check(`20,000 random career actions over ${days} real days: the most paid in one day is ${worst} (≤ ${D.CAREER_DAY})`, worst <= D.CAREER_DAY && days > 30);
      t.check(`…never more than 2 shifts a role a day (${maxShifts})`, maxShifts <= 2);
      t.check(`…not one coin from an action on a player`, fromPlayer === 0);
      t.check(`…the envelopes (${envTotal}) were inside the same cap, and the exam fees (${fees}) were never paid back`, envTotal > 0 && fees > 0 && coins <= days * D.CAREER_DAY - fees);
    }

    // ════ the five fairness rules: canAct ════
    {
      const actor = { onShift: true, role: "cop", heavyToday: 0, didToday: [], reported: [], arrested: [] };
      const base = { id: "p1", online: true, pl: "all", friend: false, blocked: false, stars: 1, accepts: false, region: "us", shabbos: false, partyActivity: false, home: false, abroad: false };
      let bad = 0, n = 0;
      for (const pl of ["off", "friends", "all"]) for (const friend of [false, true]) for (const blocked of [false, true]) for (const online of [false, true])
      for (const region of ["us", "il"]) for (const shabbos of [false, true]) for (const partyActivity of [false, true]) for (const stars of [0, 1, 3]) for (const again of [false, true]) {
        n++;
        const tg = Object.assign({}, base, { pl, friend, blocked, online, region, shabbos, partyActivity, stars });
        const ac = Object.assign({}, actor, { didToday: again ? ["p1"] : [] });
        const got = R.canAct(ac, tg, "arrest");
        const want = blocked || !online || region !== "us" || shabbos || partyActivity || pl === "off" || (pl === "friends" && !friend) || stars < 1 || again ? "no" : "yes";
        if ((got === null ? "yes" : "no") !== want) bad++;
        if (R.canAct(ac, tg, "look") !== (blocked ? "blocked" : null)) bad++;
      }
      t.check(`canAct(arrest): ${n} combinations of setting × friend × blocked × offline × region × Shabbos × party × ★ × same-day — ${bad} wrong`, bad === 0 && n === 1152);
      t.check("≤ 3 heavy actions a real day per official", R.canAct(Object.assign({}, actor, { heavyToday: 3 }), base, "arrest") === "limit" && R.canAct(Object.assign({}, actor, { heavyToday: 2 }), base, "arrest") === null);
      t.check("off shift: no heavy action", R.canAct(Object.assign({}, actor, { onShift: false }), base, "arrest") === "offShift");
      t.check("inside a home / abroad: no heavy action", R.canAct(actor, Object.assign({}, base, { home: true }), "arrest") === "place" && R.canAct(actor, Object.assign({}, base, { abroad: true }), "arrest") === "place");
      t.check("help needs the player to ask or accept — no setting", R.canAct(actor, Object.assign({}, base, { pl: "off" }), "discharge") === "ask" && R.canAct(actor, Object.assign({}, base, { pl: "off", accepts: true }), "discharge") === null);
      t.check("a judge never rules on a friend's case unless the friend picked her; recusal for someone who reported her",
        R.canAct(Object.assign({}, actor, { role: "judge" }), Object.assign({}, base, { friend: true }), "judge") === "recuse" && R.canAct(Object.assign({}, actor, { role: "judge" }), Object.assign({}, base, { friend: true, picked: true }), "judge") === null
        && R.canAct(Object.assign({}, actor, { reported: ["p1"] }), base, "prosecute") === "recuse");
      t.check("paused powers (reports) stop actions on players", R.canAct(Object.assign({}, actor, { paused: true }), base, "arrest") === "paused");
    }
  },
};
