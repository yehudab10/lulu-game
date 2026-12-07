// ⚡ THE AUTO BUTTON ON A PHONE (features/dealers/schlep.js — the owner, 2026-12-06: "full self driving on tushla cars
// should be more accessible and maybe be in place of the boost button instead of digging around in settings menu").
// In a Tushla the 🔥 NITRO touch button is ⚡ AUTO. A real finger on it:
//   • sideways 844×390: the button is there, on screen, reads AUTO, clear of the pedals + the other small buttons
//   • a tap → the car drives itself (the button turns green, reads MY TURN); a tap again → hers
//   • upright 390×844: the same button, on screen
//   • in a petrol car (the pink one) it is 🔥 NITRO again
// (the rules — no subscription, ❚❚ › Subscribe, a controller's RB — are in scripts/tests3d/dealers.js › selfdrive)
module.exports = {
  name: "autobutton",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,law",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink", "tushla_nu"], selectedSkin: "tushla_nu", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise" })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return;
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
    if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
    await g(`(ctx.law.hold(99999), true)`);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.frames(6);      // (a finger on the glass: the touch layout)
    if (await g(`ctx.town && ctx.town.active`)) { await g(`(ctx.town.leave ? ctx.town.leave({ quiet: true }) : 0, true)`); await t.frames(10); }
    t.check("a Tushla under her + the ⚡ subscription", await g(`ctx.car.skinKey === "tushla_nu"`) && (await g(`ctx.dealers.schlep.subscribe().ok`)) === true);
    await t.frames(20);
    const look = () => t.L(`(() => { const tb = document.getElementById("tBoost"); if (!tb) return null; const r = tb.getBoundingClientRect(), cs = getComputedStyle(tb);
      const seen = b => { const q = b.getBoundingClientRect(), c = getComputedStyle(b); return q.width > 10 && q.height > 10 && c.display !== "none" && c.visibility !== "hidden"; };
      const others = [...document.querySelectorAll(".tbtn, #touchExtra button, #pauseBtn, #phoneBtn")].filter(b => b !== tb && seen(b)).map(b => b.getBoundingClientRect());
      return { txt: tb.textContent, shown: seen(tb) && r.width > 30 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === tb || (seen(tb) && tb.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))), on: document.body.classList.contains("ev-auto-on"),
        inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, r: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
        hits: others.filter(o => !(o.right <= r.left || r.right <= o.left || o.bottom <= r.top || r.bottom <= o.top)).length }; })()`);
    const tapIt = async () => { await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); const b = await t.L(`(() => { const r = document.getElementById("tBoost").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
      await t.page.touchscreen.tap(b[0], b[1]); await t.frames(8); };
    let L = await look();
    t.check("sideways: the ⚡ AUTO button is where NITRO sits — shown, on screen, touching no other button", !!L && L.shown && L.inView && /AUTO/.test(L.txt) && !L.on && L.hits === 0, JSON.stringify(L));
    if (!L || !L.shown) return;
    if (t.shot) await t.shot("sideways-off");
    const inTown = await g(`!!(ctx.town && ctx.town.active)`);
    await tapIt();
    L = await look();
    const why = await g(`ctx.dealers.schlep.debug.why`);
    t.check(`a tap → the car drives itself; the button reads MY TURN${inTown ? " (in town: only with a 📍 ping)" : ""}`, inTown ? why === "town" || why === "away" || L.on : await g(`ctx.dealers.schlep.on && ctx.G.selfDriving === true`) && L.on && /MY TURN/.test(L.txt) && L.hits === 0, JSON.stringify(L) + " why=" + why);
    await t.frames(60);
    if (t.shot) await t.shot("sideways-on");
    if (await g(`ctx.dealers.schlep.on`)) {
      await tapIt();
      L = await look();
      t.check("a tap again → hers; the button reads AUTO", !await g(`ctx.dealers.schlep.on`) && !L.on && /AUTO/.test(L.txt), JSON.stringify(L));
    }
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(10);
    L = await look();
    t.check("upright: the same button, on screen, touching no other button", !!L && L.shown && L.inView && /AUTO/.test(L.txt) && L.hits === 0, JSON.stringify(L));
    if (t.shot) await t.shot("upright-off");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(6);
    // a petrol car: NITRO again
    await g(`(() => { try { ctx.car.setSkin ? ctx.car.setSkin("pink") : (ctx.car.skinKey = "pink"); } catch (e) { ctx.car.skinKey = "pink"; } return true; })()`);
    await t.frames(10);
    L = await look();
    t.check("a petrol car: the button is 🔥 NITRO again", !!L && /NITRO/.test(L.txt) && !L.on, JSON.stringify(L));
    // a BORROWED petrol car while her own is a Tushla: its body rides on her car — still NITRO, and it has its nitro
    await g(`(ctx.car.setSkin("tushla_nu"), true)`); await t.frames(10);
    L = await look();
    const evBack = !!L && /AUTO/.test(L.txt) && await g(`ctx.G.evCar === true`);
    await g(`(ctx.G.borrowed = "sedan", true)`); await t.frames(10);
    L = await look();
    const B = await g(`({ ev: ctx.G.evCar, cls: document.body.classList.contains("ev-auto") || document.body.classList.contains("ev-car"), lab: (document.querySelector("#hud .boost-label") || {}).textContent || "" })`);
    t.check("a borrowed petrol car over her Tushla: 🔥 NITRO, not AUTO — and nitro works (not an electric car)", evBack && !!L && /NITRO/.test(L.txt) && !/AUTO/.test(L.txt) && B.ev === false && !B.cls && !/AUTO/.test(B.lab), JSON.stringify({ evBack, L, B }));
    await g(`(ctx.G.borrowed = null, true)`); await t.frames(10);
    L = await look();
    t.check("…back in her own Tushla: AUTO again", !!L && /AUTO/.test(L.txt), JSON.stringify(L));
  },
};
