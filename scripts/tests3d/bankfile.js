// 🗂️ ci/freedom (golden rule 14) — HER FILE (features/bank/file.js). No rate / limit / amount changes.
//   • the Onyx's "sixty played days": the banker reads her file → "fair enough" first (free) · Bubbe cosigns (the card) ·
//     Shmerel's doctored file (exactly 40, the card) → the audit: caught = BANK FRAUD on her file + the Onyx frozen at what
//     she owes · not caught = the next audit · a deed + a thick balance = yes with no question · Shabbos: no doctored file
//   • a loan's score: the teller's "ask about a cosigner" row → Bubbe → the bank quotes its worst tier (the rate is the rate)
//   • late with Bubbe on the paper → she covers it from LULU's account, texts, and is off the paper for good
const Q = "&enable=law,phone,bank,react";
module.exports = {
  name: "bankfile",
  viewport: { width: 844, height: 390 },
  query: Q,
  save2d: { totalCoins: 900, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const date = d => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(d)}), true))`);
    await date("2026-11-24T11:00");
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 30000);
    t.check("the bank's switch is on", await g(`ctx.bank.on`));
    await g(`(ctx.bank.debug.reset(), ctx.bank.openAccount(), ctx.bank.deposit(300), true)`);
    // (a test-only stand-in: the Onyx's score bar lowered + a deed, so the AGE question is the one she meets)
    await t.L(`import("./js/features/bank/data.js").then(m => { m.CARDS.find(c => c.id === "black").min = 0; return true; })`);
    await g(`(window.__deed = ctx.realestate && ctx.realestate.count, ctx.realestate = ctx.realestate || {}, ctx.realestate.count = () => 1, true)`);
    // a stub io: the choices it's shown + the picks it makes
    const onyx = pick => t.L(`(async () => { const CA = __lulu3d.ctx.bank.debug.CA; const seen = []; const io = { say: async l => { seen.push(["say", l]); }, choose: async (q, o) => { seen.push(["choose", q, o]); const k = typeof ${pick} === "number" ? ${pick} : o.findIndex(x => ${pick}.test(x)); return k; } };
      await CA.offerAt("bank", io, {}); return seen; })()`.replace(/\$\{pick\}/g, String(pick)));
    const FIL = `ctx.bank.debug.S.file`;
    const flog = () => t.L(`import("./js/features/bank/file.js").then(m => (l => l.length ? l[l.length - 1].ev : "")(m.FI.log))`);
    const held = () => g(`!!ctx.bank.debug.S.book.cards.black`);
    const drop = () => g(`(delete ctx.bank.debug.S.book.cards.black, ctx.bank.debug.S.file = null, true)`);

    // ════ 1. fair enough (first option): nothing paid, no card ════
    const c0 = await coins();
    let seen = await onyx(`/Onyx/`);
    const ask = seen.find(s => s[0] === "choose" && /file/i.test(s[1]));
    t.check(`the banker reads her file (${ask && ask[1].slice(0, 60)})`, !!ask);
    t.check(`…fair enough first, then Bubbe, then Shmerel's file (${ask && ask[2].join(" · ")})`, !!ask && /Fair enough/.test(ask[2][0]) && /Bubbe/.test(ask[2][1]) && /Shmerel/.test(ask[2][2]) && /40/.test(ask[2][2]));
    // that run picked "Onyx" in the list, then index -1 at the file question (no match) → treated as no
    await drop();
    seen = await t.L(`(async () => { const CA = __lulu3d.ctx.bank.debug.CA; const seen = []; let n = 0; const io = { say: async l => seen.push(["say", l]), choose: async (q, o) => { seen.push(["choose", q, o]); return n++ === 0 ? o.findIndex(x => /Onyx/.test(x)) : 0; } }; await CA.offerAt("bank", io, {}); return seen; })()`);
    t.check("‹ Fair enough: no card, nothing paid", !await held() && await coins() === c0 && await flog() === "fine");
    // ════ 2. Bubbe cosigns ════
    const via = k => t.L(`(async () => { const CA = __lulu3d.ctx.bank.debug.CA; const seen = []; let n = 0; const io = { say: async l => seen.push(["say", l]), choose: async (q, o) => { seen.push(["choose", q, o]); return n++ === 0 ? o.findIndex(x => /Onyx/.test(x)) : ${k}; } }; await CA.offerAt("bank", io, {}); return seen; })()`);
    seen = await via(1);
    t.check(`👵 Bubbe cosigns → the Onyx (${(seen.filter(s => s[0] === "say").pop() || [])[1]})`, await held() && await g(`${FIL}.cosign.onyx === true`) && await coins() === c0);
    // ════ 3. Shmerel's doctored file → the audit catches it ════
    await drop();
    seen = await via(2);
    t.check("📁 a doctored file: exactly 40, the Onyx is hers", await held() && await coins() === c0 - 40 && await g(`!!${FIL}.forged`));
    await t.L(`import("./js/features/bank/file.js").then(m => (m.FI.force.found = true, true))`);
    const due = await g(`${FIL}.forged.audit - ctx.bank.debug.S.played`);
    t.check(`…the audit is a few played days off (${due})`, due >= 3 && due <= 7);
    await g(`(ctx.bank.debug.S.book.cards.black.bal = 120, true)`);
    await g(`(() => { for (let i = 0; i < ${due}; i++) { ctx.bank.debug.days(1); __lulu3d.emit ? __lulu3d.emit("bank:day", {}) : 0; } return true; })()`);
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("bank:day", {}), true))`);
    t.check("🔎 the audit catches it: BANK FRAUD on her file", await g(`ctx.law.warrants.some(c => /BANK FRAUD/.test(c))`));
    t.check("…the Onyx frozen at what she owes (no more room on it)", await g(`ctx.bank.debug.S.book.cards.black.limit === 120 && !${FIL}.forged`));
    // not caught
    await drop(); await via(2);
    await t.L(`import("./js/features/bank/file.js").then(m => (m.FI.force.found = false, true))`);
    await g(`(ctx.bank.debug.S.file.forged.audit = ctx.bank.debug.S.played, true)`);
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("bank:day", {}), true))`);
    t.check("🔎 an audit that misses it: the card stands, the next audit is set", await held() && await g(`${FIL}.forged.audit > ctx.bank.debug.S.played && ctx.bank.debug.S.book.cards.black.limit === 12000`));
    // thick file
    await drop(); await g(`(ctx.bank.debug.S.acct.bal = 6000, true)`);
    seen = await via(0);
    t.check("a deed + a thick balance: the banker says yes, no question", await held() && !seen.some(s => s[0] === "choose" && /file/i.test(s[1])) && await flog() === "thick");
    await g(`(ctx.bank.debug.S.acct.bal = 300, true)`);
    // Shabbos
    await drop(); await date("2026-11-28T11:00");
    seen = await via(0);
    const sh = seen.find(s => s[0] === "choose" && /file/i.test(s[1]));
    t.check(`Shabbos: no doctored file on offer (${sh && sh[2].join(" · ")})`, !!sh && sh[2].length === 2);
    await date("2026-11-24T11:00");

    // ════ 4. a loan's score → Bubbe ════
    await drop();
    await g(`(() => { const b = ctx.bank.debug.S.book; b.late = 8; b.lateAt = ctx.bank.debug.S.played; b.onTime = 0; return true; })()`);
    const sc = await g(`ctx.bank.score().score`);
    const ok = () => g(`ctx.bank.quotes({ kind: "car", price: 5000, lender: "bank" })[0].ok`);
    t.check(`a file with late payments (score ${sc}): a car loan is a "score" no`, !await ok());
    const FM = `import("./js/features/bank/file.js")`;
    t.check("…so the teller has the cosigner row", await t.L(`${FM}.then(m => m.loanRow())`));
    const r1 = await t.L(`${FM}.then(async m => { const seen = []; const r = await m.loanCosign({ say: async l => seen.push(l), choose: async (q, o) => { seen.push(o.join(" · ")); return 0; } }); return [r, seen]; })`);
    t.check(`never mind first: nothing changes (${r1[1][0]})`, r1[0] === false && /Never mind/.test(r1[1][0]) && !await ok());
    await t.L(`${FM}.then(m => m.loanCosign({ say: async () => 0, choose: async () => 1 }))`);
    const q = await g(`ctx.bank.quotes({ kind: "car", price: 5000, lender: "bank" })[0]`);
    t.check(`📞 Bubbe on the paper: the bank says yes at its worst tier (fee ${q.fee}, ${q.terms} payments)`, q.ok && !await t.L(`${FM}.then(m => m.loanRow())`));
    // ════ 5. late with Bubbe on the paper ════
    await g(`(ctx.bank.debug.S.book.missed = 99, true)`);
    const t0 = await coins();
    t.check("👵 late: Bubbe steps in and is off the paper for good", await t.L(`${FM}.then(m => m.bubbeCheck())`) && await g(`${FIL}.burned && !${FIL}.cosign.loan`) && await coins() === t0);
    await g(`(ctx.bank.debug.S.book.missed = 0, true)`);
    t.check("…and won't cosign again", await t.L(`${FM}.then(async m => { await m.loanCosign({ say: async () => 0, choose: async () => 1 }); return !m.bubbeOn(); })`));
    t.check(`never a coin out (${await coins()} ≤ ${c0})`, await coins() <= c0);
    // ── FREEDOM_PICS=1: the banker reading her file, at the real teller (Lakewood) → 3d/docs/qa/freedom-bank-file-<side>.png ──
    if (process.env.FREEDOM_PICS === "1") {
      const path = require("path"), DIR = path.join(__dirname, "..", "..", "3d", "docs", "qa");
      await drop(); await g(`(ctx.bank.debug.S.file = null, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold && ctx.law.hold(9999), true)`);
      await g(`(ctx.town.load("lakewood"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood", 120000)) return;
      await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Lakewood", 30000);
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000);
      await g(`(ctx.heist.debug.enterBank(), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "in the bank", 30000)) return;
      await t.frames(20);
      const h = await g(`(() => { const h = window.__interiors.room.hots.find(h => h.id === "teller"); return { x: h.x, z: h.z }; })()`);
      await g(`(() => { const L = window.__interiors.room.lulu.obj; L.position.set(${h.x}, 0, ${h.z} + 0.6); L.rotation.y = Math.PI; return true; })()`);
      await t.frames(4); await t.tap(0); await t.frames(6);
      const optsNow = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
      const choose = async re => { for (let k = 0; k < 40; k++) { const o = await optsNow(); const i = o.findIndex(x => re.test(x)); if (i >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${i}].click()`); await t.frames(4); return true; } if (!o.length) await t.tap(0); await t.frames(4); } return false; };
      await choose(/Apply for a card/); await choose(/Onyx/);
      for (let k = 0; k < 40 && !(await optsNow()).some(x => /Bubbe/.test(x)); k++) { await t.tap(0); await t.frames(4); }
      for (const [w, hh, side] of [[844, 390, "844x390"], [390, 844, "390x844"]]) { await t.page.setViewportSize({ width: w, height: hh }); await t.frames(12); await t.page.screenshot({ path: path.join(DIR, `freedom-bank-file-${side}.png`) }); }
      t.check("📸 the banker's file question at the real teller", (await optsNow()).some(x => /Bubbe/.test(x)));
    }
  },
};
