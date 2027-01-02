// 💰 ci/earn stage 2 — 🕐 SHIFTS: a HELP WANTED sign by the door of each shift place in town (the pizza shop, the
// makolet, City Hall); ✋ it → the boss asks → a timed task (one objective chip + a beacon) → SHIFT.pay coins by speed.
// Late → no pay and the day's shift isn't used up. 3 a real day across all places, 1 at each. 📱 💼 Jobs › Shifts.
const Q = "&enable=town,world,foot,earn,homes,phone,hustle";
module.exports = {
  name: "earnshifts",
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
    const id = "midwood";
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load(${JSON.stringify(id)}), true)`);
    await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, `${id} loads`, 90000);
    await g(`ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    const onFoot = async () => {
      if (await g(`ctx.state`) !== "footRun" || !await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) {
        if (await g(`ctx.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
        await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
        await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
      }
    };
    const at = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; return true; })()`);
    const SH = `ctx.earnShifts`;
    await onFoot();
    await t.frames(10);

    await step("signs", async () => {
      const signs = await g(`[...${SH}.debug.SH.signs.keys()]`);
      t.check("🪧 a HELP WANTED sign at each shift place in Midwood", ["pizza", "makolet", "cityhall"].every(k => signs.includes(k)), JSON.stringify(signs));
      const sg = await g(`(() => { const s = ${SH}.debug.SH.signs.get("makolet"); return { x: s.at.x, z: s.at.z }; })()`);
      await at(sg.x, sg.z); await t.frames(4);
      const it = await g(`(() => { const o = ctx.foot.debug.interactables(); return o && o.label; })()`);
      t.check("…✋ at the makolet's sign: TAKE A SHIFT", /TAKE A SHIFT/.test(it || ""), it);
      await t.shot("sign");
    });

    const [LO, HI] = await g(`ctx.earn.debug.PAY.SHIFT`);
    await g(`ctx.earn.debug.firstJob(true)`);          // (today's 🌅 first-job bonus is checked in earnjobs)
    await step("boxes", async () => {
      const c0 = await coins();
      t.check("the makolet shift starts", await g(`${SH}.start("makolet")`));
      await t.frames(3);
      t.check("…one objective chip (the time + what's next)", await t.L(`/Makolet shift/.test((document.querySelector(".earn-chip") || {}).textContent || "")`));
      t.check("…a second shift can't start meanwhile", !(await g(`${SH}.start("pizza")`)));
      // (half-way between the two she was "at" both: a whole shift in a fifth of a second, at the top pay)
      { const q = await g(`(() => { const c = ${SH}.debug.SH.cur; return { x: (c.truck.x + c.door.x) / 2, z: (c.truck.z + c.door.z) / 2 }; })()`); await at(q.x, q.z); await t.frames(20);
        t.check("…standing half-way between the truck and the door carries nothing", await g(`!!${SH}.cur && ${SH}.debug.SH.cur.n === 0 && !${SH}.cur.carrying`), JSON.stringify(await g(`({ n: (${SH}.debug.SH.cur || {}).n, paid: L3.wallet.coins - ${c0} })`))); }
      const spots = await g(`(() => { const c = ${SH}.debug.SH.cur; return { truck: c.truck, door: c.door }; })()`);
      for (let k = 0; k < 4; k++) {
        const tr = await g(`${SH}.cur.target`);
        await at(tr.x, tr.z); await t.frames(3);
        t.check(`box ${k + 1}: picked up at the truck`, await g(`${SH}.cur.carrying`));
        const dr = await g(`${SH}.cur.target`);
        await at(dr.x, dr.z); await t.frames(3);
      }
      const c1 = await coins();
      t.check(`…all 4 in: paid ${LO}–${HI} (+${c1 - c0})`, c1 - c0 >= LO && c1 - c0 <= HI && !(await g(`${SH}.cur`)));
      // (…and both places can be stood at, with the town's cars and walls where they are: a carried box needs her close)
      for (const k of ["truck", "door"]) { const q = spots[k]; await at(q.x, q.z); await t.frames(12); const d = await g(`(() => { const p = ctx.foot.pos; return Math.hypot(p.x - ${q.x}, p.z - ${q.z}); })()`); t.check(`…she can stand at the ${k}`, d < 1.5, d.toFixed(2)); }
      t.check("…the chip is gone", await t.L(`!document.querySelector(".earn-chip")`));
      t.check("…1 shift a day at this place", (await g(`${SH}.left("makolet")`)) === 0 && (await g(`${SH}.left()`)) === 2);
      t.check("…its sign now offers the back room at a little less pay (ci/limits: no wall — 0.8)", await g(`(() => { const s = ${SH}.debug.SH.signs.get("makolet"); ctx.foot.debug.F.pos.set(s.at.x, 0.05, s.at.z); return true; })()`) && /TAKE A SHIFT — 100–140/.test(await g(`(() => { const o = ctx.foot.debug.interactables(); return o && o.label; })()`) || ""));
    });

    await step("late", async () => {
      const c0 = await coins();
      t.check("the flyer shift starts (3 doors nearby)", await g(`${SH}.start("cityhall")`));
      await g(`(${SH}.debug.SH.cur.t = 0.05, true)`);
      await t.frames(6);
      t.check("too late: no pay, the shift is off", (await coins()) === c0 && !(await g(`${SH}.cur`)));
      t.check("…and it didn't use up the day's shift there", (await g(`${SH}.left("cityhall")`)) === 1 && (await g(`${SH}.left()`)) === 2);
    });

    await step("doors", async () => {
      const c0 = await coins();
      t.check("the pizza shift starts (2 houses)", await g(`${SH}.start("pizza")`));
      for (let k = 0; k < 2; k++) { const d = await g(`${SH}.cur.target`); await at(d.x, d.z); await t.frames(3); }
      const c1 = await coins(), got = c1 - c0;
      t.check(`both pies delivered: +${got} (${LO}–${HI})`, got >= LO && got <= HI);
    });

    await step("cap", async () => {
      await g(`(${SH}.start("cityhall"), true)`);
      for (let k = 0; k < 3; k++) { const d = await g(`${SH}.cur && ${SH}.cur.target`); if (!d) break; await at(d.x, d.z); await t.frames(3); }
      t.check(`ledger: 3 shifts, ${3 * LO}–${3 * HI} coins`, await g(`(() => { const L = ${SH}.debug.ledger(); return L.n === 3 && L.coins >= ${3 * LO} && L.coins <= ${3 * HI}; })()`));
      t.check("3 full-pay shifts done: no wall — a 4th may start, in the slow hours at 0.8 (ci/limits; golden rule 14 › More never makes less)", (await g(`${SH}.left()`)) === 0 && (await g(`${SH}.debug.mult("bakery")`)) === 0.8 && (await g(`${SH}.start("bakery")`)) && (await g(`${SH}.cur.id === "bakery"`)), JSON.stringify(await g(`({ L: ${SH}.debug.ledger(), cur: ${SH}.cur })`)));
      t.check("…the same place again: the back room OR the slow hours, the thinner — never both multiplied (0.8)", (await g(`${SH}.debug.mult("cityhall")`)) === 0.8);
      await g(`${SH}.debug.end("")`);
    });

    await step("jobs card", async () => {
      await g(`(${SH}.debug.ledger().n = 1, ${SH}.debug.ledger().by = {}, true)`);
      await g(`(ctx.phone.openPhone("jobs"), true)`);
      await t.frames(6);
      const txt = await t.L(`(document.querySelector("#screenCard") || {}).textContent || ""`);
      t.check("📱 💼 Jobs › Shifts in town · 2 left today", /Shifts in town · 2 left today/.test(txt) && /Pizza delivery shift/.test(txt), txt.slice(0, 400));
      await t.shot("jobs");
      await t.L(`document.querySelector(".lp-shift[data-shift=pizza]").click()`);
      await t.frames(4);
      t.check("…Show me: pings the pizza shop", await g(`ctx.pins.debug ? /pizza/.test(String(ctx.pins.current || ctx.pins.debug.PS.ping)) : true`));
    });
  },
};
