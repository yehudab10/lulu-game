// 🧭 PURPOSE, stage 1 (features/purpose, ci/purpose; the owner 2026-12-07: "a player doesn't have much reason to say go
// shopping … or to fly to israel"; plan: 3d/docs/next/ci-purpose.md) — WHAT SHE OWNS DOES SOMETHING:
//   • 👗 the look: every piece has dressy points + a style; levels (everyday · dressed up · dressed like money), a casual
//     piece spoils it, "of the town" looks; the shop card's tag; the look said after a change
//   • 🥸 a change of clothes while the cops know her face → a new face (law's changeLook); a cop right behind her when she
//     walked in → no; the same clothes back on → nothing; once a visit
//   • 💬 a passer-by now and then reads it (homes' crowd hook) — words only · 🏎️ Sal opens under the sticker for money
//   • 🚗 seats + trunk per car (the cards' line)
//   • 🛒 groceries at Glatt Mahal: no home → not sold; hands vs a trunk; −price, never below 0 · 🍳 the stove in HER home →
//     🍲 Home cooked (a knock forgiven once, hearts come back ≤ 3), still full → nothing used
//   • nothing here PAYS a coin; the switch off → no line on any card
const W = require("../lib/qawatch.js");
module.exports = {
  name: "purpose1",
  viewport: process.env.P1_LAND ? { width: 844, height: 390 } : { width: 390, height: 844 },
  query: "&enable=world,foot,town,interiors,realestate,decor,law,houseitems,cars,garage,phone,homes,perks,market,seasons,clothes,connect,dealers,shops,atmos,playershops,purpose,jewels",
  save2d: { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const R = `__interiors.room`;
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const dialog = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const talk = async (code, label, pickRe = null, max = 80) => {
      for (let i = 0; i < max; i++) {
        if (await g(code)) return true;
        const o = await opts();
        if (o.length) {
          const k = pickRe ? o.findIndex(x => pickRe.test(x)) : -1;
          await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k >= 0 ? k : o.length - 1}].click()`);
          await t.frames(3); continue;
        }
        await t.tap(0); await t.frames(3);
      }
      t.check(label, false, "never reached: " + code + " · " + (await dialog()).slice(0, 140));
      return false;
    };
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { const o = await opts(); if (o.length) await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).pop().click()`); else await t.tap(0); await t.frames(3); } };
    const use = id => t.L(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`);
    // (for the pictures: stand her 0.55 m in front of a ✋, facing it (back: from the room, toward the back wall), so its prompt + prop are in the shot)
    const near = (id, back = false) => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; const P = rt.lulu.obj.position, dx = ${back} ? 0 : P.x - h.x, dz = ${back} ? 1 : P.z - h.z, d = Math.hypot(dx, dz) || 1; P.set(h.x + dx / d * 0.55, 0, h.z + dz / d * 0.55); rt.vel && rt.vel.set(0, 0, 0); const yaw = Math.atan2(h.x - P.x, h.z - P.z); rt.lulu.obj.rotation.y = yaw; rt.yaw = yaw; if (ctx.cam.free) { ctx.cam.free.yaw = yaw; ctx.cam.free.release && ctx.cam.free.release(); } return true; })()`);
    const label = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(h => h.id === ${JSON.stringify(id)}); return h ? (typeof h.label === "function" ? h.label(rt) : h.label) : null; })()`);
    const P = `ctx.purpose`;
    const look = o => g(`${P}.look(${JSON.stringify(o)})`);
    await W.install(t);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__coin = []; m.on("coin", e => __coin.push(e)); window.__pev = []; for (const e of ["purpose:disguise", "purpose:cooked", "purpose:groceries", "law:look"]) m.on(e, d => __pev.push(e)); return true; })`);

    t.check("🧭 ctx.purpose is up, stage 1 on in this test (&enable=purpose)", await g(`!!${P} && ${P}.on === true`));

    // ════ 👗 the look (pure) ════
    await step("look", async () => {
      const plain = await look({ top: "lulu_top", skirt: "lulu_skirt", tights: "lulu_tights", shoes: "lulu_shoes" });
      t.check(`her own clothes = Everyday, plain (${plain.level.id} · ${plain.pts})`, plain.level.id === "everyday" && plain.pts === 0 && plain.style === "plain");
      const yesh = { top: "lk_blouse", skirt: "lk_navy", tights: "lk_tights", shoes: "lk_shoes", acc: "lk_pearls" };
      const y = await look(yesh);
      t.check(`Simcha's blouse + navy + tights + shoes + pearls = Dressed up, Lakewood classic (${y.pts} · ${y.level.id} · ${y.style})`, y.level.id === "simcha" && y.pts === 6 && y.style === "yeshivish");
      const ys = await look(Object.assign({}, yesh, { outer: "lk_robe" }));
      t.check(`…a housecoat on top spoils it (casual): ${ys.level.id}`, ys.level.id === "everyday" && ys.kill === true);
      const lux = await look({ top: "jfk_silk", skirt: "jfk_midi", shoes: "jfk_slippers", tights: "lk_tights" });
      t.check(`three Maison de Gelt pieces = Dressed like money (${lux.pts} · ${lux.lux})`, lux.level.id === "luxury");
      const one = await look({ top: "jfk_silk", skirt: "lk_navy", tights: "lk_tights", shoes: "lk_shoes", acc: "lk_pearls", outer: "lk_coat" });
      t.check(`…one Maison piece + a dressy rest = only Dressed up (${one.pts} · lux ${one.lux} · ${one.level.id})`, one.level.id === "simcha");
      const luxO = JSON.stringify({ top: "jfk_silk", skirt: "jfk_midi", shoes: "jfk_slippers", tights: "lk_tights" });
      t.check("dressed(): a higher level counts for a lower code", await g(`${P}.dressed("simcha", ${luxO}) && ${P}.dressed("luxury", ${luxO}) && !${P}.dressed("luxury", ${JSON.stringify(yesh)}) && ${P}.dressed("everyday", {})`));
      t.check("the town's own look: 2 Simcha's pieces in Lakewood = local, in Midwood = the other town's",
        await g(`${P}.townLook("lakewood", { top: "lk_blouse", skirt: "lk_navy" }) === "local" && ${P}.townLook("midwood", { top: "lk_blouse", skirt: "lk_navy" }) === "other" && ${P}.townLook("lakewood", { top: "lk_blouse" }) === ""`));
      const tag = await g(`${P}.pieceTag("lk_pearls")`);
      t.check(`the clothes card's tag: "${tag}"`, /Dressy ★★ · Lakewood classic/.test(tag));
      t.check(`…a casual piece says so: "${await g(`${P}.pieceTag("mw_sneakers")`)}"`, /casual/.test(await g(`${P}.pieceTag("mw_sneakers")`)));
      t.check("every piece in the game reads as a look (points 0–3, a style)", await g(`ctx.clothes.pieces.every(p => { const l = ${P}.debug.LOOK.pieceLook(p.id); return l.p >= 0 && l.p <= 3 && !!l.style; })`));
    });

    // ════ 🚗 seats + trunk ════
    await step("cars", async () => {
      const rows = await t.L(`import("./js/car.js").then(m => { const S = m.SKINS, ks = Object.keys(S); const maz = ks.find(k => S[k].marque === "mazelati"), tsl = ks.find(k => S[k].marque === "tushla"); const P = __lulu3d.ctx.purpose; return { pink: P.carry("pink"), maz: maz && P.carry(maz), tsl: tsl && P.carry(tsl), mazL: maz && P.carLine(maz), gold: P.carry("gold"), van: P.trunkOf("town_minivan") }; })`);
      t.check(`Classic Pink: 4 seats, 2 bags (${JSON.stringify(rows.pink)})`, rows.pink && rows.pink.seats === 4 && rows.pink.trunk === 2);
      t.check(`a Mazelati: 2 seats, 1 bag — "${rows.mazL}"`, rows.maz && rows.maz.seats === 2 && rows.maz.trunk === 1 && /Seats 2 · Trunk 1 grocery bag$/.test(rows.mazL || ""));
      t.check(`a Tushla: 5 seats, 2 bags (${JSON.stringify(rows.tsl)})`, rows.tsl && rows.tsl.seats === 5 && rows.tsl.trunk === 2);
      t.check(`Golden Lux: the big trunk (3) · Ima's minivan 4`, rows.gold && rows.gold.trunk === 3 && rows.van === 4);
    });

    // ════ 🥸 the disguise ════
    await step("disguise", async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return;
      await g(`(ctx.traffic.clear(), true)`);
      for (const id of ["lk_blouse", "lk_navy", "lk_tights", "lk_shoes", "lk_pearls", "jfk_silk", "jfk_midi", "jfk_slippers"]) await g(`ctx.clothes.give(${JSON.stringify(id)})`);
      const enter = () => t.L(`import("./js/core/ctx.js").then(m => (m.emit("interior:enter", { id: "testRoom" }), true))`);
      // (1) wanted, nobody close → a new face
      await g(`(ctx.clothes.wear({}, "closet"), ctx.law.addWarrant(["JAYWALKING"]), true)`);
      t.check("(she's wanted)", (await g(`ctx.law.wanted`)) > 0);
      await enter();
      await g(`(ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_navy" }, "closet"), true)`);
      await t.frames(5);
      t.check("🥸 a change of clothes, unseen → the cops don't know her (law's changeLook)", (await g(`ctx.law.wanted`)) === 0 && (await t.L(`__pev.filter(e => e === "purpose:disguise").length`)) === 1);
      // (2) the same once more in the same visit → nothing new
      await g(`(ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_black" }, "closet"), true)`);
      t.check("…once a visit (a second change: no second disguise)", (await t.L(`__pev.filter(e => e === "purpose:disguise").length`)) === 1);
      // (3) a cop right behind her when she went in → no (a new warrant: law forgets the low-key face)
      await g(`(ctx.law.addWarrant(["LOITERING"]), true)`);
      const w2 = await g(`ctx.law.wanted`);
      if (w2 > 0) {
        await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true }), true)`);
        await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
        await g(`(ctx.foot.debug.startChase({ x: ctx.foot.pos.x + 3, z: ctx.foot.pos.z }), ctx.foot.debug.F.chase && (ctx.foot.debug.F.chase.dist = 2.5), true)`);
        await enter();
        await g(`(ctx.clothes.wear({ top: "jfk_silk", skirt: "jfk_midi" }, "closet"), true)`);
        await t.frames(5);
        t.check("🚓 a cop right behind her when she went in → changing her top fools nobody", (await g(`ctx.law.wanted`)) > 0 && (await t.L(`__pev.filter(e => e === "purpose:disguise").length`)) === 1);
        await g(`(ctx.foot.debug.F.chase && (ctx.foot.debug.F.chase.giveUp = 0.01), true)`); await t.frames(5);
        // (4) the same clothes back on → nothing changed
        await enter();
        await g(`(ctx.clothes.wear(ctx.clothes.current(), "closet"), true)`);
        t.check("…the same clothes back on: nothing changed, still wanted", (await g(`ctx.law.wanted`)) > 0);
        // (4b) 💎 …with jewelry on, too; one ring put on or taken off is no new look; the Bureau's van sees her clothes, not her rings
        await g(`(ctx.jewels.give("r1"), ctx.jewels.give("n1"), ctx.jewels.putOn("n1"), true)`); await enter(); const k0 = await g(`${P}.lookKey()`);
        await g(`(ctx.clothes.wear(ctx.clothes.current(), "closet"), true)`); t.check("💎 the same clothes back on, a necklace on: still wanted", (await g(`ctx.law.wanted`)) > 0);
        await g(`(ctx.jewels.putOn("r1"), ctx.jewels.takeOff("n"), ctx.clothes.wear(ctx.clothes.current(), "closet"), true)`); t.check("…one ring on, a necklace off: still no new look, for the cops and for the van", (await g(`ctx.law.wanted`)) > 0 && k0 === await g(`${P}.lookKey()`));
        // (4c) a tiara gives her away whatever she changes into; off with it, change again: then it works
        await g(`(ctx.jewels.give("h4"), ctx.jewels.putOn("h4"), true)`); await enter(); await g(`(ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_navy" }, "closet"), true)`); t.check("…under a tiara a new outfit fools nobody", (await g(`ctx.law.wanted`)) > 0);
        await g(`(ctx.jewels.takeOff("h"), ctx.jewels.takeOff("r"), ctx.clothes.wear({ top: "jfk_silk", skirt: "lk_navy" }, "closet"), true)`); t.check("…without it, it does", (await g(`ctx.law.wanted`)) === 0, String(await g(`ctx.law.wanted`)));
      } else t.check("(a second warrant made her wanted again)", false, String(w2));
      await g(`(ctx.law.clearHeat(""), ctx.clothes.wear({}, "closet"), true)`);
      // (5) no warrant, but the phone store's Bureau has its van down her block (roadmap 59 (c)) → purpose:disguise "bureau",
      //     the law untouched (a stand-in for ctx.phonestore.bureau when the phone store isn't on this page)
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.debug.F.chase = null, true)`); }
      await g(`(() => { window.__ps = ctx.phonestore; ctx.phonestore = Object.assign(Object.create(ctx.phonestore || null), { bureau: () => ({ step: 2 }) }); return true; })()`);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__how = []; m.on("purpose:disguise", e => __how.push(e.how)); return true; })`);
      await enter();
      await g(`(ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_navy" }, "closet"), true)`);
      await t.frames(5);
      t.check(`🚐 the Bureau's van out, no warrant: a change unseen says purpose:disguise "bureau" (${await t.L(`__how.join()`)})`, (await t.L(`__how.join()`)) === "bureau" && (await g(`ctx.law.wanted`)) === 0);
      await g(`(() => { ctx.phonestore = window.__ps; return true; })()`);
      await enter();
      await g(`(ctx.clothes.wear({}, "closet"), true)`);
      t.check("…no van, no warrant: a change of clothes is just a change of clothes", (await t.L(`__how.join()`)) === "bureau");
    });

    // ════ 💬 people read it + 🏎️ Sal ════
    await step("people", async () => {
      await g(`(ctx.town.load("lakewood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000);
      await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
      await t.until(`__lulu3d.ctx.town.active`, "in Lakewood", 30000);
      const say = () => t.L(`import("./js/features/homes/crowd.js").then(m => { const H = __lulu3d.ctx.purpose.debug.HI; H.t = -1e9; H.p = 1; return m.HOOKS.sayHi ? m.HOOKS.sayHi({ type: "man" }, "lakewood") : "NOHOOK"; })`);
      await g(`(ctx.clothes.wear({}, "closet"), true)`);
      t.check("everyday clothes: the passer-by says their own line (the hook gives none)", (await say()) === null);
      await g(`(ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_navy" }, "closet"), true)`);
      const loc = await say();
      t.check(`Lakewood classic in Lakewood: "${loc}"`, typeof loc === "string" && /Bais Yaakov|aidel|Rosenbaum/.test(loc));
      await g(`(ctx.clothes.wear({ top: "jfk_silk", skirt: "jfk_midi", shoes: "jfk_slippers" }, "closet"), true)`);
      const mon = await say();
      t.check(`dressed like money: "${mon}"`, typeof mon === "string" && /Maison|coat/.test(mon));
      const gap = await t.L(`import("./js/features/homes/crowd.js").then(m => { const H = __lulu3d.ctx.purpose.debug.HI; H.p = 1; return m.HOOKS.sayHi({ type: "man" }, "lakewood"); })`);
      t.check("…not every chat: a gap after one (their own line in between)", gap === null);
      await t.L(`(__lulu3d.ctx.purpose.debug.HI.p = 0.35, true)`);
      const sal = await g(`(() => { const r = ctx.connect.ROWS.find(x => x.id === "purposeSal"); return r ? { where: r.where, yes: !!r.when(ctx.connect.debug.C) } : null; })()`);
      t.check(`🏎️ Sal's row is on connect's list (greet:sal), true dressed like money (${JSON.stringify(sal)})`, !!sal && sal.where === "greet:sal" && sal.yes);
      await g(`(ctx.clothes.wear({ top: "lk_blouse", skirt: "lk_navy" }, "closet"), true)`);
      t.check("…false in Simcha's best", await g(`!ctx.connect.ROWS.find(x => x.id === "purposeSal").when(ctx.connect.debug.C)`));
      await g(`(ctx.clothes.wear({}, "closet"), true)`);
    });

    // ════ 🛒 groceries + 🍳 her kitchen ════
    let home = null;
    await step("kitchen", async () => {
      await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-12-10T12:00"), true))`);    // (a Thursday: the store is open)
      await g(`(ctx.foot.active || ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out on foot", 10000);
      const toStore = async () => {
        await g(`(() => { const s = ctx.town.spot("market"), F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 0.3, 0.05, s.z + s.nz * 0.3); F.phase = "walk"; return true; })()`);
        await t.frames(6);
        await g(`ctx.market.enter()`);
        return t.until(`__lulu3d.state === "interior" && ${R} && ${R}.ready && ${R}.def.id === "marketStore"`, "inside Glatt Mahal", 60000);
      };
      // (a) no home yet → not sold
      if (!await toStore()) return;
      await t.frames(20);
      t.check(`🛒 the groceries ✋ stands in the store: "${await label("purpose:groceries")}"`, /Groceries/.test(await label("purpose:groceries") || ""));
      const c0 = await coins();
      await use("purpose:groceries"); await t.frames(10); await closeAll();
      t.check("…no home of her own: nothing sold, the wallet unchanged", (await coins()) === c0 && (await g(`${P}.meals()`)) === 0);
      await g(`(${R}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out", 20000);
      // a home in Lakewood
      await t.until(`__lulu3d.ctx.realestate.listings().length > 0`, "listings", 30000);
      home = await g(`(() => { for (const r of ctx.realestate.listings()) if (ctx.realestate.debug.buyNow(r.id)) return { id: r.id }; return null; })()`);
      t.check("(she buys a home)", !!home);
      if (!home) return;
      t.check("the realtor's line puts her kitchen first", /kitchen/.test(await g(`ctx.perks.homeLine()`)) && /stash/.test(await g(`ctx.perks.homeLine()`)));
      // (b) groceries: hands or the trunk
      if (!await toStore()) return;
      await near("purpose:groceries"); await t.frames(30);
      t.check("…standing at it, facing it: ITS prompt (not the shelf beside it)", await g(`(${R}.near || {}).id`) === "purpose:groceries", await g(`(${R}.near || {}).id`));
      await t.shot("purpose-groceries");
      const tr = await g(`(() => { const K = ${P}.debug.KITCHEN; return [K.canCarry("tX", null), K.canCarry("tX", "pink"), K.canCarry("tX", "gold"), K.canCarry("tX", "town_minivan")].map(c => c.by + ":" + c.cap); })()`);
      t.check(`hands 1 · a car parked by the door = its trunk (${tr})`, tr.join() === "hands:1,trunk:2,trunk:3,trunk:4");
      const carry = await g(`(() => { const G = ${P}.debug.GROC.G_; return { car: G.car, cap: G.car ? ${P}.trunkOf(G.car) : 1 }; })()`);
      const c1 = await coins();
      for (let i = 0; i < carry.cap; i++) { await use("purpose:groceries"); await talk(`${P}.meals() === ${(i + 1) * 3}`, `bag ${i + 1} bought`, /Buy a bag/); await closeAll(); }
      const paidG = c1 - await coins();       // (24 a bag, less her new home's locals' price: 5 % → 1 off)
      t.check(`🛒 ${carry.cap} bag(s) (${carry.car ? "her car's trunk: " + carry.car : "her hands"}) → ${carry.cap * 3} meals, −${paidG}`, (await g(`${P}.meals()`)) === carry.cap * 3 && paidG >= carry.cap * 22 && paidG <= carry.cap * 24, `${c1} → ${await coins()}`);
      await use("purpose:groceries"); await t.frames(90);
      const full = await dialog(); await closeAll();
      t.check(`…then that's all she can carry: "${full.slice(0, 70)}"`, /all you can carry/.test(full) && (await g(`${P}.meals()`)) === carry.cap * 3);
      await g(`(${R}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out", 20000);
      // (c) cook at home
      await g(`ctx.realestate.goIn(${JSON.stringify(home.id)}, "owner")`);
      if (!await t.until(`__lulu3d.state === "interior" && ${R} && ${R}.ready && ${R}.def.id === "realestateHouse"`, "inside her home", 30000)) return;
      await t.frames(10);
      const lab = await label("purpose:stove");
      t.check(`🍳 her stove: "${lab}"`, /Cook dinner/.test(lab || ""));
      t.check("…clear of the room's other ✋ (≥ 0.9 m from each)", await g(`(() => { const rt = ${R}, s = rt.hots.find(h => h.id === "purpose:stove"); return rt.hots.every(h => h === s || Math.hypot(h.x - s.x, h.z - s.z) >= 0.9); })()`));
      await near("purpose:stove", true); await t.frames(30);
      t.check("…standing at it, facing it: ITS prompt", await g(`(${R}.near || {}).id`) === "purpose:stove", await g(`(${R}.near || {}).id`));
      await t.shot("purpose-kitchen");
      const m0 = await g(`${P}.meals()`);
      await use("purpose:stove"); await t.frames(10); await closeAll();
      t.check("🍲 cooking: Home cooked on, one meal used", await g(`ctx.perks.has("homecooked")`) && (await g(`${P}.meals()`)) === m0 - 1);
      await use("purpose:stove"); await t.frames(10); await closeAll();
      t.check("…still full: nothing used", (await g(`${P}.meals()`)) === m0 - 1);
      t.check("✨ it's on the Boosts strip + row, from your own kitchen", await g(`ctx.perks.list().some(b => b.id === "homecooked" && /kitchen/.test(ctx.perks.fromName(b.from)))`));
      await g(`(${R}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out", 20000);
    });

    // ════ 🍲 its effects ════
    await step("homecooked", async () => {
      if (!await g(`ctx.perks.has("homecooked")`)) return;
      await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`); await t.frames(5);
      const hit = () => t.L(`import("./js/core/driving.js").then(m => { const G = __lulu3d.ctx.G; G.invT = 0; return m.damage(1, "test", "test"); })`);
      await g(`(ctx.perks.clear("rested"), ctx.G.hearts = ctx.G.maxHearts, true)`);
      const h0 = await g(`ctx.G.hearts`);
      await hit(); await t.frames(3);
      t.check("🍲 the first knock is forgiven (no heart lost)", (await g(`ctx.G.hearts`)) === h0);
      await hit(); await t.frames(3);
      t.check("…only the first (the next one costs a heart)", (await g(`ctx.G.hearts`)) === h0 - 1);
      await t.L(`import("./js/core/ctx.js").then(m => { for (let i = 0; i < 4; i++) m.runHooks("hud", 61); return true; })`);
      t.check("…and the lost heart comes back (≤ 3 a meal)", (await g(`ctx.G.hearts`)) === h0 && (await g(`ctx.perks.debug.S.on.homecooked.n`)) <= 3);
    });

    // ════ the switch + coins ════
    await step("switch", async () => {
      await g(`(ctx.purpose.debug.SWITCH.s1 = false, true)`);
      t.check("switch off: no seats/trunk line on any card, no tag on clothes, no stove", (await g(`ctx.purpose.carLine("pink")`)) === "" && (await g(`ctx.purpose.pieceTag("lk_pearls")`)) === "" && (await g(`ctx.purpose.carry("pink")`)) === null);
      await g(`(ctx.purpose.debug.SWITCH.s1 = true, true)`);
      const paid = await t.L(`__coin.filter(e => e && (e.n > 0 || e.amount > 0) && /purpose|groceries|kitchen/.test(JSON.stringify(e)))`);
      t.check("💰 nothing in purpose paid a coin", paid.length === 0, JSON.stringify(paid).slice(0, 200));
    });
  },
};
