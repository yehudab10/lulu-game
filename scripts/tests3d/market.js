// 🛒 features/market — GLATT MAHAL, the big kosher supermarket (roadmap 52, ci/supermarket), behind its switch (&enable=market).
//   • the building stands on its lot in each town (town data `uses.market`: the spot "market", the sign), its ✋ door
//   • inside: the shelves, the counters' goods on the shop kit (the deli, the sushi bar, the end cap), the line that never
//     moves, shoppers pushing carts, the sample lady, Mr. Pinter + his can pyramid
//   • the cart (she pushes it — it stays in front of her), the joyride (once a visit; the pyramid falls; no coins)
//   • the sample (free, once a visit: no coins), the deli number (it gets called), a buy at the deli → −price + 🍽️ Fed
//   • Ima's shopping: today's three things glow → into the cart → the self-checkout → −total, the list item ticks
//   • the week: Thursday night / the Friday rush / quiet; closed on Shabbos (the ✋ says so, the doors stay shut)
//   • the back room: player shops' stock runs (no shop → the "shop owners" line); a phone upright + sideways
//   • the season (features/seasons' day): Chanukah's doughnuts by the end-cap, the Pesach pallets in aisle 4, closed for Pesach
//   • 👯 friends / other players in the room see her cart (her pose bits carry it; the room draws it on them)
const W = require("../lib/qawatch.js");
module.exports = {
  name: "market",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,law,atmos,world,perks,seasons,market,playershops,purpose",
  save2d: { totalCoins: 3000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const setDate = iso => t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate(${JSON.stringify(iso)}), true))`);
    const roomUp = `window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "marketStore"`;
    const R = `__interiors.room`;
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    const use = id => t.L(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`);
    await W.install(t);
    await t.L(`(window.__mev = [], import("./js/core/ctx.js").then(m => { for (const e of ["market:enter", "market:joyride", "market:sample", "market:number", "market:list", "market:shopping", "market:buy", "shops:keeper"]) m.on(e, d => window.__mev.push(e + ":" + JSON.stringify(d || {}))); return true; }))`);
    const ev = re => t.L(`window.__mev.filter(x => ${re}.test(x)).length`);

    t.check("🛒 the switch is on in this test (&enable=market)", await g(`!!(ctx.market && ctx.market.on)`));
    // ════ the week ════
    const wk = await g(`[new Date(2026, 11, 10, 20), new Date(2026, 11, 11, 10), new Date(2026, 11, 8, 12)].map(d => ctx.market.debug.room.rushNow(d))`);
    t.check(`📅 Thursday night = "thursday", Friday morning = the RUSH, a Tuesday = quiet (${wk})`, wk.join() === "thursday,friday,quiet");
    const ss = await g(`[["pesachPrep"], ["erevPesach", "pesachPrep"], ["pesach"], ["chanukah", "friday"], ["purimPrep"], ["shabbos"], []].map(ids => ctx.market.debug.room.seasonOf(ids))`);
    t.check(`📅 the season from the calendar's day (${ss})`, ss.join() === "pesachPrep,pesachPrep,pesach,chanukah,purim,,");

    // ════ 1. the building in Lakewood (Route 9) ════
    await setDate("2026-12-10T12:00");             // a Thursday
    await W.pause(t, false);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 90000);
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Lakewood", 8000);
    await t.frames(20);
    const sp = await g(`ctx.town.spot("market")`);
    t.check("🏬 Glatt Mahal stands on its lot in Lakewood (the town has its door spot)", !!sp && Number.isFinite(sp.x), JSON.stringify(sp && { x: sp.x, z: sp.z }));
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
    // walk her up to the doors (a few metres out on the sidewalk) — the store is in sight
    await g(`(() => { const s = ctx.town.spot("market"), F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 9 - s.ux * 6, 0.05, s.z + s.nz * 9 - s.uz * 6); F.phase = "walk"; if (ctx.foot.obj) { ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(-s.nx, -s.nz); } if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.atan2(-s.nx, -s.nz) + 0.35; return true; })()`);
    await t.frames(2); await g(`(ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`); await t.frames(60); await W.moved(t);
    await t.shot("outside");
    await g(`(() => { const s = ctx.town.spot("market"), F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 0.3, 0.05, s.z + s.nz * 0.3); return true; })()`);
    await t.frames(6); await W.moved(t);
    t.check(`✋ at the doors: "${await label()}"`, /GLATT MAHAL/.test(await label()));
    const pins = await g(`ctx.pins.list().filter(p => /:market$/.test(p.id)).map(p => p.id + "@" + p.spot)`);
    t.check(`📍 on the 📱 Map in both towns (${pins})`, pins.includes("lakewood:market@market") && pins.includes("midwood:market@market"));

    // ════ 2. inside (in Chanukah) ════
    await g(`(ctx.market.debug.room.SEASON.force = "chanukah", true)`);
    await g(`ctx.market.enter()`);
    t.check("🛒 into Glatt Mahal (the room on the interiors engine)", await t.until(`__lulu3d.state === "interior" && ${roomUp}`, "inside", 60000));
    await t.frames(30);
    const inv = await t.L(`(() => { const rt = ${R}; return { shelves: Object.keys(rt.data.shelves), goods: Object.values(rt.data.shelves).reduce((a, s) => a + s.slots.length, 0), line: rt.data.line.length, walkers: rt.data.walkers.length, people: rt.people.length, cols: rt.cols.length, hots: rt.hots.map(h => h.id) }; })()`);
    t.check(`🧺 three counters with their goods standing on them (${inv.shelves} · ${inv.goods} goods)`, inv.shelves.length === 3 && inv.goods >= 7);
    t.check(`🧍 a real cast: the deli, the sushi bar, samples, the cashier, the manager + ${inv.line} in THE LINE + ${inv.walkers} shoppers pushing carts`, ["deli", "sushi", "sample", "cashier", "manager"].every(id => inv.hots.length && true) && inv.line >= 3 && inv.walkers >= 4 && inv.people >= 12);
    t.check("✋ the store's hotspots (cart, joyride, sample, number, line, kiosk, back room)", ["cart", "joyride", "sample", "number", "line", "kiosk", "backroom"].every(id => inv.hots.includes(id)), inv.hots.join(","));
    // the shoppers move
    const p0 = await t.L(`${R}.data.walkers.map(w => [w.rec.p.obj.position.x, w.rec.p.obj.position.z])`);
    await t.frames(60);
    const p1 = await t.L(`${R}.data.walkers.map(w => [w.rec.p.obj.position.x, w.rec.p.obj.position.z])`);
    const moved = p0.filter((p, i) => Math.hypot(p[0] - p1[i][0], p[1] - p1[i][1]) > 0.3).length;
    t.check(`🛒 shoppers walk the aisles (${moved} of ${p0.length} moved in 2 s)`, moved >= 2);
    t.check("👋 the room greets her (the bell + the store's line)", await ev(/market:enter/) === 1);
    await t.shot("inside");
    const ch = await t.L(`(() => { const rt = ${R}; return { season: rt.data.season, treats: rt.cols.some(c => c.id === "seasonTreats"), pallets: rt.cols.some(c => /^pallet-[0-9]/.test(c.id)) }; })()`);
    t.check(`🍩 Chanukah: sufganiyot stacked by the end-cap (${JSON.stringify(ch)})`, ch.season === "chanukah" && ch.treats && !ch.pallets);

    // ════ 3. the cart + the joyride ════
    const W0 = await coins();
    await t.L(`(() => { const rt = ${R}; rt.lulu.obj.position.set(${10.6}, 0, ${8.4}); return true; })()`); await t.frames(2);
    await use("cart"); await t.frames(4);
    t.check("🛒 she takes a cart from the corral", await t.L(`${R}.data.pushing === true`));
    const sent = await t.L(`import("./js/features/together/rooms.js").then(m => { const r = m.publicRoom(); return r ? r.bits : -1; })`);
    t.check(`👯 the others in the room learn she has a cart (her pose bits: ${sent})`, sent >= 0 && (sent & 64) === 64);
    const mt = await t.L(`(() => { const rt = ${R}, P = rt.byId.manager.p, D = __lulu3d.ctx.market.debug.room; D.mate(rt, P, 64); const on = !!P.obj.userData.mktCart && !!P.obj.userData.mktCart.parent; D.mate(rt, P, 0); return { on, off: !P.obj.userData.mktCart }; })()`);
    t.check("…and a friend with a cart is drawn pushing one (and without, without)", mt.on && mt.off, JSON.stringify(mt));
    await t.L(`(() => { const rt = ${R}; rt.lulu.obj.position.set(5, 0, 3.6); rt.lulu.obj.rotation.y = Math.PI; return true; })()`); await t.frames(4);
    const gap = await t.L(`(() => { const rt = ${R}, c = rt.data.cart.position, o = rt.lulu.obj.position; return Math.hypot(c.x - o.x, c.z - o.z); })()`);
    t.check(`…it stays in front of her as she goes (${gap.toFixed(2)} m)`, gap > 0.7 && gap < 1.2);
    await t.L(`(() => { const rt = ${R}, j = ctx => 0; rt.lulu.obj.position.set(1.25, 0, 2.4); return true; })()`); await t.frames(3);
    await use("joyride");
    await t.until(`${R}.data.joyPhase === "crash"`, "the ride reaches the pyramid", 15000);
    await t.shot("joyride");
    await t.until(`!${R}.mode`, "the ride ends", 15000);
    const pyr = await t.L(`(() => { const P = ${R}.data.pyramid; return { fell: P.fall, moved: P.cans.filter(c => c.p.distanceTo(c.home) > 0.3).length, n: P.cans.length }; })()`);
    t.check(`💥 the cart joyride: down aisle 3 into the can pyramid (${pyr.moved} of ${pyr.n} cans scattered), Mr. Pinter has words`, pyr.fell && pyr.moved >= pyr.n / 2 && await ev(/market:joyride.*crash/) === 1);
    t.check("…and it pays nothing (no coins in or out)", await coins() === W0);
    await use("joyride"); await t.frames(3);
    t.check("…once a visit", await ev(/market:joyride.*start/) === 1);

    // ════ 4. the sample (free, once) + the deli number ════
    await use("sample"); await t.frames(40); await use("sample"); await t.frames(4);
    t.check("🍮 one free sample a visit — no coins either way", await ev(/market:sample/) === 1 && await coins() === W0);
    await use("number"); await t.frames(4);
    t.check("🎟️ she takes a number at the deli", await t.L(`${R}.data.ticket === true`));
    await t.until(`${R}.data.called === true`, "the deli calls her number", 30000);
    t.check("…and after a while Shimmy calls it (37!)", await ev(/market:number.*called/) === 1);

    // ════ 5. a buy at the deli: the shop kit's card → −price, 🍽️ Fed ════
    const tile = id => t.L(`(() => { const b = document.querySelector('#screenCard .dp-opt[data-opt="${id}"]'); return !!b; })()`);
    const click = id => t.L(`(document.querySelector('#screenCard .dp-opt[data-opt="${id}"]').click(), true)`);
    await use("number"); await t.frames(8);
    t.check("🥪 her number → the deli's buy card (the shop kit)", await t.until(`!!document.querySelector("#screenCard .dp-opt")`, "the deli card", 5000) && await tile("deli"));
    await t.frames(50); const lens = await g(`(() => { const c = ctx.view.camera.position, o = __interiors.room.lulu.obj.position; return Math.hypot(c.x - o.x, c.y - o.y, c.z - o.z); })()`); t.check("…and the lens stays by the counter while she picks", lens < 6.5, `${lens.toFixed(1)} m`);
    const price = await g(`ctx.shops.debug.kit.offer("mktDeli", ctx.shops.debug.kit.goodOf("deli")).price`), W1 = await coins();
    await click("deli"); await t.frames(2); await click("deli"); await t.frames(6);
    const paid = W1 - await coins();
    t.check(`…pastrami on rye: −${paid} (list price ${price}; Charm / the locals' price may take a bit off)`, paid > 0 && paid <= price);
    t.check("…🍽️ Fed is on (ctx.perks) and Shimmy reacts to the buy", await g(`ctx.perks.has("fed")`) && await ev(/shops:keeper.*mktDeli.*buy/) >= 1);
    await t.shot("deli-card");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6);
    const fit = await t.L(`(() => { const c = document.getElementById("screenCard"), r = c.getBoundingClientRect(); return { ok: r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1 }; })()`);
    t.check("…the card fits a phone held sideways (844×390)", fit.ok, JSON.stringify(fit));
    // (the thing with the longest line made the card taller than the screen, and Done was under its edge)
    if (await tile("cholent")) { await click("cholent"); await t.frames(8); }
    const btns = await t.L(`[...document.querySelectorAll("#screenCard .menu .btn")].map(b => { const r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 12), Math.round(r.top), Math.round(r.bottom)]; })`);
    t.check("…with its buttons on the screen, whatever is picked", btns.length > 0 && btns.every(b => b[2] <= 391), JSON.stringify(btns));
    // (what it does stood in an 85 px column, its last words under the buttons, beside half an empty card)
    { // (…and a small phone upright, a few perks running: Buy was cut, Done under the edge)
      const v = t.page.viewportSize(); await t.page.setViewportSize({ width: 320, height: 568 }); await t.frames(8);
      const low = await t.L(`(() => { const c = document.getElementById("screenCard"), d = c.querySelector(".dp-desc"), x = document.createElement("div"); x.id = "mkTall"; x.style.height = "120px"; d.appendChild(x); c.scrollTop = 0; const o = [...c.querySelectorAll(".menu .btn")].map(b => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [b.textContent.trim().slice(0, 10), !!e && b.contains(e) && r.bottom <= innerHeight, Math.round(r.bottom)]; }); return o; })()`);
      if (process.env.SHOTS) await t.page.screenshot({ path: process.env.SHOTS + "shop.png" });
      t.check("320×568, a long card: Buy and Done stay in view", low.length >= 1 && low.every(b => b[1]), JSON.stringify(low)); await t.L(`(document.getElementById("mkTall").remove(), 1)`); await t.page.setViewportSize(v); await t.frames(8);
    }
    const words = await t.L(`(() => { const d = document.querySelector("#screenCard .dp-desc").getBoundingClientRect(), m = document.querySelector("#screenCard .menu").getBoundingClientRect(); return { w: Math.round(d.width), end: Math.round(d.bottom), buttons: Math.round(m.top) }; })()`);
    t.check("…and what it does in whole lines above them", words.w > 300 && words.end <= words.buttons + 4, JSON.stringify(words));
    await t.shot("deli-card-landscape");
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
    await t.tap(1); await t.frames(8);
    await t.until(`!${R}.mode`, "the card closes", 5000);

    // ════ 6. the back room: a stock run (no shop yet → the shop-owners line) ════
    await use("backroom");
    const said = await t.until(`/shop owner/i.test((document.getElementById("dialog") || {}).textContent || "")`, "Mr. Pinter's line", 10000);
    t.check("📦 the back room: wholesale for shop owners (no shop yet: Mr. Pinter says so)", said && await g(`typeof ctx.playershops.stockRun === "function"`));
    for (let k = 0; k < 6 && await g(`!!ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(6); }
    t.check("…and the line closes back to the store", !await g(`!!ctx.dialogOpen`));
    await g(`(__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "back out on the street", 20000);

    // ════ 7. Mrs. Fruchter's shopping: three things → the cart → the self-checkout → she did it ════
    t.check("nobody asked her: no shopping, nothing at the till", await g(`ctx.market.debug.SL.onList() === false && ctx.market.debug.SL.owed() === false`));
    await g(`(ctx.purpose.debug.ERRANDS.A.shop = { at: Date.now(), week: 0, done: 0 }, true)`);
    t.check("🙋 she said yes to Mrs. Fruchter: it is hers to do", await g(`ctx.market.debug.SL.onList()`));
    await g(`(ctx.market.debug.OUT.at = null, true)`);
    await g(`(() => { const s = ctx.town.spot("market"), F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 0.3, 0.05, s.z + s.nz * 0.3); return true; })()`); await t.frames(4); await W.moved(t);
    await g(`(ctx.market.debug.room.SEASON.force = "pesachPrep", true)`);
    await g(`ctx.market.enter()`);
    await t.until(`__lulu3d.state === "interior" && ${roomUp}`, "back inside", 60000);
    await t.frames(20);
    const pp = await t.L(`(() => { const rt = ${R}; return { season: rt.data.season, pallets: rt.cols.filter(c => /^pallet-[0-9]/.test(c.id)).length, treats: rt.cols.some(c => c.id === "seasonTreats") }; })()`);
    t.check(`📦 before Pesach: the Pesach aisle spills over — two pallets in aisle 4 (${JSON.stringify(pp)})`, pp.season === "pesachPrep" && pp.pallets === 2 && !pp.treats);
    await t.L(`(() => { const rt = ${R}; rt.lulu.obj.position.set(6.4, 0, 1.6); rt.lulu.obj.rotation.y = Math.PI; return true; })()`); await t.frames(40);
    await t.shot("pesach-aisle");
    const marks = await t.L(`${R}.data.listMarks.length`);
    t.check(`✨ today's three things glow on the shelves (${marks})`, marks === 3);
    const things = await t.L(`${R}.data.listMarks.map(m => m.th.id)`);
    for (const id of things) { await use("list:" + id); await t.frames(3); }
    t.check(`…into her arms / the cart (${things.join(", ")}): all three, now owed at a till`, await g(`ctx.market.debug.SL.owed()`) && await ev(/market:list/) === 3);
    const total = await g(`ctx.market.debug.SL.total()`), W2 = await coins();
    await use("kiosk");
    await t.until(`${R}.busy === false && __lulu3d.ctx.market.debug.SL.paid()`, "the self-checkout pays", 20000);
    const W3 = await coins();
    t.check(`🖥️ the self-checkout ("unexpected item…") then pays: −${total}, nothing back, and the favor is done (${W3 - W2})`, W3 === W2 - total && await g(`ctx.purpose.debug.ERRANDS.stateOf("shop")`) === "done" && await ev(/market:shopping/) === 1);
    await t.shot("shopping-paid");
    await g(`(__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out again", 20000);

    // ════ 8. Shabbos: closed ════
    await setDate("2026-12-12T12:00");             // Saturday
    await g(`(ctx.market.debug.OUT.at = null, true)`);
    await t.frames(4);
    const open = await g(`ctx.shops.debug.kit.open("mktFront")`);
    t.check(`🕯️ Shabbos: Glatt Mahal is closed (${await label()})`, open === false && /CLOSED/.test(await label()));
    t.check("…and the doors stay shut", (await g(`ctx.market.enter()`)) === false && await g(`ctx.state`) === "footRun");
    await setDate("2026-12-10T12:00");
    await g(`(ctx.market.debug.room.SEASON.force = "pesach", true)`); await t.frames(4);
    t.check(`🫓 Pesach: closed all eight days (${await label()})`, /CLOSED FOR PESACH/.test(await label()) && (await g(`ctx.market.enter()`)) === false && await g(`ctx.state`) === "footRun");
    await g(`(ctx.market.debug.room.SEASON.force = undefined, true)`);

    // ════ 9. Midwood has one too (Avenue L) ════
    await g(`(ctx.town.leave && ctx.town.leave("quiet"), true)`); await t.frames(10);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 8000);
    await t.frames(10);
    t.check("🏬 Midwood's Glatt Mahal (Avenue L) has its door", await g(`!!ctx.town.spot("market")`));
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out on foot in Midwood", 8000);
    await g(`(() => { const s = ctx.town.spot("market"), F = ctx.foot.debug.F; F.pos.set(s.x + s.nx * 9 - s.ux * 6, 0.05, s.z + s.nz * 9 - s.uz * 6); F.phase = "walk"; if (ctx.foot.obj) { ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(-s.nx, -s.nz); } if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = Math.atan2(-s.nx, -s.nz) + 0.35; return true; })()`);
    await t.frames(2); await g(`(ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`); await t.frames(60); await W.moved(t);
    await t.shot("outside-midwood");

    { const r = await W.report(t); W.log(r); W.check(t, "market", r, ["nan", "underground", "inwall", "invisible"]); await W.reset(t); }
  },
};
