// 💼 CAREERS OUT IN THE WORLD, part 6 (ci/careers-world): 🕴️ THE SHPILKIS FAMILY'S EXTRAS —
//   • 🤐 / 🗣️ in court (law's DEFENSE_HOOKS): a family member on her own gets "Say nothing" + "Talk" among the pleas; saying
//     nothing = the family's respect (service points); talking = the DA's deal odds and she's OUT for good (the Don's desk
//     says he doesn't know her); nobody outside the family gets the rows
//   • 🃏 the back-room game in Shpilkis Appetizing: a card table + two pals; high card with the Don, ties to the house; a
//     stake only with THE 18+ SWITCH (taken before the cards show, an even payout); without it, for herring (no coins move);
//     a long run of stakes loses (the house edge), never pays more than twice the stake
//   • 👥 the Capo's crew: from Capo, two boys at her back on a round; not below Capo, not off a round
// --shots: the card table with the two cards; the crew on the street.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,storefronts,underworld,careers,atmos";
module.exports = {
  name: "careersworld6",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, FM = `ctx.careers.debug.family`, M = `ctx.careers.debug.mafia`, R = `window.__interiors.room`;
    const shots = async name => {
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon")), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.quiet = true, true)`);
    const st = () => g(`ctx.state`);
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const closeAll = async () => { for (let i = 0; i < 40 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(3); } };
    const hooks = (solo = true) => t.L(`import("./js/features/law/court.js").then(m => m.DEFENSE_HOOKS.map(h => h(["RACKETEERING (CARTOON)"], { solo: ${solo} })).filter(Boolean).map(o => ({ label: o.label, out: o.outcomes })))`);
    await onFoot();

    await step("🤐 / 🗣️ in court", async () => {
      await t.L(`(window.__lulu3d.ctx.careers.debug.family.hookCourt(), true)`); await t.frames(10);
      await g(`(() => { ${D}.quit("mafia"); const s = ${D}.S(); delete s.n.famTalked; return true; })()`);
      t.check("⚖️ nobody outside the family gets the rows", (await hooks()).length === 0);
      await g(`(${D}.hire("mafia"), true)`);
      const rows = await hooks();
      t.check("⚖️ a family member on her own: \"Say nothing\" + \"Talk\" among the pleas", rows.length === 2 && /Say nothing/.test(rows[0].label) && /Talk/.test(rows[1].label), JSON.stringify(rows));
      t.check("⚖️ …not with co-defendants beside her", (await hooks(false)).length === 0);
      const sum = rows.every(r => Math.abs(r.out.reduce((a, o) => a + o[1], 0) - 1) < 1e-9);
      t.check("⚖️ …each a real set of odds (law's own verdicts)", sum && rows[1].out[0][1] > rows[0].out[0][1], JSON.stringify(rows));
      const sp0 = await g(`${D}.S().roles.mafia.sp`);
      await t.L(`import("./js/features/law/court.js").then(m => { const o = m.DEFENSE_HOOKS.map(h => h(["X"], { solo: true })).filter(Boolean)[0]; o.picked(["X"]); return true; })`);
      t.check("🤐 said nothing: the family's respect (service points), still family", await g(`${C}.has("mafia") && ${D}.S().roles.mafia.sp > ${sp0}`));
      await t.L(`import("./js/features/law/court.js").then(m => { const o = m.DEFENSE_HOOKS.map(h => h(["X"], { solo: true })).filter(Boolean)[1]; o.picked(["X"]); return true; })`);
      t.check("🗣️ talked: out of the family", !await g(`${C}.has("mafia")`) && await g(`${D}.S().n.famTalked === 1`));
      t.check("🗣️ …and the Don never knows her again (the desk says so)", await g(`${D}.ROLES.mafia.refuse() && /don't know you/i.test(${D}.ROLES.mafia.L.refused)`));
      await g(`(() => { const s = ${D}.S(); delete s.n.famTalked; delete s.past.mafia; return true; })()`);
    });

    await step("🃏 the house edge (a long run)", async () => {
      const sim = await t.L(`import("./js/features/careers/family.js").then(m => { let a = 7 >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        let put = 0, back = 0, max = 0; for (let i = 0; i < 200000; i++) { const h = m.hand(rnd), b = m.payout(25, h); put += 25; back += b; max = Math.max(max, b); } return { ret: back / put, max }; })`);
      t.check("🃏 200,000 hands at 25: the table keeps about 1/13 (never a free income)", sim.ret < 0.95 && sim.ret > 0.89, JSON.stringify(sim));
      t.check("🃏 …a win pays the stake back doubled, never more", sim.max === 50);
    });

    await step("🃏 the back-room game", async () => {
      await t.until(`!!__lulu3d.ctx.careers.debug.mafia.MF.claimed`, "the family's front", 15000);
      await g(`(${M}.enter(ctx.storefronts.fronts().find(x => x.id === ${M}.MF.claimed)), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "storefront"`, "inside Shpilkis Appetizing", 60000)) return;
      t.check("🃏 a card table in the herring shop, two pals at it, ✋ the game", await g(`!!${FM}.FAM.table && ${FM}.FAM.pals.length === 2 && !!${R}.hots.find(h => h.id === "cards")`));
      // without the 18+ switch: for herring — no coins move
      const c0 = await g(`L3.wallet.coins`);
      await g(`(${D}.K.force.adult = false, ${FM}.FAM.force.row = 0, ${FM}.FAM.force.hand = { me: { r: 12, s: 1 }, don: { r: 3, s: 0 }, win: 1 }, true)`);
      await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === "cards")); return true; })()`);
      await t.until(`!!document.querySelector("#careersCards.on")`, "the cards", 6000);
      await t.frames(50);
      t.check("🐟 no 18+ switch: played for herring, no coins move", (await g(`L3.wallet.coins`)) === c0 && await g(`${FM}.FAM.stats.staked`) === 0);
      await t.frames(10); await shots("cards");
      await closeAll(); await t.frames(10);
      // with it: a stake of 25, taken first; a win pays 50
      await g(`(${D}.K.force.adult = true, ${FM}.FAM.force.row = 1, true)`);
      const c1 = await g(`L3.wallet.coins`);
      // (the action runs up to the cards' pause in the same tick: the stake is already gone, the cards face down)
      const mid = await g(`(() => { ${FM}.game(${R}); return L3.wallet.coins; })()`);
      for (let i = 0; i < 40 && await g(`${FM}.FAM.stats.paid`) === 0; i++) await t.frames(5);
      await closeAll(); await t.frames(10);
      const c2 = await g(`L3.wallet.coins`);
      t.check("🃏 18+: the stake is taken before the cards show", mid === c1 - 25, JSON.stringify({ c1, mid }));
      t.check("🃏 …a win pays it back doubled (+25 net)", c2 === c1 + 25, JSON.stringify({ c1, c2 }));
      // a tie: the house
      await g(`(${FM}.FAM.force.hand = { me: { r: 5, s: 1 }, don: { r: 5, s: 2 }, win: 0 }, true)`);
      await g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === "cards")); return true; })()`);
      await t.frames(60); await closeAll(); await t.frames(10);
      t.check("🃏 …a tie goes to the house (−25)", (await g(`L3.wallet.coins`)) === c2 - 25);
      await g(`(${FM}.FAM.force.row = null, ${FM}.FAM.force.hand = null, ${D}.K.force.adult = null, true)`);
      await g(`(${R}.leave(), true)`);
      for (let i = 0; i < 60 && await st() !== "footRun"; i++) { const lv = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /Leave/.test(b.textContent)); if (b) { b.click(); b.click(); } return !!b; })()`); if (!lv) await t.tap(0); await t.frames(4); }
    });

    await step("🪝 the family for other features (ctx.careers.family)", async () => {
      const F = `ctx.careers.family`;
      await t.until(`!!__lulu3d.ctx.careers.debug.mafia.MF.front`, "the family's front", 15000);
      await g(`(() => { const s = ${D}.S(); delete s.n.famTalked; delete s.n.famNoticed; delete s.tries.famOffer; ${D}.quit("mafia"); return true; })()`);
      const fr = await g(`${M}.MF.front`);
      const a = await g(`({ m: ${F}.member(), on: ${F}.turf("midwood", ${fr.x} + 20, ${fr.z}), off: ${F}.turf("midwood", ${fr.x} + 900, ${fr.z}), lw: ${F}.turf("lakewood", 0, 0), tr: ${F}.tribute(200, "midwood", ${fr.x}, ${fr.z}), fe: ${F}.fence(100), of: ${F}.offer(), pa: ${F}.partner() })`);
      t.check("🗺️ turf: the herring shop's block is the family's (a stranger owes 15%), not across town or in Lakewood", !a.m && a.on && a.on.cut === 0.15 && !a.off && !a.lw, JSON.stringify(a));
      t.check("🐟 tribute on 200 there = 30, with a person's line; the fence pays 70 on 100; no Capo's offer for a stranger", a.tr && a.tr.owe === 30 && /share/.test(a.tr.line) && a.fe && a.fe.back === 70 && a.of === null, JSON.stringify(a));
      t.check("🏢 partner(): who they are, for a company", a.pa && a.pa.boss === "Don Zalman" && a.pa.charge === "RACKETEERING (CARTOON)" && a.pa.member === false);
      const h0 = await g(`ctx.underworld && ctx.underworld.heat ? ctx.underworld.heat() : 0`);
      await g(`(L3.emit("rob:job", { place: "a shop", town: "midwood", x: ${fr.x} + 10, z: ${fr.z}, way: "sneak", take: 50 }), true)`);
      t.check("👀 a freelancer's robbery on the block (rob:job): the family noticed", await g(`${D}.S().n.famNoticed === 1`));
      await g(`(() => { ${D}.hire("mafia"); ${D}.S().roles.mafia.rank = 3; return true; })()`);
      const b = await g(`({ cut: ${F}.turf("midwood", ${fr.x}, ${fr.z}).cut, fe: ${F}.fence(100).back, of: ${F}.offer() })`);
      t.check("🕴️ a member: no tribute on her own block, the family rate at the fence (80), the Capo's offer today", b.cut === 0 && b.fe === 80 && b.of && ["tip", "driver", "crew"].includes(b.of.kind), JSON.stringify(b));
      await g(`${F}.took(${JSON.stringify(b.of ? b.of.kind : "tip")})`);
      // (ci/limits: no one-a-day — a second job today is offered, with Aunt Frumie's warning, and taking it heats the street)
      const o2 = await g(`${F}.offer()`), hh0 = await g(`(() => { const u = ctx.underworld; return !u ? 0 : typeof u.heat === "function" ? u.heat() : +u.heat || 0; })()`);
      await g(`${F}.took(${JSON.stringify(o2 ? o2.kind : "tip")})`);
      const hh1 = await g(`(() => { const u = ctx.underworld; return !u ? 0 : typeof u.heat === "function" ? u.heat() : +u.heat || 0; })()`);
      t.check("📅 …a second offer today: Aunt Frumie says it's hot, and taking it adds heat", o2 && o2.again === 1 && /AGAIN/.test(o2.line) && hh1 > hh0, JSON.stringify({ o2, hh0, hh1 }));
      await g(`(() => { ${D}.S().n.famTalked = 1; return true; })()`);
      t.check("🗣️ after she talked: no fence for her", await g(`${F}.fence(100) === null`));
      await g(`(() => { const s = ${D}.S(); delete s.n.famTalked; delete s.tries.famOffer; return true; })()`);
    });

    await step("👥 the Capo's crew", async () => {
      await onFoot();
      await g(`(() => { if (!${C}.has("mafia")) ${D}.hire("mafia"); const rec = ${D}.S().roles.mafia; rec.rank = 2; ${D}.ledger().by = {}; ${D}.end("walked"); return ${D}.start("mafia", 55); })()`);
      await t.frames(20);
      t.check("👥 a Soldier works alone", await g(`${FM}.FAM.crew.length`) === 0);
      await g(`(${D}.S().roles.mafia.rank = 3, true)`);
      const built = await t.until(`__lulu3d.ctx.careers.debug.family.FAM.crew.length === 2`, "the crew", 10000);
      t.check("👥 a Capo's round: two of the boys at her back", built);
      await t.frames(40);
      const d = await g(`(() => { const p = ctx.foot.pos; return ${FM}.FAM.crew.map(m => Math.hypot(m.p.obj.position.x - p.x, m.p.obj.position.z - p.z)); })()`);
      t.check("👥 …a step behind her", d.every(x => x < 3.5), JSON.stringify(d));
      await shots("crew");
      await g(`(${D}.end("walked"), true)`);
      await t.frames(10);
      t.check("👥 off the round: gone", await g(`${FM}.FAM.crew.length`) === 0);
    });
  },
};
