// 🌙 AN EVENING OUT (ci/polish-connect part 6): a shop where BUY IT is the big button (it was "Pocket it"), a bench at the coach stop
// where she can be seen and says how long, somebody's own words whole on the ✋, and a bed she really lies down in.
module.exports = {
  name: "evening", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,town,foot,homes,shops,storefronts,interiors,useit,usables,coach,rides,phone,pins,perks,decor,houseitems,crime,law&randomCalls=0",
  save2d: { totalCoins: 300, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 3, drives: 2, wayHint: 1 } } },
  async run(t) {
    const g = t.game, step = async (n, fn) => { try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const room = `window.__interiors.room`, put = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); return true; })()`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos`, "on foot at home", 60000)) return;
    await t.frames(20);

    await step("whole words", async () => {
      const w = await t.L(`import("./js/hud.js").then(H => ['⌚ "Psst — wanna buy a watch?"', "🚗 GET IN — let's go!"].map(s => { const d = document.createElement("div"); d.innerHTML = H.promptWords(s); for (const e of d.querySelectorAll(".ic-vh")) e.remove(); return d.textContent; }))`);
      t.check("the watch man's own words are whole on the ✋ (it read just \"Psst); a tail of ours is still dropped", /wanna buy a watch/.test(w[0]) && !/let's go/.test(w[1]), w.join(" | "));
    });

    await step("the bench", async () => {
      const c = await g(`ctx.pins.target("midwood:coach")`);
      await g(`(ctx.coach.debug.CO.force.service = "ok", true)`);          // (the coach rests by the real calendar: on a Saturday she only said "No coaches today")
      await put(c.x + 1, c.z); await t.frames(60);
      const s = await g(`(() => { const s = ctx.coach.debug.CO.stop && ctx.coach.debug.CO.stop.seat; return s && { x: s.x, z: s.z, rot: s.rot, cam: s.cam || null }; })()`);
      t.check("the coach stop's bench brings its own picture, from the street side", !!s && !!s.cam && (s.cam.from.x - s.x) * Math.sin(s.rot) + (s.cam.from.z - s.z) * Math.cos(s.rot) > 2, JSON.stringify(s));
      await g(`(() => { const s = ctx.coach.debug.CO.stop.seat; ctx.useit.debug.sit(ctx.useit.debug.seatsNear().find(b => Math.hypot(b.x - s.x, b.z - s.z) < 0.5) || s); return true; })()`);
      const said = await t.until(`[...document.querySelectorAll(".fbub")].some(e => /board says \\d+:\\d\\d|It's HERE/.test(e.textContent) && !e.classList.contains("calm-off"))`, "she says how long", 9000);
      t.check("…she always says how long it is", said);
      await g(`(ctx.useit.getUp && ctx.useit.getUp(), true)`);
      t.check("…and gets up when it comes", await t.until(`!__lulu3d.ctx.useit.sitting`, "up", 6000));
    });

    await step("buy it", async () => {
      const s = await g(`ctx.town.spot("pizza")`); await put(s.x + s.nx * 0.4, s.z + s.nz * 0.4); await t.frames(20);
      if (await g("L3.state") === "footRun") await t.tap(0);
      if (!await t.until(`__lulu3d.state === "interior" && ${room} && ${room}.ready`, "in the pizza shop", 30000)) return;
      await t.frames(20);
      // two steps off the counter she can already ask for a slice
      await g(`(() => { const r = ${room}, h = r.hots.find(q => q.id === "counter"); r.lulu.obj.position.set(h.x, 0, h.z + 0.75); r.lulu.obj.rotation.y = Math.PI; return true; })()`); await t.frames(4);
      t.check("a step away from the counter the ✋ is there", !!(await g(`${room}.near && /counter|good:/.test(${room}.near.id)`)), String(await g(`${room}.near && ${room}.near.id`)));
      await g(`(${room}.use(${room}.hots.find(q => q.id === "counter")), true)`); await t.frames(30);
      const b = await t.L(`[...document.querySelectorAll(".shops-card .menu .btn")].filter(e => e.getBoundingClientRect().height > 8).map(e => ({ s: e.textContent.trim(), w: Math.round(e.getBoundingClientRect().width), b: Math.round(e.getBoundingClientRect().bottom) }))`);
      t.check("BUY IT, with the price, is the first and widest button; Pocket it isn't", b.length >= 3 && /^Buy it · \d/.test(b[0].s) && b[0].w > b[1].w * 1.6 && /Pocket/.test(b[1].s), JSON.stringify(b));
      await t.page.setViewportSize({ width: 740, height: 360 }); await t.frames(10);
      const low = await t.L(`Math.max(...[...document.querySelectorAll(".shops-card .menu .btn")].map(e => e.getBoundingClientRect().bottom))`);
      t.check("…and sideways every button is on the screen", low <= 360, String(low)); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(6);
      const c0 = await g("L3.wallet.coins"); await t.L(`(document.querySelector('.shops-card [data-spbtn="buy"]') || { click() {} }).click()`); await t.frames(6);
      t.check("…one press and it's hers, paid", (await g("L3.wallet.coins")) < c0, `${c0} → ${await g("L3.wallet.coins")}`);
      // a double tap is one buy (two pairs of Kumquat Buds for one hurried thumb); a moment later she may well want another
      const one = c0 - await g("L3.wallet.coins"), hungry = () => g(`(ctx.G.shopsSnack = false, ctx.G.hearts = 1, true)`), buy = `(document.querySelector('.shops-card [data-spbtn="buy"]') || { click() {} }).click()`; await t.frames(40); await hungry(); const c1 = await g("L3.wallet.coins"); await t.L(`(${buy}, ${buy}, true)`); await t.frames(6); const c2 = await g("L3.wallet.coins");
      await t.frames(40); await hungry(); await t.L(`(${buy}, true)`); await t.frames(6); const c3 = await g("L3.wallet.coins");
      t.check(`…two quick presses buy one, a third later buys again (${one}: ${c1} → ${c2} → ${c3})`, c1 - c2 > 0 && c1 - c2 <= one * 1.5 && c2 - c3 > 0);
      await t.tap(1); await t.frames(20); await g(`(${room} && ${room}.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out again", 20000);
    });

    await step("the bed", async () => {
      await g(`(L3.setState("title"), true)`); await t.frames(10); await t.click(/PLAY/); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos`, "home", 60000); await t.frames(20);
      await g(`(ctx.decor && ctx.decor.enter ? ctx.decor.enter() : (ctx.interiors.luluHome && ctx.interiors.luluHome.enter({ exit() { } })), true)`);
      if (!await t.until(`__lulu3d.state === "interior" && ${room} && ${room}.ready && ${room}.hots.some(h => h.id === "perks:imaBed")`, "in Ima's house", 30000)) return;
      await t.frames(20);
      await g(`(() => { const r = ${room}, h = r.hots.find(q => q.id === "perks:imaBed"); r.lulu.obj.position.set(h.x, 0, h.z + 0.3); r.use(h); return true; })()`);
      t.check("she lies down in it, on the bed, face up", await t.until(`(() => { const o = ${room}.lulu.obj; return o.rotation.x < -1.4 && o.position.y > 0.4; })()`, "lying down", 8000));
      await t.frames(20); const cam = await g(`(() => { const r = ${room}, o = r.lulu.obj, c = r.set.camera.position; return c.z - o.position.z; })()`);
      t.check("…seen from the foot of the bed", cam > 1, String(cam));
      // (tucked in: from low at the foot end, straight at her knees and hem, the first thing met is the blanket)
      const hid = await t.L(`import("three").then(T => { const r = ${room}, o = r.lulu.obj, q = r.scene ? r.scene.getObjectByName("PerksBlanket") : (() => { let n = o; while (n.parent) n = n.parent; return n.getObjectByName("PerksBlanket"); })(); if (!q) return "no blanket";
        q.updateMatrixWorld(true); const c = new T.Raycaster(), at = new T.Vector3(), from = new T.Vector3(); let miss = 0, n = 0;
        for (const h of [0.15, 0.6, 1.4]) for (const x of [-0.8, 0, 0.8]) for (const [a, b] of [[0.05, 0.12], [0.3, 0.1], [0.5, 0.2], [0.75, 0.2]]) { from.set(o.position.x + x, o.position.y + h, o.position.z + 1.2); at.set(o.position.x, o.position.y + b, o.position.z - a).sub(from).normalize(); c.set(from, at); n++; if (!c.intersectObject(q).length) miss++; }
        return miss + " of " + n; })`);
      t.check("…with the blanket over her shoes, legs and skirt", /^0 of/.test(hid), hid);
      t.check("…and is on her feet again, rested", await t.until(`${room}.lulu.obj.rotation.x === 0 && ${room}.lulu.obj.position.y < 0.05 && __lulu3d.ctx.perks.has("rested") && !${room}.busy`, "up and rested", 12000));
    });
  },
};
