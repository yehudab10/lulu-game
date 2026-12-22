// 🧭 PURPOSE, stage 3c part 2c — THE IMPORTED SHELF (features/purpose/imported.js): the spare packs on her shelf at home go
// in a tote to HER OWN shop's IMPORTED stand, by hand; neighbours come in for them. Checks: the cost part is what she paid
// (never more), profit only through playershops' orders ledger (the same 450-a-day cap) — full ledger = the packs wait,
// zero further profit — sales while she's out settle against today's room only, coins never go down. With --shots: the
// pictures (the stand stocked, her placing a pack, a neighbour buying), upright and sideways.
module.exports = {
  name: "purpose3shop",
  fast: "real",     // (real time, few draws: core/testclock.js › REAL)
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&abroad=1&enable=world,foot,day,town,decor,cityhall,places,parking,onegame,exits,homes,playershops,interiors,family,shops,clothes,react,earn,airport,perks,phone,purpose",
  save2d: { totalCoins: 5000 },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const P = "ctx.playershops", OR = "ctx.playershops.orders", IM = "ctx.purpose.debug.IMPORTED", CD = "ctx.purpose.debug.CASE", R = "window.__interiors.room";
    const coins = () => g(`L3.wallet.coins`);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const shots = async (name, settle = 6) => {
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const inRoom = (id, label) => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`, label, 60000);
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); } };
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } return false; };
    const use = id => g(`(() => { const rt = ${R}; rt.use(rt.hots.find(h => h.id === ${JSON.stringify(id)})); return true; })()`);
    const enterShop = async fid => { await g(`(() => { const D = ${P}.debug; return D.enterShop(D.frontById(${JSON.stringify(fid)}), "owner"); })()`); return inRoom("playershop", "inside her shop"); };
    const leaveShop = async () => { await closeAll(); await g(`(${R}.opts.exit(), true)`); await t.until(`__lulu3d.state === "footRun"`, "back on the street", 30000); await t.frames(20); };

    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.id === "midwood"`, "home in Midwood", 90000)) return;
    t.check("stage 3c is on; the orders ledger offers profitRoom + bookProfit", await g(`ctx.purpose.stage(3) === true && typeof ${OR}.profitRoom === "function" && typeof ${OR}.bookProfit === "function"`));
    await g(`(${P}.debug.clear(), ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), true)`);
    await g(`(Object.assign(${OR}.debug.OF.force, { date: "2026-12-03T11:00:00", hour: 11, holy: false, wedding: false, stall: false }), true)`);
    const DAY = await t.L(`import("./js/features/playershops/data.js").then(m => m.ORDERS.dayProfit)`);
    const GOODS = await t.L(`import("./js/features/purpose/data.js").then(m => { const o = {}; for (const [k, v] of Object.entries(m.IL_GOODS)) o[k] = { price: v.price, up: m.IMPORTED.markup(v.price) }; return o; })`);
    // her shelf at home: five packs (she paid for four of them there; the mud's price is unknown)
    await g(`(() => { const S = ${CD}.S, I = ${IM}.I; S.where = "home"; S.items = []; S.home = { il_bomba: 2, il_bombaRed: 1, il_halva: 1, il_mud: 1 };
      I.bag = []; I.shelf = []; I.shop = ""; I.last = 0; I.sold = 0; I.paid = { il_bomba: [9, 9], il_bombaRed: [11], il_halva: [26] }; ${IM}.X.noAuto = true; return true; })()`);

    await step("no shop", async () => {
      await g(`(ctx.interiors.luluHome.warm().then(() => ctx.interiors.luluHome.enter({ exit: () => { L3.setState("footRun", { resume: "interior" }); } })), true)`);
      if (!await inRoom("luluHome", "home")) return;
      await t.frames(60);
      await use("pshelf"); await t.frames(30);
      t.check("no shop of her own: the shelf's ✋ is just a look (nothing to bag)", !(await g(`ctx.dialogOpen`)) && (await g(`${IM}.I.bag.length`)) === 0);
      await g(`(${R}.opts.exit(), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.id === "midwood"`, "back outside", 30000); await t.frames(20);
    });

    const fid = await g(`(${P}.leasable()[0] || {}).id`);
    await g(`(() => { const D = ${P}.debug, f = D.frontById(${JSON.stringify(fid)}); D.open(f, "kugel", { how: "lease", deposit: 0 });
      D.S.shops[f.id].stock = [0, 1].map(() => ({ g: "kugel", n: 6, stars: 2, ing: false, day: D.today() })); return true; })()`);
    t.check("she leases a kugel shop", !!fid && await g(`${P}.mine().length === 1`));

    await step("the tote at home", async () => {
      await g(`(${CD}.C.slow = true, ${IM}.X.slow = true, true)`);
      await g(`(ctx.interiors.luluHome.warm().then(() => ctx.interiors.luluHome.enter({ exit: () => { L3.setState("footRun", { resume: "interior" }); } })), true)`);
      if (!await inRoom("luluHome", "home")) return;
      await t.frames(120);
      await use("pshelf");
      t.check("✋ her shelf: she's asked — the spares to her shop?", await pickOpt(/Bag /));
      await t.until(`__lulu3d.ctx.purpose.debug.IMPORTED.I.bag.length >= 2`, "packs hop into the tote", 30000);
      await shots("ia-home-tote", 1);
      await t.until(`__lulu3d.ctx.purpose.debug.IMPORTED.I.bag.length === 5 && !__lulu3d.ctx.purpose.debug.IMPORTED.X.busy`, "all five bagged", 40000);
      const bag = await g(`${IM}.I.bag.map(x => x.id + ":" + x.paid).sort()`);
      t.check(`each pack keeps what she PAID for it (${bag.join(" ")})`, JSON.stringify(bag) === JSON.stringify(["il_bomba:9", "il_bomba:9", "il_bombaRed:11", "il_halva:26", "il_mud:0"]));
      t.check("…and they're off the shelf at home", (await g(`ctx.purpose.suitcase.homeCount()`)) === 0);
      await closeAll();
      await g(`(${R}.opts.exit(), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.id === "midwood"`, "back outside", 30000); await t.frames(20);
    });

    await step("her shop: by hand", async () => {
      if (!await enterShop(fid)) return;
      await t.frames(260);
      const lab = await g(`(() => { const h = ${R}.hots.find(x => x.id === "pimp"); return h ? (typeof h.label === "function" ? h.label() : h.label) : ""; })()`);
      t.check(`the IMPORTED stand stands on her shop floor — a model (${lab})`, /put out 5/.test(lab) && await g(`!!${R}.data.pimp && ${R}.data.pimp.obj.children.length > 8`), lab);
      await g(`(${CD}.CAM.hold = true, ${IM}.X.holdHand = true, true)`);
      await use("pimp");
      await t.until(`__lulu3d.ctx.purpose.debug.IMPORTED.X.inHand === true && __lulu3d.ctx.purpose.debug.CASE.CAM.w > 0.95`, "a pack in her hands at the stand", 30000);
      await t.frames(20); await shots("ib-shop-placing", 2);
      await g(`(${IM}.X.holdHand = false, true)`);
      await t.until(`__lulu3d.ctx.purpose.debug.IMPORTED.I.shelf.length === 5 && __lulu3d.ctx.purpose.debug.IMPORTED.I.bag.length === 0`, "all five on the stand", 40000);
      t.check("pack by pack onto the stand: five models on it", (await g(`${R}.data.pimp.items.children.length`)) === 5);
      await t.frames(30); await shots("ic-shop-stocked", 2);
      t.check("a friend in the room: the one room bit says it's stocked", await g(`(${R}.def.shareBits(${R}) & 0x1000) === 0x1000`));
      await g(`(${CD}.CAM.hold = false, ${CD}.CAM.on = false, true)`);
      await t.until(`!__lulu3d.ctx.purpose.debug.IMPORTED.X.busy`, "done placing", 20000);
    });

    await step("a neighbour buys", async () => {
      const c0 = await coins(), r0 = await g(`${OR}.profitRoom()`);
      await g(`(${CD}.CAM.hold = true, ${IM}.X.holdBuy = true, window.__imp = null, ${IM}.customer().then(v => { window.__imp = { v }; }), true)`);
      await t.until(`__lulu3d.ctx.purpose.debug.IMPORTED.X.holding === true`, "the pack is in their hands", 40000);
      await t.frames(20); await shots("id-shop-customer", 2);
      t.check("…not sold yet: the coin isn't on the counter", (await coins()) === c0 && (await g(`${IM}.I.shelf.length`)) === 5);
      await g(`(${IM}.X.holdBuy = false, ${CD}.CAM.hold = false, ${CD}.CAM.on = false, true)`);
      await t.until(`!!window.__imp`, "they paid and left", 60000);
      const sale = await g(`${IM}.X.log[${IM}.X.log.length - 1]`);
      const G = GOODS[sale.id], paid = sale.id === "il_mud" ? 0 : G.price;
      t.check(`paid at her counter: ${sale.pay} = what she paid (${paid}) + the markup (${G.up})`, sale.pay === paid + G.up && sale.profit === G.up && (await coins()) - c0 === sale.pay, JSON.stringify(sale));
      t.check("…the markup went through the orders' ledger", r0 - (await g(`${OR}.profitRoom()`)) === G.up && (await g(`${IM}.I.shelf.length`)) === 4);
    });

    await step("the cap", async () => {
      // a sliver of room: the profit that fits, no more
      await g(`(${OR}.bookProfit(${DAY}), ${OR}.debug.st().profit = ${DAY} - 3, true)`);
      let c0 = await coins();
      const it = await g(`${IM}.I.shelf[0]`);
      const p = await g(`${IM}.sell(0)`);
      t.check(`3 coins of room left: a pack sells for what she paid + 3 (${p})`, p === it.paid + 3 && (await coins()) - c0 === p && (await g(`${OR}.profitRoom()`)) === 0);
      // the ledger is full: the packs wait
      c0 = await coins();
      const n0 = await g(`${IM}.I.shelf.length`);
      t.check("the day's ledger is full: a pack WAITS (no sale, no coins)", (await g(`${IM}.sell(0)`)) === 0 && (await coins()) === c0 && (await g(`${IM}.I.shelf.length`)) === n0);
      t.check("…no neighbour comes for one", (await t.L(`__lulu3d.ctx.purpose.debug.IMPORTED.customer()`)) === false && (await coins()) === c0);
      t.check(`…and the ledger never passes the cap (${DAY})`, (await g(`${OR}.debug.st().profit`)) === DAY);
      // while she's out: an hour → two more would have gone — but today's room is 0
      await g(`(${IM}.I.last = Date.now() - 61 * 60000, true)`);
      await leaveShop();
      if (!await enterShop(fid)) return;
      await t.frames(40);
      t.check("an hour out with a full ledger: nothing sold behind her back", (await coins()) === c0 && (await g(`${IM}.I.shelf.length`)) === n0);
      // a new day's room: an hour out → two went (25 real minutes each), inside that day's room
      await g(`(${OR}.debug.st().profit = 0, ${IM}.I.last = Date.now() - 61 * 60000, true)`);
      await leaveShop();
      if (!await enterShop(fid)) return;
      await t.frames(40);
      const log = await g(`${IM}.X.log.slice(-2)`);
      t.check(`room again, an hour out: two went while she was out (+${(await coins()) - c0})`, (await g(`${IM}.I.shelf.length`)) === n0 - 2 && (await coins()) - c0 === log[0].pay + log[1].pay && (await g(`${OR}.debug.st().profit`)) === log[0].profit + log[1].profit, JSON.stringify(log));
      // hammer it: a full stand sold over and over with the ledger filling — profit ≤ the cap, coins never down
      const res = await g(`(() => { const D = ${IM}, I = D.I, st = ${OR}.debug.st(); st.profit = 0; let c = L3.wallet.coins, down = 0, prof = 0, cost = 0, got = 0;
        for (let k = 0; k < 400; k++) { if (!I.shelf.length) I.shelf = ["il_mud", "il_halva", "il_coffee", "il_bomba", "il_shoko", "il_zaatar"].map(id => ({ id, paid: k % 3 ? 7 : 0 })); const it = I.shelf[0], p = D.sell(0); if (p) { got += p; cost += it.paid; } if (L3.wallet.coins < c) down++; c = L3.wallet.coins; }
        return { down, profit: st.profit, got, cost, coins: c }; })()`);
      t.check(`400 sales: the profit stops at the cap (${res.profit} ≤ ${DAY}), everything else is her own cost back (${res.got} = ${res.cost} + ${res.profit}), coins never down`, res.profit === DAY && res.got === res.cost + res.profit && res.down === 0 && res.coins >= 0, JSON.stringify(res));
      await g(`(${IM}.I.shelf = [], ${IM}.I.bag = [], true)`);
      await leaveShop();
    });
  },
};
