// 💼 CAREERS OUT IN THE WORLD, part 3 (ci/careers-world): THE SHMOOZE ON THE STREET —
//   • a sandwich board stands out front of the Midwood Shmooze's newsroom (on the walk, beside the door, its faces along
//     the street): the paper's own headline of the day (seeded by the world's date: the same for everyone)
//   • she files a story → the board shows HER story, "by Lulu"; from Columnist the red COLUMN badge
//   • a week later the paper's own headline is back; it's dropped behind her and in another town; it pays nothing
//   • GLATT MAHAL'S PRODUCE BUYER: Mr. Pinter's ✋ asks a farmer with crates (sell / something else / not now); he buys the
//     food (not the sunflowers) at the day's price × 1.1, through the career cap, the rest stays in her crates
// --shots: the board with the paper's headline and with her column.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react,market,farm,shops";
module.exports = {
  name: "careersworld3",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const D = `ctx.careers.debug`, NB = `ctx.careers.debug.newsboard`;
    const shots = async name => {
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(${D}.K.quiet = true, true)`);
    if (await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); }
    const led0 = await g(`${D}.ledger().coins`);
    const look = async () => {
      // (the town's camera on foot looks out across the street: she stands between the shop and the board)
      await g(`(() => { const s = ${NB}.spot(), F = ctx.foot.debug.F; F.pos.set(s.x - s.nx * 2.4 - s.ux * 0.6, 0.05, s.z - s.nz * 2.4 - s.uz * 0.6); F.phase = "walk"; F.h = Math.atan2(s.nx, s.nz); F.camYaw = F.h; F.lulu.obj.rotation.y = F.h; return true; })()`);
      await t.frames(30);
    };

    await step("the paper's own headline", async () => {
      if (!await t.until(`!!__lulu3d.ctx.careers.debug.newsboard.spot()`, "the newsroom's front is claimed", 20000)) return;
      const sp = await g(`${NB}.spot()`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${sp.x} + 20, 0.05, ${sp.z}); F.phase = "walk"; return true; })()`);
      const built = await t.until(`!!__lulu3d.ctx.careers.debug.newsboard.NB.obj`, "the board is out", 10000);
      t.check("📰 the Shmooze's board stands out front of the newsroom", built);
      const pg = await g(`${NB}.page()`);
      t.check("📰 …with the paper's headline of the day", (await g(`${NB}.STOCK`)).includes(pg.head) && /Kvetchman/.test(pg.by), JSON.stringify(pg));
      const lane = await g(`(() => { const n = ctx.world.road.nearest(${sp.x}, ${sp.z}, ctx.car.s, {}); return { d: Math.abs(n.d), park: (n.street && n.street.parkLane && n.street.park) || 4.7 }; })()`);
      t.check("📰 …on the walk, not in the street", lane.d > lane.park + 1.0, JSON.stringify(lane));
      // the claimed front's OWN sign (storefronts › addClaimSign): the town's sign band says the paper's name, kept for the
      // role (not leasable, no FOR LEASE card in its window), and the street's other FOR LEASE fronts still say so
      const fr = await g(`(() => { const L = ctx.storefronts.fronts(), id = ${D}.reporter && ${D}.reporter.FR ? ${D}.reporter.FR.claimed : null;
        const f = L.find(x => x.st && x.st.reserved === "careers:shmooze"); const sf = ctx.storefronts.debug.F.list.find(x => f && x.id === f.id);
        return f && { id: f.id, name: f.name, state: f.state, card: !!(sf && sf.card != null), leasable: ctx.storefronts.leasable().some(x => x.id === f.id),
          others: L.filter(x => x.st && x.st.state === "lease").map(x => x.name).slice(0, 3) }; })()`);
      t.check("🪧 the newsroom's front has its own sign (THE MIDWOOD SHMOOZE), not FOR LEASE", !!fr && fr.name === "THE MIDWOOD SHMOOZE" && fr.state === "claimed", JSON.stringify(fr));
      t.check("🪧 …kept for the paper: not leasable, no FOR LEASE card", !!fr && !fr.leasable && !fr.card, JSON.stringify(fr));
      t.check("🪧 …and the street's unclaimed fronts still say FOR LEASE", !!fr && fr.others.length > 0 && fr.others.every(n => n === "FOR LEASE"), JSON.stringify(fr && fr.others));
      t.check("🪧 …the board stands at that front", !!fr && await g(`(() => { const f = ctx.storefronts.fronts().find(x => x.id === ${JSON.stringify(fr ? fr.id : "")}), s = ${NB}.spot(); return !!f && Math.hypot(f.door.x - s.x, f.door.z - s.z) < 8; })()`));
      await look();
      await shots("board-paper");
    });

    await step("her column", async () => {
      await g(`(() => { ${D}.hire("reporter"); ${D}.S().roles.reporter.rank = 3; ${D}.reporter.file("Bubbe's kugel wins Midwood's heart"); return true; })()`);
      await t.frames(30);
      const pg = await g(`${NB}.page()`);
      t.check("🗞️ she filed a story: the board shows it, by Lulu", /BUBBE'S KUGEL/.test(pg.head) && pg.by === "by Lulu", JSON.stringify(pg));
      t.check("🗞️ …a Columnist's: the COLUMN badge", pg.column === true);
      t.check("🗞️ …and the board was drawn again", await g(`${NB}.NB.key.includes("KUGEL")`));
      await look();
      await shots("board-column");
      await g(`(${D}.K.clock = Date.now() + 8 * 864e5, true)`);
      await t.frames(30);
      t.check("🗓️ a week later the paper's own headline is back", /Kvetchman/.test((await g(`${NB}.page()`)).by));
      await g(`(${D}.K.clock = null, true)`);
    });

    await step("Glatt Mahal's produce buyer", async () => {
      await g(`(() => { ${D}.hire("farmer"); const s = ${D}.S(); if (!s.farm) s.farm = ${D}.farm.FM.cleanFarm({}); s.farm.crates = { cucumber: 4, sunflower: 2 }; ${D}.ledger().coins = 0; return true; })()`);
      t.check("🥒 Mr. Pinter wants the cucumbers, not the sunflowers", JSON.stringify(await g(`${D}.buyer.wanted()`)) === JSON.stringify({ cucumber: 4 }));
      const want = await g(`${D}.buyer.offer()`);
      const sp = await g(`(() => { const s = ctx.town.spot("market"); return s && { x: s.x, z: s.z, nx: s.nx || 0, nz: s.nz || 0 }; })()`);
      if (!sp) { t.check("Midwood has a Glatt Mahal", false); return; }
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${sp.x} + ${sp.nx} * 1.5, 0.05, ${sp.z} + ${sp.nz} * 1.5); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      if (!await g(`!!ctx.market.enter()`)) { t.check("into Glatt Mahal (open today)", false); return; }
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "marketStore"`, "inside Glatt Mahal", 60000)) return;
      await t.frames(30);
      t.check("🛒 his ✋ says he buys crates", /buys your crates/.test(await g(`(() => { const h = window.__interiors.room.hots.find(x => x.id === "manager"); return typeof h.label === "function" ? h.label() : h.label; })()`)));
      // (she walks up to him: a step in front of him, the room's camera behind her)
      await g(`(() => { const rt = window.__interiors.room, m = rt.byId.manager, o = m.p.obj.position, L = rt.lulu.obj.position; L.x = o.x; L.z = o.z + 1.7; rt.lulu.obj.rotation.y = Math.PI; return true; })()`);
      await t.frames(30);
      await g(`(() => { const rt = window.__interiors.room, h = rt.hots.find(x => x.id === "manager"); rt.use(h); return true; })()`);
      let o = [];
      for (let i = 0; i < 80 && !o.length; i++) { await t.frames(3); o = await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`); }
      t.check("🛒 he ASKS: sell / something else / not now", o.length === 3 && /Sell him your crates/.test(o[0]) && /Something else/.test(o[1]), JSON.stringify(o));
      await shots("buyer-ask");
      const k = o.findIndex(x => /Sell him/.test(x));
      await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${Math.max(0, k)}].click()`);
      await t.frames(40);
      const after = await g(`({ crates: ${D}.S().farm.crates, led: ${D}.ledger().coins })`);
      t.check("🥒 sold: the cucumbers gone, the sunflowers still in her crates", !after.crates.cucumber && after.crates.sunflower === 2, JSON.stringify(after));
      t.check("💰 paid inside the career cap: his offer", after.led > 0 && after.led === want, JSON.stringify({ want, after }));
      await shots("buyer-sold");
      for (let k2 = 0; k2 < 20 && await g(`ctx.dialogOpen`); k2++) { await t.tap(0); await t.frames(3); }
      await g(`(window.__interiors.room.leave(), true)`);
      for (let i = 0; i < 120 && await g(`ctx.state`) !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(5); }
      // the cap: a full payroll pays nothing more, the crates stay
      await g(`(() => { const s = ${D}.S(); s.farm.crates = { potato: 3 }; ${D}.ledger().coins = 500; return true; })()`);
      const r = await g(`${D}.buyer.sellTo()`);
      t.check("🧾 payroll closed (500 today): nothing sold, the potatoes stay", r.units === 0 && (await g(`${D}.S().farm.crates.potato`)) === 3, JSON.stringify(r));
      await g(`(${D}.ledger().coins = 0, true)`);
    });

    await step("dropped behind her", async () => {
      await g(`(() => { const s = ${NB}.spot(), F = ctx.foot.debug.F; F.pos.set(s.x + 200, 0.05, s.z); return true; })()`);
      await t.frames(40);
      t.check("🚶 far down the street the board is dropped", await g(`!${NB}.NB.obj`));
      
    });
  },
};
