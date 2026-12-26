// 💰 ci/earn stage 3 — 📦 deliveries (Feldman's depot → a shop in the next town: paid at its door, DELIVERY.pay by how
// quickly, 4 a real day) · 🙋 rides in town (someone on the pavement waves; pull up, then drop them at their door:
// TOWN_RIDE.pay, 6 a real day) · three more 🕐 shift places (the bakery, the clothes shop, the realtor's) — still 3 shifts a day.
// Stage 4: 👛 lost & found (3 a day) · 📸 photos for the local paper (2 a day) · 👨‍👩‍👧 family asks (2 a day).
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

    const PAY = await g(`ctx.earn.debug.PAY`), FJ = await g(`ctx.earn.debug.FIRST_JOB`);
    const inR = (got, [lo, hi]) => got >= lo && got <= hi;
    await g(`ctx.earn.debug.firstJob(false)`);
    await step("delivery done", async () => {
      await t.until(`!!(__lulu3d.ctx.earnDeliveries.cur || {}).shop`, "the shop is picked", 5000);
      const j = await g(`${DV}.cur`);
      t.check(`in town: the shop it's for (${j && j.name})`, !!(j && j.shop));
      const door = await g(`(() => { const f = ctx.storefronts.fronts().find(f => f.id === ${JSON.stringify(j && j.shop)}); return f && f.door; })()`);
      const c0 = await coins();
      await g(`(L3.setState("playing"), ctx.car.place(${door.x}, ${door.z}, ctx.car.h), ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.frames(4);
      const got = (await coins()) - c0;
      t.check(`delivered at its door: +${got} = the delivery (${PAY.DELIVERY.join("–")}) + 🌅 the first job of the day (${FJ})`, inR(got - FJ, PAY.DELIVERY) && !(await g(`${DV}.cur`)));
      t.check("…and only once today", await g(`ctx.earn.firstJobPaid()`));
      t.check("…3 left today", (await g(`${DV}.left()`)) === 3);
    });

    await step("ride", async () => {
      await g(`(ctx.car.vx = ctx.car.vz = 0, true)`);
      let ok = false;
      for (let k = 0; k < 20 && !ok; k++) { ok = await g(`${RD}.debug.spawn(true)`); if (!ok) await t.frames(15); }
      t.check("🙋 someone on the pavement waves for a ride", ok && !!(await g(`${RD}.waiting`)));
      const w = await g(`${RD}.waiting`);
      await g(`(() => { const rd = ctx.world.road, n = rd.nearest(${w.x}, ${w.z}, ctx.car.s, {}), p = rd.point(n.s - 14, Math.sign(n.d) * 1.6, {}); ctx.car.place(p.x, p.z, Math.atan2(${w.x} - p.x, ${w.z} - p.z)); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
      await t.frames(30);
      t.check("…still waving while she looks (14 m away)", !!(await g(`${RD}.waiting`)));
      await t.shot("waving");
      await g(`(ctx.car.place(${w.x} + 1.5, ${w.z} + 1.5, ctx.car.h), ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.frames(4);
      const r = await g(`${RD}.ride`);
      t.check(`pull up beside her: ${w.name} gets in`, !!r && r.name === w.name);
      t.check("…one chip: to their door + how far", await t.L(`[...document.querySelectorAll(".earn-chip")].some(e => /→ the/.test(e.textContent))`));
      const c0 = await coins();
      await g(`(ctx.car.place(${r.to.x}, ${r.to.z}, ctx.car.h), ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.frames(4);
      const got = (await coins()) - c0;
      t.check(`dropped at the door: +${got} (${PAY.TOWN_RIDE.join("–")}, no second 🌅 bonus)`, inR(got, PAY.TOWN_RIDE) && !(await g(`${RD}.ride`)));
      t.check("…5 rides left today", (await g(`${RD}.left()`)) === 5);
      await g(`(${RD}.debug.L().n = 6, true)`);
      await g(`(${RD}.debug.RD.next = 0, true)`);
      await t.frames(10);
      t.check("6 full-pay rides a day: none left at full pay — people still wave, for a little less (ci/limits: no wall)", (await g(`${RD}.left()`)) === 0);
      // (Shabbos: they walk. Whoever still waved when it came in lets her go, and nobody new does)
      let up = false;
      for (let k = 0; k < 20 && !up; k++) { up = await g(`${RD}.debug.spawn(true)`); if (!up) await t.frames(15); }
      await g(`(ctx.seasons.debug.date("2026-11-21T12:00"), true)`); await t.frames(4);
      const gone = !(await g(`${RD}.waiting`)); await g(`(${RD}.debug.RD.next = 0, true)`); await t.frames(60);
      t.check("on Shabbos nobody on the street asks for a ride", up && gone && !(await g(`${RD}.waiting`)));
      await g(`(ctx.seasons.debug.date("2026-11-16T12:00"), true)`);
    });

    await step("more shift places", async () => {
      if (id !== "midwood") return;
      const signs = await g(`[...ctx.earnShifts.debug.SH.signs.keys()]`);
      t.check("🪧 HELP WANTED at the bakery, the clothes shop, the realtor's too", ["bakery", "clothes", "realty"].every(k => signs.includes(k)), JSON.stringify(signs));
    });

    const OD = `ctx.earnOdd`;
    const emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => { m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}); return true; })`);
    await step("lost & found", async () => {
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
      let ok = false;
      for (let k = 0; k < 10 && !ok; k++) { ok = await g(`${OD}.debug.lfSpawn()`); if (!ok) await t.frames(10); }
      const it = await g(`${OD}.lost`);
      t.check(`👛 something lost on the pavement (${it && it.name})`, ok && !!it);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${it.x}, 0.05, ${it.z}); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      const lbl = await g(`(() => { const o = ctx.foot.debug.interactables(); return o && o.label; })()`);
      t.check("…✋ PICK UP THE …", /PICK UP THE/.test(lbl || ""), lbl);
      await g(`(${OD}.debug.lfSpot.act(), true)`);
      const c = await g(`${OD}.carrying`);
      t.check("…she's carrying it to its owner's door", !!c && !(await g(`${OD}.lost`)));
      const c0 = await coins();
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${c.owner.x}, 0.05, ${c.owner.z}); return true; })()`);
      await t.frames(4);
      const got = (await coins()) - c0;
      t.check(`…returned: +${got} (${PAY.LOST.join("–")})`, inR(got, PAY.LOST) && !(await g(`${OD}.carrying`)) && (await g(`${OD}.lostLeft()`)) === 2);
    });
    await step("photos", async () => {
      const a = await g(`${OD}.asks(ctx.town.id)`);
      t.check("📸 the paper wants 2 photos today (the same all day)", a.length === 2 && JSON.stringify(a) === JSON.stringify(await g(`${OD}.asks(ctx.town.id)`)));
      const sp = await g(`ctx.town.spot(${JSON.stringify(a[0].spot)})`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${sp.x} + 5, 0.05, ${sp.z}); return true; })()`);
      const c0 = await coins();
      await emit("photo:snap", { url: "" }); await t.frames(2);
      const got = (await coins()) - c0;
      t.check(`…a snap near ${a[0].name}: +${got} (${PAY.PHOTO.join("–")})`, inR(got, PAY.PHOTO));
      const c1 = await coins();
      await emit("photo:snap", { url: "" }); await t.frames(2);
      t.check("…the same place twice: nothing", (await coins()) === c1);
    });
    await step("family", async () => {
      const c0 = await coins();
      await emit("stat", { id: "yeshivaLunches", n: 1 }); await t.frames(2);
      const got = (await coins()) - c0;
      t.check(`👨‍👩‍👧 Yossi's lunch: +${got} (${PAY.FAMILY.join("–")})`, inR(got, PAY.FAMILY));
      const c1 = await coins();
      await emit("stat", { id: "yeshivaLunches", n: 1 }); await t.frames(2);
      t.check("…once a day", (await coins()) === c1);
    });
    await step("crew", async () => {
      t.check("🔧 no crew at work here: no LEND A HAND", !(await g(`${OD}.debug.crSpot.pos()`)));
    });
  },
};
