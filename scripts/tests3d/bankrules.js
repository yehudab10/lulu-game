// 🏦 THE BANK'S MONEY RULES, pure (features/bank/rules.js — ci/bank, roadmap 56), run in Node: no browser work, fast.
// Landing 1 (the account + the debit card + the score) — scripted players over 90 played days:
//   • conservation: her pocket + her account never grows from the bank — every deposit / withdrawal / debit / levy only
//     moves coins (or takes a fee); the bank pays nothing (no interest)
//   • never below 0 anywhere; bad amounts (NaN, negative, Infinity) move nothing
//   • the debit card covers all or nothing; abroad + 3 % (≥ 1)
//   • the score stays 300–850 for any facts, rises with account age, falls with a lien / warrant / late tickets, and
//     names the two parts that move it most
// (Landings 2 + 3 add the cards, statements, loans, the 25 % cap and the restore-an-old-save player here.)
module.exports = {
  name: "bankrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "bank");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    let seed = 12345;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

    // ── the scripted players: 90 played days of earning, spending, banking ──
    const players = {
      saver: { dep: 0.8, wd: 0.1, buy: 0.3 },
      spender: { dep: 0.1, wd: 0.6, buy: 0.9 },
      chaos: { dep: 0.5, wd: 0.5, buy: 0.5, bad: true },
      abroad: { dep: 0.5, wd: 0.2, buy: 0.6, abroad: true },
    };
    for (const [name, P] of Object.entries(players)) {
      const A = R.blankAccount();
      R.openAccount(A, 0);
      let pocket = 0, earned = 0, spent = 0, fees = 0, levied = 0, neg = 0, created = 0;
      for (let day = 1; day <= 90; day++) {
        const pay = Math.floor(rnd() * 120); pocket += pay; earned += pay;
        for (let k = 0; k < 6; k++) {
          const before = pocket + A.bal;
          const r = rnd();
          if (r < P.dep / 3) { const n = P.bad && rnd() < 0.3 ? [NaN, -50, Infinity, 1e9][k % 4] : Math.floor(rnd() * 200); const m = R.deposit(A, pocket, n); pocket -= m; }
          else if (r < (P.dep + P.wd) / 3) { const n = P.bad && rnd() < 0.3 ? [NaN, -50, Infinity][k % 3] : Math.floor(rnd() * 150); const w = R.withdraw(A, n, P.abroad ? D.ACCOUNT.foreignAtm : 0); pocket += w.cash; fees += w.fee; }
          else if (r < (P.dep + P.wd + P.buy) / 3) {
            const price = Math.floor(rnd() * 180);
            if (pocket < price) { const c = R.cover(A, price - pocket, !!P.abroad); if (c.ok) { pocket += c.give; fees += c.fee; } }
            if (pocket >= price) { pocket -= price; spent += price; }
          } else if (rnd() < 0.05) { const want = Math.floor(rnd() * 100); const fromPocket = Math.min(pocket, want); pocket -= fromPocket; const l = R.levy(A, want - fromPocket); levied += fromPocket + l; }
          if (pocket < 0 || A.bal < 0 || !Number.isFinite(A.bal)) neg++;
          const after = pocket + A.bal;
          if (after > before) created += after - before;
        }
      }
      t.check(`${name}: 90 played days — nothing ever below 0 or broken`, neg === 0 && Number.isInteger(A.bal));
      t.check(`${name}: the bank never made a coin (pocket + account = earned − spent − fees − fines exactly; created ${created})`, created === 0 && pocket + A.bal === earned - spent - fees - levied, JSON.stringify({ pocket, bal: A.bal, earned, spent, fees, levied }));
    }

    // ── the debit card: all or nothing; abroad + 3 % ──
    const A = R.blankAccount(); R.openAccount(A, 0); R.deposit(A, 100, 100);
    t.check("cover 150 with 100 in the account: refused, nothing moves", !R.cover(A, 150).ok && A.bal === 100);
    const c = R.cover(A, 40, true);
    t.check("cover 40 abroad: 40 to her pocket + a 2-coin foreign fee (3 %, ≥ 1)", c.ok && c.give === 40 && c.fee === 2 && A.bal === 58, JSON.stringify(c));
    t.check("a closed account moves nothing", R.deposit(R.blankAccount(), 50, 50) === 0 && R.withdraw(R.blankAccount(), 5).cash === 0 && !R.cover(R.blankAccount(), 5).ok);
    t.check("no interest: the data says 0", D.ACCOUNT.interest === 0);

    // ── the score ──
    let lo = 999, hi = 0, bad = 0;
    for (let k = 0; k < 4000; k++) {
      const f = { open: true, age: Math.floor(rnd() * 400), onTime: Math.floor(rnd() * 40), late: Math.floor(rnd() * 8), lateAgo: Math.floor(rnd() * 60), util: rnd() < 0.2 ? null : rnd() * 1.4,
        lien: rnd() < 0.2, taxLate: rnd() < 0.2, warrant: rnd() < 0.2, camLate: Math.floor(rnd() * 5), repo: rnd() < 0.1, repoAgo: Math.floor(rnd() * 50), collections: rnd() < 0.1 };
      const s = R.score(f);
      lo = Math.min(lo, s.score); hi = Math.max(hi, s.score);
      if (!(s.score >= 300 && s.score <= 850) || s.top.length > 2) bad++;
    }
    t.check(`4 000 random files: every score in 300–850 (seen ${lo}–${hi}), at most two reasons named`, bad === 0 && lo >= 300 && hi <= 850);
    t.check("no account → no score", R.score({ open: false }).score === null);
    const s0 = R.score({ open: true, age: 0 }).score, s30 = R.score({ open: true, age: 30 }).score;
    t.check(`a new account starts at ${s0}; 30 played days later ${s30}`, s0 === D.SCORE.base && s30 === s0 + 60);
    const sl = R.score({ open: true, age: 30, lien: true, warrant: true, camLate: 2 });
    t.check(`a lien + a warrant + 2 late tickets → ${sl.score}, the two named are the lien and the warrant`, sl.score === s30 - 80 - 60 - 50 && sl.top.map(p => p.id).join() === "lien,warrant", JSON.stringify(sl.top));
    t.check("the best file reaches 850 and is Excellent", R.score({ open: true, age: 30, onTime: 13, util: 0.05 }).score === 850 && R.score({ open: true, age: 30, onTime: 13, util: 0.05 }).tier === "Excellent");
  },
};
