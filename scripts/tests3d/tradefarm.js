// 🧺 FARM-TO-TABLE, played (features/trade/farm.js — ci/trade slice 4), on a phone (touch, upright + sideways):
//   • Kugel Acres: Farmer Yankel's own ✋ menu gets "🧺 Crates for town (farm-to-table)" (farm's YANKEL_ROWS — rule 13): crates
//     by the crate, into her trunk (route's trunk by her car), his price climbs a little, full → he says so
//   • town: Chef Baruch buys them (trade's buyer rules); the first egg crate starts his STANDING ORDER (a 📱 text), the order's
//     crates pay × the order's price; kept → it grows, missed → a crate less (never below the minimum)
//   • Shabbos / Yom Tov: the row isn't there
//   pictures → smoke-shots/3d-tradefarm-*.png (--shots); the looked-at ones copied to 3d/docs/qa/trade-h-*.png
const S0 = 4650;
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "tradefarm",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=world,farm,foot,useit,atmos,careers,phone,pets,route,trade",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, T = `ctx.trade`, TD = `ctx.trade.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const LV = `ctx.farm.debug.live`;
    const dlgOpen = () => g(`ctx.dialogOpen`);
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await dlgOpen()) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const lines = async (max = 14) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.closed || r.opts) return; await t.frames(4); } };
    const opts = async () => { await lines(); for (let i = 0; i < 30 && !await hasOpts(); i++) await t.frames(3); return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); await t.frames(6); return txt; };
    const bye = async () => { for (let i = 0; i < 20 && await dlgOpen(); i++) { if (await hasOpts()) await pickOpt(/Just looking|Not now/); else await advance(); await t.frames(4); } await t.until(`!__lulu3d.ctx.dialogOpen && !__lulu3d.ctx.farm.debug.live.L.busy`, "Yankel's done talking", 8000); };
    const stand = (x, z, h = null) => g(`(() => { const sp = ${LV}.L.spot, w = ctx.farm.debug.local(sp, ${x}, ${z}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.vel && F.vel.set && F.vel.set(0, 0, 0); if (ctx.G) ctx.G.hint = null; if (F.hintT) F.hintT = 0; ${h == null ? "" : `F.lulu.obj.rotation.y = ${h} + sp.rot; F.h = ${h} + sp.rot;`} return true; })()`);
    const shots = async (name, settle = 12) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(s); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    if (!await t.until(`!!__lulu3d.ctx.farm.debug.live.L.herd && !!__lulu3d.ctx.farm.debug.live.L.yankel`, "the farm is alive", 90000)) return;
    await g(`(${LV}.L.force.rest = false, ${TD}.reset(), ${TD}.FORCE.day = 200, ${TD}.FORCE.holy = false, true)`);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 10000);
    t.check("trade is on", await g(`${T}.on`));

    await step("Kugel Acres: Yankel sells crates for town", async () => {
      const y = await g(`(() => { const t = ctx.farm.stand; return { x: t.x, z: t.z + 3 }; })()`);
      await stand(y.x, y.z, 3.14); await t.frames(10);
      await g(`(${LV}.talk(), true)`);
      const o = await opts();
      t.check(`his menu has the farm-to-table row (${o.join(" | ")})`, o.some(x => /Crates for town/.test(x)));
      await pickOpt(/Crates for town/);
      const o2 = await opts();
      t.check(`crates by the crate: eggs, goat cheese, apples (${o2.join(" | ")})`, o2.length === 4 && /egg crate/.test(o2[0]) && /goat cheese/.test(o2[1]) && /apple crate/.test(o2[2]));
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward && m.dialogFastForward(), true))`); await t.frames(30);
      await shots("trade-h-yankel", 40);
      const p1 = await g(`${T}.farm.yankelPrice("eggs")`);
      for (let i = 0; i < 4; i++) await pickOpt(/egg crate/);
      const p2 = await g(`${T}.farm.yankelPrice("eggs")`);
      await pickOpt(/goat cheese/);
      await pickOpt(/That's all/);
      await bye();
      const c = await g(`({ n: ${T}.farm.F().crates.length, cap: ${T}.farm.trunkCap() })`);
      t.check(`five crates in her trunk (${c.n} of ${c.cap}); his price climbs a little (${p1} → ${p2})`, c.n === 5 && c.cap >= 4 && p2 >= p1 && p2 <= Math.round(p1 * 1.06));
    });

    await step("town: Chef Baruch + the standing order", async () => {
      const cold = await g(`${T}.offer("chef", "eggs")`);
      const q3 = await g(`${T}.quote("chef", "eggs", 3)`);
      const got = await g(`${T}.sell("chef", "eggs", 1)`);
      const so = await g(`${T}.farm.order()`);
      t.check(`the first egg crate to Chef Baruch (${got}) starts his standing order (${JSON.stringify(so)})`, got === cold && so && so.n === 3 && so.left === 2);
      const warm = await g(`${T}.offer("chef", "eggs")`), plain = await g(`${TD}.R.unitPrice(${T}.BUYERS.chef.wants.eggs, ${TD}.R.glut(${TD}.S.buyers.chef || {}, "eggs", ${T}.tnow(), ${T}.BUYERS.chef.half, ${T}.BUYERS.chef.depth), ${T}.BUYERS.chef.depth, 1, 0)`);
      t.check(`…the order's crates pay more (${warm} vs ${plain} cold)`, warm > plain);
      const q2 = await g(`${T}.quote("chef", "eggs", 2)`), got2 = await g(`${T}.sell("chef", "eggs", 2)`);
      t.check(`"all of them" says what she gets, his order's better price in it (${q3} = ${got} + ${got2}; two: ${q2})`, q2 === got2 && q3 === got + got2);
      t.check("…today's order kept", (await g(`${T}.farm.order()`)).left === 0);
      for (let d = 201; d <= 203; d++) await g(`(${TD}.FORCE.day = ${d}, ${T}.today(), true)`);
      const so2 = await g(`${T}.farm.order()`);
      t.check(`kept 1 day then missed 2: the order shrinks a crate a day, never below the minimum (${JSON.stringify(so2)})`, so2.n === 2 && so2.left === 2);
      const cheese = await g(`${T}.sell("pinter", "cheese", 1)`);
      t.check(`Mr. Pinter takes the goat cheese (${cheese})`, cheese > 45);
    });

    await step("Shabbos / Yom Tov: no row", async () => {
      await g(`(${TD}.FORCE.holy = true, true)`);
      await g(`(${LV}.talk(), true)`);
      const o = await opts();
      t.check(`on a holy day Yankel's menu has no crates for town (${o.length} rows)`, !o.some(x => /Crates for town/.test(x)));
      await bye();
      await g(`(${TD}.FORCE.holy = false, true)`);
    });
  },
};
