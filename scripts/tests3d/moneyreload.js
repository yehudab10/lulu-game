// 🔁💰 THE APP CLOSED AT THE WRONG MOMENT (ci/bugs-money): what is owed, paid or promised is the same after a real reload.
//   • a bank loan's hearing is still on Courtroom 2B's docket, and there is a new one when she falls behind a second time
//   • a judge's fine is taken once: closed right at the verdict, she isn't back in the cell to be tried again; a jail verdict stays one
module.exports = {
  name: "moneyreload", viewport: { width: 390, height: 844 }, hasTouch: true, minutes: 3,
  query: "&enable=town,foot,law,bank,cars,phone,places,interiors", save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  async run(t) {
    const g = t.game, L = t.L, J = JSON.stringify;
    const put = () => L(`import("./js/core/save.js").then(m => { m.flushShared(); m.saveNow(); return m.wallet.coins; })`);
    const s2 = () => L(`JSON.parse(localStorage.getItem("luluSaveV2"))`);

    // ── the bank's hearing ──
    const id = await g(`(() => { const B = ctx.bank.debug; B.reset(); ctx.bank.openAccount(); const q = B.R.loanQuote({ score: 740, price: 3000, kind: "home", lender: "bank" }), l = ctx.bank.sign(q, { kind: "home", what: "x:1:1", label: "1 Test St" }), x = B.S.book.loans[l.id]; Object.assign(x, { missed: 4, court: true, due: 100 }); return l.id; })()`);
    const cid = "bank:loan:" + id, docket = () => g(`(ctx.civic.courts.caseIn("lakewood") || {}).id`);
    await put(); await t.boot();
    t.check("a reload: the bank's hearing is still on the docket", await docket() === cid, await docket());
    await g(`(() => { const C = ctx.civic.courts, x = ctx.bank.debug.S.book.loans[${J(id)}]; C.progress(C.caseById(${J(cid)})).n = 1; x.plan = true; return 1; })()`);
    t.check("heard: it's off the docket", await docket() !== cid, await docket());
    await g(`(() => { const x = ctx.bank.debug.S.book.loans[${J(id)}]; x.plan = false; x.court = true; return 1; })()`);
    t.check("behind a second time: there is a hearing again", await docket() === cid && await g(`ctx.civic.courts.hearingToday(ctx.civic.courts.caseById(${J(cid)}))`), await docket());
    await g(`(ctx.bank.debug.reset(), 1)`); await put();

    // ── the judge ──
    for (const v of ["fine", "jail"]) {
      await t.boot();
      await L(`Promise.all([import("./js/core/ctx.js"), import("./js/features/law/service.js")]).then(([m, s]) => { s.FORCE.verdict = ${J(v)}; s.FORCE.quietCourt = true; window.__V = null; m.on("law:verdict", e => { window.__V = { fine: e.fine, paid: e.paid }; }); m.setState("lawCourt", { charges: ["SPEEDING", "RECKLESS DRIVING"] }); return 1; })`);
      await L(`import("./js/features/law/rules.js").then(m => (m.saveLockup("cell", ["SPEEDING", "RECKLESS DRIVING"], 60, 0, 30, 0, 0, false, { mode3d: "cruise" }), 1))`);
      for (let k = 0; k < 220 && !await L(`window.__V`); k++) { await L(`(() => { const o = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent); if (o[0]) o[0].click(); return 1; })()`); await t.tap(0); await t.frames(4); }
      const V = await L(`window.__V`), c = await put(), k = (await s2()).lockup;
      t.check(`the ${v} is said`, !!V, J(V));
      t.check(v === "fine" ? "fined: the case is closed that moment" : "jail: she serves it, it isn't tried again", v === "fine" ? !k : !!k && k.mode === "serving" && k.total > 0, J(k));
      await t.page.reload();      // (never t.boot(): a sentence goes straight back to the cell, past the title)
      await t.until(`window.__lulu3d && __lulu3d.state === ${v === "fine" ? '"title"' : '"lawJail"'}`, "the app opens again", 60000); await t.frames(40);
      const st = await g(`L3.state`), after = await put();
      t.check(v === "fine" ? "the app opened again: free, and nothing more was taken" : "the app opened again: in the cell, serving", (v === "fine" ? st === "title" : st === "lawJail" && !(await L(`!!document.getElementById("lawCourtBtn")`))) && after === c, `${st} ${c} → ${after}`);
    }
  },
};
