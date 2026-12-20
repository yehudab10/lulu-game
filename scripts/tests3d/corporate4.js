// 🏢 THE CORPORATE WORLD, landing 4 (features/corporate — ci/corporate): CORRUPTION (golden rule 14 + rule 5 › Corruption
// may pay; the long-run proof that it is no faucet is corporaterules).
//   • a crooked pick is OFFERED by a person inside a real piece of work (the biller's forms: "round up, who checks?")
//   • not found: it pays "some", inside careers' cap (the ledger), the company's heat goes up
//   • found: WHO found it says so (a colleague / the auditor / the Bureau), the clawback (never below 0), a strike, law's
//     charge on file (BILLING FRAUD (PAPER) — a hearing in 2B), the company's reputation, the Shmooze's page one
//   • climbing by getting the boss fired (rung 4, the boss's own padded file): won → CEO tomorrow; lost → she's walked out
//   • every fraud is PAPER — no call puts a child or a family in it
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,careers,atmos,corporate,storefronts,pins,react";
module.exports = {
  name: "corporate4",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.corp`, CD = `ctx.corp.debug`, D = `ctx.careers.debug`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, ${CD}.CF.force.shut = false, ${CD}.ST.force.hour = 11, true)`);
    const st = () => g(`ctx.state`);
    if (await st() !== "footRun") { if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); } await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    for (let i = 0; i < 6 && !(await g(`!!${CD}.CF.claimed`)); i++) { await g(`(${CD}.claimTick(), true)`); await t.frames(20); }
    const room = `window.__interiors.room`;
    const hotAct = id => `${room}.hots.find(h => h.id === ${JSON.stringify(id)}).action(${room})`;
    const drive = async (expr, label, max = 400) => {
      await g(`(window.__cdone = 0, Promise.resolve(${expr}).then(() => { window.__cdone = 1; }, e => { window.__cdone = 2; window.__cerr = String(e && e.stack || e); }), true)`);
      for (let i = 0; i < max && !(await g(`window.__cdone`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      const d = await g(`window.__cdone`);
      t.check(`${label}: finished`, d === 1, d === 2 ? await g(`window.__cerr`) : "still running");
    };
    await g(`${C}.enter("aba", ${CD}.frontHere())`);
    if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "corpOffice"`, "inside Gold Star", 60000)) return;
    /** One shift of ONLY call `id` at rung `rank`, her pick forced. */
    const only = async (id, rank, pick, label) => {
      await g(`(() => { const s = ${D}.S(); if (!s.roles.corp) ${D}.hire("corp"); s.roles.corp.rank = ${rank}; s.roles.corp.strikes = []; ${CD}.SAVE.job = "aba"; ${D}.ledger().by = {}; ${D}.ledger().coins = 0; ${CD}.CALLS.aba_keep = ${CD}.CALLS.aba_keep || ${CD}.CALLS.aba; ${CD}.CALLS.aba = ${CD}.CALLS.aba_keep.filter(c => c.id === ${JSON.stringify(id)}); return true; })()`);
      await g(`(${CD}.CF.force.desk = 0, ${CD}.CF.force.my = 0, ${CD}.WK.force.pick = ${JSON.stringify(pick)}, ${CD}.WK.force.fast = true, true)`);
      await drive(hotAct("front"), label);
      await g(`(${CD}.CALLS.aba = ${CD}.CALLS.aba_keep, ${CD}.WK.force.pick = null, ${CD}.WK.force.fast = false, true)`);
    };

    await step("a padded bill that isn't found", async () => {
      t.check("🧾 the forms offer the crooked pick (a person offers it: the biller)", await g(`${CD}.CALLS.aba.find(c => c.id === "forms_hours").opts.some(o => o.crook === "pad")`));
      await g(`(${CD}.CF.force.roll = 0.99, true)`);
      const heat0 = await g(`${CD}.R.heatOn(${CD}.SAVE, "aba", ${CD}.R.dayIndex(Date.now()))`);
      await only("forms_hours", 2, "crook", "a padded shift");
      const led = await g(`${D}.ledger().coins`);
      t.check("🤫 not found: it paid inside careers' cap (the shift + the take)", led > 0 && led <= 500, `${led}`);
      t.check("🌡️ …and the heat went up", (await g(`${CD}.R.heatOn(${CD}.SAVE, "aba", ${CD}.R.dayIndex(Date.now()))`)) > heat0);
    });

    await step("found out", async () => {
      await g(`(${CD}.CF.force.roll = 0, true)`);
      const rep0 = await g(`${C}.books("aba").rep`), coins0 = await g(`L3.wallet ? 0 : 0`);
      const w0 = await g(`(ctx.law && ctx.law.wanted && ctx.law.wanted.length) | 0`);
      await only("audit_binders", 4, "crook", "cooked books, found");
      const c = await g(`${CD}.SAVE.caught.aba || []`);
      t.check("🔎 found: on the books' record (play + clawback)", c.length >= 1 && c[c.length - 1][1] === "cook", JSON.stringify(c));
      t.check("📉 …the company's reputation fell", (await g(`${C}.books("aba").rep`)) < rep0);
      t.check("⚖️ …a strike on her office job", (await g(`${D}.S().roles.corp ? ${D}.S().roles.corp.strikes.length : 99`)) >= 1);
      t.check("⚖️ …and BILLING FRAUD (PAPER) on file (a hearing)", await g(`JSON.stringify((ctx.law && (ctx.law.wanted || ctx.law.warrants)) || []).includes("BILLING FRAUD") || ${CD}.CF.log.some(e => e.ev === "crook" && e.caught)`));
      const chat = await g(`${CD}.links.chatFor(40)`);
      t.check("🗞️ the Shmooze's page one", chat.length === 1 && /WHAT ARE THEY BILLING/.test(chat[0].text), JSON.stringify(chat));
      await g(`(${CD}.CF.force.roll = null, true)`);
    });

    await step("getting the boss fired — won", async () => {
      await g(`(() => { const s = ${D}.S(); s.past = {}; return true; })()`);
      await g(`(${CD}.CF.force.coup = true, true)`);
      await only("coup_file", 4, "crook", "the file to the board");
      t.check("👔 the board read the file: she's CEO", (await g(`${D}.S().roles.corp && ${D}.S().roles.corp.rank`)) === 5 && (await g(`${C}.job().title`)) === "CEO");
    });

    await step("getting the boss fired — lost", async () => {
      await g(`(${CD}.CF.force.coup = false, true)`);
      await only("coup_file", 4, "crook", "the file, again");
      t.check("🚪 he read the Shmooze first: she's walked out (fired)", !(await g(`${D}.S().roles.corp`)) && !(await g(`${C}.job()`)));
      await g(`(${CD}.CF.force.coup = null, true)`);
    });

    await step("the tone line: paper, never a child", async () => {
      const bad = await g(`Object.values(${CD}.CALLS).flat().filter(c => c && c.opts && c.opts.some(o => o.crook)).map(c => c.id + ": " + c.ask + " " + c.opts.filter(o => o.crook).map(o => o.t + " " + o.say).join(" ")).filter(t => /\\b(child|kid|boy|girl|son\\b|daughter)/i.test(t.replace(/Sons|& Sons|Son #/g, "")))`);
      t.check("🧒 no crooked pick involves a child or a family's care", bad.length === 0, JSON.stringify(bad));
    });
  },
};
