// 💥📱 RUCKUS by a REAL finger, sideways (`ruckustouch`) and upright (`ruckustouchup`), then by a controller: the button is there, on top, big enough;
// a tap = fists, a hold = a hit; nothing on the way asks her for pepper spray. The camera helps and gives itself back.
function make(UP) {
  return {
    name: UP ? "ruckustouchup" : "ruckustouch", hasTouch: true, viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 },
    query: "&ruckus=1&seasonDate=2026-11-16T12:00&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,react,moves,roll,garage,ruckus",
    save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
    async run(t) {
      const g = t.game, D = "ctx.ruckus.debug", cdp = await t.page.context().newCDPSession(t.page);
      const finger = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x == null ? [] : [{ x: Math.round(x), y: Math.round(y), id: 1 }] });
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
      await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 240000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000);
      await g(`(ctx.town.debug.place("Avenue J", 150, 1.75, 0, 1), ctx.foot.start("droveOff"), true)`);
      await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.ruckus.debug.peds().length > 20`, "on foot", 60000);
      await finger("touchStart", 200, UP ? 300 : 150); await t.frames(2); await finger("touchEnd"); await t.frames(4);
      const meet = async () => { await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "she stands", 20000); return meet1(); }, meet1 = () => g(`(() => { const D = ${D}; D.FORCE.day = false; D.R.force.place = ""; D.clear(); D.lower(); const f = ctx.foot.debug.F, p = D.offers(f.pos.x, f.pos.z, 400)[0].p; p.rkNature = "back"; window.__p = p;
        const c = window.__spot || (window.__spot = { x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h }), h = c.h; p.x = c.x + Math.sin(h) * 16; p.z = c.z + Math.cos(h) * 16; p.chatT = 20; f.pos.x = p.x + Math.sin(h) * 1.5; f.pos.z = p.z + Math.cos(h) * 1.5; f.vel.set(0, 0, 0); f.lulu.obj.rotation.y = h + Math.PI; return true; })()`);
      const rect = () => t.L(`(() => { const e = document.querySelector("#tx_rk_hit"); if (!e) return null; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, a = document.elementFromPoint(x, y); return { x, y, w: r.width, h: r.height, on: r.width > 0 && r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, top: !!a && (a === e || e.contains(a)) }; })()`);
      await meet(); await t.frames(12); const r = await rect();
      t.check("the 🥊 button: on the screen, on top, a thumb's size", !!r && r.on && r.top && r.w >= 40 && r.h >= 40, JSON.stringify(r) + (r && r.on ? "" : " " + JSON.stringify(await g(`(() => { const R = ${D}.R, e = document.querySelector("#tx_rk_hit"), hid = []; for (let n = e; n && n !== document.body; n = n.parentElement) hid.push((n.id || n.className) + ":" + getComputedStyle(n).display); return { on: ctx.ruckus.on, near: !!R.near, aim: !!${D}.aim(), dukes: R.dukes, ph: ctx.foot.phase, bag: ctx.houseitems.bag.length, hid, body: document.body.className }; })()`))));
      if (!r || !r.on) return;
      await t.shot && await t.shot((UP ? "ruckustouchup" : "ruckustouch") + "-button");
      const h0 = await g(`${D}.S.hits`);
      await finger("touchStart", r.x, r.y); await t.frames(2); await finger("touchEnd"); await t.frames(6);
      t.check("a finger's tap: fists up, nobody hit", await g(`${D}.R.dukes > 0`) && await g(`${D}.S.hits`) === h0);
      t.check("…and nobody asks about pepper spray", !(await t.L(`/pepper/i.test(document.body.innerText)`)));
      await meet(); await t.frames(12); const r2 = await rect();
      await finger("touchStart", r2.x, r2.y); await t.frames(34); const wind = await g(`${D}.R.mode`); await finger("touchEnd");
      t.check("a finger holds: the wind-up; lets go: the hit", wind === "wind" && await t.until(`__lulu3d.ctx.ruckus.debug.S.hits > ${h0}`, "the hit", 15000), wind);
      t.check("no pepper toast on that press either", !(await t.L(`/pepper/i.test(document.body.innerText)`)));
      // (they walk off, or her fists come down, in the very moment the finger does)
      for (const gone of ["they walk off", "her fists come down"]) {
        await t.until(`__lulu3d.ctx.ruckus.debug.ACT.length === 0`, "the street's whole again", 60000); await meet(); await t.frames(12); if (gone !== "they walk off") await g(`(${D}.R.dukes = 0.5, 1)`); await t.frames(2);
        await t.L(`(() => { const D = __lulu3d.${D}, f = __lulu3d.ctx.foot.debug.F; D.R.dukes = 0; f.pos.x += 900; D.R.near = null; D.R.nearT = 9; return 1; })()`); await t.page.keyboard.press("KeyG"); await t.frames(4);          // (the same press as the button, which is on its way out by now)
        t.check(`${gone} as she taps: nobody asks about pepper spray`, !(await t.L(`/pepper/i.test(document.body.innerText)`))); await t.L(`(() => { __lulu3d.ctx.foot.debug.F.pos.x -= 900; __lulu3d.${D}.R.nearT = 0; return 1; })()`); await t.frames(20);
      }
      await t.until(`__lulu3d.ctx.ruckus.debug.ACT.length === 0`, "the street's whole again", 60000);
      // a controller: D-pad ↓
      await meet(); await t.frames(12); const h1 = await g(`${D}.S.hits`);
      await t.L(`(__btn(13, 1), true)`); await t.frames(34); const pw = await g(`${D}.R.mode`); await t.L(`(__btn(13, 0), true)`);
      t.check("a controller: D-pad ↓ held, let go = a hit", pw === "wind" && await t.until(`__lulu3d.ctx.ruckus.debug.S.hits > ${h1}`, "the pad's hit", 15000), pw);
    },
  };
}
module.exports = make(false); module.exports.make = make;
