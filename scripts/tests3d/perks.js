// ✨ PERKS (features/perks, ci/perks; the owner 2026-12-04: "why he'd ever buy a house or get a room in a hotel and besides
// for bragging rights idk either"):
//   • the core: give / has / list / clear, real-time boosts that END; the quiet strip in the coins pill (HUD Clean hides it);
//     📱 › 💬 Messages › ✨ Boosts
//   • each boost's effect is real: 😴 a crash forgiven once · 🍽️ hearts come back (≤ 2) · ☕ faster on foot · 😎 10 % off at
//     the till (≤ 150) · 🕶️ a cop's look lands slower
//   • her own home: the bed → rested (once a real day), the fridge → fed, the 📦 stash (bag ↔ stash, 12), the 🚓 hide-out
//     (cops after her → cooled; one right behind → not), her cars by her home never towed; Ima's dinner → a short fed;
//     the realtor's buy line says what a home gives
//   • the bar: Sol's menu, a tip (charged, capped, a real safe lead that lands in a town), a round → charm, darts scoring
//   • JFK: the check-in desks sell lay low (heat gone, once a day), duty-free → boosts, long-term parking never towed
//   • ctx.perks.stay() (the hotel's hand-off) · nothing here PAYS coins · a phone upright + sideways: the strip overlaps nothing
module.exports = {
  name: "perks",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,foot,town,interiors,airport,realestate,decor,law,houseitems,cars,garage,phone,homes,perks",
  save2d: { totalCoins: 60000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink", "tushla_nu"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => g(`L3.wallet.coins`);
    const room = `window.__interiors.room`;
    const dialog = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    /** Click through dialogue (picking pickRe when options show) until code holds. */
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
    /** Stand at hotspot id facing it → the prompt is that one? */
    const at = id => g(`(() => { const r = ${room}, h = r && r.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return false;
      const o = r.lulu.obj; o.position.x = h.x; o.position.z = h.z + Math.min(h.r * 0.5, 0.6); r.collide(o.position, 0.32); if (r.vel) r.vel.set(0, 0, 0);
      o.rotation.y = Math.atan2(h.x - o.position.x, h.z - o.position.z); return true; })()`);
    const near = () => g(`(${room} && ${room}.near) ? ${room}.near.id : null`);
    const label = id => g(`(() => { const h = ${room}.hots.find(h => h.id === ${JSON.stringify(id)}); return h ? (typeof h.label === "function" ? h.label() : h.label) : null; })()`);
    const playing = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const onFoot = async () => { if (await g(`ctx.foot.active && L3.state === "footRun"`)) return true; await g(`ctx.foot.start("droveOff", { noIntro: true })`); return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000); };

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return;
    await playing();
    await g(`(ctx.law.hold(99999), ctx.traffic.clear(), ctx.earn && ctx.earn.debug && (ctx.earn.today(), ctx.earn.debug.E.paid = ctx.earn.debug.DAY_CAP, ctx.earn.debug.E.small = 1e6), ctx.perks.debug.reset(), true)`);
    // every coin event while the test runs: nothing in perks may ever PAY one
    await t.L(`import("./js/core/ctx.js").then(m => { window.__coin = []; m.on("coin", e => __coin.push(e)); return true; })`);

    await step("core", async () => {
      t.check("ctx.perks is up: five boosts as data", await g(`!!ctx.perks && ["rested", "fed", "coffee", "charm", "lowkey"].every(k => ctx.perks.BOOSTS[k] && ctx.perks.BOOSTS[k].mins > 0)`));
      await g(`ctx.perks.give("charm", { from: "test" })`);
      await t.frames(40);
      const L = await g(`ctx.perks.list()`);
      t.check("give → has + list (left ≈ 15 min, from)", await g(`ctx.perks.has("charm")`) && L.length === 1 && L[0].left > 890 && L[0].left <= 900 && L[0].from === "test", JSON.stringify(L));
      const strip = await t.L(`(document.querySelector(".perk-strip") || {}).textContent || ""`);
      t.check("the strip in the coins pill shows 😎", strip === "😎", strip);
      t.check("…it's hud-secondary (HUD Clean hides it)", await t.L(`!!document.querySelector(".pill .perk-strip.hud-secondary")`));
      await g(`(ctx.perks.debug.S.on.charm.until = Date.now() - 1, true)`);
      await t.frames(40);
      t.check("a boost ENDS: past its time → off + gone from the strip", !(await g(`ctx.perks.has("charm")`)) && (await g(`ctx.perks.list().length`)) === 0 && !(await t.L(`(document.querySelector(".perk-strip") || {}).textContent`)));
      await g(`ctx.perks.give("fed", { mins: 1 })`); await g(`ctx.perks.give("fed", { mins: 30 })`); await g(`ctx.perks.give("fed", { mins: 2 })`);
      const left = await g(`ctx.perks.list()[0].left`);
      t.check("giving again tops up, never shortens", left > 1700 && left <= 1800, String(left));
      await g(`ctx.perks.clear("fed")`);
      t.check("📱 › 💬 Messages › ✨ Boosts is a pinned row", await g(`ctx.phone.pins().includes("perks")`), JSON.stringify(await g(`ctx.phone.pins()`)));
    });

    await step("rested", async () => {
      await playing();
      const hit = () => t.L(`import("./js/core/driving.js").then(m => { const G = __lulu3d.ctx.G; G.invT = 0; return m.damage(1, "test", "test"); })`);
      await g(`(ctx.G.hearts = ctx.G.maxHearts, ctx.perks.give("rested"), true)`);
      const h0 = await g(`ctx.G.hearts`);
      await hit();
      t.check("😴 rested: the next crash costs no heart — and that uses it up", await g(`ctx.G.hearts`) === h0 && !(await g(`ctx.perks.has("rested")`)));
      await hit();
      t.check("…the one after does", await g(`ctx.G.hearts`) === h0 - 1);
      await g(`(ctx.G.hearts = ctx.G.maxHearts, true)`);
    });

    await step("fed", async () => {
      await g(`(ctx.G.hearts = 1, ctx.perks.give("fed"), true)`);
      await g(`ctx.perks.debug.fedTick(30)`);
      t.check("🍽️ fed: nothing before a minute", await g(`ctx.G.hearts`) === 1);
      await g(`ctx.perks.debug.fedTick(31)`);
      t.check("…a heart back after a minute", await g(`ctx.G.hearts`) === 2);
      await g(`ctx.perks.debug.fedTick(61)`);
      await g(`(ctx.G.hearts = 1, ctx.perks.debug.fedTick(61), true)`);
      t.check("…at most 2 a meal", await g(`ctx.G.hearts`) === 1);
      await g(`(ctx.perks.clear("fed"), ctx.G.hearts = ctx.G.maxHearts, true)`);
    });

    await step("lowkey", async () => {
      const m0 = await t.L(`import("./js/features/law/cops.js").then(m => m.copMul("copLook"))`);
      await g(`ctx.perks.give("lowkey")`);
      const m1 = await t.L(`import("./js/features/law/cops.js").then(m => m.copMul("copLook"))`);
      t.check("🕶️ low profile: a cop's look lands at 0.6× the speed", Math.abs(m1 / m0 - 0.6) < 1e-6, `${m0} → ${m1}`);
      await g(`ctx.perks.clear("lowkey")`);
    });

    await step("charm", async () => {
      const buy = p => t.L(`import("./js/features/garage/buy.js").then(m => m.buyExtra("test", "x", ${p}))`);
      let c0 = await coins(); await buy(100);
      t.check("without charm: the price", c0 - await coins() === 100);
      await g(`ctx.perks.give("charm")`);
      c0 = await coins(); await buy(100);
      t.check("😎 charm: 10% off at the till", c0 - await coins() === 90);
      await g(`(ctx.perks.debug.S.on.charm.n = 145, true)`);
      c0 = await coins(); await buy(100);
      t.check("…up to 150 off per charm", c0 - await coins() === 95);
      c0 = await coins(); await buy(100);
      t.check("…then the full price", c0 - await coins() === 100);
      await g(`ctx.perks.clear("charm")`);
    });

    await step("coffee", async () => {
      await onFoot();
      const sp = () => t.L(`import("./js/features/foot/bounds.js").then(m => m.speedMul(__lulu3d.ctx.foot.debug.F))`);
      const a = await sp();
      await g(`ctx.perks.give("coffee")`);
      const b = await sp();
      t.check("☕ coffee: 15% faster on foot", Math.abs(b / a - 1.15) < 1e-6, `${a} → ${b}`);
      await g(`(ctx.perks.debug.S.on.coffee.until = 0, true)`);
      t.check("…and back when it ends", Math.abs(await sp() - a) < 1e-9);
      await playing();
    });

    // ── her own home ──
    let home = null;
    await step("home", async () => {
      await playing();
      await g(`(ctx.town.load("lakewood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000);
      await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.realestate.listings().length > 0`, "in Lakewood with listings", 30000)) return;
      home = await g(`(() => { for (const r of ctx.realestate.listings()) if (ctx.realestate.debug.buyNow(r.id)) return { id: r.id, x: r.ap.x, z: r.ap.z, nx: r.nx, nz: r.nz }; return null; })()`);
      t.check("she buys a home", !!home);
      if (!home) return;
      t.check("the realtor's buy line says what a home gives", /stash/.test(await g(`ctx.perks.homeLine()`)) && /Yours:/.test(await t.L(`import("./js/features/realestate/index.js").then(() => __lulu3d.ctx.perks.homeLine())`)));
      await onFoot();
      await g(`ctx.realestate.goIn(${JSON.stringify(home.id)}, "owner")`);
      if (!await t.until(`__lulu3d.state === "interior" && ${room} && ${room}.ready && ${room}.def.id === "realestateHouse"`, "inside her home", 30000)) return;
      await t.frames(10);
      const bedId = "perks:bed";
      t.check("🛏️ the bed offers sleep", /go to bed|take a nap/i.test(await label(bedId)), await label(bedId));
      t.check("🧊 the fridge offers a meal", /eat/.test(await label("fridge")), await label("fridge"));
      t.check("📦 the boxes are her stash", /stash \(0\/12\)/.test(await label("boxes") || await label("perks:stash") || ""));
      await at(bedId); await t.frames(3);
      t.check("…the bed's ✋ is the one she gets standing there", await near() === bedId, await near());
      if (await at("slot:bed")) { await t.frames(3); t.check("…and decor's \"change the bed\" ✋ in front of it is still decor's", await near() === "slot:bed", await near()); await at(bedId); await t.frames(3); }
      await t.tap(0);
      await talk(`ctx.perks.has("rested")`, "sleeping in her bed makes her rested", /Sleep/);
      await closeAll();
      const u0 = await g(`ctx.perks.debug.S.on.rested.until`);
      await at(bedId); await t.frames(3); await t.tap(0);
      await t.frames(10); await closeAll();
      t.check("…once a real day (again: no top-up)", await g(`ctx.perks.debug.S.on.rested.until`) === u0);
      await at("fridge"); await t.frames(3); await t.tap(0);
      await talk(`ctx.perks.has("fed")`, "the fridge feeds her");
      await closeAll();
      await t.shot("home-inside");
      // the stash: bag → stash → bag
      const item = await g(`Object.keys(ctx.houseitems.debug.ITEMS)[0]`);
      await g(`(ctx.houseitems.debug.clear(), ctx.houseitems.add(${JSON.stringify(item)}, "test", false), true)`);
      t.check("📦 put away: out of the bag, into the stash", await g(`ctx.perks.debug.HOME.stashPut(0)`) && await g(`ctx.houseitems.bag.length`) === 0 && await g(`ctx.perks.stash.length`) === 1);
      t.check("…and back out", await g(`ctx.perks.debug.HOME.stashTake(0)`) && await g(`ctx.houseitems.bag.length`) === 1 && await g(`ctx.perks.stash.length`) === 0);
      await g(`(ctx.perks.debug.S.stash = Array.from({ length: 12 }, () => ({ id: ${JSON.stringify(item)} })), true)`);
      t.check("…12 slots: full is full", !(await g(`ctx.perks.debug.HOME.stashPut(0)`)));
      await g(`(ctx.perks.debug.S.stash = [], ctx.houseitems.debug.clear(), true)`);
      await g(`(${room}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "back outside", 20000);
    });

    await step("hideout", async () => {
      if (!home) return;
      await g(`(ctx.law.addWarrant(["JAYWALKING"]), true)`);
      t.check("(she's wanted)", (await g(`ctx.law.wanted`)) > 0);
      // a cop right behind her: hiding behind her own door doesn't count
      await g(`(ctx.foot.debug.startChase({ x: ctx.foot.pos.x + 3, z: ctx.foot.pos.z }), ctx.foot.debug.F.chase && (ctx.foot.debug.F.chase.dist = 2.5), true)`);
      await g(`ctx.realestate.goIn(${JSON.stringify(home.id)}, "owner")`);
      await t.until(`__lulu3d.state === "interior" && ${room} && ${room}.ready`, "in (chased)", 30000);
      await t.frames(120);
      t.check("🚓 a cop right behind her: still wanted inside", (await g(`ctx.law.wanted`)) > 0);
      await g(`(${room}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "out", 20000);
      await g(`(ctx.foot.debug.F.chase && (ctx.foot.debug.F.chase.giveUp = 0.01), true)`); await t.frames(5);
      await g(`ctx.realestate.goIn(${JSON.stringify(home.id)}, "owner")`);
      await t.until(`__lulu3d.state === "interior" && ${room} && ${room}.ready`, "in (wanted, nobody close)", 30000);
      t.check("🚓 the hide-out: wanted, nobody right behind → the heat's off inside her own home", await t.until(`__lulu3d.ctx.law.wanted === 0`, "cooled", 8000));
      await g(`(${room}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "out", 20000);
    });

    await step("cars", async () => {
      if (!home) return;
      const m = /^([a-z]+):(-?[\d.]+):(-?[\d.]+)$/.exec(home.id);
      const r = await g(`(() => { const D = ctx.cars.debug, S = D.SAVE; S.cars.tushla_nu = { kind: "left", legal: false, day: 0, town: "lakewood", lx: ${+m[2] + 6}, lz: ${+m[3]}, h: 0 }; D.towTick(9999); return S.cars.tushla_nu.kind; })()`);
      t.check("🚗 a car left by her own home (even badly parked, days ago) is never towed", r === "left", r);
      const r2 = await g(`(() => { const D = ctx.cars.debug, S = D.SAVE; S.cars.tushla_nu = { kind: "left", legal: false, day: 0, town: "lakewood", lx: ${+m[2] + 300}, lz: ${+m[3] + 300}, h: 0 }; D.towTick(9999); return S.cars.tushla_nu.kind; })()`);
      t.check("…far from it, the usual rules (towed)", r2 === "impound", r2);
      const span = await g(`ctx.airport && ctx.airport.spans()[0]`);
      if (span) {
        const ok = await g(`ctx.perks.debug.JFKX.atJfk({ hw: { ls: ${span.a + 200}, d: 120, dh: 0 } })`), no = await g(`ctx.perks.debug.JFKX.atJfk({ hw: { ls: ${span.a + 200}, d: 5, dh: 0 } })`), far = await g(`ctx.perks.debug.JFKX.atJfk({ hw: { ls: ${span.a - 3000}, d: 120, dh: 0 } })`);
        t.check("🅿️ JFK's long-term parking: a car in its landside is a safe spot (not the highway, not elsewhere)", ok && !no && !far, JSON.stringify({ ok, no, far }));
      } else t.check("(no airport planned on this build)", true);
      t.check("Ima's dinner → a short fed (once a real day)", await g(`(ctx.perks.clear("fed"), L3.emit("decor:dinner", { first: true }), ctx.perks.has("fed") && ctx.perks.list().find(b => b.id === "fed").left <= 1200)`));
    });

    // ── the bar ──
    await step("bar", async () => {
      await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`);
      await t.frames(10); await playing();
      await g(`(window.__exited = 0, ctx.interiors.bar.enter({ exit: () => { window.__exited++; L3.setState("playing"); } }))`);
      if (!await t.until(`${room} && ${room}.ready && ${room}.def.id === "bar"`, "in the bar", 60000)) return;
      t.check("🍸 Sol's ✋: a seltzer, a tip, a round, darts", /tip/.test(await label("bartender")), await label("bartender"));
      await g(`ctx.perks.clear("charm")`);
      let c0 = await coins();
      await at("bartender"); await t.frames(3); await t.tap(0);
      await talk(`ctx.perks.has("charm")`, "a round for the room → charm", /round/);
      await closeAll();
      t.check("🥂 the round cost 25 and made her charming", c0 - await coins() === 25 && await g(`ctx.perks.has("charm")`));
      await g(`ctx.perks.clear("charm")`);
      c0 = await coins();
      // hot (a warrant on file): the lay-low tip is listed first — not the only one on the menu
      const hot = await t.L(`import("./js/core/save.js").then(m => { __lulu3d.ctx.law.addWarrant("TEST WARRANT"); const k = __lulu3d.ctx.perks.debug.BARX.tipsNow().map(x => x.kind); m.shared.update(s => { s.wanted = []; }); return k; })`);
      t.check("💬 hot: Sol lists the lay-low tip first, and the others too (she picks)", hot[0] === "laylow" && hot.includes("safe"), JSON.stringify(hot));
      await g(`(window.__tip = null, ctx.perks.debug.BARX.buyTip(${room}).then(k => window.__tip = k), true)`);
      await talk(`window.__tip !== null`, "a tip from Sol", /safe/);
      t.check("💬 a tip: 8 coins — a family with a safe, the next time she's in a town", window_ok(await g(`window.__tip`)) && c0 - await coins() === 8 && await g(`!!ctx.perks.debug.S.lead`), String(await g(`window.__tip`)));
      for (let k = 0; k < 2; k++) { await g(`(window.__tip = null, ctx.perks.debug.BARX.buyTip(${room}).then(k => window.__tip = k), true)`); await talk(`window.__tip !== null`, "another tip"); }
      t.check("…≤ 2 a real day (the third is free talk, no charge)", c0 - await coins() <= 16 && await g(`ctx.perks.debug.BARX.tipsToday()`) <= 2);
      const sc = await g(`[[0, 0], [0.2, 0], [0, 0.5], [0.9, 0], [1.2, 0]].map(([x, y]) => ctx.perks.debug.BARX.scoreOf(x, y))`);
      t.check("🎯 darts: bull 50 · 25 · 10 · 5 · a miss 0", JSON.stringify(sc) === "[50,25,10,5,0]", JSON.stringify(sc));
      c0 = await coins();
      await g(`(window.__dart = null, ctx.perks.debug.BARX.darts(${room}).then(p => window.__dart = p), true)`);
      let shot = false;
      for (let k = 0; k < 60 && (await g(`window.__dart === null`)); k++) { await t.frames(12); if (await g(`!!${room}.mode`)) { await t.tap(0); if (!shot) { shot = true; await t.frames(4); await t.shot("bar-darts"); } } else if (await g(`ctx.dialogOpen`)) await t.tap(0); }
      const D = await g(`ctx.perks.debug.BARX.LAST.darts`);
      t.check("…three throws, a score, no coins either way", D && D.hits.length === 3 && D.pts === D.hits.reduce((a, b) => a + b, 0) && await coins() === c0, JSON.stringify(D));
      // 📱 the same game by TAPS on the picture alone (a phone has no pad, and the ✋ button was hidden while the game ran:
      // darts could not be played at all — the owner, 2026-12-21)
      await closeAll();
      await g(`(window.__dart = null, ctx.perks.debug.BARX.LAST.darts = null, ctx.perks.debug.BARX.darts(${room}).then(p => window.__dart = p), true)`);
      let hand = null;
      for (let k = 0; k < 60 && (await g(`window.__dart === null`)); k++) {
        await t.frames(12);
        if (await g(`!!${room}.mode`)) {
          if (hand === null) hand = await g(`(() => { const b = document.getElementById("tx_intTalk"); return !!b && b.style.display !== "none"; })()`);
          await g(`(document.getElementById("scene").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" })), true)`);
        } else if (await g(`ctx.dialogOpen`)) await t.tap(0);
      }
      const D2 = await g(`ctx.perks.debug.BARX.LAST.darts`);
      t.check("📱 darts by taps on the picture alone: three throws land (and the ✋ button is up while it runs)", D2 && D2.hits.length === 3 && hand === true, JSON.stringify({ D2, hand }));
      await closeAll();
      await g(`(${room}.leave(), true)`);
      await t.until(`__lulu3d.state === "playing"`, "out of the bar", 20000);
    });

    await step("lead", async () => {
      if (!(await g(`!!ctx.perks.debug.S.lead`))) { t.check("(no lead pending)", true); return; }
      await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 0 })`);
      await onFoot();
      t.check("…Sol's lead lands in 📱 Notes the next time she's in a town", await t.until(`!__lulu3d.ctx.perks.debug.S.lead`, "lead lands", 30000));
      await g(`(ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); await playing();
    });

    // ── JFK ──
    await step("jfk", async () => {
      if (!(await g(`!!(ctx.airport && ctx.airport.terminal && ctx.airport.debug.enterTerminal)`))) { t.check("(no terminal)", true); return; }
      await onFoot();
      await g(`ctx.airport.terminal.warm()`);
      await t.until(`__lulu3d.ctx.airport.terminal.ready()`, "the hall warms", 90000);
      await g(`(window.__entered = ctx.airport.debug.enterTerminal(), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && ${room} && ${room}.def.id === "terminal" && ${room}.ready`, "in the terminal", 90000)) return;
      await t.frames(20);
      const bad = [];
      for (const id of await g(`${room}.hots.filter(h => !h.enabled || h.enabled(${room})).map(h => h.id)`)) { if (!(await at(id))) continue; await t.frames(2); const n = await near(); if (n !== id && (/^perks:/.test(id) || /^perks:/.test(n || ""))) bad.push(id + "→" + n); }
      t.check("🎫 the ticket stand + 🛍️ the duty-free cart: each ✋ reachable, and they steal no other", !bad.length && await g(`["perks:tickets", "perks:dutyfree"].every(id => ${room}.hots.some(h => h.id === id))`), bad.join(", "));
      let c0 = await coins();
      await at("perks:dutyfree"); await t.frames(3); await t.tap(0);
      await talk(`ctx.perks.has("coffee")`, "an espresso", /espresso/);
      await closeAll();
      t.check("☕ duty-free espresso: 6 coins → coffee", c0 - await coins() === 6);
      // lay low: wanted → a ticket → the heat's gone
      await g(`(ctx.law.addWarrant(["JAYWALKING"]), true)`);
      c0 = await coins();
      await g(`(window.__ll = null, ctx.perks.debug.JFKX.layLow(${room}, ctx.airport.terminal).then(r => window.__ll = r), true)`);
      await talk(`window.__ll !== null`, "lay low", /Fly out/);
      await t.shot("jfk-laylow");
      t.check("🎫 lay low: 90 coins, the heat's off, rested", (await g(`window.__ll`)) === true && c0 - await coins() === 90 && (await g(`ctx.law.wanted`)) === 0 && await g(`ctx.perks.has("rested")`));
      c0 = await coins();
      await g(`(window.__ll = null, ctx.perks.debug.JFKX.layLow(${room}, ctx.airport.terminal).then(r => window.__ll = r), true)`);
      await talk(`window.__ll !== null`, "lay low again");
      t.check("…a second trip the same day is ASKED (the agent's warning) — ‹ Not today: no second charge", (await g(`window.__ll`)) === false && await coins() === c0);
      await closeAll();
      await g(`(${room}.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out of the terminal", 30000);
    });

    await step("hotel", async () => {
      await g(`(ctx.perks.clear("rested"), ctx.perks.clear("fed"), true)`);
      t.check("🏨 ctx.perks.stay(): rested + breakfast, checked in", await g(`ctx.perks.stay({ place: "hotel", tier: 2, nights: 1 })`) && await g(`ctx.perks.has("rested") && ctx.perks.has("fed") && ctx.perks.inStay("hotel")`));
      t.check("…a 2nd-tier room: rested ~3 h", await g(`(() => { const b = ctx.perks.list().find(b => b.id === "rested"); return b.left > 10700 && b.left <= 10800; })()`));
      t.check("…ctx.perks.room(rt) puts the bed + stash ✋ in any room", await g(`(() => { const hs = []; ctx.perks.room({ hot: h => hs.push(h) }, { bed: { x: 0, z: 0 }, stash: { x: 1, z: 1 }, meal: { x: 2, z: 2 } }); return hs.map(h => h.id).join(); })()`) === "perks:bed,perks:stash,perks:meal");
    });

    await step("no coins", async () => {
      const paid = await g(`window.__coin.filter(e => e.n > 0).map(e => e.why)`);
      t.check("nothing in perks pays coins", !paid.some(w => /perk|bar|jfk/.test(String(w))), JSON.stringify(paid));
      t.check("never below 0", await coins() >= 0);
    });

    // ── a phone upright + sideways: the strip in the coins pill overlaps nothing ──
    await step("hud", async () => {
      await onFoot();
      for (const id of ["rested", "fed", "coffee", "charm", "lowkey"]) await g(`ctx.perks.give(${JSON.stringify(id)}, { quiet: true })`);
      await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await g(`(ctx.applySettings && ctx.applySettings(), true)`);
        await t.frames(30);
        const m = await t.L(`(() => { const pill = document.querySelector(".perk-strip").parentElement, a = pill.getBoundingClientRect(), out = [];
          const vis = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.1 || n.classList.contains("hidden")) return false; } return true; };
          for (const e of document.querySelectorAll("#hud .hud-top, #hud .trip, #tripLabel, #pauseBtn, #phoneBtn, #slot-left > *, #slot-center > *, #objLine > *, #hud .speedo, #stickBase, #footPad .tbtn, #touchExtra button, #slot-right > *")) {
            if (!vis(e) || e.contains(pill)) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
            const ox = Math.min(a.right, r.right) - Math.max(a.left, r.left), oy = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
            if (ox > 2 && oy > 2) out.push((e.id || e.className) + " " + Math.round(ox) + "x" + Math.round(oy)); }
          return { out, w: Math.round(a.width), right: Math.round(a.right), txt: document.querySelector(".perk-strip").textContent }; })()`);
        t.check(`${w}×${h}: the five boosts in the coins pill overlap nothing on the HUD`, !m.out.length && m.right <= w, JSON.stringify(m));
        await t.shot(`hud-${w}x${h}`);
      }
      await t.page.setViewportSize({ width: 1280, height: 720 });
    });

    function window_ok(k) { return k === "safe" || k === "firstjob" || k === "laylow"; }
  },
};
