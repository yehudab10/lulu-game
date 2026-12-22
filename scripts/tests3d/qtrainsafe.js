// 🛟 THE Q TO MANHATTAN NEVER LEAVES HER STUCK (ci/qtrain): the law right behind her → no ride; a far end that can't be built → back out
// at Avenue J; a city that can't → up the stairs again; the walk down the stairs cut short; Dina's mode + Manhattan off → no line; a
// new day after a ride broken off. (What a trip leaves on the graphics card: qtrainleaks.)
const trip = require("../lib/qtrip.js");
module.exports = {
  name: "qtrainsafe", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,manhattan,wallst,qtrain,interiors,pins,law",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t);
    if (!await q.midwood()) return; await t.frames(20);
    const door = await q.station("AVENUE J"); await q.train("AVENUE J", 1);
    // the law: the ✋ is there, the train isn't a way out
    await g(`(window.__chase = Object.getOwnPropertyDescriptor(ctx.foot, "chasing"), Object.defineProperty(ctx.foot, "chasing", { get: () => true, configurable: true }), true)`);
    t.check("chased: ✋ is offered", /MANHATTAN/.test(await q.label()), await q.label()); await q.use(); await t.frames(20);
    t.check("…and she's told no, still on the street", await g(`ctx.state === "footRun" && !ctx.qtrain.debug.Q.to`));
    await g(`(Object.defineProperty(ctx.foot, "chasing", window.__chase), true)`);
    // the switches
    t.check("no line while Manhattan is off, and back with it", await g(`(() => { const S = ctx.manhattan.debug.SWITCH; S.on = false; const a = ctx.qtrain.on, b = ctx.qtrain.debug.find(); S.on = true; return !a && !b && ctx.qtrain.on; })()`));
    t.check("nothing in Dina's mode", await g(`(() => { const m = ctx.G.mode; ctx.G.mode = "dina"; const a = ctx.qtrain.on; ctx.G.mode = m; return !a; })()`));
    // Manhattan can't be put up → out at Avenue J
    await g(`(window.__enter = ctx.town.enter, ctx.town.enter = o => (o.town === "manhattan" ? false : window.__enter.call(ctx.town, o)), true)`);
    await q.board("manhattan"); if (!await q.car("manhattan")) return; await q.skip();
    t.check("Manhattan can't be built → she's out at Avenue J", await q.home("out at Avenue J") && Math.hypot(...await g(`[ctx.foot.pos.x - ${door.x}, ctx.foot.pos.z - ${door.z}]`)) < 6);
    await g(`(ctx.town.enter = window.__enter, true)`);
    // there for real
    {
      const i = 0;
      await q.board("manhattan", "t" + i); if (!await q.car("manhattan")) return t.check("ride " + i, false, await q.err()); await t.frames(20); await q.skip(); if (!await q.there()) return t.check("there " + i, false, await q.err()); await t.frames(20);
      {
        // the stairs cut short: she stands at the top, on the street
        await g(`(window.__n = 0, ctx.qtrain.debug.E.down(() => { window.__n++; }), true)`); await t.until(`__lulu3d.ctx.foot.obj.position.y < -0.6`, "on the stairs", 10000);
        await g(`(() => { const F = ctx.foot.debug.F; F.script.abort("test"); F.script = null; F.phase = "walk"; return true; })()`); await t.frames(5); const p = await q.at();
        t.check("the stairs cut short → she's back on the sidewalk, no train", p.y >= 0 && Math.abs(p.z + 55) < 1 && await g(`window.__n === 0 && !ctx.qtrain.debug.Q.to`), JSON.stringify(p));
        // Midwood can't be put up → back up the stairs
        await g(`(window.__warp = ctx.town.warp, ctx.town.warp = () => false, true)`); await q.board("home", "f"); if (!await q.car("home")) return; await q.skip();
        t.check("Midwood can't be built → she's back on Broadway", await q.there("up on Broadway again"), await q.err()); await g(`(ctx.town.warp = window.__warp, ctx.qtrain.debug.Q.err = null, true)`);
      }
      await q.board("home", "h" + i); if (!await q.car("home")) return; await t.frames(20); await q.skip(); if (!await q.home()) return t.check("home " + i, false, await q.err()); await t.frames(40);
    }
    // broken off mid-ride: a new day starts at home, the line works again
    await q.board("manhattan", "z"); if (!await q.car("manhattan")) return;
    await g(`(window.__saved = JSON.stringify(ctx.cars.where("pink")), true)`); await g(`(L3.goTitle ? L3.goTitle() : L3.setState("title"), true)`); await t.frames(30);
    if (!await q.midwood()) return;
    await t.frames(20); await q.station("AVENUE J"); await q.train("AVENUE J", 1);
    t.check("a ride broken off by the title: the next day the Q runs as ever", !(await g(`ctx.qtrain.debug.Q.to`)) && /MANHATTAN/.test(await q.label()), JSON.stringify([await g(`ctx.qtrain.debug.Q.to`), await q.label()]));
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
