// 🌭 features/route — the FOOD CART (slice 3): bought from Mottel, portions from the dock, the pitch by Glatt Mahal (Midwood),
// the permit's offer at City Hall's Permits window (rule 13), THE LUNCH LINE played on the touch buttons (the right dish pays
// its price, a wrong one pays nothing, the line's people stand at the cart), no lunch outside lunch hours / on Shabbos, the
// crooked road (no permit → Malka: a fine, the cart packs up), golden rule 5 (only a served customer pays). Upright + sideways.
module.exports = {
  name: "routecart",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,law,atmos,world,seasons,market,route,phone,cityhall",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    try { await this.body(t); }
    catch (e) { t.check("routecart threw", false, String(e && e.stack || e).slice(0, 600)); }
  },
  async body(t) {
    const g = t.game, K = `ctx.route.cart`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const label = () => g(`(ctx.foot.debug.interactables() || {}).label || ""`);
    const tapDish = i => t.L(`(() => { const b = document.querySelector('#rt-line .row button[data-i="${i}"]'); if (!b) return false; b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); return true; })()`);
    await g(`(L3.setState("playing"), true)`); await t.frames(3);
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "into Midwood", 8000);
    await t.frames(20);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);

    const c0 = await coins();
    t.check("🧰 Mottel sells the cart (−900) and cart cases (−60 → 30 portions)", await g(`ctx.route.debug && (() => { const D = ${K}; return true; })()`) && await t.L(`import("./js/features/route/cart.js").then(m => m.mottelDo("cart") === "cart" && m.mottelDo("cases") === "cases" && m.mottelDo("cases") === "cases")`) && await coins() === c0 - 900 - 120 && await g(`${K}.C().portions === 60`));
    const later = await t.L(`import("./js/features/route/cart.js").then(m => { const c = __lulu3d.ctx.route.cart.C(), keep = Object.assign({}, c), out = []; const after = h => { c.portions = 60; c.at = Date.now() - h * 36e5; m.mottelDo("cases"); return c.portions - 30; }; for (const h of [0.001, 24, 240]) out.push(after(h)); Object.assign(c, keep); return out; })`);
    t.check("🌭 a second later nothing has gone bad, a day later some has, ten days later more", later[0] === 60 && later[1] < 60 && later[2] < later[1] && later[2] >= 0, JSON.stringify(later));
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.add(180); })`);
    await t.frames(10);
    const pp = await g(`${K}.pitchPos()`);
    t.check("🌭 the cart stands at its pitch on Avenue L", !!pp && await g(`!!${K}.W.mesh && !!${K}.W.mesh.parent`));
    if (!pp) return;
    t.check("📝 City Hall's Permits window offers her a food-cart permit (rule 13: an offer, not a fixed order)", await t.L(`import("./js/features/cityhall/lobby.js").then(m => m.windowOffers("permits", {}).some(o => /food-cart permit/i.test(o.label)))`));
    const put = (x, z, face) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; if (ctx.foot.obj) { ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = ${face}; } F.h = F.camYaw = ${face}; if (ctx.cam.free) ctx.cam.free.yaw = ${face}; return true; })()`);
    await put(pp.her.x, pp.her.z, pp.rot); await t.frames(6);
    t.check(`✋ at the cart: "${await label()}"`, /CART|LUNCH/.test(await label()));
    // not lunch → she says so, no line
    await g(`(ctx.route.debug.ENV.force = { hour: 9, holy: false }, true)`);
    t.check("9 am: no line (\"Lunch is at noon\")", await g(`${K}.startLine()`) === false && await g(`!${K}.L.on`));
    await g(`(ctx.route.debug.ENV.force = { hour: 12, holy: true }, true)`);
    t.check("Shabbos: the cart doesn't trade", await g(`${K}.startLine()`) === false);
    // the crooked road: no permit, Malka on her rounds
    await g(`(ctx.route.debug.ENV.force = { hour: 12, holy: false }, ${K}.L.force = { malka: 0, keep: true }, true)`);
    const c1 = await coins();
    t.check("lunch with no permit: the line opens (the corner's rent paid to Mr. Pinter)", await g(`${K}.startLine()`) && await g(`${K}.L.on`) && await coins() === c1 - 20);
    await t.until(`__lulu3d.ctx.route.cart.L.q.length > 0`, "a customer", 15000);
    // a finger: nothing else to press lies on (or under) the three dishes, upright and sideways
    await t.L(`(window.dispatchEvent(new Event("touchstart")), true)`); await t.frames(12);
    for (const [nm, w, h] of [["upright", 390, 844], ["sideways", 844, 390]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(16); await t.shot("line-" + nm);
      const hit = await t.L(`(() => { const D = [...document.querySelectorAll("#rt-line .row button")].map(b => b.getBoundingClientRect()), out = [];
        for (const e of document.querySelectorAll("#touch *, #touchExtra > button, #footPad *, #stickZone, #stickBase, #hud button")) { const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width < 4 || !e.checkVisibility() || s.pointerEvents === "none" && e.id !== "stickBase" || s.visibility === "hidden") continue;
          for (const d of D) if (Math.min(d.right, r.right) - Math.max(d.left, r.left) > 2 && Math.min(d.bottom, r.bottom) - Math.max(d.top, r.top) > 2) { out.push(e.id || e.className); break; } }
        return { n: D.length, in: D.every(d => d.left >= 0 && d.right <= innerWidth && d.bottom <= innerHeight), out }; })()`);
      t.check(`${nm}: the three dishes are free (no stick, JUMP or ROLL on them)`, hit.n === 3 && hit.in && !hit.out.length, JSON.stringify(hit));
    }
    await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(8);
    // malkaAt was set (force 0 < risk) → serve till she comes
    let paid = 0;
    for (let k = 0; k < 40 && await g(`${K}.L.on`); k++) {
      await t.until(`!__lulu3d.ctx.route.cart.L.on || __lulu3d.ctx.route.cart.L.q.length > 0`, "the front of the line", 15000);
      if (!await g(`${K}.L.on`)) break;
      const i = await g(`["dog", "knish", "falafel"].indexOf(${K}.L.q[0].dish)`);
      const b = await coins(); await tapDish(i); await t.frames(2); paid += (await coins()) - b;
    }
    const took = await g(`${K}.L.coins`);
    t.check(`Malka came by (no permit): fined, the cart packed up (+${took} served before her, ${paid} net with the fine)`, await g(`!${K}.L.on && ctx.route.S.ledger.some(l => /Malka/.test(l.text))`) && took > 0);
    await t.frames(40); for (let i = 0; i < 10 && await g(`ctx.dialogOpen`); i++) { await t.key("Enter"); await t.frames(6); }
    // with a permit: the line runs; the right dish pays its price, a wrong one nothing
    await g(`(${K}.C().permit.midwood = true, ${K}.L.force = { keep: true }, true)`);
    t.check("with the permit: the line opens again", await g(`${K}.startLine()`) && await g(`${K}.L.on && ${K}.L.malkaAt === -1`));
    await t.until(`__lulu3d.ctx.route.cart.L.q.length > 0`, "a customer", 15000);
    const front = await g(`["dog", "knish", "falafel"].indexOf(${K}.L.q[0].dish)`);
    const w0 = await coins(); await tapDish((front + 1) % 3); await t.frames(2);
    t.check("the wrong dish: nothing paid", await coins() === w0);
    await t.until(`__lulu3d.ctx.route.cart.L.q.length > 0`, "a customer", 15000);
    const f2 = await g(`["dog", "knish", "falafel"].indexOf(${K}.L.q[0].dish)`), price = [6, 5, 8][f2];
    const r0 = await coins(); await tapDish(f2); await t.frames(2);
    t.check(`the right dish (tapped): +${price}`, await coins() === r0 + price);
    await t.until(`__lulu3d.ctx.route.cart.L.q.length >= 2`, "a line", 20000);
    await t.frames(30);
    t.check("the line's people stand at the cart", await g(`${K}.W.people.filter(p => p.obj.visible).length >= 1`));
    await t.shot("lunch");
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(30);
    await t.shot("lunch-sideways");
    await t.L(`(document.querySelector("#rt-line .shut").click(), true)`); await t.frames(10);
    t.check("Close up: the line ends, the buttons slide away, she's on foot", await g(`!${K}.L.on && !document.querySelector("#rt-line.on") && __lulu3d.state === "footRun"`));
    const src = await t.L(`fetch("./js/features/route/cart.js").then(r => r.text())`);
    t.check("golden rule 5: the cart pays only per customer served (one addCoins, \"route\")", (src.match(/addCoins\(/g) || []).length === 2 && /addCoins\(price, "route"\)/.test(src) && !/wallet\.add\(/.test(src));
  },
};
