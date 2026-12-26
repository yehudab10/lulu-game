// 💰 ci/earn — 🔑 the wedding valet at the Avenue M Ballroom (Midwood, its wedding evenings): ✋ the VALET podium → a
// guest's car at the kerb → ✋ TAKE THE KEYS (no hotwire, no crime) → park it at the marked kerb around the block → VALET.pay,
// back on her feet. 5 a night. Closed evenings: no podium.
module.exports = {
  name: "earnvalet",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,world,foot,earn,family,homes,law",
  save2d: { totalCoins: 100, cruiseUnlocked: true },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => g(`L3.wallet.coins`);
    const VA = `ctx.earnValet`, FORCE = `ctx.family.debug.avigail.force`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    const foot = async () => { if (await g(`ctx.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); };
    const at = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; return true; })()`);
    const label = () => g(`(() => { const o = ctx.foot.debug.interactables(); return o && o.label; })()`);
    await foot();

    await step("closed", async () => {
      await g(`(${FORCE}.hall = "setup", true)`); await t.frames(70);
      t.check("not a wedding evening: no valet", !(await g(`${VA}.open()`)) && !(await g(`!!${VA}.debug.VA.podium && !!${VA}.debug.VA.podium.parent`)));
    });
    await step("one car", async () => {
      await g(`(${FORCE}.hall = "wedding", true)`); await t.frames(70);
      t.check("a wedding evening: the VALET podium by the ballroom", await g(`${VA}.open() && !!${VA}.debug.VA.podium.parent`));
      const p = await g(`${VA}.podiumAt()`);
      await at(p.x, p.z); await t.frames(4);
      const VP0 = await g(`ctx.earn.debug.PAY.VALET`);
      t.check(`…✋ VALET — ${VP0} A CAR (5 TONIGHT)`, new RegExp(`VALET — ${VP0}`).test(await label() || ""), await label());
      await t.shot("podium");
      t.check("the stand between the lens and her is cut away (a black box on a phone held upright)", await g(`${VA}.debug.VA.podium.children[0].material.userData.seeThrough === "all"`));
      { const d = await g(`Math.hypot(ctx.foot.pos.x - (${p.x}), ctx.foot.pos.z - (${p.z}))`);
        t.check("the stand is solid: put in the middle of it, she steps out of it", d > 0.45, d.toFixed(2)); }
      t.check("a guest's car pulls up", await g(`${VA}.bringCar()`) && !!(await g(`${VA}.car`)));
      const c = await g(`${VA}.car`);
      await at(c.x + 1.2, c.z + 1.2); await t.frames(4);
      t.check("…✋ TAKE THE KEYS", /TAKE THE KEYS/.test(await label() || ""), await label());
      t.check("she takes the keys", await g(`${VA}.takeKeys()`));
      await t.until(`__lulu3d.state === "playing"`, "driving the guest's car", 8000);
      t.check("…driving the guest's car (no hotwire, not wanted)", (await g(`ctx.state`)) === "playing" && !(await g(`ctx.law && ctx.law.wanted > 0`)));
      await t.frames(3);
      t.check("…one chip: where to park it", await t.L(`[...document.querySelectorAll(".earn-chip")].some(e => /Park the guest's car/.test(e.textContent))`));
      await g(`ctx.earn.debug.firstJob(true)`);
      const VP = await g(`ctx.earn.debug.PAY.VALET`);
      const j = await g(`${VA}.job`), c0 = await coins();
      await g(`(ctx.car.place(${j.to.x}, ${j.to.z}, ctx.car.h), ctx.car.vx = ctx.car.vz = 0, true)`);
      await t.frames(4);
      t.check(`parked: +${VP} (${c0} → ${await coins()})`, (await coins()) - c0 === VP && !(await g(`${VA}.job`)));
      await t.until(`__lulu3d.state === "footRun"`, "back on foot", 8000);
      t.check("…back on her feet for the walk back", (await g(`ctx.state`)) === "footRun");
      t.check("…4 tonight", (await g(`${VA}.left()`)) === 4);
    });
    await step("cap", async () => {
      await g(`(${VA}.debug.L().n = 5, true)`);
      const p = await g(`${VA}.podiumAt()`);
      await at(p.x, p.z); await t.frames(4);
      // (ci/freedom: the cap speaks through the captain at the podium, not a sign)
      t.check("5 a night: the podium says ASK THE CAPTAIN, no 6th car", /ASK THE CAPTAIN/.test(await label() || "") && !(await g(`${VA}.bringCar()`)), await label());
      await g(`(${VA}.debug.podiumSpot.act(), true)`); await t.frames(3);
      t.check("…and the captain says why (tonight's cars are all parked)", await t.L(`[...document.querySelectorAll(".fbub")].some(b => /covered tonight/.test(b.textContent))`));
    });
    // 🗝️ ci/freedom (golden rule 14): she drives the guest's car OFF — no magic, the captain calls it in
    await step("drive off", async () => {
      await g(`(${VA}.debug.L().n = 0, ${VA}.debug.VA.banned = 0, true)`);
      const p = await g(`${VA}.podiumAt()`);
      await at(p.x, p.z); await t.frames(4);
      t.check("another guest's car", await g(`${VA}.bringCar()`));
      t.check("…she takes the keys", await g(`${VA}.takeKeys()`));
      await t.until(`__lulu3d.state === "playing"`, "driving the guest's car (2)", 8000);
      const c0 = await coins();
      await g(`(() => { const sp = ctx.town.spot("makolet") || ctx.town.spot("police"); ctx.car.place(sp.x + sp.nx * 6, sp.z + sp.nz * 6, ctx.car.h); ctx.car.vx = ctx.car.vz = 0; return true; })()`);
      await t.frames(6);
      t.check("drove it off: she's STILL driving the guest's car (nobody took the keys by magic)", (await g(`ctx.state`)) === "playing" && !(await g(`${VA}.job`)));
      t.check("…the captain called it in (law's call-in: GRAND THEFT AUTO)", await g(`!!ctx.law.reported`));
      t.check("…no pay for it", (await coins()) === c0);
      t.check("…and the podium won't hand her keys tonight (the captain says so)", /Feldmans/.test(await g(`${VA}.bannedLine()`)));
    });
  },
};
