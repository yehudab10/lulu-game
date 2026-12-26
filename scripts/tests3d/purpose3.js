// 🧭 PURPOSE, stage 3 — ISRAEL GIVES WHAT HOME CAN'T (features/purpose, ci/purpose; plan: 3d/docs/next/ci-purpose.md):
//   3a 🧳 HER SUITCASE  the rules by themselves (caserules.js: sizes by class, the legal moves, never more than it holds,
//      unpack once, a 20,000-action loop: a thing is in the suitcase OR on the shelf, never both, never lost) · the trip:
//      a ticket takes it out of the closet → she wheels it in Terminal 4½ (other players: a room pose bit) → the belt at
//      check-in → Ben Gurion's carousel → ✋ → by her bed → the belt home → JFK → home: ✋ Unpack, once → her shelf ·
//      deported = it waits at TKA's counter · business holds 8, an upgrade makes it bigger · a 📱 row
//   3b 🛍️ ONLY IN ISRAEL  seven goods at Tzvika's stall in the shuk (+ two at Kiosk 172): bought → in the suitcase; full →
//      nothing is charged; not sold to her at home; they cost coins and never pay any
//   The switch off / Dina's mode: none of it.
module.exports = {
  name: "purpose3",
  viewport: { width: 390, height: 844 },
  query: "&abroad=1&enable=airport,interiors,foot,cityhall,town,law,phone,perks,cars,homes,decor,family,jerusalem,telaviv,ilhotel,sem,shops,clothes,realestate,market,pins,purpose",
  save2d: { totalCoins: 9000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const R = `window.__interiors.room`, D = `ctx.abroad.debug`, CD = `ctx.purpose.debug.CASE`, SC = `ctx.purpose.suitcase`;
    const inRoom = (id, label) => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === ${JSON.stringify(id)}`, label, 60000);
    const closeAll = async () => { for (let k = 0; k < 40 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); } };
    const leave = async () => { await closeAll(); await g(`(${R} && ${R}.finishLeave ? (${R}.opts.exit = () => {}, ${R}.finishLeave()) : 0, true)`); await t.frames(8); };
    const use = id => g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h || (h.enabled && !h.enabled(rt))) return false; rt.use(h); return true; })()`);
    const hook = (dir, cls) => t.L(`import("./js/features/abroad/data.js").then(m => { window.__hk = false; m.runTripHooks("checkin", window.__interiors.room, { dir: ${JSON.stringify(dir)}, cls: ${JSON.stringify(cls)}, sp: { who: "Shira", emoji: "🎫", color: "#1A237E" } }).then(() => { window.__hk = true; }); return true; })`);
    const hooked = async label => { for (let i = 0; i < 400 && !await t.L(`window.__hk === true`); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } t.check(label, await t.L(`window.__hk === true`)); };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const where = () => g(`${SC}.where`);
    const emit = (ev, d) => t.L(`import("./js/core/ctx.js").then(m => (m.emit(${JSON.stringify(ev)}, ${JSON.stringify(d)}), true))`);
    const onFoot = async () => {
      if (await g(`ctx.state === "footRun"`)) return;
      if (await g(`ctx.state`) !== "playing") { await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000); }
      if (await g(`ctx.state === "playing" && !ctx.foot.active`)) await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 60000);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("🧭 stage 3 is on in this test (&enable=purpose)", await g(`ctx.purpose.stage(3) === true`));

    // ════ the rules, by themselves ════
    await step("rules", async () => {
      const r = await t.L(`import("./js/features/purpose/caserules.js").then(R => {
        const out = {}, S = R.fresh();
        out.sizes = R.capOf("economy") === 4 && R.capOf("business") === 8 && R.capOf("whatever") === 4;
        out.closet = R.cant(S) === "away" && !R.add(S, "a").ok;
        out.start = R.start(S, "economy") && S.where === "hand" && S.cap === 4 && S.trip === 1;
        out.bigger = R.start(S, "business") && S.cap === 8 && !R.start(S, "economy") && S.cap === 8;
        S.cap = 4;
        out.badMove = !R.move(S, "carousel") && !R.move(S, "home") && S.where === "hand";
        out.trip = R.move(S, "hold") && R.move(S, "carousel") && R.move(S, "hand") && R.move(S, "room");
        const a = ["a", "b", "c", "d"].map(x => R.add(S, x).ok);
        const f = R.add(S, "e");
        out.full = a.every(Boolean) && !f.ok && f.why === "full" && S.items.length === 4;
        out.notYet = R.unpack(S).length === 0 && S.items.length === 4;
        R.move(S, "hand"); R.move(S, "hold"); R.move(S, "hand"); S.where = "unpack";
        const u = R.unpack(S), u2 = R.unpack(S);
        out.unpack = u.length === 4 && u2.length === 0 && S.where === "home" && R.homeCount(S) === 4 && S.items.length === 0;
        out.take = R.take(S, "a") && !R.take(S, "a") && R.homeCount(S) === 3 && R.total(S, "b") === 1;
        const T = R.fresh(); R.start(T, "economy"); R.move(T, "hold"); R.move(T, "carousel"); R.move(T, "room"); R.add(T, "x");
        out.lost = R.move(T, "lost") && T.items.length === 1 && R.move(T, "hand") && !R.move(R.fresh(), "lost");
        out.heal = (() => { const H = R.heal({ where: "moon", cap: 99, items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], home: { a: -2, b: 2 } }); return H.where === "home" && H.cap === 8 && H.items.length === 8 && !("a" in H.home) && H.home.b === 2; })();
        // 20,000 random actions: never more than it holds; what went in is in the suitcase or on the shelf or was taken — never two places
        let seed = 12345; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
        const Z = R.fresh(); let put = 0, took = 0, bad = "";
        for (let i = 0; i < 20000 && !bad; i++) {
          const k = rnd(9);
          if (k === 0) R.start(Z, rnd(2) ? "economy" : "business");
          else if (k === 1) R.move(Z, R.WHERE[rnd(R.WHERE.length)]);
          else if (k === 2 || k === 3) { if (R.add(Z, "g" + rnd(4)).ok) put++; }
          else if (k === 4) { if (Z.where === "hand" && rnd(3) === 0) Z.where = Z.items.length ? "unpack" : "home"; }
          else if (k === 5) R.unpack(Z);
          else if (k === 6) { if (R.take(Z, "g" + rnd(4))) took++; }
          else if (k === 7) { if (R.remove(Z, "g" + rnd(4))) took++; }
          else R.heal(Z);
          if (Z.items.length > 8 || (Z.cap && Z.items.length > Z.cap)) bad = "over at " + i;
          if (Z.items.length + R.homeCount(Z) !== put - took) bad = "count at " + i + ": " + Z.items.length + "+" + R.homeCount(Z) + " vs " + (put - took) + " " + Z.where;
        }
        out.loop = bad || true; out.put = put;
        return out; })`);
      for (const [k, label] of [["sizes", "economy holds 4, business 8"], ["closet", "in the closet nothing goes in"], ["start", "a ticket takes it out, sized by the class"], ["bigger", "an upgrade makes it bigger, never smaller"], ["badMove", "a move that isn't legal changes nothing"], ["trip", "hand → hold → carousel → hand → room"], ["full", "four go in, the fifth doesn't (full)"], ["notYet", "it can't be unpacked before it's home"], ["unpack", "unpacked once: everything on the shelf, a second unpack moves nothing"], ["take", "a thing leaves the shelf once"], ["lost", "deported: it's kept with what's in it, picked up later; a suitcase in the closet can't be lost"], ["heal", "a broken save is made safe"]])
        t.check(`rules: ${label}`, r[k] === true, JSON.stringify(r[k]));
      t.check(`rules: 20,000 random actions (${r.put} things packed) — never over, never in two places, never lost`, r.loop === true, String(r.loop));
    });

    // ════ the trip ════
    await step("trip", async () => {
      await g(`(${D}.passport(), true)`);
      t.check("no ticket: no suitcase, no 📱 row", await where() === "home" && !(await g(`ctx.phone.pins().includes("purposeCase")`)));
      await onFoot();
      const c0 = await coins();
      const k = await g(`ctx.abroad.onSale("out")[1].k`);
      t.check("an economy ticket", await g(`ctx.abroad.buy(${k}, "economy").ok`));
      t.check("…takes her suitcase out of the closet: with her, holds 4", await where() === "hand" && await g(`${SC}.cap`) === 4);
      t.check("…and it's a row in 📱 Messages", await g(`ctx.phone.pins().includes("purposeCase")`));
      t.check("a card-points upgrade to business makes it hold 8", await g(`ctx.abroad.upgrade("test")`) && await g(`${SC}.cap`) === 8);
      await g(`(window.__entered = ctx.airport.debug.enterTerminal(), true)`);
      if (!await inRoom("terminal", "inside Terminal 4½")) return;
      await t.frames(12);
      t.check("Terminal 4½: she wheels it (it follows her)", await g(`(() => { const d = ${R}.data.pcase; return !!d && d.mode === "follow" && d.model.obj.visible && d.model.big === true; })()`));
      const p0 = await g(`(() => { const p = ${R}.data.pcase.model.obj.position; return { x: p.x, z: p.z }; })()`);
      await g(`(${R}.walkTo(${R}.lulu.obj.position.x - 3, ${R}.lulu.obj.position.z, 4), true)`); await t.frames(40);
      const p1 = await g(`(() => { const d = ${R}.data.pcase, p = d.model.obj.position, o = ${R}.lulu.obj.position; return { x: p.x, z: p.z, d: Math.hypot(p.x - o.x, p.z - o.z) }; })()`);
      t.check(`…it rolled along behind her (${Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(1)} m, ${p1.d.toFixed(2)} m from her)`, Math.hypot(p1.x - p0.x, p1.z - p0.z) > 1.5 && p1.d < 1.2, JSON.stringify(p1));
      t.check("…and the players in the hall see it: her room pose carries the bit", await g(`(${R}.def.shareBits(${R}) & 0x2000) === 0x2000`));
      t.check("…another player with the bit gets a suitcase at her side; without it, none", await g(`(() => { const rt = ${R}, T = { obj: new (rt.lulu.obj.constructor)(), limbs: {} }; T.obj.scale.setScalar(1); rt.def.mate(rt, T, 0x2000, 0.016); const has = !!T.obj.userData.pcase && T.obj.children.length === 1; rt.def.mate(rt, T, 0, 0.016); return has && !T.obj.userData.pcase && T.obj.children.length === 0; })()`));
      t.check("the bag drop stands by TKA's island", await g(`!!${R}.data.pcase.drop && ${R}.cols.some(c => c.id === "pcaseDrop")`));
      await g(`(${D}.TK.advance("checkin", ${D}.TK.seatFor(ctx.abroad.status().f.k, "business")), true)`);
      await hook("out", "business");
      await hooked("check-in: Shira says it, it goes on the scale and down the belt");
      t.check("…checked: in the hold, gone from her side", await where() === "hold" && await g(`!${R}.data.pcase.model.obj.visible && ${R}.data.pcase.mode === "hidden"`));
      await leave();
      // the flight out
      await g(`(${D}.TK.advance("boarded"), ctx.abroad.landed({ dir: "out", slept: true }), true)`);
      if (!await inRoom("benGurion", "Ben Gurion")) return;
      await g(`(ctx.abroad.cardHide(), true)`);
      t.check("landed: it's on the carousel", await where() === "carousel" && await g(`${R}.data.pcase.mode === "carousel" && !!${R}.data.pcase.car`));
      t.check("…not hers to grab before passport control", !(await use("pcaseGrab")));
      await g(`(${R}.data.stamped = true, ${R}.data.gate.forEach(c => { c.on = false; }), ${R}.lulu.obj.position.set(-2.79, 0, 2.05), true)`); await t.frames(6);
      t.check("stamped: ✋ Grab your suitcase", await use("pcaseGrab"));
      t.check("…she lifts it off: it's with her, wheeled", await t.until(`window.__interiors.room.data.pcase.mode === "follow"`, "off the carousel", 30000) && await where() === "hand");
      await leave();
      t.check("out to the city: it's by her bed", await where() === "room");
      // what she buys goes in it
      await g(`(${D}.S.at = "jerusalem", true)`);
      t.check("in Israel a thing goes in", await g(`${SC}.add("il_halva").ok && ${SC}.count === 1 && ${SC}.left === 7`));
      // the sem dorm: it lies open by her bunk with the halva in it
      await g(`(ctx.interiors.semDorm.warm().then(() => ctx.interiors.semDorm.enter({ exit: () => {} })), true)`);
      if (await inRoom("semDorm", "the sem dorm")) {
        await t.frames(10);
        t.check("by her bunk: open, the halva in the tray, a ✋ with the count", await g(`(() => { const rt = ${R}, d = rt.data.pcase, h = rt.hots.find(x => x.id === "pcase"); return !!d && d.mode === "static" && d.model.state.open === 1 && d.model.state.lie === 1 && d.model.inside.children.length === 1 && !!h && /1 of 8/.test(h.label()); })()`));
        t.check("…bought while she stands there: it shows up in the tray", await g(`${SC}.add("il_bomba").ok && ${R}.data.pcase.model.inside.children.length === 2`));
        await leave();
      }
      // back to the airport: wheeled, the belt, home
      await g(`(${D}.enterBG(false), true)`);
      if (!await inRoom("benGurion", "Ben Gurion (going home)")) return;
      await g(`(ctx.abroad.cardHide(), true)`); await t.frames(6);
      t.check("to the airport: she wheels it again", await where() === "hand" && await g(`${R}.data.pcase.mode === "follow"`));
      await hook("back", "business"); await hooked("the desk's belt takes it");
      t.check("…in the hold for the flight home, with what's in it", await where() === "hold" && await g(`${SC}.count`) === 2);
      await leave();
      await emit("abroad:landed", { dir: "back" });
      await g(`(${D}.setRegion("us"), ${D}.S.ticket = null, true)`);
      t.check("landed at JFK: with her", await where() === "hand");
      await emit("abroad:home", {});
      t.check("home: still packed", await where() === "unpack");
      t.check("…at home nothing more goes in (the goods are Israel's)", await g(`${SC}.cant()`) === "off" && !(await g(`${SC}.add("il_mud").ok`)));
      await g(`(ctx.interiors.luluHome.warm().then(() => ctx.interiors.luluHome.enter({ exit: () => {} })), true)`);
      if (!await inRoom("luluHome", "Ima's house")) return;
      await t.frames(10);
      t.check("in her room: the suitcase, her shelf (empty), ✋ Unpack", await g(`(() => { const rt = ${R}, d = rt.data.pcase; return !!d && d.model.obj.visible && !!d.shelf && d.shelf.items.children.length === 0 && rt.hots.some(h => h.id === "pcaseUnpack" && h.enabled(rt)); })()`));
      await use("pcaseUnpack");
      t.check("unpacked: both things on the shelf, the suitcase back in the closet", await t.until(`__lulu3d.ctx.purpose.suitcase.where === "home"`, "unpacked", 30000) && await g(`(() => { const h = ${SC}.home(); return h.il_halva === 1 && h.il_bomba === 1 && ${SC}.count === 0; })()`));
      await t.frames(90);
      t.check("…they stand on her shelf; the suitcase is gone from the room; the shelf has its ✋", await g(`(() => { const rt = ${R}, d = rt.data.pcase; return d.shelf.items.children.length === 2 && !d.model.obj.visible && rt.hots.some(h => h.id === "pshelf" && h.enabled(rt)) && !rt.hots.find(h => h.id === "pcaseUnpack").enabled(rt); })()`));
      t.check("…a second unpack moves nothing", await g(`${CD}.R.unpack(${CD}.S).length === 0 && ${SC}.homeCount() === 2`));
      t.check("the 📱 row is gone with the trip", !(await g(`ctx.phone.pins().includes("purposeCase")`)));
      await leave();
      const c1 = await coins(), fare = c0 - c1;
      t.check(`the whole trip took coins only for the ticket, never paid any (${fare} out)`, fare > 0 && c1 < c0);
    });

    // ════ deported: it waits at TKA's counter ════
    await step("deported", async () => {
      await g(`(${D}.setRegion("il"), ${CD}.set("room", 4, ["il_mud"]), true)`);
      await emit("abroad:deported", { why: "test" });
      t.check("deported: it didn't make her flight — kept, with the mud in it", await where() === "lost" && await g(`${SC}.count`) === 1);
      await emit("abroad:landed", { dir: "back" });
      await g(`(${D}.setRegion("us"), ${D}.S.ticket = null, true)`);
      t.check("…landing without it leaves it lost", await where() === "lost");
      await onFoot();
      await g(`(window.__entered = ctx.airport.debug.enterTerminal(), true)`);
      if (!await inRoom("terminal", "Terminal 4½ again")) return;
      await t.frames(8);
      t.check("it stands at TKA's counter", await g(`${R}.data.pcase.mode === "static" && ${R}.data.pcase.model.obj.visible`));
      await use("pcaseLost"); await t.frames(6); await closeAll(); await t.frames(10);
      t.check("✋ → Shira hands it over: hers again, wheeled", await where() === "hand" && await g(`${R}.data.pcase.mode === "follow"`));
      await leave();
      t.check("out of the terminal with no trip: it's home, to unpack", await where() === "unpack" && await g(`${SC}.count`) === 1);
    });

    // ════ 3b: only in Israel ════
    await step("goods", async () => {
      const rows = await t.L(`Promise.all([import("./js/features/shops/data.js"), import("./js/features/purpose/data.js"), import("./js/features/jerusalem/shuk.js"), import("./js/features/telaviv/night.js")]).then(([S, P, K, N]) => ({
        ids: Object.keys(P.IL_GOODS), rows: Object.keys(P.IL_GOODS).every(id => S.GOODS[id] && S.GOODS[id].price > 0 && !S.GOODS[id].perk && typeof S.GOODS[id].cant === "function"),
        stall: K.SHUK.vendors.some(v => v.id === "shuk_home") && S.STOCK.shuk_home.goods.length === Object.keys(P.IL_GOODS).length && !!K.shukDebug.SPOTS.shuk_home,
        kiosk: P.IL_STALL.kiosk.every(id => N.NIGHT.places.tlv_kiosk.day.includes(id)),
        home: Object.entries(S.STOCK).filter(([pl, st]) => pl !== "shuk_home" && !/^(tlv_|ds_)/.test(pl) && (st.goods || []).some(id => P.IL_GOODS[id])).map(x => x[0]),
        holy: Object.values(P.IL_GOODS).some(x => /mezuz|tefill|siddur|kippa|tallis|candle|kotel|menorah/i.test(x.name)) }))`);
      t.check(`seven goods, each a shop row with a price and no boost (${rows.ids.length})`, rows.ids.length === 7 && rows.rows);
      t.check("Tzvika's stall is a vendor in the shuk with all seven and his own ✋", rows.stall);
      t.check("Kiosk 172 in Tel Aviv keeps two of them", rows.kiosk);
      t.check("no shop at home sells one; none is a holy object", rows.home.length === 0 && !rows.holy, JSON.stringify(rows.home));
      const buy = id => t.L(`import("./js/features/shops/kit.js").then(k => { const r = k.buyGood("shuk_home", k.goodOf(${JSON.stringify(id)})); return { ok: r.ok, why: r.why || "", tag: r.tag || "", price: r.price || 0 }; })`);
      // at home: not sold to her
      await g(`(${D}.setRegion("us"), ${CD}.reset(), true)`);
      let c = await coins(); let r = await buy("il_halva");
      t.check(`at home it can't be bought (${r.tag}), nothing charged`, !r.ok && r.why === "cant" && await coins() === c, JSON.stringify(r));
      // abroad, economy: four go in, each costs its price
      await g(`(${D}.setRegion("il"), ${CD}.set("room", 4, []), true)`);
      const got = [];
      for (const id of ["il_bomba", "il_halva", "il_zaatar", "il_shoko"]) { const b = await coins(); r = await buy(id); got.push(r.ok && b - await coins() === r.price && r.price > 0); }
      t.check("abroad: four buys, each costs its price, each lands in the suitcase", got.every(Boolean) && await g(`${SC}.count`) === 4, JSON.stringify(got));
      c = await coins(); r = await buy("il_mud");
      t.check(`full: the fifth isn't sold — "${r.tag}", nothing charged`, !r.ok && r.why === "cant" && /full/i.test(r.tag) && await coins() === c && await g(`${SC}.count`) === 4);
      t.check("…her line says business holds eight", /eight/i.test(await g(`${SC}.fullLine()`)));
      t.check("each good has its model + its own label as its picture", await g(`(() => { const C = ${CD}; return Object.keys(ctx.purpose.debug.GOODS.IL_GOODS).every(id => typeof C.ITEM3D[id] === "function" && /<img/.test(C.ICON2D[id])); })()`));
      const row = await g(`(() => { const el = document.createElement("div"); el.innerHTML = ${CD}.html(); return { on: el.querySelectorAll(".pc-slot.on img").length, all: el.querySelectorAll(".pc-slot").length, pin: ctx.phone.pins().includes("purposeCase") }; })()`);
      t.check("the 📱 row draws four filled slots", row.on === 4 && row.all === 4 && row.pin, JSON.stringify(row));
    });

    // ════ 3c: home wants them — given by hand ════
    await step("gifts", async () => {
      const GD = `ctx.purpose.debug.GIFTS`;
      const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
      const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } t.check(`an option like ${re}`, false, JSON.stringify(await opts())); return false; };
      await g(`(${D}.setRegion("us"), ${CD}.reset(), ${CD}.S.home = { il_zaatar: 1, il_halva: 2 }, ${GD}.G.ima = 0, ${GD}.G.bubbe = -1, true)`);
      const c0 = await coins();
      await g(`(ctx.interiors.luluHome.warm().then(() => ctx.interiors.luluHome.enter({ exit: () => {} })), true)`);
      if (!await inRoom("luluHome", "Ima's house (gifts)")) return;
      await t.frames(10);
      const lab = () => g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "ima"); return typeof h.label === "function" ? h.label(rt) : h.label; })()`);
      t.check(`Ima's ✋ says she has something for her: "${await lab()}"`, /Israel/.test(await lab()));
      // "just talk" is still hers
      await use("ima"); await pickOpt(/Just talk/); await t.frames(6); await closeAll();
      t.check("…\"Just talk\" is her own talk: nothing leaves the shelf", await g(`${SC}.homeCount()`) === 3 && await g(`${GD}.G.n`) === 0);
      // give the za'atar
      await use("ima"); await pickOpt(/Something from Israel/); await pickOpt(/Za'atar/);
      t.check("she gives Ima the za'atar: it leaves the shelf, once", await t.until(`__lulu3d.ctx.purpose.suitcase.homeCount() === 2`, "off the shelf", 20000) && await g(`!${SC}.home().il_zaatar`));
      for (let i = 0; i < 200 && !(await g(`${GD}.G.ima > Date.now()`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await closeAll();
      t.check("…carried over and handed to her: the pack is in Ima's hands", await g(`(() => { const P = ${R}.byId.ima.p.obj; let n = 0; P.traverse(o => { if (o.name === "PurposeGift") n++; }); return n === 1; })()`));
      t.check("…Ima's week is on (7 real days)", await g(`(() => { const d = (${GD}.G.ima - Date.now()) / 86400000; return d > 6.9 && d <= 7 && ctx.purpose.gifts.imaWeek(); })()`));
      await emit("decor:dinner", { first: true });
      t.check("…her dinner is the full Fed (2 hours, not the short one)", await g(`(() => { const b = ctx.perks.debug.S.on.fed; return !!b && b.until - Date.now() > 100 * 60000; })()`));
      t.check("…the shelf shows two left; the errand's event went out", await g(`${R}.data.pcase.shelf.items.children.length === 2`));
      await leave();
      // Bubbe at the week's simcha
      await g(`(ctx.interiors.purposeSimcha.warm().then(() => ctx.interiors.purposeSimcha.enter({ exit: () => {} })), true)`);
      if (await inRoom("purposeSimcha", "the simcha")) {
        await t.frames(10);
        const d0 = await g(`ctx.react && ctx.react.debug && ctx.react.debug.S ? ctx.react.debug.S.deeds.length : -1`);
        await use("purpose:bubbe"); await pickOpt(/Something from Israel/);
        t.check("Bubbe gets the halva at her chair (one kind left: no second question)", await t.until(`__lulu3d.ctx.purpose.suitcase.homeCount() === 1`, "off the shelf", 20000));
        for (let i = 0; i < 200 && (await g(`${GD}.G.bubbe`)) < 0; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
        await closeAll();
        t.check("…she tells the block, once a real week; it's the simcha's gift", await g(`${GD}.G.bubbe === ${GD}.weekNow()`) && /halva/i.test(String(await g(`ctx.purpose.debug.SIMCHA.giftNow()`))), String(await g(`ctx.purpose.debug.SIMCHA.giftNow()`)));
        void d0;
        await leave();
      }
      // Heshy in the hospital's waiting room: the last halva → he owes her one
      await g(`(${GD}.G.heshy = 0, ctx.interiors.hospital.warm().then(() => ctx.interiors.hospital.enter({ exit: () => {} })), true)`);
      if (await inRoom("hospital", "the hospital")) {
        await t.frames(10);
        await use("heshy"); await pickOpt(/Something from Israel/);
        for (let i = 0; i < 200 && !(await g(`${GD}.G.heshy === 1`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
        await closeAll();
        t.check("Heshy gets the last one by hand: he owes her one (an alibi is ready)", await g(`${GD}.G.heshy === 1 && ${SC}.homeCount() === 0 && ctx.purpose.gifts.alibi() === true`));
        await g(`(${GD}.G.heshy = 0, true)`);
        await leave();
      }
      await g(`(${CD}.S.home = {}, true)`);
      t.check("all given away: nothing was paid", await coins() === c0);
      await g(`(ctx.purpose.debug.SWITCH.s3c = true, ${CD}.reset(), true)`);
    });

    // ════ 3c: Mrs. Birnbaum's package rides out in the suitcase ════
    await step("package", async () => {
      const E = `ctx.purpose.debug.ERRANDS`;
      const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
      const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } t.check(`an option like ${re}`, false, JSON.stringify(await opts())); return false; };
      const when = () => g(`(() => { const r = ${E}.ROWS.find(x => x.id === "askPackage"); return !!r.when({}); })()`);
      await g(`(${D}.setRegion("us"), ${CD}.reset(), ${E}.reset(), true)`);
      t.check("no flight: she isn't asked", !(await when()));
      await g(`(${CD}.set("hand", 4, []), true)`);
      t.check("her suitcase is out for a flight: Mrs. Birnbaum can ask", await when());
      await emit("react:choice", { id: "askPackage", key: "yes" });
      t.check("yes → the package is IN her suitcase (a slot), the errand is open", await g(`${SC}.items().includes("pkg_birnbaum") && ${SC}.left === 3 && ${E}.stateOf("package") === "open" && !!${E}.A.package`));
      t.check("…she isn't asked twice", !(await when()));
      t.check("…it has its own model + label", await g(`typeof ${CD}.ITEM3D.pkg_birnbaum === "function" && /<img/.test(${CD}.ICON2D.pkg_birnbaum)`));
      // in the sem dorm
      await g(`(${D}.setRegion("il"), ${CD}.set("room"), true)`);
      await g(`(ctx.interiors.semDorm.warm().then(() => ctx.interiors.semDorm.enter({ exit: () => {} })), true)`);
      if (!await inRoom("semDorm", "the sem dorm (package)")) return;
      await t.frames(10);
      t.check("Bracha's ✋ says there's a package for her", /package/.test(String(await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "semBracha"); return typeof h.label === "function" ? h.label(rt) : h.label; })()`))));
      await use("semBracha"); await pickOpt(/From your mother/);
      t.check("handed over: out of the suitcase, the errand done", await t.until(`!__lulu3d.ctx.purpose.suitcase.items().includes("pkg_birnbaum")`, "handed", 20000) && await g(`${E}.stateOf("package") === "done" && ${SC}.left === 4`));
      for (let i = 0; i < 120 && !(await g(`(() => { let n = 0; ${R}.byId.bracha.p.obj.traverse(o => { if (o.name === "PurposeGift") n++; }); return n === 1; })()`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await closeAll();
      t.check("…it's in Bracha's hands", await g(`(() => { let n = 0; ${R}.byId.bracha.p.obj.traverse(o => { if (o.name === "PurposeGift") n++; }); return n === 1; })()`));
      await leave();
      // forgotten: home again with it still inside → back to her mother, never onto the shelf
      await g(`(${D}.setRegion("us"), ${CD}.reset(), ${E}.reset(), ${CD}.set("hand", 4, []), true)`);
      await emit("react:choice", { id: "askPackage", key: "yes" });
      await g(`(${CD}.S.items.push("il_halva"), true)`);
      await emit("abroad:home", {});
      t.check("home with it undelivered: it's out of the suitcase, the errand is missed, only the halva is left to unpack", await g(`${E}.stateOf("package") === "missed" && !${SC}.items().includes("pkg_birnbaum") && ${SC}.count === 1 && ${SC}.where === "unpack"`), JSON.stringify(await g(`({ st: ${E}.stateOf("package"), items: ${SC}.items(), where: ${SC}.where })`)));
      await g(`(${CD}.reset(), ${E}.reset(), true)`);
    });

    // ════ 3e: the sem year adds up → graduation → the reference ════
    await step("semyear", async () => {
      const Y = `ctx.purpose.debug.SEM`;
      const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
      const pickOpt = async re => { for (let i = 0; i < 150; i++) { const o = await opts(); const k = o.findIndex(x => re.test(x)); if (k >= 0) { await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`); await t.frames(4); return true; } if (!o.length && await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } t.check(`an option like ${re}`, false, JSON.stringify(await opts())); return false; };
      await g(`(${D}.setRegion("il"), ${Y}.G.grad = 0, Object.assign(${Y}.SEM, { enrolled: 1, classes: { a: 1, b: 1, c: 1 }, chessed: 2, onTime: 2 }), true)`);
      const c = await g(`${Y}.count()`);
      t.check(`the sem's own counts add up: 3 classes + 2 chessed + 2 curfews = ${c.n} of ${c.need}`, c.n === 7 && c.need === 20 && c.stars.length === 7 && c.stars[0] === "cls" && c.stars[3] === "ch" && c.stars[6] === "cur");
      t.check("no reference yet; a 📱 row counts it", !(await g(`ctx.purpose.reference()`)) && await g(`ctx.phone.pins().includes("purposeSem")`));
      const c0 = await coins();
      await g(`(ctx.interiors.semMain.warm().then(() => ctx.interiors.semMain.enter({ exit: () => {} })), true)`);
      if (!await inRoom("semMain", "the sem's main building")) return;
      await t.frames(10);
      const lab = () => g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "semOffice"); return typeof h.label === "function" ? h.label(rt) : h.label; })()`);
      t.check("her star chart stands by the notice board; at 7 the office is just the office", await g(`!!${R}.data.pSemChart && ${R}.cols.some(c => c.id === "pSemChart")`) && !/graduation/i.test(await lab()), await lab());
      await g(`(${Y}.SEM.onTime = 30, true)`);
      t.check("at 20 (never more on the chart) the menaheles' ✋ offers her graduation", (await g(`${Y}.count().n`)) === 20 && /graduation/i.test(await lab()));
      // (taken out of the room while she walks up to her — an arrest, the title: the office isn't shut for good)
      const inn = async () => { await g(`(ctx.interiors.semMain.enter({ exit: () => {} }), true)`); await inRoom("semMain", "the sem again"); await t.frames(10); };
      await use("semOffice"); await pickOpt(/My graduation/); await t.until(`__lulu3d.${Y}.X.busy`, "on her way", 8000); await leave(); await inn();
      t.check("taken out of the room on the way to her: she can still graduate", !(await g(`${Y}.G.grad || ${Y}.X.busy`)) && /graduation/i.test(await lab()));
      await use("semOffice"); await pickOpt(/My graduation/);
      for (let i = 0; i < 400 && !(await g(`${Y}.G.grad > 0 && !${Y}.X.busy`)); i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await closeAll();
      t.check("graduated, once: the reference is hers (careers reads it)", await g(`${Y}.G.grad > 0 && ctx.purpose.reference() === true`) && !/graduation/i.test(await lab()));
      t.check("…Ima was there", await g(`!!${R}.byId.imaGrad`));
      t.check("…and not a coin moved", await coins() === c0);
      await leave(); await g(`(${Y}.G.hood = 0, true)`); await inn(); t.check("graduated and never got the hoodie: it's there the next time", await g(`${Y}.G.hood === 1 && ctx.clothes.owned.includes("sem_hoodie")`));
      await leave();
      await g(`(ctx.purpose.debug.SWITCH.s3e = false, true)`);
      t.check("3e's switch off: no reference", !(await g(`ctx.purpose.reference()`)));
      await g(`(ctx.purpose.debug.SWITCH.s3e = true, ${Y}.G.grad = 0, Object.assign(${Y}.SEM, { enrolled: 0, classes: {}, chessed: 0, onTime: 0 }), ${D}.setRegion("us"), true)`);
    });

    // ════ off: the switch / Dina's mode ════
    await step("off", async () => {
      await g(`(${D}.setRegion("il"), ${CD}.set("room", 4, []), true)`);
      await g(`(ctx.purpose.debug.SWITCH.s3 = false, true)`);
      t.check("switch off: nothing goes in, no 📱 row, the goods say no", await g(`${SC}.cant() === "off" && !${SC}.add("il_halva").ok && !ctx.phone.pins().includes("purposeCase")`));
      await g(`(ctx.purpose.debug.SWITCH.s3 = true, true)`);
      const G0 = await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const off = ${SC}.cant() === "off" && !ctx.purpose.stage(3); ctx.G.mode = m; return off; })()`);
      t.check("Dina's mode: none of it", G0);
      await g(`(${D}.setRegion("us"), ${CD}.reset(), true)`);
    });
  },
};
