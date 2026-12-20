// 💼 CAREERS OUT IN THE WORLD, part 8 (ci/careers-world): 🚜 THE REALTOR'S FARMLAND —
//   • the realtor's desk has a row of careers' own (realestate/office.js › REALTOR_ROWS: her menu asks): farmland at Kugel
//     Acres, the price from data.js › FARMLAND; gone once she owns it
//   • signing: the coins taken (a sink), a farmer from the deed on (anyone may buy: golden rule 14), the beds hers for good
//     (the lease never lapses); short of coins = one line from the realtor, nothing taken
//   • afterwards Yankel's rent row costs nothing ("your own land"), even after she quit and came back
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,realestate,farm";
module.exports = {
  name: "careersworld8",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, FL = `ctx.careers.debug.farmland`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(${D}.K.quiet = true, true)`);
    const rows = () => t.L(`import("./js/features/realestate/office.js").then(m => m.REALTOR_ROWS.map(fn => fn({ town: "midwood" })).filter(Boolean).map(r => r.label))`);
    // a stand-in desk (the realtor's own rt.say / rt.choose): the row's run() is the realtor's words + the deed
    const desk = `({ say: () => Promise.resolve(), choose: () => Promise.resolve(0) })`, R = `({ name: "Mendel Brick", emoji: "🏠" })`;

    await step("the realtor's row", async () => {
      await g(`(() => { const s = ${D}.S(); delete s.n.farmOwned; ${D}.quit("farmer"); return true; })()`);
      const r = await rows();
      t.check("🚜 the realtor's menu has \"Farmland at Kugel Acres\" (its price from data.js)", r.some(x => /Farmland at Kugel Acres · 2,400/.test(x)), JSON.stringify(r));
    });

    await step("short of coins", async () => {
      await g(`(L3.wallet.spend(L3.wallet.coins - 1000), true)`);
      const c0 = await g(`L3.wallet.coins`);
      const ok = await g(`${FL}.buy(${desk}, ${R}, null)`);
      t.check("💸 short of coins: nothing signed, nothing taken", ok === false && (await g(`L3.wallet.coins`)) === c0 && !await g(`${FL}.owned()`));
    });

    await step("the deed", async () => {
      await g(`(L3.wallet.add ? L3.wallet.add(5000) : L3.addCoins(5000), true)`);
      const c0 = await g(`L3.wallet.coins`);
      const ok = await g(`${FL}.buy(${desk}, ${R}, null)`);
      const a = await g(`({ coins: L3.wallet.coins, owned: ${FL}.owned(), farmer: ${C}.has("farmer"), leased: ${D}.farm.FM.leased(${D}.S().farm, Date.now() + 365 * 864e5) })`);
      t.check("✍️ signed: the coins taken (a sink)", ok === true && a.coins === c0 - 2400, JSON.stringify({ c0, a }));
      t.check("👨‍🌾 …a farmer from the deed on (anyone may buy)", a.farmer);
      t.check("🌱 …the beds hers for good (the lease never lapses)", a.owned && a.leased);
      t.check("🚜 …and the row is gone from the realtor's menu", !(await rows()).some(x => /Farmland/.test(x)));
    });

    await step("Yankel's rent row afterwards", async () => {
      await g(`(${D}.quit("farmer"), true)`);
      const c0 = await g(`L3.wallet.coins`);
      const line = await g(`${D}.farm.lease()`);
      t.check("🧑‍🌾 back at Yankel's after quitting: \"your own land\", nothing to pay", /own land/i.test(String(line)) && (await g(`L3.wallet.coins`)) === c0 && await g(`${C}.has("farmer")`), JSON.stringify({ line }));
    });
  },
};
