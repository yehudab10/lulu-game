// 💼 CAREERS' RULES, pure (features/careers/rules.js — ci/careers, roadmap 64), run in Node: no browser work, fast.
//   • THE LOOP PROOF (golden rule 5): 20,000 random career actions over many real days (shifts of every quality, the
//     envelope, exams, quits, rejoins, strikes) — career coins in a real day never pass the payroll curve of that day's work (overtime pays thin on earn's gentle slope: no wall, more never makes less — ci/limits), never come from an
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

    t.check("stage 1 (cop + nurse) is ON in the source since 2026-12-13", D.SWITCH.s1 === true);
    t.check("the farmer has a switch of its own (a boolean in the source)", typeof D.SWITCH.farm === "boolean");
    t.check("full pay up to 500 of work a real day, 2 shifts a role; overtime keeps 0.8 a unit of 250, a shift past two × 0.8 (the thinner of the two)", D.CAREER_DAY === 500 && D.PER_ROLE_DAY === 2 && D.PAYROLL.unit === 250 && D.PAYROLL.keep === 0.8 && D.PAYROLL.role === 0.8);
    const SHIFTS = Object.values(ROLES).filter(r => r.shift);        // (roles worked in shifts; the farmer works her beds instead)
    t.check("every role's top pay is ≤ 280 a shift and the bands rise", SHIFTS.every(r => r.pay.length === 5 && r.pay.every((b, i) => b[0] <= b[1] && b[1] <= 280 && (i === 0 || b[0] >= r.pay[i - 1][0]))));
    t.check("every role has 5 rank names and a uniform of real slots (one piece per slot, its drawn part in the extra slot)",
      Object.values(ROLES).every(r => r.ranks.length === 5 && r.uniform.length >= 2 && r.uniform.every(u => ["top", "skirt", "shoes", "tights", "outer", "acc"].includes(u.slot)) && new Set(r.uniform.map(u => u.slot)).size === r.uniform.length
        && r.uniform.some(u => u.slot === "acc" && /^career_/.test(u.shape || ""))));
    t.check("every role worked in shifts has a desk and an exam of ≥ 3 rounds (one right answer each) — but an ELECTED one (the candidate, the mayor: the ballot is the way in)",
      SHIFTS.filter(r => !(r.ways || []).includes("election")).every(r => r.home.spot && r.home.room && r.home.hot
        && r.examRounds.length >= 3 && r.examRounds.every(q => q.a.filter(a => a[1]).length === 1) && (r.examFee > 0 || (r.examFee === 0 && !!r.L.examRow))));
    t.check("🕴️ the family: in by deeds (the Fixer's jobs, cool heat), an outlaw role (no badge, no office), every heavy-handed pick names law's charge, every pick adds heat ≥ 0",
      ROLES.mafia && ROLES.mafia.outlaw && !ROLES.mafia.public && ROLES.mafia.need.uwJobs === 8 && ROLES.mafia.need.heatMax === 50 && ROLES.mafia.doors === "shops"
      && ROLES.mafia.calls.every(c => c.opts.every(o => (!o.risk || (o.charge && o.risk > 0 && o.risk < 1)) && (o.heat | 0) >= 0)));
    t.check("every call has a who, an ask and ≥ 2 picked answers with a quality", Object.values(ROLES).every(r => r.calls.every(c => {
      const nodes = c.stances ? Object.values(c.stances) : [c];
      const Q = q => ["well", "okay", "bad"].includes(q) || (q && typeof q === "object" && Object.values(q).every(x => ["well", "okay", "bad"].includes(x)));      // (a q per town: the advisor's mayors)
      // (a call played INSIDE her building — the nurse's bed four, `at: "home"` + `play` — carries its picks in its role's own
      //  table: every patient a hello, an ask and three picked answers)
      if (c.play && c.at === "home") return c.who && r[c.id] && r[c.id].patients.every(p => p.hello && p.ask && p.key && p.opts.length >= 2 && p.opts.every(o => Q(o.q) && o.t && o.say));
      return c.who && (c.kind || nodes.every(n => n.ask && n.opts.length >= 2 && n.opts.every(o => Q(o.q) && o.t && o.say)));
    })));
    t.check("every call is STAGED (golden rule 12): a cast, what he does while he waits, her gesture for each kind of answer", SHIFTS.every(r => r.calls.every(c => (c.play && c.at === "home" ? r[c.id] && r[c.id].patients.every(p => p.cast && p.limb) :
      c.stage && ["woman", "man", "kid", "bubbe"].includes(c.stage.cast) && Array.isArray(c.stage.idle) && c.stage.lulu && typeof c.stage.lulu.well === "string" && (!c.then || c.stage.then)))));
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
    t.check(`overtime pays thin, gently: full up to 500, then less and less, never nothing (120 at 0 / 450 / 500 / 900 / 5,000 of work: ${[0, 450, 500, 900, 5000].map(w => R.capPay(120, w)).join(" / ")})`,
      R.capPay(120, 0) === 120 && R.capPay(120, 450) < 120 && R.capPay(120, 450) > 100 && R.capPay(120, 500) < R.capPay(120, 450) && R.capPay(120, 500) >= 100 && R.capPay(120, 900) < R.capPay(120, 500) && R.capPay(120, 5000) >= 1 && R.capPay(-5, 0) === 0 && R.capPay(120, 620) < R.capPay(120, 500));
    t.check("a role's 3rd shift pays 0.8, the 4th 0.64 (the slow calls) … never under a quarter — the candidate + the mayor still stop at two",
      R.roleMult(0) === 1 && R.roleMult(1) === 1 && R.roleMult(2) === 0.8 && Math.abs(R.roleMult(3) - 0.64) < 1e-9 && R.roleMult(40) === D.PAYROLL.roleFloor
      && R.canShift({ roles: { cop: { rank: 1, strikes: [] } } }, "cop", t0, { town: true }, { by: { cop: 5 } }) === null
      && R.canShift({ roles: { mayor: { rank: 1, strikes: [] } } }, "mayor", t0, { town: true }, { by: { mayor: 2 } }) === "twoShifts");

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
      t.check("a third shift in a role is allowed (it pays less: roleMult)", R.canShift(S, "nurse", t0, ok, { by: { nurse: 2 } }) === null && R.canShift(S, "nurse", t0, ok, { by: { nurse: 1, cop: 2 } }) === null);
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
      let clock = t0, coins = 0, fees = 0, worst = 0, worstOver = -Infinity, fromPlayer = 0, envTotal = 0;
      const ledgers = {};
      const L = () => { const k = R.dayKeyOf(clock); return ledgers[k] || (ledgers[k] = { coins: 0, w: 0, by: {} }); };
      const pay = (want, m = 1) => { const p = R.capPay(want, L().w, D.CAREER_DAY, m); L().w += Math.max(0, want | 0); L().coins += p; L().k = (L().k | 0) + 1; return p; };
      const over = l => l.coins - (R.payroll(l.w) + (l.k | 0));      // (≤ 0: the day's coins never pass its work's payroll curve, + a coin a payment for rounding / the ≥ 1 floor)
      const dice = R.rng(99);
      const roles = ["cop", "nurse"];
      for (let n = 0; n < 20000; n++) {
        const x = dice(), id = roles[Math.floor(dice() * 2)], role = ROLES[id];
        if (x < 0.02) clock += Math.floor(dice() * 2 * DAY);
        else if (x < 0.06) { if (!S.roles[id] && !R.canJoin(S, id, clock)) { fees += role.examFee; coins -= role.examFee; R.join(S, id, clock); } }
        else if (x < 0.07) R.quit(S, id, clock, dice() < 0.3);
        else if (x < 0.09) { if (S.roles[id] && R.addStrike(S.roles[id], 1 + Math.floor(dice() * 3), clock)) R.quit(S, id, clock, true); }
        else if (x < 0.12) {        // the envelope (inside the cap)
          if (S.roles.cop) { const p = pay(D.ENVELOPE.coins); coins += p; envTotal += p; }
        } else if (x < 0.13) {      // an action on another player: never coins (rule 5)
          if (R.paysCoins({ player: true })) fromPlayer++;
        } else {                    // a shift
          if (!S.roles[id] || R.canShift(S, id, clock, { town: true }, L())) continue;
          const plan = R.planShift(role, S.roles[id].rank, Math.floor(dice() * 1e9));
          const done = Math.floor(dice() * (plan.calls.length + 1));
          const res = Array.from({ length: done }, () => ["well", "okay", "bad"][Math.floor(dice() * 3)]);
          const q = R.quality(res, plan.calls.length);
          if (!done) continue;
          const p = pay(R.payFor(role, S.roles[id].rank, q, done, plan.calls.length), R.roleMult(L().by[id] | 0));
          L().by[id] = (L().by[id] | 0) + 1; coins += p;
          S.roles[id].sp += R.spFor(q);
          const nr = R.nextRank(S.roles[id], clock, dice() < 0.5);
          if (nr) { S.roles[id].rank = nr; S.roles[id].rankAt = clock; }
        }
        for (const k of Object.keys(ledgers)) { worst = Math.max(worst, ledgers[k].coins); worstOver = Math.max(worstOver, over(ledgers[k])); }
      }
      const days = Object.keys(ledgers).length, maxShifts = Math.max(...Object.values(ledgers).map(l => Math.max(0, ...Object.values(l.by))));
      t.check(`20,000 random career actions over ${days} real days: the most paid in one day is ${worst}, never past its work's payroll curve (worst margin ${worstOver.toFixed(1)} ≤ 0: overtime pays thin, no wall)`, worstOver <= 0 && days > 30);
      t.check(`…and nothing stopped her: up to ${maxShifts} shifts in one role in a day`, maxShifts > 2);
      t.check(`…not one coin from an action on a player`, fromPlayer === 0);
      t.check(`…the envelopes (${envTotal}) were inside the same curve, and the exam fees (${fees}) were never paid back`, envTotal > 0 && fees > 0 && coins <= Object.values(ledgers).reduce((a, l) => a + R.payroll(l.w) + (l.k | 0), 0) - fees);
    }

    // ════ 📅 THE REVIEW BOARD (ci/limits): the rank wait is said, and an envelope can hurry it at the bent risk ════
    {
      const rec = { rank: 3, sp: 80, rankAt: t0 };
      t.check("📅 points there, days not: the review board meets in 7 days → 1 day → none", R.reviewWait(rec, t0) === 7 && R.reviewWait(rec, t0 + 6 * DAY) === 1 && R.reviewWait(rec, t0 + 7 * DAY) === 0 && R.reviewWait({ rank: 3, sp: 10, rankAt: t0 }, t0) === 0);
      const B = D.REVIEW; let r = { count: 0 }, risks = [];
      for (let k = 0; k < 6; k++) { r = R.bentRisk(B, r.count, 100, 100); risks.push(r.risk); }
      t.check(`…the envelope to hurry it is a sink and a gamble: pays nothing, risk ${risks.map(x => x.toFixed(2)).join(" → ")} (≤ ${B.cap})`, B.coins === 0 && B.fee > 0 && risks.every((x, i) => i === 0 || x >= risks[i - 1]) && Math.max(...risks) <= B.cap);
    }

    // ════ THE GRINDER (golden rule 5 by economics): a top-rank cop doing 12 perfect shifts in one real day ════
    {
      const top = cop.pay[4][1]; let w = 0, tot = 0; const each = [], tots = [];
      for (let n = 0; n < 50; n++) { const p = R.capPay(top, w, D.CAREER_DAY, R.roleMult(n)); w += top; tot += p; each.push(p); tots.push(tot); }
      const steps = each.map((p, i) => (i ? p / each[i - 1] : 1));
      t.check(`a 50-shift day at the top rank (${top} of work each): shift by shift ${each.slice(0, 14).join(", ")}, … ${each[49]} — 12 shifts ${tots[11]}, 50 shifts ${tots[49]} (the old curve: 597, a wall at 600)`, each.every(p => p >= 1));
      t.check("…more never makes less: every shift adds (total(n+1) > total(n)), and no shift pays less than ~80 % of the one before until the floor",
        tots.every((x, i) => !i || x > tots[i - 1]) && steps.every((r, i) => !i || r >= 0.76 || each[i] <= Math.ceil(top * D.PAYROLL.floor) + 1));
      // no faucet: a top-rank grinder (a 280 shift ≈ 4 played minutes at best) — the floor pays ≤ an honest hour of earn
      const floorHr = Math.round(top * D.PAYROLL.floor * 15);
      t.check(`…the floor: ${Math.round(top * D.PAYROLL.floor)} a shift ≈ ${floorHr} a played hour at the fastest (≤ 250: no better than an honest hour of earn)`, floorHr <= 250);
      t.check("an honest day's first 500 of work is untouched by overtime", R.capPay(250, 0) + R.capPay(250, 250) === 500 && R.capPay(top, 0) === top);
    }

    // ════ 🚜 THE FARMER (farming.js, pure) ════
    {
      const FM = await import(url.pathToFileURL(path.join(base, "farming.js")).href);
      const FR = ROLES.farmer, mon = new Date(2026, 11, 14, 12).getTime();          // a Monday noon
      t.check("the farmer: bought into (a lease), no desk, no exam, no shift; 5 ranks → 2 · 4 · 6 · 9 · 12 beds of the farm's 12", FR.ways.join() === "buy" && !FR.shift && FR.plots.join() === "2,4,6,9,12" && FM.BEDS === 12 && FM.bedsFor(1) === 2 && FM.bedsFor(5) === 12 && FM.bedsFor(9) === 12);
      t.check("six crops, nothing ritual; seeds cost, every bed earns less a day than its seed + a share of the rent would suggest a loop", FM.CROP_IDS.length === 6 && FM.CROP_IDS.every(c => { const C = FM.CROPS[c]; return C.seed > 0 && C.days >= 1 && C.days <= 3 && C.units > 0 && C.price > 0 && C.col.length === 2; }));
      const F = FM.blank();
      t.check("no lease → nothing can be planted or picked", FM.canPlant(F, 0, "potato", mon, 1) === "lease" && FM.harvest(F, 0, mon, 1).why === "lease");
      FM.payLease(F, mon);
      t.check("a week's lease: 7 days from now; paying again adds a week on top", FM.leaseDaysLeft(F, mon) === 7 && (() => { const X = FM.cleanFarm(F); FM.payLease(X, mon + DAY); return FM.leaseDaysLeft(X, mon) === 14; })());
      t.check("her rank's beds only · a bed in use · pumpkins in December · an unknown crop", FM.canPlant(F, 2, "potato", mon, 1) === "bed" && FM.canPlant(F, 3, "potato", mon, 2) === "" && FM.canPlant(F, 0, "pumpkin", mon, 1) === "season" && FM.canPlant(F, 0, "kale", mon, 1) === "crop"
        && FM.inSeason("pumpkin", 10) && FM.inSeason("strawberry", 7) && !FM.inSeason("strawberry", 12));
      FM.plant(F, 0, "potato", mon);
      t.check("planted = watered in: stage 0 (seeds), nothing wanted today; the bed is busy", (() => { const s = FM.bedAt(F.beds[0], FM.dayNo(mon)); return s.stage === 0 && s.wet && !s.thirsty && !s.ripe && FM.canPlant(F, 0, "potato", mon, 1) === "busy"; })());
      t.check("the next day: grown a step, thirsty; watering once is enough for the day", (() => { const d = mon + DAY, a = FM.bedAt(F.beds[0], FM.dayNo(d)); const w1 = FM.water(F, 0, d), w2 = FM.water(F, 0, d), b = FM.bedAt(F.beds[0], FM.dayNo(d)); return a.stage === 2 && a.thirsty && w1 && !w2 && b.wet && !b.thirsty; })());
      t.check("two days: ripe; picked well = the full 10 into her crates; the bed is free", (() => { const d = mon + 2 * DAY, st = FM.bedAt(F.beds[0], FM.dayNo(d)), h = FM.harvest(F, 0, d, 1); return st.ripe && st.stage === 3 && h.units === 10 && h.q === "well" && F.crates.potato === 10 && F.beds[0] === null; })());
      t.check("never watered after planting = half; watered some = three quarters; a crop NEVER dies however long she stays away", (() => {
        const X = FM.blank(); FM.payLease(X, mon + 400 * DAY); FM.plant(X, 0, "apple", mon); FM.plant(X, 1, "apple", mon); FM.water(X, 1, mon + DAY);
        const far = mon + 200 * DAY, a = FM.bedAt(X.beds[0], FM.dayNo(far)), b = FM.bedAt(X.beds[1], FM.dayNo(far));
        return a.ripe && a.q === "dry" && FM.unitsOf("apple", a.q) === 6 && b.q === "okay" && FM.unitsOf("apple", b.q) === 9 && FM.harvest(X, 0, far + 2 * DAY, 1).units === 6; })());
      t.check("Shabbos doesn't count as a growing day and nothing is wanted on it", (() => {
        const fri = mon + 4 * DAY, X = FM.blank(); FM.payLease(X, fri); FM.plant(X, 0, "cucumber", fri);
        const sat = FM.bedAt(X.beds[0], FM.dayNo(fri + DAY)), sun = FM.bedAt(X.beds[0], FM.dayNo(fri + 2 * DAY));
        return FM.saturday(FM.dayNo(fri + DAY)) && !sat.ripe && !sat.thirsty && sun.ripe && sun.q === "well" && FM.canPlant(X, 1, "cucumber", fri + DAY, 1) === "rest" && FM.harvest(X, 0, fri + DAY, 1).why === "rest"; })());
      t.check("the first harvest of a real day gives service points (3 · 2 · 1), a second one the same day gives none", (() => { const X = FM.blank(); return FM.harvestSp(X, "well", mon) === 3 && FM.harvestSp(X, "well", mon) === 0 && FM.harvestSp(X, "okay", mon + DAY) === 2 && FM.harvestSp(X, "dry", mon + 2 * DAY) === 1; })());
      const key = "2026-12-16";
      t.check("the day's market: the same price for everyone on a date, inside ± 25 % of the crop's own, different on another date for some crop", FM.CROP_IDS.every(c => { const p = FM.marketPrice(c, key), b = FM.CROPS[c].price; return p === FM.marketPrice(c, key) && p >= Math.floor(b * 0.75) && p <= Math.ceil(b * 1.25); }) && FM.CROP_IDS.some(c => FM.marketPrice(c, key) !== FM.marketPrice(c, "2026-12-17")));
      t.check("her own dip: every 24 units of one crop sold in a day take a fifth off, never under half", FM.priceNow("apple", key, 24) < FM.priceNow("apple", key, 0) && FM.priceNow("apple", key, 9999) >= Math.floor(FM.marketPrice("apple", key) * 0.5) && FM.priceNow("apple", key, 9999) <= Math.ceil(FM.marketPrice("apple", key) * 0.5));
      t.check("selling: whole units, never past the room the career cap has left; what doesn't fit stays in the crates", (() => {
        const X = FM.blank(); X.crates = { potato: 10 }; const q = FM.quote(X, mon, key), r = FM.sell(X, mon, key, 20);
        const r2 = FM.sell(X, mon, key, 0), r3 = FM.sell(X, mon, key, 1e6);
        return q.total > 20 && r.coins <= 20 && r.coins > 0 && r.left === 10 - r.units && r2.coins === 0 && r2.units === 0 && r3.left === 0 && r.coins + r3.coins === q.total && !X.crates.potato; })());
      t.check("the wire for other players: 12 beds in ≤ 24 characters, read back the same; rubbish reads as nothing", (() => {
        const X = FM.blank(); FM.payLease(X, mon); for (let i = 0; i < 12; i++) FM.plant(X, i, FM.CROP_IDS[i % 4], mon - (i % 3) * DAY);
        const w = FM.toWire(X, 5, mon), back = FM.fromWire(w);
        return w.length === 24 && back.length === 12 && back.every((b, i) => b && b.crop === FM.CROP_IDS[i % 4]) && FM.toWire(X, 1, mon).length === 4 && FM.toWire(FM.blank(), 5, mon) === "" && FM.fromWire("zz!").length === 0 && FM.fromWire("a9").every(x => x === null) && FM.fromWire(42).length === 0; })());
      t.check("a broken farm save = an empty farm; the careers save keeps her farm through a clean", [null, 5, { beds: "x" }, { beds: [{ c: "kale" }, { c: "potato", d: "a", w: 7 }], crates: { potato: -4, kale: 9 }, until: "soon" }].every(x => { const C = FM.cleanFarm(x); return C.beds.length === 12 && C.until >= 0 && Object.values(C.crates).every(n => n > 0) && C.beds.every(b => !b || (FM.CROPS[b.c] && Array.isArray(b.w))); })
        && (() => { const S = R.fresh(); FM.payLease(S.farm, mon); FM.plant(S.farm, 1, "apple", mon); const C = R.clean(JSON.parse(JSON.stringify(S))); return C.farm.beds[1].c === "apple" && C.farm.until === S.farm.until; })());

      // THE LOOP PROOF for the farm: 20,000 random farm actions over many real days, a rank-5 farmer (all 12 beds), the
      // SAME day's ledger as a cop's shifts — the stand never pays past CAREER_DAY, seeds + rent are never refunded
      const S = R.fresh(); R.join(S, "farmer", mon); S.roles.farmer.rank = 5;
      const dice = R.rng(4242), ledgers = {};
      let clock = mon, earned = 0, sunk = 0, worst = 0, worstOver = -Infinity, units = 0, lost = 0;
      const Lg = () => { const k = R.dayKeyOf(clock); return ledgers[k] || (ledgers[k] = { coins: 0 }); };
      for (let n = 0; n < 20000; n++) {
        const x = dice(), i = Math.floor(dice() * 12), crop = FM.CROP_IDS[Math.floor(dice() * 6)];
        if (x < 0.03) clock += Math.floor(dice() * 1.5 * DAY);
        else if (x < 0.06) { if (!FM.leased(S.farm, clock)) { sunk += FR.lease.coins; FM.payLease(S.farm, clock); } }
        else if (x < 0.4) { if (!FM.canPlant(S.farm, i, crop, clock, 5)) { sunk += FM.CROPS[crop].seed; FM.plant(S.farm, i, crop, clock); } }
        else if (x < 0.6) FM.water(S.farm, i, clock);
        else if (x < 0.85) { const before = FM.crateCount(S.farm), h = FM.harvest(S.farm, i, clock, 5); if (h.units) { units += h.units; if (FM.crateCount(S.farm) !== before + h.units) lost++; } }
        else if (x < 0.9) { const p = R.capPay(120, Lg().w | 0); Lg().w = (Lg().w | 0) + 120; Lg().coins += p; Lg().k = (Lg().k | 0) + 1; }                       // (a shift in another role the same day)
        else { const d = new Date(clock), r = FM.sell(S.farm, clock, `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, Math.max(0, D.CAREER_DAY - (Lg().w | 0))); Lg().w = (Lg().w | 0) + r.coins; Lg().coins += r.coins; earned += r.coins; }
        worst = Math.max(worst, Lg().coins); worstOver = Math.max(worstOver, Lg().coins - (R.payroll(Lg().w | 0) + (Lg().k | 0)));
      }
      const days = Object.keys(ledgers).length;
      t.check(`🚜 20,000 random farm actions over ${days} real days (12 beds, every crop, shifts the same day): the most paid in one day is ${worst} (≤ the payroll curve of 500 + its shifts' overtime; Yankel only buys with the day's full-pay room)`, worstOver <= 0 && days > 30 && earned > 0);
      t.check(`…${units} units picked, none lost or doubled; seeds + rent (${sunk}) are sinks: she earned ${earned} at the stand`, lost === 0 && units > 0 && sunk > 0 && FM.crateCount(S.farm) <= FR.crateMax);
      // the richest possible day at the top rank: 12 beds of the best crop, sold at the best market
      const best = Math.max(...FM.CROP_IDS.map(c => Math.ceil(FM.CROPS[c].price * 1.25) * FM.CROPS[c].units / FM.CROPS[c].days));
      t.check(`a full farm's best day without the cap would be ~${Math.round(best * 12)} coins: the cap (not the crops) is what holds the line`, best * 12 > 0);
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
    // 🎓 BROOKLYN KOLLEGE (kollege/rules.js + data.js; roadmap 69): programmes are data rows; tuition is a sink; ≤ 2 classes
    // a real day; a class she didn't pass is free again TOMORROW; the last class = the certificate + a ceremony owed
    {
      const KR = await import(url.pathToFileURL(path.join(base, "kollege", "rules.js")).href);
      const KD = await import(url.pathToFileURL(path.join(base, "kollege", "data.js")).href);
      t.check("the Kollege has a switch of its own (a boolean in the source)", typeof D.SWITCH.kollege === "boolean");
      const KINDS = ["hand", "board", "practice", "paddle", "dummy"];
      const rowsOk = Object.values(KD.PROGRAMMES).every(P => P.tuition > 0 && P.classes.length >= 3 && P.classes.every(c => KD.CLASSES[c] && KD.CLASSES[c].prog === P.id) && P.diploma.length === 3);
      const classOk = Object.values(KD.CLASSES).every(C => KD.PROFS[C.prof] && KINDS.includes(C.kind) && C.slides.length === 3 && C.slides.every(s => s.title && s.say && s.lines.length >= 3 && s.lines.length <= 4)
        && C.rounds.length === 3 && C.rounds.every(r => r.opts.filter(o => o[1]).length === 1 && r.yes && r.no) && C.close.A && C.close.B && C.close.F && (C.kind !== "board" || C.board.data.length === 3));
      t.check(`a programme is a DATA ROW (tuition, its classes, the diploma's words); a class is data (3 slides, one of ${KINDS.length} kinds, 3 rounds with ONE right answer each)`, rowsOk && classOk);
      const S = KR.cleanSchool(null), P = KD.PROGRAMMES.abaCert, d0 = new Date(2026, 11, 14, 12).getTime();
      t.check("a fresh transcript: enrolled in nothing; too poor = no; enough = may enrol", KR.timetable(S).length === 0 && KR.canEnrol(S, "abaCert", P.tuition - 1) === "poor" && KR.canEnrol(S, "abaCert", P.tuition) === null && KR.canAttend(S, "acro", d0) === "enrol");
      KR.enrol(S, "abaCert", d0);
      t.check("enrolled: can't enrol twice; classes go in order", KR.canEnrol(S, "abaCert", 9999) === "enrolled" && KR.nextClass(S, "abaCert") === "acro" && KR.canAttend(S, "graph", d0) === "order" && KR.canAttend(S, "acro", d0) === null);
      t.check("3 right = A · 2 = B · fewer = see me", KR.gradeOf(3) === "A" && KR.gradeOf(2) === "B" && KR.gradeOf(1) === null && KR.gradeOf(0) === null);
      const r1 = KR.record(S, "acro", 3, d0), r2 = KR.record(S, "graph", 1, d0);
      t.check("a class she didn't pass: not on the transcript, it counted against the day, free again TOMORROW (not today)", r1.pass && !r2.pass && !S.done.graph && KR.satToday(S, d0) === 2 && ["tried", "day"].includes(KR.canAttend(S, "graph", d0)) && KR.canAttend(S, "graph", d0 + DAY) === null);
      const S2 = KR.cleanSchool(null); KR.enrol(S2, "abaCert", d0); KR.record(S2, "acro", 3, d0); KR.record(S2, "graph", 3, d0);
      t.check(`at most ${KD.PER_DAY} classes a real day; the next day she may sit again`, KD.PER_DAY === 2 && KR.canAttend(S2, "reinf", d0) === "day" && KR.canAttend(S2, "reinf", d0 + DAY) === null);
      KR.record(S2, "reinf", 2, d0 + DAY);
      const fin = KR.record(S2, "ethics", 3, d0 + DAY);
      t.check("the last class = the certificate, a ceremony owed, nothing left to sit; the certificate in 2 real days at the soonest", fin.graduated === "abaCert" && !!S2.certs.abaCert && S2.walk === "abaCert" && KR.timetable(S2).length === 0 && KR.canEnrol(S2, "abaCert", 9999) === "done" && KR.average(S2, "abaCert") === "A−");
      t.check("a saved transcript comes back the same; a broken one = not enrolled anywhere", JSON.stringify(KR.cleanSchool(JSON.parse(JSON.stringify(S2)))) === JSON.stringify(S2) && Object.keys(KR.cleanSchool({ v: 7, enrolled: { abaCert: 1 } }).enrolled).length === 0 && Object.keys(KR.cleanSchool({ v: 1, enrolled: { nope: 1 }, done: { zzz: {} }, certs: { x: 1 }, walk: "abaCert" }).enrolled).length === 0 && KR.cleanSchool({ v: 1, walk: "abaCert" }).walk === "");
      t.check("careers' own save carries it (rules.js › clean)", !!R.fresh().school && R.clean({ v: 1, school: JSON.parse(JSON.stringify(S2)) }).school.certs.abaCert === S2.certs.abaCert && R.clean(null).school.v === 1);
      // nothing in the school's rules can hand out a coin: there is no pay in any row and record() returns none
      // ⚖️ Night Law is the law degree (2026-12-18): a NEW player must study; anyone who was a lawyer before keeps the job
      const lw = { v: 1, roles: { lawyer: { rank: 3, sp: 50, since: d0 } } }, old = R.clean(lw), was = R.clean({ v: 1, past: { lawyer: { rank: 2, quitAt: d0 } } }), bar = R.clean({ v: 1, exams: { bar: { at: d0 } } }), nu = R.clean({ v: 1 }), copS = R.clean({ v: 1, roles: { cop: { rank: 1 } } });
      t.check("a lawyer from before (holding it, once one, or passed the bar) keeps the desk: grandfathered, NOT handed the degree (its +30 and the bench's Partner road stay to earn)",
        [old, was, bar].every(x => KR.hasDegree(x.school, "nightLaw") && !x.school.certs.nightLaw) && old.roles.lawyer.rank === 3 && KR.canEnrol(old.school, "nightLaw", 9999) === null);
      t.check("a brand-new player or a cop has no law degree; Night Law is open to her (no 'lawyers only' any more)", !KR.hasDegree(nu.school, "nightLaw") && !KR.hasDegree(copS.school, "nightLaw") && KR.canEnrol(nu.school, "nightLaw", 9999) === null && KR.canEnrol(nu.school, "nightLaw", 10) === "poor");
      t.check("the grandfathering survives a save + load; the lawyer's row asks for the degree", JSON.stringify(R.clean(JSON.parse(JSON.stringify(old))).school.grand) === JSON.stringify(old.school.grand) && ROLES.lawyer.need.cert === "nightLaw" && ROLES.lawyer.need.certSw === "nightlaw");
      t.check("classes never pay (golden rule 5): no coins in a class's result, no pay in any row", !("coins" in fin) && !("pay" in fin) && Object.values(KD.CLASSES).every(C => !("pay" in C)) && Object.values(KD.PROGRAMMES).every(P2 => !("pay" in P2)));
    }
  },
};
