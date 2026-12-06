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

    // ════ LANDING 2 — CREDIT CARDS ════
    const defs = id => D.CARDS.find(c => c.id === id) || null;
    const facts = { score: 850, flownTka: true, hotelStay: true, mazelati: true, age: 400, homeowner: true };
    const fresh = (id, dep = 500) => { const A = R.blankAccount(); R.openAccount(A, 0); A.bal = 5000; const B = R.blankBook(); const r = R.apply(B, A, defs(id), facts, 0, dep); return { A, B, r }; };
    t.check(`${D.CARDS.length} cards in the table, every one approves on a perfect file`, D.CARDS.length >= 6 && D.CARDS.every(c => fresh(c.id).r.ok), D.CARDS.map(c => c.id + ":" + fresh(c.id).r.why).join(" "));
    // who says no, and why
    { const A = R.blankAccount(); R.openAccount(A, 0); const B = R.blankBook();
      const no = (id, f) => R.apply(B, A, defs(id), Object.assign({ score: 600 }, f), 0).why;
      const got = [no("plain", {}), no("tka", { score: 700 }), no("dealer", { score: 760 }), no("black", { score: 820, age: 10, homeowner: true }), no("black", { score: 820, age: 90 }), no("secured", {}), R.apply(R.blankBook(), R.blankAccount(), defs("plain"), facts, 0).why];
      t.check("declines carry a reason: score / trip / mazelati / age / home / deposit / account", got.join() === "score,trip,mazelati,age,home,deposit,account", got.join()); }
    // never a card for: a bet, bail, a fine, a tax, another card's bill, a down payment
    { const { B } = fresh("plain"); const bad = D.REFUSE.filter(k => R.charge(B, defs("plain"), 10, k).ok);
      t.check(`a card refuses ${D.REFUSE.join(", ")}`, bad.length === 0 && ["bet", "bail", "fine", "tax", "card", "down"].every(k => D.REFUSE.includes(k)), bad.join()); }
    // the foreign fee: only abroad, never in America; the TKA card + the Onyx none at all
    { const p = fresh("plain"), k = fresh("tka");
      const us = R.charge(p.B, defs("plain"), 100, "item", false), il = R.charge(p.B, defs("plain"), 100, "item", true), kil = R.charge(k.B, defs("tka"), 100, "item", true);
      t.check(`100 on the Plain Bagel: ${us.cost} at home, ${il.cost} abroad; on the TKA card abroad ${kil.cost} (no foreign fee)`, us.cost === 100 && il.cost === 103 && kil.cost === 100 && kil.fx === 0);
      const A1 = R.blankAccount(); R.openAccount(A1, 0); A1.bal = 500; const a = R.cover(A1, 100, false), b = R.cover(A1, 100, true);
      t.check(`the debit card's US fall-through is free (${a.fee}); abroad 3 % (${b.fee})`, a.ok && a.fee === 0 && b.ok && b.fee === 3, JSON.stringify([a, b])); }
    // the store card's discount + the statement + late steps
    { const { B } = fresh("store"); const c = R.charge(B, defs("store"), 100, "clothes"), i = R.charge(B, defs("store"), 50, "item");
      t.check("the Clothes Club card: 10 % off clothes, full price on anything else", c.cost === 90 && i.cost === 50); }
    { const { B } = fresh("plain"); R.charge(B, defs("plain"), 400, "item");
      const early = R.post(B, defs, 6), st = R.post(B, defs, 7);
      t.check(`a statement every 7 played days: ${st && st.total} owed, minimum ${st && st.min}, due day ${st && st.due}`, !early && st && st.total === 400 && st.min === 40 && st.due === 10, JSON.stringify(st));
      t.check("not due yet → nothing", R.overdue(B, defs, 9) === null);
      const od = R.overdue(B, defs, 10);
      t.check(`missed → a letter + a late fee (${defs("plain").late}); one miss isn't frozen yet`, od && !od.frozen && B.cards.plain.bal === 400 + defs("plain").late, JSON.stringify([od, B.cards.plain.bal]));
      R.post(B, defs, 14); const od2 = R.overdue(B, defs, 17);
      t.check("…two in a row: FROZEN, and a frozen card won't charge", od2 && od2.frozen && R.isFrozen(B) && !R.charge(B, defs("plain"), 5, "item").ok);
      R.payCards(B, defs, R.stmtLeft(B).min);
      t.check("paying the minimum thaws it", !R.isFrozen(B) && R.charge(B, defs("plain"), 5, "item").ok); }

    // ── the scripted players × every card × every buy→sell loop (data.js › LOOPS), 90 played days ──
    const styles = { careful: "full", minimum: "min", maxer: "never" };
    let worst = { gain: -Infinity }, n = 0; const overCap = [], overLimit = [], refusedOk = []; let below0 = 0;
    for (const def of D.CARDS) for (const L of D.LOOPS) for (const [style, how] of Object.entries(styles)) {
      seed = 777 + def.id.length * 31 + L.id.length * 7 + style.length; n++;
      const { A, B } = fresh(def.id, 500);
      const A0 = A.bal, held0 = Object.values(B.cards).reduce((a, c) => a + c.held, 0);      // (an annual fee posted on approval counts as a cost)
      let pocket = 1e6, noBank = 1e6;      // (deep pockets: the twins never differ by what they could afford)
      for (let day = 1; day <= 90; day++) {
        const earn = Math.floor(rnd() * 150); pocket += earn; noBank += earn;
        const price = 20 + Math.floor(rnd() * 400), abroad = rnd() < 0.2;
        // the no-bank twin: cash only, the loop pays `back`
        if (noBank >= price) noBank += L.back(price) - price;
        // with the bank: on the card where the loop goes through pay() and the card takes the kind, else cash
        if (D.REFUSE.includes(L.kind) && R.charge(B, def, price, L.kind).ok) refusedOk.push(def.id + ":" + L.id);
        const ch = L.viaPay ? R.charge(B, def, price, L.kind, abroad) : { ok: false };
        if (ch.ok) pocket += L.back(price);
        else if (pocket >= price) pocket += L.back(price) - price;
        R.overdue(B, defs, day); R.post(B, defs, day);
        if (how !== "never" && B.stmt && (how === "full" ? R.stmtLeft(B).full > 0 : !B.stmt.ok)) {
          const want = how === "full" ? R.stmtLeft(B).full : R.stmtLeft(B).min;
          const k = Math.min(want, pocket); if (k > 0) pocket -= R.payCards(B, defs, k);
        }
        for (const c of Object.values(B.cards)) { if (c.extra > Math.floor(c.borrowed * D.STMT.cap)) overCap.push(def.id); if (c.bal > c.limit) overLimit.push(def.id); }
        if (pocket < 0 || A.bal < 0) below0++;
      }
      // what she has, less what she still owes the cards, against the start (the deposit she put up is still hers)
      const held = Object.values(B.cards).reduce((a, c) => a + c.held, 0);
      const gain = (pocket + A.bal + held - R.owedCards(B)) - (1e6 + A0 + held0) - (noBank - 1e6);
      if (gain > worst.gain) worst = { gain, card: def.id, loop: L.id, style };
    }
    t.check(`${n} runs (every card × every buy→sell loop × careful / minimum-payer / never-pays): none beats cash-only play (best ${worst.gain} — ${worst.card} / ${worst.loop} / ${worst.style})`, worst.gain <= 0, JSON.stringify(worst));
    t.check("interest + late fees never pass 25 % of what she borrowed", overCap.length === 0, overCap.slice(0, 5).join());
    t.check("a card balance never passes its limit", overLimit.length === 0, overLimit.slice(0, 5).join());
    t.check("no bet / bail / fine / tax / down payment ever went on a card", refusedOk.length === 0, refusedOk.slice(0, 5).join());
    t.check("never below 0 in the pocket or the account", below0 === 0);
    // the maxer who never pays: debt bounded by her limit, frozen, and the cap holds
    { const { B } = fresh("dealer"); for (let day = 1; day <= 90; day++) { R.charge(B, defs("dealer"), 2000, "car"); R.overdue(B, defs, day); R.post(B, defs, day); }
      const c = B.cards.dealer;
      t.check(`never pays for 90 days: owes ${c.bal} ≤ limit ${c.limit}, fees ${c.extra} ≤ 25 % of ${c.borrowed}, frozen`, c.bal <= c.limit && c.extra <= Math.floor(c.borrowed * 0.25) && R.isFrozen(B)); }
    t.check("points buy perks / an upgrade / a stay — never coins", D.REDEEM.every(r => !/coin/i.test(r.give)));
    // ════ LANDING 3 — LOANS ════
    { const q = R.loanQuote({ score: 700, price: 10000, kind: "car", lender: "sal", term: 1 });
      t.check(`a 10 000 car at score 700: ${q.down} down, ${q.loan} borrowed, a ${q.fee} fee, ${q.per} × ${q.terms}`, q.ok && q.down === 2000 && q.loan === 8000 && q.fee === Math.round(8000 * 0.09 * 1.2) && q.terms === 8 && q.per === Math.ceil((8000 + q.fee) / 8), JSON.stringify(q));
      const f = R.loanQuote({ score: 700, price: 10000, kind: "car", lender: "refael", term: 1 });
      t.check(`Refael's guy is dearer (${f.fee} vs ${q.fee}) — under the same caps`, f.fee > q.fee && f.fee <= Math.floor(f.loan * D.LOAN.feeMax));
      t.check("a score under 540 → declined (why: score)", R.loanQuote({ score: 520, price: 5000, kind: "car" }).why === "score");
      t.check("a FIRST home: never more than 10 % down", R.loanQuote({ score: 610, price: 4000, kind: "home", first: true }).down === 400 && R.loanQuote({ score: 610, price: 4000, kind: "home" }).down === 1200);
      t.check("the flat fee never passes 20 % of the loan, on any score / term / lender",
        [540, 600, 670, 760].every(s => ["bank", "sal", "tushla", "refael"].every(l => [0, 1, 2].every(i => { const x = R.loanQuote({ score: s, price: 30000, kind: "home", lender: l, term: i }); return x.ok && x.fee <= Math.floor(x.loan * 0.2) + 1; })))); }
    // carry-over: realestate's per-day mortgage → the bank, same coins owed
    { const B = R.blankBook(); const m = { loan: 3200, fee: 320, total: 3520, paid: 1100, n: 9, days: 20, missed: 2, due: true, address: "12 Oak" };
      const L = R.carryOver(B, "lakewood:1:2", m, 40);
      t.check(`carry-over: ${m.total - m.paid} owed before → ${R.loanOwed(L)} after (nothing forgiven, nothing added); 2 missed → frozen, not taken`, R.loanOwed(L) === m.total - m.paid && L.kind === "home" && R.inDefault(B) && R.isFrozen(B) && L.fee === m.fee, JSON.stringify(L)); }
    // the ladder + the cap, a loan she never pays
    { const B = R.blankBook(); const q = R.loanQuote({ score: 560, price: 20000, kind: "car", lender: "refael", term: 1 });
      R.openLoan(B, q, { kind: "car", what: "x", day: 0 });
      const L = Object.values(B.loans)[0];
      let maxMissed = 0;
      for (let day = 1; day <= 120; day++) { R.post(B, () => null, day); R.loanCheck(B, day); maxMissed = Math.max(maxMissed, L.missed); }
      t.check(`never pays for 120 days: ${L.missed} behind, owes ${R.loanOwed(L)} ≤ ${q.loan} × 1.25; fee + late fees ${L.fee + L.extra} ≤ 25 %`, L.fee + L.extra <= Math.floor(q.loan * 0.25) && R.loanOwed(L) <= Math.floor(q.loan * 1.25) && L.missed >= 4 && R.inDefault(B), JSON.stringify(L));
      t.check("…no new loan while in default", !R.openLoan(B, R.loanQuote({ score: 800, price: 5000, kind: "car" }), { kind: "car", what: "y" }).ok);
      const r = R.loanPay(B, L.due);
      t.check("paying what's due → caught up (the ladder undoes)", r.caught.includes(L.id) && L.due === 0); }
    // early payoff: no penalty — half the unused fee off
    { const B = R.blankBook(); const q = R.loanQuote({ score: 700, price: 6000, kind: "car", term: 1 }); R.openLoan(B, q, { kind: "car", what: "z", day: 0 });
      const L = Object.values(B.loans)[0]; const p0 = R.payoffOf(L);
      t.check(`paying off on day 0: ${p0} = the loan + half the fee (${q.loan} + ${q.fee / 2})`, p0 === q.loan + Math.ceil(q.fee / 2) || p0 === q.loan + Math.floor(q.fee / 2) + (q.fee % 2), JSON.stringify([p0, q])); }
    // the scripted players with loans: every loan × every buy→sell loop, 90 days, against cash play
    { let worstL = { gain: -Infinity }, bad = [];
      const kinds = { car: ["car", "carExtras", "items", "velvel", "chop"], home: ["home", "homeRent", "mortgage", "stock"] };
      for (const [kind, loopIds] of Object.entries(kinds)) for (const lid of loopIds) for (const lender of ["bank", "sal", "tushla", "refael"]) for (const style of ["careful", "minimum", "never", "early"]) {
        const Lp = D.LOOPS.find(x => x.id === lid);
        seed = 4242 + lid.length * 13 + lender.length * 7 + style.length;
        const B = R.blankBook(); let pocket = 1e6, twin = 1e6;
        const price = 3000 + Math.floor(rnd() * 20000);
        const q = R.loanQuote({ score: 600 + Math.floor(rnd() * 200), price, kind, lender, term: 1 });
        if (!q.ok) continue;
        // with the loan: the down now, the rest borrowed; the thing (and anything it pays back) the same as the twin's
        pocket -= q.down; R.openLoan(B, q, { kind, what: lid, day: 0 });
        twin -= price;
        const back = Lp.back(price); pocket += back; twin += back;
        const L = Object.values(B.loans)[0];
        for (let day = 1; day <= 90; day++) {
          R.post(B, () => null, day);
          if (style === "careful" || (style === "minimum" && day % 2)) { const k = Math.min(L.due, pocket); pocket -= R.loanPay(B, k).used; }
          if (style === "early" && day === 20 && B.loans[L.id]) { const p = R.payoffOf(L); pocket -= p; R.payOffLoan(B, L.id); }
          R.loanCheck(B, day);
          if (L.fee + L.extra > Math.floor(L.principal * D.LOAN.cap)) bad.push("cap:" + lid);
          if (R.loanOwed(L) > L.principal + Math.floor(L.principal * D.LOAN.cap)) bad.push("owe:" + lid);
        }
        const gain = (pocket - R.loanOwed(L)) - twin;
        if (gain > worstL.gain) worstL = { gain, lid, lender, style };
      }
      t.check(`loans × buy→sell loops × careful / minimum / never / pays early, 90 days: none beats paying cash (best ${worstL.gain} — ${worstL.lid} / ${worstL.lender} / ${worstL.style})`, worstL.gain <= 0, JSON.stringify(worstL));
      t.check("no loan's fee + late fees passed 25 %, nobody owed more than borrowed + 25 %", bad.length === 0, bad.slice(0, 4).join()); }
    { const w = R.worth({ coins: 0, banked: 0, debt: 5000 + 1200, homes: [6000], cars: [], score: 650 });
      t.check("worth(): loans count as debt (a 6 000 home with 5 000 still owed + 1 200 on a card → net −200)", w.net === -200); }
    { const w = R.worth({ coins: 100, banked: 200, held: 50, debt: 120, homes: [4000], cars: [1500], score: 700 });
      t.check(`worth(): net ${w.net} = 100 + 250 + 4000 + 1500 − 120`, w.net === 5730 && w.banked === 250 && !!w.tier); }
  },
};
