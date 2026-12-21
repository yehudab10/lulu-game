// 🧳 THE SUITCASE TRADE, slice 1, played (features/trade — ci/trade, roadmap 79 A), on a phone (touch, upright + sideways):
//   • Jerusalem's shuk: 📦 Kilo & Sons' stall at the end of the lane, its ✋ TRADE → the menu (rule 13): a Shlepper, then
//     goods by the carton — his price climbs as she buys; the coins leave first
//   • Ben Gurion's check-in weighs the Shleppers (the fee; "leave them" → behind TKA's counter)
//   • JFK: the customs desk by the arrivals doors; 🟥 declare → duty on what she paid past the allowance → home stock;
//     walking past → held in the cage (duty + storage)
//   • home: Mr. Pinter's own ✋ at Glatt Mahal gets "· 🧳 sell" and a menu; every next one pays less; just talk still works
//   • off: ?trade=0 → no stall menu, no desk; Dina's mode nothing
//   pictures → smoke-shots/3d-trade-*.png (--shots); the looked-at ones copied to 3d/docs/qa/trade-*.png
module.exports = {
  name: "trade",
  fast: false,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,useit,foot,homes,unstuck,interiors,phone,perks,shops,jerusalem,purpose,airport,abroad,market,law,trade&abroad=il&town=jerusalem",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), T = `ctx.trade`, TD = `ctx.trade.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const shots = async (name, settle = 10) => {
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const dlg = () => t.L(`(() => { const d = document.getElementById("dialog"); const opts = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent); return { open: !!(window.__lulu3d.ctx.dialogOpen), text: d ? d.textContent.slice(0, 300) : "", opts }; })()`);
    const toChoice = async (max = 40) => { for (let k = 0; k < max; k++) { const d = await dlg(); if (d.opts.length) return d; await t.frames(6); if ((await dlg()).open && !(await dlg()).opts.length) { await t.tap(0); await t.frames(4); } } return { opts: [] }; };
    // (a TAP on the option button — the touch path)
    const pickOpt = async re => {
      const d = await toChoice(), i = d.opts.findIndex(o => re.test(o));
      if (i < 0) return { ok: false, d };
      const r = await t.L(`(() => { const e = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${i}]; e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
      await t.page.touchscreen.tap(r.x, r.y);
      await t.frames(6);
      return { ok: true, d };
    };
    const tapOut = async () => { for (let k = 0; k < 14 && (await dlg()).open; k++) { await t.tap(0); await t.frames(6); } };
    const put = (street, along, d, h = 0) => g(`(() => { const D = ctx.town.debug, p = D.pt("${street}", ${along}, ${d}), o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + p.x, z = o.z + p.z;
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; if (F.vel) F.vel.set(0, 0, 0); return { x, z }; })()`);
    const inRoom = (id, label, ms = 60000) => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`, label, ms);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "on foot in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.il.IL.force = { day: 2, hour: 11 }, ${TD}.reset(), ${TD}.FORCE.day = 100, true)`);
    await t.frames(80);
    t.check("trade is on", await g(`${T}.on`));

    await step("the shuk: Kilo & Sons", async () => {
      const SK = `ctx.jerusalem.debug.shuk`;
      const L = await g(`${SK}.lane()`);
      await put("Machane Yehuda St", -100, L.front - 1.3, 0); await t.frames(90);
      await shots("trade-a-stall");
      await put("Machane Yehuda St", -100, L.front - 0.8, 0); await t.frames(30);
      const sp = await g(`(() => { const s = ${SK}.SPOTS.shuk_kilo; return s ? { at: !!s.pos(), label: s.label(), short: s.short } : null; })()`);
      t.check(`his ✋ is there: "${sp && sp.label}" (${sp && sp.short})`, !!sp && sp.at && /KILO & SONS/.test(sp.label) && sp.short === "TRADE");
      await g(`(${SK}.SPOTS.shuk_kilo.act(), true)`);
      const d0 = await toChoice();
      t.check(`no bag yet: he offers the Shlepper first (${d0.opts.join(" | ")})`, d0.opts.length === 2 && /Shlepper/.test(d0.opts[0]));
      const c0 = await g(`ctx.wallet ? ctx.wallet.coins : 0`);
      await pickOpt(/Shlepper/);
      const d1 = await toChoice();
      t.check(`a bag → the goods by the carton (${d1.opts.length} rows)`, d1.opts.length === 8 && d1.opts.some(o => /Kesef candy dish/.test(o)));
      await shots("trade-b-menu");
      const p1 = await g(`${T}.stallPrice("silver")`);
      await pickOpt(/Kesef/);
      const p2 = await g(`${T}.stallPrice("silver")`);
      t.check(`his price climbs as she clears him (${p1} → ${p2})`, p2 > p1);
      await pickOpt(/Kesef/); await pickOpt(/halva/);
      await pickOpt(/That's all/); await tapOut();
      const s = await g(`({ n: ${TD}.S.carry.length, kg: ${T}.kgCarry(), where: ${TD}.S.where, bags: ${TD}.S.bags })`);
      t.check(`three cartons in her Shlepper, with her in Israel (${JSON.stringify(s)})`, s.n === 3 && s.kg === 6 && s.where === "il" && s.bags === 1);
    });

    await step("Ben Gurion: the check-in weighs them", async () => {
      const io = r => `({ disposed: false, choose: async () => ${r}, say: async () => {} })`;
      const fee = await g(`(async () => { const c = ctx.wallet ? ctx.wallet.coins : 0; await ${T}.checkin(${io(1)}, { dir: "back", sp: { who: "Shira" } }); return ${TD}.S.where; })()`);
      t.check(`"leave them" → they wait behind TKA's counter (${fee})`, fee === "desk");
      await g(`(${TD}.S.where = "il", true)`);
      const w = await g(`(async () => { await ${T}.checkin(${io(0)}, { dir: "back", sp: { who: "Shira" } }); return ${TD}.S.where; })()`);
      t.check(`pay → checked, in the hold (${w})`, w === "hold");
    });

    await step("JFK: customs", async () => {
      await g(`(ctx.abroad.debug.setRegion("us"), ${TD}.FORCE.rolls = [0.99, 0.99, 0.99], ctx.abroad.debug.JFK.landAtJfk(), true)`);
      if (!await inRoom("terminal", "landed at JFK", 90000)) return;
      await t.frames(60);
      const h = await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "tradeCustoms"); return h ? { x: h.x, z: h.z, label: typeof h.label === "function" ? h.label() : h.label, where: ${TD}.S.where } : null; })()`);
      t.check(`the customs desk by the arrivals doors (${JSON.stringify(h)})`, !!h && /Customs/.test(h.label) && h.where === "arrive");
      if (!h) return;
      await g(`(() => { const r = __interiors.room; r.lulu.obj.position.set(${h.x} + 0.3, 0, ${h.z} - 0.4); r.lulu.obj.rotation.y = 0; return true; })()`);
      await t.frames(40);
      await shots("trade-c-customs");
      const c0 = await g(`ctx.wallet ? ctx.wallet.coins : -1`);
      await g(`(__interiors.room.hots.find(x => x.id === "tradeCustoms").action(__interiors.room), true)`);
      const d = await toChoice();
      t.check(`"anything to declare?" — 🟥 declare + not now (${d.opts.join(" | ")})`, d.opts.length === 2 && /Declare/.test(d.opts[0]));
      await shots("trade-d-declare");
      const duty = await g(`${TD}.R.duty({ allowance: 300, rate: 0.15 }, ${TD}.R.paid(${TD}.S.carry))`);
      await pickOpt(/Declare/); await tapOut();
      const s = await g(`({ home: ${TD}.S.home.length, where: ${TD}.S.where })`);
      t.check(`declared: ${duty} in duty, the goods are home (${JSON.stringify(s)})`, s.home === 3 && s.where === "");
    });

    await step("home: Mr. Pinter + the Grill", async () => {
      const a = await g(`${T}.offer("faivel", "silver")`);
      const got = await g(`${T}.sell("faivel", "silver", 1)`), b = await g(`${T}.offer("faivel", "silver")`);
      t.check(`Faivel pays ${got} for a dish, then less for the next (${b})`, got === a && b < a && got > 300);
      await g(`(${TD}.FORCE.day = 103, true)`);
      const c = await g(`${T}.offer("faivel", "silver")`);
      t.check(`…he remembers the flood, then forgets (${b} → ${c} three played days later)`, c > b);
      t.check("a buyer who doesn't want it pays nothing", await g(`${T}.offer("pinter", "silver") === 0 && ${T}.sell("pinter", "silver", 1) === 0`));
      // Glatt Mahal: Mr. Pinter's own ✋ gets a menu
      await g(`(__interiors.room && __interiors.room.leave && __interiors.room.leave(), true)`);
      await t.frames(60);
      await g(`(L3.setState("playing"), true)`); await t.frames(3);
      await g(`(ctx.town.load("lakewood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 90000);
      await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active`, "into Lakewood", 15000);
      await t.frames(20);
      await g(`(ctx.interiors.marketStore ? ctx.interiors.marketStore.enter({ exit: () => {}, door: "market", from: "foot" }) : ctx.market.enter(), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && /market|glatt/i.test(__interiors.room.def.id)`, "in Glatt Mahal", 60000)) return;
      await t.frames(40);
      const h = await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "manager"); return h ? { x: h.x, z: h.z, label: typeof h.label === "function" ? h.label() : h.label } : null; })()`);
      t.check(`Mr. Pinter's ✋ says she can sell (${h && h.label})`, !!h && /🧳 sell/.test(h.label));
      if (!h) return;
      await g(`(() => { const r = __interiors.room; r.lulu.obj.position.set(${h.x}, 0, ${h.z} + 0.5); r.lulu.obj.rotation.y = Math.PI; return true; })()`);
      await t.frames(30);
      await g(`(__interiors.room.hots.find(x => x.id === "manager").action(__interiors.room), true)`);
      const d = await toChoice();
      t.check(`his menu: the halva to sell, the cases to take to Israel, just talk, not now (${d.opts.join(" | ")})`, d.opts.length === 6 && /halva/.test(d.opts[0]) && /To take: Frosted Shmakes/.test(d.opts[1]) && /Just talk/.test(d.opts[4]));
      await shots("trade-e-pinter");
      const c0 = await g(`ctx.wallet ? ctx.wallet.coins : 0`);
      await pickOpt(/halva/);
      await pickOpt(/To take: Frosted/); await pickOpt(/Not now/); await tapOut();
      t.check("sold: the halva's gone from her stock", await g(`${T}.haveOf("halva") === 0`));
      const pk = await g(`({ n: ${TD}.S.carry.filter(u => u.g === "cereal").length, where: ${TD}.S.where })`);
      t.check(`slice 2: a case of Frosted Shmakes packed in her Shlepper at home (${JSON.stringify(pk)})`, pk.n === 1 && pk.where === "");
    });

    await step("slice 2: home → Israel + orders with names", async () => {
      const io = r => `({ disposed: false, choose: async () => ${r}, say: async () => {} })`;
      const w = await g(`(async () => { await ${T}.checkin(${io(0)}, { dir: "out", sp: { who: "Shira" } }); return ${TD}.S.where + ":" + ${TD}.S.dir; })()`);
      t.check(`JFK's check-in weighs it on the way out (${w})`, w === "hold:out");
      const m = await g(`(async () => { await ${T}.mekhes(${io(0)}, { at: "tlv", sp: {} }); return { where: ${TD}.S.where, n: ${T}.carryOf("cereal") }; })()`);
      t.check(`Ben Gurion's customs, after the stamp → with her in Israel (${JSON.stringify(m)})`, m.where === "il" && m.n === 1);
      await g(`(${TD}.FORCE.day = 104, ${T}.today(), ${TD}.FORCE.day = 105, ${T}.today(), true)`);
      const os = await g(`${T}.orders`);
      t.check(`people ask: an order with a name on it each played day (${os.map(o => o.who + ":" + o.good).join(", ")})`, os.length >= 2);
      await g(`(${TD}.S.orders = [{ k: 1, left: 3, due: ${TD}.S.played + 4 }], true)`);
      const cold = await g(`${TD}.R.unitPrice(${T}.BUYERS.shmulik.wants.cereal, 0, ${T}.BUYERS.shmulik.depth, 1)`), warm = await g(`${T}.offer("shmulik", "cereal")`);
      t.check(`Cousin Yitzi's order pays over the cold price (${cold} → ${warm})`, warm > cold);
      const got = await g(`${T}.sell("shmulik", "cereal", 1)`);
      t.check(`Shmulik takes it out of her Shlepper in Israel (${got}; order left ${await g(`${TD}.S.orders[0].left`)})`, got === warm && await g(`${T}.carryOf("cereal") === 0 && ${TD}.S.orders[0].left === 2`));
    });

    await step("off: the switch", async () => {
      await g(`(${TD}.on(false), true)`);
      t.check("off → nothing to sell, no menu", await g(`!${T}.on && ${T}.sell("faivel", "silver", 1) === 0`));
      await g(`(${TD}.on(true), true)`);
    });
  },
};
