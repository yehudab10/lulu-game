// 📜 THE FAIRNESS COMMISSION AS A SERVICE (ci/ipo's hook): ctx.finance.commission.file / case / banned / open / room —
//   a registered filing shows ONE row at Gittel's desk ('📜 The filing window'), runs with Gittel's look; a case files the
//   court charge, the subpoena letter, page one of the Shmooze, the listing ban; shut on Shabbos.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,heist,bank,finance,stocks,corporate,storefronts";
module.exports = {
  name: "financecommission",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 2000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const FD = `ctx.finance.debug`, D = `ctx.careers.debug`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, ${FD}.F.force.shut = false, ${FD}.F.force.hour = 11, ${FD}.STG.fast = true, true)`);
    const st = () => g(`ctx.state`);
    if (await st() !== "footRun") { if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); } await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    await g(`(ctx.heist.debug.enterBank(), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "bank"`, "inside the bank", 60000)) return;
    await t.frames(20);
    const room = `window.__interiors.room`;
    const drive = async (expr, label, max = 500) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    const deskHot = `${room}.hots.find(h => h.id === "finDesk")`;

    const C = `ctx.finance.commission`;
    await step("the API's shape", async () => {
      const shape = await g(`(() => { const c = ${C}; return { boss: c.boss, name: c.name, charges: c.charges, room: c.room(), open: c.open(), f: typeof c.file, k: typeof c.case, b: typeof c.banned }; })()`);
      t.check("📜 ctx.finance.commission: Gittel, the three charges, room(), open(), file/case/banned", shape.boss === "Inspector Gittel" && shape.charges.length === 3 && shape.charges.includes("INSIDER TRADING") && typeof shape.room === "string" && shape.open === true && shape.f === "function" && shape.k === "function" && shape.b === "function", JSON.stringify(shape));
    });
    await step("a filing at the window", async () => {
      await g(`(window.__filed = 0, window.__off = ${C}.file({ id: "testG1", label: "🔔 Form G-1 — go public", when: () => !window.__hide, run: async (rt, gg) => { window.__filed = (gg.who === "Inspector Gittel" && typeof gg.say === "function" && typeof gg.choose === "function") ? 1 : 2; return false; } }), true)`);
      await g(`(${FD}.F.force.desk = "filing window", ${FD}.CM.force.pick = 0, true)`);
      await drive(`${FD}.desk()`, "the desk → the filing window");
      t.check("…the filing ran with Gittel's say / choose", (await g(`window.__filed`)) === 1, String(await g(`window.__filed`)));
      await g(`(window.__filed = 0, window.__hide = 1, ${FD}.F.force.desk = "filing window", true)`);
      await drive(`${FD}.desk()`, "the desk with no live filing", 120);
      t.check("…when() false → no window row (nothing ran)", (await g(`window.__filed`)) === 0);
      await g(`(window.__hide = 0, ${FD}.F.force.shut = true, ${FD}.F.force.desk = "filing window", ${FD}.CM.force.pick = 0, true)`);
      await drive(`${FD}.desk()`, "the desk on Shabbos", 120);
      t.check("🕯️ shut on Shabbos / Yom Tov: open() false, the window doesn't run", (await g(`window.__filed`)) === 0 && (await g(`${C}.open()`)) === false);
      await g(`(${FD}.F.force.shut = false, window.__off(), ${FD}.CM.force.pick = null, ${FD}.F.force.desk = null, true)`);
      // (ours only: ci/ipo files its own Form G-1 at the same window — ipo/index.js — so the list isn't empty)
      t.check("…off() unregisters", (await g(`!${FD}.CM.filings.some(f => f.id === "testG1")`)), JSON.stringify(await g(`${FD}.CM.filings.map(f => f.id)`)));
    });
    await step("a case on her listed shop", async () => {
      const n0 = await g(`${FD}.CM.stats.cases`);
      const r = await g(`${C}.case({ charge: "MARKET MANIPULATION", ticker: "EGGS", page: "EGGS: TO THE COOP AND BACK. Page one.", ban: { days: 365, line: "Not in this building. Not for a year." } })`);
      t.check("⚖️ the charge on file", r.charges[0] === "MARKET MANIPULATION" && await g(`JSON.stringify((ctx.law && (ctx.law.warrants || ctx.law.wanted)) || []).includes("MARKET MANIPULATION")`), JSON.stringify(r));
      t.check("📣 the case is logged (finance:case emitted)", (await g(`${FD}.CM.stats.cases`)) === n0 + 1 && (await g(`${FD}.CM.log[${FD}.CM.log.length - 1].t`)) === "EGGS");
      t.check("🗞️ page one recorded", (await g(`${FD}.SAVE.cm.page.text`)) === "EGGS: TO THE COOP AND BACK. Page one.");
      const b = await g(`${C}.banned("EGGS")`);
      t.check("⛔ the listing ban is recorded (Gittel's line)", !!b && /Not for a year/.test(b.line), JSON.stringify(b));
      t.check("…another ticker isn't banned", (await g(`${C}.banned("ZZZ")`)) === null);
      const bad = await g(`${C}.case({ charge: "JAYWALKING" }).charges`);
      t.check("…an unknown charge falls back to SECURITIES FRAUD", bad.length === 1 && bad[0] === "SECURITIES FRAUD", JSON.stringify(bad));
    });
  },
};
