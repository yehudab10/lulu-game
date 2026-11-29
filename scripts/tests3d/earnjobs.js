// 💰 ci/earn stage 3 — 📦 deliveries (Feldman's depot → a shop in the next town: paid at its door, 80–120 by how
// quickly, 4 a real day) · 🙋 rides in town (someone on the pavement waves; pull up, then drop them at their door:
// 40–60, 6 a real day) · three more 🕐 shift places (the bakery, the clothes shop, the realtor's) — still 3 shifts a day.
const Q = "&enable=town,world,foot,earn,homes,phone,hustle,storefronts";
module.exports = {
  name: "earnjobs",
  viewport: { width: 1280, height: 720 },
  query: Q,
  save2d: { totalCoins: 100, cruiseUnlocked: true },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => g(`L3.wallet.coins`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(L3.setState("playing"), true)`);
    await t.frames(4);
    const DV = `ctx.earnDeliveries`, RD = `ctx.earnRides`;

    await step("delivery taken", async () => {
      t.check("📦 4 deliveries a day", (await g(`${DV}.left()`)) === 4);
      const town = await g(`${DV}.take()`);
      t.check(`a box for a shop in the next town up the road (${town})`, /Midwood|Lakewood/.test(town || ""));
      t.check("…a second can't be taken meanwhile", (await g(`${DV}.take()`)) === null);
      await t.frames(4);
      t.check("…one chip: the town's exit + how far", await t.L(`/Delivery to (Midwood|Lakewood)/.test((document.querySelector(".earn-chip") || {}).textContent || "")`), await t.L(`(document.querySelector(".earn-chip") || {}).textContent || ""`));
    });

    const id = await g(`(${DV}.cur || {}).town || "midwood"`);
    await g(`(ctx.town.load(${JSON.stringify(id)}), true)`);
    await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, `${id} loads`, 90000);
    await g(`ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.storefronts.fronts().length > 0`, "into town", 30000)) return;
    await t.frames(10);

    await step("delivery done", async () => {
      await t.until(`!!(__lulu3d.ctx.earnDeliveries.cur || {}).shop`, "the shop is picked", 5000);
      const j = await g(`${DV}.cur`);
      t.check(`in town: the shop it's for (${j && j.name})`, !!(j && j.shop));
      const door = await g(`(() => { const f = ctx.storefronts.fronts().find(f => f.id === ${JSON.stringify(j && j.shop)}); return f && f.door; })()`);
      const c0 = await coins();
      await g(`(L3.setState("playing"), ctx.car.place(${door.x}, ${door.z}, ctx.car.h), ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.frames(4);
      const got = (await coins()) - c0;
      t.check(`delivered at its door: +${got} (80–120)`, got >= 80 && got <= 120 && !(await g(`${DV}.cur`)));
      t.check("…3 left today", (await g(`${DV}.left()`)) === 3);
    });

    await step("ride", async () => {
      await g(`(ctx.car.vx = ctx.car.vz = 0, true)`);
      let ok = false;
      for (let k = 0; k < 20 && !ok; k++) { ok = await g(`${RD}.debug.spawn(true)`); if (!ok) await t.frames(15); }
      t.check("🙋 someone on the pavement waves for a ride", ok && !!(await g(`${RD}.waiting`)));
      await t.frames(30);
      await t.shot("waving");
      const w = await g(`${RD}.waiting`);
      await g(`(ctx.car.place(${w.x} + 1.5, ${w.z} + 1.5, ctx.car.h), ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.frames(4);
      const r = await g(`${RD}.ride`);
      t.check(`pull up beside her: ${w.name} gets in`, !!r && r.name === w.name);
      t.check("…one chip: to their door + how far", await t.L(`[...document.querySelectorAll(".earn-chip")].some(e => /→ the/.test(e.textContent))`));
      const c0 = await coins();
      await g(`(ctx.car.place(${r.to.x}, ${r.to.z}, ctx.car.h), ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.frames(4);
      const got = (await coins()) - c0;
      t.check(`dropped at the door: +${got} (40–60)`, got >= 40 && got <= 60 && !(await g(`${RD}.ride`)));
      t.check("…5 rides left today", (await g(`${RD}.left()`)) === 5);
      await g(`(${RD}.debug.L().n = 6, true)`);
      await g(`(${RD}.debug.RD.next = 0, true)`);
      await t.frames(10);
      t.check("6 a day: nobody else waves", !(await g(`${RD}.waiting`)));
    });

    await step("more shift places", async () => {
      if (id !== "midwood") return;
      const signs = await g(`[...ctx.earnShifts.debug.SH.signs.keys()]`);
      t.check("🪧 HELP WANTED at the bakery, the clothes shop, the realtor's too", ["bakery", "clothes", "realty"].every(k => signs.includes(k)), JSON.stringify(signs));
    });
  },
};
