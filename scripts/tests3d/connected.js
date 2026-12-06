// 🤝 CONNECTED (features/connect, ci/connected; the owner 2026-12-06: "make the whole game feel more connected … built off
// [the casino comping a hotel suite] … in a way that makes sense"):
//   • every row: the cause set up through the feature's own path (its event / its counter), she walks into the place → the
//     person's line names the cause → the effect is really on (a fee waived, a price, a boost, a lead, a refusal, Sal's
//     opening) → the cap holds (walk in again: nothing) → no coins paid out
//   • ONE offer waits at a time · nothing in Dina's mode · bet rows are off with ?adult=0
//   • 📱 💬 Messages › 🤝 Who knows you fits a phone held upright
module.exports = {
  name: "connected",
  viewport: { width: 1280, height: 720 },
  query: "&enable=interiors,town,foot,places,usables,shops,storefronts,cityhall,phone,perks,shul,hotel,airport",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => g(`L3.wallet ? L3.wallet.coins : -1`);
    const D = `ctx.connect.debug`;
    const stats = o => t.L(`import("./js/core/save.js").then(m => { m.flushShared(); m.shared.update(s => { s.stats = s.stats || {}; Object.assign(s.stats, ${JSON.stringify(o)}); }); return true; })`);
    const setCoins = n => t.L(`import("./js/core/save.js").then(m => { m.flushShared(); m.shared.update(s => { s.totalCoins = ${n}; }); return true; })`);
    const fresh = () => g(`(${D}.reset(), ["charm", "fed"].forEach(k => ctx.perks && ctx.perks.clear(k)), true)`);
    await t.L(`import("./js/core/save.js").then(m => { window.__s3 = m.save3d; return true; })`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__coin = []; m.on("coin", e => __coin.push(e)); window.__emit = m.emit; return true; })`);
    const enter = async (room, call = null) => {
      await g(call || `(ctx.interiors.${room}.enter({ exit: () => { L3.setState("title"); } }), true)`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(room)}`, `inside ${room}`, 90000);
    };
    const leave = async () => {
      if (!await g(`!!window.__interiors.room`)) return;
      await g(`(window.__interiors.force.escape = false, ctx.dialogOpen = false, window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state !== "interior"`, "back out", 30000);
      await t.frames(6);
    };
    /** Walk in, wait for the person's line. → the line ("" = nobody spoke) */
    const spoke = async (room, id, call) => {
      if (!await enter(room, call)) return "";
      await t.until(`(() => { const d = __lulu3d.ctx.connect.debug; return (d.last && d.last.id === ${JSON.stringify(id)}) || __interiors.room.t > 8; })()`, `${room}: a beat`, 60000);
      await t.frames(10);
      const L = await g(`${D}.last && ${D}.last.id === ${JSON.stringify(id)} ? ${D}.last.line : ""`);
      return L;
    };
    /** Walk in again the same real day: nobody repeats it. */
    const capped = async (room, id, call) => {
      await leave();
      await g(`(${D}.K.last = null, true)`);
      if (!await enter(room, call)) return false;
      await t.until(`__interiors.room.t > 4`, "a beat", 60000);
      return !(await g(`${D}.last && ${D}.last.id === ${JSON.stringify(id)}`));
    };

    t.check("ctx.connect is up: rows as data, each with a who, a where, a line and an effect", await g(`!!ctx.connect && ctx.connect.ROWS.length >= 14 && ctx.connect.ROWS.every(r => r.id && ctx.connect.PEOPLE[r.who] && r.where && typeof r.line === "function" && typeof r.effect === "function" && typeof r.when === "function")`));
    
    // ── 🎳 the lanes: a 200 game → the lane on the house ──
    await step("lanes200", async () => {
      await fresh(); await stats({ lanes200: 1 });
      const L = await spoke("lanes", "lanes200", `(ctx.lanes.enter({ exit: () => L3.setState("title") }), true)`);
      t.check(`🎳 Sheldon names the 200: "${L.slice(0, 70)}"`, /200|shirt/.test(L));
      await t.until(`__interiors.room.t > 5`, "the bubble shows", 30000);
      await t.shot("lanes-sheldon");
      const c0 = await coins();
      const paid = await g(`__interiors.room.pay(12)`);
      t.check("…the lane fee is waived (paid by the house, her coins unchanged)", paid === true && (await coins()) === c0);
      const c1 = await coins(); await g(`__interiors.room.pay(12)`); await t.frames(60);
      t.check("…once: the next lane costs 12 again", (await coins()) === c1 - 12, `${c1} → ${await coins()}`);
      t.check("…walk in again today: Sheldon doesn't repeat it", await capped("lanes", "lanes200", `(ctx.lanes.enter({ exit: () => L3.setState("title") }), true)`));
      await leave();
    });

    // ── 🍸 the bar: booked downtown → Sol's round (😎 charm) ──
    await step("solBooked", async () => {
      await fresh();
      await g(`(ctx.memory.remember("booked", { charges: ["test"] }), true)`);
      const L = await spoke("bar", "solBooked");
      t.check(`🍸 Sol names the night in a cell: "${L.slice(0, 60)}"`, /booked/i.test(L));
      t.check("…a round on him: 😎 charm is on", await g(`ctx.perks.has("charm")`));
      await t.until(`__interiors.room.t > 5`, "the bubble shows", 30000);
      await t.shot("bar-sol");
      t.check("…once a real day", await capped("bar", "solBooked"));
      await leave();
    });

    // ── 🚓 the precinct: camera tickets all paid → one small fine slides ──
    await step("deskPaid", async () => {
      await fresh();
      await g(`(ctx.cameras.debug.S.tickets.push({ id: "cn1", stage: "paid", refs: [], town: "midwood" }), true)`);
      const L = await spoke("police", "deskPaid");
      t.check(`🚓 the desk names the paid tickets: "${L.slice(0, 60)}"`, /ticket/i.test(L));
      const c0 = await coins();
      t.check("…a fine at the window: waived", (await g(`__interiors.room.pay(80)`)) === true && (await coins()) === c0);
      t.check("…once in 7 days", await capped("police", "deskPaid"));
      await leave();
      await g(`(ctx.cameras.debug.S.tickets = ctx.cameras.debug.S.tickets.filter(x => x.id !== "cn1"), true)`);
    });

    // ── 👗 the clothes shop: a regular → the regulars' price at the till ──
    await step("clothesRegular", async () => {
      await fresh(); await stats({ clothesBought: 6 });
      const L = await spoke("clothesShop", "clothesRegular", `(ctx.clothes.enterAs("midwood", { exit: () => L3.setState("title") }), true)`);
      t.check(`👗 the clerk names the regular: "${L.slice(0, 60)}"`, /6 pieces|regular/i.test(L));
      await t.frames(80);
      const c0 = await coins();
      const r = await t.L(`import("./js/features/garage/buy.js").then(m => m.buyClothes({ id: "cn_test", price: 100 }, { owned: () => false, give: () => {} }))`);
      await t.frames(60);
      const c1 = await coins();
      t.check(`…100 at the till costs 85 (${c0} → ${c1})`, r.ok && c0 - c1 === 85, JSON.stringify(r));
      await t.frames(60);
      const c2 = await coins();
      await t.L(`import("./js/features/garage/buy.js").then(m => m.buyClothes({ id: "cn_test2", price: 100 }, { owned: () => false, give: () => {} }))`);
      await t.frames(60);
      t.check("…once: the next piece is full price", c2 - (await coins()) === 100);
      t.check("…walk in again: nothing", await capped("clothesShop", "clothesRegular", `(ctx.clothes.enterAs("midwood", { exit: () => L3.setState("title") }), true)`));
      await leave();
    });

    // ── 🥖 the bakery: she caters from her own shop → a box (🍽️ fed) ──
    await step("bakerCaterer", async () => {
      await fresh(); await stats({ shopOrders: 3 });
      const L = await spoke("shopsBakery", "bakerCaterer");
      t.check(`🥖 the baker names the catering: "${L.slice(0, 60)}"`, /kiddush|lunch|shop/i.test(L));
      t.check("…a box: 🍽️ fed", await g(`ctx.perks.has("fed")`));
      t.check("…once a real day", await capped("shopsBakery", "bakerCaterer"));
      await leave();
    });

    // ── 🍕 the pizza shop: a regular eats first ──
    await step("pizzaRegular", async () => {
      await fresh(); await g(`(__s3.f.interiors.visits.shopsPizza = 6, true)`);
      const L = await spoke("shopsPizza", "pizzaRegular");
      t.check(`🍕 the counter names the visits: "${L.slice(0, 60)}"`, /Visit number \d+/.test(L));
      t.check("…the usual: 🍽️ fed", await g(`ctx.perks.has("fed")`));
      await leave();
    });

    // ── 🛎️ the hotel bar: the casino calls her one of theirs → the first drink on the house ──
    await step("hotelRoller", async () => {
      await fresh(); await g(`(__s3.f.casino = Object.assign(__s3.f.casino || {}, { bet: 2000 }), true)`);
      const L = await spoke("hotelLobby", "hotelRoller");
      t.check(`🛎️ the hotel bar names the casino: "${L.slice(0, 60)}"`, /casino|Lenny/i.test(L));
      const c0 = await coins();
      t.check("…the first drink: on the house", (await g(`__interiors.room.pay(30)`)) === true && (await coins()) === c0);
      await leave();
    });

    // ── ✈️ the plane's lounge: a hotel guest → the first egg cream free ──
    await step("louGuest", async () => {
      await fresh(); await g(`(ctx.perks.debug && ctx.perks.debug.S ? (ctx.perks.debug.S.stay = { place: "hotel", tier: 1, until: Date.now() + 864e5 }) : ctx.perks.stay({ place: "hotel" }), true)`);
      const L = await spoke("hotelPlane", "louGuest");
      t.check(`✈️ Lou names the room key: "${L.slice(0, 60)}"`, /guest|Room key/i.test(L));
      const c0 = await coins();
      t.check("…the egg cream: on the house", (await g(`__interiors.room.pay(12)`)) === true && (await coins()) === c0);
      await leave();
      await g(`(ctx.perks.debug && ctx.perks.debug.S && (ctx.perks.debug.S.stay = null), true)`);
    });

    // ── 🍭 the shul: a home of her own on this block → a neighbour (a line, nothing holy as a reward) ──
    await step("candyLocal", async () => {
      await fresh(); await g(`(window.__lt = ctx.perks.localTown, ctx.perks.localTown = () => "midwood", true)`);
      const L = await spoke("shul", "candyLocal");
      t.check(`🍭 the candy man: a neighbour now: "${L.slice(0, 60)}"`, /neighbour/i.test(L));
      await leave();
      await g(`(ctx.perks.localTown = window.__lt, true)`);
    });

    // ── 📱 the texts (out on the road) ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000);
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), true)`);
    const texted = who => g(`ctx.phone.inbox.msgs.some(m => m.k === "connect:${who}")`);

    await step("imaBroke", async () => {
      await fresh(); await setCoins(5); await g(`(${D}.K.played = 300, true)`);
      const id = await g(`ctx.connect.check()`);
      const L = await g(`${D}.last && ${D}.last.line || ""`);
      t.check(`👩 Ima texts when she's broke: "${L.slice(0, 60)}"`, id === "imaBroke" && /5 coins/.test(L) && await texted("ima"));
      t.check("…a sandwich: 🍽️ fed (no coins)", await g(`ctx.perks.has("fed")`) && (await coins()) === 5);
      t.check("…once a real day", (await g(`ctx.connect.check()`)) !== "imaBroke");
      await setCoins(5000);
    });

    await step("hostLoss", async () => {
      await fresh();
      for (let i = 0; i < 4; i++) await g(`(__emit("casino:bet", { game: "slots", bet: 100, win: 0 }), true)`);
      const id = await g(`ctx.connect.check()`);
      const L = await g(`${D}.last && ${D}.last.line || ""`);
      t.check(`🤵 Lenny texts after a 400-down night: "${L.slice(0, 60)}"`, id === "hostLoss" && /400/.test(L));
      t.check("…the buffet plate: 🍽️ fed", await g(`ctx.perks.has("fed")`));
      t.check("…once a real day", (await g(`ctx.connect.check()`)) !== "hostLoss");
    });

    await step("bigwin: realtor + Sal", async () => {
      await fresh();
      await g(`(__emit("casino:jackpot", { machine: "test", win: 900 }), true)`);
      t.check("💬 word gets around: the jackpot is in memory's log", await g(`!!ctx.connect.word("bigwin", 1) && ctx.connect.word("bigwin", 1).win === 900`));
      await g(`(ctx.pins && ctx.pins.clear && ctx.pins.clear(), true)`);
      const a = await g(`ctx.connect.check()`), La = await g(`${D}.last && ${D}.last.line || ""`);
      t.check(`🏘️ the realtor texts the win: "${La.slice(0, 60)}"`, a === "realtorWin" && /900/.test(La));
      t.check("…a lead: the realty office is pinned on the map", await g(`!ctx.pins || ctx.pins.current === "midwood:realty" || (ctx.pins.current && ctx.pins.current.id === "midwood:realty")`), JSON.stringify(await g(`ctx.pins && ctx.pins.current`)));
      const b = await g(`ctx.connect.check()`), Lb = await g(`${D}.last && ${D}.last.line || ""`);
      t.check(`🏎️ Sal Mazel texts the win: "${Lb.slice(0, 60)}"`, b === "salWin" && /WINNER/.test(Lb));
      t.check("…his opening waits (the one offer)", await g(`!!ctx.connect.offer && ctx.connect.offer.where === "sal"`));
      await t.L(`import("./js/features/dealers/haggle.js").then(m => { window.__hg = m.haggle("shabbatino"); return true; })`);
      await t.frames(10);
      const o = await t.L(`import("./js/features/dealers/perks.js").then(m => m.DS.last ? m.DS.last.offer : 0)`);
      const st = await t.L(`import("./js/features/garage/data.js").then(m => m.SKIN_SHOP.shabbatino.price)`);
      t.check(`…at Mazelati he opens 5 % under the sticker (${st} → ${o})`, o === Math.round(st * 0.95), `${o}`);
      for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].filter(b => b.offsetParent).pop(); if (b) b.click(); return true; })()`); await t.tap(0); await t.frames(3); }
      t.check("…used once: the offer's gone", await g(`!ctx.connect.offer`));
    });

    await step("refaelWreck", async () => {
      await fresh();
      await g(`(__emit("wreck", {}), __emit("shops:test", { id: "rust", phase: "end", why: "abort" }), true)`);
      const L = await g(`ctx.connect.greet("refael")`);
      t.check(`🚗 Uncle Refael remembers the wrecked test car: "${String(L).slice(0, 60)}"`, /PIECES|test/i.test(L || ""));
      t.check("…no test drive today", !!(await g(`ctx.connect.refused("testdrive")`)));
      const st = await t.L(`import("./js/features/shops/dealer.js").then(m => m.startTest("rust"))`);
      t.check("…startTest says no", st === false);
      t.check("…he says it once", (await g(`ctx.connect.greet("refael")`)) === "");
    });

    // ── the rules ──
    await step("one offer at a time", async () => {
      await fresh();
      await g(`ctx.connect.debug.fire("lanes200")`);
      await stats({ clothesBought: 9 });
      t.check("an offer waiting (Sheldon's lane) → no second offer row fires (the clothes shop's price)", await g(`ctx.connect.offer.where === "lanes" && (() => { const r = ctx.connect.ROWS.find(r => r.id === "clothesRegular"); return !${D}.arrive({ def: { id: "clothesShop" }, byId: { clerk: { p: { obj: {} }, name: "x" } }, bubble() {} }); })()`));
    });
    await step("dina", async () => {
      await fresh();
      await setCoins(3); await g(`(${D}.K.played = 300, ctx.G.mode = "dina", true)`);
      await g(`(__emit("casino:jackpot", { machine: "t", win: 900 }), true)`);
      t.check("👧 Dina's mode: no text, no greeting, nothing waived", (await g(`ctx.connect.check()`)) === null && (await g(`ctx.connect.greet("refael")`)) === "" && (await g(`ctx.connect.waive("lanes", 12)`)) === 0);
      await g(`(ctx.G.mode = "cruise", true)`);
      await setCoins(5000);
    });
    const earned = await g(`__coin.filter(e => e && e.n > 0).map(e => e.why)`);
    t.check("💰 no coin was paid out anywhere in this test", earned.length === 0, JSON.stringify(earned));

    // ── 📱 Who knows you, on a phone upright ──
    await step("who knows you", async () => {
      for (const id of ["lanes200", "solBooked", "deskPaid", "bakerCaterer", "imaBroke", "hostLoss", "refaelWreck"]) await g(`(${D}.fire(${JSON.stringify(id)}), true)`);
      await t.page.setViewportSize({ width: 390, height: 844 });
      await t.frames(10);
      await g(`(ctx.phone.openPhone("messages", { pin: "connect" }), true)`);
      await t.frames(20);
      const r = await t.L(`(() => { const rows = [...document.querySelectorAll(".cn-row")]; const W = innerWidth;
        return { n: rows.length, fit: rows.every(e => { const b = e.getBoundingClientRect(); return b.left >= -1 && b.right <= W + 1 && e.scrollWidth <= e.clientWidth + 2; }) }; })()`);
      t.check(`🤝 Who knows you: ${r.n} people, each row fits a phone upright`, r.n >= 6 && r.fit, JSON.stringify(r));
      await t.shot("who-knows-you");
      await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
      await t.page.setViewportSize({ width: 1280, height: 720 });
    });

    // ── the 18+ switch off ──
    await step("adult off", async () => {
      if (!await t.boot(module.exports.query + "&adult=0")) return;
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__emit = m.emit; return import("./js/core/save.js"); }).then(m => { window.__s3 = m.save3d; return true; })`);
      await g(`(${D}.reset(), true)`);
      for (let i = 0; i < 4; i++) await g(`(__emit("casino:bet", { game: "slots", bet: 100, win: 0 }), true)`);
      await g(`(__emit("casino:jackpot", { machine: "t", win: 900 }), __s3.f.casino = Object.assign(__s3.f.casino || {}, { bet: 9000 }), true)`);
      const a = await g(`ctx.connect.check()`), b = await g(`ctx.connect.check()`);
      t.check("?adult=0: no bet row fires (Lenny, the realtor, Sal)", a === null && b === null, `${a} ${b}`);
      t.check("…every bet row is closed (the hotel bar's high roller too)", await g(`ctx.adult === false && ctx.connect.ROWS.filter(r => r.adult).length >= 4 && ctx.connect.ROWS.filter(r => r.adult).every(r => !${D}.open(r))`));
    });
  },
};
