// 🚪 ci/freedom (golden rule 14) — DUCK INTO A SHOP (features/storefronts/refuge.js). A cop on foot is after her; every shop
// door used to say "Not with the police right behind her!". Now she can try one, and its OWNER answers at the door:
//   • a hider: "In the back, quick! 20 for my nerves." — a second ✋ pays (exactly the price), she's inside, the cop loses her;
//     when the cop saw her duck in, he's waiting when she walks back out (a new foot chase, the same charges)
//   • not a hider: "NOT in MY shop! OUT!" — the chase goes on, nothing paid
//   • can't pay: thrown out, nothing paid · never a coin from it
const Q = "&enable=town,world,foot,law,discover,react";
module.exports = {
  name: "storefrontrefuge",
  viewport: { width: 390, height: 844 },
  query: Q,
  save2d: { totalCoins: 500 },
  async run(t) {
    const g = c => t.game(c);
    const st = () => t.L(`__lulu3d.state`);
    const RF = `ctx.storefronts.debug.RF`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.storefronts.fronts().length > 0`, "into Midwood", 30000);
    if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    const open = await g(`ctx.storefronts.fronts().filter(f => f.state === "open").map(f => f.id)`);
    t.check(`open shops on a Tuesday at 11 (${open.length})`, open.length >= 2);
    const at = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; return true; })()`);
    // (a step out on the pavement, facing the door — where she'd be running past)
    const toDoor = async fid => { const f = await g(`(f => ({ x: f.door.x, z: f.door.z, nx: f.nx || 0, nz: f.nz || 0 }))(ctx.storefronts.fronts().find(f => f.id === ${JSON.stringify(fid)}))`); await at(f.x + f.nx * 1.6, f.z + f.nz * 1.6); await g(`(ctx.foot.debug.F.h = Math.atan2(${-f.nx}, ${-f.nz}), true)`); await t.frames(4); return f; };
    const chase = async d => { await g(`(ctx.foot.startChase({ x: ${d.x} + 24, z: ${d.z} }, { charges: ["SHOPLIFTING"] }), true)`); await t.frames(2); return g(`ctx.foot.chasing`); };
    const act = fid => g(`ctx.storefronts.debug.act(${JSON.stringify(fid)})`);
    const label = fid => g(`ctx.storefronts.debug.label(${JSON.stringify(fid)})`);
    const bubbles = () => t.L(`[...document.querySelectorAll(".fbub")].map(b => b.textContent).join(" | ")`);
    const fid = open[0], fid2 = open[1];

    // ════ 1. a hider: the owner at the door, a price, the second ✋ pays, inside, the cop loses her — and waits ════
    let d = await toDoor(fid);
    t.check("a cop on foot is after her", await chase(d));
    t.check(`✋ the shop's door doesn't refuse her — it asks (${await label(fid)})`, /DUCK IN/.test(await label(fid)));
    await g(`(${RF}.force = { hide: true, waits: true }, true)`);
    await act(fid); await t.frames(4);
    t.check("…the OWNER comes to the door", await g(`!!${RF}.owner`));
    const said = await bubbles();
    t.check(`…and offers the back room, for a price ("${said.slice(0, 60)}")`, /20/.test(said) && /back|counter|in here/i.test(said));
    t.check(`…the ✋ now says what it costs (${await label(fid)})`, /HIDE INSIDE/.test(await label(fid)));
    await t.shot("owner-at-door");
    const c0 = await coins();
    await act(fid);
    t.check("second ✋: she pays exactly the price, the cop loses her", await coins() === c0 - 20 && !await g(`ctx.foot.chasing`));
    t.check("…and she's inside the shop", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "inside", 60000));
    await t.frames(20);
    await g(`(window.__interiors.room.leave(), true)`);
    for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await t.L(`!!document.querySelector("#dialog.open")`)) await t.tap(0); else await t.frames(3); }
    await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
    t.check("…he saw her duck in: he's waiting when she walks out (a new foot chase)", await t.until(`__lulu3d.ctx.foot.chasing`, "the cop waited", 8000));
    t.check("…with the same charge as before", await g(`!!(ctx.foot.debug.F.chase && (ctx.foot.debug.F.chase.charges || []).includes("SHOPLIFTING"))`));
    await t.shot("cop-waited");
    await g(`(ctx.foot.dropChase(), true)`);
    await t.until(`!__lulu3d.ctx.foot.debug.F.chase`, "the first cop walks off", 10000);

    // ════ 2. not a hider: "NOT in MY shop! OUT!" — the chase goes on, nothing paid ════
    d = await toDoor(fid2);
    t.check("another chase", await chase(d));
    await g(`(${RF}.force = { hide: false }, true)`);
    const c1 = await coins();
    await act(fid2); await t.frames(4);
    t.check(`not a hider: the owner throws her out ("${(await bubbles()).slice(0, 50)}")`, /OUT/.test(await bubbles()) && await g(`!!${RF}.owner`));
    t.check("…the chase goes on, nothing paid, she's still outside", await g(`ctx.foot.chasing`) && await coins() === c1 && await st() === "footRun");
    await t.shot("thrown-out");

    // ════ 3. can't pay: out, nothing paid ════
    await g(`(${RF}.force = { hide: true, waits: false }, true)`);
    await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.totalCoins = 5; }); })`);
    await t.frames(2);
    await act(fid2); await t.frames(2); await act(fid2); await t.frames(4);
    t.check("can't pay: thrown out, nothing taken, still running", await coins() === 5 && await g(`ctx.foot.chasing`) && await st() === "footRun" && /No money/.test(await bubbles()));
    await g(`(ctx.foot.dropChase(), ${RF}.force = null, true)`); await t.frames(10);

    // ════ 4. without a chase, a shop is a shop ════
    t.check(`no chase: the door is the usual walk-in (${await label(fid2)})`, /WALK IN/.test(await label(fid2)));

    // ════ 5. 🔔 AFTER HOURS: the sign, then a knock — the owner upstairs comes down for a fee, or doesn't; Shabbos stays shut ════
    const KN = `ctx.storefronts.debug.KN`;
    await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.totalCoins = 500; }); })`);
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T03:00"), true))`);
    await g(`(ctx.storefronts.debug.refresh && ctx.storefronts.debug.refresh(), true)`); await t.frames(4);
    const shut = await g(`ctx.storefronts.fronts().filter(f => f.state === "closed").map(f => f.id)`);
    t.check(`3 am on a Tuesday: shops are shut (${shut.length})`, shut.length >= 2);
    if (shut.length >= 2) {
      const k1 = shut[0], k2 = shut[1];
      await toDoor(k1);
      await g(`(${KN}.force = true, true)`);
      await act(k1); await t.frames(3);
      t.check(`✋ the first time: the sign, as always — then the ✋ offers a knock (${await label(k1)})`, /KNOCK/.test(await label(k1)) && await st() === "footRun");
      await act(k1); await t.frames(4);
      t.check(`🔔 the knock: the owner upstairs comes down — for a fee ("${(await bubbles()).slice(-70)}")`, /COME IN — 10/.test(await label(k1)) && /trouble|slippers/.test(await bubbles()));
      await t.shot("after-hours-knock");
      const c4 = await coins();
      await act(k1);
      t.check("…the next ✋ pays exactly the fee and she's in", await coins() === c4 - 10 && await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "inside after hours", 60000));
      await g(`(window.__interiors.room.leave(), true)`);
      for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await t.L(`!!document.querySelector("#dialog.open")`)) await t.tap(0); else await t.frames(3); }
      await t.until(`__lulu3d.state === "footRun"`, "back out (after hours)", 30000);
      await toDoor(k2);
      await g(`(${KN}.force = false, true)`);
      const c5 = await coins();
      await act(k2); await t.frames(2); await act(k2); await t.frames(4);
      t.check(`…another owner won't come down ("${(await bubbles()).slice(-60)}") — nothing paid, still outside`, await coins() === c5 && await st() === "footRun" && !/COME IN/.test(await label(k2)));
      // ════ 6. 🚪 IN THROUGH THE BACK (the way in — ci/robbery builds what's inside on the hook) ════
      const BI = `ctx.storefronts.debug.BI`;
      await g(`(window.__hooked = 0, ctx.storefronts.breakIn.onEnter((rt, info) => { window.__hooked = info && info.id ? 1 : -1; }), true)`);
      const toBack = async fid => { const b = await g(`ctx.storefronts.breakIn.backAt(ctx.storefronts.debug.F.list.find(f => f.id === ${JSON.stringify(fid)}))`); await at(b.x, b.z); await t.frames(6); };
      const k3 = shut[2] || shut[0];
      await toBack(k3);
      const blab = await g(`(ctx.storefronts.debug.backSpot.label() || "")`);
      t.check(`🚪 beside a shut shop: ✋ TRY THE SIDE DOOR (${blab})`, /TRY THE SIDE DOOR/.test(blab));
      await g(`(${BI}.force = true, true)`);
      await g(`(ctx.storefronts.debug.backSpot.act(), true)`); await require("../lib/qawatch.js").lock(t);
      t.check("…she jimmies it (a beat), then she's inside — dark, nobody behind the counter", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && !__interiors.room.byId.owner`, "inside through the back", 60000));
      const ins = await g(`ctx.storefronts.breakIn.inside()`);
      t.check(`…the hook knows: inside() = ${JSON.stringify(ins && { id: ins.id, alarm: ins.alarm })}, and onEnter ran for whoever builds on it`, !!ins && ins.alarm === true && await t.L(`window.__hooked`) === 1);
      await t.frames(80);
      await t.shot("back-door-dark");
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(12);
      await t.shot("back-door-dark-landscape");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      await g(`(window.__interiors.room.leave(), true)`);
      for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await t.L(`!!document.querySelector("#dialog.open")`)) await t.tap(0); else await t.frames(3); }
      await t.until(`__lulu3d.state === "footRun"`, "back out (the back door)", 30000);
      t.check("🚨 the alarm rang: a cop is on the step when she comes out — BURGLARY on the sheet", await t.until(`__lulu3d.ctx.foot.chasing && (__lulu3d.ctx.foot.debug.F.chase.charges || []).some(c => /BURGLARY/.test(c))`, "the cop on the step", 10000));
      await g(`(ctx.foot.dropChase(), true)`);
      await t.until(`!__lulu3d.ctx.foot.debug.F.chase`, "that cop walks off", 10000);
      await toBack(k3);
      await g(`(${BI}.force = false, ctx.storefronts.debug.backSpot.act(), true)`); await require("../lib/qawatch.js").lock(t);
      await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "inside again (quiet)", 60000);
      await g(`(window.__interiors.room.leave(), true)`);
      for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await t.L(`!!document.querySelector("#dialog.open")`)) await t.tap(0); else await t.frames(3); }
      await t.until(`__lulu3d.state === "footRun"`, "back out (quiet)", 30000);
      await t.frames(90);
      t.check("…no alarm: nobody knew — no cop on the step", !await g(`ctx.foot.chasing`));
      await g(`(${BI}.force = null, true)`);
      // Shabbos: shut is shut — no knock
      await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-28T11:00"), true))`);
      await g(`(ctx.storefronts.debug.refresh && ctx.storefronts.debug.refresh(), ${KN}.at = null, true)`); await t.frames(4);
      const sh = await g(`ctx.storefronts.fronts().filter(f => f.state === "closed").map(f => f.id)`);
      if (sh.length) { await toDoor(sh[0]); await act(sh[0]); await t.frames(2); t.check(`🕯️ on Shabbos a shut shop stays shut — no knock (${await label(sh[0])})`, !/KNOCK/.test(await label(sh[0])) && await g(`${KN}.at === null`));
        await toBack(sh[0]); t.check("🕯️ …and no back door either", !(await g(`ctx.storefronts.debug.backSpot.label()`))); }
      await g(`(${KN}.force = null, true)`);
    }
  },
};
