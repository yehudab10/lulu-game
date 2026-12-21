// 💹 GELT STREET, landing 6 (features/finance — ci/finance): THE CONNECTIONS ("fitting everything into what we have").
//   • the mayor's advisor knows first: a briefing (careers:call, role advisor) → ctx.stocks.know("ASFALT") now, the paving
//     contract's move on Feldstein's tape at the next bell — a buy in between is INSIDE knowledge: the Fairness Commission's
//     tape check reads it (an insider take on the ledger)
//   • the guru's seminar has a "Kvell Your Portfolio™" line (careers' guru ROW.hi, pushed from features/finance)
//   • the Commission's cases are on today's real movers (ctx.stocks)
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance,stocks,corporate,storefronts,react";
module.exports = {
  name: "finance6",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), FD = `ctx.finance.debug`;
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await step("the advisor knows first", async () => {
      t.check("📈 the market is on in this page", await g(`!!(ctx.stocks && ctx.stocks.on)`));
      const p0 = await g(`ctx.stocks.quote("ASFALT").price`);
      await g(`(L3.emit ? 0 : 0, true)`);
      await g(`(import("./js/core/ctx.js").then(m => { window.__emit = m.emit; }), true)`);
      await t.frames(10);
      await g(`(${FD}.links.LK.force.contract = false, window.__emit("careers:call", { role: "advisor", q: "well", n: 1 }), true)`);
      t.check("🗂️ no contract coming today → the briefing has nothing to tell (the world's limit, not a counter)", !(await g(`${FD}.SAVE.pend`)));
      await g(`(${FD}.links.LK.force.contract = true, window.__emit("careers:call", { role: "advisor", q: "well", n: 1 }), true)`);
      t.check("🗂️ a briefing marks the tip: ctx.stocks knows she knows (ASFALT)", await g(`ctx.stocks.knows("ASFALT").some(m => m.key === "finance:brief")`) && await g(`!!${FD}.SAVE.pend && ${FD}.SAVE.pend.t === "ASFALT"`));
      t.check("…the price hasn't moved yet (the town hasn't heard)", Math.abs((await g(`ctx.stocks.quote("ASFALT").price`)) - p0) / p0 < 0.03);
      await g(`(window.__emit("stocks:open", { at: Date.now() }), true)`);
      t.check("🔔 at the bell the contract hits Feldstein's tape (+4 %: ci/stocks lands news part now, the rest over two days)", !(await g(`${FD}.SAVE.pend`)) && (await g(`ctx.stocks.quote("ASFALT").price`)) > p0 * 1.008 && (await g(`(ctx.stocks.debug && ctx.stocks.debug.S && (ctx.stocks.debug.S.ev.ASFALT || []).some(e => e.src === "finance" && Math.abs(e.pct - 0.04) < 0.001)) !== false`)), `${p0} → ${await g(`ctx.stocks.quote("ASFALT").price`)}`);
      // a buy between the mark and the move = inside knowledge: the Commission's tape check rolls on the ledger
      await g(`(${FD}.CR.force = { quiet: true, roll: 0.99 }, window.__emit("stocks:trade", { t: "ASFALT", side: "buy", n: 10, price: 17, paid: 300, practice: false, knew: ["finance:brief"] }), true)`);
      await t.frames(5);
      t.check("🕵️ …a real buy on the tip is an insider take on the ledger", await g(`${FD}.CR.log.some(x => x.play === "insider")`));
    });
    await step("the guru's seminar", async () => {
      t.check("✨ Coach Brendan's hellos include 'Kvell Your Portfolio™'", await g(`import("./js/features/careers/guru.js").then(m => m.ROW.hi.some(l => /KVELL YOUR PORTFOLIO/.test(l)))`));
    });
    await step("the Commission's cases on today's movers", async () => {
      const r = await g(`(() => { const L = ctx.stocks.tickers().map(x => ({ t: x.t, short: x.short, price: ctx.stocks.quote(x.t).price })); const m = ${FD}.links.movers(L); const ch = t => Math.abs(ctx.stocks.quote(t).change || 0); const top = L.slice().sort((a, b) => ch(b.t) - ch(a.t))[0].t; return { n: m.length, first: m[0].t, top }; })()`);
      t.check("📊 the case tickers are today's biggest movers (the top first)", r.n >= 1 && r.n <= 3 && r.first === r.top, JSON.stringify(r));
    });
  },
};
