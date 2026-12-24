// 🍺 BUZZ — substances with a purpose (features/buzz, ci/buzz, roadmap 60; the owner 2026-12-06), in the browser:
//   • the switch: off → nothing (no drink at the bar — the old courage spot, no goods on the shelves, no Fixer); Dina → nothing
//   • a drink at the Thirsty Scholar: 12 coins → 😎 Charm (10 % off at the till) + 🥴 Tipsy (a sway on foot); the 3rd →
//     💪 Nerve (a knock on foot costs no heart, once) + 🍻 Too many (the blur) → 🤕 the hangover when it ends (slower on
//     foot) → ☕ coffee clears it · tolerance · the old courage: nothing at the wheel, Nerve on foot (switch off)
//   • at the wheel: the car wanders when impaired; ⚡ AUTO (self-driving) = straight + no DUI; a DUI stop → the breath
//     test → DRIVING UNDER THE INFLUENCE on the sheet → booked (the court's lines + weight are there)
//   • ⚡ Shvitz (the makolet's shelf, 9): faster on foot, nitro refills 3×, timing harder → the crash
//   • 🍫 the brownie (Shmerel's van, 18): slow-motion timing, hungry (slower) until she eats, her list reads funny → sleepy
//     (Rested cut short)
//   • 💊 Zoom (the Fixer's contact, 40 for 2): no jet lag; a dud does nothing; carried at a stop → POSSESSION; JFK's
//     scanner → arrested on the kerb
//   • nothing pays a coin; a phone upright + sideways: the boosts strip overlaps nothing
const W = require("../lib/qawatch.js");

module.exports = {
  name: "buzz",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,foot,town,interiors,law,houseitems,cars,garage,phone,homes,perks,shops,community,underworld,buzz",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors && W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const coins = () => g(`L3.wallet.coins`);
    const room = `window.__interiors.room`;
    const B = `ctx.buzz.debug`;
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { const o = await opts(); if (o.length) await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).pop().click()`); else await t.tap(0); await t.frames(3); } };
    const at = id => g(`(() => { const r = ${room}, h = r && r.hots.find(h => h.id === ${JSON.stringify(id)}); if (!h) return false;
      const o = r.lulu.obj; o.position.x = h.x; o.position.z = h.z + Math.min(h.r * 0.5, 0.6); r.collide(o.position, 0.32); if (r.vel) r.vel.set(0, 0, 0);
      o.rotation.y = Math.atan2(h.x - o.position.x, h.z - o.position.z); return true; })()`);
    const label = id => g(`(() => { const h = ${room}.hots.find(h => h.id === ${JSON.stringify(id)}); return h ? (typeof h.label === "function" ? h.label() : h.label) : null; })()`);
    const playing = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const onFoot = async () => { if (await g(`ctx.foot.active && L3.state === "footRun"`)) return true; await g(`ctx.foot.start("droveOff", { noIntro: true })`); return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000); };
    const has = id => g(`ctx.perks.has(${JSON.stringify(id)})`);
    const end = id => g(`(() => { const b = ctx.perks.debug.S.on[${JSON.stringify(id)}]; if (b) b.until = Date.now() - 1; ${B}.tick(); return true; })()`);
    const footMul = () => t.L(`import("./js/features/foot/bounds.js").then(m => m.speedMul(__lulu3d.ctx.foot.debug.F))`);
    const kit = `import("./js/features/shops/kit.js")`;
    const buyShelf = (place, id) => t.L(`${kit}.then(k => { const gd = k.goodOf(${JSON.stringify(id)}); return gd ? k.buyGood(${JSON.stringify(place)}, gd) : { ok: false, why: "nogood" }; })`);

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return;
    await playing();
    await g(`(ctx.law.hold(99999), ctx.traffic.clear(), ctx.perks.debug.reset(), ${B}.reset(), ctx.earn && ctx.earn.debug && (ctx.earn.today(), ctx.earn.debug.E.paid = ctx.earn.debug.DAY_CAP, ctx.earn.debug.E.small = 1e6), true)`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__coin = []; m.on("coin", e => __coin.push(e)); window.__st = []; m.hook("controls", c => { if (window.__st) { __st.push(c.steer + (c.pull || 0)); if (__st.length > 400) __st.shift(); } }, -99); return true; })`);

    await step("switch", async () => {
      t.check("ctx.buzz is up, on with &enable=buzz ctx.adult on", await g(`!!ctx.buzz && ctx.buzz.on && ctx.adult && ctx.buzz.live()`));
      t.check("the new boosts are on the perks engine", await g(`["tipsy", "nerve", "drunk", "hangover", "shvitz", "crash", "mellow", "hungry", "sleepy", "zoom", "dud"].every(k => ctx.perks.BOOSTS[k] && ctx.perks.BOOSTS[k].mins > 0)`));
      await g(`ctx.buzz.turn(false)`);
      t.check("switch off: nothing to take", (await g(`ctx.buzz.take("drink").ok`)) === false && (await g(`ctx.buzz.take("shvitz").ok`)) === false);
      const stock = await t.L(`${kit}.then(k => [k.stockToday("makolet"), k.stockToday("black")])`);
      t.check("…no Shvitz at the makolet, no brownies at the van", !stock[0].includes("shvitz") && !stock[1].includes("brownie"), JSON.stringify(stock));
      t.check("…no Fixer in Contacts", (await t.L(`import("./js/features/community/calls.js").then(m => m.CONTACTS.filter(c => c.id === "fixer" && (!c.when || c.when())).length)`)) === 0);
      await g(`ctx.buzz.turn(true)`);
      const stock2 = await t.L(`${kit}.then(k => [k.stockToday("makolet"), k.stockToday("black")])`);
      t.check("switch on: Shvitz on the makolet's shelf, the brownie at Shmerel's van", stock2[0].includes("shvitz") && stock2[1].includes("brownie"), JSON.stringify(stock2));
      t.check("…the Fixer in Contacts", (await t.L(`import("./js/features/community/calls.js").then(m => m.CONTACTS.filter(c => c.id === "fixer" && (!c.when || c.when())).length)`)) === 1);
      // the iPhone app's own gate (SWITCH.app — the owner's App Store answer first): native + app off → not live
      t.check("the app gate is open (SWITCH.app true since 2026-12-07 — the owner: iOS and the web are the same)", await g(`${B}.SWITCH.app === true`));
      await t.L(`(window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }, true)`);
      t.check("…inside the iPhone app → live", await g(`ctx.buzz.live()`));
      await g(`(${B}.SWITCH.app = false, true)`);
      t.check("…inside the iPhone app with app: false → not live", (await g(`ctx.buzz.live()`)) === false && (await g(`ctx.buzz.take("drink").ok`)) === false);
      await g(`(${B}.SWITCH.forced = true, true)`);
      t.check("…?buzz=1 forces it on even there (testing)", await g(`ctx.buzz.live()`));
      await g(`(${B}.SWITCH.forced = false, ${B}.SWITCH.app = true, true)`);
      t.check("…app: true → live in the app", await g(`ctx.buzz.live()`));
      await t.L(`(delete window.Capacitor, true)`);
      t.check("…on the web → live", await g(`ctx.buzz.live()`));
      await g(`(window.__mode = ctx.G.mode, ctx.G.mode = "dina", true)`);
      t.check("Dina's mode: none of it", (await g(`ctx.buzz.live()`)) === false && (await g(`ctx.buzz.take("drink").ok`)) === false);
      await g(`(ctx.G.mode = window.__mode, true)`);
    });

    // ── the bar ──
    await step("bar", async () => {
      await playing();
      await g(`(window.__exited = 0, ctx.interiors.bar.enter({ exit: () => { window.__exited++; L3.setState("playing"); } }))`);
      if (!await t.until(`${room} && ${room}.ready && ${room}.def.id === "bar"`, "in the bar", 60000)) return;
      const lb = await label("courage");
      t.check("the old courage spot is the bar's drink: '🍺 A drink · 12 💰'", /A drink · 12/.test(lb), lb);
      const c0 = await coins();
      await at("courage"); await t.frames(3); await t.tap(0);
      for (let k = 0; k < 40 && (await g(`ctx.buzz.drinks()`)) < 1; k++) { await t.frames(4); }
      await t.frames(10);
      await t.shot("bar-drink");
      await closeAll();
      t.check("a drink: −12 coins → 😎 Charm + 🥴 Tipsy", c0 - await coins() === 12 && await has("charm") && await has("tipsy"), `${c0 - await coins()}`);
      // the 2nd + 3rd: too many
      await g(`(window.__p = ctx.buzz.bar(${room}), true)`);
      for (let k = 0; k < 30 && await g(`ctx.buzz.drinks() < 2 || ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(4); }
      t.check("the 2nd drink: Sol teaches the way home ('Let the car drive, mamaleh')", (await g(`${B}.log.some(e => e.ev === "take" && e.n === 2)`)), "");
      await g(`(window.__p = ctx.buzz.bar(${room}), true)`);
      for (let k = 0; k < 30 && await g(`ctx.buzz.drinks() < 3 || ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(4); }
      await closeAll();
      t.check("the 3rd: 💪 Nerve + 🍻 Too many", await has("nerve") && await has("drunk"), JSON.stringify(await g(`ctx.perks.list().map(b => b.id)`)));
      t.check("…three drinks cost 36", c0 - await coins() === 36, String(c0 - await coins()));
      t.check("Big Schlomo steps aside with Nerve up", await g(`!!${room}.hots.find(h => h.id === "bouncer").__buzz`));
      await g(`(${room}.leave(), true)`);
      await t.until(`__lulu3d.state === "playing"`, "out of the bar", 20000);
    });

    await step("drunk", async () => {
      await g(`${B}.tick()`);
      t.check("too many: the signs blur (body.buzz-blur)", await t.L(`document.body.classList.contains("buzz-blur")`));
      const c0 = await coins();
      await t.L(`import("./js/features/garage/buy.js").then(m => m.buyExtra("test", "x", 100))`);
      t.check("😎 Charm from a drink: 10 % off at the till (Sal's haggle pays the same way)", c0 - await coins() === 90, String(c0 - await coins()));
      t.check("…people open up at a door (homes' talk odds +)", (await g(`ctx.buzz.talk()`)) > 0);
      // the wander at the wheel
      await playing();
      await g(`(window.__st = [], ctx.G.selfDriving = false, true)`);
      await t.frames(90);
      const st = await g(`window.__st.slice()`);
      const amp = Math.max(...st.map(Math.abs));
      t.check("impaired at the wheel: the car wanders (no hands on the wheel)", amp > 0.08, amp.toFixed(3));
      await t.shot("wobbly-drive");
      await g(`(window.__st = [], ctx.G.selfDriving = true, true)`);
      await t.frames(60);
      const st2 = await g(`window.__st.slice()`);
      t.check("⚡ AUTO (self-driving): straight — no wander", Math.max(0, ...st2.map(Math.abs)) < 0.02, Math.max(0, ...st2.map(Math.abs)).toFixed(3));
      t.check("…and never a DUI", (await t.L(`import("./js/features/buzz/law.js").then(m => m.duiBlocked())`)) === "auto");
      await g(`(ctx.G.selfDriving = false, true)`);
      // Nerve on foot: a knock costs no heart, once
      await onFoot();
      await g(`(ctx.G.hearts = ctx.G.maxHearts, ctx.G.invT = 0, true)`);
      const h0 = await g(`ctx.G.hearts`);
      await g(`ctx.foot.bump({ h: 0, speed: 6 })`);
      await t.frames(100);
      t.check("💪 Nerve: a car's knock on foot costs no heart — and uses it up", await g(`ctx.G.hearts`) === h0 && !(await has("nerve")), `${h0} → ${await g(`ctx.G.hearts`)}`);
      await g(`(ctx.G.invT = 0, ctx.foot.bump({ h: 0, speed: 6 }), true)`);
      await t.frames(100);
      t.check("…the next one does", await g(`ctx.G.hearts`) === h0 - 1);
      await g(`(ctx.G.hearts = ctx.G.maxHearts, true)`);
      // the sway
      const rz = []; for (let k = 0; k < 8; k++) { await t.frames(5); rz.push(await g(`ctx.foot.debug.F.lulu.obj.rotation.z`)); }
      t.check("🥴 the sway on foot she can see", Math.max(...rz.map(Math.abs)) > 0.02, JSON.stringify(rz.map(x => +x.toFixed(3))));
      await t.shot("tipsy-foot");
      // the hangover
      const a = await footMul();
      await end("drunk");
      t.check("when too many ends: 🤕 the hangover", await has("hangover"));
      const b = await footMul();
      t.check("…slower on foot (× 0.85)", Math.abs(b / a - 0.85) < 0.01, `${a} → ${b}`);
      await g(`ctx.perks.give("coffee", { quiet: true })`);
      t.check("☕ coffee clears it", !(await has("hangover")));
      await g(`(ctx.perks.clear("coffee"), true)`);
      await end("tipsy"); await end("charm"); await g(`${B}.tick()`);
      t.check("…and the blur's gone with it", !(await t.L(`document.body.classList.contains("buzz-blur")`)));
    });

    await step("tolerance", async () => {
      // (drinks: a 3rd Shvitz this fast is landing 4's ceiling — buzzhabit tests that)
      await g(`(${B}.S.doses = {}, true)`);
      for (let k = 0; k < 3; k++) await g(`ctx.buzz.take("drink")`);
      const last = await g(`${B}.log.filter(e => e.ev === "take" && e.id === "drink").slice(-1)[0]`);
      t.check("tolerance: a 3rd drink in a short while — its upside gives a fifth of the time", last && Math.abs(last.mul - 0.2) < 1e-9, JSON.stringify(last));
      for (const k of ["drunk", "tipsy", "charm", "nerve", "hangover"]) await end(k);
      await g(`(${B}.S.after = {}, ${B}.S.doses = {}, true)`);
      await end("hangover");
    });

    await step("old courage", async () => {
      // the switch off: the bar's old "liquid courage" — no longer anything at the wheel; Nerve on foot
      await playing();
      await g(`ctx.buzz.turn(false)`);
      await g(`(window.__exited = 0, ctx.interiors.bar.enter({ exit: () => { window.__exited++; L3.setState("playing"); } }))`);
      if (!await t.until(`${room} && ${room}.ready && ${room}.def.id === "bar"`, "in the bar (switch off)", 60000)) return;
      const lb = await label("courage");
      t.check("switch off: the spot is the old 'Liquid courage' — 💪 nerve on foot", /Liquid courage/.test(lb) && /foot/.test(lb), lb);
      const c0 = await coins();
      await at("courage"); await t.frames(3); await t.tap(0);
      for (let k = 0; k < 30 && !(await has("nerve")); k++) await t.frames(4);
      await closeAll();
      t.check("…35 coins → 💪 Nerve", c0 - await coins() === 35 && await has("nerve"));
      await g(`(${room}.leave(), true)`);
      await t.until(`__lulu3d.state === "playing"`, "out of the bar", 20000);
      await t.frames(6);
      const h0 = await g(`ctx.G.hearts`);
      await g(`(ctx.G.invT = 0, L3.damage(1, "test", "test"))`);
      t.check("the courage is GONE at the wheel: a crash costs a heart", (await g(`ctx.G.hearts`)) === h0 - 1, `${h0} → ${await g(`ctx.G.hearts`)}`);
      t.check("…no COURAGE ×2 chip", !(await t.L(`[...document.querySelectorAll(".int-meter")].some(e => e.offsetParent && /COURAGE/.test(e.textContent))`)));
      t.check("…Nerve still waiting for her on foot", await has("nerve"));
      await g(`(ctx.G.hearts = ctx.G.maxHearts, ctx.perks.clear("nerve"), true)`);
      await g(`ctx.buzz.turn(true)`);
    });

    await step("shvitz", async () => {
      await playing();
      const c0 = await coins();
      const r = await buyShelf("makolet", "shvitz");
      t.check("⚡ Shvitz off the makolet's shelf: 9 coins", r.ok && c0 - await coins() === 9 && await has("shvitz"), JSON.stringify(r));
      // the nitro refills 3×
      const rate = async () => { await g(`(ctx.G.boost = 0, ctx.G.boosting = false, true)`); const t0 = await g(`ctx.time`); await t.frames(60); return (await g(`ctx.G.boost`)) / Math.max(1e-6, (await g(`ctx.time`)) - t0); };
      const r1 = await rate();
      await g(`ctx.perks.clear("shvitz")`);
      const r0 = await rate();
      t.check("…the nitro refills ~3× as fast", r1 / r0 > 2.4 && r1 / r0 < 3.6, `${r0.toFixed(4)} → ${r1.toFixed(4)}`);
      await g(`(ctx.buzz.debug.give("shvitz", 6), true)`);
      t.check("…jittery hands: timing mini-games harder (needle × 1.3, target × 0.75)", await g(`(() => { const T = ctx.buzz.timing(); return Math.abs(T.speed - 1.3) < 1e-9 && Math.abs(T.zone - 0.75) < 1e-9; })()`));
      await onFoot();
      await g(`(ctx.perks.clear("shvitz"), ${B}.S.after = {}, ctx.perks.clear("crash"), true)`);
      const a = await footMul();
      await g(`(ctx.buzz.debug.give("shvitz", 6), ${B}.S.after.crash = true, true)`);
      const b = await footMul();
      t.check("…20 % faster on foot", Math.abs(b / a - 1.2) < 0.01, `${a} → ${b}`);
      await end("shvitz");
      t.check("then the crash", await has("crash"));
      const c = await footMul();
      t.check("…slower on foot (× 0.85) until it wears off", Math.abs(c / a - 0.85) < 0.01, `${a} → ${c}`);
      await end("crash");
      t.check("…and it ends", !(await has("crash")));
    });

    await step("brownie", async () => {
      await onFoot();
      const a = await footMul();
      const c0 = await coins();
      const r = await buyShelf("black", "brownie");
      t.check("🍫 the brownie from Shmerel's van: 18 coins → Mellow + Hungry", r.ok && c0 - await coins() === 18 && await has("mellow") && await has("hungry"), JSON.stringify(r));
      t.check("…slow-motion timing (needle × 0.6, target × 1.4)", await g(`(() => { const T = ctx.buzz.timing(); return Math.abs(T.speed - 0.6) < 1e-9 && Math.abs(T.zone - 1.4) < 1e-9; })()`));
      const hw = await g(`(() => { const T = ctx.buzz.timing(); return { s: T.speed, z: T.zone }; })()`);
      t.check("…hotwiring gets easier: foot's needle reads it", hw.s < 1 && hw.z > 1);
      const b = await footMul();
      t.check("🤤 hungry: slower on foot (× 0.9)", Math.abs(b / a - 0.9) < 0.01, `${a} → ${b}`);
      // her list reads funny
      await t.L(`(() => { const d = document.createElement("div"); d.className = "day-chip"; d.id = "bzTestChip"; d.innerHTML = "📝 <small>🥛 Milk from the makolet</small>"; document.body.appendChild(d); return true; })()`);
      await g(`${B}.tick()`);
      const sc = await t.L(`document.querySelector("#bzTestChip small").textContent`);
      t.check("…her list reads scrambled", sc !== "🥛 Milk from the makolet" && /M/.test(sc), sc);
      await g(`ctx.perks.give("fed", { quiet: true, mins: 1 })`);
      t.check("eating ends the hunger", !(await has("hungry")));
      await g(`ctx.perks.give("rested", { quiet: true })`);
      await end("mellow");
      await g(`${B}.tick()`);
      t.check("…the list reads right again", (await t.L(`document.querySelector("#bzTestChip small").textContent`)) === "🥛 Milk from the makolet");
      await t.L(`(document.querySelector("#bzTestChip").remove(), true)`);
      t.check("then 😪 sleepy", await has("sleepy"));
      const left = await g(`ctx.perks.list().find(b => b.id === "rested").left`);
      t.check("…Rested wears off early (≤ 3 min left)", left <= 180, String(left));
      for (const k of ["sleepy", "rested", "fed"]) await end(k);
      await playing();
    });

    await step("zoom", async () => {
      await g(`(${B}.BZ.force.fake = false, ${B}.S.pills = 0, true)`);
      const c0 = await coins();
      const r = await g(`ctx.buzz.buyZoom()`);
      t.check("💊 the Fixer: a pack of 2 'Zoom' for 40, carried", r.ok && c0 - await coins() === 40 && await g(`ctx.buzz.pills`) === 2, JSON.stringify(r));
      t.check("…in her pocket: 📱 💬 Messages › 💊 In her pocket", await g(`ctx.phone.pins().includes("buzzPocket")`));
      await g(`ctx.buzz.take("zoom")`);
      t.check("take one: Zoom on, one left", await has("zoom") && await g(`ctx.buzz.pills`) === 1);
      await g(`ctx.perks.give("jetlag", { quiet: true, mins: 10 })`);
      t.check("…no jet lag after a flight", !(await has("jetlag")));
      await end("zoom");
      await g(`(${B}.S.fake = true, true)`);
      await g(`ctx.buzz.take("zoom")`);
      t.check("a dud: nothing happens (the row says so)", await has("dud") && !(await has("zoom")));
      await end("dud");
      // JFK's scanner with them in her pocket → arrested out on the kerb
      await g(`(${B}.BZ.force.fake = false, ctx.buzz.buyZoom(), true)`);
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("airport:scanned", {}); return true; })`);
      t.check("JFK's BEEP-O-MATIC finds them: gone from her pocket", await g(`ctx.buzz.pills`) === 0 && await t.L(`import("./js/features/buzz/law.js").then(m => m.lawDebug.airport)`));
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("state", { from: "interior", to: "playing", data: {} }); return true; })`);
      await t.until(`__lulu3d.state === "lawArrest" || __lulu3d.state === "lawJail"`, "arrested after the terminal", 8000);
      t.check("…arrested: POSSESSION OF ZOOM PILLS (AT AN AIRPORT)", await g(`(ctx.stateData.charges || []).some(c => /POSSESSION OF ZOOM/.test(c))`), JSON.stringify(await g(`ctx.stateData.charges`)));
      await g(`(L3.setState("title"), true)`);
      await t.frames(10);
      await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.wanted = []; s.lockup = null; }); return true; })`);
    });

    await step("dui", async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run again", 60000);
      await playing();
      await g(`(ctx.traffic.clear(), ${B}.BZ.force.fake = false, ${B}.BZ.force.dui = false, ctx.buzz.buyZoom(), ctx.buzz.debug.give("tipsy", 25), ctx.buzz.debug.give("drunk", 30), true)`);
      for (let k = 0; k < 40 && await g(`ctx.car.speed < 12`); k++) { await t.hold(7, 1); await t.frames(8); }
      t.check("a DUI stop can happen (impaired, the highway, no chase)", (await t.L(`import("./js/features/buzz/law.js").then(m => m.duiBlocked())`)) === "", await t.L(`import("./js/features/buzz/law.js").then(m => m.duiBlocked())`));
      await t.L(`import("./js/features/buzz/law.js").then(m => m.duiStop())`);
      await t.until(`__lulu3d.state === "lawBust"`, "pulled over", 5000);
      let shot = false;
      for (let k = 0; k < 120 && await g(`L3.state === "lawBust"`); k++) {
        await t.frames(10);
        if (!shot && /polka|Blow/.test(await t.L(`document.body.innerText`))) { shot = true; await t.shot("dui-breath-test"); }
      }
      t.check("the breath test plays (a cartoon beat)", shot);
      await t.until(`__lulu3d.state === "lawArrest" || __lulu3d.state === "lawJail"`, "booked", 20000);
      const ch = await g(`ctx.stateData && ctx.stateData.charges`);
      t.check("→ DRIVING UNDER THE INFLUENCE on the sheet", (ch || []).includes("DRIVING UNDER THE INFLUENCE"), JSON.stringify(ch));
      t.check("…searched: POSSESSION OF ZOOM PILLS too, the pills gone", (ch || []).includes("POSSESSION OF ZOOM PILLS") && await g(`ctx.buzz.pills`) === 0, JSON.stringify(ch));
      const ld = await t.L(`import("./js/features/law/data.js").then(m => ({ w: m.CHARGE_WEIGHT["DRIVING UNDER THE INFLUENCE"], d: m.CHARGE_DEFENSE.some(x => x.key === "UNDER THE INFLUENCE"), c: m.CHARGE_DIALOGUE.some(x => x.key === "UNDER THE INFLUENCE") }))`);
      t.check("…a charge like its neighbours: weight 2 (the fine), the cop's lines, a defence in court", ld.w === 2 && ld.d && ld.c, JSON.stringify(ld));
      await g(`(L3.setState("title"), true)`);
      await t.frames(10);
      await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.wanted = []; s.lockup = null; }); return true; })`);
    });

    await step("no coins", async () => {
      const paid = await g(`window.__coin.filter(e => e.n > 0).map(e => e.why)`);
      t.check("nothing in buzz pays coins", !paid.some(w => /buzz|drink|shvitz|brownie|zoom/i.test(String(w))), JSON.stringify(paid));
      t.check("never below 0", await coins() >= 0);
    });

    await step("hud", async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run (hud)", 60000);
      await onFoot();
      for (const id of ["charm", "tipsy", "nerve", "drunk", "shvitz", "mellow"]) await g(`ctx.buzz.debug.give(${JSON.stringify(id)}, 10)`);
      await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
      for (const [w, h] of [[390, 844], [844, 390]]) {
        await t.page.setViewportSize({ width: w, height: h });
        await g(`(ctx.applySettings && ctx.applySettings(), true)`);
        await t.frames(30);
        const m = await t.L(`(() => { const s = document.querySelector(".perk-strip"); if (!s) return { out: ["no strip"], right: 0 }; const pill = s.parentElement, a = pill.getBoundingClientRect(), out = [];
          const vis = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity < 0.1 || n.classList.contains("hidden")) return false; } return true; };
          for (const e of document.querySelectorAll("#hud .hud-top, #hud .trip, #tripLabel, #pauseBtn, #phoneBtn, #slot-left > *, #slot-center > *, #objLine > *, #hud .speedo, #stickBase, #footPad .tbtn, #touchExtra button, #slot-right > *")) {
            if (!vis(e) || e.contains(pill)) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
            const ox = Math.min(a.right, r.right) - Math.max(a.left, r.left), oy = Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top);
            if (ox > 2 && oy > 2) out.push((e.id || e.className) + " " + Math.round(ox) + "x" + Math.round(oy)); }
          return { out, right: Math.round(a.right), txt: s.textContent }; })()`);
        t.check(`${w}×${h}: what's in her system (the boosts strip) overlaps nothing`, !m.out.length && m.right <= w, JSON.stringify(m));
        await t.shot(`hud-${w}x${h}`);
      }
      // the 📱 row says what's in her system and when it wears off
      // (every buzz boost's emoji has a drawing in core/icons.js — an undrawable one among words is hidden, ci/artpass)
      const undrawn = await t.L(`import("./js/core/icons.js").then(m => Object.values(__lulu3d.ctx.perks.BOOSTS).filter(b => ["tipsy","nerve","drunk","hangover","shvitz","crash","mellow","hungry","sleepy","zoom","dud","jitters","coma","craving"].some(k => __lulu3d.ctx.perks.BOOSTS[k] === b)).map(b => b.emoji).filter(e => !m.emojiIcon(e)))`);
      t.check("every buzz boost's emoji has a drawn icon (💊 🤕 🐌 🤤 😪 🫨 🥱 too)", !undrawn.length, JSON.stringify(undrawn));
      for (const id of ["hangover", "crash", "hungry", "sleepy", "zoom", "jitters", "coma"]) await g(`ctx.buzz.debug.give(${JSON.stringify(id)}, 10)`);
      await g(`(ctx.phone.openPhone("mine"), true)`);      // (ci/phone: her things live in 🔑 My stuff)
      await t.frames(20);
      // (lookpass6 F: in Messages the Boosts row is a small tile on the "Your stuff" shelf — its line of times is not drawn
      //  there any more; the boosts with their times are the rows the tile opens. Each row's picture must be a DRAWN glyph.)
      await t.L(`(() => { const b = document.querySelector('#lpApp [data-pin="perks"]'); if (b) b.click(); return !!b; })()`);
      await t.frames(20);
      await t.L(`(() => { const m = document.querySelector("#lpApp .lp-more"); if (m) m.click(); return !!m; })()`);      // (ci/phone: a long list folds — open it all)
      await t.frames(4);
      const row = await t.L(`(() => { const rows = [...document.querySelectorAll("#lpApp .lp-perk")]; if (!rows.length) return null;
        const glyphs = rows.filter(r => { const v = r.querySelector(".lp-av svg"); return v && v.getBoundingClientRect().width > 0; }).length;
        return { parts: rows.length, glyphs, hidden: document.querySelectorAll("#lpApp .lp-perk .lp-av .ie-x").length, txt: rows.map(r => r.querySelector("b").textContent).join(" | ").slice(0, 200) }; })()`);
      t.check("📱 › Boosts: every boost shows a glyph next to its time (none hidden)", row && row.parts >= 7 && row.glyphs >= row.parts && row.hidden === 0, JSON.stringify(row));
      await t.shot("phone-boosts");
      await g(`(ctx.phone.closePhone(), true)`);
      await t.page.setViewportSize({ width: 1280, height: 720 });
    });
  },
};
